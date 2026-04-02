import Dexie from 'dexie';

export const db = new Dexie('JobFillPro');

db.version(1).stores({
  profile:    '++id, updatedAt',
  experience: '++id, company, startDate',
  education:  '++id, institution, startDate',
  skills:     '++id, name, category',
  qa_pairs:   '++id, question, category, createdAt, usedCount',
  jobs:       '++id, company, status, appliedAt',
  settings:   '++id, key',
});

// Seed default Q&A pairs on first run
db.on('populate', async () => {
  await db.qa_pairs.bulkAdd([
    {
      question: 'Why do you want to work at this company?',
      answer: 'I am drawn to this company because of its innovative culture, strong mission, and the opportunity to work on meaningful problems with talented teams.',
      category: 'behavioral',
      keywords: ['company', 'why', 'culture', 'mission'],
      createdAt: new Date().toISOString(),
      usedCount: 0,
    },
    {
      question: 'Tell me about yourself',
      answer: 'I am a passionate software engineer with experience building scalable web applications. I thrive in collaborative environments and enjoy solving complex technical challenges.',
      category: 'general',
      keywords: ['yourself', 'about', 'background', 'introduction'],
      createdAt: new Date().toISOString(),
      usedCount: 0,
    },
    {
      question: 'What are your greatest strengths?',
      answer: 'My greatest strengths include problem-solving, attention to detail, and effective communication. I consistently deliver high-quality work and adapt quickly to new technologies.',
      category: 'behavioral',
      keywords: ['strengths', 'greatest', 'strong', 'good at'],
      createdAt: new Date().toISOString(),
      usedCount: 0,
    },
    {
      question: 'What is your greatest weakness?',
      answer: 'I sometimes over-invest in perfecting details. I have been actively working on balancing thoroughness with timely delivery by setting time-boxed goals for tasks.',
      category: 'behavioral',
      keywords: ['weakness', 'weakness', 'improve', 'challenge'],
      createdAt: new Date().toISOString(),
      usedCount: 0,
    },
    {
      question: 'Where do you see yourself in 5 years?',
      answer: 'In 5 years, I see myself in a senior technical role where I can both contribute architecturally and mentor junior engineers, while continuing to grow in the domain.',
      category: 'behavioral',
      keywords: ['5 years', 'future', 'career', 'goals', 'growth'],
      createdAt: new Date().toISOString(),
      usedCount: 0,
    },
    {
      question: 'Are you authorized to work in the United States?',
      answer: 'Yes',
      category: 'eligibility',
      keywords: ['authorized', 'work', 'us', 'visa', 'authorization'],
      createdAt: new Date().toISOString(),
      usedCount: 0,
    },
    {
      question: 'Do you require sponsorship for employment visa status?',
      answer: 'No',
      category: 'eligibility',
      keywords: ['sponsorship', 'visa', 'h1b', 'work permit'],
      createdAt: new Date().toISOString(),
      usedCount: 0,
    },
    {
      question: 'What is your expected salary?',
      answer: 'I am flexible on compensation and open to discussing salary based on the role, responsibilities, and overall benefits package.',
      category: 'compensation',
      keywords: ['salary', 'expected', 'compensation', 'pay', 'wage'],
      createdAt: new Date().toISOString(),
      usedCount: 0,
    },
    {
      question: 'Describe a challenging project you worked on',
      answer: 'I led the migration of a monolithic application to microservices, which required careful planning, cross-team coordination, and zero downtime deployment strategies. The project improved scalability by 300%.',
      category: 'behavioral',
      keywords: ['challenging', 'project', 'difficult', 'obstacle', 'overcome'],
      createdAt: new Date().toISOString(),
      usedCount: 0,
    },
    {
      question: 'Are you willing to relocate?',
      answer: 'I am open to discussing relocation depending on the opportunity and company needs.',
      category: 'logistics',
      keywords: ['relocate', 'move', 'relocation', 'location'],
      createdAt: new Date().toISOString(),
      usedCount: 0,
    },
  ]);
});

export default db;
