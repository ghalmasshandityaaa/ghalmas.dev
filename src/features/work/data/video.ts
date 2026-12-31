import { dinotisJob } from '@features/career/data/dinotis-job';

export const videoStudy = {
  slug: 'video',
  title: 'Video calls',
  job: dinotisJob,
  caption: 'Creator and fan video sessions',
  lead: 'I worked on the services behind video calls between fans and creators.',
  problemTitle: 'Beyond the call',
  decisionTitle: 'Moving work into queues',
  constraint:
    'A video session was one part of the Dinotis app. The backend also had to talk to external services and run background jobs while people were using the API.',
  decision:
    'I built and refactored services in NestJS and Go. I set up BullMQ queues for background work in production and tuned MySQL and Redis to keep API responses fast.',
  outcome: 'Five integrations',
  result:
    'I connected Dinotis to Twilio, Slack, Dyte, Google Cloud Storage and the Google Play Store API. These integrations supported video sessions, messaging, file storage and the Android app.',
  stack: 'NestJS, Go, BullMQ, MySQL, Redis',
} as const;
