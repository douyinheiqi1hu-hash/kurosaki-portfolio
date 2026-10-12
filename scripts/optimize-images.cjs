const sharp = require('C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const fs = require('node:fs');
const path = require('node:path');
const base = 'public/assets';
(async () => {
  const files = ['champion-heze','champion-lhasa','champion-shenzhen','champion-zibo','match'];
  const summary = [];
  for (const name of files) {
    for (const width of [480,960]) {
      const target = path.join(base,`${name}-${width}.webp`);
      await sharp(path.join(base,`${name}.jpg`)).resize({width,withoutEnlargement:true}).webp({quality:78,effort:5}).toFile(target);
      summary.push({file:path.basename(target),bytes:fs.statSync(target).size});
    }
  }
  // A lightweight full-length thumbnail; keep the original for the reader dialog.
  await sharp(path.join(base,'feedback.jpg')).resize({width:240}).webp({quality:74,effort:5}).toFile(path.join(base,'feedback-preview.webp'));
  await sharp('source-assets/gameplay-poster.jpg').resize({width:1440}).webp({quality:75,effort:5}).toFile(path.join(base,'gameplay-poster.webp'));
  for(const file of ['feedback-preview.webp','gameplay-poster.webp']) summary.push({file,bytes:fs.statSync(path.join(base,file)).size});
  fs.writeFileSync('qa/optimized-images.json',JSON.stringify(summary,null,2));console.log(summary);
})().catch(e=>{console.error(e);process.exit(1)});
