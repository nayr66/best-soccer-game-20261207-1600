// audio-crowd.js — whistle, boot on ball, post clang and a crowd that swells at a goal, all synthesised.
export function createAudio() {
  let context = null;
  let muted = false;
  function ensureContext() {
    if (!context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) context = new AudioCtor();
    }
    if (context && context.state === 'suspended') context.resume();
    return context;
  }
  function tone(frequency, seconds, type = 'sine', volume = 0.08, slideTo = null) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + seconds);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + seconds);
  }
  function noise(seconds, volume, filterFrequency) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFrequency;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start();
  }
  return {
    unlock: ensureContext,
    toggleMute() { muted = !muted; return muted; },
    isMuted: () => muted,
    kick(power = 0.5) { tone(92 + power * 40, 0.11, 'sine', 0.10 + power * 0.08, 48); noise(0.05, 0.025, 900); },
    whistle(long = false) { tone(2350, long ? 0.72 : 0.28, 'square', 0.028, 2250); },
    post() { tone(1180, 0.42, 'triangle', 0.09, 860); },
    tackle() { noise(0.14, 0.07, 420); },
    crowdSwell() { noise(2.4, 0.16, 760); noise(1.8, 0.10, 1250); tone(523, 0.5, 'triangle', 0.035); },
    crowdGroan() { noise(1.1, 0.08, 360); },
    save() { noise(0.22, 0.09, 650); tone(210, 0.18, 'sine', 0.07, 130); },
  };
}
