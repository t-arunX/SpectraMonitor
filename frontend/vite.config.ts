import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react({
      jsxRuntime: 'automatic',
    })
  ],
  server: {
    port: 5002,
    host: '0.0.0.0',

    fs: {
      allow: ['.'],   // 🔥 allow watching outside /src
    },

    hmr: {
      host: 'localhost',
      port: 5002,
      protocol: 'ws',
    },

    proxy: {
      '/api': {
        target: 'http://10.0.3.53:9090',
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'components'), // or 'src'
    },
  },
});
