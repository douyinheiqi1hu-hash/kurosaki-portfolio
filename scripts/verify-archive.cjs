const { chromium } = require('C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert = require('node:assert/strict');
const base = process.env.BASE_URL || 'http://127.0.0.1:5173/';

(async () => {
  const browser = await chromium.launch({ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:true });
  try {
    for (const width of [1440,390]) {
      const page = await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
      const errors = [], requests = [];
      page.on('pageerror',e => errors.push(e.message));
      page.on('request',req => requests.push(req.url()));
      page.on('response',res => {if (res.status()>=400) errors.push(res.status()+' '+res.url());});
      page.setDefaultTimeout(5500);
      await page.goto(base);
      await page.locator('.hero-actions a[href="#videos"]').click();
      const cards = page.locator('.archive-card');
      assert.equal(await cards.count(),4);
      assert.ok(!requests.some(url => /gameplay|\.mp4/.test(url)));
      await page.locator('.more button').click();
      const links = await cards.locator('a').evaluateAll(nodes => nodes.map(n => n.href));
      assert.equal(new Set(links).size,24);
      assert.ok(links.every(url=>/^https:\/\/www\.douyin\.com\/video\/\d{19}$/.test(url)));
      await cards.locator('img').evaluateAll(nodes => Promise.all(nodes.map(i => { i.loading='eager'; return i.decode(); })));
      assert.equal(await cards.locator('img').evaluateAll(nodes => nodes.every(i=>i.naturalWidth===720)),true);
      assert.equal(await page.locator('.clip-link').count(),8);
      const clip = page.locator('.archive-card .clip-link').first();
      await clip.click();
      for (let i=0;i<8;i++) {
        await page.waitForFunction(() => {
          const video = document.querySelector('dialog[open] video');
          return video && video.readyState>=2 && !video.paused && video.currentTime>0 && video.duration>=14.9 && video.duration<15.3;
        });
        assert.equal(await page.locator('.preview a').getAttribute('href'),links[i]);
        if (i===0) await page.screenshot({path:'qa/clip-'+width+'.png'});
        if (i<7) await page.locator('.clip-nav button:last-child').click();
      }
      assert.ok(await page.locator('.clip-nav button:last-child').isDisabled());
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('video').count(),0);
      assert.equal(await page.evaluate(()=>document.body.style.overflow),'');
      await page.locator('.more button').click();
      assert.equal(await cards.count(),4);
      const search = page.getByRole('searchbox');
      await search.fill('沙二 A小');
      assert.equal(await cards.count(),2);
      await search.fill('de_mirage_xyz');
      assert.equal(await cards.count(),0);
      await page.locator('.empty button').click();
      await page.locator('.archive-tools button').click();
      assert.equal(await cards.first().locator('a').getAttribute('href'), links[23]);
      await page.locator('.archive-tabs button:last-child').click();
      const pickers=page.locator('.series-picker button');
      assert.equal(await pickers.count(),4);
      for(const [index,count] of [4,2,6,5].entries()){
        await pickers.nth(index).click();
        assert.equal(await page.locator('.episodes article').count(),count);
        const ids=await page.locator('.episodes .watch').evaluateAll(nodes=>nodes.map(n=>n.href));
        assert.ok(ids.every((v,i)=>links.includes(v) && (!i || v>ids[i-1])));
        if(index===0) {
          await page.locator('.series-picker img').evaluateAll(nodes => Promise.all(nodes.map(i=>{i.loading='eager';return i.decode();})));
          await page.screenshot({path:'qa/episodes-'+width+'.png'});
          await page.locator('.episodes .clip-link').first().click();
          assert.equal(await page.locator('.preview a').getAttribute('href'),links[4]);
          await page.locator('.preview-head button').click();
        }
      }
      await page.goto(base+'#videos');
      await page.waitForFunction(()=>Math.abs(document.querySelector('#videos').getBoundingClientRect().top-document.querySelector('.header').offsetHeight)<3);
      for(const w of [320,360,390,430,760,768,820,1024,1280,1920,2560]) {
        await page.setViewportSize({width:w,height:900});
        await page.waitForTimeout(100);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth), 'overflow at '+w);
      }
      assert.deepEqual(errors,[]);
      console.log('PASS',width, '24 URLs & covers, 8 clips and destinations, 4 series, search, sorting, #videos, no overflow');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
