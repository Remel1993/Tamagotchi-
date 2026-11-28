import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tamagotchi.virtualpet',
  appName: 'Tamagotchi',
  webDir: 'dist',
  backgroundColor: '#0f172a',
  android: {
    allowMixedContent: false,
    backgroundColor: '#0f172a'
  },
  plugins: {
    LocalNotifications: {
      iconColor: '#fbbf24'
    }
  }
};

export default config;
