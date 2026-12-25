(function (root) {
  'use strict';

  class SoundManager {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.musicEnabled = true;
      this.musicTimer = null;
      this.musicStep = 0;
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playTone(freq, duration, type = 'square', volume = 0.08, delay = 0, slideTo = null) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
      }

      gain.gain.setValueAtTime(volume, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + duration + 0.01);
    }

    jump() {
      this.playTone(260, 0.14, 'square', 0.065, 0, 580);
    }

    coin() {
      this.playTone(783.99, 0.065, 'triangle', 0.08, 0);
      this.playTone(1046.5, 0.18, 'triangle', 0.08, 0.065);
    }

    stomp() {
      this.playTone(340, 0.075, 'triangle', 0.11, 0, 150);
      this.playTone(540, 0.09, 'square', 0.06, 0.055, 780);
    }

    blockHit() {
      this.playTone(392.0, 0.06, 'triangle', 0.085, 0);
      this.playTone(523.25, 0.06, 'triangle', 0.085, 0.055);
      this.playTone(783.99, 0.12, 'triangle', 0.085, 0.11);
    }

    dangerAlert() {
      this.playTone(440, 0.08, 'sawtooth', 0.07, 0);
      this.playTone(349.23, 0.08, 'sawtooth', 0.07, 0.09);
      this.playTone(523.25, 0.14, 'triangle', 0.08, 0.18);
    }

    correct() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.11, 'triangle', 0.09, idx * 0.075);
      });
    }

    wrong() {
      this.playTone(311.13, 0.16, 'sawtooth', 0.07, 0, 240);
      this.playTone(233.08, 0.28, 'sawtooth', 0.07, 0.17, 175);
    }

    tick(urgent = false) {
      this.playTone(urgent ? 880 : 660, 0.045, 'square', urgent ? 0.065 : 0.04, 0);
    }

    timeout() {
      this.playTone(349.23, 0.14, 'sawtooth', 0.08, 0, 277.18);
      this.playTone(261.63, 0.16, 'sawtooth', 0.08, 0.15, 196.0);
      this.playTone(196.0, 0.32, 'sawtooth', 0.09, 0.32, 130.81);
    }

    playerDie() {
      const seq = [
        [392.0, 0.10],
        [329.63, 0.10],
        [293.66, 0.11],
        [261.63, 0.14],
        [196.0, 0.28]
      ];
      let delay = 0;
      for (const [f, d] of seq) {
        this.playTone(f, d, 'sawtooth', 0.07, delay);
        delay += d + 0.018;
      }
    }

    checkpoint() {
      this.playTone(587.33, 0.08, 'triangle', 0.09, 0);
      this.playTone(880.0, 0.18, 'triangle', 0.09, 0.08);
    }

    turnSwitch() {
      this.playTone(440.0, 0.07, 'triangle', 0.085, 0);
      this.playTone(587.33, 0.12, 'triangle', 0.085, 0.08);
    }

    castleWin() {
      const fanfare = [
        [523.25, 0.09], [587.33, 0.09], [659.25, 0.10],
        [783.99, 0.14], [1046.5, 0.34]
      ];
      let t = 0;
      for (const [freq, dur] of fanfare) {
        this.playTone(freq, dur, 'triangle', 0.095, t);
        t += dur + 0.02;
      }
    }

    startMusic() {
      this.stopMusic();
      if (this.muted || !this.musicEnabled) return;

      // Original upbeat 8-bit arcade pentatonic loop (C major)
      const melody = [
        523.25, 0, 659.25, 783.99, 880.0, 0, 783.99, 659.25,
        587.33, 0, 659.25, 783.99, 659.25, 0, 523.25, 0,
        440.0, 0, 523.25, 659.25, 783.99, 0, 659.25, 587.33,
        523.25, 659.25, 587.33, 0, 523.25, 0, 392.0, 0
      ];
      this.musicStep = 0;
      this.musicTimer = setInterval(() => {
        if (this.muted || !this.musicEnabled) return;
        const note = melody[this.musicStep % melody.length];
        if (note > 0) {
          this.playTone(note, 0.11, 'triangle', 0.03, 0);
        }
        this.musicStep++;
      }, 185);
    }

    stopMusic() {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.muted) {
        this.stopMusic();
      }
      return this.muted;
    }
  }

  root.MathJumpAudio = new SoundManager();
})(typeof self !== 'undefined' ? self : this);
