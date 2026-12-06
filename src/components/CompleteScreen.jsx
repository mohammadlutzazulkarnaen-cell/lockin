export default function CompleteScreen({
  mode,
  duration,
  focusMinutes,
  round = 1,
  rounds = 1,
  onStartBreak,
  onStartFocus,
  onHome,
}) {
  const isFocus = mode === "focus";
  const minutes = Math.round(duration / 60);
  const isLastRound = round >= rounds;
  const nextRound = isLastRound ? 1 : round + 1;

  return (
    <div className="fade-in flex min-h-dvh flex-col bg-bg text-fg">
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <p className="text-[0.58rem] tracking-[0.42em] text-muted">
          {isFocus ? "SESSION COMPLETE" : "BREAK COMPLETE"}
        </p>

        <h1 className="mt-7 text-4xl font-light tracking-[0.08em] sm:mt-8 sm:text-6xl">
          {isFocus ? (isLastRound && rounds > 1 ? "CYCLE COMPLETE" : "LOCKED IN") : "BREAK OVER"}
        </h1>

        {rounds > 1 && (
          <p className="mt-6 text-[0.58rem] tracking-[0.4em] text-muted">
            {isFocus ? `ROUND ${round} OF ${rounds}` : `${round} OF ${rounds} ROUNDS DONE`}
          </p>
        )}

        <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">
          {isFocus
            ? isLastRound && rounds > 1
              ? `${minutes} minutes of full focus. All ${rounds} rounds are done.`
              : `${minutes} minutes of full focus. Take a short break.`
            : rounds > 1
              ? isLastRound
                ? "Five minutes off. Your cycle is done — start over or head home."
                : `Five minutes off. Round ${nextRound} is next.`
              : "Five minutes off. Ready to lock in again?"}
        </p>

        <div className="mt-12 flex flex-col items-center gap-6">
          <button
            type="button"
            onClick={isFocus ? onStartBreak : onStartFocus}
            className="btn-primary"
          >
            {isFocus
              ? "START 5 MIN BREAK"
              : rounds > 1
                ? `START ${focusMinutes} MIN FOCUS · ROUND ${nextRound}`
                : `START ${focusMinutes} MIN FOCUS`}
          </button>

          <button type="button" onClick={onHome} className="btn-ghost">
            BACK TO HOME
          </button>
        </div>
      </main>
    </div>
  );
}
