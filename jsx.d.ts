// Astro types JSX elements as `HTMLElement | any`, which trips `no-unsafe-return` on every `.map()`.
import 'astro/astro-jsx';

declare global {
  namespace JSX {
    type Element = HTMLElement;
  }
}
