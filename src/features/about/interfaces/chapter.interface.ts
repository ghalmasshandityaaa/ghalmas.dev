import type { Job } from '@features/career/interfaces/job.interface';

export interface Chapter {
  readonly id: string;
  readonly title: string;
  /** A paragraph with a job names it, with its dates, underneath. */
  readonly paragraphs: readonly { text: string; job?: Job }[];
  readonly link?: { href: string; label: string };
}
