import React, { useState } from 'react';
import {
  CheckCircle2,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';

type AuthMode = 'signin' | 'signup' | 'reset';

export const AuthMethodsPanel: React.FC<{
  onGuestContinue?: () => void;
  compact?: boolean;
}> = ({ onGuestContinue, compact = false }) => {
  const {
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
    authError,
    authNotice,
    settings,
  } = useLms();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === 'signin') {
        await signInWithEmail(email, password);
      } else if (mode === 'signup') {
        await signUpWithEmail(displayName, email, password);
      } else {
        await sendPasswordReset(email);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {authError && (
        <div className="rounded-lg bg-red-950/50 border border-red-800/60 px-4 py-3 text-xs sm:text-sm text-red-200 leading-relaxed">
          {authError}
        </div>
      )}

      {authNotice && (
        <div className="rounded-lg bg-emerald-950/40 border border-emerald-700/60 px-4 py-3 text-xs sm:text-sm text-emerald-200 leading-relaxed">
          {authNotice}
        </div>
      )}

      {/* OAuth Provider: Google */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => void signInWithGoogle()}
          className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-sm hover:bg-cyan-400 transition-colors cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4 shrink-0" />
          Continue with Google
        </button>
      </div>

      {/* Divider */}
      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-slate-800" />
        <span className="shrink-0 px-3 text-[11px] uppercase tracking-wider text-slate-500">
          or with email
        </span>
        <div className="flex-grow border-t border-slate-800" />
      </div>

      {/* Mode Switch */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#090D16] border border-slate-800">
        {(
          [
            { id: 'signin', label: 'Sign In' },
            { id: 'signup', label: 'Create Account' },
            { id: 'reset', label: 'Forgot Password' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMode(tab.id)}
            className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              mode === tab.id
                ? 'bg-slate-800 text-cyan-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Email & Password Form */}
      <form onSubmit={handleEmailSubmit} className="space-y-3">
        {mode === 'signup' && (
          <div className="space-y-1">
            <label htmlFor={`auth-name-${compact ? 'c' : 'm'}`} className="text-xs font-medium text-slate-300">
              Full Name
            </label>
            <input
              id={`auth-name-${compact ? 'c' : 'm'}`}
              type="text"
              required
              maxLength={120}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Alex Rivera"
              className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
            />
          </div>
        )}

        <div className="space-y-1">
          <label htmlFor={`auth-email-${compact ? 'c' : 'm'}`} className="text-xs font-medium text-slate-300">
            Email Address
          </label>
          <input
            id={`auth-email-${compact ? 'c' : 'm'}`}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
          />
        </div>

        {mode !== 'reset' && (
          <div className="space-y-1">
            <label htmlFor={`auth-pass-${compact ? 'c' : 'm'}`} className="text-xs font-medium text-slate-300">
              Password
            </label>
            <input
              id={`auth-pass-${compact ? 'c' : 'm'}`}
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
        >
          <Mail className="w-4 h-4" />
          {mode === 'signin' && (busy ? 'Signing in...' : 'Sign In with Email')}
          {mode === 'signup' && (busy ? 'Creating account...' : 'Create Account & Send Verification')}
          {mode === 'reset' && (busy ? 'Sending link...' : 'Send Password Reset Email')}
        </button>
      </form>

      {onGuestContinue && settings.allowGuestPreview && (
        <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-400">Want to look around first?</span>
          <button
            type="button"
            onClick={onGuestContinue}
            className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 cursor-pointer"
          >
            Preview as Guest &rarr;
          </button>
        </div>
      )}

      <div className="pt-2 border-t border-slate-800/80 space-y-1.5 text-[11px] text-slate-400 leading-relaxed">
        <div className="flex items-center gap-1.5 text-slate-300 font-medium">
          <Lock className="w-3 h-3 text-cyan-400 shrink-0" />
          <span>Provider Setup Note</span>
        </div>
        <p>
          Google Sign-In is ready right away. To activate Email/Password in production, enable it in Firebase Console &rarr; Authentication &rarr; Sign-in method.
        </p>
      </div>
    </div>
  );
};

export const SignInModal: React.FC = () => {
  const {
    route,
    setRoute,
    signInModalOpen,
    setSignInModalOpen,
    unlockGuestStudy,
    user,
    emailVerificationNeeded,
    resendVerificationEmail,
    refreshVerificationStatus,
    signOutUser,
    authNotice,
    authError,
  } = useLms();

  if (!signInModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
    >
      <div className="w-full max-w-md rounded-xl bg-[#111827] border border-slate-800 p-6 space-y-5 my-auto">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="signin-modal-title" className="text-xl font-bold text-slate-100">
              {emailVerificationNeeded ? 'Verify Your Email' : 'Log In to Study'}
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              {emailVerificationNeeded
                ? 'Please confirm your email address before saving lessons, quizzes, and certificates.'
                : 'Sign in with Google or email to unlock lessons and save your progress.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSignInModalOpen(false)}
            aria-label="Close sign in dialog"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {user && emailVerificationNeeded ? (
          <div className="space-y-4">
            {authError && (
              <div className="rounded-lg bg-red-950/50 border border-red-800/60 px-4 py-3 text-xs text-red-200">
                {authError}
              </div>
            )}
            {authNotice && (
              <div className="rounded-lg bg-emerald-950/40 border border-emerald-700/60 px-4 py-3 text-xs text-emerald-200">
                {authNotice}
              </div>
            )}
            <p className="text-sm text-slate-300">
              Signed in as <strong className="text-cyan-300">{user.email}</strong>. Check your inbox and click the verification link.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => void refreshVerificationStatus()}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-sm hover:bg-cyan-400 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                I Verified My Email
              </button>
              <button
                type="button"
                onClick={() => void resendVerificationEmail()}
                className="px-4 py-2.5 rounded-lg border border-slate-700 text-slate-200 text-sm font-medium hover:bg-slate-800 cursor-pointer"
              >
                Resend Link
              </button>
            </div>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              Sign out and use another account
            </button>
          </div>
        ) : (
          <AuthMethodsPanel
            onGuestContinue={() => {
              unlockGuestStudy();
              setSignInModalOpen(false);
              if (route === 'landing') {
                setRoute('overview');
              }
            }}
          />
        )}
      </div>
    </div>
  );
};

export const VerifiedAccountBadge: React.FC = () => (
  <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
    <CheckCircle2 className="w-3.5 h-3.5" />
    Verified
  </span>
);
