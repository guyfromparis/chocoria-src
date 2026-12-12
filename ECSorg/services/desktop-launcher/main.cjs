const { app, BrowserWindow, shell } = require("electron");
const path = require("node:path");

const appName = "Chocoria Launcher";
const siteUrl = "https://choc.cc.cd";
app.setName(appName);
app.setAppUserModelId("com.chocoria.launcher");

const trustedHosts = new Set([
  "choc.cc.cd",
  "discord.com",
  "www.discord.com",
  "discordapp.com",
  "www.discordapp.com",
]);

function isTrustedUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && trustedHosts.has(url.hostname);
  } catch {
    return false;
  }
}

function openExternalUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !trustedHosts.has(url.hostname)) {
      shell.openExternal(url.href).catch((error) => {
        console.error("Could not open external link.", error);
      });
    }
  } catch (error) {
    console.error("Could not parse external link.", error);
  }
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: "#f2f4f5",
    title: appName,
    icon: path.join(__dirname, "generated-icons", "launcher-icon.png"),
    autoHideMenuBar: true,
    webPreferences: {
      partition: "persist:chocoria",
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      devTools: false,
    },
  });

  window.webContents.on("page-title-updated", (event) => {
    event.preventDefault();
    window.setTitle(appName);
  });

  window.webContents.on("will-navigate", (event, url) => {
    if (isTrustedUrl(url)) return;
    event.preventDefault();
    openExternalUrl(url);
  });

  window.webContents.setWindowOpenHandler(({ url }) => {
    if (isTrustedUrl(url)) {
      window.loadURL(url).catch((error) => {
        console.error("Could not open Chocoria page.", error);
      });
    } else {
      openExternalUrl(url);
    }
    return { action: "deny" };
  });

  window.loadURL(siteUrl).catch((error) => {
    console.error("Could not load Chocoria.", error);
  });
}

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
