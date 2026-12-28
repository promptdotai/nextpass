const config = {
  appId: 'com.nextpass.app',
  appName: 'Nextpass',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    StatusBar: {
      overlaysWebView: false,
      style: 'LIGHT',
      backgroundColor: '#EAE8E1',
    },
  },
};

export default config;
