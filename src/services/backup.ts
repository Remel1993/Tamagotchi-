import {
  DeviceTheme,
  DisplayMode,
  GraveyardRecord,
  TamagotchiState
} from '../types/tamagotchi';
import { ClockSettings, DEFAULT_CLOCK_SETTINGS } from './clock';
import { NotificationSettings } from './notifications';

export const BACKUP_SCHEMA_VERSION = 1;

export interface TamagotchiBackupPayload {
  app: 'TamagotchiVirtualPet';
  schemaVersion: number;
  exportedAt: string;
  activePet: TamagotchiState;
  petSlots: TamagotchiState[];
  graveyardRecords: GraveyardRecord[];
  theme: DeviceTheme;
  displayMode: DisplayMode;
  clockSettings: ClockSettings;
  notificationSettings?: NotificationSettings;
  hapticsEnabled?: boolean;
}

const VALID_THEMES: DeviceTheme[] = [
  'neon-yellow',
  'cyber-purple',
  'retro-teal',
  'coral-pink',
  'midnight-black',
  'vintage-white'
];

const VALID_DISPLAY_MODES: DisplayMode[] = ['lcd-green', 'pixel-retro', 'hd'];

export function createBackupPayload(input: {
  activePet: TamagotchiState;
  petSlots: TamagotchiState[];
  graveyardRecords: GraveyardRecord[];
  theme: DeviceTheme;
  displayMode: DisplayMode;
  clockSettings: ClockSettings;
  notificationSettings?: NotificationSettings;
  hapticsEnabled?: boolean;
  exportedAt?: string;
}): TamagotchiBackupPayload {
  return {
    app: 'TamagotchiVirtualPet',
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: input.exportedAt || new Date().toISOString(),
    activePet: input.activePet,
    petSlots: Array.isArray(input.petSlots) && input.petSlots.length > 0 ? input.petSlots : [input.activePet],
    graveyardRecords: Array.isArray(input.graveyardRecords) ? input.graveyardRecords : [],
    theme: VALID_THEMES.includes(input.theme) ? input.theme : 'neon-yellow',
    displayMode: VALID_DISPLAY_MODES.includes(input.displayMode) ? input.displayMode : 'hd',
    clockSettings: input.clockSettings || DEFAULT_CLOCK_SETTINGS,
    notificationSettings: input.notificationSettings,
    hapticsEnabled: input.hapticsEnabled
  };
}

function isValidPetLike(obj: unknown): obj is TamagotchiState {
  if (!obj || typeof obj !== 'object') return false;
  const candidate = obj as Partial<TamagotchiState>;
  return (
    typeof candidate.name === 'string' &&
    candidate.name.trim().length > 0 &&
    typeof candidate.stage === 'number' &&
    typeof candidate.generation === 'number' &&
    typeof candidate.hungryHearts === 'number' &&
    typeof candidate.happyHearts === 'number'
  );
}

export function parseAndValidateBackup(
  rawJson: string
): { valid: true; payload: TamagotchiBackupPayload } | { valid: false; error: string } {
  const trimmed = rawJson.trim();
  if (!trimmed) {
    return { valid: false, error: 'El respaldo está vacío.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { valid: false, error: 'El archivo o código no es un JSON válido.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { valid: false, error: 'Formato de respaldo inválido.' };
  }

  const data = parsed as Partial<TamagotchiBackupPayload>;
  if (data.app !== 'TamagotchiVirtualPet') {
    return { valid: false, error: 'Este respaldo no pertenece a Tamagotchi Virtual Pet.' };
  }

  if (!isValidPetLike(data.activePet)) {
    return { valid: false, error: 'Los datos de la mascota principal están incompletos.' };
  }

  const slots = Array.isArray(data.petSlots)
    ? data.petSlots.filter(isValidPetLike)
    : [];

  const normalizedSlots = slots.length > 0 ? slots : [data.activePet];
  const graveyardRecords = Array.isArray(data.graveyardRecords)
    ? data.graveyardRecords.filter(
        (r): r is GraveyardRecord =>
          Boolean(r && typeof r === 'object' && typeof r.name === 'string' && typeof r.id === 'string')
      )
    : [];

  const theme: DeviceTheme = VALID_THEMES.includes(data.theme as DeviceTheme)
    ? (data.theme as DeviceTheme)
    : 'neon-yellow';
  const displayMode: DisplayMode = VALID_DISPLAY_MODES.includes(data.displayMode as DisplayMode)
    ? (data.displayMode as DisplayMode)
    : 'hd';

  const clockSettings: ClockSettings =
    data.clockSettings && typeof data.clockSettings === 'object'
      ? {
          mode: data.clockSettings.mode === 'custom' ? 'custom' : 'device',
          offsetMs:
            typeof data.clockSettings.offsetMs === 'number' &&
            Number.isFinite(data.clockSettings.offsetMs)
              ? data.clockSettings.offsetMs
              : 0,
          use24Hour:
            typeof data.clockSettings.use24Hour === 'boolean'
              ? data.clockSettings.use24Hour
              : true
        }
      : { ...DEFAULT_CLOCK_SETTINGS };

  return {
    valid: true,
    payload: {
      app: 'TamagotchiVirtualPet',
      schemaVersion: typeof data.schemaVersion === 'number' ? data.schemaVersion : BACKUP_SCHEMA_VERSION,
      exportedAt: typeof data.exportedAt === 'string' ? data.exportedAt : new Date().toISOString(),
      activePet: data.activePet,
      petSlots: normalizedSlots,
      graveyardRecords,
      theme,
      displayMode,
      clockSettings,
      notificationSettings: data.notificationSettings,
      hapticsEnabled: typeof data.hapticsEnabled === 'boolean' ? data.hapticsEnabled : undefined
    }
  };
}
