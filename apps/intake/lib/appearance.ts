export type Appearance = "system" | "light" | "dark";

export const APPEARANCE_KEY = "caffeine-log:theme";
export const THEME_COLORS = { light: "#FBF8F4", dark: "#17130F" } as const;
const THEME_META_ID = "manual-theme-color";

export function parseAppearance(value: string | null): Appearance {
  return value === "light" || value === "dark" ? value : "system";
}

export function saveAppearance(appearance: Appearance): boolean {
  try {
    if (appearance === "system") window.localStorage.removeItem(APPEARANCE_KEY);
    else window.localStorage.setItem(APPEARANCE_KEY, appearance);
  } catch {
    return false;
  }

  const meta = document.getElementById(THEME_META_ID);
  if (appearance === "system") {
    document.documentElement.removeAttribute("data-theme");
    meta?.remove();
  } else {
    document.documentElement.setAttribute("data-theme", appearance);
    const color = meta ?? document.createElement("meta");
    color.id = THEME_META_ID;
    color.setAttribute("name", "theme-color");
    color.setAttribute("content", THEME_COLORS[appearance]);
    // theme-color は文書順で最初に一致したものが使われる。
    document.head.prepend(color);
  }
  return true;
}

// CSS の初回描画より前に手動選択を復元する。自動の場合は CSS と media 付き meta に任せる。
export const appearanceBootstrap = `try {
  const theme = localStorage.getItem(${JSON.stringify(APPEARANCE_KEY)});
  if (theme === "light" || theme === "dark") {
    document.documentElement.setAttribute("data-theme", theme);
    const meta = document.createElement("meta");
    meta.id = ${JSON.stringify(THEME_META_ID)};
    meta.name = "theme-color";
    meta.content = ${JSON.stringify(THEME_COLORS)}[theme];
    document.head.prepend(meta);
  }
} catch {}`;
