import React, { useState, useEffect } from 'react';
import { Bell, Smartphone, Clock, Send } from 'lucide-react';
import {
  getNotificationSettings,
  saveNotificationSettings,
  notificationManager,
  NotificationSettings
} from '../services/notifications';
import { soundManager } from '../services/soundEffects';
import { haptics } from '../services/haptics';
import { BottomSheet } from './BottomSheet';

import { PetSpecies } from '../types/tamagotchi';

interface NotificationSettingsModalProps {
  isOpen?: boolean;
  petName?: string;
  petSpecies?: PetSpecies;
  onClose: () => void;
  onShowToast: (title: string, desc: string, icon: string) => void;
}

export const NotificationSettingsModal: React.FC<NotificationSettingsModalProps> = ({
  isOpen = true,
  petName,
  petSpecies,
  onClose,
  onShowToast
}) => {
  const [settings, setSettings] = useState<NotificationSettings>(getNotificationSettings);
  const [permissionStatus, setPermissionStatus] = useState<string>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'unsupported';
  });

  useEffect(() => {
    if (isOpen) {
      setSettings(getNotificationSettings());
      if (typeof window !== 'undefined' && 'Notification' in window) {
        setPermissionStatus(Notification.permission);
      }
    }
  }, [isOpen]);

  if (isOpen === false) return null;

  const handleRequestPermission = async () => {
    haptics.tap();
    soundManager.playSelect();
    const granted = await notificationManager.requestPermission();
    setPermissionStatus(granted ? 'granted' : 'denied');
    if (granted) {
      haptics.success();
      soundManager.playHappy();
      onShowToast(
        'Notificaciones activadas',
        'Ahora recibirás alertas en tu celular o navegador cuando tu mascota te necesite.',
        '🐣'
      );
    }
  };

  const handleSendTestNotification = () => {
    haptics.confirm();
    soundManager.playSelect();
    const testData = notificationManager.sendTestDuolingoNotification(petName, petSpecies);
    onShowToast(testData.title, testData.body, testData.icon);
  };

  const handleToggleEnabled = () => {
    haptics.tap();
    soundManager.playSelect();
    const updated = { ...settings, enabled: !settings.enabled };
    setSettings(updated);
    saveNotificationSettings(updated);
  };

  const handleChangeFrequency = (freq: number) => {
    haptics.tap();
    soundManager.playSelect();
    const updated = { ...settings, frequencyMinutes: freq };
    setSettings(updated);
    saveNotificationSettings(updated);
  };

  return (
    <BottomSheet
      title="Notificaciones Estilo Duolingo"
      subtitle="Recordatorios en tu navegador y Android"
      icon={<span>🔔</span>}
      onClose={onClose}
      accentBorderClass="border-emerald-500/40"
      footer={
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-slate-400">
            {settings.enabled ? 'Alertas activas' : 'Alertas pausadas'}
          </span>
          <button
            type="button"
            onClick={() => {
              haptics.confirm();
              soundManager.playCancel();
              onClose();
            }}
            className="min-h-[44px] bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs px-5 py-2 rounded-2xl cursor-pointer transition-colors active:scale-95"
          >
            Guardar y cerrar
          </button>
        </div>
      }
    >
      <div className="space-y-3.5">
        <div className="p-3.5 rounded-2xl bg-emerald-950/35 border border-emerald-500/30 flex items-center gap-3">
          <div className="text-3xl shrink-0">🐥</div>
          <div className="text-xs text-slate-200 leading-relaxed">
            <strong className="text-emerald-300 block">
              ¡Tu Tamagotchi cuida tu racha!
            </strong>
            <span>
              Recibirás recordatorios cariñosos sobre hambre, agua, pastillas, sueño y Zumba.
            </span>
          </div>
        </div>

        {/* Permission Status */}
        <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Smartphone className="w-5 h-5 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-slate-200">Permiso del dispositivo</h4>
              <p className="text-[11px] text-slate-400">
                {permissionStatus === 'granted'
                  ? 'Notificaciones autorizadas'
                  : permissionStatus === 'denied'
                  ? 'Permiso bloqueado en el navegador'
                  : 'Pendiente de autorización'}
              </p>
            </div>
          </div>

          {permissionStatus !== 'granted' && (
            <button
              type="button"
              onClick={handleRequestPermission}
              className="min-h-[44px] px-3.5 py-2 rounded-2xl font-bold text-xs bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 shrink-0"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Autorizar</span>
            </button>
          )}
        </div>

        {/* Master Toggle */}
        <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h4 className="text-xs font-bold text-slate-200">Activar alertas y título</h4>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Muestra avisos en la pestaña cuando cambias de pantalla.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.enabled}
            aria-label="Activar alertas"
            onClick={handleToggleEnabled}
            className={`w-12 h-7 rounded-full transition-colors relative cursor-pointer shrink-0 ${
              settings.enabled ? 'bg-emerald-400' : 'bg-slate-700'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-slate-950 transition-transform absolute top-1 ${
                settings.enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Frequency */}
        <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-200 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-emerald-400" />
              <span>Frecuencia</span>
            </span>
            <span className="font-mono text-emerald-300 font-bold tabular-nums">
              Cada {settings.frequencyMinutes} min
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[15, 30, 60].map((mins) => (
              <button
                type="button"
                key={mins}
                onClick={() => handleChangeFrequency(mins)}
                className={`min-h-[44px] py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer border ${
                  settings.frequencyMinutes === mins
                    ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {mins} min
              </button>
            ))}
          </div>
        </div>

        {/* Test Duolingo Notification */}
        <div className="p-3.5 rounded-2xl bg-slate-950 border border-emerald-500/30 flex items-center justify-between gap-3">
          <div>
            <h4 className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
              <Send className="w-3.5 h-3.5" />
              <span>Probar alerta</span>
            </h4>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Envía una notificación de prueba instantánea.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSendTestNotification}
            className="min-h-[44px] px-3.5 py-2 rounded-2xl font-bold text-xs bg-emerald-400 hover:bg-emerald-300 text-slate-950 active:scale-95 cursor-pointer shrink-0"
          >
            Probar ahora
          </button>
        </div>
      </div>
    </BottomSheet>
  );
};

