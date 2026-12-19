(() => {
  const tauri = globalThis.__TAURI__;
  if (!tauri) return;
  const { invoke } = tauri.core;
  const prepareListeners = new Set();
  const commitListeners = new Set();
  const subscriptions = Promise.all([
    tauri.event.listen("window-mode-prepare", ({ payload }) => {
      for (const listener of prepareListeners) listener(payload);
    }),
    tauri.event.listen("window-mode-commit", ({ payload }) => {
      for (const listener of commitListeners) listener(payload);
    })
  ]);
  let lastSave = Promise.resolve();
  let gesture = Promise.resolve();
  const queueGesture = (phase, edge) => {
    gesture = gesture.catch(() => {}).then(() => invoke("pointer_gesture", { phase, edge }));
    gesture.catch((error) => console.warn("Window gesture failed:", error));
  };
  const displayImage = new Map();
  let webviewScale = devicePixelRatio;
  window.addEventListener("resize", () => {
    if (webviewScale === devicePixelRatio) return;
    webviewScale = devicePixelRatio;
    invoke("set_viewport_scale", { webviewScale }).catch(console.warn);
  });
  globalThis.qingpingDesktop = {
    ready: () => invoke("frontend_ready", { webviewScale }),
    loadState: () => invoke("load_state"),
    saveState: (state) => {
      lastSave = lastSave.catch(() => {}).then(() => invoke("save_state", { state }));
      return lastSave;
    },
    setAutoStart: (enabled) => invoke("set_auto_start", { enabled }),
    getAutoStart: () => invoke("get_auto_start"),
    setPanelPinned: (enabled) => invoke("set_panel_pinned", { enabled }),
    setWindowMode: (mode) => invoke("set_window_mode", { mode }),
    getWindowMode: async () => {
      await subscriptions;
      return invoke("get_window_mode");
    },
    setBubbleSize: (size) => invoke("set_bubble_size", { size }),
    beginWindowDrag: () => queueGesture("beginMove"),
    dragWindowTo: () => queueGesture("update"),
    endWindowDrag: (drop) => queueGesture(drop ? "drop" : "end"),
    beginWindowResize: (edge) => queueGesture("beginResize", edge),
    resizeWindowTo: () => queueGesture("update"),
    endWindowResize: () => queueGesture("end"),
    chooseBackgroundImage: () => chooseImage("选择青萍背景图片"),
    chooseBubbleImage: () => chooseImage("选择青萍气泡图片"),
    exportCsv: navigator.platform.startsWith("Mac")
      ? (filename, csv) => invoke("export_csv", { filename, csv })
      : undefined,
    imageUrl: (path) => {
      if (!displayImage.has(path)) {
        const source = invoke("image_url", { path }).catch((error) => {
          displayImage.delete(path);
          throw error;
        });
        displayImage.set(path, source);
      }
      return displayImage.get(path);
    },
    onWindowModePrepare: (callback) => prepareListeners.add(callback),
    onWindowModeCommit: (callback) => commitListeners.add(callback)
  };

  async function chooseImage(title) {
    const path = await invoke("choose_image", { title });
    if (path) displayImage.delete(path);
    return path;
  }
})();
