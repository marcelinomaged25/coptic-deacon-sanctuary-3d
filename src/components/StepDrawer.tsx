import { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Film,
  GraduationCap,
  Lightbulb,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { DeaconProp, LiturgyStep, ServiceType } from '../types/liturgy';
import type { CircuitInfo } from './SanctuaryViewport';

const PROP_LABEL_AR: Record<DeaconProp, string> = {
  none: 'أيدٍ مضمومة في الصلاة (بدون صليب)',
  cross: 'الصليب المقدس (في اليد اليمنى)',
  censer: 'الشورية (من تحت الخطاف) + اللفافة',
  'incense-box': 'درج البخور',
  'censer-and-box': 'الشورية (يمين) + درج البخور (شمال)',
  'gospel-cross': 'البشارة (الإنجيل) + الصليب',
  candle: 'شمعة موقدة',
};

export interface StepDrawerProps {
  steps: LiturgyStep[];
  currentStepIndex: number;
  resolvedStep: LiturgyStep;
  service: ServiceType;
  isOpen: boolean;
  onToggleOpen: () => void;
  onSelectStep: (index: number) => void;
  isPlaying: boolean;
  onTogglePlaying: () => void;
  speed: number;
  onCycleSpeed: () => void;
  circuitInfo: CircuitInfo | null;
  autoScenarioActive: boolean;
  scenarioProgress: number;
  onToggleAutoScenario: () => void;
  audioPlaying: boolean;
  audioCurrentTime: number;
  audioDuration: number;
  onPlayChant: () => void;
  onSpeakArabic: () => void;
}

export function StepDrawer({
  steps,
  currentStepIndex,
  resolvedStep,
  service,
  isOpen,
  onToggleOpen,
  onSelectStep,
  isPlaying,
  onTogglePlaying,
  speed,
  onCycleSpeed,
  circuitInfo,
  autoScenarioActive,
  scenarioProgress,
  onToggleAutoScenario: _onToggleAutoScenario,
  audioPlaying,
  audioCurrentTime,
  audioDuration,
  onPlayChant,
  onSpeakArabic,
}: StepDrawerProps) {
  const formatTime = (sec: number) => {
    const s = Math.max(0, Math.floor(sec));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
  const [teacherNoteOpen, setTeacherNoteOpen] = useState(false);

  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex === steps.length - 1;
  const isCircuitStep =
    resolvedStep.movementPattern === 'altar-circuit-opposite' ||
    resolvedStep.movementPattern === 'altar-circuit-gospel';

  const altarCircuitIndex = steps.findIndex(
    (s) => s.id === 'three-altar-circuits',
  );

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={onToggleOpen}
        className="absolute top-3 right-3 z-20 flex cursor-pointer items-center gap-2 rounded-2xl border border-amber-400/35 bg-[#16110d]/90 px-3.5 py-2.5 text-xs font-bold text-amber-100 shadow-xl shadow-black/50 backdrop-blur-md transition-all hover:border-amber-400/60 hover:bg-[#1e1712]"
      >
        <BookOpen className="h-4 w-4 text-amber-400" />
        <span>الشرح الطقسي ({resolvedStep.order}/{steps.length})</span>
        <ChevronLeft className="h-4 w-4 text-amber-300" />
      </button>
    );
  }

  return (
    <aside
      className="z-20 flex h-full w-[345px] max-w-[42vw] shrink-0 flex-col overflow-hidden border-l border-amber-500/25 bg-[#16110d]/95 shadow-2xl shadow-black/60"
      aria-label="دليل خطوات طقس الشماس"
    >
      {/* Top Drawer Header & Step Pills */}
      <div className="shrink-0 border-b border-amber-500/20 bg-gradient-to-b from-amber-500/10 to-transparent px-4 pt-3 pb-3">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
              {resolvedStep.partLabelAr}
            </span>
            <span className="rounded-full border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
              {resolvedStep.phaseBadge}
            </span>
            <span className="rounded-full border border-rose-500/30 bg-rose-900/40 px-2 py-0.5 text-[10px] font-semibold text-rose-200">
              {service === 'vespers' ? 'عشية 🌙' : 'باكر ☀️'}
            </span>
            {altarCircuitIndex !== -1 && currentStepIndex !== altarCircuitIndex && (
              <button
                type="button"
                onClick={() => onSelectStep(altarCircuitIndex)}
                className="flex cursor-pointer items-center gap-1 rounded-full border border-amber-400/30 bg-[#0e0b08]/70 px-2 py-0.5 text-[10px] font-bold text-amber-200 transition hover:border-amber-400/60 hover:bg-amber-500/20"
                title="انتقل مباشرة إلى الدورات الثلاث حول المذبح"
              >
                <RotateCcw className="h-2.5 w-2.5" />
                <span>دورة المذبح</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleOpen}
            title="طي اللوحة لعرض المشهد بملء الشاشة"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-amber-500/20 bg-[#0e0b08]/70 text-amber-200/80 transition hover:border-amber-400/50 hover:text-amber-100"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Step Progress Pills (1..10) */}
        <div
          className="grid grid-cols-10 gap-1"
          role="tablist"
          aria-label="خطوات الطقس"
        >
          {steps.map((s, idx) => {
            const active = idx === currentStepIndex;
            const visited = idx < currentStepIndex;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                title={`${s.order}. ${s.titleAr}`}
                onClick={() => onSelectStep(idx)}
                className={`flex h-7 cursor-pointer items-center justify-center rounded-lg text-xs font-extrabold transition-all ${
                  active
                    ? 'scale-105 bg-gradient-to-b from-amber-400 to-amber-600 text-[#16110d] shadow-md shadow-amber-500/30'
                    : visited
                      ? 'border border-amber-500/30 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                      : 'border border-amber-500/15 bg-[#0e0b08]/70 text-amber-100/55 hover:border-amber-500/35 hover:text-amber-100'
                }`}
              >
                {s.order}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {/* Step Title */}
        <div>
          <h2 className="text-base leading-snug font-extrabold text-amber-50">
            {resolvedStep.order}. {resolvedStep.titleAr}
          </h2>
          <p
            dir="ltr"
            className="mt-0.5 text-right text-[11px] font-medium text-amber-200/55"
          >
            {resolvedStep.titleEn}
          </p>
        </div>

        {/* Live Circuit Indicator */}
        {isCircuitStep && circuitInfo && (
          <div className="rounded-xl border border-amber-400/40 bg-gradient-to-l from-amber-500/15 via-rose-900/20 to-amber-500/10 p-2.5 shadow-inner">
            <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5 text-amber-300">
                <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-amber-400" />
                حالة الدورة الآن (عكس عقارب الساعة ↺)
              </span>
              <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[11px] text-amber-200">
                {circuitInfo.halfNumber
                  ? `النص ${circuitInfo.halfNumber} / 6`
                  : `الدورة ${circuitInfo.lapNumber}`}
              </span>
            </div>
            {circuitInfo.halfNoteAr && (
              <div className="mb-1.5 rounded-lg bg-emerald-500/15 px-2 py-1 text-center text-[11px] font-bold text-emerald-300">
                {circuitInfo.halfNoteAr}
              </div>
            )}
            <div className="grid grid-cols-2 gap-2 text-center text-xs">
              <div className="rounded-lg border border-amber-500/20 bg-[#0e0b08]/70 px-2 py-1.5">
                <div className="text-[10px] text-amber-200/60">الكاهن الآن</div>
                <div className="font-bold text-rose-300">
                  {circuitInfo.priestCardinalAr}
                </div>
              </div>
              <div className="rounded-lg border border-amber-500/20 bg-[#0e0b08]/70 px-2 py-1.5">
                <div className="text-[10px] text-amber-200/60">الشماس الآن</div>
                <div className="font-bold text-amber-300">
                  {circuitInfo.deaconCardinalAr}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Deacon's Response Card */}
        <section className="rounded-xl border border-amber-400/40 bg-gradient-to-br from-[#231911] to-[#17110c] p-3 shadow-md">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-400">
              <BookOpen className="h-3.5 w-3.5" />
              <span>مرد الشماس</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onPlayChant}
                className={`flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold transition ${
                  audioPlaying
                    ? 'border-emerald-400/60 bg-emerald-600/80 text-white'
                    : 'border-amber-400/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                }`}
                title="تشغيل/إيقاف صوت اللحن والمرد القبطي"
              >
                {audioPlaying ? (
                  <>
                    <VolumeX className="h-3 w-3" />
                    <span>إيقاف الصوت</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3 w-3" />
                    <span>اسمع اللحن 🎵</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onSpeakArabic}
                className="flex cursor-pointer items-center gap-1 rounded-lg border border-amber-500/25 bg-[#0e0b08]/70 px-2 py-1 text-[10px] font-bold text-amber-200/85 transition hover:border-amber-400/50 hover:text-amber-100"
                title="قراءة المرد بالعربي للأولاد"
              >
                <span>قراءة عربي 🗣️</span>
              </button>
            </div>
          </div>
          <p className="font-liturgical whitespace-pre-line text-base leading-relaxed font-bold text-amber-50">
            {resolvedStep.deaconResponseAr}
          </p>
          {audioPlaying && (
            <div className="mt-2 rounded-lg border border-emerald-400/30 bg-emerald-950/40 px-2.5 py-1.5">
              <div className="mb-1 flex items-center justify-between text-[10px] font-bold text-emerald-300">
                <span className="flex items-center gap-1">
                  <span className="inline-block h-1.5 w-1.5 animate-ping rounded-full bg-emerald-400" />
                  جاري تشغيل المرد بالكامل...
                </span>
                {audioDuration > 0 && (
                  <span dir="ltr">
                    {formatTime(audioCurrentTime)} / {formatTime(audioDuration)}
                  </span>
                )}
              </div>
              {audioDuration > 0 && (
                <div className="h-1 w-full overflow-hidden rounded-full bg-emerald-950">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all duration-150"
                    style={{
                      width: `${Math.min(100, Math.round((audioCurrentTime / audioDuration) * 100))}%`,
                    }}
                  />
                </div>
              )}
            </div>
          )}
          {resolvedStep.deaconResponseCoptic && (
            <p className="mt-1.5 border-t border-amber-500/15 pt-1.5 text-xs font-medium text-amber-300/80">
              النطق القبطي: {resolvedStep.deaconResponseCoptic}
            </p>
          )}
        </section>

        {/* Deacon & Priest Locations + Movement Guide */}
        <section className="space-y-2 rounded-xl border border-amber-500/20 bg-[#0e0b08]/65 p-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
            <MapPin className="h-3.5 w-3.5" />
            <span>حركة الشماس ومكانه</span>
          </div>

          <div className="grid grid-cols-1 gap-1.5 text-xs">
            <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/30 px-2.5 py-2">
              <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                ✋ في يد الشماس الآن:
              </span>
              <p className="mt-0.5 font-semibold text-emerald-50">
                {PROP_LABEL_AR[resolvedStep.deaconProp]}
              </p>
            </div>

            <div className="rounded-lg border border-amber-500/15 bg-[#19130e]/90 px-2.5 py-2">
              <span className="flex items-center gap-1 text-[11px] font-bold text-amber-400">
                <User className="h-3 w-3" />
                مكان الشماس:
              </span>
              <p className="mt-0.5 leading-relaxed text-amber-50/90">
                {resolvedStep.deaconLocationAr}
              </p>
            </div>

            <div className="rounded-lg border border-rose-500/15 bg-[#1b1210]/90 px-2.5 py-2">
              <span className="flex items-center gap-1 text-[11px] font-bold text-rose-300">
                <User className="h-3 w-3" />
                مكان الكاهن:
              </span>
              <p className="mt-0.5 leading-relaxed text-amber-50/85">
                {resolvedStep.priestLocationAr}
              </p>
            </div>
          </div>

          <p className="pt-1 text-xs leading-relaxed text-amber-100/80">
            {resolvedStep.movementGuideAr}
          </p>
        </section>

        {/* Smart Deacon Practical Tip (from "شماس هيكل شاطر - 1") */}
        <section className="rounded-xl border border-emerald-400/35 bg-emerald-950/35 p-3">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
            <Lightbulb className="h-3.5 w-3.5" />
            <span>تريكة الشماس الشاطر 💡</span>
          </div>
          <p className="text-xs leading-relaxed font-medium text-emerald-50/90">
            {resolvedStep.smartDeaconTipAr}
          </p>
        </section>

        {/* Kid-friendly Explanation */}
        <section className="rounded-xl border border-amber-400/35 bg-amber-500/12 p-3">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>ليه بنعمل كده؟ (للأولاد ✨)</span>
          </div>
          <p className="text-xs leading-relaxed font-medium text-amber-50/95">
            {resolvedStep.kidsExplanationAr}
          </p>
        </section>

        {/* Teacher / Khadem Note (Collapsible) */}
        <section className="rounded-xl border border-amber-500/15 bg-[#0e0b08]/55">
          <button
            type="button"
            onClick={() => setTeacherNoteOpen((prev) => !prev)}
            className="flex w-full cursor-pointer items-center justify-between px-3 py-2 text-xs font-bold text-amber-200/75 transition hover:text-amber-200"
          >
            <span className="flex items-center gap-1.5">
              <GraduationCap className="h-3.5 w-3.5 text-amber-400/80" />
              <span>ملاحظة للخادم</span>
            </span>
            {teacherNoteOpen ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
          {teacherNoteOpen && (
            <div className="border-t border-amber-500/15 px-3 py-2.5 text-xs leading-relaxed text-amber-100/75">
              {resolvedStep.teacherNoteAr}
            </div>
          )}
        </section>
      </div>

      {/* Bottom Sticky Playback Controls */}
      <div className="shrink-0 border-t border-amber-500/20 bg-[#120e0a]/95 px-3 py-2.5">
        {autoScenarioActive && (
          <div className="mb-2">
            <div className="mb-1 flex items-center justify-between text-[10px] font-bold text-emerald-300">
              <span className="flex items-center gap-1">
                <Film className="h-3 w-3 animate-pulse" />
                <span>
                  {audioPlaying
                    ? 'في انتظار انتهاء المرد بالكامل...'
                    : 'جاري تمثيل السيناريو تلقائياً...'}
                </span>
              </span>
              <span>
                الخطوة {resolvedStep.order} / {steps.length}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-emerald-950">
              <div
                className="h-full rounded-full bg-gradient-to-l from-emerald-400 to-amber-400 transition-all duration-100"
                style={{ width: `${Math.round(scenarioProgress * 100)}%` }}
              />
            </div>
          </div>
        )}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => onSelectStep(Math.max(0, currentStepIndex - 1))}
            className="flex cursor-pointer items-center gap-1 rounded-xl border border-amber-500/25 bg-[#1c1510] px-3 py-2 text-xs font-bold text-amber-100 transition hover:border-amber-400/50 hover:bg-amber-500/15 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
            <span>السابق</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onTogglePlaying}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-l from-amber-500 to-amber-600 px-3.5 py-2 text-xs font-extrabold text-[#16110d] shadow-md shadow-amber-500/20 transition hover:from-amber-400 hover:to-amber-500"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 fill-current" />
                  <span>إيقاف</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>تشغيل</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onCycleSpeed}
              title="تغيير سرعة الحركة"
              className="cursor-pointer rounded-xl border border-amber-500/25 bg-[#1c1510] px-2.5 py-2 text-xs font-bold text-amber-300 transition hover:border-amber-400/50 hover:bg-amber-500/15"
            >
              {speed}x
            </button>
          </div>

          <button
            type="button"
            disabled={isLast}
            onClick={() =>
              onSelectStep(Math.min(steps.length - 1, currentStepIndex + 1))
            }
            className="flex cursor-pointer items-center gap-1 rounded-xl border border-amber-500/25 bg-[#1c1510] px-3 py-2 text-xs font-bold text-amber-100 transition hover:border-amber-400/50 hover:bg-amber-500/15 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>التالي</span>
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
