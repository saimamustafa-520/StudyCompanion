import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';
import multer from 'multer';
import { extractText } from 'unpdf';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolvePort(): number {
  const portFlagIndex = process.argv.indexOf('--port');
  if (portFlagIndex !== -1 && process.argv[portFlagIndex + 1]) {
    const cliPort = Number(process.argv[portFlagIndex + 1]);
    if (Number.isFinite(cliPort) && cliPort > 0) return cliPort;
  }
  const envPort = Number(process.env.PORT);
  if (Number.isFinite(envPort) && envPort > 0) return envPort;
  return 3000;
}

const PORT = resolvePort();
const isProd = process.env.NODE_ENV === 'production';
const STORE_PATH = '/tmp/studycompanion-store.json';

type MaterialCategory = 'notes' | 'slides' | 'past_questions' | 'syllabus';

interface CourseConfig {
  id: string;
  code: string;
  title: string;
  professor: string;
  term: string;
  examDate: string; // YYYY-MM-DD
  examLabel: string;
}

interface UploadedMaterial {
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

interface FeedbackLogEntry {
  id: string;
  targetType: 'chat' | 'recommendation' | 'citation';
  targetTitle: string;
  questionOrTopic: string;
  rating: 'helpful' | 'not_helpful' | 'flagged';
  correctionText?: string;
  timestamp: string;
}

interface PersistedStore {
  course: CourseConfig;
  materials: UploadedMaterial[];
  feedbackLogs: FeedbackLogEntry[];
}

function getDefaultExamIso(): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + 4);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDefaultCourse(): CourseConfig {
  const now = new Date();
  const month = now.getMonth();
  const termName =
    month >= 8 ? `Fall ${now.getFullYear()}` : month >= 4 ? `Summer ${now.getFullYear()}` : `Spring ${now.getFullYear()}`;
  return {
    id: 'course-1',
    code: 'CS304',
    title: 'Software Engineering',
    professor: 'Prof. Reynolds',
    term: termName,
    examDate: getDefaultExamIso(),
    examLabel: 'Midterm Exam',
  };
}

function loadStore(): PersistedStore {
  const defaultCourse = getDefaultCourse();
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      const loadedCourse: CourseConfig =
        parsed.course && typeof parsed.course.title === 'string'
          ? {
              ...defaultCourse,
              ...parsed.course,
              id: 'course-1',
            }
          : defaultCourse;
      const normalizedMaterials: UploadedMaterial[] = Array.isArray(parsed.materials)
        ? parsed.materials.map((m: UploadedMaterial) => ({ ...m, courseId: 'course-1' }))
        : [];
      return {
        course: loadedCourse,
        materials: normalizedMaterials,
        feedbackLogs: Array.isArray(parsed.feedbackLogs) ? parsed.feedbackLogs : [],
      };
    }
  } catch (err) {
    console.warn('Could not read persisted store, starting fresh:', err);
  }
  return { course: defaultCourse, materials: [], feedbackLogs: [] };
}

function saveStore(store: PersistedStore) {
  try {
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not write persisted store:', err);
  }
}

const store = loadStore();

interface BuiltInPassage {
  id: string;
  label: string;
  excerptTitle: string;
  slideNumber: number;
  topic: string;
  text: string;
}

const BUILTIN_PASSAGES: BuiltInPassage[] = [
  {
    id: 'slide13',
    label: 'Lecture 7 – Testing, Slide 13',
    excerptTitle: 'Equivalence Class Partitioning (ECP)',
    slideNumber: 13,
    topic: 'Software Testing',
    text: 'Equivalence Class Partitioning divides the input domain into valid and invalid partitions where the system should behave identically. Engineers select one representative test value per partition to avoid redundant checks and pair ECP with Boundary Value Analysis.',
  },
  {
    id: 'slide14',
    label: 'Lecture 7 – Testing, Slide 14',
    excerptTitle: 'Black-Box vs White-Box Testing',
    slideNumber: 14,
    topic: 'Software Testing',
    text: 'Black-box testing (specification-based) analyzes system functionality without inspecting internal source code logic or implementation details, deriving tests from requirements, pre-conditions, and expected post-conditions. White-box testing (logic-based) directly inspects internal source code, control flow paths, and branch conditions using Control Flow Graphs, Statement/Branch Coverage, and Cyclomatic Complexity.',
  },
  {
    id: 'slide15',
    label: 'Lecture 7 – Testing, Slide 15',
    excerptTitle: 'Boundary Value Analysis (BVA) & Testing Hierarchy',
    slideNumber: 15,
    topic: 'Software Testing',
    text: 'Boundary Value Analysis (BVA) targets input domain edges where off-by-one defects cluster: test min-1, min, min+1, nominal, max-1, max, and max+1 (for example, days 1 to 31 tests 0, 1, 2, 30, 31, 32). The Testing Hierarchy progresses from Unit Testing to Integration Testing, System Testing, and Acceptance Testing.',
  },
  {
    id: 'slide22',
    label: 'Lecture 7 – Testing, Slide 22',
    excerptTitle: 'Cyclomatic Complexity & Control Flow',
    slideNumber: 22,
    topic: 'Software Testing',
    text: 'Cyclomatic Complexity V(G) measures the number of linearly independent paths through a program Control Flow Graph, computed as V(G) = E - N + 2P or P + 1 for binary predicate nodes (each if, while, for, or case decision adds +1). It gives the minimum test suite size for branch coverage.',
  },
  {
    id: 'lec3',
    label: 'Lecture 3 – Agile & Scrum, Slide 11',
    excerptTitle: 'Agile, Scrum & Story Points',
    slideNumber: 13,
    topic: 'Agile & Scrum',
    text: 'Scrum defines three roles (Product Owner, Scrum Master, Development Team), artifacts (Product Backlog, Sprint Backlog, Increment), and ceremonies (Sprint Planning, 15-minute Daily Standup, Sprint Review, Sprint Retrospective). Story points measure relative complexity and effort rather than raw hours, and team velocity tracks completed story points per sprint.',
  },
  {
    id: 'lec5',
    label: 'Lecture 5 – UML Modeling, Slide 5–18',
    excerptTitle: 'UML Class & Sequence Diagrams',
    slideNumber: 14,
    topic: 'UML Diagrams',
    text: 'In UML Class Diagrams, Aggregation (hollow diamond) allows child objects an independent lifecycle, whereas Composition (filled diamond) enforces strong ownership where destroying the parent destroys parts. Sequence Diagrams model object interactions over time using vertical dashed lifelines, execution activation bars, solid filled synchronous calls, open-arrow asynchronous calls, and dashed return arrows.',
  },
  {
    id: 'lec9',
    label: 'Lecture 9 – Design Patterns, Slide 8',
    excerptTitle: 'Observer, Strategy & Adapter Patterns',
    slideNumber: 15,
    topic: 'Design Patterns',
    text: 'The Observer pattern defines a one-to-many dependency so dependent listeners are notified automatically when subject state changes. Strategy encapsulates interchangeable algorithms at runtime, and Adapter bridges incompatible interfaces.',
  },
  {
    id: 'lec1',
    label: 'Lecture 1 – Requirements, Slide 4–15',
    excerptTitle: 'Functional vs Non-Functional Requirements',
    slideNumber: 13,
    topic: 'Requirements Engineering',
    text: 'Functional requirements describe specific system behaviors and services, while Non-Functional Requirements (NFRs) constrain quality attributes such as performance, security, reliability, and usability. Requirements validation checks consistency, completeness, and testability.',
  },
];

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function stripXmlTags(xml: string): string {
  return xml
    .replace(/<\/(w:p|a:p|text:p|text:h|p|tr|li|div|br)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}

function stripRtf(rtf: string): string {
  return rtf
    .replace(/\\par[d]?/g, '\n')
    .replace(/\{\\\*?[^{}]*\}/g, ' ')
    .replace(/\\[a-z]+-?\d* ?/gi, '')
    .replace(/[{}]/g, '')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}

async function extractTextFromZipBuffer(buffer: Buffer, ext: string): Promise<string> {
  const zip = await JSZip.loadAsync(buffer);
  const chunks: string[] = [];

  if (ext === 'docx') {
    const docFile = zip.file('word/document.xml');
    if (docFile) {
      const xml = await docFile.async('string');
      chunks.push(stripXmlTags(xml));
    }
  } else if (ext === 'pptx') {
    const slideNames = Object.keys(zip.files)
      .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
      .sort((a, b) => {
        const na = Number(a.match(/slide(\d+)\.xml/i)?.[1] ?? 0);
        const nb = Number(b.match(/slide(\d+)\.xml/i)?.[1] ?? 0);
        return na - nb;
      });

    for (const slideName of slideNames) {
      const xml = await zip.file(slideName)?.async('string');
      if (xml) {
        const slideNum = slideName.match(/slide(\d+)\.xml/i)?.[1] ?? '?';
        const text = stripXmlTags(xml);
        if (text) {
          chunks.push(`[Slide ${slideNum}]\n${text}`);
        }
      }
    }
  } else if (ext === 'odt' || ext === 'odp') {
    const contentFile = zip.file('content.xml');
    if (contentFile) {
      const xml = await contentFile.async('string');
      chunks.push(stripXmlTags(xml));
    }
  }

  return chunks.join('\n\n').trim();
}

async function extractTextFromPdfBuffer(buffer: Buffer): Promise<string> {
  const result = await extractText(new Uint8Array(buffer), { mergePages: false });
  if (Array.isArray(result.text)) {
    return result.text
      .map((pageText, idx) => {
        const clean = (pageText || '').trim();
        return clean ? `[Page ${idx + 1}]\n${clean}` : '';
      })
      .filter(Boolean)
      .join('\n\n')
      .trim();
  }
  return String(result.text || '').trim();
}

function chunkText(text: string, maxChunkLen = 650): string[] {
  const paragraphs = text
    .split(/\n{2,}|\r\n\r\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = '';

  for (const para of paragraphs) {
    if (current.length + para.length + 1 <= maxChunkLen) {
      current = current ? `${current}\n${para}` : para;
    } else {
      if (current) chunks.push(current);
      if (para.length <= maxChunkLen) {
        current = para;
      } else {
        for (let i = 0; i < para.length; i += maxChunkLen) {
          chunks.push(para.slice(i, i + maxChunkLen));
        }
        current = '';
      }
    }
  }
  if (current) chunks.push(current);
  return chunks.length > 0 ? chunks : [text.slice(0, maxChunkLen)];
}

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'what',
  'how',
  'why',
  'when',
  'where',
  'which',
  'from',
  'into',
  'that',
  'this',
  'these',
  'those',
  'are',
  'was',
  'were',
  'can',
  'you',
  'explain',
  'tell',
  'about',
  'between',
  'does',
  'difference',
  'give',
  'show',
  'your',
  'course',
  'notes',
  'slides',
]);

function tokenizeQuery(query: string): string[] {
  return query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function scorePassage(tokens: string[], rawQuery: string, haystack: string): number {
  if (tokens.length === 0) return 0;
  const hay = haystack.toLowerCase();
  let matched = 0;
  let weighted = 0;

  for (const tok of tokens) {
    if (hay.includes(tok)) {
      matched += 1;
      const occurrences = hay.split(tok).length - 1;
      weighted += 1 + Math.min(2, (occurrences - 1) * 0.35);
    }
  }

  const normalizedQuery = rawQuery.toLowerCase().trim();
  if (normalizedQuery.length > 5 && hay.includes(normalizedQuery)) {
    weighted += 3;
  }

  const coverage = matched / tokens.length;
  return weighted * (0.5 + coverage);
}

function splitSentences(text: string): string[] {
  return text
    .replace(/\[(Page|Slide)\s+\d+\]/gi, ' ')
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);
}

function buildLocalChatResponse(
  question: string,
  course: CourseConfig,
  materials: UploadedMaterial[]
) {
  const tokens = tokenizeQuery(question);

  type CandidatePassage = {
    sourceType: 'uploaded' | 'builtin';
    id: string;
    label: string;
    excerptTitle: string;
    text: string;
    score: number;
    uploadedDocId?: string;
    slideNumber?: number;
    topic?: string;
  };

  const candidates: CandidatePassage[] = [];

  for (const mat of materials) {
    const chunks = chunkText(mat.extractedText, 750);
    chunks.forEach((ch, idx) => {
      const score = scorePassage(
        tokens,
        question,
        `${mat.title} ${mat.topics.join(' ')} ${ch}`
      );
      // Slight priority boost for user-uploaded materials when tokens match
      const boosted = score > 0 ? score * 1.25 : 0;
      candidates.push({
        sourceType: 'uploaded',
        id: `${mat.id}-chunk-${idx}`,
        label: `${mat.title} (${mat.fileName})`,
        excerptTitle: `Uploaded ${mat.category.replace('_', ' ')} • Section ${idx + 1}`,
        text: ch,
        score: boosted,
        uploadedDocId: mat.id,
        topic: mat.topics[0] || mat.title,
      });
    });
  }

  for (const p of BUILTIN_PASSAGES) {
    const score = scorePassage(tokens, question, `${p.topic} ${p.excerptTitle} ${p.text}`);
    candidates.push({
      sourceType: 'builtin',
      id: p.id,
      label: p.label,
      excerptTitle: p.excerptTitle,
      text: p.text,
      score,
      slideNumber: p.slideNumber,
      topic: p.topic,
    });
  }

  candidates.sort((a, b) => b.score - a.score);
  const top = candidates.filter((c) => c.score > 0).slice(0, 3);

  const availableTopics = Array.from(
    new Set([
      ...materials.flatMap((m) => [m.title, ...m.topics]),
      'Software Testing',
      'UML Diagrams',
      'Agile & Scrum',
      'Design Patterns',
    ])
  ).slice(0, 4);

  if (top.length === 0 || top[0].score < 0.75) {
    return {
      status: 'not_found',
      confidenceScore: 0,
      retrievalMode: 'local',
      stepByStep: [],
      withExample: '',
      simpler: '',
      citations: [],
      diagnosticReason: '',
      nearestTopics: availableTopics.slice(0, 3),
      followUps: availableTopics.slice(0, 3).map((t) => `Explain ${t}`),
    };
  }

  const best = top[0];
  const isLow = best.score < 1.65;
  const confidenceScore = isLow
    ? Math.min(64, Math.max(46, Math.round(42 + best.score * 12)))
    : Math.min(97, Math.max(78, Math.round(70 + best.score * 6)));

  const matchedSentences = top.flatMap((item) => splitSentences(item.text));
  const uniqueSentences = Array.from(new Set(matchedSentences)).slice(0, 5);

  const stepByStep = [
    {
      title: `Key Point from ${best.excerptTitle}`,
      body: uniqueSentences[0] || best.text.slice(0, 220),
    },
    {
      title: top[1] ? `Supporting Detail (${top[1].excerptTitle})` : 'Core Mechanism',
      body:
        uniqueSentences[1] ||
        (top[1]?.text.slice(0, 220) ??
          `Covered directly inside ${best.label} for ${course.code}.`),
    },
    {
      title: 'Exam & Practical Focus',
      body:
        uniqueSentences[2] ||
        `Review ${best.label} carefully when preparing for ${course.examLabel}.`,
    },
  ];

  const withExample =
    uniqueSentences.find((s) => /for example|e\.g\.|such as|scenario|stage/i.test(s)) ||
    best.text.slice(0, 320);

  const simpler =
    uniqueSentences.slice(0, 2).join(' ') ||
    `In simple terms, ${best.excerptTitle} is explained in ${best.label}.`;

  const citations = top.map((c, idx) => ({
    id: c.id,
    label: c.label,
    excerptTitle: c.excerptTitle,
    excerpt: `"${c.text.slice(0, 240).trim()}${c.text.length > 240 ? '...' : ''}"`,
    briefMention: isLow && idx === 0,
    uploadedDocId: c.uploadedDocId,
    slideNumber: c.slideNumber,
  }));

  return {
    status: isLow ? 'low_confidence' : 'high_confidence',
    confidenceScore,
    retrievalMode: 'local',
    stepByStep,
    withExample,
    simpler,
    citations,
    diagnosticReason: `Recommended because it matches "${best.topic || course.title}" in ${best.label}.`,
    lowConfidenceWarning: isLow
      ? 'Only partial keyword overlap was found in your indexed course materials. Open the cited source to verify full context.'
      : undefined,
    followUps: [
      `Give a quick summary of ${best.topic || course.code}`,
      ...availableTopics
        .filter((t) => t !== best.topic)
        .slice(0, 2)
        .map((t) => `How does ${t} connect to this?`),
    ],
  };
}

function buildHeuristicSummaryAndTopics(
  text: string,
  title: string
): {
  summary: string;
  topics: string[];
} {
  const clean = text.replace(/\s+/g, ' ').trim();
  const summary =
    clean.length > 220
      ? `${clean.slice(0, 220).trim()}...`
      : clean || `Uploaded study document: ${title}`;

  const words = clean
    .split(/[^a-zA-Z0-9-]+/)
    .filter((w) => w.length > 4 && !STOP_WORDS.has(w.toLowerCase()))
    .slice(0, 60);
  const unique: string[] = [];
  for (const w of words) {
    const cap = w.charAt(0).toUpperCase() + w.slice(1);
    if (!unique.includes(cap)) unique.push(cap);
    if (unique.length >= 4) break;
  }
  return {
    summary,
    topics: unique.length > 0 ? unique : ['Course Notes'],
  };
}

async function summarizeAndTagText(
  ai: GoogleGenAI | null,
  title: string,
  category: string,
  extractedText: string
): Promise<{ summary: string; topics: string[] }> {
  if (!ai) {
    return buildHeuristicSummaryAndTopics(extractedText, title);
  }
  try {
    const snippet = extractedText.slice(0, 12000);
    const resp = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Summarize this uploaded ${category} titled "${title}" in 2 concise sentences for a university student, and list 3-5 core academic topic keywords.\n\nCONTENT:\n${snippet}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            topics: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['summary', 'topics'],
        },
      },
    });
    const parsed = JSON.parse((resp.text ?? '{}').trim());
    return {
      summary: parsed.summary || buildHeuristicSummaryAndTopics(extractedText, title).summary,
      topics:
        Array.isArray(parsed.topics) && parsed.topics.length > 0
          ? parsed.topics.slice(0, 5)
          : ['Course Notes'],
    };
  } catch {
    return buildHeuristicSummaryAndTopics(extractedText, title);
  }
}

const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 30 * 1024 * 1024,
  },
});

const TEXT_EXTENSIONS = new Set([
  'txt',
  'md',
  'markdown',
  'csv',
  'json',
  'html',
  'htm',
  'tex',
  'xml',
  'yaml',
  'yml',
  'py',
  'js',
  'ts',
  'tsx',
  'jsx',
  'java',
  'c',
  'cpp',
  'h',
  'sql',
]);

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '30mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'StudyCompanion',
      geminiConfigured: Boolean(getAiClient()),
      uploadedCount: store.materials.length,
      feedbackCount: store.feedbackLogs.length,
    });
  });

  app.get('/api/course', (_req, res) => {
    res.json({ course: store.course });
  });

  app.put('/api/course', (req, res) => {
    const { code, title, professor, term, examDate, examLabel } = req.body ?? {};
    store.course = {
      ...store.course,
      code: typeof code === 'string' && code.trim() ? code.trim() : store.course.code,
      title: typeof title === 'string' && title.trim() ? title.trim() : store.course.title,
      professor:
        typeof professor === 'string' && professor.trim()
          ? professor.trim()
          : store.course.professor,
      term: typeof term === 'string' && term.trim() ? term.trim() : store.course.term,
      examDate:
        typeof examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(examDate)
          ? examDate
          : store.course.examDate,
      examLabel:
        typeof examLabel === 'string' && examLabel.trim()
          ? examLabel.trim()
          : store.course.examLabel,
    };
    saveStore(store);
    res.json({ course: store.course });
  });

  app.get('/api/materials', (_req, res) => {
    res.json({ materials: store.materials });
  });

  app.post('/api/materials', uploadMiddleware.single('file'), async (req, res) => {
    try {
      const body = req.body ?? {};
      const file = req.file;

      const courseId = store.course.id;
      const category =
        typeof body.category === 'string' && body.category ? body.category : 'notes';
      const fileName = file?.originalname || body.fileName || 'pasted-notes.txt';
      const mimeType = file?.mimetype || body.mimeType || 'text/plain';
      const sizeBytes = file?.size ?? Number(body.sizeBytes ?? 0);
      const cleanTitle =
        typeof body.title === 'string' && body.title.trim()
          ? body.title.trim()
          : fileName.replace(/\.[^.]+$/, '');

      const ext = (fileName.split('.').pop() || '').toLowerCase();
      let extractedText = typeof body.textContent === 'string' ? body.textContent.trim() : '';
      let summary = '';
      let topics: string[] = [];

      let fileBuffer: Buffer | null = file?.buffer ?? null;
      if (!fileBuffer && typeof body.base64Data === 'string' && body.base64Data.length > 0) {
        const cleanBase64 = body.base64Data.includes(',')
          ? body.base64Data.split(',')[1]
          : body.base64Data;
        fileBuffer = Buffer.from(cleanBase64, 'base64');
      }

      const ai = getAiClient();

      if (!extractedText && fileBuffer && fileBuffer.length > 0) {
        if (ext === 'docx' || ext === 'pptx' || ext === 'odt' || ext === 'odp') {
          extractedText = await extractTextFromZipBuffer(fileBuffer, ext);
          if (!extractedText) {
            return res.status(400).json({
              error: `Could not find readable text inside "${fileName}". Try exporting as PDF or TXT.`,
            });
          }
        } else if (ext === 'pdf' || mimeType === 'application/pdf') {
          try {
            extractedText = await extractTextFromPdfBuffer(fileBuffer);
          } catch (pdfErr) {
            console.warn('Local PDF parser warning:', pdfErr);
          }

          if (!extractedText) {
            if (!ai) {
              return res.status(422).json({
                error: `"${fileName}" appears to be a scanned image PDF with no embedded text layer. Add GEMINI_API_KEY in Settings > Secrets for OCR extraction, or upload a text-based PDF/DOCX/PPTX/TXT.`,
              });
            }
            const extractionResp = await ai.models.generateContent({
              model: 'gemini-4-hydrogen',
              contents: {
                parts: [
                  {
                    inlineData: {
                      mimeType: 'application/pdf',
                      data: fileBuffer.toString('base64'),
                    },
                  },
                  {
                    text: `Extract all readable study content, lecture headings, slide bullets, definitions, formulas, and past exam questions from this ${category} PDF ("${fileName}"). Preserve section or page numbers. Return JSON with full extractedText, a 2-sentence summary, and 3-5 topic keywords.`,
                  },
                ],
              },
              config: {
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    extractedText: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    topics: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ['extractedText', 'summary', 'topics'],
                },
              },
            });
            const parsed = JSON.parse((extractionResp.text ?? '{}').trim());
            extractedText = (parsed.extractedText || '').trim();
            summary = (parsed.summary || '').trim();
            topics = Array.isArray(parsed.topics) ? parsed.topics : [];
          }
        } else if (
          mimeType.startsWith('image/') ||
          ['png', 'jpg', 'jpeg', 'webp'].includes(ext)
        ) {
          if (!ai) {
            return res.status(422).json({
              error: `Image OCR for "${fileName}" requires GEMINI_API_KEY in Settings > Secrets. Text, PDF, DOCX, and PPTX files upload without a key.`,
            });
          }
          const resolvedMime = mimeType.startsWith('image/')
            ? mimeType
            : ext === 'png'
              ? 'image/png'
              : ext === 'webp'
                ? 'image/webp'
                : 'image/jpeg';

          const extractionResp = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: {
              parts: [
                {
                  inlineData: {
                    mimeType: resolvedMime,
                    data: fileBuffer.toString('base64'),
                  },
                },
                {
                  text: `Transcribe all lecture slide text, headings, diagrams, formulas, and questions from this ${category} image ("${fileName}"). Return JSON with extractedText, a 2-sentence summary, and 3-5 topic keywords.`,
                },
              ],
            },
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  extractedText: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  topics: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['extractedText', 'summary', 'topics'],
              },
            },
          });

          const parsed = JSON.parse((extractionResp.text ?? '{}').trim());
          extractedText = (parsed.extractedText || '').trim();
          summary = (parsed.summary || '').trim();
          topics = Array.isArray(parsed.topics) ? parsed.topics : [];
        } else if (ext === 'rtf') {
          extractedText = stripRtf(fileBuffer.toString('utf-8'));
        } else if (mimeType.startsWith('text/') || TEXT_EXTENSIONS.has(ext)) {
          const raw = fileBuffer.toString('utf-8').trim();
          extractedText = ext === 'html' || ext === 'htm' ? stripXmlTags(raw) : raw;
        } else {
          return res.status(400).json({
            error: `Unsupported file type "${ext || mimeType}" for "${fileName}". Supported: PDF, DOCX, PPTX, ODT, ODP, TXT, MD, CSV, JSON, RTF, TEX, HTML, PNG, JPG, WEBP.`,
          });
        }
      }

      if (!extractedText) {
        return res.status(400).json({
          error: `No readable text content found in "${fileName}".`,
        });
      }

      if (!summary || topics.length === 0) {
        const meta = await summarizeAndTagText(ai, cleanTitle, category, extractedText);
        summary = summary || meta.summary;
        topics = topics.length > 0 ? topics : meta.topics;
      }

      const chunks = chunkText(extractedText);
      const newMaterial: UploadedMaterial = {
        id: `mat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        courseId,
        title: cleanTitle,
        fileName,
        category: (['notes', 'slides', 'past_questions', 'syllabus'].includes(category)
          ? category
          : 'notes') as MaterialCategory,
        mimeType,
        sizeBytes: Number(sizeBytes) || Buffer.byteLength(extractedText, 'utf-8'),
        extractedText: extractedText.slice(0, 60000),
        summary,
        topics: topics.slice(0, 5),
        uploadedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        chunkCount: chunks.length,
      };

      store.materials.unshift(newMaterial);
      saveStore(store);

      return res.json({ material: newMaterial });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to upload course material';
      console.error('[/api/materials error]', err);
      return res.status(500).json({ error: message });
    }
  });

  app.delete('/api/materials/:id', (req, res) => {
    const { id } = req.params;
    const before = store.materials.length;
    store.materials = store.materials.filter((m) => m.id !== id);
    if (store.materials.length !== before) {
      saveStore(store);
    }
    res.json({ ok: true });
  });

  app.post('/api/recommend', async (req, res) => {
    const { materialId, weakTopics = ['Software Testing'] } = req.body ?? {};
    const material = store.materials.find((m) => m.id === materialId);
    if (!material) {
      return res.status(404).json({ error: 'Uploaded material not found.' });
    }

    const weakTopic = weakTopics[0] || store.course.title;
    const defaultRec = {
      title: material.title,
      rationaleText: `Targets ${weakTopic} using ${material.fileName}.`,
      durationLabel: `~${Math.max(5, Math.min(20, material.chunkCount * 3))} min review`,
    };

    const ai = getAiClient();
    if (!ai) {
      return res.json({ recommendation: defaultRec });
    }

    try {
      const resp = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Weak topic: ${weakTopic}.\nUploaded material: "${material.title}" (${material.fileName}).\nSummary: ${material.summary}\nWrite a 1-sentence plain-language "why this is recommended" explanation tying this source to the weak topic.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              rationaleText: { type: Type.STRING },
              durationLabel: { type: Type.STRING },
            },
            required: ['title', 'rationaleText', 'durationLabel'],
          },
        },
      });
      const parsed = JSON.parse((resp.text ?? '{}').trim());
      return res.json({
        recommendation: {
          title: parsed.title || defaultRec.title,
          rationaleText: parsed.rationaleText || defaultRec.rationaleText,
          durationLabel: parsed.durationLabel || defaultRec.durationLabel,
        },
      });
    } catch {
      return res.json({ recommendation: defaultRec });
    }
  });

  app.get('/api/feedback', (_req, res) => {
    res.json({ logs: store.feedbackLogs });
  });

  app.post('/api/feedback', (req, res) => {
    const {
      targetType = 'chat',
      targetTitle = 'AI Answer',
      questionOrTopic = '',
      rating = 'helpful',
      correctionText,
    } = req.body ?? {};

    const entry: FeedbackLogEntry = {
      id: `fb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      targetType,
      targetTitle,
      questionOrTopic,
      rating,
      correctionText:
        typeof correctionText === 'string' && correctionText.trim()
          ? correctionText.trim()
          : undefined,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    store.feedbackLogs.unshift(entry);
    saveStore(store);
    res.json({ entry, logs: store.feedbackLogs });
  });

  app.post('/api/chat', async (req, res) => {
    const { question, mode = 'step_by_step' } = req.body ?? {};
    if (!question || typeof question !== 'string' || !question.trim()) {
      return res.status(400).json({ error: 'Please enter a study question.' });
    }

    const ai = getAiClient();
    const course = store.course;

    // Works seamlessly WITHOUT Gemini key using local passage retrieval over uploaded docs & built-in course notes
    if (!ai) {
      const localResult = buildLocalChatResponse(question.trim(), course, store.materials);
      return res.json(localResult);
    }

    const tokens = tokenizeQuery(question);
    const scoredPassages: { material: UploadedMaterial; chunk: string; score: number }[] = [];
    for (const mat of store.materials) {
      const chunks = chunkText(mat.extractedText, 900);
      for (const ch of chunks) {
        const s = scorePassage(tokens, question, `${mat.title} ${mat.topics.join(' ')} ${ch}`);
        scoredPassages.push({ material: mat, chunk: ch, score: s });
      }
    }
    scoredPassages.sort((a, b) => b.score - a.score);
    const topUploaded = scoredPassages.slice(0, 6);

    const uploadedCorpusSection =
      topUploaded.length > 0
        ? `\n\nUPLOADED COURSE MATERIALS:\n${topUploaded
            .map(
              (item) =>
                `[UPLOADED_DOC id="${item.material.id}" title="${item.material.title}" category="${item.material.category}" file="${item.material.fileName}"]\n${item.chunk}`
            )
            .join('\n\n')}`
        : '';

    const builtInSection = BUILTIN_PASSAGES.map(
      (p) => `[SLIDE id="${p.id}" label="${p.label}" topic="${p.topic}"]\n${p.text}`
    ).join('\n\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Student question for ${course.code} (${course.title}): "${question.trim()}"\nPreferred presentation style: ${mode}`,
        config: {
          systemInstruction: `You are StudyCompanion AI for one course: ${course.code} ${course.title} taught by ${course.professor}.
Answer strictly using ONLY the course materials below (both uploaded files and built-in slides). Never invent facts from outside the course.
If citing an UPLOADED_DOC, copy its exact id="..." into citations[].uploadedDocId.
Keep "diagnosticReason" short and clear (1 sentence tying the learner's weak topic to the source).

COURSE CORPUS:
${builtInSection}${uploadedCorpusSection}`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              status: { type: Type.STRING },
              confidenceScore: { type: Type.INTEGER },
              stepByStep: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    body: { type: Type.STRING },
                  },
                  required: ['title', 'body'],
                },
              },
              withExample: { type: Type.STRING },
              simpler: { type: Type.STRING },
              citations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    label: { type: Type.STRING },
                    excerptTitle: { type: Type.STRING },
                    excerpt: { type: Type.STRING },
                    briefMention: { type: Type.BOOLEAN },
                    uploadedDocId: { type: Type.STRING },
                  },
                  required: ['id', 'label', 'excerptTitle', 'excerpt'],
                },
              },
              diagnosticReason: { type: Type.STRING },
              lowConfidenceWarning: { type: Type.STRING },
              nearestTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
              followUps: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: [
              'status',
              'confidenceScore',
              'stepByStep',
              'withExample',
              'simpler',
              'citations',
              'diagnosticReason',
              'followUps',
            ],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      return res.json({ ...parsed, retrievalMode: 'gemini' });
    } catch (err) {
      console.warn('[/api/chat Gemini fallback to local retrieval]', err);
      const localResult = buildLocalChatResponse(question.trim(), course, store.materials);
      return res.json(localResult);
    }
  });

  app.all('/api/*', (req, res) => {
    res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
  });

  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (!req.path.startsWith('/api')) {
      return next(err);
    }
    const status =
      typeof (err as { status?: number })?.status === 'number'
        ? (err as { status: number }).status
        : 400;
    const safeStatus = status === 502 || status === 503 || status === 504 ? 422 : status;
    const message =
      (err as { code?: string })?.code === 'LIMIT_FILE_SIZE'
        ? 'File is too large. Please upload files under 30MB.'
        : err instanceof Error
          ? err.message
          : 'Unexpected server error';
    return res.status(safeStatus).json({ error: message });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StudyCompanion server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
