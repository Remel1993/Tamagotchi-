import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Check } from 'lucide-react';
import { OwnerGender, PetSpecies } from '../types/tamagotchi';
import { soundManager } from '../services/soundEffects';
import { haptics } from '../services/haptics';
import { BottomSheet } from './BottomSheet';

interface NewPetModalProps {
  currentGeneration: number;
  onClose: () => void;
  onConfirmHatch: (petName: string, species: PetSpecies, ownerGender: OwnerGender) => void;
}

const CHICK_NAME_SUGGESTIONS = [
  'Piolín',
  'Pollito',
  'Chispita',
  'Solcito',
  'Pikito',
  'Bolita',
  'Mango',
  'Cookie',
  'Zumbita'
];

const DOG_NAME_SUGGESTIONS = [
  'Firulais',
  'Toby',
  'Rocky',
  'Max',
  'Luna',
  'Coco',
  'Zeus',
  'Bobby',
  'Zumba'
];

export const NewPetModal: React.FC<NewPetModalProps> = ({
  currentGeneration,
  onClose,
  onConfirmHatch
}) => {
  const [species, setSpecies] = useState<PetSpecies>('chick');
  const [ownerGender, setOwnerGender] = useState<OwnerGender | null>(null);
  const [genderError, setGenderError] = useState<string | null>(null);
  const [petName, setPetName] = useState<string>('Piolín');

  const handleSpeciesChange = (newSpecies: PetSpecies) => {
    haptics.tap();
    setSpecies(newSpecies);
    soundManager.playBeep(newSpecies === 'dog' ? 520 : 880, 0.04);
    if (newSpecies === 'dog') {
      setPetName('Toby');
    } else {
      setPetName('Piolín');
    }
  };

  const handleGenderChange = (gender: OwnerGender) => {
    haptics.tap();
    soundManager.playSelect();
    setOwnerGender(gender);
    if (genderError) setGenderError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerGender) {
      haptics.alert();
      soundManager.playRefuse();
      setGenderError('Selecciona si eres mujer u hombre para personalizar sus diálogos.');
      return;
    }
    haptics.success();
    soundManager.playHappy();
    const defaultName =
      species === 'dog'
        ? `Perrito G${currentGeneration + 1}`
        : `Tamatchi G${currentGeneration + 1}`;
    onConfirmHatch(petName.trim() || defaultName, species, ownerGender);
  };

  const currentSuggestions = species === 'dog' ? DOG_NAME_SUGGESTIONS : CHICK_NAME_SUGGESTIONS;

  return (
    <BottomSheet
      title={`Nueva Mascota (G${currentGeneration + 1})`}
      subtitle="Elige tu especie e inicia el ciclo de 7 días"
      icon={<span>{species === 'dog' ? '🐶' : '🥚'}</span>}
      onClose={onClose}
      accentBorderClass="border-amber-500/40"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-300 block">
            1. Elige la especie:
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleSpeciesChange('chick')}
              className={`relative min-h-[96px] flex flex-col items-center justify-center p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                species === 'chick'
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-md shadow-amber-500/20'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {species === 'chick' && (
                <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center">
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              )}
              <span className="text-3xl mb-1">🐥</span>
              <span className="text-xs font-bold">Pollito Tamagotchi</span>
              <span className="text-[11px] text-slate-400 mt-0.5">Huevo &rarr; Adulto</span>
            </button>

            <button
              type="button"
              onClick={() => handleSpeciesChange('dog')}
              className={`relative min-h-[96px] flex flex-col items-center justify-center p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                species === 'dog'
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-md shadow-amber-500/20'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {species === 'dog' && (
                <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center">
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              )}
              <span className="text-3xl mb-1">🐶</span>
              <span className="text-xs font-bold">Perrito Deportivo</span>
              <span className="text-[11px] text-slate-400 mt-0.5">Cachorro &rarr; Campeón</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center py-3 bg-slate-950/70 border border-slate-800 rounded-2xl">
          <motion.div
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="text-4xl my-1"
          >
            {species === 'dog' ? '🐶' : '🥚'}
          </motion.div>
          <span className="text-xs font-mono text-amber-300 font-bold">
            {species === 'dog' ? 'Cachorrito en Camita (Día 1)' : `Huevo de Generación ${currentGeneration + 1}`}
          </span>
          <span className="text-[11px] text-slate-400 text-center px-4 mt-0.5">
            {species === 'dog'
              ? 'Comenzará descansando plácidamente en su camita'
              : 'Listo para comenzar el Día 1 de incubación y calor'}
          </span>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-300 block">
            2. ¿Quién lo va a cuidar? (Personaliza sus diálogos):
          </span>
          <div className="grid grid-cols-2 gap-3" role="group" aria-label="Género del cuidador">
            <button
              type="button"
              onClick={() => handleGenderChange('female')}
              aria-pressed={ownerGender === 'female'}
              className={`relative min-h-[54px] flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl border-2 transition-all cursor-pointer ${
                ownerGender === 'female'
                  ? 'bg-pink-500/20 border-pink-400 text-pink-200 font-bold shadow-md shadow-pink-500/15'
                  : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <span className="text-xl">👩</span>
              <span className="text-xs font-bold">Soy Mujer</span>
            </button>

            <button
              type="button"
              onClick={() => handleGenderChange('male')}
              aria-pressed={ownerGender === 'male'}
              className={`relative min-h-[54px] flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl border-2 transition-all cursor-pointer ${
                ownerGender === 'male'
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 font-bold shadow-md shadow-cyan-500/15'
                  : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <span className="text-xl">👨</span>
              <span className="text-xs font-bold">Soy Hombre</span>
            </button>
          </div>
          {genderError && (
            <p role="alert" className="text-[11px] font-semibold text-rose-300">
              {genderError}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="new-pet-name" className="text-xs font-bold text-slate-300 block">
            3. Nombre de tu nueva mascota:
          </label>
          <input
            id="new-pet-name"
            type="text"
            value={petName}
            onChange={(e) => setPetName(e.target.value)}
            maxLength={15}
            placeholder={species === 'dog' ? 'Ej: Toby, Firulais...' : 'Ej: Piolín, Chispita...'}
            className="w-full min-h-[48px] bg-slate-950 border-2 border-slate-700 focus:border-amber-400 rounded-2xl px-3.5 py-2.5 text-sm font-bold text-white focus:outline-hidden transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Sugerencias:</span>
          <div className="flex flex-wrap gap-1.5">
            {currentSuggestions.map((sug) => (
              <button
                type="button"
                key={sug}
                onClick={() => {
                  haptics.tap();
                  setPetName(sug);
                }}
                className={`min-h-[36px] text-xs px-3 py-1 rounded-xl border transition-all cursor-pointer ${
                  petName === sug
                    ? 'bg-amber-400 text-slate-950 font-bold border-amber-400'
                    : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
              >
                {sug}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2 flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              haptics.cancel();
              onClose();
            }}
            className="flex-1 min-h-[48px] py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-2xl text-xs transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="flex-1 min-h-[48px] flex items-center justify-center gap-2 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-2xl text-xs shadow-lg cursor-pointer active:scale-95 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>{species === 'dog' ? 'Adoptar Cachorrito' : 'Incubar Nuevo Huevo'}</span>
          </button>
        </div>
      </form>
    </BottomSheet>
  );
};

