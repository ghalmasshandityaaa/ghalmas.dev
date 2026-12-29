import { GITHUB_URL } from '@features/career/constants/github-url.constant';
import { LINKEDIN_URL } from '@features/career/constants/linkedin-url.constant';
import type { ProfileLink } from '../interfaces/profile-link.interface';

export const profileLinks: readonly ProfileLink[] = [
  { label: 'LinkedIn', href: LINKEDIN_URL },
  { label: 'GitHub', href: GITHUB_URL },
];
