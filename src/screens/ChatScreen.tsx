import React, { useState, useRef } from 'react';
import { CHAT_PRESETS } from '../data/courseData';
import type { ChatMessagePair, CourseInfo, ScreenId } from '../types';

interface ChatScreenProps {
  activeCourse: CourseInfo;
  uploadedCount: number;
  onNavigate: (screen: ScreenId) => void;
  onOpenSlide: (slideNumber: number) => void;
  onOpenUploadedDoc: (docId: string) => void;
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

type AnswerDisplayMode = 'step_by_step' | 'with_example' | 'simpler';

export const ChatScreen: React.FC<ChatScreenProps> = ({
  activeCourse,
  uploadedCount,
  onNavigate,
  onOpenSlide,
  onOpenUploadedDoc,
  onOpenUpload,
  onFlagTopic,
  onLogFeedback,
}) => {
  const [messages, setMessages] = useState<ChatMessagePair[]>([CHAT_PRESETS.high]);
  const [activeStateTab, setActiveStateTab] = useState<'high' | 'low' | 'not_found' | 'custom'>(
    'high'
  );
  const [displayMode, setDisplayMode] = useState<AnswerDisplayMode>('step_by_step');
  const [expandedCitationId, setExpandedCitationId] = useState<string | null>(null);
  const [correctingMsgId, setCorrectingMsgId] = useState<string | null>(null);
  const [correctionInput, setCorrectionInput] = useState('');
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const switchPreset = (preset: 'high' | 'low' | 'not_found') => {
    setActiveStateTab(preset);
    setMessages([CHAT_PRESETS[preset]]);
    setDisplayMode('step_by_step');
    setErrorMessage(null);
    if (preset === 'low') {
      setExpandedCitationId(`${CHAT_PRESETS.low.id}-slide14-0`);
    } else {
      setExpandedCitationId(null);
    }
  };

  const handleSend = async (customText?: string) => {
    const query = (customText ?? inputValue).trim();
    if (!query || isSending) return;

    setInputValue('');
    setErrorMessage(null);
    setIsSending(true);
    setActiveStateTab('custom');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: query,
          mode: displayMode,
          courseCode: activeCourse.code,
          courseId: activeCourse.id,
        }),
      });

      const raw = await res.text();
      let data: Record<string, any> = {};
      try {
        data = JSON.parse(raw);
      } catch {
        throw new Error(`Unexpected server response (HTTP ${res.status}).`);
      }

      if (!res.ok) {
        throw new Error(data.error || 'Unable to process your study question.');
      }

      const newPair: ChatMessagePair = {
        id: `msg-${Date.now()}`,
        userQuestion: query,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: data.status || 'high_confidence',
        confidenceScore: typeof data.confidenceScore === 'number' ? data.confidenceScore : 90,
        retrievalMode: data.retrievalMode === 'gemini' ? 'gemini' : 'local',
        stepByStep: Array.isArray(data.stepByStep) ? data.stepByStep : [],
        withExample: data.withExample || '',
        simpler: data.simpler || '',
        citations: Array.isArray(data.citations) ? data.citations : [],
        diagnosticReason:
          data.diagnosticReason ||
          `Grounded in ${activeCourse.code} (${activeCourse.title}) course materials.`,
        lowConfidenceWarning: data.lowConfidenceWarning,
        nearestTopics: Array.isArray(data.nearestTopics) ? data.nearestTopics : undefined,
        followUps: Array.isArray(data.followUps)
          ? data.followUps
          : ['Explain Boundary Value Analysis', 'Summarize Cyclomatic Complexity'],
        feedback: null,
      };

      setMessages((prev) => [...prev, newPair]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Something went wrong.';
      setErrorMessage(msg);
    } finally {
      setIsSending(false);
    }
  };

  const updateFeedback = (msgId: string, choice: 'helpful' | 'not_helpful' | 'flagged') => {
    const target = messages.find((m) => m.id === msgId);
    const nextChoice = target?.feedback === choice ? null : choice;
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, feedback: nextChoice } : m))
    );
    if (nextChoice && target) {
      onLogFeedback({
        targetType: 'chat',
        targetTitle: target.citations[0]?.label || 'Course Q&A Response',
        questionOrTopic: target.userQuestion,
        rating: nextChoice,
      });
      if (nextChoice === 'flagged') {
        onFlagTopic();
        setCorrectingMsgId(msgId);
        setFeedbackNotice('Flag logged. Add a correction below to help fix this answer.');
      } else if (nextChoice === 'not_helpful') {
        setCorrectingMsgId(msgId);
        setFeedbackNotice('Marked not helpful. Tell us what to improve below.');
      } else {
        setCorrectingMsgId(null);
        setFeedbackNotice('Feedback logged as helpful.');
      }
      setTimeout(() => setFeedbackNotice(null), 3500);
    } else {
      setCorrectingMsgId(null);
    }
  };

  const handleSubmitCorrection = (msgId: string) => {
    if (!correctionInput.trim()) return;
    const target = messages.find((m) => m.id === msgId);
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId
          ? { ...m, feedback: 'flagged', correctionNote: correctionInput.trim() }
          : m
      )
    );
    onLogFeedback({
      targetType: 'chat',
      targetTitle: target?.citations[0]?.label || 'Course Q&A Response',
      questionOrTopic: target?.userQuestion || 'Student query',
      rating: 'flagged',
      correctionText: correctionInput.trim(),
    });
    setCorrectionInput('');
    setCorrectingMsgId(null);
    setFeedbackNotice('Correction saved and sent to teacher review log.');
    setTimeout(() => setFeedbackNotice(null), 3500);
  };

  const latestMessage = messages[messages.length - 1];

  return (
    <div className="flex flex-col w-full pb-4">
      {/* Grounded Retrieval Top Banner */}
      <div className="w-full bg-surface-container-low rounded-xl p-3 mb-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="material-symbols-outlined material-symbols-filled text-secondary text-[20px] flex-shrink-0">
              verified_user
            </span>
            <div className="flex flex-col min-w-0">
              <span className="text-[14px] text-on-surface font-semibold truncate">
                {activeCourse.code} Grounded Chat (Works Offline / Keyless)
              </span>
              <span className="text-[12px] text-on-surface-variant truncate">
                Built-in course slides + {uploadedCount} uploaded{' '}
                {uploadedCount === 1 ? 'file' : 'files'} indexed
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenUpload}
            className="px-2.5 py-1.5 rounded-full bg-secondary-container text-on-secondary-container text-[12px] font-semibold flex items-center gap-1 flex-shrink-0 whitespace-nowrap hover:bg-secondary/20 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[15px]">upload_file</span>
            <span>Add Files</span>
          </button>
        </div>

        {/* Grounding State Examples */}
        <div className="mt-2.5 pt-2.5 border-t border-surface-container-high flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-semibold text-on-surface-variant whitespace-nowrap mr-1">
            Preview States:
          </span>
          <button
            type="button"
            onClick={() => switchPreset('high')}
            className={`px-2.5 py-1 rounded-md text-[12px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeStateTab === 'high'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container text-on-surface-variant hover:text-primary'
            }`}
          >
            High Confidence
          </button>
          <button
            type="button"
            onClick={() => switchPreset('low')}
            className={`px-2.5 py-1 rounded-md text-[12px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeStateTab === 'low'
                ? 'bg-error text-on-error'
                : 'bg-surface-container text-on-surface-variant hover:text-primary'
            }`}
          >
            Low Confidence
          </button>
          <button
            type="button"
            onClick={() => switchPreset('not_found')}
            className={`px-2.5 py-1 rounded-md text-[12px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeStateTab === 'not_found'
                ? 'bg-inverse-surface text-inverse-on-surface'
                : 'bg-surface-container text-on-surface-variant hover:text-primary'
            }`}
          >
            Not Found
          </button>
        </div>
      </div>

      {/* Conversation Stream */}
      <div className="flex flex-col gap-6 w-full">
        {messages.map((msg) => (
          <div key={msg.id} className="flex flex-col gap-5 w-full">
            {/* User Question Bubble */}
            <div className="flex flex-col items-end w-full pl-8">
              <div className="flex items-center gap-1.5 mb-1.5 text-on-surface-variant text-[12px]">
                <span className="font-semibold text-primary">Student</span>
                <span>•</span>
                <span>{msg.timestamp}</span>
              </div>
              <div className="bg-primary text-on-primary rounded-2xl rounded-tr-none px-4 py-2.5 shadow-sm max-w-full">
                <p className="text-[1rem] text-on-primary font-medium leading-relaxed">
                  {msg.userQuestion}
                </p>
              </div>
            </div>

            {/* AI Response Group */}
            <div className="flex flex-col w-full gap-2">
              <div className="flex items-center justify-between gap-2 px-1 flex-wrap">
                <div className="flex items-center gap-1.5 min-w-0">
                  <div className="w-6 h-6 rounded-full bg-secondary-container flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined material-symbols-filled text-on-secondary-container text-[15px]">
                      auto_awesome
                    </span>
                  </div>
                  <span className="text-[14px] text-primary font-bold">StudyCompanion</span>
                  <span className="px-2 py-0.5 rounded bg-surface-container text-[11px] font-semibold text-on-surface-variant">
                    {msg.retrievalMode === 'gemini' ? 'Gemini Grounded' : 'Course Index'}
                  </span>
                </div>

                {msg.status !== 'not_found' && (
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <div className="inline-flex p-0.5 rounded-lg bg-surface-container text-on-surface-variant">
                      <button
                        type="button"
                        onClick={() => setDisplayMode('step_by_step')}
                        className={`px-2.5 py-1 text-[12px] rounded-md transition-all min-h-[34px] flex items-center whitespace-nowrap cursor-pointer ${
                          displayMode === 'step_by_step'
                            ? 'font-semibold bg-surface-container-lowest text-primary shadow-sm'
                            : 'font-medium text-on-surface-variant hover:text-primary'
                        }`}
                      >
                        Step-by-step
                      </button>
                      <button
                        type="button"
                        onClick={() => setDisplayMode('with_example')}
                        className={`px-2.5 py-1 text-[12px] rounded-md transition-all min-h-[34px] flex items-center whitespace-nowrap cursor-pointer ${
                          displayMode === 'with_example'
                            ? 'font-semibold bg-surface-container-lowest text-primary shadow-sm'
                            : 'font-medium text-on-surface-variant hover:text-primary'
                        }`}
                      >
                        With example
                      </button>
                    </div>
                    <button
                      type="button"
                      title="Rephrase in simpler terms"
                      onClick={() =>
                        setDisplayMode((prev) =>
                          prev === 'simpler' ? 'step_by_step' : 'simpler'
                        )
                      }
                      className={`h-9 px-2.5 rounded-lg text-[12px] font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                        displayMode === 'simpler'
                          ? 'bg-secondary text-on-secondary shadow-sm'
                          : 'bg-surface-container text-primary hover:bg-surface-container-high'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[16px] ${
                          displayMode === 'simpler' ? 'text-on-secondary' : 'text-secondary'
                        }`}
                      >
                        psychology
                      </span>
                      <span>Simpler</span>
                    </button>
                  </div>
                )}
              </div>

              {/* NOT FOUND STATE */}
              {msg.status === 'not_found' ? (
                <article className="bg-surface-container-lowest rounded-2xl shadow-md p-4 flex flex-col gap-4 border border-outline-variant/40">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center flex-shrink-0 mt-0.5 text-on-surface">
                      <span className="material-symbols-outlined text-[24px]">help_outline</span>
                    </div>
                    <div className="flex flex-col flex-1 min-w-0">
                      <h3 className="text-[1.125rem] text-primary font-bold">
                        Not found in {activeCourse.code} materials
                      </h3>
                      <p className="text-[0.95rem] text-on-surface-variant mt-1 leading-relaxed">
                        StudyCompanion only answers from {activeCourse.professor}&apos;s slides and
                        uploaded course files. Try one of the topics below or upload notes covering
                        this subject.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-surface-container-low p-3 flex flex-col gap-2">
                    <span className="text-[12px] font-semibold uppercase tracking-wider text-on-surface-variant">
                      Topics Available in Course
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {(msg.nearestTopics ?? ['Software Testing', 'UML Diagrams']).map(
                        (topic, idx) => (
                          <button
                            key={topic}
                            type="button"
                            onClick={() => handleSend(`Explain ${topic}`)}
                            className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg bg-surface-container-lowest hover:bg-surface-container-high text-primary text-[13px] font-semibold shadow-sm transition-all cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[18px] text-secondary">
                              {idx === 0 ? 'menu_book' : 'category'}
                            </span>
                            <span>{topic}</span>
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </article>
              ) : (
                <article className="bg-surface-container-lowest rounded-2xl shadow-md p-4 flex flex-col gap-4">
                  {displayMode === 'step_by_step' && (
                    <div className="space-y-3 text-on-surface">
                      {msg.stepByStep.map((step, i) => (
                        <div key={`${step.title}-${i}`} className="p-2.5 rounded-lg bg-surface-container-low">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="w-5 h-5 rounded-full bg-primary-container text-on-primary flex items-center justify-center text-[11px] font-bold tabular-nums">
                              {i + 1}
                            </span>
                            <h4 className="text-[1rem] text-primary font-bold">{step.title}</h4>
                          </div>
                          <p className="text-[0.95rem] text-on-surface pl-7 leading-relaxed">
                            {step.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {displayMode === 'with_example' && (
                    <div className="p-3.5 rounded-xl bg-surface-container-low text-on-surface space-y-2">
                      <div className="flex items-center gap-2 text-primary font-bold text-[15px]">
                        <span className="material-symbols-outlined text-secondary text-[20px]">
                          code_blocks
                        </span>
                        <span>Course-Grounded Example</span>
                      </div>
                      <p className="text-[0.95rem] leading-relaxed text-on-surface">
                        {msg.withExample}
                      </p>
                    </div>
                  )}

                  {displayMode === 'simpler' && (
                    <div className="p-3.5 rounded-xl bg-secondary-container/25 text-on-surface space-y-2">
                      <div className="flex items-center gap-2 text-secondary font-bold text-[15px]">
                        <span className="material-symbols-outlined text-[20px]">psychology</span>
                        <span>Plain-Language Explanation</span>
                      </div>
                      <p className="text-[0.95rem] leading-relaxed text-on-surface">{msg.simpler}</p>
                    </div>
                  )}

                  {/* Grounded Citations Row */}
                  <div className="flex flex-col gap-1.5 pt-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] text-on-surface-variant font-semibold uppercase tracking-wider">
                        Sources Cited
                      </span>
                      {msg.status === 'low_confidence' && (
                        <span className="px-2 py-0.5 rounded-full bg-error-container text-on-error-container text-[11px] font-bold flex items-center gap-1">
                          <span className="material-symbols-outlined text-[13px]">
                            priority_high
                          </span>
                          Verify Source
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {msg.citations.map((cit, cIdx) => {
                        const citKey = `${msg.id}-${cit.id}-${cIdx}`;
                        const isLowPrimary = msg.status === 'low_confidence' && cit.briefMention;
                        return (
                          <button
                            key={citKey}
                            type="button"
                            onClick={() =>
                              setExpandedCitationId((prev) => (prev === citKey ? null : citKey))
                            }
                            className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg text-[13px] transition-colors cursor-pointer ${
                              isLowPrimary
                                ? 'bg-surface-container text-on-surface font-semibold border-2 border-error hover:bg-surface-container-high'
                                : 'bg-surface-container text-secondary font-semibold hover:bg-surface-container-high'
                            }`}
                          >
                            <span
                              className={`material-symbols-outlined text-[18px] ${
                                isLowPrimary ? 'text-error' : ''
                              }`}
                            >
                              {cit.uploadedDocId ? 'upload_file' : cIdx === 0 ? 'menu_book' : 'slideshow'}
                            </span>
                            <span>{cit.label}</span>
                            <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                              open_in_new
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {msg.citations.map((cit, cIdx) => {
                      const citKey = `${msg.id}-${cit.id}-${cIdx}`;
                      if (expandedCitationId !== citKey) return null;
                      return (
                        <div
                          key={`${citKey}-box`}
                          className="mt-2 p-3 rounded-xl bg-surface-container-high text-on-surface"
                        >
                          <div className="flex items-center justify-between mb-1.5 gap-2">
                            <span className="text-[13px] font-bold text-primary flex items-center gap-1">
                              <span
                                className={`material-symbols-outlined text-[16px] ${
                                  msg.status === 'low_confidence' ? 'text-error' : 'text-secondary'
                                }`}
                              >
                                {msg.status === 'low_confidence' ? 'warning' : 'article'}
                              </span>
                              {cit.excerptTitle}
                            </span>
                            <button
                              type="button"
                              aria-label="Close excerpt"
                              onClick={() => setExpandedCitationId(null)}
                              className="text-on-surface-variant hover:text-on-surface cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[18px]">close</span>
                            </button>
                          </div>
                          <p className="text-[0.875rem] text-on-surface-variant italic">
                            {cit.excerpt}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              if (cit.uploadedDocId) {
                                onOpenUploadedDoc(cit.uploadedDocId);
                              } else {
                                onOpenSlide(cit.slideNumber ?? (cit.id === 'slide15' ? 15 : 14));
                              }
                            }}
                            className="mt-2 inline-flex items-center gap-1 text-[13px] font-bold text-primary hover:text-secondary cursor-pointer"
                          >
                            <span>
                              {cit.uploadedDocId
                                ? 'Open uploaded document in Source Viewer'
                                : 'Open slide in Source Viewer'}
                            </span>
                            <span className="material-symbols-outlined text-[16px]">
                              arrow_forward
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Why this is recommended */}
                  <div className="rounded-xl bg-surface-container-low p-3 flex items-start gap-2.5">
                    <div className="w-6 h-6 rounded-full bg-secondary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-secondary text-[16px]">
                        track_changes
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[13px] font-bold text-secondary">
                        Why this is recommended
                      </span>
                      <p className="text-[0.875rem] text-on-surface-variant">
                        {msg.diagnosticReason}
                      </p>
                    </div>
                  </div>

                  {/* Confidence Badge */}
                  {msg.status === 'low_confidence' ? (
                    <div className="rounded-xl bg-error-container/30 border border-error/20 p-3 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-error-container text-on-error-container text-[13px] font-bold tabular-nums">
                          <span className="material-symbols-outlined material-symbols-filled text-[17px] text-error">
                            warning
                          </span>
                          <span>Low confidence ({msg.confidenceScore}% match)</span>
                        </div>
                        <span className="text-[11px] text-on-surface-variant font-medium">
                          {activeCourse.code} Index
                        </span>
                      </div>
                      <p className="text-[0.85rem] text-on-surface-variant leading-relaxed">
                        {msg.lowConfidenceWarning ||
                          'Partial match only — open the source citation above to verify details.'}
                      </p>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container tabular-nums">
                        <span className="material-symbols-outlined material-symbols-filled text-[17px] text-secondary">
                          check_circle
                        </span>
                        <span className="text-[13px] font-bold">
                          High confidence ({msg.confidenceScore}% match)
                        </span>
                      </div>
                      <span className="text-[12px] text-on-surface-variant">
                        {activeCourse.code} Index
                      </span>
                    </div>
                  )}

                  {/* Feedback & Correction */}
                  <div className="pt-1 flex items-center justify-between gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateFeedback(msg.id, 'helpful')}
                      className={`flex-1 min-h-[44px] px-2 rounded-lg text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        msg.feedback === 'helpful'
                          ? 'bg-secondary-container text-on-secondary-container'
                          : 'bg-surface-container hover:bg-surface-container-high text-on-surface-variant'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">thumb_up</span>
                      <span>Helpful</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateFeedback(msg.id, 'not_helpful')}
                      className={`flex-1 min-h-[44px] px-2 rounded-lg text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        msg.feedback === 'not_helpful'
                          ? 'bg-surface-variant text-on-surface'
                          : 'bg-surface-container hover:bg-surface-container-high text-on-surface-variant'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">thumb_down</span>
                      <span>Not helpful</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateFeedback(msg.id, 'flagged')}
                      className={`flex-1 min-h-[44px] px-2 rounded-lg text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        msg.feedback === 'flagged'
                          ? 'bg-error-container text-on-error-container'
                          : 'bg-surface-container hover:bg-error-container text-on-surface-variant hover:text-on-error-container'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">flag</span>
                      <span>Flag / Correct</span>
                    </button>
                  </div>

                  {correctingMsgId === msg.id && (
                    <div className="rounded-xl bg-surface-container-low p-3 flex flex-col gap-2 border border-outline-variant/50">
                      <label className="text-[12px] font-bold text-primary">
                        Suggest a correction or missing slide reference:
                      </label>
                      <input
                        type="text"
                        value={correctionInput}
                        onChange={(e) => setCorrectionInput(e.target.value)}
                        placeholder="e.g. This rule is covered in our uploaded Personas appendix..."
                        className="h-10 px-3 rounded-lg bg-surface-container-lowest text-[13px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setCorrectingMsgId(null)}
                          className="h-8 px-3 rounded-lg text-xs font-semibold text-on-surface-variant cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSubmitCorrection(msg.id)}
                          className="h-8 px-3 rounded-lg bg-primary text-on-primary text-xs font-semibold cursor-pointer"
                        >
                          Save Correction
                        </button>
                      </div>
                    </div>
                  )}

                  {msg.correctionNote && (
                    <p className="text-[12px] text-secondary font-semibold px-1">
                      Correction logged: &ldquo;{msg.correctionNote}&rdquo;
                    </p>
                  )}
                </article>
              )}
            </div>
          </div>
        ))}

        {isSending && (
          <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex items-center gap-3">
            <span className="material-symbols-outlined text-secondary animate-spin">
              progress_activity
            </span>
            <span className="text-[14px] text-on-surface-variant font-medium">
              Searching {activeCourse.code} slides &amp; uploaded materials...
            </span>
          </div>
        )}

        {errorMessage && (
          <div className="rounded-xl bg-error-container text-on-error-container p-3 text-sm font-medium flex items-center justify-between gap-2">
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-xs font-bold underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Suggested Follow-ups */}
        <div className="flex flex-col gap-2 pt-1">
          <div className="flex items-center gap-1 px-1">
            <span className="material-symbols-outlined text-[16px] text-secondary">explore</span>
            <span className="text-[13px] font-bold text-on-surface-variant">
              Suggested Questions
            </span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {latestMessage.followUps.map((promptText, idx) => (
              <button
                key={promptText}
                type="button"
                onClick={() => handleSend(promptText)}
                className="flex-shrink-0 h-10 px-3.5 rounded-full bg-surface-container hover:bg-surface-container-high text-primary text-[13px] font-semibold shadow-sm transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px] text-secondary">
                  {idx === 0 ? 'quiz' : idx === 1 ? 'data_object' : 'bolt'}
                </span>
                <span>{promptText}</span>
              </button>
            ))}
          </div>
        </div>

        {feedbackNotice && (
          <div className="rounded-xl bg-secondary-container text-on-secondary-container px-3.5 py-2 text-[13px] font-semibold">
            {feedbackNotice}
          </div>
        )}

        {/* Prompt Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="bg-surface-container-lowest rounded-2xl p-2.5 shadow-md flex flex-col gap-2"
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenUpload}
              title="Add course notes, slides, or past questions"
              aria-label="Upload course material"
              className="w-11 h-11 rounded-xl bg-surface-container text-primary hover:bg-surface-container-high flex items-center justify-center flex-shrink-0 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">attach_file</span>
            </button>
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={`Ask about ${activeCourse.code} slides or uploaded files...`}
              className="flex-1 min-w-0 h-11 px-3 bg-surface-container rounded-xl text-[1rem] text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:bg-surface-container-lowest transition-all"
            />
            <button
              type="submit"
              disabled={isSending || !inputValue.trim()}
              aria-label="Send question"
              className="w-11 h-11 rounded-xl bg-primary text-on-primary flex items-center justify-center flex-shrink-0 shadow-sm hover:bg-primary-container active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">arrow_upward</span>
            </button>
          </div>
          <div className="flex items-center justify-between px-1.5 pt-0.5 text-on-surface-variant text-[11px]">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[13px] text-secondary">lock</span>
              Answers strictly cite course files &amp; slides
            </span>
            <button
              type="button"
              onClick={() => onNavigate('study_plan')}
              className="text-secondary font-semibold hover:underline cursor-pointer"
            >
              View 3-Day Plan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
