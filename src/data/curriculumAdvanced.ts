import type { Course, Chapter, Lesson } from '../types/lms';

export const ADVANCED_COURSES: Course[] = [
  {
    id: 'level-7-fullstack',
    level: 7,
    tier: 'Advanced',
    title: 'Full-Stack Application Architecture',
    subtitle: 'Connecting UI + API + Database, Dashboards, CRUD, Live Updates & Payments',
    description:
      'Put frontend, backend, login, and databases together into one working product. Build user dashboards, full create-read-update-delete flows, live updates, and safe payment checks.',
    difficulty: 'Advanced',
    estimatedHours: 30,
    xpReward: 1000,
    prerequisiteCourseIds: ['level-6-databases'],
    objectives: [
      'Connect browser forms to login checks, API routes, and database saves cleanly',
      'Build admin and student dashboards with live updates and search',
      'Handle subscription payments safely using signed server webhooks',
    ],
    tags: ['Full-Stack', 'CRUD', 'Dashboards', 'Real-Time', 'Payments'],
    published: true,
    order: 7,
    imageKey: 'fullstack',
  },
  {
    id: 'level-8-devops',
    level: 8,
    tier: 'Advanced',
    title: 'Deployment, Containers & DevOps',
    subtitle: 'Secret keys, Vercel, Cloudflare, Docker, CI/CD, Domains, and Debugging',
    description:
      'Launch your apps to real users safely. Keep API keys hidden on the server, put apps online with Vercel and Cloudflare, pack services with Docker, point custom domain names, and catch live bugs quickly.',
    difficulty: 'Advanced',
    estimatedHours: 20,
    xpReward: 900,
    prerequisiteCourseIds: ['level-7-fullstack'],
    objectives: [
      'Keep secret keys safe on the server and away from browser code',
      'Package apps in Docker containers and set up custom DNS domain records',
      'Run automated tests before deploying and read logs when something breaks',
    ],
    tags: ['Vercel', 'Cloudflare', 'Docker', 'CI/CD', 'Monitoring'],
    published: true,
    order: 8,
    imageKey: 'backend',
  },
  {
    id: 'level-9-advanced-systems',
    level: 9,
    tier: 'Professional',
    title: 'Advanced Engineering & System Design',
    subtitle: 'TypeScript, Advanced React/Next.js, WebSockets, Redis Caching, Testing & Scale',
    description:
      'Build apps ready for thousands of users. Use strict TypeScript types to catch bugs early, speed up busy servers with Redis caching, send instant messages with WebSockets, and write reliable automated tests.',
    difficulty: 'Professional',
    estimatedHours: 34,
    xpReward: 1200,
    prerequisiteCourseIds: ['level-8-devops'],
    objectives: [
      'Use TypeScript types to stop impossible bugs before code even runs',
      'Speed up heavy pages with Redis caching and live WebSocket chat rooms',
      'Design systems that grow smoothly and stay protected by unit and end-to-end tests',
    ],
    tags: ['TypeScript', 'WebSockets', 'Redis', 'Testing', 'System Design'],
    published: true,
    order: 9,
    imageKey: 'fullstack',
  },
];

export const ADVANCED_CHAPTERS: Chapter[] = [
  {
    id: 'l7-ch1-integration',
    courseId: 'level-7-fullstack',
    title: 'Connecting Frontend, Login & Database',
    description: 'Clean data rules between client, server, and database.',
    order: 1,
  },
  {
    id: 'l7-ch2-dashboards-realtime',
    courseId: 'level-7-fullstack',
    title: 'Dashboards, CRUD, Live Updates & Payments',
    description: 'Building full user dashboards, live sync, and payment safety.',
    order: 2,
  },
  {
    id: 'l8-ch1-cloud-dns',
    courseId: 'level-8-devops',
    title: 'Hosting, Secret Keys, Vercel, Cloudflare & DNS',
    description: 'Managing .env keys, online hosting, databases, and domain names.',
    order: 1,
  },
  {
    id: 'l8-ch2-cicd-docker',
    courseId: 'level-8-devops',
    title: 'CI/CD, Docker, Monitoring & Live Debugging',
    description: 'Automated checks, Docker containers, logs, and fixing live errors.',
    order: 2,
  },
  {
    id: 'l9-ch1-ts-frameworks',
    courseId: 'level-9-advanced-systems',
    title: 'TypeScript Mastery & Advanced React/Next.js',
    description: 'Safe data types, faster renders, and smooth page loading.',
    order: 1,
  },
  {
    id: 'l9-ch2-distributed-scale',
    courseId: 'level-9-advanced-systems',
    title: 'WebSockets, Redis, Testing, Security & System Design',
    description: 'Fast memory caching, live sockets, tests, and scaling up.',
    order: 2,
  },
];

export const ADVANCED_LESSONS: Lesson[] = [
  {
    id: 'l7-1-end-to-end-integration',
    courseId: 'level-7-fullstack',
    chapterId: 'l7-ch1-integration',
    title: 'Frontend, Backend, Auth & Database Integration',
    summary: 'Connect your React forms, user login check, API routes, and database saves so everything stays in sync.',
    order: 1,
    durationMinutes: 30,
    xpReward: 95,
    objectives: [
      'Use matching data shapes in both the browser and backend server',
      'Save logged-in users safely in the database without duplicate errors',
      'Show clear loading and error messages while waiting for the server',
    ],
    sections: [
      {
        id: 'sec-1',
        type: 'concept',
        heading: 'How a Full-Stack Save Works Step by Step',
        body: 'First, the form checks inputs in the browser so users get quick feedback. Next, the browser sends the data along with the user login token. The server checks the login token and inputs again, saves to the database, and returns the saved item to update the screen.',
      },
      {
        id: 'sec-2',
        type: 'code',
        heading: 'Safe User Save (Create or Update)',
        body: 'Using upsert means: create the user if they are new, or update their record if they already exist.',
        language: 'typescript',
        code: `export async function syncLearnerProfile(uid: string, email: string) {
  return prisma.user.upsert({
    where: { uid },
    update: { email, lastSeenAt: new Date() },
    create: { uid, email, role: 'STUDENT', xp: 0 },
  });
}`,
      },
    ],
    exerciseTitle: 'Check an API Answer Helper',
    exerciseInstructions: 'Run the helper function to see how the browser reads success and error replies from an API.',
    exerciseLanguage: 'javascript',
    exerciseStarterCode: `function parseApiResponse(res) {
  if (!res.ok) return { status: 'error', message: res.error };
  return { status: 'success', data: res.payload };
}
console.log(parseApiResponse({ ok: true, payload: { enrolled: true } }));`,
    knowledgeCheck: {
      question: 'Why must the backend server check inputs again even if the browser form already checked them?',
      options: [
        'Because TypeScript only runs in the browser',
        'Anyone can skip your web form and send raw requests straight to your backend API',
        'Server checks are only for CSS colors',
        'Databases cannot read JSON otherwise',
      ],
      correctIndex: 1,
      explanation: 'Checks in the browser help normal users, while checks on the server stop attackers sending fake API requests.',
    },
  },
  {
    id: 'l7-2-dashboards-realtime-payments',
    courseId: 'level-7-fullstack',
    chapterId: 'l7-ch2-dashboards-realtime',
    title: 'Dashboards, CRUD Apps, Real-Time Sync & Payment Concepts',
    summary: 'Build helpful dashboards, clean live listeners, and safe payment checks that cannot be faked.',
    order: 2,
    durationMinutes: 35,
    xpReward: 110,
    objectives: [
      'Build create, read, update, and delete screens with search and filters',
      'Clean up live data listeners when leaving a page so the app stays fast',
      'Unlock paid features only after the server confirms a signed payment webhook',
    ],
    sections: [
      {
        id: 'sec-1',
        type: 'analogy',
        heading: 'Real-World Example: Official Bank Receipt (Payment Webhooks)',
        body: 'Never give a user Pro access just because their browser opened the `/success` page—anyone can type `/success` into the address bar! Wait for the payment company (like Stripe) to send a signed receipt message directly to your backend server.',
      },
      {
        id: 'sec-2',
        type: 'code',
        heading: 'Handling Duplicate Payment Messages Safely',
        body: 'Save each payment event ID once so if the payment company retries sending the same receipt, you do not upgrade the user twice.',
        language: 'typescript',
        code: `async function handleCheckoutCompleted(eventId: string, userId: string) {
  const alreadyProcessed = await db.webhookEvent.findUnique({ where: { id: eventId } });
  if (alreadyProcessed) return;

  await db.$transaction([
    db.webhookEvent.create({ data: { id: eventId } }),
    db.user.update({ where: { id: userId }, data: { plan: 'PRO' } }),
  ]);
}`,
      },
    ],
    exerciseTitle: 'Stop Duplicate Events',
    exerciseInstructions: 'Run the code to see how tracking processed event IDs makes sure a payment webhook only runs once.',
    exerciseLanguage: 'javascript',
    exerciseStarterCode: `const processed = new Set();
function processWebhook(eventId) {
  if (processed.has(eventId)) return 'Skipped duplicate';
  processed.add(eventId);
  return 'Upgraded account';
}
console.log(processWebhook('evt_123'));
console.log(processWebhook('evt_123'));`,
    knowledgeCheck: {
      question: 'When should a web app unlock a user’s paid subscription?',
      options: [
        'Right when they click the Buy button',
        'When the browser opens the /checkout/success page',
        'After your backend server verifies a signed payment notice from the payment provider',
        'Inside localStorage in the browser',
      ],
      correctIndex: 2,
      explanation: 'Only the server verifying a signed notice from the payment service proves a real payment went through.',
    },
  },
  {
    id: 'l8-1-hosting-vercel-cloudflare-dns',
    courseId: 'level-8-devops',
    chapterId: 'l8-ch1-cloud-dns',
    title: 'Environment Variables, Hosting, Vercel, Cloudflare & DNS',
    summary: 'Put your app online safely using secret environment variables, cloud hosting, and custom domain names.',
    order: 1,
    durationMinutes: 25,
    xpReward: 85,
    objectives: [
      'Keep private server keys out of browser code and public Git repos',
      'Deploy websites with Vercel or Cloudflare and connect a hosted database',
      'Point custom domain names using A, CNAME, and TXT DNS records with HTTPS',
    ],
    sections: [
      {
        id: 'sec-1',
        type: 'concept',
        heading: 'Never Put Secret Keys in Browser Variables',
        body: 'Any variable starting with NEXT_PUBLIC_ or VITE_ is sent straight to the user’s browser—anyone can see it in DevTools. Keep database passwords, login secrets, and private API keys on the backend server only.',
      },
      {
        id: 'sec-2',
        type: 'code',
        heading: 'Example .env.example Template',
        body: 'Share variable names in .env.example so teammates know what to set, without writing real passwords inside it.',
        language: 'bash',
        code: `# Server-only secrets (never commit .env)
DATABASE_URL=
AUTH_SECRET=
STRIPE_WEBHOOK_SECRET=

# Safe public setting
NEXT_PUBLIC_APP_URL=https://devpath.academy`,
      },
    ],
    exerciseTitle: 'Check for Missing Config Keys',
    exerciseInstructions: 'Run the startup check to catch missing environment variables before the server starts.',
    exerciseLanguage: 'javascript',
    exerciseStarterCode: `function checkEnv(env, requiredKeys) {
  const missing = requiredKeys.filter((k) => !env[k]);
  return missing.length ? 'Missing: ' + missing.join(', ') : 'All config keys ready';
}
console.log(checkEnv({ APP_URL: 'https://devpath.academy' }, ['APP_URL', 'AUTH_SECRET']));`,
    knowledgeCheck: {
      question: 'Which DNS record points a website address like `www.example.com` to another host name?',
      options: ['CNAME record', 'MX record', 'SSH key', 'JSON Web Token'],
      correctIndex: 0,
      explanation: 'A CNAME record links one domain name (like www.example.com) to another server hostname.',
    },
  },
  {
    id: 'l8-2-cicd-docker-monitoring',
    courseId: 'level-8-devops',
    chapterId: 'l8-ch2-cicd-docker',
    title: 'CI/CD Fundamentals, Docker, Monitoring & Production Debugging',
    summary: 'Pack apps cleanly in Docker containers, run automatic checks before deploy, and find live bugs fast.',
    order: 2,
    durationMinutes: 25,
    xpReward: 95,
    objectives: [
      'Write a simple two-step Dockerfile so production images stay small and quick',
      'Set up CI/CD checks that automatically run tests on every Pull Request',
      'Use clear error logs and health checks to fix live site problems fast',
    ],
    sections: [
      {
        id: 'sec-1',
        type: 'analogy',
        heading: 'Real-World Example: Standard Shipping Containers (Docker)',
        body: 'Before standard steel shipping containers, workers had to unload and repack goods for every ship and truck. Docker packs your app, Node.js, and libraries into one sealed box that runs the exact same way on your laptop and in the cloud.',
      },
      {
        id: 'sec-2',
        type: 'code',
        heading: 'Two-Stage Dockerfile for Production',
        body: 'Stage 1 builds the app; Stage 2 copies only the finished files so the final box stays small.',
        language: 'dockerfile',
        code: `FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./
RUN npm ci --omit=dev
CMD ["node", "dist/server.js"]`,
      },
    ],
    exerciseTitle: 'Check CI Deploy Gate',
    exerciseInstructions: 'Change one step to ok: false and run the code to see how CI blocks broken code from deploying.',
    exerciseLanguage: 'javascript',
    exerciseStarterCode: `const ciSteps = [
  { name: 'typecheck', ok: true },
  { name: 'unit-tests', ok: true },
  { name: 'build', ok: true }
];
const canDeploy = ciSteps.every((s) => s.ok);
console.log('Deploy allowed:', canDeploy);`,
    knowledgeCheck: {
      question: 'Why do developers use a two-stage (multi-stage) Dockerfile?',
      options: [
        'So they do not need Git anymore',
        'To leave heavy build tools behind and keep the final production container small',
        'To buy a domain name automatically',
        'To skip writing unit tests',
      ],
      correctIndex: 1,
      explanation: 'Leaving build tools out of the final stage makes Docker containers smaller, faster, and safer.',
    },
  },
  {
    id: 'l9-1-typescript-advanced-react',
    courseId: 'level-9-advanced-systems',
    chapterId: 'l9-ch1-ts-frameworks',
    title: 'TypeScript Mastery, Advanced React & Advanced Next.js',
    summary: 'Model screen states cleanly with TypeScript so impossible loading/error bugs cannot happen.',
    order: 1,
    durationMinutes: 35,
    xpReward: 120,
    objectives: [
      'Use tagged TypeScript types (discriminated unions) to model loading, success, and error clearly',
      'Keep React screens smooth with smart state design and Suspense',
      'Send fast parts of a Next.js page first while slower parts stream in',
    ],
    sections: [
      {
        id: 'sec-1',
        type: 'code',
        heading: 'One Clear Status Instead of Messy Booleans',
        body: 'Using one status field guarantees a request cannot accidentally be "loading" and "failed" at the exact same time.',
        language: 'typescript',
        code: `type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: T };

function renderTitle(state: AsyncState<{ title: string }>) {
  switch (state.status) {
    case 'success': return state.data.title;
    case 'error': return state.message;
    default: return 'Loading...';
  }
}`,
      },
    ],
    exerciseTitle: 'Test Clean State Changes',
    exerciseInstructions: 'Run the state function below to see how one action moves cleanly from idle to success.',
    exerciseLanguage: 'javascript',
    exerciseStarterCode: `function transition(state, action) {
  if (action.type === 'FETCH') return { status: 'loading' };
  if (action.type === 'RESOLVE') return { status: 'success', data: action.data };
  if (action.type === 'REJECT') return { status: 'error', error: action.error };
  return state;
}
console.log(transition({ status: 'idle' }, { type: 'RESOLVE', data: 'Ready' }));`,
    knowledgeCheck: {
      question: 'Why is a single `status` union type better than separate `isLoading` and `error` flags?',
      options: [
        'It removes CSS files',
        'It makes impossible states like `isLoading: true` and `error: "Failed"` impossible at the same time',
        'It runs faster inside SQL',
        'It turns off TypeScript checks',
      ],
      correctIndex: 1,
      explanation: 'A single status field makes sure the UI can only be in one clear state at a time.',
    },
  },
  {
    id: 'l9-2-websockets-redis-system-design',
    courseId: 'level-9-advanced-systems',
    chapterId: 'l9-ch2-distributed-scale',
    title: 'WebSockets, Redis Caching, Testing, Security & Scalable Architecture',
    summary: 'Make busy apps super fast with Redis caching, live WebSocket rooms, automated tests, and safe rate limits.',
    order: 2,
    durationMinutes: 40,
    xpReward: 140,
    objectives: [
      'Speed up frequent reads using Redis caching with clear expiration times',
      'Send instant updates across users using WebSockets',
      'Combine unit tests, API tests, and browser tests to keep big systems reliable',
    ],
    sections: [
      {
        id: 'sec-1',
        type: 'analogy',
        heading: 'Real-World Example: Chef Prep Bowls (Redis Cache)',
        body: 'Walking all the way down to the basement freezer (PostgreSQL) for every single plate slows down the kitchen. Keeping popular ingredients in small bowls right on the prep table (Redis memory cache) lets the chef serve orders in a fraction of a second.',
      },
      {
        id: 'sec-2',
        type: 'code',
        heading: 'Read from Redis First, Fallback to Database',
        body: 'Check fast memory first. If empty, read from Postgres once and save it in Redis for 5 minutes (300 seconds).',
        language: 'typescript',
        code: `async function getCourseCatalog(redis: RedisClient) {
  const cached = await redis.get('catalog:published');
  if (cached) return JSON.parse(cached);

  const fresh = await db.course.findMany({ where: { published: true } });
  await redis.set('catalog:published', JSON.stringify(fresh), { EX: 300 });
  return fresh;
}`,
      },
    ],
    exerciseTitle: 'Test Cache Hit vs Cache Miss',
    exerciseInstructions: 'Run the code to see the first call read from the database and the second call answer straight from cache.',
    exerciseLanguage: 'javascript',
    exerciseStarterCode: `const cache = new Map();
function getWithCache(key, loader) {
  if (cache.has(key)) return { source: 'cache', value: cache.get(key) };
  const val = loader();
  cache.set(key, val);
  return { source: 'database', value: val };
}
console.log(getWithCache('courses', () => ['L1', 'L2']));
console.log(getWithCache('courses', () => ['L1', 'L2']));`,
    knowledgeCheck: {
      question: 'Why should items saved in Redis almost always have an expiration time (TTL)?',
      options: [
        'So old data clears out automatically and memory does not fill up forever',
        'Because Redis cannot hold strings without JSON',
        'To turn off WebSockets automatically',
        'To skip HTTPS security',
      ],
      correctIndex: 0,
      explanation: 'An expiration time (TTL) clears out old cached data automatically and keeps memory under control.',
    },
  },
];
