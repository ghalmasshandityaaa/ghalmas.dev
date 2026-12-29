/** A hovering pointer pulls the wires. Touches, drags and links keep their own meaning. */
export function isPullGesture(event: PointerEvent): boolean {
  if (event.pointerType === 'touch' || event.buttons) return false;
  return !(event.target instanceof Element && event.target.closest('a'));
}
