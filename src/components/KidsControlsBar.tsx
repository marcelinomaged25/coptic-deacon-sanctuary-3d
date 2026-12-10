import { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Camera,
  ChevronLeft,
  ChevronRight,
  Compass,
  Gamepad2,
  Hand,
  Home,
  MousePointerClick,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { AppMode } from '../three/types';
import type {
  CameraPresetId,
  DeaconProp,
  FreeMoveZoneInfo,
} from '../types/liturgy';

export interface KidsControlsBarProps {
  mode: AppMode;
  cameraPreset: CameraPresetId;
  onCameraPresetChange: (preset: CameraPresetId) => void;
  zoneInfo: FreeMoveZoneInfo;
  freeMoveProp: DeaconProp;
  onFreeMovePropChange: (prop: DeaconProp) => void;
  freeMoveBowing: boolean;
  onToggleFreeMoveBowing: () => void;
  onDpadChange: (dx: number, dz: number) => void;
  onTriggerDemoCircuit: () => void;
  onResetPosition: () => void;
  renderFreeMovePanel?: boolean;
  renderCameraBar?: boolean;
}

const CAMERA_PRESETS: { id: CameraPresetId; label: string }[] = [
  { id: 'overview', label: 'نظرة عامة' },
  { id: 'top', label: 'من أعلى' },
  { id: 'deacon', label: 'تابع الشماس' },
  { id: 'congregation', label: 'من عند الشعب' },
  { id: 'altar', label: 'قرب المذبح' },
];

const DEACON_PROPS: { id: DeaconProp; label: string }[] = [
  { id: 'none', label: 'أيدين مضمومة' },
  { id: 'cross', label: 'الصليب' },
  { id: 'censer', label: 'الشورية' },
  { id: 'incense-box', label: 'درج البخور' },
  { id: 'censer-and-box', label: 'شورية + درج بخور' },
  { id: 'gospel-cross', label: 'البشارة + الصليب' },
  { id: 'candle', label: 'شمعة' },
];

export function KidsControlsBar({
  mode,
  cameraPreset,
  onCameraPresetChange,
  zoneInfo,
  freeMoveProp,
  onFreeMovePropChange,
  freeMoveBowing,
  onToggleFreeMoveBowing,
  onDpadChange,
  onTriggerDemoCircuit,
  onResetPosition,
  renderFreeMovePanel = true,
  renderCameraBar = true,
}: KidsControlsBarProps) {
  const [panelOpen, setPanelOpen] = useState(true);
  const [activeDir, setActiveDir] = useState<string | null>(null);

  const startMove = (dir: string, dx: number, dz: number) => {
    setActiveDir(dir);
    onDpadChange(dx, dz);
  };

  const stopMove = () => {
    setActiveDir(null);
    onDpadChange(0, 0);
  };

  return (
    <>
      {/* Free-Move Floating Control Panel (Right side in RTL) */}
      {renderFreeMovePanel && mode === 'free-move' &&
        (panelOpen ? (
          <aside
            className="z-20 flex h-full w-[340px] max-w-[42vw] shrink-0 flex-col overflow-hidden border-l border-amber-500/25 bg-[#16110d]/95 shadow-2xl shadow-black/60"
            aria-label="لوحة تحريك الشماس"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-amber-500/20 bg-gradient-to-b from-amber-500/12 to-transparent px-4 py-3">
              <div className="flex items-center gap-2">
                <Gamepad2 className="h-4 w-4 text-amber-400" />
                <h2 className="text-sm font-extrabold text-amber-100">
                  تحكّم في الشماس بحرية
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                title="طي لوحة التحكم"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-amber-500/20 bg-[#0e0b08]/70 text-amber-200/80 transition hover:border-amber-400/50 hover:text-amber-100"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
              {/* Live Compass & Location Card */}
              <section className="rounded-xl border border-amber-400/40 bg-gradient-to-br from-[#241a12] to-[#16100b] p-3 shadow-inner">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                    <Compass className="h-3.5 w-3.5" />
                    موقع الشماس الآن
                  </span>
                  <span className="rounded-full border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                    {zoneInfo.directionAr}
                  </span>
                </div>
                <p className="text-sm font-extrabold text-amber-50">
                  {zoneInfo.zoneNameAr}
                </p>
                <p className="mt-1.5 flex items-start gap-1.5 text-xs leading-relaxed text-amber-100/80">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span>{zoneInfo.tipAr}</span>
                </p>
              </section>

              {/* Instruction Banner */}
              <div className="flex items-center gap-2 rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-200">
                <MousePointerClick className="h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  اضغط على أي مكان على أرضية الهيكل لتحريك الشماس، أو استخدم الأسهم!
                </span>
              </div>

              {/* On-Screen D-Pad */}
              <section className="rounded-xl border border-amber-500/20 bg-[#0e0b08]/70 p-3">
                <div className="mb-2 flex items-center justify-between text-[11px] font-bold text-amber-200/70">
                  <span>أسهم الحركة (اضغط مع الاستمرار)</span>
                  <span className="text-amber-400/80">WASD / ⬆️⬇️⬅️➡️</span>
                </div>

                <div
                  dir="ltr"
                  className="mx-auto grid w-44 grid-cols-3 gap-1.5 select-none"
                >
                  <div />
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      startMove('up', 0, -1);
                    }}
                    onPointerUp={stopMove}
                    onPointerCancel={stopMove}
                    onLostPointerCapture={stopMove}
                    aria-label="تحرك للشرق (أمام)"
                    className={`flex h-12 cursor-pointer flex-col items-center justify-center rounded-xl border text-[10px] font-bold transition ${
                      activeDir === 'up'
                        ? 'scale-95 border-amber-300 bg-amber-500 text-[#16110d]'
                        : 'border-amber-500/30 bg-[#1c1510] text-amber-100 hover:border-amber-400/60 hover:bg-amber-500/15'
                    }`}
                  >
                    <ArrowUp className="h-4 w-4" />
                    <span>شرق</span>
                  </button>
                  <div />

                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      startMove('left', -1, 0);
                    }}
                    onPointerUp={stopMove}
                    onPointerCancel={stopMove}
                    onLostPointerCapture={stopMove}
                    aria-label="تحرك لبحري (يسار)"
                    className={`flex h-12 cursor-pointer flex-col items-center justify-center rounded-xl border text-[10px] font-bold transition ${
                      activeDir === 'left'
                        ? 'scale-95 border-amber-300 bg-amber-500 text-[#16110d]'
                        : 'border-amber-500/30 bg-[#1c1510] text-amber-100 hover:border-amber-400/60 hover:bg-amber-500/15'
                    }`}
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>بحري</span>
                  </button>

                  <div className="flex h-12 items-center justify-center rounded-xl border border-amber-500/15 bg-[#120d09] text-[10px] font-bold text-amber-400/70">
                    الشماس
                  </div>

                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      startMove('right', 1, 0);
                    }}
                    onPointerUp={stopMove}
                    onPointerCancel={stopMove}
                    onLostPointerCapture={stopMove}
                    aria-label="تحرك لقبلي (يمين)"
                    className={`flex h-12 cursor-pointer flex-col items-center justify-center rounded-xl border text-[10px] font-bold transition ${
                      activeDir === 'right'
                        ? 'scale-95 border-amber-300 bg-amber-500 text-[#16110d]'
                        : 'border-amber-500/30 bg-[#1c1510] text-amber-100 hover:border-amber-400/60 hover:bg-amber-500/15'
                    }`}
                  >
                    <ArrowRight className="h-4 w-4" />
                    <span>قبلي</span>
                  </button>

                  <div />
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      startMove('down', 0, 1);
                    }}
                    onPointerUp={stopMove}
                    onPointerCancel={stopMove}
                    onLostPointerCapture={stopMove}
                    aria-label="تحرك للغرب (خلف)"
                    className={`flex h-12 cursor-pointer flex-col items-center justify-center rounded-xl border text-[10px] font-bold transition ${
                      activeDir === 'down'
                        ? 'scale-95 border-amber-300 bg-amber-500 text-[#16110d]'
                        : 'border-amber-500/30 bg-[#1c1510] text-amber-100 hover:border-amber-400/60 hover:bg-amber-500/15'
                    }`}
                  >
                    <ArrowDown className="h-4 w-4" />
                    <span>غرب</span>
                  </button>
                  <div />
                </div>
              </section>

              {/* Deacon Prop Picker + Bow Toggle */}
              <section className="space-y-2 rounded-xl border border-amber-500/20 bg-[#0e0b08]/70 p-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                  <Hand className="h-3.5 w-3.5" />
                  <span>ماذا يحمل الشماس؟</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {DEACON_PROPS.map((item) => {
                    const active = freeMoveProp === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onFreeMovePropChange(item.id)}
                        className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                          active
                            ? 'border-amber-400 bg-amber-500/25 text-amber-100 shadow-sm'
                            : 'border-amber-500/20 bg-[#19130e] text-amber-100/70 hover:border-amber-400/40 hover:text-amber-100'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={onToggleFreeMoveBowing}
                  aria-pressed={freeMoveBowing}
                  className={`mt-1 flex w-full cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-xs font-bold transition ${
                    freeMoveBowing
                      ? 'border-rose-400/60 bg-rose-900/50 text-amber-50'
                      : 'border-amber-500/20 bg-[#19130e] text-amber-100/80 hover:border-amber-400/40'
                  }`}
                >
                  <span>انحناء / ميطانية بوقار</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      freeMoveBowing
                        ? 'bg-amber-400 text-[#16110d]'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {freeMoveBowing ? 'مُفعّل' : 'إيقاف'}
                  </span>
                </button>
              </section>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={onTriggerDemoCircuit}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-amber-500 to-amber-600 px-3 py-2.5 text-xs font-extrabold text-[#16110d] shadow-md shadow-amber-500/25 transition hover:from-amber-400 hover:to-amber-500"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>نفّذ دورة عكس عقارب الساعة ↺</span>
                </button>

                <button
                  type="button"
                  onClick={onResetPosition}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-500/25 bg-[#1c1510] px-3 py-2 text-xs font-bold text-amber-100 transition hover:border-amber-400/50 hover:bg-amber-500/15"
                >
                  <Home className="h-3.5 w-3.5 text-amber-400" />
                  <span>إرجاع للبداية</span>
                </button>
              </div>
            </div>
          </aside>
        ) : (
          <button
            type="button"
            onClick={() => setPanelOpen(true)}
            className="absolute top-3 right-3 z-20 flex cursor-pointer items-center gap-2 rounded-2xl border border-amber-400/35 bg-[#16110d]/90 px-3.5 py-2.5 text-xs font-bold text-amber-100 shadow-xl shadow-black/50 backdrop-blur-md transition hover:border-amber-400/60"
          >
            <Gamepad2 className="h-4 w-4 text-amber-400" />
            <span>لوحة التحكم</span>
            <ChevronLeft className="h-4 w-4 text-amber-300" />
          </button>
        ))}

      {/* Bottom-Center Floating Camera Preset Bar (Visible in all modes) */}
      {renderCameraBar && (
      <div
        className="pointer-events-auto absolute bottom-3 left-1/2 z-20 flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-2xl border border-amber-500/25 bg-[#16110d]/88 p-1 shadow-xl shadow-black/50 backdrop-blur-md"
        role="group"
        aria-label="زوايا الكاميرا"
      >
        <div className="hidden items-center gap-1 pr-1.5 pl-1 text-[11px] font-bold text-amber-300/80 md:flex">
          <Camera className="h-3.5 w-3.5" />
          <span>الكاميرا:</span>
        </div>
        {CAMERA_PRESETS.map((preset) => {
          const active = cameraPreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onCameraPresetChange(preset.id)}
              className={`shrink-0 cursor-pointer rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition-all ${
                active
                  ? 'bg-gradient-to-l from-amber-500 to-amber-600 text-[#16110d] shadow-md shadow-amber-500/25'
                  : 'text-amber-100/75 hover:bg-amber-500/15 hover:text-amber-100'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
      )}
    </>
  );
}
