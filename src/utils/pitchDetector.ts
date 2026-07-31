import { DetectedPitch, TunerSettings } from '../types';
import { frequencyToNote, PRESET_INSTRUMENTS } from '../data/instruments';

export class PitchDetectorEngine {
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private mediaStream: MediaStream | null = null;
  private microphoneSource: MediaStreamAudioSourceNode | null = null;
  private isListening = false;
  private animationFrameId: number | null = null;
  private onPitchCallback: ((pitch: DetectedPitch) => void) | null = null;
  private activeToneOscillator: OscillatorNode | null = null;
  private activeToneGain: GainNode | null = null;

  // Pitch smoothing buffer
  private pitchHistory: number[] = [];
  private historySize = 5;

  // Demo simulation state
  private isDemoMode = false;

  constructor() {}

  public async startMicrophone(
    settings: TunerSettings,
    onPitch: (pitch: DetectedPitch) => void
  ): Promise<boolean> {
    this.stopMicrophone();
    this.onPitchCallback = onPitch;

    try {
      if (!this.audioContext) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.audioContext = new AudioCtx();
      }

      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      try {
        this.mediaStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            autoGainControl: false,
            noiseSuppression: false,
          },
        });
      } catch (err) {
        console.warn('Failed with strict constraints, trying default audio constraint', err);
        this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }

      this.microphoneSource = this.audioContext.createMediaStreamSource(this.mediaStream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 2048;

      this.microphoneSource.connect(this.analyser);
      this.isListening = true;
      this.isDemoMode = false;

      this.processAudio(settings);
      return true;
    } catch (error) {
      console.warn('Microphone access not available or denied. Falling back to clinical simulation mode.', error);
      this.startDemoSimulation(settings, onPitch);
      return false;
    }
  }

  public startDemoSimulation(
    settings: TunerSettings,
    onPitch: (pitch: DetectedPitch) => void
  ) {
    this.stopMicrophone();
    this.onPitchCallback = onPitch;
    this.isListening = true;
    this.isDemoMode = true;

    let baseHz = settings.referenceHz; // e.g. 442.0
    let step = 0;

    const runSim = () => {
      if (!this.isListening || !this.isDemoMode) return;

      step += 0.05;
      // Slight organic drift around target pitch (-3 to +2 cents)
      const driftCents = Math.sin(step * 0.8) * 1.5 + (Math.random() * 0.4 - 0.2);
      const currentHz = baseHz * Math.pow(2, driftCents / 1200);

      const parsed = frequencyToNote(currentHz, settings.referenceHz);

      // Check target instrument string if selected
      const currentInst = PRESET_INSTRUMENTS.find((i) => i.id === settings.instrumentId);
      let targetNoteName = parsed.noteName + parsed.octave;
      let targetFreq = parsed.exactFrequency;

      if (currentInst && currentInst.strings.length > 0) {
        if (settings.selectedStringIndex !== null && currentInst.strings[settings.selectedStringIndex]) {
          const str = currentInst.strings[settings.selectedStringIndex];
          targetNoteName = str.name;
          targetFreq = str.frequency;
        }
      }

      const inTune = Math.abs(parsed.cents) <= settings.toleranceCents;

      if (this.onPitchCallback) {
        this.onPitchCallback({
          frequency: Number(currentHz.toFixed(1)),
          noteName: parsed.noteName,
          octave: parsed.octave,
          cents: parsed.cents,
          targetNote: targetNoteName,
          targetFrequency: targetFreq,
          inTune,
          clarity: 0.98,
        });
      }

      this.animationFrameId = window.setTimeout(runSim, 120) as unknown as number;
    };

    runSim();
  }

  private processAudio = (settings: TunerSettings) => {
    if (!this.isListening || !this.analyser || !this.audioContext) return;

    const buffer = new Float32Array(this.analyser.fftSize);
    this.analyser.getFloatTimeDomainData(buffer);

    const freq = this.autoCorrelate(buffer, this.audioContext.sampleRate);

    if (freq !== -1) {
      // Smooth pitch with history buffer
      this.pitchHistory.push(freq);
      if (this.pitchHistory.length > this.historySize) {
        this.pitchHistory.shift();
      }

      const avgFreq = this.pitchHistory.reduce((a, b) => a + b, 0) / this.pitchHistory.length;
      const parsed = frequencyToNote(avgFreq, settings.referenceHz);

      const currentInst = PRESET_INSTRUMENTS.find((i) => i.id === settings.instrumentId);
      let targetNoteName = parsed.noteName + parsed.octave;
      let targetFreq = parsed.exactFrequency;

      if (currentInst && currentInst.strings.length > 0) {
        if (settings.selectedStringIndex !== null && currentInst.strings[settings.selectedStringIndex]) {
          const str = currentInst.strings[settings.selectedStringIndex];
          targetNoteName = str.name;
          targetFreq = str.frequency;
        }
      }

      const inTune = Math.abs(parsed.cents) <= settings.toleranceCents;

      if (this.onPitchCallback) {
        this.onPitchCallback({
          frequency: Number(avgFreq.toFixed(1)),
          noteName: parsed.noteName,
          octave: parsed.octave,
          cents: parsed.cents,
          targetNote: targetNoteName,
          targetFrequency: targetFreq,
          inTune,
          clarity: 0.95,
        });
      }
    }

    this.animationFrameId = requestAnimationFrame(() => this.processAudio(settings));
  };

  /**
   * Autocorrelation Pitch Detection algorithm
   */
  private autoCorrelate(buffer: Float32Array, sampleRate: number): number {
    const SIZE = buffer.length;
    let rms = 0;

    for (let i = 0; i < SIZE; i++) {
      const val = buffer[i];
      rms += val * val;
    }
    rms = Math.sqrt(rms / SIZE);

    // Not enough signal / noise floor threshold
    if (rms < 0.01) return -1;

    let r1 = 0;
    let r2 = SIZE - 1;
    const thres = 0.2;

    for (let i = 0; i < SIZE / 2; i++) {
      if (Math.abs(buffer[i]) < thres) {
        r1 = i;
        break;
      }
    }
    for (let i = 1; i < SIZE / 2; i++) {
      if (Math.abs(buffer[SIZE - i]) < thres) {
        r2 = SIZE - i;
        break;
      }
    }

    const trimmedBuffer = buffer.slice(r1, r2);
    const newSize = trimmedBuffer.length;

    const c = new Float32Array(newSize);
    for (let i = 0; i < newSize; i++) {
      for (let j = 0; j < newSize - i; j++) {
        c[i] = c[i] + trimmedBuffer[j] * trimmedBuffer[j + i];
      }
    }

    let d = 0;
    while (c[d] > c[d + 1]) d++;

    let maxval = -1;
    let maxpos = -1;

    for (let i = d; i < newSize; i++) {
      if (c[i] > maxval) {
        maxval = c[i];
        maxpos = i;
      }
    }

    let T0 = maxpos;

    // Parabolic interpolation for fine accuracy
    if (T0 > 0 && T0 < newSize - 1) {
      const x1 = c[T0 - 1];
      const x2 = c[T0];
      const x3 = c[T0 + 1];

      const a = (x1 + x3 - 2 * x2) / 2;
      const b = (x3 - x1) / 2;
      if (a) {
        T0 = T0 - b / (2 * a);
      }
    }

    if (T0 <= 0 || isNaN(T0)) {
      return -1;
    }

    return sampleRate / T0;
  }

  public stopMicrophone() {
    this.isListening = false;
    if (this.animationFrameId !== null) {
      if (this.isDemoMode) {
        clearTimeout(this.animationFrameId);
      } else {
        cancelAnimationFrame(this.animationFrameId);
      }
      this.animationFrameId = null;
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((t) => t.stop());
      this.mediaStream = null;
    }
  }

  /**
   * Reference Tone Playback (Play pitch through speaker)
   */
  public playTone(frequency: number) {
    this.stopTone();

    try {
      if (!this.audioContext) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.audioContext = new AudioCtx();
      }

      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume();
      }

      this.activeToneOscillator = this.audioContext.createOscillator();
      this.activeToneGain = this.audioContext.createGain();

      this.activeToneOscillator.type = 'sine';
      this.activeToneOscillator.frequency.value = frequency;

      this.activeToneGain.gain.setValueAtTime(0.01, this.audioContext.currentTime);
      this.activeToneGain.gain.exponentialRampToValueAtTime(0.2, this.audioContext.currentTime + 0.05);

      this.activeToneOscillator.connect(this.activeToneGain);
      this.activeToneGain.connect(this.audioContext.destination);

      this.activeToneOscillator.start();
    } catch (e) {
      console.warn('Unable to play audio tone:', e);
    }
  }

  public stopTone() {
    if (this.activeToneOscillator && this.activeToneGain && this.audioContext) {
      try {
        this.activeToneGain.gain.exponentialRampToValueAtTime(0.0001, this.audioContext.currentTime + 0.05);
        setTimeout(() => {
          if (this.activeToneOscillator) {
            this.activeToneOscillator.stop();
            this.activeToneOscillator.disconnect();
            this.activeToneOscillator = null;
          }
        }, 60);
      } catch {
        this.activeToneOscillator = null;
      }
    }
  }
}
