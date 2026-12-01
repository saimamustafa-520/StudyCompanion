import React, { useState, useRef, useEffect } from 'react';
import { AVATAR_URL, LOGO_URL } from '../data/courseData';
import type { CourseInfo, MainTabId, ScreenId } from '../types';
import { formatCountdownLabel } from '../utils/dateUtils';

interface AppShellProps {
  activeScreen: ScreenId;
  activeTab: MainTabId;
  activeCourse: CourseInfo;
  onNavigate: (screen: ScreenId) => void;
  onOpenUpload: () => void;
  children: React.ReactNode;
}

const SCREEN_SUBTITLES: Record<ScreenId, string> = {
  signin: 'Sign In',
  course_setup: 'Course Settings',
  welcome: 'Welcome',
  home: 'Home',
  chat: 'Chat',
  source_viewer: 'Source Viewer',
  quiz: 'Quiz',
  quiz_results: 'Quiz Results',
  revision_materials: 'Revision Materials',
  study_plan: 'Study Plan',
  progress: 'Progress',
  teacher_view: 'Teacher Workspace',
};

export const AppShell: React.FC<AppShellProps> = ({
  activeScreen,
  activeTab,
  activeCourse,
  onNavigate,
  onOpenUpload,
  children,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [menuOpen]);

  const navItems: { id: MainTabId; screen: ScreenId; label: string; icon: string }[] = [
    { id: 'home', screen: 'home', label: 'Home', icon: 'home' },
    { id: 'chat', screen: 'chat', label: 'Chat', icon: 'chat' },
    { id: 'quiz', screen: 'quiz', label: 'Quiz', icon: 'lightbulb' },
    { id: 'plan', screen: 'study_plan', label: 'Plan', icon: 'calendar_today' },
    { id: 'progress', screen: 'progress', label: 'Progress', icon: 'trending_up' },
  ];

  const isTeacher = activeScreen === 'teacher_view';

  return (
    <div className="bg-surface text-on-surface flex flex-col min-h-screen antialiased selection:bg-secondary-container selection:text-on-secondary-container">
      {/* Top App Header */}
      <header className="fixed top-0 inset-x-0 z-50 bg-surface/90 backdrop-blur-xl pt-safe shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="max-w-2xl mx-auto w-full h-28 px-4 flex flex-col justify-center gap-1">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2 min-w-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded-lg cursor-pointer"
            >
              {!logoFailed ? (
                <img
                  src={LOGO_URL}
                  alt="StudyCompanion Logo"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="h-8 w-8 rounded-lg object-contain flex-shrink-0"
                />
              ) : (
                <div className="h-8 w-8 rounded-lg bg-primary text-on-primary flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-[18px]">school</span>
                </div>
              )}
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[1.0625rem] leading-[1.35rem] text-primary font-bold tracking-tight truncate">
                    StudyCompanion
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-primary text-[11px] font-semibold truncate hidden sm:inline-block">
                    {activeCourse.code}
                  </span>
                </div>
                <span className="text-[12px] text-on-surface-variant truncate font-medium">
                  {SCREEN_SUBTITLES[activeScreen]} • {formatCountdownLabel(activeCourse.examDate)}
                </span>
              </div>
            </button>

            <div className="flex items-center gap-1.5 flex-shrink-0 relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => onNavigate(isTeacher ? 'home' : 'teacher_view')}
                title={isTeacher ? 'Switch to Student View' : 'Open Teacher Workspace'}
                className={`h-9 px-2.5 rounded-full text-[12px] font-semibold flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                  isTeacher
                    ? 'bg-primary text-on-primary'
                    : 'bg-secondary-container text-on-secondary-container hover:bg-secondary/20'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">
                  {isTeacher ? 'person' : 'co_present'}
                </span>
                <span>{isTeacher ? 'Student' : 'Teacher'}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('course_setup')}
                title="Course Settings"
                className="h-9 px-2.5 rounded-full bg-primary-fixed text-on-primary-fixed text-[12px] font-semibold tracking-wide truncate max-w-[110px] sm:max-w-[170px] hover:bg-surface-container-high transition-colors whitespace-nowrap cursor-pointer hidden xs:inline-flex items-center"
              >
                {activeCourse.code}: {activeCourse.title}
              </button>

              <button
                type="button"
                aria-label="Open account & screen menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
                className="w-10 h-10 flex items-center justify-center rounded-full hover:ring-2 hover:ring-secondary transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary cursor-pointer"
              >
                {!avatarFailed ? (
                  <img
                    src={AVATAR_URL}
                    alt="Profile"
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="w-8 h-8 rounded-full bg-primary-container text-on-primary text-xs font-bold flex items-center justify-center">
                    {isTeacher ? 'TR' : 'ST'}
                  </span>
                )}
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-12 w-64 rounded-xl bg-surface-container-lowest shadow-xl border border-outline-variant/40 p-2 z-50 flex flex-col gap-1">
                  <div className="px-3 py-2 border-b border-surface-container-high">
                    <p className="text-sm font-bold text-primary">
                      {isTeacher ? activeCourse.professor : 'Student Workspace'}
                    </p>
                    <p className="text-xs text-on-surface-variant truncate">
                      {activeCourse.code}: {activeCourse.title}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate(isTeacher ? 'home' : 'teacher_view');
                    }}
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg text-left text-sm font-semibold text-on-surface hover:bg-surface-container-low flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px] text-secondary">
                      {isTeacher ? 'person' : 'insights'}
                    </span>
                    <span>{isTeacher ? 'Student Dashboard' : 'Teacher Side (Manage & Review)'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenUpload();
                    }}
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg text-left text-sm font-semibold text-primary hover:bg-surface-container-low flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px] text-secondary">
                      upload_file
                    </span>
                    <span>Add Course Materials</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate('revision_materials');
                    }}
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg text-left text-sm font-medium text-on-surface hover:bg-surface-container-low flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px] text-primary">
                      auto_stories
                    </span>
                    <span>Revision Materials</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate('source_viewer');
                    }}
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg text-left text-sm font-medium text-on-surface hover:bg-surface-container-low flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px] text-primary">
                      co_present
                    </span>
                    <span>Slide &amp; Source Viewer</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate('course_setup');
                    }}
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg text-left text-sm font-medium text-on-surface hover:bg-surface-container-low flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px] text-primary">
                      school
                    </span>
                    <span>Course &amp; Exam Settings</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate('welcome');
                    }}
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg text-left text-sm font-medium text-on-surface hover:bg-surface-container-low flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px] text-primary">
                      explore
                    </span>
                    <span>Welcome Overview</span>
                  </button>

                  <div className="border-t border-surface-container-high my-0.5" />

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate('signin');
                    }}
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg text-left text-sm font-semibold text-error hover:bg-error-container/40 flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">logout</span>
                    <span>Sign In Screen</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 px-2.5 py-1 rounded-lg bg-surface-container-low text-secondary">
            <div className="flex items-center gap-1.5 min-w-0">
              <span aria-hidden="true" className="material-symbols-outlined text-[16px] flex-shrink-0">
                verified
              </span>
              <p className="text-[12px] text-on-surface-variant font-medium truncate">
                Single Course: <strong className="text-on-surface">{activeCourse.code} — {activeCourse.title}</strong> ({activeCourse.professor})
              </p>
            </div>
            <span className="text-[11px] font-semibold text-primary shrink-0">{activeCourse.term}</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex flex-col relative w-full max-w-2xl mx-auto px-4 pt-30 pb-24 bg-surface min-h-screen">
        {children}
      </main>

      {/* Fixed Bottom Navigation */}
      <nav
        aria-label="Bottom Navigation"
        className="fixed bottom-0 inset-x-0 z-50 pb-safe bg-surface/90 backdrop-blur-xl shadow-[0_-1px_8px_rgba(0,0,0,0.04)]"
      >
        <div className="max-w-2xl mx-auto flex justify-between items-center h-16 px-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(item.screen)}
                className={`flex flex-col items-center justify-center min-w-[48px] min-h-[48px] flex-1 transition-colors focus:outline-none focus-visible:text-primary cursor-pointer ${
                  isActive
                    ? 'text-primary font-semibold'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`material-symbols-outlined text-[24px] mb-0.5 ${
                    isActive ? 'material-symbols-filled' : ''
                  }`}
                >
                  {item.icon}
                </span>
                <span className="text-[12px] leading-tight whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
