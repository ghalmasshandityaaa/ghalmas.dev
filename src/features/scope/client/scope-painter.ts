import { requireElement } from '@shared/dom/require-element';
import { RESTING_POSE } from '../constants/resting-pose.constant';
import { getMorph } from '../lib/get-morph';
import { scopeFrame } from '../lib/scope-frame';
import { ScopeChoice } from './scope-choice';
import { ScopeMetrics } from './scope-metrics';
import { ScopeView } from './scope-view';

/** Turns the current time and scroll position into one painted frame. */
export class ScopePainter {
  readonly metrics: ScopeMetrics;
  readonly choice: ScopeChoice;
  readonly #view: ScopeView;

  constructor(root: HTMLElement) {
    const svg = requireElement<SVGSVGElement>('.drawing', root);
    this.metrics = new ScopeMetrics(root, requireElement('.stage', root), svg);
    this.choice = new ScopeChoice([...root.querySelectorAll('input')]);
    this.#view = new ScopeView(svg);
  }

  /** Returns true while a selection is still settling and needs another frame. */
  paint(time: number, reduced: boolean): boolean {
    const { metrics, choice } = this;
    const y = scrollY;
    metrics.refresh(y);
    if (!metrics.height || (!reduced && !metrics.isInView(y))) return false;
    const drift = metrics.getReveal(y);
    const held = reduced || choice.isHeld();
    if (!held) choice.follow(getMorph(drift));
    const moving = held && choice.settle(time, reduced);
    const { morph } = choice;
    const { height, bottom } = metrics;
    const motion = reduced ? RESTING_POSE : { drift, pulse: metrics.getPulse(y) };
    this.#view.apply(scopeFrame({ morph, height, bottom, ...motion }), height);
    return moving;
  }
}
