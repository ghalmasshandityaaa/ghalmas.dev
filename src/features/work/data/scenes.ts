import type { Shape } from '../shapes/forms';
import type { Study } from './studies';

type Scene = 'problem' | 'decision' | 'outcome' | 'tools';
/** The shape behind each part of a project's story. */
export const scenes: Record<Study['slug'], Record<Scene, Shape>> = {
  'market-data': {
    problem: 'hourglass',
    decision: 'pipeline',
    outcome: 'bars',
    tools: 'seven-tools',
  },
  payments: { problem: 'calendar', decision: 'ripples', outcome: 'tick', tools: 'six-layers' },
  warehouse: { problem: 'scattered', decision: 'fork', outcome: 'gathered', tools: 'eight-tools' },
  video: { problem: 'iceberg', decision: 'queue', outcome: 'five-services', tools: 'five-layers' },
  hris: { problem: 'bridge', decision: 'migrate', outcome: 'six-services', tools: 'four-strands' },
};
