// Adapted from the React Bits BorderGlow source provided by the user.
import React, { useRef, useCallback, useEffect, useMemo } from 'react';
import './BorderGlow.css';

function parseHSL(value) {
  const match = value.match(/([\d.]+)\s+([\d.]+)%?\s+([\d.]+)%?/);
  return match ? { h: +match[1], s: +match[2], l: +match[3] } : { h: 40, s: 80, l: 80 };
}
function buildGlowVars(color, intensity) {
  const { h, s, l } = parseHSL(color);
  return Object.fromEntries([100, 60, 50, 40, 30, 20, 10].map((opacity, i) => [
    `--glow-color${i ? `-${opacity}` : ''}`, `hsl(${h}deg ${s}% ${l}% / ${Math.min(opacity * intensity, 100)}%)`,
  ]));
}
const POSITIONS = ['80% 55%', '69% 34%', '8% 6%', '41% 38%', '86% 85%', '82% 18%', '51% 4%'];
const KEYS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven'];
const COLOR_MAP = [0, 1, 2, 0, 1, 2, 1];
const DEFAULT_COLORS = ['#c084fc', '#f472b6', '#38bdf8'];
function buildGradientVars(colors) {
  const palette = colors.length ? colors : ['#f37843', '#d6b575', '#eae7dc'];
  return {
    ...Object.fromEntries(POSITIONS.map((position, i) => [`--gradient-${KEYS[i]}`, `radial-gradient(at ${position}, ${palette[Math.min(COLOR_MAP[i], palette.length - 1)]} 0px, transparent 50%)`])),
    '--gradient-base': `linear-gradient(${palette[0]} 0 100%)`,
  };
}
function isLightColor(color) {
  const value = color.trim().replace('#', '');
  if (!/^[\da-f]{3}([\da-f]{3})?$/i.test(value)) return false;
  const hex = value.length === 3 ? value.split('').map(c => c + c).join('') : value;
  return parseInt(hex.slice(0, 2), 16) * .2126 + parseInt(hex.slice(2, 4), 16) * .7152 + parseInt(hex.slice(4, 6), 16) * .0722 > 180;
}

export default function BorderGlow({
  children, className = '', edgeSensitivity = 30, glowColor = '40 80 80',
  backgroundColor = '#120F17', borderRadius = 28, glowRadius = 40,
  glowIntensity = 1, coneSpread = 25, animated = false,
  colors = DEFAULT_COLORS, fillOpacity = .5,
}) {
  const cardRef = useRef(null);
  const pointerFrame = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const style = useMemo(() => ({
    '--card-bg': backgroundColor, '--edge-sensitivity': Math.min(79, Math.max(0, edgeSensitivity)),
    '--border-radius': `${borderRadius}px`, '--glow-padding': `${glowRadius}px`, '--cone-spread': coneSpread,
    '--fill-opacity': fillOpacity, ...buildGlowVars(glowColor, glowIntensity), ...buildGradientVars(colors),
  }), [backgroundColor, edgeSensitivity, borderRadius, glowRadius, coneSpread, fillOpacity, glowColor, glowIntensity, colors]);
  const handlePointerMove = useCallback(e => {
    if (e.pointerType === 'touch') return;
    pointer.current = { x: e.clientX, y: e.clientY };
    if (pointerFrame.current) return;
    pointerFrame.current = requestAnimationFrame(() => {
      pointerFrame.current = 0;
      const card = cardRef.current;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const dx = pointer.current.x - rect.left - rect.width / 2;
      const dy = pointer.current.y - rect.top - rect.height / 2;
      const edge = Math.min(Math.max(Math.abs(dx) / (rect.width / 2), Math.abs(dy) / (rect.height / 2)), 1);
      const angle = (Math.atan2(dy, dx) * 180 / Math.PI + 450) % 360;
      card.style.setProperty('--edge-proximity', (edge * 100).toFixed(3));
      card.style.setProperty('--cursor-angle', `${angle.toFixed(3)}deg`);
    });
  }, []);

  useEffect(() => () => cancelAnimationFrame(pointerFrame.current), []);
  useEffect(() => {
    const card = cardRef.current;
    if (!animated || !card || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame;
    const start = performance.now();
    card.classList.add('sweep-active');
    function tick(now) {
      const t = Math.min((now - start) / 4000, 1);
      const ease = 1 - (1 - t) ** 3;
      card.style.setProperty('--cursor-angle', `${110 + 355 * ease}deg`);
      card.style.setProperty('--edge-proximity', `${100 * Math.min(t * 8, 1, (1 - t) * 3)}`);
      if (t < 1) frame = requestAnimationFrame(tick);
      else card.classList.remove('sweep-active');
    }
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); card.classList.remove('sweep-active'); };
  }, [animated]);

  return <div ref={cardRef} onPointerMove={handlePointerMove}
    className={`border-glow-card${isLightColor(backgroundColor) ? ' border-glow-card--light' : ''} ${className}`}
    style={style}>
    <span className="edge-light" aria-hidden="true"/>
    <div className="border-glow-inner">{children}</div>
  </div>;
}
