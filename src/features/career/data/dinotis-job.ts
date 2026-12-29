import { JobId } from '../enums/job-id.enum';
import type { Job } from '../interfaces/job.interface';

export const dinotisJob: Job = {
  id: JobId.Dinotis,
  name: 'Dinotis',
  employer: 'PT. Davel Surya Cipta',
  role: 'Backend Developer',
  dates: 'Oct 2022 – Mar 2024',
  story:
    'On Dinotis, fans could talk with creators over video. I built and refactored the NestJS and Go services around those calls and connected the platform to five external services.',
  notes: [
    {
      title: 'Integrations',
      body: 'I connected Dinotis to Twilio, Slack, Dyte, Google Cloud Storage and the Google Play Store API.',
    },
    {
      title: 'Background jobs',
      body: 'I set up BullMQ queues for background work in production and tuned MySQL and Redis to keep the APIs responsive.',
    },
  ],
};
