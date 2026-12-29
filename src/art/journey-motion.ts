import { plates } from './journey';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const rust = document.querySelector<HTMLInputElement>('#phillip input[value="1"]')!;
const scenes = Array.from(document.querySelectorAll<SVGSVGElement>('.journey svg[data-engraving]'), svg => {
  const name = svg.dataset.engraving as keyof typeof plates;
  return {
    svg, draw: plates[name].draw,
    paths: Array.from(svg.querySelectorAll('g'), group => group.querySelectorAll('path')),
    rider: svg.querySelector<SVGPathElement>('.rider')!,
    market: name === 'market', top: 0, height: 0, progress: -1, mix: -1,
  };
});

let frame = 0;
let dirty = true;
let target = Number(rust.checked), mix = target, from = target, changed = 0;
function schedule() {
  if (!frame) frame = requestAnimationFrame(paint);
}
function invalidate() {
  dirty = true;
  schedule();
}

// Sample just the active thread off-document, without forcing a layout of the drawings.
const sampler = document.createElementNS('http://www.w3.org/2000/svg', 'path');
function paint(now: number) {
  frame = 0;
  const y = scrollY, bottom = y + innerHeight;
  if (dirty) {
    // History traversal can restore a checked radio without a change event.
    if (target !== Number(rust.checked)) from = mix = target = Number(rust.checked);
    for (const scene of scenes) {
      const rect = scene.svg.getBoundingClientRect();
      scene.top = rect.top + y;
      scene.height = rect.height;
      scene.progress = -1;
    }
    dirty = false;
  }
  const t = reduced.matches ? 1 : Math.max(0, Math.min(1, (now - changed) / 520));
  mix = t === 1 ? target : from + (target - from) * t * t * (3 - 2 * t);
  for (const scene of scenes) {
    const { top, height, market, paths, rider } = scene;
    if (!height || top > bottom || top + height < y) continue;
    const progress = reduced.matches ? .5 : (bottom - top) / (innerHeight + height);
    const amount = market ? mix : 0;
    if (market && mix !== target) schedule();
    else if (progress === scene.progress && amount === scene.mix) continue;
    const { ink, dots, thread, bead } = scene.draw(progress, amount);
    const active = paths[market ? target : 0];
    active[0].setAttribute('d', ink);
    active[1].setAttribute('d', dots);
    active[2].setAttribute('d', thread);
    active[3].setAttribute('d', bead);
    // A joint is handed to the next plate exactly as it crosses the viewport centre.
    const travel = (y + innerHeight / 2 - top) / height;
    if (!reduced.matches && travel >= 0 && travel < 1) {
      sampler.setAttribute('d', thread);
      const at = sampler.getPointAtLength(sampler.getTotalLength() * travel);
      rider.setAttribute('d', `M${at.x} ${at.y}h0`);
    } else if (rider.hasAttribute('d')) rider.removeAttribute('d');
    scene.progress = progress;
    scene.mix = amount;
  }
}

const observer = new ResizeObserver(invalidate);
observer.observe(document.body);
for (const scene of scenes) observer.observe(scene.svg);
rust.closest('fieldset')!.addEventListener('change', () => {
  from = mix;
  target = Number(rust.checked);
  changed = performance.now();
  schedule();
});
document.fonts.ready.then(invalidate);
window.addEventListener('pageshow', invalidate);
window.addEventListener('popstate', invalidate);
window.addEventListener('resize', invalidate);
window.addEventListener('scroll', schedule, { passive: true });
reduced.addEventListener('change', invalidate);
schedule();
