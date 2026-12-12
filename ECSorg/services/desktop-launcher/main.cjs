const { app, BrowserWindow, session, shell } = require("electron");
const path = require("node:path");
const DiscordRPC = require("discord-rpc");

const appName = "Chocoria Launcher";
const sessionPartition = "persist:chocoria";
const discordApplicationId = "1580563889912025160";
const siteUrl = "https://saku.dpdns.org/";
const homeUrl = "https://saku.dpdns.org/home";
app.setName(appName);
app.setAppUserModelId("com.chocoria.launcher");
app.setPath("userData", path.join(app.getPath("appData"), appName));

const trustedHosts = new Set([
  "saku.dpdns.org",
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

function startDiscordPresence() {
  DiscordRPC.register(discordApplicationId);
  const rpc = new DiscordRPC.Client({ transport: "ipc" });
  rpc.once("ready", () => {
    rpc.setActivity({
      details: "Browsing Chocoria",
      state: "Using Chocoria Launcher",
      instance: false,
    }).catch((error) => {
      console.error("Could not set Discord activity.", error);
    });
  });
  rpc.login({ clientId: discordApplicationId }).catch((error) => {
    console.error("Could not connect to Discord Rich Presence.", error);
  });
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
      partition: sessionPartition,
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

  persistentSession.cookies.get({ url: siteUrl, name: ".ROBLOSECURITY" }).then((cookies) => {
    return window.loadURL(cookies.length > 0 ? homeUrl : siteUrl);
  }).catch((error) => {
    console.error("Could not restore the saved Chocoria session.", error);
    return window.loadURL(siteUrl).catch((loadError) => {
      console.error("Could not load Chocoria.", loadError);
    });
  });
}

let canQuit = false;
let flushingCookies = false;
let persistentSession;
app.on("before-quit", (event) => {
  if (canQuit) return;
  event.preventDefault();
  if (flushingCookies) return;
  flushingCookies = true;
  persistentSession.cookies.flushStore().then(() => {
    canQuit = true;
    app.quit();
  }).catch((error) => {
    console.error("Could not save the launcher session.", error);
    canQuit = true;
    app.quit();
  });
});

app.whenReady().then(() => {
  persistentSession = session.fromPartition(sessionPartition);
  persistentSession.cookies.on("changed", (_event, cookie) => {
    if (cookie.name !== ".ROBLOSECURITY" ||
        cookie.domain.replace(/^\./, "") !== "saku.dpdns.org") {
      return;
    }

    persistentSession.cookies.flushStore().catch((error) => {
      console.error("Could not save the Chocoria login session.", error);
    });
  });
  createWindow();
  startDiscordPresence();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
