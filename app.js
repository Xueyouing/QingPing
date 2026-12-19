const STORAGE_KEY = "qingping-state-v8";
const LEGACY_KEYS = [
  "qingping-state-v7",
  "qingping-state-v6",
  "qingping-state-v5",
  "qingping-state-v4",
  "qingping-state-v3",
  "qingping-state-v2",
  "qingping-state-v1"
];
const TIMER_RING_LENGTH = 464.96;
const BUBBLE_RING_LENGTH = 182.21;
const DEFAULT_TAGS = ["计划", "工作", "学习", "阅读", "生活"];
const THEMES = {
  green: { green: "#42a65a", greenDark: "#286b3a", greenSoft: "#edf8f0", panel: "rgba(255,255,255,.94)", wash: "#d8eedf", accent: "#ffb74d" },
  blue: { green: "#3a9ab2", greenDark: "#1f6070", greenSoft: "#edf8fb", panel: "rgba(252,254,255,.94)", wash: "#d7eef4", accent: "#79c7d8" },
  violet: { green: "#8e7ad8", greenDark: "#5d4ca0", greenSoft: "#f2effb", panel: "rgba(254,252,255,.94)", wash: "#e7ddfb", accent: "#b99af2" }
};
const BACKGROUNDS = {
  dew: {
    wash: "linear-gradient(145deg, rgba(255,255,255,var(--panel-bg-strong)), rgba(238,248,241,var(--panel-bg-soft)))"
  },
  violet: {
    wash: "radial-gradient(circle at 18% 8%, rgba(185,154,242,var(--panel-wash-alpha)), transparent 34%), linear-gradient(145deg, rgba(255,255,255,var(--panel-bg-strong)), rgba(244,239,252,var(--panel-bg-soft)))"
  },
  mist: {
    wash: "radial-gradient(circle at 80% 10%, rgba(121,199,216,var(--panel-wash-alpha)), transparent 36%), linear-gradient(145deg, rgba(255,255,255,var(--panel-bg-strong)), rgba(237,248,251,var(--panel-bg-soft)))"
  },
  bamboo: {
    wash: "radial-gradient(circle at 12% 85%, rgba(76,175,80,var(--panel-wash-alpha)), transparent 34%), linear-gradient(145deg, rgba(255,255,255,var(--panel-bg-strong)), rgba(235,247,235,var(--panel-bg-soft)))"
  }
};
const MOOD_LABELS = ["低落", "有点累", "平稳", "清亮", "很好"];
const MOOD_MAP = { sad: 1, angry: 2, tired: 2, calm: 3, surprised: 4, happy: 5, done: 5, cheer: 5 };
const REVIEW_CHART_MODES = ["ring", "ripple"];
const REVIEW_COLORS = ["#42a65a", "#8e7ad8", "#3a9ab2", "#ffb74d", "#5ebd88", "#b99af2"];
const DEFAULT_FOCUS_MINUTES = 45;
const DEFAULT_FOCUS_SECONDS = DEFAULT_FOCUS_MINUTES * 60;
const REST_SOUND_PRESETS = ["chime", "dew", "wind", "none"];
const BUBBLE_OPACITY_RANGE = { min: 25, max: 95 };
const PANEL_OPACITY_RANGE = { min: 35, max: 98 };
const BUBBLE_SIZE_RANGE = { min: 68, max: 116 };
const BUBBLE_IMAGE_MODES = ["watercolor", "line", "image"];
const PLAN_STATUS = {
  active: "推进中",
  next: "下一步",
  blocked: "受阻",
  done: "完成"
};

const desktopBridge = globalThis.qingpingDesktop;
const $ = (selector) => document.querySelector(selector);
const els = {
  panel: $("#panel"),
  settingsPanel: $("#settingsPanel"),
  notice: $("#notice"),
  viewTabs: [...document.querySelectorAll(".view-tab")],
  views: [...document.querySelectorAll(".view")],
  modeButtons: [...document.querySelectorAll(".mode-switch .mode-button")],
  focusLabel: $("#focusLabel"),
  focusTitle: $("#focusTitle"),
  focusMeta: $("#focusMeta"),
  timerText: $("#timerText"),
  timerEdit: $("#timerEdit"),
  timerRing: $("#timerRing"),
  bubble: $("#bubble"),
  bubbleText: $("#bubbleText"),
  bubbleRing: $("#bubbleRing"),
  toggleTimer: $("#toggleTimer"),
  completeTask: $("#completeTask"),
  resetTimer: $("#resetTimer"),
  taskSelect: $("#taskSelect"),
  countdownBuilder: $("#countdownBuilder"),
  countdownMinutes: $("#countdownMinutes"),
  addCountdown: $("#addCountdown"),
  segmentQueue: $("#segmentQueue"),
  taskForm: $("#taskForm"),
  taskInput: $("#taskInput"),
  tagSelect: $("#tagSelect"),
  tagSelectValue: $("#tagSelectValue"),
  tagPicker: $("#tagPicker"),
  tagOptions: $("#tagOptions"),
  tagCustomOption: $("#tagCustomOption"),
  customTagInput: $("#customTagInput"),
  taskList: $("#taskList"),
  completedTodayList: $("#completedTodayList"),
  completedTodayMeta: $("#completedTodayMeta"),
  openHistory: $("#openHistory"),
  backToToday: $("#backToToday"),
  historyScroll: $("#historyScroll"),
  historyTimeline: $("#historyTimeline"),
  historyEmpty: $("#historyEmpty"),
  summaryOpen: $("#summaryOpen"),
  summaryFocus: $("#summaryFocus"),
  summaryDone: $("#summaryDone"),
  taskTotal: $("#taskTotal"),
  planListScreen: $("#planListScreen"),
  planCreateForm: $("#planCreateForm"),
  newPlanButton: $("#newPlanButton"),
  cancelPlanCreate: $("#cancelPlanCreate"),
  backPlanList: $("#backPlanList"),
  deletePlan: $("#deletePlan"),
  planTitle: $("#planTitle"),
  planDetail: $("#planDetail"),
  planFields: $("#planFields"),
  editPlan: $("#editPlan"),
  planDetailGoal: $("#planDetailGoal"),
  planDetailTitle: $("#planDetailTitle"),
  planDetailStatus: $("#planDetailStatus"),
  planProgressText: $("#planProgressText"),
  planCoreMeta: $("#planCoreMeta"),
  planStartDate: $("#planStartDate"),
  planDueDate: $("#planDueDate"),
  planUpdatedAt: $("#planUpdatedAt"),
  planList: $("#planList"),
  milestoneForm: $("#milestoneForm"),
  milestoneInput: $("#milestoneInput"),
  milestoneList: $("#milestoneList"),
  exportHistory: $("#exportHistory"),
  reviewTotal: $("#reviewTotal"),
  reviewChartShell: $("#reviewChartShell"),
  reviewRing: $("#reviewRing"),
  reviewRingTotal: $("#reviewRingTotal"),
  reviewRipple: $("#reviewRipple"),
  reviewTopTask: $("#reviewTopTask"),
  reviewSessionCount: $("#reviewSessionCount"),
  reviewBalance: $("#reviewBalance"),
  reviewLegend: $("#reviewLegend"),
  reviewInsight: $("#reviewInsight"),
  reviewChartButtons: [...document.querySelectorAll("[data-review-chart]")],
  reviewExpand: $("#reviewExpand"),
  reviewOverlay: $("#reviewOverlay"),
  reviewOverlayClose: $("#reviewOverlayClose"),
  reviewExpandedTotal: $("#reviewExpandedTotal"),
  reviewExpandedShell: $("#reviewExpandedShell"),
  reviewExpandedRing: $("#reviewExpandedRing"),
  reviewExpandedRingTotal: $("#reviewExpandedRingTotal"),
  reviewExpandedRipple: $("#reviewExpandedRipple"),
  reviewExpandedTopTask: $("#reviewExpandedTopTask"),
  reviewExpandedSessionCount: $("#reviewExpandedSessionCount"),
  reviewExpandedBalance: $("#reviewExpandedBalance"),
  reviewExpandedLegend: $("#reviewExpandedLegend"),
  reviewExpandedInsight: $("#reviewExpandedInsight"),
  reviewExpandedChartButtons: [...document.querySelectorAll("[data-review-expanded-chart]")],
  reflectionDate: $("#reflectionDate"),
  reflectionTitle: $("#reflectionTitle"),
  reflectionText: $("#reflectionMarkdown"),
  reflectionRating: $("#reflectionRating"),
  reflectionSavedAt: $("#reflectionSavedAt"),
  collapseButton: $("#collapseButton"),
  settingsButton: $("#settingsButton"),
  closeSettings: $("#closeSettings"),
  themeSelect: $("#themeSelect"),
  backgroundPreset: $("#backgroundPreset"),
  chooseBackground: $("#chooseBackground"),
  panelOpacity: $("#panelOpacity"),
  showBubbleTimer: $("#showBubbleTimer"),
  autoStart: $("#autoStart"),
  bubbleOpacity: $("#bubbleOpacity"),
  bubbleSize: $("#bubbleSize"),
  bubbleImageMode: $("#bubbleImageMode"),
  chooseBubbleImage: $("#chooseBubbleImage"),
  restSound: $("#restSound"),
  restSoundPreview: $("#restSoundPreview"),
  restTimerEnabled: $("#restTimerEnabled"),
  restMinutes: $("#restMinutes"),
  restToast: $("#restToast"),
  restMessage: $("#restMessage"),
  restCountdown: $("#restCountdown"),
  restContinue: $("#restContinue"),
  restLater: $("#restLater"),
  resizeZones: [...document.querySelectorAll(".resize-zone")]
};

const nativeTagPopover = typeof els.tagPicker.showPopover === "function";
const anchoredTagPopover = nativeTagPopover && CSS.supports("position-area", "block-end span-inline-end");
const state = loadState();
let timerId = null;
let currentWindowMode = "panel";
let windowSwitchTimer = 0;
let bubblePointer = null;
let bubbleMoved = false;
let lastBubbleClick = 0;
let bubbleClickTimer = 0;
let dragFrame = 0;
let pendingDragPoint = null;
let resizeFrame = 0;
let pendingResizePoint = null;
let planScreen = "list";
let activePlanId = "";
let selectedTaskTag = "";
let historyOpen = false;
let currentDayKey = todayKey();
let dayRolloverTimer = 0;
let restTimerId = 0;
let restRemainingSeconds = 0;
let restFinished = false;
let restToastPointer = null;
let restToastOffset = { x: 0, y: 0 };
let audioContext = null;
let audioMaster = null;
let audioReverb = null;
let audioWet = null;
let focusGuardTimer = 0;
let imageSettingsRevision = 0;

init();

function init() {
  normalizeState();
  currentDayKey = todayKey();
  applyLaunchDefaultView();
  bindEvents();
  applySettings();
  applyWindowMode("panel");
  selectFallbackTask();
  render();
  hydrateDesktop();
  scheduleDayRollover();
  openPanelFromHash();
  window.setTimeout(openPanelFromHash, 0);
  window.addEventListener("hashchange", openPanelFromHash);
  window.addEventListener("focus", ensureTodayState);
  window.addEventListener("blur", armFocusGuard);
  window.addEventListener("focus", releaseFocusGuard);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      ensureTodayState();
      releaseFocusGuard();
    }
  });
}

function bindEvents() {
  els.taskForm.addEventListener("submit", addTask);
  els.tagSelect.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    if (els.tagSelect.getAttribute("aria-expanded") !== "true") els.tagSelect.click();
  });
  if (nativeTagPopover) {
    els.tagPicker.hidden = false;
    els.tagPicker.addEventListener("toggle", (event) => updateTagPicker(event.newState === "open"));
  } else {
    document.body.appendChild(els.tagPicker);
    els.tagSelect.addEventListener("click", () => {
      els.tagPicker.hidden = !els.tagPicker.hidden;
      updateTagPicker(!els.tagPicker.hidden);
    });
    document.addEventListener("pointerdown", (event) => {
      if (!els.tagPicker.hidden && !els.tagPicker.contains(event.target) && !els.tagSelect.contains(event.target)) {
        closeTagPicker();
      }
    });
  }
  if (!anchoredTagPopover) window.addEventListener("resize", positionTagPicker);
  els.tagPicker.addEventListener("keydown", navigateTagOptions);
  els.tagCustomOption.addEventListener("click", () => {
    closeTagPicker();
    renderTagSelects("__custom");
    els.customTagInput.focus();
  });
  els.viewTabs.forEach((button) => button.addEventListener("click", () => switchView(button.dataset.view)));
  els.openHistory.addEventListener("click", () => setHistoryOpen(true));
  els.backToToday.addEventListener("click", () => setHistoryOpen(false));
  els.modeButtons.forEach((button) => button.addEventListener("click", () => setTimerMode(button.dataset.mode)));
  els.timerText.addEventListener("click", startTimerEdit);
  els.timerEdit.addEventListener("keydown", onTimerEditKeydown);
  els.timerEdit.addEventListener("blur", commitTimerEdit);
  els.toggleTimer.addEventListener("click", toggleTimer);
  els.completeTask.addEventListener("click", () => {
    const task = getCurrentTask();
    if (task) completeTaskById(task.id);
  });
  els.resetTimer.addEventListener("click", resetTimer);
  els.addCountdown.addEventListener("click", addCountdownSegment);
  els.exportHistory.addEventListener("click", exportHistory);
  els.reviewChartButtons.forEach((button) => button.addEventListener("click", () => setReviewChartMode(button.dataset.reviewChart)));
  els.reviewExpandedChartButtons.forEach((button) => button.addEventListener("click", () => setReviewChartMode(button.dataset.reviewExpandedChart)));
  els.reviewExpand.addEventListener("click", openReviewOverlay);
  els.reviewOverlayClose.addEventListener("click", closeReviewOverlay);
  els.reviewOverlay.addEventListener("click", (event) => {
    if (event.target === els.reviewOverlay) closeReviewOverlay();
  });
  els.reflectionTitle.addEventListener("input", saveReflectionFromInputs);
  els.reflectionText.addEventListener("input", saveReflectionFromInputs);
  els.taskSelect.addEventListener("change", () => selectTask(els.taskSelect.value));
  els.newPlanButton.addEventListener("click", showPlanCreate);
  els.cancelPlanCreate.addEventListener("click", showPlanList);
  els.backPlanList.addEventListener("click", showPlanList);
  els.deletePlan.addEventListener("click", deleteActivePlan);
  els.planCreateForm.addEventListener("submit", addStagePlan);
  els.milestoneForm.addEventListener("submit", addMilestone);
  $("#showStageForm").addEventListener("click", () => {
    setStageFormOpen(els.milestoneForm.hidden);
    if (!els.milestoneForm.hidden) els.milestoneInput.focus();
  });
  els.editPlan.addEventListener("click", () => {
    setPlanEditing(els.planFields.hidden);
    if (!els.planFields.hidden) els.planDetailTitle.focus();
  });
  [els.planDetailTitle, els.planDetailGoal, els.planDetailStatus, els.planStartDate, els.planDueDate].forEach((input) => {
    input.addEventListener("input", saveActivePlanDetails);
    input.addEventListener("change", saveActivePlanDetails);
  });
  els.planDetailTitle.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.isComposing) {
      event.preventDefault();
      els.planDetailTitle.blur();
    }
  });
  $("#pinButton").addEventListener("click", async () => {
    const button = $("#pinButton");
    button.disabled = true;
    try {
      const pinned = !state.settings.panelPinned;
      state.settings.panelPinned = desktopBridge ? await desktopBridge.setPanelPinned(pinned) : pinned;
      renderSettings();
      saveState();
    } finally {
      button.disabled = false;
    }
  });
  els.collapseButton.addEventListener("click", () => setAppWindowMode("bubble"));
  document.getElementById("edgeHandle").addEventListener("click", () => setAppWindowMode("bubble"));
  els.settingsButton.addEventListener("click", () => {
    els.settingsPanel.hidden = false;
  });
  els.closeSettings.addEventListener("click", () => {
    els.settingsPanel.hidden = true;
  });
  els.restContinue.addEventListener("click", async () => {
    hideRestToast();
    switchView("focus");
    await setAppWindowMode("panel");
    startTimer();
  });
  els.restLater.addEventListener("click", hideRestToast);
  els.restToast.addEventListener("pointerdown", onRestToastPointerDown);
  els.restToast.addEventListener("pointermove", onRestToastPointerMove);
  els.restToast.addEventListener("pointerup", onRestToastPointerUp);
  els.restToast.addEventListener("pointercancel", onRestToastPointerUp);
  [els.themeSelect, els.backgroundPreset, els.showBubbleTimer, els.autoStart, els.restTimerEnabled, els.restMinutes].forEach((input) => input.addEventListener("change", updateSettings));
  els.restSound.addEventListener("change", () => {
    updateSettings();
    void previewRestSound();
  });
  els.restSoundPreview.addEventListener("click", () => void previewRestSound());
  [els.bubbleOpacity, els.panelOpacity, els.bubbleSize].forEach((input) => input.addEventListener("input", updateSettings));
  els.bubbleImageMode.addEventListener("change", updateSettings);
  els.chooseBackground.addEventListener("click", chooseBackgroundImage);
  els.chooseBubbleImage.addEventListener("click", chooseBubbleImage);
  els.bubble.addEventListener("click", (event) => {
    if (event.detail === 0) setAppWindowMode("panel");
  });
  els.bubble.addEventListener("pointerdown", onBubblePointerDown);
  els.bubble.addEventListener("pointermove", onBubblePointerMove);
  els.bubble.addEventListener("pointerup", onBubblePointerUp);
  els.bubble.addEventListener("pointercancel", onBubblePointerCancel);
  els.resizeZones.forEach((zone) => {
    zone.addEventListener("pointerdown", onResizePointerDown);
    zone.addEventListener("pointermove", onResizePointerMove);
    zone.addEventListener("pointerup", onResizePointerUp);
    zone.addEventListener("pointercancel", onResizePointerUp);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    if (!els.reviewOverlay.hidden) closeReviewOverlay();
    else if (historyOpen && els.settingsPanel.hidden && currentWindowMode === "panel") setHistoryOpen(false);
  });
  document.addEventListener("pointerdown", primeAudioContext, { once: true, capture: true });
  desktopBridge?.onWindowModePrepare?.(prepareWindowMode);
  desktopBridge?.onWindowModeCommit?.(commitWindowMode);
  if (!desktopBridge?.onWindowModeCommit) desktopBridge?.onWindowMode?.(commitWindowMode);
}

function loadState() {
  const blank = {
    tasks: [makeTask("整理今日重点", DEFAULT_FOCUS_MINUTES, "计划"), makeTask("写一段工作记录", DEFAULT_FOCUS_MINUTES, "工作")],
    history: [],
    reflections: {},
    stagePlans: [],
    timer: { taskId: "", mode: "countdown", seconds: DEFAULT_FOCUS_SECONDS, totalSeconds: DEFAULT_FOCUS_SECONDS, running: false, queue: [] },
    settings: {
      activeView: "today",
      theme: "green",
      tags: DEFAULT_TAGS,
      autoStart: false,
      panelPinned: true,
      bubbleOpacity: 70,
      bubbleSize: 84,
      bubbleImageMode: "watercolor",
      bubbleImagePath: "",
      panelOpacity: 92,
      showBubbleTimer: true,
      soundPreset: "chime",
      restTimerEnabled: true,
      restMinutes: 5,
      reviewChartMode: "ring",
      backgroundPreset: "dew",
      backgroundMode: "preset",
      backgroundImagePath: "",
      panelBlur: 18
    }
  };
  const saved = localStorage.getItem(STORAGE_KEY) || LEGACY_KEYS.map((key) => localStorage.getItem(key)).find(Boolean);
  if (!saved) return clone(blank);
  try {
    return mergeState(blank, JSON.parse(saved));
  } catch {
    return clone(blank);
  }
}

function mergeState(base, saved) {
  const history = Array.isArray(saved.history) ? saved.history.map(migrateHistoryItem) : [];
  const completed = Array.isArray(saved.tasks) ? saved.tasks.filter((task) => task.done).map(migrateHistoryItem) : [];
  return {
    ...clone(base),
    tasks: Array.isArray(saved.tasks) ? saved.tasks.filter((task) => !task.done).map(migrateTask) : base.tasks,
    history: [...history, ...completed].slice(0, 500),
    reflections: migrateReflections(saved.reflections || saved.diary || {}),
    stagePlans: migrateStagePlans(saved.stagePlans || saved.plans || []),
    timer: migrateTimer({ ...base.timer, ...(saved.timer || {}) }),
    settings: migrateSettings({ ...base.settings, ...(saved.settings || {}) })
  };
}

function normalizeState() {
  state.tasks = (state.tasks || []).filter((task) => !task.done).map(migrateTask);
  state.history = (state.history || []).map(migrateHistoryItem).slice(0, 500);
  state.reflections = migrateReflections(state.reflections || {});
  state.stagePlans = migrateStagePlans(state.stagePlans || []);
  state.settings = migrateSettings(state.settings || {});
  if (state.settings.activeView === "history") state.settings.activeView = "plan";
  if (!["today", "focus", "knowledge", "plan"].includes(state.settings.activeView)) state.settings.activeView = "today";
  state.timer = migrateTimer(state.timer || {});
}

async function hydrateDesktop() {
  try {
    const mode = await desktopBridge?.getWindowMode?.();
    if (mode) commitWindowMode(mode);
    const desktopState = await desktopBridge?.loadState?.();
    if (desktopState) {
      Object.assign(state, mergeState(state, desktopState));
      normalizeState();
      applyLaunchDefaultView();
      selectFallbackTask();
      render();
      openPanelFromHash();
    }
    applySettings();
    await desktopBridge?.setPanelPinned?.(state.settings.panelPinned);
    if (desktopBridge?.getAutoStart) {
      state.settings.autoStart = Boolean(await desktopBridge.getAutoStart());
      renderSettings();
    }
  } catch (error) {
    console.warn("Failed to hydrate desktop state:", error);
    showNotice("本地数据读取失败，请检查数据目录后重启。");
  } finally {
    await desktopBridge?.ready?.();
  }
}

function applyLaunchDefaultView() {
  const route = location.hash.replace("#", "") || new URLSearchParams(location.search).get("view");
  if (!route) state.settings.activeView = "today";
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  desktopBridge?.saveState?.(clone(state)).catch((error) => console.warn("Failed to save Qingping state:", error));
}

function scheduleDayRollover() {
  window.clearTimeout(dayRolloverTimer);
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 1, 0);
  const delay = Math.max(1000, Math.min(next.getTime() - now.getTime(), 2147483647));
  dayRolloverTimer = window.setTimeout(() => {
    handleDayRollover();
    scheduleDayRollover();
  }, delay);
}

function ensureTodayState() {
  return todayKey() !== currentDayKey ? handleDayRollover() : false;
}

function handleDayRollover() {
  const nextDay = todayKey();
  if (nextDay === currentDayKey) return false;
  currentDayKey = nextDay;
  if (state.timer.running) {
    stopTimer();
    state.timer.running = false;
  }
  if (!isTodayOpenTask(state.tasks.find((task) => task.id === state.timer.taskId), nextDay)) {
    state.timer.taskId = "";
    state.timer.queue = [];
  }
  selectFallbackTask(nextDay);
  saveState();
  render();
  return true;
}

function render() {
  if (ensureTodayState()) return;
  renderTagSelects();
  renderFocus();
  renderTasks();
  renderReflection();
  renderPlans();
  renderView();
  renderSettings();
  renderBubble();
}

function renderFocus() {
  const task = getCurrentTask();
  const running = state.timer.running;
  const modeLabel = state.timer.mode === "countup" ? "正计时" : "倒计时";
  els.modeButtons.forEach((button) => button.classList.toggle("is-active", button.dataset.mode === state.timer.mode));
  els.countdownBuilder.hidden = state.timer.mode !== "countdown";
  els.segmentQueue.hidden = state.timer.mode !== "countdown";
  els.timerText.disabled = running || state.timer.mode !== "countdown";
  els.focusLabel.textContent = task ? (running ? `${modeLabel}中` : modeLabel) : "今日清空";
  els.focusTitle.textContent = task ? task.title : "没有待办";
  els.focusMeta.textContent = task ? `${task.minutes} 分钟 · ${task.tag || "未分类"} · 今日 ${formatFocus(getTaskDaySeconds(task, todayKey()))}` : "可以休息一下，或写下今日回顾。";
  els.timerText.textContent = formatSeconds(state.timer.seconds);
  els.toggleTimer.textContent = running ? "暂停" : "开始";
  els.toggleTimer.disabled = !task;
  els.completeTask.disabled = !task;
  els.resetTimer.disabled = !task;
  els.timerRing.style.strokeDashoffset = String(TIMER_RING_LENGTH * (1 - clamp(getTimerProgress(), 0, 1)));
  renderSegmentQueue();
}

function renderTasks() {
  const today = todayKey();
  const todayTasks = getTodayOpenTasks(today);
  const completedToday = getTodayCompletedTasks();
  els.summaryOpen.textContent = String(todayTasks.length);
  els.summaryFocus.textContent = formatFocus(getTodayFocusSeconds(today));
  els.summaryDone.textContent = String(completedToday.length);
  els.taskTotal.textContent = `${todayTasks.reduce((sum, task) => sum + task.minutes, 0)}m`;
  els.completedTodayMeta.textContent = `${completedToday.length}项`;
  els.taskList.innerHTML = "";
  els.completedTodayList.innerHTML = "";
  els.taskSelect.options.length = 0;
  els.taskSelect.disabled = !todayTasks.length;

  if (!todayTasks.length) {
    els.taskSelect.add(new Option("暂无今日任务", ""));
  } else {
    todayTasks.forEach((task) => {
      const option = new Option(task.title, task.id, task.id === state.timer.taskId, task.id === state.timer.taskId);
      els.taskSelect.appendChild(option);
    });
  }

  if (!todayTasks.length) {
    els.taskList.innerHTML = `<li class="empty-state compact"><strong>今天暂时很清爽</strong><span>添加一个小任务，给专注一个落点。</span></li>`;
  } else {
    todayTasks.forEach((task) => {
      const item = document.createElement("li");
      item.className = "task-item";
      item.dataset.taskId = task.id;
      item.innerHTML = `<div class="task-main"><span class="task-title"></span><span class="task-meta"></span></div><select class="tag-mini"><button type="button"><selectedcontent></selectedcontent></button></select><div class="task-actions"><button class="task-icon timer-action" data-action="timer" type="button" title="开始计时">计时</button><button class="task-icon" data-action="done" type="button" title="完成">✓</button><button class="task-icon task-delete" type="button">删除</button></div>`;
      item.querySelector(".task-title").textContent = task.title;
      item.querySelector(".task-meta").textContent = formatOpenTaskMeta(task, today);
      const tagSelect = item.querySelector(".tag-mini");
      tagSelect.setAttribute("aria-label", `「${task.title}」的标签`);
      fillTagOptions(tagSelect, task.tag);
      tagSelect.addEventListener("change", (event) => updateTaskTag(task.id, event.target.value));
      item.querySelector('[data-action="timer"]').addEventListener("click", () => startTaskTimer(task.id));
      item.querySelector('[data-action="done"]').addEventListener("click", () => completeTaskById(task.id));
      const remove = item.querySelector(".task-delete");
      remove.setAttribute("aria-label", `删除任务「${task.title}」`);
      remove.addEventListener("click", () => deleteTask(task.id));
      els.taskList.appendChild(item);
    });
  }

  if (!completedToday.length) {
    els.completedTodayList.innerHTML = `<li class="empty-state mini"><strong>还没有落款</strong><span>完成的事会在这里安静留下。</span></li>`;
    return;
  }
  completedToday.forEach((task) => {
    const item = document.createElement("li");
    item.className = "completed-item";
    item.innerHTML = `<div class="completed-row"><span class="history-title"></span><small class="history-meta"></small></div>`;
    item.querySelector(".history-title").textContent = task.title;
    item.querySelector(".history-meta").textContent = formatCompletedMeta(task, today);
    els.completedTodayList.appendChild(item);
  });
}

function renderHistoryTimeline() {
  const today = todayKey();
  const taskDays = new Map();
  for (const task of state.history) {
    const day = getLocalDayKey(task.completedAt);
    if (day >= today) continue;
    if (!taskDays.has(day)) taskDays.set(day, []);
    taskDays.get(day).push(task);
  }

  const reflections = new Map(Object.entries(state.reflections).filter(([day, reflection]) =>
    day < today && getLocalDayKey(`${day}T00:00:00`) === day &&
    (reflection.title || reflection.content || reflection.moodScore)
  ));
  const days = [...new Set([...taskDays.keys(), ...reflections.keys()])].sort().reverse();
  const openReflections = new Set([...els.historyTimeline.querySelectorAll("details[open]")].map((details) => details.dataset.day));
  els.historyTimeline.replaceChildren(...days.map((day) => buildHistoryDay(
    day, taskDays.get(day) || [], reflections.get(day), openReflections.has(day), today.slice(0, 4)
  )));
  els.historyEmpty.hidden = days.length > 0;
}

function buildHistoryDay(day, tasks, reflection, reflectionOpen, currentYear) {
  const [year, month, date] = day.split("-");
  const item = document.createElement("li");
  item.className = "history-day";
  item.innerHTML = `<div class="history-date" aria-hidden="true"><strong></strong><span></span></div>
    <article class="history-card">
      <header class="history-card-head"><h4><time></time></h4><small></small></header>
      <ul class="history-task-list"></ul>
    </article>`;
  item.querySelector(".history-date strong").textContent = date;
  item.querySelector(".history-date span").textContent = new Date(`${day}T00:00:00`).toLocaleDateString("zh-CN", { weekday: "short" });
  const dateLabel = item.querySelector("time");
  dateLabel.dateTime = day;
  dateLabel.textContent = `${year === currentYear ? "" : `${year} 年 `}${Number(month)} 月 ${Number(date)} 日`;

  const list = item.querySelector(".history-task-list");
  let totalSeconds = 0;
  tasks.sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt));
  for (const task of tasks) {
    const seconds = getTaskDaySeconds(task, day);
    totalSeconds += seconds;
    const row = document.createElement("li");
    row.className = "history-task";
    row.innerHTML = `<div class="history-task-name"><strong></strong><span class="history-tag"></span></div><small class="history-task-meta"></small>`;
    row.querySelector("strong").textContent = task.title;
    row.querySelector(".history-tag").textContent = task.tag || "未分类";
    row.querySelector(".history-task-meta").textContent = `${formatDateTime(task.completedAt)} 完成${seconds ? ` · 专注 ${formatFocus(seconds)}` : ""}`;
    list.appendChild(row);
  }
  list.hidden = !tasks.length;
  item.querySelector(".history-card-head small").textContent = tasks.length
    ? `完成 ${tasks.length} 项${totalSeconds ? ` · 专注 ${formatFocus(totalSeconds)}` : ""}`
    : "每日回顾";

  if (reflection) {
    const notes = document.createElement("details");
    notes.className = "history-reflection";
    notes.dataset.day = day;
    notes.open = reflectionOpen;
    notes.innerHTML = `<summary></summary><p class="history-mood"></p><p class="history-reflection-text"></p>`;
    notes.querySelector("summary").textContent = reflection.title || "查看当天回顾";
    const mood = MOOD_LABELS[reflection.moodScore - 1];
    const moodLabel = notes.querySelector(".history-mood");
    moodLabel.hidden = !mood;
    moodLabel.textContent = mood ? `心情 · ${mood}` : "";
    const content = notes.querySelector(".history-reflection-text");
    content.textContent = reflection.content;
    content.hidden = !reflection.content;
    if (mood || reflection.content) item.querySelector(".history-card").appendChild(notes);
    else {
      const title = document.createElement("p");
      title.className = "history-reflection-title";
      title.textContent = reflection.title;
      item.querySelector(".history-card").appendChild(title);
    }
  }
  return item;
}

function renderReflection() {
  const reflection = getReflection(todayKey());
  els.reflectionDate.textContent = formatDayTitle(todayKey());
  if (document.activeElement !== els.reflectionTitle) els.reflectionTitle.value = reflection.title;
  if (document.activeElement !== els.reflectionText) els.reflectionText.value = reflection.content;
  els.reflectionSavedAt.textContent = reflection.updatedAt ? `已保存 ${formatDateTime(reflection.updatedAt)}` : "今日还未回顾";
  renderMoodRating(reflection.moodScore);
  renderReviewSummary();
}

function renderReviewSummary() {
  const mode = state.settings.reviewChartMode === "bars" ? "ripple" : (REVIEW_CHART_MODES.includes(state.settings.reviewChartMode) ? state.settings.reviewChartMode : "ring");
  const items = getTodayReviewDistribution();
  const total = items.reduce((sum, item) => sum + item.seconds, 0);
  const top = items[0];
  const sessionCount = items.reduce((sum, item) => sum + item.sessions, 0);
  const topShare = total && top ? top.seconds / total : 0;
  const balance = getReviewBalance(items, topShare);

  els.reviewChartButtons.forEach((button) => button.classList.toggle("is-active", button.dataset.reviewChart === mode));
  els.reviewChartShell.classList.remove("is-ring", "is-ripple");
  els.reviewChartShell.classList.add(`is-${mode}`);
  els.reviewTotal.textContent = formatFocus(total);
  els.reviewRingTotal.textContent = formatFocus(total);
  els.reviewTopTask.textContent = top ? top.title : "暂无";
  els.reviewSessionCount.textContent = String(sessionCount);
  els.reviewBalance.textContent = balance;
  els.reviewInsight.textContent = getReviewInsight(items, total, topShare);

  els.reviewRing.hidden = mode !== "ring";
  els.reviewRipple.hidden = mode !== "ripple";
  renderReviewRing(items, total);
  renderReviewRipple(items, total);
  renderReviewLegend(items, total);
  if (!els.reviewOverlay.hidden) renderReviewOverlay();
}

function renderReviewRing(items, total) {
  if (!items.length || !total) {
    els.reviewRing.style.background = "conic-gradient(rgba(66, 166, 90, 0.18), rgba(142, 122, 216, 0.12), rgba(58, 154, 178, 0.14), rgba(66, 166, 90, 0.18))";
    return;
  }
  let cursor = 0;
  const stops = items.map((item, index) => {
    const start = cursor;
    cursor += (item.seconds / total) * 100;
    const color = REVIEW_COLORS[index % REVIEW_COLORS.length];
    return `${color} ${start.toFixed(2)}% ${cursor.toFixed(2)}%`;
  });
  els.reviewRing.style.background = `conic-gradient(${stops.join(", ")})`;
}

function renderReviewRipple(items, total) {
  els.reviewRipple.innerHTML = "";
  if (!items.length || !total) {
    const empty = document.createElement("span");
    empty.className = "review-empty-line";
    empty.textContent = "暂无时间涟漪";
    els.reviewRipple.appendChild(empty);
    return;
  }
  items.slice(0, 5).forEach((item, index) => {
    const line = document.createElement("div");
    line.className = "ripple-line";
    line.style.setProperty("--share", `${Math.max(1, (item.seconds / total) * 100)}%`);
    line.style.setProperty("--ripple-color", REVIEW_COLORS[index % REVIEW_COLORS.length]);
    const title = document.createElement("strong");
    const time = document.createElement("span");
    title.textContent = item.title;
    time.textContent = formatFocus(item.seconds);
    line.append(title, time);
    els.reviewRipple.appendChild(line);
  });
}

function renderReviewLegend(items, total) {
  els.reviewLegend.innerHTML = "";
  const visible = items.slice(0, 4);
  if (!visible.length || !total) {
    els.reviewLegend.innerHTML = `<li><i></i><span>暂无任务时间</span><b>0%</b></li>`;
    return;
  }
  visible.forEach((item, index) => {
    const row = document.createElement("li");
    row.innerHTML = "<i></i><span></span><b></b>";
    row.querySelector("i").style.background = REVIEW_COLORS[index % REVIEW_COLORS.length];
    row.querySelector("span").textContent = item.title;
    row.querySelector("b").textContent = `${Math.round((item.seconds / total) * 100)}%`;
    els.reviewLegend.appendChild(row);
  });
}

function openReviewOverlay() {
  els.reviewOverlay.hidden = false;
  renderReviewOverlay();
  window.requestAnimationFrame(() => els.reviewOverlayClose.focus());
}

function closeReviewOverlay() {
  els.reviewOverlay.hidden = true;
  els.reviewExpand.focus();
}

function renderReviewOverlay() {
  const mode = state.settings.reviewChartMode === "bars" ? "ripple" : (REVIEW_CHART_MODES.includes(state.settings.reviewChartMode) ? state.settings.reviewChartMode : "ring");
  const items = getTodayReviewDistribution();
  const total = items.reduce((sum, item) => sum + item.seconds, 0);
  const top = items[0];
  const sessionCount = items.reduce((sum, item) => sum + item.sessions, 0);
  const topShare = total && top ? top.seconds / total : 0;
  const balance = getReviewBalance(items, topShare);

  els.reviewExpandedChartButtons.forEach((button) => button.classList.toggle("is-active", button.dataset.reviewExpandedChart === mode));
  els.reviewExpandedShell.classList.remove("is-ring", "is-ripple");
  els.reviewExpandedShell.classList.add(`is-${mode}`);
  els.reviewExpandedTotal.textContent = formatFocus(total);
  els.reviewExpandedRingTotal.textContent = formatFocus(total);
  els.reviewExpandedTopTask.textContent = top ? top.title : "暂无";
  els.reviewExpandedSessionCount.textContent = String(sessionCount);
  els.reviewExpandedBalance.textContent = balance;
  els.reviewExpandedInsight.textContent = getReviewInsight(items, total, topShare);

  els.reviewExpandedRing.hidden = mode !== "ring";
  els.reviewExpandedRipple.hidden = mode !== "ripple";
  renderReviewExpandedRing(items, total);
  renderReviewExpandedRipple(items, total);
  renderReviewExpandedLegend(items, total);
}

function renderReviewExpandedRing(items, total) {
  clearReviewExpandedRingAnnotations();
  const displayItems = getReviewDisplayItems(items, 6);
  if (!displayItems.length || !total) {
    els.reviewExpandedRing.style.background = "conic-gradient(rgba(66, 166, 90, 0.18), rgba(142, 122, 216, 0.12), rgba(58, 154, 178, 0.14), rgba(66, 166, 90, 0.18))";
    return;
  }
  let cursor = 0;
  const stops = displayItems.map((item, index) => {
    const start = cursor;
    cursor += (item.seconds / total) * 100;
    const color = REVIEW_COLORS[index % REVIEW_COLORS.length];
    return `${color} ${start.toFixed(2)}% ${cursor.toFixed(2)}%`;
  });
  els.reviewExpandedRing.style.background = `conic-gradient(${stops.join(", ")})`;
  renderReviewRingCallouts(displayItems, total);
}

function renderReviewExpandedRipple(items, total) {
  els.reviewExpandedRipple.innerHTML = "";
  if (!items.length || !total) {
    const empty = document.createElement("span");
    empty.className = "review-empty-line";
    empty.textContent = "暂无时间涟漪";
    els.reviewExpandedRipple.appendChild(empty);
    return;
  }
  items.slice(0, 8).forEach((item, index) => {
    const line = document.createElement("div");
    line.className = "ripple-line";
    line.style.setProperty("--share", `${Math.max(1, (item.seconds / total) * 100)}%`);
    line.style.setProperty("--ripple-color", REVIEW_COLORS[index % REVIEW_COLORS.length]);
    const title = document.createElement("strong");
    const time = document.createElement("span");
    title.textContent = item.title;
    time.textContent = formatFocus(item.seconds);
    line.append(title, time);
    els.reviewExpandedRipple.appendChild(line);
  });
}

function renderReviewExpandedLegend(items, total) {
  els.reviewExpandedLegend.innerHTML = "";
  const visible = getReviewDisplayItems(items, 6);
  if (!visible.length || !total) {
    els.reviewExpandedLegend.innerHTML = `<li><i></i><span>暂无任务时间</span><b>0%</b></li>`;
    return;
  }
  visible.forEach((item, index) => {
    const row = document.createElement("li");
    row.innerHTML = "<i></i><span></span><b></b>";
    row.querySelector("i").style.background = REVIEW_COLORS[index % REVIEW_COLORS.length];
    row.querySelector("span").textContent = item.title;
    row.querySelector("b").textContent = `${Math.round((item.seconds / total) * 100)}%`;
    els.reviewExpandedLegend.appendChild(row);
  });
}

function clearReviewExpandedRingAnnotations() {
  els.reviewExpandedRing.querySelectorAll(".review-ring-guide, .review-ring-callout").forEach((node) => node.remove());
}

function renderReviewRingCallouts(items, total) {
  let cursor = 0;
  items.forEach((item, index) => {
    const share = item.seconds / total;
    const mid = cursor + share / 2;
    cursor += share;
    const angle = mid * 360 - 90;
    const radians = angle * Math.PI / 180;
    const color = REVIEW_COLORS[index % REVIEW_COLORS.length];

    const guide = document.createElement("i");
    guide.className = "review-ring-guide";
    guide.style.setProperty("--guide-angle", `${angle}deg`);
    guide.style.setProperty("--guide-color", color);

    const callout = document.createElement("span");
    callout.className = "review-ring-callout";
    callout.style.setProperty("--callout-color", color);
    callout.style.left = `${50 + Math.cos(radians) * 43}%`;
    callout.style.top = `${50 + Math.sin(radians) * 43}%`;
    callout.innerHTML = "<b></b><small></small>";
    callout.querySelector("b").textContent = item.title;
    callout.querySelector("small").textContent = `${formatFocus(item.seconds)} · ${Math.round(share * 100)}%`;

    els.reviewExpandedRing.append(guide, callout);
  });
}

function getReviewDisplayItems(items, limit = 6) {
  if (items.length <= limit) return items;
  const head = items.slice(0, Math.max(1, limit - 1));
  const rest = items.slice(head.length).reduce((entry, item) => {
    entry.seconds += item.seconds;
    entry.sessions += item.sessions;
    return entry;
  }, { title: "其他", tag: "汇总", seconds: 0, sessions: 0 });
  return [...head, rest].filter((item) => item.seconds > 0);
}

function renderMoodRating(score) {
  els.reflectionRating.innerHTML = "";
  for (let value = 1; value <= 5; value += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "rating-leaf";
    button.classList.toggle("is-active", value <= score);
    button.title = `${value}分 · ${MOOD_LABELS[value - 1]}`;
    button.setAttribute("aria-pressed", value === score ? "true" : "false");
    button.innerHTML = `<img src="assets/qingping-lily-clock.png" alt="" aria-hidden="true"><span>${value}</span>`;
    button.addEventListener("click", () => setReflectionScore(value));
    els.reflectionRating.appendChild(button);
  }
}

function renderPlans() {
  const activePlan = getActivePlan();
  if (planScreen === "detail" && !activePlan) planScreen = "list";
  els.planListScreen.hidden = planScreen !== "list";
  els.planCreateForm.hidden = planScreen !== "create";
  els.planDetail.hidden = planScreen !== "detail";
  if (planScreen === "list") renderPlanList();
  if (planScreen === "detail") renderPlanDetail(activePlan);
}

function renderPlanList() {
  els.planList.replaceChildren();
  if (!state.stagePlans.length) {
    els.planList.innerHTML = `<li class="empty-state plan-empty"><svg viewBox="0 0 64 64" aria-hidden="true"><use href="#qp-bubble-mark"></use></svg><strong>还没有计划</strong><span>新建计划后，可以添加阶段目标、日期和笔记。</span></li>`;
    return;
  }
  state.stagePlans.forEach((plan) => {
    const item = $("#planCardTemplate").content.firstElementChild.cloneNode(true);
    const done = plan.milestones.filter((stage) => stage.done).length;
    const current = plan.milestones.find((stage) => !stage.done);
    item.dataset.status = plan.status;
    item.querySelector("strong").textContent = plan.title;
    item.querySelector(".status-chip").textContent = PLAN_STATUS[plan.status];
    item.querySelector(".plan-card-description").textContent = plan.overallGoal || plan.route;
    item.querySelector(".plan-goal").textContent = current ? `当前阶段 · ${current.title}` : (done ? "阶段已全部完成" : "尚未添加阶段");
    item.querySelector("progress").value = plan.progress;
    item.querySelector(".plan-card-meta span").textContent = `${done}/${plan.milestones.length} 阶段完成 · ${plan.progress}%`;
    item.querySelector("time").textContent = plan.dueDate ? `${plan.dueDate} 截止` : "";
    item.querySelector("button").addEventListener("click", () => showPlanDetail(plan.id));
    els.planList.appendChild(item);
  });
}

function renderPlanOverview(plan) {
  els.planDetail.dataset.status = plan.status;
  $("#planStatusLabel").textContent = PLAN_STATUS[plan.status];
  $("#planHeading").textContent = plan.title;
  $("#planDescription").textContent = [plan.overallGoal, plan.route, plan.notes].filter(Boolean).join("\n");
  $("#planSchedule").textContent = formatPlanDates(plan);
  const done = plan.milestones.filter((item) => item.done).length;
  els.planCoreMeta.textContent = `已完成 ${done} / ${plan.milestones.length} 个阶段`;
  els.planProgressText.textContent = `${plan.progress}%`;
  $("#planProgress").value = plan.progress;
  els.planUpdatedAt.textContent = `更新于 ${formatDateTime(plan.updatedAt)}`;
}

function renderPlanDetail(plan) {
  renderPlanOverview(plan);
  els.planDetailTitle.value = plan.title;
  els.planDetailGoal.value = plan.overallGoal;
  els.planDetailStatus.value = plan.status;
  els.planStartDate.value = plan.startDate;
  els.planDueDate.value = plan.dueDate;
  renderMilestones(plan);
}

function renderMilestones(plan) {
  const openIds = new Set([...els.milestoneList.querySelectorAll("details[open]")].map((details) => details.parentElement.dataset.milestoneId));
  els.milestoneList.replaceChildren();
  if (!plan.milestones.length) {
    els.milestoneList.innerHTML = '<li class="milestone-empty">添加第一个阶段，开始记录进度。</li>';
    return;
  }
  const current = plan.milestones.find((stage) => !stage.done);
  plan.milestones.forEach((stage, index) => {
    const item = $("#stageTemplate").content.firstElementChild.cloneNode(true);
    item.dataset.milestoneId = stage.id;
    item.classList.toggle("is-done", stage.done);
    item.classList.toggle("is-current", stage === current);
    const toggle = item.querySelector(".milestone-toggle");
    toggle.textContent = stage.done ? "✓" : String(index + 1).padStart(2, "0");
    toggle.setAttribute("aria-pressed", String(stage.done));
    const details = item.querySelector("details");
    details.open = openIds.has(stage.id);
    const summary = item.querySelector("summary");
    item.querySelector(".stage-kicker").textContent = `阶段 ${String(index + 1).padStart(2, "0")} · ${stage.done ? "已完成" : stage === current ? "当前阶段" : "待开始"}`;
    function updateSummary() {
      item.querySelector(".stage-name").textContent = stage.title;
      item.querySelector(".stage-dates").textContent = formatPlanDates(stage);
      item.querySelector(".stage-note").textContent = stage.notes;
      toggle.title = (stage.done ? "标为未完成 · " : "标为完成 · ") + stage.title;
      toggle.setAttribute("aria-label", toggle.title);
      summary.title = `编辑阶段 ${index + 1} · ${stage.title}`;
    }
    updateSummary();
    item.querySelectorAll("[data-field]").forEach((input) => {
      const field = input.dataset.field;
      input.value = stage[field];
      input.addEventListener("input", () => {
        stage[field] = field === "title" ? input.value.trim() || "未命名阶段" : input.value;
        plan.updatedAt = new Date().toISOString();
        updateSummary();
        els.planUpdatedAt.textContent = `更新于 ${formatDateTime(plan.updatedAt)}`;
        saveState();
      });
      if (field === "title") input.addEventListener("blur", () => { input.value = stage.title; });
    });
    toggle.addEventListener("click", () => {
      toggleMilestone(plan.id, stage.id);
      els.milestoneList.children[index]?.querySelector(".milestone-toggle").focus({ preventScroll: true });
    });
    item.querySelector(".stage-close").addEventListener("click", () => {
      details.open = false;
      summary.focus();
    });
    item.querySelector(".milestone-delete").addEventListener("click", () => deleteMilestone(plan.id, stage.id));
    els.milestoneList.appendChild(item);
  });
}

function renderView() {
  const activeView = state.settings.activeView;
  if (activeView !== "today") historyOpen = false;
  const displayedView = historyOpen ? "history" : activeView;
  if (displayedView !== "today") closeTagPicker();
  if (historyOpen) renderHistoryTimeline();
  els.viewTabs.forEach((button) => {
    const selected = button.dataset.view === activeView;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-current", selected ? "page" : "false");
  });
  els.views.forEach((view) => view.classList.toggle("is-active", view.id === `${displayedView}View`));
}

function renderSettings() {
  const pin = $("#pinButton");
  pin.setAttribute("aria-pressed", String(state.settings.panelPinned));
  pin.title = state.settings.panelPinned ? "取消面板置顶" : "将面板置顶";
  els.themeSelect.value = state.settings.theme;
  els.backgroundPreset.value = state.settings.backgroundMode === "image" ? "image" : state.settings.backgroundPreset;
  els.panelOpacity.value = opacityToTransparency(state.settings.panelOpacity, PANEL_OPACITY_RANGE);
  els.showBubbleTimer.checked = Boolean(state.settings.showBubbleTimer);
  els.autoStart.checked = Boolean(state.settings.autoStart);
  els.bubbleOpacity.value = opacityToTransparency(state.settings.bubbleOpacity, BUBBLE_OPACITY_RANGE);
  els.bubbleSize.value = state.settings.bubbleSize;
  els.bubbleImageMode.value = state.settings.bubbleImageMode;
  els.restSound.value = state.settings.soundPreset;
  els.restTimerEnabled.checked = Boolean(state.settings.restTimerEnabled);
  els.restMinutes.value = state.settings.restMinutes;
}

function renderBubble() {
  const task = getCurrentTask();
  const resting = document.body.classList.contains("is-resting");
  const showTime = !resting && state.timer.running && state.settings.showBubbleTimer;
  const restTime = resting && restRemainingSeconds > 0 ? formatSeconds(restRemainingSeconds) : "";
  const restLabel = restFinished ? "休息结束" : "专注完成";
  els.bubble.classList.toggle("is-resting", resting);
  els.bubble.classList.toggle("is-alert", showTime && state.timer.mode === "countdown" && state.timer.seconds <= 60);
  els.bubble.classList.toggle("is-timing", showTime);
  els.bubbleText.textContent = resting ? (restTime || restLabel) : showTime ? formatBubbleTime(state.timer.seconds) : "";
  els.bubbleRing.style.strokeDashoffset = String(BUBBLE_RING_LENGTH * (1 - clamp(getTimerProgress(), 0, 1)));
  const status = resting ? (restTime ? `休息剩余 ${restTime}` : restLabel) : showTime ? `${task?.title || "专注"} ${formatSeconds(state.timer.seconds)}` : "";
  els.bubble.setAttribute("aria-label", status ? `${status}，展开青萍` : "展开青萍");
}

function updateTagPicker(open) {
  els.tagSelect.setAttribute("aria-expanded", String(open));
  if (!open) return;
  positionTagPicker();
  const option = els.tagOptions.querySelector('[aria-pressed="true"]') || els.tagOptions.querySelector("button");
  (option || els.tagCustomOption).focus();
}

function closeTagPicker() {
  if (nativeTagPopover) els.tagPicker.hidePopover();
  else els.tagPicker.hidden = true;
  els.tagSelect.setAttribute("aria-expanded", "false");
}

function positionTagPicker() {
  if (anchoredTagPopover || els.tagSelect.getAttribute("aria-expanded") !== "true") return;
  const anchor = els.tagSelect.getBoundingClientRect();
  const width = Math.min(Math.max(192, anchor.width), innerWidth - 20);
  const topSpace = anchor.top - 13;
  const bottomSpace = innerHeight - anchor.bottom - 13;
  const style = els.tagPicker.style;
  style.left = `${clamp(anchor.left, 10, innerWidth - width - 10)}px`;
  style.width = `${width}px`;
  const wantedHeight = Math.min(els.tagPicker.scrollHeight + 2, 304, innerHeight * .43);
  const openUpward = bottomSpace < wantedHeight && topSpace > bottomSpace;
  style.maxHeight = `${Math.min(wantedHeight, openUpward ? topSpace : bottomSpace)}px`;
  style.top = openUpward ? "auto" : `${anchor.bottom + 5}px`;
  style.bottom = openUpward ? `${innerHeight - anchor.top + 5}px` : "auto";
}

function renderTagSelects(selected = selectedTaskTag) {
  const tags = state.settings.tags;
  selectedTaskTag = selected === "__custom" || tags.includes(selected) ? selected : tags[0] || "";
  const custom = selectedTaskTag === "__custom";
  const label = custom ? "自定义" : selectedTaskTag || "未分类";
  els.tagSelectValue.textContent = label;
  els.tagSelect.setAttribute("aria-label", `任务标签：${label}`);
  els.customTagInput.classList.toggle("is-hidden", !custom);

  els.tagOptions.replaceChildren(...tags.map((tag) => {
    const row = document.createElement("li");
    row.className = "tag-option-row";
    row.innerHTML = `<button class="tag-option" type="button"></button><button class="tag-remove" type="button">删除</button>`;
    const [option, remove] = row.children;
    option.textContent = tag;
    option.setAttribute("aria-pressed", String(tag === selectedTaskTag));
    option.addEventListener("click", () => {
      closeTagPicker();
      renderTagSelects(tag);
      els.tagSelect.focus();
    });
    remove.setAttribute("aria-label", `删除标签「${tag}」`);
    remove.addEventListener("click", () => deleteTag(tag));
    return row;
  }));
  positionTagPicker();
}

function navigateTagOptions(event) {
  if (!nativeTagPopover && event.key === "Escape") {
    event.preventDefault();
    closeTagPicker();
    els.tagSelect.focus();
    return;
  }
  const options = [...els.tagOptions.querySelectorAll(".tag-option"), els.tagCustomOption];
  const option = event.target.closest(".tag-option-row")?.firstElementChild || event.target;
  const index = options.indexOf(option);
  let next;
  if (event.key === "ArrowDown") next = (index + 1) % options.length;
  else if (event.key === "ArrowUp") next = (index + options.length - 1) % options.length;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = options.length - 1;
  else return;
  event.preventDefault();
  options[next].focus();
}

function deleteTag(tag) {
  const tags = state.settings.tags;
  const index = tags.indexOf(tag);
  if (index < 0) return;
  tags.splice(index, 1);
  if (DEFAULT_TAGS.includes(tag)) state.settings.removedDefaultTags.push(tag);
  saveState();
  renderTagSelects(selectedTaskTag === tag ? tags[index] || tags[index - 1] : selectedTaskTag);
  renderTasks();
  const row = els.tagOptions.children[Math.min(index, tags.length - 1)];
  (row?.querySelector(".tag-remove") || els.tagCustomOption).focus();
  showNotice("已移除标签，已有任务保留原标签。", () => {
    const currentTags = state.settings.tags;
    if (!currentTags.includes(tag)) currentTags.splice(index, 0, tag);
    state.settings.removedDefaultTags = state.settings.removedDefaultTags.filter((removed) => removed !== tag);
    saveState();
    renderTagSelects();
    renderTasks();
    showNotice("已恢复标签。");
    els.tagSelect.focus();
  });
  positionTagPicker();
}

function renderSegmentQueue() {
  els.segmentQueue.innerHTML = "";
  if (state.timer.mode !== "countdown" || !state.timer.queue.length) {
    els.segmentQueue.hidden = true;
    return;
  }
  els.segmentQueue.hidden = false;
  state.timer.queue.forEach((seconds, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "segment-chip";
    button.textContent = `后续 ${formatFocus(seconds)}`;
    button.addEventListener("click", () => {
      state.timer.queue.splice(index, 1);
      saveState();
      renderSegmentQueue();
    });
    els.segmentQueue.appendChild(button);
  });
}

function applyWindowMode(mode, switching = false) {
  const docked = ["left", "right", "top", "bottom"].includes(mode);
  currentWindowMode = docked || mode === "panel" ? mode : "bubble";
  // A blank string can fall back to the WebView URL in a native caption.
  document.title = currentWindowMode === "panel" ? "青萍" : "\u200b";
  if (docked) document.body.dataset.dock = mode;
  else delete document.body.dataset.dock;
  document.body.classList.toggle("is-switching", switching);
  document.body.classList.toggle("is-panel", currentWindowMode === "panel");
  document.body.classList.toggle("is-bubble", currentWindowMode !== "panel");
  els.panel.classList.toggle("is-open", currentWindowMode === "panel");
  if (currentWindowMode !== "panel") {
    closeTagPicker();
    els.settingsPanel.hidden = true;
    document.body.classList.remove("is-focus-guard");
  }
  renderBubble();
}

function prepareWindowMode(mode) {
  window.clearTimeout(windowSwitchTimer);
  applyWindowMode(mode, true);
  windowSwitchTimer = window.setTimeout(() => commitWindowMode(mode), 260);
}

function commitWindowMode(mode) {
  applyWindowMode(mode, true);
  window.clearTimeout(windowSwitchTimer);
  window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
    document.body.classList.remove("is-switching");
    renderBubble();
  }));
}

async function setAppWindowMode(mode) {
  if (mode === currentWindowMode && !document.body.classList.contains("is-switching")) {
    applyWindowMode(mode, false);
    return;
  }
  prepareWindowMode(mode);
  try {
    await desktopBridge?.setWindowMode?.(mode);
    if (!desktopBridge?.setWindowMode) commitWindowMode(mode);
  } catch (error) {
    console.warn("Failed to switch Qingping window mode:", error);
    const actualMode = await desktopBridge?.getWindowMode?.().catch(() => null);
    commitWindowMode(actualMode || (mode === "panel" ? "bubble" : "panel"));
  }
}

function armFocusGuard() {
  if (currentWindowMode !== "panel") return;
  window.clearTimeout(focusGuardTimer);
  document.body.classList.add("is-focus-guard");
}

function releaseFocusGuard() {
  window.clearTimeout(focusGuardTimer);
  document.body.classList.add("is-focus-guard");
  focusGuardTimer = window.setTimeout(() => {
    document.body.classList.remove("is-focus-guard");
  }, 180);
}

function switchView(view) {
  if (view === "knowledge") renderReflection();
  historyOpen = false;
  state.settings.activeView = view;
  saveState();
  renderView();
}

function setHistoryOpen(open) {
  historyOpen = open;
  renderView();
  if (open) els.historyScroll.scrollTop = 0;
  (open ? els.backToToday : els.openHistory).focus({ preventScroll: true });
}

function openPanelFromHash() {
  const raw = location.hash.replace("#", "") || new URLSearchParams(location.search).get("view");
  if (raw?.startsWith("plan:")) {
    const planId = raw.slice(5);
    state.settings.activeView = "plan";
    activePlanId = planId;
    planScreen = state.stagePlans.some((plan) => plan.id === planId) ? "detail" : "list";
    setAppWindowMode("panel");
    renderView();
    renderPlans();
    return;
  }
  const view = normalizeViewName(raw);
  if (["today", "focus", "knowledge", "plan"].includes(view)) {
    historyOpen = false;
    state.settings.activeView = view;
    setAppWindowMode("panel");
    renderView();
  }
}

function addTask(event) {
  event.preventDefault();
  const raw = els.taskInput.value.trim();
  const custom = selectedTaskTag === "__custom";
  const tag = custom ? els.customTagInput.value.trim() : selectedTaskTag;
  if (custom && (!tag || tag === "__custom")) {
    showNotice(tag ? "请换一个标签名称。" : "请输入自定义标签名称。");
    els.customTagInput.focus();
    return;
  }
  if (!raw && !custom) {
    showNotice("请输入任务概述。");
    els.taskInput.focus();
    return;
  }
  if (custom) {
    const alreadyKnown = state.settings.tags.includes(tag);
    addKnownTag(tag);
    selectedTaskTag = tag;
    if (!raw) {
      els.customTagInput.value = "";
      saveState();
      renderTagSelects();
      renderTasks();
      showNotice(alreadyKnown ? "已选择现有标签。" : "标签已保存，可以继续添加任务。");
      els.taskInput.focus();
      return;
    }
  }
  const match = raw.match(/^(.*?)(?:\s+(\d{1,3})m)?$/i);
  const title = (match?.[1] || raw).trim();
  const minutes = clamp(Number(match?.[2] || DEFAULT_FOCUS_MINUTES), 1, 240);
  const task = makeTask(title || "未命名任务", minutes, tag);
  state.tasks.push(task);
  if (!state.timer.taskId) selectTask(task.id);
  els.taskInput.value = "";
  els.customTagInput.value = "";
  selectFallbackTask();
  saveState();
  render();
}

function selectFallbackTask(day = todayKey()) {
  const tasks = getTodayOpenTasks(day);
  if (tasks.some((task) => task.id === state.timer.taskId)) return;
  state.timer.taskId = tasks[0]?.id || "";
  const task = getCurrentTask();
  if (task) {
    state.timer.totalSeconds = Math.max(1, task.minutes * 60);
    state.timer.seconds = state.timer.mode === "countup" ? 0 : state.timer.totalSeconds;
  }
}

function selectTask(taskId) {
  state.timer.taskId = getTodayOpenTasks().some((task) => task.id === taskId) ? taskId : "";
  const task = getCurrentTask();
  stopTimer();
  state.timer.running = false;
  if (task) {
    state.timer.totalSeconds = Math.max(1, task.minutes * 60);
    state.timer.seconds = state.timer.mode === "countup" ? 0 : state.timer.totalSeconds;
  }
  saveState();
  render();
}

async function startTaskTimer(taskId) {
  if (!getTodayOpenTasks().some((task) => task.id === taskId)) {
    showNotice("只能从今天要做中选择任务计时。");
    selectFallbackTask();
    render();
    return;
  }
  if (state.timer.running) pauseTimer(false);
  selectTask(taskId);
  state.settings.activeView = "focus";
  renderView();
  await setAppWindowMode("panel");
  startTimer();
}

function setTimerMode(mode) {
  if (!["countdown", "countup"].includes(mode)) return;
  const task = getCurrentTask();
  stopTimer();
  state.timer.mode = mode;
  state.timer.running = false;
  state.timer.totalSeconds = task ? Math.max(1, task.minutes * 60) : DEFAULT_FOCUS_SECONDS;
  state.timer.seconds = mode === "countup" ? 0 : state.timer.totalSeconds;
  saveState();
  render();
}

function toggleTimer() {
  selectFallbackTask();
  if (!getCurrentTask()) {
    showNotice("先添加或选择一个任务，再开始计时。");
    return;
  }
  state.timer.running ? pauseTimer() : startTimer();
}

function startTimer() {
  const task = getCurrentTask();
  if (!task || state.timer.running) return;
  if (document.body.classList.contains("is-resting")) hideRestToast();
  primeAudioContext();
  if (timerId) window.clearInterval(timerId);
  if (state.timer.mode === "countdown" && state.timer.seconds <= 0) {
    state.timer.seconds = state.timer.totalSeconds || task.minutes * 60;
  }
  state.timer.running = true;
  timerId = window.setInterval(tickTimer, 1000);
  saveState();
  render();
}

function pauseTimer(shouldRender = true) {
  stopTimer();
  state.timer.running = false;
  saveState();
  if (shouldRender) render();
}

function stopTimer() {
  if (timerId) window.clearInterval(timerId);
  timerId = null;
}

function tickTimer() {
  if (ensureTodayState()) return;
  const task = getCurrentTask();
  if (!task) {
    pauseTimer();
    return;
  }
  const today = todayKey();
  addTaskFocusSecond(task, today, 1);
  task.actualSeconds = (task.actualSeconds || 0) + 1;
  if (state.timer.mode === "countup") {
    state.timer.seconds += 1;
  } else {
    state.timer.seconds -= 1;
    if (state.timer.seconds <= 0) {
      recordTaskSession(task, state.timer.totalSeconds);
      const next = state.timer.queue.shift();
      if (next) {
        state.timer.totalSeconds = next;
        state.timer.seconds = next;
      } else {
        state.timer.seconds = 0;
        state.timer.running = false;
        stopTimer();
        showRestToast();
        if (!document.body.dataset.dock) void setAppWindowMode("bubble");
      }
    }
  }
  saveState();
  renderFocus();
  els.summaryFocus.textContent = formatFocus(getTodayFocusSeconds(today));
  const row = Array.from(els.taskList.children).find((item) => item.dataset.taskId === task.id);
  if (row) row.querySelector(".task-meta").textContent = formatOpenTaskMeta(task, today);
  renderBubble();
  if (state.settings.activeView === "knowledge") renderReflection();
}

function resetTimer() {
  const task = getCurrentTask();
  if (!task) return;
  stopTimer();
  state.timer.running = false;
  state.timer.totalSeconds = Math.max(1, task.minutes * 60);
  state.timer.seconds = state.timer.mode === "countup" ? 0 : state.timer.totalSeconds;
  state.timer.queue = [];
  saveState();
  render();
}

function startTimerEdit() {
  if (state.timer.running || state.timer.mode !== "countdown") return;
  els.timerEdit.hidden = false;
  els.timerText.hidden = true;
  els.timerEdit.value = formatSeconds(state.timer.seconds);
  els.timerEdit.focus();
  els.timerEdit.select();
}

function onTimerEditKeydown(event) {
  if (event.key === "Enter") {
    event.preventDefault();
    commitTimerEdit();
  }
  if (event.key === "Escape") {
    event.preventDefault();
    cancelTimerEdit();
  }
}

function commitTimerEdit() {
  if (els.timerEdit.hidden) return;
  const seconds = parseTimeInput(els.timerEdit.value);
  if (seconds > 0) {
    state.timer.mode = "countdown";
    state.timer.seconds = seconds;
    state.timer.totalSeconds = seconds;
    els.countdownMinutes.value = String(Math.max(1, Math.round(seconds / 60)));
    saveState();
  } else {
    showNotice("时间格式可用 45、45:00 或 1:30:00。");
  }
  cancelTimerEdit();
  render();
}

function cancelTimerEdit() {
  els.timerEdit.hidden = true;
  els.timerText.hidden = false;
}

function addCountdownSegment() {
  const task = getCurrentTask();
  if (!task) {
    showNotice("先选择一个任务，再添加倒计时。");
    return;
  }
  state.timer.mode = "countdown";
  state.timer.queue.push(clamp(Number(els.countdownMinutes.value || task.minutes), 1, 240) * 60);
  saveState();
  render();
}

function completeTaskById(taskId, message = "任务已完成，已记录在今日完成与历史中。") {
  const index = state.tasks.findIndex((task) => task.id === taskId);
  if (index < 0) return;
  const [task] = state.tasks.splice(index, 1);
  if (task.id === state.timer.taskId && state.timer.running && state.timer.mode === "countup" && state.timer.seconds > 0) {
    recordTaskSession(task, state.timer.seconds);
  }
  stopTimer();
  state.timer.running = false;
  task.actualSeconds = Math.max(task.actualSeconds || 0, totalSessionSeconds(task.sessions), sumDailySeconds(task.dailySeconds));
  state.history.unshift({ ...task, completedAt: new Date().toISOString() });
  state.history = state.history.slice(0, 500);
  selectFallbackTask();
  saveState();
  showNotice(message);
  render();
}

function deleteTask(taskId) {
  const list = els.taskList;
  const index = state.tasks.findIndex((task) => task.id === taskId);
  if (index < 0) return;
  const rowIndex = Array.from(list.children).findIndex((item) => item.contains(document.activeElement));
  const [task] = state.tasks.splice(index, 1);
  if (state.timer.taskId === taskId) {
    stopTimer();
    state.timer.running = false;
    state.timer.queue = [];
    state.timer.totalSeconds = DEFAULT_FOCUS_SECONDS;
    state.timer.seconds = state.timer.mode === "countup" ? 0 : state.timer.totalSeconds;
    selectFallbackTask();
  }
  saveState();
  showNotice("已删除任务。", () => {
    state.tasks.splice(index, 0, task);
    selectFallbackTask();
    saveState();
    showNotice("已撤销删除。");
    render();
    const restored = Array.from(list.children).find((item) => item.dataset.taskId === taskId);
    (restored?.querySelector(".task-delete") || els.taskInput).focus();
  });
  render();
  if (rowIndex >= 0) {
    const nextRow = list.children[Math.min(rowIndex, list.children.length - 1)];
    (nextRow?.querySelector(".task-delete") || els.taskInput).focus();
  }
}

function updateTaskTag(taskId, value) {
  const task = state.tasks.find((item) => item.id === taskId);
  if (!task) return;
  if (value === "__custom") {
    const tag = window.prompt("输入新的标签", task.tag || "");
    if (!tag) {
      renderTasks();
      return;
    }
    task.tag = tag.trim();
    addKnownTag(task.tag);
  } else {
    task.tag = value;
  }
  saveState();
  render();
}

function recordTaskSession(task, seconds) {
  if (!seconds || seconds <= 0) return;
  task.sessions = Array.isArray(task.sessions) ? task.sessions : [];
  const endedAt = new Date();
  const duration = Math.round(seconds);
  task.sessions.push({
    seconds: duration,
    mode: state.timer.mode,
    startedAt: new Date(endedAt.getTime() - duration * 1000).toISOString(),
    endedAt: endedAt.toISOString()
  });
}

function addTaskFocusSecond(task, day, seconds) {
  task.dailySeconds = task.dailySeconds && typeof task.dailySeconds === "object" ? task.dailySeconds : {};
  task.dailySeconds[day] = Math.max(0, Number(task.dailySeconds[day] || 0) + seconds);
}

function getReflection(key = todayKey()) {
  state.reflections[key] = migrateReflection(state.reflections[key], key);
  return state.reflections[key];
}

function setReflectionScore(score) {
  const reflection = getReflection(todayKey());
  reflection.moodScore = reflection.moodScore === score ? 0 : score;
  reflection.updatedAt = new Date().toISOString();
  saveState();
  renderReflection();
}

function setReviewChartMode(mode) {
  if (!REVIEW_CHART_MODES.includes(mode)) return;
  state.settings.reviewChartMode = mode;
  saveState();
  renderReviewSummary();
}

function saveReflectionFromInputs() {
  const reflection = getReflection(todayKey());
  reflection.title = els.reflectionTitle.value.trim();
  reflection.content = els.reflectionText.value;
  reflection.updatedAt = new Date().toISOString();
  saveState();
  els.reflectionSavedAt.textContent = `已保存 ${formatDateTime(reflection.updatedAt)}`;
}

function addStagePlan(event) {
  event.preventDefault();
  const title = els.planTitle.value.trim();
  if (!title) {
    showNotice("先写下主要任务名称。");
    return;
  }
  const plan = {
    id: makeId(),
    title,
    overallGoal: $("#planCreateGoal").value.trim(),
    route: "",
    notes: "",
    status: "active",
    progress: 0,
    startDate: todayKey(),
    dueDate: "",
    milestones: [],
    updatedAt: new Date().toISOString()
  };
  state.stagePlans.unshift(plan);
  els.planTitle.value = "";
  saveState();
  showPlanDetail(plan.id);
}

function showPlanList() {
  planScreen = "list";
  activePlanId = "";
  renderPlans();
}

function showPlanCreate() {
  planScreen = "create";
  activePlanId = "";
  els.planCreateForm.reset();
  renderPlans();
  window.setTimeout(() => els.planTitle.focus(), 0);
}

function setPlanEditing(editing) {
  els.planFields.hidden = !editing;
  els.editPlan.setAttribute("aria-expanded", String(editing));
  els.editPlan.textContent = editing ? "完成编辑" : "编辑计划";
}

function showPlanDetail(planId) {
  setPlanEditing(false);
  els.milestoneForm.reset();
  setStageFormOpen(false);
  activePlanId = planId;
  planScreen = "detail";
  renderPlans();
  els.planDetail.querySelector(".plan-scroll").scrollTop = 0;
}

function setStageFormOpen(open) {
  els.milestoneForm.hidden = !open;
  const button = $("#showStageForm");
  button.setAttribute("aria-expanded", String(open));
  button.textContent = open ? "收起输入框" : "＋ 添加阶段";
}

function getActivePlan() {
  return state.stagePlans.find((item) => item.id === activePlanId) || null;
}

function saveActivePlanDetails() {
  const plan = getActivePlan();
  if (!plan) return;
  plan.title = els.planDetailTitle.value.trim() || "未命名主要任务";
  plan.overallGoal = els.planDetailGoal.value.trim();
  plan.status = els.planDetailStatus.value;
  plan.startDate = els.planStartDate.value;
  plan.dueDate = els.planDueDate.value;
  plan.updatedAt = new Date().toISOString();
  saveState();
  renderPlanOverview(plan);
}

function addMilestone(event) {
  event.preventDefault();
  const plan = getActivePlan();
  const title = els.milestoneInput.value.trim();
  if (!plan || !title) return;
  const milestone = { id: makeId(), title, done: false, startDate: "", dueDate: "", notes: "", createdAt: new Date().toISOString() };
  plan.milestones.push(milestone);
  els.milestoneInput.value = "";
  setStageFormOpen(false);
  if (plan.status === "done") plan.status = "active";
  syncPlanProgressFromMilestones(plan);
  plan.updatedAt = new Date().toISOString();
  saveState();
  renderPlans();
  window.requestAnimationFrame(() => {
    const summary = els.milestoneList.lastElementChild?.querySelector("summary");
    summary?.focus({ preventScroll: true });
    summary?.scrollIntoView({ block: "nearest" });
  });
}

function toggleMilestone(planId, milestoneId) {
  const plan = state.stagePlans.find((item) => item.id === planId);
  if (!plan) return;
  const milestone = plan.milestones.find((item) => item.id === milestoneId);
  if (!milestone) return;
  milestone.done = !milestone.done;
  syncPlanProgressFromMilestones(plan);
  plan.updatedAt = new Date().toISOString();
  saveState();
  renderPlans();
}

function deleteMilestone(planId, milestoneId) {
  const plan = state.stagePlans.find((item) => item.id === planId);
  if (!plan) return;
  plan.milestones = plan.milestones.filter((item) => item.id !== milestoneId);
  syncPlanProgressFromMilestones(plan);
  plan.updatedAt = new Date().toISOString();
  saveState();
  renderPlans();
}

function formatPlanDates(item) {
  if (item.startDate && item.dueDate) return `${item.startDate} 至 ${item.dueDate}`;
  if (item.startDate) return `${item.startDate} 开始`;
  if (item.dueDate) return `${item.dueDate} 截止`;
  return "";
}

function normalizeDateInput(value) {
  const text = String(value || "").trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(text) ? text : "";
}

function syncPlanProgressFromMilestones(plan) {
  if (!plan.milestones.length) {
    plan.progress = 0;
    if (plan.status === "done") plan.status = "active";
    return;
  }
  const doneCount = plan.milestones.filter((item) => item.done).length;
  plan.progress = Math.round((doneCount / plan.milestones.length) * 100);
  if (doneCount === plan.milestones.length) plan.status = "done";
  else if (plan.status === "done") plan.status = "active";
}

function deleteActivePlan() {
  const plan = getActivePlan();
  if (!plan) return;
  state.stagePlans = state.stagePlans.filter((item) => item.id !== plan.id);
  planScreen = "list";
  activePlanId = "";
  saveState();
  renderPlans();
}

async function exportHistory() {
  const used = new Set();
  const rows = [["日期", "任务", "标签", "计划分钟", "实际分钟", "完成时间", "专注段", "今日心情评分", "回顾标题", "回顾内容", "回顾更新时间"]];
  state.history.forEach((item) => {
    const day = getLocalDayKey(item.completedAt);
    const reflection = state.reflections[day] ? migrateReflection(state.reflections[day], day) : null;
    if (reflection?.title || reflection?.content || reflection?.moodScore) used.add(day);
    rows.push([
      day,
      item.title,
      item.tag || "",
      item.minutes,
      Math.round(getTaskDaySeconds(item, day) / 60),
      item.completedAt || "",
      formatSessionsForDay(item.sessions, day),
      reflection?.moodScore || "",
      reflection?.title || "",
      reflection?.content || "",
      reflection?.updatedAt || ""
    ]);
  });
  Object.entries(state.reflections).sort(([a], [b]) => b.localeCompare(a)).forEach(([day, raw]) => {
    const reflection = migrateReflection(raw, day);
    if (!used.has(day) && (reflection.title || reflection.content || reflection.moodScore)) {
      rows.push([day, "仅回顾", "", "", "", reflection.updatedAt || "", "", reflection.moodScore || "", reflection.title, reflection.content, reflection.updatedAt || ""]);
    }
  });
  const csv = `\ufeff${rows.map((row) => row.map(csvCell).join(",")).join("\n")}`;
  const filename = `青萍历史任务-${todayKey()}.csv`;
  if (desktopBridge?.exportCsv) {
    try {
      await desktopBridge.exportCsv(filename, csv);
    } catch (error) {
      console.warn("Qingping CSV export failed:", error);
      showNotice("无法保存历史任务，请检查保存位置后重试。");
    }
    return;
  }
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

async function chooseBackgroundImage() {
  if (!desktopBridge?.chooseBackgroundImage) {
    showNotice("桌面版支持选择本地背景图片。");
    return;
  }
  const filePath = await desktopBridge.chooseBackgroundImage();
  if (!filePath) return;
  state.settings.backgroundMode = "image";
  state.settings.backgroundPreset = "image";
  state.settings.backgroundImagePath = filePath;
  applySettings();
  renderSettings();
  saveState();
}

async function chooseBubbleImage() {
  if (!desktopBridge?.chooseBubbleImage) {
    showNotice("桌面版支持选择本地气泡图片。");
    return;
  }
  const filePath = await desktopBridge.chooseBubbleImage();
  if (!filePath) return;
  state.settings.bubbleImageMode = "image";
  state.settings.bubbleImagePath = filePath;
  applySettings();
  renderSettings();
  saveState();
}
function updateSettings() {
  state.settings.theme = els.themeSelect.value;
  state.settings.backgroundPreset = els.backgroundPreset.value === "image" ? state.settings.backgroundPreset : els.backgroundPreset.value;
  state.settings.backgroundMode = els.backgroundPreset.value === "image" ? (state.settings.backgroundImagePath ? "image" : "preset") : "preset";
  state.settings.showBubbleTimer = els.showBubbleTimer.checked;
  state.settings.autoStart = els.autoStart.checked;
  state.settings.bubbleOpacity = transparencyToOpacity(els.bubbleOpacity.value, BUBBLE_OPACITY_RANGE);
  state.settings.bubbleSize = clamp(Number(els.bubbleSize.value || 84), BUBBLE_SIZE_RANGE.min, BUBBLE_SIZE_RANGE.max);
  state.settings.bubbleImageMode = BUBBLE_IMAGE_MODES.includes(els.bubbleImageMode.value) ? els.bubbleImageMode.value : "watercolor";
  state.settings.panelOpacity = transparencyToOpacity(els.panelOpacity.value, PANEL_OPACITY_RANGE);
  state.settings.soundPreset = REST_SOUND_PRESETS.includes(els.restSound.value) ? els.restSound.value : "chime";
  state.settings.restTimerEnabled = els.restTimerEnabled.checked;
  state.settings.restMinutes = clamp(Number(els.restMinutes.value || 5), 1, 60);
  applySettings();
  saveState();
  renderBubble();
  desktopBridge?.setBubbleSize?.(state.settings.bubbleSize).catch(() => {});
  desktopBridge?.setAutoStart?.(state.settings.autoStart).catch(() => {});
}

function applySettings() {
  const theme = THEMES[state.settings.theme] || THEMES.green;
  const alpha = clamp(state.settings.bubbleOpacity, BUBBLE_OPACITY_RANGE.min, BUBBLE_OPACITY_RANGE.max) / 100;
  const panelAlpha = clamp(state.settings.panelOpacity, PANEL_OPACITY_RANGE.min, PANEL_OPACITY_RANGE.max) / 100;
  const bubbleSize = clamp(Number(state.settings.bubbleSize || 84), BUBBLE_SIZE_RANGE.min, BUBBLE_SIZE_RANGE.max);
  const bubbleImagePath = state.settings.bubbleImageMode === "image" ? state.settings.bubbleImagePath : "";
  document.documentElement.style.setProperty("--green", theme.green);
  document.documentElement.style.setProperty("--green-dark", theme.greenDark);
  document.documentElement.style.setProperty("--green-soft", theme.greenSoft);
  document.documentElement.style.setProperty("--panel", theme.panel);
  document.documentElement.style.setProperty("--theme-wash", theme.wash);
  document.documentElement.style.setProperty("--accent", theme.accent);
  document.documentElement.style.setProperty("--bubble-alpha", String(alpha));
  document.documentElement.style.setProperty("--bubble-hover-alpha", String(clamp(alpha + 0.08, 0.45, 0.98)));
  document.documentElement.style.setProperty("--bubble-border-alpha", String(clamp(alpha * 0.9, 0.32, 0.86)));
  document.documentElement.style.setProperty("--bubble-content-alpha", String(clamp(alpha + 0.12, 0.52, 1)));
  document.documentElement.style.setProperty("--bubble-size", `${bubbleSize}px`);
  document.documentElement.style.setProperty("--bubble-icon-size", `${Math.round(bubbleSize * 0.74)}px`);
  document.documentElement.style.setProperty("--panel-alpha", String(panelAlpha));
  document.documentElement.style.setProperty("--panel-card-alpha", String(clamp(panelAlpha - 0.2, 0.38, 0.9)));
  document.documentElement.style.setProperty("--panel-bg-strong", String(clamp(panelAlpha - 0.1, 0.42, 0.96)));
  document.documentElement.style.setProperty("--panel-bg-soft", String(clamp(panelAlpha - 0.22, 0.3, 0.9)));
  document.documentElement.style.setProperty("--panel-wash-alpha", String(clamp((panelAlpha - 0.54) * 0.72, 0.08, 0.3)));
  document.documentElement.style.setProperty("--panel-border-alpha", String(clamp(panelAlpha - 0.08, 0.42, 0.92)));
  document.documentElement.style.setProperty("--panel-shadow-alpha", String(clamp((1 - panelAlpha) * 0.42, 0.02, 0.14)));
  document.body.dataset.theme = state.settings.theme;
  document.body.dataset.bubbleImage = state.settings.bubbleImageMode || "watercolor";
  const backgroundPath = state.settings.backgroundMode === "image" ? state.settings.backgroundImagePath : "";
  applyCustomImages(backgroundPath, bubbleImagePath, panelAlpha);
  desktopBridge?.setBubbleSize?.(bubbleSize).catch(() => {});
}

async function applyCustomImages(backgroundPath, bubblePath, panelAlpha) {
  const revision = ++imageSettingsRevision;
  const resolveImage = async (path) => path ? desktopBridge?.imageUrl?.(path) ?? cssUrl(path) : "";
  const [background, bubble] = await Promise.all([
    resolveImage(backgroundPath).catch(() => ""),
    resolveImage(bubblePath).catch(() => "")
  ]);
  if (revision !== imageSettingsRevision) return;
  const style = document.documentElement.style;
  const preset = BACKGROUNDS[state.settings.backgroundPreset] || BACKGROUNDS.dew;
  style.setProperty("--bubble-icon-image", bubble ? `url("${bubble}")` : 'url("assets/qingping-bubble-icon.png")');
  style.setProperty("--custom-bg-image", background ? `url("${background}")` : "none");
  style.setProperty("--panel-bg", background ? `linear-gradient(rgba(255,255,255,${clamp(panelAlpha - 0.28, 0.32, 0.7)}), rgba(255,255,255,${clamp(panelAlpha - 0.18, 0.42, 0.8)})), url("${background}") center/cover` : preset.wash);
}

function showNotice(message, undo) {
  const undoButton = $("#noticeUndo");
  $("#noticeText").textContent = message;
  undoButton.hidden = !undo;
  undoButton.onclick = undo || null;
  els.notice.hidden = false;
  window.clearTimeout(showNotice.timer);
  showNotice.timer = window.setTimeout(() => {
    els.notice.hidden = true;
    undoButton.onclick = null;
  }, undo ? 10000 : 3200);
}

function showRestToast() {
  void playRestSound();
  document.body.classList.add("is-resting");
  restToastOffset = { x: 0, y: 0 };
  applyRestToastOffset();
  els.restToast.hidden = false;
  els.restToast.classList.remove("is-leaving");
  window.clearTimeout(showRestToast.timer);
  window.clearTimeout(hideRestToast.timer);
  stopRestTimer();
  restFinished = false;
  restRemainingSeconds = state.settings.restTimerEnabled ? clamp(Number(state.settings.restMinutes || 5), 1, 60) * 60 : 0;
  els.restMessage.textContent = "起身喝口水，看一眼远处，再把心轻轻放回来。";
  renderRestCountdown();
  if (restRemainingSeconds > 0) {
    restTimerId = window.setInterval(() => {
      restRemainingSeconds = Math.max(0, restRemainingSeconds - 1);
      if (restRemainingSeconds === 0) {
        stopRestTimer();
        restFinished = true;
        els.restMessage.textContent = "休息好了，等风停一停，再继续向前。";
        showRestToast.timer = window.setTimeout(hideRestToast, 5200);
      }
      renderRestCountdown();
    }, 1000);
  } else {
    showRestToast.timer = window.setTimeout(hideRestToast, 6500);
  }
}

function hideRestToast() {
  stopRestTimer();
  document.body.classList.remove("is-resting");
  renderBubble();
  els.restToast.classList.add("is-leaving");
  window.clearTimeout(showRestToast.timer);
  window.clearTimeout(hideRestToast.timer);
  hideRestToast.timer = window.setTimeout(() => {
    els.restToast.hidden = true;
    els.restToast.classList.remove("is-leaving");
  }, 220);
}

function stopRestTimer() {
  if (restTimerId) window.clearInterval(restTimerId);
  restTimerId = 0;
}

function renderRestCountdown() {
  els.restCountdown.hidden = restRemainingSeconds === 0;
  els.restCountdown.textContent = restRemainingSeconds > 0 ? `休息 ${formatSeconds(restRemainingSeconds)}` : "";
  renderBubble();
}

function primeAudioContext() {
  void ensureAudioContext();
}

async function ensureAudioContext() {
  const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextCtor) return null;
  try {
    if (!audioContext || audioContext.state === "closed") {
      audioContext = new AudioContextCtor({ latencyHint: "interactive" });
      setupAudioGraph(audioContext);
    }
    if (audioContext.state === "suspended") await audioContext.resume();
    return audioContext.state === "running" ? audioContext : null;
  } catch (error) {
    console.warn("Failed to prepare Qingping audio:", error);
    return null;
  }
}

async function previewRestSound() {
  if (state.settings.soundPreset === "none") {
    showNotice("结束音效已设为静音。");
    return;
  }
  const played = await playRestSound(state.settings.soundPreset);
  if (!played) showNotice("暂时无法播放声音，请检查系统音量后再试。");
}

async function playRestSound(preset = state.settings.soundPreset) {
  if (preset === "none") return false;
  const context = await ensureAudioContext();
  if (!context) return false;
  try {
    const now = context.currentTime + 0.04;
    if (preset === "dew") {
      playDrop(520, 760, now, 0.3, 0.052);
      playDrop(620, 880, now + 0.28, 0.34, 0.042);
      playBellNote(523.25, now + 0.52, 1.12, 0.032, 0.28);
      return true;
    }
    if (preset === "wind") {
      playPadNote(261.63, now, 2.2, 0.023);
      playPadNote(329.63, now + 0.08, 2.16, 0.019);
      playPadNote(392, now + 0.16, 2.08, 0.016);
      return true;
    }
    playBellNote(392, now, 1.38, 0.064, 0.24);
    playBellNote(587.33, now + 0.2, 1.46, 0.05, 0.3);
    playBellNote(880, now + 0.44, 1.54, 0.034, 0.34);
    return true;
  } catch (error) {
    console.warn("Failed to play Qingping rest sound:", error);
    return false;
  }
}

function setupAudioGraph(context) {
  audioMaster = context.createGain();
  audioMaster.gain.value = 0.72;
  const compressor = context.createDynamicsCompressor();
  compressor.threshold.value = -20;
  compressor.knee.value = 18;
  compressor.ratio.value = 3;
  compressor.attack.value = 0.012;
  compressor.release.value = 0.32;
  audioMaster.connect(compressor);
  compressor.connect(context.destination);

  const impulseLength = Math.floor(context.sampleRate * 1.35);
  const impulse = context.createBuffer(2, impulseLength, context.sampleRate);
  for (let channel = 0; channel < impulse.numberOfChannels; channel += 1) {
    const samples = impulse.getChannelData(channel);
    for (let index = 0; index < impulseLength; index += 1) {
      const envelope = (1 - index / impulseLength) ** 2.8;
      samples[index] = (Math.random() * 2 - 1) * envelope;
    }
  }
  audioReverb = context.createConvolver();
  audioReverb.buffer = impulse;
  audioWet = context.createGain();
  audioWet.gain.value = 0.2;
  audioReverb.connect(audioWet);
  audioWet.connect(audioMaster);
}

function connectAudioVoice(node, wet = 0.2) {
  node.connect(audioMaster);
  if (audioReverb && wet > 0) {
    const send = audioContext.createGain();
    send.gain.value = wet;
    node.connect(send);
    send.connect(audioReverb);
  }
}

function playBellNote(frequency, startAt, duration, volume, wet = 0.24) {
  const partials = [
    { ratio: 1, level: 1, detune: -1.5 },
    { ratio: 2.01, level: 0.15, detune: 1 },
    { ratio: 3.92, level: 0.045, detune: 2.5 }
  ];
  partials.forEach((partial) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency * partial.ratio, startAt);
    oscillator.detune.setValueAtTime(partial.detune, startAt);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume * partial.level, startAt + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    oscillator.connect(gain);
    connectAudioVoice(gain, wet);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.04);
  });
}

function playDrop(fromFrequency, toFrequency, startAt, duration, volume) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(fromFrequency, startAt);
  oscillator.frequency.exponentialRampToValueAtTime(toFrequency, startAt + duration * 0.46);
  oscillator.frequency.exponentialRampToValueAtTime(toFrequency * 0.92, startAt + duration);
  filter.type = "lowpass";
  filter.frequency.value = 1800;
  filter.Q.value = 0.7;
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  oscillator.connect(filter);
  filter.connect(gain);
  connectAudioVoice(gain, 0.34);
  oscillator.start(startAt);
  oscillator.stop(startAt + duration + 0.04);
}

function playPadNote(frequency, startAt, duration, volume) {
  const oscillator = audioContext.createOscillator();
  const overtone = audioContext.createOscillator();
  const filter = audioContext.createBiquadFilter();
  const gain = audioContext.createGain();
  const overtoneGain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  overtone.type = "sine";
  overtone.frequency.value = frequency * 2;
  overtone.detune.value = 3;
  overtoneGain.gain.value = 0.08;
  filter.type = "lowpass";
  filter.frequency.value = 820;
  filter.Q.value = 0.45;
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.22);
  gain.gain.setValueAtTime(volume, startAt + duration * 0.55);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  oscillator.connect(filter);
  overtone.connect(overtoneGain);
  overtoneGain.connect(filter);
  filter.connect(gain);
  connectAudioVoice(gain, 0.4);
  oscillator.start(startAt);
  overtone.start(startAt);
  oscillator.stop(startAt + duration + 0.05);
  overtone.stop(startAt + duration + 0.05);
}

function onBubblePointerDown(event) {
  if (event.button !== 0 || !event.isPrimary) return;
  const point = readPointerScreenPoint(event);
  if (!point) return;
  bubblePointer = { id: event.pointerId, startX: point.x, startY: point.y };
  bubbleMoved = false;
  els.bubble.setPointerCapture(event.pointerId);
  els.bubble.classList.add("is-dragging");
  desktopBridge?.beginWindowDrag?.(point.x, point.y);
}

function onRestToastPointerDown(event) {
  if (event.button !== 0 || !event.isPrimary || event.target.closest("button")) return;
  event.preventDefault();
  startRestToastDrag(event);
}

function onBubblePointerMove(event) {
  if (!bubblePointer || event.pointerId !== bubblePointer.id) return;
  const point = readPointerScreenPoint(event);
  if (!point) return;
  if (!bubbleMoved && Math.hypot(point.x - bubblePointer.startX, point.y - bubblePointer.startY) > 4) {
    window.clearTimeout(bubbleClickTimer);
    lastBubbleClick = 0;
    bubbleMoved = true;
  }
  if (!bubbleMoved || !desktopBridge?.dragWindowTo) return;
  pendingDragPoint = point;
  if (!dragFrame) {
    dragFrame = window.requestAnimationFrame(() => {
      dragFrame = 0;
      const nextPoint = pendingDragPoint;
      pendingDragPoint = null;
      if (nextPoint) desktopBridge.dragWindowTo(nextPoint.x, nextPoint.y);
    });
  }
}

function onRestToastPointerMove(event) {
  if (!restToastPointer || event.pointerId !== restToastPointer.id) return;
  const dx = event.clientX - restToastPointer.startX;
  const dy = event.clientY - restToastPointer.startY;
  const limits = getRestToastDragLimits();
  restToastOffset = {
    x: clamp(restToastPointer.originX + dx, limits.minX, limits.maxX),
    y: clamp(restToastPointer.originY + dy, limits.minY, limits.maxY)
  };
  applyRestToastOffset();
}

function onBubblePointerUp(event) {
  if (!bubblePointer || event.pointerId !== bubblePointer.id) return;
  onBubblePointerCancel(event);
  if (bubbleMoved) return;
  if (document.body.classList.contains("is-resting")) {
    window.clearTimeout(bubbleClickTimer);
    lastBubbleClick = 0;
    void setAppWindowMode("panel");
    return;
  }
  const now = Date.now();
  if (now - lastBubbleClick < 320) {
    window.clearTimeout(bubbleClickTimer);
    toggleTimer();
  } else {
    bubbleClickTimer = window.setTimeout(togglePanel, 320);
  }
  lastBubbleClick = now;
}

function onBubblePointerCancel(event) {
  if (!bubblePointer || event.pointerId !== bubblePointer.id) return;
  if (els.bubble.hasPointerCapture(event.pointerId)) els.bubble.releasePointerCapture(event.pointerId);
  finishBubbleDrag(event.type === "pointerup" && bubbleMoved);
  bubblePointer = null;
}

function onRestToastPointerUp(event) {
  if (!restToastPointer || event.pointerId !== restToastPointer.id) return;
  if (els.restToast.hasPointerCapture(event.pointerId)) els.restToast.releasePointerCapture(event.pointerId);
  els.restToast.classList.remove("is-dragging");
  restToastPointer = null;
}

function startRestToastDrag(event) {
  restToastPointer = {
    id: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    originX: restToastOffset.x,
    originY: restToastOffset.y
  };
  els.restToast.setPointerCapture(event.pointerId);
  els.restToast.classList.add("is-dragging");
}

function getRestToastDragLimits() {
  const rect = els.restToast.getBoundingClientRect();
  const margin = 10;
  const baseLeft = (window.innerWidth - rect.width) / 2;
  const baseTop = window.innerHeight - rect.height - 18;
  const minX = margin - baseLeft;
  const maxX = window.innerWidth - margin - rect.width - baseLeft;
  const minY = margin - baseTop;
  const maxY = window.innerHeight - margin - rect.height - baseTop;
  return {
    minX: Math.min(minX, maxX),
    maxX: Math.max(minX, maxX),
    minY: Math.min(minY, maxY),
    maxY: Math.max(minY, maxY)
  };
}

function applyRestToastOffset() {
  els.restToast.style.setProperty("--rest-toast-x", `${restToastOffset.x}px`);
  els.restToast.style.setProperty("--rest-toast-y", `${restToastOffset.y}px`);
}

function finishBubbleDrag(drop) {
  els.bubble.classList.remove("is-dragging");
  if (dragFrame) window.cancelAnimationFrame(dragFrame);
  dragFrame = 0;
  if (pendingDragPoint && desktopBridge?.dragWindowTo) desktopBridge.dragWindowTo(pendingDragPoint.x, pendingDragPoint.y);
  pendingDragPoint = null;
  desktopBridge?.endWindowDrag?.(drop);
}

function readPointerScreenPoint(event) {
  if (!Number.isFinite(event?.screenX) || !Number.isFinite(event?.screenY)) return null;
  return { x: event.screenX, y: event.screenY };
}

function onResizePointerDown(event) {
  event.currentTarget.setPointerCapture(event.pointerId);
  const point = readPointerScreenPoint(event);
  if (point) desktopBridge?.beginWindowResize?.(event.currentTarget.dataset.edge, point.x, point.y);
}

function onResizePointerMove(event) {
  if (!event.currentTarget.hasPointerCapture(event.pointerId) || !desktopBridge?.resizeWindowTo) return;
  const point = readPointerScreenPoint(event);
  if (!point) return;
  pendingResizePoint = point;
  if (!resizeFrame) {
    resizeFrame = window.requestAnimationFrame(() => {
      resizeFrame = 0;
      const nextPoint = pendingResizePoint;
      pendingResizePoint = null;
      if (nextPoint) desktopBridge.resizeWindowTo(nextPoint.x, nextPoint.y);
    });
  }
}

function onResizePointerUp(event) {
  if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
  resizeFrame = 0;
  if (pendingResizePoint && desktopBridge?.resizeWindowTo) desktopBridge.resizeWindowTo(pendingResizePoint.x, pendingResizePoint.y);
  pendingResizePoint = null;
  desktopBridge?.endWindowResize?.();
}

function togglePanel() {
  setAppWindowMode(currentWindowMode === "panel" ? "bubble" : "panel");
}

function getTodayOpenTasks(day = todayKey()) {
  return state.tasks.filter((task) => isTodayOpenTask(task, day));
}

function isTodayOpenTask(task, day = todayKey()) {
  return Boolean(task) && isSameDay(task.createdAt, day);
}

function getCurrentTask() {
  const task = state.tasks.find((item) => item.id === state.timer.taskId) || null;
  return isTodayOpenTask(task) ? task : null;
}

function getTimerProgress() {
  if (state.timer.mode === "countup") {
    return state.timer.totalSeconds > 0 ? state.timer.seconds / state.timer.totalSeconds : 0;
  }
  return state.timer.totalSeconds > 0 ? 1 - state.timer.seconds / state.timer.totalSeconds : 0;
}

function getTodayCompletedTasks() {
  const key = todayKey();
  return state.history.filter((task) => getLocalDayKey(task.completedAt) === key);
}

function getTodayFocusSeconds(key = todayKey()) {
  const taskSeconds = state.tasks.reduce((sum, task) => sum + getTaskDaySeconds(task, key), 0);
  const historySeconds = state.history.reduce((sum, task) => sum + getTaskDaySeconds(task, key), 0);
  return taskSeconds + historySeconds;
}

function getTodayReviewDistribution() {
  const day = todayKey();
  const bucket = new Map();
  [...state.tasks, ...state.history].forEach((task) => {
    const seconds = getTaskDaySeconds(task, day);
    if (!seconds) return;
    const key = getReviewTaskKey(task);
    const entry = bucket.get(key) || {
      title: task.title || "未命名任务",
      tag: task.tag || "未分类",
      seconds: 0,
      sessions: 0
    };
    entry.seconds += seconds;
    entry.sessions += countTaskSessionsForDay(task, day);
    bucket.set(key, entry);
  });
  return [...bucket.values()].sort((a, b) => b.seconds - a.seconds);
}

function getReviewTaskKey(task) {
  const title = String(task?.title || "未命名任务").trim().replace(/\s+/g, " ").toLowerCase();
  const tag = String(task?.tag || "未分类").trim().replace(/\s+/g, " ").toLowerCase();
  return `${title}::${tag}`;
}

function countTaskSessionsForDay(task, day) {
  return (task?.sessions || []).filter((session) => isSameDay(session.endedAt, day)).length;
}

function getReviewBalance(items, topShare) {
  if (!items.length) return "未开始";
  if (items.length === 1) return "单线推进";
  if (topShare >= 0.72) return "主线清晰";
  if (topShare <= 0.42) return "分布均衡";
  return "节奏稳定";
}

function getReviewInsight(items, total, topShare) {
  if (!items.length || !total) return "开始一段专注后，这里会记录今天的时间分布。";
  if (items.length === 1) return "今日专注集中在一项任务。";
  if (topShare >= 0.72) return "今日专注明显集中。";
  if (topShare <= 0.42) return "今日专注分布较均衡。";
  return "今日专注节奏较稳定。";
}

function getTaskDaySeconds(task, day) {
  const daily = task?.dailySeconds && typeof task.dailySeconds === "object" ? Number(task.dailySeconds[day] || 0) : 0;
  if (daily > 0) return daily;
  return (task?.sessions || []).reduce((sum, session) => {
    return isSameDay(session.endedAt, day) ? sum + (Number(session.seconds) || 0) : sum;
  }, 0);
}

function makeTask(title, minutes = DEFAULT_FOCUS_MINUTES, tag = "") {
  return { id: makeId(), title, minutes, tag, actualSeconds: 0, dailySeconds: {}, sessions: [], createdAt: new Date().toISOString() };
}

function migrateTask(task = {}) {
  const sessions = Array.isArray(task.sessions) ? task.sessions.map(migrateSession) : [];
  return {
    id: task.id || makeId(),
    title: task.title || "未命名任务",
    minutes: clamp(Number(task.minutes || task.duration || DEFAULT_FOCUS_MINUTES), 1, 240),
    tag: task.tag || "",
    actualSeconds: Number(task.actualSeconds || 0),
    dailySeconds: migrateDailySeconds(task.dailySeconds, sessions),
    sessions,
    createdAt: task.createdAt || new Date().toISOString()
  };
}

function migrateHistoryItem(task = {}) {
  return { ...migrateTask(task), completedAt: task.completedAt || new Date().toISOString() };
}

function migrateSession(session = {}) {
  const endedAt = session.endedAt || new Date().toISOString();
  const seconds = Math.max(0, Number(session.seconds || 0));
  return {
    seconds,
    mode: ["countdown", "countup"].includes(session.mode) ? session.mode : "countdown",
    startedAt: session.startedAt || "",
    endedAt
  };
}

function migrateDailySeconds(dailySeconds, sessions = []) {
  const result = {};
  if (dailySeconds && typeof dailySeconds === "object") {
    Object.entries(dailySeconds).forEach(([day, seconds]) => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(day)) result[day] = Math.max(0, Number(seconds || 0));
    });
  }
  sessions.forEach((session) => {
    const day = getLocalDayKey(session.endedAt);
    if (!result[day]) result[day] = Math.max(0, Number(session.seconds || 0));
  });
  return result;
}

function migrateTimer(timer = {}) {
  const mode = ["countdown", "countup"].includes(timer.mode) ? timer.mode : "countdown";
  const seconds = Number(timer.seconds);
  const totalSeconds = Number(timer.totalSeconds);
  return {
    taskId: timer.taskId || "",
    mode,
    seconds: Math.max(0, Number.isFinite(seconds) ? seconds : (mode === "countup" ? 0 : DEFAULT_FOCUS_SECONDS)),
    totalSeconds: Math.max(1, Number.isFinite(totalSeconds) && totalSeconds > 0 ? totalSeconds : DEFAULT_FOCUS_SECONDS),
    running: false,
    queue: Array.isArray(timer.queue) ? timer.queue.map((value) => Math.max(60, Number(value || 0))).filter(Boolean) : []
  };
}

function migrateReflections(reflections) {
  return Object.entries(reflections || {}).reduce((result, [key, value]) => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(key)) result[key] = migrateReflection(value, key);
    return result;
  }, {});
}

function migrateReflection(value, key = todayKey()) {
  if (typeof value === "string") return { title: `${key} 回顾`, content: value, moodScore: 0, updatedAt: "" };
  const content = String(value?.content || value?.markdown || value?.body || "");
  const score = Number(value?.moodScore || 0) || MOOD_MAP[value?.mood] || 0;
  return { title: String(value?.title || ""), content, moodScore: clamp(score, 0, 5), updatedAt: value?.updatedAt || "" };
}

function migrateStagePlans(plans) {
  if (!Array.isArray(plans)) return [];
  return plans.map((plan) => ({
    id: plan.id || makeId(),
    title: String(plan.title || "未命名阶段计划"),
    overallGoal: String(plan.overallGoal || plan.goal || ""),
    route: String(plan.route || ""),
    notes: String(plan.notes || ""),
    status: PLAN_STATUS[plan.status] ? plan.status : "active",
    progress: clamp(Number(plan.progress || 0), 0, 100),
    startDate: /^\d{4}-\d{2}-\d{2}$/.test(plan.startDate || "") ? plan.startDate : "",
    dueDate: /^\d{4}-\d{2}-\d{2}$/.test(plan.dueDate || "") ? plan.dueDate : "",
    milestones: migrateMilestones(plan.milestones, plan.goal),
    updatedAt: plan.updatedAt || new Date().toISOString()
  })).slice(0, 30);
}

function migrateMilestones(milestones, legacyGoal = "") {
  if (Array.isArray(milestones)) {
    return milestones.map((item) => ({
      id: item.id || makeId(),
      title: String(item.title || item.goal || "未命名阶段目标"),
      done: Boolean(item.done),
      startDate: normalizeDateInput(item.startDate),
      dueDate: normalizeDateInput(item.dueDate),
      notes: String(item.notes || item.note || ""),
      createdAt: item.createdAt || new Date().toISOString()
    })).slice(0, 40);
  }
  const goal = String(legacyGoal || "").trim();
  return goal ? [{ id: makeId(), title: goal, done: false, startDate: "", dueDate: "", notes: "", createdAt: new Date().toISOString() }] : [];
}

function migrateSettings(settings = {}) {
  const theme = settings.theme === "lotus" ? "violet" : settings.theme;
  const hasImage = Boolean(settings.backgroundImagePath);
  const wantsImage = settings.backgroundMode === "image" || settings.backgroundPreset === "image";
  const savedPreset = BACKGROUNDS[settings.backgroundPreset] ? settings.backgroundPreset : "dew";
  const activeView = normalizeViewName(settings.activeView || "today");
  const reviewChartMode = settings.reviewChartMode === "bars" ? "ripple" : (REVIEW_CHART_MODES.includes(settings.reviewChartMode) ? settings.reviewChartMode : "ring");
  const bubbleImageMode = BUBBLE_IMAGE_MODES.includes(settings.bubbleImageMode) ? settings.bubbleImageMode : "watercolor";
  const bubbleImagePath = settings.bubbleImagePath || "";
  const savedTags = Array.isArray(settings.tags) ? settings.tags : [];
  const removedDefaultTags = DEFAULT_TAGS.filter((tag) =>
    Array.isArray(settings.removedDefaultTags) && settings.removedDefaultTags.includes(tag) && !savedTags.includes(tag));
  return {
    ...settings,
    activeView: ["today", "focus", "knowledge", "plan"].includes(activeView) ? activeView : "today",
    theme: THEMES[theme] ? theme : "green",
    tags: [...new Set([...savedTags, ...DEFAULT_TAGS.filter((tag) => !removedDefaultTags.includes(tag))])]
      .filter((tag) => typeof tag === "string" && tag && tag !== "__custom"),
    removedDefaultTags,
    panelPinned: settings.panelPinned !== false,
    showBubbleTimer: settings.showBubbleTimer !== false,
    soundPreset: REST_SOUND_PRESETS.includes(settings.soundPreset) ? settings.soundPreset : "chime",
    restTimerEnabled: settings.restTimerEnabled !== false,
    restMinutes: clamp(Number(settings.restMinutes || 5), 1, 60),
    reviewChartMode,
    bubbleOpacity: clamp(Number(settings.bubbleOpacity || 70), BUBBLE_OPACITY_RANGE.min, BUBBLE_OPACITY_RANGE.max),
    bubbleSize: clamp(Number(settings.bubbleSize || 84), BUBBLE_SIZE_RANGE.min, BUBBLE_SIZE_RANGE.max),
    bubbleImageMode: bubbleImageMode === "image" && !bubbleImagePath ? "watercolor" : bubbleImageMode,
    bubbleImagePath,
    panelOpacity: clamp(Number(settings.panelOpacity || 92), PANEL_OPACITY_RANGE.min, PANEL_OPACITY_RANGE.max),
    backgroundMode: wantsImage && hasImage ? "image" : "preset",
    backgroundPreset: wantsImage && hasImage ? "image" : savedPreset,
    backgroundImagePath: settings.backgroundImagePath || "",
    panelBlur: clamp(Number(settings.panelBlur || 18), 8, 30)
  };
}

function opacityToTransparency(value, range) {
  return 100 - clamp(Number(value || range.max), range.min, range.max);
}

function transparencyToOpacity(value, range) {
  return clamp(100 - Number(value || 0), range.min, range.max);
}

function addKnownTag(tag) {
  const clean = String(tag || "").trim();
  if (!clean || clean === "__custom" || state.settings.tags.includes(clean)) return;
  state.settings.removedDefaultTags = state.settings.removedDefaultTags.filter((removed) => removed !== clean);
  state.settings.tags.unshift(clean);
}

function fillTagOptions(select, selected = "") {
  select.options.length = 0;
  const tags = new Set(state.settings.tags);
  tags.add(selected);
  tags.forEach((tag) => select.appendChild(new Option(tag || "未分类", tag, tag === selected, tag === selected)));
}

function parseTimeInput(value) {
  const text = String(value || "").trim();
  if (!text) return 0;
  if (/^\d+$/.test(text)) return clamp(Number(text), 1, 240) * 60;
  const parts = text.split(":").map(Number);
  if (parts.some((part) => !Number.isFinite(part) || part < 0)) return 0;
  if (parts.length === 2) return clamp(parts[0] * 60 + parts[1], 1, 86400);
  if (parts.length === 3) return clamp(parts[0] * 3600 + parts[1] * 60 + parts[2], 1, 86400);
  return 0;
}

function formatSeconds(total) {
  const seconds = Math.max(0, Math.floor(total));
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function formatBubbleTime(total) {
  const seconds = Math.max(0, Math.floor(total));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}` : `${String(minutes).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function formatFocus(seconds) {
  const minutes = Math.round((seconds || 0) / 60);
  return minutes >= 60 ? `${Math.floor(minutes / 60)}h${minutes % 60 ? `${minutes % 60}m` : ""}` : `${minutes}m`;
}

function formatOpenTaskMeta(task, day) {
  return `${task.minutes}m · 今日 ${formatFocus(getTaskDaySeconds(task, day))}`;
}

function formatCompletedMeta(task, day = todayKey()) {
  return [
    task.tag || "未分类",
    formatSessionPeriodForDay(task.sessions, day, task.completedAt),
    formatFocus(getTaskDaySeconds(task, day))
  ].filter(Boolean).join(" · ");
}

function formatSessionPeriodForDay(sessions = [], day = todayKey(), fallbackTime = "") {
  const daySessions = sessions
    .filter((session) => isSameDay(session.endedAt, day))
    .sort((a, b) => new Date(a.endedAt) - new Date(b.endedAt));
  const firstWithStart = daySessions.find((session) => session.startedAt);
  const last = daySessions[daySessions.length - 1];
  if (firstWithStart && last) return `${formatDateTime(firstWithStart.startedAt)}-${formatDateTime(last.endedAt)}`;
  if (last?.endedAt) return formatDateTime(last.endedAt);
  return formatDateTime(fallbackTime);
}

function formatSessionsForDay(sessions = [], day = todayKey()) {
  const lines = sessions.filter((session) => isSameDay(session.endedAt, day));
  return lines.length ? lines.map((session) => formatFocus(session.seconds)).join(" / ") : "暂无分段记录";
}

function totalSessionSeconds(sessions = []) {
  return sessions.reduce((sum, session) => sum + (session.seconds || 0), 0);
}

function sumDailySeconds(dailySeconds = {}) {
  return Object.values(dailySeconds || {}).reduce((sum, seconds) => sum + (Number(seconds) || 0), 0);
}

function formatDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function formatDayTitle(key) {
  const [year, month, day] = key.split("-");
  return key === todayKey() ? "今天" : `${year}.${month}.${day}`;
}

function getLocalDayKey(value) {
  const date = value ? new Date(value) : new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function todayKey() {
  return getLocalDayKey(new Date().toISOString());
}

function isSameDay(value, day) {
  return getLocalDayKey(value) === day;
}

function normalizeViewName(view) {
  return view === "history" ? "plan" : view;
}

function csvCell(value) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function cssUrl(value) {
  return String(value).replace(/\\/g, "/").replace(/"/g, '\\"');
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function makeId() {
  return globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `qp-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function clone(value) {
  return typeof structuredClone === "function" ? structuredClone(value) : JSON.parse(JSON.stringify(value));
}
