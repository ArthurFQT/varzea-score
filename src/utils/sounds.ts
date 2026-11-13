let sharedContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!sharedContext || sharedContext.state === "closed") {
    sharedContext = new AudioContextClass();
  }
  return sharedContext;
}

// iOS re-suspends an idle AudioContext on its own, so this must run on every tap, not just the first.
export function unlockAudio() {
  const context = getAudioContext();
  if (!context || context.state === "running") return;

  void context.resume();

  const buffer = context.createBuffer(1, 1, context.sampleRate);
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  source.start(0);
}

function playBeeps(offsets: number[], peakGain: number, fadeOutAt: number, toneLength: number, frequency: number) {
  const context = getAudioContext();
  if (!context) return;
  if (context.state === "suspended") void context.resume();

  const gain = context.createGain();
  gain.connect(context.destination);
  gain.gain.setValueAtTime(0.0001, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(peakGain, context.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + fadeOutAt);

  offsets.forEach((offset) => {
    const oscillator = context.createOscillator();
    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(frequency, context.currentTime + offset);
    oscillator.connect(gain);
    oscillator.start(context.currentTime + offset);
    oscillator.stop(context.currentTime + offset + toneLength);
  });
}

export function playCountdownTick() {
  playBeeps([0], 0.4, 0.18, 0.16, 660);
}

export function playMatchEndSound() {
  playBeeps([0, 0.28, 0.56, 0.84, 1.12], 1, 1.8, 0.16, 880);
}

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

if (typeof document !== "undefined") {
  const events: (keyof DocumentEventMap)[] = ["pointerdown", "touchstart", "keydown"];
  events.forEach((event) => document.addEventListener(event, unlockAudio, { passive: true }));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") unlockAudio();
  });
}
