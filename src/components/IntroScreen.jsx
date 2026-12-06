import { Moon, Sun } from "lucide-react";

export default function IntroScreen({ onStart, theme, onToggleTheme }) {
  const isDark = theme === "dark";

  return (
    <div className="fade-in flex min-h-dvh flex-col bg-bg text-fg">
      <header className="flex items-center justify-between px-5 pt-6 sm:px-10 sm:pt-8">
        <span className="text-[0.62rem] tracking-[0.45em] text-muted">LOCKIN</span>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          className="grid h-9 w-9 place-items-center rounded-full text-muted transition-colors duration-300 hover:text-fg focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-fg"
        >
          {isDark ? <Sun size={15} strokeWidth={1.5} /> : <Moon size={15} strokeWidth={1.5} />}
        </button>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
        <h1 className="text-[1.4rem] font-light tracking-[0.14em] sm:text-4xl sm:tracking-[0.2em] md:text-5xl lg:text-6xl">
          POMODORO METHOD
        </h1>
        <p className="mt-4 text-[0.68rem] tracking-[0.16em] text-muted sm:mt-5 sm:text-xs sm:tracking-[0.2em]">
          by Mohammad Lutza Zulkarnaen
        </p>

        <button type="button" onClick={onStart} className="btn-primary mt-12 sm:mt-16">
          START
        </button>
      </main>

      <footer className="pb-8 text-center text-[0.58rem] tracking-[0.3em] text-muted/80">
        FOCUS 40–60 MIN · BREAK 5 MIN
      </footer>
    </div>
  );
}
