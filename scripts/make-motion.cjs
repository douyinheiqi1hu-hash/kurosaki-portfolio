const { chromium } = require('C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
 const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
 const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
 await page.setContent('<canvas width="1280" height="720"></canvas>');
 const data = await page.evaluate(async () => {
  const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
  const stream=canvas.captureStream(24), recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:1100000});
  const chunks=[];recorder.ondataavailable=e=>chunks.push(e.data);
  const ended=new Promise(r=>recorder.onstop=r);recorder.start();
  const start=performance.now();
  await new Promise(resolve=>{
   function frame(now){
    const t=(now-start)/1000,p=t/8*Math.PI*2;
    ctx.fillStyle='#111410';ctx.fillRect(0,0,1280,720);
    const g=ctx.createRadialGradient(860,330,0,860,330,650);g.addColorStop(0,'#35402b');g.addColorStop(1,'#111410');ctx.fillStyle=g;ctx.fillRect(0,0,1280,720);
    ctx.lineWidth=.6;ctx.strokeStyle='#b2c99118';ctx.beginPath();for(let x=0;x<1280;x+=50){ctx.moveTo(x,0);ctx.lineTo(x,720)}for(let y=0;y<720;y+=50){ctx.moveTo(0,y);ctx.lineTo(1280,y)}ctx.stroke();
    ctx.strokeStyle='#b2c99120';for(const radius of [120,220,320]){ctx.beginPath();ctx.arc(860,350,radius,0,Math.PI*2);ctx.stroke()}
    ctx.save();ctx.translate(860,350);ctx.rotate(p);const beam=ctx.createLinearGradient(0,0,320,0);beam.addColorStop(0,'#b2c99100');beam.addColorStop(1,'#b2c99138');ctx.strokeStyle=beam;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(320,0);ctx.stroke();ctx.restore();
    ctx.strokeStyle='#95aa7935';ctx.lineWidth=1;ctx.strokeRect(635,190,140,150);ctx.strokeRect(840,100,185,155);ctx.strokeRect(975,415,170,135);ctx.strokeRect(680,440,155,150);
    const points=[[520,600],[660,400],[880,400],[1030,270],[1140,270]];
    ctx.strokeStyle='#f3784355';ctx.setLineDash([5,10]);ctx.lineDashOffset=-t*15;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.setLineDash([]);
    points.forEach(([x,y],i)=>{ctx.fillStyle=i===2?'#f37843':'#b5c699';ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.fill();ctx.strokeStyle=`rgba(243,120,67,${.13+.08*Math.sin(p+i)})`;ctx.beginPath();ctx.arc(x,y,14+4*Math.sin(p+i),0,7);ctx.stroke()});
    ctx.fillStyle='#b4c69b55';ctx.font='10px monospace';ctx.fillText('A / CONTROL',845,90);ctx.fillText('B / EXECUTE',979,575);ctx.fillText('TACTICAL OVERVIEW',1020,665);
    if(t<8)requestAnimationFrame(frame);else resolve();
   }requestAnimationFrame(frame);
  });
  recorder.stop();await ended;stream.getTracks().forEach(t=>t.stop());
  const bytes=new Uint8Array(await new Blob(chunks).arrayBuffer());let s='';for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(s);
 });
 fs.writeFileSync(path.join(__dirname,'../public/assets/tactical.webm'),Buffer.from(data,'base64'));
 await browser.close();console.log('Created tactical.webm');
})().catch(e=>{console.error(e);process.exit(1)});
