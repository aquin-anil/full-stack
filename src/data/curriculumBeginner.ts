import type { Course, Chapter, Lesson } from '../types/lms';

export const BEGINNER_COURSES: Course[] = [
  {
    id: 'level-1-web-fundamentals',
    level: 1,
    tier: 'Beginner',
    title: 'Web Development Fundamentals',
    subtitle: 'How the web works, HTML tags, forms, Flexbox, CSS Grid, and accessibility',
    description:
      'Start from zero. Learn how your browser talks to a server, how to build clean web pages with HTML, how to make forms check user input, and how to design layouts that look good on phones and laptops.',
    difficulty: 'Beginner',
    estimatedHours: 14,
    xpReward: 450,
    prerequisiteCourseIds: [],
    objectives: [
      'Explain how browsers find websites and ask servers for files in simple steps',
      'Build clear, accessible HTML pages and forms that check user input',
      'Design layouts that fit phones and big screens with Flexbox and CSS Grid',
    ],
    tags: ['HTML5', 'CSS3', 'Flexbox', 'CSS Grid', 'Accessibility'],
    published: true,
    order: 1,
    imageKey: 'frontend',
  },
  {
    id: 'level-2-javascript',
    level: 2,
    tier: 'Beginner',
    title: 'JavaScript Mastery',
    subtitle: 'Variables, loops, functions, arrays, DOM events, async/await, and Fetch API',
    description:
      'Bring your web pages to life. Learn how to store values, make choices with if/else, repeat steps with loops, react to button clicks, load data from online APIs, and save data in the browser.',
    difficulty: 'Beginner',
    estimatedHours: 22,
    xpReward: 650,
    prerequisiteCourseIds: ['level-1-web-fundamentals'],
    objectives: [
      'Write simple JavaScript variables, functions, loops, arrays, and objects',
      'Change text and styles on a page when a user clicks or types',
      'Load data safely with async/await and fetch(), handle errors, and save in localStorage',
    ],
    tags: ['JavaScript', 'ES6+', 'DOM', 'Async/Await', 'Fetch API'],
    published: true,
    order: 2,
    imageKey: 'frontend',
  },
  {
    id: 'level-3-git-github',
    level: 3,
    tier: 'Beginner',
    title: 'Git and GitHub Collaboration',
    subtitle: 'Repositories, commits, branches, merging, pull requests, and open source',
    description:
      'Learn how developers save code safely and work together as a team. Save snapshots of your code, test new ideas on separate branches, merge work cleanly, and share changes on GitHub.',
    difficulty: 'Beginner',
    estimatedHours: 8,
    xpReward: 350,
    prerequisiteCourseIds: ['level-2-javascript'],
    objectives: [
      'Create a Git folder, track your changes, and write clear save messages (commits)',
      'Create branches to build new features safely without breaking the main code',
      'Open pull requests on GitHub, review teammates code, and fix merge conflicts',
    ],
    tags: ['Git', 'GitHub', 'Branching', 'Pull Requests', 'Open Source'],
    published: true,
    order: 3,
    imageKey: 'backend',
  },
];

export const BEGINNER_CHAPTERS: Chapter[] = [
  {
    id: 'l1-ch1-web-mechanics',
    courseId: 'level-1-web-fundamentals',
    title: 'How the Internet & Websites Work',
    description: 'How browsers, servers, DNS, and HTTP messages work in plain words.',
    order: 1,
  },
  {
    id: 'l1-ch2-html-forms',
    courseId: 'level-1-web-fundamentals',
    title: 'HTML Basics, Clear Tags & Forms',
    description: 'Building page structure and forms that check inputs.',
    order: 2,
  },
  {
    id: 'l1-ch3-css-layout',
    courseId: 'level-1-web-fundamentals',
    title: 'CSS Layout, Responsive Design & Accessibility',
    description: 'Selectors, Flexbox, CSS Grid, mobile screens, and easy-to-read contrast.',
    order: 3,
  },
  {
    id: 'l2-ch1-js-basics',
    courseId: 'level-2-javascript',
    title: 'JavaScript Basics & Control Flow',
    description: 'Variables, data types, math operators, if/else, and loops.',
    order: 1,
  },
  {
    id: 'l2-ch2-functions-dom',
    courseId: 'level-2-javascript',
    title: 'Functions, Lists, Objects & Page Events',
    description: 'Functions, arrays, objects, changing the page (DOM), and click events.',
    order: 2,
  },
  {
    id: 'l2-ch3-async-apis',
    courseId: 'level-2-javascript',
    title: 'Modern JS, Async/Await, Fetch & Storage',
    description: 'ES6 shortcuts, Promises, Fetch API, error handling, and localStorage.',
    order: 3,
  },
  {
    id: 'l3-ch1-git-core',
    courseId: 'level-3-git-github',
    title: 'Git Basics, Commits & Branches',
    description: 'Saving snapshots of your work and using branches.',
    order: 1,
  },
  {
    id: 'l3-ch2-github-collab',
    courseId: 'level-3-git-github',
    title: 'Merging, Pull Requests & Open Source',
    description: 'Working with teammates on GitHub and sharing pull requests.',
    order: 2,
  },
];

export const BEGINNER_LESSONS: Lesson[] = [
  {
    id: 'l1-1-internet-client-server',
    courseId: 'level-1-web-fundamentals',
    chapterId: 'l1-ch1-web-mechanics',
    title: 'How the Internet, Websites & Client-Server Work',
    summary: 'See what happens step by step when you type a website name and press Enter.',
    order: 1,
    durationMinutes: 15,
    xpReward: 40,
    objectives: [
      'Understand DNS as the internet phonebook that finds server addresses',
      'Know the difference between the Client (your browser) and the Server (a remote computer)',
      'Recognize HTML, CSS, and JavaScript as the three building blocks of every webpage',
    ],
    sections: [
      {
        id: 'sec-1',
        type: 'concept',
        heading: 'What Happens When You Open a Website',
        body: 'When you type a website address like devpath.academy, your browser asks a DNS server for the real number address (called an IP address) of that computer. Next, your browser sends a simple request over the internet, and the remote server sends back HTML (text and structure), CSS (colors and layout), and JavaScript (interactive actions).',
      },
      {
        id: 'sec-2',
        type: 'analogy',
        heading: 'Real-World Example: Ordering Food at a Restaurant',
        body: 'Think of your browser as you sitting at a table (the Client), and the website computer as the Kitchen (the Server). You give your order to the waiter (a Request), the kitchen grabs ingredients from the fridge (the Database), cooks the dish, and brings the meal back to your table (the Response).',
      },
      {
        id: 'sec-3',
        type: 'code',
        heading: 'A Simple Web Request and Reply',
        body: 'Behind the scenes, your browser and the server talk to each other with short plain-text messages.',
        language: 'http',
        code: `GET /courses/web-fundamentals HTTP/1.1
Host: devpath.academy
Accept: text/html

HTTP/1.1 200 OK
Content-Type: text/html; charset=UTF-8`,
      },
    ],
    exerciseTitle: 'Edit a Simple Client & Server Card',
    exerciseInstructions: 'Change the title and short sentence in the HTML below to explain in your own words what a Client and Server do.',
    exerciseLanguage: 'html',
    exerciseStarterCode: `<article class="card">
  <h1>Client &amp; Server Explorer</h1>
  <p>The browser asks for a page, and the server sends back HTML, CSS, and data.</p>
</article>`,
    knowledgeCheck: {
      question: 'Which system turns a friendly website name like devpath.academy into a numeric IP address?',
      options: ['CSS Grid', 'DNS (Domain Name System)', 'Local Storage', 'HTML Parser'],
      correctIndex: 1,
      explanation: 'DNS works like a phonebook. It looks up the website name and gives your browser the matching IP address.',
    },
  },
  {
    id: 'l1-2-semantic-html-forms',
    courseId: 'level-1-web-fundamentals',
    chapterId: 'l1-ch2-html-forms',
    title: 'HTML Fundamentals, Clear Tags & Forms',
    summary: 'Build well-organized web pages with meaningful HTML tags and forms that check user input.',
    order: 2,
    durationMinutes: 20,
    xpReward: 50,
    objectives: [
      'Use clear tags like <header>, <nav>, <main>, <article>, and <footer> instead of plain <div> boxes',
      'Link every <label> to its <input> box using matching for and id names',
      'Use built-in HTML checks like required and type="email" to catch mistakes early',
    ],
    sections: [
      {
        id: 'sec-1',
        type: 'concept',
        heading: 'Why Meaningful HTML Tags Matter',
        body: 'HTML tags tell the browser what each part of a page is. Using <nav> for menus and <main> for the main story helps screen readers guide blind users straight to what they want, and helps search engines read your page easily.',
      },
      {
        id: 'sec-2',
        type: 'code',
        heading: 'An Easy Form with Built-In Checks',
        body: 'Connecting <label> with <input> lets users click the label text to type, and type="email" makes phones show the @ key automatically.',
        language: 'html',
        code: `<main>
  <form action="/enroll" method="post">
    <label for="student-email">Email Address</label>
    <input id="student-email" name="email" type="email" required placeholder="alex@example.com" />
    <button type="submit">Create Account</button>
  </form>
</main>`,
      },
    ],
    exerciseTitle: 'Build a Simple Sign-Up Form',
    exerciseInstructions: 'Add a required text input for "Full Name" with a matching <label> right above the email box.',
    exerciseLanguage: 'html',
    exerciseStarterCode: `<main style="font-family: sans-serif; color: #e2e8f0;">
  <h2>Course Enrollment</h2>
  <form>
    <label for="email">Email</label><br />
    <input id="email" type="email" required placeholder="you@example.com" />
    <button type="submit">Enroll</button>
  </form>
</main>`,
    knowledgeCheck: {
      question: 'Why should every form <input> have a connected <label> tag?',
      options: [
        'It turns the box dark automatically',
        'Screen readers read out what the box is for, and clicking the label selects the box',
        'JavaScript breaks without labels',
        'CSS Flexbox only works with labels',
      ],
      correctIndex: 1,
      explanation: 'Clear labels help people using screen readers know what to type and make the clickable area larger.',
    },
  },
  {
    id: 'l1-3-css-flexbox-grid-a11y',
    courseId: 'level-1-web-fundamentals',
    chapterId: 'l1-ch3-css-layout',
    title: 'CSS Selectors, Flexbox, Grid, Responsive Design & Accessibility',
    summary: 'Arrange items in neat rows with Flexbox, build full grids with CSS Grid, and keep text easy to read on every screen.',
    order: 3,
    durationMinutes: 25,
    xpReward: 60,
    objectives: [
      'Style specific parts of a page using CSS classes and selectors',
      'Line up menus with Flexbox and build multi-column card layouts with CSS Grid',
      'Make pages adjust nicely on phones and keep text colors easy to read',
    ],
    sections: [
      {
        id: 'sec-1',
        type: 'analogy',
        heading: 'Real-World Example: A Bookshelf vs. A City Map',
        body: 'Flexbox is like a single shelf—great for lining things up in one row or one column. CSS Grid is like a city street map—great when you want to line things up in rows and columns at the same time.',
      },
      {
        id: 'sec-2',
        type: 'code',
        heading: 'A Grid That Adjusts Automatically',
        body: 'These few lines of CSS move cards onto a new row on small screens without needing lots of extra rules.',
        language: 'css',
        code: `.course-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.25rem;
}

@media (max-width: 640px) {
  .course-grid { gap: 0.75rem; }
}`,
      },
    ],
    exerciseTitle: 'Style a 3-Column Card Grid',
    exerciseInstructions: 'Change the number of columns or the gap size in the CSS below and run the code to see how the cards move.',
    exerciseLanguage: 'css',
    exerciseStarterCode: `.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}
.card {
  background: #1e293b;
  border: 1px solid #334155;
  padding: 16px;
  border-radius: 8px;
  color: #f8fafc;
}`,
    knowledgeCheck: {
      question: 'Which CSS tool lets you control both rows and columns at the same time?',
      options: ['CSS Grid', 'Float Left', 'Inline-Block', 'Box-Sizing'],
      correctIndex: 0,
      explanation: 'CSS Grid is made for two-way layouts where you set both rows and columns together.',
    },
  },
  {
    id: 'l2-1-js-variables-flow',
    courseId: 'level-2-javascript',
    chapterId: 'l2-ch1-js-basics',
    title: 'Variables, Data Types, Operators, Conditions & Loops',
    summary: 'Start writing JavaScript by storing values in variables, checking conditions with if/else, and repeating work with loops.',
    order: 1,
    durationMinutes: 20,
    xpReward: 50,
    objectives: [
      'Use const for values that stay the same and let for values that change',
      'Compare values safely using === so numbers and text do not get mixed up',
      'Count or filter lists easily using for...of loops and if checks',
    ],
    sections: [
      {
        id: 'sec-1',
        type: 'concept',
        heading: 'When to Use const vs. let',
        body: 'Think of a variable as a labeled box. Use const when the item inside the box will not be swapped out—this stops accidental changes later. Use let only when the value needs to change, such as a game score or loop counter.',
      },
      {
        id: 'sec-2',
        type: 'code',
        heading: 'Counting Passing Scores with a Loop',
        body: 'Here we check each score in a list one by one and count how many are 70 or higher.',
        language: 'javascript',
        code: `const scores = [62, 88, 94, 71, 55];
let passedCount = 0;

for (const score of scores) {
  if (score >= 70) {
    passedCount += 1;
  }
}
console.log(\`Passed: \${passedCount} of \${scores.length}\`);`,
      },
    ],
    exerciseTitle: 'Add Up Lesson XP',
    exerciseInstructions: 'Use the loop below to add every number in xpRewards into totalXp and print the final total.',
    exerciseLanguage: 'javascript',
    exerciseStarterCode: `const xpRewards = [40, 50, 60, 80];
let totalXp = 0;
for (const xp of xpRewards) {
  totalXp += xp;
}
console.log("Total XP:", totalXp);`,
    knowledgeCheck: {
      question: 'What is the result of `10 === "10"` in JavaScript?',
      options: ['true', 'false', 'undefined', 'SyntaxError'],
      correctIndex: 1,
      explanation: 'Three equals signs (===) check both the value and the type. The number 10 is not the same type as the text "10", so the answer is false.',
    },
  },
  {
    id: 'l2-2-functions-arrays-dom',
    courseId: 'level-2-javascript',
    chapterId: 'l2-ch2-functions-dom',
    title: 'Functions, Arrays, Objects, DOM Manipulation & Events',
    summary: 'Group reusable steps into functions, work with lists and objects, and make web pages react when users click.',
    order: 2,
    durationMinutes: 25,
    xpReward: 60,
    objectives: [
      'Write clean functions and store details inside objects and arrays (lists)',
      'Filter and reshape lists easily with .filter() and .map()',
      'Find items on a webpage with querySelector and listen for clicks with addEventListener',
    ],
    sections: [
      {
        id: 'sec-1',
        type: 'code',
        heading: 'Filtering and Transforming a List',
        body: 'Instead of changing the original list, .filter() picks matching items and .map() creates a clean new list from them.',
        language: 'javascript',
        code: `const courses = [
  { title: 'HTML & CSS', level: 1, hours: 14 },
  { title: 'JavaScript', level: 2, hours: 22 },
  { title: 'React & Next.js', level: 4, hours: 28 },
];

const beginnerTitles = courses
  .filter((c) => c.level <= 2)
  .map((c) => c.title);

console.log(beginnerTitles);`,
      },
    ],
    exerciseTitle: 'Filter Out Finished Tasks',
    exerciseInstructions: 'Run the code to keep only tasks that are not marked "Deploy", then try adding another task to the list.',
    exerciseLanguage: 'javascript',
    exerciseStarterCode: `const tasks = ['Setup Repo', 'Write Tests', 'Deploy'];
const active = tasks.filter((t) => t !== 'Deploy');
console.log('Remaining tasks:', active);`,
    knowledgeCheck: {
      question: 'Which list method creates a brand-new list containing only the items that pass a true/false test?',
      options: ['.forEach()', '.filter()', '.push()', '.sort()'],
      correctIndex: 1,
      explanation: '.filter() checks each item and returns a new list with only the items that matched your test.',
    },
  },
  {
    id: 'l2-3-es6-async-fetch-storage',
    courseId: 'level-2-javascript',
    chapterId: 'l2-ch3-async-apis',
    title: 'ES6+, Promises, Async/Await, Fetch API, Error Handling & Local Storage',
    summary: 'Wait for online data without freezing the page, catch errors cleanly, and save small settings in the browser.',
    order: 3,
    durationMinutes: 25,
    xpReward: 70,
    objectives: [
      'Use modern JavaScript shortcuts like template strings and destructuring',
      'Load online data using async/await and catch problems with try/catch',
      'Check res.ok when using fetch() and save data to localStorage',
    ],
    sections: [
      {
        id: 'sec-1',
        type: 'analogy',
        heading: 'Real-World Example: A Coffee Shop Buzzer (Promises)',
        body: 'When you order coffee, the cashier hands you a vibrating buzzer (a Promise). You do not stand frozen at the counter blocking the line—you sit down and wait. When the coffee is ready, the buzzer goes off (resolved), or they tell you they ran out of milk (rejected).',
      },
      {
        id: 'sec-2',
        type: 'code',
        heading: 'Loading Data Safely with Fetch & try/catch',
        body: 'Always check if (!res.ok) after fetch() so you catch 404 or 500 server errors properly.',
        language: 'javascript',
        code: `async function loadCourse(slug) {
  try {
    const res = await fetch(\`/api/courses/\${slug}\`);
    if (!res.ok) {
      throw new Error(\`Request failed with status \${res.status}\`);
    }
    const data = await res.json();
    localStorage.setItem('lastCourse', JSON.stringify(data));
    return data;
  } catch (err) {
    console.error('Could not load course:', err.message);
    return null;
  }
}`,
      },
    ],
    exerciseTitle: 'Test an Async Function',
    exerciseInstructions: 'Run this async function to see how await waits for a result and try/catch guards against errors.',
    exerciseLanguage: 'javascript',
    exerciseStarterCode: `async function fetchProfile() {
  try {
    const profile = await Promise.resolve({ name: 'Ada', xp: 240 });
    console.log('Loaded profile:', profile.name, profile.xp);
  } catch (error) {
    console.error(error);
  }
}
fetchProfile();`,
    knowledgeCheck: {
      question: 'When using fetch(), what happens if the server answers with a 404 Not Found status?',
      options: [
        'fetch() automatically jumps to catch',
        'fetch() still finishes normally, so your code should check res.ok',
        'The browser refreshes the page',
        'localStorage gets deleted',
      ],
      correctIndex: 1,
      explanation: 'fetch() only throws an error if the internet disconnects. For 404 or 500 errors, check res.ok yourself.',
    },
  },
  {
    id: 'l3-1-git-repos-branches',
    courseId: 'level-3-git-github',
    chapterId: 'l3-ch1-git-core',
    title: 'Git Fundamentals, Repositories, Commits & Branches',
    summary: 'Save safe checkpoints of your project and try new features on separate branches without breaking working code.',
    order: 1,
    durationMinutes: 20,
    xpReward: 50,
    objectives: [
      'Start a Git project and check changed files with git status',
      'Pick files to save with git add and save a snapshot with git commit',
      'Create a separate branch using git switch -c so main stays safe',
    ],
    sections: [
      {
        id: 'sec-1',
        type: 'analogy',
        heading: 'Real-World Example: Video Game Save Slots',
        body: 'Each Git commit is a named save point in your game. Creating a branch is like copying your save to Slot 2—you can try a risky boss fight there, and your safe Slot 1 (main) stays untouched if anything goes wrong.',
      },
      {
        id: 'sec-2',
        type: 'code',
        heading: 'Everyday Git Commands',
        body: 'Create a branch, pick your updated file, and save it with a clear message.',
        language: 'bash',
        code: `git init
git switch -c feat/responsive-navbar
git add src/components/Navbar.tsx
git commit -m "Add mobile menu toggle to top navbar"`,
      },
    ],
    exerciseTitle: 'Check the Git Step Order',
    exerciseInstructions: 'Run the script to review the 3 normal Git steps you use when building a new feature.',
    exerciseLanguage: 'javascript',
    exerciseStarterCode: `const steps = [
  '1. git switch -c feat/auth-guard',
  '2. git add src/auth.ts',
  '3. git commit -m "Check login token on private pages"'
];
console.log(steps.join('\\n'));`,
    knowledgeCheck: {
      question: 'Which Git command gets your changed files ready to be saved in the next commit?',
      options: ['git push', 'git add', 'git clone', 'git branch'],
      correctIndex: 1,
      explanation: 'git add puts your chosen changes into the staging area right before you run git commit.',
    },
  },
  {
    id: 'l3-2-merging-prs-opensource',
    courseId: 'level-3-git-github',
    chapterId: 'l3-ch2-github-collab',
    title: 'Merging, Pull Requests, GitHub Collaboration & Open Source',
    summary: 'Share your code on GitHub, ask teammates for reviews with Pull Requests, and help open-source projects.',
    order: 2,
    durationMinutes: 20,
    xpReward: 60,
    objectives: [
      'Upload branches to GitHub and open a clear Pull Request',
      'Handle merge conflicts calmly when two people edit the same lines',
      'Keep a forked open-source project up to date before sending your fix',
    ],
    sections: [
      {
        id: 'sec-1',
        type: 'concept',
        heading: 'What Is a Pull Request?',
        body: 'A Pull Request (PR) is a friendly note asking your team to look over your branch before adding it to main. Good PRs explain what you changed, why you changed it, and how you tested it.',
      },
      {
        id: 'sec-2',
        type: 'code',
        heading: 'Updating Your Fork Before Opening a PR',
        body: 'Grab the latest changes from the main project first so your code fits cleanly.',
        language: 'bash',
        code: `git remote add upstream https://github.com/org/project.git
git fetch upstream
git switch main
git merge upstream/main
git switch feat/fix-a11y
git rebase main`,
      },
    ],
    exerciseTitle: 'Pull Request Readiness Check',
    exerciseInstructions: 'Run the checklist script and see what makes a Pull Request ready for teammates to review.',
    exerciseLanguage: 'javascript',
    exerciseStarterCode: `const prChecklist = {
  testsPassing: true,
  branchUpToDate: true,
  noSecretsCommitted: true,
  summaryWritten: true
};
console.log('Ready for review:', Object.values(prChecklist).every(Boolean));`,
    knowledgeCheck: {
      question: 'When does a Git merge conflict happen?',
      options: [
        'Every time you make a new branch',
        'When two branches change the exact same lines in a file in different ways',
        'Every time you upload to GitHub',
        'When a file gets too long',
      ],
      correctIndex: 1,
      explanation: 'Git pauses and asks you to pick which version of those lines to keep when two branches edited the same spot.',
    },
  },
];
