import { formatTime } from "../lib/time";

export default function FocusView({ remaining, paused, onTogglePause, onEnd }) {
  return (
    <div className="fade-in fixed inset-0 flex items-center justify-center overflow-hidden bg-bg select-none">
      <button
        type="button"
        onClick={onTogglePause}
        aria-label={paused ? "Resume session" : "Pause session"}
        className="timer-digits timer-digits--focus cursor-pointer bg-transparent px-2 text-center outline-none transition-opacity duration-300 focus-visible:opacity-70"
      >
        {formatTime(remaining)}
      </button>

      {paused && (
        <div className="fade-in absolute inset-x-0 bottom-0 flex flex-col items-center gap-4 px-6 pb-8 sm:gap-5 sm:pb-10">
          <p className="text-[0.58rem] tracking-[0.42em] text-muted">PAUSED</p>

          <p className="text-[0.55rem] tracking-[0.22em] text-muted/80 sm:hidden">TAP THE TIME TO RESUME</p>

          <div className="hidden items-center gap-6 text-[0.55rem] tracking-[0.22em] text-muted/80 sm:flex">
            <span>SPACE RESUME</span>
            <span aria-hidden="true">·</span>
            <span>ESC EXIT</span>
            <span aria-hidden="true">·</span>
            <span>SHIFT + ESC END</span>
          </div>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onEnd();
            }}
            className="btn-ghost"
          >
            END SESSION
          </button>
        </div>
      )}
    </div>
  );
}
