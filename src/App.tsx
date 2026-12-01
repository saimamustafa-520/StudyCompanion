import { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { UploadMaterialModal } from './components/UploadMaterialModal';
import {
  DEFAULT_COURSE,
  INITIAL_QUIZ_QUESTIONS,
  INITIAL_REVISION_MATERIALS,
  INITIAL_STUDY_TASKS,
  INITIAL_TOPICS,
  QUIZ_HISTORY,
} from './data/courseData';
import { ChatScreen } from './screens/ChatScreen';
import { CourseSetupScreen } from './screens/CourseSetupScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ProgressScreen } from './screens/ProgressScreen';
import { QuizResultsScreen } from './screens/QuizResultsScreen';
import { QuizScreen } from './screens/QuizScreen';
import { RevisionMaterialsScreen } from './screens/RevisionMaterialsScreen';
import { SignInScreen } from './screens/SignInScreen';
import { SourceViewerScreen } from './screens/SourceViewerScreen';
import { StudyPlanScreen } from './screens/StudyPlanScreen';
import { TeacherViewScreen } from './screens/TeacherViewScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';
import type {
  CourseInfo,
  FeedbackLogEntry,
  MainTabId,
  QuizHistoryEntry,
  RevisionItem,
  ScreenId,
  StudyTask,
  TopicMastery,
  UploadedMaterial,
} from './types';
import { formatFullDate, getTodayIso } from './utils/dateUtils';

function resolveActiveTab(screen: ScreenId): MainTabId {
  switch (screen) {
    case 'chat':
    case 'source_viewer':
      return 'chat';
    case 'quiz':
    case 'quiz_results':
    case 'revision_materials':
      return 'quiz';
    case 'study_plan':
      return 'plan';
    case 'progress':
      return 'progress';
    default:
      return 'home';
  }
}

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('home');
  const [previousScreen, setPreviousScreen] = useState<ScreenId>('home');
  const [activeCourse, setActiveCourse] = useState<CourseInfo>(DEFAULT_COURSE);
  const [topics, setTopics] = useState<TopicMastery[]>(INITIAL_TOPICS);
  const [activeSlideNumber, setActiveSlideNumber] = useState<number>(14);
  const [activeUploadedDocId, setActiveUploadedDocId] = useState<string | null>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState<boolean>(false);
  const [uploadedMaterials, setUploadedMaterials] = useState<UploadedMaterial[]>([]);
  const [feedbackLogs, setFeedbackLogs] = useState<FeedbackLogEntry[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [revisionItems, setRevisionItems] = useState<RevisionItem[]>(INITIAL_REVISION_MATERIALS);
  const [studyTasks, setStudyTasks] = useState<StudyTask[]>(INITIAL_STUDY_TASKS);
  const [quizHistory, setQuizHistory] = useState<QuizHistoryEntry[]>(QUIZ_HISTORY);
  const [extraFlagsCount, setExtraFlagsCount] = useState<number>(0);

  const activeUploadedDoc =
    uploadedMaterials.find((m) => m.id === activeUploadedDocId) ?? null;

  const sortedTopics = [...topics].sort((a, b) => a.score - b.score);
  const weakestTopic = sortedTopics[0] ?? INITIAL_TOPICS[0];

  useEffect(() => {
    fetch('/api/course')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.course && typeof data.course.title === 'string') {
          setActiveCourse((prev) => ({
            ...prev,
            ...data.course,
          }));
        }
      })
      .catch(() => {});

    fetch('/api/materials')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.materials)) {
          setUploadedMaterials(data.materials);
          // Sync uploaded docs into revision list if not already present
          setRevisionItems((prev) => {
            const existingDocIds = new Set(prev.map((i) => i.uploadedDocId).filter(Boolean));
            const additions: RevisionItem[] = data.materials
              .filter((m: UploadedMaterial) => !existingDocIds.has(m.id))
              .map((m: UploadedMaterial, idx: number) => ({
                id: `rev-upload-${m.id}`,
                rank: idx + 1,
                typeMeta: `Uploaded ${m.category.replace('_', ' ')} • ${m.chunkCount} chunks`,
                icon:
                  m.category === 'slides'
                    ? 'co_present'
                    : m.category === 'past_questions'
                      ? 'quiz'
                      : 'description',
                title: m.title,
                sourceLabel: `${m.fileName}`,
                sourceIcon: 'upload_file',
                durationLabel: `~${Math.max(5, Math.min(20, m.chunkCount * 3))} min review`,
                durationIcon: 'schedule',
                rationaleTitle: 'Why this is recommended',
                rationaleIcon: 'psychology_alt',
                rationaleText: `Matches ${m.topics[0] || 'your course syllabus'} directly from ${m.fileName}.`,
                primaryButtonLabel: 'Inspect Material',
                reviewed: false,
                slideNumber: 14,
                uploadedDocId: m.id,
              }));
            return [...additions, ...prev].map((item, idx) => ({ ...item, rank: idx + 1 }));
          });
        }
      })
      .catch(() => {});

    fetch('/api/feedback')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.logs)) {
          setFeedbackLogs(data.logs);
        }
      })
      .catch(() => {});
  }, []);

  const navigate = (next: ScreenId) => {
    setPreviousScreen(screen);
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleUpdateCourse = async (patch: Partial<CourseInfo>) => {
    setActiveCourse((prev) => ({ ...prev, ...patch }));
    try {
      const res = await fetch('/api/course', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.course) {
          setActiveCourse((prev) => ({ ...prev, ...data.course }));
        }
      }
    } catch {
      // keep optimistic update
    }
  };

  const openSlide = (slideNumber: number) => {
    setActiveUploadedDocId(null);
    setActiveSlideNumber(slideNumber);
    navigate('source_viewer');
  };

  const openUploadedDoc = (docId: string) => {
    setActiveUploadedDocId(docId);
    navigate('source_viewer');
  };

  const handleFlagTopic = () => {
    setExtraFlagsCount((c) => c + 1);
  };

  const handleLogFeedback = async (payload: {
    targetType: 'chat' | 'recommendation' | 'citation';
    targetTitle: string;
    questionOrTopic: string;
    rating: 'helpful' | 'not_helpful' | 'flagged';
    correctionText?: string;
  }) => {
    const optimistic: FeedbackLogEntry = {
      id: `fb-${Date.now()}`,
      ...payload,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setFeedbackLogs((prev) => [optimistic, ...prev]);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.logs)) {
          setFeedbackLogs(data.logs);
        }
      }
    } catch {
      // keep optimistic entry
    }
  };

  const handleMaterialUploaded = async (material: UploadedMaterial) => {
    setUploadedMaterials((prev) => [material, ...prev]);

    let title = material.title;
    let rationaleText = `Targets ${weakestTopic.name} (${weakestTopic.score}%) directly from ${material.fileName}.`;
    let durationLabel = `~${Math.max(5, Math.min(20, material.chunkCount * 3))} min review`;

    try {
      const recRes = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          materialId: material.id,
          weakTopics: [weakestTopic.name],
        }),
      });
      if (recRes.ok) {
        const data = await recRes.json();
        if (data.recommendation) {
          title = data.recommendation.title || title;
          rationaleText = data.recommendation.rationaleText || rationaleText;
          durationLabel = data.recommendation.durationLabel || durationLabel;
        }
      }
    } catch {
      // use default explanation
    }

    setRevisionItems((prev) => {
      const newItem: RevisionItem = {
        id: `rev-upload-${material.id}`,
        rank: 1,
        typeMeta: `Uploaded ${material.category.replace('_', ' ')} • ${material.chunkCount} chunks`,
        icon:
          material.category === 'slides'
            ? 'co_present'
            : material.category === 'past_questions'
              ? 'quiz'
              : 'description',
        title,
        sourceLabel: `${activeCourse.code} • ${material.fileName}`,
        sourceIcon: 'upload_file',
        durationLabel,
        durationIcon: 'schedule',
        rationaleTitle: 'Why this is recommended',
        rationaleIcon: 'psychology_alt',
        rationaleText,
        primaryButtonLabel: 'Inspect Material',
        reviewed: false,
        slideNumber: 14,
        uploadedDocId: material.id,
      };
      return [newItem, ...prev].map((item, index) => ({ ...item, rank: index + 1 }));
    });
  };

  const handleDeleteMaterial = async (id: string) => {
    setUploadedMaterials((prev) => prev.filter((m) => m.id !== id));
    setRevisionItems((prev) =>
      prev
        .filter((item) => item.uploadedDocId !== id)
        .map((item, idx) => ({ ...item, rank: idx + 1 }))
    );
    if (activeUploadedDocId === id) {
      setActiveUploadedDocId(null);
    }
    try {
      await fetch(`/api/materials/${id}`, { method: 'DELETE' });
    } catch {
      // ignore transient network failure
    }
  };

  const handleFinishQuiz = (answers: Record<string, number>) => {
    setQuizAnswers(answers);
    const total = INITIAL_QUIZ_QUESTIONS.length;
    const correct = INITIAL_QUIZ_QUESTIONS.reduce(
      (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
      0
    );
    const pct = Math.round((correct / total) * 100);

    // Update topic masteries dynamically based on quiz performance
    setTopics((prev) =>
      prev.map((topic) => {
        const topicQs = INITIAL_QUIZ_QUESTIONS.filter((q) => q.topic === topic.name);
        if (topicQs.length === 0) return topic;
        const topicCorrect = topicQs.filter((q) => answers[q.id] === q.correctIndex).length;
        const missed = topicQs.length - topicCorrect;
        const score = Math.round((topicCorrect / topicQs.length) * 100);
        const status: 'Weak' | 'Moderate' | 'Strong' =
          score >= 80 ? 'Strong' : score >= 50 ? 'Moderate' : 'Weak';
        return {
          ...topic,
          score,
          status,
          weakReason:
            missed > 0
              ? `Missed ${missed} of ${topicQs.length} questions on ${topic.name} just now.`
              : `Answered all ${topicQs.length} ${topic.name} questions correctly.`,
          recommendedReason:
            missed > 0
              ? `Review ${topic.sourceLabel} to raise your ${score}% quiz score.`
              : 'Well consolidated — light review only.',
          meta: `${topic.status} (${score}%)`,
        };
      })
    );

    const todayLabel = `Today • ${formatFullDate(getTodayIso())}`;
    setQuizHistory((prev) => [
      {
        id: `quiz-${Date.now()}`,
        title: 'Practice Check Quiz',
        date: todayLabel,
        scoreText: `${correct}/${total} • ${pct}%`,
        percentage: pct,
        tone: pct >= 80 ? 'secondary' : 'primary',
      },
      ...prev.filter((item) => item.date !== todayLabel),
    ]);
    navigate('quiz_results');
  };

  const handleToggleReviewed = (id: string) => {
    setRevisionItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              reviewed: !item.reviewed,
              reviewedDate: !item.reviewed ? 'Reviewed Today' : undefined,
            }
          : item
      )
    );
  };

  const handleAddAllRevisionToPlan = () => {
    setStudyTasks((prev) => {
      const existingTitles = new Set(prev.map((t) => t.title));
      const newTasks: StudyTask[] = revisionItems
        .filter((item) => !item.isOutsideResource && !existingTitles.has(item.title))
        .map((item, idx) => ({
          id: `rev-task-${item.id}-${Date.now()}-${idx}`,
          day: 1,
          durationMins: idx === 0 ? 15 : 10,
          title: item.title,
          sourceLabel: item.sourceLabel,
          sourceIcon: item.sourceIcon,
          rationale: item.rationaleText,
          completed: false,
          slideNumber: item.slideNumber,
        }));
      return [...prev, ...newTasks];
    });
  };

  const handleToggleTask = (id: string) => {
    setStudyTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleMoveTask = (id: string, direction: 'up' | 'down') => {
    setStudyTasks((prev) => {
      const target = prev.find((t) => t.id === id);
      if (!target) return prev;
      const sameDay = prev.filter((t) => t.day === target.day);
      const idx = sameDay.findIndex((t) => t.id === id);
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= sameDay.length) return prev;

      const reordered = [...sameDay];
      const [moved] = reordered.splice(idx, 1);
      reordered.splice(swapIdx, 0, moved);

      const others = prev.filter((t) => t.day !== target.day);
      return [...reordered, ...others];
    });
  };

  const handleDeleteTask = (id: string): StudyTask | null => {
    const found = studyTasks.find((t) => t.id === id) ?? null;
    if (found) {
      setStudyTasks((prev) => prev.filter((t) => t.id !== id));
    }
    return found;
  };

  const handleRestoreTask = (task: StudyTask) => {
    setStudyTasks((prev) => [task, ...prev]);
  };

  const handleAddCustomTask = (title: string, durationMins: number, day: 1 | 2 | 3) => {
    setStudyTasks((prev) => [
      {
        id: `custom-${Date.now()}`,
        day,
        durationMins,
        title,
        sourceLabel: `${activeCourse.code} Custom Block`,
        sourceIcon: 'edit_note',
        rationale: 'Added manually for exam preparation.',
        completed: false,
        slideNumber: 14,
      },
      ...prev,
    ]);
  };

  const handleRebalance = () => {
    setStudyTasks((prev) =>
      prev.map((t, idx) => ({
        ...t,
        day: ((idx % 3) + 1) as 1 | 2 | 3,
      }))
    );
  };

  const completedTasksCount = studyTasks.filter((t) => t.completed).length;

  return (
    <>
      {screen === 'signin' ? (
        <SignInScreen onComplete={navigate} />
      ) : screen === 'course_setup' ? (
        <CourseSetupScreen
          activeCourse={activeCourse}
          uploadedMaterialsCount={uploadedMaterials.length}
          onUpdateCourse={handleUpdateCourse}
          onOpenUpload={() => setUploadModalOpen(true)}
          onBack={() => navigate(previousScreen === 'course_setup' ? 'home' : previousScreen)}
          onConfirm={navigate}
        />
      ) : (
        <AppShell
          activeScreen={screen}
          activeTab={resolveActiveTab(screen)}
          activeCourse={activeCourse}
          onNavigate={navigate}
          onOpenUpload={() => setUploadModalOpen(true)}
        >
          {screen === 'welcome' && (
            <WelcomeScreen activeCourse={activeCourse} onNavigate={navigate} />
          )}
          {screen === 'home' && (
            <HomeScreen
              activeCourse={activeCourse}
              topics={topics}
              uploadedCount={uploadedMaterials.length}
              onNavigate={navigate}
              onOpenSlide={openSlide}
              onOpenUpload={() => setUploadModalOpen(true)}
              onFlagTopic={handleFlagTopic}
              onLogFeedback={handleLogFeedback}
            />
          )}
          {screen === 'chat' && (
            <ChatScreen
              activeCourse={activeCourse}
              uploadedCount={uploadedMaterials.length}
              onNavigate={navigate}
              onOpenSlide={openSlide}
              onOpenUploadedDoc={openUploadedDoc}
              onOpenUpload={() => setUploadModalOpen(true)}
              onFlagTopic={handleFlagTopic}
              onLogFeedback={handleLogFeedback}
            />
          )}
          {screen === 'source_viewer' && (
            <SourceViewerScreen
              slideNumber={activeSlideNumber}
              uploadedDoc={activeUploadedDoc}
              onChangeSlide={setActiveSlideNumber}
              onClearUploadedDoc={() => setActiveUploadedDocId(null)}
              onBack={() =>
                navigate(previousScreen === 'source_viewer' ? 'chat' : previousScreen)
              }
              onNavigate={navigate}
              onFlagTopic={handleFlagTopic}
            />
          )}
          {screen === 'quiz' && (
            <QuizScreen
              onOpenSlide={openSlide}
              onFinishQuiz={handleFinishQuiz}
              onExit={navigate}
            />
          )}
          {screen === 'quiz_results' && (
            <QuizResultsScreen
              activeCourse={activeCourse}
              topics={topics}
              answers={quizAnswers}
              onNavigate={navigate}
            />
          )}
          {screen === 'revision_materials' && (
            <RevisionMaterialsScreen
              activeCourse={activeCourse}
              weakestTopic={weakestTopic}
              items={revisionItems}
              onToggleReviewed={handleToggleReviewed}
              onAddAllToPlan={handleAddAllRevisionToPlan}
              onOpenSlide={openSlide}
              onOpenUploadedDoc={openUploadedDoc}
              onOpenUpload={() => setUploadModalOpen(true)}
              onNavigate={navigate}
            />
          )}
          {screen === 'study_plan' && (
            <StudyPlanScreen
              activeCourse={activeCourse}
              tasks={studyTasks}
              onUpdateCourse={handleUpdateCourse}
              onToggleTask={handleToggleTask}
              onMoveTask={handleMoveTask}
              onDeleteTask={handleDeleteTask}
              onRestoreTask={handleRestoreTask}
              onAddCustomTask={handleAddCustomTask}
              onRebalance={handleRebalance}
              onOpenSlide={openSlide}
            />
          )}
          {screen === 'progress' && (
            <ProgressScreen
              activeCourse={activeCourse}
              topics={topics}
              completedTasksCount={completedTasksCount}
              totalTasksCount={studyTasks.length}
              quizHistory={quizHistory}
              onNavigate={navigate}
            />
          )}
          {screen === 'teacher_view' && (
            <TeacherViewScreen
              activeCourse={activeCourse}
              topics={topics}
              extraFlagsCount={extraFlagsCount}
              feedbackLogs={feedbackLogs}
              uploadedMaterials={uploadedMaterials}
              onUpdateCourse={handleUpdateCourse}
              onDeleteMaterial={handleDeleteMaterial}
              onOpenSlide={openSlide}
              onOpenUploadedDoc={openUploadedDoc}
              onOpenUpload={() => setUploadModalOpen(true)}
              onNavigate={navigate}
            />
          )}
        </AppShell>
      )}

      <UploadMaterialModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        activeCourse={activeCourse}
        materials={uploadedMaterials}
        onMaterialUploaded={handleMaterialUploaded}
        onDeleteMaterial={handleDeleteMaterial}
        onInspectMaterial={openUploadedDoc}
      />
    </>
  );
}
