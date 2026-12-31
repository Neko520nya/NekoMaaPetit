/**
 * 从旧版 MaaPetit 安装目录导入配置与本地数据。
 *
 * 桌面端专用：宿主读取旧目录（配置 + 运行记录/统计/标定/截图），
 * 前端把旧配置交给宿主提交（`save_config`），配置变更事件会让界面刷新。
 */
import { invoke } from '@tauri-apps/api/core';
import { commitConfig } from '@/utils/hostClient';
import { flushSaveConfigAsync } from '@/stores/appStore';
import { configRevision } from '@/stores/configFile';
import { isTauri } from '@/utils/paths';

export interface LegacyImportReport {
  /** 旧版配置 JSON，已提交给宿主。 */
  config: unknown;
  /** 实际读取的旧版配置路径。 */
  configSource: string;
  /** 已复制过来的数据项。 */
  copied: string[];
  /** 覆盖前改名保留的旧数据备份。 */
  backedUp: string[];
  /** 旧目录里没有、跳过的数据项。 */
  missing: string[];
}

export function canImportLegacyData(): boolean {
  return isTauri();
}

/** 选旧版安装目录（含 `config/mxu-MaaPetit.json` 的那一层）。 */
export async function pickLegacyInstallDir(title?: string): Promise<string | null> {
  const { open } = await import('@tauri-apps/plugin-dialog');
  const picked = await open({ directory: true, multiple: false, title });
  return typeof picked === 'string' ? picked : null;
}

/**
 * 导入旧版数据：先落盘本端待保存的修改，再让宿主读取旧目录，
 * 最后把旧配置整份提交给宿主（覆盖当前配置，宿主会先备份）。
 */
export async function importLegacyInstall(oldDir: string): Promise<LegacyImportReport> {
  await flushSaveConfigAsync();
  const report = await invoke<LegacyImportReport>('import_legacy_maapetit_data', { oldDir });
  await commitConfig({
    revision: configRevision(),
    config: report.config as Record<string, unknown>,
  });
  return report;
}
