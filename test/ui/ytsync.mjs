// YouTube → tab sync: connect the Shorts tab to a channel (API mocked), bring missing Shorts in at the end as Published, then update again.
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const wait = ms => new Promise(r => setTimeout(r, ms)); const errs = []; const ok = (c, m) => { if (!c) { errs.push('FAIL ' + m); console.log('FAIL', m); } else console.log('ok', m); };
const p = await b.newPage(); await p.setViewport({ width: 1500, height: 950 }); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.dismiss());
const AV = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="88" height="88"><rect width="88" height="88" fill="#e84393"/></svg>');
let shorts = ['S0000000005', 'S0000000004', 'S0000000003', 'S0000000002', 'S0000000001'], plCalls = [];
await p.setRequestInterception(true);
p.on('request', r => { const u = r.url(); const json = d => r.respond({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(d) });
  if (u.includes('/youtube/v3/channels')) return json({ items: [{ id: 'UCabcdefghijklmnopqrstuv', snippet: { title: 'Ami Plays', customUrl: '@amiplays', thumbnails: { default: { url: AV } } }, statistics: { subscriberCount: '2410000' } }] });
  if (u.includes('/youtube/v3/playlistItems')) { const pl = new URL(u).searchParams.get('playlistId'); plCalls.push(pl);
    if (!pl.startsWith('UUSH')) return r.respond({ status: 404, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ error: { message: 'playlistNotFound' } }) });
    return json({ items: shorts.map((id, i) => ({ snippet: { title: 'Short #' + id.slice(-1), publishedAt: `2026-12-1${5 - i}T10:00:00Z`, thumbnails: { high: { url: `http://localhost:8123/demo/t${(i % 10) + 1}.svg` } } }, contentDetails: { videoId: id, videoPublishedAt: `2026-12-1${5 - i}T10:00:00Z` } })) }); }
  if (u.startsWith('http://localhost:8123') || u.startsWith('file:') || u.startsWith('data:')) return r.continue();
  return r.abort(); });
await p.goto('file:///home/claude/kuadro/dist/index.html');
await p.evaluate(() => { localStorage.clear(); localStorage.setItem('kuadro-lang', 'en'); localStorage.setItem('kuadro-clickopen', '0'); }); await p.reload(); await wait(400);
await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.startsWith('Try the demo')).click()); await wait(1800);
const click = (sel, t) => p.evaluate((s, t) => { const e = [...document.querySelectorAll(s)].find(x => x.textContent.trim().startsWith(t)); e && e.click(); return !!e; }, sel, t);
// API key
await click('.sidebar .nav', 'Settings'); await wait(300); await click('.set nav button', 'YouTube'); await wait(300);
await p.focus('input[placeholder="AIza…"]'); await p.keyboard.type('AIzaFAKEKEY123'); await p.evaluate(() => document.querySelector('input[placeholder="AIza…"]').blur()); await wait(300); await p.keyboard.press('Escape'); await wait(300);
// open the Shorts tab, put one existing link by hand
await click('.sidebar .nav', 'Shorts'); await wait(500);
const n0 = await p.evaluate(() => document.querySelectorAll('.grid tbody tr').length);
// right click the tab → connect
await p.evaluate(() => { const t = [...document.querySelectorAll('.sidebar .nav')].find(x => x.textContent.startsWith('Shorts')); t.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 80, clientY: 320 })); }); await wait(300);
ok(await click('.ctx-i', 'Connect a YouTube channel'), 'tab menu has Connect a YouTube channel'); await wait(400);
await p.focus('.ytsync-m input'); await p.keyboard.type('@amiplays'); await click('.ytsync-m button', 'Search'); await wait(800);
ok(await p.evaluate(() => /Ami Plays/.test(document.querySelector('.ytsync-m .ype-ch')?.textContent || '')), 'channel found');
const form = await p.evaluate(() => [...document.querySelectorAll('.ytsync-m .yss-grid label')].map(l => l.firstChild.textContent + '=' + (l.querySelector('select')?.value || '')));
console.log(form.join(' | '));
ok(await p.evaluate(() => document.querySelector('.ytsync-m .seg .on')?.textContent === 'Shorts'), 'Shorts preselected for a tab called Shorts');
await p.screenshot({ path: '/tmp/shots/ytsync-setup.png' });
await click('.ytsync-m button', 'Save and bring them in now'); await wait(9000);
const rows = await p.evaluate(() => [...document.querySelectorAll('.grid tbody tr')].map(tr => tr.textContent));
ok(rows.length === n0 + 5, `5 shorts added (${n0} -> ${rows.length})`);
ok(/Short #1/.test(rows.at(-5)) && /Short #5/.test(rows.at(-1)), 'oldest first, newest last');
ok(/Published/.test(rows.at(-1)), 'status is Published');
ok(await p.evaluate(() => /YouTube · Shorts from Ami Plays/.test(document.querySelector('.ytbar')?.textContent || '')), 'sync bar shown');
ok(plCalls.every(x => x.startsWith('UUSH')), 'only the Shorts playlist was read');
await p.evaluate(() => document.querySelector('.body').scrollTop = 99999); await wait(300); await p.screenshot({ path: '/tmp/shots/ytsync-rows.png' });
// a new short is uploaded → Update
shorts = ['S0000000006', ...shorts]; await click('.ytbar button', 'Refresh'); await wait(4000); console.log('bar:', await p.evaluate(() => document.querySelector('.ytbar')?.textContent), await p.evaluate(() => document.querySelectorAll('.grid tbody tr').length), await p.evaluate(() => [...document.querySelectorAll('.toast')].map(t => t.textContent)));
const rows2 = await p.evaluate(() => [...document.querySelectorAll('.grid tbody tr')].map(tr => tr.textContent));
ok(rows2.length === n0 + 6 && /Short #6/.test(rows2.at(-1)), 'manual update adds only the new one');
await click('.ytbar button', 'Refresh'); await wait(4000);
ok((await p.evaluate(() => document.querySelectorAll('.grid tbody tr').length)) === n0 + 6, 'nothing new → nothing added');
console.log('errors:', errs); await b.close();
