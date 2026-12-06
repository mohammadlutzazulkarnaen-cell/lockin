let context = null;

function getContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!context) context = new AudioContextClass();
  if (context.state === "suspended") context.resume().catch(() => {});
  return context;
}

/** Called inside a user gesture so the completion chime is allowed to play later. */
export function primeAudio() {
  try {
    getContext();
  } catch {
    /* audio unavailable */
  }
}

/** Short, soft three-note chime generated with the Web Audio API. */
export function playChime() {
  try {
    const audio = getContext();
    if (!audio) return;

    const start = audio.currentTime + 0.02;
    const notes = [880, 1174.66, 1567.98];

    notes.forEach((frequency, index) => {
      const at = start + index * 0.17;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, at);

      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.2, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.85);

      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(at);
      oscillator.stop(at + 0.9);
    });
  } catch {
    /* audio unavailable */
  }
}
