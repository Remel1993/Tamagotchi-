import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flame, HeartPulse, Moon, Plus, Settings2, Skull, Sun, Thermometer, X } from 'lucide-react';
import {
  DeviceTheme,
  DisplayMode,
  EvolutionStage,
  TamagotchiState
} from '../../types/tamagotchi';
import { TamagotchiDevice } from '../TamagotchiDevice';
import { isSamePetSlot } from '../../services/petManagement';

interface PetTabViewProps {
  petState: TamagotchiState;
  petSlots: TamagotchiState[];
  theme: DeviceTheme;
  displayMode: DisplayMode;
  clockDate: Date;
  clockUse24Hour: boolean;
  onOpenClock: () => void;
  onThemeChange: (t: DeviceTheme) => void;
  onDisplayModeChange: (m: DisplayMode) => void;
  onSwitchPet: (pet: TamagotchiState) => void;
  onOpenNewPet: () => void;
  onOpenManagePets: () => void;
  onOpenGraveyard: () => void;
  onOpenZumbaTab: () => void;
  onCancelZumba: () => void;
  onToggleSleep: () => void;
  onFeedMeal: () => void;
  onFeedSnack: () => void;
  onCleanPoop: () => void;
  onGiveMedicine: () => void;
  onDiscipline: () => void;
  onMiniGameComplete: (won: boolean) => void;
  onPet: () => void;
  onExitToMenu: () => void;
}

export const PetTabView: React.FC<PetTabViewProps> = ({
  petState,
  petSlots,
  theme,
  displayMode,
  clockDate,
  clockUse24Hour,
  onOpenClock,
  onThemeChange,
  onDisplayModeChange,
  onSwitchPet,
  onOpenNewPet,
  onOpenManagePets,
  onOpenGraveyard,
  onOpenZumbaTab,
  onCancelZumba,
  onToggleSleep,
  onFeedMeal,
  onFeedSnack,
  onCleanPoop,
  onGiveMedicine,
  onDiscipline,
  onMiniGameComplete,
  onPet,
  onExitToMenu
}) => {
  const currentHealth = Math.round(typeof petState.healthPercent === 'number' ? petState.healthPercent : 100);
  const isEgg = petState.species !== 'dog' && petState.stage < EvolutionStage.BABY_CHICK;
  const tempCelsius =
    petState.species === 'dog'
      ? (37.5 + (currentHealth / 100) * 1.5).toFixed(1)
      : (36.0 + (currentHealth / 100) * 2.2).toFixed(1);
  const zumbaRemaining = petState.zumbaTimerRemainingSeconds || 0;

  return (
    <div className="w-full max-w-2xl mx-auto px-3 sm:px-4 py-3 space-y-4">
      {/* Multi-Pet Switcher Row (Compact horizontal scroll) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {petSlots.map((slot, idx) => {
          const isSelected = isSamePetSlot(slot, petState);
          return (
            <button
              key={slot.id || `slot-${idx}`}
              type="button"
              onClick={() => onSwitchPet(slot)}
              className={`min-h-[44px] flex items-center gap-2 px-3 py-1.5 rounded-2xl border text-xs transition-all cursor-pointer shrink-0 active:scale-95 ${
                isSelected
                  ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold shadow-md'
                  : 'bg-slate-900 text-slate-200 border-slate-800 hover:bg-slate-800'
              }`}
            >
              <span className="text-base">{slot.species === 'dog' ? '🐶' : '🐣'}</span>
              <span className="truncate max-w-[96px]">{slot.name}</span>
              <span
                className={`text-[11px] font-mono tabular-nums ${
                  isSelected ? 'text-slate-900' : 'text-slate-400'
                }`}
              >
                D{slot.ageDays}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenNewPet}
          className="min-h-[44px] flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 text-xs font-semibold cursor-pointer shrink-0 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Adoptar</span>
        </button>

        <button
          type="button"
          onClick={onOpenManagePets}
          aria-label="Administrar mascotas"
          className="min-h-[44px] flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold cursor-pointer shrink-0 active:scale-95"
        >
          <Settings2 className="w-4 h-4 text-cyan-300" />
          <span>Administrar</span>
        </button>
      </div>

      {/* Death Memorial Card if Dead */}
      <AnimatePresence>
        {petState.isDead && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-4 rounded-3xl bg-rose-950/75 border border-rose-500/50 text-center space-y-3"
          >
            <div className="flex items-center justify-center gap-2 text-rose-300 font-bold text-sm">
              <Skull className="w-5 h-5" />
              <span>{petState.name} ha fallecido</span>
            </div>
            <p className="text-xs text-rose-200/90">
              {petState.deathReason === 'quest_neglect'
                ? 'El huevo perdió su calor vital por descuido prolongado.'
                : 'Su memorial quedó registrado en el Cementerio.'}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenGraveyard}
                className="flex-1 min-h-[44px] px-3 py-2 rounded-2xl bg-slate-900 text-slate-200 text-xs font-semibold border border-slate-700 cursor-pointer"
              >
                Ver Cementerio
              </button>
              <button
                type="button"
                onClick={onOpenNewPet}
                className="flex-1 min-h-[44px] px-3 py-2 rounded-2xl bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer active:scale-95"
              >
                Nueva Mascota (G{petState.generation + 1})
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Physical Tamagotchi Device */}
      <TamagotchiDevice
        state={petState}
        theme={theme}
        displayMode={displayMode}
        clockDate={clockDate}
        clockUse24Hour={clockUse24Hour}
        onOpenClock={onOpenClock}
        onThemeChange={onThemeChange}
        onDisplayModeChange={onDisplayModeChange}
        onFeedMeal={onFeedMeal}
        onFeedSnack={onFeedSnack}
        onToggleLights={onToggleSleep}
        onCleanPoop={onCleanPoop}
        onGiveMedicine={onGiveMedicine}
        onDiscipline={onDiscipline}
        onMiniGameComplete={onMiniGameComplete}
        onResetNewEgg={onOpenNewPet}
        onPet={onPet}
        onExitToMenu={onExitToMenu}
        hasMultiplePets={petSlots.filter((s) => !s.isDead).length > 1}
      />

      {/* Vital Health & Quick Actions Card (Material 3 Surface) */}
      <section
        aria-label="Estado vital y acciones rápidas"
        className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/15 text-rose-300 flex items-center justify-center shrink-0">
              {isEgg ? <Thermometer className="w-5 h-5" /> : <HeartPulse className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100">
                {isEgg ? 'Calor e Incubación' : 'Salud Vital'}
              </h2>
              <p className="text-xs text-slate-400 tabular-nums">
                {tempCelsius}°C · {currentHealth}% · {currentHealth > 70 ? 'Óptima' : currentHealth > 40 ? 'Estable' : 'Crítica'}
              </p>
            </div>
          </div>

          <span className="text-lg font-extrabold font-mono tabular-nums text-amber-300">
            {currentHealth}%
          </span>
        </div>

        <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              currentHealth > 70
                ? 'bg-emerald-400'
                : currentHealth > 40
                ? 'bg-amber-400'
                : 'bg-rose-500'
            }`}
            style={{ width: `${Math.max(4, currentHealth)}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            onClick={onPet}
            disabled={petState.isDead}
            className="min-h-[48px] px-3 py-2 rounded-2xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-100 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
          >
            <span>🤲</span>
            <span>Acariciar</span>
          </button>

          <button
            type="button"
            onClick={onToggleSleep}
            disabled={petState.isDead}
            className="min-h-[48px] px-3 py-2 rounded-2xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-100 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
          >
            {petState.isSleeping ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-indigo-300" />}
            <span>{petState.isSleeping ? 'Despertar' : 'Dormir'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenZumbaTab}
            disabled={petState.isDead}
            className="min-h-[48px] px-3 py-2 rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
          >
            <Flame className="w-4 h-4" />
            <span>
              {zumbaRemaining > 0
                ? `Zumba ${Math.floor(zumbaRemaining / 60)}:${String(zumbaRemaining % 60).padStart(2, '0')}`
                : 'Zumba'}
            </span>
          </button>
        </div>

        {zumbaRemaining > 0 && !petState.isDead && (
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-rose-500/10 border border-rose-500/30">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-base shrink-0">💃</span>
              <span className="text-xs font-semibold text-rose-200 truncate tabular-nums">
                Baile en progreso · {Math.floor(zumbaRemaining / 60)}:
                {String(zumbaRemaining % 60).padStart(2, '0')}
              </span>
            </div>
            <button
              type="button"
              onClick={onCancelZumba}
              aria-label="Quitar baile en progreso"
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-rose-500/25 hover:bg-rose-500/35 border border-rose-400/40 text-rose-100 text-xs font-bold flex items-center gap-1 cursor-pointer active:scale-95 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
              <span>Quitar</span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
