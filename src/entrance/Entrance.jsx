import React, { useLayoutEffect, useRef, useState } from 'react';
import { createScene } from './scene';
import './entrance.css';

const source = '/assets/focus.webp';
export default function Entrance() {
  const canvas = useRef(null);
  const controls = useRef(null);
  const [paused,setPaused] = useState(false);
  const [failed,setFailed] = useState(false);

  useLayoutEffect(() => {
    const el = canvas.current;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    // Start the clock on the first visible frame, even after a deep link.
    const quietEnd = 2.3;
    let manual = false, visible = false, destroyed = false;
    let quiet = media.matches, time = 0, scene, raf, last;
    const finished = () => quiet && time >= quietEnd;
    const pos = { x:0, y:0 }, target = { x:0, y:0 };
    const paint = () => {
      if (!scene) return;
      scene.frame(time,pos,quiet);
      el.style.opacity = 1;
    };
    const loop = now => {
      if (!last || now-last >= (time < 2.6 ? 15 : 1000/30 - 1)) {
        time += last ? Math.min(.085, (now-last)/1000) : 0;
        last = now;
        pos.x += (target.x-pos.x)*.095;
        pos.y += (target.y-pos.y)*.095;
        paint();
      }
      if (finished()) setPaused(true);
      else raf = requestAnimationFrame(loop);
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      last = 0;
      setPaused(manual || finished());
      if (!manual && !finished() && scene && visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const restart = () => {
      time = 0;
      quiet = media.matches;
      pos.x = pos.y = target.x = target.y = 0;
      paint();
      sync();
    };
    const restore = event => {
      if (event.persisted && !manual) restart();
      else sync();
    };
    const home = () => {
      if (!manual && (!location.hash || location.hash === '#home')) restart();
    };
    const change = () => {
      quiet = media.matches;
      if (quiet) time = quietEnd;
      pos.x = pos.y = target.x = target.y = 0;
      paint();
      sync();
    };
    const move = e => {
      if (manual || quiet || e.pointerType !== 'mouse' || !visible) return;
      target.x = e.clientX/window.innerWidth*2-1;
      target.y = e.clientY/window.innerHeight*2-1;
    };
    controls.current = {
      toggle: () => {
        if (finished()) quiet = false;
        else manual = !manual;
        sync();
      },
      replay: () => { manual = false; restart(); }
    };
    const watch = new IntersectionObserver(entries => {
      const entry = entries.at(-1);
      visible = entry.isIntersecting && entry.intersectionRatio >= .2;
      sync();
    }, { threshold: .2 });
    watch.observe(el);
    const size = new ResizeObserver(() => { scene?.resize(); paint(); });
    size.observe(el);
    document.addEventListener('visibilitychange',sync);
    window.addEventListener('pageshow',restore);
    window.addEventListener('hashchange',home);
    media.addEventListener('change',change);
    window.addEventListener('pointermove',move,{passive:true});
    const image = new Image();
    image.src = source;
    image.decode().then(() => {
      if (destroyed) return;
      scene = createScene(el,image);
      paint();
      sync();
    }).catch(() => { if (!destroyed) setFailed(true); });
    return () => {
      destroyed = true;
      cancelAnimationFrame(raf);
      watch.disconnect();
      size.disconnect();
      media.removeEventListener('change',change);
      document.removeEventListener('visibilitychange',sync);
      window.removeEventListener('pageshow',restore);
      window.removeEventListener('hashchange',home);
      window.removeEventListener('pointermove',move);
    };
  }, []);
  return <>
    <div className={failed ? 'stage fallback' : 'stage'} aria-hidden="true">
      <canvas ref={canvas} />
    </div>
    {!failed && <div className="transport">
      <button onClick={() => controls.current?.replay()} aria-label="重播出场动画" title="重播出场动画">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/></svg>重播出场
      </button>
      <button onClick={() => controls.current?.toggle()} aria-label={paused ? '继续背景动画' : '暂停背景动画'} title={paused ? '继续背景动画' : '暂停背景动画'}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d={paused?'M4 2L14 8L4 14Z':'M3 2H6V14H3ZM10 2H13V14H10Z'}/></svg>
      </button>
    </div>}
  </>;
}
