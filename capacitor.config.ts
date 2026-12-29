import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.nextpass.app',
  appName: 'Nextpass',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: true,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      backgroundColor: '#1C1B19',
      showSpinner: true,
      androidSpinnerStyle: 'small',
      spinnerColor: '#D97757',
    },
    StatusBar: {
      overlaysWebView: false,
      style: 'LIGHT',
      backgroundColor: '#EAE8E1',
    },
  },
};

export default config;
