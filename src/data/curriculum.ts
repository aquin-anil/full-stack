import {
  BEGINNER_COURSES,
  BEGINNER_CHAPTERS,
  BEGINNER_LESSONS,
} from './curriculumBeginner';
import {
  INTERMEDIATE_COURSES,
  INTERMEDIATE_CHAPTERS,
  INTERMEDIATE_LESSONS,
} from './curriculumIntermediate';
import {
  ADVANCED_COURSES,
  ADVANCED_CHAPTERS,
  ADVANCED_LESSONS,
} from './curriculumAdvanced';
import type { Course, Chapter, Lesson } from '../types/lms';

export const SEED_COURSES: Course[] = [
  ...BEGINNER_COURSES,
  ...INTERMEDIATE_COURSES,
  ...ADVANCED_COURSES,
];

export const SEED_CHAPTERS: Chapter[] = [
  ...BEGINNER_CHAPTERS,
  ...INTERMEDIATE_CHAPTERS,
  ...ADVANCED_CHAPTERS,
];

export const SEED_LESSONS: Lesson[] = [
  ...BEGINNER_LESSONS,
  ...INTERMEDIATE_LESSONS,
  ...ADVANCED_LESSONS,
];
