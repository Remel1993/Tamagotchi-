import React from 'react';
import { motion } from 'motion/react';
import {
  Bell,
  BookOpen,
  ChevronRight,
  Download,
  Flame,
  Heart,
  Lock,
  Moon,
  Plus,
  Settings2,
  Sun,
  Sunrise,
  Sunset,
  Trophy,
  Volume2,
  VolumeX
} from 'lucide-react';
import {
  TamagotchiState,
  EvolutionStage,
  DeviceTheme,
  GraveyardRecord,
  DayNightTimeOfDay,
  THEME_CONFIGS
} from '../types/tamagotchi';
import { getStageConfig, getDayNightTimeOfDay } from '../services/storage';
import { formatClockTime } from '../services/clock';
import { soundManager } from '../services/soundEffects';
import { haptics } from '../services/haptics';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { EggPetRenderer } from './EggPetRenderer';
import japanBg from '../assets/images/tamagotchi_japan_bg_1787031523769.jpg';

interface WelcomeScreenProps {
  state: TamagotchiState;
  hasActiveGame?: boolean;
  alternateLivingPetName?: string;
  graveyardRecords: GraveyardRecord[];
  theme: DeviceTheme;
  soundEnabled: boolean;
  timeOfDay?: DayNightTimeOfDay;
  clockDate: Date;
  clockUse24Hour: boolean;
  onOpenClock: () => void;
  onStartGame: () => void;
  onOpenZumbaTab: () => void;
  onOpenProgressTab: () => void;
  onOpenGraveyard: () => void;
  onOpenNewPet: () => void;
  onOpenManagePets: () => void;
  onOpenGuide: () => void;
  onOpenNotifications: () => void;
  onToggleSound: () => void;
  onPet: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  state,
  hasActiveGame: externalHasActiveGame,
  alternateLivingPetName,
  graveyardRecords,
  theme,
  soundEnabled,
  timeOfDay: externalTimeOfDay,
  clockDate,
  clockUse24Hour,
  onOpenClock,
  onStartGame,
  onOpenZumbaTab,
  onOpenProgressTab,
  onOpenGraveyard,
  onOpenNewPet,
  onOpenManagePets,
  onOpenGuide,
  onOpenNotifications,
  onToggleSound,
  onPet
}) => {
  const hasActiveGame = externalHasActiveGame ?? !state.isDead;
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const timeOfDay = externalTimeOfDay || getDayNightTimeOfDay(clockDate);
  const currentTimeStr = formatClockTime(clockDate, {
    use24Hour: clockUse24Hour,
    includeSeconds: true
  });

  const stageConfig = getStageConfig(state.stage, state.species);
  const isEgg = !state.isDead && state.species !== 'dog' && state.stage < EvolutionStage.BABY_CHICK;
  const currentHealth = Math.round(typeof state.healthPercent === 'number' ? state.healthPercent : 100);
  const eggTemp = (36.0 + (currentHealth / 100) * 2.2).toFixed(1);
  const completedQuests = state.quests.filter((q) => q.current >= q.target).length;
  const unlockedAchievements = state.achievements ? state.achievements.filter((a) => a.unlocked).length : 0;
  const totalAchievements = state.achievements ? state.achievements.length : 9;

  const getDayNightTheme = () => {
    switch (timeOfDay) {
      case 'dawn':
        return {
          bgGradient: 'from-amber-950/45 via-orange-950/30 to-slate-950/95',
          label: 'Amanecer',
          icon: <Sunrise className="w-4 h-4 text-amber-300" />
        };
      case 'day':
        return {
          bgGradient: 'from-sky-900/35 via-blue-950/40 to-slate-950/95',
          label: 'Día',
          icon: <Sun className="w-4 h-4 text-yellow-300" />
        };
      case 'sunset':
        return {
          bgGradient: 'from-rose-950/45 via-purple-950/35 to-slate-950/95',
          label: 'Atardecer',
          icon: <Sunset className="w-4 h-4 text-rose-300" />
        };
      case 'night':
        return {
          bgGradient: 'from-indigo-950/55 via-slate-950/80 to-slate-950/98',
          label: 'Noche',
          icon: <Moon className="w-4 h-4 text-indigo-300" />
        };
    }
  };

  const dayNightInfo = getDayNightTheme();

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col items-center justify-between px-4 py-4 pt-safe pb-safe overflow-x-hidden bg-slate-950 text-slate-100 select-none">
      {/* Ambient Japanese Backdrop */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <img
          src={japanBg}
          alt="Fondo Tamagotchi Japón"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-25 scale-105 blur-xs"
        />
        <div className={`absolute inset-0 bg-gradient-to-b ${dayNightInfo.bgGradient}`} />
        <div className="absolute inset-0 bg-radial from-transparent via-slate-950/75 to-slate-950/95" />
      </div>

      {/* Compact Top Bar */}
      <header className="relative z-10 w-full max-w-md flex items-center justify-between gap-2">
        <div className="text-[11px] sm:text-xs font-mono font-bold text-slate-200 tracking-wide whitespace-nowrap shrink-0">
          TAMAGOTCHI · <span className="text-amber-300 font-sans">たまごっち</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              haptics.tap();
              onOpenClock();
            }}
            aria-label={`Ajustar reloj (${currentTimeStr})`}
            className="min-h-[44px] px-3 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-xs font-mono text-slate-200 flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            {dayNightInfo.icon}
            <span className="tabular-nums">{currentTimeStr}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              haptics.tap();
              onOpenNotifications();
            }}
            aria-label="Configurar notificaciones"
            className="min-w-[44px] min-h-[44px] rounded-full bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-emerald-300 flex items-center justify-center cursor-pointer active:scale-95"
          >
            <Bell className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Silenciar efectos' : 'Activar efectos'}
            className="min-w-[44px] min-h-[44px] rounded-full bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-200 flex items-center justify-center cursor-pointer active:scale-95"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-amber-300" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500" />
            )}
          </button>
        </div>
      </header>

      {/* Main Centered Android Card */}
      <main className="relative z-10 w-full max-w-md flex flex-col items-center my-auto py-1.5 space-y-2.5">
        <div className="text-center space-y-0.5">
          <p className="text-[10px] font-bold tracking-widest text-amber-300 uppercase">
            Edición Retro &amp; Bienestar
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-50">
            Tama-Go Android
          </h1>
          <p className="text-[11px] text-slate-300">
            Ciclo de 7 días · Zumba, hábitos y juego offline
          </p>
        </div>

        {/* Classic Tamagotchi Shell Preview */}
        <motion.div
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.25 }}
          className={`relative w-60 sm:w-68 aspect-[1/1.18] rounded-[48%_48%_44%_44%/56%_56%_40%_40%] bg-gradient-to-b ${
            THEME_CONFIGS[theme]?.body || 'from-yellow-400 via-amber-400 to-yellow-500'
          } p-3.5 sm:p-4 shadow-2xl border-4 ${
            THEME_CONFIGS[theme]?.border || 'border-amber-600'
          } flex flex-col items-center justify-between`}
        >
          <div className="w-4 h-4 rounded-full bg-slate-900 border-2 border-white/80 -mt-0.5 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-slate-950" />
          </div>

          <div className="text-[9px] font-black tracking-widest text-slate-950 uppercase font-mono">
            ★ TAMAGOTCHI 1996 ★
          </div>

          <div
            onClick={() => {
              if (state.isDead) {
                haptics.tap();
                soundManager.playSelect();
              }
              onPet();
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                if (state.isDead) {
                  haptics.tap();
                  soundManager.playSelect();
                }
                onPet();
              }
            }}
            aria-label={state.isDead ? 'Ver memorial en el cementerio' : 'Acariciar mascota'}
            className="relative w-full h-36 sm:h-40 rounded-2xl bg-[#a6b68a] border-4 border-slate-900/90 shadow-inner px-2.5 py-1.5 flex flex-col items-center justify-between overflow-hidden cursor-pointer"
          >
            <div className="w-full flex items-center justify-between text-[9px] font-mono font-bold text-slate-950 z-10 shrink-0">
              <span>{state.name.toUpperCase()}</span>
              <span className="bg-slate-950 text-[#a6b68a] px-1.5 py-0.5 rounded tabular-nums whitespace-nowrap">
                {state.isDead
                  ? '🕊️ MEMORIAL'
                  : state.isSleeping
                  ? '💤 DORMIDO'
                  : `❤️ ${currentHealth}%`}
              </span>
            </div>

            <div className="relative z-10 flex-1 w-full flex items-center justify-center overflow-hidden">
              <EggPetRenderer
                stage={state.stage}
                species={state.species}
                ageDays={state.ageDays}
                mood={state.isDead ? 'dead' : state.isSleeping ? 'sleeping' : state.isSick ? 'sick' : 'happy'}
                poopCount={0}
                isSick={state.isSick}
                isSleeping={state.isSleeping}
                displayMode="pixel-retro"
                scale={0.58}
                eggCrackLevel={Math.min(4, Math.max(1, state.stage))}
              />
            </div>

            <div className="w-full flex items-center justify-between text-[9px] font-mono font-bold text-slate-950 border-t border-slate-800/30 pt-0.5 z-10 tabular-nums shrink-0">
              <span>
                {state.isDead
                  ? '🪦 Q.E.P.D.'
                  : isEgg
                  ? `🌡️ ${eggTemp}°C`
                  : `⚖️ ${state.weightGrams}g`}
              </span>
              <span>{state.isDead ? 'MEMORIAL' : `DÍA ${state.ageDays}/7`}</span>
            </div>
          </div>

          <div className="w-full flex items-center justify-around px-2 pt-1">
            <button
              type="button"
              aria-label="Ver progreso y retos"
              onClick={() => {
                haptics.tap();
                soundManager.playBeep(800, 0.03);
                onOpenProgressTab();
              }}
              className="w-10 h-8 rounded-full bg-amber-300 border-2 border-amber-700 shadow flex items-center justify-center font-black text-amber-950 text-xs cursor-pointer active:translate-y-0.5"
            >
              A
            </button>

            <button
              type="button"
              aria-label="Cuidar a mi mascota"
              onClick={() => {
                haptics.confirm();
                soundManager.playStartGame();
                onStartGame();
              }}
              className="w-11 h-9 rounded-full bg-amber-300 border-2 border-amber-700 shadow-md flex items-center justify-center font-black text-amber-950 text-xs cursor-pointer active:translate-y-0.5"
            >
              B
            </button>

            <button
              type="button"
              aria-label={state.isDead ? 'Ver memorial en el cementerio' : 'Acariciar mascota'}
              onClick={() => {
                if (state.isDead) {
                  haptics.tap();
                  soundManager.playSelect();
                }
                onPet();
              }}
              className="w-10 h-8 rounded-full bg-amber-300 border-2 border-amber-700 shadow flex items-center justify-center font-black text-amber-950 text-xs cursor-pointer active:translate-y-0.5"
            >
              C
            </button>
          </div>
        </motion.div>

        {/* Active Pet Summary Card */}
        <div className="w-full bg-slate-900/90 backdrop-blur-md rounded-3xl border border-slate-800 px-4 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0 text-left space-y-0.5">
            <div className="text-base font-bold text-slate-50 flex items-center gap-2">
              <span>{state.isDead ? '🕊️' : state.species === 'dog' ? '🐶' : '🐣'}</span>
              <span className="truncate">{state.name}</span>
            </div>
            <p className="text-xs text-slate-300 tabular-nums truncate">
              {state.isDead
                ? `Gen ${state.generation} · Memorial en Cementerio`
                : `Gen ${state.generation} · Día ${state.ageDays}/7 · ${stageConfig.name} · ${
                    isEgg ? `${eggTemp}°C` : `Salud ${currentHealth}%`
                  }`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              haptics.tap();
              soundManager.playSelect();
              onOpenManagePets();
            }}
            aria-label="Administrar mascotas"
            className="min-h-[40px] px-3 py-1.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0 active:scale-95"
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>Administrar</span>
          </button>
        </div>

        {/* Primary CTA */}
        <div className="w-full space-y-2.5">
          <button
            type="button"
            onClick={() => {
              haptics.confirm();
              soundManager.playStartGame();
              onStartGame();
            }}
            className="w-full min-h-[54px] px-5 py-3.5 rounded-3xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm tracking-wide shadow-lg flex items-center justify-center gap-2.5 cursor-pointer active:scale-98 transition-transform"
          >
            {!hasActiveGame ? (
              <Plus className="w-5 h-5 text-slate-950" />
            ) : (
              <Heart className="w-5 h-5 fill-rose-600 text-rose-600" />
            )}
            <span>
              {!hasActiveGame
                ? 'Adoptar Nueva Mascota'
                : state.isDead && alternateLivingPetName
                ? `Cuidar a ${alternateLivingPetName}`
                : 'Cuidar a mi Mascota'}
            </span>
            <ChevronRight className="w-5 h-5 ml-auto" />
          </button>

          {/* Compact 2x2 Secondary Launchers */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                haptics.tap();
                soundManager.playSelect();
                onOpenZumbaTab();
              }}
              title={hasActiveGame ? 'Abrir Zumba y Salud' : 'Requiere una mascota activa'}
              className={`min-h-[48px] px-3 py-2.5 rounded-2xl border font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-colors ${
                hasActiveGame
                  ? 'bg-slate-900/90 hover:bg-slate-800 border-slate-800 text-rose-300'
                  : 'bg-slate-900/55 hover:bg-slate-900/80 border-slate-800/70 text-slate-400'
              }`}
            >
              {hasActiveGame ? <Flame className="w-4 h-4 shrink-0" /> : <Lock className="w-3.5 h-3.5 shrink-0 text-slate-500" />}
              <span className="truncate">Zumba &amp; Salud</span>
            </button>

            <button
              type="button"
              onClick={() => {
                haptics.tap();
                soundManager.playSelect();
                onOpenProgressTab();
              }}
              title={hasActiveGame ? 'Ver retos diarios y logros' : 'Requiere una mascota activa'}
              className={`min-h-[48px] px-3 py-2.5 rounded-2xl border font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 tabular-nums transition-colors ${
                hasActiveGame
                  ? 'bg-slate-900/90 hover:bg-slate-800 border-slate-800 text-amber-300'
                  : 'bg-slate-900/55 hover:bg-slate-900/80 border-slate-800/70 text-slate-400'
              }`}
            >
              {hasActiveGame ? <Trophy className="w-4 h-4 shrink-0" /> : <Lock className="w-3.5 h-3.5 shrink-0 text-slate-500" />}
              <span className="truncate">
                {hasActiveGame
                  ? `Retos ${completedQuests}/5 · ${unlockedAchievements}/${totalAchievements}`
                  : 'Retos y Logros'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                haptics.tap();
                soundManager.playSelect();
                onOpenNewPet();
              }}
              className="min-h-[48px] px-3 py-2.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-100 font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4 text-amber-300" />
              <span>Nueva Mascota</span>
            </button>

            <button
              type="button"
              onClick={() => {
                haptics.tap();
                soundManager.playSelect();
                onOpenGraveyard();
              }}
              className="min-h-[48px] px-3 py-2.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-200 font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer active:scale-95 tabular-nums"
            >
              <span>🪦</span>
              <span>Cementerio ({graveyardRecords.length})</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                haptics.tap();
                soundManager.playSelect();
                onOpenGuide();
              }}
              className="min-h-[44px] px-3 py-2 rounded-2xl text-xs font-medium text-slate-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-cyan-300" />
              <span>Manual del cuidador</span>
            </button>

            {isInstallable && !isInstalled && (
              <button
                type="button"
                onClick={() => {
                  haptics.confirm();
                  install();
                }}
                className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span>Instalar Android</span>
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
