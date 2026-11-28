import React, { useState, useEffect } from 'react';
import { Check, Clock, RefreshCw, Sun } from 'lucide-react';
import { BottomSheet } from './BottomSheet';
import { DayNightTimeOfDay } from '../types/tamagotchi';
import {
  ClockSettings,
  formatClockDate,
  formatClockTime,
  formatTimeInputValue,
  parseTimeInputValue
} from '../services/clock';
import { haptics } from '../services/haptics';
import { soundManager } from '../services/soundEffects';

interface ClockSettingsModalProps {
  clockDate: Date;
  clockSettings: ClockSettings;
  timeOfDayMode: 'auto' | DayNightTimeOfDay;
  activeTimeOfDay: DayNightTimeOfDay;
  onSetCustomTime: (hours: number, minutes: number) => void;
  onShiftMinutes: (deltaMinutes: number) => void;
  onSyncDeviceTime: () => void;
  onToggle24Hour: () => void;
  onCycleTimeOfDay: () => void;
  onClose: () => void;
}

export const ClockSettingsModal: React.FC<ClockSettingsModalProps> = ({
  clockDate,
  clockSettings,
  timeOfDayMode,
  activeTimeOfDay,
  onSetCustomTime,
  onShiftMinutes,
  onSyncDeviceTime,
  onToggle24Hour,
  onCycleTimeOfDay,
  onClose
}) => {
  const [timeInput, setTimeInput] = useState<string>(() => formatTimeInputValue(clockDate));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setTimeInput(formatTimeInputValue(clockDate));
  }, [clockSettings.mode, clockSettings.offsetMs]);

  const liveClockStr = formatClockTime(clockDate, {
    use24Hour: clockSettings.use24Hour,
    includeSeconds: true
  });
  const liveDateStr = formatClockDate(clockDate);

  const skyLabels: Record<'auto' | DayNightTimeOfDay, string> = {
    auto: `Automático (${activeTimeOfDay === 'dawn' ? 'Amanecer' : activeTimeOfDay === 'day' ? 'Día' : activeTimeOfDay === 'sunset' ? 'Atardecer' : 'Noche'})`,
    dawn: 'Amanecer fijo',
    day: 'Día fijo',
    sunset: 'Atardecer fijo',
    night: 'Noche fija'
  };

  const handleApplyTime = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseTimeInputValue(timeInput);
    if (!parsed) {
      haptics.alert();
      soundManager.playRefuse();
      setErrorMsg('Introduce una hora válida (HH:MM).');
      return;
    }
    setErrorMsg(null);
    haptics.confirm();
    soundManager.playHappy();
    onSetCustomTime(parsed.hours, parsed.minutes);
  };

  return (
    <BottomSheet
      title="Reloj en Tiempo Real"
      subtitle="Se ajusta y avanza segundo a segundo con tu reloj"
      icon={<Clock className="w-5 h-5 text-cyan-300" />}
      accentBorderClass="border-cyan-500/40"
      onClose={onClose}
    >
      <div className="space-y-4">
        {/* Live Clock Readout */}
        <div className="bg-slate-950/90 border border-cyan-500/30 rounded-3xl p-4 text-center space-y-1.5">
          <div className="flex items-center justify-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                clockSettings.mode === 'device'
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
              }`}
            >
              {clockSettings.mode === 'device'
                ? 'Sincronizado con tu hora real'
                : 'Hora ajustada · Corre a tiempo real'}
            </span>
          </div>

          <div
            data-testid="clock-modal-readout"
            className="text-3xl sm:text-4xl font-extrabold font-mono text-cyan-300 tabular-nums tracking-tight pt-1"
          >
            {liveClockStr}
          </div>

          <div className="text-xs text-slate-400 capitalize">{liveDateStr}</div>
        </div>

        {/* Manual Time Picker */}
        <form onSubmit={handleApplyTime} className="bg-slate-950/60 border border-slate-800 rounded-2xl p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="clock-time-input" className="text-xs font-bold text-slate-200">
              Ajustar hora manualmente
            </label>
            <button
              type="button"
              onClick={() => {
                haptics.tap();
                soundManager.playSelect();
                onToggle24Hour();
              }}
              aria-label="Cambiar formato 12h o 24h"
              className="min-h-[34px] px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-mono font-bold text-slate-200 cursor-pointer"
            >
              Formato: {clockSettings.use24Hour ? '24h' : '12h AM/PM'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="clock-time-input"
              aria-label="Elegir hora del reloj"
              type="time"
              value={timeInput}
              onChange={(e) => {
                setErrorMsg(null);
                setTimeInput(e.target.value);
              }}
              className="flex-1 min-h-[46px] px-3.5 rounded-2xl bg-slate-900 border border-slate-700 text-slate-100 font-mono text-base font-bold focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              className="min-h-[46px] px-4 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer active:scale-95 shrink-0"
            >
              <Check className="w-4 h-4" />
              <span>Aplicar hora</span>
            </button>
          </div>

          {errorMsg && <p className="text-xs text-rose-400 font-medium">{errorMsg}</p>}

          {/* Quick Time Nudge Controls */}
          <div className="grid grid-cols-4 gap-2 pt-1">
            {[
              { label: '-1h', delta: -60 },
              { label: '-15m', delta: -15 },
              { label: '+15m', delta: 15 },
              { label: '+1h', delta: 60 }
            ].map((step) => (
              <button
                key={step.label}
                type="button"
                onClick={() => {
                  haptics.tap();
                  soundManager.playBeep(1050, 0.03);
                  onShiftMinutes(step.delta);
                }}
                className="min-h-[40px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-mono text-xs font-bold cursor-pointer active:scale-95"
              >
                {step.label}
              </button>
            ))}
          </div>
        </form>

        {/* Sync Back to Device Local Time */}
        <button
          type="button"
          onClick={() => {
            haptics.confirm();
            soundManager.playSelect();
            setErrorMsg(null);
            onSyncDeviceTime();
          }}
          disabled={clockSettings.mode === 'device'}
          className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 disabled:opacity-50 disabled:cursor-default border border-emerald-500/40 text-emerald-200 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>
            {clockSettings.mode === 'device'
              ? 'Ya está sincronizado con tu hora real'
              : 'Sincronizar con mi hora real'}
          </span>
        </button>

        {/* Sky Ambience Mode */}
        <button
          type="button"
          onClick={onCycleTimeOfDay}
          className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800 text-slate-200 text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Sun className="w-4 h-4 text-amber-300" />
            <span>Ciclo visual día/noche</span>
          </span>
          <span className="text-amber-300 font-bold">{skyLabels[timeOfDayMode]}</span>
        </button>
      </div>
    </BottomSheet>
  );
};
