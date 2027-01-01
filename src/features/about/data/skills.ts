import { JobId } from '@features/career/enums/job-id.enum';

export interface Skill {
  name: string;
  /** Place on the map, 0..1 from the top left. */
  x: number;
  y: number;
  jobs: number;
}

// The order is the order of the lines on the map.
const kits: Partial<Record<JobId, readonly string[]>> = {
  [JobId.StartupHub]: ['PHP', 'Laravel', 'MySQL'],
  [JobId.GreatDay]: ['NestJS', 'MySQL', 'Redis'],
  [JobId.Dinotis]: ['Go', 'NestJS', 'MySQL', 'BullMQ', 'Redis'],
  [JobId.Nri]: ['Redis', 'Go', 'NestJS', 'Azure', 'AWS', 'Terraform', 'PostgreSQL'],
  [JobId.Aizen]: ['BullMQ', 'Redis'],
  [JobId.Phillip]: ['Redis', 'Rust', 'Kafka', 'SQL Server', 'C#'],
};

const places: Record<string, readonly [x: number, y: number]> = {
  PHP: [0.13, 0.08],
  Laravel: [0.4, 0.03],
  Terraform: [0.82, 0.06],
  MySQL: [0.28, 0.24],
  AWS: [0.6, 0.18],
  PostgreSQL: [0.84, 0.29],
  BullMQ: [0.11, 0.42],
  NestJS: [0.5, 0.38],
  Azure: [0.78, 0.47],
  Redis: [0.33, 0.58],
  Go: [0.64, 0.61],
  Rust: [0.15, 0.78],
  Kafka: [0.43, 0.8],
  'SQL Server': [0.84, 0.75],
  'C#': [0.66, 0.89],
};

export const skills: readonly Skill[] = Object.entries(places).map(([name, [x, y]]) => ({
  name,
  x,
  y,
  jobs: Object.values(kits).filter((kit) => kit.includes(name)).length,
}));

/** Pairs of neighbours in `skills`, one for each line. Jobs that share a pair share its line. */
export const links: readonly (readonly [from: number, to: number])[] = [
  ...new Set(
    Object.values(kits).flatMap((kit) => {
      const stops = kit.map((name) => skills.findIndex((skill) => skill.name === name));
      return stops.slice(1).map((to, i) => {
        const from = stops[i] ?? to;
        return Math.min(from, to) * 100 + Math.max(from, to);
      });
    }),
  ),
].map((pair) => [Math.floor(pair / 100), pair % 100]);
