import { FOCUS_MAX, FOCUS_MIN, ROUNDS_MAX, ROUNDS_MIN } from "./prefs";

const SESSION_KEY = "lockin.session.v1";

const MODES = ["focus", "break"];
const STATUSES = ["running", "paused", "complete"];

function normaliseRounds(value) {
  const rounds = Number(value);
  if (!Number.isFinite(rounds)) return ROUNDS_MIN;
  return Math.min(ROUNDS_MAX, Math.max(ROUNDS_MIN, Math.round(rounds)));
}

function isValid(session) {
  if (!session || typeof session !== "object") return false;
  if (!MODES.includes(session.mode)) return false;
  if (!STATUSES.includes(session.status)) return false;
  if (typeof session.duration !== "number") return false;
  if (session.duration < 60 || session.duration > 60 * 60) return false;
  if (typeof session.remaining !== "number" || session.remaining < 0) return false;
  if (session.status === "running" && typeof session.endsAt !== "number") return false;
  return true;
}

export function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (!isValid(parsed)) return null;
    const rounds = normaliseRounds(parsed.rounds);
    const round = Math.min(rounds, normaliseRounds(parsed.round));
    return {
      mode: parsed.mode,
      status: parsed.status,
      duration: Math.round(parsed.duration),
      remaining: Math.max(0, Math.round(parsed.remaining)),
      endsAt: typeof parsed.endsAt === "number" ? parsed.endsAt : null,
      round,
      rounds,
    };
  } catch {
    return null;
  }
}

export function saveSession(session) {
  try {
    if (!session) {
      localStorage.removeItem(SESSION_KEY);
      return;
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* storage unavailable — the timer still works for this visit */
  }
}

export { FOCUS_MIN, FOCUS_MAX };
