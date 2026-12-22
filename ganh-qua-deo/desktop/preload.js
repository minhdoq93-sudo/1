const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', { full: () => ipcRenderer.send('full'), quit: () => ipcRenderer.send('quit') });
