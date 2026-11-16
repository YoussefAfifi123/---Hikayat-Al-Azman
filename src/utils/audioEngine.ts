/**
 * Web Audio API ambient sound generator
 * Zero external dependencies, soothing bedtime soundscapes for parents & kids
 */

class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private currentSourceNodes: { disconnect: () => void }[] = [];
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private activeSoundId: string = 'none';

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (!this.masterGain && this.ctx) {
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
    }
  }

  public setVolume(volume: number) {
    if (this.masterGain && this.ctx) {
      const safeVol = Math.max(0, Math.min(1, volume));
      this.masterGain.gain.setValueAtTime(safeVol, this.ctx.currentTime);
    }
  }

  public stop() {
    this.currentSourceNodes.forEach(node => {
      try {
        node.disconnect();
      } catch {
        // ignore
      }
    });
    this.currentSourceNodes = [];
    this.isPlaying = false;
    this.activeSoundId = 'none';
  }

  public play(soundId: string, volume: number = 0.4) {
    this.stop();
    if (soundId === 'none') return;

    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    this.setVolume(volume);
    this.isPlaying = true;
    this.activeSoundId = soundId;

    if (soundId === 'rain') {
      this.playGentleRain();
    } else if (soundId === 'starlight') {
      this.playStarlightLullaby();
    } else if (soundId === 'campfire') {
      this.playCozyCampfire();
    } else if (soundId === 'forest') {
      this.playWhisperingForest();
    } else if (soundId === 'musicbox') {
      this.playMusicBoxLullaby();
    }
  }

  private playGentleRain() {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
      b6 = white * 0.115926;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, this.ctx.currentTime);

    whiteNoise.connect(filter);
    filter.connect(this.masterGain);
    whiteNoise.start();

    this.currentSourceNodes.push(whiteNoise, filter);
  }

  private playStarlightLullaby() {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25];
    let noteIdx = 0;

    const interval = window.setInterval(() => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) {
        clearInterval(interval);
        return;
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[noteIdx % notes.length], ctx.currentTime);
      noteIdx++;

      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.5);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 2.6);
    }, 1200);

    this.currentSourceNodes.push({
      disconnect: () => clearInterval(interval)
    });
  }

  private playCozyCampfire() {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 0.8;
    }
    const brownNoise = ctx.createBufferSource();
    brownNoise.buffer = noiseBuffer;
    brownNoise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, ctx.currentTime);

    brownNoise.connect(filter);
    filter.connect(this.masterGain);
    brownNoise.start();
    this.currentSourceNodes.push(brownNoise, filter);

    const crackleInterval = window.setInterval(() => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) {
        clearInterval(crackleInterval);
        return;
      }
      if (Math.random() > 0.4) {
        const osc = ctx.createOscillator();
        const crackleGain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(100 + Math.random() * 600, ctx.currentTime);
        crackleGain.gain.setValueAtTime(0.05, ctx.currentTime);
        crackleGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05);

        osc.connect(crackleGain);
        crackleGain.connect(this.masterGain);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.06);
      }
    }, 280);

    this.currentSourceNodes.push({
      disconnect: () => clearInterval(crackleInterval)
    });
  }

  private playWhisperingForest() {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(120, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.03, this.ctx.currentTime);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    this.currentSourceNodes.push(osc, gain);
  }

  private playMusicBoxLullaby() {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const melody = [392, 440, 392, 329.63, 392, 440, 392, 329.63, 293.66, 329.63, 261.63];
    let step = 0;

    const interval = window.setInterval(() => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) {
        clearInterval(interval);
        return;
      }
      const freq = melody[step % melody.length];
      step++;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq * 1.5, ctx.currentTime);

      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 1.3);
    }, 900);

    this.currentSourceNodes.push({
      disconnect: () => clearInterval(interval)
    });
  }

  public getActiveSound(): string {
    return this.activeSoundId;
  }
}

export const ambientEngine = new AmbientSoundEngine();
