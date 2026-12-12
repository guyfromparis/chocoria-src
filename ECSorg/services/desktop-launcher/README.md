# Chocoria desktop launcher

This Windows x64 Electron app opens the live Chocoria website in an application window. It requires an internet connection and uses a persistent app session for sign-in and Discord OAuth. Site data and account features remain online. Website updates load from `https://choc.cc.cd`; restart or refresh the launcher to load newly deployed site content.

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

The portable, single-file executable is generated under `release/Chocoria-Launcher-1.0.1-win-x64.exe`. It uses `launcher-icon.png` for the desktop and application icon, includes the Electron runtime, and extracts runtime files to a temporary directory when launched; no separate DLLs or adjacent runtime folder are needed.
