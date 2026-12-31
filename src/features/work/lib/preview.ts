import { surfaces, type Surface } from './surfaces';

export function preview(link: HTMLAnchorElement, change: (next: Surface) => void): void {
  const projects = document.querySelectorAll<HTMLAnchorElement>('[data-project]');
  const company = link.querySelector('span');
  const dates = link.querySelector('small');
  let current = 0;

  function select(index: number) {
    const project = projects.item(index);
    if (index === current || !company || !dates) return;
    const { project: slug, employer, period } = project.dataset;
    const surface = Object.entries(surfaces).find(([key]) => key === slug)?.[1];
    if (!surface || !employer || !period) return;
    projects.item(current).removeAttribute('data-active');
    current = index;
    project.dataset.active = 'true';
    link.href = project.href;
    company.textContent = employer;
    dates.textContent = period;
    change(surface);
  }

  projects.forEach((project, index) => {
    project.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'touch') select(index);
    });
    project.addEventListener('focus', () => {
      select(index);
    });
  });
  document.querySelectorAll<HTMLButtonElement>('.work-field button').forEach((button) => {
    button.hidden = false;
    button.addEventListener('click', () => {
      select((current + Number(button.dataset.step) + projects.length) % projects.length);
    });
  });
}
