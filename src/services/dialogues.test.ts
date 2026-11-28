import test from 'node:test';
import assert from 'node:assert/strict';
import { EvolutionStage } from '../types/tamagotchi';
import {
  GENDER_IDLE_PHRASES,
  GENDER_PETTING_PHRASES,
  getCleaningThankYouPhrase,
  getContextualDialogue,
  getFeedMealThankYouPhrase,
  getFeedSnackThankYouPhrase,
  getMedicineThankYouPhrase,
  getPettingPhrase,
  getRandomStagePhrase
} from './dialogues';
import { INITIAL_TAMAGOTCHI_STATE } from './storage';

test('female owner dialogues never use male-specific caregiver titles and include female personalization', () => {
  const femaleDogPetting = GENDER_PETTING_PHRASES.female.dog.map((p) => p.text).join(' ');
  assert.match(femaleDogPetting, /dueña|mamá humana|hermosa/i);
  assert.doesNotMatch(femaleDogPetting, /\bdueño\b|\bamigo\b|\bcampeón\b/i);

  const femaleDogIdle = GENDER_IDLE_PHRASES.female.dog.map((p) => p.text).join(' ');
  assert.match(femaleDogIdle, /dueña|campeona|entrenadora/i);
  assert.doesNotMatch(femaleDogIdle, /\bdueño\b|\bcampeón\b|\bentrenador\b/i);

  for (let i = 0; i < 30; i++) {
    const phrase = getPettingPhrase(EvolutionStage.EGG_INCUBATING, 'dog', 'female');
    assert.doesNotMatch(phrase.text, /\bdueño\b|\bmejor amigo\b|\bcampeón\b/i);
  }
});

test('male owner dialogues never use female-specific caregiver titles and include male personalization', () => {
  const maleDogPetting = GENDER_PETTING_PHRASES.male.dog.map((p) => p.text).join(' ');
  assert.match(maleDogPetting, /dueño|papá humano|amigo|campeón/i);
  assert.doesNotMatch(maleDogPetting, /\bdueña\b|\bmamá\b|\bamiga\b|\bhermosa\b/i);

  for (let i = 0; i < 30; i++) {
    const phrase = getRandomStagePhrase(EvolutionStage.BABY_CHICK, 'dog', 'male');
    assert.doesNotMatch(phrase.text, /\bdueña\b|\bcampeona\b|\bentrenadora\b/i);
  }
});

test('getContextualDialogue and action thank-you helpers respect state.ownerGender', () => {
  const femaleDogState = {
    ...INITIAL_TAMAGOTCHI_STATE,
    species: 'dog' as const,
    ownerGender: 'female' as const,
    hungryHearts: 0
  };
  for (let i = 0; i < 20; i++) {
    const ctx = getContextualDialogue(femaleDogState, false);
    assert.doesNotMatch(ctx.text, /\bdueño\b|\bcampeón\b/i);
  }

  for (let i = 0; i < 20; i++) {
    assert.doesNotMatch(getCleaningThankYouPhrase(femaleDogState).text, /\bdueño\b|\bcampeón\b/i);
    assert.doesNotMatch(getMedicineThankYouPhrase(femaleDogState).text, /\bdoctor\b/i);
    assert.doesNotMatch(getFeedMealThankYouPhrase(femaleDogState).text, /\bdueño\b/i);
    assert.doesNotMatch(getFeedSnackThankYouPhrase(femaleDogState).text, /\bdueño\b|\bcampeón\b/i);
  }
});
