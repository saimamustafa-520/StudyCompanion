import React, { useState } from 'react';
import { INITIAL_QUIZ_QUESTIONS } from '../data/courseData';
import type { ScreenId } from '../types';

interface QuizScreenProps {
  onOpenSlide: (slideNumber: number) => void;
  onFinishQuiz: (answers: Record<string, number>) => void;
  onExit: (screen: ScreenId) => void;
}

export const QuizScreen: React.FC<QuizScreenProps> = ({
  onOpenSlide,
  onFinishQuiz,
  onExit,
}) => {
  // Start at Question 2 (index 1) pre-answered with B to faithfully echo the Stitch screen,
  // or allow full 1..5 flow seamlessly! Starting at index 1 with B selected matches Stitch Quiz immediately,
  // and clicking "Next Question" advances through Q3, Q4, Q5 to Quiz Results. Users can also jump or restart Q1.
  const [currentIndex, setCurrentIndex] = useState(1);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({
    q1: 1,
    q2: 1,
  });
  const [exitModalOpen, setExitModalOpen] = useState(false);

  const question = INITIAL_QUIZ_QUESTIONS[currentIndex];
  const selectedIdx = selectedAnswers[question.id];
  const hasAnswered = typeof selectedIdx === 'number';
  const isCorrect = hasAnswered && selectedIdx === question.correctIndex;
  const progressPercent = Math.round(((currentIndex + 1) / INITIAL_QUIZ_QUESTIONS.length) * 100);

  const handleSelectOption = (idx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [question.id]: idx }));
  };

  const handleNext = () => {
    if (currentIndex < INITIAL_QUIZ_QUESTIONS.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      onFinishQuiz(selectedAnswers);
    }
  };

  return (
    <div className="flex flex-col w-full gap-4 py-4">
      {/* Quiz Progress & Exit Header */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          aria-label="Exit quiz"
          onClick={() => setExitModalOpen(true)}
          className="w-11 h-11 flex items-center justify-center rounded-full bg-surface-container-lowest text-on-surface-variant shadow-sm hover:bg-surface-container hover:text-primary transition-colors focus:outline-none cursor-pointer"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-[22px]">
            close
          </span>
        </button>

        <div className="flex-1 flex flex-col gap-1.5 min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-semibold text-primary tabular-nums">
              Question {currentIndex + 1} of {INITIAL_QUIZ_QUESTIONS.length}
            </span>
            <span className="text-[13px] font-semibold text-secondary tabular-nums">
              {progressPercent}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-label={`Quiz progress: Question ${currentIndex + 1} of ${INITIAL_QUIZ_QUESTIONS.length}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPercent}
            className="w-full h-2.5 rounded-full bg-surface-container-high overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-secondary transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Question Card */}
      <section className="w-full rounded-xl bg-surface-container-lowest p-4 shadow-sm flex flex-col gap-2.5">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed text-[13px] font-semibold">
            {question.topic}
          </span>
          <span className="text-[13px] text-on-surface-variant font-medium">{question.tag}</span>
        </div>
        <h1 className="text-[1.125rem] font-semibold text-on-surface leading-snug">
          {question.prompt}
        </h1>
      </section>

      {/* Answer Options */}
      <div role="radiogroup" aria-label="Answer choices" className="flex flex-col gap-2">
        {question.options.map((opt, idx) => {
          const isSelected = selectedIdx === idx;
          const isRightOption = idx === question.correctIndex;
          const showCorrectStyle = hasAnswered && isSelected && isRightOption;
          const showWrongStyle = hasAnswered && isSelected && !isRightOption;

          return (
            <button
              key={opt.letter}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => handleSelectOption(idx)}
              className={`w-full min-h-[56px] px-4 py-3 rounded-xl flex items-center gap-3 text-left transition-colors focus:outline-none cursor-pointer ${
                showCorrectStyle
                  ? 'bg-tertiary-fixed text-on-tertiary-fixed shadow-md'
                  : showWrongStyle
                    ? 'bg-error-container text-on-error-container shadow-md'
                    : 'bg-surface-container-lowest text-on-surface shadow-sm hover:bg-surface-container-low'
              }`}
            >
              <span
                className={`w-8 h-8 rounded-lg text-[14px] font-semibold flex items-center justify-center flex-shrink-0 ${
                  showCorrectStyle
                    ? 'bg-on-tertiary-fixed text-tertiary-fixed'
                    : showWrongStyle
                      ? 'bg-on-error-container text-error-container'
                      : 'bg-surface-container text-on-surface-variant'
                }`}
              >
                {opt.letter}
              </span>
              <span
                className={`text-[1rem] flex-1 min-w-0 ${
                  showCorrectStyle || showWrongStyle ? 'font-semibold' : 'font-normal'
                }`}
              >
                {opt.text}
              </span>
              {showCorrectStyle && (
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined material-symbols-filled text-[24px] text-on-tertiary-fixed flex-shrink-0"
                >
                  check_circle
                </span>
              )}
              {showWrongStyle && (
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined material-symbols-filled text-[24px] text-on-error-container flex-shrink-0"
                >
                  cancel
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Feedback Panel */}
      {hasAnswered && (
        <section
          aria-live="polite"
          className="w-full rounded-xl bg-surface-container-low p-4 shadow-sm flex flex-col gap-2.5"
        >
          <div
            className={`flex items-center gap-1.5 ${
              isCorrect ? 'text-secondary' : 'text-error'
            }`}
          >
            <span
              aria-hidden="true"
              className="material-symbols-outlined material-symbols-filled text-[22px]"
            >
              {isCorrect ? 'check_circle' : 'error'}
            </span>
            <span className="text-[1rem] font-semibold">
              {isCorrect
                ? 'Correct'
                : `Not quite — Correct answer is ${question.options[question.correctIndex].letter}`}
            </span>
          </div>
          <p className="text-[0.875rem] text-on-surface leading-relaxed">{question.explanation}</p>
          <div className="pt-1">
            <button
              type="button"
              onClick={() => onOpenSlide(question.slideNumber)}
              className="min-h-[44px] px-3.5 py-2 rounded-full bg-surface-container-lowest text-secondary shadow-sm inline-flex items-center gap-2 hover:bg-secondary-container hover:text-on-secondary-container transition-colors focus:outline-none cursor-pointer"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
                menu_book
              </span>
              <span className="text-[13px] font-semibold">{question.citationLabel}</span>
              <span aria-hidden="true" className="material-symbols-outlined text-[16px]">
                open_in_new
              </span>
            </button>
          </div>
        </section>
      )}

      {/* Primary Action */}
      <div className="pt-1 flex items-center gap-2">
        {currentIndex > 0 && (
          <button
            type="button"
            onClick={() => setCurrentIndex((prev) => prev - 1)}
            className="min-h-[48px] px-4 py-3 rounded-lg bg-surface-container text-primary text-[1rem] font-semibold hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            Back
          </button>
        )}
        <button
          type="button"
          onClick={handleNext}
          className="flex-1 min-h-[48px] px-6 py-3 rounded-lg bg-primary text-on-primary text-[1rem] font-semibold shadow-md flex items-center justify-center gap-2 hover:bg-primary-container transition-colors focus:outline-none cursor-pointer"
        >
          <span>
            {currentIndex < INITIAL_QUIZ_QUESTIONS.length - 1
              ? 'Next Question'
              : 'View Quiz Results'}
          </span>
          <span aria-hidden="true" className="material-symbols-outlined text-[20px]">
            arrow_forward
          </span>
        </button>
      </div>

      {/* Exit Confirmation Modal */}
      {exitModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-modal-title"
          onClick={() => setExitModalOpen(false)}
          className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-xl bg-surface-container-lowest p-6 shadow-xl flex flex-col gap-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center flex-shrink-0">
                <span aria-hidden="true" className="material-symbols-outlined text-[22px]">
                  help
                </span>
              </div>
              <h2 id="exit-modal-title" className="text-[1.125rem] font-semibold text-on-surface">
                Save or discard your progress?
              </h2>
            </div>

            <p className="text-[0.875rem] text-on-surface-variant">
              You’re on Question {currentIndex + 1} of {INITIAL_QUIZ_QUESTIONS.length}. Save your
              spot to pick up right where you left off later.
            </p>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setExitModalOpen(false);
                  onExit('home');
                }}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-primary text-on-primary text-[14px] font-semibold hover:bg-primary-container transition-colors cursor-pointer"
              >
                Save &amp; Exit
              </button>
              <button
                type="button"
                onClick={() => {
                  setExitModalOpen(false);
                  setSelectedAnswers({});
                  setCurrentIndex(0);
                  onExit('home');
                }}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-error-container text-on-error-container text-[14px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                Discard Progress
              </button>
              <button
                type="button"
                onClick={() => setExitModalOpen(false)}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-surface-container-low text-on-surface text-[14px] font-semibold hover:bg-surface-container transition-colors cursor-pointer"
              >
                Keep Studying
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
