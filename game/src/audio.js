// Sunny Acres: tiny synthesized sounds, no audio files. Everything is a
// short oscillator or filtered-noise blip through one AudioContext, created
// on the first user gesture so browsers allow it.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freq, dur, type, gainValue, when = 0) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(gainValue, ctx.currentTime + when);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + when);
      osc.stop(ctx.currentTime + when + dur);
    } catch { /* sound is decoration, never a failure */ }
  }

  function noise(dur, gainValue) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    try {
      const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      gain.gain.value = gainValue;
      source.buffer = buffer;
      source.connect(gain).connect(ctx.destination);
      source.start();
    } catch { /* sound is decoration, never a failure */ }
  }

  return {
    plant() { tone(420, 0.09, 'sine', 0.12); tone(640, 0.12, 'sine', 0.1, 0.07); },
    water() { noise(0.25, 0.08); },
    harvest() { tone(880, 0.1, 'triangle', 0.14); tone(1320, 0.16, 'triangle', 0.12, 0.08); },
    squash() { tone(180, 0.12, 'square', 0.1); },
    denied() { tone(160, 0.12, 'sawtooth', 0.06); },
    day() { tone(523, 0.12, 'sine', 0.1); tone(784, 0.2, 'sine', 0.1, 0.1); },
    over() { tone(392, 0.25, 'triangle', 0.12); tone(262, 0.4, 'triangle', 0.12, 0.2); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
  };
}
