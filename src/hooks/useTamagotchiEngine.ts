import { useState, useEffect, useRef, useCallback } from 'react';
import {
  OwnerGender,
  TamagotchiState,
  PetSpecies,
  DeviceTheme,
  DisplayMode,
  GraveyardRecord,
  OwnerHabitsState,
  DayNightTimeOfDay,
  EvolutionStage
} from '../types/tamagotchi';
import {
  loadSavedState,
  saveState,
  resetToNewEgg,
  loadGraveyard,
  saveGraveyard,
  addGraveyardRecord,
  SECONDS_PER_DAY,
  getTodayDateString,
  getSimulatedDate,
  getDayNightTimeOfDay,
  generateInitialAchievements,
  getInitialOwnerHabits,
  loadPetSlots,
  savePetSlots,
  updatePetInSlots,
  removePetSlot,
  calculateStageForSeconds
} from '../services/storage';
import {
  renamePetInSlots,
  deletePetFromSlots,
  isSamePetSlot
} from '../services/petManagement';
import {
  SimulationAccumulators,
  SimulationEvent,
  ZUMBA_SESSION_SECONDS,
  createInitialAccumulators,
  stepSimulationTick,
  advanceHours,
  applyBrinkOfAbyssUnlock,
  calculateNextZumbaStreak,
  syncVeteranAchievement,
  cancelZumbaTimer
} from '../services/simulation';
import { soundManager } from '../services/soundEffects';
import { zumbaAudio } from '../services/zumbaAudio';
import {
  getNotificationSettings,
  notificationManager,
  saveNotificationSettings
} from '../services/notifications';
import { haptics } from '../services/haptics';
import {
  ClockSettings,
  createCustomClockOffset,
  formatClockTime,
  getEffectiveClockDate,
  loadClockSettings,
  saveClockSettings,
  shiftClockOffset
} from '../services/clock';
import { createBackupPayload, parseAndValidateBackup } from '../services/backup';

export interface ToastMessage {
  id: number;
  title: string;
  description: string;
  icon: string;
}

const THEME_STORAGE_KEY = 'tamagotchi_device_theme_v3';
const DISPLAY_STORAGE_KEY = 'tamagotchi_display_mode_v3';

function loadSavedTheme(): DeviceTheme {
  try {
    const t = localStorage.getItem(THEME_STORAGE_KEY) as DeviceTheme | null;
    if (t) return t;
  } catch {}
  return 'neon-yellow';
}

function loadSavedDisplayMode(): DisplayMode {
  try {
    const m = localStorage.getItem(DISPLAY_STORAGE_KEY) as DisplayMode | null;
    if (m) return m;
  } catch {}
  return 'hd';
}

export function useTamagotchiEngine() {
  const [petState, setPetState] = useState<TamagotchiState>(loadSavedState);
  const [petSlots, setPetSlots] = useState<TamagotchiState[]>(loadPetSlots);
  const [graveyardRecords, setGraveyardRecords] = useState<GraveyardRecord[]>(loadGraveyard);
  const [theme, setThemeState] = useState<DeviceTheme>(loadSavedTheme);
  const [displayMode, setDisplayModeState] = useState<DisplayMode>(loadSavedDisplayMode);
  const [timeOfDayMode, setTimeOfDayMode] = useState<'auto' | DayNightTimeOfDay>('auto');
  const [isZumbaMusicPlaying, setIsZumbaMusicPlaying] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => soundManager.isEnabled());
  const [hapticsEnabled, setHapticsEnabledState] = useState<boolean>(() => haptics.isEnabled());
  const [rewardToast, setRewardToast] = useState<ToastMessage | null>(null);
  const [clockSettings, setClockSettings] = useState<ClockSettings>(loadClockSettings);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const accumulatorsRef = useRef<SimulationAccumulators>(createInitialAccumulators());
  const toastTimerRef = useRef<number | null>(null);
  const petStateRef = useRef<TamagotchiState>(petState);
  petStateRef.current = petState;

  const setTheme = useCallback((nextTheme: DeviceTheme) => {
    setThemeState(nextTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {}
  }, []);

  const setDisplayMode = useCallback((nextMode: DisplayMode) => {
    setDisplayModeState(nextMode);
    try {
      localStorage.setItem(DISPLAY_STORAGE_KEY, nextMode);
    } catch {}
  }, []);

  const showRewardNotification = useCallback((title: string, description: string, icon = '🎉') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setRewardToast({ id, title, description, icon });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setRewardToast((curr) => (curr?.id === id ? null : curr));
    }, 3800);
  }, []);

  const dismissToast = useCallback(() => {
    setRewardToast(null);
  }, []);

  const dispatchSimulationEvents = useCallback(
    (events: SimulationEvent[]) => {
      for (const ev of events) {
        if (ev.type === 'sound') {
          if (ev.sound === 'happy') soundManager.playHappy();
          else if (ev.sound === 'eggHatch') soundManager.playEggHatch();
          else if (ev.sound === 'poop') soundManager.playPoop();
          else if (ev.sound === 'attentionCall') {
            soundManager.playAttentionCall();
            haptics.alert();
          } else if (ev.sound === 'refuse') soundManager.playRefuse();
          else if (ev.sound === 'deathFuneral') {
            soundManager.playDeathFuneral();
            haptics.alert();
          } else if (ev.sound === 'select') soundManager.playSelect();
        } else if (ev.type === 'toast') {
          showRewardNotification(ev.title, ev.description, ev.icon);
        } else if (ev.type === 'stop_zumba_music') {
          if (zumbaAudio.isMusicPlaying()) {
            zumbaAudio.stopWorkoutMusic();
          }
          setIsZumbaMusicPlaying(false);
        } else if (ev.type === 'graveyard_record') {
          addGraveyardRecord(ev.record);
          setGraveyardRecords(loadGraveyard());
        }
      }
    },
    [showRewardNotification]
  );

  // Unlock Web Audio API cleanly on first pointer/touch gesture for Android Chrome
  useEffect(() => {
    const unlock = () => {
      soundManager.unlockAudio();
      zumbaAudio.unlockAudio();
    };
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  // Persist pet state & sync slots
  useEffect(() => {
    saveState(petState);
    updatePetInSlots(petState);
    setPetSlots(loadPetSlots());
  }, [petState]);

  // Main 1-second simulation tick (side-effect safe for StrictMode!)
  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = petStateRef.current;
      if (current.isDead) return;

      const nextSimDate = getSimulatedDate({
        birthTimestamp: current.birthTimestamp,
        elapsedSeconds: current.elapsedSeconds + (current.simulationSpeedMultiplier || 1)
      });

      const { nextState, nextAcc, events } = stepSimulationTick(
        current,
        accumulatorsRef.current,
        1,
        { todayStr: getTodayDateString(nextSimDate) }
      );
      accumulatorsRef.current = nextAcc;
      setPetState(nextState);
      if (events.length > 0) {
        dispatchSimulationEvents(events);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [dispatchSimulationEvents]);

  // Periodic reminder check every 30s + Android background reminder sync
  useEffect(() => {
    const notifTimer = window.setInterval(() => {
      const current = petStateRef.current;
      if (!current.isDead) {
        const currentClock = getEffectiveClockDate(clockSettingsRef.current, Date.now());
        notificationManager.checkAndTriggerReminder(current, currentClock);
      }
    }, 30000);
    return () => window.clearInterval(notifTimer);
  }, []);

  // Real-time 1-second wall-clock ticker + visibility snap so the clock never drifts
  useEffect(() => {
    const syncNow = () => setNowMs(Date.now());
    const clockTimer = window.setInterval(syncNow, 1000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncNow();
      } else {
        const currentClock = getEffectiveClockDate(clockSettingsRef.current, Date.now());
        void notificationManager.syncScheduledReminders(petStateRef.current, currentClock);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(clockTimer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const clockSettingsRef = useRef<ClockSettings>(clockSettings);
  clockSettingsRef.current = clockSettings;

  useEffect(() => {
    saveClockSettings(clockSettings);
  }, [clockSettings]);

  const clockDate = getEffectiveClockDate(clockSettings, nowMs);
  const simulatedDate = getSimulatedDate(petState);
  const activeTimeOfDay: DayNightTimeOfDay =
    timeOfDayMode === 'auto' ? getDayNightTimeOfDay(clockDate) : timeOfDayMode;

  const handleSetCustomTime = useCallback(
    (hours: number, minutes: number) => {
      const currentNow = Date.now();
      const offsetMs = createCustomClockOffset(hours, minutes, 0, currentNow);
      setNowMs(currentNow);
      setClockSettings((prev) => ({
        ...prev,
        mode: 'custom',
        offsetMs
      }));
      const formatted = formatClockTime(new Date(currentNow + offsetMs), {
        use24Hour: clockSettings.use24Hour
      });
      showRewardNotification(
        'Reloj ajustado',
        `Ahora corre a tiempo real desde las ${formatted}.`,
        '🕒'
      );
    },
    [clockSettings.use24Hour, showRewardNotification]
  );

  const handleShiftClockMinutes = useCallback((deltaMinutes: number) => {
    const currentNow = Date.now();
    setNowMs(currentNow);
    setClockSettings((prev) => {
      const baseOffset = prev.mode === 'custom' ? prev.offsetMs : 0;
      return {
        ...prev,
        mode: 'custom',
        offsetMs: shiftClockOffset(baseOffset, deltaMinutes)
      };
    });
  }, []);

  const handleSyncDeviceTime = useCallback(() => {
    const currentNow = Date.now();
    setNowMs(currentNow);
    setClockSettings((prev) => ({
      ...prev,
      mode: 'device',
      offsetMs: 0
    }));
    const formatted = formatClockTime(new Date(currentNow), {
      use24Hour: clockSettings.use24Hour
    });
    showRewardNotification(
      'Reloj sincronizado',
      `Sincronizado con tu hora real (${formatted}).`,
      '🕒'
    );
  }, [clockSettings.use24Hour, showRewardNotification]);

  const handleToggleClock24Hour = useCallback(() => {
    setClockSettings((prev) => ({
      ...prev,
      use24Hour: !prev.use24Hour
    }));
  }, []);

  const handleCycleTimeOfDay = useCallback(() => {
    haptics.tap();
    soundManager.playSelect();
    const modes: Array<'auto' | DayNightTimeOfDay> = ['auto', 'dawn', 'day', 'sunset', 'night'];
    const nextIdx = (modes.indexOf(timeOfDayMode) + 1) % modes.length;
    const nextMode = modes[nextIdx];
    setTimeOfDayMode(nextMode);

    const labels: Record<string, string> = {
      auto: 'Tiempo real automático',
      dawn: 'Amanecer cálido',
      day: 'Pleno día luminoso',
      sunset: 'Atardecer crepuscular',
      night: 'Noche estrellada'
    };

    showRewardNotification(
      'Ciclo Día / Noche',
      `Ambiente visual: ${labels[nextMode]}`,
      nextMode === 'night' ? '🌙' : nextMode === 'dawn' ? '🌅' : nextMode === 'sunset' ? '🌇' : '☀️'
    );
  }, [timeOfDayMode, showRewardNotification]);

  const handleToggleSound = useCallback(() => {
    haptics.tap();
    const next = !soundEnabled;
    setSoundEnabledState(next);
    soundManager.setEnabled(next);
    if (next) {
      soundManager.unlockAudio();
      soundManager.playSelect();
    }
  }, [soundEnabled]);

  const handleToggleHaptics = useCallback(() => {
    const next = !hapticsEnabled;
    setHapticsEnabledState(next);
    haptics.setEnabled(next);
    if (next) haptics.confirm();
  }, [hapticsEnabled]);

  const handleToggleZumbaMusic = useCallback(() => {
    haptics.tap();
    if (isZumbaMusicPlaying) {
      zumbaAudio.stopWorkoutMusic();
      setIsZumbaMusicPlaying(false);
    } else {
      zumbaAudio.unlockAudio();
      zumbaAudio.startWorkoutMusic();
      setIsZumbaMusicPlaying(true);
    }
  }, [isZumbaMusicPlaying]);

  const handleSwitchPet = useCallback(
    (targetPet: TamagotchiState) => {
      haptics.confirm();
      soundManager.playHappy();
      updatePetInSlots(petStateRef.current);
      accumulatorsRef.current = createInitialAccumulators();
      setPetState(targetPet);
      saveState(targetPet);
      setPetSlots(loadPetSlots());
      showRewardNotification(
        'Mascota cambiada',
        `Ahora estás cuidando a ${targetPet.name} (${targetPet.species === 'dog' ? 'Perrito' : 'Pollito'} Gen ${targetPet.generation}).`,
        targetPet.species === 'dog' ? '🐶' : '🐣'
      );
    },
    [showRewardNotification]
  );

  const updateQuest = useCallback((categoryOrId: string, amount = 1) => {
    setPetState((prev) => ({
      ...prev,
      quests: prev.quests.map((q) => {
        if (q.id === categoryOrId || q.category === categoryOrId) {
          const newCurrent = Math.min(q.target, q.current + amount);
          return {
            ...q,
            current: newCurrent,
            completed: newCurrent >= q.target
          };
        }
        return q;
      })
    }));
  }, []);

  const handleDirectZumbaWorkout = useCallback(() => {
    const current = petStateRef.current;
    if (current.isDead) return;

    const today = getTodayDateString(getSimulatedDate(current));
    if (current.zumbaCompletedDate === today) {
      haptics.alert();
      soundManager.playRefuse();
      showRewardNotification(
        'Zumba completada hoy',
        'Solo se otorga 1 recompensa diaria de Zumba. ¡Vuelve mañana para otro impulso!',
        '✅'
      );
      return;
    }

    if ((current.zumbaTimerRemainingSeconds || 0) > 0) {
      haptics.tap();
      soundManager.playSelect();
      const remSec = current.zumbaTimerRemainingSeconds!;
      const m = Math.floor(remSec / 60);
      const s = remSec % 60;
      showRewardNotification(
        'Zumba en progreso',
        `Faltan ${m}m ${String(s).padStart(2, '0')}s para desbloquear +1 Día y +35% Salud.`,
        '💃'
      );
      return;
    }

    haptics.success();
    soundManager.playHappy();
    setPetState((prev) => ({
      ...prev,
      zumbaTimerRemainingSeconds: ZUMBA_SESSION_SECONDS
    }));

    if (!isZumbaMusicPlaying) {
      zumbaAudio.unlockAudio();
      zumbaAudio.startWorkoutMusic();
      setIsZumbaMusicPlaying(true);
    }

    showRewardNotification(
      'Zumba de 20 min iniciada',
      'Al terminar recibirás +1 Día (+24h) de crecimiento y +35% Salud.',
      '💃'
    );
  }, [isZumbaMusicPlaying, showRewardNotification]);

  const handleCancelZumbaWorkout = useCallback(() => {
    const current = petStateRef.current;
    if ((current.zumbaTimerRemainingSeconds || 0) <= 0 && !zumbaAudio.isMusicPlaying()) {
      return;
    }

    haptics.cancel();
    soundManager.playCancel();
    zumbaAudio.stopWorkoutMusic();
    setIsZumbaMusicPlaying(false);

    setPetState((prev) => cancelZumbaTimer(prev));
    showRewardNotification(
      'Baile cancelado',
      'Se detuvo el temporizador de Zumba y la música.',
      '⏹️'
    );
  }, [showRewardNotification]);

  const handleManualZumbaComplete = useCallback(
    (minutes: number, calories: number) => {
      const current = petStateRef.current;
      if (current.isDead) return;

      const cleanMinutes = Math.max(1, Math.round(minutes));
      const cleanCalories = Math.max(1, Math.round(calories));
      const today = getTodayDateString(getSimulatedDate(current));
      const alreadyRewarded = current.zumbaCompletedDate === today;
      const prevTodayMinutes = current.zumbaData?.todayMinutesCompleted || 0;
      const nextTodayMinutes = prevTodayMinutes + cleanMinutes;
      const reachedDailyGoalNow = !alreadyRewarded && nextTodayMinutes >= 20;

      haptics.success();
      soundManager.playZumbaFinishBeep();
      if (zumbaAudio.isMusicPlaying()) {
        zumbaAudio.stopWorkoutMusic();
        setIsZumbaMusicPlaying(false);
      }

      const bonusSeconds = reachedDailyGoalNow ? SECONDS_PER_DAY : 0;
      const hpGain = reachedDailyGoalNow
        ? 35
        : alreadyRewarded
        ? Math.min(10, Math.max(2, Math.round(cleanMinutes * 0.5)))
        : Math.min(15, Math.max(2, Math.round(cleanMinutes * 0.75)));

      const totalEffective = current.elapsedSeconds + current.growthBonusSeconds + bonusSeconds;
      const evolvedStage = Math.max(current.stage, calculateStageForSeconds(totalEffective));
      const evolvedNow = evolvedStage > current.stage;

      setPetState((prev) => {
        if (prev.isDead) return prev;
        const currentHp = typeof prev.healthPercent === 'number' ? prev.healthPercent : 100;
        const newHp = Math.min(100, currentHp + hpGain);
        const prevToday = prev.zumbaData?.todayMinutesCompleted || 0;
        const nextToday = prevToday + cleanMinutes;
        const prevAlready = prev.zumbaCompletedDate === today;
        const hitGoal = !prevAlready && nextToday >= 20;

        const nextBonusSeconds = prev.growthBonusSeconds + (hitGoal ? SECONDS_PER_DAY : 0);
        const nextTotalEffective = prev.elapsedSeconds + nextBonusSeconds;
        const nextStage = Math.max(prev.stage, calculateStageForSeconds(nextTotalEffective));
        const totalMinutesEver = (prev.zumbaData?.totalMinutesEver || 0) + cleanMinutes;

        let baseAchs = (prev.achievements || generateInitialAchievements()).map((a) => {
          if (a.id === 'rhythm_king') {
            const sessions = Math.max(a.current, Math.floor(totalMinutesEver / 20));
            return { ...a, current: sessions, unlocked: a.unlocked || sessions >= a.target };
          }
          return a;
        });
        baseAchs = syncVeteranAchievement(baseAchs, nextStage, newHp);
        const finalAchs = applyBrinkOfAbyssUnlock(baseAchs, newHp, prev.lowestHealthRecorded);

        const nextStreak = hitGoal
          ? calculateNextZumbaStreak(prev.zumbaData, today)
          : prev.zumbaData?.currentStreakDays || 0;

        return {
          ...prev,
          growthBonusSeconds: nextBonusSeconds,
          ageDays: Math.min(7, Math.floor(nextTotalEffective / SECONDS_PER_DAY) + 1),
          stage: nextStage,
          healthPercent: newHp,
          happyHearts: hitGoal
            ? 4
            : Math.min(4, prev.happyHearts + (cleanMinutes >= 5 ? 1 : 0)),
          hungryHearts: hitGoal ? Math.max(3, prev.hungryHearts) : prev.hungryHearts,
          discipline: hitGoal ? Math.min(100, prev.discipline + 20) : prev.discipline,
          zumbaTimerRemainingSeconds: hitGoal ? 0 : prev.zumbaTimerRemainingSeconds,
          zumbaCompletedDate: hitGoal ? today : prev.zumbaCompletedDate,
          zumbaData: {
            ...prev.zumbaData,
            todayMinutesCompleted: nextToday,
            currentStreakDays: nextStreak,
            totalMinutesEver,
            totalCaloriesBurned: (prev.zumbaData?.totalCaloriesBurned || 0) + cleanCalories,
            lastZumbaDate: hitGoal ? today : prev.zumbaData?.lastZumbaDate || ''
          },
          quests: prev.quests.map((q) => {
            if (q.category === 'zumba' || q.id === 'quest-zumba') {
              const nextQCurrent = Math.min(q.target, q.current + cleanMinutes);
              const isCompleted = nextQCurrent >= q.target;
              return {
                ...q,
                current: nextQCurrent,
                completed: q.completed || isCompleted,
                claimed: q.claimed || hitGoal
              };
            }
            return q;
          }),
          achievements: finalAchs
        };
      });

      if (evolvedNow) {
        if (evolvedStage === EvolutionStage.BABY_CHICK) {
          soundManager.playEggHatch();
        } else {
          soundManager.playHappy();
        }
      }

      showRewardNotification(
        evolvedNow
          ? evolvedStage === EvolutionStage.ADULT_CHICK
            ? current.species === 'dog'
              ? '¡Perro Campeón!'
              : '¡Pollo Adulto!'
            : '¡Evolución con Zumba!'
          : reachedDailyGoalNow
          ? '🏆 ¡Meta Diaria de Zumba Alcanzada!'
          : '¡Entrenamiento guardado!',
        reachedDailyGoalNow
          ? '¡Completaste 20 min hoy! +1 Día (+24h) de crecimiento, +35% Salud y Felicidad al máximo.'
          : alreadyRewarded
          ? `Sumaste ${cleanMinutes} min y ${cleanCalories} kcal extra (+${hpGain}% Salud).`
          : `Sumaste ${cleanMinutes} min (${nextTodayMinutes}/20 min hoy · +${hpGain}% Salud). Completa 20 min para ganar +1 Día (+24h).`,
        evolvedNow ? (current.species === 'dog' ? '🐶' : '🐣') : reachedDailyGoalNow ? '🏆' : '💃'
      );
    },
    [showRewardNotification]
  );

  const handleFeedMeal = useCallback(() => {
    const current = petStateRef.current;
    if (current.isDead || current.isSleeping) return;
    if (current.species !== 'dog' && current.stage < EvolutionStage.BABY_CHICK) return;
    haptics.confirm();
    const willPoop = Math.random() < 0.4 && current.poopCount < 4;
    if (willPoop) soundManager.playPoop();
    setPetState((prev) => {
      if (prev.isDead || prev.isSleeping) return prev;
      const currentHp = typeof prev.healthPercent === 'number' ? prev.healthPercent : 100;
      const newHp = Math.min(100, currentHp + 5);
      return {
        ...prev,
        healthPercent: newHp,
        hungryHearts: Math.min(4, prev.hungryHearts + 1),
        weightGrams: prev.weightGrams + 1,
        poopCount: willPoop ? prev.poopCount + 1 : prev.poopCount,
        needsAttention: prev.happyHearts === 0 || prev.isSick,
        achievements: applyBrinkOfAbyssUnlock(prev.achievements, newHp, prev.lowestHealthRecorded)
      };
    });
    updateQuest('quest-feed', 1);
  }, [updateQuest]);

  const handleFeedSnack = useCallback(() => {
    const current = petStateRef.current;
    if (current.isDead || current.isSleeping) return;
    if (current.species !== 'dog' && current.stage < EvolutionStage.BABY_CHICK) return;
    haptics.tap();
    setPetState((prev) => {
      if (prev.isDead || prev.isSleeping) return prev;
      return {
        ...prev,
        happyHearts: Math.min(4, prev.happyHearts + 1),
        weightGrams: prev.weightGrams + 2,
        snacksEaten: prev.snacksEaten + 1,
        needsAttention: prev.hungryHearts === 0 || prev.isSick
      };
    });
  }, []);

  const handleToggleSleep = useCallback(() => {
    const current = petStateRef.current;
    if (current.isDead) return;
    const isCurrentlySleeping = current.isSleeping || !current.lightsOn;
    haptics.confirm();

    if (isCurrentlySleeping) {
      soundManager.playPetChirp();
      setPetState((prev) => ({
        ...prev,
        lightsOn: true,
        isSleeping: false,
        sleepStartSeconds: undefined
      }));
      showRewardNotification('¡Mascota despierta!', `${current.name} se despertó con energía.`, '☀️');
    } else {
      soundManager.playSleepZzz();
      setPetState((prev) => {
        if (prev.isDead) return prev;
        const currentHp = typeof prev.healthPercent === 'number' ? prev.healthPercent : 100;
        const newHp = Math.min(100, currentHp + 20);
        return {
          ...prev,
          lightsOn: false,
          isSleeping: true,
          healthPercent: newHp,
          sleepStartSeconds: prev.elapsedSeconds,
          achievements: applyBrinkOfAbyssUnlock(prev.achievements, newHp, prev.lowestHealthRecorded)
        };
      });
      showRewardNotification(
        '¡A dormir!',
        `${current.name} descansa con manta térmica (+20% Salud).`,
        '🌙'
      );
    }
  }, [showRewardNotification]);

  const handleDrinkWater = useCallback(() => {
    const current = petStateRef.current;
    if (current.isDead) return;
    const todayStr = getTodayDateString(getSimulatedDate(current));
    const habits = current.ownerHabits || getInitialOwnerHabits();
    const currentWater = habits.lastWaterDate === todayStr ? habits.waterGlassesToday : 0;
    if (currentWater >= 8) return;

    haptics.confirm();
    soundManager.playSelect();

    setPetState((prev) => {
      if (prev.isDead) return prev;
      const prevHabits = prev.ownerHabits || getInitialOwnerHabits();
      const waterToday = prevHabits.lastWaterDate === todayStr ? prevHabits.waterGlassesToday : 0;
      if (waterToday >= 8) return prev;
      const newWater = waterToday + 1;
      const totalWater = (prevHabits.totalWaterLogged || 0) + 1;
      const currentHp = typeof prev.healthPercent === 'number' ? prev.healthPercent : 100;
      const newHp = Math.min(100, currentHp + 3);

      const updatedHabits: OwnerHabitsState = {
        ...prevHabits,
        waterGlassesToday: newWater,
        lastWaterDate: todayStr,
        totalWaterLogged: totalWater
      };

      const achs = (prev.achievements || generateInitialAchievements()).map((a) => {
        if (a.id === 'hydration_master') {
          return { ...a, current: Math.max(a.current, newWater), unlocked: a.unlocked || newWater >= 8 };
        }
        return a;
      });

      return {
        ...prev,
        healthPercent: newHp,
        ownerHabits: updatedHabits,
        achievements: applyBrinkOfAbyssUnlock(achs, newHp, prev.lowestHealthRecorded)
      };
    });

    showRewardNotification(
      'Vaso de agua registrado',
      `Hidratación ${currentWater + 1}/8 · +3% Salud Vital para ${current.name}.`,
      '💧'
    );
  }, [showRewardNotification]);

  const handleTakePills = useCallback(() => {
    const current = petStateRef.current;
    if (current.isDead) return;
    const todayStr = getTodayDateString(getSimulatedDate(current));
    const habits = current.ownerHabits || getInitialOwnerHabits();
    if (habits.pillsTakenToday && habits.lastPillDate === todayStr) return;

    haptics.success();
    soundManager.playSelect();

    setPetState((prev) => {
      if (prev.isDead) return prev;
      const prevHabits = prev.ownerHabits || getInitialOwnerHabits();
      if (prevHabits.pillsTakenToday && prevHabits.lastPillDate === todayStr) return prev;

      const totalPillDays = (prevHabits.totalPillDays || 0) + 1;
      const currentHp = typeof prev.healthPercent === 'number' ? prev.healthPercent : 100;
      const newHp = Math.min(100, currentHp + 15);

      const updatedHabits: OwnerHabitsState = {
        ...prevHabits,
        pillsTakenToday: true,
        lastPillDate: todayStr,
        totalPillDays
      };

      const achs = (prev.achievements || generateInitialAchievements()).map((a) => {
        if (a.id === 'medication_champion') {
          return { ...a, current: totalPillDays, unlocked: a.unlocked || totalPillDays >= 3 };
        }
        return a;
      });

      return {
        ...prev,
        healthPercent: newHp,
        isSick: false,
        sickDosesNeeded: 0,
        snacksEaten: 0,
        needsAttention: prev.hungryHearts === 0 || prev.happyHearts === 0 || prev.poopCount >= 2,
        ownerHabits: updatedHabits,
        achievements: applyBrinkOfAbyssUnlock(achs, newHp, prev.lowestHealthRecorded)
      };
    });

    showRewardNotification(
      'Medicación registrada',
      `+15% Salud y escudo preventivo activado para ${current.name}.`,
      '💊'
    );
  }, [showRewardNotification]);

  const handleCompleteSleepRoutine = useCallback(() => {
    const current = petStateRef.current;
    if (current.isDead) return;
    const todayStr = getTodayDateString(getSimulatedDate(current));
    if (current.isSleeping) {
      handleToggleSleep();
      return;
    }

    haptics.success();
    soundManager.playSleepZzz();

    setPetState((prev) => {
      if (prev.isDead) return prev;
      const habits = prev.ownerHabits || getInitialOwnerHabits();
      const totalSleepRoutines = (habits.totalSleepRoutines || 0) + 1;
      const currentHp = typeof prev.healthPercent === 'number' ? prev.healthPercent : 100;
      const newHp = Math.min(100, currentHp + 20);

      const updatedHabits: OwnerHabitsState = {
        ...habits,
        sleepRoutineDoneToday: true,
        lastSleepRoutineDate: todayStr,
        totalSleepRoutines
      };

      const achs = (prev.achievements || generateInitialAchievements()).map((a) =>
        a.id === 'restful_sleep' ? { ...a, current: 1, unlocked: true } : a
      );

      return {
        ...prev,
        isSleeping: true,
        lightsOn: false,
        sleepStartSeconds: prev.elapsedSeconds,
        healthPercent: newHp,
        ownerHabits: updatedHabits,
        achievements: applyBrinkOfAbyssUnlock(achs, newHp, prev.lowestHealthRecorded)
      };
    });

    showRewardNotification(
      'Rutina de sueño iniciada',
      'Luces apagadas y manta térmica activada (+20% Salud).',
      '🌙'
    );
  }, [handleToggleSleep, showRewardNotification]);

  const handleCleanPoop = useCallback(() => {
    if (petStateRef.current.isDead) return;
    haptics.confirm();
    setPetState((prev) => {
      if (prev.isDead) return prev;
      const currentHp = typeof prev.healthPercent === 'number' ? prev.healthPercent : 100;
      const newHp = Math.min(100, currentHp + 10);
      const poopCleaned = (prev.poopCleanedCount || 0) + 1;
      const achs = (prev.achievements || generateInitialAchievements()).map((a) => {
        if (a.id === 'spotless_home') {
          return { ...a, current: poopCleaned, unlocked: a.unlocked || poopCleaned >= 10 };
        }
        return a;
      });
      return {
        ...prev,
        healthPercent: newHp,
        poopCount: 0,
        poopCleanedCount: poopCleaned,
        achievements: applyBrinkOfAbyssUnlock(achs, newHp, prev.lowestHealthRecorded),
        needsAttention: prev.hungryHearts === 0 || prev.happyHearts === 0 || prev.isSick
      };
    });
    updateQuest('hygiene', 1);
  }, [updateQuest]);

  const handleGiveMedicine = useCallback(() => {
    if (petStateRef.current.isDead) return;
    haptics.confirm();
    setPetState((prev) => {
      if (prev.isDead) return prev;
      const remainingDoses = prev.sickDosesNeeded - 1;
      const isCured = remainingDoses <= 0;
      const currentHp = typeof prev.healthPercent === 'number' ? prev.healthPercent : 100;
      const newHp = Math.min(100, currentHp + 25);
      return {
        ...prev,
        healthPercent: newHp,
        isSick: !isCured,
        sickDosesNeeded: Math.max(0, remainingDoses),
        snacksEaten: isCured ? 0 : prev.snacksEaten,
        needsAttention: !isCured,
        achievements: applyBrinkOfAbyssUnlock(prev.achievements, newHp, prev.lowestHealthRecorded)
      };
    });
  }, []);

  const handleDiscipline = useCallback(() => {
    if (petStateRef.current.isDead) return;
    haptics.tap();
    setPetState((prev) => {
      if (prev.isDead) return prev;
      return {
        ...prev,
        discipline: Math.min(100, prev.discipline + 25)
      };
    });
  }, []);

  const handleMiniGameComplete = useCallback(
    (won: boolean) => {
      if (petStateRef.current.isDead) return;
      if (won) haptics.success();
      else haptics.tap();

      setPetState((prev) => {
        if (prev.isDead) return prev;
        const currentHp = typeof prev.healthPercent === 'number' ? prev.healthPercent : 100;
        const newHp = won ? Math.min(100, currentHp + 15) : currentHp;
        const minigamesWon = won ? (prev.minigamesWonCount || 0) + 1 : prev.minigamesWonCount || 0;
        const nextBonusSeconds = won ? prev.growthBonusSeconds + 1800 : prev.growthBonusSeconds;
        const totalEffective = prev.elapsedSeconds + nextBonusSeconds;
        const nextStage = Math.max(prev.stage, calculateStageForSeconds(totalEffective));
        let achs = (prev.achievements || generateInitialAchievements()).map((a) => {
          if (a.id === 'minigame_master') {
            return { ...a, current: minigamesWon, unlocked: a.unlocked || minigamesWon >= 5 };
          }
          return a;
        });
        achs = syncVeteranAchievement(achs, nextStage, newHp);

        return {
          ...prev,
          healthPercent: newHp,
          happyHearts: won ? Math.min(4, prev.happyHearts + 1) : prev.happyHearts,
          weightGrams: Math.max(5, prev.weightGrams - (won ? 2 : 1)),
          growthBonusSeconds: nextBonusSeconds,
          ageDays: Math.min(7, Math.floor(totalEffective / SECONDS_PER_DAY) + 1),
          stage: nextStage,
          minigamesWonCount: minigamesWon,
          achievements: applyBrinkOfAbyssUnlock(achs, newHp, prev.lowestHealthRecorded)
        };
      });

      if (won) {
        updateQuest('game', 1);
        showRewardNotification(
          '¡Mini-juego ganado!',
          '+15% Salud Vital y +30 min de crecimiento acelerado.',
          '🎮'
        );
      }
    },
    [updateQuest, showRewardNotification]
  );

  const handlePet = useCallback(() => {
    if (petStateRef.current.isDead) return;
    haptics.pet();
    soundManager.playPetChirp();
    setPetState((prev) => {
      if (prev.isDead) return prev;
      const currentHp = typeof prev.healthPercent === 'number' ? prev.healthPercent : 100;
      const newHp = Math.min(100, currentHp + 3);
      const petsGiven = (prev.petsGivenCount || 0) + 1;
      const achs = (prev.achievements || generateInitialAchievements()).map((a) => {
        if (a.id === 'loving_caregiver') {
          return { ...a, current: petsGiven, unlocked: a.unlocked || petsGiven >= 25 };
        }
        return a;
      });
      return {
        ...prev,
        healthPercent: newHp,
        happyHearts: Math.min(4, prev.happyHearts + 1),
        discipline: Math.min(100, prev.discipline + 2),
        petsGivenCount: petsGiven,
        achievements: applyBrinkOfAbyssUnlock(achs, newHp, prev.lowestHealthRecorded)
      };
    });
    updateQuest('quest-pet', 1);
  }, [updateQuest]);

  const handleClaimQuest = useCallback(
    (questId: string) => {
      const current = petStateRef.current;
      if (current.isDead) return;
      const targetQuest = current.quests.find((q) => q.id === questId);
      if (!targetQuest || targetQuest.claimed || targetQuest.current < targetQuest.target) {
        return;
      }

      haptics.success();
      soundManager.playHappy();
      const today = getTodayDateString(getSimulatedDate(current));
      const alreadyZumbaSnapshot = current.zumbaCompletedDate === today;

      let toastMessage = '¡Reto diario completado!';
      if (questId === 'quest-feed') toastMessage = '+1 Corazón de Hambre, +15% Disciplina y +10% Salud.';
      else if (questId === 'quest-game') toastMessage = '+2 Corazones de Felicidad y +10% Salud.';
      else if (questId === 'quest-clean') toastMessage = 'Inmunidad contra enfermedades activa por 6 horas.';
      else if (questId === 'quest-pet') toastMessage = '+20% Disciplina y Buena Conducta.';
      else if (questId === 'quest-zumba') {
        toastMessage = alreadyZumbaSnapshot
          ? '+1 hora de impulso y +10% Salud Vital.'
          : '+1 Día (+24h) de Crecimiento y +35% Salud Vital.';
      }

      setPetState((prev) => {
        if (prev.isDead) return prev;
        const quest = prev.quests.find((q) => q.id === questId);
        if (!quest || quest.claimed || quest.current < quest.target) return prev;

        const currentHp = typeof prev.healthPercent === 'number' ? prev.healthPercent : 100;
        let nextHp = currentHp;
        let nextHungry = prev.hungryHearts;
        let nextHappy = prev.happyHearts;
        let nextDiscipline = prev.discipline;
        let nextBonusSeconds = prev.growthBonusSeconds;
        let nextImmunity = prev.immunityUntilElapsedSeconds;
        let nextZumbaCompleted = prev.zumbaCompletedDate;
        let nextZumbaData = prev.zumbaData;

        if (questId === 'quest-feed') {
          nextHungry = Math.min(4, prev.hungryHearts + 1);
          nextDiscipline = Math.min(100, prev.discipline + 15);
          nextHp = Math.min(100, currentHp + 10);
        } else if (questId === 'quest-game') {
          nextHappy = Math.min(4, prev.happyHearts + 2);
          nextHp = Math.min(100, currentHp + 10);
        } else if (questId === 'quest-clean') {
          nextImmunity = prev.elapsedSeconds + 6 * 3600;
          nextHp = Math.min(100, currentHp + 10);
        } else if (questId === 'quest-pet') {
          nextDiscipline = Math.min(100, prev.discipline + 20);
          nextHp = Math.min(100, currentHp + 5);
        } else if (questId === 'quest-zumba') {
          const alreadyZumba = prev.zumbaCompletedDate === today;
          if (!alreadyZumba) {
            nextBonusSeconds += SECONDS_PER_DAY;
            nextHp = Math.min(100, currentHp + 35);
            nextZumbaCompleted = today;
            nextZumbaData = {
              ...prev.zumbaData,
              currentStreakDays: calculateNextZumbaStreak(prev.zumbaData, today),
              lastZumbaDate: today
            };
          } else {
            nextBonusSeconds += 3600;
            nextHp = Math.min(100, currentHp + 10);
          }
        }

        const totalEffective = prev.elapsedSeconds + nextBonusSeconds;
        const nextStage = Math.max(prev.stage, calculateStageForSeconds(totalEffective));
        const syncedAchs = syncVeteranAchievement(prev.achievements, nextStage, nextHp);

        return {
          ...prev,
          healthPercent: nextHp,
          hungryHearts: nextHungry,
          happyHearts: nextHappy,
          discipline: nextDiscipline,
          growthBonusSeconds: nextBonusSeconds,
          ageDays: Math.min(7, Math.floor(totalEffective / SECONDS_PER_DAY) + 1),
          stage: nextStage,
          immunityUntilElapsedSeconds: nextImmunity,
          zumbaCompletedDate: nextZumbaCompleted,
          zumbaData: nextZumbaData,
          quests: prev.quests.map((q) => (q.id === questId ? { ...q, claimed: true } : q)),
          achievements: applyBrinkOfAbyssUnlock(syncedAchs, nextHp, prev.lowestHealthRecorded)
        };
      });

      showRewardNotification('Recompensa reclamada', toastMessage, '🎁');
    },
    [showRewardNotification]
  );

  const handleConfirmNewPet = useCallback(
    (name: string, species: PetSpecies = 'chick', ownerGender?: OwnerGender) => {
      haptics.success();
      accumulatorsRef.current = createInitialAccumulators();
      const prevPet = petStateRef.current;
      const existingSlots = loadPetSlots();
      const maxGen = existingSlots.reduce(
        (max, slot) => Math.max(max, slot.generation || 1),
        prevPet.generation || 1
      );
      if (prevPet.isDead) {
        removePetSlot({ id: prevPet.id, generation: prevPet.generation, species: prevPet.species });
      }
      const nextGen = maxGen + 1;
      const newState = resetToNewEgg(name, nextGen, prevPet.achievements, species, ownerGender);
      setPetState(newState);
      setPetSlots(loadPetSlots());
      showRewardNotification(
        species === 'dog' ? '¡Nuevo cachorrito adoptado!' : '¡Nuevo huevo iniciado!',
        `Generación ${nextGen} lista para cuidar.`,
        species === 'dog' ? '🐶' : '🥚'
      );
    },
    [showRewardNotification]
  );

  const handleRenamePet = useCallback(
    (targetPet: TamagotchiState, newName: string): { valid: boolean; error?: string } => {
      const currentSlots = loadPetSlots();
      const result = renamePetInSlots(currentSlots, petStateRef.current, targetPet, newName);
      if (!result.valid) {
        haptics.alert();
        soundManager.playRefuse();
        return { valid: false, error: result.error };
      }

      haptics.confirm();
      soundManager.playSelect();
      savePetSlots(result.slots);
      setPetSlots(result.slots);

      if (isSamePetSlot(petStateRef.current, targetPet)) {
        saveState(result.activePet);
        setPetState(result.activePet);
      }

      showRewardNotification(
        'Nombre actualizado',
        `Ahora se llama ${result.activePet.id === targetPet.id ? result.activePet.name : newName.trim().slice(0, 15)}.`,
        targetPet.species === 'dog' ? '🐶' : '🐣'
      );
      return { valid: true };
    },
    [showRewardNotification]
  );

  const handleDeletePet = useCallback(
    (targetPet: TamagotchiState) => {
      haptics.confirm();
      soundManager.playCancel();
      const currentSlots = loadPetSlots();
      const result = deletePetFromSlots(currentSlots, petStateRef.current, targetPet, () =>
        resetToNewEgg('Piolín', 1, petStateRef.current.achievements, 'chick')
      );

      if (result.deletedWasLast) {
        if (zumbaAudio.isMusicPlaying()) {
          zumbaAudio.stopWorkoutMusic();
        }
        setIsZumbaMusicPlaying(false);
        accumulatorsRef.current = createInitialAccumulators();
        savePetSlots(result.slots);
        saveState(result.nextActivePet);
        setPetSlots(result.slots);
        setPetState(result.nextActivePet);
        showRewardNotification(
          'Mascota eliminada',
          `${targetPet.name} fue eliminada. Se inició una nueva generación limpia (${result.nextActivePet.name}).`,
          '🥚'
        );
        return;
      }

      savePetSlots(result.slots);
      setPetSlots(result.slots);

      if (result.deletedWasActive) {
        if (zumbaAudio.isMusicPlaying()) {
          zumbaAudio.stopWorkoutMusic();
        }
        setIsZumbaMusicPlaying(false);
        accumulatorsRef.current = createInitialAccumulators();
        saveState(result.nextActivePet);
        setPetState(result.nextActivePet);
        showRewardNotification(
          'Mascota eliminada',
          `${targetPet.name} fue eliminada. Ahora cuidas a ${result.nextActivePet.name}.`,
          result.nextActivePet.species === 'dog' ? '🐶' : '🐣'
        );
      } else {
        showRewardNotification(
          'Mascota eliminada',
          `${targetPet.name} fue eliminada de tu lista.`,
          '🗑️'
        );
      }
    },
    [showRewardNotification]
  );

  const handleAdvanceHours = useCallback(
    (hours: number) => {
      haptics.tap();
      const { nextState, events } = advanceHours(petStateRef.current, hours);
      setPetState(nextState);
      dispatchSimulationEvents(events);
    },
    [dispatchSimulationEvents]
  );

  const handleAdvanceDay = useCallback(
    (daysCount = 1) => {
      handleAdvanceHours(daysCount * 24);
    },
    [handleAdvanceHours]
  );

  const handleRestoreFullHealth = useCallback(() => {
    if (petStateRef.current.isDead) return;
    haptics.success();
    soundManager.playHappy();
    setPetState((prev) => {
      if (prev.isDead) return prev;
      return {
        ...prev,
        healthPercent: 100,
        achievements: applyBrinkOfAbyssUnlock(prev.achievements, 100, prev.lowestHealthRecorded)
      };
    });
    showRewardNotification('Salud restaurada', 'La salud vital se fijó en 100%.', '💚');
  }, [showRewardNotification]);

  const handleSetSpeedMultiplier = useCallback((speed: number) => {
    haptics.tap();
    setPetState((prev) => ({ ...prev, simulationSpeedMultiplier: speed }));
  }, []);

  const handleExportBackupJson = useCallback((): string => {
    const payload = createBackupPayload({
      activePet: petStateRef.current,
      petSlots: loadPetSlots(),
      graveyardRecords: loadGraveyard(),
      theme,
      displayMode,
      clockSettings: clockSettingsRef.current,
      notificationSettings: getNotificationSettings(),
      hapticsEnabled
    });
    return JSON.stringify(payload, null, 2);
  }, [theme, displayMode, hapticsEnabled]);

  const handleImportBackupJson = useCallback(
    (rawJson: string): { valid: boolean; error?: string } => {
      const parsed = parseAndValidateBackup(rawJson);
      if (parsed.valid === false) {
        return { valid: false, error: parsed.error };
      }

      const { payload } = parsed;
      accumulatorsRef.current = createInitialAccumulators();

      savePetSlots(payload.petSlots);
      saveState(payload.activePet);
      saveGraveyard(payload.graveyardRecords);
      saveClockSettings(payload.clockSettings);
      if (payload.notificationSettings) {
        saveNotificationSettings(payload.notificationSettings);
      }
      if (typeof payload.hapticsEnabled === 'boolean') {
        haptics.setEnabled(payload.hapticsEnabled);
        setHapticsEnabledState(payload.hapticsEnabled);
      }

      setTheme(payload.theme);
      setDisplayMode(payload.displayMode);
      setClockSettings(payload.clockSettings);
      setGraveyardRecords(payload.graveyardRecords);
      setPetSlots(payload.petSlots);
      setPetState(payload.activePet);

      showRewardNotification(
        'Respaldo restaurado',
        `Se recuperó a ${payload.activePet.name} y ${payload.petSlots.length} ${
          payload.petSlots.length === 1 ? 'mascota' : 'mascotas'
        }.`,
        '🛡️'
      );
      return { valid: true };
    },
    [setTheme, setDisplayMode, showRewardNotification]
  );

  return {
    petState,
    petSlots,
    graveyardRecords,
    setGraveyardRecords,
    theme,
    setTheme,
    displayMode,
    setDisplayMode,
    timeOfDayMode,
    activeTimeOfDay,
    clockDate,
    clockSettings,
    simulatedDate,
    handleSetCustomTime,
    handleShiftClockMinutes,
    handleSyncDeviceTime,
    handleToggleClock24Hour,
    handleCycleTimeOfDay,
    isZumbaMusicPlaying,
    handleToggleZumbaMusic,
    soundEnabled,
    handleToggleSound,
    hapticsEnabled,
    handleToggleHaptics,
    rewardToast,
    showRewardNotification,
    dismissToast,
    handleSwitchPet,
    handleDirectZumbaWorkout,
    handleCancelZumbaWorkout,
    handleManualZumbaComplete,
    handleFeedMeal,
    handleFeedSnack,
    handleToggleSleep,
    handleDrinkWater,
    handleTakePills,
    handleCompleteSleepRoutine,
    handleCleanPoop,
    handleGiveMedicine,
    handleDiscipline,
    handleMiniGameComplete,
    handlePet,
    handleClaimQuest,
    handleConfirmNewPet,
    handleRenamePet,
    handleDeletePet,
    handleAdvanceHours,
    handleAdvanceDay,
    handleRestoreFullHealth,
    handleSetSpeedMultiplier,
    handleExportBackupJson,
    handleImportBackupJson
  };
}
