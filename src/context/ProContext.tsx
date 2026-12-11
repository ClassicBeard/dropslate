import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import type { CustomerInfo, PurchasesPackage } from 'react-native-purchases';
import { triggerImpactHaptic, triggerSuccessHaptic } from '../utils/haptics';

const PRO_STATUS_KEY = '@dropslate/pro_unlocked_v1';

export const PRO_PRODUCT_ID = 'dropslate_pro_lifetime';
export const PRO_PRICE_DISPLAY = '£2.99';

const RC_ANDROID_API_KEY = (process.env.EXPO_PUBLIC_RC_ANDROID_KEY ?? '').trim();

/**
 * Live RevenueCat / Google Play Billing runs automatically on native Android
 * EAS builds (.apk / .aab) whenever EXPO_PUBLIC_RC_ANDROID_KEY is set.
 * In Expo Go & Web (where native Play Billing isn't bundled), it falls back
 * gracefully to local Preview Sandbox mode so testing never crashes.
 */
const CAN_USE_NATIVE_BILLING =
  Platform.OS === 'android' &&
  Constants.executionEnvironment !== 'storeClient' &&
  RC_ANDROID_API_KEY.length > 0;

function hasActiveProEntitlement(info: CustomerInfo | null | undefined): boolean {
  if (!info?.entitlements?.active) return false;
  const active = info.entitlements.active;
  return Boolean(
    active['Drop Slate Pro'] ||
      active['pro'] ||
      active['drop_slate_pro'] ||
      Object.keys(active).length > 0
  );
}

type PurchasesModule = typeof import('react-native-purchases').default;

function getPurchasesSdk(): PurchasesModule | null {
  if (!CAN_USE_NATIVE_BILLING) return null;
  try {
    // Lazy require avoids loading native Play Billing bridge on Web / Expo Go
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('react-native-purchases');
    return (mod.default ?? mod) as PurchasesModule;
  } catch {
    return null;
  }
}

interface ProContextValue {
  isPro: boolean;
  isProcessing: boolean;
  priceDisplay: string;
  isLiveBilling: boolean;
  purchasePro: () => Promise<{ success: boolean; message: string }>;
  restorePurchases: () => Promise<{ restored: boolean; message: string }>;
  setPreviewPro: (enabled: boolean) => Promise<void>;
}

const ProContext = createContext<ProContextValue | null>(null);

export function ProProvider({ children }: { children: React.ReactNode }) {
  const [isPro, setIsPro] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [priceDisplay, setPriceDisplay] = useState(PRO_PRICE_DISPLAY);
  const [isLiveBilling, setIsLiveBilling] = useState(false);
  const lifetimePkgRef = useRef<PurchasesPackage | null>(null);

  const persistPro = useCallback(async (enabled: boolean) => {
    setIsPro(enabled);
    await AsyncStorage.setItem(PRO_STATUS_KEY, enabled ? 'true' : 'false').catch(() => {});
  }, []);

  useEffect(() => {
    let mounted = true;
    let removeListener: (() => void) | undefined;

    async function init() {
      // Hydrate cached Pro state immediately so UI never flickers
      const stored = await AsyncStorage.getItem(PRO_STATUS_KEY).catch(() => null);
      if (mounted && stored === 'true') {
        setIsPro(true);
      }

      const Purchases = getPurchasesSdk();
      if (!Purchases) return;

      try {
        Purchases.configure({ apiKey: RC_ANDROID_API_KEY });
        if (mounted) setIsLiveBilling(true);

        const customerInfo = await Purchases.getCustomerInfo();
        const active = hasActiveProEntitlement(customerInfo);
        if (mounted) {
          await persistPro(active);
        }

        const listener = (info: CustomerInfo) => {
          if (!mounted) return;
          void persistPro(hasActiveProEntitlement(info));
        };
        Purchases.addCustomerInfoUpdateListener(listener);
        removeListener = () => Purchases.removeCustomerInfoUpdateListener(listener);

        const offerings = await Purchases.getOfferings();
        const current = offerings.current;
        const pkg = current?.lifetime ?? current?.availablePackages[0] ?? null;
        if (mounted && pkg) {
          lifetimePkgRef.current = pkg;
          if (pkg.product?.priceString) {
            setPriceDisplay(pkg.product.priceString);
          }
        }
      } catch {
        // Keep cached state if offline or Play Billing temporarily unreachable
      }
    }

    void init();
    return () => {
      mounted = false;
      removeListener?.();
    };
  }, [persistPro]);

  const purchasePro = useCallback(async (): Promise<{ success: boolean; message: string }> => {
    setIsProcessing(true);
    try {
      const Purchases = getPurchasesSdk();
      if (Purchases && isLiveBilling) {
        let pkg = lifetimePkgRef.current;
        if (!pkg) {
          const offerings = await Purchases.getOfferings();
          pkg = offerings.current?.lifetime ?? offerings.current?.availablePackages[0] ?? null;
          lifetimePkgRef.current = pkg;
        }

        if (!pkg) {
          return {
            success: false,
            message: 'Google Play product is still syncing. Please try again shortly.',
          };
        }

        const { customerInfo } = await Purchases.purchasePackage(pkg);
        const unlocked = hasActiveProEntitlement(customerInfo);
        await persistPro(unlocked);
        if (unlocked) {
          triggerSuccessHaptic();
          return {
            success: true,
            message: 'Drop Slate Pro unlocked! Thank you for supporting the app.',
          };
        }
        return {
          success: false,
          message: 'Purchase completed — tap Restore Purchase if Pro does not activate right away.',
        };
      }

      // Preview Sandbox mode (Expo Go, Web, or preview build before Play key is set)
      await new Promise((resolve) => setTimeout(resolve, 450));
      await persistPro(true);
      triggerSuccessHaptic();
      return {
        success: true,
        message: 'Drop Slate Pro unlocked! Thank you for supporting the app.',
      };
    } catch (err: unknown) {
      const purchaseErr = err as { userCancelled?: boolean; message?: string };
      if (purchaseErr?.userCancelled) {
        return { success: false, message: 'Purchase cancelled.' };
      }
      return {
        success: false,
        message: purchaseErr?.message || 'Unable to complete Google Play purchase right now.',
      };
    } finally {
      setIsProcessing(false);
    }
  }, [isLiveBilling, persistPro]);

  const restorePurchases = useCallback(async (): Promise<{
    restored: boolean;
    message: string;
  }> => {
    setIsProcessing(true);
    try {
      const Purchases = getPurchasesSdk();
      if (Purchases && isLiveBilling) {
        const info = await Purchases.restorePurchases();
        const active = hasActiveProEntitlement(info);
        await persistPro(active);
        if (active) {
          triggerSuccessHaptic();
          return { restored: true, message: 'Drop Slate Pro purchase restored!' };
        }
        return {
          restored: false,
          message: 'No previous Drop Slate Pro purchase found on this Google Play account.',
        };
      }

      await new Promise((resolve) => setTimeout(resolve, 350));
      const stored = await AsyncStorage.getItem(PRO_STATUS_KEY).catch(() => null);
      const active = stored === 'true';
      setIsPro(active);
      return active
        ? { restored: true, message: 'Drop Slate Pro purchase restored!' }
        : { restored: false, message: 'No previous Pro purchase found on this device.' };
    } catch (err: unknown) {
      const e = err as { message?: string };
      return {
        restored: false,
        message: e?.message || 'Unable to restore purchases right now.',
      };
    } finally {
      setIsProcessing(false);
    }
  }, [isLiveBilling, persistPro]);

  const setPreviewPro = useCallback(
    async (enabled: boolean) => {
      if (enabled) {
        triggerSuccessHaptic();
      } else {
        triggerImpactHaptic();
      }
      await persistPro(enabled);
    },
    [persistPro]
  );

  const value = useMemo<ProContextValue>(
    () => ({
      isPro,
      isProcessing,
      priceDisplay,
      isLiveBilling,
      purchasePro,
      restorePurchases,
      setPreviewPro,
    }),
    [isPro, isProcessing, priceDisplay, isLiveBilling, purchasePro, restorePurchases, setPreviewPro]
  );

  return <ProContext.Provider value={value}>{children}</ProContext.Provider>;
}

export function usePro(): ProContextValue {
  const ctx = useContext(ProContext);
  if (!ctx) {
    throw new Error('usePro must be used inside ProProvider');
  }
  return ctx;
}
