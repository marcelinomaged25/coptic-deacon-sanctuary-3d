import type { ServiceType } from '../types/liturgy';

/**
 * Maps each liturgy step (+ Vespers/Matins service) to one or more sequential local audio clips in /audio/
 */
export function getChantAudioKeys(stepId: string, service: ServiceType): string[] {
  switch (stepId) {
    case 'thanksgiving':
      // All 3 Thanksgiving responses in exact order:
      // 1) Epi Prosefshi Estathite + 2) Prosevxasthe -> 3) Otlobo (Arabic)
      return ['step1_intro', 'step1_thanksgiving'];
    case 'enter-five-spoons':
      // Verses of the Cymbals starts outside during the 5 spoons & continues seamlessly into Step 3!
      return ['step5_cymbals'];
    case 'three-altar-circuits':
      return ['step5_cymbals'];
    case 'great-litany':
      return [service === 'vespers' ? 'step4_departed' : 'step4_sick'];
    case 'priest-cross-incense':
      return ['step5_cymbals'];
    case 'efnoti-nai-nan':
      return ['step6_efnoti'];
    case 'gospel-litany':
      return ['step7_gospel_litany'];
    case 'gospel-circuit':
      return ['step8_gospel_stand'];
    case 'gospel-reading':
      // "قفوا بخوف أمام الله وأنصتوا لنسمع الإنجيل المقدس" (Deacon Boulos Malak)
      return ['step9_gospel_ar'];
    case 'prostration-dismissal':
      return ['step10_absolution'];
    default:
      return [];
  }
}

/** Skip any leading silence/spoken intro so chanting begins immediately */
const AUDIO_START_OFFSETS: Record<string, number> = {
  step1_intro: 3.5,
  step1_thanksgiving: 9.4,
  step4_departed: 7.4,
  step5_cymbals: 7.6,
  step9_gospel_ar: 13.5,
};

/** Trim trailing silence/extra outro seconds */
const AUDIO_END_TRIM: Record<string, number> = {
  step1_intro: 16.5,
  step1_thanksgiving: 16.5,
  step5_cymbals: 5.5,
  step9_gospel_ar: 150,
};

export interface AudioPlaybackState {
  playing: boolean;
  currentTime: number;
  duration: number;
}

class LiturgyAudioManager {
  private audioEl: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private enabled = true;
  private volume = 0.78;
  private currentSignature: string | null = null;
  private playRunId = 0;
  private state: AudioPlaybackState = { playing: false, currentTime: 0, duration: 0 };
  private listeners: Set<(state: AudioPlaybackState) => void> = new Set();

  public subscribe(fn: (state: AudioPlaybackState) => void): () => void {
    this.listeners.add(fn);
    fn(this.state);
    return () => this.listeners.delete(fn);
  }

  private notify(partial: Partial<AudioPlaybackState>) {
    this.state = { ...this.state, ...partial };
    this.listeners.forEach((fn) => fn(this.state));
  }

  public isPlaying(): boolean {
    return this.state.playing;
  }

  public getState(): AudioPlaybackState {
    return this.state;
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) {
      this.stopAll();
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.audioEl) {
      this.audioEl.volume = this.volume;
    }
  }

  public playSubtleChime() {
    if (!this.enabled) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1760, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.05 * this.volume, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.6);
    } catch {
      // Ignore if AudioContext is blocked
    }
  }

  /**
   * Plays one or more sequential authentic Coptic chant clips from /audio/.
   * If the exact same audio sequence is already playing (e.g. Step 2 -> Step 3),
   * continues seamlessly without restarting!
   */
  public async playChant(
    stepId: string,
    service: ServiceType,
    fallbackTextAr?: string,
    forceRestart = false
  ): Promise<void> {
    if (!this.enabled) return;
    const keys = getChantAudioKeys(stepId, service);
    if (keys.length === 0) {
      this.stopAll();
      return;
    }

    const signature = keys.join('+');
    if (!forceRestart && this.currentSignature === signature && this.state.playing && this.audioEl) {
      return;
    }

    this.stopAll();
    const runId = ++this.playRunId;
    this.currentSignature = signature;

    let playedAny = false;
    for (const key of keys) {
      if (runId !== this.playRunId || !this.enabled) return;
      const ok = await this.playSingleClip(key, runId);
      if (ok) playedAny = true;
    }

    if (runId === this.playRunId) {
      this.notify({ playing: false });
      if (!playedAny && fallbackTextAr) {
        this.speakArabic(fallbackTextAr);
      }
    }
  }

  private playSingleClip(key: string, runId: number): Promise<boolean> {
    return new Promise((resolve) => {
      const startOffset = AUDIO_START_OFFSETS[key] ?? 0;
      const endTrim = AUDIO_END_TRIM[key] ?? 0;
      const audio = new Audio(`/audio/${key}.m4a`);
      audio.volume = this.volume;

      let settled = false;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        resolve(ok);
      };

      audio.ontimeupdate = () => {
        if (runId !== this.playRunId || this.audioEl !== audio) return;
        const rawDur = Number.isFinite(audio.duration) ? audio.duration : 0;
        const effectiveEnd = Math.max(startOffset + 1, rawDur - endTrim);
        if (endTrim > 0 && rawDur > 0 && audio.currentTime >= effectiveEnd) {
          audio.pause();
          finish(true);
          return;
        }
        this.notify({
          playing: true,
          currentTime: Math.max(0, (audio.currentTime || 0) - startOffset),
          duration: Math.max(0, effectiveEnd - startOffset),
        });
      };

      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);

      // IMPORTANT: Use { once: true } on 'loadedmetadata' so seeking to startOffset
      // NEVER re-triggers 'canplay' in an infinite stutter loop!
      audio.addEventListener(
        'loadedmetadata',
        () => {
          if (runId !== this.playRunId || !this.enabled) {
            finish(false);
            return;
          }
          const rawDur = Number.isFinite(audio.duration) ? audio.duration : 0;
          const safeStart =
            rawDur > 0 ? Math.min(startOffset, Math.max(0, rawDur - 1)) : startOffset;

          const startPlayback = () => {
            if (runId !== this.playRunId || !this.enabled) {
              finish(false);
              return;
            }
            this.audioEl = audio;
            this.notify({
              playing: true,
              currentTime: 0,
              duration: Math.max(0, rawDur - safeStart - endTrim),
            });
            audio.play().catch(() => finish(false));
          };

          if (safeStart > 0) {
            audio.addEventListener('seeked', startPlayback, { once: true });
            audio.currentTime = safeStart;
          } else {
            startPlayback();
          }
        },
        { once: true }
      );

      audio.load();
    });
  }

  public speakArabic(textAr: string) {
    if (!this.enabled) return;
    this.stopAll();
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const utter = new SpeechSynthesisUtterance(textAr);
      utter.lang = 'ar-EG';
      utter.rate = 0.9;
      utter.volume = this.volume;
      const voices = window.speechSynthesis.getVoices();
      const arVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith('ar-eg')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
      if (arVoice) utter.voice = arVoice;
      utter.onstart = () => this.notify({ playing: true, currentTime: 0, duration: 0 });
      utter.onend = () => this.notify({ playing: false });
      utter.onerror = () => this.notify({ playing: false });
      window.speechSynthesis.speak(utter);
    } catch {
      this.notify({ playing: false });
    }
  }

  public stopAll() {
    this.playRunId++;
    this.currentSignature = null;
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
      this.audioEl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.notify({ playing: false, currentTime: 0, duration: 0 });
  }
}

export const liturgyAudio = new LiturgyAudioManager();
