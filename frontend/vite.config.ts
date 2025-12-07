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
    port: 5001,
    host: '0.0.0.0',

    fs: {
      allow: ['.'],   // 🔥 allow watching outside /src
    },

    hmr: {
      host: 'localhost',
      port: 5000,
      protocol: 'ws',
    },

    proxy: {
      '/api': {
        target: 'http://localhost:9090',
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
