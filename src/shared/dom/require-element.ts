// T mirrors `querySelector<T>`: the caller names the element type the selector matches.
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters
export function requireElement<T extends Element = Element>(
  selector: string,
  root: ParentNode = document,
): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Missing element: ${selector}`);
  return element;
}
