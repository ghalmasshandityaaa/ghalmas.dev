import { JobId } from '../enums/job-id.enum';
import type { Job } from '../interfaces/job.interface';

export const aizenJob: Job = {
  id: JobId.Aizen,
  name: 'Aizen Indonesia',
  employer: 'Aizen Indonesia',
  role: 'Backend Engineer (Middle II)',
  dates: 'Jul 2025 – Mar 2026',
  story:
    'Riders paid for their electric motorcycles in daily installments. I connected Xendit and Midtrans to Aizen’s backend and handled their webhooks so we could track the status of each payment.',
  notes: [
    {
      title: 'Response times',
      body: 'I cached data in Redis and tuned how BullMQ processed jobs to reduce database load and speed up API responses.',
    },
    {
      title: 'Migration design',
      body: 'I designed the migration from Express.js and MongoDB to Go and PostgreSQL, including the new database schema, and proposed RabbitMQ for the next version’s queues.',
    },
  ],
};
