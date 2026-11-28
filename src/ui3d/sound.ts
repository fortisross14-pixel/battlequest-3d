/**
 * Battle sound (BattleQuest 3D), made with Web Audio: no sound files. Horn at the start,
 * volleys, gunfire, clashes at contact, a fanfare or a lament at the end, and wind or rain
 * under it all. Muting is remembered per device.
 */
const MUTE_KEY = 'battlequest3d.muted';

class Sound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private ambient: { src: AudioBufferSourceNode; gain: GainNode }[] = [];
  private last = new Map<string, number>();
  muted = readMuted();

  /** Browsers start audio only after a tap or click. */
  unlock(): void {
    if (!this.ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.7;
      this.master.connect(this.ctx.destination);
      const n = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
      const d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.noise = n;
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  setMuted(m: boolean): void {
    this.muted = m;
    try {
      localStorage.setItem(MUTE_KEY, m ? '1' : '0');
    } catch {
      /* storage may be blocked */
    }
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.7, this.ctx.currentTime, 0.05);
  }

  /** At most one of each kind per `gap` seconds (a volley of many units is one sound). */
  private ok(kind: string, gap: number): boolean {
    if (!this.ctx || this.muted) return false;
    const t = this.ctx.currentTime;
    if ((this.last.get(kind) ?? -1) + gap > t) return false;
    this.last.set(kind, t);
    return true;
  }

  private burst(opts: { type: BiquadFilterType; freq: number; to?: number; q?: number; gain: number; dur: number; at?: number }): void {
    const c = this.ctx!;
    const t = c.currentTime + (opts.at ?? 0);
    const src = c.createBufferSource();
    src.buffer = this.noise;
    src.playbackRate.value = 0.8 + Math.random() * 0.4;
    const f = c.createBiquadFilter();
    f.type = opts.type;
    f.Q.value = opts.q ?? 1;
    f.frequency.setValueAtTime(opts.freq, t);
    if (opts.to) f.frequency.exponentialRampToValueAtTime(opts.to, t + opts.dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(opts.gain, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + opts.dur);
    src.connect(f).connect(g).connect(this.master!);
    src.start(t, Math.random());
    src.stop(t + opts.dur + 0.05);
  }

  private tone(freq: number, dur: number, opts: { type?: OscillatorType; gain?: number; at?: number; glide?: number } = {}): void {
    const c = this.ctx!;
    const t = c.currentTime + (opts.at ?? 0);
    const o = c.createOscillator();
    o.type = opts.type ?? 'triangle';
    o.frequency.setValueAtTime(freq, t);
    if (opts.glide) o.frequency.exponentialRampToValueAtTime(freq * opts.glide, t + dur);
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 1800;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(opts.gain ?? 0.15, t + 0.06);
    g.gain.setValueAtTime(opts.gain ?? 0.15, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f).connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  horn(): void {
    if (!this.ok('horn', 2)) return;
    this.tone(146.8, 1.4, { type: 'sawtooth', gain: 0.12, glide: 1.02 });
    this.tone(220, 1.1, { type: 'sawtooth', gain: 0.08, at: 0.35 });
  }

  volley(): void {
    if (!this.ok('volley', 0.35)) return;
    this.burst({ type: 'bandpass', freq: 2600, to: 700, q: 1.4, gain: 0.12, dur: 0.6 });
  }

  gun(): void {
    if (!this.ok('gun', 0.25)) return;
    this.burst({ type: 'lowpass', freq: 900, to: 120, gain: 0.5, dur: 0.45 });
    this.burst({ type: 'highpass', freq: 3000, gain: 0.15, dur: 0.06 });
  }

  cannon(): void {
    if (!this.ok('cannon', 0.4)) return;
    this.burst({ type: 'lowpass', freq: 400, to: 60, gain: 0.8, dur: 1.2 });
  }

  clash(): void {
    if (!this.ok('clash', 0.18)) return;
    for (let i = 0; i < 4; i++) {
      const at = i * (0.05 + Math.random() * 0.06);
      this.burst({ type: 'highpass', freq: 2200 + Math.random() * 1500, gain: 0.14, dur: 0.12, at });
      this.tone(1800 + Math.random() * 900, 0.18, { type: 'square', gain: 0.025, at });
    }
    this.burst({ type: 'lowpass', freq: 300, gain: 0.25, dur: 0.35 });
  }

  rout(): void {
    if (!this.ok('rout', 1.5)) return;
    this.burst({ type: 'bandpass', freq: 700, to: 400, q: 0.7, gain: 0.12, dur: 1.2 });
  }

  fanfare(): void {
    if (!this.ctx || this.muted) return;
    [261.6, 329.6, 392, 523.3].forEach((f, i) => this.tone(f, i === 3 ? 1.4 : 0.32, { type: 'sawtooth', gain: 0.09, at: i * 0.2 }));
  }

  lament(): void {
    if (!this.ctx || this.muted) return;
    [220, 207.7, 174.6].forEach((f, i) => this.tone(f, 0.9, { type: 'triangle', gain: 0.12, at: i * 0.55 }));
  }

  /** A heavy seal or star landing. */
  stamp(): void {
    if (!this.ctx || this.muted) return;
    this.burst({ type: 'lowpass', freq: 500, to: 80, gain: 0.5, dur: 0.35 });
    this.tone(98, 0.3, { type: 'triangle', gain: 0.18 });
  }

  /** A bright chime (a card turning, a coin). */
  chime(pitch = 1): void {
    if (!this.ctx || this.muted) return;
    this.tone(880 * pitch, 0.5, { type: 'sine', gain: 0.08 });
    this.tone(1320 * pitch, 0.4, { type: 'sine', gain: 0.05, at: 0.04 });
  }

  /** Air moving (a page, a card flying). */
  whoosh(): void {
    if (!this.ctx || this.muted) return;
    this.burst({ type: 'bandpass', freq: 600, to: 2400, q: 0.8, gain: 0.1, dur: 0.35 });
  }

  /** The pack bursting open. */
  burstOpen(): void {
    if (!this.ctx || this.muted) return;
    this.burst({ type: 'lowpass', freq: 1400, to: 90, gain: 0.55, dur: 0.7 });
    [523.3, 659.3, 784, 1046.5].forEach((f, i) => this.tone(f, 0.6, { type: 'triangle', gain: 0.06, at: 0.08 + i * 0.07 }));
  }

  /** Wind under the battle, and rain if it rains. */
  startAmbient(rain: boolean, wind: number): void {
    this.stopAmbient();
    if (!this.ctx || !this.noise) return;
    const layer = (type: BiquadFilterType, freq: number, gain: number) => {
      const c = this.ctx!;
      const src = c.createBufferSource();
      src.buffer = this.noise;
      src.loop = true;
      const f = c.createBiquadFilter();
      f.type = type;
      f.frequency.value = freq;
      const g = c.createGain();
      g.gain.value = 0;
      g.gain.setTargetAtTime(gain, c.currentTime, 1.5);
      src.connect(f).connect(g).connect(this.master!);
      src.start();
      this.ambient.push({ src, gain: g });
    };
    layer('lowpass', 380, 0.03 + wind * 0.05);
    if (rain) layer('highpass', 2500, 0.06);
  }

  stopAmbient(): void {
    for (const a of this.ambient) {
      try {
        a.gain.gain.setTargetAtTime(0, this.ctx!.currentTime, 0.3);
        a.src.stop(this.ctx!.currentTime + 1.2);
      } catch {
        /* already stopped */
      }
    }
    this.ambient = [];
  }
}

function readMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export const sound = new Sound();
