const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("chocoriaLauncher", {
  launchGame: (joinInfo) => ipcRenderer.invoke("launcher:launch-game", joinInfo),
});
