import { candle, period } from '@features/journey/lib/candle';
import { at } from '@shared/lib/at';
import { lerp } from './project';
import type { Star } from './star';

type Trace = (dot: Star, u: number, lane: number) => void;
const closes = Array.from({ length: period }, (_, i) => candle(i).close);

// Follow the same 24-unit candlestick pitch and looping tape as the quote layer.
function market(time: number): Trace {
  const shift = ((time / 52) % 1) * period;
  return (dot, u, lane) => {
    dot.x = 48 + 664 * u;
    const quote = dot.x / 24 - 0.5 + shift;
    const i = Math.floor(quote);
    dot.y = lerp(at(closes, i % period), at(closes, (i + 1) % period), quote - i) + lane;
  };
}

function wheel(dot: Star, u: number, lane: number): void {
  const angle = Math.PI * (1 + 2 * u);
  dot.x = 380 + (226 + lane) * Math.cos(angle);
  dot.y = 280 + (226 + lane) * Math.sin(angle);
}

function warehouse(time: number): Trace {
  const lift = 9.5 * (Math.cos((time * Math.PI) / 4) - 1);
  return (dot, u, lane) => {
    // Enter on an application feed, climb the corner and cross the raised lid.
    if (u < 0.4) {
      const t = (u / 0.4) * 0.75;
      dot.x = 80 + t * (357 + t * (75 * t - 6));
      dot.y = 234 + t * (-114 + t * (306 - 120 * t)) + lane;
    } else if (u < 0.54) {
      dot.x = 376;
      dot.y = lerp(270, 169 + lift, (u - 0.4) / 0.14) + lane;
    } else {
      dot.x = 376 + (324 * (u - 0.54)) / 0.46;
      dot.y = 85 + Math.abs(dot.x - 538) * (84 / 162) + lift + lane;
    }
  };
}

function voice(time: number): Trace {
  return (dot, u, lane) => {
    const height = 36 * Math.sin(u * Math.PI) ** 2;
    dot.x = 271 + 221 * u;
    dot.y = 316 + height * Math.sin(u * 33 - time * 4.8) + lane;
  };
}

function clock(dot: Star, u: number, lane: number): void {
  const angle = Math.PI + 0.32 + 2.3 * u;
  dot.x = 307 + (238 + lane) * Math.cos(angle);
  dot.y = 269 + (238 + lane) * Math.sin(angle);
}

export function trace(stage: number, time: number): Trace {
  if (stage === 1) return market(time);
  if (stage === 2) return wheel;
  if (stage === 3) return warehouse(time);
  return stage === 4 ? voice(time) : clock;
}
