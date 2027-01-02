import { isTauri } from '@/utils/paths';
import { loggers } from '@/utils/logger';

/** GitHub folder that hosts the Markdown documentation (this fork publishes no docs website). */
export const DOCS_SITE_ORIGIN = 'https://github.com/neko520nya/NekoMaaPetit/blob/main/docs';

/** Documentation pages that exist in both docs/zh-cn and docs/en-us. */
export type DocsPagePath =
  | ''
  | 'manual/'
  | 'manual/quick-start/'
  | 'manual/connection/'
  | 'manual/features/'
  | 'manual/features/daily/'
  | 'manual/features/fishing/'
  | 'manual/features/cooking/'
  | 'manual/features/tree-chopping/'
  | 'manual/features/resident-assist/'
  | 'manual/features/minigames/'
  | 'manual/features/workbenches/'
  | 'manual/settings/'
  | 'manual/ai-assistant/'
  | 'manual/faq/';

/** Markdown file (relative to the locale folder) for every docs page. */
const DOCS_FILES: Record<DocsPagePath, string> = {
  '': 'README.md',
  'manual/': 'manual/README.md',
  'manual/quick-start/': 'manual/quick-start.md',
  'manual/connection/': 'manual/connection.md',
  'manual/features/': 'manual/features/README.md',
  'manual/features/daily/': 'manual/features/daily.md',
  'manual/features/fishing/': 'manual/features/fishing.md',
  'manual/features/cooking/': 'manual/features/cooking.md',
  'manual/features/tree-chopping/': 'manual/features/tree-chopping.md',
  'manual/features/resident-assist/': 'manual/features/resident-assist.md',
  'manual/features/minigames/': 'manual/features/minigames.md',
  'manual/features/workbenches/': 'manual/features/workbenches.md',
  'manual/settings/': 'manual/settings.md',
  'manual/ai-assistant/': 'manual/ai-assistant.md',
  'manual/faq/': 'manual/faq.md',
};

function isChineseLanguage(language?: string): boolean {
  if (!language) return true;
  return language.trim().toLowerCase().startsWith('zh');
}

/**
 * Build a GitHub URL for the localized Markdown documentation.
 * Chinese locales read docs/zh-cn; all other locales read docs/en-us.
 */
export function buildDocsUrl(path: DocsPagePath = '', language?: string): string {
  const localeDir = isChineseLanguage(language) ? 'zh-cn' : 'en-us';
  return `${DOCS_SITE_ORIGIN}/${localeDir}/${DOCS_FILES[path]}`;
}

/** Map a task identifier to its most specific tutorial page in the docs center. */
export function getTaskDocsPath(taskName?: string | null): DocsPagePath {
  const name = (taskName || '').trim().toLowerCase();
  if (!name) return 'manual/features/';

  if (
    name.includes('fishing') ||
    name.includes('cast_aim') ||
    name.includes('coastal_patrol') ||
    name.includes('pier_bypass')
  ) {
    return 'manual/features/fishing/';
  }

  if (
    name === 'auto_cook' ||
    name === 'recipe_explore' ||
    name === 'shop_bulk_buy' ||
    name.includes('cook')
  ) {
    return 'manual/features/cooking/';
  }

  if (name.includes('tree_chopping')) {
    return 'manual/features/tree-chopping/';
  }

  if (
    name.includes('daily') ||
    name.startsWith('claim_') ||
    name === 'crop_market_check' ||
    name === 'npc_chat' ||
    name === 'npc_visit' ||
    name === 'star_visit' ||
    name === 'redeem_codes' ||
    name === 'open_meteors' ||
    name === 'auto_navigate'
  ) {
    return 'manual/features/daily/';
  }

  return 'manual/features/';
}

/**
 * Open a NekoMaaPetit documentation page in the system browser (Tauri) or a new tab (Web).
 * Returns the resolved URL that was opened.
 */
export async function openDocsPage(
  path: DocsPagePath = '',
  language?: string,
): Promise<string> {
  const url = buildDocsUrl(path, language);
  if (isTauri()) {
    try {
      const { openUrl } = await import('@tauri-apps/plugin-opener');
      await openUrl(url);
      return url;
    } catch (err) {
      loggers.ui.warn('Failed to open docs URL via Tauri opener, falling back to window.open:', err);
    }
  }
  if (typeof window !== 'undefined' && typeof window.open === 'function') {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
  return url;
}
