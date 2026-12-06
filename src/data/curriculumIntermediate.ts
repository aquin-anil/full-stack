import type { Course, Chapter, Lesson } from '../types/lms';

export const INTERMEDIATE_COURSES: Course[] = [
  {
    id: 'level-4-frontend-dev',
    level: 4,
    tier: 'Intermediate',
    title: 'Frontend Engineering with React & Next.js',
    subtitle: 'Components, Hooks, Routing, Forms, Context, Next.js App Router & SEO',
    description:
      'Build fast, reusable user interfaces with React and Next.js. Break pages into small components, manage screen state with hooks, connect forms to APIs, and make pages easy to find on Google.',
    difficulty: 'Intermediate',
    estimatedHours: 28,
    xpReward: 850,
    prerequisiteCourseIds: ['level-3-git-github'],
    objectives: [
      'Build reusable React components using props, state, hooks, and forms',
      'Share app data cleanly with Context and connect to APIs',
      'Build Next.js App Router pages with Server Components, Server Actions, and SEO tags',
    ],
    tags: ['React', 'Hooks', 'Next.js', 'App Router', 'SEO'],
    published: true,
    order: 4,
    imageKey: 'frontend',
  },
  {
    id: 'level-5-backend-dev',
    level: 5,
    tier: 'Intermediate',
    title: 'Backend Engineering & API Security',
    subtitle: 'Node.js, NPM, Express.js, REST APIs, Middleware, Auth, Uploads & Security',
    description:
      'Build safe, dependable backend servers. Create API routes with Node.js and Express, run security checks with middleware, verify logged-in users, check inputs, and handle file uploads safely.',
    difficulty: 'Intermediate',
    estimatedHours: 26,
    xpReward: 850,
    prerequisiteCourseIds: ['level-4-frontend-dev'],
    objectives: [
      'Build clean REST API routes in Node.js and Express with clear status codes',
      'Check user logins and permissions using JWT tokens and Clerk patterns',
      'Check incoming data, handle errors in one place, and protect uploads from attacks',
    ],
    tags: ['Node.js', 'Express', 'REST API', 'Auth', 'Security'],
    published: true,
    order: 5,
    imageKey: 'backend',
  },
  {
    id: 'level-6-databases',
    level: 6,
    tier: 'Intermediate',
    title: 'Databases, SQL, PostgreSQL & Prisma ORM',
    subtitle: 'Tables, relationships, SQL CRUD, Joins, Indexes, Prisma ORM & Migrations',
    description:
      'Save and find structured app data quickly. Design PostgreSQL tables that connect cleanly, write SQL commands, speed up slow searches with indexes, and manage database changes safely with Prisma ORM.',
    difficulty: 'Intermediate',
    estimatedHours: 24,
    xpReward: 800,
    prerequisiteCourseIds: ['level-5-backend-dev'],
    objectives: [
      'Design clean PostgreSQL tables connected by primary keys and foreign keys',
      'Write SQL queries to create, read, update, delete, and join tables',
      'Use Prisma ORM to update tables safely and keep database lookups fast',
    ],
    tags: ['SQL', 'PostgreSQL', 'Joins', 'Indexes', 'Prisma'],
    published: true,
    order: 6,
    imageKey: 'fullstack',
  },
];

export const INTERMEDIATE_CHAPTERS: Chapter[] = [
  {
    id: 'l4-ch1-react-core',
    courseId: 'level-4-frontend-dev',
    title: 'React Basics, Hooks, Routing & Forms',
    description: 'Components, props, state, hooks, page links, and forms.',
    order: 1,
  },
  {
    id: 'l4-ch2-nextjs-perf',
    courseId: 'level-4-frontend-dev',
    title: 'Context, Next.js App Router, Server Actions & SEO',
    description: 'Sharing state, Server vs Client code, Server Actions, and speed.',
    order: 2,
  },
  {
    id: 'l5-ch1-node-express',
    courseId: 'level-5-backend-dev',
    title: 'Node.js, Express, REST APIs & Middleware',
    description: 'How servers run, npm packages, HTTP methods, and middleware checks.',
    order: 1,
  },
  {
    id: 'l5-ch2-auth-security',
    courseId: 'level-5-backend-dev',
    title: 'Login, Permissions, Validation, Uploads & Security',
    description: 'User checks, roles, safe input rules, file uploads, and API safety.',
    order: 2,
  },
  {
    id: 'l6-ch1-sql-postgres',
    courseId: 'level-6-databases',
    title: 'Database Basics, SQL, Joins & Indexes',
    description: 'Tables, relationships, CRUD queries, joins, and fast indexes.',
    order: 1,
  },
  {
    id: 'l6-ch2-prisma-tuning',
    courseId: 'level-6-databases',
    title: 'Prisma ORM, Migrations & Speed Optimization',
    description: 'Type-safe database code, table updates, and avoiding extra queries.',
    order: 2,
  },
];

export const INTERMEDIATE_LESSONS: Lesson[] = [
  {
    id: 'l4-1-react-components-hooks',
    courseId: 'level-4-frontend-dev',
    chapterId: 'l4-ch1-react-core',
    title: 'React Fundamentals, Components, Props, State, Hooks, Router & Forms',
    summary: 'Break websites into small reusable React pieces that update smoothly when users type or click.',
    order: 1,
    durationMinutes: 30,
    xpReward: 80,
    objectives: [
      'Pass settings down with props and store changing data with useState',
      'Run side tasks safely with useEffect and clean them up',
      'Switch between pages with React Router and check form inputs cleanly',
    ],
    sections: [
      {
        id: 'sec-1',
        type: 'analogy',
        heading: 'Real-World Example: House Blueprints vs. Light Switches',
        body: 'A React component is a reusable room plan (a function). Props are the furniture choices you pass into the room from outside. State is like a light switch inside the room—flipping it turns the lights on or off right away.',
      },
      {
        id: 'sec-2',
        type: 'code',
        heading: 'A Search Form Controlled by React State',
        body: 'Keeping the input box connected to useState lets React read and check what the user typed anytime.',
        language: 'typescript',
        code: `function LessonFilter({ onSearch }: { onSearch: (q: string) => void }) {
  const [query, setQuery] = React.useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    onSearch(query.trim());
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <button type="submit">Search</button>
    </form>
  );
}`,
      },
    ],
    exerciseTitle: 'Build a React Study Timer',
    exerciseInstructions: 'Run the React code and click +15 min. Try adding a Reset button that sets minutes back to 0.',
    exerciseLanguage: 'javascript',
    exerciseStarterCode: `function StudyTimer() {
  const [minutes, setMinutes] = React.useState(15);
  return (
    <div style={{ padding: 16 }}>
      <h3>Study Session: {minutes} min</h3>
      <button onClick={() => setMinutes((m) => m + 15)}>+15 min</button>
    </div>
  );
}
ReactDOM.createRoot(document.getElementById('root')).render(<StudyTimer />);`,
    knowledgeCheck: {
      question: 'Why should you avoid changing a React state array directly with `items.push(x)`?',
      options: [
        'JavaScript arrays do not have push()',
        'React needs a new copy of the array so it knows to update the screen',
        'It deletes localStorage',
        'It breaks HTML tags',
      ],
      correctIndex: 1,
      explanation: 'React checks if the state reference changed. Making a fresh copy with [...items, x] tells React to update the screen.',
    },
  },
  {
    id: 'l4-2-context-nextjs-seo',
    courseId: 'level-4-frontend-dev',
    chapterId: 'l4-ch2-nextjs-perf',
    title: 'API Integration, Context, Next.js App Router, Server Actions, SEO & Performance',
    summary: 'Share user data across screens with Context and use Next.js App Router to load pages fast and rank well in search.',
    order: 2,
    durationMinutes: 30,
    xpReward: 90,
    objectives: [
      'Share login or theme info cleanly with Context without passing props down ten levels',
      'Know when to keep code on the server (Server Components) vs in the browser ("use client")',
      'Run safe form saves with Server Actions and set page titles and descriptions for SEO',
    ],
    sections: [
      {
        id: 'sec-1',
        type: 'concept',
        heading: 'Server Components vs. Client Components in Next.js',
        body: 'In Next.js App Router, components run on the server by default. They can read from your database directly and send plain HTML to the user—meaning smaller downloads and faster pages! Add "use client" only on parts that need clicks, typing, or browser hooks.',
      },
      {
        id: 'sec-2',
        type: 'code',
        heading: 'Saving Data with a Next.js Server Action',
        body: 'Server Actions run securely on the server when a form is submitted, then refresh the page data.',
        language: 'typescript',
        code: `'use server';
import { revalidatePath } from 'next/cache';

export async function enrollStudent(courseId: string) {
  // Check the logged-in user on the server first
  await db.enrollment.create({ data: { courseId } });
  revalidatePath('/dashboard');
}`,
      },
    ],
    exerciseTitle: 'Check Page SEO Details',
    exerciseInstructions: 'Run the script to see how page titles, descriptions, and social sharing info are structured.',
    exerciseLanguage: 'javascript',
    exerciseStarterCode: `const pageMeta = {
  title: 'React & Next.js Course | DevPath Academy',
  description: 'Learn App Router, Server Components, and SEO.',
  openGraph: { type: 'article', locale: 'en_US' }
};
console.log(JSON.stringify(pageMeta, null, 2));`,
    knowledgeCheck: {
      question: 'When should you add `"use client"` at the top of a Next.js App Router file?',
      options: [
        'On every single file',
        'Only when the component needs interactive hooks like useState, onClick, or browser APIs',
        'Only when talking to a database',
        'Only inside CSS files',
      ],
      correctIndex: 1,
      explanation: 'Keeping most components on the server keeps your app fast and sends less JavaScript to the user.',
    },
  },
  {
    id: 'l5-1-node-express-rest',
    courseId: 'level-5-backend-dev',
    chapterId: 'l5-ch1-node-express',
    title: 'Backend Fundamentals, Node.js, NPM, Express.js, REST APIs & Middleware',
    summary: 'Build your own backend server with Node.js and Express to handle requests, check data, and send back JSON.',
    order: 1,
    durationMinutes: 25,
    xpReward: 75,
    objectives: [
      'Understand how Node.js runs JavaScript on a server and installs tools via npm',
      'Use standard HTTP methods: GET (read), POST (create), PATCH (update), and DELETE (remove)',
      'Add Express middleware to read JSON bodies, log requests, and check login status',
    ],
    sections: [
      {
        id: 'sec-1',
        type: 'analogy',
        heading: 'Real-World Example: Airport Security Gates (Middleware)',
        body: 'Before you board an airplane (reach your API route), you walk through security checks: ticket check, bag scan, and passport check. Express middleware works the same way—any gate can stop a bad request early or call next() to let it pass.',
      },
      {
        id: 'sec-2',
        type: 'code',
        heading: 'A Simple Express API Endpoint',
        body: 'Always send back clear status numbers like 201 when something is created, or 400 if something is missing.',
        language: 'typescript',
        code: `import express from 'express';
const app = express();
app.use(express.json());

app.post('/api/courses', requireAdmin, (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });
  res.status(201).json({ id: 'course-10', title });
});`,
      },
    ],
    exerciseTitle: 'Test API Status Numbers',
    exerciseInstructions: 'Run the helper function below to see how an API answers with 400 on bad input and 201 on good input.',
    exerciseLanguage: 'javascript',
    exerciseStarterCode: `function handleCreateCourse(body) {
  if (!body || !body.title) {
    return { status: 400, error: 'Course title is required' };
  }
  return { status: 201, data: { id: 'c1', title: body.title } };
}
console.log(handleCreateCourse({ title: '' }));
console.log(handleCreateCourse({ title: 'Node.js APIs' }));`,
    knowledgeCheck: {
      question: 'Which HTTP status number means a server just created a brand-new item?',
      options: ['200 OK', '201 Created', '304 Not Modified', '403 Forbidden'],
      correctIndex: 1,
      explanation: '201 Created tells the browser or app that a new record was saved successfully.',
    },
  },
  {
    id: 'l5-2-auth-jwt-clerk-security',
    courseId: 'level-5-backend-dev',
    chapterId: 'l5-ch2-auth-security',
    title: 'Auth, Authorization, JWT, Clerk Concepts, Validation, Uploads & Security',
    summary: 'Protect user accounts on the backend by checking login tokens, user roles, input rules, and uploaded files.',
    order: 2,
    durationMinutes: 30,
    xpReward: 90,
    objectives: [
      'Know the difference between Authentication (who you are) and Authorization (what you are allowed to do)',
      'Understand how signed JWT tokens and auth services like Clerk keep sessions safe',
      'Check user inputs, limit file upload types, and block common security attacks',
    ],
    sections: [
      {
        id: 'sec-1',
        type: 'concept',
        heading: 'JWTs Are Tamper-Proof, Not Secret',
        body: 'Anyone can decode and read the text inside a normal JWT, so never put passwords inside it. What makes a JWT safe is its digital signature—if anyone tries to change a single letter (like changing role from "student" to "admin"), the server rejects it right away.',
      },
      {
        id: 'sec-2',
        type: 'code',
        heading: 'Checking Both Login and Ownership on the Server',
        body: 'Always make sure the logged-in user actually owns the note (or is an admin) before deleting it.',
        language: 'typescript',
        code: `app.delete('/api/notes/:id', requireAuth, async (req, res) => {
  const note = await db.note.findUnique({ where: { id: req.params.id } });
  if (!note) return res.status(404).json({ error: 'Not found' });
  if (note.userId !== req.user.id && req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  await db.note.delete({ where: { id: note.id } });
  res.status(204).send();
});`,
      },
    ],
    exerciseTitle: 'Test Permission Rules',
    exerciseInstructions: 'Run the permission function to see how it stops one student from deleting another student’s note.',
    exerciseLanguage: 'javascript',
    exerciseStarterCode: `function canDeleteNote(user, note) {
  if (!user) return false;
  return user.role === 'ADMIN' || user.id === note.ownerId;
}
console.log('Other student:', canDeleteNote({ id: 'u2', role: 'STUDENT' }, { ownerId: 'u1' }));
console.log('Owner:', canDeleteNote({ id: 'u1', role: 'STUDENT' }, { ownerId: 'u1' }));`,
    knowledgeCheck: {
      question: 'What is the difference between Authentication and Authorization?',
      options: [
        'Authentication checks permissions; Authorization checks passwords',
        'Authentication checks who you are; Authorization checks what you are allowed to access',
        'They mean the exact same thing',
        'Authorization only works in CSS',
      ],
      correctIndex: 1,
      explanation: 'Authentication proves who logged in; Authorization checks if that user has permission for an action.',
    },
  },
  {
    id: 'l6-1-sql-postgres-joins-indexes',
    courseId: 'level-6-databases',
    chapterId: 'l6-ch1-sql-postgres',
    title: 'Database Fundamentals, SQL, PostgreSQL, Relationships, Joins & Indexes',
    summary: 'Organize app data into PostgreSQL tables, connect related tables with JOINs, and speed up searches with indexes.',
    order: 1,
    durationMinutes: 25,
    xpReward: 75,
    objectives: [
      'Connect tables cleanly (one-to-many and many-to-many) using primary and foreign keys',
      'Read and change rows safely with SQL queries and JOINs',
      'Make slow table lookups much faster by adding database indexes',
    ],
    sections: [
      {
        id: 'sec-1',
        type: 'analogy',
        heading: 'Real-World Example: The Index at the Back of a Textbook',
        body: 'Searching a huge table without an index makes PostgreSQL read every single row from top to bottom—just like flipping through all 800 pages of a book to find one word. A database index acts like the sorted index at the back of the book, pointing straight to the exact page.',
      },
      {
        id: 'sec-2',
        type: 'code',
        heading: 'Creating an Index and Joining Three Tables',
        body: 'Use INNER JOIN to pull a student’s name and course titles together in one clean query.',
        language: 'sql',
        code: `CREATE INDEX idx_enrollments_user ON enrollments(user_id);

SELECT u.display_name, c.title, e.status
FROM enrollments e
INNER JOIN users u ON u.id = e.user_id
INNER JOIN courses c ON c.id = e.course_id
WHERE u.id = $1;`,
      },
    ],
    exerciseTitle: 'Try a Table Join in JavaScript',
    exerciseInstructions: 'Run the code to see how a JOIN matches course IDs from enrollments to their titles in courses.',
    exerciseLanguage: 'javascript',
    exerciseStarterCode: `const courses = [{ id: 'c1', title: 'SQL Mastery' }, { id: 'c2', title: 'Prisma ORM' }];
const enrollments = [{ userId: 'u1', courseId: 'c1', status: 'active' }];
const joined = enrollments.map((e) => ({
  ...e,
  courseTitle: courses.find((c) => c.id === e.courseId)?.title
}));
console.log(joined);`,
    knowledgeCheck: {
      question: 'Why should we use `$1` placeholders instead of pasting user text straight into a SQL string?',
      options: [
        'It makes queries shorter to type',
        'It keeps user input strictly as data so attackers cannot run fake SQL commands (SQL injection)',
        'PostgreSQL does not allow strings',
        'It skips creating tables',
      ],
      correctIndex: 1,
      explanation: 'Placeholders keep SQL commands separate from user input, stopping SQL injection attacks.',
    },
  },
  {
    id: 'l6-2-prisma-migrations-optimization',
    courseId: 'level-6-databases',
    chapterId: 'l6-ch2-prisma-tuning',
    title: 'Prisma ORM, Database Migrations & Query Optimization',
    summary: 'Write database queries with TypeScript autocomplete using Prisma ORM and keep queries fast as data grows.',
    order: 2,
    durationMinutes: 25,
    xpReward: 85,
    objectives: [
      'Describe your tables and links cleanly inside a Prisma schema file',
      'Update live database tables step by step with migrations',
      'Avoid sending hundreds of small queries inside loops (the N+1 problem)',
    ],
    sections: [
      {
        id: 'sec-1',
        type: 'code',
        heading: 'Prisma Model & Fast Single-Trip Query',
        body: 'Asking for only the rows you need (take: 20) and loading counts in one query keeps your app fast.',
        language: 'typescript',
        code: `model Course {
  id          String       @id @default(cuid())
  title       String
  enrollments Enrollment[]
}

// Grab courses and enrollment counts in one query
const courses = await prisma.course.findMany({
  where: { published: true },
  include: { _count: { select: { enrollments: true } } },
  take: 20,
});`,
      },
    ],
    exerciseTitle: 'Fix a Slow Loop Query',
    exerciseInstructions: 'See how putting courses into a Map lets you look up names immediately instead of hitting the database over and over.',
    exerciseLanguage: 'javascript',
    exerciseStarterCode: `// Load once into a Map instead of running 100 separate queries
const courseMap = new Map([['c1', 'Web'], ['c2', 'JS']]);
const progress = [{ courseId: 'c1' }, { courseId: 'c2' }];
console.log(progress.map((p) => courseMap.get(p.courseId)));`,
    knowledgeCheck: {
      question: 'What is the "N+1 query problem"?',
      options: [
        'Running 1 query to get N items, and then running N more queries inside a loop for each item',
        'Adding more than 1 index to a table',
        'Using TypeScript with SQL',
        'Having an odd number of tables',
      ],
      correctIndex: 0,
      explanation: 'Running extra queries inside a loop slows apps down. Loading related items together in one query fixes it.',
    },
  },
];
