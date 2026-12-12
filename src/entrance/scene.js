import { makePortrait, phase, smooth } from './portrait';
import { drawShards } from './drawShards';
import shards from './shards.json';

function sparks() {
  let seed = 1701;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  return Array.from({ length: 86 }, () => ({
    angle: -.57 + (rnd() - .5) ** 3 * 15 + (rnd() < .58 ? Math.PI : 0),
    distance: 228 + rnd() * 930, span: 1 + rnd() ** 3 * 7, depth: rnd(), speed: rnd(),
  }));
}

function embers(c, bits, t) {
  if (t < 1.09) return;
  const age = t - 1.09;
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const b of bits) {
    const p = phase(0, 1.5+b.depth, age);
    const progress = 1 - Math.pow(1-p, 5);
    const dx = Math.cos(b.angle), dy = Math.sin(b.angle);
    const r = b.distance * progress;
    const x = 1176 + r*dx + 9*Math.sin(age*b.speed);
    const y = 452 + r*dy - age*10*b.speed + p*p*58;
    const fade = (1-p) + p*(.47 + .46*Math.sin(2*age + 20*b.depth));
    c.globalAlpha = Math.min(1, fade) * smooth(0,.13,age) * smooth(350,900,x);
    c.fillStyle = b.depth > .74 ? '#ffae65' : '#e54b0c';
    c.beginPath();
    c.ellipse(x,y,b.span * (1 + (1-progress)*18), b.span*.24+.27, b.angle,0, 2*Math.PI);
    c.fill();
  }
  c.restore();
}

function cut(c,t) {
  if (t > 1.45) return;
  const p = phase(.18,1.41,t);
  c.save();
  c.translate(1184,457);
  c.rotate(-.575);
  for (let i=0; i<9; i++) {
    const s = smooth(i*.037,.42+i*.055,p);
    const k = smooth(.32+i*.027,.75+i*.026,p);
    const r = -1570 + 2850*s;
    const l = -1600 + 2860*k;
    const y = (i%2?-1:1) * i*i * 5;
    const w = (i===0 ? 15 : i%3===0 ? 3 : 1.3) * (1-k);
    c.fillStyle = i===0?'#ffebc8':i%2?'#ff5e12':'#ff8938';
    c.globalAlpha = (.85-i*.05)*s*(1-k);
    c.beginPath();
    c.moveTo(l,y);c.lineTo((l+r)/2,y-w);c.lineTo(r,y);c.lineTo((l+r)/2,y+w*.35);
    c.fill();
  }
  c.restore();
}

export function createScene(canvas, image) {
  const c = canvas.getContext('2d', {alpha:false});
  if (!c) throw new Error('Canvas 2D is unavailable');
  const drawPortrait = makePortrait(image);
  const bits = sparks();
  let scale, left, top, edgeShade;
  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2, 2160/width, 1440/height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const mobile = width <= 760;
    const eyeX = mobile ? .503 : .683;
    scale = mobile ? Math.min(width/830, height/928) : Math.min(width/1570,height/1020);
    left = dpr*(width*eyeX - 1260*scale);
    top = dpr*(height*(mobile ? .474 : .438) - 455*scale);
    scale *= dpr;
    // Fade the edge of the illustration when the viewport is wider than the art.
    const edge = left + scale*1920;
    edgeShade = c.createLinearGradient(edge-185*scale,0,edge-9*scale,0);
    edgeShade.addColorStop(0,'#0000');
    edgeShade.addColorStop(1,'#000');
  }
  function frame(t, pointer, quiet = false) {
    c.setTransform(1,0,0,1,0,0);
    c.fillStyle = '#000';
    c.fillRect(0,0,canvas.width,canvas.height);
    if (quiet) {
      // One gentle entrance with a locked camera and no strobe or debris.
      c.setTransform(scale,0,0,scale,left,top);
      drawPortrait(c,Math.min(t,2.3),true);
      c.resetTransform();
      c.fillStyle = edgeShade;
      c.fillRect(0,0,canvas.width,canvas.height);
      c.fillStyle = 'rgba(0,0,0,' + .9*(1-smooth(0,1.45,t)) + ')';
      c.fillRect(0,0,canvas.width,canvas.height);
      return;
    }
    const start = 1-smooth(0,1.2,t);
    const impact = smooth(1.13,1.25,t) * (1-smooth(1.25,2.35,t));
    const recoil = (1-phase(1.2,1.55,t)) * phase(1.14,1.2,t);
    const zoom = 1 + .57*start + .076*impact;
    c.setTransform(scale,0,0,scale,left,top);
    c.translate(1260+pointer.x*7,455+pointer.y*4);
    c.scale(zoom,zoom);
    c.translate(-1260+128*start+recoil*Math.sin(t*81)*8,-455+34*start);
    c.globalAlpha = .27 + .73*smooth(.02,.81,t);
    drawPortrait(c,t);
    c.globalAlpha = 1;
    c.save();
    c.resetTransform();
    c.fillStyle = edgeShade;
    c.fillRect(0,0,canvas.width,canvas.height);
    c.restore();
    cut(c,t);
    c.translate(pointer.x * 15,pointer.y * 10);
    if (t >= 1.19) drawShards(c, shards, t - 1.19);
    embers(c,bits,t);
  }
  resize();
  return { frame, resize };
}
