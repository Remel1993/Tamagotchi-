import React, { useState, useEffect } from 'react';
import {
  Check,
  Flame,
  Moon,
  Music,
  Pause,
  Play,
  Pill,
  Plus,
  Sun,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import { OwnerHabitsState, TamagotchiState } from '../../types/tamagotchi';
import { getSimulatedDate, getTodayDateString } from '../../services/storage';
import { haptics } from '../../services/haptics';
import { soundManager } from '../../services/soundEffects';
import {
  createInitialStopwatch,
  getDanceMoveIndexForSeconds,
  getStopwatchElapsedSeconds,
  pauseStopwatch,
  startStopwatch,
  ZumbaStopwatchState
} from '../../services/zumbaTimer';

interface WellnessTabViewProps {
  petState: TamagotchiState;
  isZumbaMusicPlaying: boolean;
  onToggleZumbaMusic: () => void;
  onDirectZumba: () => void;
  onCancelZumba: () => void;
  onManualZumbaComplete: (minutes: number, calories: number) => void;
  onDrinkWater: () => void;
  onTakePills: () => void;
  onCompleteSleepRoutine: () => void;
}

const DANCE_MOVES = [
  { name: 'Paso Salsa Lateral', icon: '💃', bpmText: '1-2-3, 5-6-7' },
  { name: 'Merengue Marcha Rápida', icon: '🔥', bpmText: '¡Rodillas arriba!' },
  { name: 'Reggaeton Dembow Bounce', icon: '⚡', bpmText: '¡Cadera y rebote!' },
  { name: 'Cumbia Mambo Cruzado', icon: '🎶', bpmText: '¡Paso adelante y atrás!' },
  { name: 'Samba Ritmo Festivo', icon: '✨', bpmText: '¡Brazos al aire!' }
];

export const WellnessTabView: React.FC<WellnessTabViewProps> = ({
  petState,
  isZumbaMusicPlaying,
  onToggleZumbaMusic,
  onDirectZumba,
  onCancelZumba,
  onManualZumbaComplete,
  onDrinkWater,
  onTakePills,
  onCompleteSleepRoutine
}) => {
  const [selectedGoal, setSelectedGoal] = useState<number>(20);
  const [stopwatch, setStopwatch] = useState<ZumbaStopwatchState>(createInitialStopwatch);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const isWorkoutActive = stopwatch.isRunning;
  const secondsElapsed = getStopwatchElapsedSeconds(stopwatch, nowMs);
  const currentMoveIdx = getDanceMoveIndexForSeconds(secondsElapsed, DANCE_MOVES.length, 12);

  const todayStr = getTodayDateString(getSimulatedDate(petState));
  const isZumbaDoneToday = petState.zumbaCompletedDate === todayStr;
  const globalTimerRemaining = petState.zumbaTimerRemainingSeconds || 0;

  useEffect(() => {
    if (!isWorkoutActive) return;
    setNowMs(Date.now());
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 500);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        setNowMs(Date.now());
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [isWorkoutActive]);

  const caloriesBurned = Math.round((secondsElapsed / 60) * 8.5);
  const targetSeconds = selectedGoal * 60;
  const workoutProgress = Math.min(100, Math.round((secondsElapsed / targetSeconds) * 100));
  const currentMove = DANCE_MOVES[currentMoveIdx];

  const habits: OwnerHabitsState = petState.ownerHabits;
  const waterGlasses = habits.lastWaterDate === todayStr ? habits.waterGlassesToday : 0;
  const isPillsTaken = habits.pillsTakenToday && habits.lastPillDate === todayStr;
  const isSleepDone = habits.sleepRoutineDoneToday && habits.lastSleepRoutineDate === todayStr;

  return (
    <div className="w-full max-w-2xl mx-auto px-3 sm:px-4 py-4 space-y-5">
      {/* 1. ZUMBA FITNESS CARD */}
      <section
        aria-label="Zumba Fitness"
        className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-5 space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-2xl shrink-0">
              💃
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Zumba Fitness</h2>
              <p className="text-xs text-slate-400">
                20 min diarios · +1 Día de crecimiento y +35% Salud
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleZumbaMusic}
            aria-label={isZumbaMusicPlaying ? 'Pausar música Zumba' : 'Reproducir música Zumba'}
            className={`min-h-[44px] px-3 rounded-2xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer active:scale-95 transition-colors ${
              isZumbaMusicPlaying
                ? 'bg-rose-500/20 border-rose-500/40 text-rose-200'
                : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            {isZumbaMusicPlaying ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>{isZumbaMusicPlaying ? 'Música ON' : 'Música'}</span>
          </button>
        </div>

        {/* 1-Tap 20-Min Background Timer Status */}
        <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-slate-200">
              {isZumbaDoneToday
                ? 'Sesión diaria completada'
                : globalTimerRemaining > 0
                ? 'Temporizador diario en curso'
                : 'Sesión rápida de 20 minutos'}
            </div>
            <div className="text-xs text-slate-400 tabular-nums mt-0.5">
              {isZumbaDoneToday
                ? `Acumulado total: ${petState.zumbaData?.totalMinutesEver || 0} min · ${petState.zumbaData?.totalCaloriesBurned || 0} kcal`
                : globalTimerRemaining > 0
                ? `Tiempo restante: ${Math.floor(globalTimerRemaining / 60)}:${String(globalTimerRemaining % 60).padStart(2, '0')}`
                : 'Activa el conteo automático con música rítmica latina'}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onDirectZumba}
              disabled={isZumbaDoneToday || petState.isDead}
              className={`min-h-[44px] px-4 py-2 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all shrink-0 ${
                isZumbaDoneToday
                  ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                  : globalTimerRemaining > 0
                  ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                  : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span>
                {isZumbaDoneToday
                  ? 'Completada hoy'
                  : globalTimerRemaining > 0
                  ? `${Math.floor(globalTimerRemaining / 60)}:${String(globalTimerRemaining % 60).padStart(2, '0')}`
                  : 'Iniciar 20 min'}
              </span>
            </button>

            {globalTimerRemaining > 0 && !isZumbaDoneToday && (
              <button
                type="button"
                onClick={onCancelZumba}
                aria-label="Quitar baile en progreso"
                className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all shrink-0"
              >
                <X className="w-4 h-4" />
                <span>Quitar</span>
              </button>
            )}
          </div>
        </div>

        {/* Guided Interactive Dance Player */}
        <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Music className="w-4 h-4 text-amber-300" />
              Entrenamiento guiado
            </span>
            {!isWorkoutActive && secondsElapsed === 0 && (
              <div className="flex items-center gap-1">
                {[10, 15, 20].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => {
                      haptics.tap();
                      soundManager.playBeep(1100, 0.02);
                      setSelectedGoal(mins);
                    }}
                    className={`min-h-[36px] px-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                      selectedGoal === mins
                        ? 'bg-amber-400 text-slate-950 font-bold'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 py-1">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-3xl shrink-0">{currentMove.icon}</span>
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-100 truncate">{currentMove.name}</div>
                <div className="text-xs text-slate-400">{currentMove.bpmText}</div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-xl font-extrabold font-mono tabular-nums text-amber-300">
                {String(Math.floor(secondsElapsed / 60)).padStart(2, '0')}:
                {String(secondsElapsed % 60).padStart(2, '0')}
              </div>
              <div className="text-[11px] text-slate-400 tabular-nums">
                Meta {selectedGoal}m · {caloriesBurned} kcal
              </div>
            </div>
          </div>

          <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
            <div
              className="h-full bg-amber-400 rounded-full transition-all duration-300"
              style={{ width: `${workoutProgress}%` }}
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                haptics.confirm();
                soundManager.playSelect();
                const currentNow = Date.now();
                const nextActive = !isWorkoutActive;
                setNowMs(currentNow);
                setStopwatch((prev) =>
                  nextActive ? startStopwatch(prev, currentNow) : pauseStopwatch(prev, currentNow)
                );
                if (nextActive && !isZumbaMusicPlaying) {
                  onToggleZumbaMusic();
                } else if (!nextActive && isZumbaMusicPlaying) {
                  onToggleZumbaMusic();
                }
              }}
              className="flex-1 min-h-[48px] px-4 py-2 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              {isWorkoutActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isWorkoutActive ? 'Pausar' : secondsElapsed > 0 ? 'Continuar' : 'Iniciar baile'}</span>
            </button>

            {secondsElapsed > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    haptics.cancel();
                    soundManager.playCancel();
                    setStopwatch(createInitialStopwatch());
                    if (isZumbaMusicPlaying) {
                      onToggleZumbaMusic();
                    }
                  }}
                  aria-label="Quitar baile guiado"
                  className="min-h-[48px] px-3.5 py-2 rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <X className="w-4 h-4" />
                  <span>Quitar</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const mins = Math.max(1, Math.ceil(secondsElapsed / 60));
                    const cals = Math.max(8, caloriesBurned);
                    setStopwatch(createInitialStopwatch());
                    onManualZumbaComplete(mins, cals);
                  }}
                  className="min-h-[48px] px-4 py-2 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-bold cursor-pointer active:scale-95"
                >
                  Finalizar
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 2. OWNER HEALTH HABITS */}
      <section aria-label="Hábitos saludables del cuidador" className="space-y-3">
        <div className="px-1">
          <h2 className="text-base font-bold text-slate-100">Salud del Cuidador</h2>
          <p className="text-xs text-slate-400">
            Tus hábitos reales protegen y dan salud vital a {petState.name}
          </p>
        </div>

        {/* Hydration Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-100">Hidratación diaria</h3>
              <p className="text-xs text-slate-400 tabular-nums">
                {waterGlasses} / 8 vasos ({waterGlasses * 250} ml) · +3% Salud por vaso
              </p>
            </div>
            <button
              type="button"
              onClick={onDrinkWater}
              disabled={waterGlasses >= 8 || petState.isDead}
              className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-cyan-400 hover:bg-cyan-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>+1 Vaso</span>
            </button>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {Array.from({ length: 8 }).map((_, idx) => {
              const filled = idx < waterGlasses;
              return (
                <button
                  key={`water-${idx}`}
                  type="button"
                  onClick={() => {
                    if (!filled) onDrinkWater();
                  }}
                  aria-label={`Vaso de agua ${idx + 1} de 8${filled ? ' (completado)' : ''}`}
                  className={`min-h-[52px] rounded-2xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                    filled
                      ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                      : 'bg-slate-950/70 border-slate-800 text-slate-500 hover:border-cyan-500/40'
                  }`}
                >
                  <span className="text-base leading-none">{filled ? '🥛' : '🫙'}</span>
                  <span className="text-[10px] font-mono tabular-nums mt-1">#{idx + 1}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Medication Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-100">Medicación y Vitaminas</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {isPillsTaken
                ? `Completado hoy · ${habits.totalPillDays} días acumulados`
                : '+15% Salud y escudo preventivo contra enfermedades'}
            </p>
          </div>

          <button
            type="button"
            onClick={onTakePills}
            disabled={isPillsTaken || petState.isDead}
            className={`min-h-[44px] px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95 shrink-0 ${
              isPillsTaken
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                : 'bg-purple-400 hover:bg-purple-300 text-slate-950'
            }`}
          >
            {isPillsTaken ? <Check className="w-4 h-4" /> : <Pill className="w-4 h-4" />}
            <span>{isPillsTaken ? 'Tomadas' : 'Registrar'}</span>
          </button>
        </div>

        {/* Sleep Hygiene Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-100">Rutina de Sueño</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {petState.isSleeping
                ? 'Luces apagadas y manta térmica activa'
                : isSleepDone
                ? 'Rutina nocturna registrada hoy'
                : 'Apaga la luz y descansa (+20% Salud Vital)'}
            </p>
          </div>

          <button
            type="button"
            onClick={onCompleteSleepRoutine}
            disabled={petState.isDead}
            className="min-h-[44px] px-4 py-2 rounded-2xl bg-indigo-400 hover:bg-indigo-300 disabled:opacity-50 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95 shrink-0"
          >
            {petState.isSleeping ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span>{petState.isSleeping ? 'Despertar' : 'Dormir'}</span>
          </button>
        </div>
      </section>
    </div>
  );
};
