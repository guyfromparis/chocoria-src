# Docker setup

This Compose stack runs the existing Next.js frontend, ASP.NET website, PostgreSQL database, Redis cache, database migrations, Go asset validator, Node game-server/WebSocket endpoint, and an Nginx reverse proxy. It uses the project services and their existing pages; it does not generate replacement pages.

## Start

From this directory, copy `.env.example` to `.env` and change the local-only secrets first. Then run:

```sh
docker compose up --build -d
```

If your `.env` is set to the public domain but you only want to run locally, override the public URLs for that command:

```sh
FRONTEND_BASE_URL=http://roblox.localhost:8080 STUDIO_BASE_URL=http://api.roblox.localhost:8080 docker compose up --build -d
```

In PowerShell, set `$env:FRONTEND_BASE_URL` and `$env:STUDIO_BASE_URL` to those same local URLs before running `docker compose up --build -d`. Install and start Docker Desktop first. Open [http://roblox.localhost:8080](http://roblox.localhost:8080) (or `http://127.0.0.1:5000`); the root redirects to the existing Roblox landing page at `/index.html`. The API/site host is [http://api.roblox.localhost:8080](http://api.roblox.localhost:8080), with the application form at `/auth/application` and admin panel at `/admin`. All published ports bind to `127.0.0.1`; the backend stays private on the Compose network and is routed through the proxy. Persistent database, uploaded storage, and public files use named volumes.

### macOS

Docker Desktop is supported on Intel and Apple silicon Macs. The game-server is pinned to `linux/amd64` because it runs the Windows RCC executable using 32-bit Wine. On Apple silicon, enable Docker Desktop's Rosetta support for x86/amd64 emulation if available; the renderer build and runtime may be slower than on Intel. The other services use their native container architecture.

For public website access at `https://saku.dpdns.org`, set `FRONTEND_BASE_URL` and `STUDIO_BASE_URL` in `.env` to `https://saku.dpdns.org`. Point the hostname to your Cloudflare Tunnel and configure its public hostname `saku.dpdns.org` to route to `http://proxy:80`. Before starting the tunnel, set `ASPNETCORE_ENVIRONMENT=Production`, `LOCAL_AUTO_APPROVE_APPLICATIONS=false`, and replace all local-only passwords and authorization tokens with unique secrets. Set `DIRECT_SIGNUP_ENABLED=true` to allow public account creation after Discord verification; set it to `false` to require an application or invite. Then start with `docker compose --profile cloudflare up --build -d`. No router port forwarding is needed for the website. The HTTP tunnel does not expose the direct game-client ports.

For local account setup, the Compose stack enables development-only application auto-approval. Applicants must still verify a supported social profile and pass hCaptcha; underage applications are rejected. The first accepted account receives ID `1`, matching `OWNER_USER_ID=1`. Set `LOCAL_AUTO_APPROVE_APPLICATIONS=false` to restore the normal account-age and reputation checks.

New account creation requires Discord OAuth (`identify` scope). No server membership is checked, and a Discord account can be linked to only one site account. Create an application in the Discord Developer Portal, add `http://roblox.localhost:8080/auth/discord?handler=Callback` as its OAuth2 redirect URI for local use, and set `DISCORD_CLIENT_ID` and `DISCORD_CLIENT_SECRET` in the ignored `.env` file. Keep the client secret private. For this public site, register `https://saku.dpdns.org/auth/discord?handler=Callback` in Discord and set `DISCORD_REDIRECT_URI` to that exact URL in `.env`, then restart the website. The bot token is not used for signup.

To enable Discord sign-in for an existing account, sign in with its current security cookie, open Account Settings, and connect Discord there. After linking, the login page's “Sign in with Discord” button can create a site session for that account. Discord cannot be used to sign into an account until it has been linked.

In GitHub Codespaces, use the forwarded HTTPS address for port 8080 as the callback: `https://<CODESPACE_NAME>-8080.app.github.dev/auth/discord?handler=Callback`. Register that exact URL in the Discord Developer Portal and set the same value as `DISCORD_REDIRECT_URI`. Ensure the forwarded port is accessible to the browser performing signup; each Codespace has its own hostname.

To inspect startup or migration errors, run `docker compose logs -f migrate website frontend proxy`. Stop the services with `docker compose down`; this keeps the named volumes. `docker compose down -v` also deletes database and uploaded data.

## Game services and desktop player

The Node game-server and render WebSocket start in this stack. The checked-in `RCCService.exe` is Windows-only and runs inside the `linux/amd64` game-server container using Wine; the repository's `RCCService/` directory is mounted at `/opt/rcc/`. Rendering depends on that executable and its content files being present. The site starts game servers through the Node service at `game-server:3040`; RCC game ports `53640-53649` are published for direct player connections.

The Windows desktop launcher does not bundle Roblox binaries. Select `RobloxPlayerBeta.exe` (or `RobloxPlayerLauncher.exe`) from a locally extracted 2016 player folder. The launcher runs the Beta client with the short-lived join arguments, updates that folder's `AppSettings.xml` to use Chocoria, and saves the original as `AppSettings.xml.chocoria-backup`; the executable is not modified.

For remote players, set `GAME_SERVER_DOMAIN` to a domain you control that has DNS-only records for `gs1-1.<domain>` through `gs1-10.<domain>` resolving to the public IP of this Docker host. Forward TCP ports `53640-53649` through the host firewall/router to the Compose host. Do not route these records through the Cloudflare HTTP tunnel or its orange-cloud proxy; that tunnel does not carry the direct game-client connections. The default `gameserver.com` is a placeholder and will not resolve to your server.

The standalone WebAssembly client bundle is not included in the frontend image, and browser gameplay is not available from this stack. Its `/api/game/placelauncher` endpoint and `ws://localhost:5173` transport are separate from the 2016 desktop player.

The included `.env.example` values are for local testing only. Configure real secrets, domain names, HTTPS termination, hCaptcha, and other external integrations before making the site public. This stack keeps the repository's .NET 6 and Node 18 targets; both runtime lines are out of support, so upgrade and retest them before public exposure.