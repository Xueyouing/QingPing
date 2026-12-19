const { app, BrowserWindow, Menu, Tray, nativeImage, shell, ipcMain, screen, dialog } = require("electron");
const fs = require("node:fs");
const path = require("node:path");

app.setAppUserModelId("com.qingping.desktop");

let mainWindow;
let tray;
let windowMode = "bubble";
let panelBounds = null;
let panelPinned = true;
let dragOffset = null;
let resizeState = null;
let modeSwitchToken = 0;

let bubbleSize = 84;
const BUBBLE_SIZE_RANGE = { min: 68, max: 116 };
const PANEL_SIZE = { width: 520, height: 720 };
const PANEL_MIN_SIZE = { width: 500, height: 660 };
const VISIBLE_MARGIN = 28;
const MAX_WINDOW_COORDINATE = 2147483647;
const RESIZE_EDGES = new Set(["n", "s", "e", "w", "ne", "nw", "se", "sw"]);

function getStatePath() {
  return path.join(app.getPath("userData"), "qingping-state.json");
}

function getHistoryPath() {
  return path.join(app.getPath("userData"), "qingping-history.json");
}

function readStateFile() {
  try {
    const file = getStatePath();
    if (!fs.existsSync(file)) return null;
    const state = JSON.parse(fs.readFileSync(file, "utf8"));
    const historyFile = getHistoryPath();
    if ((!state.history || !state.history.length) && fs.existsSync(historyFile)) {
      state.history = JSON.parse(fs.readFileSync(historyFile, "utf8"));
    }
    return state;
  } catch (error) {
    console.error("Failed to read Qingping state:", error);
    return null;
  }
}

function writeStateFile(state) {
  const file = getStatePath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tempFile = `${file}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(state, null, 2), "utf8");
  fs.renameSync(tempFile, file);
  fs.writeFileSync(getHistoryPath(), JSON.stringify(state?.history || [], null, 2), "utf8");
  return true;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function isUsableWindow() {
  return Boolean(mainWindow && !mainWindow.isDestroyed());
}

function readScreenPoint(screenX, screenY) {
  if (typeof screenX !== "number" || typeof screenY !== "number") return null;
  if (!Number.isFinite(screenX) || !Number.isFinite(screenY)) return null;
  return { x: screenX, y: screenY };
}

function isWindowCoordinate(value) {
  return Number.isInteger(value) && Math.abs(value) <= MAX_WINDOW_COORDINATE;
}

function keepBoundsVisible(bounds) {
  const display = screen.getDisplayMatching(bounds).workArea;
  return {
    ...bounds,
    x: clamp(bounds.x, display.x - bounds.width + VISIBLE_MARGIN, display.x + display.width - VISIBLE_MARGIN),
    y: clamp(bounds.y, display.y - bounds.height + VISIBLE_MARGIN, display.y + display.height - VISIBLE_MARGIN)
  };
}

function fitBoundsToDisplay(bounds) {
  const display = screen.getDisplayMatching(bounds).workArea;
  return {
    ...bounds,
    x: clamp(bounds.x, display.x, display.x + display.width - bounds.width),
    y: clamp(bounds.y, display.y, display.y + display.height - bounds.height)
  };
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function setWindowMode(mode) {
  if (!mainWindow || !["bubble", "panel"].includes(mode)) return windowMode;
  if (mode === windowMode && mainWindow.isVisible()) {
    if (mode === "bubble") {
      const current = mainWindow.getBounds();
      if (Math.abs(current.width - bubbleSize) > 1 || Math.abs(current.height - bubbleSize) > 1) {
        mainWindow.setBounds(keepBoundsVisible({
          x: current.x + current.width - bubbleSize,
          y: current.y,
          width: bubbleSize,
          height: bubbleSize
        }), false);
      }
    }
    applyWindowShape(mode);
    return windowMode;
  }

  const current = mainWindow.getBounds();
  const token = ++modeSwitchToken;
  const previous = windowMode;
  windowMode = mode;
  mainWindow.setAlwaysOnTop(mode === "bubble" || panelPinned);
  mainWindow.webContents.send("qingping:window:mode:prepare", mode);
  await delay(16);
  if (!mainWindow || token !== modeSwitchToken) return windowMode;

  if (mode === "panel") {
    const size = panelBounds || PANEL_SIZE;
    const sameDisplay = panelBounds && screen.getDisplayMatching(current).id === screen.getDisplayMatching(panelBounds).id;
    const next = fitBoundsToDisplay(sameDisplay ? panelBounds : {
      x: current.x + current.width - size.width,
      y: current.y,
      width: size.width,
      height: size.height
    });
    mainWindow.setResizable(false);
    mainWindow.setMinimumSize(PANEL_MIN_SIZE.width, PANEL_MIN_SIZE.height);
    mainWindow.setBounds(next, false);
    applyWindowShape("panel");
    await delay(16);
    if (!mainWindow || token !== modeSwitchToken) return windowMode;
    mainWindow.webContents.send("qingping:window:mode:commit", "panel");
    await delay(32);
    if (mainWindow && token === modeSwitchToken) mainWindow.setResizable(true);
    return windowMode;
  }

  if (previous === "panel") panelBounds = current;
  const docked = previous !== "panel" && previous !== "bubble";
  const next = fitBoundsToDisplay({
    x: docked ? Math.round(current.x + (current.width - bubbleSize) / 2) : current.x + current.width - bubbleSize,
    y: docked ? Math.round(current.y + (current.height - bubbleSize) / 2) : current.y,
    width: bubbleSize,
    height: bubbleSize
  });
  if (previous === "left") next.x += 12;
  if (previous === "right") next.x -= 12;
  if (previous === "top") next.y += 12;
  if (previous === "bottom") next.y -= 12;
  mainWindow.setMinimumSize(bubbleSize, bubbleSize);
  mainWindow.setResizable(false);
  mainWindow.setBounds(next, false);
  applyWindowShape("bubble");
  await delay(16);
  if (mainWindow && token === modeSwitchToken) mainWindow.webContents.send("qingping:window:mode:commit", "bubble");
  return windowMode;
}

function applyWindowShape(mode) {
  if (!mainWindow || typeof mainWindow.setShape !== "function") return;
  try {
    if (mode !== "bubble") {
      mainWindow.setShape([]);
      return;
    }
    const size = bubbleSize;
    const radius = size / 2;
    const step = 3;
    const bands = [];
    for (let y = 0; y < size; y += step) {
      const height = Math.min(step, size - y);
      const yMid = y + height / 2;
      const halfWidth = Math.sqrt(Math.max(0, radius * radius - (yMid - radius) ** 2));
      const x = Math.floor(radius - halfWidth);
      bands.push({ x, y, width: Math.ceil(halfWidth * 2), height });
    }
    mainWindow.setShape(bands);
  } catch (error) {
    console.warn("Failed to update Qingping window shape:", error);
  }
}

function setBubbleSize(size) {
  const nextSize = clamp(Math.round(Number(size || bubbleSize)), BUBBLE_SIZE_RANGE.min, BUBBLE_SIZE_RANGE.max);
  if (nextSize === bubbleSize) return bubbleSize;
  bubbleSize = nextSize;
  if (!mainWindow) return bubbleSize;
  if (windowMode === "bubble") {
    const current = mainWindow.getBounds();
    mainWindow.setMinimumSize(bubbleSize, bubbleSize);
    mainWindow.setBounds(keepBoundsVisible({
      x: Math.round(current.x + (current.width - bubbleSize) / 2),
      y: Math.round(current.y + (current.height - bubbleSize) / 2),
      width: bubbleSize,
      height: bubbleSize
    }), false);
  }
  applyWindowShape(windowMode);
  return bubbleSize;
}

function beginWindowDrag(screenX, screenY) {
  const point = readScreenPoint(screenX, screenY);
  if (!isUsableWindow() || !point) {
    dragOffset = null;
    return false;
  }
  const bounds = mainWindow.getBounds();
  dragOffset = {
    x: point.x - bounds.x,
    y: point.y - bounds.y
  };
  return true;
}

function dragWindowTo(screenX, screenY) {
  const point = readScreenPoint(screenX, screenY);
  if (!isUsableWindow() || !dragOffset || !point) return false;
  const x = Math.round(point.x - dragOffset.x);
  const y = Math.round(point.y - dragOffset.y);
  if (!isWindowCoordinate(x) || !isWindowCoordinate(y)) return false;
  try {
    if (windowMode === "bubble") {
      // Moving a rounded DIP rectangle can grow it at fractional display scales.
      mainWindow.setBounds({ x, y, width: bubbleSize, height: bubbleSize }, false);
    } else {
      mainWindow.setPosition(x, y, false);
    }
    return true;
  } catch (error) {
    dragOffset = null;
    console.warn("Ignored invalid Qingping window drag position:", error.message);
    return false;
  }
}

function dockBubble(bounds) {
  const area = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea;
  const right = area.x + area.width;
  const bottom = area.y + area.height;
  const [side, distance] = [
    ["left", bounds.x - area.x], ["right", right - bounds.x - bounds.width],
    ["top", bounds.y - area.y], ["bottom", bottom - bounds.y - bounds.height]
  ].sort((a, b) => a[1] - b[1])[0];
  if (distance > 8) return false;
  const vertical = side === "left" || side === "right";
  const width = vertical ? 14 : 80;
  const height = vertical ? 80 : 14;
  const x = vertical ? (side === "left" ? area.x : right - width)
    : clamp(Math.round(bounds.x + (bounds.width - width) / 2), area.x, right - width);
  const y = !vertical ? (side === "top" ? area.y : bottom - height)
    : clamp(Math.round(bounds.y + (bounds.height - height) / 2), area.y, bottom - height);
  ++modeSwitchToken;
  windowMode = side;
  mainWindow.webContents.send("qingping:window:mode:prepare", side);
  mainWindow.setMinimumSize(1, 1);
  applyWindowShape(side);
  mainWindow.setBounds({ x, y, width, height }, false);
  mainWindow.webContents.send("qingping:window:mode:commit", side);
  return true;
}

function endWindowDrag(drop) {
  const canDock = drop && dragOffset && windowMode === "bubble";
  dragOffset = null;
  if (!isUsableWindow()) return;
  try {
    const current = mainWindow.getBounds();
    if (canDock && dockBubble(current)) return;
    const visible = keepBoundsVisible(current);
    if (visible.x !== current.x || visible.y !== current.y) {
      mainWindow.setBounds(windowMode === "bubble" ? { ...visible, width: bubbleSize, height: bubbleSize } : visible, false);
    }
    if (windowMode === "panel") panelBounds = mainWindow.getBounds();
  } catch (error) {
    console.warn("Failed to finish Qingping window drag:", error.message);
  }
}

function moveWindowBy(deltaX, deltaY) {
  const delta = readScreenPoint(deltaX, deltaY);
  if (!isUsableWindow() || !delta) return null;
  const bounds = mainWindow.getBounds();
  const x = bounds.x + Math.round(delta.x);
  const y = bounds.y + Math.round(delta.y);
  if (!isWindowCoordinate(x) || !isWindowCoordinate(y)) return null;
  const next = keepBoundsVisible({
    ...bounds,
    x,
    y
  });
  try {
    mainWindow.setBounds(next, false);
    if (windowMode === "panel") panelBounds = mainWindow.getBounds();
    return mainWindow.getBounds();
  } catch (error) {
    console.warn("Ignored invalid Qingping window movement:", error.message);
    return null;
  }
}

function beginWindowResize(edge, screenX, screenY) {
  const point = readScreenPoint(screenX, screenY);
  if (!isUsableWindow() || windowMode !== "panel" || !RESIZE_EDGES.has(edge) || !point) {
    resizeState = null;
    return false;
  }
  resizeState = {
    edge,
    startX: point.x,
    startY: point.y,
    bounds: mainWindow.getBounds()
  };
  return true;
}

function resizeWindowTo(screenX, screenY) {
  const point = readScreenPoint(screenX, screenY);
  if (!isUsableWindow() || !resizeState || !point) return false;
  const dx = Math.round(point.x - resizeState.startX);
  const dy = Math.round(point.y - resizeState.startY);
  const next = { ...resizeState.bounds };
  const edge = resizeState.edge || "";

  if (edge.includes("e")) next.width = Math.max(PANEL_MIN_SIZE.width, resizeState.bounds.width + dx);
  if (edge.includes("s")) next.height = Math.max(PANEL_MIN_SIZE.height, resizeState.bounds.height + dy);
  if (edge.includes("w")) {
    const width = Math.max(PANEL_MIN_SIZE.width, resizeState.bounds.width - dx);
    next.x = resizeState.bounds.x + resizeState.bounds.width - width;
    next.width = width;
  }
  if (edge.includes("n")) {
    const height = Math.max(PANEL_MIN_SIZE.height, resizeState.bounds.height - dy);
    next.y = resizeState.bounds.y + resizeState.bounds.height - height;
    next.height = height;
  }

  if (![next.x, next.y, next.width, next.height].every(isWindowCoordinate)) return false;
  try {
    mainWindow.setBounds(keepBoundsVisible(next), false);
    return true;
  } catch (error) {
    resizeState = null;
    console.warn("Ignored invalid Qingping window resize bounds:", error.message);
    return false;
  }
}

function endWindowResize() {
  resizeState = null;
  if (!isUsableWindow()) return;
  try {
    panelBounds = mainWindow.getBounds();
  } catch (error) {
    console.warn("Failed to finish Qingping window resize:", error.message);
  }
}

async function chooseImage(title) {
  if (!mainWindow) return "";
  const result = await dialog.showOpenDialog(mainWindow, {
    title,
    properties: ["openFile"],
    filters: [{ name: "图片", extensions: ["png", "jpg", "jpeg", "webp"] }]
  });
  return result.canceled ? "" : result.filePaths[0] || "";
}

async function chooseBackgroundImage() {
  return chooseImage("选择青萍背景图片");
}

async function chooseBubbleImage() {
  return chooseImage("选择青萍气泡图片");
}
function createWindow(initialMode = "panel", trayBounds) {
  panelPinned = readStateFile()?.settings?.panelPinned !== false;
  mainWindow = new BrowserWindow({
    width: PANEL_SIZE.width,
    height: PANEL_SIZE.height,
    minWidth: PANEL_MIN_SIZE.width,
    minHeight: PANEL_MIN_SIZE.height,
    frame: false,
    transparent: true,
    alwaysOnTop: initialMode === "bubble" || panelPinned,
    skipTaskbar: true,
    resizable: true,
    show: false,
    icon: path.join(__dirname, "assets", "qingping-bubble-icon.png"),
    backgroundColor: "#00000000",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, "preload.js")
    }
  });

  mainWindow.loadFile(path.join(__dirname, "index.html"));
  mainWindow.once("ready-to-show", async () => {
    if (initialMode === "bubble") {
      await showTrayBubble(trayBounds);
    } else {
      await setWindowMode("panel");
      if (isUsableWindow()) mainWindow.show();
    }
  });
  mainWindow.on("resize", () => {
    if (windowMode === "panel" && !resizeState) panelBounds = mainWindow.getBounds();
  });
  mainWindow.on("move", () => {
    if (windowMode === "panel" && !dragOffset && !resizeState) panelBounds = mainWindow.getBounds();
  });
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

async function showTrayBubble(bounds) {
  if (!isUsableWindow()) {
    createWindow("bubble", bounds);
    return;
  }
  if (mainWindow.isMinimized()) mainWindow.restore();
  await setWindowMode("bubble");
  if (!isUsableWindow() || windowMode !== "bubble") return;
  const point = bounds?.width > 0 && bounds?.height > 0
    ? { x: Math.round(bounds.x + bounds.width / 2), y: Math.round(bounds.y + bounds.height / 2) }
    : screen.getCursorScreenPoint();
  const area = screen.getDisplayNearestPoint(point).workArea;
  mainWindow.setBounds({
    x: clamp(point.x - Math.round(bubbleSize / 2), area.x + 8, area.x + area.width - bubbleSize - 8),
    y: clamp(point.y - bubbleSize - 10, area.y + 8, area.y + area.height - bubbleSize - 8),
    width: bubbleSize, height: bubbleSize
  }, false);
  mainWindow.showInactive();
  mainWindow.moveTop();
}

function createTray() {
  const trayFile = process.platform === "win32" ? "qingping-tray.ico" : "qingping-tray.png";
  const icon = nativeImage.createFromPath(path.join(__dirname, "assets", trayFile));
  tray = new Tray(icon);
  tray.on("click", (_event, bounds) => { void showTrayBubble(bounds); });
  tray.setToolTip("青萍桌面助手");
  tray.setContextMenu(Menu.buildFromTemplate([
    {
      label: "展开 / 收起青萍",
      click: () => {
        if (!mainWindow) {
          createWindow();
          return;
        }
        if (!mainWindow.isVisible()) mainWindow.show();
        setWindowMode(windowMode === "panel" ? "bubble" : "panel");
      }
    },
    {
      label: "打开数据目录",
      click: () => shell.openPath(app.getPath("userData"))
    },
    { type: "separator" },
    {
      label: "退出",
      click: () => app.quit()
    }
  ]));
}

ipcMain.handle("qingping:state:load", () => readStateFile());
ipcMain.handle("qingping:state:save", (_event, state) => writeStateFile(state));
ipcMain.handle("qingping:auto-start:set", (_event, enabled) => {
  app.setLoginItemSettings({ openAtLogin: Boolean(enabled) });
  return app.getLoginItemSettings().openAtLogin;
});
ipcMain.handle("qingping:auto-start:get", () => app.getLoginItemSettings().openAtLogin);
ipcMain.handle("qingping:window:mode:set", (_event, mode) => setWindowMode(mode));
ipcMain.handle("qingping:window:mode:get", () => windowMode);
ipcMain.handle("qingping:window:pin:set", (_event, enabled) => {
  panelPinned = enabled === true;
  if (isUsableWindow()) mainWindow.setAlwaysOnTop(windowMode !== "panel" || panelPinned);
  return panelPinned;
});
ipcMain.handle("qingping:window:move-by", (_event, deltaX, deltaY) => moveWindowBy(deltaX, deltaY));
ipcMain.handle("qingping:window:bubble-size:set", (_event, size) => setBubbleSize(size));
ipcMain.handle("qingping:background:choose", () => chooseBackgroundImage());
ipcMain.handle("qingping:bubble-image:choose", () => chooseBubbleImage());

ipcMain.on("qingping:window:drag:start", (_event, screenX, screenY) => beginWindowDrag(screenX, screenY));
ipcMain.on("qingping:window:drag:move", (_event, screenX, screenY) => dragWindowTo(screenX, screenY));
ipcMain.on("qingping:window:drag:end", (_event, drop) => endWindowDrag(drop));
ipcMain.on("qingping:window:resize:start", (_event, edge, screenX, screenY) => beginWindowResize(edge, screenX, screenY));
ipcMain.on("qingping:window:resize:move", (_event, screenX, screenY) => resizeWindowTo(screenX, screenY));
ipcMain.on("qingping:window:resize:end", () => endWindowResize());

app.whenReady().then(() => {
  createWindow();
  createTray();
});

app.on("window-all-closed", (event) => {
  event.preventDefault();
});

app.on("activate", () => {
  if (!mainWindow) createWindow();
});
