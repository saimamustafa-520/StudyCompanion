import React, { useState } from 'react';
import { SLIDES_DB } from '../data/courseData';
import type { ScreenId, UploadedMaterial } from '../types';

interface SourceViewerScreenProps {
  slideNumber: number;
  uploadedDoc?: UploadedMaterial | null;
  onChangeSlide: (slideNumber: number) => void;
  onClearUploadedDoc: () => void;
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  onFlagTopic: () => void;
}

const ORDERED_SLIDES = [13, 14, 15, 22];

export const SourceViewerScreen: React.FC<SourceViewerScreenProps> = ({
  slideNumber,
  uploadedDoc,
  onChangeSlide,
  onClearUploadedDoc,
  onBack,
  onFlagTopic,
}) => {
  const [zoomed, setZoomed] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [flagToastVisible, setFlagToastVisible] = useState(false);

  const slide = SLIDES_DB[slideNumber] ?? SLIDES_DB[14];
  const currentIndex = ORDERED_SLIDES.indexOf(slide.slideNumber);

  const handlePrev = () => {
    onClearUploadedDoc();
    const prevIdx = currentIndex > 0 ? currentIndex - 1 : ORDERED_SLIDES.length - 1;
    onChangeSlide(ORDERED_SLIDES[prevIdx]);
  };

  const handleNext = () => {
    onClearUploadedDoc();
    const nextIdx = currentIndex < ORDERED_SLIDES.length - 1 ? currentIndex + 1 : 0;
    onChangeSlide(ORDERED_SLIDES[nextIdx]);
  };

  const handleFlag = () => {
    onFlagTopic();
    setFlagToastVisible(true);
    setTimeout(() => setFlagToastVisible(false), 4000);
  };

  if (uploadedDoc) {
    return (
      <div className="flex flex-col w-full pb-6 space-y-4">
        <div className="flex items-center justify-between bg-surface-container-lowest p-3 rounded-xl shadow-sm">
          <div className="flex items-center space-x-3 min-w-0">
            <button
              type="button"
              aria-label="Return to previous view"
              onClick={onBack}
              className="w-11 h-11 flex items-center justify-center rounded-lg bg-surface-container hover:bg-surface-container-high text-primary transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">arrow_back</span>
            </button>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center space-x-1.5">
                <span className="material-symbols-outlined text-secondary text-[16px]">
                  upload_file
                </span>
                <h1 className="text-[1.0625rem] text-on-surface truncate font-bold">
                  {uploadedDoc.title}
                </h1>
              </div>
              <div className="flex items-center space-x-2 mt-0.5 text-[13px]">
                <span className="text-on-surface-variant">{uploadedDoc.fileName}</span>
                <span className="text-outline-variant">•</span>
                <span className="text-secondary font-semibold tabular-nums">
                  {uploadedDoc.chunkCount} indexed chunks
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClearUploadedDoc}
            className="h-9 px-3 rounded-lg bg-surface-container text-primary text-[12px] font-semibold hover:bg-surface-container-high cursor-pointer shrink-0"
          >
            View Lecture Slides
          </button>
        </div>

        <div className="bg-surface-container-lowest rounded-xl shadow-sm p-4 sm:p-5 space-y-4">
          <div className="border-b-2 border-primary pb-3 flex items-start justify-between gap-2">
            <div>
              <p className="text-[12px] text-secondary font-semibold uppercase tracking-wider">
                Uploaded {uploadedDoc.category.replace('_', ' ')} • {uploadedDoc.uploadedAt}
              </p>
              <h2 className="text-[1.25rem] text-primary font-bold mt-0.5">{uploadedDoc.title}</h2>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[12px] font-semibold shrink-0">
              Indexed Source
            </span>
          </div>

          <div className="p-3 rounded-lg bg-surface-container-low space-y-1">
            <span className="text-[12px] font-bold text-secondary uppercase tracking-wider">
              AI Summary &amp; Topics
            </span>
            <p className="text-[0.9rem] text-on-surface leading-relaxed">{uploadedDoc.summary}</p>
            <p className="text-[12px] text-on-surface-variant pt-1">
              Topics: {uploadedDoc.topics.join(' · ')}
            </p>
          </div>

          <div className="space-y-1.5">
            <span className="text-[12px] font-bold text-on-surface-variant uppercase tracking-wider">
              Extracted Document Content
            </span>
            <div className="p-3.5 rounded-xl bg-surface-container-low text-[0.875rem] text-on-surface leading-relaxed whitespace-pre-wrap max-h-[420px] overflow-y-auto">
              {uploadedDoc.extractedText}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="w-full min-h-[44px] px-4 py-3 rounded-xl bg-primary text-on-primary flex items-center justify-center space-x-2 text-[1rem] font-semibold hover:bg-primary-container transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          <span>Back</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full pb-6 space-y-4">
      {/* Document Breadcrumb & Inspector Header Bar */}
      <div className="flex items-center justify-between bg-surface-container-lowest p-3 rounded-xl shadow-sm">
        <div className="flex items-center space-x-3 min-w-0">
          <button
            type="button"
            aria-label="Return to previous view"
            onClick={onBack}
            className="w-11 h-11 flex items-center justify-center rounded-lg bg-surface-container hover:bg-surface-container-high text-primary transition-colors focus:outline-none cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px]">arrow_back</span>
          </button>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center space-x-1.5">
              <span className="material-symbols-outlined text-secondary text-[16px]">
                description
              </span>
              <h1 className="text-[1.0625rem] text-on-surface truncate font-bold">
                {slide.lectureTitle}
              </h1>
            </div>
            <div className="flex items-center space-x-2 mt-0.5 text-[13px]">
              <span className="text-on-surface-variant">{slide.professor}</span>
              <span className="text-outline-variant">•</span>
              <span className="text-secondary font-semibold tabular-nums">
                Slide {slide.slideNumber} of {slide.totalSlides}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-1.5">
          <button
            type="button"
            aria-label="Zoom in slide view"
            onClick={() => setZoomed((prev) => !prev)}
            className="w-11 h-11 flex items-center justify-center rounded-lg bg-surface-container-low text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">
              {zoomed ? 'zoom_out' : 'zoom_in'}
            </span>
          </button>
          <button
            type="button"
            aria-label="Toggle lecture notes"
            onClick={() => setNotesOpen((prev) => !prev)}
            className="w-11 h-11 flex items-center justify-center rounded-lg bg-surface-container-low text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">open_in_new</span>
          </button>
        </div>
      </div>

      {/* Slide Canvas Viewport with Page Stepper */}
      <div className="flex flex-col bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-3 py-2 bg-surface-container-low">
          <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[12px] font-semibold flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
            Cited Reference
          </span>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={handlePrev}
              className="w-8 h-8 flex items-center justify-center rounded bg-surface-container-lowest text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>
            <span className="text-[13px] text-on-surface font-semibold tabular-nums">
              {slide.slideNumber} / {slide.totalSlides}
            </span>
            <button
              type="button"
              aria-label="Next slide"
              onClick={handleNext}
              className="w-8 h-8 flex items-center justify-center rounded bg-surface-container-lowest text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>
          </div>
        </div>

        {/* Authentic University Slide Frame */}
        <div
          className={`p-4 sm:p-5 bg-surface-bright flex flex-col justify-between transition-transform duration-200 origin-top ${
            zoomed ? 'scale-[1.03]' : 'scale-100'
          }`}
        >
          {/* Slide Top Banner */}
          <div className="border-b-2 border-primary pb-3 mb-3">
            <div className="flex justify-between items-start gap-2">
              <div>
                <p className="text-[12px] text-secondary font-semibold uppercase tracking-wider">
                  {slide.unitLabel}
                </p>
                <h2 className="text-[1.375rem] text-primary font-bold mt-0.5">
                  {slide.slideHeading}
                </h2>
              </div>
              <span className="px-2 py-1 rounded bg-surface-container-high text-primary text-[12px] font-bold flex-shrink-0 tabular-nums">
                Slide {slide.slideNumber}
              </span>
            </div>
            <p className="text-[0.875rem] text-on-surface-variant mt-1">{slide.slideTopic}</p>
          </div>

          {/* Slide Main Content */}
          <div className="flex flex-col space-y-3.5 my-2">
            <div className="flex items-start space-x-2">
              <span className="text-primary mt-1 text-[8px]">•</span>
              <div className="flex-1">
                <span className="text-[14px] text-on-surface font-bold">
                  Primary Architectural Perspectives:
                </span>

                {/* Highlighted Quoted Excerpt */}
                <div className="relative mt-2 p-3 rounded-lg bg-secondary-container/35 shadow-sm">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-secondary text-on-secondary text-[12px] font-semibold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px]">format_quote</span>
                      {slide.quotedTitle}
                    </span>
                    <span className="text-[12px] text-on-secondary-container font-medium">
                      {slide.quotedLines}
                    </span>
                  </div>
                  <p className="text-[0.95rem] text-on-surface font-semibold leading-relaxed">
                    <mark className="bg-secondary-container text-on-secondary-container px-1 py-0.5 rounded">
                      {slide.quotedHighlightA}
                    </mark>
                    {slide.quotedMiddle}
                    <mark className="bg-secondary-container text-on-secondary-container px-1 py-0.5 rounded">
                      {slide.quotedHighlightB}
                    </mark>
                  </p>
                </div>
              </div>
            </div>

            {/* Visual Contrast Mini-Schema */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
              <div className="p-2.5 rounded-lg bg-surface-container-low flex flex-col">
                <div className="flex items-center space-x-1.5 text-secondary">
                  <span className="material-symbols-outlined text-[16px]">visibility_off</span>
                  <span className="text-[13px] font-bold">{slide.contrastLeftTitle}</span>
                </div>
                <p className="text-[0.875rem] text-on-surface-variant mt-1 leading-snug">
                  {slide.contrastLeftBody}
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-surface-container-high flex flex-col">
                <div className="flex items-center space-x-1.5 text-primary">
                  <span className="material-symbols-outlined text-[16px]">code</span>
                  <span className="text-[13px] font-bold">{slide.contrastRightTitle}</span>
                </div>
                <p className="text-[0.875rem] text-on-surface-variant mt-1 leading-snug">
                  {slide.contrastRightBody}
                </p>
              </div>
            </div>

            {slide.bullets.map((b) => (
              <div key={b.label} className="flex items-start space-x-2">
                <span className="text-primary mt-1 text-[8px]">•</span>
                <p className="text-[0.875rem] text-on-surface">
                  <span className="font-semibold">{b.label}</span> {b.text}
                </p>
              </div>
            ))}
          </div>

          {/* Slide Footer Bar */}
          <div className="flex justify-between items-center pt-3 mt-3 border-t border-surface-container-highest text-on-surface-variant text-[12px]">
            <span>CS304 Software Engineering © {slide.professor}</span>
            <span>Stanford Dept. of Computer Science</span>
          </div>
        </div>
      </div>

      {/* Grounding Verification & Context Card */}
      <div className="p-4 rounded-xl bg-surface-container-lowest shadow-sm flex flex-col space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-1.5">
            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-secondary-container text-on-secondary-container">
              <span className="material-symbols-outlined text-[14px]">check</span>
            </span>
            <span className="text-[13px] text-secondary font-bold">{slide.groundingMatch}</span>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-surface-container text-primary text-[12px] font-semibold">
            {slide.confidenceLabel}
          </span>
        </div>

        <div className="p-3 rounded-lg bg-surface-container-low flex flex-col space-y-1">
          <span className="text-[12px] text-on-surface-variant font-medium">
            Referenced by Query:
          </span>
          <p className="text-[0.875rem] text-on-surface font-semibold">
            &ldquo;{slide.referencedQuery}&rdquo;
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => setAudioPlaying((prev) => !prev)}
            className={`min-h-[44px] px-3 py-2 rounded-lg flex items-center justify-center space-x-2 transition-colors focus:outline-none cursor-pointer ${
              audioPlaying
                ? 'bg-secondary text-on-secondary'
                : 'bg-surface-container hover:bg-surface-container-high text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">
              {audioPlaying ? 'pause_circle' : 'graphic_eq'}
            </span>
            <span className="text-[13px] font-semibold">
              {audioPlaying ? `Playing ${slide.audioTimestamp}` : `Audio at ${slide.audioTimestamp}`}
            </span>
          </button>
          <button
            type="button"
            aria-expanded={notesOpen}
            onClick={() => setNotesOpen((prev) => !prev)}
            className={`min-h-[44px] px-3 py-2 rounded-lg flex items-center justify-center space-x-2 transition-colors focus:outline-none cursor-pointer ${
              notesOpen
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container hover:bg-surface-container-high text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">record_voice_over</span>
            <span className="text-[13px] font-semibold">Prof. Notes</span>
          </button>
        </div>

        {notesOpen && (
          <div className="p-3 rounded-lg bg-surface-bright border border-surface-container-high flex flex-col space-y-1.5">
            <div className="flex items-center space-x-1.5 text-secondary">
              <span className="material-symbols-outlined text-[16px]">notes</span>
              <span className="text-[13px] font-bold">
                {slide.professor}&apos; Lecture Transcript Note:
              </span>
            </div>
            <p className="text-[0.875rem] text-on-surface-variant leading-relaxed">
              {slide.profNotes}
            </p>
          </div>
        )}
      </div>

      {/* Textbook Reading Card */}
      <div className="p-3.5 rounded-xl bg-surface-container-lowest shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-primary-fixed flex items-center justify-center text-on-primary-fixed">
            <span className="material-symbols-outlined text-[20px]">menu_book</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[14px] text-on-surface font-semibold">
              {slide.textbookReading}
            </span>
            <span className="text-[13px] text-on-surface-variant">
              Aligned syllabus textbook reading
            </span>
          </div>
        </div>
        <span className="material-symbols-outlined text-outline text-[20px]">chevron_right</span>
      </div>

      {/* Action Controls */}
      <div className="flex flex-col space-y-2 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="w-full min-h-[44px] px-4 py-3 rounded-xl bg-primary text-on-primary flex items-center justify-center space-x-2 text-[1rem] font-semibold hover:bg-primary-container transition-all active:scale-[0.99] shadow-sm cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">chat</span>
          <span>Back to Answer</span>
        </button>

        <button
          type="button"
          onClick={handleFlag}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-error-container hover:text-on-error-container flex items-center justify-center space-x-2 text-[14px] font-semibold transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">flag</span>
          <span>Flag Citation as Irrelevant or Inaccurate</span>
        </button>
      </div>

      {/* Flag Confirmation Toast */}
      {flagToastVisible && (
        <div className="fixed bottom-20 inset-x-4 max-w-2xl mx-auto z-50 p-4 rounded-xl bg-inverse-surface text-inverse-on-surface shadow-xl flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="material-symbols-outlined text-secondary-fixed text-[20px]">
              check_circle
            </span>
            <span className="text-[14px] font-medium">
              Feedback logged. Citation submitted for course review.
            </span>
          </div>
          <button
            type="button"
            aria-label="Close notification"
            onClick={() => setFlagToastVisible(false)}
            className="p-1 text-inverse-on-surface/80 hover:text-inverse-on-surface"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      )}
    </div>
  );
};
