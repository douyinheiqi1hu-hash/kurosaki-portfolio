const { chromium } = require('C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  fs.mkdirSync('qa', { recursive: true });
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1277, height: 884 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto((process.env.BASE_URL || 'http://127.0.0.1:5173/') + '#coaching');
    const expected = [['常规复盘 + 跑图 + 总结指导', '150'], ['1 对 1 亲自教学', '150'], ['四节课套餐', '538'], ['八节课套餐', '988'], ['练枪专属定制 + 后续指导', '188']];
    assert.equal(await page.locator('.service-row').count(), 5);
    for (const [name, price] of expected) {
      const row = page.locator('.service-row').filter({ hasText: name });
      assert((await row.locator('.service-price').innerText()).includes(price));
      await row.getByRole('button').click();
      assert.equal(await page.locator('dialog h2').innerText(), name);
      assert((await page.locator('dialog').innerText()).includes('18678161572'));
      await page.keyboard.press('Escape');
    }
    assert((await page.locator('.trial-copy').innerText()).includes('满意后补 ¥140（合计 ¥150）'));
    await page.getByRole('button', { name: '咨询试听', exact: false }).click();
    assert.equal(await page.locator('dialog h2').innerText(), '¥10 内部课录像试听');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.price-card').count(), 3);
    for (const [index, quantity] of [10, 8, 8].entries()) {
      const plan = page.locator('.price-card').nth(index);
      const extras = plan.locator('.plan-extras');
      assert.equal(await extras.locator('strong').count(), index === 0 ? 1 : 0);
      assert.match(await extras.locator('.extras-highlight').innerText(), /神秘/);
      await extras.locator('summary').click();
      assert.equal(await extras.getByRole('listitem').count(), quantity);
      assert.match(await extras.locator('ol').innerText(), /AI 基础指导/);
      if (!index) {
        assert.match(await extras.innerText(), /4888/);
        assert.match(await extras.locator('ol').innerText(), /比赛指导/);
      }
      await extras.locator('summary').click();
    }
    assert.equal(await page.locator('.booking-step').count(), 6);
    await page.getByRole('button', { name: '添加微信，预约课程', exact: false }).click();
    assert.equal(await page.locator('dialog h2').innerText(), '课程预约');
    await page.keyboard.press('Escape');
    await page.locator('.basic-services').screenshot({ style: '.header,.skip{visibility:hidden!important}', path: 'qa/basic-services-desktop.png' });
    await page.locator('.booking-process').screenshot({ style: '.header,.skip{visibility:hidden!important}', path: 'qa/booking-desktop.png' });
    for (const width of [1277, 887, 390]) {
      await page.setViewportSize({ width, height: 884 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `Overflow at ${width}`);
    }
    await page.locator('.basic-services').screenshot({ style: '.header,.skip{visibility:hidden!important}', path: 'qa/basic-services-mobile.png' });
    await page.locator('.booking-process').screenshot({ style: '.header,.skip{visibility:hidden!important}', path: 'qa/booking-mobile.png' });

    // Exercise actual scroll-triggered reveals, including mobile and reduced-motion recovery.
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    for (const width of [1277, 390]) {
      await page.setViewportSize({ width, height: 884 });
      await page.goto((process.env.BASE_URL || 'http://127.0.0.1:5173/') + '#coaching');
      await page.waitForTimeout(1000);
      for (const selector of ['.service-row', '.booking-step']) {
        for (const card of await page.locator(selector).all()) {
          await card.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
          await page.waitForTimeout(1600);
          const text = card.locator(selector === '.service-row' ? '.service-price-reveal' : 'h4');
          assert(await text.evaluate(el => getComputedStyle(el).transform === 'none' && getComputedStyle(el).visibility !== 'hidden'), `${selector} did not reveal at ${width}`);
        }
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await page.locator('.service-price-reveal').first().evaluate(el => getComputedStyle(el).transform), 'none');
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ result: 'PASS', checks: ['five services and correct contact context', 'recorded trial and 140 yuan top-up', 'existing three plans retained', 'six visible booking steps', '1277/887/390 layouts', 'desktop/mobile scroll reveals', 'reduced-motion cleanup', 'no page errors'] }, null, 2));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
