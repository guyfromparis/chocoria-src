const path = require("node:path");
const siteOrigin = "https://saku.dpdns.org";
const playerExecutableName = "RobloxPlayerBeta.exe";
const playerLauncherExecutableName = "RobloxPlayerLauncher.exe";

function resolvePlayerExecutable(selectedPath) {
  if (typeof selectedPath !== "string") {
    throw new Error("Select a valid 2016 player executable.");
  }

  const selectedName = path.basename(selectedPath).toLowerCase();
  if (selectedName !== playerExecutableName.toLowerCase() &&
      selectedName !== playerLauncherExecutableName.toLowerCase()) {
    throw new Error(`Select ${playerExecutableName} or ${playerLauncherExecutableName}.`);
  }

  return path.join(path.dirname(selectedPath), playerExecutableName);
}

function buildPlayerArguments(joinInfo) {
  if (!joinInfo || typeof joinInfo !== "object") {
    throw new Error("The game join response is invalid.");
  }

  const { authenticationUrl, authenticationTicket, joinScriptUrl } = joinInfo;
  if (typeof authenticationTicket !== "string" ||
      !/^[A-Za-z0-9._-]{1,4096}$/.test(authenticationTicket)) {
    throw new Error("The game join ticket is invalid.");
  }

  let authUrl;
  let scriptUrl;
  try {
    authUrl = new URL(authenticationUrl);
    scriptUrl = new URL(joinScriptUrl);
  } catch {
    throw new Error("The game join URLs are invalid.");
  }

  if (authUrl.origin !== siteOrigin ||
      authUrl.pathname !== "/Login/Negotiate.ashx" ||
      authUrl.search || authUrl.hash ||
      scriptUrl.origin !== siteOrigin ||
      scriptUrl.pathname !== "/placelauncher.ashx" ||
      scriptUrl.searchParams.size !== 1 ||
      scriptUrl.searchParams.get("ticket") !== authenticationTicket ||
      scriptUrl.hash) {
    throw new Error("The game join response contains an untrusted URL.");
  }

  return [
    "--authenticationUrl", authUrl.href,
    "--authenticationTicket", authenticationTicket,
    "--joinScriptUrl", scriptUrl.href,
  ];
}

function updateAppSettingsXml(xml, baseUrl = siteOrigin) {
  const matches = [...xml.matchAll(/(<BaseUrl>)\s*[^<]*\s*(<\/BaseUrl>)/g)];
  if (matches.length !== 1) {
    throw new Error("The selected player has an unsupported AppSettings.xml file.");
  }

  return xml.replace(
    /(<BaseUrl>)\s*[^<]*\s*(<\/BaseUrl>)/,
    `$1${baseUrl}$2`,
  );
}

module.exports = {
  buildPlayerArguments,
  playerExecutableName,
  resolvePlayerExecutable,
  updateAppSettingsXml,
};
