use std::{
    collections::HashSet,
    fs::{self, File},
    io::{self, Write},
    path::{Path, PathBuf},
    sync::Mutex,
};

use base64::{engine::general_purpose::STANDARD, Engine};
use serde_json::Value;
use tauri::{AppHandle, Manager, WebviewWindow};
use tauri_plugin_dialog::DialogExt;

const STATE_FILE: &str = "qingping-state.json";
const LEGACY_HISTORY: &str = "qingping-history.json";

pub struct Store {
    pub directory: PathBuf,
    roaming: PathBuf,
    allowed_images: Mutex<HashSet<PathBuf>>,
    load_ok: Mutex<bool>,
}

impl Store {
    pub fn new(app: &AppHandle) -> tauri::Result<Self> {
        Ok(Self::at(app.path().app_data_dir()?, app.path().data_dir()?))
    }

    fn at(directory: PathBuf, roaming: PathBuf) -> Self {
        Self {
            directory,
            roaming,
            allowed_images: Mutex::default(),
            load_ok: Mutex::new(false),
        }
    }

    fn load(&self) -> Result<Option<Value>, String> {
        let destination = self.directory.join(STATE_FILE);
        let value = if destination.try_exists().map_err(message)? {
            Some(read_state(&destination)?)
        } else {
            self.migrate_legacy()?
        };
        if let Some(settings) = value.as_ref().and_then(|state| state.get("settings")) {
            let mut allowed = self.allowed_images.lock().map_err(message)?;
            for key in ["backgroundImagePath", "bubbleImagePath"] {
                if let Some(path) = settings.get(key).and_then(Value::as_str) {
                    if Path::new(path).is_absolute() {
                        allowed.insert(PathBuf::from(path));
                    }
                }
            }
        }
        *self.load_ok.lock().map_err(message)? = true;
        Ok(value)
    }

    fn migrate_legacy(&self) -> Result<Option<Value>, String> {
        let mut sources: Vec<_> = ["qingping-desktop-assistant", "青萍"]
            .into_iter()
            .map(|name| self.roaming.join(name).join(STATE_FILE))
            .filter_map(|path| {
                path.metadata()
                    .ok()?
                    .modified()
                    .ok()
                    .map(|time| (time, path))
            })
            .collect();
        sources.sort_by(|a, b| b.0.cmp(&a.0));
        let Some((_, source)) = sources.first() else {
            return Ok(None);
        };
        let mut state = read_state(source)?;
        if state
            .get("history")
            .and_then(Value::as_array)
            .is_none_or(Vec::is_empty)
        {
            let history = source.with_file_name(LEGACY_HISTORY);
            if history.try_exists().map_err(message)? {
                state["history"] = read_json(&history)?;
            }
        }
        self.write(&state)?;
        Ok(Some(state))
    }

    fn write(&self, state: &Value) -> Result<(), String> {
        fs::create_dir_all(&self.directory).map_err(message)?;
        let mut temp = tempfile::NamedTempFile::new_in(&self.directory).map_err(message)?;
        serde_json::to_writer_pretty(temp.as_file_mut(), state).map_err(message)?;
        temp.flush().map_err(message)?;
        temp.as_file().sync_all().map_err(message)?;
        temp.persist(self.directory.join(STATE_FILE))
            .map_err(message)?;
        Ok(())
    }
}

fn read_json(path: &Path) -> Result<Value, String> {
    let file = File::open(path).map_err(message)?;
    serde_json::from_reader(io::BufReader::new(file))
        .map_err(|error| format!("{}: {error}", path.display()))
}

fn read_state(path: &Path) -> Result<Value, String> {
    let value = read_json(path)?;
    if !value.is_object() {
        return Err(format!("{} is not a Qingping data file", path.display()));
    }
    Ok(value)
}

fn message(error: impl std::fmt::Display) -> String {
    error.to_string()
}

#[tauri::command]
pub async fn load_state(app: AppHandle) -> Result<Option<Value>, String> {
    app.state::<Store>().load()
}

#[tauri::command]
pub async fn save_state(app: AppHandle, state: Value) -> Result<bool, String> {
    let store = app.state::<Store>();
    let loaded = store.load_ok.lock().map_err(message)?;
    if !*loaded {
        return Err("The data file must be read successfully before it can be saved".into());
    }
    store.write(&state)?;
    Ok(true)
}

#[tauri::command]
pub async fn export_csv(
    window: WebviewWindow,
    filename: String,
    csv: String,
) -> Result<bool, String> {
    let Some(path) = window
        .app_handle()
        .dialog()
        .file()
        .set_parent(&window)
        .set_title("导出青萍历史任务")
        .set_file_name(filename)
        .add_filter("CSV", &["csv"])
        .blocking_save_file()
    else {
        return Ok(false);
    };
    fs::write(path.into_path().map_err(message)?, csv).map_err(message)?;
    Ok(true)
}

#[tauri::command]
pub async fn choose_image(window: WebviewWindow, title: String) -> Result<String, String> {
    let app = window.app_handle();
    let path = app
        .dialog()
        .file()
        .set_parent(&window)
        .set_title(title)
        .add_filter("图片", &["png", "jpg", "jpeg", "webp"])
        .blocking_pick_file();
    let Some(path) = path else {
        return Ok(String::new());
    };
    let path = path.into_path().map_err(message)?;
    let store = app.state::<Store>();
    store
        .allowed_images
        .lock()
        .map_err(message)?
        .insert(path.clone());
    Ok(path.to_string_lossy().into_owned())
}

#[tauri::command]
pub async fn image_url(app: AppHandle, path: PathBuf) -> Result<String, String> {
    if !app
        .state::<Store>()
        .allowed_images
        .lock()
        .map_err(message)?
        .contains(&path)
    {
        return Err("Image was not selected".into());
    }
    let content = fs::read(path).map_err(message)?;
    let mime = if content.starts_with(b"\x89PNG\r\n\x1a\n") {
        "image/png"
    } else if content.starts_with(b"\xff\xd8\xff") {
        "image/jpeg"
    } else if content.starts_with(b"RIFF") && content.get(8..12) == Some(b"WEBP") {
        "image/webp"
    } else {
        return Err("Unsupported image format".into());
    };
    Ok(format!("data:{mime};base64,{}", STANDARD.encode(content)))
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn migration_preserves_the_old_files_and_prefers_new_data_on_restart() {
        let temp = tempfile::tempdir().unwrap();
        let legacy = temp.path().join("qingping-desktop-assistant");
        fs::create_dir(&legacy).unwrap();
        let original = br#"{"stagePlans":[{"title":"legacy"}]}"#;
        fs::write(legacy.join(STATE_FILE), original).unwrap();
        fs::write(legacy.join(LEGACY_HISTORY), br#"[{"title":"session"}]"#).unwrap();
        let store = Store::at(temp.path().join("new"), temp.path().into());
        let migrated = store.load().unwrap().unwrap();
        assert_eq!(migrated["stagePlans"][0]["title"], "legacy");
        assert_eq!(migrated["history"][0]["title"], "session");
        store
            .write(&json!({"history": [], "stagePlans": []}))
            .unwrap();
        assert_eq!(store.load().unwrap().unwrap()["stagePlans"], json!([]));
        assert_eq!(fs::read(legacy.join(STATE_FILE)).unwrap(), original);
    }
}
