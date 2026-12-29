import { JobId } from '../enums/job-id.enum';
import type { Job } from '../interfaces/job.interface';

export const startupHubJob: Job = {
  id: JobId.StartupHub,
  name: 'StartupHub.id',
  employer: 'StartupHub.id',
  role: 'Fullstack Developer',
  dates: 'Dec 2020 – Jun 2021',
  story:
    'I built Hyasrumah from the ground up. I designed the MySQL database, wrote the backend and frontend in PHP with Laravel, and deployed the product through cPanel.',
  notes: [],
};
