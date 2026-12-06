import React from 'react';
import { BookOpen, CheckCircle2, Lock, RefreshCw } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { AuthMethodsPanel } from './SignInModal';

export const StudyAuthGate: React.FC = () => {
  const {
    user,
    emailVerificationNeeded,
    unlockGuestStudy,
    resendVerificationEmail,
    refreshVerificationStatus,
    signOutUser,
    authError,
    authNotice,
    setRoute,
  } = useLms();

  if (user && emailVerificationNeeded) {
    return (
      <div className="max-w-xl mx-auto py-8">
        <div className="rounded-xl bg-[#111827] border border-slate-800 p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100">Verify Your Email to Study</h1>
              <p className="text-sm text-slate-400">
                We sent a confirmation link to <span className="text-slate-200">{user.email}</span>.
              </p>
            </div>
          </div>

          {authError && (
            <div className="rounded-lg bg-red-950/50 border border-red-800/60 px-4 py-3 text-sm text-red-200">
              {authError}
            </div>
          )}
          {authNotice && (
            <div className="rounded-lg bg-emerald-950/40 border border-emerald-700/60 px-4 py-3 text-sm text-emerald-200">
              {authNotice}
            </div>
          )}

          <p className="text-sm text-slate-300 leading-relaxed">
            Once you click the verification link in your inbox, press the button below to unlock all lessons, quizzes, projects, and certificates.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void refreshVerificationStatus()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-sm hover:bg-cyan-400 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              I Verified My Email
            </button>
            <button
              type="button"
              onClick={() => void resendVerificationEmail()}
              className="px-4 py-2.5 rounded-lg border border-slate-700 text-slate-200 text-sm font-medium hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Resend Email
            </button>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="text-xs text-slate-400 hover:text-slate-200 px-2 py-2 cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-4 sm:py-8">
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 rounded-xl bg-[#111827] border border-slate-800 p-6 space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-400">
            <Lock className="w-4 h-4" />
            <span>Learner Sign-In Required to Study</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 leading-snug">
            Log in to start your full-stack lessons
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Sign in with Google or email so we can save every completed lesson, note, coding project, and certificate to your personal account.
          </p>

          <ul className="space-y-2.5 text-sm text-slate-300 pt-2 border-t border-slate-800/80">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>Track your daily study streak and XP across all 9 levels</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>Save lesson notes, bookmarks, and playground code</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>Submit 12 portfolio projects and earn course certificates</span>
            </li>
          </ul>

          <button
            type="button"
            onClick={() => setRoute('courses')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-400 hover:text-cyan-300 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            Browse Course Catalog First &rarr;
          </button>
        </div>

        <div className="lg:col-span-7 rounded-xl bg-[#111827] border border-slate-800 p-6">
          <AuthMethodsPanel compact onGuestContinue={unlockGuestStudy} />
        </div>
      </div>
    </div>
  );
};
