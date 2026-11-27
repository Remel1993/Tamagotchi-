import test from 'node:test';
import assert from 'node:assert/strict';
import { EvolutionStage, TamagotchiState } from '../types/tamagotchi';
import { INITIAL_TAMAGOTCHI_STATE, SECONDS_PER_DAY } from './storage';
import {
  createInitialAccumulators,
  stepSimulationTick,
  advanceHours,
  applyBrinkOfAbyssUnlock,
  EIGHT_HOURS_SECONDS
} from './simulation';

function makePet(overrides: Partial<TamagotchiState> = {}): TamagotchiState {
  return {
    ...INITIAL_TAMAGOTCHI_STATE,
    quests: INITIAL_TAMAGOTCHI_STATE.quests.map((q) => ({ ...q })),
    achievements: INITIAL_TAMAGOTCHI_STATE.achievements.map((a) => ({ ...a })),
    ownerHabits: { ...INITIAL_TAMAGOTCHI_STATE.ownerHabits },
    zumbaData: { ...INITIAL_TAMAGOTCHI_STATE.zumbaData },
    ...overrides
  };
}

test('accumulator decay does not skip hunger/poop events at 60x simulation speed', () => {
  const babyChick = makePet({
    stage: EvolutionStage.BABY_CHICK,
    elapsedSeconds: SECONDS_PER_DAY * 4 + 1,
    ageDays: 5,
    hungryHearts: 4,
    happyHearts: 4,
    poopCount: 0,
    simulationSpeedMultiplier: 60
  });

  let state = babyChick;
  let acc = createInitialAccumulators();

  // Run 4 ticks of 1 real second (= 240 simulated seconds = 2 hunger ticks & 1 poop tick)
  const emittedEvents: string[] = [];
  for (let i = 0; i < 4; i++) {
    const res = stepSimulationTick(state, acc, 1, {
      todayStr: '2026-11-27',
      rng: () => 0.99
    });
    state = res.nextState;
    acc = res.nextAcc;
    for (const ev of res.events) {
      if (ev.type === 'sound') emittedEvents.push(ev.sound);
    }
  }

  assert.equal(state.hungryHearts, 2, 'Should drop exactly 2 hunger hearts in 240s');
  assert.equal(state.happyHearts, 3, 'Should drop 1 happy heart in 240s (150s interval)');
  assert.equal(state.poopCount, 1, 'Should produce 1 poop in 240s');
  assert.ok(emittedEvents.includes('poop'), 'Should emit poop sound event');
});

test('8-hour sleep cycle auto-wakes pet once and restores health when clean and dark', () => {
  const sleepingPet = makePet({
    stage: EvolutionStage.BABY_CHICK,
    isSleeping: true,
    lightsOn: false,
    sleepStartSeconds: 1000,
    elapsedSeconds: 1000 + EIGHT_HOURS_SECONDS - 5,
    healthPercent: 70,
    simulationSpeedMultiplier: 10
  });

  const acc = createInitialAccumulators();
  const res = stepSimulationTick(sleepingPet, acc, 1, {
    todayStr: '2026-11-27',
    rng: () => 0.99
  });

  assert.equal(res.nextState.isSleeping, false);
  assert.equal(res.nextState.lightsOn, true);
  assert.equal(res.nextState.sleepStartSeconds, undefined);
  assert.ok(res.nextState.healthPercent > 70);
  const toasts = res.events.filter((e) => e.type === 'toast');
  assert.equal(toasts.length, 1, 'Should emit exactly one wake-up toast');
});

test('20-minute Zumba timer completion grants +1 day growth, +35% HP, and triggers evolution', () => {
  const pet = makePet({
    stage: EvolutionStage.EGG_HATCHING,
    elapsedSeconds: SECONDS_PER_DAY * 3 + 10,
    ageDays: 4,
    healthPercent: 60,
    happyHearts: 2,
    zumbaTimerRemainingSeconds: 5,
    simulationSpeedMultiplier: 10
  });

  const acc = createInitialAccumulators();
  const res = stepSimulationTick(pet, acc, 1, {
    todayStr: '2026-11-27',
    rng: () => 0.99
  });

  assert.equal(res.nextState.zumbaTimerRemainingSeconds, 0);
  assert.equal(res.nextState.zumbaCompletedDate, '2026-11-27');
  assert.equal(res.nextState.growthBonusSeconds, SECONDS_PER_DAY);
  assert.equal(res.nextState.stage, EvolutionStage.BABY_CHICK);
  assert.equal(res.nextState.happyHearts, 4);
  assert.ok(res.nextState.healthPercent >= 94, 'Should grant +35% health');
  const zumbaQuest = res.nextState.quests.find((q) => q.id === 'quest-zumba');
  assert.equal(zumbaQuest?.completed, true);
  assert.equal(zumbaQuest?.claimed, true);
});

test('advanceHours +24h from 100% health advances to next day alive and rolls over daily quests', () => {
  const birthTimestamp = new Date('2026-11-27T10:00:00').getTime();
  const pet = makePet({
    species: 'chick',
    birthTimestamp,
    elapsedSeconds: 0,
    ageDays: 1,
    healthPercent: 100,
    lastQuestResetDate: '2026-11-27',
    zumbaCompletedDate: '2026-11-27',
    zumbaData: {
      dailyTargetMinutes: 20,
      todayMinutesCompleted: 20,
      currentStreakDays: 1,
      lastZumbaDate: '2026-11-27',
      totalMinutesEver: 20,
      totalCaloriesBurned: 190
    },
    quests: INITIAL_TAMAGOTCHI_STATE.quests.map((q) => ({ ...q, current: q.target, completed: true, claimed: true }))
  });

  const res = advanceHours(pet, 24, birthTimestamp + 86400000);
  assert.equal(res.nextState.isDead, false, 'Healthy pet should survive +24h jump into Day 2');
  assert.equal(res.nextState.ageDays, 2);
  assert.equal(res.nextState.stage, EvolutionStage.EGG_WIGGLING);
  assert.equal(res.nextState.healthPercent, 60);
  assert.equal(res.nextState.lastQuestResetDate, '2026-11-28');
  assert.equal(res.nextState.zumbaData.todayMinutesCompleted, 0);
  assert.ok(res.nextState.quests.every((q) => q.current === 0 && !q.claimed));
});

test('advanceHours +24h from low health drops to 0 and records graveyard death with pre-death stage and species', () => {
  const pet = makePet({
    species: 'dog',
    name: 'Toby',
    stage: EvolutionStage.BABY_CHICK,
    elapsedSeconds: SECONDS_PER_DAY * 4,
    healthPercent: 35
  });

  const res = advanceHours(pet, 24, 1700000000000);
  assert.equal(res.nextState.isDead, true);
  assert.equal(res.nextState.stage, EvolutionStage.DEAD);
  assert.equal(res.nextState.healthPercent, 0);
  const graveEvent = res.events.find((e) => e.type === 'graveyard_record');
  assert.ok(graveEvent);
  assert.equal(graveEvent.record.stageReached, EvolutionStage.BABY_CHICK);
  assert.equal(graveEvent.record.species, 'dog');
  assert.ok(res.events.some((e) => e.type === 'sound' && e.sound === 'deathFuneral'));
});

test('discipline decays accurately using discipline field when awake', () => {
  const pet = makePet({
    stage: EvolutionStage.BABY_CHICK,
    discipline: 50,
    simulationSpeedMultiplier: 60
  });
  let state = pet;
  let acc = createInitialAccumulators();

  // 10 ticks at 60x = 600s
  for (let i = 0; i < 10; i++) {
    const res = stepSimulationTick(state, acc, 1, {
      todayStr: '2026-11-27',
      rng: () => 0.99
    });
    state = res.nextState;
    acc = res.nextAcc;
  }

  assert.equal(state.discipline, 45);
});

test('midnight rollover resets daily quests, Zumba daily minutes, and owner daily habits', () => {
  const pet = makePet({
    lastQuestResetDate: '2026-11-26',
    zumbaData: {
      dailyTargetMinutes: 20,
      todayMinutesCompleted: 20,
      currentStreakDays: 2,
      lastZumbaDate: '2026-11-26',
      totalMinutesEver: 40,
      totalCaloriesBurned: 380
    },
    ownerHabits: {
      waterGlassesToday: 8,
      lastWaterDate: '2026-11-26',
      totalWaterLogged: 16,
      pillsTakenToday: true,
      lastPillDate: '2026-11-26',
      totalPillDays: 2,
      sleepRoutineDoneToday: true,
      lastSleepRoutineDate: '2026-11-26',
      totalSleepRoutines: 2
    },
    quests: INITIAL_TAMAGOTCHI_STATE.quests.map((q) => ({ ...q, current: q.target, completed: true, claimed: true }))
  });

  const acc = createInitialAccumulators();
  const res = stepSimulationTick(pet, acc, 1, {
    todayStr: '2026-11-27',
    rng: () => 0.99
  });

  assert.equal(res.nextState.lastQuestResetDate, '2026-11-27');
  assert.equal(res.nextState.zumbaData.todayMinutesCompleted, 0);
  assert.equal(res.nextState.ownerHabits.waterGlassesToday, 0);
  assert.equal(res.nextState.ownerHabits.pillsTakenToday, false);
  assert.equal(res.nextState.ownerHabits.sleepRoutineDoneToday, false);
  assert.ok(res.nextState.quests.every((q) => q.current === 0 && !q.claimed));
});

test('6h disease immunity blocks sickness until elapsedSeconds surpasses immunityUntilElapsedSeconds', () => {
  const pet = makePet({
    stage: EvolutionStage.BABY_CHICK,
    elapsedSeconds: 1000,
    snacksEaten: 6,
    immunityUntilElapsedSeconds: 1000 + 6 * 3600,
    simulationSpeedMultiplier: 60
  });

  const acc = createInitialAccumulators();
  const protectedRes = stepSimulationTick(pet, acc, 1, {
    todayStr: '2026-11-27',
    rng: () => 0.01
  });
  assert.equal(protectedRes.nextState.isSick, false, 'Should remain protected during 6h immunity');

  const expiredPet = makePet({
    stage: EvolutionStage.BABY_CHICK,
    elapsedSeconds: 1000 + 6 * 3600 + 10,
    snacksEaten: 6,
    immunityUntilElapsedSeconds: 1000 + 6 * 3600,
    simulationSpeedMultiplier: 60
  });
  const vulnerableRes = stepSimulationTick(expiredPet, acc, 1, {
    todayStr: '2026-11-27',
    rng: () => 0.01
  });
  assert.equal(vulnerableRes.nextState.isSick, true, 'Should become vulnerable after 6h immunity expires');
});

test('applyBrinkOfAbyssUnlock unlocks achievement when recovering to 100% after dropping below 20%', () => {
  const locked = applyBrinkOfAbyssUnlock(INITIAL_TAMAGOTCHI_STATE.achievements, 99, 15);
  assert.equal(locked.find((a) => a.id === 'brink_of_abyss')?.unlocked, false);

  const unlocked = applyBrinkOfAbyssUnlock(INITIAL_TAMAGOTCHI_STATE.achievements, 100, 15);
  assert.equal(unlocked.find((a) => a.id === 'brink_of_abyss')?.unlocked, true);
});

