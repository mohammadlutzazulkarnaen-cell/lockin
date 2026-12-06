export const FOCUS_MIN = 40;
export const FOCUS_MAX = 60;
export const FOCUS_PRESETS = [40, 45, 50, 55, 60];
export const BREAK_MINUTES = 5;
export const BREAK_SECONDS = BREAK_MINUTES * 60;
export const ROUNDS_MIN = 1;
export const ROUNDS_MAX = 5;
export const ROUNDS_OPTIONS = [1, 2, 3, 4, 5];

const PREFS_KEY = "lockin.prefs.v1";

export const DEFAULT_PREFS = {
  theme: "dark",
  sound: true,
  focusMinutes: FOCUS_MIN,
  rounds: ROUNDS_MIN,
};

export function clampFocusMinutes(value) {
  const minutes = Number(value);
  if (!Number.isFinite(minutes)) return DEFAULT_PREFS.focusMinutes;
  return Math.min(FOCUS_MAX, Math.max(FOCUS_MIN, Math.round(minutes)));
}

export function clampRounds(value) {
  const rounds = Number(value);
  if (!Number.isFinite(rounds)) return DEFAULT_PREFS.rounds;
  return Math.min(ROUNDS_MAX, Math.max(ROUNDS_MIN, Math.round(rounds)));
}

export function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== "object") return DEFAULT_PREFS;
    return {
      theme: parsed.theme === "light" ? "light" : "dark",
      sound: parsed.sound !== false,
      focusMinutes: clampFocusMinutes(parsed.focusMinutes),
      rounds: clampRounds(parsed.rounds),
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    /* storage unavailable — the timer still works for this visit */
  }
}
