import { aizenJob } from '@features/career/data/aizen-job';
import { dinotisJob } from '@features/career/data/dinotis-job';
import { greatDayJob } from '@features/career/data/greatday-job';
import { nriJob } from '@features/career/data/nri-job';
import { phillipJob } from '@features/career/data/phillip-job';

export const chapters = [
  {
    job: phillipJob,
    short: 'Phillip',
    slug: 'market-data',
    title: ['Market', 'data'],
    story:
      'At market close, 25 million price updates took over 15 minutes to process. I rewrote the engine in Rust and brought that down to under 4 minutes.',
  },
  {
    job: aizenJob,
    short: 'Aizen',
    slug: 'payments',
    title: ['Daily', 'payments'],
    story:
      'Riders paid for electric motorcycles one day at a time. I connected Xendit and Midtrans so Aizen could track each installment.',
  },
  {
    job: nriJob,
    short: 'NRI',
    slug: 'warehouse',
    title: ['One data', 'warehouse'],
    story:
      'The warehouse ran on 20 separate NestJS applications. I brought them into one repository with a single command-line interface.',
  },
  {
    job: dinotisJob,
    short: 'Dinotis',
    slug: 'video',
    title: ['Live video', 'calls'],
    story:
      'Fans met their favorite creators on video. I built and refactored the NestJS and Go services behind those calls.',
  },
  {
    job: greatDayJob,
    short: 'GreatDay',
    slug: 'hris',
    title: ['Pay before', 'payday'],
    story:
      'Employees could clock in and access wages they’d already earned. I moved the backend to NestJS and connected six financial service providers.',
  },
] as const;
