// Projects, skills and milestones. Edit this file to change what the page says.
// Kept general until the work is published.
export const steps = [
  ['Break it on purpose', 'Cause the fault yourself, so the true culprit is known from the start.'],
  ['Follow it back', 'Start at the wrong answer and work back through what it leaned on.'],
  ['Take it out', 'Remove the suspect and see whether the answer recovers.'],
];

export const projects = [
  {
    shape: 'pages', note: 'A sketch of how an answer stays tied to its page, with sample questions.', name: 'DocuQuery',
    line: 'Ask a PDF a question and get an answer that shows its page number.',
    text: 'It only answers when retrieval finds evidence, so it can say “not in this document” instead of guessing. Click a page citation and the PDF opens beside the answer with the closest passage highlighted. Embeddings run locally, and tests run against a live Postgres on every push. The demo has a sample PDF ready to try.',
    stack: 'FastAPI, PostgreSQL with pgvector, ONNX Runtime, Groq, pdf.js, Vercel, Neon',
    links: [['Try it live', 'https://docu-query-blond.vercel.app'], ['Code', 'https://github.com/Ajha2005/DocuQuery']],
  },
  {
    shape: 'campus', note: 'A sketch of the campus map, not live data.', name: 'CodeCraft',
    line: 'Solve coding problems, claim the campus, defend it in live duels.',
    text: 'Built with two teammates for students at Thapar. Submissions wait in a queue and run in a self-hosted sandbox. Each accepted solve is scored and wins a cell on a shared map, and row locks make sure no cell is claimed twice. Cells change hands only in one-on-one duels timed by the server.',
    stack: 'NestJS, PostgreSQL, Redis and BullMQ, Socket.IO, React, Docker, AWS EC2',
    links: [['Try the demo', 'https://code-craft-beta-dusky.vercel.app/login'], ['Code', 'https://github.com/Ajha2005/CodeCraft']],
  },
  {
    shape: 'fan', note: 'A sketch of a forecast narrowing until it clears the launch line, not a real title.', name: 'Yosoku',
    line: 'Will this anime land in India? A verdict before anyone signs a licence.',
    text: 'Built with team shecodes for the Thapar Japan Hackathon. It turns public data into a demand score, then says launch, test the market or hold. Forecasts are sealed with a fingerprint before a title airs and graded afterwards.',
    stack: 'Python, with data from AniList, Wikipedia, YouTube and Netflix',
    links: [['Code', 'https://github.com/Ajha2005/yosoku']],
  },
  {
    shape: 'field', note: 'Each stem is a sample transaction. One doesn’t belong.', name: 'FinSight',
    line: 'Feed it a bank statement and it finds the odd one out.',
    text: 'Set it up on your own server and it emails you a report every Monday, without being asked. An Isolation Forest marks unusual payments, each with a plain reason you can check. In the live demo every payment is a dot that regroups by date, category or how unusual it is, the weekly report shows on the page, and your statement is never stored.',
    stack: 'FastAPI, scikit-learn, PostgreSQL, APScheduler, Canvas, Docker, Vercel',
    links: [['Try it live', 'https://finsight-chi-green.vercel.app'], ['Code', 'https://github.com/Ajha2005/finsight']],
  },
  {
    shape: 'towers', name: 'Sequential Fraud Detection',
    line: 'Does a transaction make more sense in sequence?',
    text: 'I compared sequence models with boosted trees on the same 60,182 test transactions. The simpler trees won, and I reported it that way.',
    stack: 'Python, XGBoost, LSTM, Transformer, IEEE-CIS data',
    links: [['Read the study', 'https://sequential-fraud-detection-web.vercel.app/'], ['Code', 'https://github.com/Ajha2005/Sequential-Fraud-Detection']],
  },
];

// PR-AUC on the shared test set, from the project's README.
export const scores = [['XGBoost+, no history', .5668, true], ['Blend, XGBoost+ and LSTM', .5604], ['XGBoost, original', .5376], ['LSTM', .4744], ['Transformer', .4711], ['Logistic regression', .3975]];

export const skills = [
  ['Languages', 'Python, SQL, C and C++'],
  ['Data', 'PostgreSQL, pgvector, Redis, SQLAlchemy, Supabase'],
  ['Backend', 'FastAPI, Docker, AWS EC2, RQ, BullMQ, GitHub Actions'],
  ['AI and ML', 'RAG pipelines, sentence-transformers, Hugging Face, scikit-learn'],
];

export const record = [
  ['2028', 'B.E. Computer Engineering, Thapar Institute of Engineering and Technology. Expected June 2028.'],
  ['2026', 'Semi-finalist, Women Who Master, a GenAI hackathon by Aspire For Her and Logitech. Top 2.8K of more than 100K.'],
  ['2026', 'AWS Academy Graduate, Cloud Foundations.'],
  ['Club', 'Core member, Thapar Venture Club. Led corporate and speaker outreach for E-Summit.'],
  ['School', 'St. Francis School, Indirapuram, Ghaziabad. CBSE.'],
];
