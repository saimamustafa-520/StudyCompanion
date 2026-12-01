import React from 'react';
import type { CourseInfo, QuizHistoryEntry, ScreenId, TopicMastery } from '../types';
import { formatCountdownLabel, formatShortDate } from '../utils/dateUtils';

interface ProgressScreenProps {
  activeCourse: CourseInfo;
  topics: TopicMastery[];
  completedTasksCount: number;
  totalTasksCount: number;
  quizHistory: QuizHistoryEntry[];
  onNavigate: (screen: ScreenId) => void;
}

export const ProgressScreen: React.FC<ProgressScreenProps> = ({
  activeCourse,
  topics,
  completedTasksCount,
  totalTasksCount,
  quizHistory,
  onNavigate,
}) => {
  const safeTotal = Math.max(1, totalTasksCount);
  const percent = Math.round((completedTasksCount / safeTotal) * 100);

  return (
    <div className="flex flex-col w-full gap-6 pb-6">
      {/* 1. Plan Completion Summary Card */}
      <section
        aria-label="Study Plan Completion"
        className="w-full rounded-xl bg-surface-container-lowest p-4 shadow-sm flex flex-col gap-4"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="material-symbols-outlined material-symbols-filled text-[20px] text-secondary"
              >
                verified
              </span>
              <span className="text-[14px] font-semibold text-secondary">
                {activeCourse.code} Study Progress
              </span>
            </div>
            <h1 className="text-[1.375rem] font-semibold text-on-surface">
              Study Plan Completion
            </h1>
            <p className="text-[0.875rem] text-on-surface-variant tabular-nums">
              {completedTasksCount} of {totalTasksCount} study blocks completed
            </p>
          </div>
          <div className="flex flex-col items-end flex-shrink-0">
            <span className="text-[2.25rem] leading-[2.75rem] font-bold text-primary tabular-nums">
              {percent}%
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="w-full h-3 rounded-full bg-surface-container-high overflow-hidden"
        >
          <div
            className="h-full rounded-full bg-secondary transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>

        {/* Real Exam Date Countdown */}
        <div className="flex items-center justify-between gap-2 rounded-lg bg-surface-container-low px-4 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <span aria-hidden="true" className="material-symbols-outlined text-[20px] text-primary flex-shrink-0">
              event
            </span>
            <span className="text-[14px] font-semibold text-on-surface truncate">
              {formatCountdownLabel(activeCourse.examDate)} to {activeCourse.examLabel}
            </span>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container text-[13px] font-semibold flex-shrink-0 tabular-nums">
            {formatShortDate(activeCourse.examDate)}
          </span>
        </div>
      </section>

      {/* 2. Topic Strength List */}
      <section aria-label="Topic Strength" className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[1.125rem] font-semibold text-on-surface">Topic Strength</h2>
          <span className="text-[13px] text-on-surface-variant font-medium">
            {topics.length} Course Modules
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          {topics.map((topic) => {
            const badgeConfig =
              topic.status === 'Strong'
                ? {
                    bg: 'bg-tertiary-fixed text-on-tertiary-fixed',
                    icon: 'check_circle',
                  }
                : topic.status === 'Weak'
                  ? {
                      bg: 'bg-error-container text-on-error-container',
                      icon: 'warning',
                    }
                  : {
                      bg: 'bg-primary-fixed text-on-primary-fixed',
                      icon: 'remove_circle',
                    };

            return (
              <button
                key={topic.id}
                type="button"
                onClick={() =>
                  onNavigate(topic.status === 'Weak' ? 'revision_materials' : 'chat')
                }
                className="w-full min-h-[56px] rounded-xl bg-surface-container-lowest p-4 shadow-sm flex items-center justify-between gap-2 text-left transition-colors hover:bg-surface-container-low active:bg-surface-container cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-low flex items-center justify-center flex-shrink-0">
                    <span
                      aria-hidden="true"
                      className="material-symbols-outlined text-[20px] text-primary"
                    >
                      {topic.icon}
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[1rem] font-semibold text-on-surface truncate">
                      {topic.name}
                    </span>
                    <span className="text-[0.875rem] text-on-surface-variant truncate">
                      {topic.score}% • {topic.weakReason}
                    </span>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] font-semibold flex-shrink-0 ${badgeConfig.bg}`}
                >
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined material-symbols-filled text-[16px]"
                  >
                    {badgeConfig.icon}
                  </span>
                  <span>{topic.status}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Quiz History List */}
      <section aria-label="Quiz History" className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[1.125rem] font-semibold text-on-surface">Quiz History</h2>
          <span className="text-[13px] text-on-surface-variant font-medium">Tap to review</span>
        </div>

        <div className="flex flex-col gap-2.5">
          {quizHistory.map((quiz) => {
            const pillClass =
              quiz.tone === 'secondary'
                ? 'bg-secondary-container text-on-secondary-container'
                : quiz.tone === 'primary'
                  ? 'bg-primary-fixed text-on-primary-fixed'
                  : 'bg-tertiary-fixed text-on-tertiary-fixed';
            return (
              <button
                key={quiz.id}
                type="button"
                onClick={() => onNavigate('quiz_results')}
                className="w-full min-h-[60px] rounded-xl bg-surface-container-lowest p-4 shadow-sm flex items-center justify-between gap-2 text-left transition-colors hover:bg-surface-container-low active:bg-surface-container cursor-pointer"
              >
                <div className="flex flex-col min-w-0">
                  <span className="text-[1rem] font-semibold text-on-surface truncate">
                    {quiz.title}
                  </span>
                  <span className="text-[0.875rem] text-on-surface-variant">{quiz.date}</span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[13px] font-semibold tabular-nums ${pillClass}`}
                  >
                    {quiz.scoreText}
                  </span>
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined text-[24px] text-on-surface-variant"
                  >
                    chevron_right
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
