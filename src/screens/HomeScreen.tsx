import React, { useState } from 'react';
import type { CourseInfo, ScreenId, TopicMastery } from '../types';
import {
  addDaysToIso,
  formatCountdownLabel,
  formatFullDate,
  formatShortDate,
  getTodayIso,
} from '../utils/dateUtils';

interface HomeScreenProps {
  activeCourse: CourseInfo;
  topics: TopicMastery[];
  uploadedCount: number;
  onNavigate: (screen: ScreenId) => void;
  onOpenSlide: (slideNumber: number) => void;
  onOpenUpload: () => void;
  onFlagTopic: () => void;
  onLogFeedback: (payload: {
    targetType: 'chat' | 'recommendation' | 'citation';
    targetTitle: string;
    questionOrTopic: string;
    rating: 'helpful' | 'not_helpful' | 'flagged';
    correctionText?: string;
  }) => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  activeCourse,
  topics,
  uploadedCount,
  onNavigate,
  onOpenSlide,
  onOpenUpload,
  onFlagTopic,
  onLogFeedback,
}) => {
  const [feedback, setFeedback] = useState<'helpful' | 'not_helpful' | 'flag' | null>(null);
  const [correctionOpen, setCorrectionOpen] = useState(false);
  const [correctionNote, setCorrectionNote] = useState('');
  const [toastText, setToastText] = useState<string | null>(null);

  const todayIso = getTodayIso();
  const day2Iso = addDaysToIso(todayIso, 1);
  const day3Iso = addDaysToIso(todayIso, 2);

  const sortedTopics = [...topics].sort((a, b) => a.score - b.score);
  const displayTopics = sortedTopics.slice(0, 3);
  const weakestTopic = sortedTopics[0];
  const needsWorkCount = topics.filter((t) => t.status !== 'Strong').length;

  const handleFeedback = (choice: 'helpful' | 'not_helpful' | 'flag') => {
    const next = feedback === choice ? null : choice;
    setFeedback(next);
    if (next) {
      const rating = next === 'flag' ? 'flagged' : next;
      onLogFeedback({
        targetType: 'recommendation',
        targetTitle: `${weakestTopic.name} Recommendation`,
        questionOrTopic: `${weakestTopic.name} • ${weakestTopic.sourceLabel}`,
        rating,
      });
      if (choice === 'flag') {
        onFlagTopic();
        setCorrectionOpen(true);
        setToastText(`Flag logged for ${activeCourse.professor}. Add a correction below if needed.`);
      } else if (choice === 'not_helpful') {
        setCorrectionOpen(true);
        setToastText('Feedback logged to improve recommendations.');
      } else {
        setCorrectionOpen(false);
        setToastText('Marked helpful — logged for review.');
      }
      setTimeout(() => setToastText(null), 3500);
    } else {
      setCorrectionOpen(false);
    }
  };

  const handleCorrectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!correctionNote.trim()) return;
    onLogFeedback({
      targetType: 'recommendation',
      targetTitle: `${weakestTopic.name} Recommendation`,
      questionOrTopic: `${weakestTopic.name} • Correction`,
      rating: 'flagged',
      correctionText: correctionNote.trim(),
    });
    setCorrectionNote('');
    setCorrectionOpen(false);
    setToastText('Correction submitted and logged for teacher review.');
    setTimeout(() => setToastText(null), 3500);
  };

  return (
    <div className="flex flex-col w-full gap-6">
      {/* 1. Greeting & Real Date / Exam Countdown */}
      <section className="flex flex-col gap-1.5 pt-1">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[12px] font-semibold text-secondary uppercase tracking-wider">
              Today • {formatFullDate(todayIso)}
            </span>
            <h1 className="text-[1.625rem] leading-[2.1rem] tracking-[-0.015em] font-semibold text-on-surface">
              {getGreeting()}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('course_setup')}
            aria-label="Course & exam settings"
            className="inline-flex items-center justify-center p-2.5 rounded-full bg-surface-container-high text-primary hover:bg-surface-container-highest transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">tune</span>
          </button>
        </div>

        {/* Course Indicator Badge + Quick Upload */}
        <div className="flex items-center justify-between gap-2 bg-surface-container-low p-2.5 rounded-xl shadow-sm">
          <div className="flex items-center gap-2 min-w-0">
            <span className="material-symbols-outlined material-symbols-filled text-[18px] text-secondary flex-shrink-0">
              verified_user
            </span>
            <p className="text-[13px] text-on-surface-variant font-medium leading-tight truncate">
              <strong className="text-on-surface font-semibold">
                {activeCourse.code}: {activeCourse.title}
              </strong>{' '}
              • {activeCourse.professor}
              {uploadedCount > 0 ? ` • ${uploadedCount} uploaded` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenUpload}
            className="min-h-[36px] px-3 rounded-lg bg-secondary-container text-on-secondary-container text-[12px] font-bold flex items-center gap-1.5 shrink-0 hover:bg-secondary/20 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">upload_file</span>
            <span>Add Files</span>
          </button>
        </div>

        {/* Real Exam Countdown (editable via Plan or Teacher View) */}
        <div className="flex items-center justify-between gap-2 mt-1 px-1">
          <div className="flex items-center gap-2 min-w-0">
            <span className="material-symbols-outlined text-[18px] text-secondary flex-shrink-0">
              event_upcoming
            </span>
            <p className="text-[0.875rem] text-on-surface-variant truncate">
              {activeCourse.examLabel}:{' '}
              <span className="font-semibold text-primary">
                {formatFullDate(activeCourse.examDate)} ({formatCountdownLabel(activeCourse.examDate)})
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('study_plan')}
            className="text-[12px] font-semibold text-secondary hover:underline shrink-0 cursor-pointer"
          >
            Edit date
          </button>
        </div>
      </section>

      {/* 2. Quick Action CTA Card */}
      <section className="w-full">
        <div className="relative overflow-hidden bg-primary-container text-on-primary rounded-xl p-4 shadow-md">
          <div className="relative z-10 flex flex-col gap-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[12px] font-semibold">
                  <span className="material-symbols-outlined text-[14px]">bolt</span>
                  Quick Check
                </span>
                <h2 className="text-[1.125rem] text-white font-bold mt-1.5">
                  Diagnose Your Weak Spots
                </h2>
                <p className="text-[0.875rem] text-primary-fixed-dim leading-snug mt-0.5">
                  5 questions from {activeCourse.code} to refresh your weak topics.
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-[28px] text-secondary-fixed">
                  timer
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="mt-2 w-full min-h-[48px] px-4 py-3 rounded-lg bg-secondary text-on-secondary text-[1rem] font-semibold flex items-center justify-center gap-2 shadow-sm transition-all hover:bg-secondary/90 active:scale-[0.99] cursor-pointer"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[22px]">
                quiz
              </span>
              <span>Take 5-min Practice Quiz</span>
            </button>
          </div>
        </div>
      </section>

      {/* 3. Topics & Why They Are Weak (Simple & Direct) */}
      <section className="flex flex-col gap-2.5">
        <div className="flex flex-col">
          <div className="flex items-center justify-between">
            <h2 className="text-[1.125rem] text-on-surface font-semibold tracking-tight">
              Topic Focus
            </h2>
            <span className="text-[13px] text-secondary font-semibold">
              {needsWorkCount} {needsWorkCount === 1 ? 'topic' : 'topics'} need review
            </span>
          </div>
          <p className="text-[0.875rem] text-on-surface-variant">
            Ranked lowest score first from your latest quizzes.
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          {displayTopics.map((topic, idx) => {
            const isWeak = topic.status === 'Weak';
            const isModerate = topic.status === 'Moderate';
            return (
              <article
                key={topic.id}
                className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-surface-container-high text-primary text-[13px] font-bold flex items-center justify-center flex-shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <h3 className="text-[1.0625rem] text-on-surface font-semibold truncate">
                      {topic.name}
                    </h3>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[13px] font-bold flex-shrink-0 tabular-nums ${
                      isWeak
                        ? 'bg-error-container text-on-error-container'
                        : isModerate
                          ? 'bg-surface-container-high text-on-primary-fixed-variant'
                          : 'bg-secondary-container text-on-secondary-container'
                    }`}
                  >
                    <span aria-hidden="true" className="material-symbols-outlined text-[16px]">
                      {isWeak ? 'report' : isModerate ? 'warning' : 'check_circle'}
                    </span>
                    <span>
                      {topic.status} ({topic.score}%)
                    </span>
                  </span>
                </div>

                <p className="text-[0.875rem] text-on-surface-variant">{topic.weakReason}</p>

                {topic.status !== 'Strong' && (
                  <div className="flex items-center justify-between pt-1 gap-2">
                    <span className="text-[12px] text-on-surface-variant flex items-center gap-1 truncate">
                      <span className="material-symbols-outlined text-[15px]">menu_book</span>
                      {topic.sourceLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('revision_materials')}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-[13px] font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isWeak
                          ? 'bg-primary text-on-primary hover:bg-primary-container'
                          : 'bg-surface-container text-primary hover:bg-surface-container-high'
                      }`}
                    >
                      <span>{isWeak ? 'Revise Now' : 'Review'}</span>
                      <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Explainable Recommendation Card ("Why this is recommended") */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary text-[22px]">
              auto_awesome
            </span>
            <h2 className="text-[1.125rem] text-on-surface font-semibold tracking-tight">
              Recommended Next Step
            </h2>
          </div>
          <span className="text-[13px] text-on-surface-variant font-medium">Course Grounded</span>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-4 shadow-md flex flex-col gap-3.5">
          <p className="text-[1rem] text-on-surface leading-relaxed">
            Review <strong className="text-primary font-bold">{weakestTopic.name}</strong> from{' '}
            <button
              type="button"
              onClick={() => onOpenSlide(weakestTopic.slideNumber)}
              className="text-secondary font-bold underline cursor-pointer"
            >
              {weakestTopic.sourceLabel}
            </button>
            .
          </p>

          {/* Simple Why this is recommended */}
          <div className="rounded-lg bg-surface-container-low p-3 flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-secondary text-[20px] flex-shrink-0 mt-0.5"
            >
              track_changes
            </span>
            <p className="text-[0.875rem] text-on-surface leading-snug">
              <strong className="font-semibold text-primary">Why recommended:</strong>{' '}
              {weakestTopic.weakReason} {weakestTopic.recommendedReason}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenSlide(weakestTopic.slideNumber)}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container text-secondary text-[13px] font-semibold hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">menu_book</span>
              <span>Open {weakestTopic.sourceLabel}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('chat')}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container text-primary text-[13px] font-semibold hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">chat</span>
              <span>Ask in Chat</span>
            </button>
          </div>

          {/* Feedback Row */}
          <div className="pt-1 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleFeedback('helpful')}
              className={`min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${
                feedback === 'helpful'
                  ? 'bg-secondary-container text-on-secondary-container'
                  : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
                thumb_up
              </span>
              <span>Helpful</span>
            </button>
            <button
              type="button"
              onClick={() => handleFeedback('not_helpful')}
              className={`min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${
                feedback === 'not_helpful'
                  ? 'bg-error-container text-on-error-container'
                  : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
                thumb_down
              </span>
              <span>Not helpful</span>
            </button>
            <button
              type="button"
              onClick={() => handleFeedback('flag')}
              className={`min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${
                feedback === 'flag'
                  ? 'bg-error-container text-on-error-container'
                  : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
                flag
              </span>
              <span>Flag wrong</span>
            </button>
          </div>

          {correctionOpen && (
            <form onSubmit={handleCorrectionSubmit} className="flex flex-col gap-2 pt-1">
              <input
                type="text"
                value={correctionNote}
                onChange={(e) => setCorrectionNote(e.target.value)}
                placeholder="Tell us what is inaccurate or which slide/note should be cited..."
                className="h-10 px-3 rounded-lg bg-surface-container-low text-[13px] text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCorrectionOpen(false)}
                  className="h-8 px-3 rounded-lg text-xs font-semibold text-on-surface-variant cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-3 rounded-lg bg-primary text-on-primary text-xs font-semibold cursor-pointer"
                >
                  Submit Correction
                </button>
              </div>
            </form>
          )}
          {toastText && <p className="text-xs text-secondary font-medium px-1">{toastText}</p>}
        </div>
      </section>

      {/* 5. 3-Day Plan Summary with Real Dates */}
      <section className="flex flex-col gap-2 mb-2">
        <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span aria-hidden="true" className="material-symbols-outlined text-primary text-[22px]">
                event_available
              </span>
              <h2 className="text-[1.125rem] text-on-surface font-semibold truncate">
                3-Day Study Plan
              </h2>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed text-[13px] font-semibold shrink-0">
              {formatCountdownLabel(activeCourse.examDate)}
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="p-3 rounded-lg bg-surface-container-low flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-bold text-primary">
                  Day 1 • Today ({formatShortDate(todayIso)})
                </span>
                <span className="text-[12px] font-semibold text-secondary">In Progress</span>
              </div>
              <p className="text-[0.875rem] text-on-surface leading-snug">
                {weakestTopic.name} ({weakestTopic.sourceLabel})
              </p>
            </div>

            <div className="p-3 rounded-lg bg-surface-container-lowest border border-surface-container-high flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-semibold text-on-surface">
                  Day 2 • Tomorrow ({formatShortDate(day2Iso)})
                </span>
                <span className="text-[12px] text-on-surface-variant">Upcoming</span>
              </div>
              <p className="text-[0.875rem] text-on-surface leading-snug">
                {sortedTopics[1]?.name ?? 'UML Diagrams'} &amp; Core Patterns
              </p>
            </div>

            <div className="p-3 rounded-lg bg-surface-container-lowest border border-surface-container-high flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-semibold text-on-surface">
                  Day 3 • {formatShortDate(day3Iso)}
                </span>
                <span className="text-[12px] text-on-surface-variant">Scheduled</span>
              </div>
              <p className="text-[0.875rem] text-on-surface leading-snug">
                Timed Past Exam Practice &amp; Verification Quiz
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('study_plan')}
            className="min-h-[44px] w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-surface-container-low text-primary text-[14px] font-semibold hover:bg-surface-container-high transition-colors mt-1 cursor-pointer"
          >
            <span>Open Full Study Plan</span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </div>
      </section>
    </div>
  );
};
