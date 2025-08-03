import { contextBridge } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import '../renderer/src/assets/main.css'

// Custom APIs for renderer
const api = {}

self.MonacoEnvironment = {
  getWorkerUrl: function (_moduleId, label) {
    return `data:text/javascript;charset=utf-8,${encodeURIComponent(`
      self.MonacoEnvironment = { baseUrl: '/' };
      importScripts('node_modules/monaco-editor/min/vs/base/worker/workerMain.js');`)}`
  }
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}
