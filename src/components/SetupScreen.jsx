import { Maximize, Minimize, Moon, Sun, Volume2, VolumeX } from "lucide-react";
import { FOCUS_MAX, FOCUS_MIN, FOCUS_PRESETS, ROUNDS_OPTIONS } from "../lib/prefs";
import { formatTime } from "../lib/time";

function IconButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid h-9 w-9 place-items-center rounded-full text-muted transition-colors duration-300 hover:text-fg focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-fg"
    >
      {children}
    </button>
  );
}

function ModeButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`relative pb-2 text-[0.66rem] tracking-[0.3em] transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-fg ${
        active ? "text-fg" : "text-muted hover:text-accent"
      }`}
    >
      {children}
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 bottom-0 h-px bg-fg transition-opacity duration-300 ${
          active ? "opacity-100" : "opacity-0"
        }`}
      />
    </button>
  );
}

export default function SetupScreen({
  mode,
  onModeChange,
  focusMinutes,
  onFocusMinutesChange,
  rounds,
  onRoundsChange,
  pausedRemaining,
  onStart,
  onResume,
  onEnd,
  onHome,
  soundOn,
  onToggleSound,
  theme,
  onToggleTheme,
  isFullscreen,
  onToggleFullscreen,
}) {
  const isDark = theme === "dark";
  const isPaused = typeof pausedRemaining === "number";
  const display = mode === "break" ? formatTime(5 * 60) : formatTime(focusMinutes * 60);

  return (
    <div className="fade-in flex min-h-dvh flex-col bg-bg text-fg">
      <header className="flex items-center justify-between px-5 pt-6 sm:px-10 sm:pt-8">
        <button
          type="button"
          onClick={onHome}
          className="text-[0.62rem] tracking-[0.45em] text-muted transition-colors duration-300 hover:text-fg"
        >
          LOCKIN
        </button>

        <div className="flex items-center">
          <IconButton
            label={soundOn ? "Mute completion sound" : "Enable completion sound"}
            onClick={onToggleSound}
          >
            {soundOn ? (
              <Volume2 size={15} strokeWidth={1.5} />
            ) : (
              <VolumeX size={15} strokeWidth={1.5} />
            )}
          </IconButton>

          <IconButton
            label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            onClick={onToggleFullscreen}
          >
            {isFullscreen ? (
              <Minimize size={15} strokeWidth={1.5} />
            ) : (
              <Maximize size={15} strokeWidth={1.5} />
            )}
          </IconButton>

          <IconButton
            label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={onToggleTheme}
          >
            {isDark ? <Sun size={15} strokeWidth={1.5} /> : <Moon size={15} strokeWidth={1.5} />}
          </IconButton>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-5 py-10">
        {isPaused ? (
          <div className="fade-in flex flex-col items-center">
            <p className="text-[0.6rem] tracking-[0.4em] text-muted">PAUSED</p>
            <p className="timer-digits mt-6 sm:mt-8">{formatTime(pausedRemaining)}</p>

            <div className="mt-10 flex flex-col items-center gap-6 sm:mt-12">
              <button type="button" onClick={onResume} className="btn-primary">
                RESUME
              </button>
              <button type="button" onClick={onEnd} className="btn-ghost">
                END SESSION
              </button>
            </div>
          </div>
        ) : (
          <>
            <div role="tablist" aria-label="Timer mode" className="flex items-center gap-8">
              <ModeButton active={mode === "focus"} onClick={() => onModeChange("focus")}>
                FOCUS
              </ModeButton>
              <ModeButton active={mode === "break"} onClick={() => onModeChange("break")}>
                BREAK
              </ModeButton>
            </div>

            <p className="timer-digits mt-10 sm:mt-14" aria-live="off">
              {display}
            </p>

            <div className="mt-10 w-full max-w-xs sm:mt-12 sm:max-w-sm">
              <div className="mb-7 flex flex-wrap items-center justify-center gap-2">
                <span className="mr-1 text-[0.58rem] tracking-[0.28em] text-muted">ROUNDS</span>
                {ROUNDS_OPTIONS.map((option) => {
                  const active = rounds === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => onRoundsChange(option)}
                      aria-pressed={active}
                      aria-label={`${option} ${option === 1 ? "round" : "rounds"} of focus and break`}
                      className={`min-w-9 rounded-full border px-2.5 py-1.5 text-[0.62rem] tabular-nums tracking-[0.12em] transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-fg ${
                        active
                          ? "border-fg/70 text-fg"
                          : "border-line text-muted hover:border-muted hover:text-fg"
                      }`}
                    >
                      {option}×
                    </button>
                  );
                })}
              </div>

              {mode === "focus" ? (
                <>
                  <div className="flex items-center justify-center gap-2">
                    {FOCUS_PRESETS.map((minutes) => {
                      const active = focusMinutes === minutes;
                      return (
                        <button
                          key={minutes}
                          type="button"
                          onClick={() => onFocusMinutesChange(minutes)}
                          aria-pressed={active}
                          aria-label={`${minutes} minutes`}
                          className={`min-w-11 rounded-full border px-3 py-1.5 text-[0.66rem] tabular-nums tracking-[0.16em] transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-fg ${
                            active
                              ? "border-fg/70 text-fg"
                              : "border-line text-muted hover:border-muted hover:text-fg"
                          }`}
                        >
                          {minutes}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-7 flex items-center gap-4">
                    <span className="text-[0.58rem] tracking-[0.28em] text-muted">CUSTOM</span>
                    <input
                      type="range"
                      min={FOCUS_MIN}
                      max={FOCUS_MAX}
                      step={1}
                      value={focusMinutes}
                      onChange={(event) => onFocusMinutesChange(Number(event.target.value))}
                      aria-label="Custom focus duration in minutes"
                      className="lockin-range flex-1"
                    />
                    <span className="w-16 text-right text-[0.66rem] tabular-nums tracking-[0.16em] text-fg">
                      {focusMinutes} MIN
                    </span>
                  </div>
                </>
              ) : (
                <p className="text-center text-[0.58rem] tracking-[0.28em] text-muted">
                  SHORT BREAK · 5 MIN · FIXED
                </p>
              )}
              {rounds > 1 && (
                <p className="mt-7 text-center text-[0.58rem] tracking-[0.28em] text-muted/80">
                  {rounds} FOCUS ROUNDS · BREAK AFTER EACH
                </p>
              )}
            </div>

            <button type="button" onClick={onStart} className="btn-primary mt-10 sm:mt-12">
              START
            </button>
          </>
        )}
      </main>

      <footer className="hidden pb-8 text-center text-[0.58rem] tracking-[0.28em] text-muted/80 sm:block">
        SPACE START / PAUSE · R RESET · ESC EXIT FOCUS MODE
      </footer>
    </div>
  );
}
