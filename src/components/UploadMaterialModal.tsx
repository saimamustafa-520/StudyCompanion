import React, { useState, useRef } from 'react';
import type { CourseInfo, MaterialCategory, UploadedMaterial } from '../types';

interface UploadMaterialModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeCourse: CourseInfo;
  materials: UploadedMaterial[];
  onMaterialUploaded: (material: UploadedMaterial) => void;
  onDeleteMaterial: (id: string) => void;
  onInspectMaterial: (materialId: string) => void;
}

const CATEGORY_OPTIONS: { id: MaterialCategory; label: string; icon: string }[] = [
  { id: 'notes', label: 'Lecture Notes', icon: 'description' },
  { id: 'slides', label: 'Lecture Slides', icon: 'co_present' },
  { id: 'past_questions', label: 'Past Questions', icon: 'quiz' },
  { id: 'syllabus', label: 'Syllabus', icon: 'fact_check' },
];

async function parseApiJson(res: Response) {
  const raw = await res.text();
  try {
    return JSON.parse(raw);
  } catch {
    if (raw.trim().toLowerCase().startsWith('<!doctype') || raw.trim().startsWith('<html')) {
      throw new Error(
        `Server returned an HTML page (HTTP ${res.status}) instead of JSON. If you are viewing the Shared URL, make sure the full-stack server is running or the file is under 30MB.`
      );
    }
    throw new Error(`Unexpected response from server (HTTP ${res.status}).`);
  }
}

export const UploadMaterialModal: React.FC<UploadMaterialModalProps> = ({
  isOpen,
  onClose,
  activeCourse,
  materials,
  onMaterialUploaded,
  onDeleteMaterial,
  onInspectMaterial,
}) => {
  const [inputMode, setInputMode] = useState<'file' | 'paste'>('file');
  const [category, setCategory] = useState<MaterialCategory>('notes');
  const [customTitle, setCustomTitle] = useState('');
  const [pastedText, setPastedText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const uploadSingleFile = async (file: File, multiFile: boolean) => {
    if (file.size > 30 * 1024 * 1024) {
      throw new Error(`"${file.name}" exceeds the 30MB upload limit.`);
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('courseId', activeCourse.id);
    formData.append('category', category);
    formData.append(
      'title',
      !multiFile && customTitle.trim() ? customTitle.trim() : file.name.replace(/\.[^.]+$/, '')
    );

    const res = await fetch('/api/materials', {
      method: 'POST',
      body: formData,
    });

    const data = await parseApiJson(res);
    if (!res.ok) {
      throw new Error(data.error || `Failed to upload "${file.name}".`);
    }
    return data.material as UploadedMaterial;
  };

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setIsUploading(true);

    const files = Array.from(fileList);
    let uploadedCount = 0;
    const errors: string[] = [];

    for (const f of files) {
      try {
        const mat = await uploadSingleFile(f, files.length > 1);
        onMaterialUploaded(mat);
        uploadedCount += 1;
      } catch (err: unknown) {
        errors.push(err instanceof Error ? err.message : `Failed to upload "${f.name}".`);
      }
    }

    if (uploadedCount > 0) {
      setCustomTitle('');
      setStatusMessage(
        `Indexed ${uploadedCount} ${uploadedCount === 1 ? 'file' : 'files'} into ${activeCourse.code} retrieval corpus.`
      );
    }
    if (errors.length > 0) {
      setErrorMessage(errors.join(' '));
    }

    setIsUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handlePasteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pastedText.trim() || isUploading) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setIsUploading(true);

    try {
      const title = customTitle.trim() || `${activeCourse.code} Pasted ${category.replace('_', ' ')}`;
      const res = await fetch('/api/materials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: activeCourse.id,
          title,
          fileName: `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`,
          category,
          mimeType: 'text/plain',
          sizeBytes: pastedText.length,
          textContent: pastedText.trim(),
        }),
      });
      const data = await parseApiJson(res);
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save pasted notes.');
      }
      onMaterialUploaded(data.material as UploadedMaterial);
      setCustomTitle('');
      setPastedText('');
      setStatusMessage(`Indexed "${title}" into ${activeCourse.code} retrieval corpus.`);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save pasted notes.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/materials/${id}`, { method: 'DELETE' });
      onDeleteMaterial(id);
    } catch {
      onDeleteMaterial(id);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-on-surface/40 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="w-full max-w-xl max-h-[90vh] bg-surface-container-lowest rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-surface-container-low flex items-center justify-between gap-3 border-b border-surface-container-high">
          <div className="min-w-0">
            <h2 id="upload-modal-title" className="text-[1.125rem] font-bold text-primary truncate">
              Upload Course Materials
            </h2>
            <p className="text-[13px] text-on-surface-variant truncate">
              Add notes, slides, or past questions for {activeCourse.code} ({activeCourse.title})
            </p>
          </div>
          <button
            type="button"
            aria-label="Close upload dialog"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Category Picker */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[12px] font-bold text-on-surface-variant uppercase tracking-wider">
              1. Material Type
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CATEGORY_OPTIONS.map((opt) => {
                const active = category === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCategory(opt.id)}
                    className={`min-h-[42px] px-2.5 py-2 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      active
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">{opt.icon}</span>
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Source Mode Switcher */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-surface-container-high">
            <button
              type="button"
              onClick={() => setInputMode('file')}
              className={`min-h-[40px] rounded-lg text-[13px] font-semibold transition-all cursor-pointer ${
                inputMode === 'file'
                  ? 'bg-surface-container-lowest text-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Upload Files
            </button>
            <button
              type="button"
              onClick={() => setInputMode('paste')}
              className={`min-h-[40px] rounded-lg text-[13px] font-semibold transition-all cursor-pointer ${
                inputMode === 'paste'
                  ? 'bg-surface-container-lowest text-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Paste Notes / Questions
            </button>
          </div>

          {/* Optional Custom Title */}
          <div className="flex flex-col gap-1">
            <label htmlFor="mat-title-input" className="text-[13px] font-semibold text-on-surface">
              Title (optional)
            </label>
            <input
              id="mat-title-input"
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="e.g. Lecture 10 Notes or 2024 Midterm Practice"
              className="h-11 px-3.5 rounded-xl bg-surface-container-low text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {inputMode === 'file' ? (
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFilesSelected(e.dataTransfer.files);
              }}
              className={`p-6 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center text-center gap-2 cursor-pointer transition-colors ${
                isDragging
                  ? 'border-secondary bg-secondary-container/30'
                  : 'border-outline-variant bg-surface-container-low hover:bg-surface-container'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.docx,.pptx,.odt,.odp,.txt,.md,.csv,.json,.rtf,.tex,.html,.png,.jpg,.jpeg,.webp"
                className="sr-only"
                onChange={(e) => handleFilesSelected(e.target.files)}
              />
              <div className="w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
                <span
                  className={`material-symbols-outlined text-[24px] ${
                    isUploading ? 'animate-spin' : ''
                  }`}
                >
                  {isUploading ? 'progress_activity' : 'cloud_upload'}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[15px] font-bold text-primary">
                  {isUploading ? 'Extracting & indexing content...' : 'Choose files or drag & drop'}
                </span>
                <span className="text-[13px] text-on-surface-variant">
                  Supports PDF, DOCX, PPTX, ODT/ODP, TXT, MD, CSV, JSON, RTF, TEX, images (up to
                  30MB)
                </span>
              </div>
            </label>
          ) : (
            <form onSubmit={handlePasteSubmit} className="flex flex-col gap-2.5">
              <textarea
                rows={5}
                required
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Paste lecture notes, slide summaries, or past exam questions here..."
                className="w-full p-3.5 rounded-xl bg-surface-container-low text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                type="submit"
                disabled={isUploading || !pastedText.trim()}
                className="min-h-[44px] px-4 rounded-xl bg-primary text-on-primary text-sm font-semibold flex items-center justify-center gap-2 hover:bg-primary-container disabled:opacity-50 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {isUploading ? 'progress_activity' : 'library_add'}
                </span>
                <span>{isUploading ? 'Indexing...' : 'Index Pasted Material'}</span>
              </button>
            </form>
          )}

          {statusMessage && (
            <div className="rounded-xl bg-secondary-container text-on-secondary-container px-3.5 py-2.5 text-[13px] font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
              <span>{statusMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="rounded-xl bg-error-container text-on-error-container px-3.5 py-2.5 text-[13px] font-semibold flex items-start gap-2">
              <span className="material-symbols-outlined text-[18px] mt-0.5 shrink-0">error</span>
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Uploaded Materials List */}
          <div className="flex flex-col gap-2 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-bold text-on-surface-variant uppercase tracking-wider">
                Uploaded for {activeCourse.code} ({materials.length})
              </span>
            </div>

            {materials.length === 0 ? (
              <p className="text-[13px] text-on-surface-variant bg-surface-container-low rounded-xl p-3.5">
                No custom files uploaded yet. Upload lecture notes, slides, or past questions above
                to ground Q&amp;A answers and generate explainable recommendations.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {materials.map((mat) => (
                  <div
                    key={mat.id}
                    className="rounded-xl bg-surface-container-low p-3 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[14px] font-bold text-primary truncate">
                          {mat.title}
                        </span>
                        <span className="text-[12px] text-secondary font-semibold">
                          • {mat.category.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-[12px] text-on-surface-variant mt-0.5 line-clamp-2">
                        {mat.summary}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-outline tabular-nums">
                        <span>{mat.fileName}</span>
                        <span>•</span>
                        <span>{mat.chunkCount} indexed chunks</span>
                        <span>•</span>
                        <span>{mat.uploadedAt}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onInspectMaterial(mat.id);
                        }}
                        className="h-9 px-2.5 rounded-lg bg-surface-container-lowest text-primary text-[12px] font-semibold hover:bg-surface-container-high cursor-pointer"
                      >
                        Inspect
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${mat.title}`}
                        onClick={() => handleDelete(mat.id)}
                        className="w-9 h-9 rounded-lg text-outline hover:text-error hover:bg-error-container/40 flex items-center justify-center cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
