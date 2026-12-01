import type {
  ChatMessagePair,
  CourseInfo,
  QuizHistoryEntry,
  QuizQuestion,
  RevisionItem,
  SlidePage,
  StudyTask,
  TopicMastery,
} from '../types';
import { addDaysToIso, formatFullDate, formatShortDate, getTodayIso } from '../utils/dateUtils';

export const LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrCac4Xe7k67eTPEJZ7Ht6VbARtjIEUAPl7FH-XRsDn7K8s84p36DTzEv7fUMMmbM1digbrpgOOyTjl6KhlKLC8Qr94-jBw-YPrvCgEJDsFTSAsfbWjYK_tpYCVWiHKPFlLXiIgLxdJeSwfT68DSSPIvpn2TYUF-f15Hmly2P2M6eHRCC054CFsNbBCL91GUEzWE6pdCOgcDg_WPkcEpWY0NHDAe_56b0B1QKAFIulHKcw';

export const AVATAR_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuA_-qywG5gPcHA9jeyQEGpq_MbjyqjJ5Em7E0Z_0a6fQK1kjuJw_HgqBESGKYO3HrDlMAMaVvWcv47apfrQLOzgIdJa74Wfa3uTyT8QjzfEajnSaVf23MfQ27XswmCZm-LjCnrN4XZeCxGj0LHtK-HqGtmqiGJWrLuJ47DsG6bXGkQ4EzcmNZgcVlO1wyZYUGGV6IgzLYmH_JvFBV98IVXBQkrmtF-r5udJOmaJ_WKp';

export const WELCOME_HERO_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDgO3pT3GVwdUZBKoqQ_nl3Ne08olBYzvubEfd3FscNF3pCDH6hkO0sD12Am0JBEFqs0C2ighyyLoZWDJ17kvVt1-b1R5REAwd_4SsB0eWeZLjFx4HYF4A9UsM2LHoYji_1_HbeCBohLWbAaFkGUbrTlqrEeBP27SBjctuHMoYVdb1ImMmVBiruQTXto73FMqT5hhYmP8ZL7n9UiBwXH2qFFZXy6qcte5-jRA6SDtCR';

function getCurrentTerm(): string {
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();
  if (month >= 8) return `Fall ${year}`;
  if (month >= 4) return `Summer ${year}`;
  return `Spring ${year}`;
}

export function createDefaultCourse(): CourseInfo {
  const today = getTodayIso();
  const examDate = addDaysToIso(today, 4);
  return {
    id: 'course-1',
    code: 'CS304',
    title: 'Software Engineering',
    professor: 'Prof. Reynolds',
    term: getCurrentTerm(),
    examDate,
    examLabel: 'Midterm Exam',
    modulesCount: 5,
    decksCount: 14,
    examsCount: 3,
    subtitle: `Prof. Reynolds • 5 Modules • Exam ${formatShortDate(examDate)}`,
  };
}

export const DEFAULT_COURSE: CourseInfo = createDefaultCourse();

export const INITIAL_TOPICS: TopicMastery[] = [
  {
    id: 'testing',
    name: 'Software Testing',
    score: 42,
    status: 'Weak',
    weakReason: 'Missed 2 Boundary Value Analysis (BVA) questions in Quiz 4.',
    recommendedReason: 'High exam frequency (~30% of Midterm) + your lowest quiz score (42%).',
    sourceLabel: 'Lecture 7 – Testing, Slide 14',
    slideNumber: 14,
    practiceRemaining: 12,
    icon: 'bug_report',
    meta: 'Lecture 7 • Weak (42%)',
  },
  {
    id: 'uml',
    name: 'UML Diagrams',
    score: 64,
    status: 'Moderate',
    weakReason: 'Missed 1 question on Sequence Diagram activation bars.',
    recommendedReason: 'Short 15-min review clears up async arrows before the exam.',
    sourceLabel: 'Lecture 5 – UML Modeling, Slide 15',
    slideNumber: 15,
    practiceRemaining: 8,
    icon: 'account_tree',
    meta: 'Lectures 5–6 • Moderate (64%)',
  },
  {
    id: 'requirements',
    name: 'Requirements Engineering',
    score: 76,
    status: 'Moderate',
    weakReason: 'Minor confusion between functional vs non-functional metrics.',
    recommendedReason: 'Quick checklist review keeps NFR definitions sharp.',
    sourceLabel: 'Lecture 1 – Requirements, Slide 13',
    slideNumber: 13,
    practiceRemaining: 5,
    icon: 'fact_check',
    meta: 'Lecture 1 • Moderate (76%)',
  },
  {
    id: 'patterns',
    name: 'Design Patterns',
    score: 88,
    status: 'Strong',
    weakReason: 'No active gaps — strong understanding of Observer & Strategy.',
    recommendedReason: 'Optional trace practice only.',
    sourceLabel: 'Lecture 9 – Design Patterns, Slide 14',
    slideNumber: 14,
    practiceRemaining: 3,
    icon: 'widgets',
    meta: 'Lectures 8–9 • Strong (88%)',
  },
  {
    id: 'agile',
    name: 'Agile & Scrum',
    score: 92,
    status: 'Strong',
    weakReason: 'No active gaps — mastered Story Points & Sprint ceremonies.',
    recommendedReason: 'Ready for exam day.',
    sourceLabel: 'Lecture 3 – Agile & Scrum, Slide 13',
    slideNumber: 13,
    practiceRemaining: 2,
    icon: 'sprint',
    meta: 'Lectures 2–4 • Strong (92%)',
  },
];

export const WELCOME_TOPICS = INITIAL_TOPICS.map((t) => ({
  id: t.id,
  label: t.name,
  icon: t.icon,
}));

export const CHAT_PRESETS: Record<'high' | 'low' | 'not_found', ChatMessagePair> = {
  high: {
    id: 'preset-high',
    userQuestion: 'What is the difference between black-box and white-box testing?',
    timestamp: 'Sample',
    status: 'high_confidence',
    confidenceScore: 99,
    retrievalMode: 'local',
    stepByStep: [
      {
        title: 'Internal Visibility',
        body: 'Black-box analyzes system functionality without viewing internal source code. White-box testing inspects internal logic, control paths, and branches.',
      },
      {
        title: 'Test Basis',
        body: 'Black-box tests come from requirement specifications and contracts. White-box tests come from code structure to check statement and branch coverage.',
      },
      {
        title: 'Key Techniques',
        body: 'Black-box: Equivalence Partitioning & Boundary Value Analysis (BVA). White-box: Control Flow Graphs & Cyclomatic Complexity.',
      },
    ],
    withExample:
      'For a date input accepting days 1–31: Black-box BVA tests 0, 1, 2, 30, 31, 32 from the spec. White-box checks the actual `if (day >= 1 && day <= 31)` branch for 100% decision coverage.',
    simpler:
      'Black-box treats your program like a sealed box (inputs/outputs only). White-box opens the box to test every `if` branch and loop inside.',
    citations: [
      {
        id: 'slide14',
        label: 'Lecture 7 – Testing, Slide 14',
        excerptTitle: 'Slide 14: Black-Box vs White-Box Testing',
        excerpt:
          '"Black-box testing analyzes system functionality without inspecting internal code logic, whereas white-box testing tests internal structures and branch conditions."',
        slideNumber: 14,
      },
      {
        id: 'slide15',
        label: 'Lecture 7 – Testing, Slide 15',
        excerptTitle: 'Slide 15: Boundary Value Analysis',
        excerpt:
          '"Most defects cluster at input boundaries rather than the center; test min-1, min, min+1, nominal, max-1, max, and max+1."',
        slideNumber: 15,
      },
    ],
    diagnosticReason: 'Recommended because your weakest topic is Software Testing (42%) and Lecture 7 Slide 14 covers this directly.',
    followUps: [
      'Explain Boundary Value Analysis with an example',
      'How is Cyclomatic Complexity computed?',
      'Summarize Equivalence Partitioning',
    ],
    feedback: null,
  },
  low: {
    id: 'preset-low',
    userQuestion: 'How do formal state invariants differ in this course?',
    timestamp: 'Sample',
    status: 'low_confidence',
    confidenceScore: 54,
    retrievalMode: 'local',
    stepByStep: [
      {
        title: 'Partial Match Found',
        body: 'Black-box testing mentions pre-conditions and post-conditions in specifications, but formal state invariants are only touched on briefly.',
      },
    ],
    withExample:
      'In Lecture 7 Slide 14, pre-conditions and expected post-conditions are discussed for unit test contracts.',
    simpler:
      'Your course slides mention input/output contracts briefly, so open the source slide or upload more notes if you need deeper detail.',
    citations: [
      {
        id: 'slide14',
        label: 'Lecture 7 – Testing, Slide 14 (Brief)',
        excerptTitle: 'Slide 14: Partial Coverage',
        excerpt:
          '"Test engineers design assertions via pre-conditions and expected post-conditions..."',
        briefMention: true,
        slideNumber: 14,
      },
    ],
    diagnosticReason: 'Matched Software Testing keywords in Lecture 7 with partial overlap.',
    lowConfidenceWarning:
      'Only partial coverage was found in the current course materials. Check the cited source or ask your instructor to upload more detail.',
    followUps: [
      'What testing techniques are on the exam?',
      'Explain black-box vs white-box testing',
    ],
    feedback: null,
  },
  not_found: {
    id: 'preset-not-found',
    userQuestion: 'How do I train a convolutional neural network in PyTorch?',
    timestamp: 'Sample',
    status: 'not_found',
    confidenceScore: 0,
    retrievalMode: 'local',
    stepByStep: [],
    withExample: '',
    simpler: '',
    citations: [],
    diagnosticReason: '',
    nearestTopics: ['Software Testing', 'UML Diagrams', 'Design Patterns'],
    followUps: [
      'Explain Software Testing techniques',
      'Compare Aggregation vs Composition in UML',
    ],
    feedback: null,
  },
};

export const SLIDES_DB: Record<number, SlidePage> = {
  13: {
    slideNumber: 13,
    totalSlides: 38,
    lectureTitle: 'Lecture 7 – Testing',
    professor: 'Prof. Reynolds',
    unitLabel: 'Course Unit 4',
    slideHeading: 'Equivalence Class Partitioning (ECP)',
    slideTopic: 'Topic: Partitioning Valid & Invalid Input Domains',
    quotedTitle: 'Answer Citation Source',
    quotedLines: 'Lines 3–7',
    quotedHighlightA:
      'Equivalence partitioning divides the input domain into classes where the system should behave identically',
    quotedMiddle: ', allowing engineers to select ',
    quotedHighlightB: 'one representative test value per partition to avoid redundant checks.',
    contrastLeftTitle: 'Valid Partitions',
    contrastLeftBody: 'Inputs meeting specification constraints (e.g., age 18–65).',
    contrastRightTitle: 'Invalid Partitions',
    contrastRightBody: 'Boundary rejections (e.g., age < 18 or age > 65, null inputs).',
    bullets: [
      {
        label: 'Minimal Coverage Strategy:',
        text: 'Choose at least one test case per valid and invalid equivalence class.',
      },
      {
        label: 'Exam Tip:',
        text: 'Always pair Equivalence Partitioning with Boundary Value Analysis at class edges.',
      },
    ],
    groundingMatch: 'Grounding Match: 97% Exact Match',
    confidenceLabel: 'High Confidence',
    referencedQuery: 'How does Equivalence Partitioning reduce test cases?',
    audioTimestamp: '19:40',
    profNotes:
      '"Do not test every number from 1 to 100. Identify the equivalence partitions first, then pick boundaries!"',
    textbookReading: 'Sommerville Ch. 8 • Testing',
  },
  14: {
    slideNumber: 14,
    totalSlides: 38,
    lectureTitle: 'Lecture 7 – Testing',
    professor: 'Prof. Reynolds',
    unitLabel: 'Course Unit 4',
    slideHeading: 'Software Verification & Validation',
    slideTopic: 'Topic: Black-Box vs White-Box Testing',
    quotedTitle: 'Answer Citation Source',
    quotedLines: 'Lines 6–9',
    quotedHighlightA:
      'Black-box testing analyzes system functionality without inspecting internal code logic or structure',
    quotedMiddle: ', whereas ',
    quotedHighlightB:
      'white-box testing tests internal structures, code logic, control flow paths, and branch conditions.',
    contrastLeftTitle: 'Black-Box (Spec-Based)',
    contrastLeftBody: 'Focuses on inputs, outputs, equivalence classes, and edge thresholds.',
    contrastRightTitle: 'White-Box (Logic-Based)',
    contrastRightBody: 'Focuses on path coverage, cyclomatic complexity, and branch predicates.',
    bullets: [
      {
        label: 'Test Basis:',
        text: 'Requirements guide black-box tests; control flow graphs guide white-box coverage.',
      },
      {
        label: 'Equivalence Partitioning & BVA:',
        text: 'Systematic reduction of input space into validated representative domains.',
      },
    ],
    groundingMatch: 'Grounding Match: 99% Exact Match',
    confidenceLabel: 'High Confidence',
    referencedQuery: 'What is the difference between black-box and white-box testing?',
    audioTimestamp: '24:15',
    profNotes:
      '"White-box testing checks your code, not missing requirements. Pair it with black-box tests."',
    textbookReading: 'Sommerville Ch. 8 • Testing',
  },
  15: {
    slideNumber: 15,
    totalSlides: 38,
    lectureTitle: 'Lecture 7 – Testing',
    professor: 'Prof. Reynolds',
    unitLabel: 'Course Unit 4',
    slideHeading: 'Boundary Value Analysis (BVA)',
    slideTopic: 'Topic: Detecting Off-by-One Errors at Input Edges',
    quotedTitle: 'Answer Citation Source',
    quotedLines: 'Lines 4–8',
    quotedHighlightA:
      'Most defects cluster at the boundaries of input partitions rather than the center',
    quotedMiddle: '; therefore BVA selects values at ',
    quotedHighlightB: 'min-1, min, min+1, nominal, max-1, max, and max+1.',
    contrastLeftTitle: 'Closed Boundaries',
    contrastLeftBody: 'Check `<` vs `<=` operators at exact lower and upper limits.',
    contrastRightTitle: 'Exam Hotspot',
    contrastRightBody: 'High-frequency exam question pattern.',
    bullets: [
      {
        label: 'Why BVA Matters:',
        text: 'Off-by-one indexing bugs rarely surface with nominal mid-range values.',
      },
      {
        label: 'Next Slide Preview:',
        text: 'Control Flow Graphs and Cyclomatic Complexity calculation.',
      },
    ],
    groundingMatch: 'Grounding Match: 98% Exact Match',
    confidenceLabel: 'High Confidence',
    referencedQuery: 'Why focus on Boundary Value Analysis?',
    audioTimestamp: '29:05',
    profNotes:
      '"Whenever you see an inclusive range like [1, 31], always write down 0, 1, 2 and 30, 31, 32."',
    textbookReading: 'Sommerville Ch. 8 • Section 8.2',
  },
  22: {
    slideNumber: 22,
    totalSlides: 38,
    lectureTitle: 'Lecture 7 – Testing',
    professor: 'Prof. Reynolds',
    unitLabel: 'Course Unit 4',
    slideHeading: 'White-Box & Control Flow Testing',
    slideTopic: 'Topic: Cyclomatic Complexity & Basis Paths',
    quotedTitle: 'Answer Citation Source',
    quotedLines: 'Lines 2–6',
    quotedHighlightA:
      'Cyclomatic complexity V(G) measures the number of linearly independent paths through a program module',
    quotedMiddle: ' calculated as ',
    quotedHighlightB: 'V(G) = E - N + 2P, or simply P + 1 for binary predicate nodes.',
    contrastLeftTitle: 'Statement Coverage',
    contrastLeftBody: 'Every executable line runs at least once.',
    contrastRightTitle: 'Branch Coverage',
    contrastRightBody: 'Every true and false decision outcome is exercised.',
    bullets: [
      {
        label: 'Predicate Nodes:',
        text: 'Each `if`, `while`, `for`, or `case` decision splits control flow and adds +1.',
      },
      {
        label: 'Minimum Test Suite Size:',
        text: 'V(G) gives the minimum number of tests needed for branch coverage.',
      },
    ],
    groundingMatch: 'Grounding Match: 96% Exact Match',
    confidenceLabel: 'High Confidence',
    referencedQuery: 'How is Cyclomatic Complexity computed?',
    audioTimestamp: '38:50',
    profNotes: '"Count the diamond predicate nodes in the CFG and add 1."',
    textbookReading: 'Sommerville Ch. 8 • White-Box Testing',
  },
};

export const INITIAL_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'Agile & Scrum',
    tag: 'Exam Prep',
    prompt: 'In Scrum, what is the primary purpose of using Story Points rather than raw hours when estimating backlog items?',
    options: [
      { letter: 'A', text: 'To enforce exact daily billing timesheets' },
      { letter: 'B', text: 'To measure relative complexity, effort, and uncertainty' },
      { letter: 'C', text: 'To replace the Sprint Retrospective ceremony' },
      { letter: 'D', text: 'To assign individual blame for missed deadlines' },
    ],
    correctIndex: 1,
    explanation:
      'Story Points capture relative complexity and effort across the team rather than brittle clock-hour estimates.',
    citationLabel: 'Lecture 3 – Agile & Scrum, Slide 11',
    slideNumber: 13,
  },
  {
    id: 'q2',
    topic: 'Software Testing',
    tag: 'Exam Prep',
    prompt: 'Which testing technique focuses on testing input values at the edges of valid and invalid partitions?',
    options: [
      { letter: 'A', text: 'Control Flow Testing' },
      { letter: 'B', text: 'Boundary Value Analysis' },
      { letter: 'C', text: 'Statement Coverage' },
      { letter: 'D', text: 'Basis Path Testing' },
    ],
    correctIndex: 1,
    explanation:
      'Boundary Value Analysis (BVA) targets edge cases where off-by-one errors most commonly occur.',
    citationLabel: 'Lecture 7 – Testing, Slide 14',
    slideNumber: 14,
  },
  {
    id: 'q3',
    topic: 'UML Diagrams',
    tag: 'Exam Prep',
    prompt: 'In a UML Class Diagram, which relationship indicates that child objects cannot exist independently of the parent container?',
    options: [
      { letter: 'A', text: 'Dependency (dashed arrow)' },
      { letter: 'B', text: 'Aggregation (hollow diamond)' },
      { letter: 'C', text: 'Composition (filled diamond)' },
      { letter: 'D', text: 'Realization (dashed triangle)' },
    ],
    correctIndex: 2,
    explanation:
      'Composition (filled diamond) models strong ownership—when the parent whole is destroyed, its constituent parts are destroyed too.',
    citationLabel: 'Lecture 5 – UML Modeling, Slide 5',
    slideNumber: 15,
  },
  {
    id: 'q4',
    topic: 'Software Testing',
    tag: 'Exam Prep',
    prompt: 'Which metric calculates the number of linearly independent paths through a Control Flow Graph?',
    options: [
      { letter: 'A', text: 'Equivalence Ratio' },
      { letter: 'B', text: 'Cyclomatic Complexity' },
      { letter: 'C', text: 'Velocity Score' },
      { letter: 'D', text: 'Coupling Factor' },
    ],
    correctIndex: 1,
    explanation:
      'Cyclomatic Complexity V(G) = E - N + 2P determines the minimum basis paths needed for structural white-box coverage.',
    citationLabel: 'Lecture 7 – Testing, Slide 22',
    slideNumber: 22,
  },
  {
    id: 'q5',
    topic: 'Design Patterns',
    tag: 'Exam Prep',
    prompt: 'Which behavioral pattern defines a one-to-many dependency so dependent objects are notified automatically when state changes?',
    options: [
      { letter: 'A', text: 'Observer Pattern' },
      { letter: 'B', text: 'Singleton Pattern' },
      { letter: 'C', text: 'Adapter Pattern' },
      { letter: 'D', text: 'Factory Method' },
    ],
    correctIndex: 0,
    explanation:
      'The Observer pattern decouples subject state from subscribers, automatically broadcasting updates to registered listeners.',
    citationLabel: 'Lecture 9 – Design Patterns, Slide 8',
    slideNumber: 14,
  },
];

const todayIso = getTodayIso();

export const INITIAL_REVISION_MATERIALS: RevisionItem[] = [
  {
    id: 'rev-1',
    rank: 1,
    sequenceStep: 1,
    isTopRecommended: true,
    badgeText: 'Step 1 • Priority',
    typeMeta: 'Slides 13–22 • Core Concept',
    icon: 'co_present',
    title: 'Lecture 7: Black-Box vs White-Box Testing & Boundary Analysis',
    sourceLabel: 'Lecture 7 – Testing, Slide 14',
    sourceIcon: 'menu_book',
    durationLabel: '~12 min read',
    durationIcon: 'schedule',
    rationaleTitle: 'Why this is recommended',
    rationaleIcon: 'psychology_alt',
    rationaleText: 'Your weakest topic (Software Testing — 42%) is directly explained on Slides 14–15.',
    primaryButtonLabel: 'Open Slide Deck',
    secondaryButtonLabel: 'Take Drill',
    reviewed: false,
    slideNumber: 14,
  },
  {
    id: 'rev-2',
    rank: 2,
    sequenceStep: 2,
    badgeText: 'Step 2 • Practice',
    typeMeta: 'Past Exam • Worked Rubric',
    icon: 'history_edu',
    title: 'Past Exam Q4: Boundary Value Analysis Solutions',
    sourceLabel: 'Exam Archive • Slide 15',
    sourceIcon: 'assignment_turned_in',
    durationLabel: '~8 min review',
    durationIcon: 'timer',
    rationaleTitle: 'Why this is recommended',
    rationaleIcon: 'auto_graph',
    rationaleText: 'Matches your missed edge-case quiz questions with step-by-step past exam solutions.',
    primaryButtonLabel: 'View Question & Rubric',
    reviewed: false,
    slideNumber: 15,
  },
  {
    id: 'rev-3',
    rank: 3,
    sequenceStep: 3,
    badgeText: 'Step 3 • Handout',
    typeMeta: 'Study Handout • 4 pages',
    icon: 'description',
    title: 'Equivalence Partitioning Matrix & Summary',
    sourceLabel: 'Discussion Handout • Slide 13',
    sourceIcon: 'school',
    durationLabel: 'Completed',
    durationIcon: 'task_alt',
    rationaleTitle: 'Why this is recommended',
    rationaleIcon: 'psychology_alt',
    rationaleText: 'Pairs partition rules with BVA so you avoid redundant test values on the exam.',
    primaryButtonLabel: 'Revisit Handout Notes',
    reviewed: true,
    reviewedDate: `Reviewed ${formatShortDate(addDaysToIso(todayIso, -2))}`,
    slideNumber: 13,
  },
  {
    id: 'rev-4',
    rank: 4,
    sequenceStep: 4,
    typeMeta: 'Optional Reference',
    icon: 'public',
    title: 'IEEE Standard for Software Test Documentation (Overview)',
    sourceLabel: 'External Reference',
    sourceIcon: 'language',
    durationLabel: 'Optional',
    durationIcon: 'info',
    rationaleTitle: 'Why this is recommended',
    rationaleIcon: 'info',
    rationaleText: 'Optional industry background reading — not required for the course exam.',
    primaryButtonLabel: 'View Reference Summary',
    isOutsideResource: true,
    reviewed: false,
    slideNumber: 22,
  },
];

export const INITIAL_STUDY_TASKS: StudyTask[] = [
  {
    id: 'task-1',
    day: 1,
    durationMins: 45,
    title: 'Software Testing: Boundary Value Analysis (BVA)',
    sourceLabel: 'Lecture 7 – Testing, Slide 14',
    sourceIcon: 'menu_book',
    rationale: 'Weak topic (42%) — addresses your missed boundary check quiz questions.',
    completed: false,
    slideNumber: 14,
  },
  {
    id: 'task-2',
    day: 1,
    durationMins: 40,
    title: 'White-Box & Control Flow Testing',
    sourceLabel: 'Lecture 7 – Testing, Slide 22',
    sourceIcon: 'menu_book',
    rationale: 'Prerequisite for Cyclomatic Complexity problems on the exam.',
    completed: false,
    slideNumber: 22,
  },
  {
    id: 'task-3',
    day: 1,
    durationMins: 35,
    title: 'Equivalence Partitioning Drill',
    sourceLabel: 'Lecture 7 – Testing, Slide 13',
    sourceIcon: 'assignment',
    rationale: 'Reinforces valid vs invalid partition selection before practice tests.',
    completed: false,
    slideNumber: 13,
  },
  {
    id: 'task-4',
    day: 1,
    durationMins: 30,
    title: 'Review Testing Case Studies',
    sourceLabel: 'Lecture 7, Slide 15',
    sourceIcon: 'menu_book',
    rationale: 'Completed warmup on regression test selection.',
    completed: true,
    slideNumber: 15,
  },
  {
    id: 'task-5',
    day: 2,
    durationMins: 50,
    title: 'UML Sequence & Class Diagrams',
    sourceLabel: 'Lecture 5 – UML Modeling, Slide 14',
    sourceIcon: 'menu_book',
    rationale: 'Targets your Moderate (64%) score on async arrows & lifelines.',
    completed: false,
    slideNumber: 14,
  },
  {
    id: 'task-6',
    day: 2,
    durationMins: 45,
    title: 'Requirements & Aggregation vs Composition',
    sourceLabel: 'Lecture 5 – UML Modeling, Slide 15',
    sourceIcon: 'menu_book',
    rationale: 'Quick check on short-answer UML and Requirements definitions.',
    completed: false,
    slideNumber: 15,
  },
  {
    id: 'task-7',
    day: 2,
    durationMins: 45,
    title: 'Behavioral Patterns: Observer & Strategy Trace',
    sourceLabel: 'Lecture 9 – Design Patterns, Slide 22',
    sourceIcon: 'assignment',
    rationale: 'Keeps your Strong (88%) pattern knowledge exam-ready.',
    completed: false,
    slideNumber: 22,
  },
  {
    id: 'task-8',
    day: 3,
    durationMins: 75,
    title: 'Timed Past Exam Practice Drill',
    sourceLabel: 'Past Exam Archive • Slide 14',
    sourceIcon: 'assignment_turned_in',
    rationale: 'Full timed simulation covering weak topics before exam day.',
    completed: false,
    slideNumber: 14,
  },
  {
    id: 'task-9',
    day: 3,
    durationMins: 45,
    title: 'Final Weak-Spot Verification Quiz',
    sourceLabel: 'Course Checklist • Slide 15',
    sourceIcon: 'menu_book',
    rationale: 'Verifies readiness across all 5 course modules.',
    completed: false,
    slideNumber: 15,
  },
];

export const QUIZ_HISTORY: QuizHistoryEntry[] = [
  {
    id: 'q4',
    title: 'Quiz 4: Diagnostic',
    date: formatFullDate(addDaysToIso(todayIso, -2)),
    scoreText: '4/5 • 80%',
    percentage: 80,
    tone: 'secondary',
  },
  {
    id: 'q3',
    title: 'Quiz 3: UML & Architecture',
    date: formatFullDate(addDaysToIso(todayIso, -7)),
    scoreText: '7/10 • 70%',
    percentage: 70,
    tone: 'primary',
  },
  {
    id: 'q2',
    title: 'Quiz 2: Agile Processes',
    date: formatFullDate(addDaysToIso(todayIso, -14)),
    scoreText: '9/10 • 90%',
    percentage: 90,
    tone: 'tertiary',
  },
  {
    id: 'q1',
    title: 'Quiz 1: Foundations',
    date: formatFullDate(addDaysToIso(todayIso, -21)),
    scoreText: '5/5 • 100%',
    percentage: 100,
    tone: 'tertiary',
  },
];

export const TEACHER_INSIGHTS = {
  mostUsed: [
    {
      rank: 1,
      title: 'Lecture 7: Black-Box vs White-Box Testing',
      subtitle: 'Slides 13–22 • Testing Foundations',
      weekUses: '142 uses',
      allUses: '618 uses',
      percent: 92,
    },
    {
      rank: 2,
      title: 'Past Exam Q4: Boundary Value Analysis',
      subtitle: 'Practice Bank • Verification',
      weekUses: '98 uses',
      allUses: '412 uses',
      percent: 68,
    },
    {
      rank: 3,
      title: 'Discussion Handout: Equivalence Partitioning',
      subtitle: 'Worksheet • Input Domains',
      weekUses: '76 uses',
      allUses: '305 uses',
      percent: 52,
    },
  ],
  mostFlagged: [
    {
      title: 'Boundary Value Analysis (Slide 14)',
      reason: 'Students need clearer edge-case examples',
      weekFlags: 18,
      allFlags: 47,
    },
    {
      title: 'Cyclomatic Complexity Calculation (Slide 22)',
      reason: 'Needs extra predicate node examples',
      weekFlags: 11,
      allFlags: 29,
    },
    {
      title: 'UML Sequence Diagram Lifelines (Slide 15)',
      reason: 'Async return arrow notation',
      weekFlags: 7,
      allFlags: 19,
    },
  ],
};
