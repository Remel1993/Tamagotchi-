import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getEffectiveClockDate,
  createCustomClockOffset,
  shiftClockOffset,
  parseTimeInputValue,
  formatTimeInputValue,
  formatClockTime
} from './clock';

test('device mode returns exact real wall-clock time without drift', () => {
  const baseNow = new Date(2026, 10, 27, 14, 38, 13, 0).getTime();
  const d1 = getEffectiveClockDate({ mode: 'device', offsetMs: 3600_000 }, baseNow);
  assert.equal(d1.getHours(), 14);
  assert.equal(d1.getMinutes(), 38);
  assert.equal(d1.getSeconds(), 13);

  const d2 = getEffectiveClockDate({ mode: 'device', offsetMs: 0 }, baseNow + 5000);
  assert.equal(d2.getSeconds(), 18);
});

test('custom adjusted clock sets target HH:MM and continues running 1:1 with real time', () => {
  const baseNow = new Date(2026, 10, 27, 14, 30, 0, 0).getTime();
  const offsetMs = createCustomClockOffset(9, 15, 0, baseNow);
  const settings = { mode: 'custom' as const, offsetMs };

  const atAdjustment = getEffectiveClockDate(settings, baseNow);
  assert.equal(formatClockTime(atAdjustment, { use24Hour: true, includeSeconds: true }), '09:15:00');

  // 42 seconds later in real world -> adjusted clock also advances 42 seconds
  const later = getEffectiveClockDate(settings, baseNow + 42_000);
  assert.equal(formatClockTime(later, { use24Hour: true, includeSeconds: true }), '09:15:42');
});

test('shiftClockOffset shifts by positive and negative minutes accurately', () => {
  const baseNow = new Date(2026, 10, 27, 10, 0, 0, 0).getTime();
  const plusHour = shiftClockOffset(0, 60);
  const minusQuarter = shiftClockOffset(plusHour, -15);

  const d = getEffectiveClockDate({ mode: 'custom', offsetMs: minusQuarter }, baseNow);
  assert.equal(formatClockTime(d, { use24Hour: true }), '10:45');
});

test('formatClockTime supports 24h and 12h AM/PM formats', () => {
  const afternoon = new Date(2026, 10, 27, 14, 5, 9, 0);
  const midnight = new Date(2026, 10, 27, 0, 30, 0, 0);

  assert.equal(formatClockTime(afternoon, { use24Hour: true, includeSeconds: true }), '14:05:09');
  assert.equal(formatClockTime(afternoon, { use24Hour: false, includeSeconds: false }), '02:05 PM');
  assert.equal(formatClockTime(midnight, { use24Hour: false, includeSeconds: false }), '12:30 AM');
});

test('parseTimeInputValue validates HH:MM inputs', () => {
  assert.deepEqual(parseTimeInputValue('09:45'), { hours: 9, minutes: 45 });
  assert.equal(parseTimeInputValue('25:00'), null);
  assert.equal(parseTimeInputValue('12:75'), null);
  assert.equal(parseTimeInputValue('abc'), null);
  assert.equal(formatTimeInputValue(new Date(2026, 10, 27, 8, 5, 0)), '08:05');
});
