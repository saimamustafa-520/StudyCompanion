import React, { useState } from 'react';
import type { CourseInfo, StudyTask } from '../types';
import {
  addDaysToIso,
  formatCountdownLabel,
  formatShortDate,
  getTodayIso,
} from '../utils/dateUtils';

interface StudyPlanScreenProps {
  activeCourse: CourseInfo;
  tasks: StudyTask[];
  onUpdateCourse: (patch: Partial<CourseInfo>) => Promise<void>;
  onToggleTask: (id: string) => void;
  onMoveTask: (id: string, direction: 'up' | 'down') => void;
  onDeleteTask: (id: string) => StudyTask | null;
  onRestoreTask: (task: StudyTask) => void;
  onAddCustomTask: (title: string, durationMins: number, day: 1 | 2 | 3) => void;
  onRebalance: () => void;
  onOpenSlide: (slideNumber: number) => void;
}

export const StudyPlanScreen: React.FC<StudyPlanScreenProps> = ({
  activeCourse,
  tasks,
  onUpdateCourse,
  onToggleTask,
  onMoveTask,
  onDeleteTask,
  onRestoreTask,
  onAddCustomTask,
  onRebalance,
  onOpenSlide,
}) => {
  const [selectedDay, setSelectedDay] = useState<1 | 2 | 3>(1);
  const [hoursPerDay, setHoursPerDay] = useState(2.5);
  const [expandedWhyIds, setExpandedWhyIds] = useState<string[]>(['task-1']);
  const [lastDeleted, setLastDeleted] = useState<StudyTask | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskMins, setNewTaskMins] = useState(30);
  const [planStatusMsg, setPlanStatusMsg] = useState<string | null>(null);

  const todayIso = getTodayIso();
  const day2Iso = addDaysToIso(todayIso, 1);
  const day3Iso = addDaysToIso(todayIso, 2);

  const dayTasks = tasks.filter((t) => t.day === selectedDay);

  const toggleWhy = (id: string) => {
    setExpandedWhyIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDelete = (id: string) => {
    const removed = onDeleteTask(id);
    if (removed) {
      setLastDeleted(removed);
    }
  };

  const handleUndo = () => {
    if (lastDeleted) {
      onRestoreTask(lastDeleted);
      setLastDeleted(null);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddCustomTask(newTaskTitle.trim(), newTaskMins, selectedDay);
    setNewTaskTitle('');
    setNewTaskMins(30);
    setShowAddForm(false);
  };

  const handleExamDateChange = async (newIsoDate: string) => {
    if (!newIsoDate) return;
    await onUpdateCourse({ examDate: newIsoDate });
    setPlanStatusMsg(`Exam date set to ${formatShortDate(newIsoDate)} (${formatCountdownLabel(newIsoDate)}).`);
    setTimeout(() => setPlanStatusMsg(null), 3000);
  };

  return (
    <div className="flex flex-col w-full pb-10">
      {/* Top Header */}
      <header className="flex flex-col gap-1.5 mb-4">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[13px] font-semibold tracking-wide">
            3-Day Revision Plan
          </span>
          <span className="text-[13px] text-on-surface-variant font-medium">
            {activeCourse.code}: {activeCourse.title}
          </span>
        </div>
        <h1 className="text-[1.75rem] leading-[2.25rem] tracking-[-0.015em] text-primary font-bold">
          Personalized Study Plan
        </h1>
        <p className="text-[0.875rem] text-on-surface-variant leading-relaxed">
          Starts today ({formatShortDate(todayIso)}) and focuses on your weak topics before{' '}
          <strong className="text-on-surface">{activeCourse.examLabel}</strong>.
        </p>
      </header>

      {/* Plan Parameters Card */}
      <section className="bg-surface-container-lowest rounded-xl p-4 shadow-sm mb-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-primary text-[1rem] font-bold">
            <span className="material-symbols-outlined material-symbols-filled text-secondary text-[20px]">
              tune
            </span>
            <span>Plan Parameters</span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container text-[12px] font-bold tabular-nums">
            {formatCountdownLabel(activeCourse.examDate)}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {/* Real Exam Date Picker */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="exam-date-input"
              className="text-[13px] text-on-surface-variant font-semibold"
            >
              Exam Date (Tap to Change)
            </label>
            <div className="w-full h-12 px-3 bg-surface-container-low rounded-lg flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[20px] flex-shrink-0">
                event
              </span>
              <input
                id="exam-date-input"
                type="date"
                value={activeCourse.examDate}
                onChange={(e) => handleExamDateChange(e.target.value)}
                className="w-full bg-transparent text-[14px] text-on-surface font-semibold focus:outline-none cursor-pointer"
              />
            </div>
          </div>

          {/* Daily Study Allocation */}
          <div className="flex flex-col gap-1">
            <span className="text-[13px] text-on-surface-variant font-semibold">
              Daily Study Allocation
            </span>
            <div className="w-full h-12 px-4 bg-surface-container-low rounded-lg flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-secondary text-[20px]">
                  schedule
                </span>
                <span className="text-[14px] text-on-surface font-semibold tabular-nums">
                  {hoursPerDay.toFixed(1)} hrs / day
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Decrease daily hours"
                  onClick={() => setHoursPerDay((h) => Math.max(1.0, Number((h - 0.5).toFixed(1))))}
                  className="w-8 h-8 rounded-md bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-primary font-bold cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">remove</span>
                </button>
                <button
                  type="button"
                  aria-label="Increase daily hours"
                  onClick={() => setHoursPerDay((h) => Math.min(6.0, Number((h + 0.5).toFixed(1))))}
                  className="w-8 h-8 rounded-md bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-primary font-bold cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">add</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onRebalance();
            setPlanStatusMsg(`Updated 3-day plan for ${hoursPerDay.toFixed(1)} hrs/day.`);
            setTimeout(() => setPlanStatusMsg(null), 3000);
          }}
          className="w-full h-11 px-6 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-[1rem] font-semibold flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-[0.99] cursor-pointer"
        >
          <span className="material-symbols-outlined material-symbols-filled text-[20px]">
            sync
          </span>
          <span>Generate Updated Plan</span>
        </button>

        {planStatusMsg && (
          <p className="text-xs text-secondary font-semibold text-center">{planStatusMsg}</p>
        )}
      </section>

      {/* Plan Schedule Header & Day Tabs */}
      <section className="flex flex-col gap-3 mb-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="text-[1.125rem] text-primary font-bold">Your 3-Day Revision Plan</h2>
            <p className="text-[0.875rem] text-on-surface-variant tabular-nums">
              {(hoursPerDay * 3).toFixed(1)} hours total • Weak-topic priority
            </p>
          </div>
          <div className="flex items-center gap-1 text-secondary text-[13px] font-semibold shrink-0">
            <span className="material-symbols-outlined text-[18px]">verified_user</span>
            <span>Exam: {formatShortDate(activeCourse.examDate)}</span>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Study Plan Days"
          className="grid grid-cols-3 gap-1 p-1 bg-surface-container-high rounded-xl"
        >
          {[
            { day: 1 as const, label: 'Day 1 (Today)', sub: `${formatShortDate(todayIso)} • ${hoursPerDay.toFixed(1)}h` },
            { day: 2 as const, label: 'Day 2', sub: `${formatShortDate(day2Iso)} • ${hoursPerDay.toFixed(1)}h` },
            { day: 3 as const, label: 'Day 3', sub: `${formatShortDate(day3Iso)} • ${hoursPerDay.toFixed(1)}h` },
          ].map((tab) => {
            const active = selectedDay === tab.day;
            return (
              <button
                key={tab.day}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedDay(tab.day)}
                className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg transition-all cursor-pointer ${
                  active
                    ? 'bg-surface-container-lowest text-primary shadow-sm font-semibold'
                    : 'text-on-surface-variant hover:text-primary hover:bg-surface-container'
                }`}
              >
                <span className="text-[13px] font-semibold">{tab.label}</span>
                <span
                  className={`text-[12px] tabular-nums ${
                    active ? 'text-secondary font-bold' : 'text-outline font-medium'
                  }`}
                >
                  {tab.sub}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Tasks List */}
      <section aria-label={`Day ${selectedDay} Study Tasks`} className="flex flex-col gap-3 mb-6">
        {dayTasks.length === 0 ? (
          <div className="rounded-xl bg-surface-container-low p-6 text-center text-sm text-on-surface-variant">
            No study blocks scheduled for Day {selectedDay}. Add a custom block below or re-balance
            your timeline.
          </div>
        ) : (
          dayTasks.map((task) => {
            const isWhyOpen = expandedWhyIds.includes(task.id);
            return (
              <article
                key={task.id}
                className={`rounded-xl p-4 shadow-sm flex flex-col gap-2.5 transition-all ${
                  task.completed
                    ? 'bg-surface-container-low/70 opacity-85'
                    : 'bg-surface-container-lowest'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <button
                    type="button"
                    aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
                    onClick={() => onToggleTask(task.id)}
                    className="relative flex items-center justify-center min-w-[44px] min-h-[44px] cursor-pointer -ml-2 -mt-2 shrink-0"
                  >
                    <span
                      className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors ${
                        task.completed
                          ? 'bg-secondary text-on-secondary'
                          : 'bg-surface-container-high text-transparent'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">check</span>
                    </span>
                  </button>

                  <div className="flex flex-col flex-1 min-w-0 pt-0.5">
                    <div className="flex items-center justify-between gap-1.5 mb-1">
                      <span
                        className={`px-2 py-0.5 rounded-full bg-surface-container text-[12px] font-semibold flex items-center gap-1 tabular-nums ${
                          task.completed ? 'text-outline line-through' : 'text-on-surface'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[14px] text-secondary">
                          {task.completed ? 'done_all' : 'timelapse'}
                        </span>
                        {task.completed
                          ? `${task.durationMins} mins completed`
                          : `${task.durationMins} mins`}
                      </span>

                      <div className="flex items-center gap-1">
                        {!task.completed && (
                          <>
                            <button
                              type="button"
                              aria-label="Move task up"
                              onClick={() => onMoveTask(task.id, 'up')}
                              className="w-8 h-8 rounded flex items-center justify-center text-outline hover:text-primary hover:bg-surface-container transition-colors cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[18px]">
                                arrow_upward
                              </span>
                            </button>
                            <button
                              type="button"
                              aria-label="Move task down"
                              onClick={() => onMoveTask(task.id, 'down')}
                              className="w-8 h-8 rounded flex items-center justify-center text-outline hover:text-primary hover:bg-surface-container transition-colors cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[18px]">
                                arrow_downward
                              </span>
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          aria-label={`Remove ${task.title}`}
                          onClick={() => handleDelete(task.id)}
                          className="w-8 h-8 rounded flex items-center justify-center text-outline hover:text-error hover:bg-error-container/40 transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>
                    </div>

                    <h3
                      className={`text-[1.0625rem] leading-snug ${
                        task.completed
                          ? 'text-on-surface-variant font-medium line-through'
                          : 'text-on-surface font-bold'
                      }`}
                    >
                      {task.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => onOpenSlide(task.slideNumber)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low hover:bg-surface-container text-secondary text-[13px] font-semibold transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {task.sourceIcon}
                        </span>
                        <span className="truncate">{task.sourceLabel}</span>
                        <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                      </button>

                      {task.completed ? (
                        <span className="text-[13px] text-secondary font-semibold">
                          Completed
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => toggleWhy(task.id)}
                          className="inline-flex items-center gap-1 text-secondary text-[13px] font-bold hover:underline rounded px-1 cursor-pointer"
                        >
                          <span>Why recommended</span>
                          <span className="material-symbols-outlined text-[16px]">
                            {isWhyOpen ? 'expand_less' : 'expand_more'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {isWhyOpen && !task.completed && (
                  <div className="bg-surface-container-low rounded-lg p-3 ml-9 mt-1 flex flex-col gap-1 border border-secondary/25">
                    <div className="flex items-center gap-1.5 text-secondary text-[12px] font-bold">
                      <span className="material-symbols-outlined text-[15px]">insights</span>
                      <span>Why this is recommended</span>
                    </div>
                    <p className="text-[0.875rem] text-on-surface leading-normal">
                      {task.rationale}
                    </p>
                  </div>
                )}
              </article>
            );
          })
        )}
      </section>

      {/* Add Custom Block Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="mb-4 rounded-xl bg-surface-container-lowest p-4 shadow-sm flex flex-col gap-3 border border-outline-variant/40"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-primary">
              Add Custom Study Block (Day {selectedDay})
            </h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs text-on-surface-variant font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
          <input
            type="text"
            required
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="e.g. Practice UML State Machine transitions"
            className="h-11 px-3 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-on-surface-variant">Minutes:</label>
            <input
              type="number"
              min={10}
              max={180}
              step={5}
              value={newTaskMins}
              onChange={(e) => setNewTaskMins(Number(e.target.value) || 30)}
              className="w-24 h-10 px-3 rounded-lg bg-surface-container-low text-sm font-semibold tabular-nums"
            />
            <button
              type="submit"
              className="ml-auto h-10 px-4 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container cursor-pointer"
            >
              Add Block
            </button>
          </div>
        </form>
      )}

      {/* Plan Management Actions */}
      <section className="flex flex-col sm:flex-row gap-2.5 mb-8">
        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="flex-1 h-11 px-4 rounded-lg bg-surface-container-high hover:bg-surface-container text-primary text-[14px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">add_circle</span>
          <span>Add Custom Study Block</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onRebalance();
            setPlanStatusMsg('Timeline re-balanced across Days 1–3.');
            setTimeout(() => setPlanStatusMsg(null), 3000);
          }}
          className="flex-1 h-11 px-4 rounded-lg bg-surface-container-high hover:bg-surface-container text-primary text-[14px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">auto_fix_high</span>
          <span>Re-balance Timeline</span>
        </button>
      </section>

      {/* Undo Toast */}
      {lastDeleted && (
        <aside
          aria-live="polite"
          className="fixed bottom-20 inset-x-4 max-w-2xl mx-auto z-40 bg-inverse-surface text-inverse-on-surface p-3 rounded-xl shadow-xl flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="material-symbols-outlined text-secondary-fixed text-[20px] flex-shrink-0">
              delete_sweep
            </span>
            <p className="text-[0.875rem] text-inverse-on-surface truncate">
              Removed{' '}
              <span className="font-semibold text-white">&ldquo;{lastDeleted.title}&rdquo;</span>
            </p>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              type="button"
              onClick={handleUndo}
              className="h-10 px-3 rounded-lg bg-secondary text-on-secondary text-[14px] font-bold hover:bg-on-secondary-container transition-colors cursor-pointer"
            >
              Undo
            </button>
            <button
              type="button"
              aria-label="Dismiss toast"
              onClick={() => setLastDeleted(null)}
              className="w-10 h-10 rounded-lg flex items-center justify-center text-inverse-on-surface/80 hover:text-inverse-on-surface cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        </aside>
      )}
    </div>
  );
};
