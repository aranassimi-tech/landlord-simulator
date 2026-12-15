// Landlord Simulator — UI
{
const L = LL, A = L.art;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const app = { S: null, sel: -1, speed: 1, acc: 0, last: 0, walkers: {}, queue: [], lay: null, db: null, uid: null, chars: [] };
window.__app = app;
setTimeout(() => { window.__dbg = { settings, SND, MUS }; }, 0);
const DAY_MS = 10000;
const SET_DEF = { bgRun: false, dayLen: 10, pauseOn: 'all', textSize: 'normal', calm: false, faces: true, tips: true, autosave: 'month', sound: true, music: true, vol: 90, sfxVol: 80, musVol: 70 };
// ---------------- soft UI sounds (synthesised, no files) ----------------
const SND = { ctx: null, last: {} };
function audio() {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  if (!SND.ctx) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { } // iPhone: play even with the silent switch on
    const c = SND.ctx = new AC(); const lim = c.createDynamicsCompressor(); lim.threshold.value = -12; lim.knee.value = 6; lim.ratio.value = 8; lim.attack.value = .003; lim.release.value = .2; lim.connect(c.destination);
    SND.master = c.createGain(); SND.master.connect(lim); SND.sfx = c.createGain(); SND.sfx.connect(SND.master); SND.mus = c.createGain(); SND.mus.connect(SND.master); setVolumes();
  }
  if (SND.ctx.state === 'suspended') SND.ctx.resume(); return SND.ctx;
}
function setVolumes() { if (!SND.ctx) return; const o = settings(); const v = x => Math.pow(Math.max(0, Math.min(100, x)) / 100, 1.6); SND.master.gain.value = v(o.vol) * 2; SND.sfx.gain.value = v(o.sfxVol) * 2.6; SND.mus.gain.value = v(o.musVol) * 3.2; }
// browsers only start sound after a tap: wake the audio on the first one
['pointerdown', 'touchend', 'keydown'].forEach(t => document.addEventListener(t, () => { if (settings().sound || settings().music) audio(); }, { capture: true, passive: true }));
function snd(kind) {
  try {
    if (!settings().sound) return; const now = performance.now(); if (now - (SND.last[kind] || 0) < (kind === 'tap' ? 40 : 120)) return; SND.last[kind] = now;
    const c = audio(); if (!c) return;
    const tone = (f, t0, dur, type, vol, f2) => { const o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, c.currentTime + t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, c.currentTime + t0 + dur); g.gain.setValueAtTime(0.0001, c.currentTime + t0); g.gain.exponentialRampToValueAtTime(vol, c.currentTime + t0 + .01); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur); o.connect(g); g.connect(SND.sfx); o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + .02); };
    ({
      tap: () => tone(660, 0, .05, 'sine', .05),
      rival: () => tone(370, 0, .08, 'square', .03, 440),
      gavel: () => { tone(180, 0, .07, 'square', .08); tone(150, .12, .1, 'square', .08); },
      pop: () => tone(520, 0, .09, 'sine', .07, 1100),
      sad: () => tone(420, 0, .14, 'triangle', .05, 260),
      coin: () => { tone(988, 0, .08, 'square', .03); tone(1319, .07, .22, 'square', .03); },
      mail: () => { tone(784, 0, .12, 'sine', .06); tone(1047, .1, .2, 'sine', .05); },
      event: () => { tone(523, 0, .1, 'triangle', .06); tone(659, .09, .1, 'triangle', .06); tone(784, .18, .18, 'triangle', .06); },
      bad: () => { tone(330, 0, .16, 'triangle', .07); tone(262, .14, .25, 'triangle', .07); }
    })[kind]();
  } catch (e) { }
}
document.addEventListener('click', e => { if (e.target.closest('button,.li,[data-k]')) snd('tap'); }, true);
// ---------------- calm lo-fi background music, generated (changes with the season) ----------------
const MUS = { next: 0, bar: 0, gain: null };
const PROG = { winter: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]], spring: [[48, 52, 55, 59], [57, 60, 64, 67], [50, 53, 57, 60], [55, 59, 62, 65]], summer: [[53, 57, 60, 64], [55, 59, 62, 67], [52, 55, 59, 62], [57, 60, 64, 67]], autumn: [[50, 53, 57, 60], [55, 59, 62, 65], [48, 52, 55, 59], [57, 60, 64, 67]] };
const PENTA = [0, 2, 4, 7, 9];
function musicUpdate() {
  const on = settings().music && app.S && !$('#menu').classList.contains('on') && !document.hidden;
  if (!on) { if (MUS.gain) { try { MUS.gain.gain.setTargetAtTime(0, SND.ctx.currentTime, .4); } catch (e) { } MUS.gain = null; } return; }
  try {
    if (!SND.ctx) return; const c = audio(); if (!c || c.state === 'suspended') return;
    if (!MUS.gain) { MUS.gain = c.createGain(); MUS.gain.gain.value = 0; MUS.gain.gain.setTargetAtTime(1, c.currentTime, 1); const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; MUS.gain.connect(lp); lp.connect(SND.mus); MUS.next = c.currentTime + .1; }
    const sea = L.season ? L.season(app.S) : 'spring'; const barLen = sea === 'winter' ? 3.2 : 2.6;
    while (MUS.next < c.currentTime + .6) {
      const ch = PROG[sea][MUS.bar % 4]; const t0 = MUS.next; const f = m => 440 * Math.pow(2, (m - 69) / 12);
      const note = (m, at, dur, vol, type) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f(m); o.detune.value = (Math.random() - .5) * 8; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .08); g.gain.exponentialRampToValueAtTime(0.0001, at + dur); o.connect(g); g.connect(MUS.gain); o.start(at); o.stop(at + dur + .05); };
      ch.forEach((m, k) => note(m, t0 + k * .03, barLen * .95, .018, 'triangle')); note(ch[0] - 12, t0, barLen * .9, .03, 'sine');
      for (let k = 0; k < 4; k++) if (Math.random() < .55) { const root = ch[0] + 12; note(root + PENTA[Math.floor(Math.random() * 5)], t0 + k * barLen / 4 + (Math.random() < .3 ? barLen / 8 : 0), barLen / 3, .02, 'sine'); }
      MUS.next += barLen; MUS.bar++;
    }
  } catch (e) { }
}
const settings = () => Object.assign({}, SET_DEF, (() => { try { return JSON.parse(localStorage.getItem('ll_settings')) || {}; } catch (e) { return {}; } })());
(() => { try { const o = JSON.parse(localStorage.getItem('ll_settings')); if (o && !o.sv) { o.sound = true; o.music = true; o.sv = 2; localStorage.setItem('ll_settings', JSON.stringify(o)); } } catch (e) { } })();
function setSetting(k, v) { const o = settings(); o[k] = v; try { localStorage.setItem('ll_settings', JSON.stringify(o)); } catch (e) { } applySettings(); }
function applySettings() { const o = settings(); setVolumes(); document.body.classList.toggle('large', o.textSize === 'large'); document.body.classList.toggle('calm', !!o.calm); document.body.classList.toggle('bgrun', !!o.bgRun); A.showFaces = o.faces; }
function seg(key, opts) { const v = settings()[key]; return `<div class="segc" data-set="${key}">${opts.map(([val, lab]) => `<button data-v="${val}" class="${String(v) === String(val) ? 'on' : ''}">${lab}</button>`).join('')}</div>`; }
function tog(key, lab, sub) { return `<label class="setrow"><span class="grow"><b>${lab}</b>${sub ? `<br><span class="mute small">${sub}</span>` : ''}</span><input type="checkbox" class="sw" data-tog="${key}" ${settings()[key] ? 'checked' : ''}></label>`; }
function vol(key, icon, lab) { return `<label class="setrow vol" aria-label="${lab}">${ic(icon, 'in')}<input type="range" min="0" max="100" step="5" data-vol="${key}" value="${settings()[key]}"><b class="small">${settings()[key]}</b></label>`; }
const VER = 'Beta ' + (window.LL_VER || 'dev');
function settingsHtml(inGame) {
  return `<div class="setg"><div class="lbl">${ic('play', 'in')} Gameplay</div>
    <div class="setrow col"><b>Length of a day</b>${seg('dayLen', [[5, '5 s'], [10, '10 s'], [20, '20 s']])}</div>
    <div class="setrow col"><b>Pause the game for</b>${seg('pauseOn', [['all', 'All events'], ['important', 'Important only']])}</div>
    ${tog('bgRun', 'Keep time running in menus', '')}</div>
  <div class="setg"><div class="lbl">${ic('sparkle', 'in')} Display</div>
    <div class="setrow col"><b>Text size</b>${seg('textSize', [['normal', 'Normal'], ['large', 'Large']])}</div>
    ${tog('faces', 'Mood faces over heads')}${tog('calm', 'Reduce animations')}</div>
  <div class="setg"><div class="lbl">${ic('music', 'in')} Sound</div>
    ${vol('vol', 'vol', 'Volume')}
    ${tog('sound', 'Sound effects')}${vol('sfxVol', 'sparkle', 'Effects volume')}
    ${tog('music', 'Background music')}${vol('musVol', 'music', 'Music volume')}</div>
  <div class="setg"><div class="lbl">${ic('book', 'in')} Help</div>
    ${tog('tips', 'Show tips')}
    ${inGame ? `<button class="ghost" id="setTut">${ic('play')} Replay the guided first month</button>` : `<button class="ghost" id="setHelp">${ic('book')} How to play</button>`}</div>
  <div class="setg"><div class="lbl">${ic('save', 'in')} Saves & data</div>
    <div class="setrow col"><b>Autosave</b>${seg('autosave', [['day', 'Every day'], ['week', 'Every week'], ['month', 'Every month']])}</div>
    ${inGame ? `<button class="ghost" id="setCopy">${ic('save')} Copy save as code</button>` : `<button class="ghost" id="setPaste">${ic('save')} Load a save code</button>`}
    <button class="ghost bad" id="setWipe">${ic('trash')} Delete all data</button></div><p class="ver">${VER}</p>`;
}
{ const v = document.getElementById('ver'); if (v) v.textContent = VER; }
// tap the version text for the latest fixes and additions
function whatsNew() { const C = L.CHANGES || []; modal(`<div class="evh" style="--c:var(--acc)"><span class="evi">${ic('sparkle')}</span></div><h2>What's new</h2><p class="small mute">${VER}</p><div class="chg">${C.map((g, k) => `${!k || C[k - 1].d !== g.d ? `<h3>${esc(g.d)}</h3>` : ''}<h4>Build ${g.b}</h4>${g.items.map(t => `<div class="ci">${esc(t)}</div>`).join('')}`).join('')}</div><div class="ch"><button class="pri" id="wnOk">OK</button></div>`, b => b.querySelector('#wnOk').onclick = closeModal); }
document.addEventListener('click', e => { if (e.target.closest('.ver')) whatsNew(); });
function wireSettings(el, inGame) {
  el.querySelectorAll('[data-set]').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => { const v = b.dataset.v; setSetting(g.dataset.set, isNaN(+v) ? v : +v); g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); }));
  el.querySelectorAll('[data-tog]').forEach(c => c.onchange = () => setSetting(c.dataset.tog, c.checked));
  el.querySelectorAll('[data-vol]').forEach(r => { r.oninput = () => { r.nextElementSibling.textContent = r.value; setSetting(r.dataset.vol, +r.value); }; r.onchange = () => snd(r.dataset.vol === 'musVol' ? 'mail' : 'coin'); });
  const q = s2 => el.querySelector(s2);
  if (q('#setHelp')) q('#setHelp').onclick = helpModal;
  if (q('#setTut')) q('#setTut').onclick = () => { const S = app.S; S.hints = {}; S.guide = 1; shClose(); app.queue.push({ coach: 'hud' }); app.queue.push({ hint: true, title: 'Guide restarted', text: 'Tips will show again as things happen. Tap an empty apartment to advertise it.' }); pump(); };
  if (q('#setCopy')) q('#setCopy').onclick = async () => { saveGame(); try { await navigator.clipboard.writeText(btoa(unescape(encodeURIComponent(JSON.stringify(app.S))))); toast('Save code copied'); } catch (e) { toast('Copy was blocked by the browser'); } };
  if (q('#setPaste')) q('#setPaste').onclick = () => modal(`<h2>Load a save code</h2><p class="mute">Paste a code you copied from the game's settings. It goes into slot 3.</p><textarea id="codeIn" rows="5" style="width:100%;border-radius:14px;border:2px solid var(--line);padding:10px;font:600 13px Nunito"></textarea><div class="ch"><button class="pri" id="codeGo">Load into slot 3</button><button class="ghost" id="mx">Cancel</button></div>`, b => { b.querySelector('#mx').onclick = closeModal; b.querySelector('#codeGo').onclick = () => { try { const S = JSON.parse(decodeURIComponent(escape(atob(b.querySelector('#codeIn').value.trim())))); if (!S.building || !S.pool) throw 0; S.slot = 3; S.savedAt = Date.now(); store.set('slot3', S); closeModal(); toast('Loaded into slot 3'); showMenu(); } catch (e) { toast('That code did not work'); } }; });
  if (q('#setWipe')) q('#setWipe').onclick = () => ask('Delete all data?', 'All three save slots and your saved characters will be deleted. This cannot be undone.', ['Delete everything', 'Cancel'], c => { if (c === 0) { ['slot1', 'slot2', 'slot3', 'chars'].forEach(k => store.del(k)); closeModal(); app.S = null; showMenu(); toast('All data deleted'); } else closeModal(); }, { icon: 'trash', color: '#e8455a' });
}

// ---------------- storage ----------------
const store = {
  get(k) { try { const v = localStorage.getItem('ll_' + k); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('ll_' + k, JSON.stringify(v)); } catch (e) { } dbSet(k, v); },
  del(k) { try { localStorage.removeItem('ll_' + k); } catch (e) { } dbSet(k, null); }
};
const dbChains = {};
function dbSet(k, v) {
  if (!app.db || !app.uid) return;
  const ref = app.db.doc('data/users/' + app.uid + '/' + k);
  dbChains[k] = (dbChains[k] || Promise.resolve()).then(() => v ? ref.set({ json: JSON.stringify(v), at: Date.now() }) : ref.delete()).catch(() => { });
}
async function initDb() {
  try {
    if (typeof claude === 'undefined' || !claude.use) return;
    const user = await claude.use('user'); const db = await claude.use('db');
    if (!user || !db) return;
    const uid = await user.id(); if (!uid) return;
    app.db = db; app.uid = uid;
    let changed = false;
    for (const k of ['slot1', 'slot2', 'slot3', 'chars']) {
      try {
        const snap = await db.doc('data/users/' + uid + '/' + k).get();
        const local = store.get(k);
        if (snap.exists) {
          const d = snap.data(); const remote = JSON.parse(d.json);
          const lt = local ? (local.savedAt || 0) : -1, rt = remote.savedAt || d.at || 0;
          if (rt > lt) { try { localStorage.setItem('ll_' + k, d.json); } catch (e) { } changed = true; }
          else if (local && lt > rt) dbSet(k, local);
        } else if (local) dbSet(k, local);
      } catch (e) { }
    }
    $('#saveNote').textContent = 'Saves sync to your Claude account, so you can continue on another device.';
    if (changed && $('#menu').classList.contains('on')) showMenu();
  } catch (e) { }
}

// ---------------- helpers ----------------
const fmt = n => app.S ? L.fmt(app.S, n) : L.COUNTRIES[(W && W.country) || 'usa'].fmt(n);
function stars(r) { const f = Math.round(r); return '★★★★★'.slice(0, f) + '☆☆☆☆☆'.slice(0, 5 - f); }
function moodCol(h) { return h >= 60 ? 'var(--good)' : h >= 35 ? '#e8a010' : 'var(--bad)'; }
function portrait(a, s) { return A.portraitCanvas(a, s || 4); }
app.det = {};
function mount(el, html) { el.innerHTML = html; el.querySelectorAll('[data-pt]').forEach(c => { const av = app.ptMap[c.dataset.pt]; if (av) c.replaceWith(portrait(av, +c.dataset.s || 4)); }); el.querySelectorAll('details').forEach(d => { const k = d.querySelector('summary').textContent; if (app.det[k]) d.open = true; d.addEventListener('toggle', () => { app.det[k] = d.open; }); }); }
app.ptMap = {}; let ptN = 0;
function pt(av, s) { const k = 'a' + (ptN++); app.ptMap[k] = av; return `<i data-pt="${k}" data-s="${s || 4}"></i>`; }
function traitChips(p) {
  return p.traits.map(t => p.known.includes(t) ? `<button class="chip tr" data-tr="${t}">${esc(L.TRAITS[t].name)}</button>` : '<button class="chip hid tr" data-tr="?">???</button>').join('');
}
function toast(t, tap, icon) { const d = document.createElement('div'); if (icon) d.innerHTML = ic(icon, 'in') + ' ' + esc(t); else d.textContent = t; if (tap) { d.className = 'tap'; d.onclick = () => { d.remove(); tap(); }; } $('#toast').prepend(d); setTimeout(() => d.remove(), 4000); while ($('#toast').children.length > 3) $('#toast').lastChild.remove(); }
function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); }

// ---------------- modal ----------------
function modal(html, onMount) { mount($('#mbox'), html); $('#modal').classList.add('on'); if (onMount) onMount($('#mbox')); }
function closeModalB() { const o = document.querySelector('.trbub'); if (o) o.remove(); }
function closeModal() { closeModalB(); A.highlight = -1; $('#modal').classList.remove('on'); $('#mbox').innerHTML = ''; setTimeout(pump, 50); }
function ask(title, text, choices, cb, look) {
  look = look || {};
  const head = look.icon ? `<div class="evh" style="--c:${look.color || 'var(--acc)'}"><span class="evi">${ic(look.icon)}</span>${look.apt ? `<button class="evapt" data-peek="${A.highlight}">${ic('home', 'in')} ${look.apt}</button>` : ''}</div>` : '';
  const who = (look.people || []).length ? `<div class="evp">${look.people.map(p => `<span>${pt(p.avatar, 3)}<b>${esc(p.first)}</b></span>`).join('')}</div>` : '';
  modal(`${head}<h2>${esc(title)}</h2>${who}<p>${esc(text)}</p><div class="ch">${choices.map((c, i) => `<button data-i="${i}" class="${i === 0 ? 'pri' : 'ghost'}">${esc(c)}</button>`).join('')}</div>`, b => b.querySelectorAll('[data-i]').forEach(x => x.onclick = () => { A.highlight = -1; cb(+x.dataset.i); }));
}
const EVLOOK = { own_perk: ['star', '#7a5af0'], biz_upask: ['wrench', '#4c8cff'], biz_renew: ['book', '#4c8cff'], biz_late: ['coins', '#ff6a80'], own_raise: ['coins', '#ffb347'], own_sick: ['heart', '#ff6a80'], own_star: ['star', '#ffb020'], own_tired: ['bolt', '#ff6a80'], own_critic: ['star', '#7a5af0'], own_viral: ['sparkle', '#ff5aa8'], own_angry: ['bolt', '#ff6a80'], own_regular: ['heart', '#2fcf8f'], own_late: ['clock', '#ffb347'], own_deal: ['bag', '#2bb673'], own_price: ['coins', '#ff6a80'], own_spoil: ['trash', '#7a7aa0'], own_rival: ['store', '#b04a8a'], own_inspect: ['check', '#4c8cff'], own_festival: ['party', '#ff7ab8'], own_quit: ['door', '#ff6a80'], trumpet: ['music', '#b07ae0'], trumpet_concert: ['music', '#b07ae0'], pigeons: ['leaf', '#7a7aa0'], pigeon_mess: ['trash', '#7a7aa0'], wrongmail: ['mail', '#4cc3ff'], gnome: ['star', '#2bb673'], gnome_more: ['star', '#2bb673'], karaoke: ['music', '#ff7ab8'], nurse: ['moon', '#4cc3ff'], chef: ['heart', '#ff9a3c'], influencer: ['star', '#ff7ab8'], viral: ['star', '#ffb347'], exams: ['book', '#4cc3ff'], exam_result: ['book', '#4cc3ff'], lawyer: ['book', '#7a7aa0'], trades: ['wrench', '#ff9a3c'], dj: ['music', '#ff7ab8'], watch: ['key', '#4cc3ff'], retiree: ['leaf', '#2bb673'], parcels: ['box', '#ff9a3c'], parcels_again: ['box', '#ff5a6e'], smell: ['q', '#a8a050'], candles: ['moon', '#ffb347'], keys: ['key', '#ffb347'], elevator: ['bolt', '#ff5a6e'], straydog: ['paw', '#d8702a'], dog_vet: ['paw', '#d8702a'], newjob: ['star', '#2bb673'], longer_lease: ['cal', '#2bb673'], lostjob: ['coins', '#ff5a6e'], lostjob_end: ['coins', '#4cc3ff'], parents: ['people', '#ff9a3c'], puppy: ['paw', '#ff7ab8'], puppy_chew: ['door', '#ff9a3c'], puppy_class: ['paw', '#2bb673'], birthday: ['party', '#ff7ab8'], heartbreak: ['heart', '#7a7aa0'], graduation: ['party', '#2bb673'], snow: ['snow', '#29adff'], spring: ['sun', '#2bb673'], bbq: ['party', '#ff9a3c'], heatwave: ['sun', '#ff7a59'], leaves: ['leaf', '#d8702a'], storm: ['bolt', '#7a7aa0'], heatset: ['snow', '#29adff'], heatoff: ['sun', '#2bb673'], movein: ['heart', '#ff4f86'], split: ['bolt', '#ff9a3c'], rulebreak: ['book', '#ff9a3c'], feud: ['bolt', '#ff5a6e'], argue: ['bolt', '#ff9a3c'], partysuggest: ['party', '#ff7ab8'], cleaningsuggest: ['sparkle', '#2bb673'], noise: ['bolt', '#a98bff'], problem: ['wrench', '#ff5a6e'], late: ['coins', '#ff9a3c'], missed: ['bank', '#e8455a'], renew: ['cal', '#4cc3ff'], lowerrent: ['coins', '#ffb347'], partyask: ['party', '#ff7ab8'], plants: ['leaf', '#2fcf8f'], locked: ['key', '#7a5cff'], lostcat: ['paw', '#ffb347'], smoke: ['smoke', '#8a80a8'], pests: ['bolt', '#8a6a4a'], stairpests: ['bolt', '#8a6a4a'], paint: ['sparkle', '#4cc3ff'], leaving: ['door', '#ff9a3c'], bizhelp: ['store', '#ff9a3c'], biz_truck: ['truck', '#ff9a3c'], biz_queue: ['people', '#2bb673'], biz_tasting: ['cup', '#e8893a'], biz_noise: ['vol', '#b04a8a'], biz_smell: ['cup', '#e8893a'], bizs_contest: ['star', '#e8893a'], bizs_contest_res: ['star', '#ffb347'], bizs_band: ['music', '#b04a8a'], bizs_rival: ['bag', '#ff5a6e'], bizs_grow: ['chart', '#2bb673'], bizs_anniv: ['party', '#ff7ab8'], bizt_job: ['store', '#4c8cff'], bizt_rowdy: ['glass', '#ff5a6e'], bizt_regular: ['heart', '#ff7ab8'], bizt_deal: ['coins', '#2bb673'] };
Object.assign(EVLOOK, { laundry_queue: ['washer', '#ff9a3c'], laundry_socks: ['washer', '#4cc3ff'], laundry_lounge: ['cup', '#2fcf8f'], bike_stolen: ['key', '#ff5a6e'], bike_fixday: ['wrench', '#2fcf8f'], bike_charge: ['bolt', '#4cc3ff'], storage_breakin: ['box', '#ff5a6e'], storage_treasure: ['box', '#ffb347'], storage_swap: ['box', '#2fcf8f'], sauna_heater: ['drip', '#ff5a6e'], sauna_evening: ['drip', '#ff9a3c'], sauna_club: ['people', '#d8702a'], gym_broken: ['dumbbell', '#ff5a6e'], gym_challenge: ['dumbbell', '#2fcf8f'], gym_classes: ['dumbbell', '#7a5af0'], party_mess: ['trash', '#ff9a3c'], party_night: ['party', '#ff7ab8'], party_rent: ['party', '#ffb347'], workshop_noise: ['vol', '#ff5a6e'], workshop_bench: ['wrench', '#2fcf8f'], workshop_course: ['wrench', '#7a5af0'] });
Object.assign(EVLOOK, { lift_stuck: ['bolt', '#ff9a3d'], tailgater: ['key', '#7a7aa0'], tailgater_again: ['key', '#ff5a6e'], intercom: ['bolt', '#4cc3ff'], fire_drill: ['smoke', '#ff5a6e'], house_party: ['party', '#ff7ab8'], exam_week: ['book', '#4cc3ff'], chore_war: ['trash', '#ffb347'], gossip_chain: ['people', '#b07ae0'], flea_market: ['coins', '#2fcf8f'], fireplace: ['home', '#ff9a3d'], heritage: ['star', '#ffb347'], bingo: ['party', '#2fcf8f'], loud_tv: ['music', '#b07ae0'], photoshoot: ['sparkle', '#ff7ab8'], groceries: ['box', '#2fcf8f'], hedge: ['leaf', '#2fcf8f'], garden_party: ['leaf', '#2fcf8f'] });
function evLook(S, e) {
  const d = e.data || {}; const ids = [d.a, d.b, d.p, d.o, d.q].filter(Boolean); const people = ids.map(id => L.person(S, id)).filter(Boolean);
  let unit = d.bu != null ? d.bu : d.u != null ? d.u : people.length ? people[0].unit : -1; if (e.kind === 'noise') unit = L.person(S, d.b).unit;
  const [icon, color] = EVLOOK[e.kind] || ['mail', 'var(--acc)'];
  A.highlight = unit >= 0 ? unit : -1;
  const bz = unit >= 0 && S.building.units[unit] && S.building.units[unit].biz;
  return { icon, color, people, apt: unit >= 0 ? (bz ? L.bizName(bz) : 'Apt ' + (unit + 1)) : '' };
}
function hint(key, title, text) {
  const S = app.S; if (!S || S.hints[key]) return; S.hints[key] = 1; if (!settings().tips) return;
  app.queue.push({ hint: true, title, text });
}
// peek: the modal steps aside to show the building with the apartment lit up; any tap brings it back
function peekApt(u) {
  const m = $('#modal'); if (m.classList.contains('peek')) return; if (u >= 0) A.highlight = u; const hl = A.highlight;
  const z0 = Object.assign({}, app.z); zoomFit(true); m.classList.add('peek'); document.body.classList.add('peeking'); A.peek = 1;
  const back = e => { e.stopPropagation(); e.preventDefault(); m.classList.remove('peek'); document.body.classList.remove('peeking'); A.peek = 0; A.highlight = hl; app.z = z0; applyZoom(); };
  setTimeout(() => m.addEventListener('click', back, { capture: true, once: true }), 0);
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#modal [data-peek]'); if (!b || $('#modal').classList.contains('peek')) return; e.stopPropagation(); peekApt(+b.dataset.peek); }, true);
function modalOpen() { return $('#modal').classList.contains('on'); }

// ---------------- main menu ----------------
let demo = null;
function makeDemo() {
  const S = L.newGame({ slot: 0, country: Math.random() < .5 ? 'usa' : 'sweden', name: 'You', avatar: L.randomAvatar(35), traits: ['handy', 'charming'], customs: [] });
  L.takeLoan(S, 1); L.buy(S, { type: 'block', area: 'centre', cond: 80, price: 0 });
  S.building.units.forEach((u, i) => { if (i === 3) return; u.notice = { apps: [], arrivals: [] }; const p = S.pool[i * 7]; L.acceptApplicant(S, i, p.id, 12); });
  S.building.units[5].problems.push({ type: 'plumbing', day: 0 });
  return S;
}
function slotMeta(n) { const s = store.get('slot' + n); return s ? s : null; }
function showMenu() {
  app.S = null; show('menu'); $('#sheet').classList.remove('on');
  app.chars = (store.get('chars') || {}).list || [];
  const metas = [1, 2, 3].map(slotMeta); const latest = metas.filter(Boolean).filter(m => !m.over).sort((a, b) => b.savedAt - a.savedAt)[0];
  const b = $('#menuBtns');
  b.innerHTML = (latest ? `<button class="pri" id="mCont">Continue: ${esc(latest.landlord.name)}, ${esc(L.dateStr(latest.day))}</button>` : '') +
    `<button ${latest ? '' : 'class="pri"'} id="mNew">New game</button>` +
    (metas.some(Boolean) ? '<button id="mLoad">Load game</button>' : '') +
    '<button id="mChars">Character creator</button><button id="mHelp">How to play</button><button id="mSet">Settings</button>';
  if (latest) $('#mCont').onclick = () => startGame(latest);
  $('#mNew').onclick = () => newWizard();
  if ($('#mLoad')) $('#mLoad').onclick = () => slotPicker('load');
  $('#mChars').onclick = () => charCreator();
  $('#mHelp').onclick = () => helpModal();
  $('#mSet').onclick = () => modal(`<h2>Settings</h2>${settingsHtml(false)}<div class="ch"><button class="pri" id="mx">Done</button></div>`, b => { wireSettings(b, false); b.querySelector('#mx').onclick = closeModal; });
  if (!demo) demo = makeDemo();
  if (!settings().news5 && metas.some(m => m && (m.savedAt || 0) < NEWS5_AT)) newsV5();
}
// once, for players who already had a save from before the businesses update (saved before it launched)
const NEWS5_AT = 1797258886000;
function newsV5() {
  const row = (icon, c, t) => `<div class="nrow"><span class="di" style="--bc:${c}">${ic(icon)}</span><b>${t}</b></div>`;
  modal(`<div class="evh" style="--c:#ff7a59"><span class="evi">${ic('store')}</span></div><p class="small acc" style="margin:0">${ic('sparkle', 'in')} New update</p><h2>Businesses are here!</h2>
    <canvas id="nShop" width="120" height="64"></canvas>
    <div class="nlist">${row('store', '#ff7a59', `${L.bizKeys().length} businesses, from level ${L.bizLevel()}`)}${row('key', '#29adff', 'Rent it out or run it yourself')}${row('book', '#2fcf8f', 'Menu, star reviews and fame')}${row('bell', '#ffb020', 'Rush hour')}${row('wrench', '#7a5af0', 'Upgrades you can see')}</div>
    <div class="ch"><button class="pri" id="mx">Let's go!</button></div>`, b => {
    const c = b.querySelector('#nShop'); try { drawNewsShop(c); } catch (e) { c.remove(); }
    b.querySelector('#mx').onclick = () => { setSetting('news5', true); closeModal(); };
  });
}
// a little pixel café for the announcement
function drawNewsShop(c) {
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false; const P = (col, a, b2, w, h) => { x.fillStyle = col; x.fillRect(a, b2, w, h); };
  P('#c8c0d8', 0, 0, 120, 64); P('#a8a0b8', 0, 56, 120, 8); P('#3a3448', 14, 22, 92, 34); P('#bfe4ff', 16, 24, 60, 30); P('#5a3a2a', 82, 30, 18, 26); P('#ffe8a0', 85, 33, 12, 10);
  for (let k = 0; k < 16; k++) P(k % 2 ? '#ffffff' : '#ff7a59', 10 + k * 6.25, 14, 7, 8);
  P('#fff4dc', 36, 2, 48, 10); P('#2a2040', 36, 2, 48, 1); P('#2a2040', 36, 11, 48, 1);
  x.fillStyle = '#2a2040'; x.font = 'bold 8px monospace'; x.textAlign = 'center'; x.fillText('OPEN', 60, 10);
  P('#ffffff', 22, 44, 12, 2); P('#c8c0d0', 27, 46, 2, 8); P('#4c8cff', 18, 34, 20, 3); P('#c8c0d0', 27, 37, 2, 7);
  P('#ffd040', 50, 38, 6, 8); P('#e8b090', 51, 32, 4, 5); P('#2a2040', 50, 46, 2, 8); P('#2a2040', 54, 46, 2, 8);
}
function slotPicker(mode, cb) {
  const metas = [1, 2, 3].map(slotMeta);
  modal(`<h2>${mode === 'load' ? 'Load game' : 'Choose a save slot'}</h2><div class="list">${metas.map((m, i) => `<div class="card row"><div class="grow"><b class="px">Slot ${i + 1}</b><br><span class="mute">${m ? `${esc(m.landlord.name)} · ${esc(L.COUNTRIES[m.country].name)} · ${esc(L.dateStr(m.day))}${m.over ? ' · game over' : ''}` : 'Empty'}</span></div>
    ${mode === 'load' ? (m ? `<button data-l="${i + 1}" class="pri">Load</button><button data-d="${i + 1}" class="bad">Delete</button>` : '') : `<button data-n="${i + 1}" class="${m ? '' : 'pri'}">${m ? 'Overwrite' : 'Use'}</button>`}</div>`).join('')}</div><div class="ch"><button id="mx">Back</button></div>`, box => {
    box.querySelector('#mx').onclick = closeModal;
    box.querySelectorAll('[data-l]').forEach(x => x.onclick = () => { closeModal(); startGame(slotMeta(+x.dataset.l)); });
    box.querySelectorAll('[data-d]').forEach(x => x.onclick = () => { ask('Delete save?', `Slot ${x.dataset.d} will be deleted. This can't be undone.`, ['Delete', 'Cancel'], c => { if (c === 0) store.del('slot' + x.dataset.d); closeModal(); showMenu(); }); });
    box.querySelectorAll('[data-n]').forEach(x => x.onclick = () => { closeModal(); cb(+x.dataset.n); });
  });
}
function helpModal() {
  modal(`<h2>How to play</h2>
  <h3>Goal</h3><p>Keep your building full, your tenants happy and your loan paid. There is no end: play as long as you like. Miss three loan payments and the bank takes your building.</p>
  <h3>Tenants</h3><p>Tap an empty apartment to advertise it. Letters arrive over a few days. You see each applicant's name, age, job and look — the letter's words and the picture hide clues about their personality. Each tenant has 3 traits: one comes with their job, two are hidden (shown as ???). You discover them through events, complaints, gossip and time (about one every 2 months).</p>
  <h3>Neighbours</h3><p>Who lives next to, above and below whom matters most. A nurse who sleeps in the daytime and a DJ next door is a disaster. Check the tenant card to see who likes whom.</p>
  <h3>Money</h3><p>Rent comes in at the end of every month. Loan payment, running costs and your own living cost go out. Ask too much rent and fewer people apply — and those who do may struggle and pay late. You never see anyone's bank account: judge people by their letter and their vibe.</p>
  <h3>Repairs</h3><p>Things break. Call a repair company (cheap and slow, or fast), fix it yourself if your landlord traits allow it, ask a handy tenant, or ignore it and watch moods drop.</p>
  <h3>Time</h3><p>One day lasts 10 seconds at normal speed. The game pauses on its own for important things and while a panel is open (you can change that in Settings). Use the faster arrows when it's calm.</p><h3>Looking around</h3><p>Pinch, scroll or use + and − to zoom into the building, and drag to move around. Tap an apartment to open it.</p>
  <div class="ch"><button class="pri" id="mx">Got it</button></div>`, b => b.querySelector('#mx').onclick = closeModal);
}

// ---------------- avatar editor ----------------
function avatarEditor(el, av, onChange) {
  const keys = [['skin', 'Skin', L.SKIN.length], ['hair', 'Hair', L.AV.hair], ['hairc', 'Hair colour', L.HAIRC.length], ['face', 'Face', L.AV.face], ['eyes', 'Eyes', L.AV.eyes], ['beard', 'Beard', L.AV.beard], ['glasses', 'Glasses', L.AV.glasses], ['hat', 'Hat', L.AV.hat], ['outfit', 'Outfit', L.OUTFIT.length], ['acc', 'Extra', L.AV.acc]];
  function render() {
    el.innerHTML = `<div class="avEd"><div id="avPrev"></div><div><div class="ctl">${keys.map(([k, n]) => `<div class="cyc"><button data-k="${k}" data-d="-1" aria-label="Previous ${n}">‹</button><span>${n}</span><button data-k="${k}" data-d="1" aria-label="Next ${n}">›</button></div>`).join('')}</div><div class="row" style="margin-top:8px"><button id="avRnd">Randomise</button></div></div></div>`;
    el.querySelector('#avPrev').appendChild(portrait(av, 6));
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const [k, , list] = keys.find(x => x[0] === b.dataset.k); const d = +b.dataset.d;
      if (typeof list === 'number') av[k] = (av[k] + d + list) % list; else { const i = list.indexOf(av[k]); av[k] = list[(i + d + list.length) % list.length]; }
      render(); onChange && onChange(av);
    });
    el.querySelector('#avRnd').onclick = () => { Object.assign(av, L.randomAvatar(30 + Math.random() * 30)); render(); onChange && onChange(av); };
  }
  render();
}

// ---------------- character creator ----------------
function charCreator() {
  app.chars = (store.get('chars') || {}).list || [];
  modal(`<h2>Character creator</h2><p class="mute">Characters you make here can be added to the tenant pool when you start a new game. They follow the same rules as everyone else — their personality is rolled and hidden.</p>
  <div class="list">${app.chars.map((c, i) => `<div class="li">${pt(c.avatar, 3)}<div class="grow"><b>${esc(c.first)} ${esc(c.last)}</b><br><span class="mute small">${c.age} years${c.job ? ' · ' + esc(L.JOBS[c.job].name) : ''}${c.traits && c.traits.length ? ' · ' + c.traits.map(t => esc(L.TRAITS[t].name)).join(', ') : ''}</span></div><button data-e="${i}" aria-label="Edit">${ic('wrench')}</button><button data-sh="${i}" aria-label="Share">${ic('mail')}</button><button data-d="${i}" class="bad" aria-label="Delete">${ic('trash')}</button></div>`).join('') || '<p class="mute">No characters yet.</p>'}</div>
  <div class="ch"><button class="pri" id="cNew">New character</button><button class="ghost" id="cImp">Import a code</button><button id="mx">Back</button></div>`, b => {
    b.querySelectorAll('[data-sh]').forEach(x => x.onclick = () => { const code = charCode(app.chars[+x.dataset.sh]); try { navigator.clipboard.writeText(code); } catch (e) { } modal(`<h2>Share character</h2><p class="mute">Send this code to a friend. They paste it under Import.</p><textarea readonly style="width:100%;height:110px;font-size:11px">${esc(code)}</textarea><p class="small good">${ic('check', 'in')} Copied to the clipboard</p><div class="ch"><button class="pri" id="mx">Done</button></div>`, m => { m.querySelector('#mx').onclick = charCreator; const ta = m.querySelector('textarea'); ta.onclick = () => ta.select(); }); });
    b.querySelector('#cImp').onclick = () => modal(`<h2>Import a character</h2><textarea id="cCode" placeholder="Paste a LLC1. code here" style="width:100%;height:110px;font-size:12px"></textarea><div class="ch"><button class="pri" id="cGo">Import</button><button id="mx">Cancel</button></div>`, m => { m.querySelector('#mx').onclick = charCreator; m.querySelector('#cGo').onclick = () => { const c = charFromCode(m.querySelector('#cCode').value); if (!c) return toast('That code doesn\'t look right'); app.chars.push(c); saveChars(); toast(c.first + ' joined your characters'); charCreator(); }; });
    b.querySelector('#mx').onclick = closeModal; b.querySelector('#cNew').onclick = () => editChar(null);
    b.querySelectorAll('[data-e]').forEach(x => x.onclick = () => editChar(+x.dataset.e));
    b.querySelectorAll('[data-d]').forEach(x => x.onclick = () => { app.chars.splice(+x.dataset.d, 1); saveChars(); charCreator(); });
  });
}
function saveChars() { store.set('chars', { list: app.chars, savedAt: Date.now() }); }
function editChar(i) {
  const c = i == null ? { id: 'c' + Date.now(), first: '', last: '', age: 30, avatar: L.randomAvatar(30), job: '', traits: [] } : Object.assign({ job: '', traits: [] }, JSON.parse(JSON.stringify(app.chars[i])));
  const read = b => { c.first = b.querySelector('#cF').value; c.last = b.querySelector('#cL').value; c.age = Math.max(18, Math.min(90, +b.querySelector('#cA').value || 30)); c.job = b.querySelector('#cJ').value; };
  const draw = () => {
    const fixed = c.job ? L.JOBS[c.job].fixed : null; const all = fixed ? [fixed].concat(c.traits.filter(t => t !== fixed)) : c.traits;
    const likes = new Set(), dislikes = new Set(); all.forEach(t => { (L.TRAITS[t].likes || []).forEach(x => likes.add(plural(x, 1))); (L.TRAITS[t].dislikes || []).forEach(x => dislikes.add(plural(x, 0))); });
    modal(`<h2>${i == null ? 'New character' : 'Edit character'}</h2>
    <div class="row"><label class="grow">First name<input id="cF" maxlength="20" value="${esc(c.first)}"></label><label class="grow">Last name<input id="cL" maxlength="20" value="${esc(c.last)}"></label><label style="width:90px">Age<input id="cA" type="number" min="18" max="90" value="${c.age}"></label></div>
    <label>Job<select id="cJ"><option value="">Random (fits the age)</option>${Object.entries(L.JOBS).map(([k, J]) => `<option value="${k}" ${c.job === k ? 'selected' : ''}>${esc(J.name)}</option>`).join('')}</select></label>
    <h3>Personality <span class="small mute">· ${all.length ? all.length + ' traits' : 'random'}${fixed ? ` · ${esc(L.TRAITS[fixed].name)} comes with the job` : ''}</span></h3>
    <p class="small mute" style="margin:0 0 6px">Pick up to 4 traits, or none for a random personality. Traits are hidden in the game until tenants reveal them.</p>
    <div class="chips">${Object.entries(L.TRAITS).map(([k, t]) => `<button class="tchip ${all.includes(k) ? 'on' : ''} ${k === fixed ? 'fixed' : ''}" data-tr="${k}" title="${esc(t.effect || '')}">${esc(t.name)}</button>`).join('')}</div>
    ${all.length ? `<div class="ld" style="margin-top:8px"><div class="likes"><b>${ic('heart', 'in')} Likes</b>${[...likes].map(x => `<span>${esc(x)}</span>`).join('') || '<span class="mute">Nothing special</span>'}</div><div class="dislikes"><b>${ic('bolt', 'in')} Dislikes</b>${[...dislikes].map(x => `<span>${esc(x)}</span>`).join('') || '<span class="mute">Nothing special</span>'}</div></div>` : ''}
    <h3>Look</h3><div id="cAv"></div>
    <div class="ch"><button class="pri" id="cSave">Save character</button><button id="mx">Cancel</button></div>`, b => {
      avatarEditor(b.querySelector('#cAv'), c.avatar);
      b.querySelector('#cJ').onchange = () => { read(b); const top = $('#mbox').scrollTop; draw(); $('#mbox').scrollTop = top; };
      b.querySelectorAll('[data-tr]').forEach(x => x.onclick = () => { read(b); const k = x.dataset.tr; if (k === fixed) return toast('This trait comes with the job'); if (c.traits.includes(k)) c.traits = c.traits.filter(t => t !== k); else if (all.length < 4) { const pr = (L.OPPOSITES || []).find(q => q.includes(k)); const opp = pr ? (pr[0] === k ? pr[1] : pr[0]) : null; if (opp && all.includes(opp)) return toast(`Can't be both ${L.TRAITS[k].name.toLowerCase()} and ${L.TRAITS[opp].name.toLowerCase()}`); c.traits.push(k); } else return toast('Up to 4 traits'); const top = $('#mbox').scrollTop; draw(); $('#mbox').scrollTop = top; });
      b.querySelector('#mx').onclick = charCreator;
      b.querySelector('#cSave').onclick = () => { read(b); c.first = c.first.trim() || 'Nameless'; c.last = c.last.trim() || 'Person'; if (fixed) c.traits = [fixed].concat(c.traits.filter(t => t !== fixed)); if (i == null) app.chars.push(c); else app.chars[i] = c; saveChars(); charCreator(); };
    });
  };
  draw();
}
// share a character as a short text code
function charCode(c) { const o = { f: c.first, l: c.last, a: c.age, j: c.job || '', t: c.traits || [], v: c.avatar }; return 'LLC1.' + btoa(unescape(encodeURIComponent(JSON.stringify(o)))); }
function charFromCode(code) { try { code = code.trim(); if (!code.startsWith('LLC1.')) return null; const o = JSON.parse(decodeURIComponent(escape(atob(code.slice(5))))); if (!o.f || !o.v) return null; return { id: 'c' + Date.now() + Math.floor(Math.random() * 1000), first: String(o.f).slice(0, 20), last: String(o.l || '').slice(0, 20), age: Math.max(18, Math.min(90, +o.a || 30)), job: L.JOBS[o.j] ? o.j : '', traits: (o.t || []).filter(t => L.TRAITS[t]).slice(0, 4), avatar: o.v }; } catch (e) { return null; } }

// ---------------- new game wizard ----------------
let W = null;
function newWizard() {
  slotPicker('new', slot => {
    W = { step: 0, slot, country: 'usa', name: '', avatar: L.randomAvatar(35), traits: [], customs: [], loan: -1, S: null, home: -1, guide: true };
    show('wiz'); wiz();
  });
}
function wiz() {
  const el = $('#wizBody'); const steps = ['Country', 'You', 'Characters', 'Bank', 'Building', 'Home', 'Services', 'Start'];
  if (W.step === 2 && !app.chars.filter(c => c.id !== W.fromChar).length) { W.step += W.dir || 1; }
  const head = `<div class="prog">${steps.map((n, k) => `<i class="${k < W.step ? 'done' : k === W.step ? 'on' : ''}"></i>`).join('')}</div><div class="steps">${steps[W.step]}</div>`;
  const nav = (ok, label) => `<div class="row" style="margin-top:18px"><button id="wBack">${W.step ? 'Back' : 'Cancel'}</button><span class="grow"></span><button class="pri" id="wNext" ${ok ? '' : 'disabled'}>${label || 'Next'}</button></div>`;
  let h = head;
  if (W.step === 0) {
    h += `<h2>Where does your story take place?</h2><p class="mute">The country sets names, building style and currency. The rules are the same everywhere.</p><div class="opts">${Object.values(L.COUNTRIES).map(c => `<button class="opt ${W.country === c.id ? 'sel' : ''}" data-c="${c.id}"><b class="px" style="font-size:20px">${c.name}</b><br><span class="mute">${c.id === 'usa' ? 'Brownstones and duplexes, dollars' : 'Falu-red wood and plaster, kronor'}</span></button>`).join('')}</div>` + nav(true);
  } else if (W.step === 1) {
    h += `<h2>Create your landlord</h2>${app.chars.length ? `<p class="mute" style="margin:0 0 6px">Start from one of your characters:</p><div class="row" style="margin-bottom:10px">${app.chars.map(c => `<button data-fc="${c.id}" class="${W.fromChar === c.id ? 'pri' : ''}" style="padding:6px 10px">${pt(c.avatar, 2)} ${esc(c.first)}</button>`).join('')}</div>` : ''}<label>Your name<input id="wName" maxlength="24" value="${esc(W.name)}" placeholder="Your landlord's name"></label><h3>Your look</h3><div id="wAv"></div>
    <h3>Pick 2 traits (${W.traits.length}/2)</h3><div class="opts">${Object.entries(L.LANDLORD_TRAITS).map(([k, t]) => `<button class="opt ${W.traits.includes(k) ? 'sel' : ''}" data-t="${k}"><b>${t.name}</b><br><span class="mute" style="font-size:13px">${t.effect}</span></button>`).join('')}</div>` + nav(W.traits.length === 2 && W.name.trim());
  } else if (W.step === 2) {
    h += `<h2>Add your characters?</h2><p class="mute">Ticked characters join this game's tenant pool and may show up as applicants.</p><div class="list">${app.chars.filter(c => c.id !== W.fromChar).map(c => `<button class="li ${W.customs.includes(c.id) ? 'sel' : ''}" data-x="${c.id}" style="${W.customs.includes(c.id) ? 'border-color:var(--acc)' : ''}">${pt(c.avatar, 3)}<span class="grow"><b>${esc(c.first)} ${esc(c.last)}</b><br><span class="mute">${c.age} years</span></span><span class="chip ${W.customs.includes(c.id) ? 'on' : ''}">${W.customs.includes(c.id) ? 'Included' : 'Tap to include'}</span></button>`).join('')}</div>` + nav(true);
  } else if (W.step === 3) {
    h += `<h2>Visit the bank</h2><p>You have <b class="acc">${fmt(L.START_SAVINGS)}</b> in savings. Pick a loan. The interest rate is fixed for the whole loan.</p><p class="mute">Recommended for a first game: the small loan and a cheap building.</p><div class="opts">${L.LOAN_OFFERS.map((o, i) => `<button class="opt ${W.loan === i ? 'sel' : ''}" data-l="${i}"><b class="px" style="font-size:20px">${o.label}: ${fmt(o.amount)}</b><br>${o.rate}% fixed, ${o.years} years<br><span class="acc">${fmt(L.loanPayment(o.amount, o.rate, o.years))} per month</span><br><span class="mute">Buying power: ${fmt(o.amount + L.START_SAVINGS)}</span></button>`).join('')}</div>` + nav(W.loan >= 0);
  } else if (W.step === 4) {
    const S = W.S; const cash = S.cash;
    h += `<h2>Buy a building</h2><p>Cash available: <b class="acc">${fmt(cash)}</b>. Whatever is left becomes your buffer for repairs and empty months.</p><div class="opts">${S.listings.map((x, i) => { const B = L.BUILDINGS[x.type]; const rent = B.mix.reduce((s, z) => s + Math.round(L.SIZES[z].rent * L.AREAS[x.area].mult / 10) * 10, 0); const ok = x.price <= cash; return `<button class="opt ${W.listing === i ? 'sel' : ''}" data-b="${i}" ${ok ? '' : 'disabled'}><canvas class="prev" data-prev="${i}"></canvas><b class="px" style="font-size:19px">${B.name}</b> · ${L.AREAS[x.area].name}<br>${B.mix.length} apartments · condition ${x.cond}%<br>Price <b>${fmt(x.price)}</b><br><span class="mute">Full rent ${fmt(rent)}/month · ${B.note}</span>${ok ? '' : '<br><span class="bad">Too expensive</span>'}</button>`; }).join('')}</div>` + nav(W.listing != null);
  } else if (W.step === 5) {
    const x = W.S.listings[W.listing]; const B = L.BUILDINGS[x.type];
    h += `<h2>Where will you live?</h2><p class="mute">Living in your own building saves your living cost, but that apartment earns no rent and your neighbours affect you.</p><div class="opts"><button class="opt ${W.home === -1 ? 'sel' : ''}" data-h="-1"><b>Live elsewhere</b><br><span class="mute">${fmt(L.LIVING_COST)} per month</span></button>${B.mix.map((z, i) => `<button class="opt ${W.home === i ? 'sel' : ''}" data-h="${i}"><b>Apartment ${i + 1}</b><br><span class="mute">${L.SIZES[z].name}, would rent for ${fmt(Math.round(L.SIZES[z].rent * L.AREAS[x.area].mult / 10) * 10)}</span></button>`).join('')}</div>` + nav(true);
  } else if (W.step === 6) {
    const x = W.S.listings[W.listing]; const B = L.BUILDINGS[x.type]; const tmp = Object.assign({}, W.S, { building: { price: x.price, units: B.mix, type: x.type } });
    W.prov = W.prov || { power: 1, water: 1, cleaning: 1, insurance: 1, repairs: 1 }; W.provLen = W.provLen || { power: 2, water: 2, cleaning: 1, insurance: 1, repairs: 2 };
    h += `<h2>Sign up for services</h2><p class="mute">Pick a company for each service. Cheap saves money; premium keeps tenants happier and things running. Each service is its own contract with its own length; longer is cheaper but locks you in.</p>
    ${L.PROV_KEYS.filter(k => k !== 'pests').map(k => { const offs = L.offers(tmp, k); const yl = W.provLen[k]; return `<div class="wserv"><div class="rh">${ic(L.PROVIDERS[k].icon, 'in')} <b>${L.PROVIDERS[k].name}</b></div><div class="segc sm" data-wl="${k}">${[1, 2, 3].map(y => `<button data-v="${y}" class="${yl === y ? 'on' : ''}">${y} yr${y > 1 ? ` −${Math.round((1 - L.LEN_DISC[y]) * 100)}%` : ''}</button>`).join('')}</div><div class="provs" data-wp="${k}">${offs.map(o => `<button data-v="${o.t}" class="prov ${W.prov[k] === o.t ? 'on' : ''}"><span class="tier">${['Cheap', 'Standard', 'Premium'][o.t]}</span><b>${esc(o.name)}</b><small>${k === 'repairs' ? 'Rates ×' + (L.PROVIDERS[k].tiers[o.t].cost * o.price * L.LEN_DISC[yl]).toFixed(2) : fmt(L.provCost(tmp, k, o.t, o.price * L.LEN_DISC[yl])) + '/mo'}</small><small>${esc(o.desc)}</small></button>`).join('')}${L.PROV_OPT && L.PROV_OPT[k] ? (n => `<button data-v="-1" class="prov none ${W.prov[k] === -1 ? 'on' : ''}"><span class="tier">None</span><b>${esc(n.name)}</b><small>${esc(n.desc)}</small></button>`)(L.providerInfo(tmp, k, -1)) : ''}</div></div>`; }).join('')}` + nav(true);
  } else {
    h += `<h2>Ready?</h2><div class="card row">${pt(W.avatar, 4)}<div class="grow"><b class="px" style="font-size:20px">${esc(W.name)}</b><br>${W.traits.map(t => L.LANDLORD_TRAITS[t].name).join(', ')}<br><span class="mute">${L.BUILDINGS[W.S.listings[W.listing].type].name}, ${L.AREAS[W.S.listings[W.listing].area].name}, ${L.COUNTRIES[W.country].name}</span></div></div>
    <label class="row card" style="cursor:pointer"><input type="checkbox" id="wGuide" ${W.guide ? 'checked' : ''} style="width:24px;min-height:24px"> <span class="grow">Guide me through my first month</span></label>` + nav(true, 'Start game');
  }
  mount(el, `<div class="wrap${W.shown !== W.step ? ' enter' : ''}">${h}</div>`); W.shown = W.step;
  el.querySelectorAll('[data-prev]').forEach(c => drawPreview(c, W.country, W.S.listings[+c.dataset.prev]));
  el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { W.country = b.dataset.c; wiz(); });
  el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { W.name = el.querySelector('#wName').value; const k = b.dataset.t; if (W.traits.includes(k)) W.traits = W.traits.filter(x => x !== k); else if (W.traits.length < 2) W.traits.push(k); wiz(); });
  el.querySelectorAll('[data-fc]').forEach(b => b.onclick = () => { const c = app.chars.find(x => x.id === b.dataset.fc); W.fromChar = c.id; W.name = c.first + ' ' + c.last; W.avatar = JSON.parse(JSON.stringify(c.avatar)); W.customs = W.customs.filter(x => x !== c.id); wiz(); });
  el.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { const k = b.dataset.x; W.customs = W.customs.includes(k) ? W.customs.filter(x => x !== k) : W.customs.concat(k); wiz(); });
  el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { W.loan = +b.dataset.l; wiz(); });
  el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { W.listing = +b.dataset.b; wiz(); });
  el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { W.home = +b.dataset.h; wiz(); });
  el.querySelectorAll('[data-wl] [data-v]').forEach(b => b.onclick = () => { W.provLen[b.parentElement.dataset.wl] = +b.dataset.v; const y = $('#wizBody').scrollTop; wiz(); $('#wizBody').scrollTop = y; });
  el.querySelectorAll('[data-wp] [data-v]').forEach(b => b.onclick = () => { W.prov[b.parentElement.dataset.wp] = +b.dataset.v; const y = $('#wizBody').scrollTop; wiz(); $('#wizBody').scrollTop = y; });
  if (W.step === 1) { avatarEditor(el.querySelector('#wAv'), W.avatar); const n = el.querySelector('#wName'); n.oninput = () => { W.name = n.value; el.querySelector('#wNext').disabled = !(W.traits.length === 2 && W.name.trim()); }; }
  el.querySelector('#wBack').onclick = () => { if (!W.step) { showMenu(); return; } W.dir = -1; W.step--; if (W.step === 3) { W.S = null; W.listing = null; } wiz(); };
  el.querySelector('#wNext').onclick = () => {
    W.dir = 1;
    if (W.step === 3) {
      W.S = L.newGame({ slot: W.slot, country: W.country, name: W.name.trim(), avatar: W.avatar, traits: W.traits, customs: app.chars.filter(c => W.customs.includes(c.id)), guide: W.guide });
      L.takeLoan(W.S, W.loan); W.listing = null;
    }
    if (W.step === 7) { W.guide = el.querySelector('#wGuide').checked; finishWizard(); return; }
    W.step++; wiz(); window.scrollTo(0, 0); el.parentElement.scrollTop = 0;
  };
}
// auction, Monopoly style: everyone takes turns raising or folding until one bidder is left
function openAuction(li) {
  const S = app.S; const a = L.auctionStart(S, li); const B = L.BUILDINGS[li.type]; app.auc = a;
  const avs = a.bidders.map(b => `<span class="bd" data-bd="${esc(b.n)}">${pt(L.bidderAv(S, b.n), 3)}<b>${esc(b.n.split(' ')[0])}</b><em>${esc(b.say)}</em></span>`).join('');
  modal(`<div class="auc"><p class="small acc" style="margin:0">${ic('mega', 'in')} ${li.foreclosure ? 'Bank auction' : 'Auction'}</p><h2>${esc(B.name)}</h2><canvas class="prev" id="aPrev"></canvas>
    <div class="abid"><span class="mute small">Current bid</span><b id="aBid"></b><span id="aLead" class="small"></span></div>
    <p id="aCall" class="acall"></p>
    <div class="bds">${`<span class="bd you" data-bd="you">${pt(S.landlord.avatar, 3)}<b>You</b><em>Up to ${L.fmt(S, L.maxBid(S))}</em></span>`}${avs}</div>
    <div id="aLog" class="alog"></div>
    <div class="ch" id="aBtns"><button class="pri" data-k="1"></button><button class="pri" data-k="5"></button><button class="ghost" id="aQuit">Fold</button></div></div>`, box => {
    drawPreview(box.querySelector('#aPrev'), S.country, li);
    box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (L.auctionBid(S, a, +b.dataset.k)) { snd('pop'); upd(); } });
    box.querySelector('#aQuit').onclick = () => { L.auctionQuit(S, a); upd(); };
  });
  let lastLog = 0;
  const upd = () => {
    clearTimeout(app.aucT); const box = $('#mbox'); if (!box.querySelector('#aBid')) return;
    const who = L.auctionWho(a);
    box.querySelector('#aBid').textContent = L.fmt(S, a.bid);
    box.querySelector('#aLead').innerHTML = a.leader ? (a.leader === 'you' ? '<b class="ok">You lead</b>' : `${esc(a.leader)} leads`) : 'No bids yet';
    box.querySelector('#aCall').textContent = a.done ? '' : who === 'you' ? 'Your turn — raise or fold' : `${who.split(' ')[0]} is thinking…`;
    box.querySelectorAll('[data-bd]').forEach(e => { const n = e.dataset.bd; const b = a.bidders.find(x => x.n === n); e.classList.toggle('out', n === 'you' ? !!a.youOut : !!(b && b.out)); e.classList.toggle('lead', a.leader === n); e.classList.toggle('turn', who === n); });
    if (a.log.length !== lastLog) { if (lastLog && !a.done && a.leader !== 'you') snd('rival'); lastLog = a.log.length; box.querySelector('#aLog').innerHTML = a.log.slice(-3).reverse().map((t, i) => `<div class="${i ? 'mute' : ''}">${esc(t)}</div>`).join(''); }
    const btns = box.querySelector('#aBtns');
    if (a.done) {
      app.auc = null; snd('gavel'); setTimeout(() => snd(a.won ? 'coin' : 'sad'), 300);
      box.querySelector('#aCall').innerHTML = a.won ? `<b class="ok">Sold — to you!</b>` : `<b>${a.leader ? 'Sold to ' + esc(a.leader) : 'No sale'}</b>`;
      btns.innerHTML = `<p class="small">${a.won ? `It's yours for ${L.fmt(S, a.bid)}. Now sell your building within 30 days to complete the move (a ${L.fmt(S, Math.round(a.bid * .05 / 1000) * 1000)} deposit is at stake).` : a.leader ? `${esc(a.leader)} has beaten you ${S.rivals[a.leader]} time${S.rivals[a.leader] > 1 ? 's' : ''}. The building is gone from the market.` : ''}</p><button class="pri" id="aOk">Continue</button>`;
      btns.querySelector('#aOk').onclick = () => { closeModal(); saveGame(); openSheet('market'); };
      return;
    }
    const mine = who === 'you';
    btns.querySelectorAll('[data-k]').forEach(b => { const amt = a.bid + a.step * +b.dataset.k; b.textContent = '+' + L.fmt(S, a.step * +b.dataset.k); b.disabled = !mine || amt > L.maxBid(S); });
    btns.querySelector('#aQuit').disabled = !mine;
    if (!mine) app.aucT = setTimeout(() => { L.auctionStep(S, a); upd(); }, 650 + Math.random() * 500);
  };
  upd();
}
function drawPreview(c, country, x) {
  const B = L.BUILDINGS[x.type];
  const S = { preview: true, country, day: 0, livesIn: -1, landlord: { traits: [] }, pool: [], building: { type: x.type, area: x.area, units: B.mix.map(sz => ({ size: sz, cond: x.cond, problems: [], notice: null, tenant: null, cleanUntil: -1 })) } };
  const lay = A.layout(S); c.width = lay.W; c.height = lay.H; A.drawBuilding(c.getContext('2d'), S, 0, 12, -1, {});
}
function finishWizard() {
  setSetting('news5', true);
  const S = W.S; S.guide = W.guide ? 1 : 0;
  L.buy(S, S.listings[W.listing]); S.livesIn = W.home;
  if (W.prov && L.PROV_KEYS) { S.pc = {}; L.PROV_KEYS.filter(k => k !== 'pests').forEach(k => { const t = W.prov[k]; const y = W.provLen[k]; if (t < 0) { S.pc[k] = L.noneContract(S); return; } const o = L.offers(S, k)[t]; S.pc[k] = { t, price: Math.round(o.price * L.LEN_DISC[y] * 100) / 100, start: S.day, end: S.day + y * 365, len: y }; }); }
  S.listings = L.makeListings();
  L.note(S, `You bought ${S.building.name} for ${L.fmt(S, S.building.price)}.`);
  app.S = S; W = null; saveGame(); enterGame();
  if (S.guide) {
    app.queue.push({ hint: true, title: 'Welcome, landlord!', text: 'This is your building. Pinch, or use + and − on the right, to zoom in. Your first job: fill the empty apartments. Tap one to set the rent and advertise it.' });
    S.hints.start = 1; S.hints.notice = 1; S.hints.apps = 1;
    app.queue.push({ coach: 'hud' });
  }
}

// ---------------- game ----------------
function startGame(meta) {
  const S = meta; if (!S) return;
  if (S.over) { app.S = S; enterGame(); gameOver(); return; }
  app.S = S; enterGame();
}
function enterGame() {
  show('game'); app.sel = -1; app.walkers = {}; app.acc = DAY_MS * 8 / 24; app.queue = []; app.speed = 1;
  renderSpeed(); updHud(); app.lay = null; app.z.fit = true; sizeCanvas();
  setTimeout(pump, 300);
}
function saveGame() {
  const S = app.S; if (!S || !S.slot) return;
  S.savedAt = Date.now(); store.set('slot' + S.slot, S);
}
function renderSpeed() {
  $('#spd').innerHTML = [[0, 'pause', 'Pause'], [1, 'play', 'Speed 1×'], [2, 'ff', 'Speed 2×'], [4, 'fff', 'Speed 4×']].map(([v, l, n]) => `<button data-v="${v}" class="${app.speed === v ? 'on' : ''}" aria-label="${n}" title="${n}">${ic(l)}</button>`).join('');
  $('#spd').querySelectorAll('button').forEach(b => b.onclick = () => { app.speed = +b.dataset.v; renderSpeed(); });
}
function updHud() {
  { const bz = $('#bbar [data-s="biz"]'); if (bz && app.S) bz.classList.toggle('lk', L.prog(app.S).lvl < L.bizLevel()); }
  const S = app.S; if (!S) return;
  const hour = Math.floor(app.acc / DAY_MS * 24);
  const dd = L.dateOf(S.day); const night = A.isNight(hour);
  const key = S.day + ':' + hour; if (app.hudKey !== key) { app.hudKey = key; $('#hTime').innerHTML = `${night ? ic('moon') : ic('sun')}<span><b>${L.WD[L.weekday(S.day)]} ${dd.day} ${L.MONTHS[dd.month].slice(0, 3)}</b><small>${dd.year} · ${String(hour).padStart(2, '0')}:00</small></span>`; $('#hTime').classList.toggle('night', night); }
  cashJuice(S);
  if (L.prog) { const P = L.prog(S); const hold = Math.min(P.xp, app.xpHold || 0); const pct = Math.max(0, Math.round((P.xp - hold) / L.xpNeed(P.lvl) * 100)); const b = $('#hLv');
    if (b) { const sk = S.landlord.name + ':' + P.lvl; if (b.dataset.s !== sk) { const up = b.dataset.lv && +b.dataset.lv < P.lvl; b.dataset.s = sk; b.dataset.lv = P.lvl; b.innerHTML = `<span class="pav"></span><span class="pi"><b>Level ${P.lvl}</b><span class="lvt"><i style="width:0%"></i></span></span><span class="lvsk"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="12" r="2.4"/><circle cx="19" cy="6" r="2.4"/><circle cx="19" cy="18" r="2.4"/><path d="M7.4 12H11c1.6 0 2-1 2.6-3l.6-1.6C14.7 6.6 15.4 6 16.6 6M11 12c1.6 0 2 1 2.6 3l.6 1.6c.5.8 1.2 1.4 2.4 1.4"/></svg><span class="lvbadge"></span></span>`; b.querySelector('.pav').appendChild(A.portraitCanvas(S.landlord.avatar, 3)); if (up) levelJuice(b); }
      const bar = b.querySelector('.lvt i'); if (bar.dataset.p !== String(pct)) { bar.dataset.p = pct; requestAnimationFrame(() => { bar.style.width = pct + '%'; }); }
      b.setAttribute('aria-label', `${S.landlord.name}, level ${P.lvl}, ${pct}% to next${P.pts ? ', skill point available' : ''}`); }
    if (b) { const bd = b.querySelector('.lvbadge'); if (bd && bd.textContent !== String(P.pts)) { bd.textContent = P.pts; bd.classList.toggle('on', P.pts > 0); b.querySelector('.lvsk').classList.toggle('on', P.pts > 0); } } updHoliday(); }
  if (S.xpPop && S.xpPop.length) { const amt = S.xpPop.reduce((a, b) => a + b, 0); S.xpPop = []; if (amt > 0) xpJuice(amt); }
  $('#hCash').style.color = S.cash < 0 ? 'var(--bad)' : '';
  $('#hRep').textContent = stars(S.rep);
  $('#hRep').title = 'Reputation ' + S.rep + ' of 5';
  updBadge();
}
// ---- view: fit, pinch-zoom, drag ----
app.z = { s: 1, x: 0, y: 0, fit: true };
function fitBox() { const v = $('#view'); const top = 112, bot = 160; return { x: 8, y: top, w: v.clientWidth - 16, h: v.clientHeight - top - bot }; }
function fitScale() { const lay = app.lay, b = fitBox(); return Math.min(b.w / lay.W, b.h / lay.H); }
function applyZoom() {
  const cv = $('#cv'); const z = app.z; const lay = app.lay; if (!lay) return;
  const v = $('#view'); const W = lay.W * z.s, H = lay.H * z.s;
  // keep at least 40% of the picture on screen
  z.x = Math.min(v.clientWidth - W * .4, Math.max(-W * .6, z.x)); z.y = Math.min(v.clientHeight - H * .4, Math.max(-H * .6, z.y));
  cv.style.width = lay.W + 'px'; cv.style.height = lay.H + 'px'; cv.style.transform = `translate(${z.x}px,${z.y}px) scale(${z.s})`;
}
function zoomFit(anim) {
  const lay = app.lay; if (!lay) return; const b = fitBox(); const s = fitScale();
  app.z = { s, x: b.x + (b.w - lay.W * s) / 2, y: b.y + (b.h - lay.H * s) / 2, fit: true };
  const cv = $('#cv'); cv.style.transition = anim ? 'transform .35s cubic-bezier(.34,1.56,.64,1)' : 'none'; applyZoom(); if (anim) setTimeout(() => cv.style.transition = 'none', 400);
}
function zoomAt(f, cx, cy, anim) {
  const z = app.z; const ns = Math.max(fitScale() * .8, Math.min(8, z.s * f)); const k = ns / z.s;
  z.x = cx - (cx - z.x) * k; z.y = cy - (cy - z.y) * k; z.s = ns; z.fit = false;
  const cv = $('#cv'); cv.style.transition = anim ? 'transform .25s ease-out' : 'none'; applyZoom();
}
function sizeCanvas() {
  const S = app.S; if (!S) return;
  const lay = A.layout(S); const changed = !app.lay || app.lay.W !== lay.W || app.lay.H !== lay.H || app.layType !== S.building.type; app.lay = lay; app.layType = S.building.type; const cv = $('#cv');
  if (cv.width !== lay.W || cv.height !== lay.H) { cv.width = lay.W; cv.height = lay.H; }
  if (app.z.fit || changed) zoomFit(); else applyZoom();
}
window.addEventListener('resize', () => { if (app.S) { app.z.fit = true; sizeCanvas(); } });
{
  const v = $('#view'); const pts = new Map(); let start = null, moved = false, pinch = null, holdT = null, held = false;
  const unitAtClient = (cx, cy) => { const S = app.S; if (!S || !app.lay) return -1; const r = $('#cv').getBoundingClientRect(); return A.unitAt(app.lay, (cx - r.left) / r.width * app.lay.W, (cy - r.top) / r.height * app.lay.H, S.building.units.length); };
  ['contextmenu', 'selectstart'].forEach(t => { v.addEventListener(t, e => e.preventDefault()); $('#radial').addEventListener(t, e => e.preventDefault()); });
  v.addEventListener('pointerdown', e => { if (e.target.closest('.mark,.relm')) return; if (e.isPrimary) { pts.clear(); pinch = null; } try { v.setPointerCapture(e.pointerId); } catch (x) { } pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = false; held = false; clearTimeout(holdT); if (pts.size === 1) holdT = setTimeout(() => { if (moved || pts.size !== 1) return; const i = unitAtClient(e.clientX, e.clientY); if (i >= 0 && (L.tenantOf(app.S, app.S.building.units[i]) || L.bizOwner(app.S, app.S.building.units[i]))) { held = true; showRadial(i, e.clientX, e.clientY); if (navigator.vibrate) try { navigator.vibrate(15); } catch (x) { } } }, 450); start = { x: e.clientX, y: e.clientY, zx: app.z.x, zy: app.z.y };
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: app.z.s }; } });
  v.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2 && pinch) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); const r = v.getBoundingClientRect(); zoomAt(pinch.s * d / pinch.d / app.z.s, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); moved = true; return; }
    if (pts.size === 1 && start) { const dx = e.clientX - start.x, dy = e.clientY - start.y; if (Math.hypot(dx, dy) > 8) { moved = true; clearTimeout(holdT); } if (moved) { app.z.x = start.zx + dx; app.z.y = start.zy + dy; app.z.fit = false; applyZoom(); } }
  });
  const end = e => {
    const was = pts.size; pts.delete(e.pointerId); if (pts.size < 2) pinch = null; clearTimeout(holdT);
    if (held) { held = false; return; }
    if (was === 1 && !moved && e.type === 'pointerup') {
      const S = app.S; if (!S || !app.lay) return; const r = $('#cv').getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * app.lay.W, y = (e.clientY - r.top) / r.height * app.lay.H;
      const nr = A.numRect; if (nr && x > nr.x - 8 && x < nr.x + nr.w + 8 && y > nr.y - 8 && y < nr.y + nr.h + 8) { const cr = $('#cv').getBoundingClientRect(), sx = cr.width / app.lay.W, sy = cr.height / app.lay.H; const at = { getBoundingClientRect: () => ({ left: cr.left + nr.x * sx, top: cr.top + nr.y * sy, width: nr.w * sx, height: nr.h * sy, bottom: cr.top + (nr.y + nr.h) * sy }) }; app.numAt = at; trBubble(at, 'bname', { icon: '', n: esc(S.building.name), d: '' }); { const b0 = document.querySelector('.trbub b'); if (b0) b0.innerHTML = esc(S.building.name); } { const bb = document.querySelector('.trbub'), ns = A.bubbleStyle(S); if (bb) { bb.classList.add('nb'); bb.style.cssText += `;--nbg:${ns.bg};--nfg:${ns.fg};--nrm:${ns.rim};--nr:${ns.round ? '16px' : '4px'}`; } } snd('tap'); return; }
      const i = A.unitAt(app.lay, x, y, S.building.units.length); if (i >= 0) openApt(i);
      else if (app.lay.ground > 28 && x >= app.lay.bx && x <= app.lay.bx + app.lay.bw && y > app.lay.H - app.lay.ground + 11 && y < app.lay.H - app.lay.ground + 54) { const sp = A.baseSpans(app.lay, S).find(r => x >= r.x && x <= r.x + r.w); if (sp && !sp.k && !sp.work && L.baseOf(S)) askBaseSlot(S, sp.s); else if (sp && sp.k) askBaseRoom(S, sp.k); else { app.toBase = 1; openSheet('upgrades'); } }
    }
    if (pts.size === 1) { const p = [...pts.values()][0]; start = { x: p.x, y: p.y, zx: app.z.x, zy: app.z.y }; }
  };
  v.addEventListener('pointerup', end); v.addEventListener('pointercancel', end);
  // keep the browser's own gestures (page zoom, long-press menus) out of the building view
  v.addEventListener('touchstart', e => { if (!e.target.closest('.mark,.relm,button')) e.preventDefault(); }, { passive: false });
  document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  ['gesturestart', 'gesturechange'].forEach(t => document.addEventListener(t, e => e.preventDefault()));
  // a touch whose release never arrives (app switch, system gesture) must not block later taps
  const reset = () => { pts.clear(); pinch = null; moved = false; clearTimeout(holdT); };
  window.addEventListener('blur', reset); document.addEventListener('visibilitychange', reset);
  v.addEventListener('wheel', e => { e.preventDefault(); const r = v.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  const mid = () => { const r = v.getBoundingClientRect(); return [r.width / 2, r.height / 2]; };
  if (!$('#zView')) { const b = document.createElement('button'); b.id = 'zView'; b.className = 'bub'; $('#zoom').prepend(b); }
  if (!$('#zRel')) { const b = document.createElement('button'); b.id = 'zRel'; b.className = 'bub'; b.setAttribute('aria-label', 'Show neighbour relationships'); $('#zoom').prepend(b); }
  const setRel = v => { app.relView = v; setSetting('relview', v); $('#zRel').innerHTML = ic('heart'); $('#zRel').classList.toggle('on', v); };
  setTimeout(() => setRel(!!settings().relview)); $('#zRel').onclick = () => { setRel(!app.relView); toast(app.relView ? 'Neighbour walls: green = friends, red = enemies' : 'Relationship walls off'); };
  const setView = v => { A.viewOut = v; setSetting('facade', v); $('#zView').innerHTML = ic(v ? 'bed' : 'home'); $('#zView').setAttribute('aria-label', v ? 'Show the inside' : 'Show the outside'); $('#zView').classList.toggle('on', v); };
  setTimeout(() => setView(!!settings().facade)); $('#zView').onclick = () => { setView(!A.viewOut); toast(A.viewOut ? 'Outside view — tap again to look inside' : 'Inside view'); };
  $('#zIn').onclick = () => zoomAt(1.5, ...mid(), true); $('#zOut').onclick = () => zoomAt(1 / 1.5, ...mid(), true); $('#zFit').onclick = () => zoomFit(true);
}
document.querySelectorAll('#bbar button').forEach(b => b.onclick = () => { if (b.dataset.s === 'biz' && app.S && L.prog(app.S).lvl < L.bizLevel()) return trBubble(b, 'lk_bizt', { icon: 'lock', n: `Level ${L.bizLevel()}`, d: 'Shops, cafés and bars on your ground floor.' }); if ($('#sheet').classList.contains('on') && app.sheetKey === b.dataset.s + ':') shClose(); else openSheet(b.dataset.s); });
$('#hMail').onclick = () => { app.inboxMode = 'mail'; openSheet('inbox'); };
$('#hBell').onclick = () => { app.inboxMode = 'notes'; openSheet('inbox'); };
{ const hm = $('#hMail'); const o = hm.onclick; hm.onclick = e => { purgeNotes(); if (o) o.call(hm, e); }; }
$('#hLv').onclick = e => { if (e.target.closest('.lvsk')) { app.skSel = null; openSheet('skills'); } else openSheet('profile'); };
$('#hHol').onclick = () => openSheet('season');

function walkersUpdate(dt) {
  const S = app.S; S.building.units.forEach((u, i) => {
    let w = app.walkers[i]; if (!w) w = app.walkers[i] = { x: 10 + Math.random() * 30, tx: 20, moving: false, wait: 0 };
    if (w.wait > 0) { w.wait -= dt; w.moving = false; return; }
    const d = w.tx - w.x; if (Math.abs(d) < .5) { w.wait = 800 + Math.random() * 3000; w.tx = 4 + Math.random() * 44; return; }
    w.moving = true; w.x += Math.sign(d) * Math.min(Math.abs(d), dt * .012);
  });
}
function frame(t) {
  requestAnimationFrame(frame); if ((app.musT = (app.musT || 0) + 1) % 15 === 0) musicUpdate();
  const dt = Math.min(100, t - (app.last || t)); app.last = t;
  const S = app.S;
  if ($('#menu').classList.contains('on') && demo) {
    const c = $('#menuArt'); const ctx = c.getContext('2d'); const lay = A.layout(demo);
    if (c.width !== lay.W || c.height !== lay.H) { c.width = lay.W; c.height = lay.H; }
    app.demoAcc = ((app.demoAcc || DAY_MS * .4) + dt * 1.2) % DAY_MS;
    const save = app.S; app.S = demo; walkersUpdate(dt); app.S = save;
    A.drawBuilding(ctx, demo, t, app.demoAcc / DAY_MS * 24, -1, app.walkers);
    return;
  }
  if (!S || !$('#game').classList.contains('on')) return;
  const sheetPause = $('#sheet').classList.contains('on') && !settings().bgRun;
  const paused = app.speed === 0 || modalOpen() || S.over || sheetPause || document.hidden || !!app.coach;
  if ((app.pz = (app.pz || 0) + dt) > 300) { app.pz = 0; $('#pz').style.display = app.speed === 0 && !modalOpen() && !$('#sheet').classList.contains('on') ? '' : 'none'; }
  if (!paused) {
    app.acc += dt * app.speed * 10 / (settings().dayLen || 10);
    while (app.acc >= DAY_MS) {
      app.acc -= DAY_MS; const sum = L.tick(S); const as = settings().autosave; if (!sum && (as === 'day' || (as === 'week' && S.day % 7 === 0))) saveGame();
      if (sum) { app.queue.push({ sum }); saveGame(); }
      expireWaiting(S);
      if (S.toasts && S.toasts.length) { S.toasts.forEach(x => newsToast(S, x)); S.toasts = []; }
      if (S.events.length || app.queue.length || S.over) { pump(); break; }
    }
  }
  if ((S.reshaped || 0) !== (app.rsN || 0)) { app.rsN = S.reshaped || 0; app.walkers = {}; app.sel = -1; }
  if (!paused) { app.gt = (app.gt || 0) + dt; walkersUpdate(dt); }
  const gt = app.gt || 0;
  if (t - (app.lastDraw || 0) >= 32) { app.lastDraw = t; { const L2 = A.layout(S); if (!app.lay || L2.W !== app.lay.W || L2.H !== app.lay.H || app.layType !== S.building.type) { app.z.fit = true; sizeCanvas(); } } updateMarks();  popReactions(); const ctx = $('#cv').getContext('2d'); app.lay = A.drawBuilding(ctx, S, gt, app.acc / DAY_MS * 24, app.sel, app.walkers); if (app.relView && !A.viewOut) drawRelWalls(ctx, S); }
  if ((app.hudT = (app.hudT || 0) + dt) > 250) { app.hudT = 0; updHud(); if ($('#sheet').classList.contains('on') && app.sheetLive) app.sheetLive(); }
}
requestAnimationFrame(frame);

// queue of modals: rent-day summary, hints, events
function pump() {
  const S = app.S; if (!S || modalOpen()) return;
  if (S.over) { gameOver(); return; }
  const q = app.queue.shift();
  if (q) { if (q.coach) return tour(q.coach, true); if (q.sum) return rentDay(q.sum); if (q.hint) return modal(`<h2>${esc(q.title)}</h2><p>${esc(q.text)}</p><div class="ch"><button class="pri" id="mx">OK</button></div>`, b => b.querySelector('#mx').onclick = closeModal); }
  if (S.achPop && S.achPop.length) return achPopup(S.achPop.shift());
  const e = S.events.shift();
  if (e && settings().pauseOn === 'important' && MINOR.includes(e.kind)) { e.due = S.day + 5; (S.waiting = S.waiting || []).push(e); toast('New request', () => { app.inboxMode = 'mail'; openSheet('inbox'); }, 'mail'); return pump(); }
  if (e) { showEvent(e); return; }
  // guide/hints triggered by state
  if (S.guide && S.guide < 9) guideStep();
}
const MINOR = ['bizt_regular', 'own_regular', 'biz_smell', 'bizt_deal', 'partysuggest', 'cleaningsuggest', 'plants', 'paint', 'redecorate', 'lostcat', 'partyask', 'lowerrent', 'smoke', 'pests', 'locked', 'school_concert', 'kid_party', 'teen_job', 'bingo', 'flea_market', 'garden_party', 'photoshoot', 'heritage', 'fireplace', 'exam_week', 'chore_war', 'gnome', 'spring', 'trumpet'];
function expireWaiting(S) {
  if (!S.waiting || !S.waiting.length) return;
  S.waiting = S.waiting.filter(e => { if (e.due > S.day) return true; const pv = L.choicePreview(S, e); const n = pv ? pv.length : (e.choices || [1]).length; const r = L.resolveEvent(S, e, n - 1); L.mail(S, { cat: 'tenants', from: 'Unanswered', subject: e.title + ' — no answer', body: 'You never answered, so it counted as a no.\n\n' + (r || '') }); return false; });
}
function showEvent(e) {
  if (e.kind === 'meeting' || e.kind === 'dream') setTimeout(() => { if (modalOpen()) tour(e.kind === 'meeting' ? 'meeting' : 'dream_ev'); }, 450);
  const S = app.S; if (L.eventStale && L.eventStale(S, e)) { L.resolveEvent(S, e, 0); return pump(); } snd(e.kind === 'problem' || e.kind === 'late' ? 'bad' : 'event');
  if (e.kind === 'problem') {
    const u = S.building.units[e.data.u]; const pi = u.problems.findIndex(p => p.type === e.data.type && !p.fix);
    if (pi < 0) return pump();
    hint('problem', 'Something broke', 'Repairs: a company costs money, fixing it yourself needs the right landlord trait, a handy tenant helps if they like you. Ignoring it lowers the mood every day.');
    if (app.queue.length) { S.events.unshift(e); return pump(); }
    const opts = L.repairOptions(S, e.data.u, pi);
    return ask(e.title, e.text, opts.map(o => o.label), c => { const r = L.repair(S, e.data.u, pi, opts[c].id); result(r); }, evLook(S, e));
  }
  if (e.kind === 'noise' && !S.hints.complaint) { hint('complaint', 'Complaints reveal personalities', 'When neighbours clash, you learn something about both of them. Check tenant cards to see who gets along.'); S.events.unshift(e); return pump(); }
  if (e.kind === 'renew') { const p = L.person(S, e.data.p); if (p && p.status === 'tenant') return renewChat(p); return pump(); }
  const pv = L.choicePreview(S, e);
  if (pv) return askRich(e, pv, evLook(S, e));
  ask(e.title, e.text, e.choices, c => { const r = L.resolveEvent(S, e, c); if (r && r !== 'Noted.') result(r); else closeModal(); }, evLook(S, e));
}
function reactFace(r) { return face(r > 0 ? 80 : r < 0 ? 10 : 50, 18); }
function askRich(e, pv, look) {
  const S = app.S;
  const head = `<div class="evh" style="--c:${look.color}"><span class="evi">${ic(look.icon)}</span>${look.apt ? `<button class="evapt" data-peek="${A.highlight}">${ic('home', 'in')} ${look.apt}</button>` : ''}</div>`;
  const who = look.people.length ? `<div class="evp">${look.people.map(p => `<span>${pt(p.avatar, 3)}<b>${esc(p.first)}</b></span>`).join('')}</div>` : '';
  const btn = (c, i) => { const pe = c.people.filter(x => x.r); const ppl = pe.length > 5
      // a whole crowd: count reactions instead of showing every face
      ? [1, -1].map(sg => { const n = pe.filter(x => Math.sign(x.r) === sg).length; return n ? `<span class="rxn">${reactFace(sg)}×${n}</span>` : ''; }).join('')
      : pe.map(x => { const q = L.person(S, x.id); return q ? `<span class="rx" title="${esc(q.first)}">${pt(q.avatar, 1)}${reactFace(x.r)}</span>` : ''; }).join('');
    const tags = [c.cost ? `<span class="tag cost">${ic('coins', 'in')} −${typeof c.cost === 'number' ? L.fmt(S, c.cost) : L.fmt(S, parseInt(c.cost)) + '/mo'}</span>` : '', c.gain ? `<span class="tag gain">${ic('coins', 'in')} +${L.fmt(S, c.gain)}</span>` : '', c.rep ? `<span class="tag ${c.rep > 0 ? 'gain' : 'cost'}">${ic('star', 'in')} ${c.rep > 0 ? '+' : '−'}</span>` : '', c.risk ? `<span class="tag risk" title="This may come back later">${ic('clock', 'in')} later?</span>` : ''].join('');
    return `<button class="choice" data-i="${i}"><span class="cl">${esc(c.label)}</span><span class="cr">${ppl}${tags}</span></button>`; };
  modal(`${head}<h2>${esc(e.title)}</h2>${who}<p>${esc(e.text)}</p><div class="ch">${pv.map(btn).join('')}</div>`, b => b.querySelectorAll('[data-i]').forEach(x => x.onclick = () => { A.highlight = -1; const r = L.resolveEvent(S, e, +x.dataset.i); if (r) result(r); else closeModal(); }));
}
// (d) lease renewal as a chat
function renewChat(p) {
  const S = app.S; const st = L.renewStart(S, p); A.highlight = p.unit; let pct = 0, lease = L.leaseWish(p);
  const draw = () => {
    const last = st.log[st.log.length - 1];
    modal(`<div class="chat-h">${pt(p.avatar, 3)}<div class="grow"><b>${esc(p.first)} ${esc(p.last)}</b> <button class="aptb" data-peek="${p.unit}">${ic('home', 'in')} ${p.unit + 1}</button><br><span class="mute small">Lease renewal · now ${L.fmt(S, st.rent0)}</span></div><div class="mm"><span>${face(st.mood, 26)}</span><div class="bar"><i style="width:${st.mood}%;background:${moodCol(st.mood)}"></i></div></div></div>
    <div class="chat" id="chatLog">${st.log.map(m => `<div class="msg ${m.who}">${esc(m.text)}</div>`).join('')}</div>
    ${st.done ? `<div class="ch"><button class="pri" id="cDone">${st.done.ok ? ic('check') + ' Sign' : 'Close'}</button></div>` : `
    <div class="lbl">${ic('coins', 'in')} Rent</div><div class="segc" id="cPct">${[-5, 0, 3, 5, 10].map(v => `<button data-v="${v}" class="${pct === v ? 'on' : ''}">${v === 0 ? 'Same' : (v > 0 ? '+' : '') + v + '%'}</button>`).join('')}</div>
    <div class="lbl">${ic('cal', 'in')} Lease</div><div class="segc" id="cLease">${L.LEASES.map(v => `<button data-v="${v}" class="${lease === v ? 'on' : ''}">${v} mo</button>`).join('')}</div>
    <div class="ch">${st.counter ? `<button class="ghost" id="cTake">${ic('check')} Take their offer: ${st.counter.pct <= 0 ? 'same rent' : '+' + st.counter.pct + '%'}, ${st.counter.lease} mo</button>` : ''}<button class="pri" id="cSend">${ic('mail')} Send offer: ${L.fmt(S, Math.round(st.rent0 * (1 + pct / 100) / 10) * 10)}</button><button class="ghost bad" id="cEnd">${ic('door')} Don't renew</button></div>`}`, b => {
      const log = b.querySelector('#chatLog'); log.scrollTop = log.scrollHeight;
      if (st.done) { b.querySelector('#cDone').onclick = () => { A.highlight = -1; const r = L.renewFinish(S, st); result(r); }; return; }
      b.querySelectorAll('#cPct button').forEach(x => x.onclick = () => { pct = +x.dataset.v; draw(); });
      b.querySelectorAll('#cLease button').forEach(x => x.onclick = () => { lease = +x.dataset.v; draw(); });
      b.querySelector('#cSend').onclick = () => { L.renewOffer(S, st, pct, lease); draw(); };
      const tk = b.querySelector('#cTake'); if (tk) tk.onclick = () => { pct = st.counter.pct; lease = st.counter.lease; L.renewOffer(S, st, pct, lease); draw(); };
      b.querySelector('#cEnd').onclick = () => { st.log.push({ who: 'you', text: "I won't be renewing your lease." }); st.log.push({ who: 'them', text: 'Oh. OK. I\'ll start packing.' }); st.done = { ok: false }; st.mood = Math.max(0, st.mood - 10); draw(); };
    });
  };
  draw();
}
function result(text) { modal(`<div class="evh" style="--c:var(--mint)"><span class="evi">${ic('check')}</span></div><p class="big">${esc(text)}</p><div class="ch"><button class="pri" id="mx">OK</button></div>`, b => b.querySelector('#mx').onclick = closeModal); }
function rentDay(sum) {
  const S = app.S; const P = id => L.person(S, id);
  snd(sum.profit < 0 ? 'bad' : 'coin');
  hint('rentday', 'Rent day', 'Every month ends here: money in and out, who paid late and how everyone feels. Late payers come up next — you decide how to handle them.');
  const out = sum.rows.filter(r => r[1] < 0).reduce((a, r) => a + r[1], 0);
  modal(`<div class="evh" style="--c:var(--mint)"><span class="evi">${ic('coins')}</span></div>
  <h2>${L.MONTHS[sum.month.month]} ${sum.month.year}</h2>
  <div class="profit ${sum.profit < 0 ? 'neg' : ''}"><span>${sum.profit < 0 ? 'Loss' : 'Profit'}</span><b>${L.fmt(S, sum.profit)}</b></div>
  <div class="kv">${tile('coins', L.fmt(S, sum.income), 'In')}${tile('bank', L.fmt(S, -out), 'Out')}</div>
  ${sum.moods.length ? `<div class="faces">${sum.moods.map(m => { const p = P(m.id); const d = m.happy - m.prev; return `<span title="${esc(p.first)}: ${m.happy}">${face(m.happy, 30)}<small class="${d > 0 ? 'good' : d < 0 ? 'bad' : 'mute'}">${d > 0 ? '▲' : d < 0 ? '▼' : '·'}</small></span>`; }).join('')}</div>` : ''}
  ${(() => { if (sum.moods.length < 2) return ''; const s = sum.moods.slice().sort((a, b) => b.happy - a.happy); const hi = s[0], lo = s[s.length - 1]; const row = (m, lab) => { const p = P(m.id); return p ? `<div class="msum">${pt(p.avatar, 2)}<span class="grow"><small class="mute">${lab}</small><br><b>${esc(p.first)}</b></span>${face(m.happy, 24)}<b>${Math.round(m.happy)}</b></div>` : ''; }; return `<div class="msums">${row(hi, 'Happiest')}${row(lo, 'Unhappiest')}</div>`; })()}
  <div class="kv">${tile('mail', String(sum.events || 0), 'Events')}${tile('star', (Math.round(sum.rep * 10) / 10).toFixed(1) + (sum.rep > sum.rep0 ? ' ▲' : sum.rep < sum.rep0 ? ' ▼' : ''), 'Reputation')}</div>
  <p class="${sum.late.length ? 'bad' : 'good'} small" style="text-align:center">${sum.late.length ? ic('clock', 'in') + ' ' + sum.late.length + ' paid late' : ic('check', 'in') + ' Everyone paid'}</p>
  <details><summary>Details</summary><table class="ledger">${sum.rows.map(r => `<tr><td>${esc(r[0])}</td><td class="${r[1] < 0 ? 'bad' : 'good'}">${L.fmt(S, r[1])}</td></tr>`).join('')}<tr><td>Cash now</td><td>${L.fmt(S, sum.cash)}</td></tr></table>${sum.highlights.length ? `<div style="margin-top:8px">${sum.highlights.map(h => `<span class="chip">${esc(h)}</span>`).join('')}</div>` : ''}</details>
  <div class="ch"><button class="pri" id="mx">Continue</button></div>`, b => b.querySelector('#mx').onclick = closeModal);
}
function gameOver() {
  const S = app.S; S.over = S.over || { reason: 'Game over' }; saveGame();
  modal(`<h2>Game over</h2><p>${esc(S.over.reason)}</p><table class="ledger">
  <tr><td>Months as a landlord</td><td>${S.stats.months}</td></tr><tr><td>Rent collected</td><td>${L.fmt(S, S.stats.rent)}</td></tr><tr><td>Tenants housed</td><td>${S.stats.housed}</td></tr><tr><td>Evictions</td><td>${S.stats.evictions}</td></tr><tr><td>Best month</td><td>${L.fmt(S, S.stats.profitBest)}</td></tr><tr><td>Reputation</td><td>${stars(S.rep)} ${S.rep}</td></tr></table>
  <div class="ch"><button class="pri" id="mx">Back to main menu</button></div>`, b => b.querySelector('#mx').onclick = () => { $('#modal').classList.remove('on'); showMenu(); });
}
function guideStep() {
  const S = app.S; const g = S.guide;
  const any = f => S.building.units.some(f);
  const say = (t, x, next) => { S.guide = next; app.queue.push({ hint: true, title: t, text: x }); pump(); };
  if (g === 1 && any(u => u.notice)) return say('Letters are coming', 'Letters arrive over the next few days. Close the panel so time can run — the arrows at the top speed it up. When the red flag goes up on your mailbox, you have mail.', 2);
  if (g === 2 && any(u => u.notice && u.notice.apps.length)) return say('Read between the lines', 'Each letter shows age, job and a picture. The job gives one trait away. The words and the look hint at the rest — "I love having friends over" might mean a party animal. Want to know more? Ask them one question. Choose who fits next to whom.', 3);
  if (g === 3 && any(u => u.tenant)) return say('Your first tenant!', 'Tap their apartment to see their card: mood, likes and dislikes, and how they feel about each neighbour. The smiley above their head shows their mood. They go to work and come home just like real people.', 4);
  if (g === 4 && S.day >= 30) { S.guide = 9; return; }
}

// ---------------- icons ----------------
const ICONS = {
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20.5a2 2 0 0 0 4 0"/><path d="M12 3v2"/>',
  truck: '<path d="M2 6h11v10H2z"/><path d="M13 9h4.5l3.5 4v3h-8"/><circle cx="6" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/>',
  tag: '<path d="M3 12.5V4h8.5l9 9-8.5 8.5z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  home: '<path d="M4 21V10l8-6 8 6v11"/><path d="M9 21v-6h6v6"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.6c2.6 0 4.6 1.6 5.4 4.6"/>',
  coins: '<ellipse cx="12" cy="6.5" rx="7" ry="3"/><path d="M5 6.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/><path d="M5 11.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
  menu: '<path d="M5 7h14M5 12h14M5 17h14"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3.5 7l8.5 6 8.5-6"/>',
  tray: '<path d="M3 13l3-8h12l3 8v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  bank: '<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
  key: '<circle cx="8" cy="14" r="4"/><path d="M11 11l8-8M16 6l2 2M14 8l2 2"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  washer: '<rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="13" r="5"/><path d="M8 6h.01M11 6h3"/>',
  bread: '<path d="M5 11a4 4 0 0 1 1-8h12a4 4 0 0 1 1 8v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z"/>',
  pizza: '<path d="M12 2 3 20c6 3 12 3 18 0Z"/><path d="M8 13h.01M13 10h.01M12 16h.01"/>',
  flower: '<circle cx="12" cy="8" r="3"/><path d="M12 5a3 3 0 1 1 3 3M12 5a3 3 0 1 0-3 3M15 8a3 3 0 1 1-3 3M9 8a3 3 0 1 0 3 3M12 11v11M12 17c-2-2-5-2-6-1M12 19c2-2 5-2 6-1"/>',
  beer: '<path d="M6 8h10v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Z"/><path d="M16 11h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2M6 8a3 3 0 0 1 3-4 3 3 0 0 1 5 0 3 3 0 0 1 2 4"/>',
  icecream: '<path d="m7 11 5 11 5-11"/><path d="M17 11a5 5 0 1 0-10 0Z"/>',
  dumbbell: '<path d="M6 6v12M18 6v12M3 9v6M21 9v6M6 12h12"/>',
  fish: '<path d="M2 12c3-5 9-7 14-3l5-3v12l-5-3c-5 4-11 2-14-3Z"/><path d="M14 11h.01"/>',
  pen: '<path d="M12 19l7-7 3 3-7 7-3-3Z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18Z"/><path d="M2 2l7.6 7.6"/><circle cx="11" cy="11" r="2"/>',
  game: '<rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4M15 11h.01M18 13h.01"/>',
  chart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8L3.5 9.7l5.9-.9z"/>',
  heart: '<path d="M12 20s-7.5-4.5-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10C19.5 15.5 12 20 12 20z"/>',
  bolt: '<path d="M13 3L5 13h6l-1 8 8-10h-6z"/>',
  mega: '<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17.5 9a4 4 0 0 1 0 6"/>',
  puzzle: '<circle cx="12" cy="12" r="9.5"/><path d="M8 14.5s1.5 2 4 2 4-2 4-2"/><circle cx="9" cy="9.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="15" cy="9.5" r="1.1" fill="currentColor" stroke="none"/>',
  door: '<path d="M6 21V4h12v17"/><path d="M4 21h16M14 12h.5"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  play: '<path d="M7 5l12 7-12 7z" fill="currentColor"/>',
  ff: '<path d="M3 6l8 6-8 6zM12 6l8 6-8 6z" fill="currentColor"/>',
  fff: '<path d="M2 6l6 6-6 6zM9 6l6 6-6 6zM16 6l6 6-6 6z" fill="currentColor"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  q: '<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7"/><path d="M12 17h.01"/>',
  trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
  gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/>',
  bed: '<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>',
  drip: '<path d="M12 3c3 4.5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 3-6.5 6-11z"/>',
  box: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M5 10h14M8 6.5v1M8 13v2"/>',
  snow: '<path d="M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9"/>',
  sun: '<circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z" fill="currentColor"/>',
  vol: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 9a4 4 0 0 1 0 6"/><path d="M19.5 6a8 8 0 0 1 0 12"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  leaf: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14z"/><path d="M5 19l8-8"/>',
  bug: '<ellipse cx="12" cy="14" rx="5" ry="6"/><circle cx="12" cy="6.5" r="2.5"/><path d="M12 8v12M7 11 3 9M17 11l4-2M7 15H3M17 15h4M7.5 18.5 4 21M16.5 18.5 20 21"/>',
  paw: '<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/>',
  smoke: '<path d="M17 12H3a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h14"/><path d="M18 8c0-2.5-2-2.5-2-5"/><path d="M21 16a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M22 8c0-2.5-2-2.5-2-5"/><path d="M7 12v4"/>',
  party: '<path d="M4 20l5-14 9 9z"/><path d="M14 4l1 2M19 8l2-1M17 3l-1 3"/>',
  cup: '<path d="M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2"/><path d="M8 3v2M12 3v2"/>',
  glass: '<path d="M6 3h12l-6 8z"/><path d="M12 11v9"/><path d="M8 21h8"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  scissors: '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 16L18 4M16 16L6 4"/>',
  store: '<path d="M3 9l2-5h14l2 5"/><path d="M3 9h18v1a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/><path d="M5 13v7h14v-7"/><path d="M10 20v-4h4v4"/>',
  sparkle: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  minus: '<path d="M5 12h14"/>',
  merge: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 12h3M14 12h3M8.5 10.5 10 12l-1.5 1.5M15.5 10.5 14 12l1.5 1.5"/>',
  split: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M12 6v12" stroke-dasharray="2 2"/>',
};
function ic(n, cls) { return `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`; }
function face(h, size) { const c = h >= 60 ? '#2fcf8f' : h >= 35 ? '#ffc23d' : '#ff5a6e'; const m = h >= 60 ? 'M8.5 14.5c1.8 2 5.2 2 7 0' : h >= 35 ? 'M8.5 15h7' : 'M8.5 16c1.8-2 5.2-2 7 0'; return `<svg class="face" width="${size || 30}" height="${size || 30}" viewBox="0 0 24 24" aria-label="Mood ${h}"><circle cx="12" cy="12" r="10.5" fill="${c}"/><circle cx="8.8" cy="10" r="1.4" fill="#2d2346"/><circle cx="15.2" cy="10" r="1.4" fill="#2d2346"/><path d="${m}" stroke="#2d2346" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`; }

// ---------------- sheets ----------------
function shHead(title, sub, icon) { return `<div class="sh-h">${icon ? `<span class="hi">${ic(icon)}</span>` : ''}<h2${String(title).length > 13 ? ' class="long"' : ''}>${esc(title)}</h2><button class="x" id="shX" aria-label="Close">${ic('x')}</button></div>${sub ? `<p class="sub">${sub}</p>` : ''}`; }
function dtile(go, icon, val, label, cls) { return `<button class="t tap ${cls || ''}" data-go="${go}"><i>${ic(icon)}</i><b>${val}</b><span>${label} ›</span></button>`; }
function backBtn(to) { return `<p><button class="ghost" data-go="${to}">${ic('back')} Back</button></p>`; }
function tile(icon, val, label, cls) { return `<div class="t ${cls || ''}"><i>${ic(icon)}</i><b>${val}</b><span>${label}</span></div>`; }

// ---------- juice: XP orbs and coins fly to the top bar, bars fill with a bounce ----------
document.addEventListener('pointerdown', e => { app.lastTap = { x: e.clientX, y: e.clientY, t: performance.now() }; }, true);
function juiceFrom() {
  if (app.lastTap && performance.now() - app.lastTap.t < 3000) return app.lastTap;
  const m = $('#mbox'); if (m && $('#modal') && $('#modal').classList.contains('on')) { const r = m.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  const c = $('#view'); const r = c ? c.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight }; return { x: r.left + r.width / 2, y: r.top + r.height * .45 };
}
function flyBurst(kind, n, to, onHit, onDone) {
  if (settings().calm) { for (let k = 0; k < n; k++) if (onHit) onHit(k); if (onDone) onDone(); return; }
  const from = juiceFrom(); const tr = to.getBoundingClientRect(); const tx = tr.left + tr.width / 2, ty = tr.top + tr.height / 2;
  for (let k = 0; k < n; k++) {
    const o = document.createElement('div'); o.className = 'orb ' + kind; document.body.appendChild(o);
    const ang = Math.random() * Math.PI * 2, spread = 30 + Math.random() * 40; const sx = from.x + Math.cos(ang) * 8, sy = from.y + Math.sin(ang) * 8;
    const mx = from.x + Math.cos(ang) * spread, my = from.y + Math.sin(ang) * spread - 20; // burst outwards first, then curve to the target
    const cx = (mx + tx) / 2 + (Math.random() - .5) * 120, cy = Math.min(my, ty) - 40 - Math.random() * 60;
    const delay = k * 55, burst = 260, fly = 520 + Math.random() * 160; const t0 = performance.now() + delay;
    const step = now => { const t = now - t0; if (t < 0) return requestAnimationFrame(step);
      let x, y, s;
      if (t < burst) { const e = 1 - Math.pow(1 - t / burst, 3); x = sx + (mx - sx) * e; y = sy + (my - sy) * e; s = .4 + e * .9; }
      else { const u = Math.min(1, (t - burst) / fly); const e = u * u * (3 - 2 * u); x = (1 - e) * (1 - e) * mx + 2 * (1 - e) * e * cx + e * e * tx; y = (1 - e) * (1 - e) * my + 2 * (1 - e) * e * cy + e * e * ty; s = 1.3 - u * .7;
        if (u >= 1) { o.remove(); if (onHit) onHit(k); if (k === n - 1 && onDone) onDone(); return; } }
      o.style.transform = `translate(${x - 7}px,${y - 7}px) scale(${s}) rotate(${t / 4}deg)`; requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
}
function bump(el) { if (!el) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
function popText(el, txt, cls, side) { const r = el.getBoundingClientRect(); const f = document.createElement('div'); f.className = 'jpop ' + (cls || ''); f.textContent = txt; f.style.left = (side ? r.right + 34 : r.left + r.width / 2) + 'px'; f.style.top = (side ? r.top + r.height / 2 - 18 : r.bottom + 2) + 'px'; document.body.appendChild(f); setTimeout(() => f.remove(), 1400); }
function xpJuice(amt) {
  const b = $('#hLv'); if (!b) return; const n = Math.max(3, Math.min(14, Math.round(3 + amt / 10))); app.xpHold = (app.xpHold || 0) + amt; let left = amt;
  const target = b.querySelector('.lvt') || b;
  flyBurst('xp', n, target, k => { const part = k === n - 1 ? left : Math.round(amt / n); left -= part; app.xpHold = Math.max(0, (app.xpHold || 0) - part); bump(b); snd('tap'); updHud && updHud(); }, () => popText(b, '+' + amt + ' XP', 'xp', true));
}
function levelJuice(b) { b.classList.add('lvup'); setTimeout(() => b.classList.remove('lvup'), 1200); const r = b.getBoundingClientRect(); for (let k = 0; k < 12; k++) { const s = document.createElement('div'); s.className = 'spark'; s.style.left = (r.left + 24) + 'px'; s.style.top = (r.top + r.height / 2) + 'px'; const a = k / 12 * Math.PI * 2; s.style.setProperty('--dx', Math.cos(a) * 46 + 'px'); s.style.setProperty('--dy', Math.sin(a) * 46 + 'px'); document.body.appendChild(s); setTimeout(() => s.remove(), 900); } }
function cashJuice(S) {
  const el = $('#hCash'); if (!el) return; const real = S.cash;
  if (app.cashShown == null || app.cashSlot !== S.slot) { app.cashShown = real; app.cashSlot = S.slot; el.textContent = L.fmt(S, real); return; }
  const diff = real - (app.cashTo != null ? app.cashTo : app.cashShown); if (!diff) return;
  app.cashTo = real;
  if (diff >= 100) { // coins fly in, then the number counts up
    const n = Math.max(4, Math.min(14, Math.round(diff / 400))); const start = app.cashShown;
    flyBurst('coin', n, el, k => { bump(el.parentElement); if (k % 3 === 0) snd('coin'); const f = (k + 1) / n; app.cashShown = Math.round(start + (real - start) * f); el.textContent = L.fmt(S, app.cashShown); }, () => { app.cashShown = app.cashTo; el.textContent = L.fmt(S, app.cashTo); popText(el.parentElement, '+' + L.fmt(S, diff), 'gain'); });
  } else { app.cashShown = real; el.textContent = L.fmt(S, real); if (diff <= -50) { el.parentElement.classList.remove('spend'); void el.offsetWidth; el.parentElement.classList.add('spend'); popText(el.parentElement, '−' + L.fmt(S, -diff), 'loss'); } }
}

// a holiday is coming and there's still something to do for it: shown on top of the mail and as a button in the top bar
function holidayTodo(S) { const h = L.holiday && L.holiday(S); if (!h || h.left < 0) return null; const todo = Object.keys(L.GESTURES).filter(g => !L.gestureDone(S, g)); return todo.length ? { h, todo } : null; }
function holidayCard(S) { const x = holidayTodo(S); if (!x) return ''; const { h } = x;
  return `<button class="holcard" id="holCard"><span class="hi">${ic('party')}</span><span class="grow"><b>${esc(h.name)} ${h.today ? 'is today!' : 'in ' + h.left + ' day' + (h.left === 1 ? '' : 's')}</b><br><span class="small">${x.todo.includes('decorate') ? 'Decorate the building' : 'Celebrate with your tenants'}${x.todo.length > 1 ? ' and more' : ''}</span></span><span class="go">${ic('back', 'fwd')}</span></button>`; }
function updHoliday() { const S = app.S; const b = $('#hHol'); if (!b || !S) return; const x = holidayTodo(S); b.style.display = x ? '' : 'none'; }
function purgeNotes() { const S = app.S; if (!S || !app.noteSeen || !app.noteSeen.size) return; S.inbox = S.inbox.filter(m => isAct(m) || !(m.read && app.noteSeen.has(m.id))); app.noteSeen = new Set(); updBadge(); }
// a phone can keep an old index.html (layout and styles) while loading the new scripts: if the live version differs, reload once with a fresh page
(function () { if (!window.LL_VER || window.LL_VER === 'dev' || !window.fetch) return;
  fetch('version.txt?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.text() : null).then(v => { v = v && v.trim(); if (!v || v === window.LL_VER) return; const k = 'll_fresh_' + v; try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch (e) { return; } location.replace(location.pathname + '?r=' + Date.now() + location.hash); }).catch(() => { }); })();
// every sheet's X closes it, even if something went wrong while the sheet was being built
document.addEventListener('click', e => { const x = e.target.closest && e.target.closest('#sheet #shX'); if (x && $('#sheet').classList.contains('on')) { e.stopPropagation(); shClose(); } }, true);
function shClose() { purgeNotes(); app.sheetKey = null; $('#sheet').classList.remove('on'); app.sel = -1; app.sheetLive = null; document.querySelectorAll('#bbar button').forEach(b => b.classList.remove('cur')); }
function openSheet(kind, arg) {
  if (kind !== 'inbox' || app.inboxMode !== 'notes') purgeNotes();
  setTimeout(() => { const S2 = app.S; if (!S2) return; const k2 = kind === 'money' && app.monTab === 'prov' ? 'prov' : kind === 'tenants' && app.tenTab === 'rel' ? 'rel' : kind === 'apt' ? (S2.building.units[arg].biz ? (S2.building.units[arg].biz.owner ? 'biz' : S2.building.units[arg].biz.mine ? 'biz_own' : S2.building.units[arg].biz.ad && $('.pitches') ? 'biz_pitch' : null) : S2.building.units[arg].bizConv ? null : !L.tenantOf(S2, S2.building.units[arg]) && S2.hints.t_apt_empty && $('.bizopt') ? 'biz_open' : L.tenantOf(S2, S2.building.units[arg]) ? ['apt_tenant', $('.dreamc') && 'dream', $('.kidrow') && 'kids'].find(t => t && !S2.hints['t_' + t]) || 'apt_tenant' : 'apt_empty') : kind === 'building' && S2.hints.t_building && S2.insp ? 'insp_tile' : kind; if (TOURS[k2] && $('#sheet').classList.contains('on') && !modalOpen()) tour(k2); }, 350);
  if (kind === 'prov') { app.monTab = 'prov'; kind = 'money'; }
  const el = $('#sheet'); const key = kind + ':' + (arg == null ? '' : arg); if (!el.classList.contains('on') || app.sheetKey !== key) { el.classList.add('anim'); clearTimeout(app.animT); app.animT = setTimeout(() => el.classList.remove('anim'), 450); } if (app.sheetKey !== key) el.scrollTop = 0; app.sheetKey = key; el.classList.add('on'); app.sheetLive = null;
  document.querySelectorAll('#bbar button').forEach(b => b.classList.toggle('cur', b.dataset.s === ({ market: 'building', loan: 'money', costs: 'money', flow: 'money', worth: 'money', reviews: 'money', cond: 'building', home: 'building', settings: 'menu', trophies: 'menu', skills: '-', profile: 'menu' }[kind] || kind)));
  const S = app.S;
  if (kind === 'apt') return aptSheet(arg);
  app.sel = -1;
  if (kind === 'building') {
    const B = S.building; const T = L.BUILDINGS[B.type]; const rc = L.runningCosts(S);
    const avg = Math.round(B.units.reduce((s, u) => s + u.cond, 0) / B.units.length);
    const income = B.units.reduce((s2, u) => s2 + (u.tenant ? u.tenantRent : 0), 0);
    mount(el, `${shHead(B.name, B.name === T.name ? L.AREAS[B.area].name : `${T.name} · ${L.AREAS[B.area].name}`, 'home')}
    <div class="bstrip">${[['tenants', 'coins', L.fmt(S, income)], ['worth', 'chart', L.fmt(S, L.buildingValue(S))], ['home', 'key', S.livesIn >= 0 ? 'Apt ' + (S.livesIn + 1) : '—']].map(([g, i, v]) => `<button data-go="${g}">${ic(i, 'in')}<b>${v}</b></button>`).join('')}</div>
    <div class="btiles">${[['cond', avg < 45 ? 'wrench' : 'wrench', avg + '%', 'Condition', avg < 45 ? 'bad' : ''], L.BUILD_UP ? ['upgrades', 'gear', L.works(S).length ? L.works(S).length + ' ' + ic('clock', 'in') : Object.keys(S.building.up || {}).length + ' ' + ic('check', 'in'), 'Upgrades'] : null, L.season ? ['season', L.holiday(S) ? 'party' : ({ winter: 'snow', spring: 'leaf', summer: 'sun', autumn: 'leaf' })[L.season(S)], L.holiday(S) ? esc(L.holiday(S).name) : L.SEASON_NAME[L.season(S)], 'Season'] : null, S.insp ? ['insp', 'check', S.insp.day - S.day <= 0 ? 'Today' : S.insp.day - S.day + ' d', 'Inspection'] : null].filter(Boolean).map(([g, i, v, l, c]) => `<button class="bt ${c || ''}" data-go="${g}">${ic(i)}<b>${v}</b><small>${l}</small></button>`).join('')}</div>
    <div class="list aptlist">${B.units.map((u, i) => { const occ = L.occupants ? L.occupants(S, u) : [L.tenantOf(S, u)].filter(Boolean); const me = S.livesIn === i;
      const names = (occ.length ? (occ.length <= 2 ? occ.map(q => esc(q.first)).join(' & ') : `${esc(occ[0].first)} +${occ.length - 1}`) : me ? 'You' : `<span class="mute">${u.notice ? 'Advertised' : 'Empty'}</span>`) + (occ.length && L.kidsOf && L.kidsOf(u).length ? ` <span class="kidn">+${L.kidsOf(u).length} kid${L.kidsOf(u).length > 1 ? 's' : ''}</span>` : '');
      const hp = occ.length ? occ.reduce((a, q) => a + q.happy, 0) / occ.length : null; const work = L.unitWork && L.unitWork(S, i);
      if (u.biz || u.bizConv) { const bo = L.bizFace(S, u) || (u.biz && u.biz.mine ? { avatar: S.landlord.avatar } : null); const T = u.biz && u.biz.t ? L.bizDef(u.biz) : null; return `<button class="li apt" data-a="${i}"><span class="num">${i + 1}</span><span class="avs">${bo ? pt(bo.avatar, 2) : `<span class="empty">${ic(T ? T.icon : 'store')}</span>`}</span><span class="grow"><b>${u.bizConv ? `<span class="mute">${ic('wrench', 'in')} ${u.bizConv.to === 'apt' ? 'Apartment' : 'Business space'}</span>` : bo ? esc(L.bizName(u.biz)) : `<span class="mute">${u.biz.ad ? 'Advertised' : 'Empty space'}</span>`}</b><br><span class="mute small">${T ? (u.biz ? L.bizKind(u.biz) : T.name) : ''}${bo ? ' · ' + (u.biz.mine ? (f => (f >= 0 ? '+' : '−') + L.fmt(S, Math.abs(f)))(L.ownForecast(S, i).p) : L.fmt(S, L.bizIncome(S, i))) : ''}</span></span>${bo ? face(u.biz.h) : ''}</button>`; }
      return `<button class="li apt" data-a="${i}"><span class="num">${i + 1}</span><span class="avs">${occ.length ? occ.slice(0, 3).map(q => pt(q.avatar, 2)).join('') : me ? pt(S.landlord.avatar, 2) : `<span class="empty">${ic(u.notice ? 'mega' : 'door')}</span>`}</span><span class="grow"><b>${names}</b><br><span class="mute small">${L.SIZES[u.size].name}${occ.length ? ' · ' + L.fmt(S, u.tenantRent) : ''}</span></span>${u.problems.some(x => !x.fix) ? `<span class="warn">${ic('wrench')}</span>` : ''}${work ? `<span class="mute">${ic('gear')}</span>` : ''}${hp != null ? (o => o > 0 ? `<span class="hap">${face(hp)}${owedChip(S, o)}</span>` : face(hp))(occ.reduce((a, q) => a + (q.owed || 0), 0)) : ''}</button>`; }).join('')}</div>
    `);
    { const mvb = document.createElement('p'); mvb.innerHTML = `<button class="ghost" id="bMove" style="width:100%">${ic('truck')} Move</button>`; el.appendChild(mvb); mvb.querySelector('#bMove').onclick = () => openSheet('market'); }
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => openApt(+b.dataset.a));
    const hx = el.querySelector('#shX'); const rn = document.createElement('button'); rn.className = 'x'; rn.id = 'bRename'; rn.setAttribute('aria-label', 'Rename the building'); rn.innerHTML = ic('edit'); hx.before(rn);
    rn.onclick = () => renameBuilding(S, () => openSheet('building'));
  } else if (kind === 'tenants') {
    const ts = L.tenantsList(S); const tab = app.tenTab || 'people';
    const tabs = ts.length > 1 ? `<div class="segc tabs" id="tTabs"><button data-v="people" class="${tab === 'people' ? 'on' : ''}">${ic('people', 'in')} People</button><button data-v="rel" class="${tab === 'rel' ? 'on' : ''}">${ic('heart', 'in')} Relations</button></div>` : '';
    let body;
    if (!ts.length) body = `<p class="empty-note">${ic('door')}<br>No tenants yet.<br><span class="small">Tap an empty apartment to advertise it.</span></p>`;
    else if (tab === 'rel' && ts.length > 1) body = relationsHtml(S);
    else body = `<div class="list">${ts.map(p => `<button class="li" data-a="${p.unit}" data-pid="${p.id}">${pt(p.avatar, 3)}<span class="grow"><b>${esc(p.first)} ${esc(p.last)}</b><br><span class="mute small">${esc(L.JOBS[p.job].name)} · apt ${p.unit + 1}${p.dream ? ` · ${ic(L.DREAMS[p.dream.k].icon, 'in')} ${p.dream.prog}%` : ''}</span></span><span class="hap">${face(p.happy, 30)}<b>${Math.round(p.happy)}${(t => t ? `<i class="tr ${t > 0 ? 'up' : 'dn'}">${t > 0 ? '▲' : '▼'}</i>` : '')(L.trend(p))}</b>${p.owed > 0 ? owedChip(S, p.owed) : ''}</span></button>`).join('')}</div>`;
    mount(el, `${shHead('Tenants', S.building.units.filter(x => x.tenant).length + ' / ' + S.building.units.length + ' homes' + (ts.length > S.building.units.filter(x => x.tenant).length ? ` · ${ts.length} people` : ''), 'people')}${tabs}${body}`);
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => openApt(+b.dataset.a, b.dataset.pid));
    el.querySelectorAll('#tTabs [data-v]').forEach(b => b.onclick = () => { app.tenTab = b.dataset.v; openSheet('tenants'); });
    el.querySelectorAll('.relt').forEach(d => d.querySelector('summary').onclick = ev => { ev.preventDefault(); app.relOpen = app.relOpen === d.dataset.rp ? null : d.dataset.rp; const top = el.scrollTop; openSheet('tenants'); el.scrollTop = top; });
    el.querySelectorAll('[data-med]').forEach(b => b.onclick = ev => { ev.stopPropagation(); const [x, y] = b.dataset.med.split(','); const a = L.person(S, x), c = L.person(S, y); ask('Mediate?', `Talk to ${a.first} and ${c.first} together. It can clear the air — or make things worse.`, ['Try it', 'Not now'], k => { if (k) return closeModal(); const r = L.mediate(S, a, c); modal(`<div class="evh" style="--c:${r.ok ? 'var(--mint)' : '#ff5a6e'}"><span class="evi">${ic(r.ok ? 'heart' : 'bolt')}</span></div><p>${esc(r.text)}</p><div class="ch"><button class="pri" id="mx">OK</button></div>`, m => m.querySelector('#mx').onclick = () => { closeModal(); openSheet('tenants'); }); }); });
    el.querySelectorAll('[data-host]').forEach(b => b.onclick = () => { const k = b.dataset.host; if (!L.partyReady(S, k)) return toast(`Ready again in ${S.partyCd[k] - S.day} days`); const c = L.PARTY[k].cost; ask(k === 'party' ? 'Host a building party?' : 'Hold a cleaning day?', k === 'party' ? `Costs ${L.fmt(S, c)}. Relations improve for everyone, feuds most of all. Social tenants love it; quiet ones don't — and it might get messy.` : `Supplies cost ${L.fmt(S, c)}. Everyone helps, the building gets a little nicer and relations improve. Neat tenants love it, messy ones grumble.`, ['Do it', 'Not now'], q => { if (q) return closeModal(); const r = L.hostParty(S, k); modal(`<div class="evh" style="--c:var(--mint)"><span class="evi">${ic(k === 'party' ? 'party' : 'sparkle')}</span></div><p>${esc(r)}</p><div class="ch"><button class="pri" id="mx">OK</button></div>`, m => m.querySelector('#mx').onclick = () => { closeModal(); openSheet('tenants'); }); }); });
  } else if (kind === 'money') {
    const lo = S.loan; const rc = L.runningCosts(S); const monthly = (L.loanPayments ? L.loanPayments(S) : lo.payment) + rc.utilities + rc.insurance + rc.tax + (S.livesIn < 0 ? L.LIVING_COST : 0);
    const income = S.building.units.reduce((a2, u) => a2 + (u.tenant ? u.tenantRent : 0), 0);
    const mtab = L.PROV_KEYS ? (app.monTab || 'overview') : 'overview';
    const mtabs = L.PROV_KEYS ? `<div class="segc tabs" id="mTabs"><button data-v="overview" class="${mtab === 'overview' ? 'on' : ''}">${ic('coins', 'in')} Overview</button><button data-v="prov" class="${mtab === 'prov' ? 'on' : ''}">${ic('bolt', 'in')} Providers${L.PROV_KEYS.some(k => L.pcontract(S, k).end - S.day <= 30) ? ' <i class="dot"></i>' : ''}</button></div>` : '';
    if (mtab === 'prov') { mount(el, `${shHead('Money', '', 'coins')}${mtabs}${providersHtml(S)}`); el.querySelectorAll('#mTabs [data-v]').forEach(b => b.onclick = () => { app.monTab = b.dataset.v; openSheet('money'); }); { const pc = el.querySelector('#pClean'); if (pc) pc.onclick = () => { const r = L.cleanStairs(S); if (r) toast(r); openSheet('money'); }; } el.querySelectorAll('[data-pv]').forEach(b => b.onclick = () => provOffers(S, b.dataset.pv)); el.querySelector('#shX').onclick = shClose; return; }
    mount(el, `${shHead('Money', '', 'coins')}${mtabs}
    <div class="kv">${dtile('flow', 'coins', L.fmt(S, S.cash), 'Cash', 'hot')}${dtile('worth', 'chart', L.fmt(S, L.netWorth(S)), 'Net worth')}${dtile('loan', 'bank', L.fmt(S, L.loanTotal ? L.loanTotal(S) : lo.balance), L.allLoans && L.allLoans(S).length > 1 ? L.allLoans(S).length + ' loans' : 'Loan')}${dtile('costs', 'cal', L.fmt(S, monthly), 'Costs / month')}</div>
    <div class="net ${income - monthly < 0 ? 'neg' : ''}"><span>${ic('chart', 'in')} Expected each month</span><b>${income - monthly >= 0 ? '+' : ''}${L.fmt(S, income - monthly)}</b></div>
    ${lo.missed ? `<p class="bad">${ic('bolt')} Missed payments: ${lo.missed} / 3</p>` : ''}
    <button class="li" data-go="reviews"><span class="stars">${stars(S.rep)}</span><span class="grow"><b>${S.rep}</b> <span class="mute small">· ${S.reviews.length} reviews</span></span>${ic('back', 'fwd')}</button>`);
    el.querySelectorAll('#mTabs [data-v]').forEach(b => b.onclick = () => { app.monTab = b.dataset.v; openSheet('money'); });
  } else if (kind === 'costs') {
    const lo = S.loan; const rc = L.runningCosts(S);
    const rows = [['bank', 'Loan payments', L.loanPayments ? L.loanPayments(S) : lo.payment, 'loan'], ...(rc.parts ? [['bolt', 'Electricity', rc.parts.power, 'prov'], ['drip', 'Water', rc.parts.water, 'prov'], ['sparkle', 'Stairwell cleaning', rc.parts.cleaning, 'prov']].concat(rc.parts.pests ? [['bug', 'Pest control', rc.parts.pests, 'prov']] : []).concat(rc.parts.heating ? [['snow', 'Heating', rc.parts.heating, 'season']] : []) : [['bolt', 'Utilities', rc.utilities]]), ['home', 'Insurance', rc.insurance, rc.parts ? 'prov' : null], ['chart', 'Property tax', rc.tax]].concat(S.livesIn < 0 ? [['key', 'Your living cost', L.LIVING_COST]] : []);
    const tot = rows.reduce((a2, r) => a2 + r[2], 0);
    mount(el, `${shHead('Costs / month', '', 'cal')}<div class="list">${rows.map(([icn, n, v, go]) => `<${go ? 'button' : 'div'} class="li" ${go ? `data-go="${go}"` : ''}><span class="empty">${ic(icn)}</span><span class="grow">${n}</span><b>${L.fmt(S, v)}</b>${go ? ic('back', 'fwd') : ''}</${go ? 'button' : 'div'}>`).join('')}</div>
    <div class="net neg"><span>Total</span><b>${L.fmt(S, tot)}</b></div>${backBtn('money')}`);
  } else if (kind === 'flow') {
    const Lg = S.ledger; const rows = [['coins', 'Rent collected', Lg.rent], ['wrench', 'Repairs', -Lg.repairs], ['mega', 'Adverts', -Lg.notices], ['sparkle', 'Cleaning', -Lg.cleaning], ['bolt', 'Fees', -Lg.fees]].filter(r => r[2]);
    mount(el, `${shHead('This month so far', L.MONTHS[L.dateOf(S.day).month], 'coins')}${rows.length ? `<div class="list">${rows.map(([icn, n, v]) => `<div class="li"><span class="empty">${ic(icn)}</span><span class="grow">${n}</span><b class="${v < 0 ? 'bad' : 'good'}">${L.fmt(S, v)}</b></div>`).join('')}</div>` : `<p class="empty-note">${ic('coins')}<br>Nothing yet this month.<br><span class="small">Rent comes in on rent day.</span></p>`}${backBtn('money')}`);
  } else if (kind === 'worth') {
    mount(el, `${shHead('Net worth', '', 'chart')}<div class="list"><div class="li"><span class="empty">${ic('coins')}</span><span class="grow">Cash</span><b>${L.fmt(S, S.cash)}</b></div><button class="li" data-go="building"><span class="empty">${ic('home')}</span><span class="grow">Building value</span><b>${L.fmt(S, L.buildingValue(S))}</b>${ic('back', 'fwd')}</button><button class="li" data-go="loan"><span class="empty">${ic('bank')}</span><span class="grow">Loan left</span><b class="bad">−${L.fmt(S, S.loan.balance)}</b>${ic('back', 'fwd')}</button></div><div class="net ${L.netWorth(S) < 0 ? 'neg' : ''}"><span>Net worth</span><b>${L.fmt(S, L.netWorth(S))}</b></div>${backBtn('money')}`);
  } else if (kind === 'reviews') {
    mount(el, `${shHead('Reputation', S.rep + ' of 5', 'star')}<div class="rep"><span class="stars">${stars(S.rep)}</span></div>${S.reviews.slice(0, 20).map(r => `<div class="card"><span class="stars small">${stars(r.stars)}</span><p style="margin:4px 0">${esc(r.text)}</p><span class="mute small">${esc(r.who)} · ${L.dateStr(r.d)}</span></div>`).join('') || `<p class="empty-note">${ic('star')}<br>No reviews yet.</p>`}${backBtn('money')}`);
  } else if (kind === 'season') {
    const h = L.holiday(S); const n = S.building.units.length; const hl = L.heatLevel(S);
    const next = (() => { const list = L.HOLIDAYS[S.country] || L.HOLIDAYS.usa; const y = S.day % 360; let best = null; list.forEach(x => { let d = x[2] * 30 + x[3] - 1 - y; if (d < 0) d += 360; if (!best || d < best.d) best = { d, name: x[1] }; }); return best; })();
    mount(el, `${shHead(L.SEASON_NAME[L.season(S)], h ? `${h.name} ${h.today ? 'is today!' : h.left > 0 ? 'in ' + h.left + ' days' : 'just passed'}` : '', ({ winter: 'snow', spring: 'leaf', summer: 'sun', autumn: 'leaf' })[L.season(S)])}
    <div class="lbl">${ic('snow', 'in')} Heating ${L.heatingOn(S) ? '<span class="small">· on now</span>' : '<span class="small">· November to March</span>'}</div>
    <div class="segc" id="heatSeg">${Object.keys(L.HEAT).map(k => `<button data-v="${k}" class="${hl === k ? 'on' : ''}">${L.HEAT[k].name.split(' · ')[1]}<br><small>${L.HEAT[k].name.split(' · ')[0]}</small></button>`).join('')}</div>
    <p class="small mute" style="margin:6px 0 0">${L.fmt(S, L.HEAT[hl].cost * n)}/month in winter</p>
    ${h ? `<div class="lbl">${ic('party', 'in')} ${esc(h.name)}</div><div class="gests">${Object.keys(L.GESTURES).map(g => { const G = L.GESTURES[g]; const done = L.gestureDone(S, g); const cost = G.per ? G.cost * L.tenantsList(S).length : G.cost;
      return `<div class="gest ${done ? 'done' : ''}"><div class="rh">${ic(G.icon, 'in')} <b>${G.name}</b><span class="grow"></span><span class="small mute">${cost ? L.fmt(S, cost) : 'Free'}</span></div><div class="small mute">${G.desc}</div>${done ? `<div class="small good">${ic('check', 'in')} Done${g === 'decorate' && S.deco ? ' · ' + esc(S.deco.style) : ''}</div>` : g === 'decorate' ? `<div class="styles">${h.styles.map(st => `<button class="ghost sm" data-g="decorate" data-st="${esc(st)}">${esc(st)}</button>`).join('')}</div>` : `<button class="ghost sm" data-g="${g}">${g === 'cards' ? 'Send' : g === 'party' ? 'Throw it' : 'Give'}</button>`}</div>`; }).join('')}</div>` : `<p class="mute small" style="margin-top:14px">${ic('cal', 'in')} Next holiday: ${esc(next.name)} in ${next.d} days</p>`}`);
    el.querySelectorAll('#heatSeg [data-v]').forEach(b => b.onclick = () => { S.heat = b.dataset.v; openSheet('season'); });
    el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const r = L.doGesture(S, b.dataset.g, b.dataset.st); snd('coin'); modal(`<div class="evh" style="--c:var(--mint)"><span class="evi">${ic('party')}</span></div><p>${esc(r)}</p><div class="ch"><button class="pri" id="mx">OK</button></div>`, m => m.querySelector('#mx').onclick = () => { closeModal(); openSheet('season'); }); });
  } else if (kind === 'biz') {
    const B = S.building; const mine = L.bizList(S).concat(B.units.map((u, i) => i).filter(i => B.units[i].bizConv && !B.units[i].biz)); const lv = L.prog(S).lvl;
    const ground = B.units.map((u, i) => i).filter(i => L.isGround(S, i) && !B.units[i].biz && !B.units[i].bizConv && !B.units[i].tenant && S.livesIn !== i);
    const row = i => { const u = B.units[i]; const b = u.biz; if (!b) return `<button class="li" data-a="${i}"><span class="di" style="--bc:#ff9a3c">${ic('wrench')}</span><span class="grow"><b>${u.bizConv.to === 'apt' ? 'Becoming a home' : 'Shop fitting'}</b><br><span class="mute small">Unit ${i + 1} · ${L.dateStr(u.bizConv.until)}</span></span></button>`;
      const T = L.bizDef(b) || { icon: 'store', col: '#8a8098' }; const run = b.mine || L.bizOwner(S, u);
      return `<button class="li" data-a="${i}"><span class="di" style="--bc:${T.col}">${ic(T.icon)}</span><span class="grow"><b>${esc(run ? L.bizName(b) : 'Business space')}</b><br><span class="mute small">${run ? esc(L.bizKind(b)) + ' · ' : ''}Unit ${i + 1}${b.mine ? ' · ' + ic('key', 'in') : ''}</span>${run && b.h != null ? hbar(b.h) : ''}</span>${!run ? `<span class="mute small">${b.ad ? ic('mail', 'in') + ' ' + b.ad.pitches.length : ic('mega', 'in')}</span>` : ''}</button>`; };
    const types = L.bizKeys().map(k => { const D = L.BIZD[k]; const ok = lv >= D.lv; return `<button class="${ok ? '' : 'lk'}" data-bt="${k}" style="--bc:${D.col}">${ic(ok ? D.icon : 'lock')}<span>${esc(D.n)}</span>${ok ? '' : `<small>Lv ${D.lv}</small>`}</button>`; }).join('');
    mount(el, `${shHead('Businesses', mine.length ? mine.length + ' on the ground floor' : 'Ground floor', 'store')}
    ${mine.length ? `<div class="list bzl">${mine.map(row).join('')}</div>` : `<div class="bzintro"><span class="di" style="--bc:var(--acc)">${ic('store')}</span><p>Turn an empty ground-floor apartment into a shop, café or bar. Rent it out for rent plus a share of sales, or run it yourself.</p></div>`}
    ${ground.length ? `<div class="lbl">${ic('plus', 'in')} New business space</div><div class="ups">${ground.map(i => { const cs = L.convertState(S, i); return `<button class="upb ${cs.ok ? '' : 'cool'}" data-cv="${i}">${ic('store')}<span><b>Apt ${i + 1} · ${L.SIZES[B.units[i].size].name}</b><small>${cs.ok ? L.fmt(S, cs.cost) + ' · ' + cs.days + ' d' : esc(cs.why || '')}</small></span></button>`; }).join('')}</div>` : ''}
    <div class="lbl">${ic('star', 'in')} Types</div><div class="bztypes">${types}</div>`);
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => openApt(+b.dataset.a));
    el.querySelectorAll('[data-cv]').forEach(b => b.onclick = () => askConvert(S, +b.dataset.cv, () => openSheet('biz')));
    el.querySelectorAll('[data-bt]').forEach(b => b.onclick = () => { const D = L.BIZD[b.dataset.bt]; const ok = lv >= D.lv; trBubble(b, 'bt_' + b.dataset.bt, { icon: ok ? D.icon : 'lock', n: ok ? D.n : `${D.n} · Level ${D.lv}`, d: `Open ${D.open[0]}–${D.open[1] % 24}. ` + (D.tr || []).map(t => L.BIZ_TRAITS[t] ? L.BIZ_TRAITS[t].n : '').filter(Boolean).join(' · ') }); });
  } else if (kind === 'market') {
    const lvl = L.prog ? L.prog(S).lvl : 1; const mv = app.mv; const cur = S.building;
    const all = Object.keys(L.BUILDINGS).filter(k => (L.BUILDINGS[k].unlock || 1) > lvl).sort((a, b) => L.BUILDINGS[a].unlock - L.BUILDINGS[b].unlock);
    const listRent = x => { const B = L.BUILDINGS[x.type]; return B.mix.reduce((s, z) => s + Math.round(L.SIZES[z].rent * L.AREAS[x.area].mult * (B.rentMult || 1) / 10) * 10, 0); };
    const tgt = S.moveTarget; const sv = L.saleValue(S), iv = L.instantValue(S);
    let body;
    if (mv && mv.stage === 'who') {
      // choose who is invited along
      const hh = []; cur.units.forEach(u2 => { const o = L.occupants ? L.occupants(S, u2) : [L.tenantOf(S, u2)].filter(Boolean); if (o.length) hh.push(o); });
      const cap = L.BUILDINGS[tgt.type].mix.length; const inv = mv.inv; const invN = hh.filter(o => inv.includes(o[0].id)).length;
      const stay = hh.filter(o => !inv.includes(o[0].id)).reduce((s, o) => s + o.length, 0);
      const price = Math.round(mv.amt * (1 - .02 * stay) / (1 - .02 * L.tenantsList(S).length) / 1000) * 1000;
      body = `<p class="small">Who do you invite to ${esc(L.BUILDINGS[tgt.type].name.toLowerCase())}? Happy tenants usually say yes, and couples and best friends tend to follow each other. Everyone else stays with the buyer — each one lowers the price by 2%.</p>
      <div class="list">${hh.map(o => { const p = o[0]; const on = inv.includes(p.id); const ch = Math.round(L.followChance(S, p) * 100); return `<button class="li ${on ? 'sel' : ''}" data-inv="${p.id}">${pt(p.avatar, 2)}<span class="grow"><b>${o.map(q => esc(q.first)).join(' & ')}</b><br><span class="mute small">Apt ${p.unit + 1} · ${ch}% likely to come</span></span>${face(p.happy)}<span class="chk">${on ? ic('check') : ''}</span></button>`; }).join('') || '<p class="empty-note">No tenants to invite.</p>'}</div>
      ${S.cash + price - tgt.price < 0 ? `<p class="warn small">${ic('bank', 'in')} You're ${L.fmt(S, tgt.price - S.cash - price)} short. A new loan (Money → Loans) can cover the gap.</p>` : ''}
      ${invN > cap ? `<p class="warn small">${ic('home', 'in')} The new building has ${cap} homes — not everyone will fit.</p>` : ''}
      <div class="kv" style="margin-top:12px"><div class="t"><i>${ic('tag')}</i><b>${L.fmt(S, price)}</b><span>Sale price</span></div><div class="t"><i>${ic('home')}</i><b>${L.fmt(S, tgt.price)}</b><span>New building</span></div><div class="t"><i>${ic('coins')}</i><b>${L.fmt(S, S.cash + price - tgt.price)}</b><span>Cash after</span></div></div>
      <div class="row" style="margin-top:12px"><button class="ghost" id="mvBack">${ic('back', 'in')} Back</button><button class="pri grow" id="mvGo" ${S.cash + price - tgt.price < 0 ? 'disabled' : ''}>${ic('truck', 'in')} Sell & move</button></div>`;
      mount(el, `${shHead('Moving day', 'Step 2 of 2', 'truck')}${body}`);
      el.querySelectorAll('[data-inv]').forEach(b => b.onclick = () => { const id = b.dataset.inv; mv.inv = inv.includes(id) ? inv.filter(x => x !== id) : inv.concat(id); const top = el.scrollTop; openSheet('market'); el.scrollTop = top; });
      el.querySelector('#mvBack').onclick = () => { app.mv = null; if (tgt && !tgt.res && !tgt.won) S.moveTarget = null; openSheet('market'); };
      el.querySelector('#mvGo').onclick = () => {
        S._buyer = mv.offer && S.sale ? (S.sale.offers.find(o => o.id === mv.offer) || {}).who : null;
        if (mv.offer && S.sale) S.sale.offers = S.sale.offers.filter(o => o.id !== mv.offer);
        const r = L.moveTo(S, tgt, price, mv.inv); app.mv = null; shClose(); saveGame();
        snd && snd('coin'); toast(r.placed.length ? `${r.placed.length} household${r.placed.length > 1 ? 's' : ''} moved with you` : 'A fresh start!');
      };
    } else {
    const isT = x => tgt && (x === tgt || (x.won && tgt.won && x.type === tgt.type && x.area === tgt.area));
    const price = x => x.won && tgt && tgt.won ? tgt.price : x.price;
    const row = (x, i) => { const B = L.BUILDINGS[x.type]; return `<button class="mkrow ${isT(x) ? 'sel' : ''}" data-mk="${i}"><canvas class="mkth" data-mprev="${i}"></canvas><span class="grow"><b>${esc(B.name)}</b><small>${esc(L.AREAS[x.area].name)}</small><span class="mkic">${ic('home', 'in')}${B.mix.length} ${ic('wrench', 'in')}${x.cond}%${x.foreclosure ? ` <i class="mkb fc">${ic('bank', 'in')}</i>` : x.rare ? ` <i class="mkb">${ic('sparkle', 'in')}</i>` : ''}</span></span><b class="mkp ${price(x) > S.cash + iv && !isT(x) ? 'no' : ''}">${x.foreclosure && !x.won ? ic('bank', 'in') + ' ' : ''}${L.fmt(S, price(x))}</b></button>`; };
    const steps = `<div class="mksteps">${[['home', 'Pick'], ['tag', 'Sell'], ['truck', 'Move']].map(([i, t], k) => `<span class="${k === (tgt ? 1 : 0) ? 'on' : k < (tgt ? 1 : 0) ? 'done' : ''}">${ic(k < (tgt ? 1 : 0) ? 'check' : i, 'in')} ${t}</span>`).join('<i></i>')}</div>`;
    const offers = S.sale ? S.sale.offers.map(o => `<div class="li"><span class="hi">${ic('tag')}</span><span class="grow"><b>${L.fmt(S, o.amt)}</b><br><span class="mute small">${esc(o.who)} · ${ic('clock', 'in')} ${o.until - S.day} d</span></span><button class="pri sm" data-off="${o.id}">${ic('check', 'in')}</button></div>`).join('') : '';
    if (!tgt) {
      body = `${steps}<div class="mklist">${S.listings.map(row).join('')}</div>
      ${all.length ? `<div class="mklist">${all.slice(0, 4).map(k => `<button class="mkrow lockd" data-lkb="${k}"><span class="mkth lk">${ic('lock')}</span><span class="grow"><b>${esc(L.BUILDINGS[k].name)}</b><span class="mkic">${ic('home', 'in')}${L.BUILDINGS[k].mix.length}</span></span><b class="mkp">${ic('star', 'in')} ${L.BUILDINGS[k].unlock}</b></button>`).join('')}</div>` : ''}`;
    } else {
      const left = tgt.until != null ? Math.max(0, tgt.until - S.day) : null; const short = tgt.price - S.cash - (S.sale && S.sale.offers.length ? Math.max(...S.sale.offers.map(o => o.amt)) : sv);
      body = `${steps}<div class="mklist">${(i => row(tgt, i))(Math.max(0, S.listings.findIndex(isT)))}</div>
      <div class="mkres"><span>${ic('clock', 'in')} ${left != null ? left + ' d' : ''}${tgt.won ? ` · ${ic('coins', 'in')} ${L.fmt(S, tgt.deposit)}` : ''}</span><button class="ghost sm" id="mkCancel">${ic('x', 'in')}</button></div>
      <div class="lbl">${ic('tag', 'in')} ${esc(cur.name)}</div>
      <div class="kv">${tile('chart', L.fmt(S, sv), 'Est. value')}${tile('bolt', L.fmt(S, iv), 'Sell now')}</div>
      ${S.sale ? `<div class="list">${offers || `<p class="empty-note">${ic('clock')}<br>…</p>`}</div>${L.sk && L.sk(S, 'viewing') ? `<button class="pri" id="mkView" style="width:100%" ${L.viewingReady(S) ? '' : 'disabled'}>${ic('people', 'in')} Private viewing${L.viewingReady(S) ? '' : ` · ${S.viewCd - S.day} d`}</button>` : ''}<div class="row" style="margin-top:8px"><button class="ghost grow" id="mkUnlist">${ic('x', 'in')} Unlist</button><button class="ghost grow" id="mkNow">${ic('bolt', 'in')} ${L.fmt(S, iv)}</button></div>`
        : `<div class="row"><button class="pri grow" id="mkList">${ic('tag', 'in')} List for sale</button><button class="ghost grow" id="mkNow">${ic('bolt', 'in')} Sell now</button></div>`}
      ${short > 0 ? `<button class="mkshort" id="mkLoan">${ic('bank', 'in')} ${L.fmt(S, short)} short</button>` : ''}`;
    }
    mount(el, `${shHead('Market', `${ic('coins', 'in')} ${L.fmt(S, S.cash + iv)}`, 'truck')}${body}`);
    el.querySelectorAll('[data-mprev]').forEach(c => drawPreview(c, S.country, S.listings[+c.dataset.mprev] || tgt));
    el.querySelectorAll('[data-lkb]').forEach(b => b.onclick = () => { const B2 = L.BUILDINGS[b.dataset.lkb]; trBubble(b, 'lk_bld', { icon: 'lock', n: `Level ${B2.unlock}`, d: B2.note }); });
    el.querySelectorAll('[data-mk]').forEach(b => b.onclick = () => { const x = S.listings[+b.dataset.mk] || tgt; mkDetail(S, x); });
    const start = (amt, offer) => mvStart(S, amt, offer);
    const now = el.querySelector('#mkNow'); if (now) now.onclick = () => start(iv);
    const ls = el.querySelector('#mkList'); if (ls) ls.onclick = () => { L.listForSale(S); openSheet('market'); };
    const pv = el.querySelector('#mkView'); if (pv) pv.onclick = () => { const o = L.privateViewing(S); if (o) toast(`${o.who} offers ${L.fmt(S, o.amt)}`); openSheet('market'); };
    const ul = el.querySelector('#mkUnlist'); if (ul) ul.onclick = () => { L.unlist(S); openSheet('market'); };
    const ln = el.querySelector('#mkLoan'); if (ln) ln.onclick = () => openSheet('loan');
    const cn = el.querySelector('#mkCancel'); if (cn) cn.onclick = () => { if (tgt.won) return ask('Give up your auction win?', `You lose the ${L.fmt(S, tgt.deposit)} deposit.`, ['Keep it', 'Give it up'], k => { closeModal(); if (k) { L.giveUpWon(S); openSheet('market'); } }); L.unreserve(S); openSheet('market'); };
    el.querySelectorAll('[data-off]').forEach(b => b.onclick = () => { const o = S.sale.offers.find(x => x.id === b.dataset.off); start(o.amt, o.id); });
    }
  } else if (kind === 'insp') {
    const iss = L.inspIssues(S); const avg = L.inspAvg(S);
    mount(el, `${shHead('City inspection', S.insp ? L.dateStr(S.insp.day) + (S.insp.re ? ' · follow-up' : '') : 'Nothing scheduled', 'check')}
    <div class="list">${iss.length ? iss.map(x => `<button class="li" ${x.ui != null ? `data-a="${x.ui}"` : ''}><span class="hi bad">${ic('wrench')}</span><span class="grow">${esc(x.t)}</span></button>`).join('') : `<div class="li"><span class="hi good">${ic('check')}</span><span class="grow">No issues found</span></div>`}
    <div class="li"><span class="hi ${avg >= 70 ? 'good' : ''}">${ic('star')}</span><span class="grow">Average condition ${avg}%<br><span class="small mute">70% or more with no issues wins the Model Building award</span></span></div></div>
    ${S.inspResult ? `<p class="small mute">Last inspection ${L.dateStr(S.inspResult.day)}: ${S.inspResult.kind === 'award' ? 'award' : S.inspResult.kind === 'pass' ? 'passed' : S.inspResult.kind === 'warn' ? 'warning' : 'fine'}</p>` : ''}`);
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => openSheet('apt', +b.dataset.a));
  } else if (kind === 'upgrades') {
    const B = S.building; const ws = L.works(S); const items = Object.keys(L.BUILD_UP).map(k => ({ k, st: L.buildUpState(S, k) })).filter(x => !x.st.na);
    const unitDone = B.units.map((u, i) => ({ i, list: Object.keys(u.up || {}).filter(k => L.UNIT_UP[k]) })).filter(x => x.list.length);
    mount(el, `${shHead('Upgrades', L.fmt(S, S.cash) + ' in savings', 'wrench')}
    ${ws.length ? `<div class="lbl">${ic('clock', 'in')} Under way</div><div class="list">${ws.map(w => { const d = (w.bas && L.BASE_UP[w.k]) || (w.k === 'dig' && { name: 'Basement', icon: 'box' }) || L.UNIT_UP[w.k] || L.RESHAPE[w.k] || L.BUILD_UP[w.k] || (L.OUT_UP || {})[w.k] || { name: 'New floor', icon: 'plus' }; const pct = Math.round((S.day - w.start) / Math.max(1, w.until - w.start) * 100); return `<div class="li">${ic(d.icon)}<span class="grow"><b>${d.name}</b>${w.u != null ? ` · apt ${w.u + 1}${w.u2 != null ? ` + ${w.u2 + 1}` : ''}` : ''}<br><span class="mute small">Ready ${L.dateStr(w.until)}</span><span class="rbar prog"><i style="width:${pct}%"></i></span></span></div>`; }).join('')}</div>` : ''}
    <div class="lbl">${ic('home', 'in')} Whole building</div><div class="ups">${items.map(x => upBtn(L.BUILD_UP[x.k], x.st, L.buildCost(S, x.k), `data-bup="${x.k}"`)).join('')}</div>
    ${L.BASE_UP ? baseHtml(S) : ''}
    ${L.OUT_UP ? `<div class="lbl">${ic('leaf', 'in')} Outdoor <span class="small">· ${L.outList(S).length + ws.filter(w => w.out).length} of ${L.outSlots(S)} spots used</span></div><div class="ups">${Object.keys(L.OUT_UP).map(k => { const st = L.outUpState(S, k); return upBtn(L.OUT_UP[k], st, st.cost || L.OUT_UP[k].cost, `data-oup="${k}"`); }).join('')}</div>
    <div class="lbl">${ic('home', 'in')} Build upwards <span class="small">· ${L.addedFloors(S)} of ${L.MAX_FLOORS} extra floors</span></div><div class="ups">${(st => upBtn({ name: 'Add a floor', icon: 'plus', days: 180 }, st, L.floorCost(S), 'data-floor="1"'))(L.floorState(S))}</div><p class="small mute" style="margin:4px 0 0">${L.floorUnits(S).length} new apartment${L.floorUnits(S).length > 1 ? 's' : ''} (${L.floorUnits(S).map(z => L.SIZES[z].name.toLowerCase()).join(', ')}) on top. About 6 months of building work.</p>` : ''}
    <div class="lbl">${ic('tag', 'in')} House sign <span class="small">· ${L.fmt(S, L.SIGN_FEE)}</span></div><button class="upb sgup" id="uSign">${(o => o.big ? `<span class="np big" style="--f:${o.fg};--s:${o.sh}">${esc(A.houseNum(S))}</span>` : `<span class="np ${o.round ? 'rd' : ''}" style="--b:${o.bg};--f:${o.fg};--r:${o.rim}">${esc(A.houseNum(S))}</span>`)(A.plateOf(S))}<span><b>${esc(S.building.name)}</b><small>${ic('sparkle', 'in')} Redecorate</small></span></button>
    ${L.PAINTS ? `<div class="lbl">${ic('sparkle', 'in')} Facade colour <span class="small">· ${L.fmt(S, L.paintCost)}</span></div><div class="paints">${A.styles(S.country).map((st, k) => ({ key: k, c: k === 0 && A.typeStyle && A.typeStyle(S) ? A.typeStyle(S).main : st.main, name: ['Original', 'Second', 'Third'][k] })).concat(Object.keys(L.PAINTS).map(k => ({ key: k, c: L.PAINTS[k].main, name: L.PAINTS[k].name }))).map(o => { const un = L.paintUnlocked(S, o.key); const cur = String(S.building.paint || 0) === String(o.key); const ach = typeof o.key === 'string' ? L.ACH.find(a => a.reward.paint === o.key) : null; return `<button class="paint ${cur ? 'on' : ''} ${un ? '' : 'locked'}" data-paint="${o.key}" title="${esc(o.name)}${!un && ach ? ' — unlock: ' + esc(ach.name) : ''}"><i style="background:${o.c}"></i><small>${un ? esc(o.name) : ic('key', 'in') + ' ' + esc(ach ? ach.name : '')}</small></button>`; }).join('')}</div>` : ''}
    <div class="lbl">${ic('door', 'in')} Apartments</div>
    <div class="list">${B.units.map((u, i) => { const n = Object.keys(u.up || {}).filter(k => L.UNIT_UP[k]); const w = L.unitWork(S, i); return `<button class="li" data-a="${i}"><span class="num">${i + 1}</span><span class="grow">${n.length ? n.map(k => `<span class="chip">${esc(L.UNIT_UP[k].name)}</span>`).join(' ') : ''}${w ? ` <span class="small acc">${ic('clock', 'in')} ${esc(L.UNIT_UP[w.k].name)}</span>` : ''}</span><span class="mute small">${L.fmt(S, u.rent)}</span></button>`; }).join('')}</div>`);
    el.querySelectorAll('[data-bup]').forEach(b => b.onclick = () => askUpgrade(S, b.dataset.bup, null, () => openSheet('upgrades')));
    el.querySelectorAll('[data-bas]').forEach(b => b.onclick = () => askBase(S, b.dataset.bas, () => openSheet('upgrades')));
    el.querySelectorAll('[data-bslot]').forEach(b => b.onclick = () => { app.toBase = 1; askBaseSlot(S, +b.dataset.bslot, () => openSheet('upgrades')); });
    el.querySelectorAll('[data-bk]').forEach(b => b.onclick = e => { e.stopPropagation(); app.toBase = 1; askBaseRoom(S, b.dataset.bk, () => openSheet('upgrades')); });
    if (el.querySelector('#bDig')) el.querySelector('#bDig').onclick = () => askBase(S, 'dig', () => openSheet('upgrades'));
    if (app.toBase) { app.toBase = 0; const bl = el.querySelector('#basLbl'); if (bl) bl.scrollIntoView({ block: 'center' }); }
    if (el.querySelector('#basLbl')) setTimeout(() => tour('basement'), 300);
    el.querySelectorAll('[data-oup]').forEach(b => b.onclick = () => askOutdoor(S, b.dataset.oup));
    el.querySelectorAll('[data-floor]').forEach(b => b.onclick = () => askFloor(S));
    el.querySelector('#uSign').onclick = () => signDesigner(S, () => openSheet('upgrades'));
    el.querySelectorAll('[data-paint]').forEach(b => b.onclick = () => { const v = b.dataset.paint; const key = /^\d$/.test(v) ? +v : v; if (!L.paintUnlocked(S, key)) return toast('Locked — earn the achievement first'); if (String(S.building.paint || 0) === String(key) && !(A.wear && A.wear(S))) return; ask('Repaint the facade?', `Costs ${L.fmt(S, L.paintCost)}. Everyone likes a fresh look.`, ['Paint it', 'Cancel'], c => { closeModal(); if (c === 0) { const e = L.paintBuilding(S, key); if (e) toast(e); else snd('coin'); } openSheet('upgrades'); }); });
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => openApt(+b.dataset.a));
  } else if (kind === 'cond') {
    const rows = S.building.units.map((u, i) => ({ u, i })).filter(x => !x.u.biz && !x.u.bizConv).sort((a, z) => a.u.cond - z.u.cond);
    mount(el, `${shHead('Condition', '', 'wrench')}<div class="list">${rows.map(({ u, i }) => { const bd = L.condBand(u.cond); return `<button class="li condr" data-ci="${i}"><span class="num">${i + 1}</span><span class="grow"><span class="cb" style="--bc:${bd.c}">${bd.n}</span><div class="bar"><i style="width:${Math.round(u.cond)}%;background:${bd.c}"></i></div></span><b>${Math.round(u.cond)}%</b>${u.refurb ? `<span class="chip cool">${ic('clock', 'in')} ${Math.max(1, u.refurb.until - S.day)} d</span>` : ''}${ic('back', 'fwd')}</button>`; }).join('')}</div>${backBtn('building')}`);
    el.querySelectorAll('[data-ci]').forEach(b => b.onclick = () => condInfo(S, +b.dataset.ci, () => openSheet('cond')));
  } else if (kind === 'home') {
    const B = S.building;
    mount(el, `${shHead('Where you live', S.livesIn >= 0 ? 'Apartment ' + (S.livesIn + 1) : 'Elsewhere · ' + L.fmt(S, L.LIVING_COST) + ' / month', 'key')}<div class="list">${S.livesIn >= 0 ? `<button class="li" id="bOut"><span class="empty">${ic('door')}</span><span class="grow">Move out and live elsewhere<br><span class="mute small">${L.fmt(S, L.LIVING_COST)} / month</span></span></button>` : ''}${B.units.map((u, i) => !u.tenant && !u.notice && S.livesIn !== i ? `<button class="li" data-mi="${i}"><span class="num">${i + 1}</span><span class="grow">Move into apartment ${i + 1}<br><span class="mute small">${L.SIZES[u.size].name} · gives up ${L.fmt(S, u.rent)} rent</span></span></button>` : '').join('') || (S.livesIn < 0 ? '<p class="mute">No empty apartment to move into.</p>' : '')}</div>
    <div class="lbl">${ic('home', 'in')} Building</div><div class="row"><input id="bNum" maxlength="4" value="${esc(A.houseNum(S))}" style="width:64px;flex:none;text-align:center" aria-label="House number"><input id="bName" maxlength="30" value="${esc(B.name)}" class="grow" aria-label="Building name"><button id="bRen" class="ghost">${ic('check')}</button></div>${backBtn('building')}`);
    el.querySelector('#bRen').onclick = () => { B.name = el.querySelector('#bName').value.trim() || L.BUILDINGS[B.type].name; const nv = el.querySelector('#bNum').value.toUpperCase().replace(/[^0-9A-Z]/g, ''); if (/^[0-9]/.test(nv)) B.num = nv; toast('Building renamed'); openSheet('home'); };
    el.querySelectorAll('[data-mi]').forEach(b => b.onclick = () => { S.livesIn = +b.dataset.mi; toast('You moved in'); openSheet('home'); });
    const bo = el.querySelector('#bOut'); if (bo) bo.onclick = () => { S.livesIn = -1; toast('You now live elsewhere'); openSheet('home'); };
  } else if (kind === 'loan') {
    const loans = [S.loan && S.loan.balance > 0 ? Object.assign({ key: 'main', label: 'Main loan' }, S.loan) : null].concat(L.xloans(S).map(lo => Object.assign({ key: lo.id }, lo))).filter(Boolean);
    const row = lo => { const pct = Math.round((1 - lo.balance / lo.amount) * 100); return `<button class="lnrow" data-lo="${lo.key}">${ic('bank')}<span class="grow"><b>${esc(lo.label)}</b><i class="bar"><i style="width:${pct}%"></i></i><small>${lo.rate}% · ${L.fmt(S, lo.payment)}/mo</small></span><b class="lnbal">${L.fmt(S, lo.balance)}</b></button>`; };
    mount(el, `${shHead('Loans', loans.length ? `${L.fmt(S, L.loanPayments(S))}/month` : 'No loans', 'bank')}
    <button class="lntrust" id="lnTrust">${ic('bank', 'in')} <span>Bank trust</span><span class="grow"></span>${lnStars(L.trustStars(S))}</button>
    ${S.loan && S.loan.missed ? `<p class="bad">${ic('bolt')} ${S.loan.missed} / 3</p>` : ''}
    <div class="lnlist">${loans.length ? loans.map(row).join('') : `<p class="empty-note">${ic('check')}<br>Debt-free!</p>`}</div>
    <button class="pri" id="lnNew" style="width:100%;margin-top:12px">${ic('plus')} New loan</button>
    ${backBtn('money')}`);
    el.querySelectorAll('[data-lo]').forEach(b => b.onclick = () => loanPay(S, b.dataset.lo));
    el.querySelector('#lnNew').onclick = () => loanOffers(S);
    el.querySelector('#lnTrust').onclick = e => trBubble(e.currentTarget, 'trust', { icon: 'bank', n: 'Bank trust', d: 'Pay on time and pay off loans to earn better offers. Missed payments cost a lot of trust.' });
  } else if (kind === 'inbox') {
    S.inbox = S.inbox || [];
    if (arg) return mailView(arg);
    const NOTE = arg === '__notes' || app.inboxMode === 'notes'; if (arg === '__notes') arg = null;
    const cats = NOTE ? [['all', 'All', 'tray'], ['tenants', 'Tenants', 'people'], ['bank', 'Money', 'bank'], ['building', 'Building', 'wrench'], ['activity', 'Log', 'clock']] : [['all', 'All', 'tray'], ['applications', 'Applications', 'mail'], ['tenants', 'Requests', 'people']];
    const f = (NOTE ? app.noteCat : app.inboxCat) || 'all';
    const base = S.inbox.filter(m => NOTE ? !isAct(m) : isAct(m));
    const list = base.filter(m => f === 'all' || m.cat === f);
    const unread = c => base.filter(m => !m.read && (c === 'all' || m.cat === c)).length;
    mount(el, `${shHead(NOTE ? 'Notifications' : 'Mail', '', NOTE ? 'mega' : 'mail')}${holidayCard(S)}
    <div class="tabs">${cats.map(([k, n, icn]) => `<button data-cat="${k}" class="${f === k ? 'on' : ''}" aria-label="${n}" title="${n}">${ic(icn)}${f === k ? `<span>${n}</span>` : ''}${k !== 'activity' && unread(k) ? `<span class="badge">${unread(k)}</span>` : ''}</button>`).join('')}</div>
    ${f === 'activity' ? `<div class="log">${S.log.map(l => `<div class="${l.k === 'bad' ? 'bad' : l.k === 'good' ? 'good' : l.k === 'reveal' ? 'acc' : ''}"><span class="mute">${L.dateStr(l.d)}</span> ${esc(l.t)}</div>`).join('') || '<p class="mute">Nothing yet.</p>'}</div>`
      : `<div class="list">${list.map(m => { const q = m.ref ? L.person(S, m.ref) : null; return `<button class="li mail ${m.read ? '' : 'unread'}" data-m="${m.id}">${q ? pt(q.avatar, 2) : `<span class="ico">${ic(m.cat === 'bank' ? 'bank' : m.cat === 'building' ? 'wrench' : 'people')}</span>`}<span class="grow"><span class="row" style="gap:4px"><b class="grow">${esc(m.from)}</b><span class="mute small">${L.dateStr(m.d)}</span></span><span class="sub">${esc(m.subject)}</span></span></button>`; }).join('') || '<p class="mute">No mail here.</p>'}</div>
      ${unread('all') ? `<p><button id="ibAll" class="ghost">${ic('check')} Mark all read</button></p>` : ''}`}`);
    el.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { if (NOTE) app.noteCat = b.dataset.cat; else app.inboxCat = b.dataset.cat; openSheet('inbox'); });
    const ma = el.querySelector('#ibAll'); if (ma) ma.onclick = () => { base.forEach(m => m.read = true); updBadge(); openSheet('inbox'); };
    if (NOTE && !list.length && f !== 'activity') el.querySelector('.list').innerHTML = `<p class="empty-note">${ic('mega')}<br>No notifications.</p>`; if (!NOTE && !list.length) el.querySelector('.list').innerHTML = `<p class="empty-note">${ic('mail')}<br>Nothing to answer right now.</p>`;
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => openSheet('inbox', b.dataset.m));
    const hc = el.querySelector('#holCard'); if (hc) hc.onclick = () => openSheet('season');
    // notifications you have read (opened, or 'mark all read') are cleared when you leave the list
    if (NOTE) { app.noteSeen = app.noteSeen || new Set(); list.forEach(m => app.noteSeen.add(m.id)); }
    app.sheetLive = (() => { const n = S.inbox.length; return () => { if (S.inbox.length !== n && !modalOpen()) openSheet('inbox'); }; })();
  } else if (kind === 'profile' || kind === 'skills') {
    const P = L.prog(S); const br = app.skBr || 'money'; const B = L.SKILLS[br]; const pct = Math.round(P.xp / L.xpNeed(P.lvl) * 100);
    if (kind === 'profile') {
    mount(el, `${shHead(S.landlord.name, `Level ${P.lvl} landlord`, 'star')}
    <div class="who">${pt(S.landlord.avatar, 4)}<div class="grow"><b>Level ${P.lvl}</b> <span class="mute small">· ${P.lvl >= L.MAX_LEVEL ? 'max level' : `${P.xp} / ${L.xpNeed(P.lvl)} XP`}</span><div class="bar"><i style="width:${pct}%;background:#b07ae0"></i></div><span class="small ${P.pts ? 'acc' : 'mute'}">${P.pts ? `${ic('star', 'in')} ${P.pts} skill point${P.pts > 1 ? 's' : ''} to spend` : 'Earn XP from rent days, good choices, repairs, upgrades and trophies'}</span></div></div>
    <div class="kv">${tile('cal', Math.floor(S.day / 360) + 'y ' + Math.floor(S.day % 360 / 30) + 'm', 'Played')}${tile('people', String((S.stats || {}).housed || 0), 'Tenants housed')}${tile('star', Object.keys(S.ach || {}).length + ' / ' + (L.ACH ? L.ACH.length : 0), 'Trophies')}${tile('chart', String(P.total), 'Total XP')}</div>
    <p style="margin-top:12px"><button class="pri" id="goSk">${ic('star', 'in')} Skill tree${P.pts ? ` · ${P.pts} point${P.pts > 1 ? 's' : ''} to spend` : ''}</button></p>`);
    el.querySelector('#goSk').onclick = () => openSheet('skills');
    } else {
    // one big tree: four branches grow from you in the middle — Money up, People right, Builder down, Market left
    const DIRS = { money: [0, -1], people: [1, 0], builder: [0, 1], market: [-1, 0] }; const pos = {}; const DEPTH = 100, GAP = 84, ROOT = 118;
    const kids = k => Object.keys(L.SKILL_PARENT).filter(c => L.SKILL_PARENT[c] === k);
    Object.entries(L.SKILLS).forEach(([b, B]) => {
      const root = B.list.find(s => !L.SKILL_PARENT[s.k]); const [dx, dy] = DIRS[b]; let slot = 0;
      const lay = (k, d) => { const ch = kids(k); let off; if (!ch.length) off = slot++; else { const o = ch.map(c => lay(c, d + 1)); off = (o[0] + o[o.length - 1]) / 2; } pos[k] = { d, off, b }; return off; };
      lay(root.k, 0); const mid = (slot - 1) / 2;
      B.list.forEach(s => { const p = pos[s.k]; if (!p) return; const along = ROOT + p.d * DEPTH, side = (p.off - mid) * GAP; p.x = dx * along + (dy ? side : 0); p.y = dy * along + (dx ? side : 0); });
    });
    const xs = Object.values(pos).map(p => p.x), ys = Object.values(pos).map(p => p.y); const PAD = 70;
    const minX = Math.min(...xs) - PAD, minY = Math.min(...ys) - PAD, TW = Math.max(...xs) + PAD - minX, TH = Math.max(...ys) + PAD - minY;
    const X = x => x - minX, Y = y => y - minY;
    const brOf = k => pos[k].b; const skOf = k => L.SKILLS[brOf(k)].list.find(s => s.k === k);
    const lines = Object.keys(pos).map(k => { const p = pos[k]; const par = L.SKILL_PARENT[k]; const q = par ? pos[par] : { x: 0, y: 0 }; const B = L.SKILLS[p.b]; const lit = par ? L.sk(S, par) > 0 : true; const [dx, dy] = DIRS[p.b];
      const x1 = X(q.x), y1 = Y(q.y), x2 = X(p.x), y2 = Y(p.y); const c1x = x1 + dx * DEPTH * .5, c1y = y1 + dy * DEPTH * .5, c2x = x2 - dx * DEPTH * .5, c2y = y2 - dy * DEPTH * .5;
      return `<path d="M${x1} ${y1} C${c1x} ${c1y} ${c2x} ${c2y} ${x2} ${y2}" stroke="${lit ? B.color : '#ddd3ea'}" stroke-width="${lit ? 5 : 3}" fill="none" stroke-linecap="round"/>`; }).join('');
    const SKI = { thrifty: 'wrench', adsavvy: 'mega', haggler: 'tag', utility: 'bolt', rentsense: 'coins', banker: 'bank', bridge: 'bank', tax: 'book', investor: 'chart', welcome: 'heart', listener: 'people', insight: 'q', openhouse: 'door', peacemaker: 'heart', matchmaker: 'sparkle', planner: 'party', trust: 'key', popular: 'star', lifter: 'sun', bulk: 'box', maint: 'gear', handy: 'clock', diy: 'wrench', turnover: 'sparkle', fastcrew: 'ff', quiet: 'moon', renovator: 'home', architect: 'plus', curb: 'home', scout: 'q', dealmaker: 'tag', insider: 'key', closer: 'bolt', poker: 'star', grace: 'cal', loyal: 'people', viewing: 'door' };
    const nodes = Object.keys(pos).map(k => { const p = pos[k]; const s = skOf(k); const B = L.SKILLS[p.b]; const r = L.sk(S, k); const st = L.skillState(S, p.b, s);
      return `<button class="skn ${r ? 'has' : ''} ${st.max ? 'max' : ''} ${st.locked ? 'locked' : ''} ${st.ok ? 'can' : ''} ${s.action ? 'act' : ''} ${app.skSel === k ? 'sel' : ''}" data-sk="${k}" style="left:${X(p.x)}px;top:${Y(p.y)}px;--c:${B.color}"><span class="sko">${ic(SKI[k] || B.icon)}</span><span class="pips">${Array.from({ length: s.ranks }, (_, q) => `<i class="${q < r ? 'on' : ''}"></i>`).join('')}</span><span class="skl">${esc(s.name)}</span></button>`; }).join('');
    const hubs = Object.entries(L.SKILLS).map(([b, B]) => { const [dx, dy] = DIRS[b]; return `<span class="skhub" style="left:${X(dx * 64)}px;top:${Y(dy * 64)}px;--c:${B.color}">${B.name}</span>`; }).join('');
    const selK = app.skSel && pos[app.skSel] ? app.skSel : null; let det = '';
    if (selK) { const s = skOf(selK), b = brOf(selK), B = L.SKILLS[b], r = L.sk(S, selK), st = L.skillState(S, b, s);
      det = `<div class="skbub" id="skBub" style="--c:${B.color}"><div class="row"><span class="sko">${ic(SKI[selK] || B.icon)}</span><span class="grow"><b>${esc(s.name)}</b><span class="pips">${Array.from({ length: s.ranks }, (_, q) => `<i class="${q < r ? 'on' : ''}"></i>`).join('')}</span></span>${s.action ? '<span class="pillsm">New action</span>' : ''}</div>
        <p>${esc(s.desc(Math.max(1, Math.min(s.ranks, r + (st.max ? 0 : 1)))))}</p>
        ${st.max ? `<p class="good small" style="margin:0">${ic('check', 'in')} Fully learned</p>` : `<button class="pri" id="skLearn" ${st.ok ? '' : 'disabled'}>${st.ok ? `${ic('plus', 'in')} Learn · 1 point` : esc(st.why)}</button>`}</div>`; }
    mount(el, `${shHead('Skills', P.pts ? `${P.pts} skill point${P.pts > 1 ? 's' : ''} to spend` : `Next point at level ${P.lvl + 1}`, 'star')}
    <div class="skview" id="skView"><div class="skcan" id="skCan" style="width:${TW}px;height:${TH}px"><svg width="${TW}" height="${TH}">${lines}</svg><span class="skme" style="left:${X(0)}px;top:${Y(0)}px">${pt(S.landlord.avatar, 4)}</span>${hubs}${nodes}</div>
      <div class="skzoom"><button class="bub" id="skIn" aria-label="Zoom in">${ic('plus')}</button><button class="bub" id="skOut" aria-label="Zoom out">${ic('minus')}</button><button class="bub" id="skHome" aria-label="Centre">${ic('fit')}</button></div>${det}</div>
    <p style="margin-top:10px"><button class="ghost" id="skReset">${ic('back')} Reset skills · ${L.fmt(S, L.respecCost(S))}</button></p>`);
    // pan and zoom (drag, pinch, wheel, buttons); the view is remembered between visits
    const view = el.querySelector('#skView'), can = el.querySelector('#skCan'); const vw = () => view.clientWidth, vh = () => view.clientHeight;
    const z = app.skZ || (app.skZ = { s: .72, x: null, y: null });
    const centre = () => { z.x = vw() / 2 - X(0) * z.s; z.y = vh() / 2 - Y(0) * z.s; };
    if (z.x == null) centre();
    const bub = el.querySelector('#skBub');
    // the skill's bubble follows its node while the tree is dragged or zoomed
    const placeBub = () => { if (!bub || !selK) return; const p = pos[selK]; const nx = z.x + X(p.x) * z.s, ny = z.y + Y(p.y) * z.s; const bw = bub.offsetWidth, bh = bub.offsetHeight, W = vw();
      const left = Math.max(6, Math.min(W - bw - 6, nx - bw / 2)); const r0 = 30 * z.s + 8; const up = ny - r0 - bh > 4 || ny + r0 + bh > vh();
      bub.style.left = left + 'px'; bub.style.top = (up ? ny - r0 - bh : ny + r0) + 'px'; bub.style.setProperty('--ax', Math.max(14, Math.min(bw - 14, nx - left)) + 'px'); bub.classList.toggle('up', up); bub.classList.toggle('down', !up); };
    const apply = () => { can.style.transform = `translate(${z.x}px,${z.y}px) scale(${z.s})`; placeBub(); };
    const zoomBy = (f, cx, cy) => { const ns = Math.max(.35, Math.min(1.6, z.s * f)); const k = ns / z.s; z.x = cx - (cx - z.x) * k; z.y = cy - (cy - z.y) * k; z.s = ns; apply(); };
    apply();
    const ptrs = new Map(); let moved = 0, pinch = null;
    view.addEventListener('pointerdown', e => { if (e.isPrimary) { ptrs.clear(); pinch = null; } ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; } });
    view.addEventListener('pointermove', e => { const p = ptrs.get(e.pointerId); if (!p) return; const r = view.getBoundingClientRect();
      if (ptrs.size === 2 && pinch) { p.x = e.clientX; p.y = e.clientY; const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); zoomBy(d / pinch.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); pinch.d = d; moved = 99; return; }
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy); z.x += dx; z.y += dy; apply(); });
    const up = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (moved <= 8 && app.skSel && !e.target.closest('.skn,.skbub,.skzoom')) { app.skSel = null; if (bub) bub.remove(); } }; view.addEventListener('pointerup', up);
    if (bub) bub.addEventListener('pointerdown', e => e.stopPropagation()); view.addEventListener('pointercancel', up);
    view.addEventListener('wheel', e => { e.preventDefault(); const r = view.getBoundingClientRect(); zoomBy(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    el.querySelector('#skIn').onclick = () => zoomBy(1.25, vw() / 2, vh() / 2); el.querySelector('#skOut').onclick = () => zoomBy(1 / 1.25, vw() / 2, vh() / 2); el.querySelector('#skHome').onclick = () => { z.s = .72; centre(); apply(); };
    el.querySelectorAll('[data-sk]').forEach(b => b.onclick = () => { if (moved > 8) return; app.skSel = app.skSel === b.dataset.sk ? null : b.dataset.sk; const top = el.scrollTop; openSheet('skills'); el.scrollTop = top; });
    const lb = el.querySelector('#skLearn'); if (lb) lb.onclick = () => { const e = L.learn(S, brOf(selK), selK); if (e) return toast(e); snd('coin'); const top = el.scrollTop; openSheet('skills'); el.scrollTop = top; };
    el.querySelector('#skReset').onclick = () => ask('Reset all skills?', `Costs ${L.fmt(S, L.respecCost(S))} and gives back every point you spent. Each reset costs more.`, ['Reset', 'Cancel'], c => { closeModal(); if (c === 0) { const e = L.respec(S); if (e) toast(e); } openSheet('skills'); });
    }
  } else if (kind === 'trophies') {
    const c = S.chal; const cd = c && L.CHAL[c.k];
    mount(el, `${shHead('Trophies', Object.keys(S.ach || {}).length + ' of ' + L.ACH.length + ' earned', 'star')}
    <div class="lbl">${ic('clock', 'in')} Challenge</div>${cd ? `<div class="pcard soon"><div class="rh">${ic('star', 'in')} <b>${esc(cd.name)}</b><span class="grow"></span><span class="small warn">${c.until - S.day} days left</span></div><div>${esc(cd.desc(c, S))}</div><div class="small good">Reward: ${esc(L.rewardText(S, cd.reward))}</div></div>` : `<p class="small mute">No challenge right now.${S.stats && S.stats.chalsWon ? ` You have won ${S.stats.chalsWon}.` : ''}</p>`}
    <div class="lbl">${ic('star', 'in')} Achievements</div><div class="trophies">${L.ACH.map(a => { const done = L.achDone(S, a.k); let v = 0; try { v = a.cur(S); } catch (e) { } const pct = Math.max(0, Math.min(100, Math.round(v / a.goal * 100))); return `<div class="troph ${done ? 'done' : ''}"><span class="tb">${ic(a.icon)}</span><span class="grow"><b>${esc(a.name)}</b><br><span class="small mute">${esc(a.desc)}</span>${done ? `<br><span class="small good">${ic('check', 'in')} ${L.dateStr(S.ach[a.k])} · ${esc(L.rewardText(S, a.reward))}</span>` : `<span class="rbar prog"><i style="width:${pct}%"></i></span><span class="small mute">${a.goal > 1 ? Math.min(v, a.goal) + ' / ' + a.goal + ' · ' : ''}${esc(L.rewardText(S, a.reward))}</span>`}</span></div>`; }).join('')}</div>${backBtn('menu')}`);
  } else if (kind === 'menu') {
    mount(el, `${shHead('Menu', '', 'menu')}<div class="list"><button id="gSave" class="pri">${ic('save')} Save and quit</button><button class="ghost" data-go="profile">${ic('star')} ${esc(S.landlord.name)} · Level ${L.prog(S).lvl}</button><button class="ghost" data-go="settings">${ic('gear')} Settings</button>${L.ACH ? `<button class="ghost" data-go="trophies">${ic('star')} Trophies · ${Object.keys(S.ach || {}).length} / ${L.ACH.length}</button>` : ''}<button id="gHelp" class="ghost">${ic('book')} How to play</button><button id="gNew" class="ghost">${ic('sparkle')} What's new</button></div><p class="ver">${VER}</p>`);
    el.querySelector('#gNew').onclick = whatsNew;
    el.querySelector('#gSave').onclick = () => { saveGame(); shClose(); showMenu(); };
    el.querySelector('#gHelp').onclick = helpModal;
  } else if (kind === 'settings') {
    mount(el, `${shHead('Settings', '', 'gear')}${settingsHtml(true)}${backBtn('menu')}`);
    wireSettings(el, true);
  }
  el.querySelectorAll('[data-go]').forEach(b => b.onclick = () => openSheet(b.dataset.go));
  if (kind === 'cond') el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => openApt(+b.dataset.a));
  el.querySelector('#shX').onclick = shClose;
}
// a news toast points to where the news landed: the mailbox (things to answer), the bell, or the log
function newsToast(S, x) {
  const m = (S.inbox || []).find(m => m.d >= S.day - 1 && m.subject === x);
  const mode = m && isAct(m) ? 'mail' : 'notes';
  toast(x, () => { app.inboxMode = mode; if (!m) app.noteCat = 'activity'; openSheet('inbox', m ? m.id : undefined); }, mode === 'mail' ? 'mail' : 'mega');
}
const isAct = m => m.cat === 'applications' || m.act || !!(app.S && (app.S.waiting || []).some(w => w.mailId === m.id));
function updBadge() {
  const S = app.S; if (!S) return; const n = (S.inbox || []).filter(m => !m.read && isAct(m)).length;
  { const nn = (S.inbox || []).filter(m => !m.read && !isAct(m)).length; const bb = $('#hBell'); if (bb) { bb.classList.toggle('new', nn > 0); bb.querySelector('.badge').textContent = nn > 99 ? '99+' : nn; } } if (n > (app.lastUnread || 0) && app.lastUnread != null) snd('mail'); app.lastUnread = n;
  const b = $('#hMail'); b.classList.toggle('new', n > 0); b.querySelector('.badge').textContent = n > 99 ? '99+' : n; b.setAttribute('aria-label', `Inbox, ${n} unread`);
}
function mailView(id) {
  const el = $('#sheet'); const S = app.S; const m = S.inbox.find(x => x.id === id); if (!m) return openSheet('inbox');
  m.read = true; updBadge();
  const q = m.ref ? L.person(S, m.ref) : null; const u = m.unit != null ? S.building.units[m.unit] : null;
  const pending = q && u && u.notice && u.notice.apps.some(a => a.id === q.id);
  let h = `<div class="sh-h"><button id="mBack" class="x" aria-label="Back to inbox">${ic('back')}</button><span class="grow"></span><button class="x" id="shX" aria-label="Close">${ic('x')}</button></div>`;
  if (q) h += `<div class="who">${pt(q.avatar, 4)}<div><b class="px big">${esc(q.first)} ${esc(q.last)}</b><br><span class="mute">${q.age} · ${esc(L.JOBS[q.job].name)}</span></div></div>`;
  else h += `<h2 style="margin:4px 0">${esc(m.subject)}</h2><p class="mute small">From ${esc(m.from)} · ${L.dateStr(m.d)}</p>`;
  h += `<div class="${m.cat === 'applications' ? 'letter' : 'note'}">${esc(m.body)}</div>`;
  const ap = pending ? u.notice.apps.find(a => a.id === q.id) : null;
  const wait = (S.waiting || []).find(w => w.mailId === m.id);
  if (wait) h += `<p><button class="pri" id="mAns">${ic('mail')} Answer</button> <span class="mute small">Unanswered by ${L.dateStr(wait.due)} counts as a no</span></p>`;
  if (pending) h += `<div class="row" style="margin-top:8px"><button class="pri grow" id="mAcc">${ic('check')} Accept</button><button id="mRej" class="ghost grow">${ic('x')} No</button></div>${ap.asked ? (ap.answer ? '' : '<p class="mute small">You asked a question — the answer arrives tomorrow.</p>') : `<p style="margin:8px 0 0"><button class="ghost" id="mAsk">${ic('q')} Ask a question</button></p>`}`;
  else if (q && u && u.biz && L.pitchOf(S, m.unit, q.id)) h += `<p><button class="pri" id="mPitch">${ic('store')} Open the business space</button></p>`;
  else if (q && m.cat === 'applications') h += `<p class="mute">${q.status === 'tenant' && q.unit === m.unit ? 'They live here now.' : 'This application is closed.'}</p>`;
  mount(el, h);
  el.querySelector('#shX').onclick = shClose;
  el.querySelector('#mBack').onclick = () => openSheet('inbox');
  if (el.querySelector('#mPitch')) el.querySelector('#mPitch').onclick = () => { app.openPitch = q.id; openApt(m.unit); };
  if (wait) el.querySelector('#mAns').onclick = () => { S.waiting = S.waiting.filter(w => w !== wait); shClose(); showEvent(wait); };
  if (pending) {
    el.querySelector('#mAcc').onclick = () => signLease(S, m.unit, q, () => { toast('New tenant moving in!'); mailView(id); pump(); });
    el.querySelector('#mRej').onclick = () => rejectFlow(S, m.unit, q.id, () => mailView(id));
    const mk = el.querySelector('#mAsk'); if (mk) mk.onclick = () => askFlow(S, m.unit, q.id, () => mailView(id));
  }
}
function openApt(i, pid) { app.sel = i; app.aptPid = pid || null; openSheet('apt', i); }
function aptSheet(i) {
  const el = $('#sheet'); const S = app.S; const u = S.building.units[i]; if (u.biz || u.bizConv) return bizSheet(i); const occ = L.occupants ? L.occupants(S, u) : []; let p = L.tenantOf(S, u); if (app.aptPid && occ.some(q => q.id === app.aptPid)) p = occ.find(q => q.id === app.aptPid); const head = !p || u.tenant === p.id;
  const probs = u.problems.length ? `<div class="list" style="margin-top:12px">${u.problems.map((pr, k) => `<div class="li prob"><span class="warn big2">${ic(pr.fix ? 'clock' : 'wrench')}</span><span class="grow"><b>${L.PROBLEMS[pr.type].name}</b><br><span class="mute small">${pr.fix ? 'Being fixed until ' + L.dateStr(pr.fix.until) : 'Since ' + L.dateStr(pr.day)}</span></span>${pr.fix ? '' : `<button class="pri" data-fix="${k}">${ic('wrench')} Fix</button>`}</div>`).join('')}</div>` : '';
  const sub = `${ic('bed', 'in')} ${L.SIZES[u.size].name} &nbsp; <button class="condg ${u.cond < 35 ? 'bad' : u.cond < 60 ? 'mid' : ''}" id="aCond">${ic('wrench', 'in')} ${Math.round(u.cond)}%</button>${L.hasBalcony(S, i) ? ' &nbsp; balcony' : ''}`;
  let h;
  if (S.livesIn === i) {
    h = shHead('Apartment ' + (i + 1), sub) + `<div class="who">${pt(S.landlord.avatar, 4)}<div><b class="px big">${esc(S.landlord.name)}</b><br><span class="mute">That's you</span></div></div>` + probs;
  } else if (p) {
    const parts = L.happyPartsP ? L.happyPartsP(S, p) : L.happyParts(S, i);
    const nbs = L.neighbours(S, i).map(n => { if (S.livesIn === n) return { n, me: true, av: S.landlord.avatar, name: 'You', v: L.affinity(S, p.traits, S.landlord.traits.map(t => L.LANDLORD_TRAITS[t].asTrait).filter(Boolean)) }; const q = L.tenantOf(S, S.building.units[n]); return q ? { n, av: q.avatar, name: q.first, v: L.affinity(S, p.traits, q.traits, p.id, q.id) } : null; }).filter(Boolean);
    const known = p.traits.filter(t => p.known.includes(t));
    const likes = new Set(), dislikes = new Set();
    known.forEach(t => { L.TRAITS[t].likes.forEach(x => likes.add(plural(x, 1))); L.TRAITS[t].dislikes.forEach(x => dislikes.add(plural(x, 0))); });
    const bars = [['people', 'Neighbours', parts.neighbours, 25], ['home', 'Home', parts.condition, 20], ['coins', 'Rent', parts.rent, 25], ['key', 'You', Math.round(parts.landlord), 20]]; if (parts.social) bars.splice(1, 0, ['heart', 'Friends', parts.social, 8]);
    h = shHead('Apartment ' + (i + 1), sub) + `<div class="who">${pt(p.avatar, 4)}<div class="grow"><b class="px big">${esc(p.first)} ${esc(p.last)}</b><br><span class="mute">${p.age} · ${esc(L.JOBS[p.job].name)}</span>${p.leaving ? `<br><span class="bad small">Moving out ${L.dateStr(p.leaving.day)}</span>` : ''}</div><div class="mood">${face(p.happy, 40)}<b style="color:${moodCol(p.happy)}">${p.happy}</b></div></div>
    <div class="pills"><span title="Rent">${ic('coins')} ${L.fmt(S, u.tenantRent)}</span><span title="Lease ends">${ic('cal')} ${p.leaving ? '—' : L.dateStr(p.leaseEnd > S.day + 5000 ? S.day : p.leaseEnd)}</span></div>
    ${occ.length > 1 ? `<div class="lbl">${ic('home', 'in')} Household · rent split ${occ.length} ways</div><div class="nbs">${occ.map(q => `<button class="nbb ${q.id === p.id ? 'me' : ''}" data-hh="${q.id}">${pt(q.avatar, 3)}<span>${esc(q.first)}</span><small>${S.couples && S.couples[L.relKey(occ[0].id, q.id === occ[0].id ? occ[1].id : q.id)] != null ? ic('heart', 'in') + ' Couple' : 'Roommate'}</small></button>`).join('')}</div>` : ''}
    ${p.owed > 0 ? `<div class="owe">${ic('clock')}<span class="grow">Owes <b class="bad">${L.fmt(S, p.owed)}</b> in rent · late ${p.late} time${p.late === 1 ? '' : 's'}</span>${remChip(S, p)}</div>` : ''}
    <div class="moodbars">${bars.map(([icn, lab, v, mx]) => { const w = Math.min(50, Math.abs(v) / mx * 50); return `<div class="mb"><span>${ic(icn, 'in')} ${lab}</span><div class="mbt"><i class="${v < 0 ? 'neg' : 'pos'}" style="width:${w}%"></i></div><b class="${v > 0 ? 'good' : v < 0 ? 'bad' : 'mute'}">${v > 0 ? '+' : ''}${Math.round(v)}</b></div>`; }).join('')}</div>
    ${L.kidsOf && L.kidsOf(u).length ? `<div class="lbl">${ic('heart', 'in')} Kids${L.crowded(S, u) ? ` · <span class="warn">${ic('home', 'in')} cramped</span>` : ''}</div><div class="kidrow">${L.kidsOf(u).map(k => `<span class="kidc">${pt(k.av, 2)}<b>${esc(k.n)}</b><small>${L.kidAge(S, k) < 1 ? 'baby' : L.kidAge(S, k) + (L.kidAge(S, k) === 1 ? ' yr' : ' yrs')}</small></span>`).join('')}</div>` : ''}${u.babyDue ? `<p class="small acc">${ic('heart', 'in')} A baby is on the way</p>` : ''}
    ${(dr => dr ? `<div class="lbl">${ic('star', 'in')} Dream</div><div class="dreamc"><span class="di">${ic(dr.def.icon)}</span><span class="grow"><b>${esc(dr.def.name)}</b><span class="dbar"><i style="width:${dr.prog}%"></i></span></span><b class="dp">${dr.prog}%</b></div>` : p.mem.dreamDone && L.DREAMS[p.mem.dreamDone] ? `<div class="lbl">${ic('star', 'in')} Dream</div><div class="dreamc done"><span class="di">${ic('check')}</span><span class="grow"><b>${esc(L.DREAMS[p.mem.dreamDone].name)}</b><br><span class="small good">Came true</span></span></div>` : '')(L.dreamOf ? L.dreamOf(p) : null)}
    <div class="lbl">${ic('puzzle', 'in')} Personality</div><div>${traitChips(p)}</div>
    <div class="ld"><div class="likes"><b>${ic('heart', 'in')} Likes</b>${[...likes].map(x => `<span>${esc(x)}</span>`).join('') || '<span class="mute">Not known yet</span>'}</div><div class="dislikes"><b>${ic('bolt', 'in')} Dislikes</b>${[...dislikes].map(x => `<span>${esc(x)}</span>`).join('') || '<span class="mute">Not known yet</span>'}</div></div>
    ${nbs.length ? `<div class="lbl">${ic('home', 'in')} Neighbours</div><div class="nbs">${nbs.map(x => { const c = x.v > 3 ? 'good' : x.v < -3 ? 'bad' : ''; return `<button class="nbb" data-nb="${x.n}" ${x.me ? 'disabled' : ''} aria-label="${esc(x.name)}">${pt(x.av, 3)}<span class="nbic ${c}">${c === 'good' ? ic('heart') : c === 'bad' ? ic('bolt') : ic('minus')}</span><b>${esc(x.name)}</b></button>`; }).join('')}</div>` : ''}
    ${(r => r.length ? `<details class="fold"><summary>${ic('heart', 'in')} Friends & feuds · ${r.length}</summary><div class="nbs">${r.map(x => `<button class="nbb rel-${x.st}" data-nb="${x.q.unit}" aria-label="${esc(x.q.first)}">${pt(x.q.avatar, 3)}<span>${esc(x.q.first)}</span><small>${ic(REL_IC[x.st], 'in')} ${L.REL_LABEL[x.st]}</small></button>`).join('')}</div></details>` : '')(L.relationsOf ? L.relationsOf(S, p) : [])}
    ${probs}
    <div class="lbl">${ic('people', 'in')} Interact</div><div class="acts">${Object.entries(L.ACTIONS).map(([k, a]) => { const ok = L.actionReady(S, p, k); const wait = ok ? '' : `in ${p.cd[k] - S.day} d`; const lbl = k === 'remind' && p.owed > 0 ? L.REMIND_STEP[L.remindStep(S, p)] : a.label; return `<button data-act="${k}" class="${ok ? '' : 'cool'} ${k === 'remind' && p.owed > 0 ? 'rstep s' + L.remindStep(S, p) : ''}">${ic({ chat: 'q', gift: 'heart', remind: 'mail', discount: 'coins' }[k])}${lbl}${a.cost && ok ? `<small>${L.fmt(S, a.cost)}</small>` : ''}${ok ? '' : `<small>${ic('clock', 'in')} ${p.cd[k] - S.day} d</small>`}${k === 'remind' && !(p.owed > 0) ? remChip(S, p) : ''}</button>`; }).join('')}</div>
    <details class="fold"><summary>${ic('book', 'in')} Contract</summary><div class="contract"><div><span>Tenant</span><b>${esc(p.first)} ${esc(p.last)}</b></div><div><span>Signed</span><b>${L.dateStr(p.leaseStart != null ? p.leaseStart : p.moveIn || 0)}</b></div><div><span>Length</span><b>${p.lease} months</b></div><div><span>Ends</span><b>${p.leaving ? 'moving out ' + L.dateStr(p.leaving.day) : L.dateStr(p.leaseEnd > S.day + 5000 ? S.day : p.leaseEnd)}</b></div><div><span>Rent</span><b>${L.fmt(S, u.tenantRent)} / month${p.discount && p.discount.until > S.day ? ` <span class="good">−${p.discount.pct}% until ${L.dateStr(p.discount.until)}</span>` : ''}</b></div><div><span>Notice period</span><b>${L.noticeDays(S, p) > 30 ? '3 months' : '1 month'}</b></div>${L.RULES ? Object.keys(L.RULES).map(r => { const v = L.clauses(p)[r]; return `<div><span>${L.RULES[r].name}</span><b>${(L.RULES[r].opts.find(o => o[0] === v) || [0, v])[1]}</b></div>`; }).join('') : ''}</div></details>
    <details><summary>History and ending the lease</summary>
      ${known.length ? `<p class="small mute">${known.map(t => L.TRAITS[t].name + ': ' + L.TRAITS[t].effect.toLowerCase()).join('. ')}.</p>` : ''}
      <div class="log">${p.hist.slice(-6).reverse().map(x => `<div><span class="mute">${L.dateStr(x.d)}</span> ${esc(x.t)}</div>`).join('')}</div>
      <div class="row" style="margin-top:10px">${p.leaving ? '' : `<button id="aNotice" class="ghost">${ic('mail')} Give notice</button>`}<button id="aKick" class="ghost bad">${ic('door')} ${L.canEvict(S, p, u) ? 'Evict for unpaid rent' : 'Kick out'}</button></div>
    </details>`;
  } else {
    const cleaning = u.cleanUntil > S.day;
    h = shHead('Apartment ' + (i + 1), sub + ' · empty');
    h += u.notice
      ? `<div class="pills"><span title="Rent, locked while advertised">${ic('coins')} ${L.fmt(S, u.setRent)} ${ic('key', 'in')}</span></div>`
      : `<div class="lbl">${ic('coins', 'in')} Rent <span class="small">· market ${L.fmt(S, u.rent)}</span></div><div class="stepper"><button id="rDn" aria-label="Lower rent">${ic('minus')}</button><b class="px">${L.fmt(S, u.setRent)}${rentChip(S, i, u.setRent)}</b><button id="rUp" aria-label="Raise rent">${ic('plus')}</button></div>`;
    const uw = L.unitWork ? L.unitWork(S, i) : null;
    if (cleaning) h += `<p class="note">${ic('clock', 'in')} Cleaning until ${L.dateStr(u.cleanUntil)}</p>`;
    else if (uw && (L.UNIT_UP[uw.k] || L.RESHAPE[uw.k]).empty) h += `<p class="note">${ic('wrench', 'in')} ${(L.UNIT_UP[uw.k] || L.RESHAPE[uw.k]).name} being built until ${L.dateStr(uw.until)}. You can advertise when it's done.</p>`;
    else if (!u.notice) {
      h += `<div class="lbl">${ic('mega', 'in')} Advertise</div><div class="seg">${Object.entries(L.NOTICES).map(([k, n]) => `<button data-n="${k}" class="${app.adPick === k + ':' + i ? 'picked' : ''}" ${S.cash < n.cost ? 'disabled' : ''} aria-label="${n.name} advert"><span class="env">${ic('mail')}${n.n[0]}–${n.n[1]}</span><b>${L.fmt(S, n.cost)}</b><small>${n.name}</small></button>`).join('')}</div>${(pk => pk ? `<button class="pri" id="adSend" style="width:100%;margin-top:10px">${ic('mega')} Post ${L.NOTICES[pk].name.toLowerCase()} advert · ${L.fmt(S, L.NOTICES[pk].cost)} at ${L.fmt(S, u.setRent)}/month</button>` : ``)(app.adPick && app.adPick.endsWith(':' + i) ? app.adPick.split(':')[0] : null)}
      ${S.livesIn < 0 ? `<p><button id="aHome" class="ghost">${ic('key')} Move in yourself</button></p>` : ''}`;
      if (L.BIZ && L.isGround(S, i) && L.prog(S).lvl < L.bizLevel()) { h += `<div class="lbl">${ic('store', 'in')} Business</div><div class="ups bizt"><button class="upb cool" data-lk="biz">${ic('lock')}<span><b>Make it a business space</b><small>${ic('star', 'in')} Level ${L.bizLevel()}</small></span></button></div>`; }
      else if (L.BIZ && L.isGround(S, i)) { const cs = L.convertState(S, i); h += `<div class="lbl bizopt">${ic('store', 'in')} Business</div><div class="ups bizt"><button class="upb ${cs.ok ? '' : 'cool'}" id="aConv">${ic('store')}<span><b>Make it a business space</b><small>${cs.ok ? L.fmt(S, cs.cost) + ' · ' + cs.days + ' d' : cs.why || ''}</small></span></button></div>`; }
      if (L.RESHAPE) h += reshapeHtml(S, i);
    } else {
      const apps = u.notice.apps; const open = app.openApp;
      h += `<div class="lbl">${ic('mail', 'in')} ${apps.length}${u.notice.arrivals.length ? ` <span class="small">· ${ic('clock', 'in')} ${u.notice.arrivals.length} on the way</span>` : ''}</div>`;
      h += `<div class="list">` + apps.map(a => { const q = L.person(S, a.id); const isOpen = open === a.id; const w = L.leaseWish(q);
        return `<div class="li col ${isOpen ? 'open' : ''}"><button class="appbtn" data-op="${a.id}">${pt(q.avatar, 2)}<span class="grow"><b>${esc(q.first)} ${esc(q.last)}</b><br><span class="mute small">${q.age} · ${esc(L.JOBS[q.job].name)}${q.mem.happyEx ? ' · <span class="good">' + ic('heart', 'in') + '</span>' : ''}${a.co ? ` · ${ic('people', 'in')} + ${esc(L.person(S, a.co).first)}` : ''}</span></span><span class="pillsm" title="Wants a ${w}-month lease">${ic('cal', 'in')} ${w}m</span></button>
        ${isOpen ? `<div class="letter">${esc(a.letter)}</div>${qaHtml(a)}${q.known.length > 1 ? `<p class="small acc">You already know: ${q.known.map(t => L.TRAITS[t].name).join(', ')}</p>` : ''}<div class="row" style="margin-top:8px"><button class="pri grow" data-acc="${a.id}">${ic('check')} Accept</button><button class="ghost grow" data-rej="${a.id}">${ic('x')} No</button></div>${a.asked ? '' : `<p style="margin:8px 0 0"><button class="ghost" data-ask="${a.id}">${ic('q')} Ask a question</button></p>`}` : ''}</div>`; }).join('') + `</div>`;
      if (!apps.length && !u.notice.arrivals.length) h += `<p class="mute">Nobody applied. Try a lower rent or a bigger notice.</p>`;
      if (!apps.length && u.notice.arrivals.length) h += `<p class="empty-note">${ic('mail')}<br>Letters are on their way</p>`;
      if (L.sk && L.sk(S, 'openhouse') && !u.notice.open) h += `<p><button id="aOpen" class="pri" ${S.cash < 150 ? 'disabled' : ''}>${ic('home')} Hold an open house · ${L.fmt(S, 150)}</button></p>`;
      h += `<p><button id="aCancel" class="ghost">${ic('x')} ${apps.length || u.notice.arrivals.length ? 'Cancel advert' : 'Close advert'}</button></p>`;
    }
    h += probs;
  }
  if (L.UNIT_UP) h += unitUpHtml(S, i);
  mount(el, h);
  el.querySelector('#shX').onclick = shClose; if (el.querySelector('#aCond')) el.querySelector('#aCond').onclick = () => condInfo(S, i, () => aptSheet(i));
  const again = () => aptSheet(i);
  { const dc = el.querySelector('.dreamc'); if (dc && p) dc.onclick = () => dreamPop(S, p); }
  const q = s => el.querySelector(s);
  el.querySelectorAll('[data-act]').forEach(b => b.onclick = () => runAction(S, p, b.dataset.act, again));
  el.querySelectorAll('[data-uup]').forEach(b => b.onclick = () => askUpgrade(S, b.dataset.uup, i, again));
  el.querySelectorAll('[data-hh]').forEach(b => b.onclick = () => { app.aptPid = b.dataset.hh; aptSheet(i); });
  if (el.querySelector('#aConv')) el.querySelector('#aConv').onclick = () => askConvert(S, i, again);
  el.querySelectorAll('[data-cmb]').forEach(b => b.onclick = () => askCombine(S, i, +b.dataset.cmb, again));
  if (el.querySelector('#aSplit')) el.querySelector('#aSplit').onclick = () => askSplit(S, i, again);
  el.querySelectorAll('[data-lk="biz"]').forEach(x => x.onclick = () => trBubble(x, 'lk_biz', { icon: 'lock', n: `Level ${L.bizLevel()}`, d: `Reach level ${L.bizLevel()} to turn a ground-floor apartment into a business.` }));
  if (!head) { ['#aNotice', '#aKick'].forEach(sel => { const x = el.querySelector(sel); if (x) x.remove(); }); }
  el.querySelectorAll('[data-nb]').forEach(b => b.onclick = () => openApt(+b.dataset.nb));
  el.querySelectorAll('[data-op]').forEach(b => b.onclick = () => { app.openApp = app.openApp === b.dataset.op ? null : b.dataset.op; again(); });
  el.querySelectorAll('[data-fix]').forEach(b => b.onclick = () => { const k = +b.dataset.fix; const opts = L.repairOptions(S, i, k); ask(L.PROBLEMS[u.problems[k].type].name, 'How do you want to handle it?', opts.map(o => o.label).concat('Cancel'), c => { if (c < opts.length) { const r = L.repair(S, i, k, opts[c].id); result(r); } else closeModal(); again(); }); });
  if (q('#rDn')) { q('#rDn').onclick = () => { u.setRent = Math.max(10, Math.round(u.setRent * .95 / 10) * 10); again(); }; q('#rUp').onclick = () => { u.setRent = Math.max(u.setRent + 10, Math.round(u.setRent * 1.05 / 10) * 10); again(); }; }
  bindRentChip(el, S);
  el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { app.adPick = b.dataset.n + ':' + i; again(); });
  if (q('#adSend')) q('#adSend').onclick = () => { const tier = app.adPick.split(':')[0]; app.adPick = null; L.postNotice(S, i, tier); hint('notice', 'Advert posted', 'Letters arrive over the next few days. Close this panel so time can run — they land in your mailbox at the top.'); pump(); again(); };
  el.querySelectorAll('[data-acc]').forEach(b => b.onclick = () => signLease(S, i, L.person(S, b.dataset.acc), () => { app.openApp = null; toast('New tenant moving in!'); again(); pump(); }));
  el.querySelectorAll('[data-rej]').forEach(b => b.onclick = () => rejectFlow(S, i, b.dataset.rej, () => { app.openApp = null; again(); }));
  el.querySelectorAll('[data-ask]').forEach(b => b.onclick = () => askFlow(S, i, b.dataset.ask, again));
  if (q('#aCancel')) q('#aCancel').onclick = () => { L.cancelNotice(S, i); again(); };
  if (q('#aOpen')) q('#aOpen').onclick = () => { if (L.openHouse(S, i)) { snd('coin'); toast('Open house! More applicants are on their way'); } again(); };
  if (q('#aHome')) q('#aHome').onclick = () => { S.livesIn = i; toast('You moved in.'); again(); };
  if (q('#aNotice')) q('#aNotice').onclick = () => ask('Give notice?', `${p.first} moves out in ${L.noticeText(S, p)}. No reputation penalty, but their friends in the building won't like it.`, ['Give notice', 'Cancel'], c => { if (c === 0) { L.giveNotice(S, i); result(`${p.first} has been given notice.`); } else closeModal(); again(); });
  if (q('#aKick')) q('#aKick').onclick = () => ask(L.canEvict(S, p, u) ? 'Evict for unpaid rent?' : 'Kick out now?', L.canEvict(S, p, u) ? `${p.first} owes ${L.fmt(S, p.owed)}. Unpaid rent is a valid reason, so your reputation takes no hit — but the debt is lost.` : `${p.first} leaves today. Your reputation drops and they'll leave a 1-star review. Neighbours who like them will be upset.`, ['Kick them out', 'Cancel'], c => { if (c === 0) { L.kickOut(S, i); result(`${p.first} is gone.`); } else closeModal(); again(); });
  const sig = () => JSON.stringify([u.tenant, u.notice && u.notice.apps.map(a => !!a.answer), u.notice && u.notice.apps.length, u.notice && u.notice.arrivals.length, u.problems.map(x => !!x.fix), p && p.happy, p && p.known.length, u.cleanUntil > S.day]);
  const s0 = sig(); app.sheetLive = () => { const a = document.activeElement; if (sig() !== s0 && !modalOpen() && !(a && el.contains(a) && (a.tagName === 'SELECT' || a.tagName === 'INPUT' || a.tagName === 'SUMMARY'))) again(); };
  if (!p && !S.hints.apps && u.notice && u.notice.apps.length) { hint('apps', 'Choosing tenants', 'Tap a letter to read it. You only see age, job and looks — the words and the picture hint at the rest. You can ask each applicant one question.'); pump(); }
}
// ---------- V5: businesses ----------
// ---------- basement ----------
function baseHtml(S) {
  const bs = L.baseOf(S); const dig = L.works(S).find(w => w.k === 'dig');
  if (!bs) { const st = L.digState(S); if (st.na) return ''; return `<div class="lbl" id="basLbl">${ic('box', 'in')} Basement</div><div class="ups">${upBtn({ name: 'Dig a basement', icon: 'box', days: L.DIG_DAYS }, dig ? { busy: true, why: 'Ready ' + L.dateStr(dig.until) } : st, L.digCost(S), 'id="bDig"')}</div>`; }
  const m = L.baseMap(S), sg = L.baseSegs(S); const used = m.filter(Boolean).length;
  // the basement as a strip of slots, split by the stairwell
  const col = j => j + 1 + (sg.length > 1 && j >= sg[0] ? 1 : 0);
  let cells = ''; for (let j = 0; j < m.length; j++) { const e = m[j]; if (e && e.s !== j) continue; const n = e ? e.n : 1; const pos = `grid-column:${col(j)} / span ${n}`;
    if (!e) cells += `<button class="bsl" data-bslot="${j}" style="${pos}" aria-label="Empty space">${ic('plus')}</button>`;
    else { const d = L.BASE_UP[e.k]; cells += e.work ? `<button class="bsl wk" style="${pos}" data-bk="${e.k}">${ic(d.icon)}<small>${ic('clock', 'in')} ${Math.max(1, e.work.until - S.day)} d</small></button>` : `<button class="bsl on lv${L.baseLv(S, e.k)}" style="${pos}" data-bk="${e.k}">${ic(d.icon)}<small>${esc(d.name)}</small><i class="blv">${'★'.repeat(L.baseLv(S, e.k))}</i></button>`; } }
  const cols = sg.length > 1 ? `repeat(${sg[0]},1fr) 10px repeat(${sg[1]},1fr)` : `repeat(${sg[0]},1fr)`;
  return `<div class="lbl" id="basLbl">${ic('box', 'in')} Basement <span class="small">· ${used} / ${m.length}</span></div><div class="bslots" style="grid-template-columns:${cols}">${cells}${sg.length > 1 ? `<i class="bstair" style="grid-column:${sg[0] + 1};grid-row:1"></i>` : ''}</div>`;
}
// a built basement room: its level, what it gives, and the next level
function baseFx(S, k, lv) {
  const d = L.BASE_UP[k], n = L.baseSize(S, k), m = L.baseMult(n) * L.baseLvMult(lv);
  const rent = d.rent ? Math.round(d.rent * m * 10) / 10 : (L.BUILD_UP[k] ? L.BUILD_UP[k].rent : 0) + n - 1 + lv - 1;
  return { rent, up: d.upkeep ? Math.round(d.upkeep * n * (1 + .5 * (lv - 1))) : 0, m: Math.round(m * 10) / 10 };
}
function askBaseRoom(S, k, done) {
  const d = L.BASE_UP[k]; if (!d || !L.baseHas(S, k)) return;
  const draw = () => {
    const lv = L.baseLv(S, k), n = L.baseSize(S, k), st = L.baseLvState(S, k), nx = Math.min(3, lv + 1);
    const a = baseFx(S, k, lv), b = baseFx(S, k, nx), mx = lv >= 3;
    const stp = (v, w) => mx || v === w ? v : `${v} → ${w}`;
    modal(`<div class="evh" style="--c:var(--acc)"><span class="evi">${ic(d.icon)}</span></div><h2>${esc(d.name)}</h2>
    <div class="blvs">${L.BASE_LV.map((nm, j) => `<span class="${j < lv ? 'on' : ''} ${j === lv && !mx ? 'nx' : ''}">${'★'.repeat(j + 1)}<small>${nm}</small></span>`).join('')}</div>
    <div class="bpv ${n > 1 && !mx ? 'col' : ''}"><canvas id="bpv0"></canvas>${mx ? '' : `${ic('play')}<canvas id="bpv1"></canvas>`}</div>
    <div class="kv bkv">${d.perk ? tile(d.perk[0], esc(d.perk[1]), '★'.repeat(lv), 'wide') : ''}${a.rent ? tile('chart', '+' + stp(a.rent, b.rent) + '%', 'Market rent') : ''}${tile('heart', '×' + stp(a.m, b.m), 'Mood')}${a.up ? tile('bolt', mx ? L.fmt(S, a.up) : '+' + L.fmt(S, b.up - a.up), 'Per month') : ''}${mx ? '' : tile('clock', L.baseLvDays(S, k) + ' days', 'Work time')}</div>
    <div class="ch">${mx ? '' : `<button class="pri" id="bLv" ${st.ok ? '' : 'disabled'}>${st.ok ? `${ic('wrench')} ${L.BASE_LV[nx - 1]} · ${L.fmt(S, st.cost)}` : esc(st.why || 'Not possible') + (st.cost ? ' · ' + L.fmt(S, st.cost) : '')}</button>`}<button class="ghost" id="bNo">${mx ? 'OK' : 'Not now'}</button></div>`, el => {
      const pv = (id, l) => { const c = el.querySelector(id); if (!c) return; const W = Math.round(30 * n + 14 * (n - 1)) + 14, H = 38; c.width = W; c.height = H; c.style.width = Math.min(mx || n > 1 ? 300 : 130, W * 3) + 'px'; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; A.drawBaseRoom(g, k, { x: 0, y: 0, w: W - 1, h: H, n, lv: l }, performance.now()); };
      pv('#bpv0', lv); pv('#bpv1', nx);
      el.querySelector('#bNo').onclick = () => { closeModal(); if (done) done(); };
      const go = el.querySelector('#bLv'); if (go) go.onclick = () => { const err = L.startBaseLv(S, k); closeModal(); if (err) toast(err); else { toast('Builders booked'); snd('coin'); } if (done) done(); };
    });
  };
  draw();
}
// pick a room for an empty basement slot, and how wide it is
function askBaseSlot(S, s, done) {
  const fit = L.baseFit(S, s); if (!fit) return toast('No room there');
  // the picker always opens; if builders are already busy downstairs, the button says so
  const free = L.BASE_KEYS.filter(k => { const st = L.baseUpState(S, k, s, 1); return st.ok || st.why === 'Not enough savings' || (st.busy && st.why !== 'Being built'); });
  if (!free.length) return toast('Every room is built');
  const st0 = { k: free[0], n: 1 };
  const draw = () => {
    const d = L.BASE_UP[st0.k], st = L.baseUpState(S, st0.k, s, st0.n), cost = L.baseCost(S, st0.k, st0.n);
    const rent = d.rent ? Math.round(d.rent * L.baseMult(st0.n) * 10) / 10 : (st0.n - 1) + (L.BUILD_UP[st0.k] ? L.BUILD_UP[st0.k].rent : 0);
    modal(`<div class="evh" style="--c:var(--acc)"><span class="evi">${ic(d.icon)}</span></div><h2>${esc(d.name)}</h2>
    <div class="bpick">${L.BASE_KEYS.map(k => { const D = L.BASE_UP[k]; const ok = free.includes(k); return `<button class="${k === st0.k ? 'on' : ''} ${ok ? '' : 'cool'}" data-bpk="${k}" ${ok ? '' : 'disabled'} aria-label="${esc(D.name)}">${ic(D.icon)}<small>${esc(D.name)}</small></button>`; }).join('')}</div>
    <div class="segc">${[1, 2, 3].map(n => `<button data-bn="${n}" class="${n === st0.n ? 'on' : ''} ${n > fit ? 'cool' : ''}" ${n > fit ? 'disabled' : ''}>${'▮'.repeat(n)}</button>`).join('')}</div>
    <div class="kv">${d.perk ? tile(d.perk[0], esc(d.perk[1]), 'Perk', 'wide') : ''}${tile('coins', L.fmt(S, cost), 'Cost', 'wide')}${tile('clock', L.baseDays(st0.k, st0.n) + ' days', 'Work time')}${rent ? tile('chart', '+' + rent + '%', 'Market rent') : ''}${d.upkeep ? tile('bolt', L.fmt(S, d.upkeep * st0.n), 'Per month') : ''}</div>
    <div class="ch"><button class="pri" id="bGo" ${st.ok ? '' : 'disabled'}>${st.ok ? 'Start the work' : esc(st.why || 'Not possible')}</button><button class="ghost" id="bNo">Not now</button></div>`, el => {
      el.querySelectorAll('[data-bpk]').forEach(b => b.onclick = () => { st0.k = b.dataset.bpk; draw(); });
      el.querySelectorAll('[data-bn]').forEach(b => b.onclick = () => { st0.n = +b.dataset.bn; draw(); });
      el.querySelector('#bNo').onclick = () => { closeModal(); if (done) done(); };
      el.querySelector('#bGo').onclick = () => { const err = L.startBaseUp(S, st0.k, s, st0.n); closeModal(); if (err) toast(err); else { toast('Builders booked'); snd('coin'); } if (done) done(); };
    });
  };
  draw();
}
// ---------- combine and split ----------
function reshapeHtml(S, i) {
  const u = S.building.units[i]; if (u.biz || u.bizConv) return '';
  const nb = L.reNeighbours(S, i).map(j => ({ j, st: L.combineState(S, i, j) })).filter(x => x.st.why !== 'Business space' && x.st.why !== 'Too big');
  const sp = L.splitState(S, i);
  if (!nb.length && sp.na) return '';
  const sub = (st, d) => st.ok ? `${L.fmt(S, st.cost)} · ${d.days} d` : st.why === 'Not enough savings' ? `${ic('coins', 'in')} ${L.fmt(S, st.cost)}` : esc(st.why);
  return `<div class="lbl">${ic('split', 'in')} Layout</div><div class="ups">${nb.map(x => `<button class="upb ${x.st.ok ? '' : 'cool'}" data-cmb="${x.j}">${ic('merge')}<span><b>+ Apt ${x.j + 1}${x.st.size ? ' → ' + L.SIZES[x.st.size].name : ''}</b><small>${sub(x.st, L.RESHAPE.combine)}</small></span></button>`).join('')}${sp.na ? '' : `<button class="upb ${sp.ok ? '' : 'cool'}" id="aSplit">${ic('split')}<span><b>Split in two</b><small>${sub(sp, L.RESHAPE.split)}</small></span></button>`}</div>`;
}
function askCombine(S, i, j, done) {
  const st = L.combineState(S, i, j); if (!st.ok) return toast(st.why || 'Not possible right now');
  const [a, b] = i < j ? [i, j] : [j, i]; const us = S.building.units;
  modal(`<div class="evh" style="--c:var(--acc)"><span class="evi">${ic('merge')}</span></div><h2>Combine · apt ${a + 1} + ${b + 1}</h2>
    <div class="kv">${tile('merge', L.SIZES[st.size].name, 'After', 'wide')}${tile('coins', L.fmt(S, st.cost), 'Cost')}${tile('clock', L.RESHAPE.combine.days + ' days', 'Work time')}</div>
    <div class="ch"><button class="pri" id="rGo">Start the work</button><button class="ghost" id="rNo">Not now</button></div>`, el => {
    el.querySelector('#rNo').onclick = closeModal;
    el.querySelector('#rGo').onclick = () => { const err = L.startCombine(S, a, b); closeModal(); if (err) toast(err); else { toast('Builders booked'); snd('coin'); } if (done) done(); };
  });
}
function askSplit(S, i, done) {
  const st = L.splitState(S, i); if (!st.ok) return toast(st.why || 'Not possible right now');
  const os = L.splitOptions(S, i); const u = S.building.units[i];
  modal(`<div class="evh" style="--c:var(--acc)"><span class="evi">${ic('split')}</span></div><h2>Split · apt ${i + 1}</h2>
    <div class="kv">${tile('home', L.SIZES[u.size].name, 'Now', 'wide')}${tile('coins', L.fmt(S, st.cost), 'Cost')}${tile('clock', L.RESHAPE.split.days + ' days', 'Work time')}</div>
    <div class="ch">${os.map((o, k) => `<button class="${k ? 'ghost' : 'pri'}" data-so="${k}">${ic('split')} ${L.SIZES[o[0]].name} + ${L.SIZES[o[1]].name}</button>`).join('')}<button class="ghost" id="rNo">Not now</button></div>`, el => {
    el.querySelector('#rNo').onclick = closeModal;
    el.querySelectorAll('[data-so]').forEach(b => b.onclick = () => { const err = L.startSplit(S, i, +b.dataset.so); closeModal(); if (err) toast(err); else { toast('Builders booked'); snd('coin'); } if (done) done(); });
  });
}
function askConvert(S, i, done) {
  const st = L.convertState(S, i); if (!st.ok) return toast(st.why || 'Not possible right now');
  modal(`<div class="evh" style="--c:var(--acc)"><span class="evi">${ic('store')}</span></div><h2>Business space · unit ${i + 1}</h2>
    <div class="kv">${tile('coins', L.fmt(S, st.cost), 'Shop fitting')}${tile('clock', st.days + ' days', 'Work time')}</div>
    <div class="ch"><button class="pri" id="uGo">${ic('store')} Start the work</button><button class="ghost" id="uNo">Not now</button></div>`, b => {
    b.querySelector('#uNo').onclick = closeModal;
    b.querySelector('#uGo').onclick = () => { const err = L.startConvert(S, i); closeModal(); if (err) toast(err); else { toast('Builders booked'); snd('coin'); } if (done) done(); };
  });
}
function pitchCard(S, i, x, open) {
  const q = L.person(S, x.id); const T = L.bizDef(x); const pct = Math.round(x.share * 100);
  return `<div class="li col ${open ? 'open' : ''}"><button class="appbtn" data-pp="${x.id}"><span class="plogo" style="--bc:${T.col}">${ic(T.icon)}</span><span class="grow"><b>${esc(x.name)}</b><br><span class="mute small">${esc(T.name)} · ${esc(q.first)}, ${q.age}</span></span><span class="pillsm">${L.fmt(S, x.rent)} +${pct}%</span></button>
  ${open ? `<div class="who" style="margin-top:8px">${pt(q.avatar, 3)}<div class="grow"><b>${esc(q.first)} ${esc(q.last)}</b><br><span class="small">${traitChips(q)}</span></div></div>${bizTrs(T)}<div class="letter">${esc(x.letter)}</div>
  ${x.asked ? `<p class="small"><b>${esc(L.PITCH_Q[x.asked].q)}</b><br>"${esc(x.answer)}"</p>` : ''}
  <div class="pills"><span title="Fixed rent">${ic('bank')} ${L.fmt(S, x.rent)}</span><span title="Share of sales">${ic('chart')} +${pct}%</span></div>
  <div class="row" style="margin-top:8px"><button class="pri grow" data-pacc="${x.id}">${ic('check')} Accept</button><button class="ghost grow" data-prej="${x.id}">${ic('x')} No</button></div>
  <div class="row" style="margin-top:8px">${x.asked ? '' : `<button class="ghost grow" data-pask="${x.id}">${ic('q')} Ask</button>`}${x.countered ? '' : `<button class="ghost grow" data-pctr="${x.id}">${ic('coins')} Counter</button>`}</div>` : ''}</div>`;
}
function hbar(h) { const c = h >= 60 ? 'var(--good)' : h >= 35 ? '#e8a010' : 'var(--bad)'; return `<span class="hbar"><i style="width:${Math.round(h)}%;background:${c}"></i></span>`; }
function bizSheet(i) {
  const el = $('#sheet'); const S = app.S; const u = S.building.units[i]; const b = u.biz; const cv = u.bizConv; let h;
  if (cv) {
    const T = cv.to === 'apt' ? null : { icon: 'store', col: '#ff9a3c', vars: { x: 'Business space' } }; cv.v = 'x'; const prog = Math.round(Math.min(1, (S.day - cv.start) / Math.max(1, cv.until - cv.start)) * 100);
    h = shHead(T ? T.vars[cv.v] : 'Apartment ' + (i + 1), 'Unit ' + (i + 1), T ? T.icon : 'home') + `<div class="bizc"><span class="di" style="--bc:${T ? T.col : '#8a8098'}">${ic('wrench')}</span><span class="grow"><b>${cv.to === 'apt' ? 'Becoming a home' : 'Shop fitting'}</b>${hbar(prog)}</span><b class="small">${L.dateStr(cv.until)}</b></div>`;
  } else {
    const T = L.bizDef(b) || { icon: 'store', col: '#8a8098', open: [0, 0], traits: [] }; const p = L.bizOwner(S, u);
    h = b.mine ? shHead(L.bizName(b), L.bizKind(b) + ' · unit ' + (i + 1), T.icon) : shHead(p ? L.bizName(b) : 'Business space', p ? L.bizKind(b) + ' · unit ' + (i + 1) : 'Unit ' + (i + 1), T.icon);
    if (b.mine) h += ownHtml(S, i);
    else if (p) {
      const help = b.help && b.help.until > S.day; const inc = L.bizIncome(S, i); const o = T.open;
      const fx = L.tenantsList(S).map(q => ({ q, v: L.bizMood(S, q.unit, q, i) })).filter(x => Math.abs(x.v) >= 2);
      h += `<div class="who">${pt(p.avatar, 4)}<div class="grow"><b class="px big">${esc(p.first)} ${esc(p.last)}</b><br><span class="mute">${p.age} · Owner</span>${b.leaving ? `<br><span class="bad small">Moving out ${L.dateStr(b.leaving)}</span>` : ''}</div><div class="mood">${face(p.happy, 40)}<b style="color:${moodCol(p.happy)}">${p.happy}</b></div></div>
      <div class="bizc"><span class="di" style="--bc:${T.col}">${ic(T.icon)}</span><span class="grow"><b>${b.h >= 70 ? 'Booming' : b.h >= 50 ? 'Doing fine' : b.h >= 35 ? 'Slow' : 'Struggling'}</b>${hbar(b.h)}</span><b class="dp">${Math.round(b.h)}</b></div>${bizTrs(T)}
      <div class="pills"><span title="Fixed rent">${ic('bank')} ${L.fmt(S, Math.round(b.rent * (help && b.help.k === 'cut' ? .7 : 1)))}${help ? ' ' + ic('heart', 'in') : ''}</span><span title="Share of sales">${ic('chart')} +${L.fmt(S, Math.round(L.bizSales(S, i) * (b.share || L.BIZ_SHARE)))}</span><span title="Opening hours">${ic('clock')} ${o[0]}–${o[1] % 24}</span>${b.leaseEnd ? `<span title="Lease">${ic('cal')} ${L.dateStr(b.leaseEnd)}</span>` : ''}${b.owed ? `<span class="bad" title="Owed">${ic('coins')} −${L.fmt(S, b.owed)}</span>` : ''}</div>
      ${b.paid ? `<p class="small mute" style="margin:6px 0 0">${ic('coins', 'in')} ${L.fmt(S, b.paid)} last month</p>` : ''}
      ${fx.length ? `<div class="lbl">${ic('people', 'in')} Tenants</div><div class="nbs">${fx.map(x => `<button class="nbb" data-nb="${x.q.unit}" aria-label="${esc(x.q.first)}">${pt(x.q.avatar, 3)}<span class="nbic ${x.v > 0 ? 'good' : 'bad'}">${x.v > 0 ? ic('heart') : ic('bolt')}</span><b>${esc(x.q.first)}</b></button>`).join('')}</div>` : ''}
      <div class="lbl">${ic('puzzle', 'in')} Personality</div><div>${traitChips(p)}</div>
      <div class="lbl">${ic('people', 'in')} Interact</div><div class="acts">${L.ownerActions.map(k => { const a = L.ACTIONS[k]; const ok = L.actionReady(S, p, k); return `<button data-act="${k}" class="${ok ? '' : 'cool'}">${ic({ chat: 'q', gift: 'heart' }[k])}${a.label}${a.cost && ok ? `<small>${L.fmt(S, a.cost)}</small>` : ''}</button>`; }).join('')}</div>
      <div class="lbl">${ic('wrench', 'in')} Upgrades</div><div class="ups">${L.bizUps(b).map(k => upBtn(L.BIZ_UP[k], (b.up || {})[k] ? { done: true } : b.upW && b.upW.k === k ? { busy: true, why: `${ic('clock', 'in')} ${L.dateStr(b.upW.until)}` } : {}, L.bizUpCost(S, k, i), `data-bup2="${k}"`)).join('')}</div>
      <details class="fold"><summary>${ic('book', 'in')} History</summary><div class="log">${p.hist.slice(-6).reverse().map(x => `<div><span class="mute">${L.dateStr(x.d)}</span> ${esc(x.t)}</div>`).join('')}${(b.hist || []).slice(-4).reverse().map(x => `<div><span class="mute">${L.dateStr(x.d)}</span> ${esc(x.n)} closed</div>`).join('')}</div>${b.leaving ? '' : `<div class="row" style="margin-top:10px"><button id="bEvict" class="ghost bad">${ic('door')} Ask them to leave</button></div>`}</details>`;
    } else if (b.ad) {
      const ad = b.ad; const open = app.openPitch;
      h += `<div class="lbl pitches">${ic('mail', 'in')} ${ad.pitches.length}${ad.arrivals.length ? ` <span class="small">· ${ic('clock', 'in')} ${ad.arrivals.length} on the way</span>` : ''}</div><div class="list">${ad.pitches.map(x => pitchCard(S, i, x, open === x.id)).join('')}</div>`;
      if (!ad.pitches.length && ad.arrivals.length) h += `<p class="empty-note">${ic('mail')}<br>Business plans are on their way</p>`;
      if (!ad.pitches.length && !ad.arrivals.length) h += `<p class="mute">No plans left.</p>`;
      h += `<p><button id="bCancel" class="ghost">${ic('x')} ${ad.pitches.length || ad.arrivals.length ? 'Cancel advert' : 'Close advert'}</button></p>`;
    } else {
      h += `<div class="bizc"><span class="di" style="--bc:#8a8098">${ic('door')}</span><span class="grow"><b>Empty</b>${(b.hist || []).length ? `<br><span class="small mute">${esc(b.hist[b.hist.length - 1].n)} closed ${L.dateStr(b.hist[b.hist.length - 1].d)}</span>` : ''}</span></div>
      <div class="ochoice"><button id="bAd" ${S.cash < L.BIZ_AD_COST ? 'disabled' : ''}><span class="di" style="--bc:#4c8cff">${ic('mega')}</span><b>Rent it out</b><small>${L.fmt(S, L.BIZ_AD_COST)}</small></button><button id="bOwn"><span class="di" style="--bc:#ff7a59">${ic('store')}</span><b>Run it yourself</b><small>${L.fmt(S, L.ownSetupCost(S, i))}</small></button></div>
      <p><button class="ghost" id="bBack">${ic('home')} Make it a home again · ${L.fmt(S, L.uncovertCost(S, i))} · ${L.UNCONVERT_DAYS} d</button></p>`;
    }
  }
  mount(el, h); bindTrs(el);
  el.querySelector('#shX').onclick = shClose;
  const again = () => aptSheet(i); const q = s => el.querySelector(s); const p = L.bizOwner(S, u);
  el.querySelectorAll('[data-act]').forEach(x => x.onclick = () => runAction(S, p, x.dataset.act, again));
  el.querySelectorAll('[data-nb]').forEach(x => x.onclick = () => openApt(+x.dataset.nb));
  el.querySelectorAll('[data-bup2]').forEach(x => x.onclick = () => { const k = x.dataset.bup2; const st = L.bizUpState(S, i, k); if (st.done) return toast(L.BIZ_UP[k].name + ' is already done'); if (!st.ok) return toast(st.why || 'Not possible right now'); const d = L.BIZ_UP[k];
    modal(`<div class="evh" style="--c:var(--acc)"><span class="evi">${ic(d.icon)}</span></div><h2>${d.name}</h2><div class="kv">${tile('coins', L.fmt(S, st.cost), 'Paid from savings')}${tile('clock', d.days + ' days', 'Work time')}${tile(d.quiet ? 'vol' : d.sales ? 'chart' : 'heart', d.quiet ? '−50%' : d.sales ? '+' + d.sales + '%' : '+' + d.health, d.quiet ? 'Noise' : d.sales ? 'Sales' + (d.summer ? ' (summer ×2)' : '') : 'Health')}</div><div class="ch"><button class="pri" id="uGo">Start the work</button><button class="ghost" id="uNo">Not now</button></div>`, m => { m.querySelector('#uNo').onclick = closeModal; m.querySelector('#uGo').onclick = () => { const e = L.startBizUp(S, i, k); closeModal(); if (e) toast(e); else { toast('Builders booked'); snd('coin'); } again(); }; }); });
  if (b && b.mine) ownBind(S, i, el, again);
  if (q('#bOwn')) q('#bOwn').onclick = () => ownStartFlow(S, i, null, again);
  if (q('#bAd')) q('#bAd').onclick = () => { const e = L.advertiseSpace(S, i); if (e) toast(e); else { snd('coin'); toast('Advert posted'); } again(); };
  if (q('#bCancel')) q('#bCancel').onclick = () => { L.cancelPitches(S, i); again(); };
  el.querySelectorAll('[data-pp]').forEach(x => x.onclick = () => { app.openPitch = app.openPitch === x.dataset.pp ? null : x.dataset.pp; again(); });
  el.querySelectorAll('[data-pacc]').forEach(x => x.onclick = () => { const pi = L.pitchOf(S, i, x.dataset.pacc); ask(`Rent to ${pi.name}?`, `${L.fmt(S, pi.rent)} a month plus ${Math.round(pi.share * 100)}% of sales.`, ['Sign', 'Cancel'], c => { closeModal(); if (c === 0) { const e = L.acceptPitch(S, i, pi.id); if (e) toast(e); else { snd('coin'); app.openPitch = null; } } again(); pump(); }); });
  el.querySelectorAll('[data-prej]').forEach(x => x.onclick = () => { L.rejectPitch(S, i, x.dataset.prej); app.openPitch = null; again(); });
  el.querySelectorAll('[data-pask]').forEach(x => x.onclick = () => { const ks = Object.keys(L.PITCH_Q); ask('Ask one question', '', ks.map(k => L.PITCH_Q[k].q).concat('Cancel'), c => { if (c < ks.length) { L.askPitch(S, i, x.dataset.pask, ks[c]); } closeModal(); again(); }); });
  el.querySelectorAll('[data-pctr]').forEach(x => x.onclick = () => { const ks = ['rent10', 'rent20', 'share']; ask('Counter offer', '', ['10% more rent', '20% more rent', '2% more of sales', 'Cancel'], c => { if (c < 3) { const r = L.counterPitch(S, i, x.dataset.pctr, ks[c]); if (r) { if (r.gone) app.openPitch = null; result(r.text); } else closeModal(); } else closeModal(); again(); }); });
  if (q('#bBack')) q('#bBack').onclick = () => ask('Make it a home again?', `${L.fmt(S, L.uncovertCost(S, i))} · ${L.UNCONVERT_DAYS} days`, ['Start the work', 'Cancel'], c => { closeModal(); if (c === 0) { const e = L.startUnconvert(S, i); if (e) toast(e); else snd('coin'); } again(); });
  if (q('#bEvict')) q('#bEvict').onclick = () => ask('Ask them to leave?', `${p.first} packs up ${L.bizName(b)} within 30 days. They won't be happy, and your reputation takes a small hit.`, ['Ask them to leave', 'Cancel'], c => { if (c === 0) { L.bizEvict(S, i); result(`${p.first} will move out by ${L.dateStr(b.leaving)}.`); } else closeModal(); again(); });
  const sig = () => JSON.stringify([!!u.bizConv, b && b.owner, b && b.mine && [b.mine.staff, b.mine.special, b.mine.hist.length, Math.round((b.mine.tired || 0) / 10), b.mine.cands && b.mine.cands.length], b && b.t, b && b.ad && b.ad.pitches.map(x => x.id + (x.answer || '')), b && b.ad && b.ad.arrivals.length, b && Math.round(b.h / 5), b && b.upW, p && p.happy, p && p.known.length]);
  const s0 = sig(); app.sheetLive = () => { if (sig() !== s0 && !modalOpen()) again(); };
}
// ---------- your own business ----------
function bizTrs(T, full) { return `<div class="btrs">${T.traits.map(k => { const d = L.BIZ_TRAITS[k]; return `<span class="btr ${d.bad ? 'bad' : ''}" data-btr="${k}">${ic(d.icon, 'in')} ${d.n}${full ? `<small>${esc(d.d)}</small>` : ''}</span>`; }).join('')}</div>`; }
// a little speech bubble next to a trait icon: its name and what it does
function trBubble(x, k, own) {
  const old = document.querySelector('.trbub'); if (old) { const same = old.dataset.k === k && old._at === x; old.remove(); if (same) return; }
  const d = own || L.BIZ_TRAITS[k]; const bb = document.createElement('div'); bb.className = 'trbub' + (d.bad ? ' bad' : ''); bb.dataset.k = k; bb._at = x;
  bb.innerHTML = `<b>${ic(d.icon, 'in')} ${d.n}</b><span>${esc(d.d)}</span>`; document.body.appendChild(bb);
  const r = x.getBoundingClientRect(); const w = Math.min(260, innerWidth - 16); bb.style.width = w + 'px';
  const left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)); bb.style.left = left + 'px'; bb.style.setProperty('--ax', (r.left + r.width / 2 - left) + 'px');
  const h = bb.offsetHeight; const up = r.top - h - 10 > 8; bb.style.top = (up ? r.top - h - 10 : r.bottom + 10) + 'px'; bb.classList.add(up ? 'up' : 'down');
  const off = e => { if (e.target.closest && e.target.closest('[data-btr],[data-lk]')) return; bb.remove(); document.removeEventListener('pointerdown', off, true); };
  setTimeout(() => document.addEventListener('pointerdown', off, true), 0); setTimeout(() => bb.remove(), 6000);
}
function bindTrs(el) { el.querySelectorAll('[data-btr]').forEach(x => x.onclick = e => { e.stopPropagation(); e.preventDefault(); trBubble(x, x.dataset.btr); }); }
function logoHtml(lg, sz) { return `<span class="olg ${lg.shape}" style="--c1:${lg.c1};--c2:${lg.c2};--sz:${sz || 40}px"><i>${ic(lg.icon)}</i></span>`; }
function stars(n) { return `<span class="stars">${[0, 1, 2, 3, 4].map(k => `<b class="sx${k < n ? ' on' : ''}">★</b>`).join('')}</span>`; }
const skillStars = q => Math.max(1, Math.min(5, Math.round(((q.skill || 0) + 6) / 4) + 1));
// start (or, with ed, restyle) your own business: type, kind, name and logo
function ownStartFlow(S, i, ed, done) {
  const b = S.building.units[i].biz; const keys = L.bizKeys();
  const st = ed ? { v: L.bizDef(b).key, name: b.name, logo: Object.assign({}, b.mine.logo) } : (() => { const v = keys.find(k => L.bizUnlockedV(S, k)) || 'cafe'; const D = L.BIZD[v]; return { v, name: '', logo: { icon: D.icon, shape: 'round', c1: D.col, c2: '#ffffff' } }; })();
  let page = ed ? 'look' : 'pick';
  const draw = () => {
    const T = L.bizDef(st.v); const LG = L.LOGO; const cost = L.ownSetupCost(S, i, st.v);
    if (page === 'pick') {
      modal(`<h2>${ic('store', 'in')} Run it yourself</h2><div class="blist">${keys.map(k => { const D = L.bizDef(k); const ok = L.bizUnlockedV(S, k); return `<button ${ok ? `data-ok="${k}"` : `data-lk="b${k}"`} class="${st.v === k ? 'on' : ''} ${ok ? '' : 'lockd'}"><span class="di" style="--bc:${ok ? D.col : '#a8a0b8'}">${ic(ok ? D.icon : 'lock')}</span><span class="grow"><b>${D.name}</b><span class="btri">${ok ? D.traits.map(t => `<i class="${L.BIZ_TRAITS[t].bad ? 'bad' : ''}" data-btr="${t}">${ic(L.BIZ_TRAITS[t].icon)}</i>`).join('') : `${ic('star', 'in')} Level ${D.lv}`}</span></span>${ok ? `<small>${L.fmt(S, L.ownSetupCost(S, i, k))}</small>` : ''}</button>`; }).join('')}</div>
        <div class="ch"><button class="ghost" id="oNo">Cancel</button></div>`, m => {
        bindTrs(m); tour('biz_pick'); m.querySelectorAll('[data-lk]').forEach(x => x.onclick = () => { const D = L.bizDef(x.dataset.lk.slice(1)); trBubble(x, x.dataset.lk, { icon: 'lock', n: D.name, d: `Unlocks at level ${D.lv}.` }); }); m.querySelector('.blist').addEventListener('scroll', () => { const o = document.querySelector('.trbub'); if (o) o.remove(); });
        m.querySelectorAll('[data-ok]').forEach(x => x.onclick = () => { const old = L.BIZD[st.v]; st.v = x.dataset.ok; const D = L.BIZD[st.v]; if (st.logo.icon === old.icon) st.logo.icon = D.icon; if (st.logo.c1 === old.col) st.logo.c1 = D.col; page = 'look'; draw(); });
        m.querySelector('#oNo').onclick = () => { closeModal(); done && done(); };
      });
      return;
    }
    modal(`<div class="osign">${logoHtml(st.logo, 52)}<b id="oNm">${esc(st.name || T.name)}</b></div>
      ${ed ? '' : `<button class="bpick" id="oBack"><span class="di" style="--bc:${T.col}">${ic(T.icon)}</span><b class="grow">${T.name}</b>${ic('back', 'fwd')}</button>${bizTrs(T, true)}`}
      <div class="lbl">${ic('edit', 'in')} Name</div><input id="oName" class="tin" maxlength="24" placeholder="${esc(T.name)}" value="${esc(st.name)}">
      <div class="lbl">${ic('sparkle', 'in')} Logo</div>
      <div class="oicons">${Array.from(new Set([T.icon].concat(LG.icons))).slice(0, 12).map(k => `<button data-oi="${k}" class="${st.logo.icon === k ? 'on' : ''}">${ic(k)}</button>`).join('')}</div>
      <div class="segc" style="margin-top:8px">${LG.shapes.map(k => `<button data-osh="${k}" class="${st.logo.shape === k ? 'on' : ''}"><span class="olg ${k}" style="--c1:currentColor;--c2:#fff;--sz:20px"></span></button>`).join('')}</div>
      <div class="ocols">${LG.cols.map(c => `<button data-oc1="${c}" class="${st.logo.c1 === c ? 'on' : ''}" style="background:${c}"></button>`).join('')}</div>
      <div class="ocols">${LG.cols.map(c => `<button data-oc2="${c}" class="${st.logo.c2 === c ? 'on' : ''}" style="--c:${c}">${ic(st.logo.icon)}</button>`).join('')}</div>
      ${ed ? '' : `<div class="kv">${tile('coins', L.fmt(S, cost), 'Fit-out')}${tile('bank', L.fmt(S, L.ownRun(S, i)) + '/mo', 'Running costs')}</div>`}
      <div class="ch"><button class="pri" id="oGo" ${!ed && S.cash < cost ? 'disabled' : ''}>${ed ? `${ic('check')} Save` : `${ic('store')} Open · ${L.fmt(S, cost)}`}</button><button class="ghost" id="oNo">Cancel</button></div>`, m => {
      bindTrs(m);
      const nm = m.querySelector('#oName'); nm.oninput = () => { st.name = nm.value; m.querySelector('#oNm').textContent = st.name || T.name; };
      if (m.querySelector('#oBack')) m.querySelector('#oBack').onclick = () => { page = 'pick'; draw(); };
      m.querySelectorAll('[data-oi]').forEach(x => x.onclick = () => { st.logo.icon = x.dataset.oi; draw(); });
      m.querySelectorAll('[data-osh]').forEach(x => x.onclick = () => { st.logo.shape = x.dataset.osh; draw(); });
      m.querySelectorAll('[data-oc1]').forEach(x => x.onclick = () => { st.logo.c1 = x.dataset.oc1; draw(); });
      m.querySelectorAll('[data-oc2]').forEach(x => x.onclick = () => { st.logo.c2 = x.dataset.oc2; draw(); });
      m.querySelector('#oNo').onclick = () => { closeModal(); done && done(); };
      m.querySelector('#oGo').onclick = () => {
        if (ed) { b.name = (st.name || '').trim().slice(0, 24) || T.name; b.mine.logo = st.logo; closeModal(); done && done(); return; }
        const e = L.ownStart(S, i, st); closeModal(); if (e) toast(e); else { snd('coin'); tour('biz_own'); } done && done(); pump();
      };
    });
  };
  draw();
}
function ownHtml(S, i) {
  const b = S.building.units[i].biz; const m = b.mine; const f = L.ownForecast(S, i); const q = L.ownStaff(S, b); const o = L.bizHours(b);
  const seg = (k, lab, icon) => `<div class="oset"><span>${ic(icon, 'in')} ${lab}</span><div class="segc" data-os="${k}">${L.OWN_SET[k].map((x, v) => `<button data-v="${v}" class="${m[k] === v ? 'on' : ''} ${k === 'hours' && v === 2 && !q ? 'cool' : ''}">${x.n}</button>`).join('')}</div></div>`;
  const sp = m.special && m.special.until > S.day ? m.special : null;
  L.ownEnsure(S, b); const lv = L.fameLv(b); const rt = L.ownRating(b); const q2 = L.ownStaff2(S, b);
  return `<button class="osign tap" id="oEdit">${logoHtml(m.logo, 44)}<b>${esc(b.name)}</b>${ic('edit', 'in')}</button>
    <button class="ofame" id="oFame"><span class="flv">${ic('star')}<b>${lv}</b></span><span class="grow"><b>${L.FAME[lv - 1].n}</b><span class="hbar"><i style="width:${Math.round(L.fameProg(b) * 100)}%;background:#ffb020"></i></span></span><span class="orate">${stars(Math.round(rt))}<small>${rt.toFixed(1)}</small></span></button>
    <div class="bizc"><span class="di" style="--bc:${L.bizDef(b).col}">${ic(L.bizDef(b).icon)}</span><span class="grow"><b>${b.h >= 70 ? 'Booming' : b.h >= 50 ? 'Doing fine' : b.h >= 35 ? 'Slow' : 'Struggling'}</b>${hbar(b.h)}</span><b class="dp">${Math.round(b.h)}</b></div>${bizTrs(L.bizDef(b))}
    <div class="lbl">${ic('coins', 'in')} Month</div>
    <div class="omoney"><span>${ic('chart', 'in')}<b class="good">+${L.fmt(S, f.t)}</b><small>Takings</small></span><span>${ic('bag', 'in')}<b>−${L.fmt(S, f.g)}</b><small>Stock</small></span><span>${ic('people', 'in')}<b>−${L.fmt(S, f.w)}</b><small>Wages</small></span><span>${ic('bank', 'in')}<b>−${L.fmt(S, f.r)}</b><small>Running</small></span><span class="tot">${ic('coins', 'in')}<b class="${f.p >= 0 ? 'good' : 'bad'}">${f.p >= 0 ? '+' : '−'}${L.fmt(S, Math.abs(f.p))}</b><small>Profit</small></span></div>
    ${m.hist.length ? `<div class="ohist">${m.hist.slice(-6).map(x => { const mx = Math.max(1, ...m.hist.slice(-6).map(z => Math.abs(z.p))); return `<i class="${x.p >= 0 ? 'up' : 'dn'}" style="height:${Math.max(6, Math.round(Math.abs(x.p) / mx * 40))}px" title="${L.fmt(S, x.p)}"></i>`; }).join('')}</div>` : ''}
    <div class="lbl">${ic('book', 'in')} Menu${m.trend ? ` <span class="small">· ${ic('sparkle', 'in')} ${esc(L.menuOf(b)[m.trend.k].n)}</span>` : ''}</div>
    <div class="omenu">${m.menu.map((k, n) => menuCard(S, b, L.menuOf(b)[k], `data-ms="${n}"`)).join('')}</div>
    <div class="lbl">${ic('people', 'in')} Behind the counter</div>
    ${q ? `${staffRow(S, b, q)}
      <div class="row"><button class="ghost grow" id="oHire">${ic('people')} Replace</button><button class="ghost grow bad" id="oFire">${ic('x')} Let go</button></div>
      ${q2 ? `${staffRow(S, b, q2)}<div class="row"><button class="ghost grow" id="oHire2">${ic('people')} Replace</button><button class="ghost grow bad" id="oFire2">${ic('x')} Let go</button></div>` : lv >= 3 ? `<button class="ghost" id="oHire2" style="width:100%">${ic('plus')} ${ic('people')}</button>` : `<button class="ghost cool" data-lk="staff2" style="width:100%">${ic('lock')} ${ic('people')} ${L.FAME[2].n}</button>`}`
    : `<div class="who">${pt(S.landlord.avatar, 3)}<div class="grow"><b>You</b><br><span class="small mute">${ic('bolt', 'in')} Tired</span><span class="hbar"><i style="width:${Math.min(100, Math.round(m.tired || 0))}%;background:${(m.tired || 0) > 50 ? 'var(--bad)' : '#e8a010'}"></i></span></div></div>
      <button class="pri" id="oHire" style="width:100%">${ic('people')} Hire staff</button>`}
    <div class="lbl">${ic('wrench', 'in')} Run it</div>
    ${seg('price', 'Prices', 'coins')}${seg('hours', `Hours <small class="mute">${o[0]}–${o[1] % 24}</small>`, 'clock')}${seg('stock', 'Stock', 'bag')}
    <label class="disc">${ic('heart', 'in')} <span class="grow">Tenant discount</span><input type="checkbox" id="oDisc" ${m.disc ? 'checked' : ''}></label>
    <div class="lbl">${ic('sparkle', 'in')} Specials${sp ? ` <span class="small">· ${esc(L.ownSpecialName(b, sp.k))} · ${sp.until - S.day} d</span>` : ''}</div>
    <div class="acts">${Object.keys(L.OWN_SPECIAL).map(k => { const D = L.OWN_SPECIAL[k]; return `<button data-osp="${k}" class="${sp ? 'cool' : ''} ${sp && sp.k === k ? 'on' : ''}">${ic(D.icon)}${esc(L.ownSpecialName(b, k))}<small>${L.fmt(S, L.ownSpecialCost(S, i, k))}</small></button>`; }).join('')}</div>
    <div class="lbl">${ic('wrench', 'in')} Upgrades${b.upW ? ` <span class="small">· ${esc(L.BIZ_UP[b.upW.k].name)} ready ${L.dateStr(b.upW.until)}</span>` : ''}</div><div class="ups">${L.bizUps(b).map(k => upBtn(L.BIZ_UP[k], L.bizUpState(S, i, k), L.bizUpCost(S, k, i), `data-bup2="${k}"`)).join('')}</div>
    <div class="row" style="margin-top:14px"><button class="ghost grow" id="oSell">${ic('coins')} Sell</button><button class="ghost grow bad" id="oClose">${ic('door')} Close</button></div>`;
}
function ownBind(S, i, el, again) {
  const b = S.building.units[i].biz; const m = b.mine; const q = s => el.querySelector(s);
  q('#oEdit').onclick = () => ownStartFlow(S, i, true, again);
  el.querySelectorAll('[data-os]').forEach(g => g.querySelectorAll('[data-v]').forEach(x => x.onclick = () => { const e = L.ownSet(S, i, g.dataset.os, +x.dataset.v); if (e) toast(e); again(); }));
  q('#oDisc').onchange = () => { L.ownSet(S, i, 'disc', q('#oDisc').checked); again(); };
  el.querySelectorAll('[data-osp]').forEach(x => x.onclick = () => { const k = x.dataset.osp; const D = L.OWN_SPECIAL[k]; const c = L.ownSpecialCost(S, i, k);
    ask(L.ownSpecialName(b, k), `${L.fmt(S, c)} · ${D.days} days`, ['Go', 'Cancel'], c2 => { closeModal(); if (c2 === 0) { const e = L.ownSpecial(S, i, k); if (e) toast(e); else snd('coin'); } again(); }, { icon: D.icon, color: '#ffb347' }); });
  q('#oHire').onclick = () => hireFlow(S, i, again);
  if (q('#oHire2')) q('#oHire2').onclick = () => hireFlow(S, i, again, 2);
  if (q('#oFire2')) q('#oFire2').onclick = () => { const p = L.ownStaff2(S, b); ask(`Let ${p.first} go?`, '', [`Let ${p.first} go`, 'Cancel'], c => { closeModal(); if (c === 0) L.ownFire(S, i, false, 2); again(); }); };
  q('#oFame').onclick = () => reviewsPop(S, i);
  el.querySelectorAll('[data-lk="staff2"]').forEach(x => x.onclick = () => trBubble(x, 'lk_staff2', { icon: 'lock', n: L.FAME[2].n, d: `Make ${b.name} ${L.FAME[2].n} to hire a second member of staff.` }));
  el.querySelectorAll('[data-ms]').forEach(x => x.onclick = () => menuPick(S, i, +x.dataset.ms, again));
  if (q('#oFire')) q('#oFire').onclick = () => { const p = L.ownStaff(S, b); ask(`Let ${p.first} go?`, '', [`Let ${p.first} go`, 'Cancel'], c => { closeModal(); if (c === 0) L.ownFire(S, i); again(); }); };
  q('#oSell').onclick = () => { const amt = L.ownOffer(S, i); ask(`Sell ${b.name}?`, `${L.fmt(S, amt)}. The buyer rents the space from you on a 2-year lease.`, [`Sell · ${L.fmt(S, amt)}`, 'Keep it'], c => { closeModal(); if (c === 0) { const e = L.ownSell(S, i); if (e) toast(e); else { snd('coin'); toast(`${b.name} sold`); } } again(); pump(); }, { icon: 'coins', color: '#2fcf8f' }); };
  q('#oClose').onclick = () => ask(`Close ${b.name}?`, '', ['Close it', 'Cancel'], c => { closeModal(); if (c === 0) L.ownClose(S, i); again(); }, { icon: 'door', color: '#ff6a80' });
}
function hireFlow(S, i, again, slot) {
  const cs = L.ownCands(S, i);
  modal(`<div class="evh" style="--c:var(--sky)"><span class="evi">${ic('people')}</span></div><h2>Hire staff</h2>
    <div class="list">${cs.map(q => `<div class="li col"><div class="who">${pt(q.avatar, 3)}<div class="grow"><b>${esc(q.first)} ${esc(q.last)}</b>, ${q.age}<br>${stars(skillStars(q))}<br><span class="small">${traitChips(q)}</span></div><b>${L.fmt(S, q.wage)}<small class="mute">/mo</small></b></div><button class="pri" data-hire="${q.id}" style="width:100%">${ic('check')} Hire</button></div>`).join('')}</div>
    <div class="ch"><button class="ghost" id="hNo">Not now</button></div>`, m => {
    m.querySelector('#hNo').onclick = () => { closeModal(); again(); };
    m.querySelectorAll('[data-hire]').forEach(x => x.onclick = () => { const e = L.ownHire(S, i, x.dataset.hire, slot); closeModal(); if (e) toast(e); else { snd('coin'); toast(`${L.person(S, x.dataset.hire).first} starts tomorrow`); } again(); });
  });
}
function staffRow(S, b, q) {
  const lv = L.staffLv(q); const pr = lv >= 5 ? 100 : Math.round((q.sxp || 0) / L.staffNeed(q) * 100);
  return `<div class="who">${pt(q.avatar, 3)}<div class="grow"><b>${esc(q.first)} ${esc(q.last)}</b> ${stars(skillStars(q))}<br><span class="slv">${ic('star', 'in')}${lv}</span><span class="hbar sxp"><i style="width:${pr}%;background:#7a5af0"></i></span> <span class="small mute">${L.fmt(S, L.ownWage1(S, b, q))}/mo</span><br><span class="small">${(q.perks || []).map(k => `<span class="chip perk">${ic(L.PERKS[k].icon, 'in')} ${L.PERKS[k].n}</span>`).join('')}${traitChips(q)}</span></div><div class="mood">${face(q.happy, 32)}</div></div>`;
}
function menuCard(S, b, it, attr, locked) {
  const k = L.menuItemK(S, b, it) - 1; const se = L.menuSeason(S, it); const tr = b.mine.trend && b.mine.trend.k === it.k;
  return `<button class="mcard ${locked ? 'lock' : ''} ${tr ? 'trend' : ''}" ${attr}><span class="di" style="--bc:${locked ? '#a8a0b8' : it.col}">${ic(locked ? 'lock' : it.icon)}</span><b>${esc(it.n)}</b><small>${locked ? esc(L.FAME[it.lv - 1].n) : `<span class="${k >= 0 ? 'good' : 'bad'}">${k >= 0 ? '+' : '−'}${Math.abs(Math.round(k * 100))}%</span> ${'♥'.repeat(it.f)}`}</small>${tr ? `<i class="mt">${ic('sparkle')}</i>` : ''}${it.s ? `<i class="ms ${se > 0 ? 'on' : ''}">${ic({ summer: 'sun', winter: 'snow', spring: 'flower', autumn: 'leaf' }[it.s])}</i>` : ''}</button>`;
}
function menuPick(S, i, slot, again) {
  const b = S.building.units[i].biz; const m = b.mine; const lv = L.fameLv(b);
  modal(`<h2>${ic('book', 'in')} Menu</h2><div class="omenu pick">${L.menuOf(b).map(it => menuCard(S, b, it, it.lv > lv ? `data-lk="m${it.k}"` : `data-mk="${it.k}"`, it.lv > lv).replace('class="mcard', `class="mcard ${m.menu.includes(it.k) ? 'on' : ''}`)).join('')}</div><div class="ch"><button class="ghost" id="mkNo">Cancel</button></div>`, x => {
    x.querySelector('#mkNo').onclick = () => { closeModal(); again(); };
    x.querySelectorAll('[data-lk]').forEach(y => y.onclick = () => { const it = L.menuOf(b)[+y.dataset.lk.slice(1)]; trBubble(y, y.dataset.lk, { icon: 'lock', n: it.n, d: `Unlocks when ${b.name} is ${L.FAME[it.lv - 1].n}.` }); });
    x.querySelectorAll('[data-mk]').forEach(y => y.onclick = () => { const e = L.menuSet(S, i, slot, +y.dataset.mk); closeModal(); if (e) toast(e); else snd('tap'); again(); });
  });
}
function reviewsPop(S, i) {
  const b = S.building.units[i].biz; const m = b.mine; const lv = L.fameLv(b); const rt = L.ownRating(b);
  modal(`<div class="evh" style="--c:#ffb020"><span class="evi">${ic('star')}</span></div><h2>${esc(b.name)}</h2>
    <div class="fladder">${L.FAME.map((F, n) => `<span class="${n < lv ? 'on' : ''}"><i>${ic(n < lv ? 'star' : 'lock')}</i><small>${esc(F.n)}</small></span>`).join('')}</div>
    <div class="orate big">${stars(Math.round(rt))}<b>${rt.toFixed(1)}</b></div>
    <div class="revs">${m.revs.slice().reverse().map(r => `<div class="rev"><i data-av="${m.revs.indexOf(r)}"></i><div class="grow"><b>${esc(r.n)}</b> ${stars(r.s)}<br><span class="small">${esc(r.t)}</span></div></div>`).join('') || `<p class="empty-note">${ic('star')}</p>`}</div>
    <div class="ch"><button class="pri" id="mx">OK</button></div>`, x => {
    x.querySelectorAll('[data-av]').forEach(z => { const r = m.revs[+z.dataset.av]; if (r && r.av) z.replaceWith(portrait(r.av, 3)); });
    x.querySelector('#mx').onclick = closeModal;
  });
}
// ---------- rush hour: serve the queue before they lose patience ----------
function rushFlow(S, i) {
  const b = S.building.units[i].biz; if (!b || !b.mine) return; const cfg = L.rushSetup(S, i);
  const st = { t: cfg.t, q: [], served: 0, missed: 0, tips: 0, combo: 0, next: .3, help: 4, run: false, done: false };
  const av = () => L.makePerson(S.country, {}).avatar;
  modal(`<div class="rush"><div class="rtop"><span>${ic('clock', 'in')}<b id="rT">${cfg.t}</b></span><span>${ic('check', 'in')}<b id="rS">0</b></span><span>${ic('coins', 'in')}<b id="rC">${L.fmt(S, 0)}</b></span></div>
    <div class="rq" id="rQ"></div>
    <div class="rbtns">${cfg.items.map(it => `<button data-ri="${it.k}"><span class="di" style="--bc:${it.col}">${ic(it.icon)}</span><b>${esc(it.n)}</b></button>`).join('')}</div>
    <div class="ch" id="rCh"><button class="pri" id="rGo">${ic('play')} ${ic('bell')}</button><button class="ghost" id="rNo">Not now</button></div></div>`, box => {
    const Q = box.querySelector('#rQ');
    const draw = () => { box.querySelector('#rT').textContent = Math.max(0, Math.ceil(st.t)); box.querySelector('#rS').textContent = st.served; box.querySelector('#rC').textContent = L.fmt(S, st.served * cfg.net + st.tips); };
    const add = () => { if (st.q.length >= 4) return; const it = cfg.trend != null && cfg.items.some(x => x.k === cfg.trend) && Math.random() < .4 ? cfg.items.find(x => x.k === cfg.trend) : cfg.items[Math.floor(Math.random() * cfg.items.length)];
      const el = document.createElement('div'); el.className = 'rcu in'; el.innerHTML = `<span class="rbub" style="--bc:${it.col}">${ic(it.icon)}<small>${esc(it.n)}</small></span><span class="rpat"><i></i></span>`; el.prepend(portrait(av(), 3)); Q.appendChild(el);
      st.q.push({ it, left: cfg.pat, el }); };
    const drop = (c, ok) => { st.q = st.q.filter(x => x !== c); c.el.classList.add(ok ? 'ok' : 'gone'); setTimeout(() => c.el.remove(), 350); };
    const serve = c => { drop(c, true); st.served++; st.combo++; if (st.combo >= 3) { const tp = Math.max(1, Math.round(cfg.net * .3)); st.tips += tp; } snd('coin'); draw(); };
    box.querySelectorAll('[data-ri]').forEach(x => x.onclick = () => { if (!st.run) return; const k = +x.dataset.ri; const c = st.q.filter(z => z.it.k === k).sort((a, z) => a.left - z.left)[0];
      if (c) serve(c); else { st.combo = 0; x.classList.remove('no'); void x.offsetWidth; x.classList.add('no'); } });
    const finish = () => { if (st.done) return; st.done = true; st.run = false; const r = L.rushEnd(S, i, { served: st.served, missed: st.missed, tips: st.tips });
      modal(`<div class="evh" style="--c:#ffb020"><span class="evi">${ic('bell')}</span></div><h2>${esc(b.name)}</h2>
        <div class="omoney" style="grid-template-columns:repeat(3,1fr)"><span>${ic('check', 'in')}<b class="good">${st.served}</b></span><span>${ic('x', 'in')}<b class="${st.missed ? 'bad' : ''}">${st.missed}</b></span><span class="tot">${ic('coins', 'in')}<b class="good">+${L.fmt(S, r.cash)}</b></span></div>
        <div class="orate big">${stars(r.stars)}</div><div class="ch"><button class="pri" id="mx">OK</button></div>`, y => y.querySelector('#mx').onclick = () => { closeModal(); saveGame(); pump(); }); };
    let last = 0;
    const loop = now => { if (!st.run || !document.body.contains(Q)) return; const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
      st.t -= dt; st.next -= dt; st.help -= dt;
      if (st.t > 0 && st.next <= 0) { add(); st.next = cfg.every * (.8 + Math.random() * .4); }
      if (cfg.help && st.help <= 0 && st.q.length) { st.help = 4; serve(st.q.slice().sort((a, z) => a.left - z.left)[0]); }
      st.q.slice().forEach(c => { c.left -= dt; c.el.querySelector('.rpat i').style.width = Math.max(0, c.left / cfg.pat * 100) + '%'; if (c.left <= 0) { drop(c, false); st.missed++; st.combo = 0; } });
      draw(); if (st.t <= 0 && !st.q.length) return finish(); if (st.t <= -6) return finish(); requestAnimationFrame(loop); };
    box.querySelector('#rGo').onclick = () => { box.querySelector('#rCh').remove(); st.run = true; add(); requestAnimationFrame(loop); };
    box.querySelector('#rNo').onclick = () => closeModal();
    tour('biz_rush');
  });
}
function qaHtml(a) { if (!a.asked) return ''; if (!a.answer) return '<p class="mute small">You asked a question — the answer arrives tomorrow.</p>'; return `<div class="note small"><b>You:</b> ${esc(a.answer.q)}<br><b>Them:</b> ${esc(a.answer.a)}</div>`; }
function rejectFlow(S, i, id, done) {
  const q = L.person(S, id);
  ask('Turn down ' + q.first + '?', 'A kind reply keeps them from feeling offended if they apply again later.', ['Send a polite no', 'Just ignore them', 'Cancel'], c => { if (c < 2) L.rejectApplicant(S, i, id, c === 0); closeModal(); done(); });
}
function askFlow(S, i, id, done) {
  const keys = Object.keys(L.QUESTIONS); const q = L.person(S, id);
  ask('Ask ' + q.first + ' a question', 'You can ask one question. The answer comes by mail tomorrow.', keys.map(k => L.QUESTIONS[k].q).concat('Cancel'), c => { if (c < keys.length) { L.askQuestion(S, i, id, keys[c]); toast('Question sent.'); } closeModal(); done(); });
}
const PLURAL = { quiet: 'Quiet types', night_owl: 'Night owls', early_bird: 'Early birds', party: 'Party animals', social: 'Social butterflies', dog: 'Dog owners', cat: 'Cat owners', neat: 'Neat freaks', messy: 'Messy people', smoker: 'Smokers', allergic: 'Allergic people', green: 'Plant lovers', complainer: 'Complainers', night_shift: 'Night-shift workers', loud_music: 'Loud music', gossip: 'Gossips', easygoing: 'Easygoing people', handy: 'Handy people' };
function plural(x, like) { return x === '*' ? (like ? 'Everyone' : 'Almost everyone') : x === 'NOISY' ? 'Noise' : PLURAL[x] || L.TRAITS[x].name; }
function runAction(S, p, k, done) {
  if (!L.actionReady(S, p, k)) { const d = p.cd[k] - S.day; toast(`${L.ACTIONS[k].label}: ready again in ${d} day${d === 1 ? '' : 's'}`); return; }
  const go = arg => { const r = L.doAction(S, p, k, arg); modal(`<div class="evh" style="--c:var(--sky)"><span class="evi">${ic({ chat: 'q', gift: 'heart', remind: 'mail', discount: 'coins' }[k])}</span></div>${r.hint ? '<p class="mute small">A hint about their personality:</p>' : ''}<p class="big">${esc(r.text)}</p><div class="ch"><button class="pri" id="mx">OK</button></div>`, bx => bx.querySelector('#mx').onclick = () => { closeModal(); done && done(); }); }; if (k === 'discount') ask('Offer a discount', `Lower ${p.first}'s rent for 3 months. A good way to keep a tenant you like.`, ['5% off for 3 months', '10% off for 3 months', 'Cancel'], c => { if (c < 2) go(c ? 10 : 5); else closeModal(); }, { icon: 'coins', color: '#ffb347' }); else go();
}
// ---------- signing a lease: length, notice period and house-rule clauses ----------
function signLease(S, ui, q, done) {
  const st = { lease: L.leaseWish(q), notice: L.contract(S).notice, clauses: L.rules(S) };
  const u = S.building.units[ui];
  const clash = r => L.RULES[r].clash.filter(t => q.known.includes(t) && q.traits.includes(t)).map(t => L.TRAITS[t].name.toLowerCase());
  const draw = () => {
    if (st.lease < 12) st.notice = 1;
    const rows = Object.keys(L.RULES).map(r => { const d = L.RULES[r]; const v = st.clauses[r]; const strict = (d.strict[v] || 0) > 0; const c = strict ? clash(r) : [];
      return `<div class="rule"><div class="rh">${ic(d.icon, 'in')} <b>${d.name}</b></div><div class="segc" data-cl="${r}">${d.opts.map(([k, lab]) => `<button data-v="${k}" class="${v === k ? 'on' : ''}">${lab}</button>`).join('')}</div><div class="pc"><span class="good">${ic('check', 'in')} ${esc(d.pro[v])}</span><span class="bad">${ic('x', 'in')} ${esc(d.con[v])}</span>${c.length ? `<span class="warn">${ic('bolt', 'in')} ${esc(q.first)} is ${esc(c.join(' and '))} — likely to break this</span>` : ''}</div></div>`; }).join('');
    modal(`<div class="who">${pt(q.avatar, 4)}<div><b class="px big">${esc(q.first)} ${esc(q.last)}</b><br><span class="mute">Lease · apartment ${ui + 1} · ${L.fmt(S, u.setRent)}/month</span>${(ap => ap && ap.co ? `<br><span class="small acc">${ic('people', 'in')} Shares with ${esc(L.person(S, ap.co).first)} · rent split in two</span>` : '')(u.notice && u.notice.apps.find(a => a.id === q.id))}</div></div>
      <div class="lbl">${ic('cal', 'in')} Length</div><div class="segc" id="sLease">${L.LEASES.map(m => `<button data-v="${m}" class="${st.lease === m ? 'on' : ''}">${m} mo${m === L.leaseWish(q) ? ' ♥' : ''}</button>`).join('')}</div>
      <div class="lbl">${ic('mail', 'in')} Notice period</div><div class="segc" id="sNotice"><button data-v="1" class="${st.notice === 1 ? 'on' : ''}">1 month</button><button data-v="3" class="${st.notice === 3 ? 'on' : ''}" ${st.lease < 12 ? 'disabled' : ''}>3 months</button></div>
      <p class="small mute" style="margin:4px 0 0">${st.notice === 3 ? 'Tenants feel more secure and leave less on impulse, but your notice to them also takes 3 months.' : st.lease < 12 ? '6-month leases always have one month\'s notice.' : 'Either of you can end the lease with one month\'s notice.'}</p>
      <div class="lbl">${ic('book', 'in')} House rules in this lease</div>${rows}
      <div class="ch"><button class="pri" id="sSign">${ic('check')} Sign the lease</button><button class="ghost" id="sNo">Back</button></div>`, b => {
      b.querySelectorAll('#sLease [data-v]').forEach(x => x.onclick = () => { st.lease = +x.dataset.v; draw(); });
      b.querySelectorAll('#sNotice [data-v]').forEach(x => x.onclick = () => { st.notice = +x.dataset.v; draw(); });
      b.querySelectorAll('[data-cl] [data-v]').forEach(x => x.onclick = () => { st.clauses[x.parentElement.dataset.cl] = x.dataset.v; const top = $('#mbox').scrollTop; draw(); $('#mbox').scrollTop = top; });
      b.querySelector('#sNo').onclick = closeModal;
      b.querySelector('#sSign').onclick = () => { S.lastClauses = Object.assign({}, st.clauses); S.contract = Object.assign(L.contract(S), { notice: st.notice }); const reqs = L.leaseRequests ? L.leaseRequests(S, ui, q, st) : []; if (!reqs.length) { L.acceptApplicant(S, ui, q.id, st.lease, { notice: st.notice, clauses: st.clauses }); snd('coin'); closeModal(); done && done(); return; } negoFlow(S, ui, q, st, reqs, done); };
    });
  };
  draw(); setTimeout(() => tour('sign'), 300);
}
// rent mood chip: how the price feels to a tenant (market rent is neutral; a warning from 115%)
function rentLv(v) { return v >= 10 ? 3 : v >= 4 ? 2 : v > 0 ? 1 : v === 0 ? 0 : v > -4 ? -1 : v > -15 ? -2 : -3; }
const RENT_HINT = { 3: ['Very cheap', 'Tenants will love the price.'], 2: ['Cheap', 'Tenants like the price.'], 1: ['A bit cheap', 'A small boost to tenant mood.'], '-1': ['A bit pricey', 'Tenants may grumble.'], '-2': ['High rent', 'Tenants will be unhappy.'], '-3': ['Way too high', 'Tenants will be miserable and likely to leave.'] };
function rentChip(S, i, rent) { const v = L.rentMood(S, i, rent, null); const lv = rentLv(v); const hi = rent / Math.max(1, S.building.units[i].rent) >= L.rentWarn;
  // a slim meter from loved (left) to too high (right); the dot shows where this rent sits
  const pos = Math.max(4, Math.min(96, 50 - v * (v > 0 ? 4 : 2.6))); const col = lv > 0 ? '#2fb86a' : lv === 0 ? '#9a8ab8' : hi || lv <= -2 ? '#e0404c' : '#e8a020';
  return `<small class="rmeter ${hi ? 'rhi' : ''}" data-rm="${lv}" aria-label="${lv ? RENT_HINT[lv][0] : 'Fair rent'}">${ic('heart', 'in')}<span class="rtrack"><i style="left:${pos}%;--c:${col}"></i></span>${ic('bolt', 'in')}</small>`; }
function bindRentChip(el, S) { el.querySelectorAll('[data-rm]').forEach(x => x.onclick = e => { e.stopPropagation(); const lv = +x.dataset.rm; const h = RENT_HINT[lv] || ['Fair rent', 'Tenants find the price fair.']; trBubble(x, 'rentmood', { icon: lv >= 0 ? 'heart' : 'bolt', n: h[0], d: h[1] }); }); }
// the applicant's requests after you set the terms: accept or refuse each, then send your answer
function negoFlow(S, ui, q, st, reqs, done) {
  const u = S.building.units[ui]; const acc = reqs.map(() => null);
  const what = r => r.k === 'rule' ? `${ic(L.RULES[r.r].icon, 'in')} ${esc(L.RULES[r.r].opts.find(o => o[0] === r.to)[1])}` : r.k === 'rent' ? `${ic('coins', 'in')} ${L.fmt(S, r.to)} <s>${L.fmt(S, u.setRent)}</s>` : r.k === 'lease' ? `${ic('cal', 'in')} ${r.to} mo` : `${ic('mail', 'in')} ${r.to === 3 ? '3 months' : '1 month'}`;
  const draw = () => modal(`<div class="who">${pt(q.avatar, 4)}<div><b class="px big">${esc(q.first)} ${esc(q.last)}</b><br><span class="mute">${ic('q', 'in')} ${reqs.length}</span></div></div>
    <div class="nego">${reqs.map((r, k) => `<div class="nreq ${acc[k] === true ? 'yes' : acc[k] === false ? 'no' : ''}"><p>“${esc(r.q)}”</p><div class="nrow2"><span class="nwhat">${what(r)}</span><button class="nb ny" data-na="${k}:1" aria-label="Accept">${ic('check')}</button><button class="nb nn" data-na="${k}:0" aria-label="Refuse">${ic('x')}</button></div></div>`).join('')}</div>
    <div class="ch"><button class="pri" id="nSend" ${acc.includes(null) ? 'disabled' : ''}>${ic('mail')} Answer</button><button class="ghost" id="nBack">Back</button></div>`, b => {
    b.querySelectorAll('[data-na]').forEach(x => x.onclick = () => { const [k, v] = x.dataset.na.split(':'); acc[+k] = v === '1'; const top = $('#mbox').scrollTop; draw(); $('#mbox').scrollTop = top; });
    b.querySelector('#nBack').onclick = () => { closeModal(); signLease(S, ui, q, done); };
    b.querySelector('#nSend').onclick = () => {
      const res = L.leaseAnswer(S, ui, q, st, reqs, acc);
      if (res.walk) { L.walkAway(S, ui, q.id); snd('bad'); modal(`<div class="who">${pt(q.avatar, 4)}<div><b class="px big">${esc(q.first)}</b><br><span class="bad">${ic('door', 'in')} Walked away</span></div></div><p class="big">“Sorry, I don't think this place is for me.”</p><div class="ch"><button class="pri" id="nOk">OK</button></div>`, bx => bx.querySelector('#nOk').onclick = () => { closeModal(); app.openApp = null; if ((app.sheetKey || '').startsWith('apt')) aptSheet(ui); else if ((app.sheetKey || '').startsWith('mail')) openSheet('mail'); }); return; }
      S.lastClauses = Object.assign({}, res.terms.clauses);
      L.acceptApplicant(S, ui, q.id, res.terms.lease, res.terms); snd('coin');
      modal(`<div class="who">${pt(q.avatar, 4)}<div><b class="px big">${esc(q.first)}</b><br><span class="good">${ic('check', 'in')} Deal!</span></div></div><div class="kv">${tile('cal', res.terms.lease + ' mo', 'Lease')}${tile('coins', L.fmt(S, u.tenantRent), 'Rent')}${(res.terms.mood > 0 ? tile('heart', 'Happy', 'Mood') : res.terms.mood < 0 ? tile('bolt', 'Annoyed', 'Mood') : tile('check', 'Fine', 'Mood'))}</div><div class="ch"><button class="pri" id="nOk">OK</button></div>`, bx => bx.querySelector('#nOk').onclick = () => { closeModal(); done && done(); });
    };
  });
  draw(); setTimeout(() => tour('nego'), 300);
}
// ---------- loans: pay back any amount, and three offers that change every 6 months ----------
function lnStars(n) { return `<span class="lnstars">${[0, 1, 2, 3, 4].map(k => ic('star', 'in ' + (k < n ? 'on' : 'off'))).join('')}</span>`; }
function loanPay(S, id) {
  const lo = L.findLoan(S, id); if (!lo) return; const max = Math.floor(Math.min(lo.balance, S.cash)); const step = Math.max(100, Math.round(lo.balance / 200 / 100) * 100);
  let amt = Math.min(max, Math.round(lo.balance * .1 / step) * step);
  const draw = () => {
    const pv = L.payPreview(S, id, amt); const all = amt >= lo.balance - .5;
    modal(`<div class="evh" style="--c:var(--mint)"><span class="evi">${ic('bank')}</span></div><h2>${esc(id === 'main' ? 'Main loan' : lo.label)}</h2>
      <div class="lnamt"><b class="px">${L.fmt(S, amt)}</b></div>
      <input type="range" class="lnslide" id="lpR" min="0" max="${max}" step="${step}" value="${amt}" ${max <= 0 ? 'disabled' : ''} aria-label="Amount">
      <div class="lnchips">${[[.1, '10%'], [.25, '25%'], [.5, '50%'], [1, 'All']].map(([f, t]) => { const v = f === 1 ? lo.balance : Math.round(lo.balance * f / step) * step; return `<button data-f="${f}" class="${Math.abs(v - amt) < 1 ? 'on' : ''}" ${v > S.cash ? 'disabled' : ''}>${t}</button>`; }).join('')}</div>
      <div class="kv">${tile('bank', L.fmt(S, pv.balance), 'Left to pay')}${tile('cal', L.fmt(S, pv.payment), pv.payment < lo.payment - .5 ? `was ${L.fmt(S, lo.payment)}` : 'Per month')}</div>
      <div class="ch"><button class="pri" id="lpGo" ${amt <= 0 ? 'disabled' : ''}>${ic('coins')} ${all ? 'Pay off' : 'Pay back'}</button><button class="ghost" id="lpNo">Cancel</button></div>`, b => {
      const r = b.querySelector('#lpR'); r.oninput = () => { amt = +r.value; const pv2 = L.payPreview(S, id, amt); b.querySelector('.lnamt b').textContent = L.fmt(S, amt); const t = b.querySelectorAll('.kv .t b'); t[0].textContent = L.fmt(S, pv2.balance); t[1].textContent = L.fmt(S, pv2.payment); b.querySelectorAll('.kv .t span')[1].textContent = pv2.payment < lo.payment - .5 ? `was ${L.fmt(S, lo.payment)}` : 'Per month'; b.querySelector('#lpGo').disabled = amt <= 0; b.querySelectorAll('[data-f]').forEach(x => x.classList.remove('on')); };
      r.onchange = () => draw();
      b.querySelectorAll('[data-f]').forEach(x => x.onclick = () => { const f = +x.dataset.f; amt = f === 1 ? lo.balance : Math.round(lo.balance * f / step) * step; draw(); });
      b.querySelector('#lpNo').onclick = () => { closeModal(); openSheet('loan'); };
      b.querySelector('#lpGo').onclick = () => { L.payLoan(S, id, amt); snd('coin'); closeModal(); openSheet('loan'); };
    });
  };
  draw();
}
function loanOffers(S) {
  const off = L.loanOffers(S); const left = Math.max(0, off.until - S.day); const mo = Math.ceil(left / 30);
  const perks = L.NEW_LOANS.filter(o => o.skill && L.sk(S, o.skill));
  const card = (o, key) => `<button class="lnoff ${o.special ? 'spec' : ''}" data-off="${key}" ${o.taken ? 'disabled' : ''}><span class="tier">${o.special ? ic('sparkle', 'in') + ' ' : ''}${esc(o.label)}</span><b>${L.fmt(S, o.amount)}</b><small>${o.rate}% · ${o.years} yrs</small><span class="op">${o.taken ? ic('check', 'in') : L.fmt(S, L.loanPayment(o.amount, o.rate, o.years)) + '/mo'}</span></button>`;
  modal(`<div class="evh" style="--c:var(--sky)"><span class="evi">${ic('bank')}</span></div><h2>New loan</h2>
    <div class="lnhead">${lnStars(L.trustStars(S))}<span class="grow"></span><span class="small mute">${ic('clock', 'in')} ${mo} mo</span></div>
    <div class="lnoffs">${off.list.map((o, k) => card(o, k)).join('')}${perks.map(o => card(o, o.skill)).join('')}</div>
    <div class="ch"><button class="ghost" id="loNo">Close</button></div>`, b => {
    b.querySelector('#loNo').onclick = () => { closeModal(); openSheet('loan'); };
    b.querySelectorAll('[data-off]').forEach(x => x.onclick = () => { const k = x.dataset.off; const o = /^\d$/.test(k) ? off.list[+k] : L.NEW_LOANS.find(q => q.skill === k);
      ask(`Take a ${o.label.toLowerCase()}?`, `You get ${L.fmt(S, o.amount)} now and pay ${L.fmt(S, L.loanPayment(o.amount, o.rate, o.years))} a month for ${o.years} years (${o.rate}% fixed). Missing three payments costs you the building.`, ['Take the loan', 'Cancel'], c => { closeModal(); if (c === 0) { L.newLoan(S, /^\d$/.test(k) ? +k : k); snd('coin'); toast('Loan paid out'); openSheet('loan'); } else loanOffers(S); }); });
  });
  setTimeout(() => tour('loanoff'), 300);
}
// a listing's detail card: the big picture, the numbers and what you can do
function mvStart(S, amt, offer) { const ts2 = L.tenantsList(S); app.mv = { stage: 'who', amt, offer, inv: ts2.filter(p => p.happy >= 70 && (!L.householdOf || L.householdOf(S, p)[0] === p)).map(p => p.id) }; openSheet('market'); }
function mkDetail(S, x) {
  const B = L.BUILDINGS[x.type]; const tgt = S.moveTarget; const mine = tgt && (x === tgt || (x.won && tgt.won));
  const rent = B.mix.reduce((s, z) => s + Math.round(L.SIZES[z].rent * L.AREAS[x.area].mult * (B.rentMult || 1) / 10) * 10, 0);
  const pr = mine && tgt.won ? tgt.price : x.price;
  const acts = mine ? `<button class="ghost" id="mdX">Close</button>`
    : x.foreclosure ? `<button class="pri" id="mdAuc">${ic('bank')} Bank auction · from ${L.fmt(S, Math.round(x.price * .55 / 1000) * 1000)}</button><button class="ghost" id="mdX">Close</button>`
    : `<button class="pri" id="mdBuy" ${tgt || x.price > S.cash + L.instantValue(S) ? 'disabled' : ''}>${ic('truck')} Buy · sell yours now</button><button class="ghost" id="mdRes" ${tgt ? 'disabled' : ''}>${ic('clock')} Reserve 30 days</button><button class="ghost" id="mdAuc" ${tgt ? 'disabled' : ''}>${ic('people')} Auction · from ${L.fmt(S, Math.round(x.price * .7 / 1000) * 1000)}</button><button class="ghost" id="mdX">Close</button>`;
  modal(`<canvas class="prev mdprev"></canvas><h2>${esc(B.name)}</h2><p class="mute small" style="margin-top:-6px">${esc(L.AREAS[x.area].name)}${x.foreclosure ? ` · ${ic('bank', 'in')} Bank sale` : x.rare ? ` · ${ic('sparkle', 'in')} Rare` : ''}</p>
    <div class="kv">${tile('coins', L.fmt(S, pr), 'Price', L.fmt(S, pr).length > 9 ? 'tsm' : '')}${tile('home', B.mix.length, 'Homes')}${tile('chart', L.fmt(S, rent), 'Rent if full', L.fmt(S, rent).length > 9 ? 'tsm' : '')}${tile('wrench', x.cond + '%', 'Condition')}</div>${mine ? '' : (left => `<div class="mkafter ${left < 0 ? 'no' : ''}">${ic('coins', 'in')} ${L.fmt(S, S.cash)} + ${L.fmt(S, L.instantValue(S))} − ${L.fmt(S, pr)} = <b>${L.fmt(S, left)}</b></div>`)(S.cash + L.instantValue(S) - pr)}
    <p class="small">${esc(B.note)}</p><div class="ch">${acts}</div>`, b => {
    drawPreview(b.querySelector('.mdprev'), S.country, x);
    b.querySelector('#mdX').onclick = () => { closeModal(); openSheet('market'); };
    const r = b.querySelector('#mdRes'); if (r) r.onclick = () => { const e = L.reserve(S, x); closeModal(); if (e) toast(e); else { snd('coin'); setTimeout(() => tour('reserve'), 400); } openSheet('market'); };
    const by = b.querySelector('#mdBuy'); if (by) by.onclick = () => { closeModal(); S.moveTarget = x; mvStart(S, L.instantValue(S)); };
    const au = b.querySelector('#mdAuc'); if (au) au.onclick = () => { closeModal(); openAuction(x); };
  });
}
function leaseSel(q) { const w = L.leaseWish(q); return `<select data-ls="${q.id}" aria-label="Lease length">${L.LEASES.map(m => `<option value="${m}" ${m === w ? 'selected' : ''}>${m}-month lease${m === w ? ' (their wish)' : ''}</option>`).join('')}</select>`; }
function sg(v) { v = Math.round(v); return `<b class="${v > 0 ? 'good' : v < 0 ? 'bad' : ''}">${v > 0 ? '+' : ''}${v}</b>`; }

document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
// ---------- upgrades ----------
function upBtn(d, st, cost, attr) {
  const fx = attr && attr.includes('data-bup2') ? L.bizUpFx(d) : '';
  if (fx && !st.done && !st.busy && !st.locked && !st.ok) return `<button class="upb cool" ${attr}>${ic(d.icon)}<span><b>${d.name}</b><small>${fx}</small></span></button>`;
  const sub = (fx && !st.done ? fx + ' · ' : '') + (st.done ? `${ic('check', 'in')} Done` : st.busy ? (st.why || 'Busy') : st.locked ? (cost && st.why === 'Not enough savings' ? `${ic('coins', 'in')} ${L.fmt(S0(), cost)} · ${d.days} d` : st.why) : `${L.fmt(S0(), cost)} · ${d.days} d`);
  return `<button class="upb ${st.done ? 'done' : st.ok ? '' : 'cool'}" ${attr}>${ic(d.icon)}<span><b>${d.name}</b><small>${sub}</small></span></button>`;
}
const S0 = () => app.S;
function unitUpHtml(S, i) {
  const w = L.unitWork(S, i);
  const items = Object.keys(L.UNIT_UP).map(k => ({ k, st: L.unitUpState(S, k, i) })).filter(x => !x.st.na);
  return `<div class="lbl">${ic('wrench', 'in')} Upgrades${w ? ` <span class="small">· ${esc((L.UNIT_UP[w.k] || L.RESHAPE[w.k]).name)} ready ${L.dateStr(w.until)}</span>` : ''}</div><div class="ups">${items.map(x => upBtn(L.UNIT_UP[x.k], x.st, L.unitCost(S, x.k, i), `data-uup="${x.k}"`)).join('')}</div>`;
}
function askUpgrade(S, k, i, done) {
  const bld = i == null; const d = bld ? L.BUILD_UP[k] : L.UNIT_UP[k]; const st = bld ? L.buildUpState(S, k) : L.unitUpState(S, k, i);
  if (st.done) return toast(d.name + ' is already done');
  if (!st.ok) return toast(st.why || 'Not possible right now');
  const cost = st.cost; const p = !bld ? L.tenantOf(S, S.building.units[i]) : null;
  const noise = bld ? 'Everyone in the building will be bothered by the noise and dust while it lasts.' : d.empty ? 'The apartment must stay empty while the work is done; neighbours will hear it.' : `${p ? p.first + ' stays living there. ' : ''}Neighbours${k === 'balcony' ? ' on the same floor' : ''} will hear the work.`;
  modal(`<div class="evh" style="--c:var(--acc)"><span class="evi">${ic(d.icon)}</span></div><h2>${d.name}${bld ? '' : ' · apt ' + (i + 1)}</h2><p>${esc(d.desc)}</p>
    <div class="kv">${tile('coins', L.fmt(S, cost), 'Paid from savings')}${tile('clock', d.days + ' days', 'Work time')}</div>
    <p class="small mute">${noise} Market rent goes up when it's finished; current tenants keep their rent until they renew.</p>
    <div class="ch"><button class="pri" id="uGo">Start the work</button><button class="ghost" id="uNo">Not now</button></div>`, b => {
    b.querySelector('#uNo').onclick = closeModal;
    b.querySelector('#uGo').onclick = () => { const err = bld ? L.startBuildUp(S, k) : L.startUnitUp(S, k, i); closeModal(); if (err) toast(err); else { toast('Builders booked'); snd('coin'); } if (done) done(); };
  });
}
// ---------- providers ----------
function providersHtml(S) {
  return `<div class="provlist">${L.PROV_KEYS.map(k => { const d = L.PROVIDERS[k]; const c = L.pcontract(S, k); const info = L.providerInfo(S, k); const left = c.end - S.day; const flex = left < 0; const none = c.t < 0; const cost = k === 'repairs' ? `Repair rates ×${L.priceMult(S, k).toFixed(2)}` : `${L.fmt(S, L.provCost(S, k, c.t, c.price) * (flex ? 1.3 : 1))}/month`;
    if (none) { const dirt = Math.round(S.dirt || 0); return `<div class="pcard none"><div class="rh">${ic(d.icon, 'in')} <b>${d.name}</b><span class="grow"></span><span class="tier">None</span></div><div><b>${esc(info.name)}</b>${k === 'repairs' ? ` <span class="mute small">· ${cost}</span>` : ''}</div><div class="small mute">${esc(info.desc)}</div>${k === 'cleaning' ? `<div class="prow"><span class="grow dirt"><span class="small ${dirt >= 50 ? 'bad' : 'mute'}">${ic('trash', 'in')} Dirt ${dirt}%</span><span class="dbar"><i style="width:${dirt}%"></i></span></span><button class="ghost sm" id="pClean" ${dirt ? '' : 'disabled'}>${ic('sparkle', 'in')} Clean</button></div>` : ''}<div class="prow"><span class="grow"></span><button class="ghost sm" data-pv="${k}">Compare offers</button></div></div>`; }
    return `<div class="pcard ${flex ? 'flex' : left <= 30 ? 'soon' : ''}"><div class="rh">${ic(d.icon, 'in')} <b>${d.name}</b><span class="grow"></span><span class="tier">${['Cheap', 'Standard', 'Premium'][c.t]}</span></div><div><b>${esc(info.name)}</b> <span class="mute small">· ${cost}</span></div><div class="small mute">${esc(info.desc)}</div><div class="prow"><span class="small ${flex ? 'bad' : left <= 30 ? 'warn' : 'mute'}">${ic('cal', 'in')} ${flex ? 'Contract ended — flexible rate +30%' : `Ends ${L.dateStr(c.end)}${left <= 60 ? ` · ${left} days` : ''}`}</span><button class="ghost sm" data-pv="${k}">${flex || left <= 60 ? 'Compare offers' : 'Switch early'}</button></div></div>`; }).join('')}</div>`;
}
function provOffers(S, k, years) {
  years = years || 2; const d = L.PROVIDERS[k]; const offs = L.offers(S, k); const fee = L.earlyFee(S, k); const banned = (S.provBan || {})[k] || {};
  modal(`<div class="evh" style="--c:var(--sky)"><span class="evi">${ic(d.icon)}</span></div><h2>${d.name} offers</h2>
    ${fee ? `<p class="small warn">${ic('bolt', 'in')} Your contract runs until ${L.dateStr(L.pcontract(S, k).end)}. Leaving early costs ${L.fmt(S, fee)}.</p>` : ''}
    <div class="lbl">${ic('cal', 'in')} Contract length</div><div class="segc" id="pLen">${[1, 2, 3].map(y => `<button data-v="${y}" class="${years === y ? 'on' : ''}">${y} year${y > 1 ? 's' : ''}${y > 1 ? ` −${Math.round((1 - L.LEN_DISC[y]) * 100)}%` : ''}</button>`).join('')}</div>
    <div class="offers">${offs.map(o => { const gone = banned[o.t] > S.day; const pr = o.price * L.LEN_DISC[years]; return `<button class="offer ${gone ? 'cool' : ''}" data-o="${o.t}" ${gone ? 'disabled' : ''}><span class="tier">${['Cheap', 'Standard', 'Premium'][o.t]}</span><b>${esc(o.name)}</b><small>${esc(o.desc)}</small><span class="op">${gone ? 'Walked away — try next month' : k === 'repairs' ? 'Rates ×' + (L.PROVIDERS[k].tiers[o.t].cost * pr).toFixed(2) : L.fmt(S, L.provCost(S, k, o.t, pr)) + '/month'}</span></button>`; }).join('')}${L.PROV_OPT[k] && !L.provNone(S, k) ? (n => `<button class="offer none" id="pNone" ${L.canDrop(S, k) ? '' : 'disabled'}><span class="tier">None</span><b>${esc(n.name)}</b><small>${esc(n.desc)}</small><span class="op">${L.canDrop(S, k) ? (k === 'repairs' ? 'Rates ×' + n.cost.toFixed(2) : L.fmt(S, 0) + '/month') : `${ic('cal', 'in')} ${L.dateStr(L.pcontract(S, k).end)}`}</span></button>`)(L.providerInfo(S, k, -1)) : ''}</div>
    <div class="ch"><button class="ghost" id="pNo">Close</button></div>`, b => {
    b.querySelectorAll('#pLen [data-v]').forEach(x => x.onclick = () => provOffers(S, k, +x.dataset.v));
    const pn = b.querySelector('#pNone'); if (pn) pn.onclick = () => { if (L.dropProvider(S, k)) { closeModal(); snd('tap'); toast(L.providerInfo(S, k).name); openSheet('money'); } };
    b.querySelectorAll('[data-o]').forEach(x => x.onclick = () => provChat(S, k, offs.find(o => o.t === +x.dataset.o), years));
    b.querySelector('#pNo').onclick = closeModal;
  });
}
function provChat(S, k, o, years) {
  const st = L.haggleState(S, k, o.t, o.price); if (!st.log) st.log = [{ who: 'them', text: `Hi! ${o.name} here. For ${years} year${years > 1 ? 's' : ''} we can offer ${k === 'repairs' ? 'rates at ×' + (L.PROVIDERS[k].tiers[o.t].cost * o.price * L.LEN_DISC[years]).toFixed(2) : L.fmt(S, L.provCost(S, k, o.t, o.price * L.LEN_DISC[years])) + ' a month'}.` }];
  const priceTxt = () => k === 'repairs' ? '×' + (L.PROVIDERS[k].tiers[o.t].cost * st.price * L.LEN_DISC[years]).toFixed(2) : L.fmt(S, L.provCost(S, k, o.t, st.price * L.LEN_DISC[years])) + '/month';
  const draw = () => modal(`<h2>${esc(o.name)}</h2><div class="chat">${st.log.map(m => `<div class="msg ${m.who}">${esc(m.text)}</div>`).join('')}</div>
    <div class="ch">${st.gone ? `<button class="ghost" id="cBack">Back to offers</button>` : `<button class="pri" id="cSign">${ic('check')} Sign · ${priceTxt()}</button>${st.rounds < 3 ? `<button class="ghost" data-ask="5">Ask for 5% off</button><button class="ghost" data-ask="10">Ask for 10% off</button>` : ''}<button class="ghost" id="cBack">Back to offers</button>`}</div>`, b => {
    b.querySelectorAll('[data-ask]').forEach(x => x.onclick = () => { const pct = +x.dataset.ask; st.log.push({ who: 'you', text: `Could you do ${pct}% better on the price?` }); const r = L.haggle(S, st, pct);
      st.log.push({ who: 'them', text: r.ok ? (st.price <= st.floor + .005 ? `Fine — ${priceTxt()}. That's the absolute lowest we can go.` : `Alright — we can do ${priceTxt()}.`) : r.gone ? `I'm sorry, we can't work with that. Let's talk another time.` : r.up ? `Honestly, that's a bit cheeky. Our price is ${priceTxt()} now.` : st.rounds >= 3 ? 'That really is our final offer.' : pct >= 10 ? 'Ten percent? No, sorry.' : `I'm afraid that's as low as we go right now.` });
      if (r.gone) { S.provBan = S.provBan || {}; (S.provBan[k] = S.provBan[k] || {})[o.t] = S.day + 30; } draw(); });
    const sg = b.querySelector('#cSign'); if (sg) sg.onclick = () => { const fee = L.signProvider(S, k, o.t, st.price, years); closeModal(); snd('coin'); toast(`Signed with ${o.name} for ${years} year${years > 1 ? 's' : ''}${fee ? ' · early exit ' + L.fmt(S, fee) : ''}`); openSheet('money'); };
    b.querySelector('#cBack').onclick = () => provOffers(S, k, years);
  });
  draw();
}
function askOutdoor(S, k) {
  const d = L.OUT_UP[k]; const st = L.outUpState(S, k); if (st.done) return toast(d.name + ' is already built'); if (!st.ok) return toast(st.why);
  modal(`<div class="evh" style="--c:var(--mint)"><span class="evi">${ic(d.icon)}</span></div><h2>${d.name}</h2><p>${esc(d.desc)}</p><div class="kv">${tile('coins', L.fmt(S, st.cost), 'Paid from savings')}${tile('clock', d.days + ' days', 'Work time')}</div><p class="small mute">Uses one of ${L.outSlots(S)} outdoor spots on your lot. Market rent +${d.rent}%.</p><div class="ch"><button class="pri" id="uGo">Build it</button><button class="ghost" id="uNo">Not now</button></div>`, b => {
    b.querySelector('#uNo').onclick = closeModal; b.querySelector('#uGo').onclick = () => { const e = L.startOutUp(S, k); closeModal(); if (e) toast(e); else { toast('Builders booked'); snd('coin'); } openSheet('upgrades'); };
  });
}
// condition info: what it is, what it changes, why it wears, and the two ways to fix it
function condInfo(S, i, back, disc) {
  const u = S.building.units[i]; const bd = L.condBand(u.cond); const now = L.condEffects(S, i, u.cond); const why = L.condWhy(S, i);
  const q = L.fixState(S, i, 'quick'), f = L.fixState(S, i, 'full'); const p = L.tenantOf(S, u);
  const hap = v => `${v > 0 ? '+' : ''}${v}`;
  const eff = (c) => { const e = L.condEffects(S, i, c); return e; };
  const opt = (k, st) => { if (st.na) return ''; if (st.done) return `<div class="fixo done">${ic('check', 'in')} ${k === 'quick' ? 'Quick fix' : 'Full refurbish'}: in good shape</div>`; if (st.busy) return `<div class="fixo done">${ic('clock', 'in')} Being refurbished · ${Math.max(1, u.refurb.until - S.day)} d</div>`;
    const e = eff(st.to); const tb = L.condBand(st.to);
    return `<div class="fixo"><div class="rh"><b>${k === 'quick' ? `${ic('wrench', 'in')} Quick fix` : `${ic('sparkle', 'in')} Full refurbish`}</b><span class="grow"></span><span class="small mute">${st.days ? `${ic('clock', 'in')} ${st.days} d` : 'Today'}</span></div>
      <div class="ba"><span style="color:${bd.c}">${Math.round(u.cond)}%</span> ${ic('back', 'fwd')} <span style="color:${tb.c}">${st.to}% · ${tb.n}</span></div>
      <div class="small">${ic('heart', 'in')} Home happiness ${hap(now.happy)} → ${hap(e.happy)} &nbsp; ${ic('bolt', 'in')} ${e.breaks}</div>
      ${p ? `<div class="small mute">${pt(p.avatar, 1)} ${k === 'quick' ? `${esc(p.first)}: a little annoyed by the workers` : disc ? `${esc(p.first)}: 20% off the rent for ${st.days} days, no hard feelings` : `${esc(p.first)}: annoyed during the work, happy when it's done`}</div>` : `<div class="small mute">${ic('door', 'in')} Empty${k === 'full' ? ': faster and 30% cheaper' : ''}</div>`}
      ${k === 'full' && p ? `<label class="disc"><input type="checkbox" id="fDisc" ${disc ? 'checked' : ''}> 20% off ${esc(p.first)}'s rent during the work · ${L.fmt(S, st.disc)}</label>` : ''}
      <button class="${k === 'full' ? 'pri' : 'ghost'}" data-fx="${k}" ${st.ok ? '' : 'disabled'} style="width:100%;margin-top:6px">${st.ok ? L.fmt(S, st.cost + (k === 'full' && disc ? st.disc : 0)) : `${st.why} · ${L.fmt(S, st.cost)}`}</button></div>`; };
  modal(`<div class="evh" style="--c:${bd.c}"><span class="evi">${ic('wrench')}</span><span class="evapt">${ic('home', 'in')} ${i + 1}</span></div><h2>Condition · ${Math.round(u.cond)}% <span class="cb" style="--bc:${bd.c}">${bd.n}</span></h2>
    <div class="bands">${L.COND_BANDS.slice().reverse().map(b => `<i style="background:${b.c};flex:${b === L.COND_BANDS[0] ? 20 : b.min === 0 ? 35 : b.min === 35 ? 25 : 20}" class="${b === bd ? 'on' : ''}"></i>`).join('')}<b style="left:${Math.round(u.cond)}%"></b></div>
    <div class="lbl">${ic('chart', 'in')} What it affects</div>
    <div class="ceff"><span>${ic('heart', 'in')} Home happiness<b>${hap(now.happy)}</b></span><span>${ic('bolt', 'in')} Breakdowns<b>${now.breaks}</b></span><span>${ic('trash', 'in')} Move-out clean-up<b>${L.fmt(S, now.moveOut)}</b></span><span>${ic('check', 'in')} Inspection<b class="${now.insp ? '' : 'bad'}">${now.insp ? 'OK' : 'Flagged'}</b></span></div>
    <div class="lbl">${ic('wrench', 'in')} Fix it</div>${opt('quick', q)}${opt('full', f)}
    ${why.length ? `<div class="lbl">${ic('q', 'in')} Why it wears</div><div class="cwhy">${why.map(w => `<span class="${w.bad ? 'bad' : 'good'}">${ic(w.icon, 'in')} ${esc(w.t)}</span>`).join('')}</div>` : ''}
    <div class="ch"><button class="ghost" id="cNo">Close</button></div>`, b => {
    b.querySelector('#cNo').onclick = () => { closeModal(); if (back) back(); };
    const d = b.querySelector('#fDisc'); if (d) d.onchange = () => condInfo(S, i, back, d.checked);
    b.querySelectorAll('[data-fx]').forEach(x => x.onclick = () => { const k = x.dataset.fx; const e = L.startFix(S, i, k, { disc: k === 'full' && disc }); if (e) return toast(e); snd('coin'); toast(k === 'quick' ? `Apartment ${i + 1} fixed up` : 'Builders booked'); closeModal(); if (back) back(); });
  });
}
// ---------- house sign designer ----------
const SIGN_COL = ['#ffffff', '#1a1a22', '#2a4aa0', '#2f8f6f', '#b03a3a', '#6a3a5a', '#c89a60', '#ffd040', '#ff4ad8', '#4cc3ff'];
function signDesigner(S, done) {
  const B = S.building; const cur = Object.assign({ st: A.typeSty(S), pos: 'auto', name: 'none' }, B.sign || {}); const d = Object.assign({}, cur);
  const same = () => ['st', 'pos', 'name', 'bg', 'fg'].every(k => (d[k] || '') === (cur[k] || ''));
  const chip = (k, o) => o.big ? `<span class="np big" style="--f:${o.fg};--s:${o.sh}">12</span>` : `<span class="np ${o.round ? 'rd' : ''}" style="--b:${o.bg};--f:${o.fg};--r:${o.rim}">12</span>`;
  const draw = () => {
    const pl = A.plateOf(S, d); const cost = L.signCost(S, d); const sc = $('#modal').classList.contains('on') ? $('#mbox').scrollTop : 0;
    modal(`<h2>House sign</h2><canvas class="sgpv" id="sgPv"></canvas>${d.name === 'roof' || d.name === 'lit' ? '<canvas class="sgpv full" id="sgPv2"></canvas>' : ''}
    <div class="sgsty">${Object.entries(A.NUMSTY).map(([k, o]) => `<button class="${d.st === k ? 'on' : ''}" data-sst="${k}">${chip(k, o)}<small>${esc(o.n)}</small></button>`).join('')}</div>
    <div class="segc sm sgrow">${[['left', '◀'], ['auto', ic('home', 'in')], ['above', '▲'], ['right', '▶']].map(([k, t]) => `<button data-spos="${k}" class="${d.pos === k ? 'on' : ''}" aria-label="${k}">${t}</button>`).join('')}</div>
    ${pl.big ? '' : `<div class="sgcol" data-sw="bg"><i class="dfl ${d.bg ? '' : 'on'}" data-c="" style="background:${A.NUMSTY[d.st].bg || '#ccc'}"></i>${SIGN_COL.map(c => `<i class="${d.bg === c ? 'on' : ''}" data-c="${c}" style="background:${c}"></i>`).join('')}</div>`}
    <div class="sgcol txt" data-sw="fg"><i class="dfl ${d.fg ? '' : 'on'}" data-c="" style="color:${A.NUMSTY[d.st].fg}">1</i>${SIGN_COL.map(c => `<i class="${d.fg === c ? 'on' : ''}" data-c="${c}" style="color:${c}">1</i>`).join('')}</div>
    <div class="segc sm sgrow">${[['none', ic('x', 'in')], ['door', ic('door', 'in')], ['roof', ic('home', 'in')], ['lit', ic('bolt', 'in')]].map(([k, t]) => `<button data-snm="${k}" class="${d.name === k ? 'on' : ''}" aria-label="${k}">${t} ${k === 'none' ? '' : 'ABC'}</button>`).join('')}</div>
    <div class="kv">${tile('coins', L.fmt(S, cost), 'Cost', 'wide')}</div>
    <div class="ch"><button class="pri" id="sgGo" ${same() ? 'disabled' : ''}>${ic('sparkle')} Redecorate</button><button class="ghost" id="sgNo">Cancel</button></div>`, el => {
      el.querySelectorAll('[data-sst]').forEach(b => b.onclick = () => { d.st = b.dataset.sst; delete d.bg; delete d.fg; draw(); });
      el.querySelectorAll('[data-spos]').forEach(b => b.onclick = () => { d.pos = b.dataset.spos; draw(); });
      el.querySelectorAll('[data-snm]').forEach(b => b.onclick = () => { d.name = b.dataset.snm; draw(); });
      el.querySelectorAll('[data-sw] i').forEach(b => b.onclick = () => { const k = b.parentNode.dataset.sw; if (b.dataset.c) d[k] = b.dataset.c; else delete d[k]; draw(); });
      el.querySelector('#sgNo').onclick = () => { closeModal(); if (done) done(); };
      el.querySelector('#sgGo').onclick = () => { const e = L.redoSign(S, d); if (e) return toast(e); snd('coin'); toast('New house sign'); closeModal(); if (done) done(); };
      signPreview(S, d, el.querySelector('#sgPv'), el.querySelector('#sgPv2')); el.scrollTop = sc;
    });
  };
  draw();
}
// draw the building with the draft sign, then show the door close up (and the whole front for a roof sign)
function signPreview(S, d, cv, cv2) {
  const B = S.building; const keep = B.sign, vo = A.viewOut, nr = A.numRect; B.sign = d; A.viewOut = true;
  try {
    const lay = A.layout(S); const off = document.createElement('canvas'); off.width = lay.W; off.height = lay.H; const hr = app.acc / DAY_MS * 24;
    A.drawBuilding(off.getContext('2d'), S, app.gt || 0, hr, -1, {}); const r = A.numRect || { x: lay.W / 2, y: lay.H - 40, w: 10, h: 10 };
    const cw = 96, ch = 44, sx = Math.max(0, Math.min(lay.W - cw, Math.round(r.x + r.w / 2 - cw / 2))), sy = Math.max(0, Math.min(lay.H - ch, Math.round(r.y + r.h / 2 - ch / 2 - (d.name === 'door' ? 6 : 0))));
    cv.width = cw * 4; cv.height = ch * 4; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(off, sx, sy, cw, ch, 0, 0, cw * 4, ch * 4);
    if (cv2) { const top = Math.max(0, lay.by - 40), h = lay.H - top; const sc = Math.min(3, 360 / lay.W); cv2.width = Math.round(lay.W * sc); cv2.height = Math.round(h * sc); const c2 = cv2.getContext('2d'); c2.imageSmoothingEnabled = false; c2.drawImage(off, 0, top, lay.W, h, 0, 0, cv2.width, cv2.height); }
  } finally { B.sign = keep; A.viewOut = vo; A.numRect = nr; }
}
// unpaid rent on a tenant's card
// a reminder in force: the envelope, with one pip per step while rent is owed
function remChip(S, p) { if (!(p.reminded > S.day)) return ''; const st = p.owed > 0 ? (p.rStep || 1) : 0; return `<span class="remc ${p.finalWarn ? 'fin' : ''}" aria-label="Reminded">${ic('mail', 'in')}${st ? `<i>${[1, 2, 3].map(n => `<b class="${n <= st ? 'on' : ''}"></b>`).join('')}</i>` : ''}</span>`; }
function owedChip(S, amt) { return `<span class="owec" aria-label="Unpaid rent">${ic('coins', 'in')}−${L.fmt(S, amt)}</span>`; }
function renameBuilding(S, done) {
  const B = S.building;
  modal(`<div class="evh" style="--c:var(--acc)"><span class="evi">${ic('edit')}</span></div><h2>Building</h2><div class="row"><input id="rnNum" class="tin" style="width:84px;flex:none;text-align:center" maxlength="4" value="${esc(A.houseNum(S))}" aria-label="House number"><input id="rnIn" class="tin grow" maxlength="30" value="${esc(B.name)}" placeholder="${esc(L.BUILDINGS[B.type].name)}" aria-label="Building name"></div>
    <p><button class="ghost" id="rnSign" style="width:100%">${ic('sparkle')} House sign</button></p><div class="ch"><button class="pri" id="rnGo">${ic('check')} Save</button><button class="ghost" id="rnNo">Cancel</button></div>`, m => {
    const inp = m.querySelector('#rnIn'); inp.focus(); inp.select(); m.querySelector('#rnNum').onkeydown = e => { if (e.key === 'Enter') go(); };
    const nIn = m.querySelector('#rnNum'); nIn.oninput = () => { nIn.value = nIn.value.toUpperCase().replace(/[^0-9A-Z]/g, ''); };
    const go = () => { B.name = inp.value.trim().slice(0, 30) || L.BUILDINGS[B.type].name; const nv = nIn.value.trim(); if (/^[0-9]/.test(nv)) B.num = nv; closeModal(); toast('Building renamed'); done && done(); };
    m.querySelector('#rnGo').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
    m.querySelector('#rnNo').onclick = () => { closeModal(); done && done(); };
    m.querySelector('#rnSign').onclick = () => signDesigner(S, () => renameBuilding(S, done));
  });
}
function askFloor(S) {
  const st = L.floorState(S); if (!st.ok) return toast(st.cost ? `${st.why}: ${L.fmt(S, st.cost)}` : st.why || 'Not possible right now'); const top = L.topTenants(S);
  const go = how => { const e = L.startFloor(S, how); closeModal(); if (e) toast(e); else { toast('Construction started'); snd('coin'); } openSheet('upgrades'); };
  modal(`<div class="evh" style="--c:var(--acc)"><span class="evi">${ic('plus')}</span></div><h2>Add a floor</h2><p>${L.floorUnits(S).length} new apartments on top of the building. Takes about 6 months; the whole building hears it, the top floor most of all.</p>
    <div class="kv">${tile('coins', L.fmt(S, st.cost), 'Paid from savings')}${tile('clock', '~6 months', 'Work time')}</div>
    ${top.length ? `<div class="lbl">${ic('people', 'in')} Top floor: ${top.map(p => esc(p.first)).join(', ')}</div>
    <div class="ch"><button class="choice" data-h="discount"><span class="cl">Offer 20% off the rent to stay</span><span class="cr small mute">They stay, much less annoyed</span></button><button class="choice" data-h="notice"><span class="cl">Give them notice</span><span class="cr small mute">They move out; no penalty</span></button><button class="choice" data-h="stay"><span class="cl">They stay as they are</span><span class="cr small mute">Very unhappy for 6 months</span></button><button class="ghost" id="uNo">Not now</button></div>`
    : `<div class="ch"><button class="pri" data-h="stay">Start building</button><button class="ghost" id="uNo">Not now</button></div>`}`, b => {
    b.querySelector('#uNo').onclick = closeModal; b.querySelectorAll('[data-h]').forEach(x => x.onclick = () => go(x.dataset.h));
  });
}
// ---------- achievement & challenge pop-ups ----------
function confetti() { if (settings().calm) return; const cols = ['#ff7ab8', '#ffd040', '#2fcf8f', '#29adff', '#b07ae0']; for (let k = 0; k < 40; k++) { const c = document.createElement('div'); c.className = 'conf'; c.style.left = (10 + Math.random() * 80) + 'vw'; c.style.background = cols[k % 5]; c.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px'); c.style.animationDelay = (Math.random() * .4) + 's'; c.style.animationDuration = (1.4 + Math.random()) + 's'; document.body.appendChild(c); setTimeout(() => c.remove(), 2800); } }
function achPopup(x) {
  const S = app.S; let h;
  if (x.type === 'ach') { const a = L.ACH.find(q => q.k === x.k); snd('coin'); h = `<div class="evh" style="--c:#ffb347"><span class="evi">${ic(a.icon)}</span></div><p class="small acc" style="margin:0">Achievement unlocked!</p><h2>${esc(a.name)}</h2><p>${esc(a.desc)}.</p><p class="good"><b>${esc(L.rewardText(S, a.reward))}</b></p>`; }
  else if (x.type === 'chal') { const c = L.CHAL[x.k]; h = `<div class="evh" style="--c:var(--sky)"><span class="evi">${ic('star')}</span></div><p class="small acc" style="margin:0">New challenge</p><h2>${esc(c.name)}</h2><p>${esc(c.desc(S.chal, S))}.</p><p class="small">Reward: <b>${esc(L.rewardText(S, c.reward))}</b> · see Menu → Trophies</p>`; }
  else if (x.type === 'dream') { const p = L.person(S, x.who); snd('coin'); confetti && confetti(); h = `<div class="evh" style="--c:#ff7ab8"><span class="evi">${ic(x.icon || 'star')}</span></div><p class="small acc" style="margin:0">A dream came true!</p><h2>${esc(x.name)}</h2>${p ? `<div class="evp"><span>${pt(p.avatar, 4)}<b>${esc(p.first)}</b></span></div>` : ''}<p>${esc(x.text)}</p><p class="good small">${ic('star', 'in')} 5-star review · +150 XP · they stay at least a year</p>`; }
  else if (x.type === 'level') { snd('coin'); const P = L.prog(S); h = `<div class="evh" style="--c:#b07ae0"><span class="evi">${ic('star')}</span></div><p class="small acc" style="margin:0">Level up!</p><h2>Level ${x.lvl}</h2><p>You earned ${x.from && x.from < x.lvl ? (x.lvl - x.from + 1) + ' skill points' : 'a skill point'}${P.pts > 1 ? ` (${P.pts} to spend)` : ''}. Pick a skill in Money, People or Builder.</p>${Object.keys(L.BUILDINGS).filter(k => L.BUILDINGS[k].unlock >= (x.from || x.lvl) && L.BUILDINGS[k].unlock <= x.lvl).map(k => `<p class="small">${ic('key', 'in')} <b>New building unlocked:</b> ${esc(L.BUILDINGS[k].name)} — look for it under Building → Move.</p>`).join('')}`; return modal(h + `<div class="ch"><button class="pri" id="lvGo">Choose a skill</button><button class="ghost" id="mx">Later</button></div>`, b => { b.querySelector('#mx').onclick = closeModal; b.querySelector('#lvGo').onclick = () => { closeModal(); openSheet('skills'); }; }); }
  else { const c = L.CHAL[x.k]; snd('coin'); h = `<div class="evh" style="--c:var(--mint)"><span class="evi">${ic('check')}</span></div><p class="small acc" style="margin:0">Challenge complete!</p><h2>${esc(c.name)}</h2><p class="good"><b>${esc(L.rewardText(S, c.reward))}</b></p>`; }
  modal(h + `<div class="ch"><button class="pri" id="mx">Nice!</button></div>`, b => b.querySelector('#mx').onclick = closeModal);
}
// ---------- relations ----------
const REL_IC = { dating: 'heart', best: 'heart', good: 'heart', friend: 'heart', disliked: 'bolt', feud: 'bolt' };
function lvBar(v) { const lv = L.relLevel(v); return `<span class="lvbar">${L.REL_LEVELS.map((l, i) => `<i class="l${i} ${i === lv ? 'on' : ''}"></i>`).join('')}</span>`; }
function relMini(S, p) { if (!L.relationsOf) return ''; const r = L.relationsOf(S, p); if (!r.length) return ''; return `<br><span class="relmini">${r.slice(0, 4).map(x => `<i class="${x.st}" title="${esc(L.REL_LABEL[x.st])}: ${esc(x.q.first)}">${ic(REL_IC[x.st], 'in')}${esc(x.q.first)}</i>`).join('')}</span>`; }
const LV_COL = ['#9b1c2a', '#e5484d', '#b8b0c8', '#8fd8a0', '#3fbf6a', '#1fa855'];
function relationsHtml(S) {
  const host = k => { const ok = L.partyReady(S, k); return `<button class="hostb ${ok ? '' : 'cool'}" data-host="${k}">${ic(k === 'party' ? 'party' : 'sparkle')}<span><b>${k === 'party' ? 'Building party' : 'Cleaning day'}</b><small>${ok ? L.fmt(S, L.PARTY[k].cost) : 'in ' + (S.partyCd[k] - S.day) + ' d'}</small></span></button>`; };
  const ts = L.tenantsList(S);
  const rowsFor = p => ts.filter(q => q !== p).map(q => ({ q, v: L.rel(S, p, q), st: L.relStatus(S, p, q), k: L.relKey(p.id, q.id) })).sort((a, b) => b.v - a.v);
  const web = (p, rs) => { const W = 300, H = 250, cx = W / 2, cy = H / 2 - 6, R0 = Math.min(98, 60 + rs.length * 5); const pos = rs.map((x, n) => { const a = -Math.PI / 2 + n / rs.length * Math.PI * 2; return { x: cx + Math.cos(a) * R0, y: cy + Math.sin(a) * R0 * .86 }; });
    const lines = rs.map((x, n) => { const lv = x.st === 'dating' ? 5 : L.relLevel(x.v); const w = 1.5 + Math.abs(x.v) / 9; return `<line x1="${cx}" y1="${cy}" x2="${pos[n].x}" y2="${pos[n].y}" stroke="${x.st === 'dating' ? '#ff4f86' : LV_COL[lv]}" stroke-width="${w.toFixed(1)}" ${lv === 2 ? 'stroke-dasharray="3 4"' : ''} stroke-linecap="round"/>`; }).join('');
    const nodes = rs.map((x, n) => `<span class="wn" style="left:${pos[n].x}px;top:${pos[n].y}px">${pt(x.q.avatar, 2)}<small>${esc(x.q.first)}</small></span>`).join('');
    return `<div class="web" style="width:${W}px;height:${H}px"><svg width="${W}" height="${H}">${lines}</svg>${nodes}<span class="wn me" style="left:${cx}px;top:${cy}px">${pt(p.avatar, 3)}</span></div>`; };
  const tenant = p => { const rs = rowsFor(p); const fr = rs.filter(x => L.friendly(x.st)).length, en = rs.filter(x => x.st === 'feud' || x.st === 'disliked').length; const open = app.relOpen === p.id;
    return `<details class="relt" data-rp="${p.id}" ${open ? 'open' : ''}><summary>${pt(p.avatar, 2)}<span class="grow"><b>${esc(p.first)} ${esc(p.last)}</b><br><span class="small mute">apt ${p.unit + 1}${p.partner ? ` · ${ic('heart', 'in')} ${esc((L.person(S, p.partner) || {}).first || '')}` : ''}</span></span><span class="rcount">${fr ? `<i class="f">${ic('heart', 'in')}${fr}</i>` : ''}${en ? `<i class="e">${ic('bolt', 'in')}${en}</i>` : ''}</span>${ic('back', 'chev')}</summary>
      ${open ? `<div class="webwrap">${web(p, rs)}</div><div class="rels">${rs.map(x => { const cd = S.medCd && S.medCd[x.k] > S.day; const lv = L.relLevel(x.v); return `<div class="relline">${pt(x.q.avatar, 2)}<span class="grow"><b>${esc(x.q.first)}</b> <span class="small" style="color:${x.st === 'dating' ? '#ff4f86' : LV_COL[lv]}">${x.st === 'dating' ? 'Dating' : L.REL_LEVELS[lv].name}</span>${lvBar(x.v)}</span>${x.st === 'feud' ? `<button class="med sm ${cd ? 'cool' : ''}" ${cd ? 'disabled' : ''} data-med="${p.id},${x.q.id}">${cd ? 'Wait' : 'Mediate'}</button>` : ''}</div>`; }).join('')}</div>` : ''}</details>`; };
  const pairs = L.pairs(S); const feuds = pairs.filter(x => x.st === 'feud').length, fr = pairs.filter(x => L.friendly(x.st)).length;
  return `<div class="hosts">${host('party')}${host('cleaning')}</div><div class="relts">${ts.map(tenant).join('')}</div>`;
}
// relationship view: the walls between neighbours turn green (friends) to red (enemies)
function relColor(v) { const t = Math.max(0, Math.min(1, (v + 30) / 60)); const a = [155, 28, 42], m = [200, 192, 212], g = [31, 168, 85]; const c = t < .5 ? a.map((x, i) => x + (m[i] - x) * t * 2) : m.map((x, i) => x + (g[i] - x) * (t - .5) * 2); return `rgb(${c.map(Math.round).join(',')})`; }
function drawRelWalls(ctx, S) {
  const lay = app.lay; if (!lay || app.layType !== S.building.type) return; const U = S.building.units; const head = i => L.tenantOf(S, U[i]);
  const pulse = .75 + .25 * Math.sin(performance.now() / 300);
  for (let i = 0; i < U.length; i++) for (const j of L.neighbours(S, i)) {
    if (j <= i) continue; const a = head(i), b = head(j); if (!a || !b) continue; const ra = lay.rects[i], rb = lay.rects[j]; if (!ra || !rb) continue;
    const v = L.rel(S, a, b); ctx.fillStyle = relColor(v); ctx.globalAlpha = Math.abs(v) >= 8 ? pulse : .8;
    if (Math.abs(ra.y - rb.y) < 5) { const [l, r] = ra.x < rb.x ? [ra, rb] : [rb, ra]; const x0 = l.x + l.w, x1 = r.x; const w = x1 - x0 > 10 ? 3 : Math.max(4, Math.min(8, x1 - x0 + 2)); ctx.fillRect(Math.round((x0 + x1) / 2 - w / 2), l.y + 2, w, l.h - 4); }
    else { const [t, b2] = ra.y < rb.y ? [ra, rb] : [rb, ra]; const xa = Math.max(t.x, b2.x) + 4, xb = Math.min(t.x + t.w, b2.x + b2.w) - 4; if (xb > xa) ctx.fillRect(xa, t.y + t.h - 1, xb - xa, 5); }
  }
  ctx.globalAlpha = 1;
}
function updateRelMarks() {
  const S = app.S, box = $('#marks'); if (!S || !app.lay || !L.pairs) return; const z = app.z;
  const want = L.pairs(S).filter(x => (L.friendly(x.st) || x.st === 'feud') && L.neighbours(S, x.a.unit).includes(x.b.unit));
  const key = want.map(x => x.k + x.st).join(',') + '|' + z.s.toFixed(3) + z.x.toFixed(0) + z.y.toFixed(0);
  if (box.dataset.rkey === key) return; box.dataset.rkey = key; box.querySelectorAll('.relm').forEach(m => m.remove());
  const sz = Math.max(18, Math.min(26, 7 * z.s));
  box.insertAdjacentHTML('beforeend', want.map(x => { const ra = app.lay.rects[x.a.unit], rb = app.lay.rects[x.b.unit]; const same = Math.abs(ra.y - rb.y) < 5;
    const cx = same ? (ra.x < rb.x ? ra.x + ra.w : rb.x + rb.w) + (Math.abs((ra.x < rb.x ? rb.x - ra.x - ra.w : ra.x - rb.x - rb.w)) / 2) : (Math.max(ra.x, rb.x) + Math.min(ra.x + ra.w, rb.x + rb.w)) / 2;
    const cy = same ? ra.y + 14 : Math.max(ra.y, rb.y) - 1;
    return `<button class="relm ${x.st}" data-rel="1" style="left:${z.x + cx * z.s}px;top:${z.y + cy * z.s}px;width:${sz}px;height:${sz}px" aria-label="${esc(x.a.first)} and ${esc(x.b.first)}: ${L.REL_LABEL[x.st]}">${ic(REL_IC[x.st])}</button>`; }).join(''));
  box.querySelectorAll('[data-rel]').forEach(b => b.onclick = () => { app.tenTab = 'rel'; openSheet('tenants'); });
}
// ---------- tutorial: spotlight tours, shown the first time you meet each screen ----------
const TOURS = {
  hud: [[null, 'Your first year', 'A quick tour of the screen. Tap Next, or Skip to explore on your own. You can restart tips in Settings.'], ['#hLv', 'Level and skills', 'Your level and XP. Each level gives a skill point: tap here to open the skill tree. A red badge shows points to spend.'], ['.clock', 'Time and speed', 'Days pass in real time; rent is collected at the end of each month. Pause any time, or speed up 2× or 4×.'], ['.bub.cb', 'Your cash', 'Savings pay for adverts, repairs and upgrades. Keep a buffer for bad months.'], ['#hMail', 'Mailbox', 'Letters that need an answer: applications and requests. A red flag means something is waiting for you.'], ['#hBell', 'Notifications', 'News, bills and updates — read-only, nothing to answer.'], ['#view', 'Your building', 'Tap an apartment to open it. Hold one for quick actions like chatting. Pinch or use + and − to zoom.'], ['#zView', 'Inside or outside', 'Switch between the rooms and the outside of your building.'], ['#zRel', 'Neighbour walls', 'Colours the walls between neighbours: green for friends, red for enemies.'], ['#bbar [data-s="building"]', 'Building', 'Rent, value, condition and upgrades for the whole building.'], ['#bbar [data-s="tenants"]', 'Tenants', 'Everyone living here, their mood, and their friendships and feuds.'], ['#bbar [data-s="money"]', 'Money', 'Cash, loan, monthly costs and your providers.'], ['#bbar [data-s="biz"]', 'Businesses', 'Shops, cafés and bars on your ground floor. Opens at level ' + L.bizLevel() + '.'], ['#bbar [data-s="menu"]', 'Menu', 'Save, settings and help.'], [null, 'First goal', 'Fill an empty apartment: tap it, set the rent, and post an advert.']],
  basement: [['#basLbl', 'Basement', 'Tap an empty space to build a shared room there. Wider rooms cost more and do more.']],
  building: [['.bstrip', 'At a glance', 'Rent per month, building value and where you live. Tap any of them for more.'], ['.btiles', 'Your building', 'Condition, upgrades, the season and inspections. Each tile opens more.'], ['.aptlist', 'Apartments', 'Every home in the building. Tap one to manage it.'], ['#bMove', 'Move', 'Sell this building and move to a bigger one here.']],
  tenants: [['#sheet .list .li', 'A tenant', 'Name, job and apartment. The face and number on the right show their happiness; the arrow shows if it is rising or falling.'], ['#tTabs', 'Relations', 'Switch to Relations to see who are friends, who are dating and who can\'t stand each other.']],
  rel: [['.hosts', 'Bring people together', 'Host a building party or a cleaning day to improve everyone\'s relations.'], ['.relts', 'Relationships', 'Tap a tenant to see their web of relationships, from Enemies to Best friends. Friends make each other happier; enemies cause trouble. Mediate feuds before they boil over.']],
  money: [['#sheet .kv', 'Money tiles', 'Cash, net worth, loan and monthly costs. Tap any tile to dig deeper.'], ['#sheet .net', 'Expected each month', 'Rent coming in minus everything going out. Keep this above zero.'], ['#mTabs', 'Providers', 'Electricity, water, cleaning, insurance and repairs. Contracts run out — compare offers and haggle in time.']],
  prov: [['.provlist .pcard', 'A provider contract', 'Who you use, what it costs and when the contract ends. Cheap is cheap for a reason; premium keeps tenants happier.'], ['[data-pv]', 'Compare offers', 'Pick a contract length, choose an offer and try to haggle the price down. Push too hard and they walk away.']],
  inbox: [['#sheet', 'Mailbox', 'Applications, tenant news and bills. Tap a letter to read it; applications let you accept, ask a question or say no.']],
  apt_empty: [['.stepper', 'Set the rent', 'Market rent is a good start. Lower rent brings more applicants; higher rent fewer.'], ['#sheet .seg', 'Advertise', 'Bigger adverts cost more but bring more letters. Letters arrive over a few days.'], ['.ups', 'Upgrades', 'An empty apartment is the perfect time for a new kitchen, bathroom or floors.']],
  biz_own: [['.osign', 'Your own business', 'You keep all the takings, but you pay for stock, staff and running costs. Tap the sign to change the name or logo.'], ['#oHire', 'Staff', 'Without staff you run it yourself and get tired. Good staff make customers happier.'], ['.oset', 'Run it', 'Prices, opening hours and stock change both the takings and how much customers like it.'], ['#sheet .btrs', 'Traits', 'Every business has its own strengths and weaknesses. Tap one to see what it does.'], ['#sheet .ups', 'Upgrades', 'Three for each business. They show in the building, inside and out on the street.'], ['#oFame', 'Fame and stars', 'Customers leave reviews. Good stars and busy days make your business famous: New, Local spot, Popular, Hotspot, Famous.'], ['.omenu', 'Menu', 'Three things on the menu. Better ones unlock as you get famous. The sparkle marks this week\'s trend.']],
  biz_rush: [['.rq', 'Rush hour!', 'Customers queue up, each wanting something. Their bar shows how long they will wait.'], ['.rbtns', 'Serve', 'Tap what they want. Serve three in a row for tips.']],
  biz_pick: [['.blist', 'Pick a business', 'Each one has its own traits. Tap a trait icon to see what it does. More unlock as you level up.']],
  biz_pitch: [['.pitches', 'Business plans', 'Each plan has a business idea, its owner and a rent offer: a fixed rent plus a share of sales. Read between the lines, ask one question, or haggle before you choose.'], ['#sheet .btrs', 'Traits', 'What kind of business it is: busy in summer, loud at night, good for the tenants above. Tap one to see.']],
  biz_open: [['.bizopt', 'Businesses', 'Ground-floor apartments can become a business: a café, pub, bakery, arcade and many more.'], ['#aConv', 'A business space', 'Convert it first. Then rent it out to a business owner, or run a business yourself.']],
  biz: [['#sheet .who', 'The owner', 'Owners have moods and personalities, like tenants. Chat and gifts work on them too.'], ['.bizc', 'Business health', 'Good health means more customers and more money for you. When it drops, the owner asks for help.'], ['#sheet .pills', 'Rent', 'Fixed rent, your share of this month\'s sales and the opening hours.'], ['#sheet .btrs', 'Traits', 'Every business has its own strengths and weaknesses. Tap one to see what it does.'], ['#sheet .ups', 'Upgrades', 'Three for each business. The owner asks before adding one, and you can see it in the building.']],
  apt_tenant: [['#sheet .who', 'Tenant card', 'Who lives here, their rent and lease.'], ['.moodbars', 'Why they feel this way', 'Neighbours, the home itself, rent and how you treat them all add up to their happiness.'], ['.acts', 'Interact', 'Chat, give a gift, remind about rent or offer a discount. Each has a cool-down.'], ['.contract', 'The lease', 'Length, notice period and the house rules you agreed on.']],
  reserve: [['.mkres', 'Reserved', 'The building is yours for 30 days. Sell your current building before time runs out.'], ['.mkrow.sel', 'Your pick', 'Tap it to see it again, or cancel with ×.']],
  loanoff: [['.lnoffs', 'Loan offers', 'The bank makes three offers. They change every 6 months.'], ['.lnhead', 'Bank trust', 'Pay on time to earn better rates. Missed payments cost trust.']],
  nego: [['.nreq', 'Their requests', 'Applicants may ask for changes to your terms. Accept or refuse each one.'], ['.nb.nn', 'Refusing', 'Refuse too much and they may walk away. Saying yes makes them happier.']],
  sign: [['#sLease', 'Lease length', 'The ♥ marks what they wished for. Matching their wish makes them happier.'], ['#sNotice', 'Notice period', 'Three months makes tenants feel secure — but your own notice also takes three months.'], ['.rule', 'House rules', 'Pick rules for this lease. Strict rules prevent trouble, but tenants who clash with them may break them.']],
  dream: [['.dreamc', 'Dreams', 'Every tenant has a life goal. It unfolds as three stories months apart, and your answers move the bar up or down. Tap it to see your choices so far.'], ['.dreamc', 'A dream come true', 'Help it all the way and they celebrate, leave a 5-star review and stay at least a year.']],
  dream_ev: [['#mbox .ch', 'A dream story', 'This is part of a tenant\'s dream. Your choice moves it forward or back — follow it on their tenant card.']],
  kids: [['.kidrow', 'Kids', 'Kids grow a year every 120 days, from baby to teen, and move out at 18.'], ['.kidrow', 'Room to grow', 'A growing family needs space. In a cramped home they get unhappy — offer them a bigger apartment.']],
  meeting: [['#mbox .ch', 'The building meeting', 'Once a year the tenants vote. The faces show who wants what. Fund one of the top three, or say not this year.']],
  insp_tile: [['[data-go="insp"]', 'Inspection coming', 'The city will inspect your building. Open the checklist to see what to fix before the day.']],
  insp: [['#sheet .list', 'Inspection checklist', 'What the inspector would find today. Tap an item to open that apartment and fix it.'], ['#sheet .list .li:last-child', 'Model Building', 'No issues and 70% average condition wins a golden plaque by the door.']],
  skills: [['#skView', 'Skill tree', 'Four branches grow from you: Money, People, Builder and Market. A skill opens once the one before it is learned.'], ['.skn.can', 'Ready to learn', 'Glowing skills can be learned now. Tap one to read about it and learn it.'], ['#skReset', 'Reset', 'Changed your mind? Get all your points back for a fee.']],
  market: [['.mksteps', 'Moving up', 'Pick a building, sell yours, then choose who comes along.'], ['.mkrow', 'Listings', 'Tap a building to see it. Prices you can afford are in orange.'], ['#sheet .sub', 'Budget', 'Your cash plus what your building sells for right now.']],
  trophies: [['#sheet .lbl', 'Challenges', 'Now and then a challenge fits your situation. Beat it in time for a reward.'], ['.trophies', 'Trophies', 'Progress on every trophy. Each one pays cash, reputation or new facade colours.']],
  upgrades: [['.ups', 'Building upgrades', 'Paid from savings. Big projects take weeks and the noise bothers tenants while they last.'], ['#sheet .list', 'Apartment upgrades', 'Open an apartment to renovate it. Kitchens, bathrooms and floors need it empty.']]
};
function tour(key, fromQueue) {
  const S = app.S; const steps = TOURS[key];
  if (!S || !steps || S.hints['t_' + key] || !settings().tips || app.coach) { if (fromQueue) pump(); return; }
  let k = 0; if (key === 'hud' && $('#sheet').classList.contains('on')) shClose();
  const box = $('#coach'); app.coach = key;
  const end = () => { box.classList.remove('on'); box.innerHTML = ''; app.coach = null; if (fromQueue) pump(); };
  const show = () => {
    if (app.S !== S || app.coach !== key) { if (app.coach === key) app.coach = null; return; }
    while (k < steps.length && steps[k][0] && !document.querySelector(steps[k][0])) k++;
    if (k >= steps.length) return end();
    const [sel, title, text] = steps[k]; const el = sel ? document.querySelector(sel) : null; S.hints['t_' + key] = 1;
    let spot = '', pos = 'center';
    if (el) { el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(); const pad = 6; spot = `<div class="cspot" style="left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px"></div>`; pos = r.height > innerHeight * .45 ? 'top:50%;transform:translateY(-50%)' : r.top + r.height / 2 > innerHeight / 2 ? `top:${Math.max(12, r.top - 12)}px;transform:translateY(-100%)` : `top:${Math.min(innerHeight - 200, r.bottom + 12)}px`; }
    box.innerHTML = `${spot || '<div class="cdim"></div>'}<div class="cbub" style="${el ? pos : 'top:50%;transform:translateY(-50%)'}"><b>${esc(title)}</b><p>${esc(text)}</p><div class="crow"><button class="ghost sm" id="cSkip">Skip tips</button><span class="mute small">${k + 1} / ${steps.length}</span><button class="pri sm" id="cNext">${k + 1 < steps.length ? 'Next' : 'Got it'}</button></div></div>`;
    box.classList.add('on');
    box.querySelector('#cNext').onclick = () => { k++; show(); };
    box.querySelector('#cSkip').onclick = () => { Object.keys(TOURS).forEach(t => S.hints['t_' + t] = 1); end(); };
  };
  setTimeout(show, 250);
}
// tap a dream: what it is, the reward and your choices so far
function dreamPop(S, p) {
  const dr = p.dream, def = L.DREAMS[dr ? dr.k : p.mem.dreamDone]; if (!def) return;
  const hist = (dr ? dr.hist : p.mem.dreamHist) || []; const prog = dr ? dr.prog : 100;
  modal(`<div class="evh" style="--c:#ff7ab8"><span class="evi">${ic(def.icon)}</span></div><p class="small acc" style="margin:0">${esc(p.first)}</p><h2>${esc(def.name)}</h2>
  <div class="dreamc ${dr ? '' : 'done'}"><span class="grow"><span class="dbar"><i style="width:${prog}%"></i></span></span><b class="dp">${prog}%</b></div>
  <div class="lbl">${ic('star', 'in')} Reward</div><p class="good small" style="margin:0">5-star review · +150 XP · they stay at least a year</p>
  ${hist.length ? `<div class="lbl">${ic('book', 'in')} Your choices</div><div class="list">${hist.map(h => `<div class="li"><span class="grow"><b>${esc(h.t)}</b><br><span class="small mute">${esc(h.c)}</span></span><b class="small ${h.g >= 30 ? 'good' : h.g >= 15 ? '' : 'mute'}">+${h.g}%</b></div>`).join('')}</div>` : ''}
  <div class="ch"><button class="pri" id="mx">OK</button></div>`, b => b.querySelector('#mx').onclick = closeModal);
}
// hold an apartment: quick actions
function showRadial(i, cx, cy) {
  const S = app.S; const own = !L.tenantOf(S, S.building.units[i]) && L.bizOwner ? L.bizOwner(S, S.building.units[i]) : null; const p = own || L.tenantOf(S, S.building.units[i]); const box = $('#radial');
  const items = own ? [['chat', 'q'], ['gift', 'heart'], ['card', 'store']] : [['chat', 'q'], ['gift', 'heart'], ['remind', 'mail'], ['discount', 'coins'], ['card', 'people']];
  const rad = 74; const x = Math.max(rad + 30, Math.min(innerWidth - rad - 30, cx)), y = Math.max(rad + 30, Math.min(innerHeight - rad - 30, cy));
  box.innerHTML = `<div class="rc" style="left:${x}px;top:${y}px">${pt(p.avatar, 3)}<b>${esc(p.first)}</b></div>` + items.map(([k, icn], n) => { const a = -Math.PI / 2 + n * 2 * Math.PI / items.length; const ready = k === 'card' || L.actionReady(S, p, k); return `<button class="rb ${ready ? '' : 'cool'}" data-k="${k}" style="left:${x + Math.cos(a) * rad}px;top:${y + Math.sin(a) * rad}px;animation-delay:${n * 30}ms" aria-label="${k === 'card' ? 'Open card' : L.ACTIONS[k].label}">${ic(icn)}<span>${{ chat: 'Chat', gift: 'Gift', remind: 'Remind', discount: 'Discount', card: 'Card' }[k]}</span></button>`; }).join('');
  const ptc = box.querySelector('[data-pt]'); mount(box.querySelector('.rc'), box.querySelector('.rc').innerHTML);
  box.classList.add('on'); A.highlight = i;
  box.querySelectorAll('[data-k]').forEach(b => b.onclick = ev => { ev.stopPropagation(); closeRadial(); const k = b.dataset.k; if (k === 'card') openApt(i); else runAction(S, p, k, () => { }); });
  box.onclick = e => { if (e.target === box) closeRadial(); };
}
function closeRadial() { $('#radial').classList.remove('on'); A.highlight = -1; }
// live reaction bubbles over tenants
function popReactions() {
  if (app.S && app.S.reacts && app.S.reacts.length && settings().faces === false) { app.S.reacts.length = 0; return; }
  const S = app.S; if (!S || !S.reacts || !S.reacts.length || !app.lay || modalOpen() || app.lay.rects.length !== S.building.units.length || app.layType !== S.building.type) return;
  const box = $('#marks'); const z = app.z;
  S.reacts.splice(0).forEach((rx, n) => {
    const p = L.person(S, rx.id); if (!p || p.unit < 0 || p.status !== 'tenant') return;
    const r = app.lay.rects[p.unit]; const wk = app.walkers[p.unit]; const wx = wk ? Math.min(r.w - 13, Math.max(2, wk.x * (r.w - 15) / 46)) : r.w / 2;
    const x = z.x + (r.x + wx + 5) * z.s, y = z.y + (r.y + r.h - 34) * z.s;
    const d = document.createElement('div'); d.className = 'react'; d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.animationDelay = (n * 120) + 'ms';
    d.innerHTML = face(rx.v > 0 ? 85 : rx.v < 0 ? 10 : 50, 26); box.appendChild(d); (A.reacting = A.reacting || {})[rx.id] = performance.now() + 2300 + n * 120; if (n === 0) setTimeout(() => snd(rx.v < 0 ? 'sad' : 'pop'), 150); setTimeout(() => d.remove(), 2200 + n * 120);
  });
}
// trait bubble
document.addEventListener('click', e => {
  const pop = $('#pop'); const chip = e.target.closest && e.target.closest('.tr');
  if (!chip) { if (!e.target.closest || !e.target.closest('#pop')) pop.classList.remove('on'); return; }
  e.stopPropagation(); const t = chip.dataset.tr;
  if (t === '?') pop.innerHTML = `<b>${ic('q', 'in')} Hidden trait</b><p>Not discovered yet. Watch for events, gossip and time — or ask a question before they move in.</p>`;
  else { const T = L.TRAITS[t]; const li = T.likes.map(x => plural(x, 1)), di = T.dislikes.map(x => plural(x, 0)); pop.innerHTML = `<b>${esc(T.name)}</b><p>${esc(T.effect)}.</p>${li.length ? `<div class="pl">${ic('heart', 'in')} ${li.map(esc).join(', ')}</div>` : ''}${di.length ? `<div class="pd">${ic('bolt', 'in')} ${di.map(esc).join(', ')}</div>` : ''}`; }
  const r = chip.getBoundingClientRect(); pop.classList.add('on'); const w = pop.offsetWidth, h = pop.offsetHeight;
  let x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)), y = r.top - h - 10; if (y < 8) y = r.bottom + 10;
  pop.style.left = x + 'px'; pop.style.top = y + 'px';
}, true);
$('#sheet').addEventListener('scroll', () => $('#pop').classList.remove('on'), { passive: true });
$('#mbox').addEventListener('scroll', () => $('#pop').classList.remove('on'), { passive: true });
// problem markers over the building
function updateMarks() {
  updateBells();
  const S = app.S, box = $('#marks'); if (!S || !app.lay) return; const z = app.z; const want = [];
  S.building.units.forEach((u, i) => { u.problems.forEach((pr, k) => want.push({ i, k, pr })); });
  const key = want.map(w => w.i + ':' + w.pr.type + ':' + !!w.pr.fix).join(',') + '|' + z.s.toFixed(3) + z.x.toFixed(0) + z.y.toFixed(0);
  if (box.dataset.key === key) return; box.dataset.key = key; box.querySelectorAll('.mark').forEach(m => m.remove());
  const ICON = { plumbing: 'drip', electrical: 'bolt', wood: 'door', appliance: 'box', heating: 'snow', balcony: 'door' };
  box.insertAdjacentHTML('beforeend', want.map(({ i, k, pr }) => { const r = app.lay.rects[i]; const x = z.x + (r.x + r.w - 6 - k * 16) * z.s, y = z.y + (r.y + 2) * z.s; const sz = Math.max(24, Math.min(36, 9 * z.s)); return `<button class="mark ${pr.fix ? 'fixing' : ''}" data-a="${i}" style="left:${x}px;top:${y}px;width:${sz}px;height:${sz}px" aria-label="${L.PROBLEMS[pr.type].name} in apartment ${i + 1}">${ic(pr.fix ? 'clock' : (ICON[pr.type] || 'wrench'))}</button>`; }).join(''));
  box.querySelectorAll('[data-a]').forEach(b => b.onclick = () => openApt(+b.dataset.a));
}
function updateBells() {
  const S = app.S, box = $('#marks'); if (!S || !app.lay || !L.rushReady) return; const z = app.z; const hour = Math.floor(app.acc / DAY_MS * 24);
  const want = L.bizList(S).filter(i => L.rushReady(S, i, hour));
  const key = want.join(',') + '|' + z.s.toFixed(3) + z.x.toFixed(0) + z.y.toFixed(0);
  if (box.dataset.bkey === key) return; box.dataset.bkey = key; box.querySelectorAll('.bell').forEach(m => m.remove());
  box.insertAdjacentHTML('beforeend', want.map(i => { const r = app.lay.rects[i]; const x = z.x + (r.x + 8) * z.s, y = z.y + (r.y + 4) * z.s; const sz = Math.max(28, Math.min(40, 10 * z.s)); return `<button class="mark bell" data-rush="${i}" style="left:${x}px;top:${y}px;width:${sz}px;height:${sz}px" aria-label="Rush hour">${ic('bell')}</button>`; }).join(''));
  box.querySelectorAll('[data-rush]').forEach(b => b.onclick = () => rushFlow(S, +b.dataset.rush));
}
applySettings();
showMenu();
initDb();
}
