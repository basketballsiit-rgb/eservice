'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useSyncExternalStore,
} from 'react';

const OVERRIDE_STORAGE_KEY = 'npc_theme_override';
const OVERRIDE_EVENT = 'npc-theme-override-change';

const FALLBACK_SETTINGS = {
  theme: 'newyear',
  greetingBadge: 'สวัสดีปีใหม่ 2570 • Happy New Year 2027',
  footerGreeting:
    'ขออำนาจคุณพระศรีรัตนตรัยและสิ่งศักดิ์สิทธิ์ โปรดดลบันดาลให้บุคลากรและนักศึกษาทุกท่านประสบความสุขความเจริญตลอดปีใหม่ 2570',
  enableEffects: true,
  showQuickSwitcher: true,
  updatedAt: '2026-12-31T00:00:00.000Z',
};

const ThemeContext = createContext({
  settings: FALLBACK_SETTINGS,
  activeTheme: 'newyear',
  isNewYear: true,
  localOverride: null,
  setLocalTheme: () => {},
  toggleLocalTheme: () => {},
  updateServerSettings: () => {},
});

function subscribeOverride(callback) {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(OVERRIDE_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(OVERRIDE_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

function getOverrideSnapshot() {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(OVERRIDE_STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerOverrideSnapshot() {
  return null;
}

export function ThemeProvider({ initialSettings, children }) {
  const [serverSettings, setServerSettings] = useState(
    initialSettings || FALLBACK_SETTINGS
  );

  const rawOverride = useSyncExternalStore(
    subscribeOverride,
    getOverrideSnapshot,
    getServerOverrideSnapshot
  );

  let localOverride = null;
  if (serverSettings.showQuickSwitcher && rawOverride) {
    try {
      const parsed = JSON.parse(rawOverride);
      if (
        parsed &&
        (parsed.theme === 'default' || parsed.theme === 'newyear') &&
        parsed.serverUpdatedAt === serverSettings.updatedAt
      ) {
        localOverride = parsed.theme;
      }
    } catch {
      localOverride = null;
    }
  }

  const activeTheme = localOverride || serverSettings.theme || 'default';
  const isNewYear = activeTheme === 'newyear';

  // Keep <html data-theme="..."> in sync and prune stale localStorage entries
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', activeTheme);
    if (rawOverride && !localOverride) {
      try {
        window.localStorage.removeItem(OVERRIDE_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
    }
  }, [activeTheme, rawOverride, localOverride]);

  const setLocalTheme = useCallback(
    (targetTheme) => {
      if (targetTheme !== 'default' && targetTheme !== 'newyear') return;
      try {
        if (targetTheme === serverSettings.theme) {
          window.localStorage.removeItem(OVERRIDE_STORAGE_KEY);
        } else {
          window.localStorage.setItem(
            OVERRIDE_STORAGE_KEY,
            JSON.stringify({
              theme: targetTheme,
              serverUpdatedAt: serverSettings.updatedAt,
            })
          );
        }
        window.dispatchEvent(new Event(OVERRIDE_EVENT));
      } catch {
        // ignore storage errors
      }
    },
    [serverSettings.theme, serverSettings.updatedAt]
  );

  const toggleLocalTheme = useCallback(() => {
    setLocalTheme(activeTheme === 'newyear' ? 'default' : 'newyear');
  }, [activeTheme, setLocalTheme]);

  const updateServerSettings = useCallback((nextSettings) => {
    setServerSettings(nextSettings);
    try {
      window.localStorage.removeItem(OVERRIDE_STORAGE_KEY);
      window.dispatchEvent(new Event(OVERRIDE_EVENT));
    } catch {
      // ignore storage errors
    }
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        settings: serverSettings,
        activeTheme,
        isNewYear,
        localOverride,
        setLocalTheme,
        toggleLocalTheme,
        updateServerSettings,
      }}
    >
      <div
        data-theme={activeTheme}
        className={`min-h-screen flex flex-col transition-colors duration-300 ${
          isNewYear
            ? 'bg-[#faf8f5] text-[#1e293b]'
            : 'bg-[#f8fafc] text-[#1e293b]'
        }`}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useSiteTheme() {
  return useContext(ThemeContext);
}
