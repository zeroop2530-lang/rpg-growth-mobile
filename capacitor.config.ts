import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pixelquest.app',
  appName: 'PixelQuest',
  webDir: 'dist',
  server: {
    // Dev: Load from Vite dev server for hot reload
    // Comment this out for production build
    url: 'http://192.168.1.34:5173',
    cleartext: true,
  },
};

export default config;
