const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('desktop', (action) => ipcRenderer.send('desktop', action))
ipcRenderer.on('pause', (_, paused) =>
  window.dispatchEvent(new Event(paused ? '2klxra-pause' : '2klxra-resume')),
)

ipcRenderer.on('motion', (_, dx, dy, dt) =>
  window.dispatchEvent(new CustomEvent('2klxra-motion', { detail: [dx, dy, dt] })),
)
