import React, { useState } from 'react';
import { LogIn, LogOut, Menu } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LmsProvider, useLms } from './context/LmsContext';
import { SignInModal } from './components/SignInModal';
import { LandingPage } from './components/LandingPage';
import { StudentSidebar } from './components/StudentSidebar';
import { DashboardOverview } from './components/DashboardOverview';
import { AllCoursesView, RoadmapView } from './components/CatalogAndRoadmap';
import { CourseLearningView } from './components/CourseLearningView';
import { CodingPlayground } from './components/CodingPlayground';
import { ProjectsView, QuizzesView } from './components/ProjectsAndAssessments';
import {
  AchievementsView,
  BookmarksView,
  CertificatesView,
  SettingsView,
} from './components/StudentExtras';
import { AdminDashboard } from './components/AdminDashboard';
import { StudyAuthGate } from './components/StudyAuthGate';

const STUDY_GATED_ROUTES = new Set([
  'overview',
  'my-learning',
  'lesson',
  'projects',
  'quizzes',
  'certificates',
  'bookmarks',
  'achievements',
  'settings',
]);

const ROUTE_TITLES: Record<string, string> = {
  overview: 'Overview',
  'my-learning': 'My Learning',
  roadmap: 'Learning Roadmap',
  courses: 'All Courses',
  lesson: 'Course Lesson',
  projects: 'My Projects',
  playground: 'Coding Playground',
  quizzes: 'Quizzes & Exams',
  certificates: 'Certificates',
  bookmarks: 'Bookmarks',
  achievements: 'Achievements',
  settings: 'Settings',
  admin: 'Admin Studio',
};

const AppShell: React.FC = () => {
  const {
    route,
    user,
    emailVerificationNeeded,
    guestStudyUnlocked,
    userProfile,
    setSignInModalOpen,
    signOutUser,
    loadingData,
  } = useLms();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const studyBlocked =
    STUDY_GATED_ROUTES.has(route) &&
    ((user && emailVerificationNeeded) || (!user && !guestStudyUnlocked));

  if (route === 'landing') {
    return (
      <>
        <LandingPage />
        <SignInModal />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 flex">
      <StudentSidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Bar */}
        <header className="sticky top-0 z-30 h-16 bg-[#090D16]/90 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-slate-400 truncate">
              <span className="hidden sm:inline">Workspace</span>
              <span className="hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-semibold text-slate-100 truncate">
                {ROUTE_TITLES[route] ?? 'Dashboard'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs font-mono text-cyan-400 tabular-nums">
              {userProfile.xp} XP
            </span>
            {user ? (
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSignInModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold hover:bg-cyan-400 transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign In
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {loadingData ? (
            <div className="space-y-4">
              <div className="h-8 w-64 rounded bg-slate-800 animate-pulse" />
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-28 rounded-xl bg-[#111827] border border-slate-800 animate-pulse" />
                ))}
              </div>
            </div>
          ) : (
            <>
              {studyBlocked ? (
                <StudyAuthGate />
              ) : (
                <>
                  {route === 'overview' && <DashboardOverview />}
                  {route === 'my-learning' && <AllCoursesView onlyEnrolled />}
                  {route === 'roadmap' && <RoadmapView />}
                  {route === 'courses' && <AllCoursesView />}
                  {route === 'lesson' && <CourseLearningView />}
                  {route === 'projects' && <ProjectsView />}
                  {route === 'playground' && <CodingPlayground />}
                  {route === 'quizzes' && <QuizzesView />}
                  {route === 'certificates' && <CertificatesView />}
                  {route === 'bookmarks' && <BookmarksView />}
                  {route === 'achievements' && <AchievementsView />}
                  {route === 'settings' && <SettingsView />}
                  {route === 'admin' && <AdminDashboard />}
                </>
              )}
            </>
          )}
        </main>
      </div>

      <SignInModal />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <LmsProvider>
        <AppShell />
      </LmsProvider>
    </ErrorBoundary>
  );
}
