import assert from 'node:assert/strict';
import {
  buildCalendarMonth,
  formatGbp,
  formatUkDate,
  formatUkLongDate,
  getCountdownBadge,
  getCountdownParts,
  getDaysUntil,
  getReminderTriggerDate,
} from '../src/utils/dates.ts';

// 1. UK Date formatting
assert.equal(formatUkDate('2027-02-06'), '06/02/2027');
assert.equal(formatUkLongDate('2027-02-06'), 'Sat, 6 Feb 2027');

// 2. GBP currency formatting
assert.equal(formatGbp(49.99), '£49.99');
assert.equal(formatGbp(154.44), '£154.44');

// 3. Days until & Countdown math
const refDate = new Date(2026, 11, 4, 10, 0, 0); // 4 Dec 2026 10:00
assert.equal(getDaysUntil('2026-12-04', refDate), 0);
assert.equal(getDaysUntil('2026-12-11', refDate), 7);
assert.equal(getDaysUntil('2026-11-27', refDate), -7);

assert.equal(getCountdownBadge('2026-12-04', refDate), 'Out Today');
assert.equal(getCountdownBadge('2026-12-05', refDate), 'Tomorrow');
assert.equal(getCountdownBadge('2026-12-11', refDate), 'In 7d');

const futureParts = getCountdownParts('2026-12-06', refDate);
assert.equal(futureParts.isToday, false);
assert.equal(futureParts.isPast, false);
assert.equal(futureParts.days, 1);
assert.equal(futureParts.hours, 23);

// 4. Reminder triggers (09:00 local time)
const dayBefore = getReminderTriggerDate('2027-02-06', '1-day-before');
assert.equal(dayBefore.getFullYear(), 2027);
assert.equal(dayBefore.getMonth(), 1);
assert.equal(dayBefore.getDate(), 5);
assert.equal(dayBefore.getHours(), 9);

const weekBefore = getReminderTriggerDate('2027-02-06', '1-week-before');
assert.equal(weekBefore.getDate(), 30);
assert.equal(weekBefore.getMonth(), 0); // Jan 30

// 5. Monday-first UK calendar grid for December 2026 (Dec 1, 2026 is Tuesday)
const dec2026 = buildCalendarMonth(2026, 11);
assert.equal(dec2026.length % 7, 0);
assert.equal(dec2026[0].iso, '2026-11-30'); // Monday before Dec 1
assert.equal(dec2026[0].inMonth, false);
assert.equal(dec2026[1].iso, '2026-12-01'); // Tuesday Dec 1
assert.equal(dec2026[1].inMonth, true);

console.log('OK: All date, countdown, currency, reminder, and UK calendar unit tests passed.');
