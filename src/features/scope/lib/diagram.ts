import { at } from '@shared/lib/at';
import type { Chapter, Service } from '../data/chapters';

interface Station {
  service: Service;
  step: number;
  x: number;
  y: number;
}

function route(from: Station, to: Station, portrait: boolean): string {
  // Fan ports are offset, so a fork never draws two strokes on top of one another.
  const sign = Math.sign(portrait ? to.x - from.x : to.y - from.y);
  if (portrait) {
    const x = from.x + sign * 7;
    const y = from.y + 74;
    const end = to.y - 36;
    if (!sign) return `M${x} ${y}V${end}`;
    const mid = (y + end) / 2;
    const target = to.x - sign * 7;
    return `M${x} ${y}V${mid - 8}Q${x} ${mid} ${x + 8 * sign} ${mid}H${target - 8 * sign}Q${target} ${mid} ${target} ${mid + 8}V${end}`;
  }
  const x = from.x + 68;
  const y = from.y + sign * 12;
  const end = to.x - 72;
  if (!sign) return `M${x} ${y}H${end}`;
  const mid = (x + end) / 2;
  const target = to.y - sign * 12;
  return `M${x} ${y}H${mid - 16}Q${mid} ${y} ${mid} ${y + 16 * sign}V${target - 16 * sign}Q${mid} ${target} ${mid + 16} ${target}H${end}`;
}

function tier(services: Service[], index: number, count: number, portrait: boolean): Station[] {
  const ratio = index / (count - 1);
  return services.map((service, i) => {
    const side = services.length === 1 ? 0 : i * 2 - 1;
    return {
      service,
      step: index * 2,
      x: portrait ? 176 + side * 88 : Math.round(104 + ratio * 992),
      y: portrait ? Math.round(32 + ratio * 396) : 168 + side * 104,
    };
  });
}

export function diagram(
  { stages }: Chapter,
  portrait: boolean,
): {
  stations: Station[];
  links: { d: string; step: number }[];
} {
  const tiers = stages.map((stage, i) => tier(stage, i, stages.length, portrait));
  const links = tiers
    .slice(1)
    .flatMap((group, i) =>
      at(tiers, i).flatMap((source) =>
        group.map((target) => ({ d: route(source, target, portrait), step: 2 * i + 1 })),
      ),
    );
  return { stations: tiers.flat(), links };
}
