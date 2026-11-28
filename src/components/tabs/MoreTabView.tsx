import React, { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  Bell,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Download,
  FastForward,
  Home,
  Plus,
  Settings2,
  ShieldCheck,
  Smartphone,
  Sun,
  Vibrate,
  Volume2,
  Zap
} from 'lucide-react';
import { DayNightTimeOfDay, TamagotchiState } from '../../types/tamagotchi';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { haptics } from '../../services/haptics';
import { ClockMode, formatClockTime } from '../../services/clock';
import { getDayNightTimeOfDay, getTimeUntilNextStage } from '../../services/storage';

interface MoreTabViewProps {
  petState: TamagotchiState;
  petSlotsCount: number;
  graveyardCount: number;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  activeTimeOfDay: DayNightTimeOfDay;
  clockDate: Date;
  clockUse24Hour: boolean;
  clockMode: ClockMode;
  simulatedDate: Date;
  onOpenClock: () => void;
  onOpenBackup: () => void;
  onOpenNewPet: () => void;
  onOpenManagePets: () => void;
  onOpenGraveyard: () => void;
  onOpenNotifications: () => void;
  onOpenManual: () => void;
  onToggleSound: () => void;
  onToggleHaptics: () => void;
  onCycleTimeOfDay: () => void;
  onAdvanceHours: (hours: number) => void;
  onAdvanceDay: (days: number) => void;
  onRestoreHealth: () => void;
  onSetSpeed: (speed: number) => void;
  onGoWelcome: () => void;
}

export const MoreTabView: React.FC<MoreTabViewProps> = ({
  petState,
  petSlotsCount,
  graveyardCount,
  soundEnabled,
  hapticsEnabled,
  activeTimeOfDay,
  clockDate,
  clockUse24Hour,
  clockMode,
  simulatedDate,
  onOpenClock,
  onOpenBackup,
  onOpenNewPet,
  onOpenManagePets,
  onOpenGraveyard,
  onOpenNotifications,
  onOpenManual,
  onToggleSound,
  onToggleHaptics,
  onCycleTimeOfDay,
  onAdvanceHours,
  onAdvanceDay,
  onRestoreHealth,
  onSetSpeed,
  onGoWelcome
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showSimTools, setShowSimTools] = useState(false);
  const [showInstallHelp, setShowInstallHelp] = useState(false);

  const isNativeApk = typeof window !== 'undefined' && Capacitor.isNativePlatform();
  const isDevMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('dev') === '1';

  const timeLabels: Record<DayNightTimeOfDay, string> = {
    dawn: 'Amanecer',
    day: 'Día',
    sunset: 'Atardecer',
    night: 'Noche'
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-3 sm:px-4 py-4 space-y-5">
      {/* Primary Actions List (Material 3 Interactive Tap Rows) */}
      <section aria-label="Gestión y herramientas" className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden divide-y divide-slate-800/80">
        <button
          type="button"
          onClick={() => {
            haptics.tap();
            onGoWelcome();
          }}
          className="w-full min-h-[60px] px-4 py-3 flex items-center gap-3 hover:bg-slate-800/60 transition-colors cursor-pointer text-left"
        >
          <span className="w-10 h-10 rounded-full bg-amber-400/15 text-amber-300 flex items-center justify-center shrink-0">
            <Home className="w-5 h-5" />
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-slate-100">Salir al Menú Principal</div>
            <div className="text-xs text-slate-400">
              Regresar a la pantalla de inicio
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => {
            haptics.tap();
            onOpenNewPet();
          }}
          className="w-full min-h-[60px] px-4 py-3 flex items-center gap-3 hover:bg-slate-800/60 transition-colors cursor-pointer text-left"
        >
          <span className="w-10 h-10 rounded-full bg-amber-400/15 text-amber-300 flex items-center justify-center shrink-0">
            <Plus className="w-5 h-5" />
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-slate-100">Adoptar Nueva Mascota</div>
            <div className="text-xs text-slate-400">
              Pollito o Perrito · {petSlotsCount} {petSlotsCount === 1 ? 'activa' : 'activas'}
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => {
            haptics.tap();
            onOpenManagePets();
          }}
          className="w-full min-h-[60px] px-4 py-3 flex items-center gap-3 hover:bg-slate-800/60 transition-colors cursor-pointer text-left"
        >
          <span className="w-10 h-10 rounded-full bg-cyan-500/15 text-cyan-300 flex items-center justify-center shrink-0">
            <Settings2 className="w-5 h-5" />
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-slate-100">Administrar Mascotas</div>
            <div className="text-xs text-slate-400 tabular-nums">
              Renombrar, cambiar o eliminar · {petSlotsCount} {petSlotsCount === 1 ? 'guardada' : 'guardadas'}
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => {
            haptics.tap();
            onOpenGraveyard();
          }}
          className="w-full min-h-[60px] px-4 py-3 flex items-center gap-3 hover:bg-slate-800/60 transition-colors cursor-pointer text-left"
        >
          <span className="w-10 h-10 rounded-full bg-slate-800 text-slate-200 flex items-center justify-center text-lg shrink-0">
            🪦
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-slate-100">Cementerio Conmemorativo</div>
            <div className="text-xs text-slate-400 tabular-nums">
              {graveyardCount} {graveyardCount === 1 ? 'memorial guardado' : 'memoriales guardados'}
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => {
            haptics.tap();
            onOpenNotifications();
          }}
          className="w-full min-h-[60px] px-4 py-3 flex items-center gap-3 hover:bg-slate-800/60 transition-colors cursor-pointer text-left"
        >
          <span className="w-10 h-10 rounded-full bg-emerald-500/15 text-emerald-300 flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-slate-100">Notificaciones Estilo Duolingo</div>
            <div className="text-xs text-slate-400">Recordatorios de agua, hambre y Zumba</div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => {
            haptics.tap();
            onOpenManual();
          }}
          className="w-full min-h-[60px] px-4 py-3 flex items-center gap-3 hover:bg-slate-800/60 transition-colors cursor-pointer text-left"
        >
          <span className="w-10 h-10 rounded-full bg-cyan-500/15 text-cyan-300 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-slate-100">Manual del Cuidador</div>
            <div className="text-xs text-slate-400">Ciclo de 7 días, botones A/B/C y minijuegos</div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => {
            haptics.tap();
            onOpenBackup();
          }}
          className="w-full min-h-[60px] px-4 py-3 flex items-center gap-3 hover:bg-slate-800/60 transition-colors cursor-pointer text-left"
        >
          <span className="w-10 h-10 rounded-full bg-emerald-500/15 text-emerald-300 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-slate-100">Respaldo de Datos</div>
            <div className="text-xs text-slate-400">Exportar o restaurar tus mascotas y cementerio</div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" />
        </button>
      </section>

      {/* Preferences & Android PWA Install */}
      <section aria-label="Preferencias e instalación" className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden divide-y divide-slate-800/80">
        <div className="min-h-[60px] px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-slate-800 text-amber-300 flex items-center justify-center shrink-0">
              <Volume2 className="w-5 h-5" />
            </span>
            <div>
              <div className="text-sm font-semibold text-slate-100">Sonido Retro 8-bit</div>
              <div className="text-xs text-slate-400">Efectos clásicos del Tamagotchi</div>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={soundEnabled}
            aria-label="Alternar sonido 8-bit"
            onClick={onToggleSound}
            className={`w-12 h-7 rounded-full transition-colors relative cursor-pointer ${
              soundEnabled ? 'bg-amber-400' : 'bg-slate-700'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-slate-950 transition-transform absolute top-1 ${
                soundEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="min-h-[60px] px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-slate-800 text-indigo-300 flex items-center justify-center shrink-0">
              <Vibrate className="w-5 h-5" />
            </span>
            <div>
              <div className="text-sm font-semibold text-slate-100">Vibración Háptica Android</div>
              <div className="text-xs text-slate-400">Respuesta táctil en botones y caricias</div>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={hapticsEnabled}
            aria-label="Alternar vibración háptica"
            onClick={onToggleHaptics}
            className={`w-12 h-7 rounded-full transition-colors relative cursor-pointer ${
              hapticsEnabled ? 'bg-amber-400' : 'bg-slate-700'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-slate-950 transition-transform absolute top-1 ${
                hapticsEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            haptics.tap();
            onOpenClock();
          }}
          className="w-full min-h-[60px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-800/60 transition-colors cursor-pointer text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-full bg-cyan-500/15 text-cyan-300 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-100">Reloj en Tiempo Real</div>
              <div className="text-xs text-slate-400 font-mono tabular-nums truncate">
                {formatClockTime(clockDate, { use24Hour: clockUse24Hour, includeSeconds: true })} ·{' '}
                {clockMode === 'custom' ? 'Hora ajustada' : 'Hora local'}
              </div>
            </div>
          </div>
          <span className="text-xs font-semibold text-cyan-300 shrink-0">Ajustar</span>
        </button>

        <button
          type="button"
          onClick={onCycleTimeOfDay}
          className="w-full min-h-[60px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-800/60 transition-colors cursor-pointer text-left"
        >
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-slate-800 text-sky-300 flex items-center justify-center shrink-0">
              <Sun className="w-5 h-5" />
            </span>
            <div>
              <div className="text-sm font-semibold text-slate-100">Ambiente Día / Noche</div>
              <div className="text-xs text-slate-400">Actual: {timeLabels[activeTimeOfDay]}</div>
            </div>
          </div>
          <span className="text-xs font-semibold text-amber-300">Cambiar</span>
        </button>

        {/* Discreet Android PWA Install Row (hidden inside native APK) */}
        {!isInstalled && !isNativeApk && (
          <div className="px-4 py-3 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-full bg-emerald-500/15 text-emerald-300 flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-100">Instalar en Android (Offline)</div>
                  <div className="text-xs text-slate-400">
                    Úsala en pantalla completa sin internet
                  </div>
                </div>
              </div>

              {isInstallable ? (
                <button
                  type="button"
                  onClick={() => {
                    haptics.confirm();
                    install();
                  }}
                  className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 active:scale-95"
                >
                  <Download className="w-4 h-4" />
                  <span>Instalar App</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    haptics.tap();
                    setShowInstallHelp(!showInstallHelp);
                  }}
                  className="min-h-[44px] px-3 py-2 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer shrink-0"
                >
                  {isIOS ? 'Cómo instalar' : 'Instrucciones'}
                </button>
              )}
            </div>

            {showInstallHelp && (
              <p className="text-xs text-slate-300 bg-slate-950/80 border border-slate-800 rounded-2xl p-3 leading-relaxed">
                {isIOS
                  ? 'En Safari toca el botón Compartir y selecciona "Añadir a pantalla de inicio".'
                  : 'En Chrome para Android abre el menú (⋮) y selecciona "Instalar aplicación" o "Añadir a pantalla de inicio".'}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Expandable Simulation Tools (Hidden in production, available only with ?dev=1) */}
      {isDevMode && (
      <section aria-label="Herramientas de simulación" className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
        <button
          type="button"
          onClick={() => {
            haptics.tap();
            setShowSimTools(!showSimTools);
          }}
          aria-expanded={showSimTools}
          className="w-full min-h-[56px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-800/50 cursor-pointer text-left"
        >
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-cyan-500/15 text-cyan-300 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5" />
            </span>
            <div>
              <div className="text-sm font-semibold text-slate-100">Reloj y Simulación Rápida</div>
              <div className="text-xs text-slate-400 tabular-nums">
                {`${String(simulatedDate.getHours()).padStart(2, '0')}:${String(
                  simulatedDate.getMinutes()
                ).padStart(2, '0')} · Día ${petState.ageDays}/7 · ${petState.simulationSpeedMultiplier}x`}
              </div>
            </div>
          </div>
          {showSimTools ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </button>

        {showSimTools && (() => {
          const totalEffective = (petState.elapsedSeconds || 0) + (petState.growthBonusSeconds || 0);
          const nextInfo = getTimeUntilNextStage(totalEffective);
          const simPhase = getDayNightTimeOfDay(simulatedDate);
          const simClockFull = `${String(simulatedDate.getHours()).padStart(2, '0')}:${String(
            simulatedDate.getMinutes()
          ).padStart(2, '0')}:${String(simulatedDate.getSeconds()).padStart(2, '0')}`;
          const simDateLabel = simulatedDate.toLocaleDateString('es-ES', {
            weekday: 'short',
            day: 'numeric',
            month: 'short'
          });
          const speedHint =
            petState.simulationSpeedMultiplier === 3600
              ? '1s real = 1h simulada'
              : petState.simulationSpeedMultiplier === 600
              ? '1s real = 10 min simulados'
              : petState.simulationSpeedMultiplier === 60
              ? '1s real = 1 min simulado'
              : petState.simulationSpeedMultiplier === 10
              ? '10x más rápido'
              : 'Tiempo real';

          return (
            <div className="px-4 pb-4 pt-3 border-t border-slate-800 space-y-3">
              {/* Live Simulated Clock Card */}
              <div className="bg-slate-950/90 border border-cyan-500/30 rounded-2xl p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/15 text-cyan-300 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xl font-extrabold font-mono text-cyan-300 tabular-nums leading-none">
                      {simClockFull}
                    </div>
                    <div className="text-[11px] text-slate-400 capitalize mt-1 truncate">
                      {simDateLabel} · {timeLabels[simPhase]} · Día {petState.ageDays}/7
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] font-mono font-bold text-amber-300 tabular-nums">
                    {petState.ageDays >= 7
                      ? 'Día 7+'
                      : `-${nextInfo.hoursRemaining}h ${nextInfo.minutesRemaining}m`}
                  </div>
                  <div className="text-[10px] text-slate-400">{speedHint}</div>
                </div>
              </div>

              {/* Hour Jump Controls */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-400">Avanzar horario</div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: '+1h', hrs: 1 },
                    { label: '+6h', hrs: 6 },
                    { label: '+12h', hrs: 12 },
                    { label: '+24h', hrs: 24 },
                    { label: '+48h', hrs: 48 }
                  ].map((step) => (
                    <button
                      key={step.hrs}
                      type="button"
                      onClick={() => onAdvanceHours(step.hrs)}
                      className="min-h-[42px] px-2 py-2 rounded-2xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-200 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer active:scale-95"
                    >
                      <FastForward className="w-3.5 h-3.5" />
                      <span>{step.label}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={onRestoreHealth}
                    className="min-h-[42px] px-2 py-2 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-200 text-xs font-bold cursor-pointer active:scale-95"
                  >
                    100% Salud
                  </button>
                </div>
              </div>

              {/* Clock Speed Multipliers */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-400">Velocidad del reloj</div>
                <div className="grid grid-cols-5 gap-1.5">
                  {[
                    { label: '1x', val: 1 },
                    { label: '10x', val: 10 },
                    { label: '60x', val: 60 },
                    { label: '600x', val: 600 },
                    { label: '3600x', val: 3600 }
                  ].map((spd) => (
                    <button
                      key={spd.val}
                      type="button"
                      onClick={() => onSetSpeed(spd.val)}
                      className={`min-h-[40px] rounded-xl font-mono text-xs font-bold border cursor-pointer transition-colors ${
                        petState.simulationSpeedMultiplier === spd.val
                          ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                          : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                      }`}
                    >
                      {spd.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}
      </section>
      )}
    </div>
  );
};
