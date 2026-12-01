// YouTube preview: images inside the notes become thumbnail choices; several titles can be tested side by side.
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const wait = ms => new Promise(r => setTimeout(r, ms)); const errs = []; const ok = (c, m) => { if (!c) { errs.push('FAIL ' + m); console.log('FAIL', m); } else console.log('ok', m); };
const p = await b.newPage(); await p.setViewport({ width: 1500, height: 950 }); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.dismiss());
await p.goto('file:///home/claude/kuadro/dist/index.html');
await p.evaluate(() => { localStorage.clear(); localStorage.setItem('kuadro-lang', 'en'); }); await p.reload(); await wait(400);
await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.startsWith('Try the demo')).click()); await wait(1800);
// a row without a thumbnail in the column (every 3rd row has none)
await p.evaluate(() => document.querySelectorAll('.grid tbody tr')[2].querySelector('.openbtn').click()); await wait(800);
ok(await p.evaluate(() => !!document.querySelector('.ytprev')), 'preview visible');
ok(await p.evaluate(() => document.querySelectorAll('.yp-pt:not(.add)').length === 0), 'no candidates at first');
// insert two images into the notes by link
for (const t of ['t3', 't7']) {
  await p.evaluate(() => { const ed = document.querySelector('.ProseMirror'); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
  await p.evaluate(() => [...document.querySelectorAll('.etb button, .toolbar button, button')].find(b => b.title === 'Image')?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))); await wait(200);
  await p.keyboard.type(`http://localhost:8123/demo/${t}.svg`); await p.keyboard.press('Enter'); await wait(400);
}
await wait(800);
const n = await p.evaluate(() => document.querySelectorAll('.yp-pt:not(.add)').length); ok(n === 2, 'two thumbnail choices from the notes (got ' + n + ')');
ok(await p.evaluate(() => /t3\.svg/.test(document.querySelector('.yp-stage img')?.src || '')), 'first image used in the preview');
await p.evaluate(() => document.querySelectorAll('.yp-pt:not(.add)')[1].click()); await wait(300);
ok(await p.evaluate(() => /t7\.svg/.test(document.querySelector('.yp-stage img')?.src || '')), 'picking the second image switches the preview');
await p.evaluate(() => document.querySelector('.ytprev').scrollIntoView()); await wait(200);
await p.screenshot({ path: '/tmp/audit/yt-pick.png' });
// title testing
await p.evaluate(() => [...document.querySelectorAll('.ytprev .mini')].find(b => b.textContent.startsWith('Test titles')).click()); await wait(300);
await p.focus('.yp-add textarea'); await p.keyboard.type('I stole EVERY egg in Pet Farm'); await p.keyboard.down('Shift'); await p.keyboard.press('Enter'); await p.keyboard.up('Shift');
await p.keyboard.type('Stealing the RAREST egg with a jetpack (it worked)'); await p.keyboard.down('Shift'); await p.keyboard.press('Enter'); await p.keyboard.up('Shift');
await p.keyboard.type('This jetpack trick is so broken that the developers had to patch it the same day');
await p.evaluate(() => [...document.querySelectorAll('.yp-add button')].find(b => b.textContent.includes('Add')).click()); await wait(500);
const nv = await p.evaluate(() => document.querySelectorAll('.yp-var').length); ok(nv === 4, 'current + 3 options (got ' + nv + ')');
await p.evaluate(() => document.querySelectorAll('.yp-var')[2].querySelectorAll('.yp-pt')[0].click()); await wait(200);
await p.evaluate(() => document.querySelector('.yp-cmp').scrollIntoView()); await wait(200); await p.screenshot({ path: '/tmp/audit/yt-titles.png' });
await p.evaluate(() => [...document.querySelectorAll('.ytprev .seg button')].find(b => b.textContent === 'Mobile').click()); await wait(300); await p.evaluate(() => document.querySelector('.yp-cmp').scrollIntoView()); await p.screenshot({ path: '/tmp/audit/yt-titles-mobile.png' });
await p.evaluate(() => [...document.querySelectorAll('.ytprev .seg button')].find(b => b.textContent === 'Shorts').click()); await wait(300); await p.evaluate(() => document.querySelector('.yp-cmp').scrollIntoView()); await p.screenshot({ path: '/tmp/audit/yt-titles-shorts.png' });
// use option 1 -> title cell changes
await p.evaluate(() => [...document.querySelectorAll('.yp-var')[1].querySelectorAll('button')].find(b => b.textContent.startsWith('Use this')).click()); await wait(600);
await p.evaluate(() => [...document.querySelectorAll('.ytprev .seg button')].find(b => b.textContent === 'Home').click()); await wait(300);
const t = await p.evaluate(() => [...document.querySelectorAll('.yp-var.cur .yp-t')].map(x => x.textContent)[0]); ok(t === 'I stole EVERY egg in Pet Farm', 'current title replaced by option (got ' + t + ')');
// persisted after reopening the page
await p.keyboard.press('Escape'); await wait(200); await p.keyboard.press('Escape'); await wait(400);
await p.evaluate(() => document.querySelectorAll('.grid tbody tr')[2].querySelector('.openbtn').click()); await wait(800);
ok(await p.evaluate(() => /t7\.svg/.test(document.querySelector('.yp-stage img')?.src || '')), 'chosen thumbnail remembered');
console.log('errors:', errs); await b.close();
