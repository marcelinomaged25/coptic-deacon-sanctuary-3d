import { useEffect, useRef } from 'react';
import { SanctuaryEngine } from '../three/SanctuaryEngine';
import type { AppMode, SanctuaryEngineAPI } from '../three/types';
import type {
  CameraPresetId,
  DeaconProp,
  FreeMoveZoneInfo,
  LiturgyStep,
} from '../types/liturgy';

export interface CircuitInfo {
  priestCardinalAr: string;
  deaconCardinalAr: string;
  lapNumber: number;
  halfNumber?: number;
  halfNoteAr?: string;
}

export interface SanctuaryViewportProps {
  step: LiturgyStep;
  mode: AppMode;
  isPlaying: boolean;
  speed: number;
  cameraPreset: CameraPresetId;
  showCompassLabels: boolean;
  showPathGuides: boolean;
  freeMoveProp: DeaconProp;
  freeMoveBowing: boolean;
  demoCircuitTrigger: number;
  resetTrigger: number;
  dpadInput?: { dx: number; dz: number };
  onZoneChange?: (info: FreeMoveZoneInfo) => void;
  onCircuitProgress?: (info: CircuitInfo) => void;
  onGospelStandReady?: () => void;
}

export function SanctuaryViewport({
  step,
  mode,
  isPlaying,
  speed,
  cameraPreset,
  showCompassLabels,
  showPathGuides,
  freeMoveProp,
  freeMoveBowing,
  demoCircuitTrigger,
  resetTrigger,
  dpadInput,
  onZoneChange,
  onCircuitProgress,
  onGospelStandReady,
}: SanctuaryViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SanctuaryEngineAPI | null>(null);

  const onZoneChangeRef = useRef(onZoneChange);
  const onCircuitProgressRef = useRef(onCircuitProgress);
  const onGospelStandReadyRef = useRef(onGospelStandReady);
  onZoneChangeRef.current = onZoneChange;
  onCircuitProgressRef.current = onCircuitProgress;
  onGospelStandReadyRef.current = onGospelStandReady;

  const pressedKeysRef = useRef<Set<string>>(new Set());
  const dpadInputRef = useRef<{ dx: number; dz: number }>({ dx: 0, dz: 0 });
  const modeRef = useRef<AppMode>(mode);
  modeRef.current = mode;

  const prevDemoTriggerRef = useRef(demoCircuitTrigger);
  const prevResetTriggerRef = useRef(resetTrigger);

  // Store latest prop values for initial mount sync
  const initialPropsRef = useRef({
    step,
    mode,
    isPlaying,
    speed,
    cameraPreset,
    showCompassLabels,
    showPathGuides,
    freeMoveProp,
    freeMoveBowing,
  });
  initialPropsRef.current = {
    step,
    mode,
    isPlaying,
    speed,
    cameraPreset,
    showCompassLabels,
    showPathGuides,
    freeMoveProp,
    freeMoveBowing,
  };

  const pushCombinedFreeMoveInput = () => {
    const engine = engineRef.current;
    if (!engine) return;

    if (modeRef.current !== 'free-move') {
      engine.setFreeMoveInput(0, 0);
      return;
    }

    const keys = pressedKeysRef.current;
    let dx = 0;
    let dz = 0;

    if (keys.has('ArrowUp') || keys.has('KeyW')) dz -= 1;
    if (keys.has('ArrowDown') || keys.has('KeyS')) dz += 1;
    if (keys.has('ArrowRight') || keys.has('KeyD')) dx += 1;
    if (keys.has('ArrowLeft') || keys.has('KeyA')) dx -= 1;

    dx += dpadInputRef.current.dx;
    dz += dpadInputRef.current.dz;

    const clampedDx = Math.max(-1, Math.min(1, dx));
    const clampedDz = Math.max(-1, Math.min(1, dz));
    engine.setFreeMoveInput(clampedDx, clampedDz);
  };

  // Mount SanctuaryEngine + ResizeObserver (StrictMode safe)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const engine = new SanctuaryEngine(container, {
      onZoneChange: (info) => onZoneChangeRef.current?.(info),
      onCircuitProgress: (info) => onCircuitProgressRef.current?.(info),
      onGospelStandReady: () => onGospelStandReadyRef.current?.(),
    });
    engineRef.current = engine;

    const init = initialPropsRef.current;
    engine.setShowCompassLabels(init.showCompassLabels);
    engine.setShowPathGuides(init.showPathGuides);
    engine.setSpeed(init.speed);
    engine.setPlaying(init.isPlaying);
    engine.setFreeMoveProp(init.freeMoveProp);
    engine.setFreeMoveBowing(init.freeMoveBowing);
    engine.setStep(init.step);
    engine.setMode(init.mode);
    engine.setCameraPreset(init.cameraPreset);

    const rect = container.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      engine.resize(rect.width, rect.height);
    }

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          engine.resize(width, height);
        }
      }
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Sync props to engine
  useEffect(() => {
    engineRef.current?.setStep(step);
  }, [step]);

  useEffect(() => {
    engineRef.current?.setMode(mode);
    if (mode !== 'free-move') {
      pressedKeysRef.current.clear();
      engineRef.current?.setFreeMoveInput(0, 0);
    }
  }, [mode]);

  useEffect(() => {
    engineRef.current?.setPlaying(isPlaying);
  }, [isPlaying]);

  useEffect(() => {
    engineRef.current?.setSpeed(speed);
  }, [speed]);

  useEffect(() => {
    engineRef.current?.setCameraPreset(cameraPreset);
  }, [cameraPreset]);

  useEffect(() => {
    engineRef.current?.setShowCompassLabels(showCompassLabels);
  }, [showCompassLabels]);

  useEffect(() => {
    engineRef.current?.setShowPathGuides(showPathGuides);
  }, [showPathGuides]);

  useEffect(() => {
    engineRef.current?.setFreeMoveProp(freeMoveProp);
  }, [freeMoveProp]);

  useEffect(() => {
    engineRef.current?.setFreeMoveBowing(freeMoveBowing);
  }, [freeMoveBowing]);

  useEffect(() => {
    if (demoCircuitTrigger !== prevDemoTriggerRef.current) {
      prevDemoTriggerRef.current = demoCircuitTrigger;
      if (demoCircuitTrigger > 0) {
        engineRef.current?.triggerDemoCircuit();
      }
    }
  }, [demoCircuitTrigger]);

  useEffect(() => {
    if (resetTrigger !== prevResetTriggerRef.current) {
      prevResetTriggerRef.current = resetTrigger;
      if (resetTrigger > 0) {
        engineRef.current?.resetDeaconPosition();
      }
    }
  }, [resetTrigger]);

  // Sync on-screen D-pad input
  useEffect(() => {
    dpadInputRef.current = dpadInput ?? { dx: 0, dz: 0 };
    pushCombinedFreeMoveInput();
  }, [dpadInput]);

  // Keyboard WASD / Arrow keys when mode === 'free-move'
  useEffect(() => {
    if (mode !== 'free-move') {
      pressedKeysRef.current.clear();
      return;
    }

    const movementKeys = new Set([
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
      'KeyW',
      'KeyA',
      'KeyS',
      'KeyD',
    ]);

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (movementKeys.has(e.code)) {
        e.preventDefault();
        if (!pressedKeysRef.current.has(e.code)) {
          pressedKeysRef.current.add(e.code);
          pushCombinedFreeMoveInput();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (movementKeys.has(e.code)) {
        pressedKeysRef.current.delete(e.code);
        pushCombinedFreeMoveInput();
      }
    };

    const handleBlur = () => {
      if (pressedKeysRef.current.size > 0) {
        pressedKeysRef.current.clear();
        pushCombinedFreeMoveInput();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      pressedKeysRef.current.clear();
      engineRef.current?.setFreeMoveInput(0, 0);
    };
  }, [mode]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 h-full w-full overflow-hidden bg-[#0e0b08] select-none"
      aria-label="المشهد ثلاثي الأبعاد للهيكل القبطي"
    />
  );
}
