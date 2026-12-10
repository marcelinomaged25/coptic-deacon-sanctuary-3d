import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
  XCircle,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/liturgyData';

export interface QuizModalProps {
  onFocusStep: (stepId: string) => void;
  onExitQuiz?: () => void;
}

const OPTION_LETTERS = ['أ', 'ب', 'ج', 'د'];

export function QuizModal({ onFocusStep, onExitQuiz }: QuizModalProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentQuestion = QUIZ_QUESTIONS[questionIndex];
  const totalQuestions = QUIZ_QUESTIONS.length;
  const isAnswered = selectedOption !== null;
  const isCorrect =
    isAnswered && selectedOption === currentQuestion.correctIndex;

  // Focus the 3D Sanctuary camera/step on the relatedStepId for the current question
  useEffect(() => {
    if (!finished && currentQuestion?.relatedStepId) {
      onFocusStep(currentQuestion.relatedStepId);
    }
  }, [questionIndex, finished, currentQuestion?.relatedStepId, onFocusStep]);

  const handleSelectOption = (optionIdx: number) => {
    if (isAnswered) return;
    setSelectedOption(optionIdx);
    if (optionIdx === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (questionIndex + 1 < totalQuestions) {
      setQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setQuestionIndex(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
  };

  const getRankMessage = () => {
    if (score === totalQuestions) {
      return {
        title: 'شماس بطل ممتاز! 🌟',
        subtitle: 'أجبت على كل الأسئلة صح! أنت جاهز للخدمة في الهيكل بوقار وفهم.',
      };
    }
    if (score >= Math.ceil(totalQuestions * 0.6)) {
      return {
        title: 'رائع جداً يا بطل! ✨',
        subtitle: 'مستواك جميل في طقس الشماس، جرّب تاني عشان تجيب الدرجة النهائية!',
      };
    }
    return {
      title: 'محاولة حلوة يا صديقي! 💪',
      subtitle: 'ارجع للشرح الطقسي وشوف الحركات في الـ 3D وبعدين العب تاني!',
    };
  };

  return (
    <aside
      className="z-20 flex h-full w-[355px] max-w-[44vw] shrink-0 flex-col overflow-hidden border-l border-amber-400/35 bg-[#16110d]/95 shadow-2xl shadow-black/60"
      aria-label="اختبار الأبطال في طقس الشماس"
    >
      {/* Header */}
      <div className="shrink-0 border-b border-amber-500/20 bg-gradient-to-b from-amber-500/15 to-transparent px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
              <Trophy className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-amber-100">
                اختبار الأبطال 🏆
              </h2>
              {!finished && (
                <p className="text-[11px] font-semibold text-amber-200/65">
                  سؤال {questionIndex + 1} من {totalQuestions}
                </p>
              )}
            </div>
          </div>

          {/* Score Stars */}
          <div className="flex items-center gap-0.5 rounded-full border border-amber-400/30 bg-[#0e0b08]/80 px-2.5 py-1">
            {QUIZ_QUESTIONS.map((q, idx) => (
              <Star
                key={q.id}
                className={`h-3.5 w-3.5 transition-all ${
                  idx < score
                    ? 'scale-110 fill-amber-400 text-amber-400'
                    : 'text-amber-500/25'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Progress bar */}
        {!finished && (
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-amber-500/15">
            <div
              className="h-full rounded-full bg-gradient-to-l from-amber-400 to-amber-500 transition-all duration-300"
              style={{
                width: `${((questionIndex + (isAnswered ? 1 : 0)) / totalQuestions) * 100}%`,
              }}
            />
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {finished ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-full border-2 border-amber-400/50 bg-gradient-to-br from-amber-500/25 to-rose-900/35 shadow-lg shadow-amber-500/20">
              <Trophy className="h-10 w-10 text-amber-300" />
            </div>

            <h3 className="text-xl font-extrabold text-amber-100">
              {getRankMessage().title}
            </h3>

            <div className="my-3 rounded-2xl border border-amber-400/30 bg-[#0e0b08]/75 px-6 py-3">
              <div className="text-xs font-semibold text-amber-200/70">
                نتيجتك النهائية
              </div>
              <div className="mt-0.5 text-3xl font-extrabold text-amber-400">
                {score} / {totalQuestions}
              </div>
              <div className="mt-1.5 flex items-center justify-center gap-1">
                {QUIZ_QUESTIONS.map((q, idx) => (
                  <Star
                    key={q.id}
                    className={`h-5 w-5 ${
                      idx < score
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-amber-500/20'
                    }`}
                  />
                ))}
              </div>
            </div>

            <p className="mb-5 max-w-xs text-xs leading-relaxed text-amber-100/80">
              {getRankMessage().subtitle}
            </p>

            <div className="flex w-full flex-col gap-2">
              <button
                type="button"
                onClick={handleRestart}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-amber-500 to-amber-600 px-4 py-2.5 text-sm font-extrabold text-[#16110d] shadow-md shadow-amber-500/25 transition hover:from-amber-400 hover:to-amber-500"
              >
                <RotateCcw className="h-4 w-4" />
                <span>العب تاني!</span>
              </button>

              {onExitQuiz && (
                <button
                  type="button"
                  onClick={onExitQuiz}
                  className="w-full cursor-pointer rounded-xl border border-amber-500/25 bg-[#1c1510] px-4 py-2 text-xs font-bold text-amber-200 transition hover:border-amber-400/50 hover:bg-amber-500/15"
                >
                  العودة إلى الشرح الطقسي
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Hint that 3D scene is synced */}
            <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/20 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-amber-200/90">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              <span>بُص على المشهد ثلاثي الأبعاد على اليسار عشان يساعدك!</span>
            </div>

            {/* Question Text */}
            <h3 className="text-base leading-relaxed font-extrabold text-amber-50">
              {currentQuestion.questionAr}
            </h3>

            {/* Answer Options */}
            <div className="space-y-2">
              {currentQuestion.options.map((option, idx) => {
                const isThisSelected = selectedOption === idx;
                const isThisCorrect = idx === currentQuestion.correctIndex;

                let optionStyle =
                  'border-amber-500/25 bg-[#1d1610]/90 text-amber-50 hover:border-amber-400/60 hover:bg-amber-500/15';

                if (isAnswered) {
                  if (isThisCorrect) {
                    optionStyle =
                      'border-emerald-400/70 bg-emerald-500/20 text-emerald-100';
                  } else if (isThisSelected && !isThisCorrect) {
                    optionStyle =
                      'border-rose-400/70 bg-rose-500/20 text-rose-100';
                  } else {
                    optionStyle =
                      'border-amber-500/10 bg-[#120e0a]/60 text-amber-100/45';
                  }
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(idx)}
                    className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-right text-xs leading-relaxed font-bold transition-all disabled:cursor-default ${optionStyle}`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-current/25 bg-black/25 text-xs font-extrabold">
                      {OPTION_LETTERS[idx] ?? idx + 1}
                    </span>
                    <span className="flex-1">{option}</span>
                    {isAnswered && isThisCorrect && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    )}
                    {isAnswered && isThisSelected && !isThisCorrect && (
                      <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Immediate Feedback Box */}
            {isAnswered && (
              <div
                className={`rounded-xl border p-3 text-xs leading-relaxed ${
                  isCorrect
                    ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-50'
                    : 'border-rose-400/45 bg-rose-500/15 text-rose-50'
                }`}
              >
                <div className="mb-1 flex items-center gap-1.5 font-extrabold">
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <span>إجابة صحيحة! أحسنت يا بطل 🎉</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-rose-400" />
                      <span>قريبة جداً! تعال نعرف الإجابة الصح 💡</span>
                    </>
                  )}
                </div>
                <p className="text-amber-50/90">
                  {currentQuestion.explanationAr}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Next Button */}
      {!finished && isAnswered && (
        <div className="shrink-0 border-t border-amber-500/20 bg-[#120e0a]/95 p-3">
          <button
            type="button"
            onClick={handleNext}
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-l from-amber-500 to-amber-600 px-4 py-2.5 text-sm font-extrabold text-[#16110d] shadow-md shadow-amber-500/25 transition hover:from-amber-400 hover:to-amber-500"
          >
            <span>
              {questionIndex + 1 < totalQuestions
                ? 'السؤال التالي'
                : 'اعرض النتيجة 🏆'}
            </span>
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      )}
    </aside>
  );
}
