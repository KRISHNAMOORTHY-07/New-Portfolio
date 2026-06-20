/**
 * Seeds the `skills` and `projects` collections with the same starter
 * content that used to live in database/schema.sql's INSERT statements,
 * so the admin panel isn't empty on first login.
 *
 * Safe to re-run — it only inserts when a collection is empty.
 *
 * Usage:
 *   MONGODB_URI="mongodb+srv://..." npm run seed
 * or create a .env.local (see .env.example) and load it first, e.g.:
 *   node -r dotenv/config scripts/seed.js dotenv_config_path=.env.local
 */
const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'portfolio';

if (!uri) {
  console.error('Missing MONGODB_URI environment variable.');
  process.exit(1);
}

const skills = [
  { category: 'Frontend', name: 'HTML5 & CSS3', level: 95, sortOrder: 1 },
  { category: 'Frontend', name: 'JavaScript (ES6+)', level: 90, sortOrder: 2 },
  { category: 'Frontend', name: 'Responsive / UI Design', level: 88, sortOrder: 3 },
  { category: 'Backend', name: 'Node.js', level: 85, sortOrder: 4 },
  { category: 'Backend', name: 'Serverless Functions', level: 80, sortOrder: 5 },
  { category: 'Backend', name: 'REST API Design', level: 88, sortOrder: 6 },
  { category: 'Database', name: 'MongoDB', level: 86, sortOrder: 7 },
  { category: 'Database', name: 'Schema & Query Design', level: 84, sortOrder: 8 },
  { category: 'Tools', name: 'Git & GitHub', level: 90, sortOrder: 9 },
  { category: 'Tools', name: 'Figma', level: 76, sortOrder: 10 },
];

const projects = [
  {
    title: 'E-Commerce Admin Dashboard',
    description: 'Order, inventory and customer management dashboard with live charts and role-based access.',
    category: 'web',
    tags: ['JavaScript', 'Node.js', 'MongoDB'],
    liveUrl: '#',
    repoUrl: '#',
    featured: true,
    sortOrder: 1,
  },
  {
    title: 'Fintech UI Kit & Design System',
    description: "A full component library and design system used across a startup's web and mobile apps.",
    category: 'design',
    tags: ['Figma', 'UI/UX'],
    liveUrl: '#',
    repoUrl: '#',
    featured: false,
    sortOrder: 2,
  },
  {
    title: 'Task Manager REST API',
    description: 'JWT-authenticated API powering a multi-user task manager, with role-based permissions.',
    category: 'api',
    tags: ['Node.js', 'REST', 'MongoDB'],
    liveUrl: '#',
    repoUrl: '#',
    featured: true,
    sortOrder: 3,
  },
  {
    title: 'Lightweight Portfolio CMS',
    description: 'Lets non-technical users update projects and skills from a simple admin panel — the one powering this site.',
    category: 'web',
    tags: ['Vercel', 'MongoDB', 'JS'],
    liveUrl: '#',
    repoUrl: '#',
    featured: true,
    sortOrder: 4,
  },
  {
    title: 'Mobile Banking Concept',
    description: 'A UI/UX exploration focused on making everyday banking actions feel less intimidating.',
    category: 'design',
    tags: ['Figma', 'Prototyping'],
    liveUrl: '#',
    repoUrl: '#',
    featured: false,
    sortOrder: 5,
  },
  {
    title: 'Weather Data API Wrapper',
    description: 'A clean, cached REST layer in front of a public weather data source to cut response times.',
    category: 'api',
    tags: ['Node.js', 'Caching', 'API'],
    liveUrl: '#',
    repoUrl: '#',
    featured: false,
    sortOrder: 6,
  },
];

async function main() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(dbName);

  const skillsCol = db.collection('skills');
  const projectsCol = db.collection('projects');

  const now = new Date();

  if ((await skillsCol.countDocuments()) === 0) {
    await skillsCol.insertMany(skills.map((s) => ({ ...s, createdAt: now })));
    console.log(`Inserted ${skills.length} skills.`);
  } else {
    console.log('skills collection already has data — skipping.');
  }

  if ((await projectsCol.countDocuments()) === 0) {
    await projectsCol.insertMany(projects.map((p) => ({ ...p, createdAt: now })));
    console.log(`Inserted ${projects.length} projects.`);
  } else {
    console.log('projects collection already has data — skipping.');
  }

  await skillsCol.createIndex({ sortOrder: 1 });
  await projectsCol.createIndex({ sortOrder: 1 });
  await db.collection('messages').createIndex({ createdAt: -1 });
  await db.collection('admin_users').createIndex({ username: 1 }, { unique: true });
  console.log('Indexes ensured.');

  await client.close();
  console.log('Done.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
