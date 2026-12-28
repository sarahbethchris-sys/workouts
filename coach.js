// The coaching rules: recovery, weight suggestions, choosing exercises, reading a FitBod export.
const DAY = 864e5;
const GOALS = { strength:{ n:'Get stronger', c:[4,5,150], i:[3,8,90] }, muscle:{ n:'Build muscle', c:[4,8,120], i:[3,12,75] }, general:{ n:'General fitness', c:[3,10,90], i:[3,12,60] }, light:{ n:'Light and quick', c:[2,12,45], i:[2,15,45] } };
const LEVELS = { new:'New to lifting', some:'Some experience', lots:'Very experienced' };
const FOCUS = { auto:'Auto', full:'Full body', lower:'Lower body', upper:'Upper body', push:'Push', pull:'Pull', core:'Core' };
const PLAN = { full:['quads','back','chest','hams','shoulders','abs','glutes','upper','biceps','triceps'], lower:['quads','hams','glutes','calves','abs'], upper:['chest','back','shoulders','upper','biceps','triceps'], push:['chest','shoulders','triceps'], pull:['back','upper','biceps','lowback'], core:['abs','lowback','abs','glutes'] };
const PLACES = { gym:'Gym', home:'Home', none:'No equipment' };
const EASY = { k:'Knees', s:'Shoulders', b:'Lower back' };
const all = () => EX.concat(S.profile.custom);
const find = id => all().find(e => e.id === id);
const info = it => find(it.e) || { id:it.e, n:it.n, p:'', s:[], g:[], k:'i', mv:it.e, w:0, f:'', cue:'' };
const conv = (w, a, b) => a === b || !w ? w : Math.round((a === 'kg' ? w * 2.20462 : w / 2.20462) * 2) / 2;
const e1 = s => s.w * (1 + Math.min(s.r, 15) / 30);

function recovery(list = workouts(), now = Date.now()) {
  const tired = {};
  for (const w of list) {
    const h = (now - w.end) / 36e5; if (h > 80) continue;
    const load = {};
    for (const it of w.items) { const x = info(it); if (x.p) load[x.p] = (load[x.p] || 0) + it.sets.length; x.s.forEach(m => load[m] = (load[m] || 0) + it.sets.length * .4); }
    for (const m in load) { const l = Math.min(1, load[m] / 9); tired[m] = (tired[m] || 0) + l * Math.max(0, 1 - h / (24 + 48 * l)); }
  }
  return Object.fromEntries(Object.keys(MUSCLES).map(m => [m, Math.round(100 * (1 - Math.min(1, tired[m] || 0)))]));
}
function past(id) {
  const out = [];
  for (const w of workouts()) for (const it of w.items) if (it.e === id && it.sets.length) out.push({ at:w.end, t:it.t, sets:it.sets.map(s => ({ w:conv(s.w, w.unit, S.profile.unit), r:s.r })) });
  return out;
}
function suggest(x, t) {
  if (x.mv === 'cardio') return { w:0, r:past(x.id)[0]?.sets[0].r || 300, why:'' };
  if (x.f.includes('t')) t = 30;
  const kg = S.profile.unit === 'kg', last = past(x.id)[0], lvl = { new:1, some:1.4, lots:1.9 }[S.profile.level];
  const heavy = x.g.some(g => ['bar', 'mach', 'cable'].includes(g)) || (last ? Math.max(...last.sets.map(s => s.w)) : x.w * lvl) >= 15;
  const step = kg ? (heavy ? 2.5 : 1) : heavy ? 5 : 2.5, floor = x.g.includes('bar') ? (kg ? 20 : 45) : step;
  if (last) {
    const top = Math.max(...last.sets.map(s => s.w)), work = last.sets.filter(s => s.w === top), low = Math.min(...work.map(s => s.r));
    if (!top) return { w:0, r: x.f.includes('t') ? Math.min(low + 5, 120) : Math.min(low + 1, 25), why:'Last time: ' + low + (x.f.includes('t') ? ' sec' : ' reps') };
    if (x.f.includes('z')) return { w:top, r:t, why:`Last time: ${top} ${S.profile.unit} of help × ${low}` };
    const est = Math.max(...work.map(e1)) / (1 + t / 30);
    let w = low >= t ? Math.max(top + step, Math.min(est, top * 1.1)) : low >= t - 2 ? top : Math.min(top, est);
    const gap = Date.now() - past(x.id)[0].at > 60 * DAY; if (gap) w = Math.min(w, top * .9);
    return { w:Math.max(step, Math[low >= t && !gap ? 'floor' : 'round'](w / step) * step), r:t, why:`Last time: ${top} ${S.profile.unit} × ${low}${gap ? ', a while ago, so a little lighter' : ''}` };
  }
  if (!x.w) return { w:0, r:x.f.includes('t') ? { new:20, some:30, lots:45 }[S.profile.level] : t, why:x.imported ? 'First time here' : '' };
  return { w:Math.max(floor, Math.round(conv(x.w, 'lb', S.profile.unit) * lvl / step) * step), r:x.f.includes('t') ? 30 : t, why:'Starting guess, adjust freely' };
}
function item(x) {
  const [n, t, rest] = GOALS[S.profile.goal][x.k], g = suggest(x, t);
  return { e:x.id, n:x.n, t:g.r, rest, why:g.why, sets:Array.from({ length:x.mv === 'cardio' ? 1 : n }, () => ({ w:g.w, r:g.r, d:false })) };
}
const usable = x => {
  const p = S.profile, have = p.gear[p.place];
  return x.g.every(g => have.includes(g)) && !p.hide.includes(x.id) && !p.easy.some(f => x.f.includes(f)) && !(p.level === 'new' && x.f.includes('a'));
};
function pickFocus(rec, list) {
  const avg = a => a.reduce((s, m) => s + rec[m], 0) / a.length;
  if (!list.length || Object.values(rec).every(r => r >= 85)) return 'full';
  return ['lower', 'upper', 'push', 'pull'].map(f => [f, avg(PLAN[f].slice(0, 3)) + (f.length > 4 ? 2 : 0)]).sort((a, b) => b[1] - a[1])[0][0];
}
function rank(m, taken, relax) {
  const seen = {}, often = {}; workouts().slice(0, 80).forEach((w, i) => w.items.forEach(it => { seen[it.e] ??= i; often[it.e] = (often[it.e] || 0) + 1; }));
  return all().filter(x => x.p === m && !x.imported && usable(x) && !taken.some(t => t.e === x.id || (!relax && info(t).mv === x.mv)))
    .map(x => [x, Math.random() + (x.k === 'c' ? .7 : 0) + (x.w ? .6 : 0) - (x.f.includes('a') ? .8 : 0) + (seen[x.id] === 0 ? -.7 : 0) + Math.min(.9, (often[x.id] || 0) * .12)])
    .sort((a, b) => b[1] - a[1]).map(a => a[0]);
}
function build() {
  const p = S.profile, list = workouts(), rec = recovery(list), focus = p.focus === 'auto' ? pickFocus(rec, list) : p.focus;
  let ms = PLAN[focus]; if (p.focus === 'auto') { const ok = ms.filter(m => rec[m] >= 50); if (ok.length > 1) ms = ok; }
  const items = [], each = x => { const [n, , r] = GOALS[p.goal][x.k]; return n * (40 + r) + 40; };
  let left = (p.mins - 5) * 60, dry = 0;
  for (let i = 0; dry < ms.length && items.length < 10; i++) {
    const x = rank(ms[i % ms.length], items, i >= ms.length)[0];
    if (!x) { dry++; continue; }
    dry = 0;
    if (each(x) > left + 90 && items.length > 1) break;
    left -= each(x); items.push(item(x));
  }
  const o = it => { const x = info(it); return x.p === 'abs' || x.p === 'lowback' ? 2 : x.k === 'c' ? 0 : 1; };
  items.sort((a, b) => o(a) - o(b));
  // Short sessions keep the exercises and drop sets until they fit.
  while (minutes(items) > p.mins + 3) { const it = items.filter(i => i.sets.length > 2).sort((a, b) => b.sets.length - a.sets.length)[0]; if (!it) break; it.sets.pop(); }
  return { focus, title:focus === 'core' ? 'Core' : FOCUS[focus], items };
}
const minutes = its => Math.round(5 + its.reduce((s, it) => s + it.sets.length * (40 + it.rest) + 40, 0) / 60);

// ---- FitBod export -------------------------------------------------------
const norm = n => n.toLowerCase().replace(/[^a-z ]+/g, ' ').replace(/\b(\w{3,}?)s\b/g, '$1').split(/\s+/).filter(Boolean).sort().join(' ');
const ALIAS = { 'Barbell Back Squat':'sq-back', 'Bodyweight Squat':'sq-air', 'Barbell Deadlift':'deadlift', 'Barbell Romanian Deadlift':'rdl-bar', 'Bicep Curl':'curl-db', 'Dumbbell Hammer Curl':'hammer', 'Hammer Curls':'hammer', 'Dumbbell Incline Bench Press':'incline-db', 'Cable Row':'row-c', 'Tricep Pushdown':'pushdown', 'Cable Rope Tricep Extension':'pushdown', 'Bulgarian Split Squat':'split-db', 'Dumbbell Lunges':'lunge-db', 'Barbell Row':'row-bar', 'Machine Fly':'pecdeck', 'Machine Chest Fly':'pecdeck', 'Overhead Press':'ohp', 'Lateral Raise':'latraise', 'Crunches':'crunch', 'Machine Bench Press':'chestpress', 'Dumbbell Goblet Squat':'sq-goblet', 'Lunge':'lunge-rev', 'Calf Raise':'calf', "Prone Y's":'ytw', 'Machine Hip Abductor':'abduct', 'Loop Band Bicep Curl':'curl-b', 'Dumbbell Kickbacks':'kick-db', 'Dumbbell Glute Bridge':'bridge-db', 'Back Extensions':'backext', 'Single Arm Dumbbell Row':'row-db', 'Kettlebell Goblet Squat':'sq-goblet', 'Lat Pull Down':'pulldown', 'Air Squats':'sq-air', 'Hanging Leg Raise':'kneeraise', 'Barbell Bicep Curl':'curl-bar' };
const GUESS = [[/leg curl|hamstring|romanian|deadlift|good morning/, 'hams'], [/calf/, 'calves'], [/glute|hip|kickback|swing|clam/, 'glutes'], [/tricep|dip|skull|pushdown/, 'triceps'], [/curl|bicep/, 'biceps'], [/squat|lunge|leg press|leg extension|step up/, 'quads'], [/face pull|rear|shrug|pull apart|trap/, 'upper'], [/pulldown|pull down|pull up|pullup|chin|row|lat pull/, 'back'], [/lateral raise|shoulder|overhead|front raise|arnold|military/, 'shoulders'], [/bench|chest|push up|fly|pec/, 'chest'], [/back extension|superman|hyperext/, 'lowback'], [/plank|crunch|sit up|ab |abs|core|twist|knee raise|leg raise|bug|climber/, 'abs']];
function csv(text) {
  const rows = [[]]; let c = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const h = text[i];
    if (q) { if (h === '"') { if (text[i + 1] === '"') { c += h; i++; } else q = false; } else c += h; }
    else if (h === '"') q = true;
    else if (h === ',') { rows.at(-1).push(c); c = ''; }
    else if (h === '\n') { rows.at(-1).push(c.replace(/\r$/, '')); c = ''; rows.push([]); }
    else c += h;
  }
  rows.at(-1).push(c); return rows.filter(r => r.length > 1);
}
function readFitbod(text) {
  const [head, ...rows] = csv(text.replace(/^\uFEFF/, '')), H = head ? head.map(h => h.trim().toLowerCase()) : [];
  const col = re => H.findIndex(h => re.test(h)), D = col(/^date/), E = col(/^exercise/), R = col(/^reps/), W = col(/^weight/), T = col(/^duration/), U = col(/warm/);
  if (D < 0 || E < 0 || R < 0) return null;
  const from = /lb/.test(H[W] || '') ? 'lb' : 'kg', unit = S.profile.unit, custom = [], days = {}, map = {};
  EX.forEach(x => map[norm(x.n)] = x); for (const a in ALIAS) map[norm(a)] ??= find(ALIAS[a]);
  S.profile.custom.forEach(x => map[norm(x.n)] ??= x);
  let sets = 0;
  for (const r of rows) {
    const m = /(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d):(\d\d))?/.exec(r[D] || ''), name = (r[E] || '').trim().slice(0, 80);
    if (!m || !name || /true/i.test(r[U] || '')) continue;
    const reps = Math.round(+r[R]) || 0, secs = Math.round(+r[T]) || 0; if (!reps && !secs) continue;
    const key = norm(name) || name.toLowerCase();
    if (!Object.hasOwn(map, key)) { const g = GUESS.find(([re]) => re.test(name.toLowerCase())); map[key] = { id:'x-' + key.replace(/ /g, '-'), n:name, p:g ? g[1] : '', s:[], g:[], k:'i', mv:'x-' + key, w:0, f:reps ? '' : 't', cue:'', imported:true }; custom.push(map[key]); }
    const x = map[key], at = m[4] ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) : +new Date(+m[1], m[2] - 1, +m[3], 12);
    const L = new Date(at), day = L.getFullYear() * 1e4 + (L.getMonth() + 1) * 100 + L.getDate(); // FitBod writes UTC
    const w = days[day] ??= { id:'f' + day, title:'From FitBod', start:at, end:at, unit, items:[] };
    w.start = Math.min(w.start, at); w.end = Math.max(w.end, at);
    let it = w.items.find(i => i.e === x.id); if (!it) w.items.push(it = { e:x.id, n:x.n, t:reps || secs, sets:[] });
    const kg = Math.max(0, +r[W] || 0), exact = from === unit ? kg : from === 'kg' ? kg * 2.20462 : kg / 2.20462;
    it.sets.push({ w:Math.round(exact * 2) / 2, r:reps || secs }); sets++;
  }
  for (const w of Object.values(days)) {
    const c = {}; w.items.forEach(it => { const p = [...EX, ...S.profile.custom, ...custom].find(x => x.id === it.e).p; if (p) c[p] = (c[p] || 0) + it.sets.length; });
    w.title = Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 2).map(m => MUSCLES[m]).join(' and ') || 'Cardio';
  }
  return { list:Object.values(days).sort((a, b) => a.start - b.start), custom, sets };
}
