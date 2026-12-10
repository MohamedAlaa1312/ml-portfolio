const puppeteer = require('puppeteer-core');
const fs = require('fs');
(async () => {
  const port = process.argv[2] || '3047';
  const out = [];
  for (const [w,h,label] of [[1440,900,'1440'],[390,844,'390']]) {
    const browser = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
    const page = await browser.newPage();
    await page.setViewport({width:w,height:h,deviceScaleFactor:1});
    // skip the intro overlay by pre-setting its seen flag if it exists
    await page.goto(`http://127.0.0.1:${port}/`, {waitUntil:'networkidle2', timeout:60000});
    await new Promise(r=>setTimeout(r,900));
    await page.screenshot({path:`/downloads/badge-${label}-t1.png`});
    await new Promise(r=>setTimeout(r,2200));
    await page.screenshot({path:`/downloads/badge-${label}-t3.png`});
    await new Promise(r=>setTimeout(r,7000));
    const probe = await page.evaluate(() => {
      const card = document.querySelector('[data-mono-card]');
      const strap = card && card.parentElement ? card.parentElement.querySelector('div[aria-hidden="true"]') : null;
      const slot = card ? card.querySelector('span.block') : null;
      const r = el => el ? el.getBoundingClientRect() : null;
      const cr = r(card), sr = r(strap), slr = r(slot);
      return {
        cardTransform: card ? card.style.transform : null,
        strapTransform: strap ? strap.style.transform : null,
        cardTop: cr && Math.round(cr.top),
        cardCenterX: cr && Math.round(cr.left + cr.width/2),
        strapCenterX: sr && Math.round(sr.left + sr.width/2),
        strapBottom: sr && Math.round(sr.bottom),
        slotTop: slr && Math.round(slr.top),
        slotBottom: slr && Math.round(slr.bottom),
        slotCenterX: slr && Math.round(slr.left + slr.width/2),
        sheen: card && card.style.getPropertyValue('--sheen'),
        tilt: card && card.style.getPropertyValue('--tilt'),
      };
    });
    await page.screenshot({path:`/downloads/badge-${label}-rest.png`});
    out.push({label, probe});
    await browser.close();
  }
  console.log(JSON.stringify(out,null,1));
})();
