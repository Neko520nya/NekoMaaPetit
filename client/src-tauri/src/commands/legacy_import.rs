//! 从旧版 MaaPetit 安装目录一次性导入配置与本地数据。
//!
//! 这里只读旧目录、只写本程序的数据目录：配置由前端交给宿主提交（`save_config`），
//! 本地数据（运行记录、统计、标定、截图等）在覆盖同名项之前先改名备份。

use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::time::{SystemTime, UNIX_EPOCH};

use nekomaapetit_config::AppConfigState;
use serde::Serialize;
use tauri::{State, WebviewWindow};

/// 旧版安装目录里可能出现的配置文件名（按优先级）。
const LEGACY_CONFIG_FILES: &[&str] = &[
    "mxu-MaaPetit.json",
    "neko-MaaPetit.json",
    "neko-NekoMaaPetit.json",
    "neko-Neko520nya.json",
];

/// 需要一起带过来的本地数据项（文件或目录，相对旧安装目录根）。
const LEGACY_DATA_ITEMS: &[&str] = &[
    "runs.json",
    "maa_option.json",
    "cuisine-custom.json",
    "pond_yaw_calibration.json",
    "coastal_sample_quota.json",
    "telemetry_quota.json",
    "fishing_stats",
    "harvest_stats",
    "flick_calibration",
    "resonance",
    "fishing_screenshots",
];

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LegacyImportReport {
    /// 旧版配置 JSON，交给前端 `save_config` 提交。
    pub config: serde_json::Value,
    /// 实际读取的旧版配置路径。
    pub config_source: String,
    /// 已复制过来的数据项。
    pub copied: Vec<String>,
    /// 覆盖前改名保留下来的旧数据备份。
    pub backed_up: Vec<String>,
    /// 旧目录里没有、跳过的数据项。
    pub missing: Vec<String>,
}

/// 在旧安装目录（或其 `config` 子目录）里找一份旧版配置。
fn resolve_legacy_config(old: &Path) -> Option<PathBuf> {
    for dir in [old.join("config"), old.to_path_buf()] {
        for name in LEGACY_CONFIG_FILES {
            let path = dir.join(name);
            if path.is_file() {
                return Some(path);
            }
        }
    }
    // 其它名字（比如带项目名的旧文件）：config 目录下 mxu-*.json / neko-*.json。
    let config_dir = old.join("config");
    let entries = std::fs::read_dir(config_dir).ok()?;
    let mut candidates: Vec<PathBuf> = entries
        .flatten()
        .map(|entry| entry.path())
        .filter(|path| {
            path.is_file()
                && path
                    .file_name()
                    .and_then(|name| name.to_str())
                    .is_some_and(|name| {
                        (name.starts_with("mxu-") || name.starts_with("neko-"))
                            && name.ends_with(".json")
                    })
        })
        .collect();
    candidates.sort();
    candidates.into_iter().next()
}

fn copy_dir(source: &Path, target: &Path) -> std::io::Result<()> {
    std::fs::create_dir_all(target)?;
    for entry in std::fs::read_dir(source)? {
        let entry = entry?;
        let from = entry.path();
        let to = target.join(entry.file_name());
        if entry.file_type()?.is_dir() {
            copy_dir(&from, &to)?;
        } else {
            std::fs::copy(&from, &to)?;
        }
    }
    Ok(())
}

/// 把旧目录里的一项复制到数据目录；同名项先改名成 `<name>.bak-<时间戳>`。
fn copy_item(
    source: &Path,
    target: &Path,
    stamp: &str,
    copied: &mut Vec<String>,
    backed_up: &mut Vec<String>,
) -> Result<(), String> {
    let name = source
        .file_name()
        .map(|n| n.to_string_lossy().to_string())
        .unwrap_or_default();
    if let Some(parent) = target.parent() {
        std::fs::create_dir_all(parent).map_err(|e| format!("创建目录失败: {e}"))?;
    }
    if target.exists() {
        let mut backup = target.with_file_name(format!("{name}.bak-{stamp}"));
        let mut suffix = 1u32;
        while backup.exists() {
            backup = target.with_file_name(format!("{name}.bak-{stamp}-{suffix}"));
            suffix += 1;
        }
        std::fs::rename(target, &backup).map_err(|e| format!("备份旧数据失败: {e}"))?;
        backed_up.push(
            backup
                .file_name()
                .map(|n| n.to_string_lossy().to_string())
                .unwrap_or_default(),
        );
    }
    if source.is_dir() {
        copy_dir(source, target).map_err(|e| format!("复制目录 {name} 失败: {e}"))?;
    } else {
        std::fs::copy(source, target).map_err(|e| format!("复制文件 {name} 失败: {e}"))?;
    }
    copied.push(name);
    Ok(())
}

/// 从旧版 MaaPetit 安装目录导入：返回旧配置 JSON（由前端提交），并把本地数据复制过来。
#[tauri::command]
pub fn import_legacy_maapetit_data(
    window: WebviewWindow,
    state: State<'_, Arc<AppConfigState>>,
    old_dir: String,
) -> Result<LegacyImportReport, String> {
    crate::commands::ipc_guard::require_main_window(&window)?;
    let old = PathBuf::from(old_dir.trim());
    if !old.is_dir() {
        return Err("不是有效的目录".to_string());
    }
    let config_path = resolve_legacy_config(&old).ok_or_else(|| {
        "该目录里没有找到旧版配置文件（config/mxu-MaaPetit.json）".to_string()
    })?;
    let content = std::fs::read_to_string(&config_path)
        .map_err(|e| format!("读取旧版配置失败: {e}"))?;
    let config = nekomaapetit_config::parse_jsonc(&content)
        .map_err(|e| format!("旧版配置不是有效的 JSON: {e}"))?;
    if !config["version"].is_string()
        || !config["instances"].is_array()
        || !config["settings"].is_object()
    {
        return Err("旧版配置结构不符合预期".to_string());
    }

    let data_dir = state.data().to_path_buf();
    let stamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs().to_string())
        .unwrap_or_else(|_| "0".to_string());
    let mut copied = Vec::new();
    let mut backed_up = Vec::new();
    let mut missing = Vec::new();
    for item in LEGACY_DATA_ITEMS {
        let source = old.join(item);
        if !source.exists() {
            missing.push((*item).to_string());
            continue;
        }
        copy_item(
            &source,
            &data_dir.join(item),
            &stamp,
            &mut copied,
            &mut backed_up,
        )?;
    }

    Ok(LegacyImportReport {
        config,
        config_source: config_path.display().to_string(),
        copied,
        backed_up,
        missing,
    })
}
