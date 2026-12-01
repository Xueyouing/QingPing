const { spawnSync } = require("node:child_process");
const cli = process.platform === "win32"
  ? require.resolve("@tauri-apps/cli/tauri.js")
  : require.resolve("electron/cli.js");
const args = process.platform === "win32" ? ["dev", "--no-watch"] : ["."];
const result = spawnSync(process.execPath, [cli, ...args], { stdio: "inherit" });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
