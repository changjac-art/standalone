// PAX TERRA · Sacred Cathedral Soundscape, Authentic Continuous Background Cathedral Bronze Bells ("噹～噹～教堂鐘聲"),
// Physical Brass Sleigh Jingle Bells, Joyful Gift-Toss Chime, "Silent Night" & "Jingle Bells"

const SILENT_NIGHT_SCORE = [
  { m: 392.00, b: 130.81, c: [261.63, 329.63], d: 1.5 },
  { m: 440.00, b: 130.81, c: [261.63, 329.63], d: 0.5 },
  { m: 392.00, b: 130.81, c: [261.63, 329.63], d: 1.0 },
  { m: 329.63, b: 130.81, c: [196.00, 261.63], d: 3.0 },
  { m: 392.00, b: 130.81, c: [261.63, 329.63], d: 1.5 },
  { m: 440.00, b: 130.81, c: [261.63, 329.63], d: 0.5 },
  { m: 392.00, b: 130.81, c: [261.63, 329.63], d: 1.0 },
  { m: 329.63, b: 130.81, c: [196.00, 261.63], d: 3.0 },
  { m: 587.33, b: 196.00, c: [293.66, 392.00], d: 2.0 },
  { m: 587.33, b: 196.00, c: [293.66, 392.00], d: 1.0 },
  { m: 493.88, b: 196.00, c: [246.94, 349.23], d: 3.0 },
  { m: 523.25, b: 130.81, c: [261.63, 329.63], d: 2.0 },
  { m: 523.25, b: 130.81, c: [261.63, 329.63], d: 1.0 },
  { m: 392.00, b: 130.81, c: [196.00, 329.63], d: 3.0 },
  { m: 440.00, b: 174.61, c: [261.63, 349.23], d: 2.0 },
  { m: 440.00, b: 174.61, c: [261.63, 349.23], d: 1.0 },
  { m: 523.25, b: 174.61, c: [261.63, 349.23], d: 1.5 },
  { m: 493.88, b: 174.61, c: [261.63, 349.23], d: 0.5 },
  { m: 440.00, b: 174.61, c: [261.63, 349.23], d: 1.0 },
  { m: 392.00, b: 130.81, c: [261.63, 329.63], d: 1.5 },
  { m: 440.00, b: 130.81, c: [261.63, 329.63], d: 0.5 },
  { m: 392.00, b: 130.81, c: [261.63, 329.63], d: 1.0 },
  { m: 329.63, b: 130.81, c: [196.00, 261.63], d: 3.0 },
  { m: 587.33, b: 196.00, c: [293.66, 392.00], d: 2.0 },
  { m: 587.33, b: 196.00, c: [293.66, 392.00], d: 1.0 },
  { m: 659.25, b: 196.00, c: [293.66, 493.88], d: 1.5 },
  { m: 587.33, b: 196.00, c: [293.66, 440.00], d: 0.5 },
  { m: 493.88, b: 196.00, c: [246.94, 392.00], d: 1.0 },
  { m: 523.25, b: 130.81, c: [261.63, 329.63], d: 3.0 },
  { m: 659.25, b: 130.81, c: [261.63, 392.00], d: 3.0 },
  { m: 523.25, b: 130.81, c: [261.63, 392.00], d: 1.5 },
  { m: 392.00, b: 196.00, c: [246.94, 329.63], d: 0.5 },
  { m: 329.63, b: 196.00, c: [246.94, 293.66], d: 1.0 },
  { m: 392.00, b: 196.00, c: [246.94, 293.66], d: 1.5 },
  { m: 349.23, b: 196.00, c: [246.94, 293.66], d: 0.5 },
  { m: 293.66, b: 196.00, c: [196.00, 246.94], d: 1.0 },
  { m: 261.63, b: 130.81, c: [196.00, 329.63], d: 4.5 }
];

const DAY_JOYFUL_SCORE = [
  { m: 329.63, b: 130.81, c: [261.63, 392.00], d: 0.7 },
  { m: 329.63, b: 130.81, c: [261.63, 392.00], d: 0.7 },
  { m: 329.63, b: 130.81, c: [261.63, 392.00], d: 1.4 },
  { m: 329.63, b: 130.81, c: [261.63, 392.00], d: 0.7 },
  { m: 329.63, b: 130.81, c: [261.63, 392.00], d: 0.7 },
  { m: 329.63, b: 130.81, c: [261.63, 392.00], d: 1.4 },
  { m: 329.63, b: 130.81, c: [261.63, 392.00], d: 0.7 },
  { m: 392.00, b: 130.81, c: [261.63, 329.63], d: 0.7 },
  { m: 261.63, b: 130.81, c: [196.00, 329.63], d: 1.0 },
  { m: 293.66, b: 196.00, c: [246.94, 392.00], d: 0.4 },
  { m: 329.63, b: 130.81, c: [261.63, 392.00], d: 2.2 },
  { m: 349.23, b: 174.61, c: [261.63, 440.00], d: 0.7 },
  { m: 349.23, b: 174.61, c: [261.63, 440.00], d: 0.7 },
  { m: 349.23, b: 174.61, c: [261.63, 440.00], d: 1.0 },
  { m: 349.23, b: 174.61, c: [261.63, 440.00], d: 0.4 },
  { m: 349.23, b: 130.81, c: [261.63, 392.00], d: 0.7 },
  { m: 329.63, b: 130.81, c: [261.63, 392.00], d: 0.7 },
  { m: 329.63, b: 130.81, c: [261.63, 392.00], d: 0.7 },
  { m: 329.63, b: 130.81, c: [261.63, 392.00], d: 0.7 },
  { m: 392.00, b: 196.00, c: [246.94, 349.23], d: 0.7 },
  { m: 392.00, b: 196.00, c: [246.94, 349.23], d: 0.7 },
  { m: 349.23, b: 196.00, c: [246.94, 392.00], d: 0.7 },
  { m: 293.66, b: 196.00, c: [246.94, 392.00], d: 0.7 },
  { m: 261.63, b: 130.81, c: [196.00, 329.63, 523.25], d: 2.6 }
];

export class SacredCathedralAudio {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.sleighBellsEnabled = true;
    this.cathedralBellsEnabled = true;
    this.isDayMode = false;
    this.isOceanCloseUp = false;
    this.voiceDucked = false;
    this.masterVolume = 0.75;
    this.musicVolume = 0.75;
    this.bellsVolume = 0.80;
    this.globalMuted = false;

    this.noteIdx = 0;
    this.bellTollStep = 0;
    this.timerId = null;
    this.bellTimerId = null;
    this.cathedralBellTimerId = null;
    this.pelletNoiseBuffer = null;

    this.customTracks = { day: null, night: null, ocean: null };
  }

  loadCustomSonoliFile(slot, file) {
    if (!file) return null;
    const url = URL.createObjectURL(file);
    if (this.customTracks[slot]) this.customTracks[slot].pause();
    const audio = new Audio(url);
    audio.loop = true;
    this.customTracks[slot] = audio;
    if (this.isPlaying) this._syncCustomPlayback();
    return file.name;
  }

  _ensureContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -12;
    this.compressor.knee.value = 18;
    this.compressor.ratio.value = 4;
    this.compressor.connect(this.ctx.destination);

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.masterVolume;
    this.masterGain.connect(this.compressor);

    // Grand 4.6-Second Stone Cathedral Acoustic Reverb (for deep resonant "噹～～" church bells!)
    this.reverb = this.ctx.createConvolver();
    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * 4.6);
    const impulse = this.ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.5) * 0.46;
      }
    }
    this.reverb.buffer = impulse;
    this.reverb.connect(this.masterGain);

    this.dryGain = this.ctx.createGain();
    this.dryGain.gain.value = 0.55;
    this.dryGain.connect(this.masterGain);

    const pLen = Math.floor(rate * 0.08);
    this.pelletNoiseBuffer = this.ctx.createBuffer(1, pLen, rate);
    const pd = this.pelletNoiseBuffer.getChannelData(0);
    for (let i = 0; i < pLen; i++) {
      pd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (rate * 0.014));
    }

    const noiseLen = rate * 4;
    const noiseBuf = this.ctx.createBuffer(1, noiseLen, rate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) nd[i] = Math.random() * 2 - 1;
    const oceanNoise = this.ctx.createBufferSource();
    oceanNoise.buffer = noiseBuf;
    oceanNoise.loop = true;

    this.oceanFilter = this.ctx.createBiquadFilter();
    this.oceanFilter.type = 'lowpass';
    this.oceanFilter.frequency.value = 300;
    this.oceanGain = this.ctx.createGain();
    this.oceanGain.gain.value = 0.015;

    oceanNoise.connect(this.oceanFilter);
    this.oceanFilter.connect(this.oceanGain);
    this.oceanGain.connect(this.masterGain);
    oceanNoise.start();
  }

  // Physical-Modeling Cast-Bronze European Cathedral Bell Strike ("噹～～～" 真實大教堂青銅大鐘共鳴聲)!
  // Uses authentic Dutch/French campanology partials: Hum (0.5), Prime (1.0), Tierce (1.183), Quint (1.506), Nominal (2.0), Superquint (2.514), OctNominal (3.01)
  _strikeBronzeCathedralBell(time, strikeFreq = 261.63, loudness = 0.85, panVal = 0.0) {
    if (!this.ctx) return;

    const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.setValueAtTime(panVal, time);
      panner.connect(this.dryGain);
      panner.connect(this.reverb);
    }
    const dest = panner || this.reverb;

    // 1. Warm Bronze Clapper Strike Transient ("噹!" metallic wood-iron clapper impact)
    if (this.pelletNoiseBuffer) {
      const clapper = this.ctx.createBufferSource();
      clapper.buffer = this.pelletNoiseBuffer;
      const bpf = this.ctx.createBiquadFilter();
      bpf.type = 'bandpass';
      bpf.frequency.value = strikeFreq * 4.2;
      bpf.Q.value = 2.8;
      const cg = this.ctx.createGain();
      cg.gain.setValueAtTime(0.18 * loudness, time);
      cg.gain.exponentialRampToValueAtTime(0.0004, time + 0.075);
      clapper.connect(bpf);
      bpf.connect(cg);
      cg.connect(dest);
      clapper.start(time);
    }

    // 2. Resonant Cast-Bronze Bell Harmonics with Authentic Long Hum Decay & Gentle Acoustic Beat!
    const partials = [
      { ratio: 0.500, amp: 0.110, decay: 5.2 }, // Deep Hum note ("嗡～～")
      { ratio: 1.000, amp: 0.145, decay: 4.1 }, // Fundamental Prime ("噹～～")
      { ratio: 1.003, amp: 0.055, decay: 3.9 }, // Natural bronze casting shimmer beat
      { ratio: 1.183, amp: 0.075, decay: 3.1 }, // Minor-third cathedral tierce
      { ratio: 1.506, amp: 0.048, decay: 2.3 }, // Quint
      { ratio: 2.000, amp: 0.095, decay: 1.8 }, // Bright Strike Nominal
      { ratio: 2.514, amp: 0.032, decay: 1.1 }, // Superquint
      { ratio: 3.011, amp: 0.022, decay: 0.75 } // Crisp upper bronze ring
    ];

    partials.forEach((p) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(strikeFreq * p.ratio, time);

      const g = this.ctx.createGain();
      const peak = p.amp * loudness;
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(peak, time + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0002, time + p.decay);

      osc.connect(g);
      g.connect(dest);
      osc.start(time);
      osc.stop(time + p.decay + 0.05);
    });
  }

  // Continuous Sacred Background Cathedral Bell Tolling ("4.要有教堂噹噹背景聲音")!
  // Gently tolls Westminster / Notre-Dame style resonant bronze bells ("噹～ 噹～") in harmony with the background choir!
  _scheduleBackgroundCathedralBells() {
    if (!this.isPlaying || !this.ctx) return;

    if (this.cathedralBellsEnabled && !this.isOceanCloseUp && !this.globalMuted && this.bellsVolume > 0.01) {
      const now = this.ctx.currentTime;
      const vol = (this.voiceDucked ? 0.24 : 0.72) * this.bellsVolume;
      // Classic warm Cathedral Carillon Fifths & Octaves in C Major: E4 -> C4 -> D4 -> G3 ("噹～噹～噹～噹～～")!
      const carillonNotes = [329.63, 261.63, 293.66, 196.00];
      const root = carillonNotes[this.bellTollStep % carillonNotes.length];
      this.bellTollStep++;

      // Primary deep cathedral bell ("噹～～") + gentle companion upper belfry chime 1.45s later!
      this._strikeBronzeCathedralBell(now, root, vol, -0.18);
      this._strikeBronzeCathedralBell(now + 1.45, root * 1.5, vol * 0.58, 0.22);
    }

    const nextMs = 4200;
    this.cathedralBellTimerId = setTimeout(() => this._scheduleBackgroundCathedralBells(), nextMs);
  }

  _triggerSingleBrassSleighBell(time, intensity = 1.0, panVal = 0) {
    if (!this.ctx) return;
    const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.setValueAtTime(panVal, time);
      panner.connect(this.dryGain);
      panner.connect(this.reverb);
    }
    const dest = panner || this.dryGain;

    if (this.pelletNoiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.pelletNoiseBuffer;
      const bpf = this.ctx.createBiquadFilter();
      bpf.type = 'bandpass';
      bpf.frequency.value = 5800 + Math.random() * 1800;
      bpf.Q.value = 3.2;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.11 * intensity, time);
      ng.gain.exponentialRampToValueAtTime(0.0005, time + 0.065);
      noise.connect(bpf);
      bpf.connect(ng);
      ng.connect(dest);
      noise.start(time);
    }

    const bellClusterRoots = [2637, 3136, 3951, 4698];
    bellClusterRoots.forEach((root, idx) => {
      const microOffset = time + idx * 0.008 + Math.random() * 0.012;
      const f1 = root * (0.992 + Math.random() * 0.016);
      const f2 = f1 * 2.028;
      [f1, f2].forEach((freq, mIdx) => {
        if (freq > 15500) return;
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, microOffset);
        const g = this.ctx.createGain();
        const amp = (mIdx === 0 ? 0.036 : 0.014) * intensity;
        const decay = mIdx === 0 ? (0.28 + Math.random() * 0.14) : 0.09;
        g.gain.setValueAtTime(0.0001, microOffset);
        g.gain.linearRampToValueAtTime(amp, microOffset + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0002, microOffset + decay);
        osc.connect(g);
        g.connect(dest);
        osc.start(microOffset);
        osc.stop(microOffset + decay + 0.02);
      });
    });
  }

  playSleighBellShake(shakes = 4, loudness = 0.95) {
    if (this.globalMuted || this.bellsVolume <= 0.01) return;
    this._ensureContext();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const now = this.ctx.currentTime;
    const scaledLoud = loudness * this.bellsVolume;
    for (let i = 0; i < shakes; i++) {
      const t = now + i * 0.145;
      const accent = i % 2 === 0 ? scaledLoud : scaledLoud * 0.58;
      const pan = Math.sin(i * 1.4) * 0.35;
      this._triggerSingleBrassSleighBell(t, accent, pan);
    }
  }

  // Joyful Gift-Toss Chime when Santa & Formosan Black Bear throw gifts to countries!
  playGiftTossChime() {
    if (!this.isPlaying || !this.ctx || this.voiceDucked) return;
    const now = this.ctx.currentTime;
    [1046.5, 1318.5, 1567.98].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.045);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + idx * 0.045);
      g.gain.linearRampToValueAtTime(0.018, now + idx * 0.045 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0002, now + idx * 0.045 + 0.35);
      osc.connect(g);
      g.connect(this.reverb);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.38);
    });
  }

  _scheduleContinuousSleighBells() {
    if (!this.isPlaying || !this.ctx) return;
    if (this.sleighBellsEnabled && !this.isOceanCloseUp) {
      const now = this.ctx.currentTime;
      const baseVol = this.voiceDucked ? 0.14 : (this.isDayMode ? 0.52 : 0.26);
      if (this.isDayMode) {
        this._triggerSingleBrassSleighBell(now, baseVol, -0.25);
        this._triggerSingleBrassSleighBell(now + 0.28, baseVol * 0.65, 0.25);
        this._triggerSingleBrassSleighBell(now + 0.56, baseVol * 0.9, -0.2);
        this._triggerSingleBrassSleighBell(now + 0.84, baseVol * 0.6, 0.2);
      } else {
        this._triggerSingleBrassSleighBell(now, baseVol, -0.2);
        this._triggerSingleBrassSleighBell(now + 0.48, baseVol * 0.52, 0.2);
      }
    }
    const intervalMs = this.isDayMode ? 1120 : 1950;
    this.bellTimerId = setTimeout(() => this._scheduleContinuousSleighBells(), intervalMs);
  }

  start() {
    this._ensureContext();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.noteIdx = 0;
    this._syncCustomPlayback();
    this._scheduleNextSacredPhrase();
    this._scheduleContinuousSleighBells();
    this._scheduleBackgroundCathedralBells();
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId) { clearTimeout(this.timerId); this.timerId = null; }
    if (this.bellTimerId) { clearTimeout(this.bellTimerId); this.bellTimerId = null; }
    if (this.cathedralBellTimerId) { clearTimeout(this.cathedralBellTimerId); this.cathedralBellTimerId = null; }
    Object.values(this.customTracks).forEach((a) => { if (a) a.pause(); });
  }

  toggle() {
    if (this.isPlaying) this.stop();
    else this.start();
    return this.isPlaying;
  }

  toggleSleighBells() {
    this._ensureContext();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.sleighBellsEnabled = !this.sleighBellsEnabled;
    if (this.sleighBellsEnabled) {
      this.playSleighBellShake(5, 1.0);
      if (!this.isPlaying) this.start();
    }
    return this.sleighBellsEnabled;
  }

  setDayMode(isDay) {
    this.isDayMode = isDay;
    this.noteIdx = 0;
    if (this.isPlaying && this.sleighBellsEnabled) this.playSleighBellShake(4, 0.85);
    this._syncCustomPlayback();
  }

  setOceanMode(isOcean) {
    this.isOceanCloseUp = isOcean;
    if (this.oceanGain && this.ctx) {
      this.oceanGain.gain.setTargetAtTime(isOcean ? 0.065 : 0.015, this.ctx.currentTime, 0.8);
    }
    this._syncCustomPlayback();
  }

  setVoiceDucking(speaking) {
    this.voiceDucked = speaking;
    this._applyMasterGainTarget();
    const activeCustom = this._getActiveCustomTrack();
    if (activeCustom) activeCustom.volume = this.globalMuted ? 0 : (speaking ? 0.20 * this.musicVolume : 0.85 * this.musicVolume);
  }

  _applyMasterGainTarget() {
    if (this.masterGain && this.ctx) {
      const base = this.globalMuted ? 0.0 : this.masterVolume * this.musicVolume;
      const target = this.voiceDucked ? base * 0.25 : base;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.15);
    }
  }

  setMusicVolume(v) {
    this.musicVolume = Math.max(0, Math.min(1, Number(v)));
    this._applyMasterGainTarget();
  }

  setBellsVolume(v) {
    this.bellsVolume = Math.max(0, Math.min(1, Number(v)));
  }

  setGlobalMuted(muted) {
    this.globalMuted = Boolean(muted);
    this._applyMasterGainTarget();
    Object.values(this.customTracks).forEach((a) => { if (a) a.muted = this.globalMuted; });
  }

  _getActiveCustomTrack() {
    if (this.isOceanCloseUp && this.customTracks.ocean) return this.customTracks.ocean;
    if (this.isDayMode && this.customTracks.day) return this.customTracks.day;
    if (!this.isDayMode && this.customTracks.night) return this.customTracks.night;
    return this.customTracks.night || this.customTracks.day || null;
  }

  _syncCustomPlayback() {
    const active = this.isPlaying ? this._getActiveCustomTrack() : null;
    Object.values(this.customTracks).forEach((tr) => {
      if (tr && tr !== active) tr.pause();
    });
    if (active) {
      active.volume = this.voiceDucked ? 0.22 : 0.85;
      active.play().catch(() => {});
    }
  }

  _scheduleNextSacredPhrase() {
    if (!this.isPlaying || !this.ctx) return;
    if (this._getActiveCustomTrack()) {
      this.timerId = setTimeout(() => this._scheduleNextSacredPhrase(), 1200);
      return;
    }

    const score = this.isDayMode ? DAY_JOYFUL_SCORE : SILENT_NIGHT_SCORE;
    const step = score[this.noteIdx % score.length];
    this.noteIdx++;

    const tempoUnit = this.isDayMode ? 0.48 : 0.86;
    const durSec = step.d * tempoUnit;
    const now = this.ctx.currentTime;

    const choirNotes = [step.b, ...step.c];
    choirNotes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc.type = 'sine';
      osc2.type = 'triangle';
      osc.frequency.value = freq;
      osc2.frequency.value = freq * 1.0025;

      const lpf = this.ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.value = this.isDayMode ? 1250 : 720;

      const env = this.ctx.createGain();
      const peak = idx === 0 ? 0.068 : 0.040;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peak, now + Math.min(0.35, durSec * 0.35));
      env.gain.exponentialRampToValueAtTime(0.0008, now + durSec * 1.35);

      osc.connect(lpf);
      osc2.connect(lpf);
      lpf.connect(env);
      env.connect(this.reverb);
      env.connect(this.dryGain);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + durSec * 1.45);
      osc2.stop(now + durSec * 1.45);
    });

    const melOsc = this.ctx.createOscillator();
    const melHarm = this.ctx.createOscillator();
    melOsc.type = 'sine';
    melHarm.type = 'sine';
    melOsc.frequency.value = step.m;
    melHarm.frequency.value = step.m * 2.0;

    const melEnv = this.ctx.createGain();
    melEnv.gain.setValueAtTime(0.0001, now);
    melEnv.gain.linearRampToValueAtTime(this.isDayMode ? 0.095 : 0.065, now + 0.04);
    melEnv.gain.exponentialRampToValueAtTime(0.0008, now + durSec * 1.4);

    const harmGain = this.ctx.createGain();
    harmGain.gain.value = this.isDayMode ? 0.25 : 0.12;

    melOsc.connect(melEnv);
    melHarm.connect(harmGain);
    harmGain.connect(melEnv);
    melEnv.connect(this.reverb);
    melEnv.connect(this.dryGain);

    melOsc.start(now);
    melHarm.start(now);
    melOsc.stop(now + durSec * 1.5);
    melHarm.stop(now + durSec * 1.5);

    this.timerId = setTimeout(() => this._scheduleNextSacredPhrase(), durSec * 1000);
  }

  // Celebratory Grand 3-Bell Cathedral Peal ("噹～噹～噹～～")!
  ringCathedralBell() {
    this._ensureContext();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const now = this.ctx.currentTime;
    this._strikeBronzeCathedralBell(now, 261.63, 0.95, -0.25);        // C4 Bourdon
    this._strikeBronzeCathedralBell(now + 0.55, 329.63, 0.82, 0.25);  // E4 Tierce
    this._strikeBronzeCathedralBell(now + 1.15, 392.00, 0.88, 0.0);   // G4 Dominant
    if (this.sleighBellsEnabled) {
      this.playSleighBellShake(3, 0.72);
    }
  }

  playFireworkLaunchSound(flightDuration = 0.92) {
    this._ensureContext();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const now = this.ctx.currentTime;
    const oscLaunch = this.ctx.createOscillator();
    oscLaunch.type = 'sine';
    oscLaunch.frequency.setValueAtTime(380, now);
    oscLaunch.frequency.exponentialRampToValueAtTime(1480, now + flightDuration * 0.92);
    const gLaunch = this.ctx.createGain();
    gLaunch.gain.setValueAtTime(0.001, now);
    gLaunch.gain.linearRampToValueAtTime(0.032, now + 0.08);
    gLaunch.gain.exponentialRampToValueAtTime(0.0005, now + flightDuration);
    oscLaunch.connect(gLaunch);
    gLaunch.connect(this.reverb);
    oscLaunch.start(now);
    oscLaunch.stop(now + flightDuration + 0.05);
  }

  playFireworkExplosionBoom() {
    this._ensureContext();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const now = this.ctx.currentTime;
    const rate = this.ctx.sampleRate;

    const subOsc = this.ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(135, now);
    subOsc.frequency.exponentialRampToValueAtTime(28, now + 0.48);
    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.26, now);
    subGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.65);
    subOsc.connect(subGain);
    subGain.connect(this.dryGain);
    subGain.connect(this.reverb);
    subOsc.start(now);
    subOsc.stop(now + 0.7);

    const boomLen = Math.floor(rate * 1.1);
    const boomBuf = this.ctx.createBuffer(1, boomLen, rate);
    const bd = boomBuf.getChannelData(0);
    for (let i = 0; i < boomLen; i++) {
      bd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (rate * 0.16));
    }
    const boomSrc = this.ctx.createBufferSource();
    boomSrc.buffer = boomBuf;
    const boomLpf = this.ctx.createBiquadFilter();
    boomLpf.type = 'lowpass';
    boomLpf.frequency.setValueAtTime(580, now);
    boomLpf.frequency.exponentialRampToValueAtTime(110, now + 0.85);
    const boomGain = this.ctx.createGain();
    boomGain.gain.setValueAtTime(0.28, now);
    boomGain.gain.exponentialRampToValueAtTime(0.0008, now + 1.05);
    boomSrc.connect(boomLpf);
    boomLpf.connect(boomGain);
    boomGain.connect(this.dryGain);
    boomGain.connect(this.reverb);
    boomSrc.start(now);

    for (let c = 0; c < 14; c++) {
      const ct = now + 0.16 + Math.random() * 1.15;
      if (this.pelletNoiseBuffer) {
        const pop = this.ctx.createBufferSource();
        pop.buffer = this.pelletNoiseBuffer;
        const hpf = this.ctx.createBiquadFilter();
        hpf.type = 'bandpass';
        hpf.frequency.value = 3200 + Math.random() * 4200;
        hpf.Q.value = 2.4;
        const pg = this.ctx.createGain();
        pg.gain.setValueAtTime(0.055 * (1 - c / 18), ct);
        pg.gain.exponentialRampToValueAtTime(0.0003, ct + 0.055);
        pop.connect(hpf);
        hpf.connect(pg);
        pg.connect(this.dryGain);
        pg.connect(this.reverb);
        pop.start(ct);
      }
    }
  }

  playSparkleChime() {
    this._ensureContext();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      const t0 = now + idx * 0.07;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.045, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0004, t0 + 1.15);
      osc.connect(g);
      g.connect(this.reverb);
      osc.start(t0);
      osc.stop(t0 + 1.25);
    });
    if (this.sleighBellsEnabled) this.playSleighBellShake(4, 0.9);
  }
}
