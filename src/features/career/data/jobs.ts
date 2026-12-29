import type { Job } from '../interfaces/job.interface';
import { phillipJob } from './phillip-job';
import { aizenJob } from './aizen-job';
import { nriJob } from './nri-job';
import { dinotisJob } from './dinotis-job';
import { greatDayJob } from './greatday-job';
import { startupHubJob } from './startuphub-job';
import { telkomJob } from './telkom-job';

/** Newest first: the order the CV, journey and work menu show. */
export const jobs: readonly Job[] = [
  phillipJob,
  aizenJob,
  nriJob,
  dinotisJob,
  greatDayJob,
  startupHubJob,
  telkomJob,
];
