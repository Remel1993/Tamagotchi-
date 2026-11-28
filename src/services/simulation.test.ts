import test from 'node:test';
import assert from 'node:assert/strict';
import { EvolutionStage, TamagotchiState } from '../types/tamagotchi';
import { INITIAL_TAMAGOTCHI_STATE, SECONDS_PER_DAY } from './storage';
import {
  createInitialAccumulators,
  stepSimulationTick,
  advanceHours,
  applyBrinkOfAbyssUnlock,
  applyOfflineCatchUp,
  calculateNextZumbaStreak,
  cancelZumbaTimer,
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

test('midnight rollover preserves lastZumbaDate and resets streak when a day was missed', () => {
  const pet = makePet({
    lastQuestResetDate: '2026-11-25',
    zumbaData: {
      dailyTargetMinutes: 20,
      todayMinutesCompleted: 20,
      currentStreakDays: 3,
      lastZumbaDate: '2026-11-25',
      totalMinutesEver: 60,
      totalCaloriesBurned: 570
    }
  });

  const res = stepSimulationTick(pet, createInitialAccumulators(), 1, {
    todayStr: '2026-11-27',
    rng: () => 0.99
  });

  assert.equal(res.nextState.zumbaData.lastZumbaDate, '2026-11-25', 'Must not overwrite lastZumbaDate on rollover');
  assert.equal(res.nextState.zumbaData.todayMinutesCompleted, 0);
  assert.equal(res.nextState.zumbaData.currentStreakDays, 0, 'Missed day should reset Zumba streak');
});

test('calculateNextZumbaStreak increments on consecutive day and resets after gap', () => {
  assert.equal(
    calculateNextZumbaStreak(
      { dailyTargetMinutes: 20, todayMinutesCompleted: 0, currentStreakDays: 0, lastZumbaDate: '', totalMinutesEver: 0, totalCaloriesBurned: 0 },
      '2026-11-27'
    ),
    1
  );
  assert.equal(
    calculateNextZumbaStreak(
      { dailyTargetMinutes: 20, todayMinutesCompleted: 0, currentStreakDays: 2, lastZumbaDate: '2026-11-26', totalMinutesEver: 40, totalCaloriesBurned: 380 },
      '2026-11-27'
    ),
    3
  );
  assert.equal(
    calculateNextZumbaStreak(
      { dailyTargetMinutes: 20, todayMinutesCompleted: 0, currentStreakDays: 4, lastZumbaDate: '2026-11-24', totalMinutesEver: 80, totalCaloriesBurned: 760 },
      '2026-11-27'
    ),
    1
  );
});

test('applyOfflineCatchUp protects sleeping pet for 8h, auto-wakes it, and limits decay to remaining awake hours', () => {
  const sleepingChick = makePet({
    stage: EvolutionStage.BABY_CHICK,
    elapsedSeconds: SECONDS_PER_DAY * 4,
    ageDays: 5,
    isSleeping: true,
    lightsOn: false,
    sleepStartSeconds: SECONDS_PER_DAY * 4,
    healthPercent: 75,
    hungryHearts: 4,
    happyHearts: 4,
    poopCount: 0
  });

  // 10 hours offline = 8h sleep (recovers to 100% HP) + 2h awake (-1 hunger heart, ~3.3% HP)
  const res = applyOfflineCatchUp(sleepingChick, 10 * 3600, 1700000000000);
  assert.equal(res.nextState.isDead, false);
  assert.equal(res.nextState.isSleeping, false, 'Should auto-wake after 8h sleep');
  assert.equal(res.nextState.lightsOn, true);
  assert.equal(res.nextState.sleepStartSeconds, undefined);
  assert.equal(res.nextState.hungryHearts, 3, 'Only 2 awake hours should decay hunger by 1 heart');
  assert.equal(res.nextState.poopCount, 0, 'Only 2 awake hours (<3h) should not accumulate poop');
  assert.ok(res.nextState.healthPercent >= 95, '8h sleep recovery should keep health high');
});

test('applyOfflineCatchUp keeps eggs free of hunger/happy/poop decay and sets quest_neglect on death', () => {
  const egg = makePet({
    species: 'chick',
    stage: EvolutionStage.EGG_INCUBATING,
    elapsedSeconds: 0,
    healthPercent: 100,
    hungryHearts: 4,
    happyHearts: 4,
    poopCount: 0
  });

  const aliveRes = applyOfflineCatchUp(egg, 12 * 3600, 1700000000000);
  assert.equal(aliveRes.nextState.hungryHearts, 4);
  assert.equal(aliveRes.nextState.happyHearts, 4);
  assert.equal(aliveRes.nextState.poopCount, 0);
  assert.equal(aliveRes.nextState.isDead, false);

  const dyingEgg = makePet({
    species: 'chick',
    stage: EvolutionStage.EGG_INCUBATING,
    elapsedSeconds: 0,
    healthPercent: 5
  });
  const deadRes = applyOfflineCatchUp(dyingEgg, 12 * 3600, 1700000000000);
  assert.equal(deadRes.nextState.isDead, true);
  assert.equal(deadRes.nextState.deathReason, 'quest_neglect');
  assert.ok(deadRes.graveyardRecord);
  assert.equal(deadRes.graveyardRecord.deathReason, 'quest_neglect');
});

test('advanceHours unlocks veteran_7_days when reaching ADULT_CHICK with >= 80% HP', () => {
  const almostAdult = makePet({
    stage: EvolutionStage.BABY_CHICK,
    elapsedSeconds: SECONDS_PER_DAY * 5.8,
    ageDays: 6,
    healthPercent: 95
  });

  const res = advanceHours(almostAdult, 6, 1700000000000);
  assert.equal(res.nextState.stage, EvolutionStage.ADULT_CHICK);
  assert.ok(res.nextState.healthPercent >= 80);
  const vet = res.nextState.achievements.find((a) => a.id === 'veteran_7_days');
  assert.equal(vet?.current, 7);
  assert.equal(vet?.unlocked, true);
});

test('egg dying in stepSimulationTick reports quest_neglect even if a quest was completed', () => {
  const dyingEgg = makePet({
    species: 'chick',
    stage: EvolutionStage.EGG_INCUBATING,
    elapsedSeconds: 100,
    healthPercent: 0.0001,
    quests: INITIAL_TAMAGOTCHI_STATE.quests.map((q, i) =>
      i === 0 ? { ...q, current: q.target, completed: true } : { ...q }
    )
  });

  const res = stepSimulationTick(dyingEgg, createInitialAccumulators(), 1, {
    todayStr: '2026-11-27',
    rng: () => 0.99
  });
  assert.equal(res.nextState.isDead, true);
  assert.equal(res.nextState.deathReason, 'quest_neglect');
});

test('cancelZumbaTimer clears active countdown without granting premature completion rewards', () => {
  const active = makePet({
    zumbaTimerRemainingSeconds: 845,
    growthBonusSeconds: 0,
    healthPercent: 75,
    zumbaCompletedDate: undefined
  });

  const cancelled = cancelZumbaTimer(active);
  assert.equal(cancelled.zumbaTimerRemainingSeconds, 0);
  assert.equal(cancelled.growthBonusSeconds, 0);
  assert.equal(cancelled.healthPercent, 75);
  assert.equal(cancelled.zumbaCompletedDate, undefined);

  // Calling again when already 0 returns same reference cleanly
  assert.equal(cancelZumbaTimer(cancelled), cancelled);
});
