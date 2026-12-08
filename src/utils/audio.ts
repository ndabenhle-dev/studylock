// Web Audio API Focus Soundscapes & Chimes (Self-contained, no external mp3 files needed)

class FocusAudioEngine {
  private ctx: AudioContext | null = null;
  private currentSourceNode: AudioNode | null = null;
  private currentGainNode: GainNode | null = null;
  private isPlaying = false;
  private activeSoundId: string | null = null;

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public playChime(success = true) {
    try {
      this.initCtx();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      if (success) {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.15); // E5
        osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.35); // G5
        osc.frequency.exponentialRampToValueAtTime(1046.50, now + 0.55); // C6
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
        osc.start(now);
        osc.stop(now + 1.2);
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(160, now + 0.3);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
      }
    } catch {
      // AudioContext might be restricted until user interaction
    }
  }

  public startSound(type: 'rain' | 'whitenoise' | 'binaural' | 'waves', soundId: string, volume = 0.2) {
    try {
      this.stopSound();
      this.initCtx();
      if (!this.ctx) return;

      const ctx = this.ctx;
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(volume, ctx.currentTime);
      masterGain.connect(ctx.destination);
      this.currentGainNode = masterGain;

      if (type === 'rain' || type === 'whitenoise' || type === 'waves') {
        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);

        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          if (type === 'whitenoise') {
            output[i] = white * 0.15;
          } else {
            // Pink/Brown noise filtered for rain / waves
            lastOut = (lastOut + 0.02 * white) / 1.02;
            output[i] = lastOut * 1.5;
          }
        }

        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        if (type === 'rain') {
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(1100, ctx.currentTime);
          whiteNoise.connect(filter);
          filter.connect(masterGain);
        } else if (type === 'waves') {
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(450, ctx.currentTime);
          filter.Q.setValueAtTime(1.5, ctx.currentTime);

          // LFO for wave motion
          const lfo = ctx.createOscillator();
          lfo.frequency.setValueAtTime(0.12, ctx.currentTime);
          const lfoGain = ctx.createGain();
          lfoGain.gain.setValueAtTime(250, ctx.currentTime);
          lfo.connect(lfoGain);
          lfoGain.connect(filter.frequency);
          lfo.start();

          whiteNoise.connect(filter);
          filter.connect(masterGain);
        } else {
          whiteNoise.connect(masterGain);
        }

        whiteNoise.start();
        this.currentSourceNode = whiteNoise;
      } else if (type === 'binaural') {
        // Binaural focus beats: 200Hz base tone with 10Hz alpha difference
        const merger = ctx.createChannelMerger(2);
        const oscL = ctx.createOscillator();
        const oscR = ctx.createOscillator();
        oscL.type = 'sine';
        oscR.type = 'sine';
        oscL.frequency.setValueAtTime(210, ctx.currentTime);
        oscR.frequency.setValueAtTime(220, ctx.currentTime); // 10Hz alpha difference

        oscL.connect(merger, 0, 0);
        oscR.connect(merger, 0, 1);
        merger.connect(masterGain);

        oscL.start();
        oscR.start();
        this.currentSourceNode = merger;
      }

      this.isPlaying = true;
      this.activeSoundId = soundId;
    } catch (e) {
      console.warn('Could not start soundscape audio', e);
    }
  }

  public setVolume(volume: number) {
    if (this.currentGainNode && this.ctx) {
      this.currentGainNode.gain.setValueAtTime(Math.max(0, Math.min(1, volume)), this.ctx.currentTime);
    }
  }

  public stopSound() {
    try {
      if (this.currentSourceNode) {
        if ('stop' in this.currentSourceNode && typeof (this.currentSourceNode as AudioScheduledSourceNode).stop === 'function') {
          (this.currentSourceNode as AudioScheduledSourceNode).stop();
        }
        this.currentSourceNode.disconnect();
        this.currentSourceNode = null;
      }
      if (this.currentGainNode) {
        this.currentGainNode.disconnect();
        this.currentGainNode = null;
      }
      this.isPlaying = false;
      this.activeSoundId = null;
    } catch {
      // Ignore disconnect errors
    }
  }

  public getStatus() {
    return {
      isPlaying: this.isPlaying,
      activeSoundId: this.activeSoundId,
    };
  }
}

export const audioEngine = new FocusAudioEngine();
