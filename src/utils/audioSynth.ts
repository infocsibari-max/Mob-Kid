import type { Track } from '../data/launcherData';

class KidAudioSynth {
  private ctx: AudioContext | null = null;
  private bassFilter: BiquadFilterNode | null = null;
  private midFilter: BiquadFilterNode | null = null;
  private trebleFilter: BiquadFilterNode | null = null;
  private masterGain: GainNode | null = null;
  private loopTimer: number | null = null;
  private step = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.bassFilter = this.ctx.createBiquadFilter();
      this.bassFilter.type = 'lowshelf';
      this.bassFilter.frequency.value = 180;

      this.midFilter = this.ctx.createBiquadFilter();
      this.midFilter.type = 'peaking';
      this.midFilter.frequency.value = 1000;
      this.midFilter.Q.value = 1;

      this.trebleFilter = this.ctx.createBiquadFilter();
      this.trebleFilter.type = 'highshelf';
      this.trebleFilter.frequency.value = 3400;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.16;

      this.bassFilter.connect(this.midFilter);
      this.midFilter.connect(this.trebleFilter);
      this.trebleFilter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setEq(bass: number, mid: number, treble: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.bassFilter || !this.midFilter || !this.trebleFilter) return;
    this.bassFilter.gain.setTargetAtTime(((bass - 50) / 50) * 10, ctx.currentTime, 0.05);
    this.midFilter.gain.setTargetAtTime(((mid - 50) / 50) * 8, ctx.currentTime, 0.05);
    this.trebleFilter.gain.setTargetAtTime(((treble - 50) / 50) * 10, ctx.currentTime, 0.05);
  }

  public startTrack(track: Track): void {
    this.stopTrack();
    const ctx = this.ensureContext();
    if (!ctx) return;

    const intervalMs = Math.round((60 / track.bpm / 2) * 1000);
    this.step = 0;

    const triggerStep = () => {
      if (!this.ctx || !this.bassFilter) return;
      const now = this.ctx.currentTime;
      const semi = track.pattern[this.step % track.pattern.length];
      const freq = track.baseFreq * Math.pow(2, semi / 12);

      // Gentle melodic pluck
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.32, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(this.bassFilter);
      osc.start(now);
      osc.stop(now + 0.26);

      // Soft kick on even beats
      if (this.step % 2 === 0) {
        const kick = this.ctx.createOscillator();
        const kGain = this.ctx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(130, now);
        kick.frequency.exponentialRampToValueAtTime(42, now + 0.12);
        kGain.gain.setValueAtTime(0.55, now);
        kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        kick.connect(kGain);
        kGain.connect(this.bassFilter);
        kick.start(now);
        kick.stop(now + 0.15);
      }

      this.step++;
    };

    triggerStep();
    this.loopTimer = window.setInterval(triggerStep, intervalMs);
  }

  public stopTrack(): void {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  public playNote(freq: number, duration = 0.35): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.bassFilter) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.55, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.bassFilter);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playChime(type: 'sparkle' | 'pop' | 'drum' | 'success'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.bassFilter) return;
    const now = ctx.currentTime;
    if (type === 'sparkle') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.055);
        g.gain.setValueAtTime(0.001, now + idx * 0.055);
        g.gain.exponentialRampToValueAtTime(0.28, now + idx * 0.055 + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.22);
        osc.connect(g);
        g.connect(this.bassFilter!);
        osc.start(now + idx * 0.055);
        osc.stop(now + idx * 0.055 + 0.24);
      });
    } else if (type === 'success') {
      [440, 554.37, 659.25].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.07);
        g.gain.setValueAtTime(0.001, now + idx * 0.07);
        g.gain.exponentialRampToValueAtTime(0.32, now + idx * 0.07 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.26);
        osc.connect(g);
        g.connect(this.bassFilter!);
        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.28);
      });
    } else if (type === 'drum') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(175, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
      g.gain.setValueAtTime(0.7, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g);
      g.connect(this.bassFilter);
      osc.start(now);
      osc.stop(now + 0.17);
    } else {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.08);
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(g);
      g.connect(this.bassFilter);
      osc.start(now);
      osc.stop(now + 0.12);
    }
  }
}

export const audioSynth = new KidAudioSynth();
