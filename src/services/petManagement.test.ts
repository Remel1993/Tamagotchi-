import test from 'node:test';
import assert from 'node:assert/strict';
import { EvolutionStage, GraveyardRecord, TamagotchiState } from '../types/tamagotchi';
import { INITIAL_TAMAGOTCHI_STATE } from './storage';
import {
  renamePetInSlots,
  deletePetFromSlots,
  deleteGraveyardRecordById
} from './petManagement';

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

test('renamePetInSlots renames inactive pet without altering active pet', () => {
  const p1 = makePet({ id: 'pet_1', name: 'Piolín', generation: 1 });
  const p2 = makePet({ id: 'pet_2', name: 'Toby', species: 'dog', generation: 2 });

  const res = renamePetInSlots([p1, p2], p1, p2, '  Max  ');
  assert.equal(res.valid, true);
  assert.equal(res.slots[0].name, 'Piolín');
  assert.equal(res.slots[1].name, 'Max');
  assert.equal(res.activePet.name, 'Piolín');
});

test('renamePetInSlots renames active pet in both slots and activePet', () => {
  const p1 = makePet({ id: 'pet_1', name: 'Piolín', generation: 1 });
  const p2 = makePet({ id: 'pet_2', name: 'Toby', species: 'dog', generation: 2 });

  const res = renamePetInSlots([p1, p2], p1, p1, 'Chispita');
  assert.equal(res.valid, true);
  assert.equal(res.slots[0].name, 'Chispita');
  assert.equal(res.activePet.name, 'Chispita');
});

test('renamePetInSlots rejects blank name and leaves state untouched', () => {
  const p1 = makePet({ id: 'pet_1', name: 'Piolín', generation: 1 });
  const res = renamePetInSlots([p1], p1, p1, '   ');
  assert.equal(res.valid, false);
  assert.ok(res.error);
  assert.equal(res.activePet.name, 'Piolín');
});

test('deletePetFromSlots removes inactive pet and preserves active pet', () => {
  const p1 = makePet({ id: 'pet_1', name: 'Piolín', generation: 1 });
  const p2 = makePet({ id: 'pet_2', name: 'Toby', species: 'dog', generation: 2 });

  const res = deletePetFromSlots([p1, p2], p1, p2, () => makePet({ id: 'fallback' }));
  assert.equal(res.slots.length, 1);
  assert.equal(res.slots[0].id, 'pet_1');
  assert.equal(res.nextActivePet.id, 'pet_1');
  assert.equal(res.deletedWasActive, false);
  assert.equal(res.deletedWasLast, false);
});

test('deletePetFromSlots switches to living pet when active pet is deleted', () => {
  const p1 = makePet({ id: 'pet_1', name: 'Piolín', generation: 1 });
  const dead = makePet({ id: 'pet_dead', name: 'Viejo', isDead: true, generation: 2 });
  const p3 = makePet({ id: 'pet_3', name: 'Toby', species: 'dog', generation: 3 });

  const res = deletePetFromSlots([p1, dead, p3], p1, p1, () => makePet({ id: 'fallback' }));
  assert.equal(res.slots.length, 2);
  assert.equal(res.deletedWasActive, true);
  assert.equal(res.deletedWasLast, false);
  assert.equal(res.nextActivePet.id, 'pet_3');
});

test('deletePetFromSlots creates clean fallback pet when last pet is deleted', () => {
  const p1 = makePet({ id: 'pet_1', name: 'Piolín', generation: 1 });
  const fallback = makePet({ id: 'pet_fresh', name: 'Piolín', generation: 1 });

  const res = deletePetFromSlots([p1], p1, p1, () => fallback);
  assert.equal(res.deletedWasLast, true);
  assert.equal(res.deletedWasActive, true);
  assert.equal(res.slots.length, 1);
  assert.equal(res.nextActivePet.id, 'pet_fresh');
});

test('deleteGraveyardRecordById deletes only the matching memorial record', () => {
  const records: GraveyardRecord[] = [
    {
      id: 'g1',
      name: 'Piolín',
      species: 'chick',
      generation: 1,
      stageReached: EvolutionStage.BABY_CHICK,
      stageName: 'Pollito',
      ageDays: 5,
      totalTimeAliveSeconds: 1000,
      deathReason: 'hunger',
      deathReasonText: 'Hambre',
      deathDate: '2026-11-27',
      epitaph: 'Adiós',
      flowersPlaced: 2,
      zumbaMinutesLogged: 20
    },
    {
      id: 'g2',
      name: 'Toby',
      species: 'dog',
      generation: 2,
      stageReached: EvolutionStage.ADULT_CHICK,
      stageName: 'Campeón',
      ageDays: 7,
      totalTimeAliveSeconds: 5000,
      deathReason: 'sickness',
      deathReasonText: 'Enfermedad',
      deathDate: '2026-11-28',
      epitaph: 'Descansa',
      flowersPlaced: 0,
      zumbaMinutesLogged: 40
    }
  ];

  const updated = deleteGraveyardRecordById(records, 'g1');
  assert.equal(updated.length, 1);
  assert.equal(updated[0].id, 'g2');
});
