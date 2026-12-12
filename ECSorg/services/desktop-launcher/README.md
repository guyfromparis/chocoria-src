# Chocoria desktop launcher

This Windows x64 Electron app opens the live Chocoria website in an application window. It requires an internet connection and uses a persistent app session for sign-in and Discord OAuth. Site data and account features remain online.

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

The app directory, including `Chocoria Launcher.exe` and its runtime files, is generated under `release/Chocoria Launcher-win32-x64`. The launcher uses `launcher-icon.ico` for its Windows app icon. Distribute the whole directory or zip it; the executable is not standalone by itself.
