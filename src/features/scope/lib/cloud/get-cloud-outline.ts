import type { Cloud } from '../../interfaces/cloud.interface';
import type { Outline } from '../../interfaces/outline.interface';
import { Route } from '../route';
import { traceHalfCloud } from './trace-half-cloud';

export function getCloudOutline(cloud: Cloud): Outline {
  const { base, left, right } = cloud;
  const edge = left.x - left.r;
  return {
    left: traceHalfCloud(cloud, -1, -Math.PI),
    right: traceHalfCloud(cloud, 1),
    entry: new Route([60, 0]).curve([60, left.y * 0.55], [edge, left.y * 0.45], [edge, left.y])
      .strand,
    leave: 3 + (455 - left.x) / ((right.x - left.x) / 2),
    landing: base + 45,
  };
}
