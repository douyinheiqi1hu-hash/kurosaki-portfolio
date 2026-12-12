// Registration space is the original 1920 × 1080 illustration. These Béziers
// define rigid cels, their contact points and the two reflective lens surfaces.
const arm = new Path2D(`M724 1083 Q736 958 825 898 Q838 809 871 796 L901 782
 L932 716 L967 714 L998 578 Q1000 571 1013 562 L1062 500 L1112 450 Q1128 439 1130 458
 Q1144 441 1154 456 Q1166 469 1133 494 L1089 526 L1067 552 L1100 539 Q1122 532 1134 558
 Q1166 534 1171 564 L1150 597 Q1162 638 1138 628 Q1137 669 1115 656 L1050 751
 Q1085 769 1054 824 L1038 854 Q1061 879 1040 914 L1024 1083 Z`);
const head = new Path2D(`M1014 250 Q1048 272 1135 169 L1056 213 Q1105 156 1188 128
 Q1173 75 1192 46 Q1206 88 1324 76 Q1291 50 1291 11 Q1316 53 1440 81 Q1421 44 1434 8
 C1440 49 1512 54 1520 105 L1524 74 Q1561 113 1549 150 Q1596 142 1635 141
 L1604 176 Q1658 234 1698 244 Q1684 253 1654 261 Q1674 314 1707 327
 Q1689 335 1666 333 Q1668 366 1686 383 Q1668 384 1637 377 L1641 420 L1600 407
 L1572 501 L1561 529 L1498 531 L1392 668 L1360 620
 Q1280 649 1275 632 L1253 603 Q1239 599 1234 578 L1220 560 L1180 539 L1192 523
 L1178 524 L1155 479 L1153 441 L1126 438 L1109 451 L1086 392 L1071 407 L1070 370
 L1054 384 L1059 331 L1026 379 Q1030 332 1064 282 Q1039 282 1014 250Z`);
const glass = new Path2D('M1214 451 L1302 410 Q1307 408 1308 414 L1317 465 Q1317 468 1313 470 L1244 501 Q1240 503 1237 499 Z M1167 474 L1180 467 L1197 509 L1185 517Z');
const iris = new Path2D('M1238 455 Q1267 438 1301 423 Q1290 464 1260 474 Z');
const clip01 = v => Math.max(0, Math.min(1, v));
export const phase = (a, b, t) => clip01((t - a) / (b - a));
export function smooth(a, b, t) {
  const v = phase(a, b, t);
  return v * v * (3 - 2 * v);
}
const peak = (a, b, c, v) => smooth(a, b, v) * (1 - smooth(b, c, v));

function cel(image, path, x, y, w, h, grade) {
  const bitmap = document.createElement('canvas');
  bitmap.width = w;
  bitmap.height = h;
  const ctx = bitmap.getContext('2d');
  ctx.translate(-x, -y);
  if (path) ctx.clip(path);
  ctx.filter = grade;
  ctx.drawImage(image, 0, 0);
  return { bitmap, x, y, draw(c) { c.drawImage(bitmap, x, y); } };
}

function bloom(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, '#ff530000');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2*r, 2*r);
}

function lensLight(c, time, idle) {
  const strike = peak(1.01, 1.27, 1.68, time);
  const shine = peak(1.14, 1.36, 1.84, time);
  const breathe = Math.sin(idle * 1.35);
  c.save();
  c.globalCompositeOperation = 'lighter';
  bloom(c, 1259, 453, 66, '#ff55002a');
  c.save();
  c.clip(iris);
  bloom(c, 1267, 471, 24, '#ff7a1fa6');
  c.restore();
  c.save();
  c.clip(glass);
  const x = time < 2 ? 1065 + 369 * phase(1, 1.83, time) : 1217 + 11 * breathe;
  const grad = c.createLinearGradient(x-65, 475, x+65, 505);
  for (const [p,color] of [[0,'#ff560000'],[.32,'#ff890058'],[.45,'#fff5bfed'],[.55,'#ffeabbfa'],[.56,'#ebad6555'],[.65,'#ffa23a46'],[.68,'#ffe4b88c'],[1,'#ff651000']]) grad.addColorStop(p,color);
  c.globalAlpha = time < 2 ? shine : .14 * smooth(2, 3, time);
  c.fillStyle = grad;
  c.fillRect(1150,395,190,140);
  c.restore();
  const blink = peak(.08,.32,.78,time) + peak(1.11,1.25,1.65,time);
  if (blink > 0) {
    c.globalAlpha = blink;
    bloom(c, 1260, 450, 200, '#ff5400aa');
  }
  if (strike > 0) {
    c.globalAlpha = strike;
    c.translate(1198, 460);
    bloom(c, 0, 0, 92, '#ffae46ff');
    c.rotate(-.41);
    c.scale(.3+.7*strike, .3+.7*strike);
    for (const w of [580,78]) {
      c.fillStyle = '#fff8d9';
      c.beginPath();
      c.moveTo(-w,0); c.lineTo(0,-4); c.lineTo(w,0); c.lineTo(0,4);
      c.fill();
      c.rotate(Math.PI/2);
    }
  }
  c.restore();
}

export function makePortrait(image) {
  // Bake color and masks once. Drawing the moving planes never reads pixels.
  const character = 'brightness(1.48) saturate(1.04)';
  const back = cel(image, null, 0, 0, 1920, 1080, 'brightness(1.12)');
  const body = cel(image, null, 0, 0, 1920, 1080, character);
  const face = cel(image, head, 1000, 0, 730, 680, character);
  const hand = cel(image, arm, 720, 430, 460, 650, character);
  // The brush pass is revealed independently of the character.
  const bg = back.bitmap.getContext('2d');
  bg.fillStyle = '#000';
  bg.strokeStyle = '#000';
  bg.lineWidth = 2;
  bg.fill(head); bg.stroke(head);
  bg.lineWidth = 10;
  bg.fill(arm); bg.stroke(arm);
  bg.fill(new Path2D('M878 1080 L1060 877 L1160 747 L1360 615 L1460 532 L1700 487 L1919 514 L1920 1080Z'));
  const coat = body.bitmap.getContext('2d');
  coat.globalCompositeOperation = 'destination-in';
  coat.fill(new Path2D('M937 1080 L1075 872 L1150 765 L1222 726 L1222 686 L1316 642 L1383 648 L1390 582 L1557 451 L1576 530 Q1791 466 1797 547 L1821 609 L1867 650 L1920 817 L1920 1080Z'));
  coat.globalCompositeOperation = 'destination-out';
  coat.fill(arm);
  return (c, t, quiet = false) => {
    const idle = Math.max(0,t - 2.6);
    const breath = Math.sin(idle*1.18);
    const wind = quiet ? 0 : 1 - smooth(.1, 1.28, t);
    const hit = quiet ? 0 : peak(1,1.23,1.66,t);
    const drift = Math.sin(idle*.78);
    // Ink cuts diagonally across the frame, then the rim light lifts.
    c.save();
    const cut = quiet ? 2120 : -1350 + smooth(.23, 1.24, t) * 3470;
    c.beginPath();
    c.moveTo(-1000,0); c.lineTo(cut,0); c.lineTo(cut+960,1100); c.lineTo(-1000,1100);
    c.clip();
    c.globalAlpha = .75 + .2 * hit;
    c.translate(-10*wind - drift*2, 0);
    back.draw(c);
    c.restore();
    c.save();
    c.translate(0, breath*3);
    body.draw(c);
    // Nod at the neck. Rotate the arm from the elbow to meet the bridge.
    c.save();
    c.translate(1456,591);
    c.rotate(-.126 * wind + .012 * hit + .005 * drift);
    c.translate(-1456, -591);
    face.draw(c);
    lensLight(c,quiet ? 3 : t,idle);
    c.restore();
    const lift = quiet ? .14*(1-smooth(.32,1.75,t)) : 1 - smooth(.45,1.16,t);
    c.translate(912,1024);
    c.rotate(-.39*lift + .021*hit + .002*drift);
    c.translate(-912 - 48*lift, -1024 + 155*lift - 5*hit);
    hand.draw(c);
    c.restore();
  };
}
