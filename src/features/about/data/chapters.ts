import { aizenJob } from '@features/career/data/aizen-job';
import { greatDayJob } from '@features/career/data/greatday-job';
import { nriJob } from '@features/career/data/nri-job';
import { phillipJob } from '@features/career/data/phillip-job';
import { startupHubJob } from '@features/career/data/startuphub-job';
import { telkomJob } from '@features/career/data/telkom-job';
import { education } from '@features/cv/data/education';
import { at } from '@shared/lib/at';

const bachelor = at(education, 0);
const diploma = at(education, 1);

export const chapters = [
  {
    id: 'records',
    year: telkomJob.dates.slice(4, 8),
    skill: 'Java',
    title: 'Checking the records',
    paragraphs: [
      `I was studying for my diploma in Information Systems at ${diploma.school} when I joined ${telkomJob.name}. ${telkomJob.story}`,
      diploma.teaching,
    ],
  },
  {
    id: 'products',
    year: greatDayJob.dates.slice(4, 8),
    skill: 'NestJS',
    title: 'Both sides of an app',
    paragraphs: [
      `At ${startupHubJob.name}, I built Hyasrumah from the MySQL tables all the way to the pages people saw. I wrote the PHP and Laravel code and deployed it myself.`,
      `At ${greatDayJob.name}, I switched to backend work. I moved the code to NestJS and connected six financial services. Employees could draw on their earned wages before payday.`,
    ],
  },
  {
    id: 'infrastructure',
    year: nriJob.dates.slice(4, 8),
    skill: 'Go',
    title: 'Taking the lead',
    paragraphs: [
      `At ${nriJob.name}, I moved marketplace services to Go and NestJS. As technical lead on another project, I planned the work with our product manager and took responsibility for deploying the team’s code on AWS.`,
      `I was studying alongside the job. In 2024, I finished my bachelor’s degree in Information Systems at ${bachelor.school}.`,
    ],
  },
  {
    id: 'installments',
    year: aizenJob.dates.slice(4, 8),
    skill: 'Redis',
    title: 'One day at a time',
    paragraphs: [
      `At ${aizenJob.name}, the question was simple: had a rider made today’s payment on their electric motorcycle?`,
      'I wrote the code that listened for updates from Xendit and Midtrans and kept each payment’s status up to date. I also cached data in Redis to speed up the API.',
    ],
    work: 'payments',
  },
  {
    id: 'prices',
    year: phillipJob.dates.slice(4, 8),
    skill: 'Rust',
    title: 'Do the numbers match?',
    paragraphs: [
      `Today I build trading systems at ${phillipJob.name}. I rewrote the pricing engine in Rust. At market close, it now processes 25 million updates in under four minutes.`,
      'I still check for discrepancies. This time I built a monitor that compares the prices our engine sends with the prices traders see on screen.',
    ],
    work: 'market-data',
  },
];
