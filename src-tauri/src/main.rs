#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod desktop;
mod store;

use std::{fs, process::Command};

use tauri::{
    image::Image,
    menu::{Menu, MenuItem, PredefinedMenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager, WebviewWindow, WindowEvent,
};
use tauri_plugin_autostart::ManagerExt;

#[cfg(windows)]
const OPEN_DIRECTORY: &str = "explorer.exe";
#[cfg(target_os = "macos")]
const OPEN_DIRECTORY: &str = "open";

#[tauri::command]
fn get_auto_start(app: AppHandle) -> Result<bool, String> {
    app.autolaunch()
        .is_enabled()
        .map_err(|error| error.to_string())
}

#[tauri::command]
fn set_auto_start(app: AppHandle, enabled: bool) -> Result<bool, String> {
    let manager = app.autolaunch();
    if manager.is_enabled().map_err(|error| error.to_string())? != enabled {
        let result = if enabled {
            manager.enable()
        } else {
            manager.disable()
        };
        result.map_err(|error| error.to_string())?;
    }
    get_auto_start(app)
}

#[tauri::command]
fn frontend_ready(window: WebviewWindow, webview_scale: f64) -> Result<(), String> {
    let geometry = desktop::initialize_viewport(&window, webview_scale);
    window.show().map_err(|error| error.to_string())?;
    geometry
}

fn create_tray(app: &tauri::App) -> tauri::Result<()> {
    let toggle = MenuItem::with_id(app, "toggle", "展开 / 收起青萍", true, None::<&str>)?;
    let open_data = MenuItem::with_id(app, "data", "打开数据目录", true, None::<&str>)?;
    let separator = PredefinedMenuItem::separator(app)?;
    let quit = MenuItem::with_id(app, "quit", "退出", true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&toggle, &open_data, &separator, &quit])?;
    TrayIconBuilder::with_id("qingping")
        .icon(Image::from_bytes(include_bytes!(
            "../../assets/qingping-tray.png"
        ))?)
        .tooltip("青萍桌面助手")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id().as_ref() {
            "toggle" => {
                if let Some(window) = app.get_webview_window("main") {
                    let mode = desktop::current_mode(&window).other();
                    report(desktop::change_mode(&window, mode, None));
                }
            }
            "data" => {
                let store = app.state::<store::Store>();
                let result = fs::create_dir_all(&store.directory)
                    .and_then(|_| Command::new(OPEN_DIRECTORY).arg(&store.directory).spawn());
                if let Err(error) = result {
                    eprintln!("Could not open data directory: {error}");
                }
            }
            "quit" => app.exit(0),
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                position: _position,
                ..
            } = event
            {
                if let Some(window) = tray.app_handle().get_webview_window("main") {
                    #[cfg(windows)]
                    let point = Some(tauri::PhysicalPosition::new(
                        _position.x.round() as i32,
                        _position.y.round() as i32,
                    ));
                    #[cfg(target_os = "macos")]
                    let point = desktop::cursor(&window).ok();
                    report(desktop::change_mode(&window, desktop::Mode::Bubble, point));
                }
            }
        })
        .build(app)?;
    Ok(())
}

fn report<T>(result: Result<T, String>) {
    if let Err(error) = result {
        eprintln!("Qingping desktop: {error}");
    }
}

fn main() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _, _| {
            if let Some(window) = app.get_webview_window("main") {
                report(desktop::change_mode(&window, desktop::Mode::Panel, None));
                let _ = window.set_focus();
            }
        }))
        .plugin(
            tauri_plugin_autostart::Builder::new()
                .app_name("QingPing")
                .build(),
        )
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            frontend_ready,
            store::load_state,
            store::save_state,
            store::choose_image,
            store::image_url,
            store::export_csv,
            get_auto_start,
            set_auto_start,
            desktop::get_window_mode,
            desktop::set_window_mode,
            desktop::set_panel_pinned,
            desktop::set_bubble_size,
            desktop::set_viewport_scale,
            desktop::pointer_gesture
        ])
        .setup(|app| {
            app.manage(store::Store::new(app.handle())?);
            app.manage(desktop::Desktop::default());
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);
            #[cfg(windows)]
            if let Some(window) = app.get_webview_window("main") {
                desktop::remove_native_caption(&window).map_err(std::io::Error::other)?;
            }
            create_tray(app)?;
            Ok(())
        })
        .on_window_event(|window, event| {
            if let Some(view) = window.get_webview_window(window.label()) {
                match event {
                    WindowEvent::CloseRequested { api, .. } => {
                        api.prevent_close();
                        report(desktop::change_mode(&view, desktop::Mode::Bubble, None));
                    }
                    #[cfg(windows)]
                    WindowEvent::ScaleFactorChanged { .. } => {
                        let handle = view.clone();
                        let _ = view
                            .run_on_main_thread(move || report(desktop::refresh_shape(&handle)));
                    }
                    _ => {}
                }
            }
        })
        .build(tauri::generate_context!())
        .expect("Qingping could not start");
    #[cfg(windows)]
    app.run(|_, _| {});
    #[cfg(target_os = "macos")]
    app.run(|app, event| {
        if let tauri::RunEvent::Reopen { .. } = event {
            if let Some(window) = app.get_webview_window("main") {
                report(desktop::change_mode(&window, desktop::Mode::Panel, None));
                report(window.set_focus().map_err(|error| error.to_string()));
            }
        }
    });
}
