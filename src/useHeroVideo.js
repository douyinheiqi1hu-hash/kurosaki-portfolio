import { useEffect, useRef, useCallback } from 'react';

export default function useHeroVideo(video, setPaused) {
  const manuallyPaused = useRef(false);
  const syncPlayback = useRef(() => {});
  useEffect(() => {
    const player = video.current;
    if (!player) return;
    const connection = navigator.connection;
    const lightweight = matchMedia('(max-width: 760px)').matches || connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || '');
    const src = lightweight ? '/assets/gameplay-mobile.mp4' : '/assets/gameplay-desktop.mp4';
    let inView = false, disposed = false, readyToLoad = false;
    let firstFrame = 0, secondFrame = 0;
    const mayPlay = () => readyToLoad && inView && !document.hidden && !manuallyPaused.current;
    const sync = () => {
      if (disposed) return;
      if (!mayPlay()) { player.pause(); return; }
      if (!player.getAttribute('src')) player.src = src;
      player.muted = true;
      player.defaultMuted = true;
      if (player.paused) player.play().catch(() => { if (!disposed && mayPlay()) setPaused(true); });
    };
    syncPlayback.current = sync;
    const guardPlaying = () => { if (!mayPlay()) player.pause(); };
    player.addEventListener('playing', guardPlaying);
    document.addEventListener('visibilitychange', sync);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    }, { threshold: 0 });
    observer.observe(player);
    // Let the preloaded poster paint first; autoplay does not wait for the opening.
    firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => { readyToLoad = true; sync(); });
    });
    return () => {
      disposed = true;
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      player.removeEventListener('playing', guardPlaying);
      cancelAnimationFrame(firstFrame); cancelAnimationFrame(secondFrame);
      player.pause(); syncPlayback.current = () => {};
    };
  }, [video, setPaused]);
  return useCallback(() => {
    const player = video.current;
    if (!player) return;
    manuallyPaused.current = !player.paused;
    syncPlayback.current();
  }, [video]);
}
