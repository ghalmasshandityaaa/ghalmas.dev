import { jobs } from '../data/jobs';
import type { JobId } from '../enums/job-id.enum';
import type { Job } from '../interfaces/job.interface';

export function getJob(id: JobId): Job {
  const job = jobs.find((candidate) => candidate.id === id);
  if (!job) throw new Error(`Missing job: ${id}`);
  return job;
}
