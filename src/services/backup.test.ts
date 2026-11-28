import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_TAMAGOTCHI_STATE } from './storage';
import { DEFAULT_CLOCK_SETTINGS } from './clock';
import { createBackupPayload, parseAndValidateBackup } from './backup';

test('createBackupPayload and parseAndValidateBackup round-trip full game state', () => {
  const activePet = {
    ...INITIAL_TAMAGOTCHI_STATE,
    id: 'pet_wife_1',
    name: 'Kira',
    generation: 2,
    healthPercent: 94
  };
  const payload = createBackupPayload({
    activePet,
    petSlots: [activePet],
    graveyardRecords: [
      {
        id: 'grave_1',
        name: 'Piolín',
        species: 'chick',
        generation: 1,
        ageDays: 7,
        stageReached: activePet.stage,
        stageName: '6. Pollo Adulto Completo',
        totalTimeAliveSeconds: 604800,
        deathReason: 'old_age',
        deathReasonText: 'Completó feliz su ciclo de vida',
        deathDate: '2026-11-27',
        flowersPlaced: 3,
        epitaph: 'Siempre en nuestro corazón',
        zumbaMinutesLogged: 120
      }
    ],
    theme: 'coral-pink',
    displayMode: 'hd',
    clockSettings: { ...DEFAULT_CLOCK_SETTINGS, use24Hour: false },
    hapticsEnabled: true
  });

  const parsed = parseAndValidateBackup(JSON.stringify(payload));
  assert.equal(parsed.valid, true);
  if (parsed.valid) {
    assert.equal(parsed.payload.activePet.name, 'Kira');
    assert.equal(parsed.payload.petSlots.length, 1);
    assert.equal(parsed.payload.graveyardRecords.length, 1);
    assert.equal(parsed.payload.theme, 'coral-pink');
    assert.equal(parsed.payload.clockSettings.use24Hour, false);
  }
});

test('parseAndValidateBackup rejects corrupted or foreign JSON safely', () => {
  assert.equal(parseAndValidateBackup('').valid, false);
  assert.equal(parseAndValidateBackup('{bad json').valid, false);
  assert.equal(parseAndValidateBackup(JSON.stringify({ app: 'OtherApp' })).valid, false);
});
