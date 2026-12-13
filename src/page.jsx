// Página de cada elemento: portada, ícono, propiedades, vista previa de YouTube, guion, comentarios en hilo, historial y presencia.
import { useState, useEffect, useRef } from 'preact/hooks';
import { Field, Pop, Chip, colorOf, RichEditor } from './ui.jsx';
import { ICON, when, ago, who, Avatar, Ic } from './shared.jsx';
import { urls, ytId, imgSrc, fmtDate } from './util.js';
import { t as tr, LOCALE } from './i18n.js';

export const GRADS = { sunset: 'linear-gradient(120deg,#ff7e5f,#feb47b)', ocean: 'linear-gradient(120deg,#2193b0,#6dd5ed)', grape: 'linear-gradient(120deg,#6a3093,#a044ff)', forest: 'linear-gradient(120deg,#134e5e,#71b280)', fire: 'linear-gradient(120deg,#f12711,#f5af19)', night: 'linear-gradient(120deg,#0f2027,#2c5364)', candy: 'linear-gradient(120deg,#d53369,#daae51)', mint: 'linear-gradient(120deg,#11998e,#38ef7d)' };
const EMOJIS = '🎬 🎥 📹 🎮 🕹️ 👾 🧠 💡 🔥 ⭐ 🚀 🎯 📌 📝 ✏️ 🎨 🖼️ 🧪 🧩 🏆 💰 🤑 😂 🤣 😱 😈 💀 👻 🤖 🐒 🐔 🥚 🍕 🎃 🧟 🦖 ⚔️ 🛡️ 🏃 🌋 🌈 ❄️ ⚡ 💣 🧨 🎉 ❤️ ✅ ❗'.split(' ');
export const coverCss = c => !c ? null : c.startsWith('grad:') ? { background: GRADS[c.slice(5)] || GRADS.sunset } : { backgroundImage: `url("${imgSrc(c)}")` };

export function HistList({ st, list }) {
  return <div class="hist">{list.map(h => <div class="hrow"><span class="muted sm">{when(h.at)} · {who(st, h.user)}</span>
    <span>{h.kind === 'edit' ? <span><b>{h.col}</b>: {h.before || '—'} → {h.after || '—'}</span> : h.kind === 'create' ? tr('Creó el elemento') : h.kind === 'move' ? <span>{tr('Movió de')} <b>{h.before}</b> {tr('a')} <b>{h.after}</b></span> : h.kind === 'notify' ? <span>{tr("⚡ Aviso a")}{' '}<b>{h.col}</b>: {h.after}</span>
      : h.kind === 'tabdel' ? <span>{tr('Eliminó la pestaña')} <b>{h.before}</b> <span class="muted">({tr('{n} elementos', { n: h.after || 0 })})</span></span>
      : h.kind === 'tabadd' ? <span>{tr('Creó la pestaña')} <b>{h.after}</b></span>
      : h.kind === 'tabren' ? <span>{tr('Renombró la pestaña')} <b>{h.before}</b> {tr('a')} <b>{h.after}</b></span>
      : h.kind === 'tabrestore' ? <span>{tr('Restauró la pestaña')} <b>{h.after}</b></span>
      : tr('Eliminó el elemento')}{h.title && !h.kind.startsWith('tab') && <span class="muted"> · {h.title.slice(0, 50)}</span>}</span>
    {st.can('undo') && h.kind !== 'notify' && (st.undoable(h) ? <button class={'mini' + (h.kind === 'delete' || h.kind === 'tabdel' ? ' restore' : '')} onClick={() => st.undo(h)}>{h.kind === 'delete' || h.kind === 'tabdel' ? tr("Restaurar") : tr("Deshacer")}</button> : (h.kind === 'delete' || h.kind === 'tabdel') && <span class="muted sm">{tr("Restaurado")}</span>)}</div>)}{!list.length && <p class="muted">{tr("Sin cambios registrados.")}</p>}</div>;
}

const ytCache = new Map();
function References({ st, row }) {
  const S = st.S, s = S.config.settings, [, tick] = useState(0);
  const list = [...new Set(Object.keys(row.v).filter(c => st.type(c) === 'url').flatMap(c => urls(row.v[c])).filter(ytId))].slice(0, 3);
  useEffect(() => { list.forEach(u => { if (ytCache.has(u)) return; ytCache.set(u, {}); st.ui.yt(u, s.ytKey).then(d => { ytCache.set(u, d || {}); tick(x => x + 1); }); }); }, [list.join()]);
  if (!list.length) return null;
  return <div class="yt"><h4 class="sec0">{tr("Referencias")}</h4>{list.map(u => { const d = ytCache.get(u) || {}; return <div class="ytc"><img src={`https://i.ytimg.com/vi/${ytId(u)}/mqdefault.jpg`} onClick={() => st.ui.open(u)} /><div><div class="card-t">{d.title || tr('Video de YouTube')}</div>
    <div class="muted sm">{d.author || ''}{d.views != null ? ' · ' + tr('{n} vistas', { n: Number(d.views).toLocaleString(LOCALE) }) : ''}</div>
    <div class="ytb">{d.title && st.canEditCol(s.titleCol) && !row.v[s.titleCol] && <button class="mini" onClick={() => st.setCell(row.tab, row.id, s.titleCol, d.title)}>{tr("Usar como título")}</button>}
      {s.imageCol && st.canEditCol(s.imageCol) && !row.v[s.imageCol] && <button class="mini" onClick={() => st.setCell(row.tab, row.id, s.imageCol, u)}>{tr("Usar su miniatura")}</button>}</div></div></div>; })}</div>;
}

// Vista previa como se vería en YouTube (portada, celular, búsqueda) + comparar variantes de título y miniatura.
// Íconos simples (trazos) para los botones del reproductor de Shorts.
const SI = {
  like: 'M7 10v11H3V10h4zm2 11h8.3a2 2 0 0 0 2-1.6l1.3-7A2 2 0 0 0 18.6 10H14l.7-3.6A2 2 0 0 0 12.8 4L9 10v11z',
  dislike: 'M17 14V3h4v11h-4zm-2-11H6.7a2 2 0 0 0-2 1.6l-1.3 7A2 2 0 0 0 5.4 14H10l-.7 3.6a2 2 0 0 0 1.9 2.4L15 14V3z',
  comment: 'M4 4h16v12H8l-4 4V4z', share: 'M14 5l7 7-7 7v-4c-5 0-8 1.5-10 5 1-5 4-9 10-10V5z', remix: 'M4 7h11l-3-3m3 3-3 3M20 17H9l3 3m-3-3 3-3',
};
const Ico = ({ d }) => <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d={d} /></svg>;
// Shorts: tarjeta vertical del estante de la portada y el reproductor a pantalla completa.
// Datos que muestra la vista previa (canal, foto, vistas, fecha, duración). Vienen del video enlazado en YouTube,
// de lo que la persona escribe a mano en esa página o de los datos del canal del proyecto.
const compact = n => { const x = Number(n); return isFinite(x) ? new Intl.NumberFormat(LOCALE, { notation: 'compact', maximumFractionDigits: 1 }).format(x) : String(n); };
export const ytAgo = iso => { const t = Date.parse(iso); if (!t) return ''; const s = Math.max(0, (Date.now() - t) / 1000), U = [[31536000, 'año', 'year'], [2592000, 'mes', 'month'], [604800, 'semana', 'week'], [86400, 'día', 'day'], [3600, 'hora', 'hour'], [60, 'minuto', 'minute']];
  for (const [k, es, en] of U) { const n = Math.floor(s / k); if (n >= 1) return LOCALE === 'es' ? `hace ${n} ${n > 1 ? (es === 'mes' ? 'meses' : es + 's') : es}` : `${n} ${en}${n > 1 ? 's' : ''} ago`; } return tr('hace un momento'); };
export const isoDur = d => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(d || ''); if (!m) return ''; const [h, mi, se] = [+m[1] || 0, +m[2] || 0, +m[3] || 0]; return (h ? h + ':' + String(mi).padStart(2, '0') : mi) + ':' + String(se).padStart(2, '0'); };
const viewsTxt = v => v === '' || v == null ? tr('0 vistas') : /^\d+$/.test(String(v).trim()) ? compact(v) + ' ' + tr('vistas') : String(v);
const ChAv = ({ info, size }) => info.avatar ? <img class="yp-av" src={info.avatar} style={{ width: size + 'px', height: size + 'px' }} alt="" /> : <Avatar name={info.channel} size={size} />;
function YTShorts({ title, thumb, info }) {
  const img = thumb ? <img src={thumb} /> : <div class="yp-noimg">{tr("Sin miniatura")}</div>, handle = info.handle || '@' + String(info.channel).replace(/\s+/g, '');
  return <div class="ys-wrap">
    <div class="ys-col"><div class="ys-lab">{tr("Estante de Shorts")}</div>
      <div class="ys-shelf"><div class="ys-th">{img}</div><div class="ys-t">{title || tr('Sin título')}</div><div class="yp-st">{viewsTxt(info.views)}</div></div></div>
    <div class="ys-col"><div class="ys-lab">{tr("Reproductor")}</div>
      <div class="ys-player"><div class="ys-bg">{img}</div><div class="ys-shade" />
        <div class="ys-side">{[['like', info.likes ? compact(info.likes) : tr('Me gusta')], ['dislike', tr('No me gusta')], ['comment', info.comments ? compact(info.comments) : '0'], ['share', tr('Compartir')], ['remix', 'Remix']].map(([k, l]) => <div class="ys-btn"><span class="ys-ic"><Ico d={SI[k]} /></span><span>{l}</span></div>)}
          <div class="ys-disc"><ChAv info={info} size={30} /></div></div>
        <div class="ys-bottom"><div class="ys-ch"><ChAv info={info} size={30} /><b>{handle}</b><span class="ys-sub">{tr("Suscribirme")}</span></div>
          <div class="ys-title">{title || tr('Sin título')}</div></div></div></div>
  </div>;
}
function YTCard({ mode, title, thumb, info }) {
  if (mode === 'shorts') return <YTShorts title={title} thumb={thumb} info={info} />;
  const img = thumb ? <img src={thumb} /> : <div class="yp-noimg">{tr("Sin miniatura")}</div>, dur = info.dur || '10:00';
  const stat = viewsTxt(info.views) + ' · ' + (info.ago || tr('hace un momento'));
  if (mode === 'search') return <div class="yp search"><div class="yp-th">{img}<span class="yp-dur">{dur}</span></div><div class="yp-info"><div class="yp-t">{title || tr('Sin título')}</div><div class="yp-st">{stat}</div><div class="yp-ch"><ChAv info={info} size={20} />{info.channel}</div></div></div>;
  return <div class={'yp ' + mode}><div class="yp-th">{img}<span class="yp-dur">{dur}</span></div><div class="yp-row"><ChAv info={info} size={mode === 'mobile' ? 30 : 36} /><div><div class="yp-t">{title || tr('Sin título')}</div><div class="yp-ch">{info.channel}</div><div class="yp-st">{stat}</div></div></div></div>;
}
// Datos del editor de la vista previa: un campo por dato; vacío = automático.
function YTInfoEditor({ st, row, meta, setMeta, live, chan, busy, err, fetchVideo, linkCands }) {
  const s = st.S.config.settings, ed = meta.ytEdit || {}, canMeta = st.can('editPages') && !row.tmp, hasKey = !!s.ytKey;
  const [vurl, setVurl] = useState(meta.ytVideo || ''), [curl, setCurl] = useState(''), [cbusy, setCbusy] = useState(false), [cerr, setCerr] = useState('');
  const set = (k, v) => setMeta({ ytEdit: { ...ed, [k]: v } });
  const F = (k, label, ph) => <label class="ype-f"><span>{label}</span><input disabled={!canMeta} value={ed[k] || ''} placeholder={ph} onInput={e => set(k, e.target.value)} /></label>;
  const linkChannel = async () => { setCbusy(true); setCerr(''); try { const c = await st.ui.ytChannel(curl.trim(), s.ytKey); if (!c || !c.name) throw new Error(tr('No encontré ese canal. Pega el enlace de tu canal (youtube.com/@…) o su @usuario.')); s.ytChannel = c; await st.saveConfig(); setCurl(''); } catch (e) { setCerr(String(e.message || e)); } setCbusy(false); };
  return <div class="ype">
    <div class="ype-sec"><b>{tr('Video publicado')}</b><span class="muted sm">{tr('Si el video ya está en YouTube, pega su enlace y se traen las vistas, la fecha, la duración, el título y la miniatura reales.')}</span>
      <div class="lrow0"><input class="grow" disabled={!canMeta} placeholder="https://youtu.be/…" value={vurl} onInput={e => setVurl(e.target.value)} onKeyDown={e => e.key === 'Enter' && ytId(vurl) && (setMeta({ ytVideo: vurl.trim() }), fetchVideo(vurl.trim(), true))} />
        <button class="btn primary" disabled={!canMeta || !ytId(vurl) || busy} onClick={() => { setMeta({ ytVideo: vurl.trim() }); fetchVideo(vurl.trim(), true); }}>{busy ? tr('Trayendo…') : meta.ytVideo && meta.ytVideo === vurl.trim() ? tr('Actualizar') : tr('Traer datos')}</button>
        {meta.ytVideo && canMeta && <button class="btn ghost" onClick={() => { setVurl(''); setMeta({ ytVideo: '', ytLive: null }); }}>{tr('Desvincular')}</button>}</div>
      {linkCands.length > 0 && !meta.ytVideo && <div class="ype-cands"><span class="muted sm">{tr('Enlaces de YouTube en esta fila:')}</span>{linkCands.map(u => <button class="mini" onClick={() => { setVurl(u); setMeta({ ytVideo: u }); fetchVideo(u, true); }}>{u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 34)}</button>)}</div>}
      {!hasKey && <span class="ype-warn">{tr('Sin clave de la API de YouTube solo se trae el título y el canal. Agrega tu clave en Ajustes → YouTube para ver también vistas, fecha y duración.')}</span>}
      {err && <span class="ype-err">{err}</span>}
      {live && live.title && <div class="ype-live"><span class="muted sm">{tr('En YouTube ahora:')}</span><b>{live.title}</b>{live.title !== row.v[s.titleCol] && st.canEditCol(s.titleCol) && <button class="mini" onClick={() => st.setCell(row.tab, row.id, s.titleCol, live.title)}>{tr('Poner este título en el Sheet')}</button>}</div>}</div>
    <div class="ype-sec"><b>{tr('Canal del proyecto')}</b><span class="muted sm">{tr('Nombre y foto que usan todas las vistas previas de este proyecto (lo ve todo el equipo).')}</span>
      {chan && chan.name ? <div class="ype-ch">{chan.avatar ? <img class="yp-av" src={chan.avatar} style={{ width: '32px', height: '32px' }} alt="" /> : <Avatar name={chan.name} size={32} />}<div class="grow"><b>{chan.name}</b><span class="muted sm">{[chan.handle, chan.subs ? tr('{n} suscriptores', { n: compact(chan.subs) }) : ''].filter(Boolean).join(' · ')}</span></div>
        {st.can('admin') && <button class="mini ghost" onClick={() => { s.ytChannel = null; st.saveConfig(); }}>{tr('Quitar')}</button>}</div>
        : st.can('admin') ? <div class="lrow0"><input class="grow" placeholder={tr('Enlace de tu canal o @usuario')} value={curl} onInput={e => setCurl(e.target.value)} onKeyDown={e => e.key === 'Enter' && curl.trim() && hasKey && linkChannel()} /><button class="btn" disabled={!curl.trim() || cbusy || !hasKey} title={hasKey ? '' : tr('Necesita la clave de la API de YouTube (Ajustes → YouTube)')} onClick={linkChannel}>{cbusy ? tr('Buscando…') : tr('Vincular canal')}</button></div> : <span class="muted sm">{tr('Solo quien administra el proyecto puede vincular el canal.')}</span>}
      {cerr && <span class="ype-err">{cerr}</span>}</div>
    <div class="ype-sec"><b>{tr('Escribir a mano (solo esta página)')}</b><span class="muted sm">{tr('Lo que escribas aquí tiene prioridad. Déjalo vacío para usar los datos automáticos.')}</span>
      <div class="ype-grid">{F('channel', tr('Nombre del canal'), (live && live.channel) || (chan && chan.name) || tr('Tu canal'))}{F('views', tr('Vistas'), (live && live.views) || '12500')}{F('ago', tr('Publicado'), (live && live.published && ytAgo(live.published)) || tr('hace 2 días'))}{F('dur', tr('Duración'), (live && live.dur) || '12:34')}{F('avatar', tr('Foto del canal (enlace)'), 'https://…')}</div>
      {Object.values(ed).some(Boolean) && canMeta && <button class="mini ghost" onClick={() => setMeta({ ytEdit: {} })}>{tr('Borrar lo escrito a mano')}</button>}</div>
  </div>;
}
// Imágenes que hay dentro de las notas de la página (markdown ![](url) o <img src>), para usarlas como miniatura.
const pageImages = md => { const out = []; String(md || '').replace(/!\[[^\]]*\]\(\s*<?([^)\s>]+)>?[^)]*\)|<img[^>]+src=["']([^"']+)["']/g, (_, a, b) => { const u = a || b; if (u && !out.includes(u)) out.push(u); return _; }); return out; };
const thumbOf = u => (u ? imgSrc(u) || (/^(https?:|data:image|file:|demo\/)/.test(u) ? u : '') : '');
function YTPreview({ st, row, meta, setMeta }) {
  const S = st.S, s = S.config.settings, [mode, setMode] = useState(/short/i.test(row.tab || '') ? 'shorts' : 'home'), [cmp, setCmp] = useState(false), [paste, setPaste] = useState(false), [many, setMany] = useState('');
  const canal = Object.keys(row.v).find(c => /^(canal|channel)$/i.test(c)), chan = s.ytChannel || null, live = meta.ytLive || null, ed = meta.ytEdit || {};
  const [edit, setEdit] = useState(false), [busy, setBusy] = useState(false), [ferr, setFerr] = useState('');
  const pick = (...xs) => xs.find(x => x !== undefined && x !== null && String(x).trim() !== '');
  const info = { channel: pick(ed.channel, live && live.channel, chan && chan.name, canal && row.v[canal], S.title, tr('Tu canal')), avatar: pick(ed.avatar, live && live.avatar, chan && chan.avatar, ''), handle: pick(live && live.handle, chan && chan.handle, ''),
    views: pick(ed.views, live && live.views, ''), ago: pick(ed.ago, live && live.published && ytAgo(live.published), ''), dur: pick(ed.dur, live && live.dur, ''), likes: live && live.likes, comments: live && live.comments };
  const channel = info.channel;
  // Enlaces de YouTube que ya hay en la fila (por ejemplo la columna del video publicado).
  const linkCands = [...new Set(Object.keys(row.v).filter(c => st.type(c) === 'url').flatMap(c => urls(row.v[c])).filter(ytId))].slice(0, 4);
  const fetchVideo = async (u, force) => { if (!ytId(u)) return; setBusy(true); setFerr(''); try { const d = await st.ui.ytVideo(u, s.ytKey); if (!d || (!d.title && !d.channel)) throw new Error(tr('No pude traer ese video. ¿Es público y el enlace está completo?')); setMeta({ ytVideo: u, ytLive: { ...d, at: new Date().toISOString() } }); } catch (e) { setFerr(String(e.message || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, '')); } setBusy(false); };
  // Si hay video enlazado, se refresca solo al abrir la página (como mucho cada 30 min) para ver las vistas al día.
  useEffect(() => { if (meta.ytVideo && st.can('editPages') && (!live || Date.now() - Date.parse(live.at || 0) > 30 * 60 * 1000)) fetchVideo(meta.ytVideo); }, [row.id]);
  const title = row.v[s.titleCol] || '', n = [...title].length;
  // Miniaturas posibles: la columna de imagen y las imágenes subidas a las notas. La elegida se recuerda por página.
  const colImg = s.imageCol ? (urls(row.v[s.imageCol])[0] || String(row.v[s.imageCol] || '').trim()) : '';
  const cands = [...new Set([colImg, ...pageImages((S.pages[row.id] || {}).md), ...(meta.ytExtra || []), live && live.thumb, meta.ytThumb].filter(u => u && thumbOf(u)))];
  const picked = meta.ytThumb && cands.includes(meta.ytThumb) ? meta.ytThumb : (meta.ytVideo && live && live.thumb) || cands[0] || '', thumb = thumbOf(picked);
  const variants = meta.variants || [], canEd = st.canEditCol(s.titleCol), canMeta = st.can('editPages') && !row.tmp;
  // Minimizado o abierto: se recuerda en esta computadora para todas las páginas.
  const [open, setOpen] = useState(() => { try { return localStorage.getItem('yt-preview-open') !== '0'; } catch { return true; } });
  const toggle = () => { const v = !open; setOpen(v); try { localStorage.setItem('yt-preview-open', v ? '1' : '0'); } catch { } };
  const setV = (i, p) => setMeta({ variants: variants.map((v, j) => j === i ? { ...v, ...p } : v) });
  const useV = i => { const v = variants[i]; const rest = variants.filter((_, j) => j !== i); setMeta({ variants: [...rest, { title, thumb: '' }], ...(v.thumb ? { ytThumb: v.thumb } : {}) }); if (v.title) st.setCell(row.tab, row.id, s.titleCol, v.title); if (s.imageCol && v.thumb && st.canEditCol(s.imageCol)) st.setCell(row.tab, row.id, s.imageCol, v.thumb); };
  const addMany = () => { const ls = many.split('\n').map(x => x.trim()).filter(Boolean).filter(x => x !== title && !variants.some(v => v.title === x)); if (ls.length) setMeta({ variants: [...variants, ...ls.map(t => ({ title: t, thumb: '' }))].slice(0, 12) }); setMany(''); };
  const lim = mode === 'shorts' ? 40 : 70, cnt = t => { const k = [...(t || '')].length; return <span class={'yp-n' + (k > 100 ? ' yp-n-b' : k > lim ? ' yp-n-w' : '')}>{k}/100</span>; };
  if (!open) return <div class="ytprev closed"><div class="yp-h yp-toggle" onClick={toggle} title={tr("Mostrar")}><span class="yp-chev">▸</span><h4 class="sec0">{tr("Vista previa en YouTube")}</h4><span class="sp" /><span class="muted sm">{tr('{n}/100 caracteres', { n })}</span></div></div>;
  const picker = (cur, onPick, small) => <div class={'yp-pick' + (small ? ' sm' : '')}>{cands.map(u => <button class={'yp-pt' + (u === cur ? ' on' : '')} title={u === colImg ? tr('Miniatura de la columna «{c}»', { c: s.imageCol }) : live && u === live.thumb ? tr('Miniatura actual en YouTube') : tr('Imagen de las notas')} onClick={() => onPick(u)}><img src={thumbOf(u)} loading="lazy" />{u === colImg ? <span class="yp-pt-tag">{tr('Columna')}</span> : live && u === live.thumb ? <span class="yp-pt-tag yt">YouTube</span> : null}</button>)}
    {!small && canMeta && st.ui.canUpload && <button class="yp-pt add" title={tr("Subir una imagen para probarla como miniatura")} onClick={async () => { const u = await st.ui.uploadPick(); if (u) setMeta({ ytThumb: u, ytExtra: [...(meta.ytExtra || []), u] }); }}><Ic n="plus" s={16} /><span>{tr('Subir')}</span></button>}
    {!small && canMeta && <button class="yp-pt add" title={tr("Pegar el enlace de una imagen")} onClick={() => setPaste(!paste)}><Ic n="link" s={15} /><span>{tr('Enlace')}</span></button>}</div>;
  return <div class="ytprev"><div class="yp-h"><span class="yp-toggle" onClick={toggle} title={tr("Minimizar")}><span class="yp-chev">▾</span><h4 class="sec0">{tr("Vista previa en YouTube")}</h4></span><span class="sp" />
    <div class="seg sm-seg">{[['home', tr('Portada')], ['mobile', tr('Celular')], ['search', tr('Búsqueda')], ['shorts', 'Shorts']].map(([k, l]) => <button class={mode === k ? 'on' : ''} onClick={() => setMode(k)}>{l}</button>)}</div>
    <button class={'mini' + (edit ? ' primary' : '')} onClick={() => setEdit(!edit)} title={tr("Canal, vistas, fecha, duración o traer los datos reales del video")}><Ic n="edit" s={13} />{tr('Datos')}</button>
    <button class={'mini' + (cmp ? ' primary' : '')} onClick={() => setCmp(!cmp)} title={tr("Compara varios títulos lado a lado")}>{tr('Probar títulos')} ({variants.length + 1})</button></div>
    {meta.ytVideo && live && <div class="yp-linked"><Ic n="link" s={12} />{tr('Vinculado a YouTube')}{busy ? ' · ' + tr('actualizando…') : live.at ? ' · ' + tr('actualizado {t}', { t: ago(live.at) }) : ''}</div>}
    {edit && <YTInfoEditor st={st} row={row} meta={meta} setMeta={setMeta} live={live} chan={chan} busy={busy} err={ferr} fetchVideo={fetchVideo} linkCands={linkCands} />}
    <div class={'yp-count' + (n > 100 ? ' bad' : n > lim ? ' warn' : '')}>{tr('{n}/100 caracteres', { n })}{n > 100 ? tr(' · YouTube no permite más de 100') : mode === 'shorts' ? (n > 40 ? tr(' · en el estante de Shorts se corta alrededor del carácter 40') : tr(' · se lee completo')) + tr(' · la miniatura se recorta al centro en vertical (9:16)') : n > 70 ? tr(' · en la portada se corta alrededor del carácter 70') : tr(' · se lee completo en la portada')}</div>
    <div class="yp-thumbs"><span class="yp-tl">{tr('Miniatura')}</span>{cands.length ? picker(picked, u => setMeta({ ytThumb: u })) : <span class="muted sm grow">{tr('Sube imágenes a las notas de arriba (o a la columna de miniatura) y elige aquí cuál se ve en la vista previa.')}</span>}
      {!cands.length && canMeta && st.ui.canUpload && <button class="mini" onClick={async () => { const u = await st.ui.uploadPick(); if (u) setMeta({ ytThumb: u, ytExtra: [...(meta.ytExtra || []), u] }); }}><Ic n="plus" s={13} />{tr('Subir')}</button>}
      {picked && s.imageCol && picked !== colImg && st.canEditCol(s.imageCol) && <button class="mini ghost" title={tr('Guardar esta imagen en la columna «{c}» del Sheet', { c: s.imageCol })} onClick={() => st.setCell(row.tab, row.id, s.imageCol, picked)}>{tr('Usar como miniatura oficial')}</button>}</div>
    {paste && <div class="lrow0 yp-paste"><input autoFocus placeholder={tr("Pega el enlace de una imagen (web, Drive o YouTube)…")} onKeyDown={e => { const v = e.target.value.trim(); if (e.key === 'Enter' && v) { setMeta({ ytThumb: v, ytExtra: [...(meta.ytExtra || []), v] }); setPaste(false); } if (e.key === 'Escape') setPaste(false); }} /></div>}
    {!cmp && <div class="yp-stage"><YTCard mode={mode} title={title} thumb={thumb} info={info} /></div>}
    {cmp && <div class={'yp-cmp m-' + mode}>
      <div class="yp-var cur"><div class="yp-lab"><b>{tr("Actual")}</b>{cnt(title)}</div><YTCard mode={mode} title={title} thumb={thumb} info={info} /></div>
      {variants.map((v, i) => <div class="yp-var"><div class="yp-lab"><b>{tr('Opción {n}', { n: i + 1 })}</b>{cnt(v.title)}<span class="sp" />{canEd && <button class="mini" onClick={() => useV(i)} title={tr("Poner este título en el Sheet (el actual queda como opción)")}>{tr("Usar esta")}</button>}{canMeta && <button class="icon" title={tr("Quitar")} onClick={() => setMeta({ variants: variants.filter((_, j) => j !== i) })}><Ic n="x" s={14} /></button>}</div>
        <YTCard mode={mode} title={v.title} thumb={thumbOf(v.thumb) || thumb} info={info} />
        <textarea class="yp-tin" rows={1} disabled={!canMeta} placeholder={tr("Escribe otro título para probar…")} value={v.title} onInput={e => setV(i, { title: e.target.value.replace(/\n/g, ' ') })} />
        {cands.length > 1 && <div class="yp-vth"><span class="muted sm">{tr('Miniatura:')}</span>{picker(v.thumb || picked, u => setV(i, { thumb: u === picked ? '' : u }), true)}</div>}</div>)}
      {canMeta && variants.length < 12 && <div class="yp-add"><b>{tr('Agregar títulos para probar')}</b><textarea rows={4} placeholder={tr("Escribe uno o pega varios, uno por línea")} value={many} onInput={e => setMany(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); addMany(); } }} /><div class="lrow0"><button class="mini primary" disabled={!many.trim()} onClick={addMany}><Ic n="plus" s={13} />{tr('Agregar')}</button><span class="muted sm">Ctrl+Enter</span></div></div>}</div>}
  </div>;
}

function MentionInput({ st, value, setValue, onSubmit, placeholder, autoFocus }) {
  const [m, setM] = useState(null), ref = useRef();
  const users = st.S.config.users.map(u => u.name).filter(Boolean);
  const upd = v => { setValue(v); const cur = ref.current ? ref.current.selectionStart : v.length; const mm = v.slice(0, cur).match(/@([\wáéíóúñ]*)$/i); setM(mm ? { q: mm[1].toLowerCase(), at: cur - mm[1].length - 1, hi: 0 } : null); };
  const list = m ? users.filter(u => u.toLowerCase().includes(m.q)).slice(0, 6) : [];
  const pick = u => { const cur = ref.current.selectionStart; const v = value.slice(0, m.at) + '@' + u + ' ' + value.slice(cur); setValue(v); setM(null); requestAnimationFrame(() => { ref.current.focus(); const p = m.at + u.length + 2; ref.current.setSelectionRange(p, p); }); };
  useEffect(() => { if (autoFocus && ref.current) ref.current.focus(); }, []);
  return <div class="mention"><textarea ref={ref} rows={Math.min(5, Math.max(1, value.split('\n').length))} placeholder={placeholder} value={value} onInput={e => upd(e.target.value)}
    onKeyDown={e => { e.stopPropagation(); if (m && list.length) { if (e.key === 'ArrowDown') { e.preventDefault(); setM({ ...m, hi: Math.min(m.hi + 1, list.length - 1) }); return; } if (e.key === 'ArrowUp') { e.preventDefault(); setM({ ...m, hi: Math.max(m.hi - 1, 0) }); return; } if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); pick(list[m.hi]); return; } if (e.key === 'Escape') { setM(null); return; } }
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSubmit(); } }} />
    {m && list.length > 0 && <div class="mlist">{list.map((u, i) => <div class={'pop-i' + (i === m.hi ? ' hi' : '')} onMouseDown={e => { e.preventDefault(); pick(u); }}><span class="pchip"><Avatar name={u} size={18} />{u}</span></div>)}</div>}</div>;
}
const renderText = t => String(t).split(/(@[\wáéíóúñ]+(?: [A-ZÁÉÍÓÚÑ][\wáéíóúñ]+)?)/).map((p, i) => i % 2 ? <span class="ment">{p}</span> : p);
function Comments({ st, row }) {
  const S = st.S, [msg, setMsg] = useState(''), [reply, setReply] = useState(null), [rmsg, setRmsg] = useState(''), [edit, setEdit] = useState(null), [emsg, setEmsg] = useState('');
  const all = S.comments.filter(c => c.rowId === row.id), top = all.filter(c => !c.parent), kids = id => all.filter(c => c.parent === id);
  const mine = c => c.author.toLowerCase() === (S.me.email || '').toLowerCase() || st.can('admin');
  const one = (c, isReply) => <div class={'cmt' + (isReply ? ' reply' : '')}>
    <div class="cmt-h"><Avatar name={c.name || c.author} size={22} /><b>{c.name || c.author}</b><span class="muted sm">{ago(c.at)}{c.edited ? tr(' · editado') : ''}</span><span class="sp" />
      {!c.deleted && !isReply && st.can('comment') && <button class="mini" onClick={() => { setReply(c.id); setRmsg(''); }}>{tr("Responder")}</button>}
      {!c.deleted && mine(c) && <button class="mini" onClick={() => { setEdit(c.id); setEmsg(c.text); }}>{tr("Editar")}</button>}
      {!c.deleted && mine(c) && <button class="mini" onClick={() => { if (confirm(tr('¿Borrar este comentario?'))) st.deleteComment(c.id); }}>{tr("Borrar")}</button>}</div>
    {edit === c.id ? <div class="askbar"><MentionInput st={st} value={emsg} setValue={setEmsg} autoFocus onSubmit={() => { st.editComment(c.id, emsg); setEdit(null); }} /><button class="btn" onClick={() => { st.editComment(c.id, emsg); setEdit(null); }}>{tr("Guardar")}</button><button class="btn" onClick={() => setEdit(null)}>{tr("Cancelar")}</button></div>
      : <div class="cmt-b">{c.deleted ? <i class="muted">{tr("Comentario borrado")}</i> : renderText(c.text)}</div>}
    {!isReply && kids(c.id).map(k => one(k, true))}
    {reply === c.id && <div class="askbar reply"><MentionInput st={st} value={rmsg} setValue={setRmsg} autoFocus placeholder={tr("Escribe una respuesta…")} onSubmit={() => { st.addComment(row.id, rmsg, c.id); setReply(null); }} /><button class="btn" onClick={() => { st.addComment(row.id, rmsg, c.id); setReply(null); }}>{tr("Responder")}</button></div>}
  </div>;
  const send = () => { st.addComment(row.id, msg); setMsg(''); };
  return <div><h4 class="sec">{tr('Comentarios')}{all.length ? ` (${all.filter(c => !c.deleted).length})` : ''}</h4>{top.map(c => one(c, false))}
    {st.can('comment') && !row.tmp && <div class="askbar"><MentionInput st={st} value={msg} setValue={setMsg} onSubmit={send} placeholder={tr("Escribe un comentario… usa @ para mencionar a alguien (Shift+Enter: nueva línea)")} /><button class="btn" onClick={send}>{tr("Enviar")}</button></div>}</div>;
}

// Progreso de la checklist de la página y botón para agregar una checklist predefinida.
function ChecklistBar({ st, row }) {
  const [open, setOpen] = useState(false), ref = useRef(), p = st.progressOf(row.id), can = st.can('editPages') && !row.tmp;
  return <div class="chkbar">{p.total > 0 && <span class={'prog' + (p.done === p.total ? ' full' : '')} title={tr('{d} de {t} tareas hechas', { d: p.done, t: p.total })}><span class="pt"><i style={{ width: Math.round(100 * p.done / p.total) + '%' }} /></span><b>{p.done}/{p.total}</b></span>}
    {can && p.total > 0 && p.done < p.total && <button class="mini" onClick={() => st.checkAll(row.id, true)}>{tr("Marcar todo")}</button>}
    {can && <button class="mini" ref={ref} onClick={() => setOpen(true)}>{tr("＋ Checklist")}</button>}
    {open && <Pop anchor={ref.current} onClose={() => setOpen(false)}><div class="ctx-t">{tr("Agregar checklist")}</div>{st.checklists().map(c => <div class="pop-i" onClick={() => { st.addChecklist(row.id, c.name, c.items); setOpen(false); }}><b>{c.name}</b> <span class="muted sm">{tr('{n} tareas', { n: c.items.length })}</span></div>)}
      <div class="pop-i muted" onClick={() => { st.addChecklist(row.id, '', [tr('Nueva tarea')]); setOpen(false); }}>{tr("Checklist vacía")}</div></Pop>}</div>;
}
export function RowPage({ st, row, onClose, dup, onMoved }) {
  // Esc: si estás escribiendo en algo (título, celda, guion) te saca de ahí; si no, cierra la página.
  useEffect(() => { const k = e => { if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('.overlay, .pop, .ctx')) return; const a = document.activeElement, pg = document.querySelector('.page');
    if (pg && a && pg.contains(a) && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) { e.preventDefault(); a.blur(); return; }
    if (pg) { e.preventDefault(); onClose(); } }; document.addEventListener('keydown', k, true); return () => document.removeEventListener('keydown', k, true); }, [onClose]);
  const S = st.S, s = S.config.settings, tc = s.titleCol, [full, setFull] = useState(false), [title, setTitle] = useState(row.v[tc] || ''), [iconPop, setIconPop] = useState(false), [coverPop, setCoverPop] = useState(false), [emo, setEmo] = useState('');
  const focus = useRef(false), ta = useRef(), iconRef = useRef(), coverRef = useRef();
  const meta = S.pageMeta[row.id] || {}, setMeta = p => st.setPageMeta(row.id, p), canMeta = st.can('editPages') && !row.tmp;
  useEffect(() => { if (!focus.current) setTitle(row.v[tc] || ''); }, [row.v[tc], row.id]);
  useEffect(() => { const t = ta.current; if (t) { t.style.height = '0'; t.style.height = t.scrollHeight + 'px'; } }, [title, full]);
  useEffect(() => { if (row.tmp) return; st.setPresence(row.id); const iv = setInterval(() => st.setPresence(row.id), 20000); return () => { clearInterval(iv); st.setPresence(''); }; }, [row.id]);
  const here = S.presence.filter(p => p.rowId === row.id), merged = S.merged[row.id], recentMerge = merged && Date.now() - merged.at < 10000;
  const cols = S.tabs[row.tab].header.filter(h => h && h !== 'ID' && h !== tc && h !== st.folderCol() && h !== st.colorCol() && !st.hiddenCols().includes(h));
  const hist = S.history.filter(h => h.rowId === row.id).reverse().slice(0, 30);
  const others = S.order.filter(t => t !== row.tab && !st.hiddenTabs().includes(t) && S.tabs[t].idCol >= 0);
  const thumb = s.imageCol && row.v[s.imageCol];
  return <aside class={'page' + (full ? ' full' : '')}><div class="page-h">{st.can('moveTabs') && !row.tmp && others.length ? <select class="tabsel" value="" title={tr("Mover a otra pestaña")} onChange={e => { const to = e.target.value; if (to) { st.moveRow(row.tab, row.id, to); onMoved(to); } }}><option value="">{row.tab}</option>{others.map(t => <option value={t}>{tr('Mover a')} {t}</option>)}</select> : <span class="muted">{row.tab}</span>}
    <span class="sp" />{here.length > 0 && <span class="here-h">{here.map(p => <Avatar name={p.name} size={24} title={tr('{x} también tiene abierta esta página', { x: p.name })} />)}<span class="muted sm">{here.length === 1 ? tr('{x} también está aquí', { x: here[0].name }) : tr('{n} personas aquí', { n: here.length })}</span></span>}
    {st.can('deleteRows') && !row.tmp && <button class="icon" title={tr("Eliminar")} onClick={() => { if (confirm(tr('¿Eliminar este elemento del Sheet?'))) { st.deleteRow(row.tab, row.id); onClose(); } }}><Ic n="trash" s={15} /></button>}
    <button class="icon" title={full ? tr('Vista lateral') : tr('Pantalla completa')} onClick={() => setFull(!full)}><Ic n="expand" s={14} /></button><button class="icon" title={tr("Cerrar (Esc)")} onClick={onClose}><Ic n="x" s={14} /></button></div>
    <div class="page-b">
      {meta.cover && <div class="cover" style={coverCss(meta.cover)}>{canMeta && <button class="btn cover-btn" ref={coverRef} onClick={() => setCoverPop(true)}>{tr("Cambiar portada")}</button>}</div>}
      <div class={'page-in' + (meta.cover ? ' has-cover' : '')}>
        {meta.icon && <button class="page-icon" ref={iconRef} onClick={() => canMeta && setIconPop(true)} title={tr("Cambiar ícono")}>{meta.icon}</button>}
        {canMeta && <div class="page-add">{!meta.icon && <button class="mini ghost" ref={iconRef} onClick={() => setIconPop(true)}><Ic n="smile" s={14} />{tr("Agregar ícono")}</button>}{!meta.cover && <button class="mini ghost" ref={coverRef} onClick={() => setCoverPop(true)}><Ic n="cover" s={14} />{tr("Agregar portada")}</button>}</div>}
        <textarea ref={ta} class="ptitle" rows="1" placeholder={tr("Sin título")} value={title} readOnly={!st.canEditCol(tc) || row.tmp} onInput={e => setTitle(e.target.value)} onFocus={() => focus.current = true}
          onBlur={() => { focus.current = false; if (title !== (row.v[tc] || '')) st.setCell(row.tab, row.id, tc, title.replace(/\s*\n\s*/g, ' ')); }} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); const ed = e.target.closest('.page')?.querySelector('.ProseMirror'); if (ed && ed.isContentEditable) setTimeout(() => { ed.focus(); const r = document.createRange(); r.setStart(ed, 0); r.collapse(true); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }, 0); } }} />
        {dup && <div class="warn">{tr("Hay otro elemento con este mismo título.")}</div>}
        {row.tmp && <div class="warn">{tr("Esta fila aún no tiene ID en el Sheet, así que es de solo lectura.")}</div>}
        <div class="props">{cols.map(c => <div class="prop"><div class="pl"><span class="tyi">{ICON[st.type(c)]}</span>{c}</div><div class="pv"><Field st={st} row={row} col={c} big /></div></div>)}</div>
        <References st={st} row={row} />
        {recentMerge && <div class="info">↻ {tr('Se combinaron tus cambios con los de {x}', { x: who(st, merged.by) })}{merged.clean ? '.' : tr('; revisa el texto, había cambios en el mismo párrafo.')}</div>}
        <div class="sec-row"><h4 class="sec">{tr("Guion y notas")}</h4><ChecklistBar st={st} row={row} /></div>
        <RichEditor key={row.id} value={(S.pages[row.id] || {}).md || ''} version={String((merged && merged.at) || '') + ':' + ((S.pageRev || {})[row.id] || '')} editable={st.can('editPages') && !row.tmp} onChange={md => st.savePage(row.id, md)} onImage={st.ui.canUpload && st.can('upload') ? f => st.ui.uploadFile(f) : null} />
        <YTPreview st={st} row={row} meta={meta} setMeta={p => canMeta && setMeta(p)} />
        <Comments st={st} row={row} />
        {st.can('viewHistory') && <div><h4 class="sec">{tr("Historial")}</h4><HistList st={st} list={hist} /></div>}
      </div></div>
    {iconPop && iconRef.current && <Pop anchor={iconRef.current} width={320} onClose={() => setIconPop(false)}><div class="emoji-grid">{EMOJIS.map(e => <button onClick={() => { setMeta({ icon: e }); setIconPop(false); }}>{e}</button>)}</div>
      <div class="lrow0"><input placeholder={tr("O pega cualquier emoji")} value={emo} onInput={e => setEmo(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && emo.trim()) { setMeta({ icon: [...emo.trim()].slice(0, 2).join('') }); setIconPop(false); setEmo(''); } }} />{meta.icon && <button class="mini" onClick={() => { setMeta({ icon: '' }); setIconPop(false); }}>{tr("Quitar")}</button>}</div></Pop>}
    {coverPop && coverRef.current && <Pop anchor={coverRef.current} width={340} onClose={() => setCoverPop(false)}><div class="grad-grid">{Object.entries(GRADS).map(([k, g]) => <button style={{ background: g }} title={k} onClick={() => { setMeta({ cover: 'grad:' + k }); setCoverPop(false); }} />)}</div>
      {thumb && <div class="pop-i" onClick={() => { setMeta({ cover: urls(thumb)[0] || thumb }); setCoverPop(false); }}>{tr("Usar la miniatura del video")}</div>}
      {st.ui.canUpload && <div class="pop-i" onClick={async () => { setCoverPop(false); const u = await st.ui.uploadPick(); if (u) setMeta({ cover: u }); }}>{tr("Subir imagen…")}</div>}
      <div class="lrow0"><input placeholder={tr("O pega el enlace de una imagen")} onKeyDown={e => { if (e.key === 'Enter' && e.target.value.trim()) { setMeta({ cover: e.target.value.trim() }); setCoverPop(false); } }} /></div>
      {meta.cover && <div class="pop-i muted" onClick={() => { setMeta({ cover: '' }); setCoverPop(false); }}>{tr("Quitar portada")}</div>}</Pop>}
  </aside>;
}
