use std::sync::Mutex;

use serde::{Deserialize, Serialize};
#[cfg(target_os = "macos")]
use tauri::LogicalPosition;
use tauri::{Emitter, LogicalSize, Manager, Monitor, PhysicalPosition, WebviewWindow};
#[cfg(windows)]
use windows_sys::Win32::{
    Foundation::{HWND, LPARAM, LRESULT, POINT, RECT, WPARAM},
    Graphics::Gdi::{CreateEllipticRgn, DeleteObject, SetWindowRgn},
    UI::{
        Shell::{DefSubclassProc, RemoveWindowSubclass, SetWindowSubclass},
        WindowsAndMessaging::{
            GetCursorPos, GetWindowLongW, GetWindowRect, SetWindowLongW, SetWindowPos, GWL_STYLE,
            STYLESTRUCT, SWP_FRAMECHANGED, SWP_NOACTIVATE, SWP_NOCOPYBITS, SWP_NOMOVE, SWP_NOSIZE,
            SWP_NOZORDER, WM_NCACTIVATE, WM_NCDESTROY, WM_NCPAINT, WM_STYLECHANGING, WS_CAPTION,
            WS_MAXIMIZEBOX, WS_MINIMIZEBOX, WS_SYSMENU,
        },
    },
};

const PANEL_DEFAULT: (i32, i32) = (520, 720);
const PANEL_MIN: (i32, i32) = (500, 660);
#[cfg(windows)]
const CAPTION_STYLES: u32 = WS_CAPTION | WS_SYSMENU | WS_MINIMIZEBOX | WS_MAXIMIZEBOX;
// The .bubble rule in styles.css leaves a three-CSS-pixel margin around the circle.
#[cfg(windows)]
const BUBBLE_EDGE_MARGIN: f64 = 3.0;

#[derive(Clone, Copy, Debug, Deserialize, PartialEq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Mode {
    Panel,
    Bubble,
    Left,
    Right,
    Top,
    Bottom,
}

impl Mode {
    pub fn other(self) -> Self {
        match self {
            Self::Panel => Self::Bubble,
            _ => Self::Panel,
        }
    }

    fn is_docked(self) -> bool {
        !matches!(self, Self::Panel | Self::Bubble)
    }

    #[cfg(windows)]
    fn dock_outline(self, width: i32, height: i32) -> Option<(i32, i32, i32, i32)> {
        // Centre the ellipse on the screen edge. Only its inner half is visible.
        match self {
            Self::Left => Some((-width, 0, width, height)),
            Self::Right => Some((0, 0, 2 * width, height)),
            Self::Top => Some((0, -height, width, height)),
            Self::Bottom => Some((0, 0, width, 2 * height)),
            _ => None,
        }
    }
}

#[derive(Clone, Copy)]
struct Bounds {
    x: i32,
    y: i32,
    width: i32,
    height: i32,
}

impl Bounds {
    fn centered(self) -> PhysicalPosition<i32> {
        PhysicalPosition::new(self.x + self.width / 2, self.y + self.height / 2)
    }

    fn fit(self, monitor: &Monitor) -> Self {
        self.fit_area(work_area(monitor))
    }

    fn fit_area(self, area: Bounds) -> Self {
        let width = self.width.min(area.width);
        let height = self.height.min(area.height);
        Self {
            x: self.x.clamp(area.x, area.x + area.width - width),
            y: self.y.clamp(area.y, area.y + area.height - height),
            width,
            height,
        }
    }

    fn nearest_edge(self, area: Bounds, scale: f64) -> Option<Mode> {
        [
            (self.x - area.x, Mode::Left),
            (area.x + area.width - self.x - self.width, Mode::Right),
            (self.y - area.y, Mode::Top),
            (area.y + area.height - self.y - self.height, Mode::Bottom),
        ]
        .into_iter()
        .min_by_key(|(distance, _)| *distance)
        .filter(|(distance, _)| *distance <= px(8, scale))
        .map(|(_, side)| side)
    }

    fn docked(self, side: Mode, area: Bounds, scale: f64) -> Self {
        let thickness = px(14, scale);
        let length = px(80, scale);
        let center = self.centered();
        let mut strip = Self {
            x: center.x - length / 2,
            y: center.y - length / 2,
            width: length,
            height: length,
        };
        match side {
            Mode::Left | Mode::Right => {
                strip.width = thickness;
                strip.x = if side == Mode::Left {
                    area.x
                } else {
                    area.x + area.width - thickness
                };
            }
            Mode::Top | Mode::Bottom => {
                strip.height = thickness;
                strip.y = if side == Mode::Top {
                    area.y
                } else {
                    area.y + area.height - thickness
                };
            }
            _ => unreachable!(),
        }
        strip.fit_area(area)
    }

    fn contains(self, point: PhysicalPosition<i32>) -> bool {
        (self.x..self.x + self.width).contains(&point.x)
            && (self.y..self.y + self.height).contains(&point.y)
    }
}

#[derive(Clone, Copy)]
struct Gesture {
    start: PhysicalPosition<i32>,
    bounds: Bounds,
    edge: Option<Edge>,
}

#[derive(Clone, Copy, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Edge {
    N,
    S,
    W,
    E,
    Nw,
    Ne,
    Sw,
    Se,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Phase {
    BeginMove,
    BeginResize,
    Update,
    End,
    Drop,
}

struct WindowState {
    mode: Mode,
    pinned: bool,
    bubble_size: i32,
    webview_scale_ratio: f64,
    panel: Option<(Bounds, f64)>,
    gesture: Option<Gesture>,
}

pub struct Desktop(Mutex<WindowState>);

impl Default for Desktop {
    fn default() -> Self {
        Self(Mutex::new(WindowState {
            mode: Mode::Panel,
            pinned: true,
            bubble_size: 84,
            webview_scale_ratio: 1.0,
            panel: None,
            gesture: None,
        }))
    }
}

fn message(error: impl std::fmt::Display) -> String {
    error.to_string()
}

#[cfg(windows)]
fn os_error() -> String {
    std::io::Error::last_os_error().to_string()
}

#[cfg(windows)]
fn hwnd(window: &WebviewWindow) -> Result<HWND, String> {
    window
        .hwnd()
        .map(|handle| handle.0 as HWND)
        .map_err(message)
}

#[cfg(windows)]
pub fn remove_native_caption(window: &WebviewWindow) -> Result<(), String> {
    let raw = hwnd(window)?;
    unsafe {
        if SetWindowSubclass(raw, Some(client_frame_proc), 1, 0) == 0 {
            return Err(os_error());
        }
        let style = GetWindowLongW(raw, GWL_STYLE) as u32;
        SetWindowLongW(raw, GWL_STYLE, (style & !CAPTION_STYLES) as i32);
        if SetWindowPos(
            raw,
            std::ptr::null_mut(),
            0,
            0,
            0,
            0,
            SWP_FRAMECHANGED | SWP_NOMOVE | SWP_NOSIZE | SWP_NOZORDER | SWP_NOACTIVATE,
        ) == 0
        {
            return Err(os_error());
        }
    }
    Ok(())
}

#[cfg(windows)]
unsafe extern "system" fn client_frame_proc(
    raw: HWND,
    message: u32,
    wparam: WPARAM,
    lparam: LPARAM,
    id: usize,
    _data: usize,
) -> LRESULT {
    // DefWindowProc can redraw the caption on activation without sending
    // WM_NCPAINT. Forward activation to Tao for focus tracking, but ask
    // Windows to skip the non-client repaint (WM_NCACTIVATE lParam = -1).
    if message == WM_NCACTIVATE {
        return DefSubclassProc(raw, message, wparam, -1);
    }
    // The frameless WebView owns every pixel, including during a region change.
    if message == WM_NCPAINT {
        return 0;
    }
    if message == WM_STYLECHANGING && wparam as i32 == GWL_STYLE && lparam != 0 {
        // Tao reapplies the caption flags when visibility, resizing, or pinning changes.
        (*(lparam as *mut STYLESTRUCT)).styleNew &= !CAPTION_STYLES;
    } else if message == WM_NCDESTROY {
        RemoveWindowSubclass(raw, Some(client_frame_proc), id);
    }
    DefSubclassProc(raw, message, wparam, lparam)
}

#[cfg(windows)]
fn cursor(_window: &WebviewWindow) -> Result<PhysicalPosition<i32>, String> {
    let mut point = POINT { x: 0, y: 0 };
    if unsafe { GetCursorPos(&mut point) } == 0 {
        return Err(os_error());
    }
    Ok(PhysicalPosition::new(point.x, point.y))
}

#[cfg(target_os = "macos")]
pub fn cursor(window: &WebviewWindow) -> Result<PhysicalPosition<i32>, String> {
    let scale = window
        .primary_monitor()
        .map_err(message)?
        .map_or(1.0, |monitor| monitor.scale_factor());
    let point = window.cursor_position().map_err(message)?;
    Ok(PhysicalPosition::new(
        (point.x / scale).round() as i32,
        (point.y / scale).round() as i32,
    ))
}

#[cfg(windows)]
fn bounds(window: &WebviewWindow) -> Result<Bounds, String> {
    let mut rect = RECT {
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
    };
    if unsafe { GetWindowRect(hwnd(window)?, &mut rect) } == 0 {
        return Err(os_error());
    }
    Ok(Bounds {
        x: rect.left,
        y: rect.top,
        width: rect.right - rect.left,
        height: rect.bottom - rect.top,
    })
}

#[cfg(windows)]
fn set_bounds(window: &WebviewWindow, target: Bounds) -> Result<bool, String> {
    let current = bounds(window)?;
    let size_changed = current.width != target.width || current.height != target.height;
    if !size_changed && current.x == target.x && current.y == target.y {
        return Ok(false);
    }
    let size_flags = if size_changed {
        SWP_NOCOPYBITS
    } else {
        SWP_NOSIZE
    };
    // Win32 consumes a single physical rectangle, including when crossing displays with different DPI.
    if unsafe {
        SetWindowPos(
            hwnd(window)?,
            std::ptr::null_mut(),
            target.x,
            target.y,
            target.width,
            target.height,
            SWP_NOZORDER | SWP_NOACTIVATE | size_flags,
        )
    } == 0
    {
        return Err(os_error());
    }
    Ok(size_changed)
}

#[cfg(target_os = "macos")]
fn bounds(window: &WebviewWindow) -> Result<Bounds, String> {
    let scale = window.scale_factor().map_err(message)?;
    let position = window
        .outer_position()
        .map_err(message)?
        .to_logical::<i32>(scale);
    let size = window
        .outer_size()
        .map_err(message)?
        .to_logical::<i32>(scale);
    Ok(Bounds {
        x: position.x,
        y: position.y,
        width: size.width,
        height: size.height,
    })
}

#[cfg(target_os = "macos")]
fn set_bounds(window: &WebviewWindow, target: Bounds) -> Result<bool, String> {
    let current = bounds(window)?;
    let size_changed = current.width != target.width || current.height != target.height;
    if size_changed {
        window
            .set_size(LogicalSize::new(target.width, target.height))
            .map_err(message)?;
    }
    if size_changed || current.x != target.x || current.y != target.y {
        window
            .set_position(LogicalPosition::new(target.x, target.y))
            .map_err(message)?;
    }
    Ok(size_changed)
}

// AppKit uses points. Win32 expects a physical rectangle across displays.
fn geometry_scale(display_scale: f64) -> f64 {
    if cfg!(target_os = "macos") {
        1.0
    } else {
        display_scale
    }
}

fn work_area(monitor: &Monitor) -> Bounds {
    let area = monitor.work_area();
    let scale = geometry_scale(monitor.scale_factor()) / monitor.scale_factor();
    Bounds {
        x: px(area.position.x, scale),
        y: px(area.position.y, scale),
        width: px(area.size.width as i32, scale),
        height: px(area.size.height as i32, scale),
    }
}

fn monitor_at(window: &WebviewWindow, point: PhysicalPosition<i32>) -> Result<Monitor, String> {
    #[cfg(windows)]
    let monitor = window
        .monitor_from_point(f64::from(point.x), f64::from(point.y))
        .map_err(message)?;
    #[cfg(target_os = "macos")]
    let monitor = window
        .available_monitors()
        .map_err(message)?
        .into_iter()
        .find(|monitor| {
            let scale = 1.0 / monitor.scale_factor();
            Bounds {
                x: px(monitor.position().x, scale),
                y: px(monitor.position().y, scale),
                width: px(monitor.size().width as i32, scale),
                height: px(monitor.size().height as i32, scale),
            }
            .contains(point)
        });
    monitor
        .or(window.current_monitor().map_err(message)?)
        .or(window.primary_monitor().map_err(message)?)
        .ok_or_else(|| "No available display".into())
}

fn px(length: i32, scale: f64) -> i32 {
    (f64::from(length) * scale).round() as i32
}

#[cfg(test)]
mod tests {
    use super::*;

    #[cfg(windows)]
    #[test]
    fn dock_outline_follows_work_area_edge() {
        assert_eq!(Mode::Left.dock_outline(20, 112), Some((-20, 0, 20, 112)));
        assert_eq!(Mode::Right.dock_outline(20, 112), Some((0, 0, 40, 112)));
        assert_eq!(Mode::Top.dock_outline(112, 20), Some((0, -20, 112, 20)));
        assert_eq!(Mode::Bottom.dock_outline(112, 20), Some((0, 0, 112, 40)));
        assert_eq!(Mode::Panel.dock_outline(728, 1008), None);
        assert_eq!(Mode::Bubble.dock_outline(118, 118), None);
    }

    #[test]
    fn dock_on_scaled_secondary_screen() {
        let area = Bounds {
            x: -1920,
            y: 40,
            width: 1920,
            height: 1000,
        };
        let bubble = Bounds {
            x: -800,
            y: 350,
            width: 126,
            height: 126,
        };
        assert_eq!(bubble.nearest_edge(area, 1.5), None);
        assert_eq!(Bounds { x: -1907, ..bubble }.nearest_edge(area, 1.5), None);
        for (position, side, expected) in [
            (
                Bounds { x: -1908, ..bubble },
                Mode::Left,
                (-1920, 353, 21, 120),
            ),
            (
                Bounds { x: -110, ..bubble },
                Mode::Right,
                (-21, 353, 21, 120),
            ),
            (Bounds { y: 40, ..bubble }, Mode::Top, (-797, 40, 120, 21)),
            (
                Bounds { y: 916, ..bubble },
                Mode::Bottom,
                (-797, 1019, 120, 21),
            ),
        ] {
            assert_eq!(position.nearest_edge(area, 1.5), Some(side));
            let strip = position.docked(side, area, 1.5);
            assert_eq!((strip.x, strip.y, strip.width, strip.height), expected);
        }
    }

    #[test]
    fn corner_keeps_whole_handle_visible() {
        let area = Bounds {
            x: 0,
            y: 0,
            width: 1920,
            height: 1040,
        };
        let bubble = Bounds {
            x: -29,
            y: -30,
            width: 64,
            height: 64,
        };
        assert_eq!(bubble.nearest_edge(area, 1.0), Some(Mode::Top));
        let strip = bubble.docked(Mode::Top, area, 1.0);
        assert_eq!(
            (strip.x, strip.y, strip.width, strip.height),
            (0, 0, 80, 14)
        );
    }
}

pub fn initialize_viewport(window: &WebviewWindow, webview_scale: f64) -> Result<(), String> {
    let scale_ratio = set_viewport_scale(window.clone(), webview_scale)?;
    if current_mode(window) == Mode::Panel {
        let current = bounds(window)?;
        let monitor = monitor_at(window, current.centered())?;
        let scale = geometry_scale(window.scale_factor().map_err(message)?) * scale_ratio;
        let width = px(PANEL_DEFAULT.0, scale);
        let height = px(PANEL_DEFAULT.1, scale);
        let center = current.centered();
        set_bounds(
            window,
            Bounds {
                x: center.x - width / 2,
                y: center.y - height / 2,
                width,
                height,
            }
            .fit(&monitor),
        )?;
        set_panel_minimum(window, &monitor, scale_ratio)?;
    }
    Ok(())
}

#[tauri::command]
pub fn set_viewport_scale(window: WebviewWindow, webview_scale: f64) -> Result<f64, String> {
    if !webview_scale.is_finite() || !(0.5..=8.0).contains(&webview_scale) {
        return Err("Invalid browser scale".into());
    }
    // Windows' window DPI and WebView2's CSS pixel ratio can differ with custom display scaling.
    let ratio = webview_scale / window.scale_factor().map_err(message)?;
    let bubble = {
        let desktop = window.state::<Desktop>();
        let mut state = desktop.0.lock().map_err(message)?;
        state.webview_scale_ratio = ratio;
        state.mode == Mode::Bubble
    };
    if bubble {
        refresh_shape(&window)?;
    }
    Ok(ratio)
}

fn set_panel_minimum(
    window: &WebviewWindow,
    monitor: &Monitor,
    scale_ratio: f64,
) -> Result<(), String> {
    let area = work_area(monitor);
    let scale = geometry_scale(monitor.scale_factor());
    let minimum = LogicalSize::new(
        (f64::from(PANEL_MIN.0) * scale_ratio).min(f64::from(area.width) / scale),
        (f64::from(PANEL_MIN.1) * scale_ratio).min(f64::from(area.height) / scale),
    );
    window.set_min_size(Some(minimum)).map_err(message)
}

#[cfg(windows)]
pub fn refresh_shape(window: &WebviewWindow) -> Result<(), String> {
    let raw = hwnd(window)?;
    let size = bounds(window)?;
    let (mode, ratio) = {
        let desktop = window.state::<Desktop>();
        let state = desktop.0.lock().map_err(message)?;
        (state.mode, state.webview_scale_ratio)
    };
    let outline = if mode == Mode::Bubble {
        let scale = window.scale_factor().map_err(message)? * ratio;
        // Round inward so the transparent margin cannot show copied pixels from the panel.
        let inset =
            ((BUBBLE_EDGE_MARGIN * scale).ceil() as i32).min((size.width.min(size.height) - 1) / 2);
        Some((inset, inset, size.width - inset, size.height - inset))
    } else {
        mode.dock_outline(size.width, size.height)
    };
    let region = if let Some((left, top, right, bottom)) = outline {
        let region = unsafe { CreateEllipticRgn(left, top, right, bottom) };
        if region.is_null() {
            return Err(os_error());
        }
        region
    } else {
        std::ptr::null_mut()
    };
    // After a successful SetWindowRgn, Windows owns the region handle.
    if unsafe { SetWindowRgn(raw, region, 1) } == 0 {
        if !region.is_null() {
            unsafe {
                DeleteObject(region);
            }
            return Err(os_error());
        }
    }
    Ok(())
}

#[cfg(target_os = "macos")]
fn refresh_shape(_window: &WebviewWindow) -> Result<(), String> {
    // The transparent WKWebView draws the circular bubble directly.
    Ok(())
}

pub fn current_mode(window: &WebviewWindow) -> Mode {
    window
        .state::<Desktop>()
        .0
        .lock()
        .expect("window state")
        .mode
}

pub fn change_mode(
    window: &WebviewWindow,
    mode: Mode,
    anchor: Option<PhysicalPosition<i32>>,
) -> Result<Mode, String> {
    let current = bounds(window)?;
    let current_scale = geometry_scale(window.scale_factor().map_err(message)?);
    let desktop = window.state::<Desktop>();
    let (previous, saved_panel, pinned, bubble_size, scale_ratio) = {
        let mut state = desktop.0.lock().map_err(message)?;
        let same_mode = state.mode == mode;
        if !same_mode && state.mode == Mode::Panel {
            state.panel = Some((current, current_scale * state.webview_scale_ratio));
        }
        (
            state.mode,
            state.panel,
            state.pinned,
            state.bubble_size,
            state.webview_scale_ratio,
        )
    };
    if previous == mode && anchor.is_none() {
        window.show().map_err(message)?;
        return Ok(mode);
    }

    let monitor = monitor_at(window, anchor.unwrap_or_else(|| current.centered()))?;
    let scale = geometry_scale(monitor.scale_factor()) * scale_ratio;
    let target = match mode {
        Mode::Bubble => {
            let size = px(bubble_size, scale);
            let (x, y) = if let Some(point) = anchor {
                (point.x - size / 2, point.y - size - px(10, scale))
            } else if previous.is_docked() {
                let center = current.centered();
                let inset = px(12, scale);
                let x = match previous {
                    Mode::Left => current.x + inset,
                    Mode::Right => current.x + current.width - size - inset,
                    _ => center.x - size / 2,
                };
                let y = match previous {
                    Mode::Top => current.y + inset,
                    Mode::Bottom => current.y + current.height - size - inset,
                    _ => center.y - size / 2,
                };
                (x, y)
            } else {
                (current.x + current.width - size, current.y)
            };
            Bounds {
                x,
                y,
                width: size,
                height: size,
            }
        }
        Mode::Panel => {
            let (width, height) = saved_panel.map_or(PANEL_DEFAULT, |(saved, old_scale)| {
                (
                    (f64::from(saved.width) / old_scale).round() as i32,
                    (f64::from(saved.height) / old_scale).round() as i32,
                )
            });
            let x = current.x + current.width - px(width, scale);
            let y = current.y;
            let mut target = Bounds {
                x,
                y,
                width: px(width, scale),
                height: px(height, scale),
            };
            if let Some((saved, _)) = saved_panel {
                if work_area(&monitor).contains(saved.centered()) {
                    target.x = saved.x;
                    target.y = saved.y;
                }
            }
            target
        }
        side => current.docked(side, work_area(&monitor), scale),
    }
    .fit(&monitor);

    // Clear the native title before the first small-window paint. Restore it
    // only once the full panel bounds and region have been reinstated.
    #[cfg(windows)]
    if mode != Mode::Panel {
        window.set_title("").map_err(message)?;
    }
    window.emit("window-mode-prepare", mode).map_err(message)?;
    window
        .set_min_size(None::<LogicalSize<f64>>)
        .map_err(message)?;
    set_bounds(window, target)?;
    {
        let mut state = desktop.0.lock().map_err(message)?;
        state.mode = mode;
        state.gesture = None;
    }
    window.set_resizable(mode == Mode::Panel).map_err(message)?;
    if mode == Mode::Panel {
        set_panel_minimum(window, &monitor, scale_ratio)?;
    }
    window
        .set_always_on_top(mode != Mode::Panel || pinned)
        .map_err(message)?;
    refresh_shape(window)?;
    #[cfg(windows)]
    if mode == Mode::Panel {
        window.set_title("青萍").map_err(message)?;
    }
    window.emit("window-mode-commit", mode).map_err(message)?;
    window.show().map_err(message)?;
    Ok(mode)
}

#[tauri::command]
pub fn get_window_mode(window: WebviewWindow) -> Mode {
    current_mode(&window)
}

#[tauri::command]
pub fn set_window_mode(window: WebviewWindow, mode: Mode) -> Result<Mode, String> {
    change_mode(&window, mode, None)
}

#[tauri::command]
pub fn set_panel_pinned(window: WebviewWindow, enabled: bool) -> Result<bool, String> {
    window
        .set_always_on_top(current_mode(&window) != Mode::Panel || enabled)
        .map_err(message)?;
    window.state::<Desktop>().0.lock().map_err(message)?.pinned = enabled;
    Ok(enabled)
}

#[tauri::command]
pub fn set_bubble_size(window: WebviewWindow, size: i32) -> Result<i32, String> {
    let size = size.clamp(68, 116);
    let desktop = window.state::<Desktop>();
    let (resize, scale_ratio) = {
        let mut state = desktop.0.lock().map_err(message)?;
        let resize = state.mode == Mode::Bubble && size != state.bubble_size;
        state.bubble_size = size;
        (resize, state.webview_scale_ratio)
    };
    if resize {
        let current = bounds(&window)?;
        let monitor = monitor_at(&window, current.centered())?;
        let size = px(size, geometry_scale(monitor.scale_factor()) * scale_ratio);
        let target = Bounds {
            x: current.x + (current.width - size) / 2,
            y: current.y + (current.height - size) / 2,
            width: size,
            height: size,
        }
        .fit(&monitor);
        set_bounds(&window, target)?;
        refresh_shape(&window)?;
    }
    Ok(size)
}

#[tauri::command]
pub fn pointer_gesture(
    window: WebviewWindow,
    phase: Phase,
    edge: Option<Edge>,
) -> Result<(), String> {
    let desktop = window.state::<Desktop>();
    match phase {
        Phase::BeginResize | Phase::BeginMove => {
            let mode = current_mode(&window);
            if (matches!(phase, Phase::BeginResize) && mode != Mode::Panel)
                || (matches!(phase, Phase::BeginMove) && mode != Mode::Bubble)
            {
                return Ok(());
            }
            let gesture = Gesture {
                start: cursor(&window)?,
                bounds: bounds(&window)?,
                edge,
            };
            desktop.0.lock().map_err(message)?.gesture = Some(gesture);
        }
        Phase::Update | Phase::End | Phase::Drop => {
            let (gesture, bubble_size, scale_ratio) = {
                let mut state = desktop.0.lock().map_err(message)?;
                let gesture = state.gesture;
                if matches!(phase, Phase::End | Phase::Drop) {
                    state.gesture = None;
                }
                (gesture, state.bubble_size, state.webview_scale_ratio)
            };
            let Some(gesture) = gesture else {
                return Ok(());
            };
            let position = cursor(&window)?;
            let dx = position.x - gesture.start.x;
            let dy = position.y - gesture.start.y;
            if matches!(phase, Phase::End | Phase::Drop) {
                let current = bounds(&window)?;
                let monitor = monitor_at(&window, position)?;
                if matches!(phase, Phase::Drop)
                    && gesture.edge.is_none()
                    && current_mode(&window) == Mode::Bubble
                {
                    let scale = geometry_scale(monitor.scale_factor()) * scale_ratio;
                    if let Some(side) = current.nearest_edge(work_area(&monitor), scale) {
                        change_mode(&window, side, Some(position))?;
                        return Ok(());
                    }
                }
                if gesture.edge.is_none() && set_bounds(&window, current.fit(&monitor))? {
                    refresh_shape(&window)?;
                }
                return Ok(());
            }
            let original = gesture.bounds;
            let target = if let Some(edge) = gesture.edge {
                let scale = geometry_scale(window.scale_factor().map_err(message)?) * scale_ratio;
                resize(original, edge, dx, dy, scale)
            } else {
                let scale =
                    geometry_scale(monitor_at(&window, position)?.scale_factor()) * scale_ratio;
                let size = px(bubble_size, scale);
                Bounds {
                    x: original.x + dx,
                    y: original.y + dy,
                    width: size,
                    height: size,
                }
            };
            if set_bounds(&window, target)? && gesture.edge.is_none() {
                refresh_shape(&window)?;
            }
        }
    }
    Ok(())
}

fn resize(original: Bounds, edge: Edge, dx: i32, dy: i32, scale: f64) -> Bounds {
    let mut target = original;
    let min_width = px(PANEL_MIN.0, scale);
    let min_height = px(PANEL_MIN.1, scale);
    if matches!(edge, Edge::W | Edge::Nw | Edge::Sw) {
        target.width = (original.width - dx).max(min_width);
        target.x = original.x + original.width - target.width;
    } else if matches!(edge, Edge::E | Edge::Ne | Edge::Se) {
        target.width = (original.width + dx).max(min_width);
    }
    if matches!(edge, Edge::N | Edge::Ne | Edge::Nw) {
        target.height = (original.height - dy).max(min_height);
        target.y = original.y + original.height - target.height;
    } else if matches!(edge, Edge::S | Edge::Se | Edge::Sw) {
        target.height = (original.height + dy).max(min_height);
    }
    target
}
