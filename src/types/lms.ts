export type LearningTier = 'Beginner' | 'Intermediate' | 'Advanced' | 'Professional';

export type QuizType = 'Lesson Quiz' | 'Chapter Test' | 'Final Exam';

export type ProjectStatus = 'in_progress' | 'submitted' | 'approved';

export type LessonSectionType = 'concept' | 'analogy' | 'code' | 'checklist';

export interface LessonSection {
  id: string;
  type: LessonSectionType;
  heading: string;
  body: string;
  code?: string;
  language?: string;
}

export interface KnowledgeCheckItem {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  chapterId: string;
  title: string;
  summary: string;
  order: number;
  durationMinutes: number;
  xpReward: number;
  objectives: string[];
  sections: LessonSection[];
  exerciseTitle: string;
  exerciseInstructions: string;
  exerciseStarterCode: string;
  exerciseLanguage: 'html' | 'css' | 'javascript' | 'typescript' | 'sql';
  knowledgeCheck: KnowledgeCheckItem;
}

export interface Chapter {
  id: string;
  courseId: string;
  title: string;
  description: string;
  order: number;
}

export interface Course {
  id: string;
  level: number;
  tier: LearningTier;
  title: string;
  subtitle: string;
  description: string;
  difficulty: LearningTier;
  estimatedHours: number;
  xpReward: number;
  prerequisiteCourseIds: string[];
  objectives: string[];
  tags: string[];
  published: boolean;
  order: number;
  imageKey?: 'frontend' | 'backend' | 'fullstack';
}

export interface QuizQuestion {
  id: string;
  kind: 'multiple_choice' | 'code_output';
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  courseId: string;
  chapterId?: string;
  lessonId?: string;
  title: string;
  quizType: QuizType;
  passingScore: number;
  questions: QuizQuestion[];
  published: boolean;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  courseId: string;
  userId: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
  createdAt: string;
}

export interface Project {
  id: string;
  courseId: string;
  title: string;
  difficulty: LearningTier;
  technologies: string[];
  objectives: string[];
  steps: string[];
  xpReward: number;
  published: boolean;
  order: number;
}

export interface ProjectSubmission {
  projectId: string;
  userId: string;
  completedSteps: string[];
  repoUrl: string;
  liveUrl: string;
  notes: string;
  status: ProjectStatus;
  updatedAt: string;
}

export interface LessonProgress {
  lessonId: string;
  courseId: string;
  userId: string;
  completed: boolean;
  studyMinutes: number;
  completedAt?: string;
  updatedAt: string;
}

export interface Enrollment {
  courseId: string;
  userId: string;
  status: 'active' | 'completed';
  enrolledAt: string;
  updatedAt: string;
}

export interface Bookmark {
  lessonId: string;
  courseId: string;
  title: string;
  userId: string;
  createdAt: string;
}

export interface UserNote {
  lessonId: string;
  courseId: string;
  userId: string;
  content: string;
  updatedAt: string;
}

export interface Certificate {
  id: string;
  courseId: string;
  courseTitle: string;
  userId: string;
  learnerName: string;
  certificateCode: string;
  issuedAt: string;
}

export interface Achievement {
  id: string;
  userId: string;
  badgeKey: string;
  title: string;
  unlockedAt: string;
}

export interface AchievementDefinition {
  badgeKey: string;
  title: string;
  description: string;
  xpBonus: number;
  ruleSummary: string;
}

export interface PlaygroundSnippet {
  id: string;
  userId: string;
  title: string;
  mode: 'web' | 'react';
  html: string;
  css: string;
  js: string;
  reactCode: string;
  updatedAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  category: 'Curriculum' | 'Platform' | 'Release';
  published: boolean;
  authorUid: string;
  createdAt: string;
}

export interface PlatformSettings {
  enforcePrerequisites: boolean;
  allowGuestPreview: boolean;
  platformName: string;
  updatedAt: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  xp: number;
  streakDays: number;
  studyMinutes: number;
  dailyGoalMinutes: number;
  targetRole: string;
  lastActiveDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  xp: number;
  streakDays: number;
  completedLessons: number;
  updatedAt: string;
}

export interface ActivityItem {
  id: string;
  label: string;
  detail: string;
  timestamp: string;
  kind: 'lesson' | 'quiz' | 'project' | 'certificate';
}

export type AppRoute =
  | 'landing'
  | 'overview'
  | 'my-learning'
  | 'roadmap'
  | 'courses'
  | 'lesson'
  | 'projects'
  | 'playground'
  | 'quizzes'
  | 'certificates'
  | 'bookmarks'
  | 'achievements'
  | 'settings'
  | 'admin';

export type AdminSection =
  | 'overview'
  | 'students'
  | 'courses'
  | 'chapters'
  | 'lessons'
  | 'quizzes'
  | 'projects'
  | 'certificates'
  | 'announcements'
  | 'reports'
  | 'settings';
