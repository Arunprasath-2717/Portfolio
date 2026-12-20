import PROJECTS from './data/projects.json';
// Single source of truth for every word on the site.
// Facts come from Arun's public GitHub READMEs and his previous portfolio.

export const SITE_ORIGIN = 'https://www.arunprasath.me';
export const OG_IMAGE_URL = SITE_ORIGIN+'/og-card.png';

export type Ink = 'amber' | 'cobalt' | 'red';

export const INK_LABEL: Record<Ink, string> = {
  amber: 'AI systems',
  cobalt: 'Platforms',
  red: 'Data studies',
};

export const PROFILE = {
  name: 'Arun Prasath P',
  short: 'ARUN',
  role: 'Software engineer, AI engineering + cloud',
  status: 'B.E. CSE, 3rd year',
  cgpa: 7.9,
  base: 'Coimbatore, India',
  availability: 'Open to AI engineering, cloud and backend internships',
  email: 'arunprasath6035@gmail.com',
  github: 'https://github.com/Arunprasath-2717',
  linkedin: 'https://www.linkedin.com/in/arun-prasath-p-6ar01333/',
  leetcode: 'https://leetcode.com/u/_Arun_Prasath_07_',
  resume: '/Arun_Prasath_P_Resume.pdf',
  statement:
    'I build systems that take noisy input (news feeds, AI answers, land records) and turn it into decisions you can trace back to evidence.',
  lede:
    'I build Python and FastAPI services, React interfaces and NLP pipelines that make complex information useful.',
};

export const LINKS = [
  { label: 'GitHub', value: 'Arunprasath-2717', href: PROFILE.github },
  { label: 'LinkedIn', value: 'arun-prasath-p', href: PROFILE.linkedin },
  { label: 'LeetCode', value: '_Arun_Prasath_07_', href: PROFILE.leetcode },
  { label: 'Email', value: PROFILE.email, href: `mailto:${PROFILE.email}` },
];

export type Field = { k: string; v: string };

export type Flagship = {
  slug: string;
  code: string; // strip callsign
  name: string;
  ink: Ink;
  tagline: string;
  intake: string; // what goes in
  decides: string; // what comes out
  stack: string[];
  repo: string;
  live?: string;
  year: string;
  problem: string;
  built: string[];
  decisions: { title: string; body: string }[];
  facts: Field[]; // sourced from the repo README
};

export const FLAGSHIPS: Flagship[] = [
  {
    slug: 'verifai',
    code: 'VRFY',
    name: 'VerifAI',
    ink: 'amber',
    tagline: 'Fact-checking engine for LLM answers',
    intake: 'Answers from ChatGPT, Claude, Gemini, DeepSeek, Perplexity',
    decides: 'Per-claim verdicts with an audit trail',
    stack: ['Python', 'FastAPI', 'BM25', 'Chrome MV3', 'Pytest', 'Ruff', 'Mypy'],
    repo: PROJECTS['verifai'].repo,
    live: PROJECTS['verifai'].live,
    year: '2026',
    problem:
      'LLM answers mix true and invented statements in the same paragraph, and a single "this looks wrong" flag is useless. VerifAI splits an answer into claims and checks each one against evidence.',
    built: [
      'A claim-level pipeline: claim extraction, taxonomy classification, evidence retrieval, a multi-judge engine, and a decision engine that arbitrates a consensus verdict.',
      'Retrieval that searches a private knowledge base first and only then cascades to live web evidence.',
      'A Chrome Manifest V3 extension that intercepts responses on the major chat platforms, plus a CLI and a REST API.',
      'Hardening: SSRF validation on every ingested URL and prompt-injection text treated as untrusted data rather than instructions.',
    ],
    decisions: [
      {
        title: 'Independent judges',
        body: 'A rule-based judge and a semantic judge score each claim separately; the decision engine only agrees when the evidence does.',
      },
      {
        title: 'Works offline',
        body: 'Local BM25 and fallback retrievers keep verification running when third-party search APIs are unreachable.',
      },
      {
        title: 'CI as a gate',
        body: 'Ruff, Mypy, and Pytest run in GitHub Actions on every push to the backend.',
      },
    ],
    facts: [
      { k: 'Pipeline stages', v: '5' },
      { k: 'Backend regression', v: '1,412 passed' },
      { k: 'Fallback', v: 'local BM25' },
      { k: 'Client', v: 'Chrome MV3' },
    ],
  },
  {
    slug: 'atlox-ai',
    code: 'ATLX',
    name: 'Atlox AI',
    ink: 'amber',
    tagline: 'Real-time global news intelligence',
    intake: 'News APIs and RSS feeds',
    decides: 'Clustered events, sentiment, anomalies',
    stack: ['FastAPI', 'PyTorch', 'Transformers', 'spaCy', 'BERTopic', 'React', 'Supabase'],
    repo: PROJECTS['atlox-ai'].repo,
    live: PROJECTS['atlox-ai'].live,
    year: '2026',
    problem:
      'Following world events means reading dozens of outlets that repeat each other. I wanted one stream that groups duplicate coverage into events, scores how much each one matters, and flags when coverage or sentiment spikes.',
    built: [
      'A streaming pipeline that collects news APIs and RSS feeds and processes articles through NLP stages, using a Redis queue with an in-memory fallback.',
      'Deduplication by cosine similarity so repeated coverage can become one event.',
      'An event lifecycle classifier (Emerging, Trending, Peak, Declining) driven by exponential time decay and source credibility weights.',
      'A React dashboard with overview, analytics, sector, entity, search, and live system-status tabs over WebSocket.',
    ],
    decisions: [
      {
        title: 'Density clustering, not k-means',
        body: 'HDBSCAN groups articles without knowing in advance how many events happened today, which a fixed cluster count could never handle.',
      },
      {
        title: 'Credibility is a weight, not a filter',
        body: 'Outlets carry trust scores that scale an event\u2019s importance instead of being dropped, so low-trust coverage still counts toward volume spikes.',
      },
      {
        title: 'SQLite locally, Postgres in the cloud',
        body: 'Local runs need zero setup; the same models scale to PostgreSQL with pgvector and Supabase sync.',
      },
    ],
    facts: [
      { k: 'AI stages', v: '13' },
      { k: 'Data APIs', v: '8' },
      { k: 'RSS feeds', v: '18+' },
      { k: 'Dedup threshold', v: 'cos > 0.95' },
    ],
  },
  {
    slug: 'cadastravision',
    code: 'CDST',
    name: 'CadastraVision',
    ink: 'cobalt',
    tagline: 'Cadastral land-records platform',
    intake: 'Parcel geometry and survey edits',
    decides: 'Validated parcels, conflicts, signed audit log',
    stack: ['FastAPI', 'SQLAlchemy 2', 'PostGIS', 'Alembic', 'React', 'Mapbox GL', 'Docker'],
    repo: PROJECTS['cadastravision'].repo,
    year: '2026',
    problem:
      'Land records need parcel geometry that validates, edits that can be traced to a person, and access that stops a viewer from changing a boundary.',
    built: [
      'An async FastAPI backend on PostgreSQL/PostGIS with Alembic migrations and GeoJSON feature endpoints.',
      'Role-based access for admin, analyst, and viewer; viewer mutations are rejected.',
      'A tamper-evident audit log where each entry is chained with SHA-256, plus GeoJSON and CSV exports.',
      'A React + Vite + Mapbox GL frontend shipped as a PWA, with Docker Compose bringing up the full stack.',
    ],
    decisions: [
      {
        title: 'Chain the audit log',
        body: 'Each audit entry hashes the previous one, so editing history breaks the chain and shows up in verification.',
      },
      {
        title: 'Deterministic baseline first',
        body: 'The integration branch runs on database records and GeoJSON without the AI runtime; segmentation models come in a later phase.',
      },
      {
        title: 'Enforce roles on the server',
        body: 'Permissions live in the API, so a modified client cannot unlock edits.',
      },
    ],
    facts: [
      { k: 'Backend tests', v: '280 / 280' },
      { k: 'Security tests', v: '48 / 48' },
      { k: 'E2E smoke', v: '8 / 8' },
      { k: 'Audit chain', v: 'SHA-256' },
    ],
  },
];

export type Work = {
  code: string;
  name: string;
  blurb: string;
  stack: string[];
  ink: Ink;
  year: string;
  href: string;
  live?: string;
  route?: string;
};

export const WORKS: Work[] = [
  ...FLAGSHIPS.map((f) => ({
    code: f.code, name: f.name, blurb: f.tagline, stack: f.stack.slice(0, 3), ink: f.ink,
    year: f.year, href: f.repo, live: f.live, route: `/work/${f.slug}`,
  })),
  {
    code: 'AQUA', name: 'AquaVerse AI', ink: 'amber', year: '2026',
    blurb: 'Aquaculture monitoring and risk advisories, combining water-quality records, forecasting and an offline-first mobile app.',
    stack: ['FastAPI', 'TimescaleDB', 'PostGIS', 'Flutter'],
    href: 'https://github.com/Arunprasath-2717/AquaVerse',
  },
  {
    code: 'NXCL', name: 'NexusCloud', ink: 'cobalt', year: '2026',
    blurb: 'Bring-your-own-cloud storage orchestration with presigned transfers and quota-aware routing.',
    stack: ['FastAPI', 'React', 'AWS S3', 'GCP Cloud Run'],
    href: 'https://github.com/Arunprasath-2717/NexusCloud-Orchestra',
  },
  {
    code: 'DFLW', name: 'Dayflow HRMS', ink: 'cobalt', year: '2026',
    blurb: 'Attendance, leave approvals, payroll, and role dashboards; a Go service flags leave anomalies.',
    stack: ['Next.js', 'FastAPI', 'Supabase', 'Go'],
    href: 'https://github.com/Arunprasath-2717/SmartHR',
  },
  {
    code: 'SEAT', name: 'SeaTrace AI', ink: 'cobalt', year: '2026',
    blurb: 'Maritime map interface on Cesium and deck.gl with a Flask service for forensic PDF exports.',
    stack: ['React', 'Cesium', 'deck.gl', 'Flask'],
    href: 'https://github.com/Arunprasath-2717/SeaTrace-AI', live: 'https://sea-trace-ai.vercel.app',
  },
  {
    code: 'PRJX', name: 'Projexa', ink: 'cobalt', year: '2026',
    blurb: 'Academic project submission: a guided student form and a filterable staff dashboard with CSV export.',
    stack: ['HTML', 'CSS', 'JavaScript'],
    href: 'https://github.com/Arunprasath-2717/Projexa',
  },
  {
    code: 'SHOP', name: 'E-Commerce App', ink: 'cobalt', year: '2026',
    blurb: 'Catalog, cart, checkout, and order tracking with admin/user roles and a JSON fallback for local dev.',
    stack: ['React', 'Node', 'MongoDB'],
    href: 'https://github.com/Arunprasath-2717/E-Commerce-Web-Application',
  },
  {
    code: 'BLOG', name: 'Blog App', ink: 'cobalt', year: '2026',
    blurb: 'Blogging app with a separate frontend and backend.',
    stack: ['JavaScript', 'CSS'],
    href: 'https://github.com/Arunprasath-2717/Blog_App',
  },
  {
    code: 'TASK', name: 'Task Management', ink: 'cobalt', year: '2026',
    blurb: 'Task tracker with a separate frontend and backend.',
    stack: ['JavaScript', 'CSS'],
    href: 'https://github.com/Arunprasath-2717/Task_Management',
  },
  {
    code: 'TTNC', name: 'Titanic Survival', ink: 'red', year: '2026',
    blurb: 'Compared logistic regression, random forest and KNN on the Titanic dataset.',
    stack: ['Python', 'scikit-learn', 'Pandas'],
    href: 'https://github.com/Arunprasath-2717/titanic-survival-prediction',
  },
  {
    code: 'NFLX', name: 'Netflix EDA', ink: 'red', year: '2026',
    blurb: 'Explored Netflix titles, genres and release trends.',
    stack: ['Python', 'Pandas', 'Seaborn'],
    href: 'https://github.com/Arunprasath-2717/Netflix-EDA',
  },
];

export const CAPABILITIES: { title: string; items: string[] }[] = [
  { title: 'Languages', items: ['Python', 'JavaScript', 'TypeScript', 'Java', 'C', 'C++', 'SQL'] },
  { title: 'Backend', items: ['FastAPI', 'Flask', 'Node.js', 'REST APIs', 'WebSockets', 'JWT + RBAC', 'SQLAlchemy'] },
  { title: 'Applied AI', items: ['Hugging Face Transformers', 'spaCy NER', 'BERTopic', 'HDBSCAN', 'TF-IDF retrieval', 'scikit-learn'] },
  { title: 'Data', items: ['PostgreSQL', 'PostGIS', 'MongoDB', 'Redis', 'SQLite', 'Supabase'] },
  { title: 'Frontend', items: ['React', 'Next.js', 'Vite', 'Mapbox GL', 'Cesium', 'HTML/CSS'] },
  { title: 'Cloud', items: ['AWS S3', 'GCP Cloud Run', 'Presigned URLs', 'Cloud storage orchestration', 'Kubernetes (foundational)'] },
  { title: 'Tooling', items: ['Git', 'Docker Compose', 'GitHub Actions', 'Pytest', 'Ruff', 'Mypy', 'Vercel'] },
  { title: 'Core CS', items: ['Data structures & algorithms', 'DBMS', 'OOP', 'Operating systems', 'Networks'] },
];

export type RailItem = { when: string; what: string; where: string; detail: string; kind: 'edu' | 'work' | 'event' | 'build' };

export const RAIL: RailItem[] = [
  { when: '2024', kind: 'edu', what: 'B.E. Computer Science & Engineering', where: 'Sri Shakthi Institute of Engineering and Technology', detail: `2024 to 2028. CGPA ${PROFILE.cgpa} / 10.` },
  { when: 'May 2026', kind: 'work', what: 'Full Stack Web Development Intern', where: 'Ascentz Technologies, Coimbatore (on-site)', detail: 'Built web app components, wired frontend to backend, worked on APIs and database operations.' },
  { when: 'Jul 2026', kind: 'work', what: 'AI & Machine Learning Intern', where: 'Pluto Academy (virtual)', detail: 'Data preprocessing and model training; shipped the Titanic and Netflix studies.' },
  { when: '2025', kind: 'work', what: 'Full Stack Web Development Intern', where: 'Thiranex (virtual)', detail: 'Web modules, frontend-backend communication, responsive layouts, deployment.' },
  { when: '2026', kind: 'event', what: '2nd place, Code Rush', where: 'Kanam 2K26, NGP College', detail: 'Competitive programming contest.' },
  { when: '2026', kind: 'event', what: 'Organizer & event lead, Render Rush', where: 'Kalam 2026, college tech fest', detail: 'Ran a DSA and web development event: structure, rules, judging, volunteers, and registrations.' },
  { when: '2026', kind: 'event', what: 'Hackathons', where: 'Odoo Hackathon, GUVI Buildathon', detail: 'Participant.' },
  { when: 'Now', kind: 'build', what: 'Looking for a software engineering internship', where: 'Backend, platform, or applied AI teams', detail: 'Reach me by email or LinkedIn.' },
];

export const CERTS: Field[] = [
  { k: 'NPTEL', v: 'Python for Data Science' },
  { k: 'NPTEL', v: 'Cloud Computing' },
  { k: 'IBM / Cognizant', v: 'Prompt Engineering' },
  { k: 'Cisco Networking Academy', v: 'Networking Basics' },
];

export const EVIDENCE_SAMPLE = {
  input: 'Several feeds carry the same story in different wording.',
  steps: ['Compare article meaning', 'Check cosine similarity', 'Group duplicate coverage'],
  decision: 'Cluster as one event',
  reason: 'Atlox deduplicates coverage using cosine similarity with a threshold above 0.95.',
} as const;

export const JOURNAL = {
  aboutHeading: 'I build systems that make evidence usable.',
  focus: 'My current focus is AI engineering and cloud: building, testing and deploying Python AI services and pipelines reliably.',
  workHeading: 'Selected work',
  workIntro: 'Three systems, each built around a concrete decision. Read how they work, what I chose, and what the repository documents.',
  traceIntro: 'Atlox AI groups articles by meaning rather than exact wording. Try the cosine-similarity decision with a small, synthetic example.',
  traceCases: [
    { label: 'Related coverage', a: 'City approves new transit plan', b: 'Council backs expansion of public transport', vector: [0.98, 0.20] },
    { label: 'Unrelated coverage', a: 'City approves new transit plan', b: 'A new battery design enters testing', vector: [0.20, 0.98] },
  ],
  traceThreshold: 0.95,
  contactHeading: 'Have a problem to solve?',
  contactIntro: 'I’m looking for an internship where I can contribute to dependable backend services, cloud infrastructure and evidence-grounded AI.',
} as const;

/** Short focus line shown under the hero statement. */
/** The phrase the hero statement marks with the reviewer's pen (must occur in PROFILE.statement). */
export const STATEMENT_MARK = 'trace back to evidence';

export const FOCUS_AREAS = ['AI engineering', 'Cloud', 'Backend', 'DevOps'] as const;

export const NAV = [
  { label: 'About', href: '/#about' },
  { label: 'Work', href: '/#work' },
  { label: 'Stack', href: '/#stack' },
  { label: 'Experience', href: '/#experience' },
  { label: 'Activity', href: '/#activity' },
  { label: 'Contact', href: '/#contact' },
] as const;

/** Experience chapter: matches the current résumé (Thiranex stays in RAIL only). */
export const EXPERIENCE: RailItem[] = RAIL.filter(
  (r) =>
    r.kind === 'edu' ||
    (r.kind === 'work' && !r.where.startsWith('Thiranex')) ||
    r.what.startsWith('2nd place') ||
    r.what.startsWith('Organizer'),
);

export const WORK_LINES: Record<string, string> = {
  verifai: 'Evidence-backed verification of AI-generated claims.',
  'atlox-ai': 'Real-time news, organized into meaningful events.',
  cadastravision: 'Spatial records, validated boundaries and auditable edits.',
};

export const COVER_ALT: Record<string, string> = {
  verifai: 'VerifAI live landing page screenshot',
  'atlox-ai': 'Atlox AI global intelligence landing page screenshot',
  cadastravision: 'CadastraVision locally rendered landing page screenshot',
};

/** First sentence of a project's problem: the one-line "Problem" on the home page. */
export const problemLine = (p: { problem: string }) => p.problem.split(/(?<=[.!?])\s/)[0];

/** Technical skills exactly as the résumé lists them (nothing added). */
export const RESUME_SKILLS: { title: string; items: string[] }[] = [
  { title: 'AI engineering', items: ['LLMs', 'PyTorch', 'Hugging Face Transformers', 'scikit-learn', 'spaCy', 'BERTopic', 'HDBSCAN', 'BM25', 'TF-IDF'] },
  { title: 'DevOps', items: ['Docker', 'Docker Compose', 'GitHub Actions (CI/CD)', 'Kubernetes (foundational)', 'Linux', 'Git', 'pytest', 'Ruff', 'mypy'] },
  { title: 'Cloud', items: ['GCP Cloud Run', 'AWS S3'] },
  { title: 'Backend', items: ['FastAPI', 'REST API design', 'WebSockets', 'SQLAlchemy'] },
  { title: 'Data stores', items: ['PostgreSQL', 'Redis', 'TimescaleDB', 'PostGIS', 'MongoDB', 'Supabase'] },
  { title: 'Languages', items: ['Python', 'TypeScript', 'JavaScript', 'Java', 'C++', 'C'] },
  { title: 'CS core', items: ['Data Structures & Algorithms', 'Object-Oriented Programming', 'Operating Systems', 'Database Management Systems', 'Computer Networks'] },
];

/** Which of the three case studies use a skill (matched against each project's own stack list). */
export function skillProjects(skill: string): string[] {
  const norm = (s: string) => s.toLowerCase().replace(/\s*\(.*\)$/, '').replace(/^hugging face /, '');
  const k = norm(skill);
  return FLAGSHIPS.filter((f) => f.stack.some((s) => norm(s) === k)).map((f) => f.name);
}
