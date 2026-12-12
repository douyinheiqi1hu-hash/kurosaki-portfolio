const { chromium } = require('C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert = require('node:assert/strict');
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:5173/';

// Count real repaints of the visible scene, excluding helper canvases and
// unrelated GSAP animation frames. No test hooks are shipped to the browser.
async function watchPortrait(page) {
  await page.addInitScript(() => {
    window.portraitFrames = 0;
    const fill = CanvasRenderingContext2D.prototype.fillRect;
    CanvasRenderingContext2D.prototype.fillRect = function(x, y, w, h) {
      if (!x && !y && w === this.canvas.width && h === this.canvas.height &&
          this.canvas.matches?.('#home .stage canvas')) window.portraitFrames++;
      return fill.apply(this, arguments);
    };
  });
}

async function checkHero(page, urls) {
  await page.waitForFunction(() => window.portraitFrames > 8);
  assert.equal(await page.locator('#home .stage canvas').count(), 1);
  assert.equal(await page.locator('.opening, #home video').count(), 0);
  assert.equal(urls.filter(u => u.endsWith('/assets/focus.webp')).length, 1, 'Expected one shared portrait request');
  assert(!urls.some(u => u.includes('/assets/gameplay-')), 'Legacy gameplay requested');
  const [w, h] = await page.locator('#home .stage canvas').evaluate(c => [c.width, c.height]);
  assert(w > 0 && w <= 2160 && h > 0 && h <= 1440, 'Canvas backing size must be capped');
}
(async () => {
  const browser = await chromium.launch({ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true });
  try {
    const page = await browser.newPage({viewport:{width:1440,height:1000}});
    const urls=[]; const errors=[];
    page.on('request',r=>urls.push(r.url())); page.on('pageerror',e=>errors.push(e.message));
    await watchPortrait(page);
    await page.goto(baseURL);
    await checkHero(page, urls);
    assert(!urls.some(u=>u.endsWith('feedback.jpg')));
    const frames = () => page.evaluate(() => window.portraitFrames);
    const assertStopped = async reason => {
      await page.waitForTimeout(180); // allow IntersectionObserver to settle
      const stopped = await frames();
      await page.waitForTimeout(400);
      assert.equal(await frames(), stopped, reason);
    };
    const assertRunning = async () => page.waitForFunction(
      n => window.portraitFrames > n + 4, await frames(), { timeout: 5000 }
    );
    const cdp = await page.context().newCDPSession(page);
    const listeners = async () => (await cdp.send('Runtime.evaluate',{expression:'Object.fromEntries(Object.entries(getEventListeners(window)).map(([k,v])=>[k,v.length]))',includeCommandLineAPI:true,returnByValue:true})).result.value;
    const beforeListeners = await listeners();
    await page.evaluate(()=>window.scrollTo({top:document.querySelector('#coaching').offsetTop,behavior:'instant'}));
    await assertStopped('Offscreen portrait must stop repainting');
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await assertRunning();
    await page.getByRole('button',{name:'暂停背景动画'}).click();
    await page.evaluate(()=>{window.scrollTo({top:1800,behavior:'instant'})});await page.waitForTimeout(200);
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(200);
    await assertStopped('Manual pause must survive a scroll round trip');
    await page.getByRole('button',{name:'继续背景动画'}).click();
    await assertRunning();
    // Simulate the Page Visibility API event in headless Chrome.
    await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))});
    await assertStopped('Hidden tab must suspend the scene');
    await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});
    await assertRunning();
    await page.getByRole('link',{name:'精选成果',exact:true}).click();
    await page.locator('.project-glow').first().scrollIntoViewIfNeeded();await page.waitForTimeout(1800);
    assert(!urls.some(u=>u.endsWith('feedback.jpg')),'Full feedback loaded before opening dialog');
    // Vite dev mode exposes the already loaded plugin as a separate module.
    // The production build bundles it privately, so only listeners are observable.
    const getTriggers = () => page.evaluate(async()=>{
      const scripts = performance.getEntriesByType('resource').map(entry => entry.name);
      const url = scripts.find(path => path.includes('gsap_ScrollTrigger'));
      if (!url && !scripts.some(path => path.includes('/@vite/client'))) return null;
      if (!url) throw Error('Missing active GSAP ScrollTrigger module');
      const { ScrollTrigger } = await import(url);
      return ScrollTrigger.getAll().length;
    });
    const counts=[];
    for(let i=0;i<4;i++){
      await page.getByRole('button',{name:'教学成果',exact:true}).click();await page.waitForTimeout(200);
      await page.getByRole('button',{name:'全部08',exact:true}).click();await page.waitForTimeout(2000);
      counts.push(await getTriggers());
    }
    if (counts[0] !== null) {
      assert(counts[0]>0,'Must inspect the active ScrollTrigger module');
      assert(counts.slice(1).every(n=>n!==null && n<=counts[0]),'ScrollTriggers accumulate');
    }
    const afterListeners=await listeners();
    assert.deepEqual(afterListeners,beforeListeners,'Window listeners accumulate');
    await page.locator('.feedback-card').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    await page.locator('.feedback-card').click();await page.waitForFunction(()=>{const i=document.querySelector('dialog img');return i?.complete&&i.naturalWidth>0});
    assert(urls.some(u=>u.endsWith('feedback.jpg')));
    await page.keyboard.press('Escape');
    const mobile=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:3});
    mobile.on('pageerror',e=>errors.push(e.message));
    const mobileRequests=[];mobile.on('request',r=>mobileRequests.push(r.url()));
    await watchPortrait(mobile);
    await mobile.goto(baseURL);
    await checkHero(mobile, mobileRequests);
    assert(await mobile.locator('.stage canvas').evaluate(c=>c.width<=2*c.clientWidth), 'High DPI scaling exceeded 2x');
    assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);

    const fallback = await browser.newPage({viewport:{width:390,height:844}});
    fallback.on('pageerror',e=>errors.push(e.message));
    await fallback.addInitScript(()=>{
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type) {
        return this.matches('#home .stage canvas') ? null : getContext.apply(this,arguments);
      };
    });
    await fallback.goto(baseURL);
    await fallback.waitForSelector('#home .stage');
    await fallback.waitForSelector('#home .transport',{state:'detached'});
    assert.equal(await fallback.locator('#home .stage canvas').evaluate(c=>getComputedStyle(c).opacity),'0');
    assert(await fallback.locator('#home .stage').evaluate(async el=>{
      const img = new Image();
      img.src = getComputedStyle(el).backgroundImage.match(/url\(["']?([^"')]+)/)?.[1];
      await img.decode();
      return img.naturalWidth>0 && img.src.endsWith('/assets/focus.webp');
    }), 'Portrait should still be visible without Canvas 2D');
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({result:'PASS',triggerCounts:counts[0]===null?'Unavailable in bundled build, use Vite dev server':counts,windowListeners:afterListeners,checks:['desktop/mobile preload one portrait','DPR cap','autoplay','offscreen pause and return resume','manual pause retained','simulated background tab pause/resume','full feedback fetched on demand','filter cleanup','no-canvas WebP fallback','mobile overflow']},null,2));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
