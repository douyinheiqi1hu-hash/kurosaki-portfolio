const {chromium}=require('C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs');
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:5173/';
(async()=>{
 fs.mkdirSync('qa',{recursive:true});
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 const context=await browser.newContext({viewport:{width:1440,height:1000},permissions:['clipboard-read','clipboard-write'],reducedMotion:'reduce'});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 await page.goto(baseURL);await page.waitForSelector('.project-card');await page.evaluate(()=>document.fonts.ready);
 const checkPortrait = async () => {
   await page.waitForFunction(() => document.querySelector('#home .stage canvas')?.style.opacity === '1');
   if (await page.locator('#home video, .opening').count()) throw Error('Legacy opening found');
   if (!await page.getByRole('button',{name:'继续背景动画'}).isVisible()) throw Error('Reduced motion ignored');
   const portrait = await page.locator('#home .stage').evaluate(async stage => {
     const url = getComputedStyle(stage).backgroundImage.match(/url\(["']?([^"')]+)/)?.[1];
     const image = new Image();
     image.src = url;
     await image.decode();
     const canvas = stage.querySelector('canvas');
     return {url, width:canvas.width, height:canvas.height, original:image.naturalWidth};
   });
   if (!portrait.url.endsWith('/assets/focus.webp') || !portrait.original || !portrait.width || !portrait.height) throw Error('Missing portrait fallback');
   return portrait;
 };
 const desktop = await checkPortrait();
 await page.locator('#home').screenshot({path:'qa/hero-portrait.png'});
 await page.evaluate(async()=>{await Promise.all([...document.images].map(async i=>{i.loading='eager';await i.decode()}))});
 await page.screenshot({path:'qa/desktop.png',fullPage:true});
 if(await page.locator('.project-card').count()!==8)throw Error('Expected eight projects');
 await page.getByRole('button',{name:'赛事荣誉',exact:true}).click();if(await page.locator('.project-card').count()!==6)throw Error('Honor filter failed');
 await page.locator('.honor-0').click();
 for (const [name, file] of [['对阵 Never Quit','extremesland-never-quit-1280.webp'],['对阵 XT esports','extremesland-xt-esports-1280.webp']]) {
   await page.getByRole('button',{name,exact:true}).click();
   await page.waitForFunction(file=>{const img=document.querySelector('dialog figure img');return img?.src.endsWith(file)&&img.complete&&img.naturalWidth===1280},file);
 }
 await page.keyboard.press('Escape');
 await page.locator('.honor-1').click();
 await page.waitForFunction(()=>document.querySelector('dialog img')?.naturalWidth===1440);
 await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'比赛记录',exact:true}).click();await page.locator('.teaching-card').click();await page.waitForSelector('dialog[open]');if(!(await page.locator('dialog').innerText()).includes('战胜魔法披风'))throw Error('Match correction missing');if((await page.locator('dialog').innerText()).includes('金 S'))throw Error('Unrelated coaching claim');await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'教学成果',exact:true}).click();if(await page.locator('.project-card').count()!==1)throw Error('Teaching filter failed');
 await page.locator('.feedback-card').click();await page.waitForSelector('dialog[open]');await page.waitForFunction(()=>{const i=document.querySelector('dialog img');return i?.complete&&i.naturalWidth>0});await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'全部08',exact:true}).click();await page.locator('.honor-0').click();await page.waitForSelector('dialog[open]');await page.getByRole('button',{name:'关闭弹窗'}).click();
 await page.getByRole('button',{name:'添加微信，开始交流'}).click();await page.waitForSelector('dialog[open]');await page.getByRole('button',{name:'复制微信号',exact:false}).click();if(await page.evaluate(()=>navigator.clipboard.readText())!=='18678161572')throw Error('Copy failed');await page.keyboard.press('Escape');
 if(await page.locator('.price-card').count()!==3)throw Error('Missing courses');
 for(const [i,price] of ['1388','1888','2888'].entries()){if(!(await page.locator('.price').nth(i).innerText()).includes(price))throw Error('Wrong price');await page.locator('.price-card').nth(i).getByRole('button').click();await page.waitForSelector('dialog[open]');if(!(await page.locator('dialog h2').innerText()).includes(await page.locator('.price-card h3').nth(i).innerText()))throw Error('Wrong course context');await page.keyboard.press('Escape')}
 await page.locator('#coaching').screenshot({path:'qa/pricing.png'});
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Desktop overflow');
 await page.setViewportSize({width:390,height:844});await page.goto(baseURL);
 const mobile = await checkPortrait();
 await page.evaluate(async()=>{await Promise.all([...document.images].map(async i=>{i.loading='eager';await i.decode()}))});await page.screenshot({path:'qa/mobile.png',fullPage:true});
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Mobile overflow');
 await page.getByRole('button',{name:'切换导航'}).click();await page.getByRole('link',{name:'关于我',exact:true}).click();if(await page.locator('.menu-toggle').getAttribute('aria-expanded')!=='false')throw Error('Menu did not close');
 if(errors.length)throw Error(errors.join('\n'));
 console.log(JSON.stringify({result:'PASS',checks:['8 project cards','category filters','image modals','Escape dismissal','WeChat clipboard','portrait canvas and WebP fallback','desktop and mobile overflow','mobile navigation'],desktop,mobile},null,2));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
