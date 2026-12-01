import React, { useState } from 'react';
import type { ScreenId } from '../types';

interface SignInScreenProps {
  onComplete: (nextScreen: ScreenId) => void;
}

export const SignInScreen: React.FC<SignInScreenProps> = ({ onComplete }) => {
  const [email, setEmail] = useState('maya.lin@stanford.edu');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignIn = (label: string) => {
    setIsSubmitting(true);
    setStatusMessage(`Verifying ${label}...`);
    setTimeout(() => {
      setIsSubmitting(false);
      onComplete('course_setup');
    }, 450);
  };

  return (
    <div className="bg-surface text-on-surface flex flex-col min-h-screen antialiased selection:bg-secondary-container selection:text-on-secondary-container">
      <main className="flex flex-col relative w-full max-w-lg mx-auto px-4 pt-safe pb-safe min-h-screen justify-center">
        <div className="flex flex-col w-full py-8 space-y-6">
          {/* Brand & Academic Credential Header */}
          <header className="flex flex-col items-center text-center space-y-3 pt-2">
            <div className="relative flex items-center justify-center w-16 h-16 rounded-xl bg-primary-container text-on-primary shadow-sm">
              <span className="material-symbols-outlined material-symbols-filled text-4xl">
                school
              </span>
              <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed">
                <span className="material-symbols-outlined text-xs font-bold">verified</span>
              </div>
            </div>

            <div className="space-y-1">
              <h1 className="text-[1.75rem] leading-[2.25rem] tracking-[-0.015em] font-semibold text-primary">
                StudyCompanion
              </h1>
              <p className="text-[0.875rem] leading-relaxed text-on-surface-variant max-w-xs mx-auto">
                AI study companion grounded strictly in your professor’s course materials.
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-low text-secondary">
              <span className="material-symbols-outlined material-symbols-filled text-base">
                verified_user
              </span>
              <span className="text-[13px] font-semibold tracking-wide">
                Zero-hallucination guarantee • Slide &amp; lecture grounded
              </span>
            </div>
          </header>

          {/* Interactive Sign In Form Surface */}
          <section className="flex flex-col w-full space-y-5 bg-surface-container-lowest rounded-xl p-4 shadow-sm">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSignIn('Stanford University SSO')}
              className="w-full h-12 flex items-center justify-center gap-3 px-5 rounded-lg bg-primary-container text-on-primary text-[1rem] font-semibold active:scale-[0.99] transition-transform shadow-sm hover:bg-primary cursor-pointer"
            >
              <span className="material-symbols-outlined material-symbols-filled text-xl">
                account_balance
              </span>
              <span>{statusMessage ?? 'Sign in with University SSO'}</span>
            </button>

            <div className="relative flex items-center justify-center my-1">
              <div className="w-full h-px bg-surface-container-high" />
              <span className="absolute px-3 bg-surface-container-lowest text-[12px] font-medium text-on-surface-variant">
                or continue with institutional credentials
              </span>
            </div>

            <form
              className="flex flex-col space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                handleSignIn(email || 'Student Account');
              }}
            >
              <div className="flex flex-col space-y-1.5">
                <label
                  htmlFor="university-email"
                  className="text-[0.875rem] font-semibold text-on-surface flex items-center justify-between"
                >
                  <span>University Email</span>
                  <span className="text-[13px] text-secondary font-medium">.edu preferred</span>
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 material-symbols-outlined text-outline text-xl pointer-events-none">
                    mail
                  </span>
                  <input
                    id="university-email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. maya.lin@stanford.edu"
                    className="w-full h-12 pl-11 pr-4 bg-surface-container-low rounded-lg text-[1rem] text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary-container transition-all"
                  />
                </div>
                <p className="text-[13px] text-on-surface-variant flex items-center gap-1 pt-0.5">
                  <span className="material-symbols-outlined text-xs text-secondary">info</span>
                  <span>Use official student email for automatic syllabus matching</span>
                </p>
              </div>

              <div className="flex flex-col space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="student-password"
                    className="text-[0.875rem] font-semibold text-on-surface"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setStatusMessage('Password reset link sent to maya.lin@stanford.edu')
                    }
                    className="text-[13px] text-secondary hover:underline focus:outline-none py-1"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 material-symbols-outlined text-outline text-xl pointer-events-none">
                    lock
                  </span>
                  <input
                    id="student-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-12 pl-11 pr-11 bg-surface-container-low rounded-lg text-[1rem] text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary-container transition-all"
                  />
                  <button
                    type="button"
                    aria-label="Toggle password visibility"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-1 w-11 h-11 flex items-center justify-center text-outline hover:text-on-surface focus:outline-none"
                  >
                    <span className="material-symbols-outlined text-xl">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-12 flex items-center justify-center gap-2 rounded-lg bg-surface-container-high text-primary text-[1rem] font-semibold active:scale-[0.99] transition-transform hover:bg-surface-container-highest cursor-pointer"
              >
                <span>Sign In with Password</span>
                <span className="material-symbols-outlined text-lg">arrow_forward</span>
              </button>
            </form>

            {/* Alternative Campus LMS Integration */}
            <div className="flex flex-col space-y-2.5 pt-1">
              <div className="flex items-center gap-2">
                <span className="text-[13px] text-on-surface-variant font-medium">
                  Connect via campus portal
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { name: 'Canvas', icon: 'grid_view' },
                  { name: 'Blackboard', icon: 'terminal' },
                  { name: 'Moodle', icon: 'hub' },
                ].map((lms) => (
                  <button
                    key={lms.name}
                    type="button"
                    onClick={() => handleSignIn(`${lms.name} Portal`)}
                    className="h-11 flex items-center justify-center gap-1.5 px-2 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined material-symbols-filled text-base text-primary">
                      {lms.icon}
                    </span>
                    <span className="text-[13px] font-semibold truncate">{lms.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Grounding & Academic Integrity Guarantee Card */}
          <aside className="flex items-start gap-3.5 p-4 rounded-xl bg-surface-container-low text-on-surface">
            <div className="p-2 rounded-lg bg-surface-container-high text-secondary flex-shrink-0">
              <span className="material-symbols-outlined material-symbols-filled text-2xl">
                menu_book
              </span>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <h2 className="text-[1.125rem] font-semibold text-primary">
                  100% Course-Grounded
                </h2>
                <span className="material-symbols-outlined material-symbols-filled text-secondary text-sm">
                  check_circle
                </span>
              </div>
              <p className="text-[0.875rem] text-on-surface-variant leading-relaxed">
                Answers, synthesized notes, and flashcard quizzes are generated only from your
                enrolled professors’ validated lecture decks and syllabi.
              </p>
            </div>
          </aside>

          {/* Reassurance, Registration & Policy Links */}
          <footer className="flex flex-col items-center text-center space-y-3 pt-1">
            <button
              type="button"
              onClick={() => onComplete('course_setup')}
              className="inline-flex items-center justify-center min-h-[44px] px-4 text-[0.875rem] font-semibold text-primary hover:text-secondary focus:outline-none transition-colors"
            >
              <span>Don’t have an account?&nbsp;</span>
              <span className="text-secondary font-bold underline underline-offset-4">
                Sign up with student ID
              </span>
            </button>

            <div className="flex items-center gap-3 text-outline">
              <button
                type="button"
                onClick={() =>
                  setStatusMessage('Stanford Honor Code & Academic Integrity verified.')
                }
                className="text-[13px] text-on-surface-variant hover:underline min-h-[44px] flex items-center"
              >
                Terms &amp; Academic Integrity Policy
              </button>
              <span className="text-outline-variant font-bold">•</span>
              <button
                type="button"
                onClick={() => setStatusMessage('FERPA educational data protections active.')}
                className="text-[13px] text-on-surface-variant hover:underline min-h-[44px] flex items-center"
              >
                FERPA Compliant
              </button>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
};
