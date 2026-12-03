// Audio Manager using Web Audio API for immersive fantasy SFX and magical background atmosphere
// Enhanced with richer soundscapes, orchestral layers, and more varied SFX

class SoundFXManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private ambientGain: GainNode | null = null;
  private ambientOscillators: OscillatorNode[] = [];
  private ambientInterval: any = null;
  private windInterval: any = null;
  private etherealChoir: OscillatorNode[] = [];
  private mediaBlocked: boolean = false;
  private mediaAmbient: HTMLAudioElement | null = null;
  private readonly mediaFiles: Record<string, string> = {
    ambient: 'ambient-tower.mp3',
    spellCast: 'spell-cast.mp3',
    attackHit: 'attack-hit.mp3',
    heal: 'heal.mp3',
    wandSparkle: 'wand-sparkle.mp3',
    crystalResonance: 'crystal-resonance.mp3',
    pageTurn: 'page-turn.mp3',
    bubble: 'bubble.mp3',
    successFanfare: 'success-fanfare.mp3',
    splash: 'splash.mp3',
  };

  constructor() {}

  public init() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  private playMedia(name: string, volume: number): boolean {
    const file = this.mediaFiles[name];
    if (this.isMuted || this.mediaBlocked || !file || typeof Audio === 'undefined') return false;
    try {
      const audio = new Audio(`audio/${file}`);
      audio.volume = volume;
      void audio.play().catch(() => {
        this.mediaBlocked = true;
      });
      return true;
    } catch {
      this.mediaBlocked = true;
      return false;
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setValueAtTime(muted ? 0 : 0.18, this.ctx.currentTime);
    }
    if (this.mediaAmbient) {
      this.mediaAmbient.volume = muted ? 0 : 0.32;
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  // Magical background atmosphere with orchestral drone + chimes + ethereal voices
  public startAmbientMusic() {
    this.init();
    if (this.startMediaAmbient()) return;
    this.startSynthAmbient();
  }

  private startMediaAmbient(): boolean {
    const file = this.mediaFiles.ambient;
    if (this.isMuted || this.mediaBlocked || this.mediaAmbient || typeof Audio === 'undefined') return false;
    try {
      const audio = new Audio(`audio/${file}`);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = this.isMuted ? 0 : 0.32;
      this.mediaAmbient = audio;
      void audio.play().then(() => {}).catch(() => {
        this.mediaAmbient = null;
        this.startSynthAmbient();
      });
      return true;
    } catch {
      return false;
    }
  }

  private startSynthAmbient() {
    if (!this.ctx || this.ambientGain) return;

    try {
      const now = this.ctx.currentTime;
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(this.isMuted ? 0 : 0.18, now);
      this.ambientGain.connect(this.ctx.destination);

      // Low mystical drone notes (deep pad)
      const baseFreq = 82; // E2 - lower, more ominous
      const chordRatios = [1, 1.25, 1.5, 2, 2.5, 3]; // Minor 7th harmony
      
      chordRatios.forEach((ratio, idx) => {
        if (!this.ctx || !this.ambientGain) return;
        const osc = this.ctx.createOscillator();
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();

        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(baseFreq * ratio, now);

        // Slow drone modulation
        lfo.frequency.setValueAtTime(0.05 + Math.random() * 0.15, now);
        lfoGain.gain.setValueAtTime(1 + Math.random() * 2, now);
        
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);

        // Individual volume for harmonic blend
        const oscGain = this.ctx.createGain();
        oscGain.gain.setValueAtTime(0.07 / chordRatios.length, now);

        osc.connect(oscGain);
        oscGain.connect(this.ambientGain);

        osc.start();
        lfo.start();

        this.ambientOscillators.push(osc, lfo);
      });

      // Ethereal choir-like voices (sine waves with vibrato)
      for (let i = 0; i < 3; i++) {
        if (!this.ctx || !this.ambientGain) continue;
        const osc = this.ctx.createOscillator();
        const vibrato = this.ctx.createOscillator();
        const vibratoGain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(200 + i * 50, now);

        vibrato.frequency.setValueAtTime(5 + i, now);
        vibratoGain.gain.setValueAtTime(8 + i * 2, now);

        vibrato.connect(vibratoGain);
        vibratoGain.connect(osc.frequency);

        const choirGain = this.ctx.createGain();
        choirGain.gain.setValueAtTime(0.02, now);
        choirGain.gain.linearRampToValueAtTime(0.03, now + 4);
        choirGain.gain.linearRampToValueAtTime(0.015, now + 8);
        choirGain.gain.linearRampToValueAtTime(0.03, now + 12);

        osc.connect(choirGain);
        choirGain.connect(this.ambientGain);

        osc.start();
        vibrato.start();

        this.etherealChoir.push(osc, vibrato);
      }

      // Mystical wind howls (filtered noise)
      this.windInterval = setInterval(() => {
        if (!this.ctx || this.isMuted || !this.ambientGain) return;
        try {
          const bufferSize = this.ctx.sampleRate * 4; // 4 seconds
          const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * 0.3;
          }
          const noise = this.ctx.createBufferSource();
          noise.buffer = buffer;

          const filter = this.ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(300 + Math.random() * 1000, this.ctx.currentTime);
          filter.Q.setValueAtTime(2, this.ctx.currentTime);

          const gain = this.ctx.createGain();
          gain.gain.setValueAtTime(0, this.ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.025, this.ctx.currentTime + 1.5);
          gain.gain.linearRampToValueAtTime(0.02, this.ctx.currentTime + 2.5);
          gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 4);

          noise.connect(filter);
          filter.connect(gain);
          gain.connect(this.ambientGain);

          noise.start();
          noise.stop(this.ctx.currentTime + 4);
        } catch (e) {}
      }, 12000);

      // Occasional random magical shimmer chime
      this.ambientInterval = setInterval(() => {
        if (!this.isMuted) {
          this.playRandomChime();
        }
      }, 9000);

    } catch (e) {
      console.error("Error starting ambient music", e);
    }
  }

  public stopAmbientMusic() {
    if (this.mediaAmbient) {
      this.mediaAmbient.pause();
      this.mediaAmbient.currentTime = 0;
      this.mediaAmbient = null;
    }
    this.ambientOscillators.forEach(osc => {
      try { osc.stop(); osc.disconnect(); } catch (e) {}
    });
    this.etherealChoir.forEach(osc => {
      try { osc.stop(); osc.disconnect(); } catch (e) {}
    });
    this.ambientOscillators = [];
    this.etherealChoir = [];
    if (this.ambientInterval) {
      clearInterval(this.ambientInterval);
      this.ambientInterval = null;
    }
    if (this.windInterval) {
      clearInterval(this.windInterval);
      this.windInterval = null;
    }
    if (this.ambientGain) {
      this.ambientGain.disconnect();
      this.ambientGain = null;
    }
  }

  private playRandomChime() {
    if (!this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.50, 1318.51]; // Mystical pentatonic + major 7th
      const count = 3 + Math.floor(Math.random() * 5);
      
      for (let i = 0; i < count; i++) {
        const randomNote = notes[Math.floor(Math.random() * notes.length)];
        const delay = i * 0.22 + Math.random() * 0.05;
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(randomNote, now + delay);
        
        gain.gain.setValueAtTime(0.025, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 2.0);

        // Add reverb-like delay for ethereal effect
        const delayNode = this.ctx.createDelay();
        delayNode.delayTime.setValueAtTime(0.1, now);
        const delayGainNode = this.ctx.createGain();
        delayGainNode.gain.setValueAtTime(0.3, now);

        osc.connect(gain);
        osc.connect(delayNode);
        delayNode.connect(delayGainNode);
        delayGainNode.connect(this.ctx.destination);
        gain.connect(this.ctx.destination);

        osc.start(now + delay);
        osc.stop(now + delay + 2.1);
      }
    } catch (e) {
      console.error(e);
    }
  }

  // SFX: Bubble popping in cauldron
  public playBubble() {
    this.init();
    if (this.playMedia('bubble', 0.55)) return;
    if (!this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      const startFreq = 300 + Math.random() * 200;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(startFreq + 400, now + 0.08);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.09);
    } catch (e) {}
  }

  // SFX: Magic Wand / Shimmer (Sparkles storm)
  public playWandSparkle() {
    this.init();
    if (this.playMedia('wandSparkle', 0.6)) return;
    if (!this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const notes = [600, 800, 1200, 1600, 2400, 3200];
      notes.forEach((freq, index) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const delay = index * 0.06;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq + (Math.random() - 0.5) * 50, now + delay);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + delay + 0.2);

        gain.gain.setValueAtTime(0.06, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + delay);
        osc.stop(now + delay + 0.26);
      });
    } catch (e) {}
  }

  // SFX: Crystal Ball Resonance (Ethereal hum)
  public playCrystalResonance() {
    this.init();
    if (this.playMedia('crystalResonance', 0.6)) return;
    if (!this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;

      // Harmonic resonance (multiple frequencies)
      [261.63, 329.63, 392.00, 523.25].forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const delay = idx * 0.3;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + delay + 2.5);

        gain.gain.setValueAtTime(0, now + delay);
        gain.gain.linearRampToValueAtTime(0.08, now + delay + 0.5);
        gain.gain.linearRampToValueAtTime(0.1, now + delay + 1.5);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 3.0);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + delay);
        osc.stop(now + delay + 3.1);
      });
    } catch (e) {}
  }

  // SFX: Adding Ingredient to Cauldron (liquid splash)
  public playSplash() {
    this.init();
    if (this.playMedia('splash', 0.55)) return;
    if (!this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(250, now);
      osc.frequency.exponentialRampToValueAtTime(100, now + 0.15);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, now);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.16);
    } catch (e) {}
  }

  // SFX: Potion Success Fanfare (Triumphant chord)
  public playSuccessFanfare() {
    this.init();
    if (this.playMedia('successFanfare', 0.65)) return;
    if (!this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const delay = idx * 0.15;

        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);

        gain.gain.setValueAtTime(0, now + delay);
        gain.gain.linearRampToValueAtTime(0.12, now + delay + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 1.8);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + delay);
        osc.stop(now + delay + 1.85);
      });
    } catch (e) {}
  }

  // SFX: Opening spell book or ancient parchment
  public playPageTurn() {
    this.init();
    if (this.playMedia('pageTurn', 0.55)) return;
    if (!this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const bufferSize = this.ctx.sampleRate * 0.2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1500 + Math.random() * 800, now);
      filter.Q.setValueAtTime(4, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start(now);
      noise.stop(now + 0.2);
    } catch (e) {}
  }

  // SFX: Casting a magic incantation (whoosh + magical sparkle)
  public playSpellCast() {
    this.init();
    if (this.playMedia('spellCast', 0.65)) return;
    if (!this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;

      // Whoosh effect
      const bufferSize = this.ctx.sampleRate * 0.4;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const t = i / bufferSize;
        data[i] = (Math.random() * 2 - 1) * (1 - t) * 0.4;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(200, now);
      filter.frequency.exponentialRampToValueAtTime(3000, now + 0.3);
      filter.Q.setValueAtTime(5, now);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.4, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.ctx.destination);

      noise.start(now);
      noise.stop(now + 0.42);

      // Magical sparkle tone
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(2000, now + 0.5);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.65);
    } catch (e) {}
  }

  // SFX: Combat / Attack Hit
  public playAttackHit() {
    this.init();
    if (this.playMedia('attackHit', 0.7)) return;
    if (!this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;

      // Impact thud
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(80, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.2);

      gain.gain.setValueAtTime(0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.32);

      // Crackle / Spark
      this.playWandSparkle();
    } catch (e) {}
  }

  // SFX: Healing / Restoration
  public playHeal() {
    this.init();
    if (this.playMedia('heal', 0.6)) return;
    if (!this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const notes = [440, 554.37, 659.25, 880]; // A major chord
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const delay = idx * 0.1;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);

        gain.gain.setValueAtTime(0, now + delay);
        gain.gain.linearRampToValueAtTime(0.1, now + delay + 0.2);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 1.5);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + delay);
        osc.stop(now + delay + 1.55);
      });
    } catch (e) {}
  }
}

export const audioManager = new SoundFXManager();