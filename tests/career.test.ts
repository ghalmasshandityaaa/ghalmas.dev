import { describe, expect, test } from 'bun:test';
import { GITHUB_URL } from '@features/career/constants/github-url.constant';
import { LINKEDIN_URL } from '@features/career/constants/linkedin-url.constant';
import { jobs } from '@features/career/data/jobs';
import { JobId } from '@features/career/enums/job-id.enum';
import { getJob } from '@features/career/lib/get-job';
import { profileLinks } from '@features/contact/data/profile-links';
import { education } from '@features/cv/data/education';

const ids = jobs.map((job) => job.id);

describe('career data', () => {
  test('lists every JobId exactly once, newest first', () => {
    expect(ids).toEqual([
      JobId.Phillip,
      JobId.Aizen,
      JobId.Nri,
      JobId.Dinotis,
      JobId.GreatDay,
      JobId.StartupHub,
      JobId.Telkom,
    ]);
    expect([...ids].sort()).toEqual(Object.values(JobId).sort());
  });

  test('getJob returns the job with that id', () => {
    expect(Object.values(JobId).map((id) => getJob(id).id)).toEqual(Object.values(JobId));
  });

  test('data holds no phone-like digit runs', () => {
    const data = JSON.stringify([jobs, education, profileLinks, LINKEDIN_URL, GITHUB_URL]);
    expect(data).not.toMatch(/\+?\d[\d ().-]{7,}\d/);
  });

  test('sources publish no email address, phone number or PDF link', async () => {
    const root = `${import.meta.dir}/../src`;
    const leaks: string[] = [];
    for await (const file of new Bun.Glob('**/*.{ts,astro}').scan(root)) {
      const text = await Bun.file(`${root}/${file}`).text();
      const found = /[\w.+-]+@[\w-]+\.\w+|mailto:|\btel:|\.pdf\b|\+62|\b08\d{2}/i.exec(text);
      if (found) leaks.push(`${file}: ${found[0]}`);
    }
    expect(leaks).toEqual([]);
  });
});
