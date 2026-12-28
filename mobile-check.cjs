const {chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 for(const [width,height] of [[320,568],[360,640],[360,800],[393,873],[412,915],[432,960],[800,360],[640,320],[360,720]]){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Mobile Safari/537.36'});
 page.on('pageerror',e=>console.log('ERROR',e.message));
 await page.route('https://telegram.org/**',r=>r.fulfill({contentType:'text/javascript',body:'window.Telegram={WebApp:{initData:"test",viewportStableHeight:innerHeight,ready(){},expand(){},onEvent(){}}}'}));
 const slow=height===720;
 if(slow){
  const client=await page.context().newCDPSession(page);
  await client.send('Emulation.setCPUThrottlingRate',{rate:4});
  await client.send('Network.enable');
  await client.send('Network.emulateNetworkConditions',{offline:false,latency:120,downloadThroughput:200000,uploadThroughput:100000});
  await page.addInitScript(()=>{Object.defineProperty(navigator,'deviceMemory',{value:2});document.addEventListener('DOMContentLoaded',()=>{document.documentElement.style.cssText='--tg-viewport-stable-height:720px;--tg-safe-area-inset-top:24px;--tg-content-safe-area-inset-top:32px;--tg-safe-area-inset-bottom:24px'})})
 }
 await page.goto('http://127.0.0.1:8091/'+(width==360?'#tgWebAppPlatform=android':''));
 await page.waitForSelector('#lake.ready');
 await page.waitForFunction(()=>document.fonts.check('16px Manrope')&&document.fonts.size===2,null,{timeout:15000});
 await page.evaluate(async()=>{await document.fonts.ready;await document.querySelector('.kumi img').decode()});
 const output=await page.evaluate(()=>{
 const problems=[];
 function check(n){
 for(const e of document.querySelectorAll('main,main button,main select,main input,main h1,main h2,main nav,main .glass,footer')){
 const b=e.getBoundingClientRect();if(b.width&&(b.left< -1||b.right>innerWidth+1||e.scrollWidth>e.clientWidth+2&&e.tagName!=='SELECT'&&!e.classList.contains('kumi')))problems.push([n,e.tagName,e.className,Math.round(b.width),e.scrollWidth]);
 }}
 check('home');let maxBottom=0;for(let i=0;i<12;i++){document.querySelector('.kumi').click();check('greet');maxBottom=Math.max(maxBottom,Math.ceil(document.querySelector('nav').getBoundingClientRect().bottom))};
 const bottom=Math.ceil(document.querySelector('nav').getBoundingClientRect().bottom);
 const cta=Math.ceil(document.querySelector('.cta').getBoundingClientRect().bottom);
 const loadBytes=performance.getEntriesByType('resource').reduce((s,r)=>s+r.encodedBodySize,0);
 render(1);pickSector(2);refine('Беспокойство');check(1);
 render(2);setZone('Ноги');choose('Ватность');check(2);render(3);check(3);render(4);check(4);
 entries=[{...draft,id:1,day:today(),time:'10:00'}];
 for(let i of [5,6,7,8,9]){render(i);check(i)}
 render(6);switchDiary(1);check('weather');render(0);
 return {bottom,cta,maxBottom,loadBytes,problems:problems.slice(0,8),fcp:Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime),art:Math.round(Math.max(...performance.getEntriesByType("resource").filter(e=>/jpg|png/.test(e.name)).map(e=>e.responseEnd)))}
 });
 await page.tap('.home .cta');await page.waitForSelector('.wheel',{timeout:4000});
 console.log('CHECK',width,height,JSON.stringify(output));if(output.problems.length||output.bottom>height)process.exitCode=1;await page.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
