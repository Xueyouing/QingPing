const { copyFileSync, mkdirSync } = require("node:fs");
const { resolve } = require("node:path");

const root = resolve(__dirname, "..");
const dist = resolve(root, "dist", "tauri");
const files = [
  "index.html",
  "styles.css",
  "app.js",
  "tauri-bridge.js",
  "assets/qingping-bubble-icon.png",
  "assets/qingping-lily-clock.png",
  "assets/qingping-tray.png"
];

mkdirSync(resolve(dist, "assets"), { recursive: true });
for (const file of files) copyFileSync(resolve(root, file), resolve(dist, file));
