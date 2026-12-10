import { useCallback, useEffect, useMemo, useState } from 'react';
import { type AudioPlaybackState, liturgyAudio } from './audio/liturgyAudio';
import { KidsControlsBar } from './components/KidsControlsBar';
import { QuizModal } from './components/QuizModal';
import {
  type CircuitInfo,
  SanctuaryViewport,
} from './components/SanctuaryViewport';
import { StepDrawer } from './components/StepDrawer';
import { TopBar } from './components/TopBar';
import { LITURGY_STEPS, getResolvedStep } from './data/liturgyData';
import type { AppMode } from './three/types';
import type {
  CameraPresetId,
  DeaconProp,
  FreeMoveZoneInfo,
  ServiceType,
} from './types/liturgy';

const SPEED_OPTIONS = [0.5, 1, 1.5] as const;

const DEFAULT_ZONE_INFO: FreeMoveZoneInfo = {
  zoneNameAr: 'أمام الباب الملوكي',
  directionAr: 'غرب الهيكل',
  tipAr: 'حرّك الشماس لاستكشاف أركان الهيكل وتعلّم اتجاه الدوران عكس عقارب الساعة!',
};

export function App() {
  const [service, setService] = useState<ServiceType>('vespers');
  const [mode, setMode] = useState<AppMode>('guided');
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<number>(1);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>(
    LITURGY_STEPS[0].cameraPreset,
  );
  const [showCompassLabels, setShowCompassLabels] = useState<boolean>(true);
  const [showPathGuides, setShowPathGuides] = useState<boolean>(true);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(true);

  // Free-move state
  const [freeMoveProp, setFreeMoveProp] = useState<DeaconProp>('cross');
  const [freeMoveBowing, setFreeMoveBowing] = useState<boolean>(false);
  const [demoCircuitTrigger, setDemoCircuitTrigger] = useState<number>(0);
  const [resetTrigger, setResetTrigger] = useState<number>(0);
  const [dpadInput, setDpadInput] = useState<{ dx: number; dz: number }>({
    dx: 0,
    dz: 0,
  });
  const [zoneInfo, setZoneInfo] = useState<FreeMoveZoneInfo>(DEFAULT_ZONE_INFO);

  // Live altar circuit progress
  const [circuitInfo, setCircuitInfo] = useState<CircuitInfo | null>(null);

  // Full Auto-Play Scenario state ("تمثيل السيناريو كامل")
  const [autoScenarioActive, setAutoScenarioActive] = useState<boolean>(false);
  const [scenarioProgress, setScenarioProgress] = useState<number>(0);

  // Liturgical Audio state (أصوات المردات والألحان)
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [audioState, setAudioState] = useState<AudioPlaybackState>({
    playing: false,
    currentTime: 0,
    duration: 0,
  });

  // Track when Step 8's 1-lap Gospel circuit ends and when its "إسطاثي تيه" chant finishes
  const [gospelStandReady, setGospelStandReady] = useState<boolean>(false);
  const [gospelAudioDone, setGospelAudioDone] = useState<boolean>(false);

  const resolvedStep = useMemo(
    () => getResolvedStep(LITURGY_STEPS[stepIndex], service),
    [stepIndex, service],
  );

  // Reset Step 8 flags whenever step changes
  useEffect(() => {
    setGospelStandReady(false);
    setGospelAudioDone(false);
  }, [stepIndex]);

  useEffect(() => {
    return liturgyAudio.subscribe(setAudioState);
  }, []);

  useEffect(() => {
    liturgyAudio.setEnabled(soundEnabled);
  }, [soundEnabled]);

  // Auto-play liturgical chant when advancing steps in Auto-Scenario mode
  // EXCEPT Step 8 ("gospel-circuit"): wait until Deacon finishes the 1 lap & stands on the right side!
  useEffect(() => {
    if (autoScenarioActive && soundEnabled && mode === 'guided' && isPlaying) {
      if (resolvedStep.id === 'gospel-circuit') {
        liturgyAudio.stopAll();
        return;
      }
      liturgyAudio.playChant(resolvedStep.id, service, resolvedStep.deaconResponseAr);
    }
  }, [autoScenarioActive, soundEnabled, mode, isPlaying, resolvedStep.id, service, resolvedStep.deaconResponseAr]);

  const handleGospelStandReady = useCallback(() => {
    setGospelStandReady(true);
    if (soundEnabled && mode === 'guided') {
      liturgyAudio
        .playChant('gospel-circuit', service, resolvedStep.deaconResponseAr, true)
        .finally(() => {
          setGospelAudioDone(true);
        });
    } else {
      setGospelAudioDone(true);
    }
  }, [soundEnabled, mode, service, resolvedStep.deaconResponseAr]);

  const handlePlayCurrentChant = useCallback(() => {
    if (!soundEnabled) {
      setSoundEnabled(true);
      liturgyAudio.setEnabled(true);
    }
    if (audioState.playing) {
      liturgyAudio.stopAll();
    } else {
      liturgyAudio.playChant(resolvedStep.id, service, resolvedStep.deaconResponseAr);
    }
  }, [soundEnabled, audioState.playing, resolvedStep.id, service, resolvedStep.deaconResponseAr]);

  const handleSpeakResponseAr = useCallback(() => {
    if (!soundEnabled) {
      setSoundEnabled(true);
      liturgyAudio.setEnabled(true);
    }
    liturgyAudio.speakArabic(resolvedStep.deaconResponseAr);
  }, [soundEnabled, resolvedStep.deaconResponseAr]);

  // Auto-advance timer when Full Auto-Play Scenario is running:
  // NEVER cuts off the Deacon's response! Waits until BOTH the step animation AND full chant audio finish!
  useEffect(() => {
    if (!autoScenarioActive || mode !== 'guided' || !isPlaying) {
      return;
    }

    const minDurationMs = ((resolvedStep.durationSec || 8) * 1000) / speed;
    const startTime = performance.now();
    setScenarioProgress(0);

    const interval = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const audio = liturgyAudio.getState();
      // Steps 2, 3, and 5 use continuous background Verses of the Cymbals:
      // advance cleanly by choreography duration (and stop audio at end of Step 5)
      // without waiting for the full 90s cymbals track to end!
      const advanceByChoreography =
        resolvedStep.id === 'enter-five-spoons' ||
        resolvedStep.id === 'three-altar-circuits' ||
        resolvedStep.id === 'priest-cross-incense';
      const targetMs =
        !advanceByChoreography && soundEnabled && audio.duration > 0
          ? Math.max(minDurationMs, audio.duration * 1000)
          : minDurationMs;
      const ratio = Math.min(1, elapsed / targetMs);
      setScenarioProgress(ratio);

      const minTimeDone = elapsed >= minDurationMs;
      // For Step 8 ("gospel-circuit"): advance immediately to Step 9 as soon as
      // the 1 lap ends AND "إسطاثي تيه ميتا فوفو" finishes (gospelAudioDone === true)!
      const isGospelCircuit = resolvedStep.id === 'gospel-circuit';
      const readyToAdvance = isGospelCircuit
        ? gospelStandReady && gospelAudioDone
        : minTimeDone && (advanceByChoreography || !soundEnabled || !audio.playing);

      if (readyToAdvance) {
        window.clearInterval(interval);
        if (resolvedStep.id === 'priest-cross-incense') {
          liturgyAudio.stopAll();
        }
        if (stepIndex < LITURGY_STEPS.length - 1) {
          const nextIdx = stepIndex + 1;
          setStepIndex(nextIdx);
          setCameraPreset(LITURGY_STEPS[nextIdx].cameraPreset);
          if (
            LITURGY_STEPS[nextIdx].movementPattern !== 'altar-circuit-opposite' &&
            LITURGY_STEPS[nextIdx].movementPattern !== 'altar-circuit-gospel'
          ) {
            setCircuitInfo(null);
          }
        } else {
          // End of Step 10 (after full Absolution audio finishes while all deacons are prostrated):
          // Stop Auto-Scenario AND pause the application cleanly!
          liturgyAudio.stopAll();
          setAutoScenarioActive(false);
          setIsPlaying(false);
          setScenarioProgress(1);
        }
      }
    }, 150);

    return () => window.clearInterval(interval);
  }, [autoScenarioActive, mode, isPlaying, stepIndex, speed, soundEnabled, gospelStandReady, gospelAudioDone, resolvedStep.durationSec, resolvedStep.id]);

  const handleToggleAutoScenario = useCallback(() => {
    setAutoScenarioActive((prev) => {
      const next = !prev;
      if (next) {
        setMode('guided');
        setDrawerOpen(true);
        setIsPlaying(true);
        setStepIndex(0);
        setCameraPreset(LITURGY_STEPS[0].cameraPreset);
        setCircuitInfo(null);
        setScenarioProgress(0);
      }
      return next;
    });
  }, []);

  const handleSelectStep = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(LITURGY_STEPS.length - 1, index));
    setStepIndex(clamped);
    const targetStep = LITURGY_STEPS[clamped];
    setCameraPreset(targetStep.cameraPreset);
    if (
      targetStep.movementPattern !== 'altar-circuit-opposite' &&
      targetStep.movementPattern !== 'altar-circuit-gospel'
    ) {
      setCircuitInfo(null);
    }
  }, []);

  const handleCycleSpeed = useCallback(() => {
    setSpeed((prev) => {
      const idx = SPEED_OPTIONS.indexOf(
        prev as (typeof SPEED_OPTIONS)[number],
      );
      return SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    });
  }, []);

  const handleModeChange = useCallback((nextMode: AppMode) => {
    setMode(nextMode);
    if (nextMode !== 'guided') {
      setAutoScenarioActive(false);
    }
    if (nextMode === 'free-move') {
      setCameraPreset('overview');
    } else if (nextMode === 'guided') {
      setDrawerOpen(true);
    }
  }, []);

  const handleFocusQuizStep = useCallback((stepId: string) => {
    const idx = LITURGY_STEPS.findIndex((s) => s.id === stepId);
    if (idx !== -1) {
      setStepIndex(idx);
      setCameraPreset(LITURGY_STEPS[idx].cameraPreset);
      setIsPlaying(true);
    }
  }, []);

  const handleDpadChange = useCallback((dx: number, dz: number) => {
    setDpadInput({ dx, dz });
  }, []);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#0e0b08] text-amber-50">
      {/* Top Bar (in normal flow so it never overlaps panels below) */}
      <TopBar
        service={service}
        onServiceChange={setService}
        mode={mode}
        onModeChange={handleModeChange}
        showCompassLabels={showCompassLabels}
        onToggleCompassLabels={() => setShowCompassLabels((prev) => !prev)}
        showPathGuides={showPathGuides}
        onTogglePathGuides={() => setShowPathGuides((prev) => !prev)}
        autoScenarioActive={autoScenarioActive}
        onToggleAutoScenario={handleToggleAutoScenario}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
      />

      {/* Main Split Workspace: Side Panel (RTL right) + 3D Sanctuary Viewport (left) */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Guided Mode: Collapsible Liturgical Step Drawer */}
        {mode === 'guided' && (
          <StepDrawer
            steps={LITURGY_STEPS}
            currentStepIndex={stepIndex}
            resolvedStep={resolvedStep}
            service={service}
            isOpen={drawerOpen}
            onToggleOpen={() => setDrawerOpen((prev) => !prev)}
            onSelectStep={handleSelectStep}
            isPlaying={isPlaying}
            onTogglePlaying={() => setIsPlaying((prev) => !prev)}
            speed={speed}
            onCycleSpeed={handleCycleSpeed}
            circuitInfo={circuitInfo}
            autoScenarioActive={autoScenarioActive}
            scenarioProgress={scenarioProgress}
            onToggleAutoScenario={handleToggleAutoScenario}
            audioPlaying={audioState.playing}
            audioCurrentTime={audioState.currentTime}
            audioDuration={audioState.duration}
            onPlayChant={handlePlayCurrentChant}
            onSpeakArabic={handleSpeakResponseAr}
          />
        )}

        {/* Quiz Mode: Interactive Quiz Card */}
        {mode === 'quiz' && (
          <QuizModal
            onFocusStep={handleFocusQuizStep}
            onExitQuiz={() => handleModeChange('guided')}
          />
        )}

        {/* Free-Move Mode Panel + 3D Viewport Wrapper */}
        <div className="relative flex min-w-0 flex-1 overflow-hidden">
          {mode === 'free-move' && (
            <KidsControlsBar
              mode={mode}
              cameraPreset={cameraPreset}
              onCameraPresetChange={setCameraPreset}
              zoneInfo={zoneInfo}
              freeMoveProp={freeMoveProp}
              onFreeMovePropChange={setFreeMoveProp}
              freeMoveBowing={freeMoveBowing}
              onToggleFreeMoveBowing={() => setFreeMoveBowing((prev) => !prev)}
              onDpadChange={handleDpadChange}
              onTriggerDemoCircuit={() => setDemoCircuitTrigger((n) => n + 1)}
              onResetPosition={() => setResetTrigger((n) => n + 1)}
              renderCameraBar={false}
            />
          )}

          {/* 3D Sanctuary Viewport */}
          <div className="relative h-full min-w-0 flex-1">
            <SanctuaryViewport
              step={resolvedStep}
              mode={mode}
              isPlaying={isPlaying}
              speed={speed}
              cameraPreset={cameraPreset}
              showCompassLabels={showCompassLabels}
              showPathGuides={showPathGuides}
              freeMoveProp={freeMoveProp}
              freeMoveBowing={freeMoveBowing}
              demoCircuitTrigger={demoCircuitTrigger}
              resetTrigger={resetTrigger}
              dpadInput={dpadInput}
              onZoneChange={setZoneInfo}
              onCircuitProgress={setCircuitInfo}
              onGospelStandReady={handleGospelStandReady}
            />

            {/* Floating Camera Preset Bar centered inside 3D Viewport */}
            <KidsControlsBar
              mode={mode}
              cameraPreset={cameraPreset}
              onCameraPresetChange={setCameraPreset}
              zoneInfo={zoneInfo}
              freeMoveProp={freeMoveProp}
              onFreeMovePropChange={setFreeMoveProp}
              freeMoveBowing={freeMoveBowing}
              onToggleFreeMoveBowing={() => setFreeMoveBowing((prev) => !prev)}
              onDpadChange={handleDpadChange}
              onTriggerDemoCircuit={() => setDemoCircuitTrigger((n) => n + 1)}
              onResetPosition={() => setResetTrigger((n) => n + 1)}
              renderFreeMovePanel={false}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
