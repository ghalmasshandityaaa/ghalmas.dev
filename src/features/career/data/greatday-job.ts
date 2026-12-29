import { JobId } from '../enums/job-id.enum';
import type { Job } from '../interfaces/job.interface';

export const greatDayJob: Job = {
  id: JobId.GreatDay,
  name: 'GreatDay HR',
  employer: 'PT. People Intelligence Indonesia',
  role: 'Backend Developer',
  dates: 'Oct 2021 – Nov 2022',
  story:
    'Employees used GreatDay HR to record attendance and access wages they’d already earned before payday. I moved the backend from LoopBack.js to NestJS and connected one client API and six financial service providers.',
  notes: [
    {
      title: 'Financial services',
      body: 'I integrated Advance AI, Kredible, Progeny, E2Pay, RajaBiller and FLIP.',
    },
    {
      title: 'API performance',
      body: 'I optimized database queries and tuned MySQL and Redis to reduce response times.',
    },
  ],
};
