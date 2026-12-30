{
const $ = q => document.querySelector(q);
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
const TABS = { train:'Train', progress:'Progress', setup:'Setup' };
const ICON = { swap:'<path d="M4 8h14l-4-4M20 16H6l4 4"/>', x:'<path d="M6 6l12 12M18 6L6 18"/>', more:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.5"/>', tick:'<path d="M5 12.5l5 5L19 7"/>' };
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
let tab = 'train', open = 0, rest = null, undo = null, audio = null, view = null, custom = null;

// ---- pieces --------------------------------------------------------------
const FRONT = { shoulders:'M20 36c8-1 14 6 12 17-5 0-10-6-12-17z', chest:'M1 41c7-4 15-4 18 2 2 10-6 17-18 15z', biceps:'M25 55c6-2 10 6 9 20-5 3-9-8-9-20z', forearms:'M29 80c7-2 12 12 10 28-6 1-11-15-10-28z', abs:'M1 62h15c3 14 0 30-5 43l-10 6z', quads:'M3 118l17-6c5 17 2 36-3 48H9c-4-12-6-28-6-42z', calves:'M9 168c8-3 12 8 7 33h-5c-3-10-4-22-2-33z' };
const BACK = { upper:'M0 29l7 4 14 6c-3 8-9 12-12 20L0 70z', shoulders:FRONT.shoulders, back:'M22 47c2 14-3 28-14 41l-7-6V74l10-14z', triceps:FRONT.biceps, forearms:FRONT.forearms, lowback:'M1 86l7 5 6 13-13 3z', glutes:'M1 111c9-6 18-4 20 5 1 11-12 15-20 9z', hams:'M3 131l18-4c2 14 0 26-5 35H8c-4-9-5-20-5-31z', calves:'M7 166c10-4 14 6 10 20l-3 15h-3c-4-11-6-24-4-35z' };
const SIL = '<circle cx="0" cy="13" r="10"/><path d="M0 20h6v9c12 4 24 5 25 17l-9 24-3 22 3 24-22 6z"/><path d="M27 46l6 32 6 34" fill="none" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 116l1 46 0 42 4 5" fill="none" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>';
const figure = (set, x, cls) => { const half = `<g class="sil">${SIL}</g>${Object.entries(set).map(([m, d]) => `<path class="m ${cls(m)}" d="${d}"/>`).join('')}`; return `<g transform="translate(${x} 4)">${half}<g transform="scale(-1 1)">${half}</g></g>`; };
const bodyMap = (cls, label) => `<svg class="body" viewBox="0 0 210 226" role="img" aria-label="${h(label)}">${figure(FRONT, 52, cls)}${figure(BACK, 158, cls)}</svg>`;
const opts = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${h(n)}</option>`).join('');
const chips = (a, o, on) => `<div class="chips">${Object.entries(o).map(([k, n]) => `<button data-a="${a}" data-k="${k}" aria-pressed="${!!on(k)}">${h(n)}</button>`).join('')}</div>`;
const each = x => (x.f.includes('h') ? ' per hand' : '') + (x.f.includes('e') ? ', each side' : '');
const unitOf = x => x.f.includes('t') ? 'sec' : 'reps';
const amt = (x, r) => x.f.includes('t') ? (r >= 120 ? Math.round(r / 6) / 10 + ' min' : r + ' sec') : r;
const line = it => { const x = info(it), s = it.sets[0]; return s ? `${it.sets.length} × ${s.r} ${unitOf(x)}${s.w ? ` at ${s.w} ${S.active?.unit || S.profile.unit}` : ''}${each(x)}` : 'No sets'; };
const when = t => new Date(t).toLocaleDateString([], { weekday:'short', month:'short', day:'numeric', year:new Date(t).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
const mark = its => { const p = new Set(), s = new Set(); its.forEach(i => { const x = info(i); p.add(x.p); x.s.forEach(m => s.add(m)); }); return m => p.has(m) ? 'on' : s.has(m) ? 'half' : ''; };
const names = its => [...new Set((its.some(i => !soft(info(i))) ? its.filter(i => !soft(info(i))) : its).map(i => MUSCLES[info(i).p]).filter(Boolean))].slice(0, 4).join(', ');

// ---- screens -------------------------------------------------------------
function train() {
  if (S.active) return session();
  if (!S.plan) { S.plan = build(); cache(); }
  const p = S.profile, its = S.plan.items;
  return `<section class="field"><div class="wrap"><div class="hero"><div><h1>${h(S.plan.title)}</h1><p>${its.length} exercises, about ${minutes(its)} minutes</p><p class="sm">${h(names(its))}</p></div>${bodyMap(mark(its), 'Front and back of the body with today’s muscles highlighted: ' + names(its))}</div>
  <div class="picks"><label for="place">Where<select id="place" data-c="place">${opts(PLACES, p.place)}</select></label><label for="mins">How long<select id="mins" data-c="mins">${opts({ 15:'15 min', 20:'20 min', 30:'30 min', 45:'45 min', 60:'60 min', 75:'75 min', 90:'90 min' }, p.mins)}</select></label><label for="focus">Focus<select id="focus" data-c="focus">${opts(FOCUS, p.focus)}</select></label></div><button class="quick" data-a="quick"><b>Quick hit</b><span>${quickToday() || '1 or 2 minutes, no gear'}</span></button></div></section>
  <section class="wrap sec"><div class="head"><h2>Today’s exercises</h2><button class="link" data-a="shuffle">New mix</button></div>
  ${its.map((it, i) => `<div class="ex"><button data-a="look" data-i="${i}"><h3>${h(it.n)}</h3><span class="dim sm">${h(line(it))}</span></button><button class="icon" data-a="swap" data-i="${i}" aria-label="Swap ${h(it.n)}">${icon('swap')}</button></div>`).join('') || '<p class="dim" style="padding:14px 0">Nothing fits this place and focus yet. Add equipment in Setup, or add an exercise below.</p>'}
  <button class="link" style="margin-top:8px" data-a="add">Add an exercise</button>
  ${its.some(i => info(i).k === 'm') ? '' : '<p class="dim sm" style="margin-top:8px">Start with 5 minutes of easy movement and one light set of your first exercise.</p>'}</section>
  <div class="dock"><div class="wrap"><button class="btn go big" data-a="start"${its.length ? '' : ' disabled'}>Start workout</button></div></div>`;
}
function session() {
  const a = S.active, tot = a.items.reduce((n, i) => n + i.sets.length, 0), did = a.items.reduce((n, i) => n + i.sets.filter(s => s.d).length, 0);
  return `<section class="field"><div class="wrap"><h2 style="font-size:28px">${h(a.title)}</h2><p style="margin-top:4px">${did} of ${tot} sets done, <span id="clock">${elapsed()}</span></p><div class="meter"><i style="width:${tot ? did / tot * 100 : 0}%"></i></div></div></section>
  <section class="wrap">${a.items.map((it, i) => {
    const x = info(it), on = i === open, n = it.sets.filter(s => s.d).length;
    return `<article class="card"><div class="top"><button data-a="open" data-i="${i}" aria-expanded="${on}"><h3>${h(it.n)}</h3><span class="dim sm">${n === it.sets.length && n ? 'Done' : n ? `${n} of ${it.sets.length} sets done` : h(line(it))}</span></button><button class="icon" data-a="look" data-i="${i}" aria-label="Options for ${h(it.n)}">${icon('more')}</button></div>
    ${on ? `<div class="sets"><p class="sm">${h(x.cue)}</p>${it.why ? `<p class="dim sm">${h(it.why)}</p>` : ''}<div class="set hd"><span>Set</span><span>${a.unit}${x.f.includes('h') ? ' per hand' : ''}</span><span>${unitOf(x)}${x.f.includes('e') ? ' each side' : ''}</span><span>Done</span></div>
    ${it.sets.map((s, j) => `<div class="set${s.d ? ' done' : ''}"><b>${j + 1}</b><input id="w${i}-${j}" data-n="w" data-i="${i}" data-j="${j}" inputmode="decimal" autocomplete="off" aria-label="Weight, set ${j + 1}" placeholder="Body" value="${s.w || ''}"><input id="r${i}-${j}" data-n="r" data-i="${i}" data-j="${j}" inputmode="numeric" autocomplete="off" aria-label="${unitOf(x)}, set ${j + 1}" value="${s.r}"><button class="tick" data-a="tick" data-i="${i}" data-j="${j}" aria-pressed="${s.d}" aria-label="Set ${j + 1} done">${icon('tick')}</button></div>`).join('')}
    <div class="row"><button class="link" data-a="more" data-i="${i}">Add set</button>${it.sets.length > 1 ? `<button class="link" data-a="less" data-i="${i}">Remove set</button>` : ''}</div>${n < it.sets.length ? `<button class="btn big win" data-a="nailed" data-i="${i}">Done!</button>` : ''}</div>` : ''}</article>`; }).join('')}
  <button class="link" style="margin-top:8px" data-a="add">Add an exercise</button>
  <div class="row" style="margin-top:20px"><button class="btn big ${tot && did === tot ? 'win' : 'go'}" data-a="finish">${tot && did === tot ? 'All done! Finish workout' : 'Finish workout'}</button></div><button class="link bad" style="margin-top:10px" data-a="quit">Discard workout</button></section>`;
}
const elapsed = () => S.active ? Math.max(0, Math.floor((Date.now() - S.active.start) / 6e4)) + ' min' : '';
function progress() {
  const list = workouts(), rec = recovery(list), wk = list.filter(w => w.end > Date.now() - 7 * DAY), sets = {};
  wk.forEach(w => w.items.forEach(it => { const x = info(it), m = !soft(x) && x.p; if (m) sets[m] = (sets[m] || 0) + it.sets.length; }));
  const max = Math.max(1, ...Object.values(sets)), tired = Object.keys(rec).filter(m => rec[m] < 85).sort((a, b) => rec[a] - rec[b]);
  const ex = {}; list.forEach(w => w.items.forEach(it => { (ex[it.e] ??= { n:it.n, c:0 }).c++; }));
  return `<section class="field"><div class="wrap hero"><div><h1>Recovery</h1><p>${!list.length ? 'Everything is fresh. Muscles change colour here after you train them.' : tired.length ? tired.slice(0, 5).map(m => `${MUSCLES[m]} ${rec[m]}%`).join('<br>') : 'Everything is fresh and ready.'}</p>${tired.length ? '<p class="sm">Yellow is ready, coral needs rest. This is an estimate from your logged sets.</p>' : ''}</div>${bodyMap(m => rec[m] >= 85 ? 'on' : rec[m] >= 50 ? 'half' : 'low', 'Muscle recovery map')}</div></section>
  <div class="wrap"><section class="sec"><h2>Last 7 days</h2><div class="stats" style="margin-top:12px"><div><b>${wk.length}</b><span class="dim sm">workouts</span></div><div><b>${wk.reduce((n, w) => n + w.items.reduce((s, i) => s + i.sets.length, 0), 0)}</b><span class="dim sm">sets</span></div><div><b>${streak(list)}</b><span class="dim sm">week streak</span></div></div>
  <div style="margin-top:12px">${Object.entries(sets).sort((a, b) => b[1] - a[1]).map(([m, n]) => `<div class="bar"><span class="sm">${MUSCLES[m]}</span><div><i style="width:${n / max * 100}%"></i></div><span>${n}</span></div>`).join('')}</div></section>
  ${list.length ? `<section class="sec"><h2>Your lifts</h2><div class="chips">${Object.entries(ex).sort((a, b) => b[1].c - a[1].c).slice(0, 12).map(([id, e]) => `<button data-a="lift" data-k="${h(id)}">${h(e.n)}</button>`).join('')}</div></section>` : ''}
  <section class="sec"><h2>History</h2>${list.slice(0, shown).map(w => `<div class="ex"><button data-a="past" data-k="${h(w.id)}"><h3>${h(w.title)}</h3><span class="dim sm">${when(w.end)}, ${w.items.length} exercises</span></button></div>`).join('') || '<p class="dim" style="margin-top:8px">Your first finished workout will land here. You can also bring in your FitBod history from Setup.</p>'}${list.length > shown ? '<button class="link" data-a="older">Show older</button>' : ''}</section></div>`;
}
let shown = 20;
function streak(list) {
  const mon = t => { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.toDateString(); };
  const has = new Set(list.map(w => mon(w.end))), d = new Date(); let n = 0;
  if (!has.has(mon(d))) d.setDate(d.getDate() - 7);
  while (has.has(mon(d))) { n++; d.setDate(d.getDate() - 7); }
  return n;
}
function setup() {
  const p = S.profile, place = view || p.place, imp = Object.values(S.docs).filter(d => d.many).reduce((n, d) => n + d.many.length, 0);
  return `<section class="field"><div class="wrap"><h1>Setup</h1></div></section><div class="wrap">
  <section class="group"><h2>Goal</h2>${chips('goal', Object.fromEntries(Object.entries(GOALS).map(([k, g]) => [k, g.n])), k => k === p.goal)}</section>
  <section class="group"><h2>Experience</h2>${chips('level', LEVELS, k => k === p.level)}</section>
  <section class="group"><h2>Equipment</h2>${chips('view', { gym:'Gym', home:'Home' }, k => k === (place === 'none' ? 'home' : place))}<p class="dim sm" style="margin-top:12px">What’s there:</p>${chips('gear', GEAR, k => p.gear[place === 'none' ? 'home' : place].includes(k))}${place !== 'gym' && p.gear.home.includes('db') ? `<p class="dim sm" style="margin-top:12px">Dumbbell weights at home:</p>${chips('homeLb', Object.fromEntries([3, 5, 8, 10, 12, 15, 20, 25].map(w => [w, conv(w, 'lb', p.unit) + ' ' + p.unit])), k => p.homeLb.includes(+k))}` : ''}</section>
  <section class="group"><h2>Go easy on</h2><p class="dim sm">Leaves out exercises that load these most.</p>${chips('easy', EASY, k => p.easy.includes(k))}</section>
  <section class="group"><h2>Units</h2>${chips('unit', { lb:'Pounds', kg:'Kilograms' }, k => k === p.unit)}</section>
  <section class="group"><h2>FitBod history</h2><p class="dim sm" style="margin:4px 0 12px">${imp ? `${imp} FitBod workouts are in here. Importing again replaces them.` : 'Pick the CSV file FitBod exports, and your past weights will set your starting points.'}</p><label class="btn file">Choose file<input type="file" id="fitbod" accept=".csv,text/csv,text/plain"></label></section>
  ${p.hide.length ? `<section class="group"><h2>Never suggested</h2>${p.hide.map(id => `<div class="ex"><span style="padding:12px 0">${h(find(id)?.n || id)}</span><button class="link" data-a="unhide" data-k="${h(id)}">Bring back</button></div>`).join('')}</section>` : ''}
  ${self.HOMEAPP ? `<section class="group"><h2>Backup</h2><p class="dim sm" style="margin:4px 0 12px">One file with all your workouts and settings.</p><div class="row"><button class="btn" data-a="backup">Save backup</button><label class="btn file" style="justify-content:center">Restore<input type="file" id="restore" accept=".json,application/json"></label></div></section>` : ''}
  <p class="dim sm" style="padding:20px 0" id="sync">${syncText()}</p></div>`;
}
const syncText = () => self.HOMEAPP ? 'Saved on this phone only. Save a backup now and then, and before you delete the app or change phones.' : S.sync === 'saved' ? 'Saved to your private account, so it follows you to any device.' : S.sync === 'waiting' ? 'Saved on this device. It will sync when you’re back online.' : 'Saved on this device. Account sync isn’t connected yet.';

// ---- sheets --------------------------------------------------------------
const sheet = html => { const d = $('#sheet'); d.innerHTML = `<div class="in">${html}</div>`; if (!d.open) d.showModal(); d.scrollTop = 0; };
const close = () => $('#sheet').open && $('#sheet').close();
const sheetHead = (t, sub = '') => `<div class="head"><div><h2>${h(t)}</h2>${sub ? `<p class="dim sm">${h(sub)}</p>` : ''}</div><button class="icon" data-a="close" aria-label="Close">${icon('x')}</button></div>`;
const cur = () => S.active || S.plan;
function look(i, id) {
  const it = i != null ? cur().items[i] : null, x = it ? info(it) : find(id) || info({ e:id, n:workouts().flatMap(w => w.items).find(t => t.e === id)?.n });
  const list = past(x.id), best = !x.f.includes('z') && list.flatMap(p => p.sets).filter(s => s.w).sort((a, b) => e1(b) - e1(a))[0];
  sheet(`${sheetHead(x.n, [MUSCLES[x.p], ...x.s.map(m => MUSCLES[m])].filter(Boolean).join(', '))}
  ${x.cue ? `<p>${h(x.cue)}</p>` : ''}${best ? `<p><b>Best set:</b> ${best.w} ${S.profile.unit} × ${best.r}</p>` : ''}${x.f.includes('z') ? '' : chart(list)}
  ${list.length ? `<div>${list.slice(0, 5).map(p => `<p class="sm"><span class="dim">${when(p.at)}:</span> ${p.sets.map(s => (s.w ? s.w + '×' : '') + amt(x, s.r)).join(', ')}</p>`).join('')}</div>` : ''}
  <a class="link" style="padding:0" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent('how to ' + x.n)}">Watch how it’s done on YouTube</a>
  ${it ? `<div class="row"><button class="btn" data-a="swap" data-i="${i}">Swap</button>${i ? `<button class="btn" data-a="up" data-i="${i}">Move up</button>` : ''}<button class="btn" data-a="drop" data-i="${i}">Remove</button></div>` : ''}
  ${find(x.id) && !S.profile.hide.includes(x.id) ? `<button class="link bad" style="justify-self:start;padding:0" data-a="hide" data-k="${h(x.id)}">Never suggest this one</button>` : ''}`);
}
function chart(list) {
  const p = list.map(d => ({ at:d.at, v:Math.round(Math.max(...d.sets.map(s => s.w ? e1(s) : 0))) })).filter(d => d.v).reverse().slice(-30);
  if (p.length < 2) return '';
  const lo = Math.min(...p.map(d => d.v)), hi = Math.max(...p.map(d => d.v)), t0 = p[0].at, t1 = p.at(-1).at;
  const X = d => 8 + (d.at - t0) / (t1 - t0 || 1) * 304, Y = d => 112 - (d.v - lo) / (hi - lo || 1) * 80;
  return `<div><p class="sm"><b>Estimated one-rep max</b>, ${S.profile.unit}</p><svg class="chart" viewBox="0 0 320 150" role="img" aria-label="Estimated one-rep max from ${p[0].v} to ${p.at(-1).v}"><polyline points="${p.map(d => X(d) + ',' + Y(d)).join(' ')}" fill="none" stroke="var(--act)" stroke-width="3" stroke-linejoin="round"/><circle cx="${X(p.at(-1))}" cy="${Y(p.at(-1))}" r="6" fill="var(--coral)"/><text x="8" y="${Y(p[0]) - 12}">${p[0].v}</text><text x="312" y="${Y(p.at(-1)) - 12}" text-anchor="end">${p.at(-1).v}</text><text x="8" y="144">${when(t0)}</text><text x="312" y="144" text-anchor="end">${when(t1)}</text></svg></div>`;
}
function chooser(i) {
  const it = i != null ? cur().items[i] : null;
  custom = { i, q:'' };
  sheet(`${sheetHead(it ? 'Swap ' + it.n : 'Add an exercise')}<input type="search" id="find" placeholder="Search exercises" aria-label="Search exercises" autocomplete="off"><div id="found"></div>`);
  found();
}
function found() {
  const { i, q } = custom, it = i != null ? cur().items[i] : null, x = it && info(it), have = cur().items.map(t => t.e), words = q.toLowerCase().split(/\s+/).filter(Boolean);
  let list = all().filter(e => !have.includes(e.id) && words.every(w => (e.n + ' ' + (MUSCLES[e.p] || '')).toLowerCase().includes(w)));
  if (!q) list = x ? list.filter(e => (soft(x) ? e.k === x.k : !soft(e) && e.p === x.p) && usable(e)).sort((a, b) => (b.mv === x.mv) - (a.mv === x.mv) || (b.p === x.p) - (a.p === x.p)) : list.filter(usable);
  $('#found').innerHTML = list.slice(0, 40).map(e => `<div class="ex"><button data-a="choose" data-k="${h(e.id)}"><h3>${h(e.n)}</h3><span class="dim sm">${h([MUSCLES[e.p], e.g.map(g => GEAR[g]).join(' and ')].filter(Boolean).join(', '))}</span></button></div>`).join('') + (q.trim() ? `<div class="group" style="border:0"><p class="sm dim" style="margin-bottom:8px">Not listed? Add “${h(q.trim())}” as your own.</p><div class="row"><select id="own" style="flex:1" aria-label="Main muscle">${opts(MUSCLES, 'chest')}</select><button class="btn" data-a="own">Add mine</button></div></div>` : list.length ? '' : '<p class="dim">Nothing else matches your equipment. Search to see everything.</p>');
}
function pastSheet(id) {
  const w = workouts().find(w => w.id === id); if (!w) return;
  sheet(`${sheetHead(w.title, when(w.end) + (w.end - w.start > 6e4 ? `, ${Math.round((w.end - w.start) / 6e4)} min` : ''))}
  ${w.items.map(it => `<div><h3>${h(it.n)}</h3><p class="dim sm">${it.sets.map(s => (s.w ? `${s.w} ${w.unit} × ` : '') + amt(info(it), s.r)).join(', ')}</p></div>`).join('')}
  <div class="row"><button class="btn go" data-a="again" data-k="${h(id)}">Do it again</button><button class="btn" data-a="erase" data-k="${h(id)}">Delete</button></div>`);
}

// ---- actions -------------------------------------------------------------
const save = () => S.active ? put('active', S.active) : cache();
const setP = o => { put('profile', { ...S.profile, ...o }); };
const remix = () => { if (!S.active) { S.plan = null; } };
function toast(t, fn) { undo = fn; const e = $('#toast'); e.innerHTML = `<span>${h(t)}</span>${fn ? '<button data-a="undo">Undo</button>' : ''}`; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => e.hidden = true, 6000); }
const flip = (a, k) => a.includes(k) ? a.filter(x => x !== k) : [...a, k];
const A = {
  tab:d => { tab = d.k; view = null; render(); scrollTo(0, 0); },
  shuffle:() => { const old = S.plan; S.plan = build(); cache(); render(); toast('Here’s a new mix.', () => S.plan = old); },
  look:d => look(+d.i), lift:d => look(null, d.k), close, past:d => pastSheet(d.k), older:() => { shown += 30; render(); },
  swap:d => chooser(+d.i), add:() => chooser(null),
  choose:d => {
    const c = cur(), n = item(find(d.k)); if (S.active) n.sets.forEach(s => s.w = conv(s.w, S.profile.unit, S.active.unit));
    if (custom.i != null) { const o = c.items[custom.i], did = o.sets.filter(s => s.d); if (did.length) { o.sets = did; c.items.splice(custom.i + 1, 0, n); open = custom.i + 1; } else c.items[custom.i] = n; }
    else { c.items.push(n); open = c.items.length - 1; }
    save(); close(); render();
  },
  own:() => { const n = custom.q.trim().slice(0, 60), x = { id:'c' + Date.now(), n, p:$('#own').value, s:[], g:[], k:'i', mv:'c' + Date.now(), w:0, f:'', cue:'', mine:true }; setP({ custom:[...S.profile.custom, x] }); A.choose({ k:x.id }); },
  up:d => { const a = cur().items, i = +d.i; [a[i - 1], a[i]] = [a[i], a[i - 1]]; open = i - 1; save(); close(); render(); },
  drop:d => { const c = cur(), i = +d.i, [o] = c.items.splice(i, 1); open = Math.min(open, c.items.length - 1); save(); close(); render(); toast(o.n + ' removed.', () => { cur().items.splice(i, 0, o); save(); }); },
  hide:d => { setP({ hide:[...S.profile.hide, d.k] }); const c = cur(), i = c.items.findIndex(t => t.e === d.k && !t.sets.some(s => s.d)); if (i >= 0) { const x = info(c.items[i]), n = (soft(x) ? softPick(x.k, [x.p], c.items, 1) : rank(x.p, c.items, true))[0]; if (n) c.items[i] = item(n); else c.items.splice(i, 1); } save(); close(); render(); toast('Got it. You can bring it back in Setup.'); },
  unhide:d => { setP({ hide:S.profile.hide.filter(k => k !== d.k) }); render(); },
  start:() => { beepReady(); open = 0; const { title, items } = S.plan; put('active', { id:'w' + Date.now(), start:Date.now(), title, unit:S.profile.unit, place:S.profile.place, items }); render(); scrollTo(0, 0); },
  open:d => { open = open === +d.i ? -1 : +d.i; render(); },
  tick:d => {
    beepReady(); const i = +d.i, it = S.active.items[i], s = it.sets[+d.j]; s.d = !s.d;
    if (s.d) { it.sets.slice(+d.j + 1).forEach(n => { if (!n.d && !n.own) { n.w = s.w; } }); 
      onward(i); if (it.sets.every(n => n.d)) cheer(it.n); }
    save(); render(); clock();
  },
  nailed:d => {
    beepReady(); const i = +d.i, it = S.active.items[i], was = it.sets.map(s => s.d), id = S.active.id, had = rest;
    it.sets.forEach(s => s.d = true); onward(i); save(); render(); clock(); cheer(it.n);
    toast(`${was.filter(x => !x).length} sets logged.`, () => { const t = S.active?.id === id && S.active.items.find(t => t.e === it.e); if (!t) return; t.sets.forEach((s, j) => s.d = was[j] ?? s.d); open = S.active.items.indexOf(t); rest = had; save(); clock(); });
  },
  more:d => { const a = S.active.items[+d.i].sets; a.push({ ...a.at(-1), d:false }); save(); render(); },
  less:d => { S.active.items[+d.i].sets.pop(); save(); render(); },
  finish:() => {
    beepReady();
    const a = S.active, did = a.items.reduce((n, i) => n + i.sets.filter(s => s.d).length, 0), left = a.items.reduce((n, i) => n + i.sets.length, 0) - did;
    if (!did) return toast('Tick off at least one set first.');
    if (!left) return A.done();
    sheet(`${sheetHead('Finish now?', `${left} sets aren’t ticked. Only finished sets are saved.`)}<div class="row"><button class="btn go" data-a="done">Finish</button><button class="btn" data-a="close">Keep going</button></div>`);
  },
  done:() => {
    const a = S.active, items = a.items.map(it => ({ e:it.e, n:it.n, t:it.t, sets:it.sets.filter(s => s.d).map(s => ({ w:s.w, r:s.r })) })).filter(it => it.sets.length);
    const best = items.filter(it => { const old = past(it.e).flatMap(p => p.sets).filter(s => s.w), now = it.sets.filter(s => s.w).map(s => e1({ w:conv(s.w, a.unit, S.profile.unit), r:s.r })); return !info(it).f.includes('z') && old.length && now.length && Math.max(...now) > Math.max(...old.map(e1)) + .5; }).map(it => it.n);
    const w = { id:a.id, title:a.title, start:a.start, end:Date.now(), unit:a.unit, place:a.place || 'gym', items }, vol = Math.round(items.reduce((n, it) => n + it.sets.reduce((s, x) => s + (/[tz]/.test(info(it).f) ? 0 : x.w * x.r * (info(it).f.includes('h') ? 2 : 1)), 0), 0));
    put(w.id, w); put('active', null); S.plan = null; cache(); rest = null; tab = 'progress'; render(); clock(); scrollTo(0, 0);
    sheet(`${sheetHead('Workout saved', w.title)}<div class="stats"><div><b>${Math.max(1, Math.round((w.end - w.start) / 6e4))}</b><span class="dim sm">minutes</span></div><div><b>${items.reduce((n, i) => n + i.sets.length, 0)}</b><span class="dim sm">sets</span></div><div><b>${vol.toLocaleString()}</b><span class="dim sm">${a.unit} lifted</span></div></div>${best.length ? `<p><b>New best:</b> ${h(best.join(', '))}</p>` : ''}<button class="btn go big" data-a="close">Done</button>`);
    party(best.length ? 'New best!' : 'Workout done!', true);
  },
  quit:() => { const a = S.active; put('active', null); rest = null; render(); clock(); scrollTo(0, 0); toast('Workout discarded.', () => put('active', a)); },
  again:d => { const w = workouts().find(w => w.id === d.k); if (S.active) return toast('Finish your current workout first.'); S.plan = { title:w.title, items:w.items.map(it => { const x = info(it), n = item(x); n.sets = it.sets.map(() => ({ ...n.sets[0] })); return n; }) }; cache(); tab = 'train'; close(); render(); scrollTo(0, 0); },
  erase:d => { const w = workouts().find(w => w.id === d.k), old = clean(S.docs[w.doc]); put(w.doc, old.many ? { ...old, many:old.many.filter(m => m.id !== d.k) } : null); close(); render(); toast('Workout deleted.', () => put(w.doc, old)); },
  goal:d => { setP({ goal:d.k }); remix(); render(); }, level:d => { setP({ level:d.k }); remix(); render(); },
  view:d => { view = d.k; render(); },
  gear:d => { const k = view || (S.profile.place === 'none' ? 'home' : S.profile.place); setP({ gear:{ ...S.profile.gear, [k]:flip(S.profile.gear[k], d.k) } }); remix(); render(); },
  homeLb:d => { setP({ homeLb:flip(S.profile.homeLb, +d.k).sort((a, b) => a - b) }); remix(); render(); },
  easy:d => { setP({ easy:flip(S.profile.easy, d.k) }); remix(); render(); }, unit:d => { setP({ unit:d.k }); remix(); render(); },
  undo:() => { $('#toast').hidden = true; undo?.(); undo = null; cache(); render(); },
  plus:() => { rest.end += 15e3; rest.rang = false; clock(); }, skip:() => { rest = null; clock(); }
};
// ---- backup, only in the Home Screen version ----
A.backup = async () => {
  const d = new Date(), name = `workouts-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
  const file = new File([JSON.stringify({ app:'workouts', v:1, profile:S.profile, active:S.active, docs:S.docs })], name, { type:'application/json' });
  if (navigator.canShare?.({ files:[file] })) { try { await navigator.share({ files:[file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
};
async function restore(f) {
  const b = JSON.parse(await f.text());
  if (b?.app !== 'workouts' || typeof b.docs !== 'object' || !b.profile) return toast('That isn’t a backup from this app.');
  const old = clean({ profile:S.profile, active:S.active, docs:S.docs, plan:S.plan });
  Object.assign(S, { profile:upgrade(b.profile), active:b.active || null, docs:b.docs, plan:null }); cache(); render();
  toast('Backup restored.', () => Object.assign(S, old));
}
async function importFile(f) {
  const res = f && readFitbod(await f.text());
  if (!res || !res.list.length) return toast('That doesn’t look like a FitBod export. Try the CSV file.');
  for (const k in S.docs) if (S.docs[k].many) put(k, null);
  for (let i = 0; i < res.list.length; i += 40) put('f-' + i / 40, { many:res.list.slice(i, i + 40) });
  if (res.custom.length) setP({ custom:[...S.profile.custom, ...res.custom] });
  remix(); render();
  sheet(`${sheetHead('FitBod history is in')}<div class="stats"><div><b>${res.list.length}</b><span class="dim sm">workouts</span></div><div><b>${res.sets.toLocaleString()}</b><span class="dim sm">sets</span></div><div><b>${new Set(res.list.flatMap(w => w.items.map(i => i.e))).size}</b><span class="dim sm">exercises</span></div></div><p>Your suggested weights now start from what you last lifted.</p>${res.custom.length ? `<p class="dim sm">${res.custom.length} exercises weren’t in this app’s library. Their history is kept and you can add them by searching.</p>` : ''}<button class="btn go big" data-a="close">Done</button>`);
}

// ---- quick hits: one small movement, one or two minutes -------------------
const KINDS = { any:'Anything', s:'Stretch', barre:'Barre', m:'Move' };
let quick = null, lock = null;
const kindOf = x => x.k === 's' ? 's' : x.mv === 'barre' ? 'barre' : 'm';
const quickToday = () => { const n = S.profile.quick.filter(t => new Date(t).toDateString() === new Date().toDateString()).length; return n ? `${n} done today` : ''; };
const seenQuick = [];
function quickPick() {
  const p = S.profile, pool = all().filter(x => soft(x) && !x.g.length && !p.hide.includes(x.id) && !p.easy.some(f => x.f.includes(f)) && (p.quickKind === 'any' || kindOf(x) === p.quickKind));
  // Pick the kind first, so barre and stretching come up as often as general movement.
  const kinds = [...new Set(pool.map(kindOf))], kind = kinds[Math.floor(Math.random() * kinds.length)], some = pool.filter(x => kindOf(x) === kind);
  const fresh = some.filter(x => !seenQuick.includes(x.id)), from = fresh.length ? fresh : some.filter(x => x.id !== quick?.x.id), x = from[Math.floor(Math.random() * from.length)] || some[0];
  seenQuick.push(x.id); if (seenQuick.length > 12) seenQuick.shift();
  quick = { x, state:'ready' };
}
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function quickSheet() {
  const p = S.profile, { x, state } = quick, week = p.quick.filter(t => t > Date.now() - 7 * DAY).length, two = x.f.includes('e');
  sheet(`${sheetHead('Quick hit')}
  <div class="qcard"><div><p class="sm">${KINDS[kindOf(x)]}</p><h2>${h(x.n)}</h2></div>${bodyMap(mark([{ e:x.id }]), 'Muscles used: ' + [x.p, ...x.s].map(m => MUSCLES[m]).join(', '))}</div>
  <p>${h(x.cue)}</p>
  ${state === 'done' ? `<p><b>${week} quick ${week === 1 ? 'hit' : 'hits'} this week.</b></p><div class="row"><button class="btn win" data-a="another">One more</button><button class="btn" data-a="close">That’s it</button></div>`
  : state === 'on' ? `<div class="qtime" role="timer"><b id="qleft"></b><span id="qside" class="dim"></span></div><div class="meter" style="margin:0"><i id="qbar"></i></div><button class="btn big" data-a="qstop">Stop</button>`
  : `<p class="dim sm">${two ? 'I’ll tell you when to switch sides.' : 'Keep an easy rhythm until the timer ends.'}</p><button class="btn big win" data-a="qgo">Start ${p.quickLen} ${p.quickLen === 1 ? 'minute' : 'minutes'}</button><button class="btn" data-a="another">Something else</button>
  <div>${chips('qlen', { 1:'1 minute', 2:'2 minutes' }, k => +k === p.quickLen)}${chips('qkind', KINDS, k => k === p.quickKind)}</div>`}`);
  if (state === 'on') quickTick();
}
function quickTick() {
  if (quick?.state !== 'on') return;
  const left = Math.ceil((quick.end - Date.now()) / 1e3), el = $('#qleft');
  if (left <= 0) {
    quick.state = 'done'; lock?.release?.().catch(() => {}); lock = null;
    setP({ quick:[...S.profile.quick, Date.now()].slice(-500) }); render(); quickSheet(); cheer(quick.x.n); return;
  }
  if (!el) return;
  const half = quick.x.f.includes('e') && quick.end - Date.now() <= quick.len / 2;
  if (half && !quick.half) { quick.half = true; beep(); }
  el.textContent = mmss(left); $('#qside').textContent = quick.x.f.includes('e') ? (half ? 'Second side' : 'First side') : '';
  $('#qbar').style.width = 100 - (quick.end - Date.now()) / quick.len * 100 + '%';
}
Object.assign(A, {
  quick:() => { quickPick(); quickSheet(); }, another:() => { quickPick(); quickSheet(); },
  qlen:d => { setP({ quickLen:+d.k }); quickSheet(); },
  qkind:d => { setP({ quickKind:d.k }); if (d.k !== 'any' && kindOf(quick.x) !== d.k) quickPick(); quickSheet(); },
  qgo:() => { beepReady(); const len = S.profile.quickLen * 6e4; Object.assign(quick, { state:'on', len, end:Date.now() + len, half:false }); navigator.wakeLock?.request('screen').then(l => quick?.state === 'on' ? lock = l : l.release()).catch(() => {}); quickSheet(); },
  qstop:() => { quick.state = 'ready'; lock?.release?.().catch(() => {}); lock = null; quickSheet(); }
});
$('#sheet').addEventListener('close', () => { quick = null; lock?.release?.().catch(() => {}); lock = null; });

// ---- the reward ----------------------------------------------------------
// After a set or a whole exercise is ticked: start the rest timer and open the next unfinished exercise.
function onward(i) {
  const a = S.active.items, todo = t => t.sets.some(s => !s.d);
  rest = a.some(todo) ? { end:Date.now() + a[i].rest * 1e3, rang:false } : null;
  if (!todo(a[i])) { const nx = a.findIndex((t, k) => k > i && todo(t)); open = nx >= 0 ? nx : a.findIndex(todo); }
}
const WORDS = ['Nailed it!', 'Strong!', 'Boom!', 'Crushed it!', 'Yes!', 'That’s how it’s done!'];
let word = Math.floor(Math.random() * WORDS.length);
const cheer = name => party(WORDS[word++ % WORDS.length], false, name);
function party(text, big, sub = '') {
  document.querySelectorAll('.party').forEach(e => e.remove());
  const box = document.createElement('div'), host = $('#sheet').open ? $('#sheet') : document.body;
  box.className = 'party' + (big ? ' large' : ''); box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `<canvas></canvas><p><b>${h(text)}</b>${sub ? `<span>${h(sub)}</span>` : ''}</p>`; host.append(box);
  setTimeout(() => box.remove(), big ? 3600 : 1900); tune(big);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = box.firstChild, g = c.getContext('2d'), r = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
  c.width = W * r; c.height = H * r; g.scale(r, r);
  const colours = ['#e9f547', '#ff6a55', '#8290ff', '#ffffff', '#ffc24d'], bits = Array.from({ length:big ? 170 : 80 }, (_, i) => {
    const side = big ? i % 2 : .5, a = big ? (side ? Math.PI * 1.32 : Math.PI * 1.68) + (Math.random() - .5) * .7 : Math.random() * Math.PI * 2, v = (big ? 620 : 260) + Math.random() * (big ? 620 : 420);
    return { x:side * W, y:big ? H * .75 : H * .42, vx:Math.cos(a) * v, vy:Math.sin(a) * v - (big ? 0 : 160), s:6 + Math.random() * 7, c:colours[i % 5], t:Math.random() * 6, w:4 + Math.random() * 8 };
  });
  let last = performance.now(); const end = last + (big ? 3400 : 1700);
  requestAnimationFrame(function draw(now) {
    if (!box.isConnected || now > end) return;
    const dt = Math.min(.04, (now - last) / 1e3); last = now; g.clearRect(0, 0, W, H); g.globalAlpha = Math.min(1, (end - now) / 500);
    for (const b of bits) { b.vy += 900 * dt; b.vx *= 1 - 1.2 * dt; b.vy *= 1 - .9 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.t += b.w * dt; g.save(); g.translate(b.x, b.y); g.rotate(b.t); g.scale(1, Math.cos(b.t * 1.7)); g.fillStyle = b.c; g.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * .66); g.restore(); }
    requestAnimationFrame(draw);
  });
}
function tune(big) {
  try {
    navigator.vibrate?.(big ? [80, 60, 80, 60, 200] : 60);
    (big ? [523, 659, 784, 1047, 784, 1047] : [659, 880, 1175]).forEach((f, i, a) => {
      const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime + i * (big ? .13 : .08), len = i === a.length - 1 ? .5 : .16;
      o.type = 'triangle'; o.frequency.value = f; v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(.22, t + .015); v.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(v).connect(audio.destination); o.start(t); o.stop(t + len + .02);
    });
  } catch (e) {}
}

// ---- timer, wiring -------------------------------------------------------
function beepReady() { try { audio ??= new AudioContext(); audio.resume(); } catch (e) {} }
function beep() { try { [0, .25, .5].forEach(t => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 880; g.gain.value = .2; o.connect(g).connect(audio.destination); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + .13); }); navigator.vibrate?.(300); } catch (e) {} }
function clock() {
  const c = $('#clock'), e = $('#rest'); if (c) c.textContent = elapsed();
  if (!rest || !S.active) { e.hidden = true; return; }
  const s = Math.ceil((rest.end - Date.now()) / 1e3);
  if (s <= 0 && !rest.rang) { rest.rang = true; if (s > -3) beep(); }
  if (s < -20) { rest = null; e.hidden = true; return; }
  if (e.hidden || !e.firstChild) { e.innerHTML = '<div class="wrap"><b></b><button data-a="plus">+15 sec</button><button data-a="skip">Skip</button></div>'; e.hidden = false; }
  e.querySelector('b').textContent = s > 0 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Go';
}
function render() {
  $('#app').innerHTML = ({ train, progress, setup })[tab]();
  $('#nav').innerHTML = Object.entries(TABS).map(([k, n]) => `<button data-a="tab" data-k="${k}"${k === tab ? ' aria-current="page"' : ''}>${k === 'train' && S.active ? 'Workout' : n}</button>`).join('');
}
document.addEventListener('click', e => {
  if (e.target.id === 'sheet') return close();
  const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a](b.dataset);
});
document.addEventListener('change', e => {
  const t = e.target, c = t.dataset.c;
  if (t.id === 'fitbod') { importFile(t.files[0]).catch(() => toast('That file couldn’t be read.')); return; }
  if (t.id === 'restore') { restore(t.files[0]).catch(() => toast('That file couldn’t be read.')); return; }
  if (c) { setP({ [c]:c === 'mins' ? +t.value : t.value }); remix(); render(); $('#' + c)?.focus(); }
});
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'find') { custom.q = t.value; found(); }
  if (d.n && S.active) { const s = S.active.items[+d.i].sets[+d.j], v = parseFloat(t.value.replace(',', '.')); s[d.n] = v >= 0 && v < 5000 ? (d.n === 'r' ? Math.round(v) : v) : 0; if (d.n === 'w') s.own = true; save(); }
});
document.addEventListener('focusin', e => { if (e.target.dataset?.n) e.target.select(); });
onChange = kind => {
  if (kind === 'sync') { const s = $('#sync'); if (s) s.textContent = syncText(); return; }
  if (document.activeElement?.dataset?.n || $('#sheet').open) return;
  if (!S.active && !S.plan?.items.length) S.plan = null;
  render();
};
const hot = self.claude?.hot;
const start = d => {
  readCache();
  if (d?.S && !S.active && !Object.keys(S.docs).length) Object.assign(S, d.S);
  if (d?.tab) { tab = d.tab; open = d.open; rest = d.rest; }
  render(); clock(); setInterval(() => { clock(); quickTick(); }, 500); connect();
};
hot?.snapshot?.(() => clean({ S, tab, open, rest }));
if (hot?.ready) hot.ready(start); else start(hot?.data);
}
