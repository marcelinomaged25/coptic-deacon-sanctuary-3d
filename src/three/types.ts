import type {
  CameraPresetId,
  DeaconProp,
  FreeMoveZoneInfo,
  LiturgyStep,
} from '../types/liturgy';

export type AppMode = 'guided' | 'free-move' | 'quiz';

export interface SanctuaryEngineCallbacks {
  onZoneChange?: (info: FreeMoveZoneInfo) => void;
  onCircuitProgress?: (info: {
    priestCardinalAr: string;
    deaconCardinalAr: string;
    lapNumber: number;
    halfNumber?: number;
    halfNoteAr?: string;
  }) => void;
  /** Fired in Step 8 the exact moment the 1 Gospel lap ends and the Deacon steps to the right side of the Sanctuary door */
  onGospelStandReady?: () => void;
}

export interface SanctuaryEngineAPI {
  setStep(step: LiturgyStep): void;
  setMode(mode: AppMode): void;
  setPlaying(playing: boolean): void;
  setSpeed(speed: number): void;
  setCameraPreset(preset: CameraPresetId): void;
  setShowCompassLabels(show: boolean): void;
  setShowPathGuides(show: boolean): void;
  setFreeMoveProp(prop: DeaconProp): void;
  setFreeMoveBowing(bowing: boolean): void;
  setFreeMoveInput(dx: number, dz: number): void;
  triggerDemoCircuit(): void;
  resetDeaconPosition(): void;
  resize(width: number, height: number): void;
  dispose(): void;
}
