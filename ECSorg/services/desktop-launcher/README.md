# Chocoria desktop launcher

This Windows x64 Electron app opens the live Chocoria website in an application window. It requires an internet connection and uses a persistent app session for sign-in and Discord OAuth. Session data is stored in the user's application data folder and the Chocoria login cookie is flushed to disk when it changes and on exit. Opening the site root lets the website redirect signed-in users to their personalized home page. Website updates load from `https://saku.dpdns.org`; restart or refresh the launcher to load newly deployed site content.

When the Discord desktop app is running, the launcher publishes a Rich Presence status showing that Chocoria is being browsed.

## 2016 player

The launcher does not bundle Roblox client files. When you select Play, choose `RobloxPlayerBeta.exe` from your own extracted 2016 player folder (or select `RobloxPlayerLauncher.exe` in that folder). The launcher configures that folder's `AppSettings.xml` to use Chocoria and saves the original settings as `AppSettings.xml.chocoria-backup`. The client executable is not modified.

Game connections require a compatible, reachable game server. The website's HTTP tunnel alone does not provide direct game-client network access; see the services' [Docker setup](../DOCKER.md#game-services-and-desktop-player) for the network configuration.

## Run locally

```sh
npm install
npm start
```

## Build for Windows x64

```sh
npm install
npm run build:win-x64
```

The portable, single-file executable is generated under `release/Chocoria-Launcher-1.0.7-win-x64.exe`. It uses `launcher-icon.png` for the desktop and application icon, includes the Electron runtime, and extracts runtime files to a temporary directory when launched; no separate DLLs or adjacent runtime folder are needed.
