import React from 'react';
import { Bell, Home, Moon, Sun, Sunrise, Sunset, Volume2, VolumeX, WifiOff } from 'lucide-react';
import { DayNightTimeOfDay, TamagotchiState } from '../types/tamagotchi';
import { ClockMode, formatClockTime } from '../services/clock';
import { haptics } from '../services/haptics';

interface AndroidTopBarProps {
  petState: TamagotchiState;
  activeTimeOfDay: DayNightTimeOfDay;
  clockDate: Date;
  clockUse24Hour: boolean;
  clockMode: ClockMode;
  soundEnabled: boolean;
  isOnline: boolean;
  onGoWelcome: () => void;
  onOpenClock: () => void;
  onToggleSound: () => void;
  onOpenNotifications: () => void;
}

export const AndroidTopBar: React.FC<AndroidTopBarProps> = ({
  petState,
  activeTimeOfDay,
  clockDate,
  clockUse24Hour,
  clockMode,
  soundEnabled,
  isOnline,
  onGoWelcome,
  onOpenClock,
  onToggleSound,
  onOpenNotifications
}) => {
  const renderTimeIcon = () => {
    switch (activeTimeOfDay) {
      case 'dawn':
        return <Sunrise className="w-4 h-4 text-amber-300 shrink-0" />;
      case 'day':
        return <Sun className="w-4 h-4 text-yellow-300 shrink-0" />;
      case 'sunset':
        return <Sunset className="w-4 h-4 text-rose-300 shrink-0" />;
      case 'night':
        return <Moon className="w-4 h-4 text-indigo-300 shrink-0" />;
    }
  };

  const health = Math.round(typeof petState.healthPercent === 'number' ? petState.healthPercent : 100);
  const liveTimeStr = formatClockTime(clockDate, {
    use24Hour: clockUse24Hour,
    includeSeconds: true
  });
  const speedMultiplier = petState.simulationSpeedMultiplier || 1;

  return (
    <header className="sticky top-0 z-30 w-full bg-slate-900/92 backdrop-blur-md border-b border-slate-800/80 pt-safe">
      <div className="max-w-3xl mx-auto h-14 px-2.5 sm:px-4 flex items-center justify-between gap-1.5">
        {/* Left: Avatar + Pet Identity */}
        <button
          type="button"
          onClick={() => {
            haptics.tap();
            onGoWelcome();
          }}
          aria-label="Volver a la pantalla de bienvenida"
          className="flex items-center gap-2 min-w-0 min-h-[44px] pr-1 rounded-2xl hover:bg-slate-800/70 transition-colors cursor-pointer active:scale-95"
        >
          <span className="w-9 h-9 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-xl shrink-0">
            {petState.species === 'dog' ? '🐶' : '🐣'}
          </span>
          <div className="text-left min-w-0">
            <div className="text-sm font-bold text-slate-100 truncate leading-tight">
              {petState.name}
            </div>
            <div className="text-[11px] text-slate-400 font-medium tabular-nums truncate">
              Día {petState.ageDays}/7 · Gen {petState.generation} · {health}%
            </div>
          </div>
        </button>

        {/* Right: Quick Native Icon Actions (40-44px hitboxes) */}
        <div className="flex items-center gap-0.5 shrink-0">
          {!isOnline && (
            <span
              className="flex items-center gap-1 px-1.5 py-1 text-[11px] font-medium text-amber-300"
              title="Modo sin conexión"
            >
              <WifiOff className="w-4 h-4" />
              <span className="hidden sm:inline">Offline</span>
            </span>
          )}

          <button
            type="button"
            onClick={() => {
              haptics.tap();
              onOpenClock();
            }}
            aria-label={`Ajustar reloj (${liveTimeStr})`}
            title={
              clockMode === 'custom'
                ? `Hora ajustada: ${liveTimeStr} (Toca para ajustar)`
                : `Hora actual: ${liveTimeStr} (Toca para ajustar)`
            }
            className="min-h-[40px] px-2.5 rounded-full bg-slate-800/75 hover:bg-slate-800 border border-slate-700/80 flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95"
          >
            {renderTimeIcon()}
            <span className="text-[11px] font-mono font-bold text-slate-100 tabular-nums">
              {liveTimeStr}
            </span>
            {clockMode === 'custom' && (
              <span
                className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0"
                title="Hora ajustada manualmente"
              />
            )}
            {speedMultiplier > 1 && (
              <span className="text-[9px] font-mono font-extrabold bg-cyan-400 text-slate-950 px-1 rounded">
                {speedMultiplier}x
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Silenciar efectos 8-bit' : 'Activar efectos 8-bit'}
            title={soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
            className="min-w-[44px] min-h-[44px] rounded-full hover:bg-slate-800 text-slate-300 flex items-center justify-center transition-colors cursor-pointer active:scale-95"
          >
            {soundEnabled ? (
              <Volume2 className="w-5 h-5 text-amber-300" />
            ) : (
              <VolumeX className="w-5 h-5 text-slate-500" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              haptics.tap();
              onOpenNotifications();
            }}
            aria-label="Configurar notificaciones y alertas"
            title="Alertas estilo Duolingo"
            className="min-w-[44px] min-h-[44px] rounded-full hover:bg-slate-800 text-emerald-300 flex items-center justify-center transition-colors cursor-pointer active:scale-95"
          >
            <Bell className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              haptics.tap();
              onGoWelcome();
            }}
            aria-label="Salir al menú principal"
            title="Salir al menú principal"
            className="min-h-[40px] px-2.5 rounded-full bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer active:scale-95 ml-0.5"
          >
            <Home className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="hidden sm:inline">Menú</span>
          </button>
        </div>
      </div>
    </header>
  );
};
