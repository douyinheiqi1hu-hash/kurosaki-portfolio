import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scheduleRefresh, scheduleMotionSetup } from './motionScheduler';

gsap.registerPlugin(ScrollTrigger);
const ease = 'power4.out';

export default function usePortfolioMotion(root, filter) {
  const openingPlayed = useRef(false);
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    const element = root.current;
    const q = selector => element.querySelectorAll(selector);
    mm.add({ desktop: '(min-width: 761px)', mobile: '(max-width: 760px)', reduce: '(prefers-reduced-motion: reduce)' }, context => {
      const { mobile, reduce } = context.conditions;
      if (reduce) return;
      const opening = element.querySelector('.opening');
      const shouldOpen = !openingPlayed.current && window.scrollY < 120 && (!location.hash || location.hash === '#home');
      openingPlayed.current = true;
      let clearOpeningEvents = () => {};
      const intro = gsap.timeline({ defaults: { ease }, onComplete: () => { opening.style.display = 'none'; clearOpeningEvents(); } });
      if (shouldOpen) {
        gsap.set(opening, { display: 'flex', yPercent: 0 });
        intro.fromTo(q('.opening-word'), { yPercent: 115, scaleX: .72, rotate: 3 }, { yPercent: 0, scaleX: 1, rotate: 0, duration: 1.05 }, 0)
          .fromTo(q('.opening-rule'), { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'power2.inOut' }, .1)
          .to(q('.opening-word'), { yPercent: -120, duration: .9, ease: 'power3.inOut' }, 1.05)
          .to(opening, { yPercent: -100, duration: 1.35, ease: 'power3.inOut' }, 1.12)
          .fromTo(q('.hero-video'), { scale: 1.13 }, { scale: 1, duration: 2.4, clearProps: 'transform' }, 1.2)
          .fromTo(q('.hero h1 .title-line'), { yPercent: 115, scaleX: .78, scaleY: 1.18, rotate: 4 }, { yPercent: 0, scaleX: 1, scaleY: 1, rotate: 0, duration: 1.65, stagger: .18, clearProps: 'transform' }, 1.5)
          .fromTo(q('.eyebrow, .hero-intro, .role-line, .hero-actions'), { y: 35, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.1, stagger: .12, clearProps: 'transform,opacity,visibility' }, 2.1)
          .fromTo(q('.hero-bottom'), { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, clearProps: 'transform,opacity,visibility' }, 2.5);
      }
      // Scroll/keyboard intent skips the curtain without locking the page.
      const skipOpening = () => { if (intro.isActive()) intro.progress(1); };
      const skipKey = e => { if (['Tab', 'Escape', 'PageDown', 'ArrowDown', ' '].includes(e.key)) skipOpening(); };
      if (shouldOpen) {
        const links = element.querySelectorAll('.header a, .hero-actions a');
        window.addEventListener('wheel', skipOpening, { passive: true });
        window.addEventListener('touchstart', skipOpening, { passive: true });
        window.addEventListener('keydown', skipKey);
        links.forEach(link => link.addEventListener('click', skipOpening));
        clearOpeningEvents = () => {
          window.removeEventListener('wheel', skipOpening);
          window.removeEventListener('touchstart', skipOpening);
          window.removeEventListener('keydown', skipKey);
          links.forEach(link => link.removeEventListener('click', skipOpening));
        };
      }
      const jobs = [];
      const detailCleanups = [];
      q('main > section:not(#home)').forEach(section => jobs.push(() => {
        const heading = section.querySelector('h2');
        if (!heading) return;
        const tl = gsap.timeline({ scrollTrigger: { trigger: heading, start: 'top 87%', once: true }, defaults: { ease } });
        tl.fromTo(section.querySelectorAll('h2 .title-line'), { yPercent: 112, rotate: mobile ? 2 : 4, scaleX: .84 },
          { yPercent: 0, rotate: 0, scaleX: 1, duration: 1.5, stagger: .16, clearProps: 'transform' });
        const kicker = section.querySelector('.section-kicker');
        if (kicker) tl.fromTo(kicker, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.4, clearProps: 'clipPath' }, 0);
        if (section.id === 'about') {
          tl.fromTo(section.querySelector('.profile-glow'), { y: 90, rotate: -3, scale: .9, autoAlpha: 0 },
            { y: 0, rotate: 0, scale: 1, autoAlpha: 1, duration: 1.7, clearProps: 'transform,opacity,visibility' }, .35)
            .fromTo(section.querySelectorAll('.about-copy > p, .about-quote, .about-contact'), { y: 35, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 1.1, stagger: .12, clearProps: 'transform,opacity,visibility' }, .65);
        }
        if (section.id === 'contact') {
          tl.fromTo(section.querySelectorAll('.contact-content > p, .contact-button, .contact-number'), { y: 40, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 1.15, stagger: .12, clearProps: 'transform,opacity,visibility' }, .7);
        }
        // Measure the completed timeline before the next setup job creates a trigger.
        tl.scrollTrigger.refresh();
      }));
      // Trigger each row independently so below-fold cards aren't played unseen.
      ['.capability', '.price-card', '.stat'].forEach(selector => {
        const cards = [...q(selector)];
        cards.forEach((card, i) => jobs.push(() => {
          gsap.fromTo(card, { y: mobile ? 55 : 95, autoAlpha: 0, scale: .96 }, {
            y: 0, autoAlpha: 1, scale: 1, duration: 1.45, delay: (i % (mobile ? 1 : selector === '.price-card' ? 3 : 4)) * .16 + .25,
            ease, clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: card, start: 'top 94%', once: true },
          });
        }));
      });
      q('.coaching-subheading').forEach(heading => jobs.push(() => {
        gsap.fromTo(heading.querySelector('.detail-title-line'), { yPercent: 110, scaleX: .92 }, {
          yPercent: 0, scaleX: 1, duration: 1.25, ease, clearProps: 'transform',
          scrollTrigger: { trigger: heading, start: 'top 91%', once: true },
        });
      }));
      q('.service-row').forEach(row => jobs.push(() => {
        const tl = gsap.timeline({ defaults: { ease }, scrollTrigger: { trigger: row, start: 'top 91%', once: true } });
        tl.fromTo(row.querySelector('.service-rule'), { scaleX: 0 }, { scaleX: 1, duration: 1.35 }, 0)
          .fromTo(row.querySelectorAll('.service-number, .service-copy'), { x: mobile ? 14 : 28, autoAlpha: 0 },
            { x: 0, autoAlpha: 1, duration: 1.1, stagger: .09, clearProps: 'transform,opacity,visibility' }, .08)
          .fromTo(row.querySelector('.service-price-reveal'), { yPercent: 110 }, { yPercent: 0, duration: 1.2, clearProps: 'transform' }, .18);
        tl.scrollTrigger.refresh();
        // Keyboard navigation always reveals the current service immediately.
        const reveal = () => tl.progress(1);
        row.addEventListener('focusin', reveal);
        detailCleanups.push(() => row.removeEventListener('focusin', reveal));
      }));
      q('.trial-banner').forEach(banner => jobs.push(() => {
        const tween = gsap.fromTo(banner, { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.2, ease,
          clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: banner, start: 'top 93%', once: true } });
        const reveal = () => tween.progress(1);
        banner.addEventListener('focusin', reveal);
        detailCleanups.push(() => banner.removeEventListener('focusin', reveal));
      }));
      q('.booking-step').forEach((step, i) => jobs.push(() => {
        const delay = mobile ? 0 : (i % 3) * .13;
        const tl = gsap.timeline({ defaults: { ease }, scrollTrigger: { trigger: step, start: 'top 91%', once: true } });
        tl.fromTo(step.querySelector('.step-line'), mobile ? { scaleY: 0 } : { scaleX: 0 },
          { scaleX: 1, scaleY: 1, duration: 1.25, delay, clearProps: 'transform' }, 0)
          .fromTo(step.querySelector('.step-number'), { y: 20, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 1, delay, clearProps: 'transform,opacity,visibility' }, .05)
          .fromTo(step.querySelectorAll('h4, p'), { y: 25, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 1.1, stagger: .1, delay, clearProps: 'transform,opacity,visibility' }, .15);
        tl.scrollTrigger.refresh();
      }));
      const cancelSetup = scheduleMotionSetup(context, jobs);
      return () => { cancelSetup(); clearOpeningEvents(); detailCleanups.forEach(cleanup => cleanup()); };
    }, root);
    const refresh = scheduleRefresh;
    let alive = true;
    document.fonts?.ready.then(() => { if (alive) refresh(); });
    return () => { alive = false; mm.revert(); };
  }, [root]);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add({ desktop: '(min-width: 761px)', mobile: '(max-width: 760px)', reduce: '(prefers-reduced-motion: reduce)' }, context => {
      if (context.conditions.reduce) return;
      const mobile = context.conditions.mobile;
      const cards = root.current.querySelectorAll('.project-glow');
      const cleanups = [];
      const jobs = [];
      cards.forEach((card, i) => jobs.push(() => {
        const picture = card.querySelector('.project-image');
        const curtain = card.querySelector('.image-curtain');
        const image = card.querySelector('.project-image > img');
        const tl = gsap.timeline({ defaults: { ease }, scrollTrigger: { trigger: card, start: 'top 94%', once: true } });
        tl.fromTo(card, { y: mobile ? 50 : 110, scale: .94, autoAlpha: 0 }, {
          y: 0, scale: 1, autoAlpha: 1, duration: 1.55, delay: (mobile ? 0 : i % 2) * .22 + .15, clearProps: 'transform,opacity,visibility',
        });
        if (curtain) tl.fromTo(curtain, { scaleY: 1, display: 'block' }, { scaleY: 0, duration: 1.45, ease: 'power3.inOut', onComplete: () => { curtain.style.display = 'none'; } }, .25 + (mobile ? 0 : i % 2) * .22);
        tl.scrollTrigger.refresh();
        if (image && !mobile) gsap.fromTo(image, { yPercent: -3, scale: 1.1 }, { yPercent: 3, scale: 1.1, ease: 'none', scrollTrigger: {
          trigger: picture, start: 'top bottom', end: 'bottom top', scrub: .9,
        } });
        // Keyboard users can open a card immediately, even mid-animation.
        const reveal = () => tl.progress(1);
        card.addEventListener('focusin', reveal);
        cleanups.push(() => card.removeEventListener('focusin', reveal));
      }));
      const cancelSetup = scheduleMotionSetup(context, jobs);
      return () => { cancelSetup(); cleanups.forEach(cleanup => cleanup()); };
    }, root);
    return () => mm.revert();
  }, [filter, root]);
}
