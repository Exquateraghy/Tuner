import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tuner.pro',
  appName: 'Tuner Pro',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
