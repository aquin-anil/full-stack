import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleAuthProvider,
} from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreError';
import { SEED_CHAPTERS, SEED_COURSES, SEED_LESSONS } from '../data/curriculum';
import {
  ACHIEVEMENT_DEFINITIONS,
  SEED_PROJECTS,
  SEED_QUIZZES,
} from '../data/assessmentsAndProjects';
import type {
  Achievement,
  ActivityItem,
  Announcement,
  AppRoute,
  Bookmark,
  Certificate,
  Chapter,
  Course,
  Enrollment,
  LeaderboardEntry,
  Lesson,
  LessonProgress,
  PlatformSettings,
  PlaygroundSnippet,
  Project,
  ProjectSubmission,
  Quiz,
  QuizAttempt,
  UserNote,
  UserProfile,
} from '../types/lms';
import {
  evaluateUnlockedBadges,
  gradeQuiz,
  isCertificateEligible,
  type GradedQuizResult,
} from '../utils/lmsLogic';
import { sanitizeBoundedString, validateProjectSubmissionInput } from '../utils/validation';

interface PlaygroundDraft {
  mode: 'web' | 'react';
  title: string;
  html: string;
  css: string;
  js: string;
  reactCode: string;
}

const DEFAULT_PLAYGROUND: PlaygroundDraft = {
  mode: 'web',
  title: 'Interactive Full-Stack Sandbox',
  html: `<main class="panel">
  <h1>DevPath Live Sandbox</h1>
  <p>Edit HTML, CSS, or JavaScript on the left and click Run Code.</p>
  <button id="counter-btn">Clicks: <span id="count">0</span></button>
</main>`,
  css: `.panel {
  max-width: 480px;
  margin: 24px auto;
  padding: 24px;
  border-radius: 12px;
  background: #111827;
  border: 1px solid #1e293b;
}
h1 { margin: 0 0 8px; color: #38bdf8; font-size: 1.5rem; }
p { color: #cbd5e1; line-height: 1.5; }
button {
  margin-top: 12px;
  padding: 10px 18px;
  border-radius: 8px;
  border: none;
  background: #06b6d4;
  color: #090d16;
  font-weight: 700;
  cursor: pointer;
}`,
  js: `let count = 0;
const btn = document.getElementById('counter-btn');
const label = document.getElementById('count');
btn?.addEventListener('click', () => {
  count += 1;
  if (label) label.textContent = String(count);
  console.log('Button clicked:', count);
});`,
  reactCode: `function CourseTracker() {
  const [lessonsDone, setLessonsDone] = React.useState(2);
  const total = 10;
  const pct = Math.round((lessonsDone / total) * 100);

  return (
    <div style={{ maxWidth: 440, margin: '24px auto', padding: 24, background: '#111827', borderRadius: 12, border: '1px solid #1e293b' }}>
      <h2 style={{ margin: '0 0 8px', color: '#38bdf8' }}>React Live Playground</h2>
      <p style={{ color: '#cbd5e1' }}>Progress: {lessonsDone}/{total} lessons ({pct}%)</p>
      <div style={{ height: 8, background: '#1e293b', borderRadius: 999, overflow: 'hidden', marginBottom: 16 }}>
        <div style={{ width: pct + '%', height: '100%', background: '#06b6d4' }} />
      </div>
      <button
        onClick={() => setLessonsDone((n) => Math.min(total, n + 1))}
        style={{ padding: '8px 16px', background: '#06b6d4', color: '#090d16', border: 'none', borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}
      >
        Complete Next Lesson
      </button>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<CourseTracker />);`,
};

const DEFAULT_SETTINGS: PlatformSettings = {
  enforcePrerequisites: true,
  allowGuestPreview: true,
  platformName: 'DevPath Academy',
  updatedAt: new Date().toISOString(),
};

const SEED_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1-launch',
    title: 'Full 9-Level Curriculum & Sandboxed Playground Live',
    body: 'All nine levels from Web Fundamentals to Distributed Systems & Scale are now open with interactive Monaco coding exercises and project checklists.',
    category: 'Release',
    published: true,
    authorUid: 'system',
    createdAt: '2026-12-01T10:00:00Z',
  },
  {
    id: 'ann-2-capstone',
    title: 'New Capstone Rubric: Production Multi-Tenant SaaS',
    body: 'Level 9 learners can now complete the 12th capstone project covering RBAC, Redis caching, Docker packaging, and CI/CD gates.',
    category: 'Curriculum',
    published: true,
    authorUid: 'system',
    createdAt: '2026-12-04T14:30:00Z',
  },
];

const GUEST_STORAGE_KEY = 'devpath_guest_state_v1';

interface GuestPersistedState {
  progressMap: Record<string, LessonProgress>;
  enrollments: Record<string, Enrollment>;
  quizAttempts: QuizAttempt[];
  projectSubmissions: Record<string, ProjectSubmission>;
  bookmarks: Record<string, Bookmark>;
  notes: Record<string, UserNote>;
  certificates: Certificate[];
  achievements: Achievement[];
  snippets: PlaygroundSnippet[];
  xp: number;
  streakDays: number;
  studyMinutes: number;
  dailyGoalMinutes: number;
  targetRole: string;
}

function createInitialGuestState(): GuestPersistedState {
  return {
    progressMap: {},
    enrollments: {},
    quizAttempts: [],
    projectSubmissions: {},
    bookmarks: {},
    notes: {},
    certificates: [],
    achievements: [],
    snippets: [],
    xp: 0,
    streakDays: 0,
    studyMinutes: 0,
    dailyGoalMinutes: 45,
    targetRole: 'Full-Stack Developer',
  };
}

function loadGuestState(): GuestPersistedState {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return createInitialGuestState();
    return { ...createInitialGuestState(), ...JSON.parse(raw) };
  } catch {
    return createInitialGuestState();
  }
}

interface LmsContextValue {
  route: AppRoute;
  setRoute: (route: AppRoute) => void;
  activeCourseId: string;
  activeLessonId: string;
  openCourse: (courseId: string, lessonId?: string) => void;
  openLessonInPlayground: (lesson: Lesson) => void;

  user: User | null;
  userProfile: UserProfile;
  authReady: boolean;
  isAdmin: boolean;
  authError: string | null;
  authNotice: string | null;
  emailVerificationNeeded: boolean;
  guestStudyUnlocked: boolean;
  unlockGuestStudy: () => void;
  signInModalOpen: boolean;
  setSignInModalOpen: (open: boolean) => void;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (displayName: string, email: string, password: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshVerificationStatus: () => Promise<void>;
  signOutUser: () => Promise<void>;

  loadingData: boolean;
  courses: Course[];
  chapters: Chapter[];
  lessons: Lesson[];
  quizzes: Quiz[];
  projects: Project[];
  announcements: Announcement[];
  settings: PlatformSettings;
  leaderboard: LeaderboardEntry[];
  adminStudents: UserProfile[];

  progressMap: Record<string, LessonProgress>;
  enrollments: Record<string, Enrollment>;
  quizAttempts: QuizAttempt[];
  projectSubmissions: Record<string, ProjectSubmission>;
  bookmarks: Record<string, Bookmark>;
  notes: Record<string, UserNote>;
  certificates: Certificate[];
  achievements: Achievement[];
  snippets: PlaygroundSnippet[];
  activities: ActivityItem[];

  playgroundDraft: PlaygroundDraft;
  setPlaygroundDraft: React.Dispatch<React.SetStateAction<PlaygroundDraft>>;

  enrollInCourse: (courseId: string) => Promise<void>;
  toggleLessonComplete: (lesson: Lesson) => Promise<void>;
  toggleBookmark: (lesson: Lesson) => Promise<void>;
  saveLessonNote: (lesson: Lesson, content: string) => Promise<void>;
  submitQuizAttempt: (
    quiz: Quiz,
    selectedAnswers: Record<string, number>
  ) => Promise<GradedQuizResult>;
  updateProjectProgress: (
    project: Project,
    updates: {
      completedSteps?: string[];
      repoUrl?: string;
      liveUrl?: string;
      notes?: string;
      submit?: boolean;
    }
  ) => Promise<{ ok: boolean; error?: string }>;
  claimCourseCertificate: (course: Course) => Promise<{ ok: boolean; error?: string }>;
  savePlaygroundSnippet: (title: string) => Promise<void>;
  loadPlaygroundSnippet: (snippet: PlaygroundSnippet) => void;
  deletePlaygroundSnippet: (snippetId: string) => Promise<void>;
  updateProfilePreferences: (updates: {
    displayName: string;
    dailyGoalMinutes: number;
    targetRole: string;
  }) => Promise<void>;

  // Admin actions
  upsertCourse: (course: Course) => Promise<void>;
  deleteCourse: (courseId: string) => Promise<void>;
  upsertChapter: (chapter: Chapter) => Promise<void>;
  deleteChapter: (courseId: string, chapterId: string) => Promise<void>;
  upsertLesson: (lesson: Lesson) => Promise<void>;
  deleteLesson: (courseId: string, lessonId: string) => Promise<void>;
  upsertQuiz: (quiz: Quiz) => Promise<void>;
  deleteQuiz: (quizId: string) => Promise<void>;
  upsertProject: (project: Project) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  createAnnouncement: (input: {
    title: string;
    body: string;
    category: Announcement['category'];
  }) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
  updatePlatformSettings: (next: Partial<PlatformSettings>) => Promise<void>;
  syncSeedCurriculumToFirestore: () => Promise<void>;
  loadAdminStudents: () => Promise<void>;
  updateProjectSubmissionStatus: (
    userId: string,
    projectId: string,
    status: ProjectSubmission['status']
  ) => Promise<void>;
}

const LmsContext = createContext<LmsContextValue | null>(null);

export const LmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<AppRoute>('landing');
  const [activeCourseId, setActiveCourseId] = useState<string>(SEED_COURSES[0].id);
  const [activeLessonId, setActiveLessonId] = useState<string>(SEED_LESSONS[0].id);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [emailVerificationNeeded, setEmailVerificationNeeded] = useState(false);
  const [guestStudyUnlocked, setGuestStudyUnlocked] = useState<boolean>(() => {
    try {
      return new URLSearchParams(window.location.search).get('autostart') === '1';
    } catch {
      return false;
    }
  });
  const [signInModalOpen, setSignInModalOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  const [courses, setCourses] = useState<Course[]>(SEED_COURSES);
  const [chapters, setChapters] = useState<Chapter[]>(SEED_CHAPTERS);
  const [lessons, setLessons] = useState<Lesson[]>(SEED_LESSONS);
  const [quizzes, setQuizzes] = useState<Quiz[]>(SEED_QUIZZES);
  const [projects, setProjects] = useState<Project[]>(SEED_PROJECTS);
  const [announcements, setAnnouncements] = useState<Announcement[]>(SEED_ANNOUNCEMENTS);
  const [settings, setSettings] = useState<PlatformSettings>(DEFAULT_SETTINGS);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [adminStudents, setAdminStudents] = useState<UserProfile[]>([]);

  const [guestState, setGuestState] = useState<GuestPersistedState>(() => loadGuestState());
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const g = loadGuestState();
    return {
      uid: 'guest',
      displayName: 'Guest Learner',
      xp: g.xp,
      streakDays: g.streakDays,
      studyMinutes: g.studyMinutes,
      dailyGoalMinutes: g.dailyGoalMinutes,
      targetRole: g.targetRole,
      lastActiveDate: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  });

  const [progressMap, setProgressMap] = useState<Record<string, LessonProgress>>(
    () => guestState.progressMap
  );
  const [enrollments, setEnrollments] = useState<Record<string, Enrollment>>(
    () => guestState.enrollments
  );
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>(
    () => guestState.quizAttempts
  );
  const [projectSubmissions, setProjectSubmissions] = useState<Record<string, ProjectSubmission>>(
    () => guestState.projectSubmissions
  );
  const [bookmarks, setBookmarks] = useState<Record<string, Bookmark>>(
    () => guestState.bookmarks
  );
  const [notes, setNotes] = useState<Record<string, UserNote>>(() => guestState.notes);
  const [certificates, setCertificates] = useState<Certificate[]>(
    () => guestState.certificates
  );
  const [achievements, setAchievements] = useState<Achievement[]>(
    () => guestState.achievements
  );
  const [snippets, setSnippets] = useState<PlaygroundSnippet[]>(() => guestState.snippets);
  const [playgroundDraft, setPlaygroundDraft] = useState<PlaygroundDraft>(DEFAULT_PLAYGROUND);

  // Sync guest state to localStorage only when unauthenticated
  useEffect(() => {
    if (user) return;
    const next: GuestPersistedState = {
      progressMap,
      enrollments,
      quizAttempts,
      projectSubmissions,
      bookmarks,
      notes,
      certificates,
      achievements,
      snippets,
      xp: userProfile.xp,
      streakDays: userProfile.streakDays,
      studyMinutes: userProfile.studyMinutes,
      dailyGoalMinutes: userProfile.dailyGoalMinutes,
      targetRole: userProfile.targetRole,
    };
    try {
      localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  }, [
    user,
    progressMap,
    enrollments,
    quizAttempts,
    projectSubmissions,
    bookmarks,
    notes,
    certificates,
    achievements,
    snippets,
    userProfile,
  ]);

  // Support ?autostart=1 for automated test workflows
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      setRoute('overview');
    }
  }, []);

  // Load public catalog extensions & settings from Firestore gracefully
  const loadPublicCatalog = useCallback(async () => {
    try {
      const settingsDoc = await getDoc(doc(db, 'settings', 'platform'));
      if (settingsDoc.exists()) {
        const data = settingsDoc.data();
        setSettings({
          enforcePrerequisites: Boolean(data.enforcePrerequisites ?? true),
          allowGuestPreview: Boolean(data.allowGuestPreview ?? true),
          platformName: String(data.platformName ?? 'DevPath Academy'),
          updatedAt: new Date().toISOString(),
        });
      }

      const [coursesSnap, quizzesSnap, projectsSnap, annSnap, lbSnap] = await Promise.all([
        getDocs(collection(db, 'courses')),
        getDocs(collection(db, 'quizzes')),
        getDocs(collection(db, 'projects')),
        getDocs(collection(db, 'announcements')),
        getDocs(collection(db, 'leaderboard')),
      ]);

      if (!coursesSnap.empty) {
        const remoteCourses = coursesSnap.docs.map((d) => d.data() as Course);
        const mergedMap = new Map<string, Course>();
        SEED_COURSES.forEach((c) => mergedMap.set(c.id, c));
        remoteCourses.forEach((c) => mergedMap.set(c.id, c));
        setCourses(Array.from(mergedMap.values()).sort((a, b) => a.order - b.order));

        const chapterAcc = new Map<string, Chapter>();
        SEED_CHAPTERS.forEach((ch) => chapterAcc.set(ch.id, ch));
        const lessonAcc = new Map<string, Lesson>();
        SEED_LESSONS.forEach((l) => lessonAcc.set(l.id, l));

        await Promise.all(
          remoteCourses.map(async (c) => {
            try {
              const [chSnap, lSnap] = await Promise.all([
                getDocs(collection(db, 'courses', c.id, 'chapters')),
                getDocs(collection(db, 'courses', c.id, 'lessons')),
              ]);
              chSnap.docs.forEach((d) => chapterAcc.set(d.id, d.data() as Chapter));
              lSnap.docs.forEach((d) => lessonAcc.set(d.id, d.data() as Lesson));
            } catch {
              // Ignore unpublished subcollections for non-admins
            }
          })
        );
        setChapters(Array.from(chapterAcc.values()).sort((a, b) => a.order - b.order));
        setLessons(Array.from(lessonAcc.values()).sort((a, b) => a.order - b.order));
      }

      if (!quizzesSnap.empty) {
        const merged = new Map<string, Quiz>();
        SEED_QUIZZES.forEach((q) => merged.set(q.id, q));
        quizzesSnap.docs.forEach((d) => merged.set(d.id, d.data() as Quiz));
        setQuizzes(Array.from(merged.values()));
      }

      if (!projectsSnap.empty) {
        const merged = new Map<string, Project>();
        SEED_PROJECTS.forEach((p) => merged.set(p.id, p));
        projectsSnap.docs.forEach((d) => merged.set(d.id, d.data() as Project));
        setProjects(Array.from(merged.values()).sort((a, b) => a.order - b.order));
      }

      if (!annSnap.empty) {
        const remoteAnns = annSnap.docs.map((d) => ({
          ...(d.data() as Omit<Announcement, 'createdAt'>),
          createdAt:
            typeof d.data().createdAt?.toDate === 'function'
              ? d.data().createdAt.toDate().toISOString()
              : String(d.data().createdAt ?? new Date().toISOString()),
        }));
        setAnnouncements(remoteAnns);
      }

      if (!lbSnap.empty) {
        const entries = lbSnap.docs
          .map((d) => ({
            ...(d.data() as Omit<LeaderboardEntry, 'updatedAt'>),
            updatedAt:
              typeof d.data().updatedAt?.toDate === 'function'
                ? d.data().updatedAt.toDate().toISOString()
                : String(d.data().updatedAt ?? new Date().toISOString()),
          }))
          .sort((a, b) => b.xp - a.xp)
          .slice(0, 20);
        setLeaderboard(entries);
      }
    } catch {
      // Keep deterministic seed curriculum available offline / before admin sync
    }
  }, []);

  useEffect(() => {
    void loadPublicCatalog();
  }, [loadPublicCatalog]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setIsAdmin(false);
        setEmailVerificationNeeded(false);
        const g = loadGuestState();
        setGuestState(g);
        setProgressMap(g.progressMap);
        setEnrollments(g.enrollments);
        setQuizAttempts(g.quizAttempts);
        setProjectSubmissions(g.projectSubmissions);
        setBookmarks(g.bookmarks);
        setNotes(g.notes);
        setCertificates(g.certificates);
        setAchievements(g.achievements);
        setSnippets(g.snippets);
        setUserProfile({
          uid: 'guest',
          displayName: 'Guest Learner',
          xp: g.xp,
          streakDays: g.streakDays,
          studyMinutes: g.studyMinutes,
          dailyGoalMinutes: g.dailyGoalMinutes,
          targetRole: g.targetRole,
          lastActiveDate: new Date().toISOString().slice(0, 10),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        return;
      }

      if (!firebaseUser.emailVerified) {
        setIsAdmin(false);
        setEmailVerificationNeeded(true);
        setLoadingData(false);
        return;
      }
      setEmailVerificationNeeded(false);

      setLoadingData(true);
      try {
        const uid = firebaseUser.uid;
        const email = firebaseUser.email ?? '';
        const displayName = sanitizeBoundedString(
          firebaseUser.displayName || email.split('@')[0] || 'Developer',
          120
        );

        let adminFlag =
          Boolean(firebaseUser.emailVerified) && email === BOOTSTRAPPED_ADMIN_EMAIL;
        if (!adminFlag && firebaseUser.emailVerified) {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', uid));
            if (adminSnap.exists()) adminFlag = true;
          } catch {
            // Not an admin
          }
        }
        setIsAdmin(adminFlag);

        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);
        const today = new Date().toISOString().slice(0, 10);

        if (!userSnap.exists()) {
          const batch = writeBatch(db);
          batch.set(userRef, {
            uid,
            displayName,
            photoURL: firebaseUser.photoURL ?? '',
            xp: 0,
            streakDays: 1,
            studyMinutes: 0,
            dailyGoalMinutes: 45,
            targetRole: 'Full-Stack Developer',
            lastActiveDate: today,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          if (email) {
            batch.set(doc(db, 'users', uid, 'private', 'info'), {
              uid,
              email,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          batch.set(doc(db, 'leaderboard', uid), {
            uid,
            displayName,
            xp: 0,
            streakDays: 1,
            completedLessons: 0,
            updatedAt: serverTimestamp(),
          });
          await batch.commit();
        }

        const freshUserSnap = await getDoc(userRef);
        if (freshUserSnap.exists()) {
          const d = freshUserSnap.data();
          setUserProfile({
            uid,
            displayName: String(d.displayName ?? displayName),
            photoURL: String(d.photoURL ?? ''),
            xp: Number(d.xp ?? 0),
            streakDays: Number(d.streakDays ?? 1),
            studyMinutes: Number(d.studyMinutes ?? 0),
            dailyGoalMinutes: Number(d.dailyGoalMinutes ?? 45),
            targetRole: String(d.targetRole ?? 'Full-Stack Developer'),
            lastActiveDate: String(d.lastActiveDate ?? today),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }

        const [
          enrollSnap,
          progSnap,
          quizSnap,
          projSnap,
          bmSnap,
          noteSnap,
          certSnap,
          achSnap,
          snipSnap,
        ] = await Promise.all([
          getDocs(collection(db, 'users', uid, 'enrollments')),
          getDocs(collection(db, 'users', uid, 'lessonProgress')),
          getDocs(
            collection(db, 'users', uid, 'quizAttempts')
          ),
          getDocs(collection(db, 'users', uid, 'projectSubmissions')),
          getDocs(collection(db, 'users', uid, 'bookmarks')),
          getDocs(collection(db, 'users', uid, 'notes')),
          getDocs(collection(db, 'users', uid, 'certificates')),
          getDocs(collection(db, 'users', uid, 'achievements')),
          getDocs(collection(db, 'users', uid, 'playgrounds')),
        ]);

        const enrollMap: Record<string, Enrollment> = {};
        enrollSnap.docs.forEach((d) => {
          const data = d.data();
          enrollMap[d.id] = {
            courseId: String(data.courseId),
            userId: uid,
            status: data.status === 'completed' ? 'completed' : 'active',
            enrolledAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
        });
        setEnrollments(enrollMap);

        const nextProg: Record<string, LessonProgress> = {};
        progSnap.docs.forEach((d) => {
          const data = d.data();
          nextProg[d.id] = {
            lessonId: String(data.lessonId),
            courseId: String(data.courseId),
            userId: uid,
            completed: Boolean(data.completed),
            studyMinutes: Number(data.studyMinutes ?? 0),
            updatedAt: new Date().toISOString(),
          };
        });
        setProgressMap(nextProg);

        setQuizAttempts(
          quizSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              quizId: String(data.quizId),
              courseId: String(data.courseId),
              userId: uid,
              score: Number(data.score ?? 0),
              correctCount: Number(data.correctCount ?? 0),
              totalQuestions: Number(data.totalQuestions ?? 1),
              passed: Boolean(data.passed),
              createdAt:
                typeof data.createdAt?.toDate === 'function'
                  ? data.createdAt.toDate().toISOString()
                  : new Date().toISOString(),
            };
          })
        );

        const projMap: Record<string, ProjectSubmission> = {};
        projSnap.docs.forEach((d) => {
          const data = d.data();
          projMap[d.id] = {
            projectId: String(data.projectId),
            userId: uid,
            completedSteps: Array.isArray(data.completedSteps) ? data.completedSteps : [],
            repoUrl: String(data.repoUrl ?? ''),
            liveUrl: String(data.liveUrl ?? ''),
            notes: String(data.notes ?? ''),
            status: data.status ?? 'in_progress',
            updatedAt: new Date().toISOString(),
          };
        });
        setProjectSubmissions(projMap);

        const bmMap: Record<string, Bookmark> = {};
        bmSnap.docs.forEach((d) => {
          const data = d.data();
          bmMap[d.id] = {
            lessonId: String(data.lessonId),
            courseId: String(data.courseId),
            title: String(data.title),
            userId: uid,
            createdAt: new Date().toISOString(),
          };
        });
        setBookmarks(bmMap);

        const noteMap: Record<string, UserNote> = {};
        noteSnap.docs.forEach((d) => {
          const data = d.data();
          noteMap[d.id] = {
            lessonId: String(data.lessonId),
            courseId: String(data.courseId),
            userId: uid,
            content: String(data.content ?? ''),
            updatedAt: new Date().toISOString(),
          };
        });
        setNotes(noteMap);

        setCertificates(
          certSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              courseId: String(data.courseId),
              courseTitle: String(data.courseTitle),
              userId: uid,
              learnerName: String(data.learnerName),
              certificateCode: String(data.certificateCode),
              issuedAt:
                typeof data.issuedAt?.toDate === 'function'
                  ? data.issuedAt.toDate().toISOString()
                  : new Date().toISOString(),
            };
          })
        );

        setAchievements(
          achSnap.docs.map((d) => ({
            id: d.id,
            userId: uid,
            badgeKey: String(d.data().badgeKey),
            title: String(d.data().title),
            unlockedAt: new Date().toISOString(),
          }))
        );

        setSnippets(
          snipSnap.docs.map((d) => ({
            id: d.id,
            userId: uid,
            title: String(d.data().title),
            mode: d.data().mode === 'react' ? 'react' : 'web',
            html: String(d.data().html ?? ''),
            css: String(d.data().css ?? ''),
            js: String(d.data().js ?? ''),
            reactCode: String(d.data().reactCode ?? ''),
            updatedAt: new Date().toISOString(),
          }))
        );
      } catch (err) {
        console.error('Error hydrating learner workspace:', err);
      } finally {
        setLoadingData(false);
      }
    });

    return () => unsub();
  }, []);

  const unlockGuestStudy = useCallback(() => {
    setGuestStudyUnlocked(true);
  }, []);

  const formatAuthError = (error: unknown, providerLabel: string): string => {
    const code = (error as { code?: string })?.code ?? '';
    if (code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found') {
      return `${providerLabel} login is not enabled yet in Firebase Console → Authentication → Sign-in method.`;
    }
    if (code === 'auth/account-exists-with-different-credential') {
      return 'An account with this email already exists using a different sign-in method. Please sign in with that provider first.';
    }
    if (code === 'auth/popup-closed-by-user') {
      return 'Sign-in window was closed before finishing.';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'Incorrect email or password. Please check your details or use Forgot Password.';
    }
    return error instanceof Error ? error.message : 'Sign in failed. Please try again.';
  };

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setAuthNotice(null);
    try {
      await signInWithPopup(auth, googleAuthProvider);
      setSignInModalOpen(false);
    } catch (error) {
      setAuthError(formatAuthError(error, 'Google'));
    }
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    setAuthNotice(null);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (cred.user.emailVerified) {
        setSignInModalOpen(false);
      } else {
        setAuthNotice('Signed in. Please verify your email address to unlock study syncing.');
      }
    } catch (error) {
      setAuthError(formatAuthError(error, 'Email/Password'));
    }
  }, []);

  const signUpWithEmail = useCallback(async (displayName: string, email: string, password: string) => {
    setAuthError(null);
    setAuthNotice(null);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (displayName.trim()) {
        await updateProfile(cred.user, { displayName: sanitizeBoundedString(displayName, 120) });
      }
      await sendEmailVerification(cred.user);
      setAuthNotice('Account created! Please check your inbox for the verification link.');
    } catch (error) {
      setAuthError(formatAuthError(error, 'Email/Password'));
    }
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    setAuthError(null);
    setAuthNotice(null);
    if (!email.trim()) {
      setAuthError('Please enter your email address first.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setAuthNotice('Password reset link sent! Check your email inbox.');
    } catch (error) {
      setAuthError(formatAuthError(error, 'Email/Password'));
    }
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    setAuthError(null);
    setAuthNotice(null);
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
      setAuthNotice('Verification email sent again. Check your inbox or spam folder.');
    } catch (error) {
      setAuthError(formatAuthError(error, 'Email Verification'));
    }
  }, []);

  const refreshVerificationStatus = useCallback(async () => {
    setAuthError(null);
    setAuthNotice(null);
    if (!auth.currentUser) return;
    try {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      if (auth.currentUser.emailVerified) {
        setEmailVerificationNeeded(false);
        setSignInModalOpen(false);
      } else {
        setAuthError('Email is still unverified. Click the link in your email, then try again.');
      }
    } catch (error) {
      setAuthError(formatAuthError(error, 'Verification Check'));
    }
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setEmailVerificationNeeded(false);
    setAuthNotice(null);
    setAuthError(null);
    setRoute('landing');
  }, []);

  const openCourse = useCallback(
    (courseId: string, lessonId?: string) => {
      setActiveCourseId(courseId);
      if (lessonId) {
        setActiveLessonId(lessonId);
      } else {
        const firstLesson = lessons
          .filter((l) => l.courseId === courseId)
          .sort((a, b) => a.order - b.order)[0];
        if (firstLesson) {
          setActiveLessonId(firstLesson.id);
        }
      }
      setRoute('lesson');
    },
    [lessons]
  );

  const openLessonInPlayground = useCallback((lesson: Lesson) => {
    const lang = lesson.exerciseLanguage;
    setPlaygroundDraft((prev) => ({
      ...prev,
      title: `${lesson.title} — Exercise`,
      mode: lang === 'javascript' && lesson.exerciseStarterCode.includes('ReactDOM') ? 'react' : 'web',
      html:
        lang === 'html'
          ? lesson.exerciseStarterCode
          : `<div class="exercise-box">\n  <h2>${lesson.exerciseTitle}</h2>\n  <p>Open the Console tab below to inspect script output.</p>\n</div>`,
      css:
        lang === 'css'
          ? lesson.exerciseStarterCode
          : prev.css,
      js:
        lang === 'javascript' || lang === 'typescript' || lang === 'sql'
          ? lesson.exerciseStarterCode
          : prev.js,
      reactCode:
        lesson.exerciseStarterCode.includes('ReactDOM')
          ? lesson.exerciseStarterCode
          : prev.reactCode,
    }));
    setRoute('playground');
  }, []);

  const syncBadgesAndStats = useCallback(
    async (params: {
      nextProgressMap: Record<string, LessonProgress>;
      nextQuizAttempts: QuizAttempt[];
      nextProjectSubmissions: Record<string, ProjectSubmission>;
      xpDelta: number;
      studyMinutesDelta: number;
    }) => {
      const completedLessonIds = Object.values(params.nextProgressMap)
        .filter((p) => p.completed)
        .map((p) => p.lessonId);
      const passedQuizCount = params.nextQuizAttempts.filter((a) => a.passed).length;
      const submittedProjectCount = Object.values(params.nextProjectSubmissions).filter(
        (s) => s.status === 'submitted' || s.status === 'approved'
      ).length;

      const today = new Date().toISOString().slice(0, 10);
      const nextStreak = Math.max(1, userProfile.streakDays);
      const nextXp = Math.max(0, userProfile.xp + params.xpDelta);
      const nextMinutes = Math.max(0, userProfile.studyMinutes + params.studyMinutesDelta);

      const unlockedKeys = evaluateUnlockedBadges({
        completedLessonIds,
        lessons,
        passedQuizCount,
        submittedProjectCount,
        streakDays: nextStreak,
      });

      const existingKeys = new Set(achievements.map((a) => a.badgeKey));
      const newBadges = ACHIEVEMENT_DEFINITIONS.filter(
        (def) => unlockedKeys.includes(def.badgeKey) && !existingKeys.has(def.badgeKey)
      );

      setUserProfile((prev) => ({
        ...prev,
        xp: nextXp,
        streakDays: nextStreak,
        studyMinutes: nextMinutes,
        lastActiveDate: today,
        updatedAt: new Date().toISOString(),
      }));

      if (newBadges.length > 0) {
        const added: Achievement[] = newBadges.map((b) => ({
          id: b.badgeKey,
          userId: user?.uid ?? 'guest',
          badgeKey: b.badgeKey,
          title: b.title,
          unlockedAt: new Date().toISOString(),
        }));
        setAchievements((prev) => [...prev, ...added]);
      }

      if (user) {
        const uid = user.uid;
        try {
          await updateDoc(doc(db, 'users', uid), {
            xp: nextXp,
            streakDays: nextStreak,
            studyMinutes: nextMinutes,
            lastActiveDate: today,
            updatedAt: serverTimestamp(),
          });
          await setDoc(doc(db, 'leaderboard', uid), {
            uid,
            displayName: userProfile.displayName,
            xp: nextXp,
            streakDays: nextStreak,
            completedLessons: completedLessonIds.length,
            updatedAt: serverTimestamp(),
          });
          for (const badge of newBadges) {
            await setDoc(doc(db, 'users', uid, 'achievements', badge.badgeKey), {
              id: badge.badgeKey,
              userId: uid,
              badgeKey: badge.badgeKey,
              title: badge.title,
              unlockedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
        }
      }
    },
    [achievements, lessons, user, userProfile.displayName, userProfile.streakDays, userProfile.studyMinutes, userProfile.xp]
  );

  const enrollInCourse = useCallback(
    async (courseId: string) => {
      const now = new Date().toISOString();
      const record: Enrollment = {
        courseId,
        userId: user?.uid ?? 'guest',
        status: 'active',
        enrolledAt: now,
        updatedAt: now,
      };
      setEnrollments((prev) => ({ ...prev, [courseId]: record }));

      if (user) {
        const path = `users/${user.uid}/enrollments/${courseId}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'enrollments', courseId), {
            courseId,
            userId: user.uid,
            status: 'active',
            enrolledAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      }
    },
    [user]
  );

  const toggleLessonComplete = useCallback(
    async (lesson: Lesson) => {
      const existing = progressMap[lesson.id];
      const nextCompleted = !existing?.completed;
      const now = new Date().toISOString();
      const updatedRecord: LessonProgress = {
        lessonId: lesson.id,
        courseId: lesson.courseId,
        userId: user?.uid ?? 'guest',
        completed: nextCompleted,
        studyMinutes: nextCompleted ? lesson.durationMinutes : 0,
        completedAt: nextCompleted ? now : undefined,
        updatedAt: now,
      };
      const nextMap = { ...progressMap, [lesson.id]: updatedRecord };
      setProgressMap(nextMap);

      if (!enrollments[lesson.courseId]) {
        await enrollInCourse(lesson.courseId);
      }

      if (user) {
        const path = `users/${user.uid}/lessonProgress/${lesson.id}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'lessonProgress', lesson.id), {
            lessonId: lesson.id,
            courseId: lesson.courseId,
            userId: user.uid,
            completed: nextCompleted,
            studyMinutes: updatedRecord.studyMinutes,
            ...(nextCompleted ? { completedAt: serverTimestamp() } : {}),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      }

      await syncBadgesAndStats({
        nextProgressMap: nextMap,
        nextQuizAttempts: quizAttempts,
        nextProjectSubmissions: projectSubmissions,
        xpDelta: nextCompleted ? lesson.xpReward : -lesson.xpReward,
        studyMinutesDelta: nextCompleted ? lesson.durationMinutes : -lesson.durationMinutes,
      });
    },
    [enrollInCourse, enrollments, progressMap, projectSubmissions, quizAttempts, syncBadgesAndStats, user]
  );

  const toggleBookmark = useCallback(
    async (lesson: Lesson) => {
      const exists = Boolean(bookmarks[lesson.id]);
      if (exists) {
        const next = { ...bookmarks };
        delete next[lesson.id];
        setBookmarks(next);
        if (user) {
          try {
            await deleteDoc(doc(db, 'users', user.uid, 'bookmarks', lesson.id));
          } catch (err) {
            handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/bookmarks/${lesson.id}`);
          }
        }
      } else {
        const record: Bookmark = {
          lessonId: lesson.id,
          courseId: lesson.courseId,
          title: lesson.title,
          userId: user?.uid ?? 'guest',
          createdAt: new Date().toISOString(),
        };
        setBookmarks((prev) => ({ ...prev, [lesson.id]: record }));
        if (user) {
          try {
            await setDoc(doc(db, 'users', user.uid, 'bookmarks', lesson.id), {
              lessonId: lesson.id,
              courseId: lesson.courseId,
              title: sanitizeBoundedString(lesson.title, 180),
              userId: user.uid,
              createdAt: serverTimestamp(),
            });
          } catch (err) {
            handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/bookmarks/${lesson.id}`);
          }
        }
      }
    },
    [bookmarks, user]
  );

  const saveLessonNote = useCallback(
    async (lesson: Lesson, content: string) => {
      const safeContent = sanitizeBoundedString(content, 6000);
      const record: UserNote = {
        lessonId: lesson.id,
        courseId: lesson.courseId,
        userId: user?.uid ?? 'guest',
        content: safeContent,
        updatedAt: new Date().toISOString(),
      };
      setNotes((prev) => ({ ...prev, [lesson.id]: record }));
      if (user) {
        try {
          await setDoc(doc(db, 'users', user.uid, 'notes', lesson.id), {
            lessonId: lesson.id,
            courseId: lesson.courseId,
            userId: user.uid,
            content: safeContent,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/notes/${lesson.id}`);
        }
      }
    },
    [user]
  );

  const submitQuizAttempt = useCallback(
    async (quiz: Quiz, selectedAnswers: Record<string, number>) => {
      const graded = gradeQuiz(quiz, selectedAnswers);
      const attemptId = `att-${Date.now()}`;
      const attempt: QuizAttempt = {
        id: attemptId,
        quizId: quiz.id,
        courseId: quiz.courseId,
        userId: user?.uid ?? 'guest',
        score: graded.score,
        correctCount: graded.correctCount,
        totalQuestions: graded.totalQuestions,
        passed: graded.passed,
        createdAt: new Date().toISOString(),
      };
      const nextAttempts = [attempt, ...quizAttempts];
      setQuizAttempts(nextAttempts);

      if (user) {
        try {
          await setDoc(doc(db, 'users', user.uid, 'quizAttempts', attemptId), {
            id: attemptId,
            quizId: quiz.id,
            courseId: quiz.courseId,
            userId: user.uid,
            score: graded.score,
            correctCount: graded.correctCount,
            totalQuestions: graded.totalQuestions,
            passed: graded.passed,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/quizAttempts/${attemptId}`);
        }
      }

      await syncBadgesAndStats({
        nextProgressMap: progressMap,
        nextQuizAttempts: nextAttempts,
        nextProjectSubmissions: projectSubmissions,
        xpDelta: graded.passed ? 75 : 15,
        studyMinutesDelta: 10,
      });

      return graded;
    },
    [progressMap, projectSubmissions, quizAttempts, syncBadgesAndStats, user]
  );

  const updateProjectProgress = useCallback(
    async (
      project: Project,
      updates: {
        completedSteps?: string[];
        repoUrl?: string;
        liveUrl?: string;
        notes?: string;
        submit?: boolean;
      }
    ): Promise<{ ok: boolean; error?: string }> => {
      const current = projectSubmissions[project.id] ?? {
        projectId: project.id,
        userId: user?.uid ?? 'guest',
        completedSteps: [],
        repoUrl: '',
        liveUrl: '',
        notes: '',
        status: 'in_progress' as const,
        updatedAt: new Date().toISOString(),
      };

      const nextRepo = updates.repoUrl ?? current.repoUrl;
      const nextLive = updates.liveUrl ?? current.liveUrl;
      const nextNotes = updates.notes ?? current.notes;
      const validation = validateProjectSubmissionInput({
        repoUrl: nextRepo,
        liveUrl: nextLive,
        notes: nextNotes,
        requireContent: Boolean(updates.submit),
      });
      if (!validation.valid) {
        return { ok: false, error: validation.errors[0] };
      }

      const nextStatus = updates.submit ? 'submitted' : current.status;
      const nextSubmission: ProjectSubmission = {
        projectId: project.id,
        userId: user?.uid ?? 'guest',
        completedSteps: updates.completedSteps ?? current.completedSteps,
        repoUrl: sanitizeBoundedString(nextRepo, 400),
        liveUrl: sanitizeBoundedString(nextLive, 400),
        notes: sanitizeBoundedString(nextNotes, 2000),
        status: nextStatus,
        updatedAt: new Date().toISOString(),
      };

      const nextMap = { ...projectSubmissions, [project.id]: nextSubmission };
      setProjectSubmissions(nextMap);

      if (user) {
        try {
          await setDoc(doc(db, 'users', user.uid, 'projectSubmissions', project.id), {
            projectId: project.id,
            userId: user.uid,
            completedSteps: nextSubmission.completedSteps,
            repoUrl: nextSubmission.repoUrl,
            liveUrl: nextSubmission.liveUrl,
            notes: nextSubmission.notes,
            status: nextSubmission.status,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.WRITE,
            `users/${user.uid}/projectSubmissions/${project.id}`
          );
        }
      }

      if (updates.submit && current.status === 'in_progress') {
        await syncBadgesAndStats({
          nextProgressMap: progressMap,
          nextQuizAttempts: quizAttempts,
          nextProjectSubmissions: nextMap,
          xpDelta: project.xpReward,
          studyMinutesDelta: 30,
        });
      }

      return { ok: true };
    },
    [progressMap, projectSubmissions, quizAttempts, syncBadgesAndStats, user]
  );

  const claimCourseCertificate = useCallback(
    async (course: Course): Promise<{ ok: boolean; error?: string }> => {
      const check = isCertificateEligible(course, lessons, progressMap, quizzes, quizAttempts);
      if (!check.eligible) {
        return { ok: false, error: check.reason };
      }
      const existingCert = certificates.find((c) => c.courseId === course.id);
      if (existingCert) {
        return { ok: true };
      }
      const certId = `cert-${course.id}`;
      const code = `DP-${course.level}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      const cert: Certificate = {
        id: certId,
        courseId: course.id,
        courseTitle: course.title,
        userId: user?.uid ?? 'guest',
        learnerName: userProfile.displayName,
        certificateCode: code,
        issuedAt: new Date().toISOString(),
      };
      setCertificates((prev) => [cert, ...prev]);

      if (user) {
        try {
          await setDoc(doc(db, 'users', user.uid, 'certificates', certId), {
            ...cert,
            issuedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/certificates/${certId}`);
        }
      }

      return { ok: true };
    },
    [certificates, lessons, progressMap, quizAttempts, quizzes, user, userProfile.displayName]
  );

  const savePlaygroundSnippet = useCallback(
    async (title: string) => {
      const safeTitle = sanitizeBoundedString(title || playgroundDraft.title, 120);
      const id = `snip-${Date.now()}`;
      const snippet: PlaygroundSnippet = {
        id,
        userId: user?.uid ?? 'guest',
        title: safeTitle,
        mode: playgroundDraft.mode,
        html: sanitizeBoundedString(playgroundDraft.html, 20000),
        css: sanitizeBoundedString(playgroundDraft.css, 20000),
        js: sanitizeBoundedString(playgroundDraft.js, 20000),
        reactCode: sanitizeBoundedString(playgroundDraft.reactCode, 20000),
        updatedAt: new Date().toISOString(),
      };
      setSnippets((prev) => [snippet, ...prev]);

      if (user) {
        try {
          await setDoc(doc(db, 'users', user.uid, 'playgrounds', id), {
            ...snippet,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/playgrounds/${id}`);
        }
      }
    },
    [playgroundDraft, user]
  );

  const loadPlaygroundSnippet = useCallback((snippet: PlaygroundSnippet) => {
    setPlaygroundDraft({
      title: snippet.title,
      mode: snippet.mode,
      html: snippet.html,
      css: snippet.css,
      js: snippet.js,
      reactCode: snippet.reactCode,
    });
  }, []);

  const deletePlaygroundSnippet = useCallback(
    async (snippetId: string) => {
      setSnippets((prev) => prev.filter((s) => s.id !== snippetId));
      if (user) {
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'playgrounds', snippetId));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/playgrounds/${snippetId}`);
        }
      }
    },
    [user]
  );

  const updateProfilePreferences = useCallback(
    async (updates: { displayName: string; dailyGoalMinutes: number; targetRole: string }) => {
      const safeName = sanitizeBoundedString(updates.displayName || 'Developer', 120);
      const safeRole = sanitizeBoundedString(updates.targetRole || 'Full-Stack Developer', 120);
      const safeGoal = Math.min(720, Math.max(5, Number(updates.dailyGoalMinutes) || 45));

      setUserProfile((prev) => ({
        ...prev,
        displayName: safeName,
        dailyGoalMinutes: safeGoal,
        targetRole: safeRole,
        updatedAt: new Date().toISOString(),
      }));

      if (user) {
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            displayName: safeName,
            dailyGoalMinutes: safeGoal,
            targetRole: safeRole,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
        }
      }
    },
    [user]
  );

  // Admin Mutations
  const upsertCourse = useCallback(
    async (course: Course) => {
      setCourses((prev) => {
        const exists = prev.some((c) => c.id === course.id);
        const next = exists ? prev.map((c) => (c.id === course.id ? course : c)) : [...prev, course];
        return next.sort((a, b) => a.order - b.order);
      });
      if (user && isAdmin) {
        const ref = doc(db, 'courses', course.id);
        const snap = await getDoc(ref);
        try {
          await setDoc(ref, {
            ...course,
            createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `courses/${course.id}`);
        }
      }
    },
    [isAdmin, user]
  );

  const deleteCourse = useCallback(
    async (courseId: string) => {
      setCourses((prev) => prev.filter((c) => c.id !== courseId));
      if (user && isAdmin) {
        try {
          await deleteDoc(doc(db, 'courses', courseId));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `courses/${courseId}`);
        }
      }
    },
    [isAdmin, user]
  );

  const upsertChapter = useCallback(
    async (chapter: Chapter) => {
      setChapters((prev) => {
        const exists = prev.some((c) => c.id === chapter.id);
        const next = exists ? prev.map((c) => (c.id === chapter.id ? chapter : c)) : [...prev, chapter];
        return next.sort((a, b) => a.order - b.order);
      });
      if (user && isAdmin) {
        const ref = doc(db, 'courses', chapter.courseId, 'chapters', chapter.id);
        const snap = await getDoc(ref);
        try {
          await setDoc(ref, {
            ...chapter,
            createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.WRITE,
            `courses/${chapter.courseId}/chapters/${chapter.id}`
          );
        }
      }
    },
    [isAdmin, user]
  );

  const deleteChapter = useCallback(
    async (courseId: string, chapterId: string) => {
      setChapters((prev) => prev.filter((c) => c.id !== chapterId));
      if (user && isAdmin) {
        try {
          await deleteDoc(doc(db, 'courses', courseId, 'chapters', chapterId));
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.DELETE,
            `courses/${courseId}/chapters/${chapterId}`
          );
        }
      }
    },
    [isAdmin, user]
  );

  const upsertLesson = useCallback(
    async (lesson: Lesson) => {
      setLessons((prev) => {
        const exists = prev.some((l) => l.id === lesson.id);
        const next = exists ? prev.map((l) => (l.id === lesson.id ? lesson : l)) : [...prev, lesson];
        return next.sort((a, b) => a.order - b.order);
      });
      if (user && isAdmin) {
        const ref = doc(db, 'courses', lesson.courseId, 'lessons', lesson.id);
        const snap = await getDoc(ref);
        try {
          await setDoc(ref, {
            id: lesson.id,
            courseId: lesson.courseId,
            chapterId: lesson.chapterId,
            title: lesson.title,
            summary: lesson.summary,
            order: lesson.order,
            durationMinutes: lesson.durationMinutes,
            xpReward: lesson.xpReward,
            objectives: lesson.objectives,
            sections: lesson.sections,
            exerciseTitle: lesson.exerciseTitle,
            exerciseInstructions: lesson.exerciseInstructions,
            exerciseStarterCode: lesson.exerciseStarterCode,
            exerciseLanguage: lesson.exerciseLanguage,
            createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.WRITE,
            `courses/${lesson.courseId}/lessons/${lesson.id}`
          );
        }
      }
    },
    [isAdmin, user]
  );

  const deleteLesson = useCallback(
    async (courseId: string, lessonId: string) => {
      setLessons((prev) => prev.filter((l) => l.id !== lessonId));
      if (user && isAdmin) {
        try {
          await deleteDoc(doc(db, 'courses', courseId, 'lessons', lessonId));
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.DELETE,
            `courses/${courseId}/lessons/${lessonId}`
          );
        }
      }
    },
    [isAdmin, user]
  );

  const upsertQuiz = useCallback(
    async (quiz: Quiz) => {
      setQuizzes((prev) => {
        const exists = prev.some((q) => q.id === quiz.id);
        return exists ? prev.map((q) => (q.id === quiz.id ? quiz : q)) : [...prev, quiz];
      });
      if (user && isAdmin) {
        const ref = doc(db, 'quizzes', quiz.id);
        const snap = await getDoc(ref);
        try {
          await setDoc(ref, {
            ...quiz,
            createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `quizzes/${quiz.id}`);
        }
      }
    },
    [isAdmin, user]
  );

  const deleteQuiz = useCallback(
    async (quizId: string) => {
      setQuizzes((prev) => prev.filter((q) => q.id !== quizId));
      if (user && isAdmin) {
        try {
          await deleteDoc(doc(db, 'quizzes', quizId));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `quizzes/${quizId}`);
        }
      }
    },
    [isAdmin, user]
  );

  const upsertProject = useCallback(
    async (project: Project) => {
      setProjects((prev) => {
        const exists = prev.some((p) => p.id === project.id);
        const next = exists ? prev.map((p) => (p.id === project.id ? project : p)) : [...prev, project];
        return next.sort((a, b) => a.order - b.order);
      });
      if (user && isAdmin) {
        const ref = doc(db, 'projects', project.id);
        const snap = await getDoc(ref);
        try {
          await setDoc(ref, {
            ...project,
            createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `projects/${project.id}`);
        }
      }
    },
    [isAdmin, user]
  );

  const deleteProject = useCallback(
    async (projectId: string) => {
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      if (user && isAdmin) {
        try {
          await deleteDoc(doc(db, 'projects', projectId));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `projects/${projectId}`);
        }
      }
    },
    [isAdmin, user]
  );

  const createAnnouncement = useCallback(
    async (input: { title: string; body: string; category: Announcement['category'] }) => {
      const id = `ann-${Date.now()}`;
      const ann: Announcement = {
        id,
        title: sanitizeBoundedString(input.title, 180),
        body: sanitizeBoundedString(input.body, 2000),
        category: input.category,
        published: true,
        authorUid: user?.uid ?? 'admin',
        createdAt: new Date().toISOString(),
      };
      setAnnouncements((prev) => [ann, ...prev]);
      if (user && isAdmin) {
        try {
          await setDoc(doc(db, 'announcements', id), {
            ...ann,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `announcements/${id}`);
        }
      }
    },
    [isAdmin, user]
  );

  const deleteAnnouncement = useCallback(
    async (id: string) => {
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
      if (user && isAdmin) {
        try {
          await deleteDoc(doc(db, 'announcements', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `announcements/${id}`);
        }
      }
    },
    [isAdmin, user]
  );

  const updatePlatformSettings = useCallback(
    async (next: Partial<PlatformSettings>) => {
      const merged: PlatformSettings = {
        ...settings,
        ...next,
        updatedAt: new Date().toISOString(),
      };
      setSettings(merged);
      if (user && isAdmin) {
        try {
          await setDoc(doc(db, 'settings', 'platform'), {
            enforcePrerequisites: merged.enforcePrerequisites,
            allowGuestPreview: merged.allowGuestPreview,
            platformName: merged.platformName,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, 'settings/platform');
        }
      }
    },
    [isAdmin, settings, user]
  );

  const syncSeedCurriculumToFirestore = useCallback(async () => {
    if (!user || !isAdmin) return;
    try {
      const batch = writeBatch(db);
      for (const c of courses) {
        batch.set(doc(db, 'courses', c.id), {
          ...c,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const ch of chapters) {
        batch.set(doc(db, 'courses', ch.courseId, 'chapters', ch.id), {
          ...ch,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const l of lessons) {
        batch.set(doc(db, 'courses', l.courseId, 'lessons', l.id), {
          id: l.id,
          courseId: l.courseId,
          chapterId: l.chapterId,
          title: l.title,
          summary: l.summary,
          order: l.order,
          durationMinutes: l.durationMinutes,
          xpReward: l.xpReward,
          objectives: l.objectives,
          sections: l.sections,
          exerciseTitle: l.exerciseTitle,
          exerciseInstructions: l.exerciseInstructions,
          exerciseStarterCode: l.exerciseStarterCode,
          exerciseLanguage: l.exerciseLanguage,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const q of quizzes) {
        batch.set(doc(db, 'quizzes', q.id), {
          ...q,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const p of projects) {
        batch.set(doc(db, 'projects', p.id), {
          ...p,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'courses');
    }
  }, [chapters, courses, isAdmin, lessons, projects, quizzes, user]);

  const loadAdminStudents = useCallback(async () => {
    if (!user || !isAdmin) return;
    try {
      const snap = await getDocs(
        collection(db, 'users')
      );
      const list: UserProfile[] = snap.docs.slice(0, 50).map((d) => {
        const data = d.data();
        return {
          uid: String(data.uid ?? d.id),
          displayName: String(data.displayName ?? 'Learner'),
          photoURL: String(data.photoURL ?? ''),
          xp: Number(data.xp ?? 0),
          streakDays: Number(data.streakDays ?? 0),
          studyMinutes: Number(data.studyMinutes ?? 0),
          dailyGoalMinutes: Number(data.dailyGoalMinutes ?? 45),
          targetRole: String(data.targetRole ?? 'Full-Stack Developer'),
          lastActiveDate: String(data.lastActiveDate ?? ''),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      });
      setAdminStudents(list);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'users');
    }
  }, [isAdmin, user]);

  const updateProjectSubmissionStatus = useCallback(
    async (userId: string, projectId: string, status: ProjectSubmission['status']) => {
      if (!user || !isAdmin) return;
      try {
        await updateDoc(doc(db, 'users', userId, 'projectSubmissions', projectId), {
          status,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.UPDATE,
          `users/${userId}/projectSubmissions/${projectId}`
        );
      }
    },
    [isAdmin, user]
  );

  const activities = useMemo<ActivityItem[]>(() => {
    const items: ActivityItem[] = [];
    Object.values(progressMap)
      .filter((p) => p.completed)
      .forEach((p) => {
        const l = lessons.find((item) => item.id === p.lessonId);
        if (l) {
          items.push({
            id: `act-l-${p.lessonId}`,
            label: `Completed "${l.title}"`,
            detail: `+${l.xpReward} XP`,
            timestamp: p.completedAt || p.updatedAt,
            kind: 'lesson',
          });
        }
      });
    quizAttempts.forEach((a) => {
      const q = quizzes.find((item) => item.id === a.quizId);
      items.push({
        id: `act-q-${a.id}`,
        label: `${a.passed ? 'Passed' : 'Attempted'} "${q?.title ?? a.quizId}"`,
        detail: `${a.score}% (${a.correctCount}/${a.totalQuestions})`,
        timestamp: a.createdAt,
        kind: 'quiz',
      });
    });
    certificates.forEach((c) => {
      items.push({
        id: `act-c-${c.id}`,
        label: `Earned Certificate: ${c.courseTitle}`,
        detail: c.certificateCode,
        timestamp: c.issuedAt,
        kind: 'certificate',
      });
    });
    return items
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 8);
  }, [certificates, lessons, progressMap, quizAttempts, quizzes]);

  const value: LmsContextValue = {
    route,
    setRoute,
    activeCourseId,
    activeLessonId,
    openCourse,
    openLessonInPlayground,
    user,
    userProfile,
    authReady,
    isAdmin,
    authError,
    authNotice,
    emailVerificationNeeded,
    guestStudyUnlocked,
    unlockGuestStudy,
    signInModalOpen,
    setSignInModalOpen,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
    resendVerificationEmail,
    refreshVerificationStatus,
    signOutUser,
    loadingData,
    courses,
    chapters,
    lessons,
    quizzes,
    projects,
    announcements,
    settings,
    leaderboard,
    adminStudents,
    progressMap,
    enrollments,
    quizAttempts,
    projectSubmissions,
    bookmarks,
    notes,
    certificates,
    achievements,
    snippets,
    activities,
    playgroundDraft,
    setPlaygroundDraft,
    enrollInCourse,
    toggleLessonComplete,
    toggleBookmark,
    saveLessonNote,
    submitQuizAttempt,
    updateProjectProgress,
    claimCourseCertificate,
    savePlaygroundSnippet,
    loadPlaygroundSnippet,
    deletePlaygroundSnippet,
    updateProfilePreferences,
    upsertCourse,
    deleteCourse,
    upsertChapter,
    deleteChapter,
    upsertLesson,
    deleteLesson,
    upsertQuiz,
    deleteQuiz,
    upsertProject,
    deleteProject,
    createAnnouncement,
    deleteAnnouncement,
    updatePlatformSettings,
    syncSeedCurriculumToFirestore,
    loadAdminStudents,
    updateProjectSubmissionStatus,
  };

  return <LmsContext.Provider value={value}>{children}</LmsContext.Provider>;
};

export function useLms(): LmsContextValue {
  const ctx = useContext(LmsContext);
  if (!ctx) throw new Error('useLms must be used inside LmsProvider');
  return ctx;
}
