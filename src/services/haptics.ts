/**
 * Safe Android/Mobile Haptic Feedback Manager via Web Vibration API
 */

const HAPTICS_ENABLED_KEY = 'tamagotchi_haptics_enabled_v1';

class HapticsManager {
  private enabled = true;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(HAPTICS_ENABLED_KEY);
        if (stored !== null) {
          this.enabled = stored === 'true';
        }
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  public isSupported(): boolean {
    return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(value: boolean) {
    this.enabled = value;
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(HAPTICS_ENABLED_KEY, String(value));
      } catch {
        // Ignore
      }
    }
  }

  private vibrate(pattern: number | number[]) {
    if (!this.enabled || !this.isSupported()) return;
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore browser blocks before gesture
    }
  }

  public tap() {
    this.vibrate(12);
  }

  public confirm() {
    this.vibrate(22);
  }

  public cancel() {
    this.vibrate(10);
  }

  public pet() {
    this.vibrate([14, 28, 16]);
  }

  public success() {
    this.vibrate([18, 40, 32]);
  }

  public alert() {
    this.vibrate([35, 55, 35]);
  }
}

export const haptics = new HapticsManager();
