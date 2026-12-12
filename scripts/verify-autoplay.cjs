const { chromium } = require('C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert = require('node:assert/strict');
const base = process.env.BASE_URL || 'http://127.0.0.1:5173/';

// Inspect the first completed canvas frame, even on cached reloads where
// waiting for page.goto() first would miss the start of the entrance.
function observeEntrance() {
  const thumb = document.createElement('canvas');
  thumb.width = 80;
  thumb.height = 45;
  const ctx = thumb.getContext('2d', { willReadFrequently:true });
  window.brightness = () => {
    ctx.drawImage(document.querySelector('#home canvas'),0,0,80,45);
    const data = ctx.getImageData(0,0,80,45).data;
    let peak = 0;
    for (let i=0;i<data.length;i+=4) peak = Math.max(peak,data[i]);
    return peak;
  };
  window.opening = null;
  window.framesPainted = 0;
  const fill = CanvasRenderingContext2D.prototype.fillRect;
  CanvasRenderingContext2D.prototype.fillRect = function(...args) {
    if (this.canvas.matches('#home canvas') && this.fillStyle === '#000000') {
      window.framesPainted++;
      if (window.opening === null) queueMicrotask(() => { window.opening = window.brightness(); });
    }
    return fill.apply(this,args);
  };
}

(async () => {
  const browser = await chromium.launch({ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:true });
  try {
    for (const reducedMotion of ['no-preference','reduce']) {
      const quiet = reducedMotion === 'reduce';
      const page = await browser.newPage({ reducedMotion, viewport:{width:quiet?390:1280,height:840} });
      page.setDefaultTimeout(12000);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(observeEntrance);
      const checkReveal = async label => {
        await page.waitForFunction(() => window.opening !== null && window.brightness() > 200);
        const start = await page.evaluate(() => window.opening);
        assert(start>0 && start<155, label+' must start dim, got '+start);
      };
      const checkStopped = async () => {
        await page.getByRole('button',{name:'继续背景动画'}).waitFor();
        const count = await page.evaluate(() => window.framesPainted);
        await page.waitForTimeout(300);
        assert.equal(await page.evaluate(() => window.framesPainted), count, 'Paused scene kept drawing');
      };
      await page.goto(base);
      await checkReveal('first visit');
      if (quiet) await checkStopped();
      await page.reload();
      await checkReveal('reload');
      if (quiet) await checkStopped();
      else {
        await page.goto(base+'?entry=videos#videos');
        await page.waitForFunction(() => Math.abs(document.querySelector('#videos').getBoundingClientRect().top - document.querySelector('.header').offsetHeight) < 4);
        await page.evaluate(() => { window.opening = null; location.hash = 'home'; });
        await checkReveal('return to home');
        const restore = () => page.evaluate(() => {
          window.opening = null;
          window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted:true }));
        });
        await restore();
        await checkReveal('cached restoration');
        await page.getByRole('button',{name:'暂停背景动画'}).click();
        await restore();
        await checkStopped();
        assert.equal(await page.evaluate(() => window.opening), null, 'Manual pause lost on restoration');
      }
      assert.deepEqual(errors,[]);
      await page.close();
      console.log('PASS autoplay:', reducedMotion);
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
