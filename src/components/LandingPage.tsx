import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Code2,
  FolderKanban,
  Layers,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import type { LearningTier } from '../types/lms';
import { calculateOverallProgress } from '../utils/lmsLogic';

const HERO_IMG = '/src/assets/images/hero_academy_workspace_1796544516379.jpg';
const COURSE_IMAGES: Record<'frontend' | 'backend' | 'fullstack', string> = {
  frontend: '/src/assets/images/course_frontend_ui_1796544516504.jpg',
  backend: '/src/assets/images/course_backend_systems_1796544516428.jpg',
  fullstack: '/src/assets/images/course_fullstack_cloud_1796544517192.jpg',
};

const STACK_ITEMS = [
  { name: 'HTML5 & CSS3', focus: 'Semantic landmarks, Flexbox, Grid, accessibility' },
  { name: 'JavaScript & TypeScript', focus: 'Async/await, Fetch API, strict types, generics' },
  { name: 'React & Next.js', focus: 'Hooks, App Router, Server Components, Server Actions' },
  { name: 'Node.js & Express', focus: 'REST APIs, middleware, JWT auth, validation' },
  { name: 'PostgreSQL & Prisma', focus: 'Relational modeling, SQL joins, indexes, migrations' },
  { name: 'Docker, Redis & CI/CD', focus: 'Containers, caching, automated pipelines, WebSockets' },
];

const FAQS = [
  {
    q: 'Do I need any prior coding experience to begin?',
    a: 'No. Level 1 starts with how the internet, DNS, and browsers work before guiding you step-by-step through HTML, CSS, JavaScript, and Git.',
  },
  {
    q: 'How does the interactive Coding Playground execute code safely?',
    a: 'Your HTML, CSS, JavaScript, and React code runs locally inside an isolated browser sandbox iframe—never on the application server.',
  },
  {
    q: 'How do certificates and prerequisite locks work?',
    a: 'Each course unlocks automatically as you complete its prerequisite level (administrators can also toggle prerequisite enforcement in Platform Settings). Earning a certificate requires completing every lesson and passing the course Final Exam.',
  },
  {
    q: 'Can instructors or admins add new courses and lessons?',
    a: 'Yes. Signed-in administrators have a complete Admin Studio with rich lesson block editors, quiz and question builders, project rubrics, announcements, and student progress reports.',
  },
];

export const LandingPage: React.FC = () => {
  const {
    courses,
    lessons,
    projects,
    progressMap,
    user,
    userProfile,
    setRoute,
    openCourse,
    setSignInModalOpen,
  } = useLms();

  const [selectedTier, setSelectedTier] = useState<LearningTier>('Beginner');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const overall = calculateOverallProgress(courses, lessons, progressMap);
  const tierCourses = courses.filter((c) => c.published && c.tier === selectedTier);

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-[#090D16]/90 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            DevPath Academy
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
            <a href="#roadmap-preview" className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0">
              Roadmap
            </a>
            <a href="#featured-courses" className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0">
              Courses
            </a>
            <button
              type="button"
              onClick={() => setRoute('playground')}
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Playground
            </button>
            <button
              type="button"
              onClick={() => setRoute('projects')}
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Projects
            </button>
            <a href="#faq" className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0">
              FAQ
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => (user ? setRoute('overview') : setSignInModalOpen(true))}
              className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-sm hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {user ? 'Open Dashboard' : 'Log In to Study'}
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 pt-14 pb-20">
          <div className="grid lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-sm font-medium text-cyan-400">
                9-Level Full-Stack Engineering Curriculum
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-slate-100 leading-[1.1] [text-wrap:balance]">
                Become a Full-Stack Developer
              </h1>
              <p className="text-base sm:text-lg text-slate-400 leading-relaxed max-w-xl">
                Go from your first HTML tag to architecting production React, Node.js, PostgreSQL, and Docker systems. Learn through guided lessons, a sandboxed Monaco code editor, 12 real projects, and verified exams.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setRoute('overview')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-sm hover:bg-cyan-400 transition-colors cursor-pointer"
                >
                  Start Learning
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#featured-courses"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-700 text-slate-200 font-medium text-sm hover:bg-slate-800/70 transition-colors"
                >
                  Explore Courses
                </a>
                {!user && (
                  <button
                    type="button"
                    onClick={() => setSignInModalOpen(true)}
                    className="text-sm font-medium text-slate-400 hover:text-cyan-400 transition-colors px-2 py-2 cursor-pointer"
                  >
                    Sign In to Sync Progress
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-800/80">
                <div>
                  <div className="text-2xl font-bold text-slate-100 tabular-nums">{courses.length}</div>
                  <div className="text-xs text-slate-400 mt-1">Structured Levels</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-100 tabular-nums">{projects.length}</div>
                  <div className="text-xs text-slate-400 mt-1">Portfolio Projects</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-100 tabular-nums">{lessons.length}</div>
                  <div className="text-xs text-slate-400 mt-1">Interactive Lessons</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[320px] rounded-xl overflow-hidden border border-slate-800 bg-[#111827]">
                {!heroImgFailed ? (
                  <img
                    src={HERO_IMG}
                    alt="Software engineering studio with multi-monitor architecture diagrams"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-900 via-[#0F172A] to-cyan-950/30">
                    <Code2 className="w-12 h-12 text-cyan-400 mb-3" />
                    <p className="text-sm font-medium text-slate-300">Interactive Full-Stack Studio</p>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-[#090D16]/25 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-cyan-400 font-medium">Sandboxed Practice Environment</p>
                    <p className="text-sm font-semibold text-slate-100 mt-0.5">
                      HTML, CSS, JavaScript &amp; React Live Preview
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoute('playground')}
                    className="px-3.5 py-2 rounded-lg bg-[#111827]/95 border border-slate-700 text-xs font-semibold text-slate-100 hover:border-cyan-500 transition-colors cursor-pointer"
                  >
                    Open Playground
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Learning Roadmap Preview */}
        <section id="roadmap-preview" className="border-t border-slate-800/80 bg-[#0C121E]">
          <div className="max-w-7xl mx-auto px-6 py-20 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-100">
                  Structured Learning Roadmap
                </h2>
                <p className="text-sm sm:text-base text-slate-400">
                  Progress deliberately from browser basics to distributed backend systems. Each tier unlocks the next stage as you build real competence.
                </p>
              </div>
              <div className="inline-flex flex-wrap items-center p-1 rounded-lg bg-[#111827] border border-slate-800 max-w-full">
                {(['Beginner', 'Intermediate', 'Advanced', 'Professional'] as LearningTier[]).map(
                  (tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setSelectedTier(tier)}
                      className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selectedTier === tier
                          ? 'bg-cyan-500 text-slate-950'
                          : 'text-slate-400 hover:text-slate-100'
                      }`}
                    >
                      {tier}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tierCourses.map((course) => {
                const courseLessons = lessons.filter((l) => l.courseId === course.id);
                return (
                  <div
                    key={course.id}
                    className="rounded-xl bg-[#111827] border border-slate-800 p-6 flex flex-col justify-between space-y-5"
                  >
                    <div className="space-y-3">
                      <div className="text-xs font-medium text-cyan-400 flex items-center gap-2">
                        <span>Level {course.level}</span>
                        <span aria-hidden="true">·</span>
                        <span>{course.estimatedHours} hrs</span>
                        <span aria-hidden="true">·</span>
                        <span>{courseLessons.length} lessons</span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-100">{course.title}</h3>
                      <p className="text-sm text-slate-400 leading-relaxed">{course.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openCourse(course.id)}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
                    >
                      Inspect Level {course.level}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Technology Stack Showcase */}
        <section className="max-w-7xl mx-auto px-6 py-20 space-y-8">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-100">
              Production Technology Stack
            </h2>
            <p className="text-sm sm:text-base text-slate-400">
              Learn the exact languages, frameworks, databases, and DevOps tools used by modern product teams.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {STACK_ITEMS.map((item, idx) => (
              <div
                key={item.name}
                className="rounded-xl bg-[#111827] border border-slate-800/90 p-5 flex items-start gap-4"
              >
                <span className="text-xs font-mono text-cyan-400 tabular-nums pt-0.5">
                  0{idx + 1}.
                </span>
                <div>
                  <h3 className="text-base font-semibold text-slate-100">{item.name}</h3>
                  <p className="text-sm text-slate-400 mt-1">{item.focus}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Featured Courses (All 9 Levels Preview) */}
        <section id="featured-courses" className="border-t border-slate-800/80 bg-[#0C121E]">
          <div className="max-w-7xl mx-auto px-6 py-20 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-100">
                  Complete 9-Level Curriculum
                </h2>
                <p className="text-sm sm:text-base text-slate-400">
                  Every module pairs beginner-friendly explanations with code exercises and assessments.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRoute('courses')}
                className="text-sm font-semibold text-cyan-400 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Browse All Courses &rarr;
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses
                .filter((c) => c.published)
                .map((course) => {
                  const imgSrc = COURSE_IMAGES[course.imageKey ?? 'frontend'];
                  const lessonCount = lessons.filter((l) => l.courseId === course.id).length;
                  return (
                    <article
                      key={course.id}
                      className="rounded-xl overflow-hidden bg-[#111827] border border-slate-800 flex flex-col justify-between"
                    >
                      <div>
                        <div className="aspect-[16/9] bg-slate-900 overflow-hidden relative">
                          <img
                            src={imgSrc}
                            alt={course.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover opacity-85"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#111827] via-transparent to-transparent" />
                        </div>
                        <div className="p-6 space-y-3">
                          <div className="text-xs text-slate-400 flex items-center gap-2">
                            <span className="text-cyan-400 font-semibold">Level {course.level}</span>
                            <span aria-hidden="true">·</span>
                            <span>{course.difficulty}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{lessonCount} lessons</span>
                          </div>
                          <h3 className="text-lg font-bold text-slate-100">{course.title}</h3>
                          <p className="text-sm text-slate-400 line-clamp-2">{course.description}</p>
                        </div>
                      </div>
                      <div className="px-6 pb-6 pt-2 flex items-center justify-between border-t border-slate-800/60">
                        <span className="text-xs font-mono text-slate-400 tabular-nums">
                          +{course.xpReward} XP
                        </span>
                        <button
                          type="button"
                          onClick={() => openCourse(course.id)}
                          className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-slate-100 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Open Course
                        </button>
                      </div>
                    </article>
                  );
                })}
            </div>
          </div>
        </section>

        {/* Student Progress Showcase + Why Learn With Us */}
        <section className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 rounded-xl bg-[#111827] border border-slate-800 p-6 space-y-6">
            <div className="space-y-1">
              <p className="text-xs font-medium text-cyan-400">Live Workspace Preview</p>
              <h2 className="text-xl font-bold text-slate-100">
                {user ? `${userProfile.displayName}'s Progress` : 'Your Learning Tracker'}
              </h2>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Overall Curriculum Completion</span>
                <span className="font-mono font-semibold text-cyan-400 tabular-nums">
                  {overall.overallPercentage}%
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all"
                  style={{ width: `${overall.overallPercentage}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-lg bg-[#090D16] border border-slate-800/80">
                <div className="text-xs text-slate-400">Lessons Completed</div>
                <div className="text-xl font-bold text-slate-100 tabular-nums mt-1">
                  {overall.completedLessons} / {overall.totalLessons}
                </div>
              </div>
              <div className="p-4 rounded-lg bg-[#090D16] border border-slate-800/80">
                <div className="text-xs text-slate-400">Earned XP</div>
                <div className="text-xl font-bold text-slate-100 tabular-nums mt-1">
                  {userProfile.xp} XP
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setRoute('overview')}
              className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Launch Student Dashboard
            </button>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-100">
              Why Learn With DevPath Academy
            </h2>
            <div className="grid sm:grid-cols-2 gap-5">
              <div className="p-5 rounded-xl bg-[#111827] border border-slate-800 space-y-2">
                <Terminal className="w-5 h-5 text-cyan-400" />
                <h3 className="font-semibold text-slate-100">Monaco Sandboxed Playground</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Write HTML, CSS, JavaScript, and React with real IntelliSense and instant isolated previewing.
                </p>
              </div>
              <div className="p-5 rounded-xl bg-[#111827] border border-slate-800 space-y-2">
                <Layers className="w-5 h-5 text-cyan-400" />
                <h3 className="font-semibold text-slate-100">Beginner-to-Staff Sequence</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Every concept uses clear English and real-world analogies before introducing production code.
                </p>
              </div>
              <div className="p-5 rounded-xl bg-[#111827] border border-slate-800 space-y-2">
                <FolderKanban className="w-5 h-5 text-cyan-400" />
                <h3 className="font-semibold text-slate-100">12 Guided Portfolio Builds</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Move beyond toy snippets by shipping calculators, REST APIs, e-commerce apps, and multi-tenant SaaS.
                </p>
              </div>
              <div className="p-5 rounded-xl bg-[#111827] border border-slate-800 space-y-2">
                <ShieldCheck className="w-5 h-5 text-cyan-400" />
                <h3 className="font-semibold text-slate-100">Verified Assessments &amp; Certificates</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Earn completion certificates only after finishing required lessons and passing course exams.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-t border-slate-800/80 bg-[#0C121E]">
          <div className="max-w-4xl mx-auto px-6 py-20 space-y-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 text-center">
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {FAQS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={item.q} className="rounded-xl bg-[#111827] border border-slate-800 overflow-hidden">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left font-semibold text-slate-100 hover:bg-slate-800/40 transition-colors cursor-pointer"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm text-slate-400 leading-relaxed">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-800/80 py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-400">
          <div className="flex items-center gap-2 font-semibold text-slate-200">
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <span>DevPath Academy</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <button type="button" onClick={() => setRoute('courses')} className="hover:text-slate-100 cursor-pointer">
              All Courses
            </button>
            <button type="button" onClick={() => setRoute('roadmap')} className="hover:text-slate-100 cursor-pointer">
              Learning Roadmap
            </button>
            <button type="button" onClick={() => setRoute('playground')} className="hover:text-slate-100 cursor-pointer">
              Coding Playground
            </button>
            <button type="button" onClick={() => setRoute('admin')} className="hover:text-slate-100 cursor-pointer">
              Admin Studio
            </button>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Check className="w-3.5 h-3.5 text-cyan-500" />
            <span>Full-Stack Developer LMS</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
