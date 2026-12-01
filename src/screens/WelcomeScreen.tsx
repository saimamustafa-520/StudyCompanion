import React, { useState } from 'react';
import { WELCOME_HERO_URL, WELCOME_TOPICS } from '../data/courseData';
import type { CourseInfo, ScreenId } from '../types';
import { formatCountdownLabel, formatFullDate } from '../utils/dateUtils';

interface WelcomeScreenProps {
  activeCourse: CourseInfo;
  onNavigate: (screen: ScreenId) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ activeCourse, onNavigate }) => {
  const [selectedTopics, setSelectedTopics] = useState<string[]>(['testing']);
  const [heroError, setHeroError] = useState(false);

  const toggleTopic = (id: string) => {
    setSelectedTopics((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="flex flex-col w-full gap-6">
      {/* 1. App Name & Hero Header */}
      <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-surface-container-lowest via-surface-container-low to-primary-fixed/40 p-6 shadow-sm">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-on-primary shadow-sm">
              <span className="material-symbols-outlined material-symbols-filled text-[22px]">
                auto_stories
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[12px] text-secondary font-semibold uppercase tracking-wider">
                Welcome to
              </span>
              <h1 className="text-[1.75rem] leading-[2.25rem] font-semibold text-primary truncate">
                StudyCompanion
              </h1>
            </div>
          </div>

          <p className="text-[1rem] text-on-surface-variant leading-relaxed">
            Study what your teacher taught — grounded strictly in your course material.
          </p>

          <div className="relative w-full h-40 sm:h-48 rounded-xl overflow-hidden bg-surface-container">
            {!heroError ? (
              <img
                src={WELCOME_HERO_URL}
                alt="StudyCompanion calm academic workspace"
                referrerPolicy="no-referrer"
                onError={() => setHeroError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary-container to-secondary flex flex-col items-center justify-center text-on-primary gap-2">
                <span className="material-symbols-outlined text-4xl">menu_book</span>
                <span className="text-sm font-semibold">Course-Grounded Workspace</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-primary/25 via-transparent to-transparent" />
          </div>
        </div>
      </section>

      {/* 2. Single Course Card */}
      <section className="rounded-xl bg-surface-container-lowest p-4 shadow-sm flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed text-[13px] font-semibold">
            Active Course
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container text-[13px] font-semibold">
            <span className="material-symbols-outlined material-symbols-filled text-[14px]">
              verified
            </span>
            <span>{formatCountdownLabel(activeCourse.examDate)}</span>
          </span>
        </div>

        <div className="flex items-start gap-4 pt-1">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-surface-container-high text-primary">
            <span className="material-symbols-outlined text-[24px]">terminal</span>
          </div>
          <div className="flex flex-col min-w-0">
            <h2 className="text-[1.125rem] font-semibold text-on-surface truncate">
              {activeCourse.code}: {activeCourse.title}
            </h2>
            <p className="text-[0.875rem] text-on-surface-variant truncate">
              {activeCourse.professor} • {activeCourse.term} • {activeCourse.examLabel}{' '}
              {formatFullDate(activeCourse.examDate)}
            </p>
          </div>
        </div>
      </section>

      {/* 3. Topic List */}
      <section className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[1.125rem] font-semibold text-on-surface">Course Syllabus Topics</h2>
          <span className="text-[13px] font-medium text-on-surface-variant">
            {WELCOME_TOPICS.length} modules
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {WELCOME_TOPICS.map((topic) => {
            const isSelected = selectedTopics.includes(topic.id);
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => toggleTopic(topic.id)}
                className={`min-h-[44px] px-4 py-2 rounded-full text-[14px] font-semibold inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
                  isSelected
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[18px] ${
                    isSelected ? 'text-on-primary' : 'text-secondary'
                  }`}
                >
                  {topic.icon}
                </span>
                <span>{topic.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Primary CTA */}
      <div className="pt-1 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="w-full min-h-[52px] px-6 py-4 rounded-xl bg-primary text-on-primary text-[1rem] font-semibold shadow-md flex items-center justify-center gap-2 transition-all hover:bg-primary-container active:scale-[0.98] cursor-pointer"
        >
          <span>Start Studying</span>
          <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('teacher_view')}
          className="w-full min-h-[44px] px-6 py-2.5 rounded-xl bg-surface-container text-primary text-[14px] font-semibold flex items-center justify-center gap-2 hover:bg-surface-container-high cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">co_present</span>
          <span>Open Teacher Workspace</span>
        </button>
      </div>
    </div>
  );
};
