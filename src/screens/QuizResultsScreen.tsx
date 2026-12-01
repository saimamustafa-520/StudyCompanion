import React from 'react';
import { INITIAL_QUIZ_QUESTIONS } from '../data/courseData';
import type { CourseInfo, ScreenId, TopicMastery } from '../types';
import { formatCountdownLabel } from '../utils/dateUtils';

interface QuizResultsScreenProps {
  activeCourse: CourseInfo;
  topics: TopicMastery[];
  answers: Record<string, number>;
  onNavigate: (screen: ScreenId) => void;
}

export const QuizResultsScreen: React.FC<QuizResultsScreenProps> = ({
  activeCourse,
  topics,
  answers,
  onNavigate,
}) => {
  const answeredCount = Object.keys(answers).length;
  const totalCount = INITIAL_QUIZ_QUESTIONS.length;
  const hasAttempted = answeredCount > 0;

  const computedCorrect = hasAttempted
    ? INITIAL_QUIZ_QUESTIONS.reduce(
        (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
        0
      )
    : 4;

  const percentage = Math.round((computedCorrect / totalCount) * 100);
  const circumference = 213.6;
  const dashOffset = circumference * (1 - percentage / 100);

  // Compute dynamic breakdown per topic tested in INITIAL_QUIZ_QUESTIONS
  const testedTopicNames = Array.from(new Set(INITIAL_QUIZ_QUESTIONS.map((q) => q.topic)));
  const breakdown = testedTopicNames.map((topicName) => {
    const qs = INITIAL_QUIZ_QUESTIONS.filter((q) => q.topic === topicName);
    const matchedTopic = topics.find((t) => t.name === topicName);
    if (!hasAttempted) {
      const status = matchedTopic?.status ?? 'Moderate';
      return {
        name: topicName,
        status,
        note: status === 'Weak' ? matchedTopic?.weakReason : undefined,
      };
    }
    const right = qs.filter((q) => answers[q.id] === q.correctIndex).length;
    const missed = qs.length - right;
    const pct = Math.round((right / qs.length) * 100);
    const status: 'Strong' | 'Moderate' | 'Weak' =
      pct >= 80 ? 'Strong' : pct >= 50 ? 'Moderate' : 'Weak';
    return {
      name: topicName,
      status,
      note:
        missed > 0
          ? `Missed ${missed} ${missed === 1 ? 'question' : 'questions'} on ${topicName}`
          : undefined,
    };
  });

  return (
    <div className="flex flex-col w-full gap-4 pb-6">
      <div className="flex items-center justify-between py-1">
        <button
          type="button"
          aria-label="Exit quiz results"
          onClick={() => onNavigate('home')}
          className="w-11 h-11 flex items-center justify-center rounded-full bg-surface-container-low text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[24px]">close</span>
        </button>
        <h1 className="text-[1.375rem] font-semibold text-on-surface">Quiz Complete</h1>
        <div aria-hidden="true" className="w-11 h-11" />
      </div>

      {/* Score Summary Card */}
      <section className="relative overflow-hidden rounded-xl bg-surface-container-lowest p-6 shadow-sm flex flex-col gap-4">
        <div className="absolute inset-0 bg-gradient-to-br from-secondary-container/20 via-transparent to-primary-fixed/20 pointer-events-none" />
        <div className="relative flex items-center gap-4">
          <div className="relative w-20 h-20 flex-shrink-0 flex items-center justify-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 80 80"
              className="w-20 h-20 -rotate-90 text-surface-container-high"
            >
              <circle cx="40" cy="40" r="34" fill="none" stroke="currentColor" strokeWidth="8" />
              <circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke="#006a61"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                strokeWidth="8"
              />
            </svg>
            <span className="absolute text-[1rem] font-semibold text-secondary tabular-nums">
              {percentage}%
            </span>
          </div>

          <div className="flex flex-col min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="text-[2.25rem] leading-[2.75rem] font-bold text-primary tabular-nums">
                {computedCorrect} / {totalCount}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[13px] font-semibold tabular-nums">
                {percentage}%
              </span>
            </div>
            <p className="text-[0.95rem] text-on-surface mt-1">
              Preparing for {activeCourse.examLabel} ({formatCountdownLabel(activeCourse.examDate)}).
            </p>
          </div>
        </div>

        <div className="relative flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-container-low text-on-surface-variant">
          <span className="material-symbols-outlined material-symbols-filled text-[18px] text-secondary flex-shrink-0">
            verified
          </span>
          <p className="text-[13px] font-medium">
            Grounded in {activeCourse.professor}&apos;s {activeCourse.code}: {activeCourse.title}{' '}
            material.
          </p>
        </div>
      </section>

      {/* Topic Breakdown */}
      <section className="flex flex-col gap-2.5">
        <h2 className="text-[1.125rem] font-semibold text-on-surface px-1">Topic Breakdown</h2>
        <div className="flex flex-col gap-2.5">
          {breakdown.map((row) => (
            <div
              key={row.name}
              className="rounded-xl bg-surface-container-lowest p-4 shadow-sm flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[1rem] font-semibold text-on-surface truncate">
                  {row.name}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-semibold flex-shrink-0 ${
                    row.status === 'Strong'
                      ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
                      : row.status === 'Weak'
                        ? 'bg-error-container text-on-error-container'
                        : 'bg-surface-container-high text-on-primary-fixed-variant'
                  }`}
                >
                  <span className="material-symbols-outlined material-symbols-filled text-[16px]">
                    {row.status === 'Strong'
                      ? 'check_circle'
                      : row.status === 'Weak'
                        ? 'warning'
                        : 'do_not_disturb_on'}
                  </span>
                  <span>{row.status}</span>
                </span>
              </div>
              {row.note && (
                <div className="rounded-lg bg-surface-container-low px-3 py-2 flex items-start gap-2">
                  <span className="material-symbols-outlined text-[16px] text-error mt-0.5 flex-shrink-0">
                    info
                  </span>
                  <p className="text-[0.875rem] text-on-surface-variant">{row.note}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Action CTAs */}
      <div className="flex flex-col gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => onNavigate('revision_materials')}
          className="w-full min-h-[44px] px-6 py-3 rounded-lg bg-primary text-on-primary text-[1rem] font-semibold shadow-sm hover:bg-primary-container active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
          <span>Revise Weak Topics</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('study_plan')}
          className="w-full min-h-[44px] px-6 py-3 rounded-lg bg-surface-container-low text-primary text-[1rem] font-semibold shadow-sm hover:bg-surface-container active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">calendar_today</span>
          <span>Open 3-Day Study Plan</span>
        </button>
      </div>
    </div>
  );
};
