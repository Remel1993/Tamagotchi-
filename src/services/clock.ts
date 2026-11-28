export type ClockMode = 'device' | 'custom';

export interface ClockSettings {
  mode: ClockMode;
  offsetMs: number;
  use24Hour: boolean;
}

const CLOCK_SETTINGS_KEY = 'tamagotchi_clock_settings_v1';

export const DEFAULT_CLOCK_SETTINGS: ClockSettings = {
  mode: 'device',
  offsetMs: 0,
  use24Hour: true
};

export function loadClockSettings(): ClockSettings {
  try {
    const raw = localStorage.getItem(CLOCK_SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        mode: parsed.mode === 'custom' ? 'custom' : 'device',
        offsetMs: typeof parsed.offsetMs === 'number' && Number.isFinite(parsed.offsetMs) ? parsed.offsetMs : 0,
        use24Hour: typeof parsed.use24Hour === 'boolean' ? parsed.use24Hour : true
      };
    }
  } catch (e) {
    console.error('Failed to load clock settings', e);
  }
  return { ...DEFAULT_CLOCK_SETTINGS };
}

export function saveClockSettings(settings: ClockSettings): void {
  try {
    localStorage.setItem(CLOCK_SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save clock settings', e);
  }
}

/**
 * Returns the live Date according to the user's clock settings.
 * Both 'device' and 'custom' modes advance 1:1 with real wall-clock time.
 */
export function getEffectiveClockDate(
  settings: Pick<ClockSettings, 'mode' | 'offsetMs'>,
  nowMs = Date.now()
): Date {
  const offset = settings.mode === 'custom' && Number.isFinite(settings.offsetMs) ? settings.offsetMs : 0;
  return new Date(nowMs + offset);
}

/**
 * Computes the millisecond offset from real wall-clock time so that the clock
 * matches the given HH:MM(:SS) today and continues running at 1x real time.
 */
export function createCustomClockOffset(
  hours: number,
  minutes: number,
  seconds = 0,
  baseNowMs = Date.now()
): number {
  if (!Number.isFinite(hours) || !Number.isFinite(minutes) || !Number.isFinite(seconds)) {
    return 0;
  }
  const clampedHours = Math.max(0, Math.min(23, Math.floor(hours)));
  const clampedMinutes = Math.max(0, Math.min(59, Math.floor(minutes)));
  const clampedSeconds = Math.max(0, Math.min(59, Math.floor(seconds)));

  const target = new Date(baseNowMs);
  target.setHours(clampedHours, clampedMinutes, clampedSeconds, 0);
  return target.getTime() - baseNowMs;
}

/**
 * Shifts an offset by a delta in minutes (for -1h, -15m, +15m, +1h buttons).
 */
export function shiftClockOffset(currentOffsetMs: number, deltaMinutes: number): number {
  const safeOffset = Number.isFinite(currentOffsetMs) ? currentOffsetMs : 0;
  return safeOffset + Math.round(deltaMinutes) * 60 * 1000;
}

export function parseTimeInputValue(value: string): { hours: number; minutes: number } | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return { hours, minutes };
}

export function formatTimeInputValue(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function formatClockTime(
  date: Date,
  options: { use24Hour?: boolean; includeSeconds?: boolean } = {}
): string {
  const use24Hour = options.use24Hour ?? true;
  const includeSeconds = options.includeSeconds ?? false;
  const rawHours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  if (use24Hour) {
    const hours = String(rawHours).padStart(2, '0');
    return includeSeconds ? `${hours}:${minutes}:${seconds}` : `${hours}:${minutes}`;
  }

  const period = rawHours >= 12 ? 'PM' : 'AM';
  const hour12 = rawHours % 12 === 0 ? 12 : rawHours % 12;
  const hoursStr = String(hour12).padStart(2, '0');
  return includeSeconds
    ? `${hoursStr}:${minutes}:${seconds} ${period}`
    : `${hoursStr}:${minutes} ${period}`;
}

export function formatClockDate(date: Date): string {
  return date.toLocaleDateString('es-ES', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}
