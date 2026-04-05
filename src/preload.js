// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  login: (userData) => ipcRenderer.invoke('login-success', userData),
  logout: () => ipcRenderer.invoke('logout'),
  inspectBullet: (imageData, fileName) => ipcRenderer.invoke('inspect-bullet', imageData, fileName),
});
