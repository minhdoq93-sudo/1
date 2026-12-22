// Toàn bộ âm thanh được tổng hợp trong trình duyệt, không dùng tệp ghi âm.
const Snd = {
  ctx: null, vol: .8, music: true, nextNote: 0, mood: 0,
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const c = this.ctx = new A(); this.out = c.createGain(); this.out.gain.value = this.vol; this.out.connect(c.destination);
    const b = this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const loop = (type, f, q) => { const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(this.out); s.start(); return { f: fl.frequency, g: g.gain }; };
    this.wind = loop('bandpass', 420, .9); this.river = loop('lowpass', 900, .3); this.rain = loop('highpass', 2600, .2);
    const dl = c.createDelay(1), fb = c.createGain(), wet = c.createGain(), lp = c.createBiquadFilter(); dl.delayTime.value = .43; fb.gain.value = .42; wet.gain.value = .4; lp.type = 'lowpass'; lp.frequency.value = 1900; this.bus = c.createGain(); this.bus.connect(this.out); this.bus.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(this.out);
    this.nextNote = c.currentTime + 1;
  },
  setVol(v) { this.vol = v; if (this.out) this.out.gain.setTargetAtTime(v, this.ctx.currentTime, .05); },
  ambient(wind, river, rain) { if (!this.ctx) return; const t = this.ctx.currentTime; this.wind.g.setTargetAtTime(.035 + wind * .3, t, .3); this.wind.f.setTargetAtTime(320 + wind * 620, t, .3); this.river.g.setTargetAtTime(river * .26, t, .4); this.rain.g.setTargetAtTime(rain * .09, t, .8); },
  burst(f, dur, gain, type = 'lowpass') { if (!this.ctx) return; const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; fl.type = type; fl.frequency.value = f; g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(fl); fl.connect(g); g.connect(this.out); s.start(t, Math.random()); s.stop(t + dur); },
  tone(f, t, dur, gain, type = 'triangle', bend = 0, bus = true) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f * (1 + bend), t); o.frequency.exponentialRampToValueAtTime(f, t + .13); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + dur); o.connect(g); g.connect(bus ? this.bus : this.out); o.start(t); o.stop(t + dur + .05); return o; },
  step(kind) { kind === 'water' ? this.burst(1300, .22, .16) : kind === 'wood' ? this.burst(520, .09, .3, 'bandpass') : kind === 'rock' ? this.burst(2100, .06, .09, 'bandpass') : this.burst(620, .1, .13); },
  creak() { if (this.ctx) this.tone(150 + Math.random() * 60, this.ctx.currentTime, .16, .025, 'sawtooth', .3, false); },
  ui() { if (this.ctx) this.tone(660, this.ctx.currentTime, .15, .05); },
  good() { if (this.ctx) [392, 440, 587, 784].forEach((f, i) => this.tone(f, this.ctx.currentTime + i * .13, 1.4, .1, 'triangle', .03)); },
  bad() { this.burst(300, .4, .4); if (this.ctx) this.tone(130, this.ctx.currentTime, .4, .13, 'sine', .4, false); },
  moo() { if (this.ctx) { const o = this.tone(92, this.ctx.currentTime, 1.1, .12, 'sawtooth', .35, false); o.frequency.exponentialRampToValueAtTime(74, this.ctx.currentTime + 1); } },
  drum(g = .9) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime, o = c.createOscillator(), a = c.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(52, t + .28); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + 2.6); o.connect(a); a.connect(this.bus); o.start(t); o.stop(t + 2.7); [311, 467, 702].forEach(f => this.tone(f, t, 2.2, .05 * g, 'sine')); this.burst(900, .08, .3 * g); },
  flute() {
    if (!this.ctx) return; const c = this.ctx, sc = [587, 659, 784, 880, 988, 1175]; let t = c.currentTime, k = 2 + (Math.random() * 2 | 0);
    for (let i = 0; i < 7; i++) { const d = i === 6 ? 1.1 : .22 + Math.random() * .28, o = c.createOscillator(), v = c.createOscillator(), vg = c.createGain(), g = c.createGain(); k = clamp(k + (Math.random() * 3 | 0) - 1 || k - 1, 0, 5); o.type = 'sine'; o.frequency.setValueAtTime(sc[k] * .97, t); o.frequency.linearRampToValueAtTime(sc[k], t + .07); v.frequency.value = 5.4; vg.gain.value = sc[k] * .009; v.connect(vg); vg.connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.13, t + .05); g.gain.setValueAtTime(.13, t + d * .7); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g); g.connect(this.bus); o.start(t); v.start(t); o.stop(t + d); v.stop(t + d); t += d; }
  },
  // Nhạc nền: tiếng gảy ngũ cung ngẫu hứng, thưa khi yên, dày hơn khi đi trong giông
  tick() {
    if (!this.ctx || !this.music || this.ctx.currentTime < this.nextNote) return; const t = this.ctx.currentTime + .03, sc = this.mood > .5 ? [147, 175, 196, 220, 262, 294, 349] : [196, 220, 262, 294, 330, 392, 440, 523, 587];
    if (this._k === undefined) this._k = 3; this._k = clamp(this._k + Math.round((Math.random() - .5) * 4), 0, sc.length - 1); const f = sc[this._k];
    this.tone(f, t, 2.8, .055, 'triangle', Math.random() < .4 ? -.05 : 0); this.tone(f * 2, t, 1.2, .012, 'sine'); if (Math.random() < .22) this.tone(sc[Math.max(0, this._k - 2)] / 2, t, 4.2, .05, 'sine'); if (Math.random() < .2) this.tone(sc[Math.min(sc.length - 1, this._k + 1)], t + .19, 2, .04, 'triangle');
    this.nextNote = t + (Math.random() < .25 ? 2.6 + Math.random() * 2.4 : (.38 + (Math.random() * 3 | 0) * .38)) * (this.mood > .5 ? .8 : 1.15);
  },
};
