{
// ============ Yardımcılar ============
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const trLow = s => s ? s.charAt(0).toLocaleLowerCase('tr') + s.slice(1) : s;
const KEEP = /suresi|^Hz\.|^Allah|^Kur'an|^Ebu |^Ahmed|^Muaz|^Zeyd|^Varaka|^Ahi |^Necmeddin|^Üsküdar|^Doğu ve Batı|^Özgürlüğe|^Demokratik|^Dayton|^Bosna|^Saraybosna|^Mecelle|^Faruk|^Kudüs|^Tahire|^Şam$|^Hüzün|^Meysere|^Münker|^Cebrail|^İsrafil|^Kadir|^Miraç|^Ramazan|^Hacerülesved|^Veda|^Mina$|^Safa$|^Zilhicce|^Kurban Bayramı|^Şevval|^Arafat|^İslam|^Bilge Kral|^Edille|^Hezarfen|^Hz|^İmam |^Ahmet |^Haşr|^Süheyl|^Hucurat|^Taha$|^Fatma|^Mehmet |^Furkan|^Mâlik|^Keçeci|^Gurabahane|^Rahman$|^İbni |^Medyen|^Tacire|^Hacun|^Reyyân|^Maide|^Nahl|^Cuma$|^Rad$|^Ankebut|^Mekke|^Makam|^Müzdelife|^Mescid|^Medine|^Kevser|^Âl-i/;
const inSentence = (sent, a) => sent.indexOf('___') > 0 && !KEEP.test(a) ? trLow(a) : a;
const fill = (sent, a) => sent.replace('___', inSentence(sent, a));
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function shuffle(a, r = Math.random) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; }
const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); };
const nf = x => x.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pct = (c, a) => a ? Math.round(c / a * 100) : null;
const fmtDate = ts => new Date(ts).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('on'), 2200); }
function confirmBox(html, yes = 'Tamam') {
  return new Promise(res => {
    const d = $('#dlg'); $('#dlgBody').innerHTML = html; $('#dlgYes').textContent = yes;
    const done = v => { d.close(); $('#dlgYes').onclick = $('#dlgNo').onclick = null; res(v); };
    $('#dlgYes').onclick = () => done(true); $('#dlgNo').onclick = () => done(false);
    d.oncancel = e => { e.preventDefault(); done(false); };
    if (d.showModal) d.showModal(); else res(true);
  });
}

// ============ Veri dizinleri ============
const UNITS = D.units.sort((a, b) => a.book - b.book || a.no - b.no);
const TOP = {}, TOPICS = [];
UNITS.forEach(u => u.topics.forEach((t, i) => { t.unit = u; t.idx = i; TOP[t.id] = t; TOPICS.push(t); }));
const TYPE_NAME = { m: 'Çoktan seçmeli', b: 'Boşluk doldurma', t: 'Doğru / Yanlış', f: 'Doğru / Yanlış' };
function Q(qid) {
  const [tid, i, ty] = qid.split('-'), t = TOP[tid], f = t.facts[+i];
  return { id: qid, tid, i: +i, type: ty, t, f };
}
const answerOf = q => q.type === 'm' || q.type === 'b' ? q.f[1] : q.type === 't' ? 'D' : 'Y';
const isRight = (q, v) => v != null && v === answerOf(q);
const optsOf = q => shuffle([q.f[1], q.f[2], q.f[3], q.f[4]], rng(hash(q.id)));
const truth = q => fill(q.f[5], q.f[1]);

// Kartlar
const CARDS = {}, CARDS_BY_TOPIC = {};
TOPICS.forEach(t => {
  const list = [];
  t.terms.forEach((x, i) => list.push({ id: t.id + '-k' + i, tid: t.id, f: x[0], b: x[1], kind: 'Kavram' }));
  t.facts.forEach((x, i) => list.push({ id: t.id + '-c' + i, tid: t.id, f: x[0], b: x[1], kind: 'Soru' }));
  list.forEach(c => CARDS[c.id] = c); CARDS_BY_TOPIC[t.id] = list;
});

// ============ 40 test (deterministik üretim) ============
const TESTS = (() => {
  const specs = [];
  UNITS.forEach(u => [1, 2].forEach(k => specs.push({ kind: 'Ünite', title: `${u.title} ${k}`, sub: `İslam ${u.book} · ${u.no}. ünite testi`, topics: u.topics.map(t => t.id), book: u.book })));
  [1, 2].forEach(b => [1, 2, 3, 4].forEach(k => specs.push({ kind: 'Kitap', title: `İslam ${b} genel deneme ${k}`, sub: `İslam ${b} kitabının tüm üniteleri`, topics: TOPICS.filter(t => t.unit.book === b).map(t => t.id), book: b })));
  for (let k = 1; k <= 16; k++) specs.push({ kind: 'Yarışma', title: `Yarışma denemesi ${k}`, sub: 'İki kitabın tamamı, karma', topics: TOPICS.map(t => t.id), book: 0 });
  const use = {};
  const r = rng(20261217);
  specs.forEach((s, n) => {
    s.no = n + 1;
    const slots = shuffle([...Array(10).fill('m'), ...Array(10).fill('b'), ...Array(10).fill('tf')], r);
    const order = shuffle(s.topics, r); let ti = 0;
    const usedFacts = new Set(), qs = [];
    for (const slot of slots) {
      let best = null;
      for (let tries = 0; tries < order.length && !best; tries++) {
        const tid = order[ti % order.length]; ti++;
        const t = TOP[tid]; let cand = null, cs = 1e9;
        t.facts.forEach((f, i) => {
          if (usedFacts.has(tid + i)) return;
          const tys = slot === 'tf' ? ['t', 'f'] : [slot];
          tys.forEach(ty => { const k = `${tid}-${i}-${ty}`, sc = (use[k] || 0) * 10 + r(); if (sc < cs) { cs = sc; cand = k; } });
        });
        if (cand) best = cand;
      }
      if (!best) continue;
      use[best] = (use[best] || 0) + 1; const [a, b] = best.split('-'); usedFacts.add(a + b); qs.push(best);
    }
    s.qs = qs;
  });
  return specs;
})();

// ============ Kalıcı durum ============
const KEY = 'tdb-yarisma-v1';
let S = { v: 1, t: 0, read: {}, cards: {}, q: {}, tests: {}, hist: [], cur: null, res: {} };
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) { }
let dbRef = null, dbBusy = false, dbAgain = false;
function save() {
  S.t = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
  clearTimeout(save.h); save.h = setTimeout(pushDb, 2500);
}
async function pushDb() {
  if (!dbRef) return; if (dbBusy) { dbAgain = true; return; }
  dbBusy = true;
  try { await dbRef.set({ t: S.t, s: JSON.stringify(S) }); } catch (e) { }
  dbBusy = false; if (dbAgain) { dbAgain = false; pushDb(); }
}
(async () => {
  try {
    if (!window.claude || !claude.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const ref = db.doc('data/users/' + id + '/progress');
    const snap = await ref.get();
    dbRef = ref;
    if (snap.exists) {
      const d = snap.data();
      if (d && d.t > S.t && d.s) { S = Object.assign(S, JSON.parse(d.s)); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } route(); toast('İlerlemen hesabından yüklendi'); }
      else if (d && d.t < S.t) pushDb();
    } else if (!(snap.metadata && snap.metadata.fromCache) && S.t) pushDb();
  } catch (e) { }
})();

function rec(qid, right) { const s = S.q[qid] || [0, 0, 0]; s[0]++; if (right) s[1]++; s[2] = right ? 1 : 0; S.q[qid] = s; }
function stats() {
  const T = {}, U = {}; let A = 0, C = 0;
  for (const k in S.q) {
    const [tid] = k.split('-'); if (!TOP[tid]) continue; const s = S.q[k]; const u = TOP[tid].unit.id;
    (T[tid] = T[tid] || [0, 0]); T[tid][0] += s[0]; T[tid][1] += s[1];
    (U[u] = U[u] || [0, 0]); U[u][0] += s[0]; U[u][1] += s[1]; A += s[0]; C += s[1];
  }
  return { T, U, A, C };
}
const INT = [0, 1, 2, 4, 8, 16, 32];
function rateCard(id, r) {
  const c = S.cards[id] || { b: 0, d: today() };
  if (r === 2) { c.b = Math.min(c.b + 1, 6); c.d = today() + INT[c.b]; }
  else if (r === 1) { c.b = Math.max(1, c.b); c.d = today() + 1; }
  else { c.b = 1; c.d = today(); }
  S.cards[id] = c;
}
const dueCards = (unit) => Object.keys(S.cards).filter(id => CARDS[id] && S.cards[id].d <= today() && (!unit || TOP[CARDS[id].tid].unit.id === unit));
function markRead(tid) {
  if (!S.read[tid]) S.read[tid] = today();
  CARDS_BY_TOPIC[tid].forEach(c => { if (!S.cards[c.id]) S.cards[c.id] = { b: 0, d: today() }; });
  save();
}
function lvl(p) { return p == null ? '' : p < 50 ? 'lvl0' : p < 75 ? 'lvl1' : 'lvl2'; }

// ============ Navigasyon ============
const NAV = [['home', 'Ana sayfa', 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'], ['konular', 'Konular', 'M4 5h7v14H4zM13 5h7v14h-7z'], ['kartlar', 'Kartlar', 'M6 4h12v16H6zM9 9h6M9 13h6'], ['testler', 'Testler', 'M5 4h14v16H5zM8 9l2 2 4-4M8 15h8'], ['analiz', 'Analiz', 'M4 20V10M10 20V4M16 20v-7M22 20H2']];
function drawNav(cur) {
  const sec = { konu: 'konular', test: 'testler', sonuc: 'testler', yanlis: 'analiz' }[cur] || cur;
  $('#nav').innerHTML = NAV.map(([h, t]) => `<a href="#${h}" class="${sec === h ? 'on' : ''}">${t}</a>`).join('');
  $('#bnav').innerHTML = NAV.map(([h, t, p]) => `<a href="#${h}" class="${sec === h ? 'on' : ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>${t}</a>`).join('');
}
let scene = null, view = {};
function killScene() { if (scene) { scene.destroy(); scene = null; } }
function route() {
  killScene(); clearInterval(route.timer);
  const h = (location.hash || '#home').slice(1);
  const m = h.match(/^(konu|test|sonuc)-(.+)$/);
  const name = m ? m[1] : h, arg = m ? m[2] : null;
  drawNav(name);
  const fn = { home: vHome, konular: vTopics, konu: vTopic, kartlar: vCards, testler: vTests, test: vTest, sonuc: vResult, analiz: vStats, yanlis: vWrong }[name] || vHome;
  try { fn(arg); } catch (e) { console.error(e); app.innerHTML = `<div class="wrap sec"><h2>Bir sorun oluştu</h2><p class="mute">Sayfa açılamadı. <a href="#home">Ana sayfaya dön</a>.</p></div>`; }
  if (!route.keep) window.scrollTo(0, 0); route.keep = false;
}
addEventListener('hashchange', route);
function go(h) { if (location.hash === '#' + h) route(); else location.hash = h; }

// ============ Ana sayfa ============
function vHome() {
  const st = stats(), readN = Object.keys(S.read).length, due = dueCards().length, solved = Object.keys(S.tests).length;
  const weak = Object.entries(st.T).filter(([, v]) => v[0] >= 3).map(([k, v]) => [k, pct(v[1], v[0])]).sort((a, b) => a[1] - b[1])[0];
  const nextTopic = TOPICS.find(t => !S.read[t.id]);
  const nextTest = TESTS.find(t => !S.tests[t.no]);
  const plan = [];
  if (due) plan.push(['Tekrar kartları', `${due} kart bugün tekrar bekliyor. Aralıklı tekrar unutmayı önler.`, '#kartlar', 'Kartlara başla']);
  if (nextTopic) plan.push(['Sıradaki konu', `${nextTopic.unit.title} › ${nextTopic.title}`, '#konu-' + nextTopic.id, 'Konuyu çalış']);
  if (weak) plan.push(['En zayıf konun', `${TOP[weak[0]].title}: %${weak[1]} başarı`, '#konu-' + weak[0], 'Pekiştir']);
  if (nextTest) plan.push(['Sıradaki test', `Test ${nextTest.no}: ${nextTest.title}`, '#test-' + nextTest.no, 'Teste başla']);
  app.innerHTML = `
  <section class="hero"><div class="wrap">
    <div>
      <p class="school">Gazeteci Çetin Altan Mesleki ve Teknik Anadolu Lisesi · Temel Dini Bilgiler Dersi<br>Hilal İslamoğlu · DKAB Öğretmeni</p>
      <h1>Yarışmaya iki kitapla, adım adım hazırlan</h1>
      <p>İslam 1 ve İslam 2 kitaplarının 8 ünitesi ve 35 konusu: kısa özetler, 3D modeller, aralıklı tekrar kartları, pekiştirme soruları ve 30 soruluk 40 deneme.</p>
      <div class="row"><a class="btn tq" href="#${nextTopic ? 'konu-' + nextTopic.id : 'konular'}">${readN ? 'Kaldığın yerden devam et' : 'İlk konuyla başla'}</a><a class="btn alt" style="color:#fff;border-color:#fff" href="#testler">Testlere git</a></div>
      <div class="kpis">
        <div class="kpi"><b>${readN}/${TOPICS.length}</b><span>Çalışılan konu</span></div>
        <div class="kpi"><b>${due}</b><span>Bugünkü tekrar kartı</span></div>
        <div class="kpi"><b>${solved}/40</b><span>Çözülen test</span></div>
        <div class="kpi"><b>${st.A ? '%' + pct(st.C, st.A) : '–'}</b><span>Genel doğru oranı</span></div>
      </div>
    </div>
    <div class="stage" id="heroStage"><span class="hint">Sürükleyerek döndür</span></div>
  </div></section>
  <section class="sec"><div class="wrap">
    <h2>Bugünün çalışma planı</h2>
    <div class="grid g2">${plan.map(p => `<div class="card"><h3>${esc(p[0])}</h3><p class="mute">${esc(p[1])}</p><a class="btn" href="${p[2]}">${esc(p[3])}</a></div>`).join('') || '<div class="empty">Harika! Bugünlük her şey tamam.</div>'}</div>
  </div></section>
  <section class="band"><div class="wrap">
    <h2>Nasıl çalışmalısın?</h2>
    <div class="grid g3">
      ${[['Parça parça oku', 'Her konu 2-3 kısa bölüme ayrıldı. Bir bölümü oku, sonra kendine anlat.'], ['Hafıza modunu aç', 'Önemli kavramlar bulanıklaşır. Önce hatırlamaya çalış, sonra dokunup kontrol et.'], ['Kartlarla aralıklı tekrar', 'Bildiğin kart giderek daha seyrek, bilmediğin kart daha sık gelir.'], ['Pekiştir', 'Açık uçlu sorularla düşün, mini testle anında geri bildirim al.'], ['Karma deneme çöz', '40 test üç soru tipini ve iki kitabı karıştırır; gerçek yarışma gibi.'], ['Analize bak', 'En düşük başarılı konulara geri dön. Yanlışların otomatik olarak karta dönüşür.']].map(x => `<div class="card"><h3>${x[0]}</h3><p class="mute small">${x[1]}</p></div>`).join('')}
    </div>
  </div></section>
  <section class="sec"><div class="wrap"><h2>Üniteler</h2>${unitGrid(st)}</div></section>`;
  scene = Scenes.mount($('#heroStage'), 'star');
}
function unitGrid(st) {
  return [1, 2].map(b => `<h3 style="margin-top:18px">İslam ${b}</h3><div class="grid g2">${UNITS.filter(u => u.book === b).map(u => {
    const r = u.topics.filter(t => S.read[t.id]).length, v = st.U[u.id], p = v ? pct(v[1], v[0]) : null;
    return `<a class="card unit b${b}" href="#konu-${u.topics[0].id}" style="text-decoration:none;color:inherit"><span class="pill b${b}">${u.no}. ünite</span><h3 style="margin-top:8px">${esc(u.title)}</h3><p class="mute small">${u.topics.length} konu · ${r} çalışıldı${p != null ? ' · %' + p + ' doğru' : ''}</p><div class="bar"><i style="width:${r / u.topics.length * 100}%"></i></div></a>`;
  }).join('')}</div>`).join('');
}

// ============ Konular ============
function vTopics() {
  const st = stats();
  app.innerHTML = `<section class="sec"><div class="wrap"><h1>Konular</h1><p class="mute">İki kitap, 8 ünite, 35 konu. Mavi nokta çalışılan konuyu gösterir; yüzde ise o konudaki soru başarın.</p>
  ${[1, 2].map(b => `<h2 style="margin-top:24px">İslam ${b}</h2><div class="grid g2">${UNITS.filter(u => u.book === b).map(u => `<div class="card unit b${b}"><span class="pill b${b}">${u.no}. ünite</span><h3 style="margin-top:8px">${esc(u.title)}</h3><ul class="tlist">${u.topics.map(t => { const v = st.T[t.id], p = v ? pct(v[1], v[0]) : null; return `<li><a href="#konu-${t.id}"><span class="dot ${S.read[t.id] ? 'read' : ''}"></span>${esc(t.title)}<span class="pct" style="color:${p == null ? 'var(--mute)' : p < 50 ? 'var(--bad)' : p < 75 ? 'var(--gold)' : 'var(--ok)'}">${p == null ? '–' : '%' + p}</span></a></li>`; }).join('')}</ul></div>`).join('')}</div>`).join('')}
  </div></section>`;
}

function vTopic(tid) {
  const t = TOP[tid]; if (!t) return go('konular');
  const u = t.unit, all = TOPICS, k = all.indexOf(t), prev = all[k - 1], next = all[k + 1];
  const tab = view.tid === tid ? view.tab : 'ozet'; view = { tid, tab };
  app.innerHTML = `<section class="sec"><div class="wrap">
    <p class="small mute"><a href="#konular">Konular</a> › İslam ${u.book} › ${u.no}. ünite: ${esc(u.title)}</p>
    <h1>${esc(t.title)}</h1>
    <div class="tabs" role="tablist">${[['ozet', 'Özet'], ['kart', 'Tekrar kartları'], ['pek', 'Pekiştir']].map(([k, n]) => `<button role="tab" data-tab="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div id="tabBody"></div>
    <div class="row" style="justify-content:space-between;margin-top:26px">${prev ? `<a class="btn ghost" href="#konu-${prev.id}">‹ ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a class="btn ghost" href="#konu-${next.id}">${esc(next.title)} ›</a>` : ''}</div>
  </div></section>`;
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { view.tab = b.dataset.tab; app.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x === b)); drawTab(t); });
  drawTab(t);
}
function drawTab(t) {
  killScene();
  const el = $('#tabBody'), tab = view.tab;
  if (tab === 'ozet') {
    el.innerHTML = `
      <div class="stage topic-stage" id="tStage"><span class="hint">Sürükleyerek döndür</span></div>
      <p class="intro" style="margin-top:18px">${md(t.intro)}</p>
      <label class="switch"><input type="checkbox" id="memo"> Hafıza modu: önemli kavramları gizle, hatırlamaya çalış</label>
      <div id="chunks" class="grid g2" style="margin-top:10px">${t.chunks.map(c => `<div class="card chunk"><h3>${esc(c[0])}</h3><ul>${c[1].map(x => `<li>${md(x)}</li>`).join('')}</ul></div>`).join('')}</div>
      <h3 style="margin-top:22px">Anahtar kavramlar</h3>
      <div class="terms">${t.terms.map(x => `<div class="term"><strong>${esc(x[0])}</strong>${esc(x[1])}</div>`).join('')}</div>
      <div class="tip" style="margin-top:18px"><strong>Hatırlatıcı:</strong> ${esc(t.tip)}</div>
      <div class="card" style="margin-top:18px"><h3>Konuyu bitirdin mi?</h3><p class="mute small">"Çalıştım" dediğinde bu konunun ${CARDS_BY_TOPIC[t.id].length} kartı aralıklı tekrar planına eklenir.</p>
      <div class="row"><button class="btn" id="readBtn">${S.read[t.id] ? 'Çalışıldı ✓ (kartlar planda)' : 'Çalıştım, kartlarımı planla'}</button><button class="btn alt" data-go="pek">Pekiştirme sorularına geç</button></div></div>`;
    scene = Scenes.mount($('#tStage'), t.unit.scene);
    $('#memo').onchange = e => $('#chunks').classList.toggle('memo', e.target.checked);
    $('#chunks').onclick = e => { if (e.target.tagName === 'B') e.target.classList.toggle('shown'); };
    $('#readBtn').onclick = () => { markRead(t.id); $('#readBtn').textContent = 'Çalışıldı ✓ (kartlar planda)'; toast('Kartlar tekrar planına eklendi'); };
  } else if (tab === 'kart') {
    el.innerHTML = `<p class="mute">Bu konunun ${CARDS_BY_TOPIC[t.id].length} kartı. Kartı çevirmek için dokun ya da boşluk tuşuna bas. Kendine dürüst puan ver; plan buna göre ayarlanır.</p><div id="fcBox"></div>`;
    flashSession($('#fcBox'), CARDS_BY_TOPIC[t.id].map(c => c.id), () => { markRead(t.id); });
  } else {
    const order = shuffle(t.facts.map((f, i) => i));
    const types = ['m', 'b', 'tf'];
    const qs = order.map((i, n) => { let ty = types[n % 3]; if (ty === 'tf') ty = Math.random() < .5 ? 't' : 'f'; return Q(`${t.id}-${i}-${ty}`); });
    el.innerHTML = `<h3>Düşün ve cevapla</h3><p class="mute small">Önce cevabını aklından ya da kâğıda yaz, sonra "Cevabı göster"e bas.</p>
      <div class="grid g2">${t.open.map((o, i) => `<div class="card"><p style="font-weight:600">${esc(o[0])}</p><button class="btn ghost" data-open="${i}">Cevabı göster</button><p class="mute" id="op${i}" hidden>${esc(o[1])}</p></div>`).join('')}</div>
      <h3 style="margin-top:24px">Mini test: ${qs.length} soru, anında geri bildirim</h3>
      <div id="mini"></div>`;
    el.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { $('#op' + b.dataset.open).hidden = false; b.remove(); });
    instantQuiz($('#mini'), qs, () => `<a class="btn" href="#konu-${t.id}" id="again">Yeniden karıştır</a>`);
  }
  el.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { view.tab = b.dataset.go; vTopic(t.id); });
}

// ============ Soru çizimi ============
function qHTML(q, n, sel, mode) {
  // mode: 'test' (seçim), 'review' (doğru/yanlış göster)
  const rv = mode === 'review', ans = answerOf(q);
  const cls = v => rv ? (v === ans ? 'right' : v === sel ? 'wrong' : '') : (v === sel ? 'sel' : '');
  let body = '';
  if (q.type === 'm') {
    body = `<div class="stem">${esc(q.f[0])}</div><div class="opts">${optsOf(q).map((o, i) => `<button class="opt ${cls(o)}" data-v="${esc(o)}" ${rv ? 'disabled' : ''}><span class="k">${'ABCD'[i]}</span>${esc(o)}</button>`).join('')}</div>`;
  } else if (q.type === 'b') {
    const [a, b] = q.f[5].split('___'); const shown = sel != null ? inSentence(q.f[5], sel) : '';
    body = `<div class="stem">${esc(a)}<span class="blank">${shown ? esc(shown) : '&nbsp;'}</span>${esc(b)}</div><div class="chips">${optsOf(q).map(o => `<button class="chip ${cls(o)}" data-v="${esc(o)}" ${rv ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>`;
  } else {
    const st = q.type === 't' ? truth(q) : q.f[6];
    body = `<div class="stem">${esc(st)}</div><div class="opts tf">${[['D', 'Doğru'], ['Y', 'Yanlış']].map(([v, l]) => `<button class="opt ${cls(v)}" data-v="${v}" ${rv ? 'disabled' : ''}><span class="k">${v}</span>${l}</button>`).join('')}</div>`;
  }
  let fb = '';
  if (rv) { const ok = isRight(q, sel); fb = `<div class="fb ${ok ? 'ok' : 'no'}"><strong>${sel == null ? 'Boş bırakıldı.' : ok ? 'Doğru!' : 'Yanlış.'}</strong> ${esc(truth(q))} <span class="mute small">(${esc(q.t.title)})</span></div>`; }
  return `<div class="q" data-q="${q.id}"><span class="tag">${n != null ? 'Soru ' + n + ' · ' : ''}${TYPE_NAME[q.type]}</span>${body}${fb}</div>`;
}
function instantQuiz(el, qs, endHtml) {
  let i = 0, right = 0;
  const draw = () => {
    if (i >= qs.length) { save(); el.innerHTML = `<div class="card"><div class="score">${right}/${qs.length}</div><p>${right === qs.length ? 'Mükemmel, bu konu sağlam!' : right >= qs.length * .7 ? 'İyi gidiyorsun. Yanlış olanları kartlarda tekrar edeceksin.' : 'Bu konuya bir kez daha göz at; yanlışların karta eklendi.'}</p><div class="row">${endHtml ? endHtml() : ''}</div></div>`; const a = el.querySelector('#again'); if (a) a.onclick = e => { e.preventDefault(); drawTab(TOP[view.tid]); }; return; }
    const q = qs[i];
    el.innerHTML = `<div class="card"><p class="small mute">${i + 1} / ${qs.length}</p>${qHTML(q, null, null, 'test')}</div>`;
    el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
      const v = b.dataset.v, ok = isRight(q, v); rec(q.id, ok); if (ok) right++; else wrongToCard(q);
      el.querySelector('.card').innerHTML = `<p class="small mute">${i + 1} / ${qs.length}</p>${qHTML(q, null, v, 'review')}<button class="btn" id="nx">${i + 1 < qs.length ? 'Sonraki soru' : 'Sonucu gör'}</button>`;
      $('#nx').onclick = () => { i++; draw(); }; $('#nx').focus();
    });
  };
  draw();
}
function wrongToCard(q) { const id = q.tid + '-c' + q.i; S.cards[id] = { b: 1, d: today() }; }

// ============ Kartlar ============
function flashSession(el, ids, onEnd) {
  let queue = ids.slice(), done = 0, know = 0, again = new Set();
  const total = ids.length;
  const draw = () => {
    if (!queue.length) { save(); if (onEnd) onEnd(); el.innerHTML = `<div class="card" style="max-width:560px;margin:0 auto;text-align:center"><div class="score">${know}/${total}</div><p>kartı ilk denemede bildin. Plan güncellendi.</p><a class="btn" href="#kartlar">Kart merkezine git</a></div>`; return; }
    const c = CARDS[queue[0]], t = TOP[c.tid];
    el.innerHTML = `<p class="small mute" style="text-align:center">${done}/${total} tamamlandı · ${esc(t.title)}</p>
      <div class="fc-wrap"><div class="fc" id="fc" tabindex="0" role="button" aria-label="Kartı çevir"><div class="front"><small>${c.kind}</small>${esc(c.f)}</div><div class="back"><small>Cevap</small>${esc(c.b)}</div></div></div>
      <div class="fc-act"><button class="btn bad" data-r="0">Bilemedim</button><button class="btn mid" data-r="1">Zorlandım</button><button class="btn good" data-r="2">Bildim</button></div>`;
    const fc = $('#fc'); fc.onclick = () => fc.classList.toggle('flip');
    fc.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); fc.classList.toggle('flip'); } };
    el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => {
      const r = +b.dataset.r, id = queue.shift(); rateCard(id, r);
      if (r === 0 && !again.has(id)) { again.add(id); queue.push(id); } else done++;
      if (r === 2 && !again.has(id)) know++;
      draw();
    });
    fc.focus({ preventScroll: true });
  };
  draw();
}
function vCards() {
  const unit = view.cu || '';
  const due = dueCards(unit);
  const newOnes = TOPICS.filter(t => S.read[t.id] && (!unit || t.unit.id === unit)).flatMap(t => CARDS_BY_TOPIC[t.id]).filter(c => !S.cards[c.id]).map(c => c.id);
  const seen = Object.keys(S.cards).filter(id => CARDS[id]), mastered = seen.filter(id => S.cards[id].b >= 4).length;
  const boxes = [0, 1, 2, 3, 4, 5, 6].map(b => seen.filter(id => S.cards[id].b === b).length);
  const maxB = Math.max(1, ...boxes);
  app.innerHTML = `<section class="sec"><div class="wrap">
  <h1>Tekrar kartları</h1>
  <p class="mute">Aralıklı tekrar: bildiğin kart 1, 2, 4, 8, 16 gün arayla, bilemediğin kart aynı gün tekrar gelir. Konuyu "çalıştım" diye işaretlediğinde kartları plana eklenir.</p>
  <div class="grid g4">
    <div class="card"><div class="score">${due.length}</div><span class="mute">Bugün tekrar</span></div>
    <div class="card"><div class="score">${seen.length}</div><span class="mute">Plandaki kart</span></div>
    <div class="card"><div class="score">${mastered}</div><span class="mute">Kalıcı öğrenilen</span></div>
    <div class="card"><div class="score">${Object.keys(CARDS).length}</div><span class="mute">Toplam kart</span></div>
  </div>
  <div class="card" style="margin-top:16px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Oturum başlat</h3>
  <select id="cu" aria-label="Ünite seç"><option value="">Tüm üniteler</option>${UNITS.map(u => `<option value="${u.id}" ${unit === u.id ? 'selected' : ''}>İslam ${u.book} · ${esc(u.title)}</option>`).join('')}</select></div>
  <div class="row" style="margin-top:12px"><button class="btn" id="goDue" ${due.length ? '' : 'disabled'}>Bugünkü ${Math.min(due.length, 30)} kartı tekrar et</button><button class="btn alt" id="goAll">Seçili üniteden karışık 20 kart</button></div>
  ${!seen.length ? '<p class="mute small">Henüz planda kart yok. Bir konunun özetini çalışıp "Çalıştım" de, ya da karışık kartlarla başla.</p>' : ''}</div>
  <div class="card" style="margin-top:16px"><h3>Kutulara göre kartların</h3>${boxes.map((n, b) => `<div class="hrow"><span>${b === 0 ? 'Yeni' : b + '. kutu'}${b >= 4 ? ' (kalıcı)' : ''}</span><div class="bar"><i style="width:${n / maxB * 100}%;background:${b >= 4 ? 'var(--ok)' : b >= 2 ? 'var(--tq)' : 'var(--cob)'}"></i></div><b>${n}</b></div>`).join('')}</div>
  <div id="fcBox" style="margin-top:20px"></div>
  </div></section>`;
  $('#cu').onchange = e => { view.cu = e.target.value; vCards(); };
  const start = ids => { if (!ids.length) return toast('Bu seçimde kart yok'); $('#fcBox').scrollIntoView({ behavior: 'smooth' }); flashSession($('#fcBox'), ids); };
  $('#goDue').onclick = () => start(shuffle(due).slice(0, 30));
  $('#goAll').onclick = () => { const pool = Object.values(CARDS).filter(c => !unit || TOP[c.tid].unit.id === unit).map(c => c.id); start(shuffle([...newOnes, ...shuffle(pool)].filter((v, i, a) => a.indexOf(v) === i)).slice(0, 20)); };
}

// ============ Testler ============
function testRes(no) { return S.tests[no]; }
function vTests() {
  const groups = [['Ünite', 'Ünite testleri', 'Her ünite için iki test. Konuyu bitirince çöz.'], ['Kitap', 'Kitap genel denemeleri', 'Bir kitabın tüm ünitelerinden karma sorular.'], ['Yarışma', 'Yarışma denemeleri', 'İki kitabın tamamından, gerçek yarışma gibi.']];
  app.innerHTML = `<section class="sec"><div class="wrap">
  <h1>40 deneme testi</h1>
  <p class="mute">Her test 30 sorudur: 10 çoktan seçmeli, 10 boşluk doldurma, 10 doğru-yanlış. Net = Doğru − Yanlış ÷ 4. Önerilen süre 45 dakikadır.</p>
  ${S.cur ? `<div class="card" style="margin:14px 0;border-color:var(--tq)"><strong>Yarım kalan test:</strong> Test ${S.cur.no}, ${Object.keys(S.cur.ans).length}/30 cevaplandı. <a class="btn tq" href="#test-${S.cur.no}" style="margin-left:8px">Devam et</a></div>` : ''}
  ${groups.map(([k, h, d]) => `<h2 style="margin-top:24px">${h}</h2><p class="mute small">${d}</p><div class="tests">${TESTS.filter(t => t.kind === k).map(t => { const r = testRes(t.no); return `<a class="card tcard" href="#test-${t.no}"><span class="no">Test ${t.no}</span><strong>${esc(t.title)}</strong><span class="small mute">${esc(t.sub)}</span>${r ? `<span class="small"><b>${nf(r.last.net)} net</b> · en iyi %${r.best} · ${r.att} kez</span><div class="bar ${lvl(r.best)}"><i style="width:${r.best}%"></i></div>` : '<span class="small mute">Henüz çözülmedi</span>'}</a>`; }).join('')}</div>`).join('')}
  </div></section>`;
}
function vTest(no) {
  no = +no; const T = TESTS[no - 1]; if (!T) return go('testler');
  if (S.cur && S.cur.no !== no) {
    confirmBox(`<h3>Yarım kalan bir test var</h3><p>Test ${S.cur.no} yarım kaldı. Onu bırakıp Test ${no}'a başlamak ister misin? Yarım testteki cevaplar silinir.</p>`, 'Yeni teste başla').then(y => { if (y) { S.cur = null; save(); vTest(no); } else go('test-' + S.cur.no); });
    app.innerHTML = '<div class="loading">…</div>'; return;
  }
  if (!S.cur) { S.cur = { no, ans: {}, i: 0, start: Date.now() }; save(); }
  const cur = S.cur;
  const qs = T.qs.map(Q);
  const draw = () => {
    const q = qs[cur.i], n = Object.keys(cur.ans).length;
    app.innerHTML = `<section class="sec"><div class="wrap">
    <p class="small mute"><a href="#testler">Testler</a> › Test ${no}</p>
    <h2>${esc(T.title)}</h2>
    <div class="runner">
      <div class="card" id="qcard">${qHTML(q, cur.i + 1, cur.ans[cur.i], 'test')}
        <div class="row" style="justify-content:space-between;margin-top:16px"><button class="btn ghost" id="pv" ${cur.i ? '' : 'disabled'}>‹ Önceki</button>${cur.ans[cur.i] != null ? '<button class="btn ghost" id="clr">Cevabı sil</button>' : ''}<button class="btn" id="nx">${cur.i < qs.length - 1 ? 'Sonraki ›' : 'Bitir'}</button></div>
      </div>
      <aside class="card side"><div class="row" style="justify-content:space-between"><strong>${n}/${qs.length} cevaplandı</strong><span id="clock" class="mute"></span></div>
        <div class="qnav" style="margin-top:12px">${qs.map((x, i) => `<button data-i="${i}" class="${cur.ans[i] != null ? 'ans' : ''} ${i === cur.i ? 'cur' : ''}" aria-label="Soru ${i + 1}">${i + 1}</button>`).join('')}</div>
        <button class="btn tq" id="fin" style="width:100%;margin-top:14px">Testi bitir</button>
        <p class="small mute" style="margin-top:10px">Ok tuşlarıyla sorular arasında, A-D ya da D/Y tuşlarıyla cevap seçebilirsin.</p></aside>
    </div></div></section>`;
    $('#qcard').querySelectorAll('[data-v]').forEach(b => b.onclick = () => { cur.ans[cur.i] = b.dataset.v; save(); route.keep = true; draw(); });
    $('#pv').onclick = () => { cur.i--; save(); draw(); };
    $('#nx').onclick = () => { if (cur.i < qs.length - 1) { cur.i++; save(); draw(); } else finish(); };
    const c = $('#clr'); if (c) c.onclick = () => { delete cur.ans[cur.i]; save(); draw(); };
    app.querySelectorAll('.qnav [data-i]').forEach(b => b.onclick = () => { cur.i = +b.dataset.i; save(); draw(); });
    $('#fin').onclick = finish;
    tick();
  };
  const tick = () => { const el = $('#clock'); if (!el) return; const s = Math.floor((Date.now() - cur.start) / 1000); el.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')} / 45:00`; el.style.color = s > 2700 ? 'var(--bad)' : ''; };
  route.timer = setInterval(tick, 1000);
  const finish = async () => {
    const n = Object.keys(cur.ans).length;
    if (n < qs.length && !(await confirmBox(`<h3>Testi bitir</h3><p>${qs.length - n} soru boş. Boş sorular net hesabında yanlış sayılmaz. Bitirmek istiyor musun?</p>`, 'Bitir'))) return;
    let Dn = 0, Y = 0;
    qs.forEach((q, i) => { const v = cur.ans[i]; if (v == null) return; const ok = isRight(q, v); rec(q.id, ok); if (ok) Dn++; else { Y++; wrongToCard(q); } });
    const B = qs.length - Dn - Y, net = Dn - Y / 4, p = Math.round(Dn / qs.length * 100), dur = Math.round((Date.now() - cur.start) / 1000);
    const prev = S.tests[no];
    S.tests[no] = { best: Math.max(prev ? prev.best : 0, p), att: (prev ? prev.att : 0) + 1, last: { D: Dn, Y, B, net, p, dur, date: Date.now() } };
    S.hist.push({ no, net, p, date: Date.now() }); if (S.hist.length > 200) S.hist.shift();
    S.res[no] = cur.ans; S.cur = null; save();
    go('sonuc-' + no);
  };
  window.onkeydown = e => {
    if (!S.cur || !location.hash.startsWith('#test-') || $('#dlg').open) return;
    if (e.key === 'ArrowRight' && cur.i < qs.length - 1) { cur.i++; save(); draw(); }
    else if (e.key === 'ArrowLeft' && cur.i > 0) { cur.i--; save(); draw(); }
    else {
      const btns = [...$('#qcard').querySelectorAll('[data-v]')]; const k = e.key.toLocaleUpperCase('tr');
      let b = null; const q = qs[cur.i];
      if (q.type === 't' || q.type === 'f') b = btns.find(x => x.dataset.v === k); else { const ix = 'ABCD'.indexOf(k); if (ix >= 0) b = btns[ix]; }
      if (b) b.click();
    }
  };
  draw();
}
function vResult(no) {
  no = +no; const T = TESTS[no - 1], r = S.tests[no], ans = S.res[no];
  if (!T || !r || !ans) return go('testler');
  const L = r.last, qs = T.qs.map(Q);
  const byT = {}; qs.forEach((q, i) => { const k = q.tid; byT[k] = byT[k] || [0, 0]; byT[k][0]++; if (isRight(q, ans[i])) byT[k][1]++; });
  const rows = Object.entries(byT).map(([k, v]) => [k, v, pct(v[1], v[0])]).sort((a, b) => a[2] - b[2]);
  const filt = view.rf || 'all';
  app.innerHTML = `<section class="sec"><div class="wrap">
  <p class="small mute"><a href="#testler">Testler</a> › Test ${no} sonucu</p>
  <h1>${esc(T.title)}: ${nf(L.net)} net</h1>
  <div class="grid g4">
    <div class="card"><div class="score" style="color:var(--ok)">${L.D}</div>Doğru</div>
    <div class="card"><div class="score" style="color:var(--bad)">${L.Y}</div>Yanlış</div>
    <div class="card"><div class="score" style="color:var(--mute)">${L.B}</div>Boş</div>
    <div class="card"><div class="score">%${L.p}</div>Başarı · ${Math.floor(L.dur / 60)} dk ${L.dur % 60} sn</div>
  </div>
  <div class="card" style="margin-top:16px"><h3>Konulara göre bu test</h3><p class="small mute">En zayıftan en güçlüye. Yanlış yaptığın soruların kartları bugünkü tekrara eklendi.</p>
  ${rows.map(([k, v, p]) => `<div class="hrow"><a href="#konu-${k}">${esc(TOP[k].title)}</a><div class="bar ${lvl(p)}"><i style="width:${p}%"></i></div><b>${v[1]}/${v[0]}</b></div>`).join('')}</div>
  <div class="row" style="margin:18px 0"><a class="btn" href="#test-${no}">Testi tekrar çöz</a>${TESTS[no] ? `<a class="btn alt" href="#test-${no + 1}">Sonraki test</a>` : ''}<a class="btn ghost" href="#analiz">Analize git</a></div>
  <h2>Cevap anahtarı</h2>
  <div class="row" style="margin-bottom:12px">${[['all', 'Tümü'], ['wrong', 'Yanlış ve boş'], ['right', 'Doğru']].map(([k, n]) => `<button class="btn ${filt === k ? '' : 'ghost'}" data-rf="${k}">${n}</button>`).join('')}</div>
  <div class="grid">${qs.map((q, i) => { const ok = isRight(q, ans[i]); if (filt === 'wrong' && ok || filt === 'right' && !ok) return ''; return `<div class="card">${qHTML(q, i + 1, ans[i], 'review')}</div>`; }).join('')}</div>
  </div></section>`;
  app.querySelectorAll('[data-rf]').forEach(b => b.onclick = () => { view.rf = b.dataset.rf; route.keep = true; vResult(no); });
}

// ============ Analiz ============
function vStats() {
  const st = stats();
  const topicRows = TOPICS.map(t => { const v = st.T[t.id]; return [t, v ? v[0] : 0, v ? pct(v[1], v[0]) : null]; });
  const weak = topicRows.filter(r => r[1] >= 3).sort((a, b) => a[2] - b[2]).slice(0, 8);
  const solved = TESTS.filter(t => S.tests[t.no]).map(t => [t, S.tests[t.no]]);
  const sort = view.ts || 'score';
  solved.sort((a, b) => sort === 'score' ? a[1].last.p - b[1].last.p : a[0].no - b[0].no);
  const hist = S.hist.slice(-12);
  const wrongN = Object.entries(S.q).filter(([k, v]) => v[2] === 0 && TOP[k.split('-')[0]]).length;
  const avgNet = solved.length ? nf(solved.reduce((s, x) => s + x[1].last.net, 0) / solved.length) : '–';
  app.innerHTML = `<section class="sec"><div class="wrap">
  <h1>${st.A ? `Genel başarın %${pct(st.C, st.A)}` : 'Analiz'}</h1>
  <p class="mute">${st.A ? 'Test, mini test ve yanlış defterinde verdiğin tüm cevaplardan hesaplanır.' : 'Henüz soru çözmedin. Bir konunun mini testini ya da bir deneme testini çözdüğünde burada zayıf konuların görünecek.'}</p>
  <div class="grid g4">
    <div class="card"><div class="score">${st.A}</div><span class="mute">Cevaplanan soru</span></div>
    <div class="card"><div class="score">${solved.length}/40</div><span class="mute">Çözülen test</span></div>
    <div class="card"><div class="score">${avgNet}</div><span class="mute">Ortalama net (son çözümler)</span></div>
    <div class="card"><div class="score">${wrongN}</div><span class="mute">Yanlış defterindeki soru</span></div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3>En zayıf konuların</h3>${weak.length ? weak.map(([t, a, p]) => `<div class="hrow"><a href="#konu-${t.id}">${esc(t.title)}</a><div class="bar ${lvl(p)}"><i style="width:${p}%"></i></div><b>%${p}</b></div>`).join('') + '<p class="small mute">En az 3 soru çözülen konular listelenir. Konuya tıkla, özeti ve pekiştirmeyi tekrar et.</p>' : '<div class="empty">Yeterli veri yok.</div>'}</div>
    <div class="card"><h3>Ünitelere göre başarı</h3>${UNITS.map(u => { const v = st.U[u.id], p = v ? pct(v[1], v[0]) : null; return `<div class="hrow"><span>İ${u.book} · ${esc(u.title)}</span><div class="bar ${lvl(p)}"><i style="width:${p || 0}%"></i></div><b>${p == null ? '–' : '%' + p}</b></div>`; }).join('')}</div>
  </div>
  <div class="card" style="margin-top:16px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Testlerin</h3><div class="row"><button class="btn ${sort === 'score' ? '' : 'ghost'}" data-ts="score">En düşükten</button><button class="btn ${sort === 'no' ? '' : 'ghost'}" data-ts="no">Test sırasıyla</button></div></div>
  ${solved.length ? `<div class="scroll"><table style="width:100%;border-collapse:collapse;margin-top:10px" class="stack"><thead><tr style="text-align:left"><th>Test</th><th>D</th><th>Y</th><th>B</th><th>Net</th><th>Başarı</th><th></th></tr></thead><tbody>${solved.map(([t, r]) => `<tr style="border-top:1px solid var(--line)"><td><a href="#sonuc-${t.no}">Test ${t.no}: ${esc(t.title)}</a></td><td>${r.last.D}</td><td>${r.last.Y}</td><td>${r.last.B}</td><td><b>${nf(r.last.net)}</b></td><td style="min-width:110px"><div class="bar ${lvl(r.last.p)}"><i style="width:${r.last.p}%"></i></div>%${r.last.p}</td><td><a href="#test-${t.no}">Tekrar çöz</a></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty" style="margin-top:10px">Henüz test çözmedin. <a href="#testler">Testlere git</a>.</div>'}</div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3>Son denemelerde net gelişimin</h3>${hist.length ? `<div style="display:flex;align-items:flex-end;gap:6px;height:150px;margin-top:10px">${hist.map(h => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%"><small>${h.net.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}</small><div style="width:100%;height:${Math.max(3, h.net / 30 * 100)}%;background:var(--cob);border-radius:6px 6px 0 0"></div><small class="mute">T${h.no}</small></div>`).join('')}</div>` : '<div class="empty">Test çözdükçe burada görünecek.</div>'}</div>
    <div class="card"><h3>Yanlış defteri</h3><p class="mute">Son cevabı yanlış olan ${wrongN} soru. Bunları tekrar çöz; doğru cevapladıkça defterden çıkar.</p><a class="btn ${wrongN ? '' : 'ghost'}" href="#yanlis">Yanlışlarımı çöz</a></div>
  </div>
  <details class="card" style="margin-top:16px"><summary style="cursor:pointer;font-weight:700">Tüm konular (${TOPICS.length})</summary>${topicRows.map(([t, a, p]) => `<div class="hrow"><a href="#konu-${t.id}">İ${t.unit.book}·${t.unit.no} ${esc(t.title)}</a><div class="bar ${lvl(p)}"><i style="width:${p || 0}%"></i></div><b>${p == null ? '–' : '%' + p}</b></div>`).join('')}</details>
  <div class="row" style="margin-top:20px"><button class="btn ghost" id="reset">Tüm ilerlememi sıfırla</button></div>
  </div></section>`;
  app.querySelectorAll('[data-ts]').forEach(b => b.onclick = () => { view.ts = b.dataset.ts; route.keep = true; vStats(); });
  $('#reset').onclick = async () => { if (await confirmBox('<h3>İlerlemeyi sıfırla</h3><p>Tüm test sonuçların, kart planın ve analiz verilerin silinir. Bu geri alınamaz.</p>', 'Sıfırla')) { S = { v: 1, t: 0, read: {}, cards: {}, q: {}, tests: {}, hist: [], cur: null, res: {} }; save(); toast('İlerleme sıfırlandı'); vStats(); } };
}
function vWrong() {
  const ids = shuffle(Object.entries(S.q).filter(([k, v]) => v[2] === 0 && TOP[k.split('-')[0]]).map(([k]) => k)).slice(0, 20);
  app.innerHTML = `<section class="sec"><div class="wrap"><p class="small mute"><a href="#analiz">Analiz</a> › Yanlış defteri</p><h1>Yanlış defteri</h1>
  ${ids.length ? `<p class="mute">${ids.length} soru. Doğru cevapladığın soru defterden çıkar.</p><div id="mini"></div>` : '<div class="empty">Defterin boş. Harika!</div>'}</div></section>`;
  if (ids.length) instantQuiz($('#mini'), ids.map(Q), () => `<a class="btn" href="#analiz">Analize dön</a>`);
}

window.TDB = { TESTS, TOP, Q, CARDS };
route();
}
