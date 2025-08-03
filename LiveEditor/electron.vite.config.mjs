// electron.vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import monacoEditorPlugin from 'vite-plugin-monaco-editor'
import path from 'path'

export default defineConfig({
  main: {
    // Electron main process config
    build: {
      outDir: 'dist-electron',
      rollupOptions: {
        input: 'electron/main/index.ts' // your main file path
      }
    }
  },
  preload: {
    // Preload config (if you use it)
    build: {
      outDir: 'dist-electron/preload'
    }
  },
  renderer: {
    plugins: [
      react(),
      monacoEditorPlugin({
        languageWorkers: ['editorWorkerService', 'typescript', 'javascript', 'json', 'html', 'css'],
        customWorkers: [],
        publicPath: 'vs'
      })
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src')
      },
    },
    build: {
      outDir: 'dist'
    }
  }
})

