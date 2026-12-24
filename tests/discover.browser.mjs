// Run against built preview: BASE_URL=... STUDIO_BROWSER_DIR=... CHROME_PATH=... node tests/discover.browser.mjs
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdirSync} from 'node:fs';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.STUDIO_BROWSER_DIR?process.env.STUDIO_BROWSER_DIR+'/playwright-core':'playwright-core');
const base=process.env.BASE_URL||'http://127.0.0.1:4193';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const [width,height] of [[1440,900],[390,844],[320,740]]){
  const ctx=await browser.newContext({viewport:{width,height},isMobile:width<500,hasTouch:width<500,serviceWorkers:'block',reducedMotion:'reduce'});
  await ctx.route('**/api/**',r=>r.request().url().includes('op=stats')?r.fulfill({json:{learners:56,lessonsPassed:123,certificates:48}}):r.abort());
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/discover.html?src=x');
  await page.locator('#real-proof').waitFor();
  assert.match(await page.locator('#real-proof').innerText(),/56/);
  assert.match(await page.locator('#real-proof').innerText(),/48/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  const cta=page.getByRole('link',{name:'Start your free first lesson'});
  assert.equal(await cta.getAttribute('href'),'/?lesson=internet&src=discover-x&guided=1');
  const rect=await cta.boundingBox();assert.ok(rect.y+rect.height<height, 'primary CTA should be visible without scrolling');
  await page.locator('.venue[data-venue="chain"]').click();
  await page.getByText('Explore the blockchain landscape.',{exact:true}).waitFor();
  if(width<500){await page.locator('.nav-toggle').click();await page.getByRole('navigation').getByText('For organisations').click();assert.equal(await page.locator('.nav-toggle').getAttribute('aria-expanded'),'false');}
  else await page.getByRole('navigation').getByText('For organisations').click();
  assert.equal(await page.locator('#partners .partner-card').count(),3);
  const enquiry=page.getByRole('link',{name:'Enquire about a partnership'});
  assert.match(await enquiry.getAttribute('href'),/^mailto:usmanzahra19@gmail\.com\?subject=/);
  await page.getByText('Is it really free?',{exact:true}).click();
  assert.equal(await page.locator('.faq-section details').first().getAttribute('open'),'');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  if(process.env.SCREENSHOT_DIR){mkdirSync(process.env.SCREENSHOT_DIR,{recursive:true});await page.screenshot({path:process.env.SCREENSHOT_DIR+'/discover-'+width+'-full.png',fullPage:true});await page.locator('#partners').scrollIntoViewIfNeeded();await page.screenshot({path:process.env.SCREENSHOT_DIR+'/partners-'+width+'.png'});await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:process.env.SCREENSHOT_DIR+'/hero-'+width+'.png'});}
  assert.deepEqual(errors,[]);
  await page.goto(base+'/demo.html?src=discover-x');
  assert.match(await page.getByRole('link',{name:'First lesson',exact:true}).getAttribute('href'),/src=discover-x/);
  if(width===390){
   // Test a fresh direct CTA through the real age gate and the real lesson, not a mock.
   await page.goto(base+'/discover.html?src=x');
   await page.getByRole('link',{name:'Start your free first lesson'}).click();
   await page.getByRole('button',{name:/18\+.*Full city/}).click({timeout:30000});
   await page.waitForURL('**/watch.html?lesson=internet&starter=1',{timeout:30000});
   await page.locator('.studio .st-path').waitFor({timeout:30000});
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('gd.attribution')).src),'discover-x');
   console.log('Direct free lesson opened, age gate preserved, source retained.');
  }
  console.log(width,'PASS CTA, responsive layout, venue, partnership links, FAQ, attribution, demo (stats fixture)');
  await ctx.close();
 }
}finally{await browser.close();}
