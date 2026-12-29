/** Client only: `matchMedia` does not exist during the static build. */
export function reducedMotion(): MediaQueryList {
  return matchMedia('(prefers-reduced-motion: reduce)');
}
