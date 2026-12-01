import React, { useEffect, useState } from 'react';
import type { CourseInfo, ScreenId } from '../types';
import { formatCountdownLabel, formatFullDate } from '../utils/dateUtils';

interface CourseSetupScreenProps {
  activeCourse: CourseInfo;
  uploadedMaterialsCount: number;
  onUpdateCourse: (patch: Partial<CourseInfo>) => Promise<void>;
  onOpenUpload: () => void;
  onBack: () => void;
  onConfirm: (nextScreen: ScreenId) => void;
}

export const CourseSetupScreen: React.FC<CourseSetupScreenProps> = ({
  activeCourse,
  uploadedMaterialsCount,
  onUpdateCourse,
  onOpenUpload,
  onBack,
  onConfirm,
}) => {
  const [code, setCode] = useState(activeCourse.code);
  const [title, setTitle] = useState(activeCourse.title);
  const [professor, setProfessor] = useState(activeCourse.professor);
  const [examDate, setExamDate] = useState(activeCourse.examDate);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setCode(activeCourse.code);
    setTitle(activeCourse.title);
    setProfessor(activeCourse.professor);
    setExamDate(activeCourse.examDate);
  }, [activeCourse]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onUpdateCourse({
        code: code.trim() || activeCourse.code,
        title: title.trim() || activeCourse.title,
        professor: professor.trim() || activeCourse.professor,
        examDate,
      });
      setSavedMsg('Course & exam date updated.');
      setTimeout(() => setSavedMsg(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface flex flex-col min-h-screen antialiased selection:bg-secondary-container selection:text-on-secondary-container">
      <header className="fixed top-0 inset-x-0 z-50 bg-surface/90 backdrop-blur-xl pt-safe shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="max-w-2xl mx-auto h-16 px-4 flex items-center justify-between gap-2">
          <button
            type="button"
            aria-label="Go back"
            onClick={onBack}
            className="w-11 h-11 flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[24px]">
              arrow_back
            </span>
          </button>

          <div className="flex flex-col items-center min-w-0 flex-1">
            <span className="text-[1.125rem] text-primary font-bold tracking-tight truncate">
              Course Setup
            </span>
            <span className="text-[12px] text-on-surface-variant truncate font-medium">
              Single Course Workspace
            </span>
          </div>

          <button
            type="button"
            onClick={() => onConfirm('teacher_view')}
            className="h-9 px-3 rounded-full bg-secondary-container text-on-secondary-container text-[12px] font-semibold cursor-pointer"
          >
            Teacher Side
          </button>
        </div>
      </header>

      <main className="flex flex-col relative w-full max-w-2xl mx-auto px-4 pt-20 pb-36 bg-surface min-h-screen gap-5">
        <section className="flex flex-col space-y-1">
          <span className="text-[12px] text-secondary font-semibold uppercase tracking-wider">
            Active Course ({activeCourse.term})
          </span>
          <h1 className="text-[1.625rem] leading-[2.1rem] tracking-[-0.015em] text-primary font-bold">
            Configure Your Course &amp; Exam Date
          </h1>
          <p className="text-[0.9rem] text-on-surface-variant">
            StudyCompanion focuses on one course at a time so every answer, weak topic, and 3-day
            study plan stays grounded in this syllabus.
          </p>
        </section>

        {/* Single Course Card + Inline Editor */}
        <form
          onSubmit={handleSave}
          className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="bg-primary text-on-primary text-[12px] px-2.5 py-0.5 rounded-md font-semibold">
              {code || activeCourse.code}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[12px] font-semibold tabular-nums">
              {formatFullDate(examDate)} · {formatCountdownLabel(examDate)}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="cs-code" className="text-[12px] font-semibold text-on-surface-variant">
                Course Code
              </label>
              <input
                id="cs-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="h-11 px-3 rounded-lg bg-surface-container-low text-[14px] text-on-surface font-medium focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="cs-prof" className="text-[12px] font-semibold text-on-surface-variant">
                Instructor
              </label>
              <input
                id="cs-prof"
                type="text"
                value={professor}
                onChange={(e) => setProfessor(e.target.value)}
                className="h-11 px-3 rounded-lg bg-surface-container-low text-[14px] text-on-surface font-medium focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <label htmlFor="cs-title" className="text-[12px] font-semibold text-on-surface-variant">
                Course Title
              </label>
              <input
                id="cs-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-11 px-3 rounded-lg bg-surface-container-low text-[14px] text-on-surface font-medium focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <label htmlFor="cs-exam-date" className="text-[12px] font-semibold text-on-surface-variant">
                Exam Date
              </label>
              <input
                id="cs-exam-date"
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="h-11 px-3 rounded-lg bg-surface-container-low text-[14px] text-on-surface font-semibold focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            {savedMsg ? (
              <span className="text-[13px] font-semibold text-secondary">{savedMsg}</span>
            ) : (
              <span className="text-[12px] text-on-surface-variant">
                Today: {formatFullDate(new Date().toISOString().slice(0, 10))}
              </span>
            )}
            <button
              type="submit"
              disabled={saving}
              className="h-10 px-4 rounded-lg bg-surface-container-high text-primary text-[13px] font-bold hover:bg-surface-container transition-colors cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>

        {/* Upload Course Notes, Slides & Past Questions */}
        <section className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]">cloud_upload</span>
              </div>
              <div className="flex flex-col min-w-0">
                <h2 className="text-[1rem] text-primary font-bold">
                  Course Notes, Slides &amp; Past Questions
                </h2>
                <p className="text-[13px] text-on-surface-variant leading-snug">
                  Upload PDF, DOCX, PPTX, TXT, MD, CSV, or paste notes directly into{' '}
                  {activeCourse.code}.
                </p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high text-primary text-[12px] font-semibold shrink-0 tabular-nums">
              {uploadedMaterialsCount} added
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenUpload}
            className="w-full min-h-[44px] px-4 rounded-xl bg-secondary text-on-secondary text-[14px] font-semibold flex items-center justify-center gap-2 hover:bg-secondary/90 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">upload_file</span>
            <span>Add Course Materials</span>
          </button>
        </section>
      </main>

      {/* Sticky Footer */}
      <div className="fixed inset-x-0 bottom-0 z-40 bg-surface/95 backdrop-blur-xl px-4 pt-3 pb-safe shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
        <div className="max-w-2xl mx-auto flex flex-col space-y-1.5 items-center pb-2">
          <button
            type="button"
            onClick={() => onConfirm('home')}
            className="w-full min-h-[48px] bg-primary text-on-primary rounded-xl text-[1rem] font-semibold flex items-center justify-center space-x-2 shadow-md active:scale-[0.99] transition-all hover:bg-primary-container cursor-pointer"
          >
            <span>Continue to {activeCourse.code}</span>
            <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  );
};
