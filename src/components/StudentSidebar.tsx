import React from 'react';
import {
  Award,
  BookMarked,
  BookOpen,
  Code2,
  Compass,
  FolderKanban,
  GraduationCap,
  HelpCircle,
  Home,
  LayoutDashboard,
  Settings,
  Shield,
  Trophy,
  X,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import type { AppRoute } from '../types/lms';

const NAV_ITEMS: { route: AppRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { route: 'overview', label: 'Overview', icon: LayoutDashboard },
  { route: 'my-learning', label: 'My Learning', icon: GraduationCap },
  { route: 'roadmap', label: 'Learning Roadmap', icon: Compass },
  { route: 'courses', label: 'All Courses', icon: BookOpen },
  { route: 'projects', label: 'My Projects', icon: FolderKanban },
  { route: 'playground', label: 'Coding Playground', icon: Code2 },
  { route: 'quizzes', label: 'Quizzes & Exams', icon: HelpCircle },
  { route: 'certificates', label: 'Certificates', icon: Award },
  { route: 'bookmarks', label: 'Bookmarks', icon: BookMarked },
  { route: 'achievements', label: 'Achievements', icon: Trophy },
  { route: 'settings', label: 'Settings', icon: Settings },
];

export const StudentSidebar: React.FC<{
  mobileOpen: boolean;
  onCloseMobile: () => void;
}> = ({ mobileOpen, onCloseMobile }) => {
  const { route, setRoute, isAdmin, userProfile } = useLms();

  const handleNav = (next: AppRoute) => {
    setRoute(next);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[260px] shrink-0 bg-[#0C121E] border-r border-slate-800/80 flex flex-col justify-between transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full overflow-y-auto">
          <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/80 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('landing')}
              className="text-base font-bold tracking-tight text-slate-100 whitespace-nowrap cursor-pointer"
            >
              DevPath Academy
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation drawer"
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav aria-label="Student Dashboard Navigation" className="p-3 space-y-1 flex-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                route === item.route || (route === 'lesson' && item.route === 'courses');
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}

            <div className="pt-3 mt-3 border-t border-slate-800/80 space-y-1">
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  route === 'admin'
                    ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Shield className="w-4 h-4 shrink-0" />
                  <span>Admin Studio</span>
                </span>
                {isAdmin && (
                  <span className="text-[11px] font-mono text-cyan-400">Admin</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleNav('landing')}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Home className="w-4 h-4 shrink-0" />
                <span>Landing Home</span>
              </button>
            </div>
          </nav>

          <div className="p-4 border-t border-slate-800/80 text-xs text-slate-400 space-y-1">
            <div className="font-semibold text-slate-200 truncate">{userProfile.displayName}</div>
            <div className="font-mono tabular-nums text-cyan-400">
              {userProfile.xp} XP · {userProfile.streakDays}d streak
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
