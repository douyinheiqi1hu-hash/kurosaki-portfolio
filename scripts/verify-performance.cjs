const { chromium } = require('C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true });
  try {
    const page = await browser.newPage({viewport:{width:1440,height:1000}});
    const urls=[]; const errors=[];
    page.on('request',r=>urls.push(r.url())); page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:5173/');
    await page.waitForFunction(()=>{const v=document.querySelector('video');return !v.paused&&v.currentTime>1});
    assert((await page.locator('video').evaluate(v=>v.currentSrc)).endsWith('gameplay-desktop.mp4'));
    assert(!urls.some(u=>u.endsWith('feedback.jpg')));
    assert.equal(await page.locator('canvas').count(),0);
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('.opening')).display==='none');
    const cdp = await page.context().newCDPSession(page);
    const listeners = async () => (await cdp.send('Runtime.evaluate',{expression:'Object.fromEntries(Object.entries(getEventListeners(window)).map(([k,v])=>[k,v.length]))',includeCommandLineAPI:true,returnByValue:true})).result.value;
    const beforeListeners = await listeners();
    await page.evaluate(()=>window.scrollTo({top:document.querySelector('#coaching').offsetTop,behavior:'instant'}));
    await page.waitForFunction(()=>document.querySelector('video').paused);
    const stopped=await page.locator('video').evaluate(v=>v.currentTime);
    await page.waitForTimeout(400);
    assert(Math.abs(await page.locator('video').evaluate(v=>v.currentTime)-stopped)<.1);
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await page.waitForFunction(()=>!document.querySelector('video').paused);
    await page.getByRole('button',{name:'暂停背景视频'}).click();
    await page.evaluate(()=>{window.scrollTo({top:1800,behavior:'instant'})});await page.waitForTimeout(200);
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(200);
    assert(await page.locator('video').evaluate(v=>v.paused),'Manual pause must survive a scroll round trip');
    await page.getByRole('button',{name:'播放背景视频'}).click();await page.waitForFunction(()=>!document.querySelector('video').paused);
    // Simulate the Page Visibility API event in headless Chrome.
    await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))});
    await page.waitForFunction(()=>document.querySelector('video').paused);
    await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});
    await page.waitForFunction(()=>!document.querySelector('video').paused);
    await page.getByRole('link',{name:'精选成果',exact:true}).click();
    await page.locator('.project-glow').first().scrollIntoViewIfNeeded();await page.waitForTimeout(1800);
    assert(!urls.some(u=>u.endsWith('feedback.jpg')),'Full feedback loaded before opening dialog');
    const getTriggers = () => page.evaluate(async()=>{const source=await(await fetch('/src/usePortfolioMotion.js')).text();const modulePath=source.match(/from ["']([^"']*gsap_ScrollTrigger[^"']*)/)[1];const {ScrollTrigger}=await import(modulePath);return ScrollTrigger.getAll().length});
    const counts=[];
    for(let i=0;i<4;i++){
      await page.getByRole('button',{name:'教学成果',exact:true}).click();await page.waitForTimeout(200);
      await page.getByRole('button',{name:'全部08',exact:true}).click();await page.waitForTimeout(2000);
      counts.push(await getTriggers());
    }
    assert(counts[0]>0,'Must inspect the active ScrollTrigger module');
    assert(counts.slice(1).every(n=>n<=counts[0]),'ScrollTriggers accumulate');
    const afterListeners=await listeners();
    assert.deepEqual(afterListeners,beforeListeners,'Window listeners accumulate');
    await page.locator('.feedback-card').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    await page.locator('.feedback-card').click();await page.waitForFunction(()=>{const i=document.querySelector('dialog img');return i?.complete&&i.naturalWidth>0});
    assert(urls.some(u=>u.endsWith('feedback.jpg')));
    await page.keyboard.press('Escape');
    const mobile=await browser.newPage({viewport:{width:390,height:844}});
    const mobileRequests=[];mobile.on('request',r=>mobileRequests.push(r.url()));
    await mobile.goto('http://127.0.0.1:5173/');await mobile.waitForFunction(()=>!document.querySelector('video').paused&&document.querySelector('video').currentTime>.5);
    assert((await mobile.locator('video').evaluate(v=>v.currentSrc)).endsWith('gameplay-mobile.mp4'));
    assert(!mobileRequests.some(u=>u.endsWith('gameplay-desktop.mp4')));
    assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({result:'PASS',triggerCounts:counts,windowListeners:afterListeners,checks:['desktop/mobile select one video','autoplay','offscreen pause and return resume','manual pause retained','simulated background tab pause/resume','full feedback fetched on demand','filter cleanup','no WebGL canvas','mobile overflow']},null,2));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
