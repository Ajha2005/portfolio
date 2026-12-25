// Everything the site says about you lives here. Edit this file and nothing else
// to change projects, skills, milestones or links.
export const skills = [
  { name: 'Languages', stone: 'citrine', items: ['Python', 'SQL', 'C / C++'] },
  { name: 'Data', stone: 'rose', items: ['PostgreSQL', 'pgvector', 'Redis', 'SQLAlchemy', 'Supabase'] },
  { name: 'Backend', stone: 'jade', items: ['FastAPI', 'Docker', 'AWS EC2', 'RQ and BullMQ', 'GitHub Actions'] },
  { name: 'AI and ML', stone: 'amethyst', items: ['RAG pipelines', 'sentence-transformers', 'Hugging Face', 'scikit-learn'] },
];

export const finds = [
  {
    art: 'tablet', name: 'DocuQuery',
    line: 'Ask a PDF a question and get an answer that shows its page number.',
    text: 'It only answers when retrieval finds evidence, so it can say “not in this document” instead of guessing. Uploads run through a background queue, and 16 tests run against live Postgres and Redis on every push.',
    stack: 'FastAPI, PostgreSQL with pgvector, sentence-transformers, RQ, Redis, Docker',
    links: [['Try it live', 'https://docuquery-production-9d5f.up.railway.app'], ['Code', 'https://github.com/Ajha2005/DocuQuery']],
  },
  {
    art: 'map', name: 'CodeCraft',
    line: 'Solve coding problems, claim the campus, defend it in live duels.',
    text: 'Built with two teammates for students at Thapar. Submissions wait in a queue and run in a self-hosted sandbox. Each accepted solve is scored and wins a cell on a shared map, and row locks make sure no cell is claimed twice. Cells change hands only in one-on-one duels timed by the server.',
    stack: 'NestJS, PostgreSQL, Redis and BullMQ, Socket.IO, React, Docker, AWS EC2',
    links: [['Try the demo', 'https://code-craft-beta-dusky.vercel.app/login'], ['Code', 'https://github.com/Ajha2005/CodeCraft']],
  },
  {
    art: 'daruma', name: 'Yosoku',
    line: 'Will this anime land in India? A verdict before anyone signs a licence.',
    text: 'Built with team shecodes for the Thapar Japan Hackathon. It turns public data into a demand score, then says launch, test the market or hold. Forecasts are sealed with a fingerprint before a title airs and graded afterwards.',
    stack: 'Python, with data from AniList, Wikipedia, YouTube and Netflix',
    links: [['Code', 'https://github.com/Ajha2005/yosoku']],
  },
  {
    art: 'coins', name: 'FinSight',
    line: 'Feed it a bank statement and it finds the odd one out.',
    text: 'It sorts every transaction into a category, flags unusual spending with an Isolation Forest, and emails a weekly report on its own. All tests must pass before a deploy.',
    stack: 'FastAPI, PostgreSQL, scikit-learn, APScheduler, Docker',
    links: [['Code', 'https://github.com/Ajha2005/finsight']],
  },
  {
    art: 'ammonite', name: 'Sequential Fraud Detection',
    line: 'Does a transaction make more sense in sequence?',
    text: 'I compared sequence models with boosted trees on the same 60,182 test transactions. The simpler trees won: 0.567 PR-AUC against 0.474 for the LSTM. I reported it that way.',
    stack: 'Python, XGBoost, LSTM, Transformer, IEEE-CIS data',
    links: [['Read the study', 'https://sequential-fraud-detection-web.vercel.app/'], ['Code', 'https://github.com/Ajha2005/Sequential-Fraud-Detection']],
  },
];

// Kept general until the work is published.
export const steps = [
  { art: 'plant', name: 'Break it on purpose', text: 'Cause the fault yourself, so the true culprit is known from the start.' },
  { art: 'trace', name: 'Follow it back', text: 'Start at the wrong answer and work back through what it leaned on.' },
  { art: 'lift', name: 'Take it out', text: 'Remove the suspect and see whether the answer recovers.' },
];

export const layers = [
  { when: '2028', what: 'B.E. Computer Engineering', note: 'Thapar Institute of Engineering and Technology, Patiala. Expected June 2028.' },
  { when: '2026', what: 'Semi-finalist, Women Who Master', note: 'Top 2.8K of more than 100K, in the Aspire For Her and Logitech GenAI hackathon.' },
  { when: '2026', what: 'AWS Academy Graduate', note: 'Cloud Foundations, AWS Training and Certification.' },
  { when: 'Club', what: 'Core member, Thapar Venture Club', note: 'Led corporate and speaker outreach for E-Summit.' },
  { when: 'School', what: 'St. Francis School, Indirapuram', note: 'CBSE, Ghaziabad.' },
];
