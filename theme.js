// ===== STUDYFLOW THEME SYSTEM =====
// Controls appearance (Pastel / Light / Dark), accent colors, language, and emoji themes.
// Settings are saved in localStorage and applied on page load.

const STORAGE_KEYS = {
  appearance: "studyflow-appearance",
  accent: "studyflow-accent",
  language: "studyflow-language",
};

const THEME_DEFAULTS = {
  appearance: "pastel",
  accent: "pink",
  language: "en",
};

// Base colors for each accent option (used differently per appearance mode)
const ACCENT_PALETTE = {
  pink: {
    swatch: "#e895a8",
    base: "#e895a8",
    hover: "#d8879a",
    soft: "#ffe4ea",
    bright: "#ffb6c1",
  },
  purple: {
    swatch: "#a78bfa",
    base: "#a78bfa",
    hover: "#8b5cf6",
    soft: "#ede9fe",
    bright: "#c4b5fd",
  },
  blue: {
    swatch: "#60a5fa",
    base: "#60a5fa",
    hover: "#3b82f6",
    soft: "#dbeafe",
    bright: "#93c5fd",
  },
  green: {
    swatch: "#4ade80",
    base: "#4ade80",
    hover: "#22c55e",
    soft: "#dcfce7",
    bright: "#86efac",
  },
  peach: {
    swatch: "#fb923c",
    base: "#fb923c",
    hover: "#f97316",
    soft: "#ffedd5",
    bright: "#fdba74",
  },
};

// Fixed yellow for Pastel mode only
const PASTEL_YELLOW = "#fafad2";

// Richer pastel accents for Dark mode — visible on dark backgrounds, not neon
const DARK_ACCENT_PALETTE = {
  pink: {
    highlight: "#d4788f",
    hover: "#c96b82",
    soft: "#3a2832",
    border: "#5c3d4a",
  },
  purple: {
    highlight: "#9f7aea",
    hover: "#8b6fd4",
    soft: "#2e2845",
    border: "#4a3d6b",
  },
  blue: {
    highlight: "#5b9bd5",
    hover: "#4d8fd4",
    soft: "#252d3d",
    border: "#3d5270",
  },
  green: {
    highlight: "#45b575",
    hover: "#3dab6a",
    soft: "#253530",
    border: "#3d5c48",
  },
  peach: {
    highlight: "#e88b55",
    hover: "#d97a45",
    soft: "#352d28",
    border: "#5c4538",
  },
};

// Emoji map — elements with data-theme-emoji="bloom" get the matching emoji
// Roles: bloom (main), petal (secondary), sparkle (highlights), heart (completed/love)
const EMOJI_THEMES = {
  pink: { bloom: "🌸", petal: "🌷", sparkle: "✨", heart: "💖", ribbon: "🎀" },
  purple: { bloom: "✨", petal: "🌙", sparkle: "🔮", heart: "💜", ribbon: "🌙" },
  blue: { bloom: "🌊", petal: "🧊", sparkle: "💎", heart: "💙", ribbon: "🌊" },
  green: { bloom: "🌿", petal: "🍀", sparkle: "🌱", heart: "💚", ribbon: "🌿" },
  peach: { bloom: "🍑", petal: "🪷", sparkle: "🦋", heart: "🧡", ribbon: "🍑" },
};

// Current theme state (updated when user changes settings)
let themeState = {
  appearance: THEME_DEFAULTS.appearance,
  accent: THEME_DEFAULTS.accent,
  language: THEME_DEFAULTS.language,
};

// Load saved settings from localStorage
function loadThemeSettings() {
  const savedAppearance = localStorage.getItem(STORAGE_KEYS.appearance);
  const savedAccent = localStorage.getItem(STORAGE_KEYS.accent);
  const savedLanguage = localStorage.getItem(STORAGE_KEYS.language);

  if (savedAppearance && ["pastel", "light", "dark"].indexOf(savedAppearance) !== -1) {
    themeState.appearance = savedAppearance;
  }

  if (savedAccent && ACCENT_PALETTE[savedAccent]) {
    themeState.accent = savedAccent;
  }

  if (savedLanguage) {
    themeState.language = savedLanguage;
  }
}

function saveThemeSettings() {
  localStorage.setItem(STORAGE_KEYS.appearance, themeState.appearance);
  localStorage.setItem(STORAGE_KEYS.accent, themeState.accent);
  localStorage.setItem(STORAGE_KEYS.language, themeState.language);
}

// Apply CSS variables based on appearance + accent combination
function applyTheme() {
  const appearance = themeState.appearance;
  const accent = ACCENT_PALETTE[themeState.accent] || ACCENT_PALETTE.pink;
  const root = document.documentElement;

  if (appearance === "pastel") {
    root.style.setProperty("--main-accent", accent.base);
    root.style.setProperty("--main-accent-hover", accent.hover);
    root.style.setProperty("--soft-accent", accent.soft);
    root.style.setProperty("--highlight-color", PASTEL_YELLOW);
    root.style.setProperty("--app-bg", "#fff8f9");
    root.style.setProperty("--card-bg", "#ffffff");
    root.style.setProperty("--text-main", "#3d2f35");
    root.style.setProperty("--text-muted", "#8a7078");
    root.style.setProperty("--page-soft-bg", accent.soft);
    root.style.setProperty("--sidebar-bg", "#fff8f9");
    root.style.setProperty("--sidebar-bg-deep", accent.soft);
    root.style.setProperty("--border-color", accent.soft);
    root.style.setProperty("--text-on-accent", "#ffffff");
    root.style.setProperty("--accent-muted", accent.soft);
    root.style.setProperty("--logo-end", PASTEL_YELLOW);
    root.style.setProperty("--shadow-accent", accent.base);
    root.style.setProperty("--color-primary", accent.base);
    root.style.setProperty("--color-primary-hover", accent.hover);
    root.style.setProperty("--text-header", "#3d2f35");
  } else if (appearance === "light") {
    root.style.setProperty("--main-accent", "#1a1a1a");
    root.style.setProperty("--main-accent-hover", "#374151");
    root.style.setProperty("--soft-accent", "#f3f4f6");
    root.style.setProperty("--highlight-color", accent.soft);
    root.style.setProperty("--color-primary", accent.base);
    root.style.setProperty("--color-primary-hover", accent.hover);
    root.style.setProperty("--text-header", "#1a1a1a");
    root.style.setProperty("--app-bg", "#f8f9fa");
    root.style.setProperty("--card-bg", "#ffffff");
    root.style.setProperty("--text-main", "#1a1a1a");
    root.style.setProperty("--text-muted", "#6b7280");
    root.style.setProperty("--page-soft-bg", "#f3f4f6");
    root.style.setProperty("--sidebar-bg", "#ffffff");
    root.style.setProperty("--sidebar-bg-deep", "#f3f4f6");
    root.style.setProperty("--border-color", "#e5e7eb");
    root.style.setProperty("--text-on-accent", "#ffffff");
    root.style.setProperty("--accent-muted", accent.soft);
    root.style.setProperty("--logo-end", accent.base);
    root.style.setProperty("--shadow-accent", "#1a1a1a");
  } else {
    // Dark: white main accent; richer pastel accent for highlights (no yellow)
    const darkAccent = DARK_ACCENT_PALETTE[themeState.accent] || DARK_ACCENT_PALETTE.pink;

    root.style.setProperty("--text-header", "#ffffff");
    root.style.setProperty("--main-accent", "#ffffff");
    root.style.setProperty("--main-accent-hover", "#e8e8e8");
    root.style.setProperty("--color-primary", darkAccent.highlight);
    root.style.setProperty("--color-primary-hover", darkAccent.hover);
    root.style.setProperty("--soft-accent", darkAccent.soft);
    root.style.setProperty("--highlight-color", darkAccent.soft);
    root.style.setProperty("--app-bg", "#141424");
    root.style.setProperty("--card-bg", "#1e1e32");
    root.style.setProperty("--text-main", "#e8e8f0");
    root.style.setProperty("--text-muted", "#9494b0");
    root.style.setProperty("--page-soft-bg", "#181828");
    root.style.setProperty("--sidebar-bg", "#141424");
    root.style.setProperty("--sidebar-bg-deep", "#1e1e32");
    root.style.setProperty("--border-color", darkAccent.border);
    root.style.setProperty("--text-on-accent", "#141424");
    root.style.setProperty("--accent-muted", darkAccent.soft);
    root.style.setProperty("--logo-end", darkAccent.highlight);
    root.style.setProperty("--shadow-accent", darkAccent.highlight);
  }

  // Data attributes help CSS target mode-specific tweaks if needed
  document.body.setAttribute("data-appearance", appearance);
  document.body.setAttribute("data-accent", themeState.accent);

  applyEmojiTheme();
  updateThemeSettingsUI();
}

// Update all elements that use data-theme-emoji to match the selected accent
function applyEmojiTheme() {
  const emojiSet = EMOJI_THEMES[themeState.accent] || EMOJI_THEMES.pink;

  document.querySelectorAll("[data-theme-emoji]").forEach(function (element) {
    const role = element.getAttribute("data-theme-emoji");
    if (emojiSet[role]) {
      element.textContent = emojiSet[role];
    }
  });
}

// Mark the active buttons in the Settings panel
function updateThemeSettingsUI() {
  document.querySelectorAll('[data-setting-group="appearance"] .settings-option').forEach(function (btn) {
    btn.classList.toggle("active", btn.getAttribute("data-value") === themeState.appearance);
  });

  document.querySelectorAll('[data-setting-group="accent"] .settings-color-swatch').forEach(function (btn) {
    btn.classList.toggle("active", btn.getAttribute("data-value") === themeState.accent);
  });

  document.querySelectorAll('[data-setting-group="language"] .settings-option').forEach(function (btn) {
    btn.classList.toggle("active", btn.getAttribute("data-value") === themeState.language);
  });
}

// Wire up Appearance, Accent, and Language controls in Settings
function initThemeSettingsListeners() {
  document.querySelectorAll('[data-setting-group="appearance"] .settings-option').forEach(function (button) {
    button.addEventListener("click", function () {
      themeState.appearance = button.getAttribute("data-value");
      saveThemeSettings();
      applyTheme();
    });
  });

  document.querySelectorAll('[data-setting-group="accent"] .settings-color-swatch').forEach(function (button) {
    button.addEventListener("click", function () {
      themeState.accent = button.getAttribute("data-value");
      saveThemeSettings();
      applyTheme();
    });
  });

  document.querySelectorAll('[data-setting-group="language"] .settings-option').forEach(function (button) {
    button.addEventListener("click", function () {
      themeState.language = button.getAttribute("data-value");
      saveThemeSettings();
      updateThemeSettingsUI();
    });
  });
}

// Call this on page load before other UI initializes
function initTheme() {
  loadThemeSettings();
  applyTheme();
  initThemeSettingsListeners();
}
