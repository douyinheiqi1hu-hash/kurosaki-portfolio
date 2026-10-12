import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Coalesce the fonts/filter/setup refreshes into one measurement per frame.
let refreshFrame = 0;
export function scheduleRefresh() {
  if (refreshFrame) return;
  refreshFrame = requestAnimationFrame(() => { refreshFrame = 0; ScrollTrigger.refresh(); });
}

// Yield between setup jobs instead of constructing every ScrollTrigger before paint.
export function scheduleMotionSetup(context, jobs) {
  let stopped = false, handle = 0;
  const idle = typeof requestIdleCallback === 'function';
  const schedule = () => { handle = idle ? requestIdleCallback(next, { timeout: 120 }) : setTimeout(next, 16); };
  const next = () => {
    if (stopped) return;
    const job = jobs.shift();
    if (job) context.add(job);
    if (jobs.length) schedule();
    else scheduleRefresh();
  };
  schedule();
  return () => { stopped = true; if (idle) cancelIdleCallback(handle); else clearTimeout(handle); jobs.length = 0; };
}
