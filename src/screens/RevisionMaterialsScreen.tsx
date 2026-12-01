import React, { useState } from 'react';
import type { CourseInfo, RevisionItem, ScreenId, TopicMastery } from '../types';
import { formatCountdownLabel } from '../utils/dateUtils';

interface RevisionMaterialsScreenProps {
  activeCourse: CourseInfo;
  weakestTopic: TopicMastery;
  items: RevisionItem[];
  onToggleReviewed: (id: string) => void;
  onAddAllToPlan: () => void;
  onOpenSlide: (slideNumber: number) => void;
  onOpenUploadedDoc: (docId: string) => void;
  onOpenUpload: () => void;
  onNavigate: (screen: ScreenId) => void;
}

export const RevisionMaterialsScreen: React.FC<RevisionMaterialsScreenProps> = ({
  activeCourse,
  weakestTopic,
  items,
  onToggleReviewed,
  onAddAllToPlan,
  onOpenSlide,
  onOpenUploadedDoc,
  onOpenUpload,
  onNavigate,
}) => {
  const [showOutside, setShowOutside] = useState(false);
  const [addedToPlan, setAddedToPlan] = useState(false);

  const completedCount = items.filter((item) => item.reviewed).length;
  const circumference = 88;
  const dashOffset = circumference * (1 - weakestTopic.score / 100);

  const handleAddAll = () => {
    onAddAllToPlan();
    setAddedToPlan(true);
    setTimeout(() => setAddedToPlan(false), 2800);
  };

  return (
    <div className="flex flex-col w-full gap-4">
      {/* Top Navigation & Context */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onNavigate('quiz_results')}
            className="inline-flex items-center gap-1.5 text-secondary hover:text-on-secondary-fixed transition-colors py-1 min-h-[44px] cursor-pointer"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[20px]">
              arrow_back
            </span>
            <span className="text-[14px] font-semibold">Back to Quiz Results</span>
          </button>
          <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container text-[12px] font-semibold tracking-wide flex items-center gap-1 shadow-sm shrink-0">
            <span
              aria-hidden="true"
              className="material-symbols-outlined material-symbols-filled text-[15px]"
            >
              stars
            </span>
            {activeCourse.examLabel} • {formatCountdownLabel(activeCourse.examDate)}
          </span>
        </div>

        <div className="flex items-center gap-2 mt-1">
          <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-primary text-[13px] font-semibold">
            {activeCourse.code} Revision
          </span>
          <span className="text-on-surface-variant text-[12px]">•</span>
          <span className="text-[13px] text-on-surface-variant font-medium">
            {weakestTopic.name}
          </span>
        </div>

        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-[1.75rem] leading-[2.25rem] tracking-[-0.015em] text-primary font-bold">
              Revision Materials
            </h1>
            <p className="text-[0.875rem] text-on-surface-variant">
              Sequenced reading list ranked from {activeCourse.code} slides and uploaded materials.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenUpload}
            className="min-h-[40px] px-3 rounded-xl bg-secondary text-on-secondary text-[13px] font-semibold flex items-center gap-1.5 shrink-0 hover:bg-secondary/90 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px]">upload_file</span>
            <span>Add Files</span>
          </button>
        </div>
      </div>

      {/* Weak Spot Banner */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary-container to-primary text-on-primary p-4 shadow-md">
        <div className="flex items-start justify-between gap-3 relative z-10">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="material-symbols-outlined material-symbols-filled text-secondary-fixed text-[20px]"
              >
                bolt
              </span>
              <span className="text-[12px] text-secondary-fixed font-bold tracking-wide uppercase">
                Priority Focus Topic
              </span>
            </div>
            <div className="text-[1.125rem] font-bold text-white">{weakestTopic.name}</div>
            <p className="text-[0.875rem] text-primary-fixed-dim line-clamp-2">
              {weakestTopic.weakReason}
            </p>
          </div>

          <div className="flex-shrink-0 flex flex-col items-center justify-center p-2 rounded-xl bg-white/10 backdrop-blur-sm">
            <div className="relative w-12 h-12 flex items-center justify-center">
              <svg className="w-12 h-12 -rotate-90 transform" viewBox="0 0 36 36">
                <circle
                  className="stroke-primary-container/40"
                  cx="18"
                  cy="18"
                  fill="none"
                  r="14"
                  strokeWidth="3.5"
                />
                <circle
                  className="stroke-secondary-fixed"
                  cx="18"
                  cy="18"
                  fill="none"
                  r="14"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="round"
                  strokeWidth="3.5"
                />
              </svg>
              <span className="absolute text-[12px] font-bold text-white tabular-nums">
                {weakestTopic.score}%
              </span>
            </div>
            <span className="text-[10px] text-surface-container-high mt-1 font-medium">
              Mastery
            </span>
          </div>
        </div>
      </div>

      {/* Filter Card */}
      <div className="rounded-xl bg-surface-container-lowest p-4 shadow-sm flex items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center text-primary flex-shrink-0 mt-0.5">
            <span aria-hidden="true" className="material-symbols-outlined text-[20px]">
              tune
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <label
              htmlFor="outside-resources-toggle"
              className="text-[14px] text-primary font-semibold cursor-pointer"
            >
              Show optional external reading
            </label>
            <span className="text-[13px] text-on-surface-variant leading-snug">
              {showOutside
                ? 'Showing optional references alongside course materials.'
                : `Kept focused on ${activeCourse.professor}'s course materials.`}
            </span>
          </div>
        </div>

        <button
          id="outside-resources-toggle"
          type="button"
          role="switch"
          aria-checked={showOutside}
          onClick={() => setShowOutside((prev) => !prev)}
          className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
            showOutside ? 'bg-secondary' : 'bg-surface-variant'
          }`}
        >
          <span className="sr-only">Toggle outside resources</span>
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-surface-container-lowest shadow-md transition-transform ${
              showOutside ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Sequenced Reading List */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-[1.125rem] text-primary font-bold">Sequenced Reading List</h2>
            <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-primary-fixed-variant text-[12px] font-semibold tabular-nums">
              {items.length} steps
            </span>
          </div>
          <span className="text-[13px] text-secondary font-medium">Ranked by weak topic</span>
        </div>

        {items.map((item) => {
          const isMutedOutside = item.isOutsideResource && !showOutside;
          return (
            <div
              key={item.id}
              className={`rounded-xl bg-surface-container-lowest shadow-sm p-4 flex flex-col gap-2.5 transition-all duration-300 relative overflow-hidden ${
                isMutedOutside ? 'opacity-45 grayscale scale-[0.98]' : 'hover:shadow-md'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0 flex-wrap">
                  {item.isTopRecommended ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant text-[12px] font-bold shadow-sm">
                      <span
                        aria-hidden="true"
                        className="material-symbols-outlined material-symbols-filled text-[14px]"
                      >
                        emoji_events
                      </span>
                      {item.badgeText || `Step ${item.rank}`}
                    </span>
                  ) : (
                    <span className="w-6 h-6 rounded-full bg-surface-container-high text-primary text-[12px] font-bold flex items-center justify-center flex-shrink-0 tabular-nums">
                      {item.rank}
                    </span>
                  )}

                  <span className="text-[13px] text-on-surface-variant flex items-center gap-1 truncate">
                    <span
                      aria-hidden="true"
                      className={`material-symbols-outlined text-[16px] ${
                        item.reviewed ? 'text-secondary' : 'text-primary'
                      }`}
                    >
                      {item.icon}
                    </span>
                    {item.typeMeta}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleReviewed(item.id)}
                  className={`group flex items-center gap-1.5 min-h-[40px] justify-end cursor-pointer ${
                    item.reviewed
                      ? 'text-secondary'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`material-symbols-outlined text-[22px] ${
                      item.reviewed
                        ? 'material-symbols-filled text-secondary'
                        : 'text-outline group-hover:text-primary'
                    }`}
                  >
                    {item.reviewed ? 'check_circle' : 'check_box_outline_blank'}
                  </span>
                  <span className="text-[13px] font-semibold whitespace-nowrap">
                    {item.reviewed ? item.reviewedDate ?? 'Reviewed' : 'Mark reviewed'}
                  </span>
                </button>
              </div>

              <div className="flex flex-col gap-1">
                <h3
                  className={`text-[1.0625rem] font-bold leading-snug ${
                    item.reviewed ? 'text-on-surface-variant line-through' : 'text-primary'
                  }`}
                >
                  {item.title}
                </h3>

                <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      item.uploadedDocId
                        ? onOpenUploadedDoc(item.uploadedDocId)
                        : onOpenSlide(item.slideNumber)
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-secondary text-[13px] font-medium hover:bg-surface-container-high transition-colors min-h-[36px] cursor-pointer"
                  >
                    <span aria-hidden="true" className="material-symbols-outlined text-[16px]">
                      {item.sourceIcon}
                    </span>
                    <span>{item.sourceLabel}</span>
                    <span aria-hidden="true" className="material-symbols-outlined text-[14px]">
                      open_in_new
                    </span>
                  </button>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant text-[12px]">
                    <span aria-hidden="true" className="material-symbols-outlined text-[14px]">
                      {item.durationIcon}
                    </span>
                    {item.durationLabel}
                  </span>
                </div>
              </div>

              {/* Simple Why this is recommended box */}
              <div className="rounded-lg bg-surface-container-low p-3 flex flex-col gap-1 border border-outline-variant/40">
                <div
                  className={`flex items-center gap-1 text-[12px] font-bold ${
                    item.isOutsideResource ? 'text-on-surface-variant' : 'text-secondary'
                  }`}
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-[15px]">
                    {item.rationaleIcon || 'psychology_alt'}
                  </span>
                  <span>{item.rationaleTitle || 'Why this is recommended'}</span>
                </div>
                <p className="text-[0.875rem] text-on-surface-variant leading-snug">
                  {item.rationaleText}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-1 flex-wrap sm:flex-nowrap">
                <button
                  type="button"
                  onClick={() =>
                    item.uploadedDocId
                      ? onOpenUploadedDoc(item.uploadedDocId)
                      : onOpenSlide(item.slideNumber)
                  }
                  className={`flex-1 min-h-[44px] px-4 rounded-lg text-[14px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    item.isTopRecommended
                      ? 'bg-primary text-on-primary shadow-sm hover:bg-primary-container'
                      : 'bg-surface-container text-primary hover:bg-surface-container-high'
                  }`}
                >
                  <span>{item.primaryButtonLabel}</span>
                  <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
                    {item.reviewed ? 'replay' : 'north_east'}
                  </span>
                </button>
                {item.secondaryButtonLabel && (
                  <button
                    type="button"
                    onClick={() => onNavigate('quiz')}
                    className="min-h-[44px] px-3.5 rounded-lg bg-surface-container text-primary text-[14px] font-semibold flex items-center justify-center gap-1.5 hover:bg-surface-container-high transition-colors cursor-pointer"
                  >
                    <span
                      aria-hidden="true"
                      className="material-symbols-outlined text-[18px] text-secondary"
                    >
                      flash_on
                    </span>
                    <span>{item.secondaryButtonLabel}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Action Card */}
      <div className="mt-2 rounded-xl bg-surface-container-lowest p-4 shadow-sm flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-[14px] font-bold text-primary">
              Ready to test your understanding?
            </div>
            <div className="text-[12px] text-on-surface-variant">5 quick check questions</div>
          </div>
          <span className="text-[13px] text-secondary font-semibold tabular-nums">
            {completedCount} of {items.length} reviewed
          </span>
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="w-full min-h-[48px] px-5 rounded-lg bg-primary text-on-primary text-[14px] font-bold flex items-center justify-center gap-2 shadow-sm hover:bg-primary-container active:scale-[0.99] transition-all cursor-pointer"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[20px]">
              quiz
            </span>
            <span>Start Practice Quiz (5 Qs)</span>
          </button>

          <button
            type="button"
            onClick={handleAddAll}
            className={`w-full min-h-[44px] px-5 rounded-lg text-[14px] font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              addedToPlan
                ? 'bg-secondary text-on-secondary'
                : 'bg-surface-container text-primary hover:bg-surface-container-high'
            }`}
          >
            <span
              aria-hidden="true"
              className={`material-symbols-outlined text-[20px] ${
                addedToPlan ? 'text-on-secondary' : 'text-secondary'
              }`}
            >
              {addedToPlan ? 'check' : 'playlist_add'}
            </span>
            <span>{addedToPlan ? 'Added to Study Plan!' : 'Add All to Study Plan'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
