const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: path.join(__dirname,'chromium'),
    args:['--no-sandbox','--disable-gpu','--hide-scrollbars','--font-render-hinting=none','--force-color-profile=srgb'] });
  const p = await b.newPage({ viewport:{width:794,height:1123}, deviceScaleFactor:3 });
  await p.goto('file://'+path.join(__dirname,'onesheet.html'), { waitUntil:'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(700);
  await p.pdf({ path: path.join(__dirname,'StudyAI-Executive-Summary-1page.pdf'), format:'A4', printBackground:true,
    margin:{top:0,right:0,bottom:0,left:0}, preferCSSPageSize:true });
  const rep = await p.evaluate(() => {
    const pg=document.querySelector('.page'); const pr=pg.getBoundingClientRect();
    const out=[];
    pg.querySelectorAll('*').forEach(el=>{const r=el.getBoundingClientRect();
      if(r.height>2 && (r.bottom>pr.bottom-1 || r.right>pr.right-1)) out.push((el.className||el.tagName)+' bottom '+Math.round(r.bottom-pr.bottom));});
    const foot=document.querySelector('.foot').getBoundingClientRect();
    let last=0; pg.querySelectorAll('.cols *').forEach(el=>{last=Math.max(last,el.getBoundingClientRect().bottom);});
    return {overflow:[...new Set(out)].slice(0,8), contentBottomPct:Math.round((last-pr.top)/pr.height*100), footTopPct:Math.round((foot.top-pr.top)/pr.height*100)};
  });
  console.log(JSON.stringify(rep));
  await b.close();
})();
