// Saves to this browser first, then to the page's private per-person database.
// Anything not yet confirmed stays in S.dirty and is retried, so a gym with no signal loses nothing.
const KEY = 'workout-app-v1';
const MUSCLES = { quads:'Quads', hams:'Hamstrings', glutes:'Glutes', calves:'Calves', chest:'Chest', back:'Lats', upper:'Upper back', lowback:'Lower back', shoulders:'Shoulders', biceps:'Biceps', triceps:'Triceps', forearms:'Forearms', abs:'Core' };
const GEAR = { db:'Dumbbells', bench:'Bench', bar:'Barbell', rack:'Squat rack', cable:'Cables', mach:'Machines', kb:'Kettlebell', pull:'Pull-up bar', band:'Bands', ball:'Exercise or medicine ball' };
const defaults = () => ({ unit:'lb', goal:'general', level:'some', place:'gym', mins:45, focus:'auto',
  gear:{ gym:['db','bench','cable','mach','kb'], home:['db','band'], none:[] }, homeLb:[5, 8], easy:[], hide:[], custom:[], quick:[], quickLen:1, quickKind:'any', v:2, u:0 });
// Profiles saved before v2 get the new Home equipment. Everything else in them is kept.
const upgrade = p => ({ ...defaults(), ...p, ...((p?.v || 1) < 2 ? { v:2, homeLb:[5, 8], gear:{ ...defaults().gear, ...p?.gear, home:['db', 'band'] } } : {}) });
const S = { profile:defaults(), active:null, docs:{}, dirty:{}, uid:null, plan:null, sync:'local' };
let db = null, base = '', flushing = false, edits = 0, onChange = () => {};
const clean = o => JSON.parse(JSON.stringify(o));

function cache() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage may be blocked or full */ }
}
function readCache() {
  try { const c = JSON.parse(localStorage.getItem(KEY)); if (c) { Object.assign(S, c); S.profile = c.profile.u ? upgrade(c.profile) : defaults(); if ((c.profile.v || 1) < 2) S.plan = null; S.sync = 'local'; } } catch (e) {}
}
const local = { profile:v => S.profile = upgrade(v), active:v => S.active = v?.id ? v : null };
function apply(k, v) {
  if (local[k]) local[k](v); else if (v) S.docs[k] = v; else delete S.docs[k];
}
// k is 'profile', 'active' or a workout document id. v = null deletes.
function put(k, v) {
  edits++; v = v && clean(v);
  if (v) v.u = Date.now();
  apply(k, v); if (!self.HOMEAPP) S.dirty[k] = v; cache(); clearTimeout(put.t); put.t = setTimeout(flush, 500);
}
const ref = k => db.doc(base + (local[k] ? '/' + k : '/lists/workouts/' + k));
async function flush() {
  if (!db || flushing) return;
  flushing = true;
  try {
    let k;
    while ((k = Object.keys(S.dirty)[0]) !== undefined) {
      const v = S.dirty[k];
      if (v) await ref(k).set(v); else if (local[k]) await ref(k).set({ u: Date.now() }); else await ref(k).delete();
      if (S.dirty[k] === v) delete S.dirty[k];
    }
    S.sync = 'saved'; cache();
  } catch (e) { S.sync = 'waiting'; clearTimeout(put.r); put.r = setTimeout(flush, 15000); }
  flushing = false; onChange('sync');
}
async function pull() {
  if (!db || flushing) return;
  const at = edits;
  const [p, a, w] = await Promise.all([ref('profile').get(), ref('active').get(), db.collection(base + '/lists/workouts').get()]);
  if (at !== edits || flushing) return;
  if (p.exists && !('profile' in S.dirty)) apply('profile', p.data());
  if (a.exists && !('active' in S.dirty)) apply('active', a.data());
  if (!w.metadata?.fromCache || w.docs.length) {
    const d = {}; w.docs.forEach(x => d[x.id] = x.data());
    for (const k in S.dirty) if (!local[k]) { if (S.dirty[k]) d[k] = S.dirty[k]; else delete d[k]; }
    if (!Object.keys(S.docs).length && Object.keys(d).length) S.plan = null; // first history to arrive: plan again from it
    S.docs = d;
  }
  if (!Object.keys(S.dirty).length) S.sync = 'saved';
  cache(); onChange('data');
}
async function connect() {
  try {
    if (!self.claude?.use) return;
    const [d, u] = await Promise.all([claude.use('db'), claude.use('user')]);
    const id = d && u && await u.id();
    if (!id) return;
    if (S.uid && S.uid !== id) { Object.assign(S, { profile:defaults(), active:null, docs:{}, dirty:{}, plan:null }); onChange('data'); }
    S.uid = id; db = d; base = 'data/users/' + id;
    await pull(); flush();
  } catch (e) { S.sync = 'waiting'; onChange('sync'); setTimeout(() => db ? pull().then(flush).catch(() => {}) : connect(), 20000); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && db) pull().then(flush).catch(() => {}); });
addEventListener('online', flush);
// Every finished workout, newest first. Imported ones are stored many to a document.
const workouts = () => Object.entries(S.docs).flatMap(([k, d]) => d.many ? d.many.map(w => ({ ...w, doc:k })) : [{ ...d, doc:k }]).filter(w => w.items).sort((a, b) => b.end - a.end);
