const { app, BrowserWindow, dialog, ipcMain, session, shell } = require("electron");
const { spawn } = require("node:child_process");
const fsSync = require("node:fs");
const fs = require("node:fs/promises");
const path = require("node:path");
const DiscordRPC = require("discord-rpc");
const {
  buildPlayerArguments,
  playerExecutableName,
  resolvePlayerExecutable,
  updateAppSettingsXml,
} = require("./player-support.cjs");

const appName = "Chocoria Launcher";
const sessionPartition = "persist:chocoria";
const discordApplicationId = "1580563889912025160";
const siteUrl = "https://saku.dpdns.org/";
const siteOrigin = new URL(siteUrl).origin;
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

async function loadLauncherSettings() {
  const settingsPath = path.join(app.getPath("userData"), "launcher-settings.json");
  let contents;
  try {
    contents = await fs.readFile(settingsPath, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw new Error("Could not read the launcher settings.");
  }

  let settings;
  try {
    settings = JSON.parse(contents);
  } catch {
    throw new Error("The launcher settings file is invalid.");
  }
  if (!settings || typeof settings !== "object" || Array.isArray(settings)) {
    throw new Error("The launcher settings file is invalid.");
  }
  return settings;
}

async function saveLauncherSettings(settings) {
  const settingsPath = path.join(app.getPath("userData"), "launcher-settings.json");
  await fs.writeFile(settingsPath, JSON.stringify(settings, null, 2), "utf8");
}

async function selectPlayerExecutable(parentWindow) {
  const result = await dialog.showOpenDialog(parentWindow, {
    title: "Select the 2016 Roblox player launcher",
    properties: ["openFile"],
    filters: [{ name: "Roblox player launcher", extensions: ["exe"] }],
  });
  if (result.canceled || result.filePaths.length === 0) {
    throw new Error(`Select ${playerExecutableName} or RobloxPlayerLauncher.exe to play this game.`);
  }

  const executablePath = resolvePlayerExecutable(result.filePaths[0]);
  try {
    await fs.access(executablePath);
  } catch {
    throw new Error(`${playerExecutableName} was not found beside the selected player.`);
  }

  const confirmation = await dialog.showMessageBox(parentWindow, {
    type: "question",
    title: "Configure the 2016 player",
    message: "Allow Chocoria Launcher to configure this player?",
    detail: "This updates AppSettings.xml to use saku.dpdns.org and saves the original settings beside it. The player executable is not changed.",
    buttons: ["Configure player", "Cancel"],
    defaultId: 1,
    cancelId: 1,
  });
  if (confirmation.response !== 0) {
    throw new Error("Player configuration was cancelled.");
  }

  const settingsPath = path.join(path.dirname(executablePath), "AppSettings.xml");
  let xml;
  try {
    xml = await fs.readFile(settingsPath, "utf8");
  } catch {
    throw new Error("AppSettings.xml was not found beside the selected player.");
  }
  const configuredXml = updateAppSettingsXml(xml);
  if (configuredXml !== xml) {
    const backupPath = `${settingsPath}.chocoria-backup`;
    try {
      await fs.copyFile(settingsPath, backupPath, fsSync.constants.COPYFILE_EXCL);
    } catch (error) {
      if (error.code !== "EEXIST") {
        throw new Error("Could not back up the player's original AppSettings.xml.");
      }
    }
    await fs.writeFile(settingsPath, configuredXml, "utf8");
  }

  const launcherSettings = await loadLauncherSettings();
  launcherSettings.playerPath = executablePath;
  await saveLauncherSettings(launcherSettings);
  return executablePath;
}

async function getPlayerExecutable(parentWindow) {
  const launcherSettings = await loadLauncherSettings();
  if (typeof launcherSettings.playerPath === "string") {
    try {
      await fs.access(launcherSettings.playerPath);
      if (path.basename(launcherSettings.playerPath).toLowerCase() === playerExecutableName.toLowerCase()) {
        return launcherSettings.playerPath;
      }
    } catch {
      // The selected client was moved or removed; ask for its new location.
    }
  }
  return selectPlayerExecutable(parentWindow);
}

function isSiteFrame(event) {
  try {
    return new URL(event.senderFrame.url).origin === siteOrigin;
  } catch {
    return false;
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
      preload: path.join(__dirname, "preload.cjs"),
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
  ipcMain.handle("launcher:launch-game", async (event, joinInfo) => {
    if (!isSiteFrame(event)) {
      throw new Error("Game launches are only accepted from Chocoria.");
    }

    const args = buildPlayerArguments(joinInfo);
    const executablePath = await getPlayerExecutable(BrowserWindow.fromWebContents(event.sender));
    const child = spawn(executablePath, args, {
      detached: true,
      stdio: "ignore",
      windowsHide: false,
    });
    await new Promise((resolve, reject) => {
      child.once("error", reject);
      child.once("spawn", resolve);
    });
    child.unref();
    return { launched: true };
  });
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
