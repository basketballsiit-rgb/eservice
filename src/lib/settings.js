import fs from 'fs/promises';
import path from 'path';
import { initDb, queryDb } from '@/lib/db';

const SETTINGS_KEY = 'theme_config';
const FALLBACK_DIR = path.join(process.cwd(), 'data');
const FALLBACK_FILE = path.join(FALLBACK_DIR, 'site-settings.json');

export const DEFAULT_THEME_SETTINGS = {
  theme: 'newyear', // 'default' | 'newyear'
  greetingBadge: 'สวัสดีปีใหม่ 2570 • Happy New Year 2027',
  footerGreeting:
    'ขออำนาจคุณพระศรีรัตนตรัยและสิ่งศักดิ์สิทธิ์ โปรดดลบันดาลให้บุคลากรและนักศึกษาทุกท่านประสบความสุขความเจริญตลอดปีใหม่ 2570',
  enableEffects: true,
  showQuickSwitcher: true,
  updatedAt: '2026-12-31T00:00:00.000Z',
};

export function sanitizeThemeSettings(input = {}, base = DEFAULT_THEME_SETTINGS) {
  const theme = input.theme === 'default' || input.theme === 'newyear'
    ? input.theme
    : base.theme;

  const greetingBadge = typeof input.greetingBadge === 'string'
    ? input.greetingBadge.trim().slice(0, 120)
    : base.greetingBadge;

  const footerGreeting = typeof input.footerGreeting === 'string'
    ? input.footerGreeting.trim().slice(0, 300)
    : base.footerGreeting;

  const enableEffects = typeof input.enableEffects === 'boolean'
    ? input.enableEffects
    : base.enableEffects;

  const showQuickSwitcher = typeof input.showQuickSwitcher === 'boolean'
    ? input.showQuickSwitcher
    : base.showQuickSwitcher;

  const updatedAt = typeof input.updatedAt === 'string' && input.updatedAt
    ? input.updatedAt
    : base.updatedAt;

  return {
    theme,
    greetingBadge: greetingBadge || DEFAULT_THEME_SETTINGS.greetingBadge,
    footerGreeting,
    enableEffects,
    showQuickSwitcher,
    updatedAt,
  };
}

async function readFallbackFile() {
  try {
    const raw = await fs.readFile(FALLBACK_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return sanitizeThemeSettings(parsed, DEFAULT_THEME_SETTINGS);
  } catch {
    return { ...DEFAULT_THEME_SETTINGS };
  }
}

async function writeFallbackFile(settings) {
  try {
    await fs.mkdir(FALLBACK_DIR, { recursive: true });
    await fs.writeFile(FALLBACK_FILE, JSON.stringify(settings, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Failed to write fallback settings file:', err);
    return false;
  }
}

export async function getSiteSettings() {
  // Primary: MySQL site_settings table
  try {
    await initDb();
    const rows = await queryDb(
      'SELECT setting_value FROM site_settings WHERE setting_key = ? LIMIT 1',
      [SETTINGS_KEY]
    );

    if (rows && rows.length > 0 && rows[0].setting_value) {
      const parsed = JSON.parse(rows[0].setting_value);
      return sanitizeThemeSettings(parsed, DEFAULT_THEME_SETTINGS);
    }

    // Seed initial row from fallback file or defaults so DB has an explicit record
    const initial = await readFallbackFile();
    await queryDb(
      'INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES (?, ?)',
      [SETTINGS_KEY, JSON.stringify(initial)]
    );
    return initial;
  } catch {
    // Graceful fallback when MySQL is unavailable (e.g. local offline preview)
    return readFallbackFile();
  }
}

export async function saveSiteSettings(input) {
  const current = await getSiteSettings();
  const nextSettings = sanitizeThemeSettings(
    {
      ...input,
      updatedAt: new Date().toISOString(),
    },
    current
  );

  // Always update fallback file so local offline state stays aligned
  await writeFallbackFile(nextSettings);

  try {
    await initDb();
    await queryDb(
      `INSERT INTO site_settings (setting_key, setting_value)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [SETTINGS_KEY, JSON.stringify(nextSettings)]
    );
    return { settings: nextSettings, storage: 'mysql' };
  } catch (err) {
    console.warn('MySQL unavailable when saving settings, persisted to file fallback:', err.message);
    return { settings: nextSettings, storage: 'file' };
  }
}
