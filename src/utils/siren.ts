let audioCtx: AudioContext | null = null;
let alarmInterval: number | null = null;

function playToneBurst(): void {
  try {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(660, now + 0.18);
    osc.frequency.setValueAtTime(880, now + 0.36);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.22, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + 0.58);
  } catch {
    // Browser autoplay policy may block audio until user interaction
  }
}

export function startEmergencySiren(): void {
  if (alarmInterval !== null) return;
  playToneBurst();
  alarmInterval = window.setInterval(() => {
    playToneBurst();
  }, 1600);
}

export function stopEmergencySiren(): void {
  if (alarmInterval !== null) {
    window.clearInterval(alarmInterval);
    alarmInterval = null;
  }
}
