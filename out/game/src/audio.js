// Every sound is a tiny WebAudio bleep synthesized here: no files, no network. The context is
// created on the first gesture, as browsers require.

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let ambient = null;

  function ensure() {
    if (ctx) return ctx;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
    return ctx;
  }

  function tone(freq, duration, type = 'sine', volume = 0.5, slide = 1, delay = 0) {
    const c = ensure();
    if (!c || muted) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq * slide), t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain).connect(master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  function noise(duration, volume = 0.25, cutoff = 900) {
    const c = ensure();
    if (!c || muted) return;
    const frames = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, frames, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames) ** 2;
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    const gain = c.createGain();
    gain.gain.value = volume;
    src.connect(filter).connect(gain).connect(master);
    src.start();
  }

  const sounds = {
    mine: () => { noise(0.07, 0.35, 1600); tone(150, 0.06, 'square', 0.12, 0.7); },
    place: () => { tone(220, 0.08, 'triangle', 0.3, 1.4); noise(0.04, 0.12, 700); },
    plant: () => { tone(420, 0.1, 'sine', 0.28, 1.5); tone(620, 0.12, 'sine', 0.18, 1.4, 0.07); },
    stage: () => { tone(520, 0.08, 'sine', 0.16, 1.2); },
    bloom: () => { [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'sine', 0.2, 1.02, i * 0.07)); },
    harvest: () => { tone(880, 0.1, 'triangle', 0.24, 1.3); tone(1174, 0.16, 'triangle', 0.18, 1.1, 0.07); },
    seed: () => { tone(760, 0.08, 'square', 0.12, 1.5); },
    jump: () => { tone(300, 0.1, 'sine', 0.14, 1.6); },
    splash: () => { tone(180, 0.3, 'sine', 0.24, 0.4); noise(0.2, 0.18, 500); },
    win: () => { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.55, 'sine', 0.24, 1.01, i * 0.13)); },
    deny: () => { tone(130, 0.12, 'square', 0.14, 0.8); },
  };

  function play(name) {
    const sound = sounds[name];
    if (sound) sound();
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }

  function startAmbient() {
    const c = ensure();
    if (!c || ambient || muted) return;
    const gain = c.createGain();
    gain.gain.value = 0.035;
    gain.connect(master);
    const a = c.createOscillator();
    const b = c.createOscillator();
    a.type = 'sine';
    b.type = 'sine';
    a.frequency.value = 98;
    b.frequency.value = 147;
    a.connect(gain);
    b.connect(gain);
    a.start();
    b.start();
    ambient = { a, b, gain };
  }

  function setNight(isNight) {
    if (!ambient) return;
    const t = ctx.currentTime;
    ambient.a.frequency.linearRampToValueAtTime(isNight ? 82 : 98, t + 1.5);
    ambient.b.frequency.linearRampToValueAtTime(isNight ? 123 : 147, t + 1.5);
    ambient.gain.gain.linearRampToValueAtTime(isNight ? 0.05 : 0.028, t + 1.5);
  }

  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.22;
    return muted;
  }

  return { play, startAmbient, setNight, toggleMute, get muted() { return muted; } };
}
