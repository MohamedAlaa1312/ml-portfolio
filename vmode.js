const puppeteer=require('puppeteer-core');
(async()=>{
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
const B='http://localhost:3046';
async function shot(path,w,h,mode,name){
  const p=await b.newPage(); await p.setViewport({width:Number(w),height:Number(h)});
  await p.goto(B+'/',{waitUntil:'domcontentloaded',timeout:40000});
  await p.evaluate((m)=>{localStorage.setItem('site-mode',m);}, mode);
  await p.goto(B+path,{waitUntil:'networkidle2',timeout:40000});
  await new Promise(r=>setTimeout(r,1200));
  const info=await p.evaluate(()=>({mode:document.documentElement.getAttribute('data-mode'),bg:getComputedStyle(document.body).backgroundColor,ink:getComputedStyle(document.body).color}));
  console.log(name,JSON.stringify(info));
  await p.screenshot({path:`/downloads/mode-${name}.png`}); await p.close();
}
await shot('/','1440','900','dark','home-dark-1440');
await shot('/','1440','900','light','home-light-1440');
await shot('/nope','1440','900','light','404-light-1440');
await shot('/nope','390','844','dark','404-dark-390');
await b.close();})();
