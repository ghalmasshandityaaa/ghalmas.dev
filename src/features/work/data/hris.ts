import { greatDayJob } from '@features/career/data/greatday-job';

export const hrisStudy = {
  slug: 'hris',
  title: 'Earned wages',
  job: greatDayJob,
  caption: 'Six financial service providers',
  lead: 'I worked on the backend that let employees access wages they had already earned before payday.',
  problemTitle: 'Before payday',
  decisionTitle: 'Moving to NestJS',
  constraint:
    'Employees used GreatDay HR to record attendance and access part of their pay early. The backend had to connect a client’s API with a range of financial services.',
  decision:
    'I moved the backend from LoopBack.js to NestJS. Alongside the migration, I optimized database queries and tuned MySQL and Redis to reduce API response times.',
  outcome: 'Six providers',
  result:
    'I integrated one client API and six financial service providers: Advance AI, Kredible, Progeny, E2Pay, RajaBiller and FLIP.',
  stack: 'LoopBack.js, NestJS, MySQL, Redis',
} as const;
