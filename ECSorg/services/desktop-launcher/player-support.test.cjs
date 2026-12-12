const test = require("node:test");
const assert = require("node:assert/strict");
const {
  buildPlayerArguments,
  resolvePlayerExecutable,
  updateAppSettingsXml,
} = require("./player-support.cjs");

const ticket = "eyJhbGciOiJIUzI1NiJ9.eyJwbGFjZUlkIjoxfQ.signature";
const joinInfo = {
  authenticationUrl: "https://saku.dpdns.org/Login/Negotiate.ashx",
  authenticationTicket: ticket,
  joinScriptUrl: `https://saku.dpdns.org/placelauncher.ashx?ticket=${ticket}`,
};

test("builds separate, validated player command-line arguments", () => {
  assert.deepEqual(buildPlayerArguments(joinInfo), [
    "--authenticationUrl",
    joinInfo.authenticationUrl,
    "--authenticationTicket",
    ticket,
    "--joinScriptUrl",
    joinInfo.joinScriptUrl,
  ]);
});

test("rejects join URLs outside the Chocoria site", () => {
  assert.throws(() => buildPlayerArguments({
    ...joinInfo,
    joinScriptUrl: `https://example.com/placelauncher.ashx?ticket=${ticket}`,
  }), /untrusted URL/);
});

test("rejects arguments embedded in the ticket", () => {
  assert.throws(() => buildPlayerArguments({
    ...joinInfo,
    authenticationTicket: `${ticket} --malicious`,
  }), /ticket is invalid/);
});

test("launches the actual player binary when the launcher wrapper is selected", () => {
  assert.equal(
    resolvePlayerExecutable("/client/RobloxPlayerLauncher.exe"),
    "/client/RobloxPlayerBeta.exe",
  );
});

test("rejects executables outside the supplied 2016 player", () => {
  assert.throws(() => resolvePlayerExecutable("/tmp/other.exe"), /Select RobloxPlayerBeta.exe/);
});

test("updates only the player base URL in AppSettings.xml", () => {
  const xml = "<Settings><ContentFolder>content</ContentFolder><BaseUrl>http://www.roblox.com</BaseUrl></Settings>";
  assert.equal(
    updateAppSettingsXml(xml),
    "<Settings><ContentFolder>content</ContentFolder><BaseUrl>https://saku.dpdns.org</BaseUrl></Settings>",
  );
});

test("rejects unsupported player settings files", () => {
  assert.throws(() => updateAppSettingsXml("<Settings />"), /unsupported AppSettings.xml/);
});
