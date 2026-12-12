# Chocoria desktop launcher

This Windows x64 Electron app opens the live Chocoria website in an application window. It requires an internet connection and uses a persistent app session for sign-in and Discord OAuth. Session data is stored in the user's application data folder and is flushed on exit. Site data and account features remain online. Website updates load from `https://choc.cc.cd`; restart or refresh the launcher to load newly deployed site content.

When the Discord desktop app is running, the launcher publishes a Rich Presence status showing that Chocoria is being browsed.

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

The portable, single-file executable is generated under `release/Chocoria-Launcher-1.0.4-win-x64.exe`. It uses `launcher-icon.png` for the desktop and application icon, includes the Electron runtime, and extracts runtime files to a temporary directory when launched; no separate DLLs or adjacent runtime folder are needed.
