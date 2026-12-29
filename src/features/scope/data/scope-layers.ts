import { Discipline } from '../enums/discipline.enum';
import type { ScopeLayer } from '../interfaces/scope-layer.interface';
import { drawBraces } from '../lib/braces/draw-braces';
import { drawCloud } from '../lib/cloud/draw-cloud';
import { drawLoop } from '../lib/loop/draw-loop';

export const scopeLayers: readonly ScopeLayer[] = [
  { discipline: Discipline.Backend, name: 'Backend APIs', draw: drawBraces },
  { discipline: Discipline.Cloud, name: 'Cloud infrastructure', draw: drawCloud },
  { discipline: Discipline.DevOps, name: 'DevOps & CI/CD', draw: drawLoop },
];
