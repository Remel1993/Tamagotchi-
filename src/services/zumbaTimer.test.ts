import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialStopwatch,
  getDanceMoveIndexForSeconds,
  getStopwatchElapsedSeconds,
  pauseStopwatch,
  startStopwatch
} from './zumbaTimer';

test('stopwatch tracks elapsed seconds across background sleep using wall timestamps', () => {
  const initial = createInitialStopwatch();
  const t0 = 1_700_000_000_000;
  const running = startStopwatch(initial, t0);

  // Simulate screen lock for 125 seconds without intermediate React ticks
  const afterLock = getStopwatchElapsedSeconds(running, t0 + 125_400);
  assert.equal(afterLock, 125);
});

test('pausing and resuming preserves accumulated seconds without advancing while paused', () => {
  const t0 = 1_700_000_000_000;
  const s1 = startStopwatch(createInitialStopwatch(), t0);
  const paused = pauseStopwatch(s1, t0 + 45_000);

  assert.equal(getStopwatchElapsedSeconds(paused, t0 + 300_000), 45);

  const resumed = startStopwatch(paused, t0 + 300_000);
  assert.equal(getStopwatchElapsedSeconds(resumed, t0 + 315_000), 60);
});

test('getDanceMoveIndexForSeconds rotates cleanly over available moves', () => {
  assert.equal(getDanceMoveIndexForSeconds(0, 5, 12), 0);
  assert.equal(getDanceMoveIndexForSeconds(12, 5, 12), 1);
  assert.equal(getDanceMoveIndexForSeconds(60, 5, 12), 0);
});
