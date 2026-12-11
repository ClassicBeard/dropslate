import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { triggerImpactHaptic, triggerSuccessHaptic } from '../utils/haptics';

const PRO_STATUS_KEY = '@dropslate/pro_unlocked_v1';

export const PRO_PRODUCT_ID = 'dropslate_pro_lifetime';
export const PRO_PRICE_DISPLAY = '£2.99';

/**
 * Google Play Billing / RevenueCat adapter slot.
 *
 * In Expo Go & Web preview, purchases run in sandbox preview mode so you can
 * test the full Free vs Pro experience immediately on Android & Web.
 *
 * When ready for Google Play production (EAS Build):
 * 1. Run: npx expo install react-native-purchases
 * 2. Configure Google Play in-app product `dropslate_pro_lifetime` (£2.99 non-consumable)
 * 3. Wire Purchases.configure({ apiKey: process.env.EXPO_PUBLIC_RC_ANDROID_KEY })
 *    and replace purchasePro / restorePurchases below with RevenueCat SDK calls.
 */
export const IS_LIVE_PLAY_BILLING = false;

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

  useEffect(() => {
    AsyncStorage.getItem(PRO_STATUS_KEY)
      .then((val) => {
        if (val === 'true') setIsPro(true);
      })
      .catch(() => {});
  }, []);

  const persistPro = useCallback(async (enabled: boolean) => {
    setIsPro(enabled);
    await AsyncStorage.setItem(PRO_STATUS_KEY, enabled ? 'true' : 'false').catch(() => {});
  }, []);

  const purchasePro = useCallback(async (): Promise<{ success: boolean; message: string }> => {
    setIsProcessing(true);
    try {
      // Simulate brief Play Billing sheet round-trip in preview mode
      await new Promise((resolve) => setTimeout(resolve, 450));
      await persistPro(true);
      triggerSuccessHaptic();
      return {
        success: true,
        message: 'Drop Slate Pro unlocked! Thank you for supporting the app.',
      };
    } finally {
      setIsProcessing(false);
    }
  }, [persistPro]);

  const restorePurchases = useCallback(async (): Promise<{
    restored: boolean;
    message: string;
  }> => {
    setIsProcessing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 350));
      const stored = await AsyncStorage.getItem(PRO_STATUS_KEY).catch(() => null);
      const active = stored === 'true';
      setIsPro(active);
      return active
        ? { restored: true, message: 'Drop Slate Pro purchase restored!' }
        : { restored: false, message: 'No previous Pro purchase found on this device.' };
    } finally {
      setIsProcessing(false);
    }
  }, []);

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
      priceDisplay: PRO_PRICE_DISPLAY,
      isLiveBilling: IS_LIVE_PLAY_BILLING,
      purchasePro,
      restorePurchases,
      setPreviewPro,
    }),
    [isPro, isProcessing, purchasePro, restorePurchases, setPreviewPro]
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
