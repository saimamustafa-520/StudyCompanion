export type ScreenId =
  | 'signin'
  | 'course_setup'
  | 'welcome'
  | 'home'
  | 'chat'
  | 'source_viewer'
  | 'quiz'
  | 'quiz_results'
  | 'revision_materials'
  | 'study_plan'
  | 'progress'
  | 'teacher_view';

export type MainTabId = 'home' | 'chat' | 'quiz' | 'plan' | 'progress';

export type MaterialCategory = 'notes' | 'slides' | 'past_questions' | 'syllabus';

export interface UploadedMaterial {
  id: string;
  courseId: string;
  title: string;
  fileName: string;
  category: MaterialCategory;
  mimeType: string;
  sizeBytes: number;
  extractedText: string;
  summary: string;
  topics: string[];
  uploadedAt: string;
  chunkCount: number;
}

export interface FeedbackLogEntry {
  id: string;
  targetType: 'chat' | 'recommendation' | 'citation';
  targetTitle: string;
  questionOrTopic: string;
  rating: 'helpful' | 'not_helpful' | 'flagged';
  correctionText?: string;
  timestamp: string;
}

export interface CourseInfo {
  id: string;
  code: string;
  title: string;
  professor: string;
  term: string;
  examDate: string; // ISO YYYY-MM-DD
  examLabel: string;
  modulesCount: number;
  decksCount: number;
  examsCount: number;
  subtitle: string;
}

export interface TopicMastery {
  id: string;
  name: string;
  score: number;
  status: 'Weak' | 'Moderate' | 'Strong';
  weakReason: string;
  recommendedReason: string;
  sourceLabel: string;
  slideNumber: number;
  practiceRemaining: number;
  icon: string;
  meta: string;
}

export interface ChatStep {
  title: string;
  body: string;
}

export interface ChatCitation {
  id: string;
  label: string;
  excerptTitle: string;
  excerpt: string;
  briefMention?: boolean;
  slideNumber?: number;
  uploadedDocId?: string;
}

export type ChatConfidenceStatus = 'high_confidence' | 'low_confidence' | 'not_found';

export interface ChatMessagePair {
  id: string;
  userQuestion: string;
  timestamp: string;
  status: ChatConfidenceStatus;
  confidenceScore: number;
  retrievalMode?: 'gemini' | 'local';
  stepByStep: ChatStep[];
  withExample: string;
  simpler: string;
  citations: ChatCitation[];
  diagnosticReason: string;
  lowConfidenceWarning?: string;
  nearestTopics?: string[];
  followUps: string[];
  feedback?: 'helpful' | 'not_helpful' | 'flagged' | null;
  correctionNote?: string;
}

export interface SlidePage {
  slideNumber: number;
  totalSlides: number;
  lectureTitle: string;
  professor: string;
  unitLabel: string;
  slideHeading: string;
  slideTopic: string;
  quotedTitle: string;
  quotedLines: string;
  quotedHighlightA: string;
  quotedMiddle: string;
  quotedHighlightB: string;
  contrastLeftTitle: string;
  contrastLeftBody: string;
  contrastRightTitle: string;
  contrastRightBody: string;
  bullets: { label: string; text: string }[];
  groundingMatch: string;
  confidenceLabel: string;
  referencedQuery: string;
  audioTimestamp: string;
  profNotes: string;
  textbookReading: string;
}

export interface QuizQuestion {
  id: string;
  topic: string;
  tag: string;
  prompt: string;
  options: { letter: string; text: string }[];
  correctIndex: number;
  explanation: string;
  citationLabel: string;
  slideNumber: number;
}

export interface RevisionItem {
  id: string;
  rank: number;
  sequenceStep?: number;
  isTopRecommended?: boolean;
  badgeText?: string;
  typeMeta: string;
  icon: string;
  title: string;
  sourceLabel: string;
  sourceIcon: string;
  durationLabel: string;
  durationIcon: string;
  rationaleTitle?: string;
  rationaleIcon?: string;
  rationaleText: string;
  primaryButtonLabel: string;
  secondaryButtonLabel?: string;
  isOutsideResource?: boolean;
  reviewed: boolean;
  reviewedDate?: string;
  slideNumber: number;
  uploadedDocId?: string;
}

export interface StudyTask {
  id: string;
  day: 1 | 2 | 3;
  durationMins: number;
  title: string;
  sourceLabel: string;
  sourceIcon: string;
  rationale: string;
  completed: boolean;
  slideNumber: number;
  uploadedDocId?: string;
}

export interface QuizHistoryEntry {
  id: string;
  title: string;
  date: string;
  scoreText: string;
  percentage: number;
  tone: 'secondary' | 'primary' | 'tertiary';
}
