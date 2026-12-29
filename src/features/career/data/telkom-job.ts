import { JobId } from '../enums/job-id.enum';
import type { Job } from '../interfaces/job.interface';

export const telkomJob: Job = {
  id: JobId.Telkom,
  name: 'Telkom Indonesia',
  employer: 'PT. Telkom Indonesia Witel Sidoarjo',
  role: 'Admin Data Management',
  dates: 'Jun 2020 – Aug 2020',
  story:
    'I checked customer records in Telkom’s database and corrected more than 4,000 discrepancies.',
  notes: [],
};
