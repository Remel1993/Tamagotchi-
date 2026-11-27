import {
  EvolutionStage,
  GraveyardRecord,
  TamagotchiState
} from '../types/tamagotchi';
import {
  SECONDS_PER_DAY,
  calculateStageForSeconds,
  getStageConfig,
  generateDailyQuests,
  generateInitialAchievements,
  getInitialOwnerHabits,
  getTodayDateString,
  getSimulatedDate
} from './storage';

export interface SimulationAccumulators {
  hungerSec: number;
  happySec: number;
  poopSec: number;
  disciplineSec: number;
  sicknessCheckSec: number;
  naturalSicknessSec: number;
}

export type SoundEffectType =
  | 'happy'
  | 'eggHatch'
  | 'poop'
  | 'attentionCall'
  | 'refuse'
  | 'deathFuneral'
  | 'select';

export type SimulationEvent =
  | { type: 'sound'; sound: SoundEffectType }
  | { type: 'toast'; title: string; description: string; icon: string }
  | { type: 'stop_zumba_music' }
  | { type: 'graveyard_record'; record: Omit<GraveyardRecord, 'id' | 'flowersPlaced'> };

export const EIGHT_HOURS_SECONDS = 8 * 3600;
export const ZUMBA_SESSION_SECONDS = 20 * 60;

export function createInitialAccumulators(): SimulationAccumulators {
  return {
    hungerSec: 0,
    happySec: 0,
    poopSec: 0,
    disciplineSec: 0,
    sicknessCheckSec: 0,
    naturalSicknessSec: 0
  };
}

export function buildGraveyardPayload(
  state: TamagotchiState,
  reason: NonNullable<TamagotchiState['deathReason']>,
  nowDate = new Date()
): Omit<GraveyardRecord, 'id' | 'flowersPlaced'> {
  let reasonText = 'Inanición por falta de alimento';
  if (reason === 'quest_neglect') {
    reasonText = 'El huevo se enfrió y falleció por descuido de retos diarios y falta de calor';
  } else if (reason === 'sickness') {
    reasonText = 'Enfermedad grave no tratada con medicina';
  } else if (reason === 'poop_neglect') {
    reasonText = 'Infección por acumulación de suciedad';
  } else if (reason === 'depression') {
    reasonText = 'Tristeza profunda por falta de juegos y cariño';
  }

  const stageConfig = getStageConfig(state.stage, state.species);

  return {
    name: state.name,
    species: state.species,
    generation: state.generation,
    stageReached: state.stage,
    stageName: stageConfig?.name || 'Mascota',
    ageDays: state.ageDays,
    totalTimeAliveSeconds: state.elapsedSeconds,
    deathReason: reason,
    deathReasonText: reasonText,
    deathDate: nowDate.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }),
    epitaph: 'Un compañero que recordaremos siempre. ¡Cuida a la próxima generación!',
    zumbaMinutesLogged: state.zumbaData?.totalMinutesEver || 0
  };
}

export function finalizeDeath(
  state: TamagotchiState,
  reason: NonNullable<TamagotchiState['deathReason']>,
  nowTimestamp = Date.now()
): { nextState: TamagotchiState; events: SimulationEvent[] } {
  const record = buildGraveyardPayload(state, reason, new Date(nowTimestamp));
  const nextState: TamagotchiState = {
    ...state,
    healthPercent: 0,
    isDead: true,
    stage: EvolutionStage.DEAD,
    deathReason: reason,
    deathTime: nowTimestamp,
    needsAttention: false,
    zumbaTimerRemainingSeconds: 0
  };

  const events: SimulationEvent[] = [
    { type: 'sound', sound: 'deathFuneral' },
    { type: 'stop_zumba_music' },
    { type: 'graveyard_record', record }
  ];

  return { nextState, events };
}

export interface StepSimulationOptions {
  todayStr: string;
  nowTimestamp?: number;
  rng?: () => number;
}

/**
 * Pure, deterministic simulation step using time accumulators.
 * Handles 1x, 10x, 60x, and 3600x simulation speeds without skipping events.
 */
export function stepSimulationTick(
  state: TamagotchiState,
  acc: SimulationAccumulators,
  dtSeconds: number,
  options: StepSimulationOptions
): {
  nextState: TamagotchiState;
  nextAcc: SimulationAccumulators;
  events: SimulationEvent[];
} {
  if (state.isDead || dtSeconds <= 0) {
    return { nextState: state, nextAcc: acc, events: [] };
  }

  const rng = options.rng ?? Math.random;
  const nowTimestamp = options.nowTimestamp ?? Date.now();
  const events: SimulationEvent[] = [];
  const speed = state.simulationSpeedMultiplier || 1;
  const addSeconds = dtSeconds * speed;

  const updated: TamagotchiState = {
    ...state,
    elapsedSeconds: state.elapsedSeconds + addSeconds
  };

  // 0. Midnight rollover check if app remains open across days
  if (updated.lastQuestResetDate !== options.todayStr) {
    const prevHabits = updated.ownerHabits || getInitialOwnerHabits();
    updated.quests = generateDailyQuests();
    updated.lastQuestResetDate = options.todayStr;
    updated.zumbaData = {
      ...updated.zumbaData,
      todayMinutesCompleted: 0,
      lastZumbaDate: options.todayStr
    };
    updated.ownerHabits = {
      ...prevHabits,
      waterGlassesToday: 0,
      lastWaterDate: options.todayStr,
      pillsTakenToday: false,
      sleepRoutineDoneToday: false
    };
  }

  const nextAcc: SimulationAccumulators = { ...acc };

  // 1. Sleep & 8-hour auto-wake cycle (single canonical check)
  let isSleeping = updated.isSleeping || !updated.lightsOn;
  let wokeUpThisTick = false;
  if (isSleeping) {
    if (updated.sleepStartSeconds === undefined) {
      updated.sleepStartSeconds = state.elapsedSeconds;
    }
    const sleepDuration = updated.elapsedSeconds - updated.sleepStartSeconds;
    if (sleepDuration >= EIGHT_HOURS_SECONDS) {
      updated.isSleeping = false;
      updated.lightsOn = true;
      updated.sleepStartSeconds = undefined;
      isSleeping = false;
      wokeUpThisTick = true;
      events.push({ type: 'sound', sound: 'happy' });
      events.push({
        type: 'toast',
        title: '☀️ ¡Buenos Días!',
        description: `${updated.name} completó sus 8 horas de sueño reparador y despertó con energía.`,
        icon: '✨'
      });
    }
  }

  // 2. 20-minute Zumba timer countdown & daily reward
  if (updated.zumbaTimerRemainingSeconds && updated.zumbaTimerRemainingSeconds > 0) {
    const decrementedSec = Math.min(updated.zumbaTimerRemainingSeconds, addSeconds);
    updated.zumbaTimerRemainingSeconds = Math.max(0, updated.zumbaTimerRemainingSeconds - decrementedSec);

    if (updated.zumbaTimerRemainingSeconds === 0) {
      const currentHp = typeof updated.healthPercent === 'number' ? updated.healthPercent : 100;
      const newHp = Math.min(100, currentHp + 35);

      updated.growthBonusSeconds += SECONDS_PER_DAY;
      updated.healthPercent = newHp;
      updated.happyHearts = 4;
      updated.hungryHearts = Math.max(3, updated.hungryHearts);
      updated.discipline = Math.min(100, (updated.discipline ?? 0) + 20);
      updated.zumbaCompletedDate = options.todayStr;
      updated.zumbaData = {
        ...updated.zumbaData,
        todayMinutesCompleted: (updated.zumbaData?.todayMinutesCompleted || 0) + 20,
        totalMinutesEver: (updated.zumbaData?.totalMinutesEver || 0) + 20,
        totalCaloriesBurned: (updated.zumbaData?.totalCaloriesBurned || 0) + 190,
        lastZumbaDate: options.todayStr
      };

      updated.quests = updated.quests.map((q) => {
        if (q.category === 'zumba' || q.id === 'quest-zumba') {
          return { ...q, current: q.target, completed: true, claimed: true };
        }
        return q;
      });

      // Update rhythm_king achievement progress
      const sessionsCompleted = Math.floor((updated.zumbaData.totalMinutesEver || 0) / 20);
      if (updated.achievements) {
        updated.achievements = updated.achievements.map((a) => {
          if (a.id === 'rhythm_king') {
            const current = Math.max(a.current, sessionsCompleted);
            return { ...a, current, unlocked: a.unlocked || current >= a.target };
          }
          return a;
        });
      }

      events.push({ type: 'sound', sound: 'happy' });
      events.push({ type: 'stop_zumba_music' });
      events.push({
        type: 'toast',
        title: '🏆 ¡Zumba de 20 Minutos Completada!',
        description:
          'Recibiste +1 Día Entero (+24h) de Crecimiento, +35% Salud Vital y Felicidad al Máximo (4/4).',
        icon: '🔥'
      });
    }
  }

  // 3. Age & 7-day evolution check (after any Zumba growth bonus)
  const totalEffectiveSeconds = updated.elapsedSeconds + updated.growthBonusSeconds;
  updated.ageDays = Math.min(7, Math.floor(totalEffectiveSeconds / SECONDS_PER_DAY) + 1);

  const newCalculatedStage = calculateStageForSeconds(totalEffectiveSeconds);
  if (newCalculatedStage > updated.stage) {
    updated.stage = newCalculatedStage;
    if (newCalculatedStage === EvolutionStage.BABY_CHICK) {
      events.push({ type: 'sound', sound: 'eggHatch' });
      events.push({
        type: 'toast',
        title: '¡Eclosión Exitosa!',
        description:
          updated.species === 'dog'
            ? `¡${updated.name} ha crecido a Cachorro Juvenil!`
            : `¡${updated.name} rompió el cascarón y nació!`,
        icon: updated.species === 'dog' ? '🐶' : '🐣'
      });
    } else if (newCalculatedStage === EvolutionStage.ADULT_CHICK) {
      events.push({ type: 'sound', sound: 'happy' });
      events.push({
        type: 'toast',
        title: updated.species === 'dog' ? '¡Perro Campeón!' : '¡Pollo Adulto!',
        description: `¡${updated.name} ha alcanzado su máximo esplendor en el Día 7!`,
        icon: '👑'
      });
    } else {
      events.push({ type: 'sound', sound: 'select' });
    }
  }

  // Update veteran_7_days achievement
  if (updated.achievements && updated.stage === EvolutionStage.ADULT_CHICK) {
    updated.achievements = updated.achievements.map((a) => {
      if (a.id === 'veteran_7_days') {
        const unlocked = a.unlocked || updated.healthPercent >= 80;
        return { ...a, current: 7, unlocked };
      }
      return a;
    });
  }

  // 4. Accumulator-based vital stats decay (works accurately at any speed multiplier)
  const isEgg = updated.species !== 'dog' && updated.stage < EvolutionStage.BABY_CHICK;

  if (isEgg) {
    updated.hungryHearts = 4;
    updated.happyHearts = 4;
    updated.poopCount = 0;
  } else {
    const isBaby = updated.stage <= EvolutionStage.BABY_CHICK;
    const baseHunger = isBaby ? 120 : 240;
    const baseHappy = isBaby ? 150 : 300;
    const basePoop = isBaby ? 240 : 360;

    const hungerInterval = isSleeping ? baseHunger * 8 : baseHunger;
    const happyInterval = isSleeping ? baseHappy * 8 : baseHappy;

    nextAcc.hungerSec += addSeconds;
    while (nextAcc.hungerSec >= hungerInterval) {
      nextAcc.hungerSec -= hungerInterval;
      if (updated.hungryHearts > 0) {
        updated.hungryHearts = Math.max(0, updated.hungryHearts - 1);
      }
    }

    nextAcc.happySec += addSeconds;
    while (nextAcc.happySec >= happyInterval) {
      nextAcc.happySec -= happyInterval;
      if (updated.happyHearts > 0) {
        updated.happyHearts = Math.max(0, updated.happyHearts - 1);
      }
    }

    if (!isSleeping) {
      nextAcc.poopSec += addSeconds;
      while (nextAcc.poopSec >= basePoop) {
        nextAcc.poopSec -= basePoop;
        if (updated.poopCount < 4) {
          updated.poopCount += 1;
          events.push({ type: 'sound', sound: 'poop' });
        }
      }

      nextAcc.disciplineSec += addSeconds;
      while (nextAcc.disciplineSec >= 600) {
        nextAcc.disciplineSec -= 600;
        if (updated.discipline > 0) {
          updated.discipline = Math.max(0, updated.discipline - 5);
        }
      }
    }
  }

  // 5. Sickness triggers (accumulator-driven, respects 6h hygiene immunity)
  let currentHp = typeof updated.healthPercent === 'number' ? updated.healthPercent : 100;
  const hasDiseaseImmunity =
    typeof updated.immunityUntilElapsedSeconds === 'number' &&
    updated.immunityUntilElapsedSeconds > updated.elapsedSeconds;

  if (
    typeof updated.immunityUntilElapsedSeconds === 'number' &&
    updated.immunityUntilElapsedSeconds <= updated.elapsedSeconds
  ) {
    updated.immunityUntilElapsedSeconds = undefined;
  }

  if (!updated.isSick && !isEgg && !hasDiseaseImmunity) {
    const hasSnackCavity = updated.snacksEaten >= 5;
    let triggered = hasSnackCavity;
    let dosesNeeded = hasSnackCavity ? 2 : 1;

    nextAcc.sicknessCheckSec += addSeconds;
    while (nextAcc.sicknessCheckSec >= 300) {
      nextAcc.sicknessCheckSec -= 300;
      if (!triggered) {
        const hasPoopNeglect = updated.poopCount >= 4 && rng() < 0.05;
        const hasStarvationNeglect = updated.hungryHearts === 0 && currentHp < 20 && rng() < 0.05;
        if (hasPoopNeglect || hasStarvationNeglect) {
          triggered = true;
          dosesNeeded = updated.poopCount >= 4 ? 2 : 1;
        }
      }
    }

    if (!isSleeping) {
      nextAcc.naturalSicknessSec += addSeconds;
      while (nextAcc.naturalSicknessSec >= 3600) {
        nextAcc.naturalSicknessSec -= 3600;
        if (!triggered && rng() < 0.015) {
          triggered = true;
          dosesNeeded = 1;
        }
      }
    }

    if (triggered) {
      updated.isSick = true;
      updated.sickDosesNeeded = dosesNeeded;
      updated.needsAttention = true;
      events.push({ type: 'sound', sound: 'refuse' });
    }
  }

  // 6. Health decay & restorative sleep (40% baseline / 24h so healthy pets survive into the next day)
  let baselineLoss = (40 / SECONDS_PER_DAY) * addSeconds;
  let neglectPenalty = 0;

  if (isSleeping || wokeUpThisTick) {
    if ((wokeUpThisTick || !updated.lightsOn) && updated.poopCount === 0 && !updated.isSick) {
      baselineLoss = 0;
      currentHp = Math.min(100, currentHp + 0.02 * addSeconds);
    } else {
      baselineLoss = baselineLoss * 0.25;
    }
  }

  if (!isEgg) {
    if (updated.hungryHearts === 0) neglectPenalty += 0.004 * addSeconds;
    if (updated.happyHearts === 0) neglectPenalty += 0.002 * addSeconds;
    if (updated.poopCount >= 3) neglectPenalty += 0.004 * addSeconds;
  }
  if (updated.isSick) neglectPenalty += 0.006 * addSeconds;

  const completedQuests = updated.quests.filter((q) => q.current >= q.target).length;
  if (completedQuests === 0 && updated.elapsedSeconds > 3600 && !isSleeping) {
    neglectPenalty += 0.001 * addSeconds;
  }

  currentHp = Math.max(0, currentHp - (baselineLoss + neglectPenalty));
  updated.healthPercent = Number(currentHp.toFixed(2));
  updated.lowestHealthRecorded = Math.min(updated.lowestHealthRecorded ?? 100, updated.healthPercent);
  updated.achievements = applyBrinkOfAbyssUnlock(
    updated.achievements,
    updated.healthPercent,
    updated.lowestHealthRecorded
  );

  // 7. Attention call
  const needsCall =
    (!isEgg && (updated.hungryHearts === 0 || updated.happyHearts === 0 || updated.poopCount >= 2)) ||
    updated.isSick ||
    currentHp < 30;

  if (needsCall && !updated.needsAttention && !isSleeping) {
    updated.needsAttention = true;
    updated.attentionReason = updated.isSick
      ? 'sick'
      : updated.poopCount >= 2
      ? 'poop'
      : updated.hungryHearts === 0
      ? 'hungry'
      : 'sad';
    events.push({ type: 'sound', sound: 'attentionCall' });
  } else if (!needsCall && updated.needsAttention) {
    updated.needsAttention = false;
    updated.attentionReason = null;
  }

  // 8. Death check
  if (currentHp <= 0) {
    let reason: NonNullable<TamagotchiState['deathReason']> = 'depression';
    if (completedQuests === 0 && isEgg) {
      reason = 'quest_neglect';
    } else if (updated.hungryHearts === 0 && !isEgg) {
      reason = 'hunger';
    } else if (updated.isSick) {
      reason = 'sickness';
    } else if (updated.poopCount >= 4) {
      reason = 'poop_neglect';
    }

    const deathResult = finalizeDeath(updated, reason, nowTimestamp);
    return {
      nextState: deathResult.nextState,
      nextAcc,
      events: [...events, ...deathResult.events]
    };
  }

  return { nextState: updated, nextAcc, events };
}

/**
 * Pure helper for advancing simulated time (+1h, +6h, +12h, +24h, +48h).
 */
export function advanceHours(
  state: TamagotchiState,
  hours: number,
  nowTimestamp = Date.now()
): { nextState: TamagotchiState; events: SimulationEvent[] } {
  if (state.isDead || hours <= 0) {
    return { nextState: state, events: [] };
  }

  const events: SimulationEvent[] = [{ type: 'sound', sound: 'select' }];
  const addedSecs = Math.round(hours * 3600);
  const newElapsed = state.elapsedSeconds + addedSecs;
  const totalEffectiveSeconds = newElapsed + state.growthBonusSeconds;
  const newCalculatedStage = calculateStageForSeconds(totalEffectiveSeconds);
  const calculatedAgeDays = Math.min(7, Math.floor(totalEffectiveSeconds / SECONDS_PER_DAY) + 1);

  const currentHp = typeof state.healthPercent === 'number' ? state.healthPercent : 100;
  const healthLoss = Math.round((40 / 24) * hours);
  const newHp = Math.max(0, currentHp - healthLoss);
  const isEgg = state.species !== 'dog' && newCalculatedStage < EvolutionStage.BABY_CHICK;

  // Simulated calendar rollover when crossing midnight (00:00)
  const simDate = getSimulatedDate({ birthTimestamp: state.birthTimestamp, elapsedSeconds: newElapsed });
  const simTodayStr = getTodayDateString(simDate);
  const crossedSimulatedDay = state.lastQuestResetDate !== simTodayStr;
  const prevHabits = state.ownerHabits || getInitialOwnerHabits();

  // Wake pet if sleeping and >= 8h passed since sleep started
  let nextIsSleeping = state.isSleeping;
  let nextLightsOn = state.lightsOn;
  let nextSleepStart = state.sleepStartSeconds;
  if (state.isSleeping || !state.lightsOn) {
    const startSec = state.sleepStartSeconds ?? state.elapsedSeconds;
    if (newElapsed - startSec >= EIGHT_HOURS_SECONDS) {
      nextIsSleeping = false;
      nextLightsOn = true;
      nextSleepStart = undefined;
    }
  }

  const updatedState: TamagotchiState = {
    ...state,
    elapsedSeconds: newElapsed,
    ageDays: calculatedAgeDays,
    stage: Math.max(state.stage, newCalculatedStage),
    healthPercent: newHp,
    hungryHearts: isEgg ? 4 : Math.max(0, state.hungryHearts - Math.max(1, Math.floor(hours / 4))),
    happyHearts: isEgg ? 4 : Math.max(0, state.happyHearts - Math.max(1, Math.floor(hours / 6))),
    poopCount: isEgg ? 0 : Math.min(4, state.poopCount + Math.floor(hours / 6)),
    isSleeping: nextIsSleeping,
    lightsOn: nextLightsOn,
    sleepStartSeconds: nextSleepStart,
    needsAttention: hours >= 6,
    lowestHealthRecorded: Math.min(state.lowestHealthRecorded ?? 100, newHp),
    ...(crossedSimulatedDay
      ? {
          quests: generateDailyQuests(),
          lastQuestResetDate: simTodayStr,
          zumbaData: {
            ...state.zumbaData,
            todayMinutesCompleted: 0,
            lastZumbaDate: simTodayStr
          },
          ownerHabits: {
            ...prevHabits,
            waterGlassesToday: 0,
            lastWaterDate: simTodayStr,
            pillsTakenToday: false,
            sleepRoutineDoneToday: false
          }
        }
      : {})
  };

  if (newCalculatedStage > state.stage) {
    if (newCalculatedStage === EvolutionStage.BABY_CHICK) {
      events.push({ type: 'sound', sound: 'eggHatch' });
      events.push({
        type: 'toast',
        title: '¡Eclosión Exitosa!',
        description:
          updatedState.species === 'dog'
            ? `¡${updatedState.name} ha crecido a Cachorro Juvenil!`
            : `¡${updatedState.name} rompió el cascarón y nació!`,
        icon: updatedState.species === 'dog' ? '🐶' : '🐣'
      });
    } else if (newCalculatedStage === EvolutionStage.ADULT_CHICK) {
      events.push({ type: 'sound', sound: 'happy' });
      events.push({
        type: 'toast',
        title: updatedState.species === 'dog' ? '¡Perro Campeón!' : '¡Pollo Adulto!',
        description: `¡${updatedState.name} ha alcanzado su máximo esplendor!`,
        icon: '👑'
      });
    }
  }

  if (newHp <= 0) {
    const deathResult = finalizeDeath(updatedState, isEgg ? 'quest_neglect' : 'hunger', nowTimestamp);
    return {
      nextState: deathResult.nextState,
      events: [...events, ...deathResult.events]
    };
  }

  const timeStr = `${String(simDate.getHours()).padStart(2, '0')}:${String(simDate.getMinutes()).padStart(2, '0')}`;
  events.push({
    type: 'toast',
    title: `🕒 +${hours}h · ${timeStr} (Día ${updatedState.ageDays}/7)`,
    description: crossedSimulatedDay
      ? '¡Nuevo día iniciado! Se renovaron los retos diarios y Zumba.'
      : `Reloj avanzado ${hours}h. Salud actual: ${newHp}%.`,
    icon: '⏳'
  });

  return { nextState: updatedState, events };
}

/**
 * Unlocks 'brink_of_abyss' when a pet recovers back to 100% HP after dropping below 20%.
 */
export function applyBrinkOfAbyssUnlock(
  achievements: TamagotchiState['achievements'] | undefined,
  healthPercent: number,
  lowestHealthRecorded: number | undefined
): TamagotchiState['achievements'] {
  const list = achievements && achievements.length > 0 ? achievements : generateInitialAchievements();
  if (healthPercent < 100 || (lowestHealthRecorded ?? 100) >= 20) {
    return list;
  }
  return list.map((a) =>
    a.id === 'brink_of_abyss' ? { ...a, current: 1, unlocked: true } : a
  );
}
