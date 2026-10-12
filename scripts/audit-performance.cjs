const { chromium } = require('C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs = require('node:fs');
const label = process.argv[2] || 'current';
(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const results = [];
  try {
    for (const [name, width, height] of [['desktop',1440,1000], ['mobile',390,844]]) {
      const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'no-preference' });
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);
      await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 80, downloadThroughput: 1250000, uploadThroughput: 625000 });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await cdp.send('Performance.enable');
      let bytes = 0; const requests = [];
      cdp.on('Network.dataReceived', e => { bytes += e.dataLength; });
      cdp.on('Network.requestWillBeSent', e => requests.push(e.request.url.replace('http://127.0.0.1:4173','')));
      await page.addInitScript(() => {
        window.audit = { lcp: 0, cls: 0, longTasks: [], videoFirstPlay: 0 };
        new PerformanceObserver(l => { for (const e of l.getEntries()) window.audit.lcp = e.startTime; }).observe({ type:'largest-contentful-paint', buffered:true });
        new PerformanceObserver(l => { for (const e of l.getEntries()) if(!e.hadRecentInput) window.audit.cls += e.value; }).observe({ type:'layout-shift', buffered:true });
        new PerformanceObserver(l => { for (const e of l.getEntries()) window.audit.longTasks.push(e.duration); }).observe({ type:'longtask', buffered:true });
        document.addEventListener('playing', e => { if(e.target.tagName === 'VIDEO' && !window.audit.videoFirstPlay) window.audit.videoFirstPlay = performance.now(); },true);
      });
      await page.goto('http://127.0.0.1:4173/', { waitUntil:'domcontentloaded' });
      await page.waitForTimeout(8000);
      const entry = await page.evaluate(() => ({ ...window.audit, paints: performance.getEntriesByType('paint').map(e => ({name:e.name,startTime:e.startTime})), canvasCount: document.querySelectorAll('canvas').length, video: { src:document.querySelector('video').currentSrc, width:document.querySelector('video').videoWidth, height:document.querySelector('video').videoHeight, paused:document.querySelector('video').paused } }));
      entry.bytesAt8s = bytes; entry.initialRequests = [...new Set(requests)];
      await page.evaluate(() => window.scrollTo({ top:document.querySelector('#coaching').offsetTop, behavior:'instant' }));
      await page.waitForTimeout(2500);
      entry.videoPausedOffscreen = await page.locator('video').evaluate(v => v.paused);
      const a = (await cdp.send('Performance.getMetrics')).metrics;
      await page.waitForTimeout(1500);
      const b = (await cdp.send('Performance.getMetrics')).metrics;
      const metric = (list,key) => list.find(m=>m.name === key)?.value || 0;
      entry.idleScriptMsOver1500ms = Math.round((metric(b,'ScriptDuration') - metric(a,'ScriptDuration')) * 1000);
      results.push({ name, ...entry });
      await context.close();
    }
    fs.mkdirSync('qa',{recursive:true});fs.writeFileSync(`qa/performance-${label}.json`,JSON.stringify({ conditions:'Production preview; fresh cache; 10 Mbps / 80ms RTT; CPU x4; 8 seconds after DOMContentLoaded. Local synthetic observations, not field Core Web Vitals.',results },null,2));
    console.log(JSON.stringify(results,null,2));
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exit(1)});
