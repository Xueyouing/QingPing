const { spawnSync } = require("node:child_process");
const usesTauri = ["win32", "darwin"].includes(process.platform);
const cli = usesTauri
  ? require.resolve("@tauri-apps/cli/tauri.js")
  : require.resolve("electron/cli.js");
const args = usesTauri ? ["dev", "--no-watch"] : ["."];
const result = spawnSync(process.execPath, [cli, ...args], { stdio: "inherit" });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
