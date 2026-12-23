const {chromium}=require('playwright');const fs=require('node:fs');const assert=require('node:assert/strict');
(async()=>{let b=await chromium.launch({executablePath:'C:/Users/romak/AppData/Local/Yandex/YandexBrowser/Application/browser.exe'});let p=await b.newPage({viewport:{width:1440,height:900}});
let base='https://tech-next-variant15.halloween12345678910.chatgpt.site';let result={pages:[],keyboard:false,xss:false,sqlInput:false};try{
for(const name of ['index','program','speakers','registration']){
 let r=await p.goto(base+'/'+name+'.html',{waitUntil:'domcontentloaded'});assert.equal(r.status(),200);
 let perf=await p.evaluate(()=>{let n=performance.getEntriesByType('navigation')[0];return {domContentLoaded:Math.round(n.domContentLoadedEventEnd),responseEnd:Math.round(n.responseEnd)}});
 for(const width of [360,768,1440]){await p.setViewportSize({width,height:900});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}
 result.pages.push({name,perf});
}
await p.goto(base+'/index.html');await p.setViewportSize({width:360,height:900});await p.locator('[data-menu]').focus();await p.keyboard.press('Enter');assert.equal(await p.locator('[data-menu]').getAttribute('aria-expanded'),'true');await p.keyboard.press('Escape');assert.equal(await p.locator('[data-menu]').getAttribute('aria-expanded'),'false');result.keyboard=true;
await p.goto(base+'/registration.html');let form=p.locator('[data-form=feedback]');let msg=form.locator('[name=message]');
await form.locator('[name=name]').fill('Тестовый пользователь');await form.locator('[name=email]').fill('test@example.test');await form.locator('[name=subject]').selectOption('ai-intro');await msg.fill('<img src=x onerror=window.labXss=1>');await form.locator('[name=privacy]').check();await form.locator('button[type=submit]').click();await p.waitForTimeout(500);result.xss=await p.evaluate(()=>!window.labXss&&!document.querySelector('img[src=x]'));assert.ok(result.xss);
await msg.fill("' OR 1=1 --");await form.locator('button[type=submit]').click();await p.waitForTimeout(500);result.sqlInput=await form.locator('[role=status]').innerText().then(s=>s.includes('учебная версия'));assert.ok(result.sqlInput);
fs.writeFileSync('work/variant15/lab4-hosting/browser-results.json',JSON.stringify(result,null,2));
console.log(JSON.stringify(result))
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
