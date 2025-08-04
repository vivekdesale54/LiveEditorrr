// src/main/index.ts
import { app, BrowserWindow } from 'electron';
import path from 'path';

function createWindow() {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'), // optional preload
    },
  });

  win.loadURL('http://localhost:5173'); // your Vite dev server
}

app.whenReady().then(createWindow);
