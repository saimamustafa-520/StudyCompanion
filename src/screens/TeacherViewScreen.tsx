import React, { useEffect, useState } from 'react';
import { TEACHER_INSIGHTS } from '../data/courseData';
import type {
  CourseInfo,
  FeedbackLogEntry,
  ScreenId,
  TopicMastery,
  UploadedMaterial,
} from '../types';
import { formatCountdownLabel, formatFullDate } from '../utils/dateUtils';

interface TeacherViewScreenProps {
  activeCourse: CourseInfo;
  topics: TopicMastery[];
  extraFlagsCount: number;
  feedbackLogs: FeedbackLogEntry[];
  uploadedMaterials: UploadedMaterial[];
  onUpdateCourse: (patch: Partial<CourseInfo>) => Promise<void>;
  onDeleteMaterial: (id: string) => Promise<void>;
  onOpenSlide: (slideNumber: number) => void;
  onOpenUploadedDoc: (docId: string) => void;
  onOpenUpload: () => void;
  onNavigate: (screen: ScreenId) => void;
}

export const TeacherViewScreen: React.FC<TeacherViewScreenProps> = ({
  activeCourse,
  topics,
  extraFlagsCount,
  feedbackLogs,
  uploadedMaterials,
  onUpdateCourse,
  onDeleteMaterial,
  onOpenSlide,
  onOpenUploadedDoc,
  onOpenUpload,
  onNavigate,
}) => {
  const [timeframe, setTimeframe] = useState<'week' | 'all'>('week');
  const [code, setCode] = useState(activeCourse.code);
  const [title, setTitle] = useState(activeCourse.title);
  const [professor, setProfessor] = useState(activeCourse.professor);
  const [examLabel, setExamLabel] = useState(activeCourse.examLabel);
  const [examDate, setExamDate] = useState(activeCourse.examDate);
  const [savingCourse, setSavingCourse] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setCode(activeCourse.code);
    setTitle(activeCourse.title);
    setProfessor(activeCourse.professor);
    setExamLabel(activeCourse.examLabel);
    setExamDate(activeCourse.examDate);
  }, [activeCourse]);

  const isWeek = timeframe === 'week';
  const helpfulLogs = feedbackLogs.filter((l) => l.rating === 'helpful').length;
  const notHelpfulLogs = feedbackLogs.filter((l) => l.rating === 'not_helpful').length;
  const flaggedLogs = feedbackLogs.filter((l) => l.rating === 'flagged').length;
  const weakTopics = topics.filter((t) => t.status === 'Weak' || t.status === 'Moderate');

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCourse(true);
    setSavedNotice(null);
    try {
      await onUpdateCourse({
        code: code.trim() || activeCourse.code,
        title: title.trim() || activeCourse.title,
        professor: professor.trim() || activeCourse.professor,
        examLabel: examLabel.trim() || activeCourse.examLabel,
        examDate,
      });
      setSavedNotice('Course details & exam date saved.');
      setTimeout(() => setSavedNotice(null), 3000);
    } finally {
      setSavingCourse(false);
    }
  };

  return (
    <div className="flex flex-col w-full gap-6 pb-6">
      {/* 1. Header */}
      <section className="flex flex-col gap-3 pt-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col min-w-0">
            <span className="text-[12px] text-secondary font-semibold uppercase tracking-wider">
              Minimal Teacher Workspace • Single Course
            </span>
            <h1 className="text-[1.625rem] leading-[2.1rem] tracking-[-0.015em] font-semibold text-on-surface mt-0.5">
              Course, Materials &amp; Insights
            </h1>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="h-11 px-3 rounded-xl bg-primary-fixed flex items-center justify-center gap-1.5 text-on-primary-fixed flex-shrink-0 shadow-sm hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">person</span>
            <span className="text-[13px] font-semibold">Student View</span>
          </button>
        </div>
      </section>

      {/* 2. Single Course & Exam Date Editor */}
      <section className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[20px]">school</span>
            <h2 className="text-[1.0625rem] font-bold text-primary">Course &amp; Exam Date</h2>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[12px] font-semibold tabular-nums">
            {formatFullDate(examDate)} • {formatCountdownLabel(examDate)}
          </span>
        </div>

        <form onSubmit={handleSaveCourse} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="t-code" className="text-[12px] font-semibold text-on-surface-variant">
              Course Code
            </label>
            <input
              id="t-code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="h-11 px-3 rounded-lg bg-surface-container-low text-[14px] text-on-surface font-medium focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="t-prof" className="text-[12px] font-semibold text-on-surface-variant">
              Instructor
            </label>
            <input
              id="t-prof"
              type="text"
              value={professor}
              onChange={(e) => setProfessor(e.target.value)}
              className="h-11 px-3 rounded-lg bg-surface-container-low text-[14px] text-on-surface font-medium focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex flex-col gap-1 sm:col-span-2">
            <label htmlFor="t-title" className="text-[12px] font-semibold text-on-surface-variant">
              Course Title
            </label>
            <input
              id="t-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-11 px-3 rounded-lg bg-surface-container-low text-[14px] text-on-surface font-medium focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="t-exam-label" className="text-[12px] font-semibold text-on-surface-variant">
              Exam Name
            </label>
            <input
              id="t-exam-label"
              type="text"
              value={examLabel}
              onChange={(e) => setExamLabel(e.target.value)}
              className="h-11 px-3 rounded-lg bg-surface-container-low text-[14px] text-on-surface font-medium focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="t-exam-date" className="text-[12px] font-semibold text-on-surface-variant">
              Exam Date
            </label>
            <input
              id="t-exam-date"
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="h-11 px-3 rounded-lg bg-surface-container-low text-[14px] text-on-surface font-semibold focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="sm:col-span-2 flex items-center justify-between gap-3 pt-1">
            {savedNotice ? (
              <span className="text-[13px] font-semibold text-secondary">{savedNotice}</span>
            ) : (
              <span className="text-[12px] text-on-surface-variant">
                Updates exam countdown &amp; 3-day study plan across all screens.
              </span>
            )}
            <button
              type="submit"
              disabled={savingCourse}
              className="h-11 px-4 rounded-xl bg-primary text-on-primary text-[14px] font-semibold hover:bg-primary-container transition-colors shrink-0 cursor-pointer disabled:opacity-60"
            >
              {savingCourse ? 'Saving...' : 'Save Course'}
            </button>
          </div>
        </form>
      </section>

      {/* 3. Course Materials (Notes, Slides, Past Questions) */}
      <section className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between px-1">
          <div>
            <h2 className="text-[1.125rem] font-semibold text-on-surface">
              Course Materials ({uploadedMaterials.length} added)
            </h2>
            <p className="text-[12px] text-on-surface-variant">
              Add notes, slides, syllabus, or past questions for student chat &amp; recommendations.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenUpload}
            className="h-10 px-3.5 rounded-xl bg-secondary text-on-secondary text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">upload_file</span>
            <span>Add Material</span>
          </button>
        </div>

        {uploadedMaterials.length === 0 ? (
          <div className="rounded-xl bg-surface-container-low p-4 text-[13px] text-on-surface-variant">
            No custom materials uploaded yet. Click &ldquo;Add Material&rdquo; to upload PDFs, DOCX,
            PPTX, TXT, or pasted lecture notes.
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {uploadedMaterials.map((mat) => (
              <div
                key={mat.id}
                className="bg-surface-container-lowest rounded-xl p-3.5 shadow-sm flex items-center justify-between gap-2"
              >
                <button
                  type="button"
                  onClick={() => onOpenUploadedDoc(mat.id)}
                  className="min-w-0 flex-1 text-left cursor-pointer"
                >
                  <p className="text-[14px] font-bold text-primary truncate">{mat.title}</p>
                  <p className="text-[12px] text-on-surface-variant truncate">
                    {mat.category.replace('_', ' ')} · {mat.chunkCount} chunks · {mat.fileName}
                  </p>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label={`Inspect ${mat.title}`}
                    onClick={() => onOpenUploadedDoc(mat.id)}
                    className="w-9 h-9 rounded-lg hover:bg-surface-container flex items-center justify-center text-secondary cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${mat.title}`}
                    onClick={() => onDeleteMaterial(mat.id)}
                    className="w-9 h-9 rounded-lg hover:bg-error-container text-outline hover:text-on-error-container flex items-center justify-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. What is Required (Student Weak Spots & Needed Material) */}
      <section className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[1.125rem] font-semibold text-on-surface">
            What Students Need Right Now
          </h2>
          <span className="text-[12px] text-on-surface-variant font-medium">
            {weakTopics.length} topics need review
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {weakTopics.map((topic) => (
            <div
              key={topic.id}
              className="bg-surface-container-lowest rounded-xl p-3.5 shadow-sm flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[15px] font-semibold text-on-surface">{topic.name}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      topic.status === 'Weak'
                        ? 'bg-error-container text-on-error-container'
                        : 'bg-primary-fixed text-on-primary-fixed'
                    }`}
                  >
                    {topic.status} ({topic.score}%)
                  </span>
                </div>
                <p className="text-[13px] text-on-surface-variant mt-0.5">{topic.weakReason}</p>
              </div>
              <button
                type="button"
                onClick={onOpenUpload}
                className="h-9 px-3 rounded-lg bg-surface-container text-primary text-[12px] font-semibold hover:bg-surface-container-high shrink-0 cursor-pointer"
              >
                Add Notes
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Timeframe + Most-Used & Most-Flagged Recommendations */}
      <section className="flex flex-col gap-3">
        <div
          role="tablist"
          aria-label="Timeframe filter"
          className="grid grid-cols-2 p-1 rounded-xl bg-surface-container-high w-full"
        >
          <button
            type="button"
            role="tab"
            aria-selected={isWeek}
            onClick={() => setTimeframe('week')}
            className={`min-h-[40px] rounded-lg text-[13px] font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              isWeek ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-on-surface-variant'
            }`}
          >
            This week
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isWeek}
            onClick={() => setTimeframe('all')}
            className={`min-h-[40px] rounded-lg text-[13px] font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              !isWeek ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-on-surface-variant'
            }`}
          >
            All time
          </button>
        </div>

        <div className="flex items-center justify-between px-1">
          <h2 className="text-[1.125rem] font-semibold text-on-surface">
            Most-Used Recommendations
          </h2>
          <span className="text-[12px] text-on-surface-variant">Top 3</span>
        </div>

        <div className="flex flex-col gap-2">
          {TEACHER_INSIGHTS.mostUsed.map((rec) => (
            <article
              key={rec.rank}
              onClick={() => onOpenSlide(rec.rank === 1 ? 14 : rec.rank === 2 ? 15 : 13)}
              className="bg-surface-container-lowest rounded-xl p-3.5 shadow-sm flex flex-col gap-2 cursor-pointer hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-[15px] font-semibold text-on-surface truncate">{rec.title}</h3>
                  <span className="text-[12px] text-on-surface-variant">{rec.subtitle}</span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container text-[12px] font-semibold shrink-0 tabular-nums">
                  {isWeek ? rec.weekUses : rec.allUses}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-surface-container-low overflow-hidden">
                <div className="h-full rounded-full bg-secondary" style={{ width: `${rec.percent}%` }} />
              </div>
            </article>
          ))}
        </div>

        <div className="flex items-center justify-between px-1 pt-1">
          <h2 className="text-[1.125rem] font-semibold text-on-surface">Most-Flagged Topics</h2>
          <span className="text-[12px] text-on-surface-variant">
            {extraFlagsCount + flaggedLogs} new flags
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {TEACHER_INSIGHTS.mostFlagged.map((item, idx) => {
            const count =
              (isWeek ? item.weekFlags : item.allFlags) + (idx === 0 ? extraFlagsCount : 0);
            return (
              <article
                key={item.title}
                onClick={() => onOpenSlide(idx === 0 ? 14 : idx === 1 ? 22 : 15)}
                className="bg-surface-container-lowest rounded-xl p-3.5 shadow-sm flex items-center justify-between gap-2 cursor-pointer hover:shadow-md transition-shadow"
              >
                <div className="min-w-0">
                  <h3 className="text-[14px] font-semibold text-on-surface truncate">{item.title}</h3>
                  <span className="text-[12px] text-on-surface-variant truncate block">
                    {item.reason}
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-error-container text-on-error-container text-[12px] font-semibold shrink-0 tabular-nums">
                  {count} flags
                </span>
              </article>
            );
          })}
        </div>
      </section>

      {/* 6. Live Student Feedback Log */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[1.125rem] font-semibold text-on-surface">
            Student Feedback Log ({feedbackLogs.length})
          </h2>
          <span className="text-[12px] text-on-surface-variant tabular-nums">
            Helpful: {helpfulLogs} · Not helpful: {notHelpfulLogs} · Flagged: {flaggedLogs}
          </span>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-3.5 shadow-sm">
          {feedbackLogs.length === 0 ? (
            <p className="text-[13px] text-on-surface-variant">
              Student Helpful / Not helpful / Correction actions appear here live.
            </p>
          ) : (
            <div className="flex flex-col gap-2 max-h-56 overflow-y-auto">
              {feedbackLogs.slice(0, 8).map((log) => (
                <div
                  key={log.id}
                  className="p-2.5 rounded-lg bg-surface-container-low flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="font-bold text-primary truncate">{log.targetTitle}</span>
                    <span
                      className={`font-semibold shrink-0 ${
                        log.rating === 'helpful'
                          ? 'text-secondary'
                          : log.rating === 'flagged'
                            ? 'text-error'
                            : 'text-on-surface-variant'
                      }`}
                    >
                      {log.rating.replace('_', ' ')} · {log.timestamp}
                    </span>
                  </div>
                  <p className="text-[12px] text-on-surface-variant truncate">
                    {log.questionOrTopic}
                  </p>
                  {log.correctionText && (
                    <p className="text-[12px] text-error font-medium">
                      Correction: &ldquo;{log.correctionText}&rdquo;
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
