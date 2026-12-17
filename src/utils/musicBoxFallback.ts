// Gentle synthesized music-box melody fallback when /assets/birthday-song.mp3
// has not been added yet. Plays softly and respects play/pause/mute state.

const MELODY_NOTES: Array<{ freq: number; beats: number }> = [
  { freq: 392.0, beats: 0.75 }, // G4
  { freq: 392.0, beats: 0.25 }, // G4
  { freq: 440.0, beats: 1.0 },  // A4
  { freq: 392.0, beats: 1.0 },  // G4
  { freq: 523.25, beats: 1.0 }, // C5
  { freq: 493.88, beats: 2.0 }, // B4

  { freq: 392.0, beats: 0.75 }, // G4
  { freq: 392.0, beats: 0.25 }, // G4
  { freq: 440.0, beats: 1.0 },  // A4
  { freq: 392.0, beats: 1.0 },  // G4
  { freq: 587.33, beats: 1.0 }, // D5
  { freq: 523.25, beats: 2.0 }, // C5

  { freq: 392.0, beats: 0.75 }, // G4
  { freq: 392.0, beats: 0.25 }, // G4
  { freq: 783.99, beats: 1.0 }, // G5
  { freq: 659.25, beats: 1.0 }, // E5
  { freq: 523.25, beats: 1.0 }, // C5
  { freq: 493.88, beats: 1.0 }, // B4
  { freq: 440.0, beats: 1.6 },  // A4

  { freq: 698.46, beats: 0.75 }, // F5
  { freq: 698.46, beats: 0.25 }, // F5
  { freq: 659.25, beats: 1.0 },  // E5
  { freq: 523.25, beats: 1.0 },  // C5
  { freq: 587.33, beats: 1.0 },  // D5
  { freq: 523.25, beats: 2.6 },  // C5
];

export class MusicBoxPlayer {
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private noteIndex = 0;
  private isPlaying = false;
  private isMuted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public start() {
    if (this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.isPlaying = true;
    this.scheduleNext();
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  public dispose() {
    this.stop();
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close();
      this.ctx = null;
    }
  }

  private scheduleNext = () => {
    if (!this.isPlaying) return;
    const note = MELODY_NOTES[this.noteIndex];
    this.noteIndex = (this.noteIndex + 1) % MELODY_NOTES.length;

    if (!this.isMuted) {
      this.playPluck(note.freq, note.beats * 0.48);
    }

    const delayMs = note.beats * 520;
    this.timerId = window.setTimeout(this.scheduleNext, delayMs);
  };

  private playPluck(freq: number, duration: number) {
    const ctx = this.ctx;
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.012, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.6);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.45);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.5);
    overtone.stop(now + duration + 0.5);
  }
}
