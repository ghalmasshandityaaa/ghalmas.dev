import { requireElement } from '@shared/dom/require-element';
import { LOCAL_TIME_ZONE } from '../constants/local-time-zone.constant';
import { MINUTE_MS } from '../constants/minute-ms.constant';

/** Shows the time in Sidoarjo, redrawn on each minute boundary while the tab is visible. */
const time = requireElement<HTMLTimeElement>('#wib');
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: LOCAL_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
let timer: number;

function showTime(): void {
  clearTimeout(timer);
  if (document.hidden) return;
  const now = Date.now();
  time.dateTime = clock.format(now);
  time.textContent = `${time.dateTime} WIB`;
  time.hidden = false;
  timer = window.setTimeout(showTime, MINUTE_MS - (now % MINUTE_MS));
}

document.addEventListener('visibilitychange', showTime);
showTime();
