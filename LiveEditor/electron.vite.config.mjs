// electron.vite.config.ts
import { defineConfig } from 'electron-vite';
import path from 'path';
import react from '@vitejs/plugin-react';

export default defineConfig({
  main: {
    build: {
      rollupOptions: {
        // 👇 Absolute path to your Electron main file
        input: path.resolve(__dirname, 'src/main/index.ts'),
      },
    },
  },
  preload: {
    build: {
      rollupOptions: {
        // 👇 Absolute path to your preload file (optional, but included)
        input: path.resolve(__dirname, 'src/preload/index.js'),
      },
    },
  },
  renderer: {
    root: path.resolve(__dirname, 'src/renderer'),
    plugins: [react()],
  },
});
