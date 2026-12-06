import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import type {
  Chapter,
  Course,
  LearningTier,
  Lesson,
  LessonSection,
  Project,
  Quiz,
  QuizQuestion,
  QuizType,
} from '../types/lms';

export const AdminCoursesEditor: React.FC = () => {
  const { courses, upsertCourse, deleteCourse } = useLms();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [level, setLevel] = useState(10);
  const [tier, setTier] = useState<LearningTier>('Intermediate');
  const [hours, setHours] = useState(12);
  const [xpReward, setXpReward] = useState(500);
  const [published, setPublished] = useState(true);

  const loadForEdit = (c: Course) => {
    setEditingId(c.id);
    setTitle(c.title);
    setSubtitle(c.subtitle);
    setDescription(c.description);
    setLevel(c.level);
    setTier(c.tier);
    setHours(c.estimatedHours);
    setXpReward(c.xpReward);
    setPublished(c.published);
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSubtitle('');
    setDescription('');
    setLevel(courses.length + 1);
    setTier('Intermediate');
    setHours(12);
    setXpReward(500);
    setPublished(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const id = editingId || `course-${Date.now()}`;
    const existing = courses.find((c) => c.id === id);
    await upsertCourse({
      id,
      level,
      tier,
      difficulty: tier,
      title: title.trim(),
      subtitle: subtitle.trim() || 'Structured full-stack module',
      description: description.trim() || subtitle.trim() || 'Practical module.',
      estimatedHours: hours,
      xpReward,
      prerequisiteCourseIds: existing?.prerequisiteCourseIds ?? [],
      objectives: existing?.objectives ?? ['Master practical implementation patterns'],
      tags: existing?.tags ?? [tier],
      published,
      order: existing?.order ?? courses.length + 1,
      imageKey: existing?.imageKey ?? 'fullstack',
    });
    resetForm();
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSave}
        className="lg:col-span-5 rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-4"
      >
        <h3 className="text-base font-bold text-slate-100">
          {editingId ? 'Edit Course' : 'Create Course'}
        </h3>
        <div className="space-y-1">
          <label htmlFor="adm-c-title" className="text-xs text-slate-400">Title</label>
          <input
            id="adm-c-title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="adm-c-sub" className="text-xs text-slate-400">Subtitle</label>
          <input
            id="adm-c-sub"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="adm-c-desc" className="text-xs text-slate-400">Description</label>
          <textarea
            id="adm-c-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 p-2.5 text-sm text-slate-100"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="adm-c-lvl" className="text-xs text-slate-400">Level</label>
            <input
              id="adm-c-lvl"
              type="number"
              min={1}
              max={99}
              value={level}
              onChange={(e) => setLevel(Number(e.target.value))}
              className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100 tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="adm-c-tier" className="text-xs text-slate-400">Tier</label>
            <select
              id="adm-c-tier"
              value={tier}
              onChange={(e) => setTier(e.target.value as LearningTier)}
              className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Professional">Professional</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="adm-c-hrs" className="text-xs text-slate-400">Est. Hours</label>
            <input
              id="adm-c-hrs"
              type="number"
              min={1}
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100 tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="adm-c-xp" className="text-xs text-slate-400">XP Reward</label>
            <input
              id="adm-c-xp"
              type="number"
              min={0}
              value={xpReward}
              onChange={(e) => setXpReward(Number(e.target.value))}
              className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100 tabular-nums"
            />
          </div>
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
          />
          Published to Student Catalog
        </label>
        <div className="flex items-center gap-2">
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-xs hover:bg-cyan-400 cursor-pointer"
          >
            {editingId ? 'Update Course' : 'Add Course'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-3 py-2 rounded-lg border border-slate-700 text-xs text-slate-300 cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="lg:col-span-7 rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-3">
        <h3 className="text-base font-bold text-slate-100">Courses ({courses.length})</h3>
        <div className="divide-y divide-slate-800/80">
          {courses.map((c) => (
            <div key={c.id} className="py-3 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-200 truncate">
                  Level {c.level}: {c.title}
                </div>
                <div className="text-xs text-slate-400">
                  {c.tier} · {c.published ? 'Published' : 'Draft'}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void upsertCourse({ ...c, published: !c.published })}
                  className="px-2.5 py-1 rounded border border-slate-700 text-xs text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  {c.published ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => loadForEdit(c)}
                  className="px-2.5 py-1 rounded bg-slate-800 text-xs text-slate-200 hover:bg-slate-700 cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${c.title}`}
                  onClick={() => void deleteCourse(c.id)}
                  className="p-1.5 text-slate-500 hover:text-red-400 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AdminChaptersEditor: React.FC = () => {
  const { courses, chapters, upsertChapter, deleteChapter } = useLms();
  const [courseId, setCourseId] = useState(courses[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !courseId) return;
    const ch: Chapter = {
      id: `ch-${Date.now()}`,
      courseId,
      title: title.trim(),
      description: description.trim() || 'Chapter overview',
      order: chapters.filter((c) => c.courseId === courseId).length + 1,
    };
    await upsertChapter(ch);
    setTitle('');
    setDescription('');
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleAdd}
        className="lg:col-span-5 rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-4"
      >
        <h3 className="text-base font-bold text-slate-100">Add Chapter</h3>
        <div>
          <label htmlFor="adm-ch-course" className="text-xs text-slate-400">Course</label>
          <select
            id="adm-ch-course"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                Level {c.level}: {c.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="adm-ch-title" className="text-xs text-slate-400">Chapter Title</label>
          <input
            id="adm-ch-title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100"
          />
        </div>
        <div>
          <label htmlFor="adm-ch-desc" className="text-xs text-slate-400">Description</label>
          <textarea
            id="adm-ch-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 p-2.5 text-sm text-slate-100"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-xs hover:bg-cyan-400 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Chapter
        </button>
      </form>

      <div className="lg:col-span-7 rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-3">
        <h3 className="text-base font-bold text-slate-100">
          Chapters in Selected Course ({chapters.filter((c) => c.courseId === courseId).length})
        </h3>
        <div className="divide-y divide-slate-800/80">
          {chapters
            .filter((c) => c.courseId === courseId)
            .map((ch) => (
              <div key={ch.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-slate-200">{ch.title}</div>
                  <div className="text-xs text-slate-400">{ch.description}</div>
                </div>
                <button
                  type="button"
                  aria-label={`Delete chapter ${ch.title}`}
                  onClick={() => void deleteChapter(ch.courseId, ch.id)}
                  className="p-1.5 text-slate-500 hover:text-red-400 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export const AdminRichLessonEditor: React.FC = () => {
  const { courses, chapters, lessons, upsertLesson, deleteLesson } = useLms();
  const [courseId, setCourseId] = useState(courses[0]?.id ?? '');
  const courseChapters = chapters.filter((ch) => ch.courseId === courseId);
  const [chapterId, setChapterId] = useState(courseChapters[0]?.id ?? '');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [xpReward, setXpReward] = useState(60);
  const [conceptHeading, setConceptHeading] = useState('Core Concept');
  const [conceptBody, setConceptBody] = useState('');
  const [codeHeading, setCodeHeading] = useState('Code Example');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [starterCode, setStarterCode] = useState('console.log("Ready");');
  const [kcQuestion, setKcQuestion] = useState('What did we learn in this lesson?');
  const [kcOptions, setKcOptions] = useState('Option A\nOption B');

  const handleCourseChange = (nextCourseId: string) => {
    setCourseId(nextCourseId);
    const firstCh = chapters.find((ch) => ch.courseId === nextCourseId);
    setChapterId(firstCh?.id ?? '');
  };

  const loadLesson = (l: Lesson) => {
    setEditingId(l.id);
    setCourseId(l.courseId);
    setChapterId(l.chapterId);
    setTitle(l.title);
    setSummary(l.summary);
    setDurationMinutes(l.durationMinutes);
    setXpReward(l.xpReward);
    const firstConcept = l.sections.find((s) => s.type === 'concept' || s.type === 'analogy');
    const firstCode = l.sections.find((s) => s.code);
    setConceptHeading(firstConcept?.heading ?? 'Core Concept');
    setConceptBody(firstConcept?.body ?? '');
    setCodeHeading(firstCode?.heading ?? 'Code Example');
    setCodeSnippet(firstCode?.code ?? '');
    setStarterCode(l.exerciseStarterCode);
    setKcQuestion(l.knowledgeCheck.question);
    setKcOptions(l.knowledgeCheck.options.join('\n'));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !courseId) return;
    const targetChapter = chapterId || courseChapters[0]?.id || 'default-ch';
    const sections: LessonSection[] = [];
    if (conceptBody.trim()) {
      sections.push({
        id: 'sec-concept',
        type: 'concept',
        heading: conceptHeading.trim() || 'Core Concept',
        body: conceptBody.trim(),
      });
    }
    if (codeSnippet.trim()) {
      sections.push({
        id: 'sec-code',
        type: 'code',
        heading: codeHeading.trim() || 'Code Example',
        body: 'Review this working implementation carefully.',
        language: 'javascript',
        code: codeSnippet,
      });
    }
    const opts = kcOptions
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const id = editingId || `lesson-${Date.now()}`;
    await upsertLesson({
      id,
      courseId,
      chapterId: targetChapter,
      title: title.trim(),
      summary: summary.trim() || 'Interactive full-stack lesson.',
      order: lessons.filter((l) => l.courseId === courseId).length + 1,
      durationMinutes,
      xpReward,
      objectives: [summary.trim() || `Understand ${title.trim()}`],
      sections,
      exerciseTitle: `${title.trim()} Practice`,
      exerciseInstructions: 'Experiment with the starter code below in the sandbox.',
      exerciseStarterCode: starterCode,
      exerciseLanguage: 'javascript',
      knowledgeCheck: {
        question: kcQuestion.trim() || 'Quick comprehension check:',
        options: opts.length >= 2 ? opts : ['Correct concept', 'Alternative distractor'],
        correctIndex: 0,
        explanation: 'Reviewed in lesson core concept.',
      },
    });
    setEditingId(null);
    setTitle('');
    setSummary('');
    setConceptBody('');
    setCodeSnippet('');
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSave}
        className="lg:col-span-6 rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-4"
      >
        <h3 className="text-base font-bold text-slate-100">
          {editingId ? 'Rich Lesson Editor (Editing)' : 'Rich Lesson Editor (New Lesson)'}
        </h3>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="adm-l-course" className="text-xs text-slate-400">Course</label>
            <select
              id="adm-l-course"
              value={courseId}
              onChange={(e) => handleCourseChange(e.target.value)}
              className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  Level {c.level}: {c.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="adm-l-ch" className="text-xs text-slate-400">Chapter</label>
            <select
              id="adm-l-ch"
              value={chapterId}
              onChange={(e) => setChapterId(e.target.value)}
              className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100"
            >
              {courseChapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="adm-l-title" className="text-xs text-slate-400">Lesson Title</label>
          <input
            id="adm-l-title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="adm-l-sum" className="text-xs text-slate-400">Summary</label>
          <input
            id="adm-l-sum"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="adm-l-dur" className="text-xs text-slate-400">Minutes</label>
            <input
              id="adm-l-dur"
              type="number"
              min={1}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100 tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="adm-l-xp" className="text-xs text-slate-400">XP</label>
            <input
              id="adm-l-xp"
              type="number"
              min={0}
              value={xpReward}
              onChange={(e) => setXpReward(Number(e.target.value))}
              className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100 tabular-nums"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="adm-l-concept" className="text-xs text-slate-400">
            Explanation Block ({conceptHeading})
          </label>
          <textarea
            id="adm-l-concept"
            rows={3}
            value={conceptBody}
            onChange={(e) => setConceptBody(e.target.value)}
            placeholder="Write beginner-friendly step-by-step explanation..."
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 p-2.5 text-sm text-slate-100"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="adm-l-code" className="text-xs text-slate-400">Code Example Block</label>
          <textarea
            id="adm-l-code"
            rows={3}
            value={codeSnippet}
            onChange={(e) => setCodeSnippet(e.target.value)}
            placeholder="const example = true;"
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 p-2.5 text-xs font-mono text-cyan-100"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="adm-l-starter" className="text-xs text-slate-400">
            Playground Exercise Starter Code
          </label>
          <textarea
            id="adm-l-starter"
            rows={2}
            value={starterCode}
            onChange={(e) => setStarterCode(e.target.value)}
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 p-2.5 text-xs font-mono text-slate-200"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="adm-l-kc" className="text-xs text-slate-400">Knowledge Check Prompt</label>
            <input
              id="adm-l-kc"
              value={kcQuestion}
              onChange={(e) => setKcQuestion(e.target.value)}
              className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-xs text-slate-100"
            />
          </div>
          <div>
            <label htmlFor="adm-l-opts" className="text-xs text-slate-400">
              Options (1 per line, 1st is correct)
            </label>
            <textarea
              id="adm-l-opts"
              rows={2}
              value={kcOptions}
              onChange={(e) => setKcOptions(e.target.value)}
              className="w-full rounded-lg bg-[#090D16] border border-slate-800 p-2 text-xs text-slate-100"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-xs hover:bg-cyan-400 cursor-pointer"
        >
          {editingId ? 'Save Lesson Changes' : 'Publish Lesson'}
        </button>
      </form>

      <div className="lg:col-span-6 rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-3">
        <h3 className="text-base font-bold text-slate-100">
          Lessons in Selected Course ({lessons.filter((l) => l.courseId === courseId).length})
        </h3>
        <div className="divide-y divide-slate-800/80">
          {lessons
            .filter((l) => l.courseId === courseId)
            .map((l) => (
              <div key={l.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-200 truncate">{l.title}</div>
                  <div className="text-xs text-slate-400 tabular-nums">
                    {l.durationMinutes} min · +{l.xpReward} XP
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => loadLesson(l)}
                    className="px-2.5 py-1 rounded bg-slate-800 text-xs text-slate-200 hover:bg-slate-700 cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete lesson ${l.title}`}
                    onClick={() => void deleteLesson(l.courseId, l.id)}
                    className="p-1.5 text-slate-500 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export const AdminQuizzesEditor: React.FC = () => {
  const { courses, quizzes, upsertQuiz, deleteQuiz } = useLms();
  const [courseId, setCourseId] = useState(courses[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [quizType, setQuizType] = useState<QuizType>('Chapter Test');
  const [passingScore, setPassingScore] = useState(70);
  const [qPrompt, setQPrompt] = useState('');
  const [qOptions, setQOptions] = useState('Answer A\nAnswer B\nAnswer C');
  const [qCorrect, setQCorrect] = useState(0);
  const [qExplanation, setQExplanation] = useState('');

  const handleSaveQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !qPrompt.trim()) return;
    const options = qOptions
      .split('\n')
      .map((o) => o.trim())
      .filter(Boolean);
    const question: QuizQuestion = {
      id: `q-${Date.now()}`,
      kind: 'multiple_choice',
      prompt: qPrompt.trim(),
      options: options.length >= 2 ? options : ['Option 1', 'Option 2'],
      correctIndex: Math.min(qCorrect, Math.max(0, options.length - 1)),
      explanation: qExplanation.trim() || 'Verified against curriculum guide.',
    };
    const quiz: Quiz = {
      id: `quiz-${Date.now()}`,
      courseId,
      title: title.trim(),
      quizType,
      passingScore,
      questions: [question],
      published: true,
    };
    await upsertQuiz(quiz);
    setTitle('');
    setQPrompt('');
    setQExplanation('');
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSaveQuiz}
        className="lg:col-span-5 rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-4"
      >
        <h3 className="text-base font-bold text-slate-100">Create Quiz &amp; Question</h3>
        <div>
          <label htmlFor="adm-q-course" className="text-xs text-slate-400">Course</label>
          <select
            id="adm-q-course"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                Level {c.level}: {c.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="adm-q-title" className="text-xs text-slate-400">Assessment Title</label>
          <input
            id="adm-q-title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="adm-q-type" className="text-xs text-slate-400">Type</label>
            <select
              id="adm-q-type"
              value={quizType}
              onChange={(e) => setQuizType(e.target.value as QuizType)}
              className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100"
            >
              <option value="Lesson Quiz">Lesson Quiz</option>
              <option value="Chapter Test">Chapter Test</option>
              <option value="Final Exam">Final Exam</option>
            </select>
          </div>
          <div>
            <label htmlFor="adm-q-pass" className="text-xs text-slate-400">Pass %</label>
            <input
              id="adm-q-pass"
              type="number"
              min={1}
              max={100}
              value={passingScore}
              onChange={(e) => setPassingScore(Number(e.target.value))}
              className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100 tabular-nums"
            />
          </div>
        </div>
        <div>
          <label htmlFor="adm-q-prompt" className="text-xs text-slate-400">Question Prompt</label>
          <input
            id="adm-q-prompt"
            required
            value={qPrompt}
            onChange={(e) => setQPrompt(e.target.value)}
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100"
          />
        </div>
        <div>
          <label htmlFor="adm-q-opts" className="text-xs text-slate-400">Options (1 per line)</label>
          <textarea
            id="adm-q-opts"
            rows={3}
            value={qOptions}
            onChange={(e) => setQOptions(e.target.value)}
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 p-2 text-xs text-slate-100"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="adm-q-idx" className="text-xs text-slate-400">Correct Index (0-based)</label>
            <input
              id="adm-q-idx"
              type="number"
              min={0}
              value={qCorrect}
              onChange={(e) => setQCorrect(Number(e.target.value))}
              className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100 tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="adm-q-exp" className="text-xs text-slate-400">Explanation</label>
            <input
              id="adm-q-exp"
              value={qExplanation}
              onChange={(e) => setQExplanation(e.target.value)}
              className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100"
            />
          </div>
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-xs hover:bg-cyan-400 cursor-pointer"
        >
          Publish Assessment
        </button>
      </form>

      <div className="lg:col-span-7 rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-3">
        <h3 className="text-base font-bold text-slate-100">Quizzes &amp; Exams ({quizzes.length})</h3>
        <div className="divide-y divide-slate-800/80">
          {quizzes.map((q) => (
            <div key={q.id} className="py-3 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-200">{q.title}</div>
                <div className="text-xs text-slate-400 tabular-nums">
                  {q.quizType} · {q.questions.length} questions · Pass {q.passingScore}%
                </div>
              </div>
              <button
                type="button"
                aria-label={`Delete quiz ${q.title}`}
                onClick={() => void deleteQuiz(q.id)}
                className="p-1.5 text-slate-500 hover:text-red-400 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AdminProjectsEditor: React.FC = () => {
  const { courses, projects, upsertProject, deleteProject } = useLms();
  const [courseId, setCourseId] = useState(courses[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<LearningTier>('Intermediate');
  const [techs, setTechs] = useState('React, TypeScript, Express');
  const [stepsText, setStepsText] = useState('Design schema\nBuild API\nDeploy UI');
  const [xpReward, setXpReward] = useState(250);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const proj: Project = {
      id: `proj-${Date.now()}`,
      courseId,
      title: title.trim(),
      difficulty,
      technologies: techs.split(',').map((t) => t.trim()).filter(Boolean),
      objectives: [`Ship ${title.trim()} cleanly`],
      steps: stepsText.split('\n').map((s) => s.trim()).filter(Boolean),
      xpReward,
      published: true,
      order: projects.length + 1,
    };
    await upsertProject(proj);
    setTitle('');
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleAdd}
        className="lg:col-span-5 rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-4"
      >
        <h3 className="text-base font-bold text-slate-100">Add Practical Project</h3>
        <div>
          <label htmlFor="adm-p-title" className="text-xs text-slate-400">Title</label>
          <input
            id="adm-p-title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="adm-p-diff" className="text-xs text-slate-400">Difficulty</label>
            <select
              id="adm-p-diff"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as LearningTier)}
              className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Professional">Professional</option>
            </select>
          </div>
          <div>
            <label htmlFor="adm-p-xp" className="text-xs text-slate-400">XP Reward</label>
            <input
              id="adm-p-xp"
              type="number"
              min={0}
              value={xpReward}
              onChange={(e) => setXpReward(Number(e.target.value))}
              className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100 tabular-nums"
            />
          </div>
        </div>
        <div>
          <label htmlFor="adm-p-course" className="text-xs text-slate-400">Linked Course</label>
          <select
            id="adm-p-course"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>Level {c.level}: {c.title}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="adm-p-tech" className="text-xs text-slate-400">Technologies (comma separated)</label>
          <input
            id="adm-p-tech"
            value={techs}
            onChange={(e) => setTechs(e.target.value)}
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 px-3 py-2 text-sm text-slate-100"
          />
        </div>
        <div>
          <label htmlFor="adm-p-steps" className="text-xs text-slate-400">Checklist Steps (1 per line)</label>
          <textarea
            id="adm-p-steps"
            rows={3}
            value={stepsText}
            onChange={(e) => setStepsText(e.target.value)}
            className="w-full rounded-lg bg-[#090D16] border border-slate-800 p-2 text-xs text-slate-100"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-xs hover:bg-cyan-400 cursor-pointer"
        >
          Add Project
        </button>
      </form>

      <div className="lg:col-span-7 rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-3">
        <h3 className="text-base font-bold text-slate-100">Projects ({projects.length})</h3>
        <div className="divide-y divide-slate-800/80">
          {projects.map((p) => (
            <div key={p.id} className="py-3 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-200">{p.title}</div>
                <div className="text-xs text-slate-400">
                  {p.difficulty} · {p.steps.length} steps · +{p.xpReward} XP
                </div>
              </div>
              <button
                type="button"
                aria-label={`Delete project ${p.title}`}
                onClick={() => void deleteProject(p.id)}
                className="p-1.5 text-slate-500 hover:text-red-400 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
