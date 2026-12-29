import type { JobId } from '../enums/job-id.enum';
import type { Note } from './note.interface';

export interface Job {
  readonly id: JobId;
  readonly name: string;
  readonly employer: string;
  readonly role: string;
  readonly dates: string;
  readonly story: string;
  readonly notes: readonly Note[];
}
