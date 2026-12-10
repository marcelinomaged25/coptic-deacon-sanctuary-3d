import {
  BookOpen,
  Compass,
  Film,
  Gamepad2,
  Moon,
  Route,
  Square,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AppMode } from '../three/types';
import type { ServiceType } from '../types/liturgy';

export interface TopBarProps {
  service: ServiceType;
  onServiceChange: (service: ServiceType) => void;
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  showCompassLabels: boolean;
  onToggleCompassLabels: () => void;
  showPathGuides: boolean;
  onTogglePathGuides: () => void;
  autoScenarioActive: boolean;
  onToggleAutoScenario: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

function CopticCrossIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Main cross arms */}
      <path
        d="M16 3V29M3 16H29"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Trefoil / Coptic flared tips */}
      <circle cx="16" cy="4.5" r="2.2" fill="currentColor" />
      <circle cx="16" cy="27.5" r="2.2" fill="currentColor" />
      <circle cx="4.5" cy="16" r="2.2" fill="currentColor" />
      <circle cx="27.5" cy="16" r="2.2" fill="currentColor" />
      {/* Inner diagonal rays */}
      <path
        d="M11 11L13.2 13.2M21 11L18.8 13.2M11 21L13.2 18.8M21 21L18.8 18.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Center medallion */}
      <circle
        cx="16"
        cy="16"
        r="3.2"
        fill="#16110d"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}

const MODE_OPTIONS: {
  id: AppMode;
  label: string;
  icon: typeof BookOpen;
}[] = [
  { id: 'guided', label: 'الشرح الطقسي', icon: BookOpen },
  { id: 'free-move', label: 'حرّك الشماس 🎮', icon: Gamepad2 },
  { id: 'quiz', label: 'اختبار الأبطال 🏆', icon: Trophy },
];

export function TopBar({
  service,
  onServiceChange,
  mode,
  onModeChange,
  showCompassLabels,
  onToggleCompassLabels,
  showPathGuides,
  onTogglePathGuides,
  autoScenarioActive,
  onToggleAutoScenario,
  soundEnabled,
  onToggleSound,
}: TopBarProps) {
  return (
    <header className="relative z-30 shrink-0 border-b border-amber-500/20 bg-[#16110d]/95 shadow-lg shadow-black/40 backdrop-blur-md">
      <div className="mx-auto flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/35 bg-gradient-to-br from-amber-500/20 via-amber-700/15 to-rose-900/30 text-amber-400 shadow-inner shadow-amber-500/10">
            <CopticCrossIcon className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <h1 className="text-sm font-extrabold tracking-tight text-amber-100 sm:text-base">
              طقس الشماس في الهيكل{' '}
              <span className="rounded-md bg-amber-500/20 px-1.5 py-0.5 text-xs font-bold text-amber-300">
                3D
              </span>
            </h1>
            <p className="hidden text-[11px] font-medium text-amber-200/60 sm:block">
              رفع بخور عشية وباكر — مدرسة الشمامسة
            </p>
          </div>
        </div>

        {/* Service Toggle (Vespers vs Matins) */}
        <div
          className="flex items-center rounded-full border border-amber-500/25 bg-[#0e0b08]/80 p-0.5 shadow-inner"
          role="group"
          aria-label="اختيار الصلاة: عشية أو باكر"
        >
          <button
            type="button"
            onClick={() => onServiceChange('vespers')}
            className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-all sm:text-sm ${
              service === 'vespers'
                ? 'bg-gradient-to-l from-amber-500 to-amber-600 text-[#16110d] shadow-md shadow-amber-500/25'
                : 'text-amber-100/70 hover:text-amber-100'
            }`}
          >
            <Moon className="h-3.5 w-3.5" />
            <span>عشية 🌙</span>
          </button>
          <button
            type="button"
            onClick={() => onServiceChange('matins')}
            className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-all sm:text-sm ${
              service === 'matins'
                ? 'bg-gradient-to-l from-amber-400 to-amber-500 text-[#16110d] shadow-md shadow-amber-400/25'
                : 'text-amber-100/70 hover:text-amber-100'
            }`}
          >
            <Sun className="h-3.5 w-3.5" />
            <span>باكر ☀️</span>
          </button>
        </div>

        {/* Mode Switcher */}
        <nav
          className="flex items-center gap-1 rounded-xl border border-amber-500/20 bg-[#0e0b08]/75 p-1"
          aria-label="وضع التطبيق"
        >
          {MODE_OPTIONS.map(({ id, label, icon: Icon }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onModeChange(id)}
                className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all sm:px-3 ${
                  active
                    ? 'border border-amber-400/40 bg-rose-900/70 text-amber-100 shadow-sm shadow-rose-950/50'
                    : 'border border-transparent text-amber-100/70 hover:bg-amber-500/10 hover:text-amber-100'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 ${
                    active ? 'text-amber-300' : 'text-amber-400/60'
                  }`}
                />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Quick Toggles: Auto Scenario, Compass & Path Guides */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleAutoScenario}
            title="تمثيل سيناريو رفع البخور بالكامل تلقائياً خطوة بخطوة"
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-extrabold transition-all ${
              autoScenarioActive
                ? 'animate-pulse border-emerald-400/70 bg-emerald-600/85 text-white shadow-md shadow-emerald-500/30'
                : 'border-amber-400/50 bg-gradient-to-l from-amber-500 to-amber-600 text-[#16110d] shadow-sm shadow-amber-500/20 hover:from-amber-400 hover:to-amber-500'
            }`}
          >
            {autoScenarioActive ? (
              <>
                <Square className="h-3 w-3 fill-current" />
                <span>إيقاف السيناريو</span>
              </>
            ) : (
              <>
                <Film className="h-3.5 w-3.5" />
                <span>تمثيل السيناريو كامل ▶</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            title={soundEnabled ? 'كتم أصوات المردات والألحان' : 'تشغيل أصوات المردات والألحان'}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all ${
              soundEnabled
                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                : 'border-amber-500/15 bg-[#0e0b08]/60 text-amber-100/50 hover:text-amber-100/80'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            <span>الصوت</span>
          </button>

          <button
            type="button"
            onClick={onToggleCompassLabels}
            aria-pressed={showCompassLabels}
            title="إظهار/إخفاء الجهات الأربع (شرق / غرب / بحري / قبلي)"
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all ${
              showCompassLabels
                ? 'border-amber-400/45 bg-amber-500/15 text-amber-200'
                : 'border-amber-500/15 bg-[#0e0b08]/60 text-amber-100/50 hover:text-amber-100/80'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            <span>الجهات</span>
          </button>

          <button
            type="button"
            onClick={onTogglePathGuides}
            aria-pressed={showPathGuides}
            title="إظهار/إخفاء مسار الدوران حول المذبح"
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all ${
              showPathGuides
                ? 'border-amber-400/45 bg-amber-500/15 text-amber-200'
                : 'border-amber-500/15 bg-[#0e0b08]/60 text-amber-100/50 hover:text-amber-100/80'
            }`}
          >
            <Route className="h-3.5 w-3.5" />
            <span>المسار</span>
          </button>
        </div>
      </div>
    </header>
  );
}
