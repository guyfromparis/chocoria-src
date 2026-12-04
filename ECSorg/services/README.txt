SANDWBLOX WEB CLIENT (WebAssembly) — pacote standalone
======================================================

CONTEUDO
--------
  index.html              pagina que boota o client (roda em qualquer host estatico)
  UniversalClient.js      glue JS (Emscripten) — carrega o wasm e monta o runtime
  UniversalClient.wasm    a engine do client (Roblox 2016) compilada pra WebAssembly
  UniversalClient.data    pacote de dados do client (content/, assets, fontes, etc.)
  ClientAppSettings.json  FFlags (Fast Flags) — pode editar livremente

COMO USAR
---------
1) Sirva a pasta INTEIRA por HTTP(S) (nginx, caddy, python -m http.server, etc).
   Nao abra com file:// — o navegador bloqueia fetch/XHR de wasm e data.

2) Abra:
     index.html?placeId=123          → entra no jogo 123
     index.html?placeId=123&guest=1  → entra como convidado (guest)

3) A primeira vez aparece o seletor Touch/Desktop (igual ao site original).
   A escolha fica no localStorage ("rbx_game_mode").

CONFIG (topo do index.html, objeto CONFIG)
------------------------------------------
  server        "" = mesma origem. Se os arquivos ficarem em host diferente do
                teu backend, poe ex.: "https://api.seudominio.com"
  apiBase       "/api/"  → vira --baseUrl
  authUrl       "/Login/Negotiate.ashx" → vira --authenticationUrl
  authTicket    "Test"   → vira --authenticationTicket
  joinScriptUrl "/api/game/placelauncher" → vira --joinScriptUrl
                (a pagina adiciona ?placeId=<id>&guest=1)
  fflagsUrl     "ClientAppSettings.json" (arquivo local; pode apontar pro teu
                endpoint de FFlags)
  exitUrl       "/games" — pra onde vai quando o jogo fecha ("" = fica na pagina)

O QUE O TEU SERVIDOR PRECISA RESPONDER
--------------------------------------
  GET {server}/api/game/placelauncher?placeId=ID[&guest=1]
      → join script (o client parseia e conecta no game server)
  GET {server}/Login/Negotiate.ashx (authenticationUrl)
  {server}/api/... (baseUrl — demais endpoints que o client chama:
      auth, presence, thumbnails de player, chat, etc.)
  Assets: o client pede /asset/<id> e content/* — no site original isso
      sai do mesmo dominio (nginx → backend 8096).

FFLAGS
------
  A pagina faz fetch de ClientAppSettings.json com um salt anti-cache e injeta
  via window.Module.fastFlags (igual ao /games/start original).
  Em modo touch a pagina adiciona FFlagUserTouchModeEnabled /
  FFlagMobileToggleChatVisibleIcon automaticamente (igual ao original).

DETALHES TECNICOS
-----------------
  - boot identico ao /games/start: window.Module = { canvas, locateFile,
    arguments: [--baseUrl, --authenticationUrl, --authenticationTicket,
    --joinScriptUrl], websocket: {subprotocol: null, url: "ws://localhost:5173"},
    setStatus, onRuntimeInitialized, onExit } + Module.fastFlags + script tag
    do UniversalClient.js no final.
  - memoria inicial do runtime: 512MB (definida dentro do UniversalClient.js).
  - teclado mobile: ponte via Module.ccall("RBX_MobileTextInput" /
    "RBX_MobileSpecialKey" / "RBX_MobileHitTestTextBox") — ativa so em modo touch.
  - pointer lock: ao perder o lock a pagina chama
    Module.ccall("notifyPointerLockLost").
  - wasm: 22.6MB, data: 159.5MB — versao do deployment: 0.1.1795674226
    (SHA-1 do bundle tar.xz original: 60fae39276c0b03c28fd813f2212dba3902eda9b).

VERSAO / ORIGEM
---------------
  Bundle original: WebClient 0.1.1795674226 (channel live) servido pelo
  larpblox.win em /games/start — empacotado aqui sem nenhuma parte de servidor.
