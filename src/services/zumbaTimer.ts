export interface ZumbaStopwatchState {
  isRunning: boolean;
  startedAtMs: number | null;
  accumulatedMs: number;
}

export function createInitialStopwatch(): ZumbaStopwatchState {
  return {
    isRunning: false,
    startedAtMs: null,
    accumulatedMs: 0
  };
}

export function startStopwatch(
  state: ZumbaStopwatchState,
  nowMs = Date.now()
): ZumbaStopwatchState {
  if (state.isRunning) return state;
  return {
    isRunning: true,
    startedAtMs: nowMs,
    accumulatedMs: Math.max(0, state.accumulatedMs)
  };
}

export function pauseStopwatch(
  state: ZumbaStopwatchState,
  nowMs = Date.now()
): ZumbaStopwatchState {
  if (!state.isRunning || state.startedAtMs === null) return state;
  const delta = Math.max(0, nowMs - state.startedAtMs);
  return {
    isRunning: false,
    startedAtMs: null,
    accumulatedMs: Math.max(0, state.accumulatedMs + delta)
  };
}

export function getStopwatchElapsedSeconds(
  state: ZumbaStopwatchState,
  nowMs = Date.now()
): number {
  const activeDelta =
    state.isRunning && state.startedAtMs !== null
      ? Math.max(0, nowMs - state.startedAtMs)
      : 0;
  return Math.max(0, Math.floor((state.accumulatedMs + activeDelta) / 1000));
}

export function getDanceMoveIndexForSeconds(
  elapsedSeconds: number,
  movesCount: number,
  secondsPerMove = 12
): number {
  if (movesCount <= 0) return 0;
  return Math.floor(Math.max(0, elapsedSeconds) / Math.max(1, secondsPerMove)) % movesCount;
}
