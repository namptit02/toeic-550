/* =========================================================
   TOEIC 550+ — app
   ========================================================= */
const mem = {};
const store = {
  get(k, d) { try { const v = localStorage.getItem('toeic_' + k); return v ? JSON.parse(v) : d; } catch (e) { return k in mem ? mem[k] : d; } },
  set(k, v) { try { localStorage.setItem('toeic_' + k, JSON.stringify(v)); } catch (e) { mem[k] = v; } }
};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const dkey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const todayKey = () => dkey(new Date());
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const L = 'ABCD';
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), 1700); }
function h(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }

/* ---------- activity & stats ---------- */
function markActive() { const days = store.get('days', []); const t = todayKey(); if (!days.includes(t)) { days.push(t); store.set('days', days); } renderStreak(); }
function renderStreak() {
  const days = new Set(store.get('days', [])); let n = 0; const d = new Date();
  if (!days.has(todayKey())) d.setDate(d.getDate() - 1);
  while (days.has(dkey(d))) { n++; d.setDate(d.getDate() - 1); }
  $('#streak').textContent = '🔥 ' + n + ' ngày liên tiếp';
}
function stat(part, ok) { const s = store.get('stats', {}); s[part] = s[part] || { c: 0, t: 0 }; s[part].t++; if (ok) s[part].c++; store.set('stats', s); markActive(); }
function pct(part) { const s = store.get('stats', {})[part]; return s && s.t ? Math.round(s.c / s.t * 100) + '%' : '—'; }
function logWrong(key, ok) { let w = store.get('wrong2', []); w = w.filter(x => x !== key); if (!ok) w.unshift(key); store.set('wrong2', w.slice(0, 200)); }

/* ---------- speech ---------- */
let voices = [];
const FEMALE = /samantha|victoria|karen|moira|tessa|zira|susan|jenny|aria|female|serena|fiona|allison|ava|libby|sonia|natasha|emma|joanna|salli|kendra|kimberly|ivy|hazel|catherine|nicky/i;
const MALE = /alex|daniel|fred|david|mark|guy|male|tom|aaron|arthur|ryan|thomas|oliver|george|matthew|joey|justin|brian|eric|lee|gordon/i;
function loadVoices() { if ('speechSynthesis' in window) voices = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = () => { loadVoices(); $$('.voiceSel').forEach(fillVoiceSel); }; }
function mainVoice() { const n = store.get('voice', ''); return voices.find(v => v.name === n) || voices.find(v => v.lang === 'en-US') || voices[0]; }
function voiceFor(sp) {
  const base = mainVoice(); if (!sp) return { v: base, pitch: 1 };
  const fem = voices.filter(v => FEMALE.test(v.name)), mal = voices.filter(v => MALE.test(v.name) && !FEMALE.test(v.name));
  const sameLang = arr => arr.find(v => base && v.lang === base.lang) || arr[0];
  if (sp === 'W') { const v = sameLang(fem); return v ? { v, pitch: 1 } : { v: base, pitch: 1.25 }; }
  const v = sameLang(mal); return v ? { v, pitch: sp === 'M2' ? 0.85 : 1 } : { v: base, pitch: sp === 'M2' ? 0.95 : 0.75 };
}
function speak(parts, onend) {
  if (!('speechSynthesis' in window)) { toast('Trình duyệt không hỗ trợ đọc giọng nói'); return; }
  speechSynthesis.cancel();
  parts = Array.isArray(parts) ? parts : [parts];
  const rate = parseFloat(store.get('rate', 0.9));
  parts.forEach((p, i) => {
    const [sp, text] = Array.isArray(p) ? p : [null, p];
    const u = new SpeechSynthesisUtterance(text);
    const { v, pitch } = voiceFor(sp);
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
    u.rate = rate; u.pitch = pitch;
    if (i === parts.length - 1 && onend) u.onend = onend;
    speechSynthesis.speak(u);
  });
}
function stopSpeak() { if ('speechSynthesis' in window) speechSynthesis.cancel(); }
function fillVoiceSel(sel) {
  const cur = mainVoice();
  sel.innerHTML = voices.length ? voices.map(v => `<option value="${esc(v.name)}">${esc(v.name.replace(/Microsoft |Google /, ''))} (${v.lang})</option>`).join('') : '<option>Giọng mặc định</option>';
  if (cur) sel.value = cur.name;
}
function audioBar() {
  const el = h(`<div class="audio-bar">Tốc độ
    <select class="rateSel"><option value="0.75">0.75×</option><option value="0.9">0.9×</option><option value="1">1× (thi thật)</option><option value="1.1">1.1×</option></select>
    <select class="voiceSel"></select></div>`);
  const r = $('.rateSel', el); r.value = String(store.get('rate', 0.9)); r.onchange = () => store.set('rate', parseFloat(r.value));
  const v = $('.voiceSel', el); fillVoiceSel(v); v.onchange = () => store.set('voice', v.value);
  return el;
}

/* ---------- generic MCQ ---------- */
// opts: {prompt, options, ans, ex, letters, hideText, key, part, onDone, deferred}
function mcq(o) {
  const letters = o.letters || L;
  if (!o.noShuffle) { // xáo thứ tự đáp án để không nhớ vị trí
    const perm = shuffle(o.options.map((_, i) => i));
    const pos = i => perm.indexOf(i);
    let ex = o.ex;
    if (o.remap && ex) ex = ex.replace(/(^|[\s,(>])([A-D])(?=[\s,)<.])/g, (m, pre, ch) => { const k = letters.indexOf(ch); return k >= 0 && k < o.options.length ? pre + letters[pos(k)] : m; });
    o = { ...o, options: perm.map(i => o.options[i]), ans: pos(o.ans), ex };
  }
  const el = h(`<div class="mcq">${o.prompt ? `<div class="q">${o.prompt}</div>` : ''}
    ${o.options.map((t, i) => `<button class="opt" data-i="${i}"><b>(${letters[i]})</b><span class="otx"${o.hideText ? ' style="display:none"' : ''}>${esc(t)}</span></button>`).join('')}
    <div class="exw"></div></div>`);
  let done = false;
  el.reveal = (picked) => {
    done = true; const btns = $$('.opt', el);
    $$('.otx', el).forEach(e => e.style.display = '');
    btns.forEach(b => b.classList.remove('sel'));
    btns[o.ans].classList.add('right');
    if (picked != null && picked !== o.ans) btns[picked].classList.add('wrong');
    const ok = picked === o.ans;
    $('.exw', el).innerHTML = `<div class="explain">${ok ? '✅ Chính xác!' : picked == null ? '⏭️ Chưa trả lời. Đáp án: (' + letters[o.ans] + ')' : '❌ Đáp án đúng: (' + letters[o.ans] + ') ' + esc(o.options[o.ans])}${o.ex ? '<br>' + o.ex : ''}</div>`;
    return ok;
  };
  el.picked = null; el.ans = o.ans; el.options = o.options;
  $$('.opt', el).forEach(b => b.onclick = () => {
    if (done) return; const i = +b.dataset.i;
    if (o.deferred) { el.picked = i; $$('.opt', el).forEach(x => x.classList.toggle('sel', x === b)); return; }
    const ok = el.reveal(i);
    if (o.part) stat(o.part, ok);
    if (o.key) logWrong(o.key, ok);
    o.onDone && o.onDone(ok);
  });
  return el;
}

/* ---------- router ---------- */
const VIEWS = {};
const TOP = { home: 'home', learn: 'learn', vocab: 'learn', grammar: 'learn', practice: 'practice', p2: 'practice', p34: 'practice', p5: 'practice', p6: 'practice', p7: 'practice', dict: 'practice', test: 'test', more: 'more', review: 'more', tips: 'more', resources: 'more' };
let current = null;
function go(v) { if (location.hash !== '#' + v) location.hash = v; else render(v); }
function render(v) {
  if (!VIEWS[v]) v = 'home';
  if (current === 'test' && v !== 'test' && testState && testState.running) { /* leaving test */ clearInterval(testState.timer); testState = null; }
  stopSpeak(); current = v;
  $$('nav.tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === TOP[v]));
  const app = $('#app'); app.innerHTML = ''; VIEWS[v](app); window.scrollTo(0, 0);
}
$$('nav.tabs button').forEach(b => b.onclick = () => go(b.dataset.v));
window.addEventListener('hashchange', () => render(location.hash.slice(1)));
function header(app, title, sub, back) {
  if (back) { const b = h(`<button class="back">← ${back[1]}</button>`); b.onclick = () => go(back[0]); app.append(b); }
  app.append(h(`<div><h2>${title}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}</div>`));
}
function chips(app, list, cur, onPick) {
  const c = h(`<div class="chips">${list.map(t => `<button class="chip ${t === cur ? 'on' : ''}">${esc(t)}</button>`).join('')}</div>`);
  $$('.chip', c).forEach((b, i) => b.onclick = () => { $$('.chip', c).forEach(x => x.classList.toggle('on', x === b)); onPick(list[i]); });
  app.append(c); return c;
}

/* ---------- HOME ---------- */
const PLAN = [['vocab', 'Ôn từ vựng', '30 phút · 10–15 từ flashcard', 'vocab'], ['grammar', 'Ngữ pháp + Part 5', '45 phút · đọc 1 chủ đề, làm 10 câu', 'p5'], ['listen', 'Listening', '1 tiếng · nghe chép 5 câu + Part 2/3/4', 'dict'], ['read', 'Reading', '45 phút · Part 6–7', 'p7'], ['fix', 'Chữa lỗi sai', 'Xem lại sổ lỗi trước khi nghỉ', 'review']];
VIEWS.home = app => {
  const exam = store.get('exam', ''), aim = store.get('aim', 550);
  let cd = 'Chọn ngày thi ↓';
  if (exam) { const diff = Math.round((new Date(exam + 'T00:00:00') - new Date(todayKey() + 'T00:00:00')) / 864e5); cd = diff > 0 ? diff + ' ngày' : diff === 0 ? 'Hôm nay! 💪' : 'Đã thi xong'; }
  const vk = store.get('vk', {}); const learned = Object.values(vk).filter(x => x >= 2).length;
  const hist = store.get('tests', []); const last = hist[0];
  app.append(h(`<div class="hero"><div style="font-size:14px;opacity:.85">Còn lại đến ngày thi</div><div class="big">${cd}</div>
    <div class="row" style="margin-top:12px;font-size:14px">Ngày thi <input type="date" id="examDate" value="${exam}"> Aim <input type="number" id="aim" min="10" max="990" step="5" value="${aim}" style="width:76px"></div></div>`));
  $('#examDate').onchange = e => { store.set('exam', e.target.value); render('home'); };
  $('#aim').onchange = e => store.set('aim', +e.target.value);

  const done = store.get('plan_' + todayKey(), {});
  const card = h(`<div class="card"><div class="row between" style="margin-bottom:6px"><b>Kế hoạch hôm nay · ~3 tiếng</b><span class="pill" id="todayPct"></span></div>
    <div class="bar" style="margin-bottom:4px"><i id="todayBar"></i></div>
    ${PLAN.map(([k, t, s, v]) => `<div class="check"><input type="checkbox" id="c_${k}" ${done[k] ? 'checked' : ''}><label for="c_${k}">${t}<small>${s}</small></label><button class="btn sm ghost" data-go="${v}">Học →</button></div>`).join('')}</div>`);
  app.append(card);
  const upd = () => { const d = store.get('plan_' + todayKey(), {}); const p = Math.round(PLAN.filter(([k]) => d[k]).length / PLAN.length * 100); $('#todayPct').textContent = p + '%'; $('#todayBar').style.width = p + '%'; };
  PLAN.forEach(([k]) => $('#c_' + k).onchange = e => { const d = store.get('plan_' + todayKey(), {}); d[k] = e.target.checked; store.set('plan_' + todayKey(), d); markActive(); upd(); });
  $$('[data-go]', card).forEach(b => b.onclick = () => go(b.dataset.go)); upd();

  app.append(h(`<div class="grid3" style="margin-bottom:14px">
    <div class="stat"><b>${learned}</b><small>/${VOCAB.length} từ đã thuộc</small></div>
    <div class="stat"><b>${pct('p5')}</b><small>đúng Part 5</small></div>
    <div class="stat"><b>${last ? last.total : '—'}</b><small>thi thử gần nhất</small></div></div>`));

  app.append(h(`<div class="card"><b>Lộ trình 8 tuần cho aim ${aim}+</b>
    <p class="sub" style="margin-top:4px">Gợi ý chia điểm: <b>Listening ~${Math.round(aim * 0.55 / 5) * 5} + Reading ~${Math.round(aim * 0.45 / 5) * 5}</b>. Listening thường dễ kéo điểm hơn, nên dồn sức vào Part 1, 2, 5 trước.</p>
    <div class="phase"><h4>Tuần 1–3 · Nền tảng</h4><p>Mục <b>Học → Ngữ pháp</b> (từ loại, từ nối, MĐQH, thì, giới từ) + 10–15 từ mới/ngày. Làm Part 5 theo chủ đề, đọc kĩ giải thích.</p></div>
    <div class="phase"><h4>Tuần 4–5 · Chắc phần dễ</h4><p>Part 2 + nghe chép mỗi ngày. Part 5 làm đến khi sai ≤ 2/10. Bắt đầu Part 3–4 và các bài Part 7 ngắn.</p></div>
    <div class="phase"><h4>Tuần 6–7 · Luyện đề</h4><p>Mini test ở đây 2–3 lần/tuần + đề full trên STUDY4/ETS (tab Thêm → Tài liệu). Chữa kĩ phần hay sai.</p></div>
    <div class="phase" style="border-color:transparent"><h4>Tuần 8 · Full test</h4><p>2–3 đề full 120 phút có bấm giờ. Đề khó cũng đừng hoảng: với aim 550, cứ đoán nhanh vài câu Part 7 cuối để giữ thời gian.</p></div></div>`));
};

/* ---------- LEARN hub ---------- */
function hub(app, title, sub, tiles) {
  header(app, title, sub);
  const g = h(`<div class="hub">${tiles.map(([v, e, t, s, m]) => `<button class="tile" data-v="${v}"><span class="e">${e}</span><b>${t}</b><small>${s}</small>${m ? `<span class="meta">${m}</span>` : ''}</button>`).join('')}</div>`);
  $$('.tile', g).forEach(b => b.onclick = () => go(b.dataset.v)); app.append(g);
}
VIEWS.learn = app => hub(app, 'Học', 'Nền tảng từ vựng và ngữ pháp trước khi luyện đề.', [
  ['vocab', '🃏', 'Từ vựng', VOCAB.length + ' từ theo ' + Object.keys(VOCAB_RAW).length + ' chủ đề TOEIC, có phát âm', Object.values(store.get('vk', {})).filter(x => x >= 2).length + ' từ đã thuộc'],
  ['grammar', '📐', 'Ngữ pháp', GRAMMAR.length + ' chủ đề trọng tâm cho Part 5–6, kèm bảng tóm tắt và mẹo', ''],
]);

/* ---------- VOCAB ---------- */
VIEWS.vocab = app => {
  header(app, 'Từ vựng TOEIC', 'Chạm thẻ để lật · 🔊 để nghe. Từ "Chưa nhớ" sẽ quay lại sớm.', ['learn', 'Học']);
  const topics = ['Tất cả', 'Chưa thuộc', ...Object.keys(VOCAB_RAW)];
  let topic = store.get('vtopic', 'Tất cả'); if (!topics.includes(topic)) topic = 'Tất cả';
  chips(app, topics, topic, t => { topic = t; store.set('vtopic', t); build(); next(); });
  const key = v => v[0] + '|' + v[1];
  let queue = [], cur = null, mode = store.get('vmode', 'en');
  app.append(h(`<div class="row between" style="margin-bottom:10px"><span class="sub" style="margin:0">Mặt trước:</span>
    <div class="row"><button class="chip ${mode === 'en' ? 'on' : ''}" data-m="en">Tiếng Anh</button><button class="chip ${mode === 'vi' ? 'on' : ''}" data-m="vi">Tiếng Việt</button></div></div>`));
  $$('[data-m]', app).forEach(b => b.onclick = () => { mode = b.dataset.m; store.set('vmode', mode); $$('[data-m]', app).forEach(x => x.classList.toggle('on', x === b)); show(); });
  const flash = h(`<div class="flash"><div class="inner"><div class="face front"></div><div class="face back"></div></div></div>`);
  app.append(flash);
  const ctr = h(`<div class="row between"><button class="btn" id="vSpeak">🔊 Nghe</button><div class="row"><button class="btn" id="vNo">😵 Chưa nhớ</button><button class="btn pri" id="vYes">✅ Đã nhớ</button></div></div>`);
  app.append(ctr);
  const prog = h(`<div class="card" style="margin-top:14px"><div class="row between" style="margin-bottom:6px"><b>Tiến độ</b><span class="pill" id="vProg"></span></div><div class="bar"><i id="vBar"></i></div>
    <p class="sub" style="margin:10px 0 0">Mỗi từ cần bấm "Đã nhớ" 2 lần (ở 2 lượt khác nhau) mới tính là thuộc.</p></div>`);
  app.append(prog);
  const listCard = h(`<details class="gram"><summary><span>Xem danh sách từ của chủ đề</span></summary><div class="body" id="vList"></div></details>`);
  app.append(listCard);
  function list() { const vk = store.get('vk', {}); return VOCAB.filter(v => topic === 'Tất cả' || (topic === 'Chưa thuộc' ? (vk[key(v)] || 0) < 2 : v[0] === topic)); }
  function build() {
    const vk = store.get('vk', {}); const l = list();
    queue = [...shuffle(l.filter(v => (vk[key(v)] || 0) < 2)), ...shuffle(l.filter(v => (vk[key(v)] || 0) >= 2))];
    $('#vList').innerHTML = `<table><tr><th>Từ</th><th>Nghĩa</th></tr>${l.map(v => `<tr><td><b>${esc(v[1])}</b> <small>(${v[2]})</small>${(vk[key(v)] || 0) >= 2 ? ' ✅' : ''}</td><td>${esc(v[3])}</td></tr>`).join('')}</table>`;
  }
  function show() {
    if (!cur) return;
    const fr = `<div class="t">${cur[2]} · ${esc(cur[0])}</div>`;
    const en = `<div class="w">${esc(cur[1])}</div>`, vi = `<div class="m">${esc(cur[3])}</div>`;
    $('.front', flash).innerHTML = mode === 'en' ? fr + en + '<div class="t" style="margin-top:14px">chạm để xem nghĩa</div>' : fr + vi + '<div class="t" style="margin-top:14px">chạm để xem từ tiếng Anh</div>';
    $('.back', flash).innerHTML = (mode === 'en' ? vi : en) + `<div class="ex">"${esc(cur[4])}"</div>`;
  }
  function next() {
    const l = list();
    if (!l.length) { $('.front', flash).innerHTML = '<div class="m">🎉 Bạn đã thuộc hết!</div>'; $('.back', flash).innerHTML = ''; cur = null; }
    else { if (!queue.length) build(); cur = queue.shift(); flash.classList.remove('flip'); setTimeout(show, 160); if (mode === 'en' && store.get('autoSpeak', false)) speak(cur[1]); }
    const vk = store.get('vk', {}); const k = l.filter(v => (vk[key(v)] || 0) >= 2).length; const all = VOCAB.filter(v => topic === 'Tất cả' || topic === 'Chưa thuộc' || v[0] === topic);
    $('#vProg').textContent = topic === 'Chưa thuộc' ? l.length + ' từ còn lại' : k + ' / ' + all.length + ' từ'; $('#vBar').style.width = topic === 'Chưa thuộc' ? '0' : (k / all.length * 100) + '%';
  }
  flash.onclick = () => flash.classList.toggle('flip');
  $('#vSpeak').onclick = () => cur && speak(flash.classList.contains('flip') ? cur[4] : cur[1]);
  $('#vYes').onclick = () => { if (!cur) return; const vk = store.get('vk', {}); vk[key(cur)] = (vk[key(cur)] || 0) + 1; store.set('vk', vk); markActive(); next(); };
  $('#vNo').onclick = () => { if (!cur) return; const vk = store.get('vk', {}); vk[key(cur)] = 0; store.set('vk', vk); queue.splice(Math.min(3, queue.length), 0, cur); markActive(); next(); };
  build(); next();
};

/* ---------- GRAMMAR ---------- */
VIEWS.grammar = app => {
  header(app, 'Ngữ pháp trọng tâm', 'Chỉ những gì hay gặp trong TOEIC. Đọc 1 chủ đề rồi làm Part 5 cùng chủ đề.', ['learn', 'Học']);
  const map = { 'Từ loại & vị trí': 'Từ loại', 'Từ nối: giới từ vs liên từ': 'Từ nối', 'Mệnh đề quan hệ': 'MĐQH', 'Thì động từ': 'Thì', 'Câu bị động': 'Bị động', 'V-ing hay To V': 'V-ing/To V', 'So sánh': 'So sánh', 'Giới từ thời gian & nơi chốn': 'Giới từ', 'Đại từ & hoà hợp chủ ngữ': 'Đại từ', 'Câu điều kiện & đảo ngữ': 'Cấu trúc' };
  GRAMMAR.forEach(g => {
    const d = h(`<details class="gram"><summary><span><b>${g.t}</b><small>${g.k}</small></span></summary><div class="body">${g.h}<div class="row end"><button class="btn sm pri">Làm Part 5 chủ đề này →</button></div></div></details>`);
    $('.btn', d).onclick = () => { store.set('p5topic', map[g.t] || 'Tất cả'); go('p5'); };
    app.append(d);
  });
};

/* ---------- PRACTICE hub ---------- */
VIEWS.practice = app => hub(app, 'Luyện theo Part', 'Làm từng dạng bài, có giải thích tiếng Việt cho mọi câu.', [
  ['p2', '💬', 'Part 2 · Hỏi đáp', P2.length + ' câu, nghe như thi thật (ẩn chữ)', 'Đúng ' + pct('p2')],
  ['p34', '🗣️', 'Part 3–4 · Hội thoại & bài nói', (P3.length + P4.length) + ' bài, ' + (P3.length + P4.length) * 3 + ' câu hỏi', 'Đúng ' + pct('p34')],
  ['dict', '✍️', 'Nghe chép chính tả', DICT.length + ' câu, 3 mức độ', store.get('dictDone', 0) + ' câu đã làm'],
  ['p5', '🧩', 'Part 5 · Điền câu', P5.length + ' câu ngữ pháp + từ vựng', 'Đúng ' + pct('p5')],
  ['p6', '📄', 'Part 6 · Điền đoạn văn', P6.length + ' đoạn, có dạng chèn câu', 'Đúng ' + pct('p6')],
  ['p7', '📰', 'Part 7 · Đọc hiểu', P7.length + ' bài (có đoạn kép)', 'Đúng ' + pct('p7')],
]);

/* ---------- PART 5 ---------- */
VIEWS.p5 = (app, custom) => {
  header(app, custom ? 'Làm lại câu sai' : 'Part 5 · Điền câu', 'Nhìn 4 đáp án trước: cùng gốc từ → câu từ loại, chỉ cần nhìn quanh chỗ trống.', ['practice', 'Luyện']);
  const topics = ['Tất cả', ...new Set(P5.map(q => q[0]))];
  let topic = store.get('p5topic', 'Tất cả'); if (!topics.includes(topic)) topic = 'Tất cả';
  if (!custom) chips(app, topics, topic, t => { topic = t; store.set('p5topic', t); start(); });
  const card = h('<div class="card"></div>'); app.append(card);
  let set = [], i = 0, score = 0;
  function start() { set = custom || shuffle(P5.map((q, idx) => idx).filter(idx => topic === 'Tất cả' || P5[idx][0] === topic)).slice(0, 10); i = 0; score = 0; step(); }
  function step() {
    card.innerHTML = '';
    if (i >= set.length) {
      const p = Math.round(score / set.length * 100);
      card.append(h(`<div class="center"><div class="score-big">${score}/${set.length}</div><p class="sub" style="margin-top:8px">${p >= 80 ? 'Sai ≤ 2/10 — đủ chắc để chuyển sang luyện đề! 🎉' : p >= 60 ? 'Khá ổn. Xem lại câu sai trong Sổ lỗi rồi làm thêm lượt nữa.' : 'Đừng nản — đọc lại phần Ngữ pháp của chủ đề này rồi làm lại nhé.'}</p></div>`));
      const r = h('<div class="row" style="justify-content:center"><button class="btn pri">Làm lượt mới</button></div>'); $('.btn', r).onclick = () => { custom = null; start(); }; card.append(r); return;
    }
    const idx = set[i], [tp, q, opts, ans, ex] = P5[idx];
    card.append(h(`<div class="row between"><span class="pill">${tp}</span><span class="sub" style="margin:0">Câu ${i + 1}/${set.length} · Đúng ${score}</span></div>`));
    const m = mcq({ prompt: esc(q).replace('___', '<span class="blank">&nbsp;</span>'), options: opts, ans, ex, part: 'p5', key: 'p5:' + idx, onDone: ok => { if (ok) score++; nx.style.display = ''; } });
    card.append(m);
    const nx = h('<div class="row end" style="display:none"><button class="btn pri">Câu tiếp →</button></div>'); $('.btn', nx).onclick = () => { i++; step(); }; card.append(nx);
  }
  start();
};

/* ---------- PART 6 ---------- */
VIEWS.p6 = app => {
  header(app, 'Part 6 · Điền đoạn văn', 'Đọc cả đoạn, không chỉ câu chứa chỗ trống. Dạng chèn câu: đọc câu trước và sau.', ['practice', 'Luyện']);
  let order = shuffle(P6.map((_, i) => i)), n = 0;
  const card = h('<div class="card"></div>'); app.append(card);
  function step() {
    card.innerHTML = ''; const idx = order[n % order.length], p = P6[idx];
    card.append(h(`<div class="row between"><span class="pill">${p.title}</span><span class="sub" style="margin:0">Bài ${n % order.length + 1}/${P6.length}</span></div>`));
    card.append(h(`<div class="passage" style="margin-top:10px">${esc(p.text).replace(/\[(\d)\]/g, '<span class="gap">$1</span>')}</div>`));
    let left = p.qs.length;
    p.qs.forEach(([opts, ans, ex], qi) => card.append(mcq({ prompt: `<span class="gap" style="background:var(--accent);color:#fff;border-radius:6px;padding:0 7px">${qi + 1}</span>`, options: opts, ans, ex, part: 'p6', key: `p6:${idx}:${qi}`, onDone: () => { if (--left === 0) nx.style.display = ''; } })));
    const nx = h('<div class="row end" style="display:none"><button class="btn pri">Bài tiếp →</button></div>'); $('.btn', nx).onclick = () => { n++; step(); window.scrollTo(0, 0); }; card.append(nx);
  }
  step();
};

/* ---------- PART 7 ---------- */
VIEWS.p7 = app => {
  header(app, 'Part 7 · Đọc hiểu', 'Đọc câu hỏi trước rồi mới tìm trong bài. Đáp án hay được viết lại bằng từ khác (paraphrase).', ['practice', 'Luyện']);
  let filter = 'Tất cả'; chips(app, ['Tất cả', 'Đoạn đơn', 'Đoạn kép'], filter, t => { filter = t; order = mk(); n = 0; step(); });
  const mk = () => shuffle(P7.map((_, i) => i).filter(i => filter === 'Tất cả' || (filter === 'Đoạn kép') === !!P7[i].double));
  let order = mk(), n = 0;
  const card = h('<div class="card"></div>'); app.append(card);
  function step() {
    card.innerHTML = ''; const idx = order[n % order.length], p = P7[idx];
    card.append(h(`<div class="row between"><span class="pill ${p.double ? 'acc' : ''}">${p.type}</span><span class="sub" style="margin:0">Bài ${n % order.length + 1}/${order.length}</span></div>`));
    card.append(h(`<div class="passage" style="margin-top:10px">${esc(p.text)}</div>`));
    let left = p.qs.length;
    p.qs.forEach(([q, opts, ans, ex], qi) => card.append(mcq({ prompt: `${qi + 1}. ${esc(q)}`, options: opts, ans, ex, part: 'p7', key: `p7:${idx}:${qi}`, onDone: () => { if (--left === 0) nx.style.display = ''; } })));
    const nx = h('<div class="row end" style="display:none"><button class="btn pri">Bài tiếp →</button></div>'); $('.btn', nx).onclick = () => { n++; step(); window.scrollTo(0, 0); }; card.append(nx);
  }
  step();
};

/* ---------- PART 2 ---------- */
VIEWS.p2 = app => {
  header(app, 'Part 2 · Hỏi đáp', 'Nghe câu hỏi + 3 lựa chọn. Loại 2 đáp án sai là ra đáp án đúng.', ['practice', 'Luyện']);
  let order = shuffle(P2.map((_, i) => i)), n = 0;
  const card = h('<div class="card"></div>'); app.append(card); app.append(audioBar());
  function step() {
    card.innerHTML = ''; const idx = order[n % order.length], [q, opts, ans, ex] = P2[idx];
    card.append(h(`<div class="row between"><span class="pill">Câu ${n % P2.length + 1}/${P2.length}</span><span class="sub" style="margin:0">Đúng ${pct('p2')}</span></div>`));
    const play = () => speak([['M', q], ...m.options.map((t, k) => ['W', 'ABC'[k] + '. ' + t])]);
    const sp = h('<button class="speaker" aria-label="Phát">▶</button>'); sp.onclick = play; card.append(sp);
    const qt = h(`<p class="center" style="display:none;font-weight:600">${esc(q)}</p>`); card.append(qt);
    const tg = h('<p class="center"><button class="btn sm ghost">Hiện chữ (khi luyện chậm)</button></p>'); $('.btn', tg).onclick = () => { qt.style.display = ''; $$('.otx', m).forEach(e => e.style.display = ''); tg.remove(); }; card.append(tg);
    const m = mcq({ options: opts, ans, ex, letters: 'ABC', remap: true, hideText: true, part: 'p2', key: 'p2:' + idx, onDone: () => { qt.style.display = ''; tg.remove(); nx.style.display = ''; } });
    card.append(m);
    const nx = h('<div class="row end" style="display:none;gap:8px"><button class="btn again">🔁 Nghe lại</button><button class="btn pri nxt">Câu tiếp →</button></div>');
    $('.again', nx).onclick = play; $('.nxt', nx).onclick = () => { n++; step(); }; card.append(nx);
    setTimeout(play, 300);
  }
  step();
};

/* ---------- PART 3-4 ---------- */
VIEWS.p34 = app => {
  header(app, 'Part 3–4 · Hội thoại & bài nói', 'Đọc lướt 3 câu hỏi trước khi bấm nghe. Mỗi bài chỉ nên nghe 1 lần như thi thật.', ['practice', 'Luyện']);
  let kind = 'Part 3'; chips(app, ['Part 3', 'Part 4'], kind, t => { kind = t; n = 0; order = mk(); step(); });
  const mk = () => shuffle((kind === 'Part 3' ? P3 : P4).map((_, i) => i));
  let order = mk(), n = 0;
  const card = h('<div class="card"></div>'); app.append(card); app.append(audioBar());
  function step() {
    card.innerHTML = ''; stopSpeak();
    const bank = kind === 'Part 3' ? P3 : P4, idx = order[n % order.length], s = bank[idx];
    const parts = kind === 'Part 3' ? s.lines : [[s.speaker, s.text]];
    card.append(h(`<div class="row between"><span class="pill">${kind} · Bài ${n % order.length + 1}/${bank.length}</span><span class="sub" style="margin:0">Đúng ${pct('p34')}</span></div>`));
    let plays = 0;
    const sp = h('<button class="speaker" aria-label="Phát">▶</button>'); sp.onclick = () => { plays++; speak(parts); }; card.append(sp);
    const tr = h(`<div class="transcript" style="display:none">${parts.map(([who, t]) => `<p><b>${who === 'W' ? 'Woman' : who === 'M2' ? 'Man 2' : 'Man'}:</b> ${esc(t)}</p>`).join('')}</div>`);
    let left = s.qs.length;
    s.qs.forEach(([q, opts, ans, ex], qi) => card.append(mcq({ prompt: `${qi + 1}. ${esc(q)}`, options: opts, ans, ex, part: 'p34', key: `${kind === 'Part 3' ? 'p3' : 'p4'}:${idx}:${qi}`, onDone: () => { if (--left === 0) { tr.style.display = ''; nx.style.display = ''; } } })));
    card.append(tr);
    const nx = h('<div class="row end" style="display:none;gap:8px"><button class="btn again">🔁 Nghe lại kèm transcript</button><button class="btn pri nxt">Bài tiếp →</button></div>');
    $('.again', nx).onclick = () => speak(parts); $('.nxt', nx).onclick = () => { n++; step(); window.scrollTo(0, 0); }; card.append(nx);
  }
  step();
};

/* ---------- DICTATION ---------- */
const norm = s => s.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean);
function lcsDiff(a, b) {
  const n = a.length, m = b.length, dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < n && j < m) { if (a[i] === b[j]) { out.push(['ok', a[i]]); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push(['miss', a[i]]); i++; } else { out.push(['no', b[j]]); j++; } }
  while (i < n) out.push(['miss', a[i++]]); while (j < m) out.push(['no', b[j++]]);
  return { out, score: n ? dp[0][0] / n : 0 };
}
VIEWS.dict = app => {
  header(app, 'Nghe chép chính tả', 'Nghe bao nhiêu lần cũng được, gõ lại thật đủ. Đây là cách luyện phản xạ nghe hiệu quả nhất.', ['practice', 'Luyện']);
  let lv = store.get('dlv', 'Dễ'); chips(app, ['Dễ', 'Vừa', 'Khó'], lv, t => { lv = t; store.set('dlv', t); order = mk(); n = 0; step(); });
  const mk = () => shuffle(DICT.filter(d => d[0] === lv).map(d => d[1]));
  let order = mk(), n = 0;
  const card = h('<div class="card"></div>'); app.append(card); app.append(audioBar());
  function step() {
    const s = order[n % order.length];
    card.innerHTML = `<div class="row between"><span class="pill">${lv} · Câu ${n % order.length + 1}/${order.length}</span><span class="sub" style="margin:0">Đã làm ${store.get('dictDone', 0)} câu</span></div>
      <button class="speaker" aria-label="Phát">▶</button>
      <textarea rows="3" placeholder="Gõ lại những gì bạn nghe được…" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea>
      <div class="row between" style="margin-top:10px"><button class="btn ghost skip">Bỏ qua</button><button class="btn pri chk">Kiểm tra</button></div><div class="dres"></div>`;
    $('.speaker', card).onclick = () => speak(s);
    $('.skip', card).onclick = () => { n++; step(); };
    $('.chk', card).onclick = () => {
      const { out, score } = lcsDiff(norm(s), norm($('textarea', card).value));
      $('.dres', card).innerHTML = `<div class="explain" style="margin-top:12px"><b>${Math.round(score * 100)}% chính xác</b>
        <div class="diff" style="margin:8px 0;line-height:2">${out.map(([t, w]) => `<span class="${t}">${esc(w)}</span>`).join(' ')}</div>
        <div style="color:var(--muted)">Câu gốc: ${esc(s)}</div><div style="font-size:12px;color:var(--muted);margin-top:4px">Xanh = đúng · Đỏ đậm = bỏ sót · Gạch ngang = thừa/sai</div></div>
        <div class="row end" style="gap:8px"><button class="btn again">🔁 Nghe lại</button><button class="btn pri nxt">Câu tiếp →</button></div>`;
      $('.again', card).onclick = () => speak(s); $('.nxt', card).onclick = () => { n++; step(); };
      store.set('dictDone', store.get('dictDone', 0) + 1); stat('dict', score >= 0.9); markActive();
    };
    setTimeout(() => speak(s), 300);
  }
  step();
};

/* ---------- MINI TEST ---------- */
let testState = null;
function estScore(c, t) { if (!t) return 5; const r = c / t; return Math.max(5, Math.min(495, Math.round((r * 490 + 5) / 5) * 5)); }
VIEWS.test = app => {
  if (testState && testState.stage) return runTest(app);
  header(app, 'Thi thử mini', 'Rút gọn từ cấu trúc đề thật: Listening nghe mỗi bài 1 lần, Reading có bấm giờ. Điểm chỉ là ước tính.');
  app.append(h(`<div class="card"><h3>Cấu trúc bài mini (~35 câu, ~35 phút)</h3>
    <table style="width:100%;font-size:14px;border-collapse:collapse">
    <tr><td>🎧 Part 2</td><td>8 câu</td></tr><tr><td>🎧 Part 3</td><td>2 hội thoại · 6 câu</td></tr><tr><td>🎧 Part 4</td><td>1 bài nói · 3 câu</td></tr>
    <tr><td>📖 Part 5</td><td>10 câu</td></tr><tr><td>📖 Part 6</td><td>1 đoạn · 4 câu</td></tr><tr><td>📖 Part 7</td><td>2 bài · ~6 câu</td></tr></table>
    <p class="sub" style="margin:10px 0 0">Reading: 18 phút (tương đương tốc độ thi thật ~45 giây/câu). Đề thật: 200 câu, 120 phút.</p>
    <div class="row end" style="margin-top:12px"><button class="btn acc" id="startTest">Bắt đầu làm bài</button></div></div>`));
  $('#startTest').onclick = () => {
    const pick = (arr, k) => shuffle(arr.map((_, i) => i)).slice(0, k);
    testState = { stage: 'L', p2: pick(P2, 8), p3: pick(P3, 2), p4: pick(P4, 1), p5: pick(P5, 10), p6: pick(P6, 1), p7: shuffle(P7.map((_, i) => i).filter(i => !P7[i].double)).slice(0, 1).concat(shuffle(P7.map((_, i) => i).filter(i => P7[i].double)).slice(0, 1)), blocks: [] };
    render('test');
  };
  const hist = store.get('tests', []);
  const hc = h(`<div class="card"><h3>Lịch sử thi thử</h3>${hist.length ? hist.slice(0, 10).map(r => `<div class="hist"><span>${r.date}</span><span>L ${r.l} · R ${r.r} · <b>${r.total}</b></span></div>`).join('') : '<div class="empty">Chưa có bài nào.</div>'}</div>`);
  app.append(hc);
  app.append(h(`<div class="card"><h3>Muốn làm đề full 200 câu?</h3><p class="sub" style="margin:0">Xem tab <b>Thêm → Tài liệu</b> để có link đề mẫu chính thức của ETS và các web luyện đề full miễn phí.</p></div>`));
};
function runTest(app) {
  const T = testState; T.blocks = [];
  const qEls = [];
  const Q = (o, sec, part, key) => { const e = mcq({ ...o, deferred: true }); qEls.push({ e, sec, part, key, ans: e.ans }); return e; };
  if (T.stage === 'L') {
    header(app, 'Listening', 'Mỗi bài chỉ nghe được 1 lần. Chọn đáp án ngay khi nghe.');
    const c2 = h('<div class="card"><h3>Part 2</h3></div>'); app.append(c2);
    T.p2.forEach((idx, k) => {
      const [q, opts, ans, ex] = P2[idx];
      const sp = h(`<div class="row" style="margin-top:8px"><button class="btn sm acc">▶ Câu ${k + 1}</button></div>`);
      const qe = Q({ options: opts, ans, ex: `<i>${esc(q)}</i><br>` + ex, letters: 'ABC', remap: true, hideText: true }, 'L', 'p2', 'p2:' + idx);
      $('.btn', sp).onclick = e => { e.target.disabled = true; e.target.textContent = '✓ Đã nghe'; speak([['M', q], ...qe.options.map((t, j) => ['W', 'ABC'[j] + '. ' + t])]); };
      c2.append(sp); c2.append(qe);
    });
    [['Part 3', T.p3, P3, 'p3'], ['Part 4', T.p4, P4, 'p4']].forEach(([name, ids, bank, pk]) => {
      ids.forEach((idx, k) => {
        const s = bank[idx], parts = pk === 'p3' ? s.lines : [[s.speaker, s.text]];
        const c = h(`<div class="card"><h3>${name} · Bài ${k + 1}</h3><div class="row"><button class="btn sm acc">▶ Nghe</button></div></div>`);
        $('.btn', c).onclick = e => { e.target.disabled = true; e.target.textContent = '✓ Đã nghe'; speak(parts); };
        s.qs.forEach(([q, opts, ans, ex], qi) => c.append(Q({ prompt: esc(q), options: opts, ans, ex }, 'L', 'p34', `${pk}:${idx}:${qi}`)));
        c.__tr = parts; app.append(c);
      });
    });
    const nx = h('<div class="row end"><button class="btn pri">Sang phần Reading →</button></div>');
    $('.btn', nx).onclick = () => { T.L = qEls.map(q => ({ ...q, picked: q.e.picked })); T.stage = 'R'; stopSpeak(); render('test'); };
    app.append(nx); app.append(audioBar());
  } else if (T.stage === 'R') {
    const tm = h('<div class="timer"><span>📖 Reading</span><span id="clock">18:00</span></div>'); app.append(tm);
    const c5 = h('<div class="card"><h3>Part 5</h3></div>'); app.append(c5);
    T.p5.forEach((idx, k) => { const [, q, opts, ans, ex] = P5[idx]; c5.append(Q({ prompt: `${k + 1}. ` + esc(q).replace('___', '<span class="blank">&nbsp;</span>'), options: opts, ans, ex }, 'R', 'p5', 'p5:' + idx)); });
    T.p6.forEach(idx => { const p = P6[idx]; const c = h(`<div class="card"><h3>Part 6</h3><div class="passage">${esc(p.text).replace(/\[(\d)\]/g, '<span class="gap">$1</span>')}</div></div>`); p.qs.forEach(([opts, ans, ex], qi) => c.append(Q({ prompt: `Chỗ trống ${qi + 1}`, options: opts, ans, ex }, 'R', 'p6', `p6:${idx}:${qi}`))); app.append(c); });
    T.p7.forEach(idx => { const p = P7[idx]; const c = h(`<div class="card"><h3>Part 7 · ${p.type}</h3><div class="passage">${esc(p.text)}</div></div>`); p.qs.forEach(([q, opts, ans, ex], qi) => c.append(Q({ prompt: `${qi + 1}. ${esc(q)}`, options: opts, ans, ex }, 'R', 'p7', `p7:${idx}:${qi}`))); app.append(c); });
    const nx = h('<div class="row end"><button class="btn acc">Nộp bài</button></div>'); app.append(nx);
    const finish = () => { clearInterval(T.timer); T.R = qEls.map(q => ({ ...q, picked: q.e.picked })); T.stage = 'done'; render('test'); };
    $('.btn', nx).onclick = finish;
    let left = 18 * 60; T.running = true;
    T.timer = setInterval(() => { left--; const c = $('#clock'); if (!c) { clearInterval(T.timer); return; } c.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0'); if (left === 120) toast('Còn 2 phút!'); if (left <= 0) { toast('Hết giờ — tự động nộp bài'); finish(); } }, 1000);
  } else {
    T.running = false;
    const all = [...T.L, ...T.R];
    const cnt = sec => { const a = all.filter(q => q.sec === sec); return [a.filter(q => q.picked === q.ans).length, a.length]; };
    const [lc, lt] = cnt('L'), [rc, rt] = cnt('R'); const ls = estScore(lc, lt), rs = estScore(rc, rt);
    if (!T.saved) {
      T.saved = true; const hist = store.get('tests', []); hist.unshift({ date: todayKey(), l: ls, r: rs, total: ls + rs }); store.set('tests', hist.slice(0, 30));
      all.forEach(q => { stat(q.part, q.picked === q.ans); logWrong(q.key, q.picked === q.ans); });
    }
    const aim = store.get('aim', 550);
    header(app, 'Kết quả thi thử', 'Điểm quy đổi chỉ mang tính ước lượng, vì đề mini ngắn hơn và dễ hơn đề thật.');
    app.append(h(`<div class="card center"><div class="score-big">${ls + rs}</div><p class="sub" style="margin:6px 0 12px">Ước tính / 990 · Aim ${aim} ${ls + rs >= aim ? '✅' : '— còn ' + (aim - ls - rs) + ' điểm'}</p>
      <div class="grid2"><div class="stat"><b>${ls}</b><small>Listening (${lc}/${lt})</small></div><div class="stat"><b>${rs}</b><small>Reading (${rc}/${rt})</small></div></div></div>`));
    const parts = [['p2', 'Part 2'], ['p34', 'Part 3–4'], ['p5', 'Part 5'], ['p6', 'Part 6'], ['p7', 'Part 7']];
    app.append(h(`<div class="card"><h3>Theo từng Part</h3>${parts.map(([k, n]) => { const a = all.filter(q => q.part === k); const c = a.filter(q => q.picked === q.ans).length; return a.length ? `<div class="hist"><span>${n}</span><span>${c}/${a.length}</span></div>` : ''; }).join('')}
      <p class="sub" style="margin:10px 0 0">Part nào thấp nhất thì vào tab Luyện để làm thêm dạng đó.</p></div>`));
    const rv = h('<div class="card"><h3>Xem lại đáp án</h3></div>');
    all.forEach((q, i) => { const e = q.e; e.picked = q.picked; e.reveal(q.picked); rv.append(e); });
    app.append(rv);
    const nx = h('<div class="row end" style="gap:8px"><button class="btn again">Về trang thi thử</button><button class="btn pri nxt">Làm bài mới</button></div>');
    $('.again', nx).onclick = () => { testState = null; render('test'); };
    $('.nxt', nx).onclick = () => { testState = null; render('test'); setTimeout(() => $('#startTest') && $('#startTest').click(), 0); };
    app.append(nx);
  }
}

/* ---------- MORE ---------- */
VIEWS.more = app => hub(app, 'Thêm', 'Chữa lỗi sai, mẹo làm bài và nguồn tài liệu.', [
  ['review', '📒', 'Sổ lỗi sai', 'Tất cả câu bạn làm sai, kèm giải thích', store.get('wrong2', []).length + ' câu'],
  ['tips', '💡', 'Mẹo làm bài', 'Mẹo từng Part từ bài review 830 điểm', ''],
  ['resources', '🔗', 'Tài liệu & đề', 'Đề mẫu ETS, web luyện đề miễn phí, đăng ký thi IIG', ''],
]);
function lookup(key) {
  const [p, a, b] = key.split(':'); const i = +a, j = +b;
  try {
    if (p === 'p5') { const q = P5[i]; return { part: 'Part 5', q: esc(q[1]).replace('___', '<b style="color:var(--ok)">' + esc(q[2][q[3]]) + '</b>'), ex: q[4] }; }
    if (p === 'p2') { const q = P2[i]; return { part: 'Part 2', q: esc(q[0]) + ' → <b style="color:var(--ok)">' + esc(q[1][q[2]]) + '</b>', ex: q[3] }; }
    if (p === 'p6') { const q = P6[i].qs[j]; return { part: 'Part 6 · ' + P6[i].title, q: 'Chỗ trống ' + (j + 1) + ' → <b style="color:var(--ok)">' + esc(q[0][q[1]]) + '</b>', ex: q[2] }; }
    if (p === 'p7' || p === 'p3' || p === 'p4') { const bank = { p7: P7, p3: P3, p4: P4 }[p]; const q = bank[i].qs[j]; return { part: { p7: 'Part 7', p3: 'Part 3', p4: 'Part 4' }[p], q: esc(q[0]) + ' → <b style="color:var(--ok)">' + esc(q[1][q[2]]) + '</b>', ex: q[3] }; }
  } catch (e) { }
  return null;
}
VIEWS.review = app => {
  header(app, 'Sổ lỗi sai', '"Phần nào hay làm sai càng phải chữa kĩ." Câu làm đúng lại sẽ tự biến khỏi sổ.', ['more', 'Thêm']);
  const w = store.get('wrong2', []);
  const p5w = w.filter(k => k.startsWith('p5:')).map(k => +k.split(':')[1]);
  const top = h(`<div class="row" style="margin-bottom:12px;gap:8px"><button class="btn pri" ${p5w.length ? '' : 'disabled'}>Làm lại ${p5w.length} câu Part 5 sai</button><button class="btn ghost" ${w.length ? '' : 'disabled'}>Xoá sổ</button></div>`);
  $$('.btn', top)[0].onclick = () => { current = 'p5'; const a = $('#app'); a.innerHTML = ''; VIEWS.p5(a, shuffle(p5w).slice(0, 15)); };
  $$('.btn', top)[1].onclick = () => { store.set('wrong2', []); render('review'); };
  app.append(top);
  const groups = {};
  w.forEach(k => { const r = lookup(k); if (r) (groups[r.part.split(' ·')[0]] = groups[r.part.split(' ·')[0]] || []).push(r); });
  if (!w.length) app.append(h('<div class="card"><div class="empty">Chưa có câu sai nào. Làm bài ở tab Luyện hoặc Thi thử để bắt đầu nhé!</div></div>'));
  Object.entries(groups).sort().forEach(([g, list]) => {
    app.append(h(`<details class="gram" ${Object.keys(groups).length === 1 ? 'open' : ''}><summary><span><b>${g}</b><small>${list.length} câu</small></span></summary><div class="body">${list.map(r => `<div style="padding:10px 0;border-bottom:1px dashed var(--line)"><div>${r.q}</div><div style="color:var(--muted);font-size:13px;margin-top:3px">${r.ex}</div></div>`).join('')}</div></details>`));
  });
};
VIEWS.tips = app => {
  header(app, 'Mẹo làm bài', 'Tổng hợp từ bài review đạt 830 và điều chỉnh cho aim 550+.', ['more', 'Thêm']);
  app.append(h(`<div class="card">${TIPS.map(([n, t, p]) => `<div class="tip"><div class="n">${n}</div><div><h4>${t}</h4><p>${p}</p></div></div>`).join('')}</div>`));
  app.append(h(`<div class="card"><h3>Cấu trúc đề TOEIC Listening & Reading</h3>
    <table style="width:100%;font-size:14px;border-collapse:collapse">
    <tr><td><b>Listening</b> · 45 phút</td><td></td></tr>
    <tr><td>Part 1 · Mô tả tranh</td><td>6 câu</td></tr><tr><td>Part 2 · Hỏi đáp</td><td>25 câu</td></tr>
    <tr><td>Part 3 · Hội thoại</td><td>39 câu</td></tr><tr><td>Part 4 · Bài nói</td><td>30 câu</td></tr>
    <tr><td><b>Reading</b> · 75 phút</td><td></td></tr>
    <tr><td>Part 5 · Điền câu</td><td>30 câu</td></tr><tr><td>Part 6 · Điền đoạn</td><td>16 câu</td></tr>
    <tr><td>Part 7 · Đọc hiểu</td><td>54 câu</td></tr></table>
    <p class="sub" style="margin:10px 0 0">Tổng 200 câu, 120 phút, thang điểm 10–990. Gợi ý phân bổ Reading: Part 5 ~10 phút, Part 6 ~8 phút, Part 7 ~55 phút.</p></div>`));
};
VIEWS.resources = app => {
  header(app, 'Tài liệu & đề luyện', 'Nguồn miễn phí, uy tín để luyện đề full 200 câu. Chạm để mở trang.', ['more', 'Thêm']);
  RESOURCES.forEach(g => app.append(h(`<div class="card"><h3>${g.g}</h3>${g.items.map(([t, u, d]) => u ? `<a class="res" href="${u}" target="_blank" rel="noopener"><b>${esc(t)} ↗</b><small>${esc(d)}</small><span class="url">${esc(u)}</span></a>` : `<div class="res"><b style="color:var(--ink)">${esc(t)}</b><small>${esc(d)}</small></div>`).join('')}</div>`)));
  app.append(h(`<div class="card"><h3>Đăng ký thi tại Việt Nam</h3><p class="sub" style="margin:0">Thi tại IIG Việt Nam (Hà Nội, Đà Nẵng, TP.HCM) hoặc các điểm liên kết ở trường đại học. Lệ phí bài 2 kỹ năng khoảng 1,3–1,5 triệu đồng tuỳ đối tượng (sinh viên có giá ưu đãi) — kiểm tra lại trên trang IIG trước khi đăng ký. Hai lần thi phải cách nhau ít nhất 5 ngày làm việc.</p></div>`));
};

/* ---------- init ---------- */
renderStreak();
render(location.hash.slice(1) || 'home');
