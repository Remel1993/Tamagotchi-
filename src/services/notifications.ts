/**
 * Duolingo-style notifications manager.
 * Uses Capacitor LocalNotifications on native Android APKs (fires even when closed/locked)
 * and falls back cleanly to HTML5 Web Notifications + tab alerts in browsers.
 */

import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { TamagotchiState } from '../types/tamagotchi';
import { getTodayDateString } from './storage';

export interface NotificationSettings {
  enabled: boolean;
  frequencyMinutes: number; // e.g. 15, 30, 60
  soundEnabled: boolean;
  duolingoTone: 'sassy' | 'caring' | 'dramatic';
}

const NOTIFICATION_SETTINGS_KEY = 'tamagotchi_notification_settings_v1';
const SCHEDULED_REMINDER_IDS = [101, 102, 103, 104, 105];

export function getNotificationSettings(): NotificationSettings {
  try {
    const saved = localStorage.getItem(NOTIFICATION_SETTINGS_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load notification settings', e);
  }
  return {
    enabled: true,
    frequencyMinutes: 30,
    soundEnabled: true,
    duolingoTone: 'sassy'
  };
}

export function saveNotificationSettings(settings: NotificationSettings) {
  try {
    localStorage.setItem(NOTIFICATION_SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save notification settings', e);
  }
}

export const DUOLINGO_NOTIFICATIONS = {
  hunger: [
    { title: '🍙 ¡Piolín tiene hambre!', body: 'Mi pancita hace ruidos 🥺 ¡Entra a darme de comer!', icon: '🍙' },
    { title: '🐥 Oye... ¿y mi comida?', body: 'Las mascotas virtuales también necesitan comer. ¡No dejes que se vacíen mis corazones!', icon: '🍚' },
    { title: '💔 ¡Me abandonaste!', body: 'Tengo poquitos corazones y estoy triste. Tarda solo 5 segundos alimentarme.', icon: '🍙' }
  ],
  water: [
    { title: '💧 ¡Hora de tomar Agua!', body: 'Recordatorio de tu pollito: ¡Bebe un vaso de agua ahora mismo! 🥛 Tu cuerpo y yo lo necesitamos.', icon: '💧' },
    { title: '🫙 ¡Objetivo Hidratación!', body: '¿Llevas 8 vasos hoy? Bebe 250ml para purificar toxinas y darle +3% de salud a tu mascota.', icon: '💧' }
  ],
  pills: [
    { title: '💊 ¡Recordatorio de tus Pastillas!', body: '¿Ya tomaste tus medicamentos o vitaminas de hoy? ¡Cuídate para que cuidemos juntos el nido!', icon: '💊' },
    { title: '🩺 ¡Alerta de Salud!', body: 'Tu dosis diaria de pastillas/vitaminas está pendiente. ¡Márcalas para activar el escudo inmune!', icon: '💊' }
  ],
  sleep: [
    { title: '🌙 ¡Higiene de Sueño!', body: 'Es hora de descansar. ¡Pon a dormir a tu Tamagotchi con manta térmica!', icon: '💤' },
    { title: '😴 Tu pollito bosteza...', body: 'Zzz... hora de apagar la luz para un sueño reparador de 8 horas.', icon: '🌙' }
  ],
  zumba: [
    { title: '💃 ¡Es hora de Zumba Fitness!', body: '¡Solo 20 minutos de baile para acelerar el crecimiento +1 día (+24h) y recargar salud vital!', icon: '🔥' },
    { title: '⚡ ¡No rompas tu racha de baile!', body: 'Baila un poco con tu Tamagotchi para quemar calorías y desbloquear medallas.', icon: '💃' }
  ],
  poop: [
    { title: '🦆 ¡Emergencia Sanitaria!', body: '¡Pío pío! Hay suciedad en mi pantalla... ¡Pásale el patito de goma antes de que enferme! 🤢', icon: '🧼' },
    { title: '💩 ¡Alguien hizo del baño!', body: 'No me dejes viviendo entre popós. ¡Abre la app y limpia!', icon: '🦆' }
  ],
  idle: [
    { title: '🐥 ¡Tu Tamagotchi te extraña!', body: 'Estos 7 días de vida son sagrados... ¡Entra a darme unas caricias y jugar un minijuego!', icon: '💖' },
    { title: '🥺 ¿Quién cuidará de mí?', body: 'Solo necesitas 1 minuto para checar mis corazones de hambre y felicidad.', icon: '✨' },
    { title: '👑 ¡Rumbo al Pollo Adulto!', body: 'Cada hora cuenta en el ciclo de evolución. ¡Ven a ver mi progreso de hoy!', icon: '🐣' }
  ]
};

class NotificationManager {
  private originalTitle: string = 'Tamagotchi Virtual Pet';
  private titleInterval: ReturnType<typeof setInterval> | null = null;
  private isTabActive: boolean = true;
  private lastNotificationTimestamp: number = 0;

  constructor() {
    if (typeof document !== 'undefined') {
      this.originalTitle = document.title || 'Tamagotchi Virtual Pet';
      this.initVisibilityListener();
    }
  }

  private isNativeAndroid(): boolean {
    return typeof window !== 'undefined' && Capacitor.isNativePlatform();
  }

  private initVisibilityListener() {
    document.addEventListener('visibilitychange', () => {
      this.isTabActive = document.visibilityState === 'visible';
      if (this.isTabActive) {
        this.stopTitleAnimation();
      }
    });
  }

  public async checkPermissionStatus(): Promise<'granted' | 'denied' | 'prompt' | 'unsupported'> {
    if (this.isNativeAndroid()) {
      try {
        const res = await LocalNotifications.checkPermissions();
        if (res.display === 'granted') return 'granted';
        if (res.display === 'denied') return 'denied';
        return 'prompt';
      } catch {
        return 'unsupported';
      }
    }

    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') return 'granted';
      if (Notification.permission === 'denied') return 'denied';
      return 'prompt';
    }
    return 'unsupported';
  }

  public async requestPermission(): Promise<boolean> {
    if (this.isNativeAndroid()) {
      try {
        const res = await LocalNotifications.requestPermissions();
        return res.display === 'granted';
      } catch {
        return false;
      }
    }

    if (!('Notification' in window)) {
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }

  public hasPermission(): boolean {
    return typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted';
  }

  public async sendPushNotification(title: string, body: string, _icon = '🐥') {
    const settings = getNotificationSettings();
    if (!settings.enabled) return;

    if (this.isNativeAndroid()) {
      try {
        const perm = await LocalNotifications.checkPermissions();
        if (perm.display === 'granted') {
          await LocalNotifications.schedule({
            notifications: [
              {
                id: Math.floor(200 + (Date.now() % 100000)),
                title,
                body,
                schedule: { at: new Date(Date.now() + 800) }
              }
            ]
          });
        }
      } catch (e) {
        console.warn('Error scheduling native notification', e);
      }
      return;
    }

    if (this.hasPermission()) {
      try {
        const notif = new Notification(title, {
          body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: 'tamagotchi-reminder',
          silent: !settings.soundEnabled
        });

        notif.onclick = () => {
          window.focus();
          notif.close();
        };
      } catch (e) {
        console.warn('Error sending web notification', e);
      }
    }

    if (!this.isTabActive) {
      this.startTitleAnimation(title);
    }
  }

  /**
   * Schedules background OS reminders on Android APK so alerts fire even when closed.
   */
  public async syncScheduledReminders(state: TamagotchiState, clockDate: Date = new Date()) {
    if (!this.isNativeAndroid()) return;
    const settings = getNotificationSettings();

    try {
      await LocalNotifications.cancel({
        notifications: SCHEDULED_REMINDER_IDS.map((id) => ({ id }))
      });
    } catch {
      // Ignore if none scheduled yet
    }

    if (!settings.enabled || state.isDead) return;

    try {
      const perm = await LocalNotifications.checkPermissions();
      if (perm.display !== 'granted') return;

      const freqMs = Math.max(15, settings.frequencyMinutes || 30) * 60 * 1000;
      const now = Date.now();
      const todayStr = getTodayDateString(clockDate);
      const pending: Array<{ id: number; title: string; body: string; at: Date }> = [];

      // 1. Periodic pet check-in
      const idleMsg = this.personalizeNotification(
        DUOLINGO_NOTIFICATIONS.idle[0],
        state.name,
        state.species
      );
      pending.push({
        id: 101,
        title: idleMsg.title,
        body: idleMsg.body,
        at: new Date(now + freqMs)
      });

      // 2. Hydration reminder if < 8 glasses
      if ((state.ownerHabits?.waterGlassesToday || 0) < 8) {
        const waterMsg = this.personalizeNotification(
          DUOLINGO_NOTIFICATIONS.water[0],
          state.name,
          state.species
        );
        pending.push({
          id: 102,
          title: waterMsg.title,
          body: waterMsg.body,
          at: new Date(now + Math.max(freqMs, 45 * 60 * 1000))
        });
      }

      // 3. Pills reminder if not yet taken today
      if (!state.ownerHabits?.pillsTakenToday || state.ownerHabits.lastPillDate !== todayStr) {
        const pillsMsg = this.personalizeNotification(
          DUOLINGO_NOTIFICATIONS.pills[0],
          state.name,
          state.species
        );
        pending.push({
          id: 103,
          title: pillsMsg.title,
          body: pillsMsg.body,
          at: new Date(now + 2 * 60 * 60 * 1000)
        });
      }

      // 4. Zumba reminder if not done today
      if (state.zumbaCompletedDate !== todayStr) {
        const zumbaMsg = this.personalizeNotification(
          DUOLINGO_NOTIFICATIONS.zumba[0],
          state.name,
          state.species
        );
        pending.push({
          id: 104,
          title: zumbaMsg.title,
          body: zumbaMsg.body,
          at: new Date(now + 3 * 60 * 60 * 1000)
        });
      }

      // 5. Night sleep reminder at 21:30 according to user's clock
      if (!state.isSleeping) {
        const currentMins = clockDate.getHours() * 60 + clockDate.getMinutes();
        const targetMins = 21 * 60 + 30;
        const deltaMins = targetMins > currentMins ? targetMins - currentMins : 24 * 60 - currentMins + targetMins;
        const sleepMsg = this.personalizeNotification(
          DUOLINGO_NOTIFICATIONS.sleep[0],
          state.name,
          state.species
        );
        pending.push({
          id: 105,
          title: sleepMsg.title,
          body: sleepMsg.body,
          at: new Date(now + deltaMins * 60 * 1000)
        });
      }

      await LocalNotifications.schedule({
        notifications: pending.map((item) => ({
          id: item.id,
          title: item.title,
          body: item.body,
          schedule: { at: item.at }
        }))
      });
    } catch (e) {
      console.warn('Error syncing Android local notifications', e);
    }
  }

  public startTitleAnimation(alertMessage: string) {
    this.stopTitleAnimation();
    let toggle = false;
    const shortAlert = alertMessage.length > 25 ? alertMessage.slice(0, 25) + '...' : alertMessage;

    this.titleInterval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        this.stopTitleAnimation();
        return;
      }
      document.title = toggle ? `(1) 🔔 ${shortAlert}` : `(1) 🐥 ¡Tu Mascota te Llama!`;
      toggle = !toggle;
    }, 1200);
  }

  public stopTitleAnimation() {
    if (this.titleInterval) {
      clearInterval(this.titleInterval);
      this.titleInterval = null;
    }
    if (typeof document !== 'undefined') {
      document.title = this.originalTitle;
    }
  }

  private personalizeNotification(
    notif: { title: string; body: string; icon: string },
    petName: string,
    species?: TamagotchiState['species']
  ) {
    const isDog = species === 'dog';
    const petNoun = isDog ? 'perrito' : 'pollito';
    const cleanName = petName?.trim() || (isDog ? 'Toby' : 'Piolín');
    return {
      ...notif,
      title: notif.title
        .replace(/Piolín/g, cleanName)
        .replace(/pollito/g, petNoun)
        .replace(/Pollo Adulto/g, isDog ? 'Perro Campeón' : 'Pollo Adulto'),
      body: notif.body
        .replace(/Piolín/g, cleanName)
        .replace(/pollito/g, petNoun)
        .replace(/arrocito/g, isDog ? 'croquetas' : 'arrocito')
    };
  }

  public checkAndTriggerReminder(state: TamagotchiState, clockDate: Date = new Date()) {
    if (state.isDead) return;

    const now = Date.now();
    const settings = getNotificationSettings();
    const minCooldownMs = (settings.frequencyMinutes || 20) * 60 * 1000;

    const isUrgent = state.hungryHearts === 0 || state.poopCount >= 2 || state.isSick || state.healthPercent < 35;
    if (!isUrgent && now - this.lastNotificationTimestamp < minCooldownMs) {
      return;
    }

    const hour = clockDate.getHours();
    const todayStr = getTodayDateString(clockDate);
    let chosenNotif: { title: string; body: string; icon: string } | null = null;

    if (state.poopCount >= 2) {
      const list = DUOLINGO_NOTIFICATIONS.poop;
      chosenNotif = list[Math.floor(Math.random() * list.length)];
    } else if (state.hungryHearts <= 1) {
      const list = DUOLINGO_NOTIFICATIONS.hunger;
      chosenNotif = list[Math.floor(Math.random() * list.length)];
    } else if (state.ownerHabits?.waterGlassesToday < 4 && hour >= 12) {
      const list = DUOLINGO_NOTIFICATIONS.water;
      chosenNotif = list[Math.floor(Math.random() * list.length)];
    } else if (!state.ownerHabits?.pillsTakenToday && hour >= 14) {
      const list = DUOLINGO_NOTIFICATIONS.pills;
      chosenNotif = list[Math.floor(Math.random() * list.length)];
    } else if (hour >= 21 && !state.isSleeping) {
      const list = DUOLINGO_NOTIFICATIONS.sleep;
      chosenNotif = list[Math.floor(Math.random() * list.length)];
    } else if (state.zumbaCompletedDate !== todayStr && hour >= 17) {
      const list = DUOLINGO_NOTIFICATIONS.zumba;
      chosenNotif = list[Math.floor(Math.random() * list.length)];
    } else {
      const list = DUOLINGO_NOTIFICATIONS.idle;
      chosenNotif = list[Math.floor(Math.random() * list.length)];
    }

    if (chosenNotif) {
      const personalized = this.personalizeNotification(chosenNotif, state.name, state.species);
      this.lastNotificationTimestamp = now;
      void this.sendPushNotification(personalized.title, personalized.body, personalized.icon);
    }
  }

  public sendTestDuolingoNotification(petName = 'Piolín', species?: TamagotchiState['species']) {
    const list = [
      { title: '🐥 ¡Piolín dice: "No te olvides de mí!"', body: 'Modo Duolingo activado: ¿Ya tomaste tu agua y le diste amor a tu pollito? ❤️', icon: '🐥' },
      { title: '🍙 "Tengo hambre de arrocito..."', body: 'Tu Tamagotchi está vigilando tu racha de cuidados diarios. ¡No lo dejes pasar hambre!', icon: '🍙' },
      { title: '💧 ¡Recordatorio de Hidratación!', body: 'Bebe un vaso de agua ahora mismo para mantenerte saludable y darle energía a tu mascota.', icon: '💧' },
      { title: '💃 ¡Hora del Zumba Fitness!', body: '20 minutos de baile para avanzar 1 día (+24h) y recargar salud al 100%.', icon: '💃' }
    ];
    const picked = this.personalizeNotification(
      list[Math.floor(Math.random() * list.length)],
      petName,
      species
    );
    void this.sendPushNotification(picked.title, picked.body, picked.icon);
    return picked;
  }
}

export const notificationManager = new NotificationManager();
