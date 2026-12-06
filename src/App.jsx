import { useCallback, useEffect, useMemo, useState } from "react";
import CompleteScreen from "./components/CompleteScreen";
import FocusView from "./components/FocusView";
import IntroScreen from "./components/IntroScreen";
import SetupScreen from "./components/SetupScreen";
import { useFullscreen } from "./hooks/useFullscreen";
import { useWakeLock } from "./hooks/useWakeLock";
import {
  BREAK_MINUTES,
  BREAK_SECONDS,
  clampFocusMinutes,
  clampRounds,
  loadPrefs,
  savePrefs,
} from "./lib/prefs";
import { loadSession, saveSession } from "./lib/session";
import { playChime, primeAudio } from "./lib/sound";

/** Rehydrate from localStorage using real timestamps, not a ticking counter. */
function restore() {
  const stored = loadSession();
  if (!stored) return { session: null, view: "intro" };

  if (stored.status === "running") {
    if (stored.endsAt && stored.endsAt > Date.now()) {
      return { session: stored, view: "focus" };
    }
    return {
      session: { ...stored, status: "complete", endsAt: null, remaining: 0 },
      view: "complete",
    };
  }

  return {
    session: stored,
    view: stored.status === "complete" ? "complete" : "focus",
  };
}

export default function App() {
  const boot = useMemo(restore, []);
  const [prefs, setPrefs] = useState(loadPrefs);
  const [session, setSession] = useState(boot.session);
  const [view, setView] = useState(boot.view);
  const [mode, setMode] = useState(boot.session?.mode ?? "focus");
  const [now, setNow] = useState(() => Date.now());

  const { isFullscreen, toggle: toggleFullscreen } = useFullscreen();
  const isRunning = session?.status === "running";

  useWakeLock(isRunning);

  useEffect(() => {
    document.documentElement.classList.toggle("light", prefs.theme === "light");
  }, [prefs.theme]);

  useEffect(() => {
    savePrefs(prefs);
  }, [prefs]);

  useEffect(() => {
    saveSession(session);
  }, [session]);

  useEffect(() => {
    if (!isRunning) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(id);
  }, [isRunning, session?.endsAt]);

  const remaining = !session
    ? 0
    : session.status === "running"
      ? Math.max(0, Math.ceil(((session.endsAt ?? 0) - now) / 1000))
      : session.remaining;

  const startSession = useCallback((nextMode, minutes, round = 1, rounds = 1) => {
    primeAudio();
    const duration = nextMode === "break" ? BREAK_SECONDS : clampFocusMinutes(minutes) * 60;
    setMode(nextMode);
    setSession({
      mode: nextMode,
      duration,
      status: "running",
      endsAt: Date.now() + duration * 1000,
      remaining: duration,
      round: Math.min(rounds, Math.max(1, Math.round(round))),
      rounds: Math.max(1, Math.round(rounds)),
    });
    setNow(Date.now());
    setView("focus");
  }, []);

  const startFocus = useCallback(
    (round = 1) => startSession("focus", prefs.focusMinutes, round, prefs.rounds),
    [startSession, prefs.focusMinutes, prefs.rounds],
  );

  const startBreak = useCallback(
    (round = 1) => startSession("break", BREAK_MINUTES, round, prefs.rounds),
    [startSession, prefs.rounds],
  );

  const pause = useCallback(() => {
    setSession((current) => {
      if (!current || current.status !== "running") return current;
      const left = Math.max(0, Math.ceil(((current.endsAt ?? 0) - Date.now()) / 1000));
      if (left <= 0) return { ...current, status: "complete", endsAt: null, remaining: 0 };
      return { ...current, status: "paused", endsAt: null, remaining: left };
    });
  }, []);

  const resume = useCallback(() => {
    setSession((current) => {
      if (!current || current.status !== "paused" || current.remaining <= 0) return current;
      return {
        ...current,
        status: "running",
        endsAt: Date.now() + current.remaining * 1000,
      };
    });
    setNow(Date.now());
  }, []);

  const togglePause = useCallback(() => {
    if (session?.status === "running") pause();
    else if (session?.status === "paused") resume();
  }, [session?.status, pause, resume]);

  useEffect(() => {
    if (session?.status !== "running") return;
    if ((session.endsAt ?? 0) - now > 0) return;

    setSession((current) =>
      current && current.status === "running"
        ? { ...current, status: "complete", endsAt: null, remaining: 0 }
        : current,
    );
    if (prefs.sound) playChime();
  }, [now, session, prefs.sound]);

  const endSession = useCallback(() => {
    setSession(null);
    setView("setup");
  }, []);

  const goToIntro = useCallback(() => setView("intro"), []);

  const goToTimer = useCallback(() => {
    setSession(null);
    setView("setup");
  }, []);

  const updateFocusMinutes = useCallback((value) => {
    setPrefs((current) => ({ ...current, focusMinutes: clampFocusMinutes(value) }));
  }, []);

  const updateRounds = useCallback((value) => {
    setPrefs((current) => ({ ...current, rounds: clampRounds(value) }));
  }, []);

  const toggleSound = useCallback(() => {
    setPrefs((current) => ({ ...current, sound: !current.sound }));
  }, []);

  const toggleTheme = useCallback(() => {
    setPrefs((current) => ({
      ...current,
      theme: current.theme === "dark" ? "light" : "dark",
    }));
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      const target = event.target;
      const typing =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (event.key === "Escape") {
        if (event.shiftKey) {
          if (session && session.status !== "complete") {
            event.preventDefault();
            endSession();
          }
          return;
        }
        if (view === "focus" && session?.status === "paused") {
          event.preventDefault();
          setView("setup");
        }
        return;
      }

      if (typing) return;

      if (event.code === "Space" || event.key === " ") {
        if (view === "intro") {
          event.preventDefault();
          setView("setup");
          return;
        }
        if (session?.status === "running" || session?.status === "paused") {
          event.preventDefault();
          togglePause();
          setView("focus");
          return;
        }
        if (!session) {
          event.preventDefault();
          if (mode === "break") startBreak();
          else startFocus();
        }
        return;
      }

      if (event.key === "r" || event.key === "R") {
        if (session?.status === "running") return;
        event.preventDefault();
        setSession(null);
        setView("setup");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [session, view, mode, togglePause, startBreak, startFocus, endSession]);

  if (view === "intro") {
    return <IntroScreen onStart={() => setView("setup")} theme={prefs.theme} onToggleTheme={toggleTheme} />;
  }

  if (session?.status === "complete") {
    const rounds = session.rounds ?? 1;
    const round = session.round ?? 1;
    const nextRound = round < rounds ? round + 1 : 1;

    return (
      <CompleteScreen
        mode={session.mode}
        duration={session.duration}
        focusMinutes={prefs.focusMinutes}
        round={round}
        rounds={rounds}
        onStartBreak={() => startBreak(round)}
        onStartFocus={() => (session.mode === "break" ? startFocus(nextRound) : startFocus(1))}
        onHome={goToTimer}
      />
    );
  }

  if (session && view === "focus") {
    return (
      <FocusView
        remaining={remaining}
        paused={session.status === "paused"}
        onTogglePause={togglePause}
        onEnd={endSession}
      />
    );
  }

  return (
    <SetupScreen
      mode={mode}
      onModeChange={setMode}
      focusMinutes={prefs.focusMinutes}
      onFocusMinutesChange={updateFocusMinutes}
      rounds={prefs.rounds}
      onRoundsChange={updateRounds}
      pausedRemaining={session?.status === "paused" ? remaining : undefined}
      onStart={() => (mode === "break" ? startBreak() : startFocus())}
      onResume={() => {
        resume();
        setView("focus");
      }}
      onEnd={endSession}
      onHome={goToIntro}
      soundOn={prefs.sound}
      onToggleSound={toggleSound}
      theme={prefs.theme}
      onToggleTheme={toggleTheme}
      isFullscreen={isFullscreen}
      onToggleFullscreen={toggleFullscreen}
    />
  );
}
