// YouTube preview data: manual edits, linking a published video (API mocked) and linking the project channel.
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const wait = ms => new Promise(r => setTimeout(r, ms)); const errs = []; const ok = (c, m) => { if (!c) { errs.push('FAIL ' + m); console.log('FAIL', m); } else console.log('ok', m); };
const p = await b.newPage(); await p.setViewport({ width: 1500, height: 1000 }); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.dismiss());
const AV = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="88" height="88"><rect width="88" height="88" fill="#e84393"/><circle cx="44" cy="36" r="16" fill="#fff"/></svg>');
await p.setRequestInterception(true);
p.on('request', r => { const u = r.url(); const json = d => r.respond({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(d) });
  if (u.includes('/youtube/v3/videos')) return json({ items: [{ snippet: { title: 'I stole EVERY egg in Pet Farm (real title)', channelTitle: 'Ami Plays', channelId: 'UCabcdefghijklmnopqrstuv', publishedAt: new Date(Date.now() - 3 * 86400e3).toISOString(), thumbnails: { high: { url: 'http://localhost:8123/demo/t5.svg' } } }, statistics: { viewCount: '1534200', likeCount: '48100', commentCount: '2300' }, contentDetails: { duration: 'PT14M7S' } }] });
  if (u.includes('/youtube/v3/channels')) return json({ items: [{ id: 'UCabcdefghijklmnopqrstuv', snippet: { title: 'Ami Plays', customUrl: '@amiplays', thumbnails: { default: { url: AV } } }, statistics: { subscriberCount: '2410000' } }] });
  if (u.startsWith('http://localhost:8123') || u.startsWith('file:') || u.startsWith('data:')) return r.continue();
  return r.abort(); });
await p.goto('file:///home/claude/kuadro/dist/index.html');
await p.evaluate(() => { localStorage.clear(); localStorage.setItem('kuadro-lang', 'en'); localStorage.setItem('kuadro-clickopen', '0'); }); await p.reload(); await wait(400);
await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.startsWith('Try the demo')).click()); await wait(1800);
await p.evaluate(() => document.querySelectorAll('.grid tbody tr')[0].querySelector('.openbtn').click()); await wait(800);
const stage = () => p.evaluate(() => { const s = document.querySelector('.yp-stage'); return { ch: s.querySelector('.yp-ch')?.textContent, st: s.querySelector('.yp-st')?.textContent, dur: s.querySelector('.yp-dur')?.textContent, av: !!s.querySelector('img.yp-av') }; });
ok((await stage()).dur === '10:00', 'default duration');
await p.evaluate(() => [...document.querySelectorAll('.ytprev .mini')].find(b => b.textContent.includes('Details')).click()); await wait(300);
ok(await p.evaluate(() => !!document.querySelector('.ype')), 'details editor opens');
const typeIn = async (label, v) => { const h = await p.evaluateHandle(l => [...document.querySelectorAll('.ype-f')].find(f => f.textContent.startsWith(l)).querySelector('input'), label); await h.click(); await p.keyboard.type(v); };
await typeIn('Channel name', 'Ami'); await typeIn('Views', '12500'); await typeIn('Published', '2 days ago'); await typeIn('Duration', '12:34'); await wait(400);
let sg = await stage(); ok(sg.ch === 'Ami' && /12\.5K views · 2 days ago/.test(sg.st) && sg.dur === '12:34', 'manual values show: ' + JSON.stringify(sg));
await p.screenshot({ path: '/tmp/shots/yt-manual.png' });
// API key then link a video
await p.evaluate(() => { /* set a key through the settings UI is heavy; the store is not global, so use the hidden setting via localStorage demo data */ });
await p.evaluate(() => [...document.querySelectorAll('.ype-sec button')].find(b => b.textContent.includes('Clear what you typed'))?.click()); await wait(300);
await p.focus('.ype-sec input'); await p.keyboard.type('https://youtu.be/dQw4w9WgXcQ');
await p.evaluate(() => [...document.querySelectorAll('.ype-sec button')].find(b => b.textContent === 'Fetch data').click()); await wait(1200);
ok(await p.evaluate(() => /Without a YouTube API key/.test(document.querySelector('.ype').textContent)), 'warns that a key is needed for stats');
// set an API key in Settings → YouTube
await p.keyboard.press('Escape'); await wait(200); await p.keyboard.press('Escape'); await wait(300);
const click = (sel, t) => p.evaluate((s, t) => { const e = [...document.querySelectorAll(s)].find(x => x.textContent.trim().startsWith(t)); e && e.click(); return !!e; }, sel, t);
await click('.sidebar .nav', 'Settings'); await wait(300); await click('.set nav button', 'YouTube'); await wait(300);
await p.focus('input[placeholder="AIza…"]'); await p.keyboard.type('AIzaFAKEKEY123'); await p.evaluate(() => document.querySelector('input[placeholder="AIza…"]').blur()); await wait(300);
await p.keyboard.press('Escape'); await wait(300);
await p.evaluate(() => document.querySelectorAll('.grid tbody tr')[0].querySelector('.openbtn').click()); await wait(800);
await p.evaluate(() => [...document.querySelectorAll('.ytprev .mini')].find(b => b.textContent.includes('Details')).click()); await wait(300);
await p.evaluate(() => [...document.querySelectorAll('.ype-sec button')].find(b => b.textContent === 'Refresh' || b.textContent === 'Fetch data').click()); await wait(1200);
sg = await stage(); ok(sg.ch === 'Ami Plays' && /1\.5M views · 3 days ago/.test(sg.st) && sg.dur === '14:07' && sg.av, 'live video data shows: ' + JSON.stringify(sg));
ok(await p.evaluate(() => /On YouTube now:.*real title/.test(document.querySelector('.ype-live')?.textContent || '')), 'current YouTube title shown');
ok(await p.evaluate(() => [...document.querySelectorAll('.yp-pt-tag')].some(t => t.textContent === 'YouTube')), 'YouTube thumbnail offered');
ok(await p.evaluate(() => /Linked to YouTube/.test(document.querySelector('.yp-linked')?.textContent || '')), 'linked badge');
await p.evaluate(() => document.querySelector('.ytprev').scrollIntoView()); await p.screenshot({ path: '/tmp/shots/yt-live.png' });
// manual value still wins
await typeIn('Views', '999'); await wait(300); sg = await stage(); ok(/999 views/.test(sg.st), 'manual beats live: ' + sg.st);
await p.evaluate(() => [...document.querySelectorAll('.ype-sec button')].find(b => b.textContent.includes('Clear what you typed'))?.click()); await wait(300);
// project channel
await p.focus('input[placeholder="Your channel link or @handle"]'); await p.keyboard.type('https://www.youtube.com/@amiplays');
await p.evaluate(() => [...document.querySelectorAll('.ype-sec button')].find(b => b.textContent === 'Link channel').click()); await wait(1000);
ok(await p.evaluate(() => /Ami Plays.*@amiplays.*2\.4M subscribers/.test(document.querySelector('.ype-ch')?.textContent || '')), 'channel linked');
await p.evaluate(() => [...document.querySelectorAll('.ype-sec button')].find(b => b.textContent === 'Unlink').click()); await wait(400);
sg = await stage(); ok(sg.ch === 'Ami Plays' && sg.av && /0 views/.test(sg.st), 'unlinked video falls back to project channel: ' + JSON.stringify(sg));
await p.evaluate(() => document.querySelector('.ytprev').scrollIntoView()); await p.screenshot({ path: '/tmp/shots/yt-channel.png' });
await p.evaluate(() => [...document.querySelectorAll('.ytprev .seg button')].find(b => b.textContent === 'Shorts').click()); await wait(300); await p.screenshot({ path: '/tmp/shots/yt-shorts.png' });
console.log('errors:', errs); await b.close();
