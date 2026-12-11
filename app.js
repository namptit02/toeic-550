/* =========================================================
   TOEIC 550+ — Lộ trình 42 bài, học theo bài mỗi ngày
   ========================================================= */
'use strict';
const mem = {};
const store = {
  get(k, d) { try { const v = localStorage.getItem('toeic_' + k); return v ? JSON.parse(v) : d; } catch (e) { return k in mem ? mem[k] : d; } },
  set(k, v) { try { localStorage.setItem('toeic_' + k, JSON.stringify(v)); } catch (e) { mem[k] = v; } }
};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const dkey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const todayKey = () => dkey(new Date());
const addDays = (k, n) => { const d = new Date(k + 'T00:00:00'); d.setDate(d.getDate() + n); return dkey(d); };
const daysBetween = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const L = 'ABCD';
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), 1800); }
function h(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }

/* ---------- từ vựng: bỏ trùng, sắp theo thứ tự học ---------- */
const TOPIC_ORDER = ['Động từ thông dụng', 'Văn phòng', 'Tính từ thông dụng', 'Nhân sự & Tuyển dụng', 'Danh từ kinh doanh chung', 'Họp & Sự kiện', 'Part 1 · Miêu tả tranh', 'Email & thư từ', 'Điện thoại & liên lạc', 'Từ nối & Trạng từ', 'Kinh doanh & Marketing', 'Mua sắm & Dịch vụ KH', 'Collocation hay gặp', 'Tài chính & Ngân hàng', 'Du lịch & Khách sạn', 'Part 1 nâng cao', 'Nhà hàng & Ăn uống', 'Giao thông & Đi lại', 'Trạng từ hay gặp', 'Sản xuất & Kho vận', 'Bất động sản & Xây dựng', 'Collocation nâng cao', 'Sức khỏe & Bảo hiểm', 'Công nghệ', 'Giáo dục & Đào tạo', 'Văn phòng nâng cao', 'Pháp lý & Hợp đồng', 'Marketing nâng cao', 'Giải trí & Văn hoá', 'Môi trường & Thời tiết'];
const WORDS = (() => {
  const seen = new Set(), out = [];
  const byTopic = t => VOCAB.filter(v => v[0] === t);
  const topics = [...TOPIC_ORDER, ...Object.keys(VOCAB_RAW).filter(t => !TOPIC_ORDER.includes(t))];
  topics.forEach(t => byTopic(t).forEach(v => { const k = v[1].toLowerCase(); if (!seen.has(k)) { seen.add(k); out.push({ topic: v[0], w: v[1], t: v[2], m: v[3], e: v[4] }); } }));
  return out;
})();
const WKEY = w => w.w.toLowerCase();

/* ---------- lộ trình 42 bài ---------- */
const DAYS = 42;
const PER_DAY_WORDS = Math.ceil(WORDS.length / DAYS);
const GRAMMAR_PLAN = { 1: [0, 'Từ loại'], 2: [0, 'Từ loại'], 3: [1, 'Từ nối'], 4: [2, 'MĐQH'], 5: [3, 'Thì'], 6: [4, 'Bị động'], 8: [5, 'V-ing/To V'], 9: [6, 'So sánh'], 10: [7, 'Giới từ'], 11: [8, 'Đại từ'], 12: [9, 'Cấu trúc'], 13: [null, 'Từ vựng'] };
const TEST_DAYS = [7, 14, 21, 28, 32, 35, 39, 42];
function weekOf(d) { return Math.ceil(d / 7); }
function lessonPlan(d) {
  const w = weekOf(d), t = [];
  const isTest = TEST_DAYS.includes(d);
  t.push({ id: 'review', type: 'review', title: 'Ôn từ cũ', icon: '🔁', min: 10 });
  const nWords = Math.max(0, Math.min(PER_DAY_WORDS, WORDS.length - (d - 1) * PER_DAY_WORDS));
  if (nWords) t.push({ id: 'learn', type: 'learn', title: `Học ${nWords} từ mới`, icon: '🃏', min: Math.max(10, Math.round(nWords * 1.7)) });
  if (isTest) {
    t.push({ id: 'test', type: 'test', title: d === 42 ? 'Thi thử tổng kết' : 'Thi thử mini', icon: '⏱️', min: 35 });
    t.push({ id: 'fix', type: 'fix', title: 'Chữa lỗi sai', icon: '📒', min: 10 });
    return t;
  }
  const g = GRAMMAR_PLAN[d];
  if (g && g[0] !== null) t.push({ id: 'grammar', type: 'grammar', title: 'Ngữ pháp: ' + GRAMMAR[g[0]].t, icon: '📐', min: 15, g: g[0] });
  if (w <= 2) {
    t.push({ id: 'p5', type: 'p5', title: `Part 5 · 10 câu ${g ? g[1] : 'tổng hợp'}`, icon: '🧩', min: 15, n: 10, topic: g ? g[1] : null });
    t.push({ id: 'p2', type: 'p2', title: `Part 2 · ${w === 1 ? 6 : 8} câu`, icon: '💬', min: 10, n: w === 1 ? 6 : 8 });
    t.push({ id: 'dict', type: 'dict', title: 'Nghe chép 5 câu', icon: '✍️', min: 15, n: 5, lv: w === 1 ? 'Dễ' : (d % 2 ? 'Dễ' : 'Vừa') });
    if (w === 2) t.push({ id: 'p34', type: 'p34', title: 'Part 3–4 · 1 bài', icon: '🗣️', min: 6, n: 1 });
  } else {
    const late = w >= 5;
    t.push({ id: 'p5', type: 'p5', title: 'Part 5 · 15 câu tổng hợp', icon: '🧩', min: 15, n: 15 });
    t.push({ id: 'p6', type: 'p6', title: 'Part 6 · 1 đoạn', icon: '📄', min: 8, n: 1 });
    t.push({ id: 'p7', type: 'p7', title: `Part 7 · ${w === 3 ? 1 : 2} bài${late ? ' (có đoạn kép)' : ''}`, icon: '📰', min: w === 3 ? 10 : 18, n: w === 3 ? 1 : 2, dbl: late });
    t.push({ id: 'p2', type: 'p2', title: `Part 2 · ${late ? 10 : 8} câu`, icon: '💬', min: 10, n: late ? 10 : 8 });
    t.push({ id: 'p34', type: 'p34', title: `Part 3–4 · ${late ? 3 : 2} bài`, icon: '🗣️', min: late ? 18 : 12, n: late ? 3 : 2 });
    t.push({ id: 'dict', type: 'dict', title: 'Nghe chép 5 câu', icon: '✍️', min: 15, n: 5, lv: late ? 'Khó' : 'Vừa' });
  }
  if (d >= 8) t.push({ id: 'fix', type: 'fix', title: 'Chữa lỗi sai', icon: '📒', min: 10 });
  return t;
}
const PHASES = [
  [1, 'Tuần 1 · Nền tảng ngữ pháp', 'Từ loại, từ nối, mệnh đề quan hệ, thì, bị động. Nghe Part 2 và nghe chép câu ngắn.'],
  [2, 'Tuần 2 · Hoàn thiện ngữ pháp', 'V-ing/To V, so sánh, giới từ, đại từ, đảo ngữ. Bắt đầu Part 3–4.'],
  [3, 'Tuần 3 · Vào dạng đề', 'Part 5 tổng hợp, làm quen Part 6 và Part 7 bài ngắn.'],
  [4, 'Tuần 4 · Tăng tốc', 'Part 7 hai bài mỗi ngày, Part 3–4 hai bài.'],
  [5, 'Tuần 5 · Luyện đề', 'Có đoạn kép, nghe chép mức khó, thi thử 2 lần/tuần.'],
  [6, 'Tuần 6 · Về đích', 'Giữ nhịp, chữa kĩ lỗi sai, thi thử tổng kết trước ngày thi.'],
];

/* ---------- tiến độ ---------- */
function prog() { return store.get('prog', { done: {}, finished: {} }); }
function setProg(p) { store.set('prog', p); }
function dayDone(d) { return !!prog().finished[d]; }
function currentDay() { const p = prog(); for (let d = 1; d <= DAYS; d++) if (!p.finished[d]) return d; return DAYS + 1; }
function taskDone(d, id) { return !!(prog().done[d] || {})[id]; }
function markTask(d, id) {
  const p = prog(); p.done[d] = p.done[d] || {}; p.done[d][id] = true;
  if (lessonPlan(d).every(t => p.done[d][t.id])) { p.finished[d] = todayKey(); toast('🎉 Hoàn thành bài ' + d + '!'); }
  setProg(p); markActive();
}
function finishedToday() { const p = prog(); return Object.values(p.finished).filter(x => x === todayKey()).length; }

/* ---------- streak, stats, wrong ---------- */
function markActive() { const days = store.get('days', []); const t = todayKey(); if (!days.includes(t)) { days.push(t); store.set('days', days); } renderStreak(); }
function renderStreak() {
  const days = new Set(store.get('days', [])); let n = 0; const d = new Date();
  if (!days.has(todayKey())) d.setDate(d.getDate() - 1);
  while (days.has(dkey(d))) { n++; d.setDate(d.getDate() - 1); }
  $('#streak').textContent = '🔥 ' + n;
}
function stat(part, ok) { const s = store.get('stats', {}); s[part] = s[part] || { c: 0, t: 0 }; s[part].t++; if (ok) s[part].c++; store.set('stats', s); }
function pctNum(part) { const s = store.get('stats', {})[part]; return s && s.t ? Math.round(s.c / s.t * 100) : null; }
function pct(part) { const n = pctNum(part); return n == null ? '—' : n + '%'; }
function logWrong(key, ok) { let w = store.get('wrong2', []); w = w.filter(x => x !== key); if (!ok) w.unshift(key); store.set('wrong2', w.slice(0, 300)); }
function markSeen(key, ok) { const s = store.get('seen', {}); const o = s[key] || { n: 0 }; o.n++; o.last = todayKey(); o.w = ok ? 0 : 1; s[key] = o; store.set('seen', s); }

/* ---------- SRS từ vựng (Leitner) ---------- */
const INTERVALS = [1, 2, 4, 7, 15, 30];
function srs() { return store.get('srs', {}); }
function srsUpdate(k, ok) {
  const s = srs(); const o = s[k] || { b: 0 };
  if (ok) o.b = Math.min(o.b + 1, INTERVALS.length - 1); else o.b = 0;
  o.due = addDays(todayKey(), INTERVALS[o.b]); s[k] = o; store.set('srs', s);
}
function dueWords() { const s = srs(), t = todayKey(); return WORDS.filter(w => s[WKEY(w)] && s[WKEY(w)].due <= t); }
function learnedCount() { const s = srs(); return Object.values(s).filter(o => o.b >= 2).length; }
function startedCount() { return Object.keys(srs()).length; }

/* ---------- giọng đọc ---------- */
let voices = [];
const FEMALE = /samantha|victoria|karen|moira|tessa|zira|susan|jenny|aria|female|serena|fiona|allison|ava|libby|sonia|natasha|emma|joanna|salli|kendra|kimberly|ivy|hazel|catherine|nicky|linh|mai/i;
const MALE = /alex|daniel|fred|david|mark|guy|male|tom|aaron|arthur|ryan|thomas|oliver|george|matthew|joey|justin|brian|eric|gordon|rishi/i;
function loadVoices() { if ('speechSynthesis' in window) voices = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = () => { loadVoices(); $$('.voiceSel').forEach(fillVoiceSel); }; }
function mainVoice() { const n = store.get('voice', ''); return voices.find(v => v.name === n) || voices.find(v => v.lang === 'en-US') || voices[0]; }
function voiceFor(sp) {
  const base = mainVoice(); if (!sp) return { v: base, pitch: 1 };
  const fem = voices.filter(v => FEMALE.test(v.name)), mal = voices.filter(v => MALE.test(v.name) && !FEMALE.test(v.name));
  const same = arr => arr.find(v => base && v.lang === base.lang) || arr[0];
  if (sp === 'W') { const v = same(fem); return v ? { v, pitch: 1 } : { v: base, pitch: 1.25 }; }
  const v = same(mal); return v ? { v, pitch: sp === 'M2' ? 0.85 : 1 } : { v: base, pitch: sp === 'M2' ? 0.95 : 0.75 };
}
function speak(parts, onend) {
  if (!('speechSynthesis' in window)) { toast('Trình duyệt không hỗ trợ đọc. Hãy dùng Chrome/Safari mới.'); return; }
  speechSynthesis.cancel();
  parts = Array.isArray(parts) ? parts : [parts];
  const rate = parseFloat(store.get('rate', 0.9));
  parts.forEach((p, i) => {
    const [sp, text] = Array.isArray(p) ? p : [null, p];
    const u = new SpeechSynthesisUtterance(text); const { v, pitch } = voiceFor(sp);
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
  const el = h(`<div class="audio-bar"><span>🔊</span>
    <select class="rateSel" aria-label="Tốc độ"><option value="0.75">0.75×</option><option value="0.9">0.9×</option><option value="1">1× thi thật</option><option value="1.1">1.1×</option></select>
    <select class="voiceSel" aria-label="Giọng"></select></div>`);
  const r = $('.rateSel', el); r.value = String(store.get('rate', 0.9)); r.onchange = () => store.set('rate', parseFloat(r.value));
  const v = $('.voiceSel', el); fillVoiceSel(v); v.onchange = () => store.set('voice', v.value);
  return el;
}

/* ---------- MCQ ---------- */
function mcq(o) {
  const letters = o.letters || L;
  if (!o.noShuffle) {
    const perm = shuffle(o.options.map((_, i) => i)); const pos = i => perm.indexOf(i);
    let ex = o.ex;
    if (o.remap && ex) ex = ex.replace(/(^|[\s,(>])([A-D])(?=[\s,)<.])/g, (m, pre, ch) => { const k = letters.indexOf(ch); return k >= 0 && k < o.options.length ? pre + letters[pos(k)] : m; });
    o = { ...o, options: perm.map(i => o.options[i]), ans: pos(o.ans), ex };
  }
  const el = h(`<div class="mcq">${o.prompt ? `<div class="q">${o.prompt}</div>` : ''}
    ${o.options.map((t, i) => `<button class="opt" data-i="${i}"><b>${letters[i]}</b><span class="otx"${o.hideText ? ' style="display:none"' : ''}>${esc(t)}</span></button>`).join('')}
    <div class="exw"></div></div>`);
  let done = false;
  el.ans = o.ans; el.options = o.options; el.picked = null;
  el.reveal = picked => {
    done = true; const btns = $$('.opt', el);
    $$('.otx', el).forEach(e => e.style.display = ''); btns.forEach(b => b.classList.remove('sel'));
    btns[o.ans].classList.add('right'); if (picked != null && picked !== o.ans) btns[picked].classList.add('wrong');
    const ok = picked === o.ans;
    $('.exw', el).innerHTML = `<div class="explain">${ok ? '✅ Chính xác!' : picked == null ? '⏭️ Chưa trả lời. Đáp án: ' + letters[o.ans] : '❌ Đáp án đúng: ' + letters[o.ans] + '. ' + esc(o.options[o.ans])}${o.ex ? '<br>' + o.ex : ''}</div>`;
    return ok;
  };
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

/* ---------- item renderers (dùng chung cho bài học & luyện thêm) ---------- */
// mỗi renderer trả về element; gọi cb(correct, total) khi xong
const ITEM = {
  p5(i, cb) {
    const [tp, q, opts, ans, ex] = P5[i];
    const box = h(`<div><span class="pill">${tp}</span></div>`);
    box.append(mcq({ prompt: esc(q).replace('___', '<span class="blank">&nbsp;</span>'), options: opts, ans, ex, part: 'p5', key: 'p5:' + i, onDone: ok => cb(ok ? 1 : 0, 1) }));
    return box;
  },
  p2(i, cb) {
    const [q, opts, ans, ex] = P2[i];
    const box = h('<div></div>');
    let m;
    const play = () => speak([['M', q], ...m.options.map((t, k) => ['W', 'ABC'[k] + '. ' + t])]);
    const sp = h('<button class="speaker" aria-label="Phát">▶</button>'); sp.onclick = play; box.append(sp);
    const qt = h(`<p class="center qtext" style="display:none">${esc(q)}</p>`); box.append(qt);
    const tg = h('<p class="center"><button class="btn sm ghost">Hiện chữ</button></p>');
    $('.btn', tg).onclick = () => { qt.style.display = ''; $$('.otx', m).forEach(e => e.style.display = ''); tg.remove(); };
    box.append(tg);
    m = mcq({ options: opts, ans, ex, letters: 'ABC', remap: true, hideText: true, part: 'p2', key: 'p2:' + i, onDone: ok => { qt.style.display = ''; tg.remove(); cb(ok ? 1 : 0, 1); } });
    box.append(m);
    box.onShow = () => setTimeout(play, 350);
    return box;
  },
  p3(i, cb) { return ITEM._conv(P3[i], P3[i].lines, 'p3', i, cb); },
  p4(i, cb) { return ITEM._conv(P4[i], [[P4[i].speaker, P4[i].text]], 'p4', i, cb); },
  _conv(s, parts, pk, i, cb) {
    const box = h(`<div><span class="pill">${pk === 'p3' ? 'Part 3 · Hội thoại' : 'Part 4 · Bài nói'}</span><p class="sub" style="margin:8px 0 0">Đọc lướt 3 câu hỏi trước, rồi bấm nghe.</p></div>`);
    const sp = h('<button class="speaker" aria-label="Phát">▶</button>'); sp.onclick = () => speak(parts); box.append(sp);
    const tr = h(`<details class="transcript" style="display:none"><summary>📝 Xem transcript</summary>${parts.map(([who, t]) => `<p><b>${who === 'W' ? 'Woman' : who === 'M2' ? 'Man 2' : who === 'M' ? 'Man' : 'Speaker'}:</b> ${esc(t)}</p>`).join('')}</details>`);
    let left = s.qs.length, c = 0;
    s.qs.forEach(([q, opts, ans, ex], qi) => box.append(mcq({ prompt: `${qi + 1}. ${esc(q)}`, options: opts, ans, ex, part: 'p34', key: `${pk}:${i}:${qi}`, onDone: ok => { if (ok) c++; if (--left === 0) { tr.style.display = ''; cb(c, s.qs.length); } } })));
    box.append(tr);
    return box;
  },
  p6(i, cb) {
    const p = P6[i];
    const box = h(`<div><span class="pill">Part 6 · ${p.title}</span><div class="passage">${esc(p.text).replace(/\[(\d)\]/g, '<span class="gap">$1</span>')}</div></div>`);
    let left = p.qs.length, c = 0;
    p.qs.forEach(([opts, ans, ex], qi) => box.append(mcq({ prompt: `Chỗ trống <span class="gap">${qi + 1}</span>`, options: opts, ans, ex, part: 'p6', key: `p6:${i}:${qi}`, onDone: ok => { if (ok) c++; if (--left === 0) cb(c, p.qs.length); } })));
    return box;
  },
  p7(i, cb) {
    const p = P7[i];
    const box = h(`<div><span class="pill ${p.double ? 'acc' : ''}">Part 7 · ${p.type}</span><div class="passage">${esc(p.text)}</div></div>`);
    let left = p.qs.length, c = 0;
    p.qs.forEach(([q, opts, ans, ex], qi) => box.append(mcq({ prompt: `${qi + 1}. ${esc(q)}`, options: opts, ans, ex, part: 'p7', key: `p7:${i}:${qi}`, onDone: ok => { if (ok) c++; if (--left === 0) cb(c, p.qs.length); } })));
    return box;
  },
  d(i, cb) {
    const [lv, s] = DICT[i];
    const box = h(`<div><span class="pill">Nghe chép · ${lv}</span>
      <button class="speaker" aria-label="Phát">▶</button>
      <textarea rows="3" placeholder="Gõ lại những gì bạn nghe được…" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"></textarea>
      <div class="row end" style="margin-top:10px"><button class="btn pri chk">Kiểm tra</button></div><div class="dres"></div></div>`);
    $('.speaker', box).onclick = () => speak(s);
    $('.chk', box).onclick = () => {
      const { out, score } = lcsDiff(norm(s), norm($('textarea', box).value));
      $('.chk', box).parentElement.remove();
      $('.dres', box).innerHTML = `<div class="explain"><b>${Math.round(score * 100)}% chính xác</b>
        <div class="diff">${out.map(([t, w]) => `<span class="${t}">${esc(w)}</span>`).join(' ')}</div>
        <div class="muted">Câu gốc: ${esc(s)}</div><div class="muted small">Xanh = đúng · Đỏ đậm = bỏ sót · Gạch = thừa/sai</div>
        <button class="btn sm again" style="margin-top:8px">🔁 Nghe lại</button></div>`;
      $('.again', box).onclick = () => speak(s);
      store.set('dictDone', store.get('dictDone', 0) + 1); stat('dict', score >= 0.9);
      cb(score >= 0.9 ? 1 : 0, 1);
    };
    box.onShow = () => setTimeout(() => speak(s), 350);
    return box;
  },
  // câu hỏi từ vựng: hiện từ + nghe, chọn nghĩa
  vq(k, cb) {
    const w = WORDS.find(x => WKEY(x) === k);
    const same = WORDS.filter(x => x !== w && x.topic === w.topic && x.m !== w.m);
    const pool = shuffle(same.length >= 3 ? same : WORDS.filter(x => x !== w && x.m !== w.m)).slice(0, 3);
    const box = h(`<div class="center"><span class="pill">${esc(w.topic)}</span><div class="vword">${esc(w.w)}</div><div class="muted small">${w.t}</div>
      <button class="btn sm ghost spk">🔊 Nghe</button></div>`);
    $('.spk', box).onclick = () => speak(w.w);
    box.append(mcq({ prompt: 'Nghĩa của từ này là?', options: [w.m, ...pool.map(x => x.m)], ans: 0, ex: `<i>"${esc(w.e)}"</i>`, onDone: ok => { srsUpdate(k, ok); cb(ok ? 1 : 0, 1); } }));
    box.onShow = () => setTimeout(() => speak(w.w), 250);
    return box;
  },
};
const norm = s => s.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean);
function lcsDiff(a, b) {
  const n = a.length, m = b.length, dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < n && j < m) { if (a[i] === b[j]) { out.push(['ok', a[i]]); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push(['miss', a[i]]); i++; } else { out.push(['no', b[j]]); j++; } }
  while (i < n) out.push(['miss', a[i++]]); while (j < m) out.push(['no', b[j++]]);
  return { out, score: n ? dp[0][0] / n : 0 };
}

/* ---------- chọn câu hỏi thông minh: ưu tiên chưa làm, từng sai, lâu chưa gặp ---------- */
function pickKeys(prefix, idxs, n) {
  const s = store.get('seen', {});
  const score = i => { const o = s[prefix + ':' + i]; if (!o) return [0, 0, '', Math.random()]; return [o.n, -o.w, o.last, Math.random()]; };
  return idxs.map(i => ({ i, sc: score(i) })).sort((a, b) => { for (let k = 0; k < 4; k++) { if (a.sc[k] < b.sc[k]) return -1; if (a.sc[k] > b.sc[k]) return 1; } return 0; }).slice(0, n).map(x => prefix + ':' + x.i);
}
const range = n => [...Array(n).keys()];
function buildItems(d, task) {
  const cache = store.get('items', {}); const ck = d + ':' + task.id;
  if (cache[ck]) return cache[ck];
  let keys = [];
  if (task.type === 'p5') {
    let idx = range(P5.length);
    if (task.topic) { const f = idx.filter(i => P5[i][0] === task.topic); if (f.length >= task.n) idx = f; else idx = [...f, ...pickKeys('p5', idx.filter(i => !f.includes(i)), task.n - f.length).map(k => +k.split(':')[1])]; }
    keys = pickKeys('p5', idx, task.n);
    if (task.topic) keys = shuffle(keys);
  } else if (task.type === 'p2') keys = pickKeys('p2', range(P2.length), task.n);
  else if (task.type === 'p6') keys = pickKeys('p6', range(P6.length), task.n);
  else if (task.type === 'p7') {
    const single = range(P7.length).filter(i => !P7[i].double), dbl = range(P7.length).filter(i => P7[i].double);
    keys = task.dbl ? [...pickKeys('p7', single, task.n - 1), ...pickKeys('p7', dbl, 1)] : pickKeys('p7', single, task.n);
  } else if (task.type === 'p34') {
    const a = pickKeys('p3', range(P3.length), Math.ceil(task.n / 2) || 1), b = pickKeys('p4', range(P4.length), Math.floor(task.n / 2));
    keys = task.n === 1 ? a.slice(0, 1) : [...a, ...b].slice(0, task.n);
  } else if (task.type === 'dict') keys = pickKeys('d', range(DICT.length).filter(i => DICT[i][0] === task.lv), task.n);
  else if (task.type === 'learn') keys = WORDS.slice((d - 1) * PER_DAY_WORDS, d * PER_DAY_WORDS).map(WKEY);
  cache[ck] = keys; store.set('items', cache); return keys;
}

/* ---------- router ---------- */
const VIEWS = {};
const TOP = { home: 'home', lesson: 'home', task: 'home', roadmap: 'roadmap', practice: 'practice', vocab: 'practice', grammar: 'practice', free: 'practice', test: 'test', more: 'more', review: 'more', tips: 'more', resources: 'more', settings: 'more' };
let current = null, ctx = {};
function go(v, c) { ctx = c || {}; if (location.hash.slice(1) !== v) { history.pushState(null, '', '#' + v); } render(v); }
function render(v) {
  if (!VIEWS[v]) v = 'home';
  if (testState && v !== 'test' && (testState.timer || testState.stage === 'done')) { clearInterval(testState.timer); testState = null; }
  stopSpeak(); current = v;
  $$('nav.tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === TOP[v]));
  document.body.classList.toggle('focus', v === 'task');
  const app = $('#app'); app.innerHTML = ''; VIEWS[v](app); window.scrollTo(0, 0);
}
$$('nav.tabs button').forEach(b => b.onclick = () => go(b.dataset.v));
window.addEventListener('popstate', () => { ctx = {}; render(location.hash.slice(1)); });
function header(app, title, sub, back) {
  if (back) { const b = h(`<button class="back">‹ ${back[1]}</button>`); b.onclick = () => go(back[0], back[2]); app.append(b); }
  app.append(h(`<div class="head"><h2>${title}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}</div>`));
}
function chips(app, list, cur, onPick) {
  const c = h(`<div class="chips">${list.map(t => `<button class="chip ${t === cur ? 'on' : ''}">${esc(t)}</button>`).join('')}</div>`);
  $$('.chip', c).forEach((b, i) => b.onclick = () => { $$('.chip', c).forEach(x => x.classList.toggle('on', x === b)); onPick(list[i]); });
  app.append(c); return c;
}

/* ---------- HOME ---------- */
function paceInfo() {
  const exam = store.get('exam', ''), cd = currentDay(), left = Math.max(0, DAYS - cd + 1);
  if (!exam) return { exam, left, txt: 'Chọn ngày thi để web tính nhịp học cho bạn.', per: 1 };
  const days = daysBetween(todayKey(), exam);
  if (days < 0) return { exam, left, days, txt: 'Ngày thi đã qua. Cập nhật ngày thi mới nhé.', per: 1 };
  const study = Math.max(1, days - 1); // chừa 1 ngày nghỉ trước thi
  const per = left / study;
  let txt;
  if (left === 0) txt = 'Bạn đã học xong lộ trình 🎉 Giữ phong độ bằng thi thử và ôn từ mỗi ngày.';
  else if (per <= 1) txt = `Học <b>1 bài/ngày</b> là kịp (${left} bài trong ${study} ngày). ${per < 0.85 ? 'Bạn còn dư thời gian, có thể nghỉ 1 ngày/tuần.' : ''}`;
  else if (per <= 2) txt = `Cần học <b>${per <= 1.5 ? '3 bài mỗi 2 ngày' : '2 bài/ngày'}</b> để kịp (${left} bài trong ${study} ngày).`;
  else txt = `⚠️ Còn ${left} bài nhưng chỉ ${study} ngày. Nên dời ngày thi, hoặc học ${Math.ceil(per)} bài/ngày.`;
  return { exam, left, days, per, txt };
}
VIEWS.home = app => {
  const cd = currentDay(), pace = paceInfo(), aim = store.get('aim', 550);
  const placed = store.get('placement', null);
  // hero
  const hero = h(`<section class="hero">
    <div class="hero-top"><div><div class="eyebrow">Bài học hôm nay</div><div class="big">${cd > DAYS ? 'Đã xong 🎉' : 'Bài ' + cd + '<span>/' + DAYS + '</span>'}</div></div>
    <div class="ring" style="--p:${Math.round((cd - 1) / DAYS * 100)}"><span>${Math.round((cd - 1) / DAYS * 100)}%</span></div></div>
    <div class="pace">${pace.txt}</div>
    <div class="hero-in"><label>Ngày thi<input type="date" id="examDate" value="${pace.exam}"></label><label>Mục tiêu<input type="number" inputmode="numeric" id="aim" min="10" max="990" step="5" value="${aim}"></label></div></section>`);
  app.append(hero);
  $('#examDate').onchange = e => { store.set('exam', e.target.value); render('home'); };
  $('#aim').onchange = e => { store.set('aim', +e.target.value || 550); };

  if (!placed && cd === 1 && !taskDone(1, 'review')) {
    const pc = h(`<div class="card accent-card"><h3>Bước 0 · Kiểm tra đầu vào (35 phút)</h3><p class="sub">Biết điểm xuất phát để theo dõi tiến bộ. Có thể bỏ qua và làm sau.</p>
      <div class="row"><button class="btn acc grow" id="doPlace">Làm bài kiểm tra</button><button class="btn ghost" id="skipPlace">Bỏ qua</button></div></div>`);
    app.append(pc);
    $('#doPlace').onclick = () => go('test', { placement: true });
    $('#skipPlace').onclick = () => { store.set('placement', { skipped: true }); render('home'); };
  }

  if (cd <= DAYS) {
    const plan = lessonPlan(cd);
    const done = plan.filter(t => taskDone(cd, t.id)).length;
    const mins = plan.reduce((a, t) => a + t.min, 0);
    const card = h(`<div class="card"><div class="row between"><h3 style="margin:0">${PHASES[weekOf(cd) - 1][1]}</h3><span class="pill">${done}/${plan.length}</span></div>
      <p class="sub" style="margin:4px 0 10px">Khoảng ${Math.round(mins / 60 * 10) / 10} giờ · làm lần lượt từ trên xuống</p>
      <div class="tasks"></div></div>`);
    const list = $('.tasks', card);
    let nextFound = false;
    plan.forEach(t => {
      const ok = taskDone(cd, t.id); const isNext = !ok && !nextFound; if (isNext) nextFound = true;
      const row = h(`<button class="task ${ok ? 'ok' : ''} ${isNext ? 'next' : ''}"><span class="ti">${ok ? '✓' : t.icon}</span><span class="tt">${t.title}<small>${t.min} phút</small></span><span class="ta">${ok ? 'Xong' : isNext ? 'Bắt đầu' : '›'}</span></button>`);
      row.onclick = () => go('task', { d: cd, id: t.id });
      list.append(row);
    });
    app.append(card);
    const nextT = plan.find(t => !taskDone(cd, t.id));
    if (nextT) { const cta = h(`<div class="cta"><button class="btn pri big-btn">▶ ${done ? 'Học tiếp' : 'Học hôm nay'}: ${nextT.title}</button></div>`); $('.btn', cta).onclick = () => go('task', { d: cd, id: nextT.id }); app.append(cta); }
  } else {
    app.append(h(`<div class="card"><h3>Bạn đã hoàn thành 42 bài 🎉</h3><p class="sub">Mỗi ngày trước khi thi: ôn từ (tab Luyện thêm → Từ vựng), 1 bài thi thử, chữa lỗi sai.</p></div>`));
  }
  if (finishedToday() >= 1 && cd <= DAYS && pace.per > 1) app.append(h(`<p class="sub center">Bạn đã xong ${finishedToday()} bài hôm nay. Theo nhịp thi, nên học thêm bài ${cd}.</p>`));

  const hist = store.get('tests', []);
  app.append(h(`<div class="stats">
    <div class="stat"><b>${learnedCount()}</b><small>từ đã nhớ</small></div>
    <div class="stat"><b>${dueWords().length}</b><small>từ cần ôn</small></div>
    <div class="stat"><b>${hist[0] ? hist[0].total : '—'}</b><small>thi thử gần nhất</small></div></div>`));
  if (placed && placed.total) app.append(h(`<p class="sub center">Điểm đầu vào: <b>${placed.total}</b> · Mục tiêu: <b>${aim}</b></p>`));
};

/* ---------- TASK runner ---------- */
VIEWS.task = app => {
  const { d, id } = ctx; if (!d) return go('home');
  const task = lessonPlan(d).find(t => t.id === id); if (!task) return go('home');
  const back = ['home', 'Bài ' + d];
  const finish = (msg) => {
    markTask(d, id);
    const plan = lessonPlan(d); const nx = plan.find(t => !taskDone(d, t.id));
    app.innerHTML = '';
    app.append(h(`<div class="done-screen"><div class="done-ic">✓</div><h2>${task.title}</h2><p class="sub">${msg || 'Hoàn thành!'}</p></div>`));
    const r = h(`<div class="cta"></div>`);
    if (nx) { const b = h(`<button class="btn pri big-btn">Tiếp: ${nx.title} →</button>`); b.onclick = () => go('task', { d, id: nx.id }); r.append(b); }
    else { const b = h(`<button class="btn pri big-btn">🎉 Xong bài ${d} — về trang chính</button>`); b.onclick = () => go('home'); r.append(b); }
    const hb = h('<button class="btn ghost big-btn">Về danh sách bài</button>'); hb.onclick = () => go('home'); r.append(hb);
    app.append(r);
  };
  if (task.type === 'grammar') {
    header(app, task.title, 'Đọc kĩ bảng và ví dụ. Bài Part 5 tiếp theo sẽ luyện đúng chủ đề này.', back);
    const g = GRAMMAR[task.g];
    app.append(h(`<div class="card gram-body"><p class="hint">${g.k}</p>${g.h}</div>`));
    const c = h('<div class="cta"><button class="btn pri big-btn">Đã đọc xong ✓</button></div>'); $('.btn', c).onclick = () => finish('Giờ làm Part 5 cùng chủ đề để nhớ lâu.'); app.append(c);
    return;
  }
  if (task.type === 'test') { go('test', { lesson: { d, id } }); return; }
  if (task.type === 'learn') return runLearn(app, d, task, back, finish);
  let keys, title = task.title, sub = '';
  if (task.type === 'review') {
    keys = shuffle(dueWords().map(WKEY)).slice(0, 40).map(k => 'vq:' + k);
    if (!keys.length) { header(app, 'Ôn từ cũ', '', back); app.append(h('<div class="card center"><p>Hôm nay chưa có từ nào đến hạn ôn 👍</p></div>')); const c = h('<div class="cta"><button class="btn pri big-btn">Tiếp tục →</button></div>'); $('.btn', c).onclick = () => finish('Không có từ cần ôn hôm nay.'); app.append(c); return; }
    sub = 'Từ đến lịch ôn. Trả lời đúng → lần ôn sau giãn ra; sai → ôn lại ngày mai.';
  } else if (task.type === 'fix') {
    const w = store.get('wrong2', []); const set = [];
    w.forEach(k => { const [p, a] = k.split(':'); const sk = p + ':' + a; if (!set.includes(sk)) set.push(sk); });
    keys = set.slice(0, 8);
    if (!keys.length) { header(app, 'Chữa lỗi sai', '', back); app.append(h('<div class="card center"><p>Sổ lỗi đang trống. Tuyệt vời! 🎉</p></div>')); const c = h('<div class="cta"><button class="btn pri big-btn">Tiếp tục →</button></div>'); $('.btn', c).onclick = () => finish(); app.append(c); return; }
    sub = 'Làm lại các câu từng sai. Làm đúng sẽ tự biến khỏi sổ lỗi.';
  } else {
    keys = buildItems(d, task);
    sub = { p5: 'Nhìn 4 đáp án trước: cùng gốc từ → câu từ loại, chỉ cần nhìn quanh chỗ trống.', p2: 'Nghe câu hỏi + 3 đáp án. Loại 2 đáp án sai là ra đáp án đúng.', p34: 'Đọc lướt câu hỏi trước khi nghe. Cố gắng chỉ nghe 1 lần.', p6: 'Đọc cả đoạn. Dạng chèn câu: đọc câu trước và sau chỗ trống.', p7: 'Đọc câu hỏi trước rồi mới tìm trong bài.', dict: 'Nghe bao nhiêu lần cũng được. Gõ đủ từng từ.' }[task.type];
  }
  runItems(app, title, sub, back, keys, (c, t) => finish(`Kết quả: ${c}/${t} đúng${t ? ' (' + Math.round(c / t * 100) + '%)' : ''}.`), ['p2', 'p34', 'dict'].includes(task.type) || keys.some(k => /^(p2|p3|p4|d|vq):/.test(k)));
};
function runItems(app, title, sub, back, keys, onFinish, audio) {
  header(app, title, sub, back);
  const bar = h(`<div class="progress"><div class="bar"><i></i></div><span></span></div>`); app.append(bar);
  const stage = h('<div class="card stage"></div>'); app.append(stage);
  const cta = h('<div class="cta"><button class="btn pri big-btn" disabled>Trả lời để tiếp tục</button></div>'); app.append(cta);
  if (audio) app.append(audioBar());
  let i = 0, c = 0, t = 0;
  const btn = $('.btn', cta);
  function step() {
    stopSpeak();
    $('i', bar).style.width = (i / keys.length * 100) + '%'; $('span', bar).textContent = (i + 1) + '/' + keys.length;
    stage.innerHTML = '';
    const [type, a] = keys[i].split(/:(.+)/);
    const el = ITEM[type](type === 'vq' ? a : +a, (cc, tt) => {
      c += cc; t += tt; markSeen(keys[i], cc === tt);
      btn.disabled = false; btn.textContent = i + 1 < keys.length ? 'Tiếp →' : 'Hoàn thành ✓';
      if (type === 'p5' || type === 'p2' || type === 'vq') btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    stage.append(el); btn.disabled = true; btn.textContent = 'Trả lời để tiếp tục';
    el.onShow && el.onShow();
  }
  btn.onclick = () => { if (btn.disabled) return; i++; if (i >= keys.length) { stopSpeak(); onFinish(c, t); } else { step(); window.scrollTo(0, 0); } };
  step();
}
function runLearn(app, d, task, back, finish) {
  const keys = buildItems(d, task);
  const words = keys.map(k => WORDS.find(w => WKEY(w) === k)).filter(Boolean);
  if (!words.length) { finish('Đã học hết bộ từ!'); return; }
  header(app, task.title, 'Bước 1: xem từng thẻ, nghe và đọc ví dụ. Bước 2: kiểm tra nhanh.', back);
  const bar = h(`<div class="progress"><div class="bar"><i></i></div><span></span></div>`); app.append(bar);
  const flash = h(`<div class="flash"><div class="inner"><div class="face front"></div><div class="face back"></div></div></div>`); app.append(flash);
  const cta = h(`<div class="cta row2"><button class="btn spk">🔊 Nghe</button><button class="btn pri nx">Tiếp →</button></div>`); app.append(cta);
  app.append(audioBar());
  let i = 0;
  function show() {
    const w = words[i]; flash.classList.remove('flip');
    $('i', bar).style.width = (i / words.length * 50) + '%'; $('span', bar).textContent = 'Thẻ ' + (i + 1) + '/' + words.length;
    $('.front', flash).innerHTML = `<div class="t">${w.t} · ${esc(w.topic)}</div><div class="w">${esc(w.w)}</div><div class="m">${esc(w.m)}</div><div class="ex">"${esc(w.e)}"</div><div class="t tap">chạm để ẩn nghĩa · tự đọc to 2 lần</div>`;
    $('.back', flash).innerHTML = `<div class="w">${esc(w.w)}</div><div class="t">Nhớ nghĩa chưa? Chạm để xem lại</div>`;
    setTimeout(() => speak(w.w), 200);
  }
  flash.onclick = () => flash.classList.toggle('flip');
  $('.spk', cta).onclick = () => speak([words[i].w, words[i].e]);
  $('.nx', cta).onclick = () => {
    i++; if (i < words.length) return show();
    // bước 2: quiz, sai thì lặp lại đến khi đúng hết
    app.innerHTML = '';
    let queue = shuffle(words.map(WKEY)), round = 1, wrongs = [];
    const quizApp = h('<div></div>'); app.append(quizApp);
    const loop = () => {
      quizApp.innerHTML = '';
      runItems(quizApp, round === 1 ? 'Kiểm tra từ mới' : `Ôn lại ${queue.length} từ sai`, round === 1 ? 'Chọn nghĩa đúng. Từ nào sai sẽ được hỏi lại.' : 'Làm đến khi đúng hết nhé.', back, queue.map(k => 'vq:' + k), () => {
        const s = srs(); wrongs = queue.filter(k => s[k] && s[k].b === 0);
        if (wrongs.length && round < 4) { queue = shuffle(wrongs); round++; toast('Ôn lại ' + wrongs.length + ' từ sai'); loop(); window.scrollTo(0, 0); }
        else finish(`Đã học ${words.length} từ mới. Chúng sẽ tự xuất hiện lại ở phần "Ôn từ cũ" đúng lịch.`);
      }, true);
    };
    loop();
  };
  show();
}

/* ---------- ROADMAP ---------- */
VIEWS.roadmap = app => {
  header(app, 'Lộ trình 42 bài', 'Chỉ cần học theo thứ tự. Mỗi bài khoảng 1,5–2 giờ. Ngày có ⏱️ là ngày thi thử.');
  const cd = currentDay();
  PHASES.forEach(([w, t, desc]) => {
    const days = range(7).map(k => (w - 1) * 7 + k + 1);
    const card = h(`<div class="card"><h3>${t}</h3><p class="sub">${desc}</p><div class="days"></div></div>`);
    days.forEach(dd => {
      const done = dayDone(dd), cur = dd === cd, test = TEST_DAYS.includes(dd);
      const b = h(`<button class="day ${done ? 'done' : ''} ${cur ? 'cur' : ''} ${dd > cd ? 'lock' : ''}"><b>${done ? '✓' : dd}</b><small>${test ? '⏱️' : GRAMMAR_PLAN[dd] ? GRAMMAR_PLAN[dd][1] : dd > 14 ? 'Đề' : ''}</small></button>`);
      b.onclick = () => { if (dd > cd) { toast('Hoàn thành bài ' + cd + ' trước nhé'); return; } go('lessonDay', { d: dd }); };
      $('.days', card).append(b);
    });
    app.append(card);
  });
};
VIEWS.lessonDay = app => {
  const d = ctx.d || currentDay(); const plan = lessonPlan(d);
  header(app, 'Bài ' + d, PHASES[weekOf(d) - 1][1] + (dayDone(d) ? ' · đã hoàn thành ' + prog().finished[d] : ''), ['roadmap', 'Lộ trình']);
  const card = h('<div class="card tasks"></div>');
  plan.forEach(t => { const ok = taskDone(d, t.id); const row = h(`<button class="task ${ok ? 'ok' : ''}"><span class="ti">${ok ? '✓' : t.icon}</span><span class="tt">${t.title}<small>${t.min} phút</small></span><span class="ta">${ok ? 'Làm lại' : '›'}</span></button>`); row.onclick = () => go('task', { d, id: t.id }); card.append(row); });
  app.append(card);
};
TOP.lessonDay = 'roadmap';

/* ---------- LUYỆN THÊM ---------- */
function hub(app, title, sub, tiles) {
  header(app, title, sub);
  const g = h(`<div class="hub">${tiles.map(([v, e, t, s, m, c]) => `<button class="tile" data-v="${v}" data-c='${c ? JSON.stringify(c) : ''}'><span class="e">${e}</span><b>${t}</b><small>${s}</small>${m ? `<span class="meta">${m}</span>` : ''}</button>`).join('')}</div>`);
  $$('.tile', g).forEach(b => b.onclick = () => go(b.dataset.v, b.dataset.c ? JSON.parse(b.dataset.c) : {})); app.append(g);
}
VIEWS.practice = app => {
  hub(app, 'Luyện thêm', 'Chỉ dùng khi đã xong bài hôm nay và còn sức, hoặc muốn luyện riêng phần yếu.', [
    ['vocab', '🃏', 'Tra & ôn từ vựng', WORDS.length + ' từ, ' + startedCount() + ' từ đã bắt đầu học', learnedCount() + ' từ đã nhớ'],
    ['grammar', '📐', 'Ngữ pháp', GRAMMAR.length + ' chủ đề, xem lại bất cứ lúc nào', ''],
    ['free', '🧩', 'Part 5', P5.length + ' câu', 'Đúng ' + pct('p5'), { type: 'p5' }],
    ['free', '💬', 'Part 2', P2.length + ' câu', 'Đúng ' + pct('p2'), { type: 'p2' }],
    ['free', '🗣️', 'Part 3–4', (P3.length + P4.length) + ' bài', 'Đúng ' + pct('p34'), { type: 'p34' }],
    ['free', '📄', 'Part 6', P6.length + ' đoạn', 'Đúng ' + pct('p6'), { type: 'p6' }],
    ['free', '📰', 'Part 7', P7.length + ' bài', 'Đúng ' + pct('p7'), { type: 'p7' }],
    ['free', '✍️', 'Nghe chép', DICT.length + ' câu', store.get('dictDone', 0) + ' câu đã làm', { type: 'dict' }],
  ]);
  const weak = [['p5', 'Part 5'], ['p2', 'Part 2'], ['p34', 'Part 3–4'], ['p6', 'Part 6'], ['p7', 'Part 7']].map(([k, n]) => [k, n, pctNum(k)]).filter(x => x[2] != null).sort((a, b) => a[2] - b[2]);
  app.insertBefore(h(`<a class="card accent-card" href="/part5" style="display:block;text-decoration:none;color:inherit"><b>⚡ Part 5 cấp tốc (2 ngày)</b><p class="sub" style="margin:4px 0 0">Lộ trình riêng, lý thuyết gọn, luyện theo chủ đề, thi thử 30 câu / 11 phút.</p></a>`), $('.hub', app));
  if (weak.length) app.insertBefore(h(`<div class="card accent-card"><b>Phần yếu nhất của bạn: ${weak[0][1]} (${weak[0][2]}%)</b><p class="sub" style="margin:4px 0 0">Nếu luyện thêm, ưu tiên phần này.</p></div>`), $('.hub', app));
};
VIEWS.free = app => {
  const type = ctx.type || 'p5';
  const names = { p5: 'Part 5', p2: 'Part 2', p34: 'Part 3–4', p6: 'Part 6', p7: 'Part 7', dict: 'Nghe chép' };
  let keys;
  if (type === 'p5') keys = pickKeys('p5', range(P5.length), 10);
  else if (type === 'p2') keys = pickKeys('p2', range(P2.length), 10);
  else if (type === 'p34') keys = shuffle([...pickKeys('p3', range(P3.length), 2), ...pickKeys('p4', range(P4.length), 1)]);
  else if (type === 'p6') keys = pickKeys('p6', range(P6.length), 2);
  else if (type === 'p7') keys = pickKeys('p7', range(P7.length), 2);
  else keys = pickKeys('d', range(DICT.length), 5);
  runItems(app, names[type] + ' · luyện thêm', 'Câu chưa làm và câu từng sai được ưu tiên.', ['practice', 'Luyện thêm'], keys, (c, t) => {
    app.innerHTML = ''; app.append(h(`<div class="done-screen"><div class="done-ic">✓</div><h2>${c}/${t} đúng</h2><p class="sub">Luyện thêm 1 lượt nữa hay quay lại?</p></div>`));
    const r = h('<div class="cta"><button class="btn pri big-btn a">Thêm 1 lượt</button><button class="btn ghost big-btn b">Quay lại</button></div>');
    $('.a', r).onclick = () => go('free', { type }); $('.b', r).onclick = () => go('practice'); app.append(r);
  }, ['p2', 'p34', 'dict'].includes(type));
};
TOP.free = 'practice'; TOP.lessonDay = 'roadmap';
VIEWS.vocab = app => {
  header(app, 'Từ vựng', 'Tra cứu toàn bộ từ. Chạm 🔊 để nghe. ● = đã nhớ, ◐ = đang học.', ['practice', 'Luyện thêm']);
  const s = srs(); const due = dueWords();
  if (due.length) { const c = h(`<div class="card accent-card"><b>${due.length} từ đến hạn ôn</b><div class="row" style="margin-top:8px"><button class="btn acc grow">Ôn ngay</button></div></div>`); $('.btn', c).onclick = () => { app.innerHTML = ''; runItems(app, 'Ôn từ', '', ['vocab', 'Từ vựng'], shuffle(due.map(WKEY)).slice(0, 40).map(k => 'vq:' + k), (cc, t) => { toast(`${cc}/${t} đúng`); go('vocab'); }, true); }; app.append(c); }
  const search = h('<input type="search" placeholder="Tìm từ tiếng Anh hoặc tiếng Việt…" class="search">'); app.append(search);
  const topics = ['Tất cả', ...new Set(WORDS.map(w => w.topic))]; let topic = 'Tất cả';
  chips(app, topics, topic, t => { topic = t; draw(); });
  const list = h('<div class="card wlist"></div>'); app.append(list);
  function draw() {
    const q = search.value.trim().toLowerCase();
    const ws = WORDS.filter(w => (topic === 'Tất cả' || w.topic === topic) && (!q || w.w.toLowerCase().includes(q) || w.m.toLowerCase().includes(q))).slice(0, 200);
    list.innerHTML = ws.length ? ws.map(w => { const o = s[WKEY(w)]; const st = o ? (o.b >= 2 ? '●' : '◐') : '○'; return `<div class="wrow"><button class="ws" data-w="${esc(w.w)}">🔊</button><div><b>${esc(w.w)}</b> <small>${w.t}</small> <span class="st">${st}</span><div class="muted">${esc(w.m)}</div></div></div>`; }).join('') : '<div class="empty">Không tìm thấy.</div>';
    $$('.ws', list).forEach(b => b.onclick = () => speak(b.dataset.w));
  }
  search.oninput = draw; draw();
};
VIEWS.grammar = app => {
  header(app, 'Ngữ pháp trọng tâm', 'Chạm để mở từng chủ đề.', ['practice', 'Luyện thêm']);
  GRAMMAR.forEach(g => app.append(h(`<details class="gram"><summary><span><b>${g.t}</b><small>${g.k}</small></span></summary><div class="body gram-body">${g.h}</div></details>`)));
};

/* ---------- THI THỬ ---------- */
let testState = null;
function estScore(c, t) { if (!t) return 5; return Math.max(5, Math.min(495, Math.round(((c / t) * 490 + 5) / 5) * 5)); }
VIEWS.test = app => {
  if (ctx.lesson || ctx.placement) startTest(ctx);
  if (testState && testState.stage) return runTest(app);
  header(app, 'Thi thử mini', 'Rút gọn theo cấu trúc đề thật. Lộ trình đã có sẵn các buổi thi thử, mục này để làm thêm.');
  app.append(h(`<div class="card"><h3>Cấu trúc (~35 câu · ~35 phút)</h3>
    <div class="kv"><span>🎧 Part 2</span><span>8 câu</span></div><div class="kv"><span>🎧 Part 3</span><span>2 bài · 6 câu</span></div><div class="kv"><span>🎧 Part 4</span><span>1 bài · 3 câu</span></div>
    <div class="kv"><span>📖 Part 5</span><span>10 câu</span></div><div class="kv"><span>📖 Part 6</span><span>1 đoạn · 4 câu</span></div><div class="kv"><span>📖 Part 7</span><span>2 bài · ~6 câu</span></div>
    <p class="sub" style="margin:10px 0 0">Listening: mỗi bài nghe 1 lần. Reading: 18 phút.</p></div>`));
  const c = h('<div class="cta"><button class="btn acc big-btn">Bắt đầu làm bài</button></div>'); $('.btn', c).onclick = () => { startTest({}); render('test'); }; app.append(c);
  const hist = store.get('tests', []);
  app.append(h(`<div class="card"><h3>Lịch sử</h3>${hist.length ? hist.slice(0, 12).map(r => `<div class="kv"><span>${r.date}${r.tag ? ' · ' + r.tag : ''}</span><span>L ${r.l} · R ${r.r} · <b>${r.total}</b></span></div>`).join('') : '<div class="empty">Chưa có bài nào.</div>'}</div>`));
};
function startTest(c) {
  const pick = (prefix, n, idx) => pickKeys(prefix, idx, n).map(k => +k.split(':')[1]);
  testState = { stage: 'L', lesson: c.lesson, placement: c.placement,
    p2: pick('p2', 8, range(P2.length)), p3: pick('p3', 2, range(P3.length)), p4: pick('p4', 1, range(P4.length)), p5: pick('p5', 10, range(P5.length)), p6: pick('p6', 1, range(P6.length)),
    p7: [...pick('p7', 1, range(P7.length).filter(i => !P7[i].double)), ...pick('p7', 1, range(P7.length).filter(i => P7[i].double))] };
  ctx = {};
}
function runTest(app) {
  const T = testState; const qEls = [];
  const Q = (o, sec, part, key) => { const e = mcq({ ...o, deferred: true }); qEls.push({ e, sec, part, key, ans: e.ans }); return e; };
  if (T.stage === 'L') {
    header(app, (T.placement ? 'Kiểm tra đầu vào · ' : '') + 'Listening', 'Mỗi bài chỉ nghe được 1 lần. Chọn đáp án ngay khi nghe.');
    const c2 = h('<div class="card"><h3>Part 2</h3></div>'); app.append(c2);
    T.p2.forEach((idx, k) => {
      const [q, opts, ans, ex] = P2[idx];
      const qe = Q({ options: opts, ans, ex: `<i>${esc(q)}</i><br>` + ex, letters: 'ABC', remap: true, hideText: true }, 'L', 'p2', 'p2:' + idx);
      const sp = h(`<div class="row" style="margin-top:12px"><button class="btn sm acc">▶ Câu ${k + 1}</button></div>`);
      $('.btn', sp).onclick = e => { e.target.disabled = true; e.target.textContent = '✓ Đã nghe câu ' + (k + 1); speak([['M', q], ...qe.options.map((t, j) => ['W', 'ABC'[j] + '. ' + t])]); };
      c2.append(sp); c2.append(qe);
    });
    [['Part 3', T.p3, P3, 'p3'], ['Part 4', T.p4, P4, 'p4']].forEach(([name, ids, bank, pk]) => ids.forEach((idx, k) => {
      const s = bank[idx], parts = pk === 'p3' ? s.lines : [[s.speaker, s.text]];
      const c = h(`<div class="card"><h3>${name} · Bài ${k + 1}</h3><div class="row"><button class="btn sm acc">▶ Nghe</button></div></div>`);
      $('.btn', c).onclick = e => { e.target.disabled = true; e.target.textContent = '✓ Đã nghe'; speak(parts); };
      s.qs.forEach(([q, opts, ans, ex], qi) => c.append(Q({ prompt: esc(q), options: opts, ans, ex }, 'L', 'p34', `${pk}:${idx}:${qi}`)));
      app.append(c);
    }));
    const nx = h('<div class="cta"><button class="btn pri big-btn">Sang phần Reading →</button></div>');
    $('.btn', nx).onclick = () => { T.L = qEls.map(q => ({ ...q, picked: q.e.picked })); T.stage = 'R'; stopSpeak(); render('test'); };
    app.append(nx); app.append(audioBar());
  } else if (T.stage === 'R') {
    app.append(h('<div class="timer"><span>📖 Reading</span><span id="clock">18:00</span></div>'));
    const c5 = h('<div class="card"><h3>Part 5</h3></div>'); app.append(c5);
    T.p5.forEach((idx, k) => { const [, q, opts, ans, ex] = P5[idx]; c5.append(Q({ prompt: `${k + 1}. ` + esc(q).replace('___', '<span class="blank">&nbsp;</span>'), options: opts, ans, ex }, 'R', 'p5', 'p5:' + idx)); });
    T.p6.forEach(idx => { const p = P6[idx]; const c = h(`<div class="card"><h3>Part 6</h3><div class="passage">${esc(p.text).replace(/\[(\d)\]/g, '<span class="gap">$1</span>')}</div></div>`); p.qs.forEach(([opts, ans, ex], qi) => c.append(Q({ prompt: `Chỗ trống <span class="gap">${qi + 1}</span>`, options: opts, ans, ex }, 'R', 'p6', `p6:${idx}:${qi}`))); app.append(c); });
    T.p7.forEach(idx => { const p = P7[idx]; const c = h(`<div class="card"><h3>Part 7 · ${p.type}</h3><div class="passage">${esc(p.text)}</div></div>`); p.qs.forEach(([q, opts, ans, ex], qi) => c.append(Q({ prompt: `${qi + 1}. ${esc(q)}`, options: opts, ans, ex }, 'R', 'p7', `p7:${idx}:${qi}`))); app.append(c); });
    const nx = h('<div class="cta"><button class="btn acc big-btn">Nộp bài</button></div>'); app.append(nx);
    const finish = () => { clearInterval(T.timer); T.timer = null; T.R = qEls.map(q => ({ ...q, picked: q.e.picked })); T.stage = 'done'; render('test'); };
    $('.btn', nx).onclick = finish;
    let left = 18 * 60;
    T.timer = setInterval(() => { left--; const c = $('#clock'); if (!c) { clearInterval(T.timer); return; } c.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0'); if (left === 120) toast('Còn 2 phút!'); if (left <= 0) { toast('Hết giờ — tự động nộp bài'); finish(); } }, 1000);
  } else {
    const all = [...T.L, ...T.R];
    const cnt = sec => { const a = all.filter(q => q.sec === sec); return [a.filter(q => q.picked === q.ans).length, a.length]; };
    const [lc, lt] = cnt('L'), [rc, rt] = cnt('R'); const ls = estScore(lc, lt), rs = estScore(rc, rt);
    if (!T.saved) {
      T.saved = true; const hist = store.get('tests', []);
      hist.unshift({ date: todayKey(), l: ls, r: rs, total: ls + rs, tag: T.placement ? 'Đầu vào' : T.lesson ? 'Bài ' + T.lesson.d : '' }); store.set('tests', hist.slice(0, 40));
      all.forEach(q => { stat(q.part, q.picked === q.ans); logWrong(q.key, q.picked === q.ans); markSeen(q.key.split(':').slice(0, 2).join(':'), q.picked === q.ans); });
      if (T.placement) store.set('placement', { total: ls + rs, l: ls, r: rs, date: todayKey() });
      if (T.lesson) markTask(T.lesson.d, T.lesson.id);
      markActive();
    }
    const aim = store.get('aim', 550);
    header(app, T.placement ? 'Kết quả đầu vào' : 'Kết quả thi thử', 'Điểm quy đổi chỉ là ước lượng: đề mini ngắn và dễ hơn đề thật.');
    app.append(h(`<div class="card center"><div class="score-big">${ls + rs}</div><p class="sub" style="margin:6px 0 12px">Ước tính / 990 · Mục tiêu ${aim} ${ls + rs >= aim ? '✅' : '· còn ' + (aim - ls - rs) + ' điểm'}</p>
      <div class="stats"><div class="stat"><b>${ls}</b><small>Listening ${lc}/${lt}</small></div><div class="stat"><b>${rs}</b><small>Reading ${rc}/${rt}</small></div></div></div>`));
    const parts = [['p2', 'Part 2'], ['p34', 'Part 3–4'], ['p5', 'Part 5'], ['p6', 'Part 6'], ['p7', 'Part 7']];
    app.append(h(`<div class="card"><h3>Theo từng Part</h3>${parts.map(([k, n]) => { const a = all.filter(q => q.part === k); const c = a.filter(q => q.picked === q.ans).length; return a.length ? `<div class="kv"><span>${n}</span><span>${c}/${a.length}</span></div>` : ''; }).join('')}</div>`));
    const nx = h('<div class="cta"></div>');
    const b1 = h(`<button class="btn pri big-btn">${T.lesson ? 'Tiếp tục bài ' + T.lesson.d + ' →' : 'Về trang chính'}</button>`);
    b1.onclick = () => { const L = T.lesson; testState = null; if (L) { const nxT = lessonPlan(L.d).find(t => !taskDone(L.d, t.id)); nxT ? go('task', { d: L.d, id: nxT.id }) : go('home'); } else go('home'); };
    nx.append(b1); app.append(nx);
    const rv = h('<details class="card review-all"><summary><b>Xem lại đáp án & giải thích</b></summary></details>');
    all.forEach(q => { q.e.reveal(q.picked); rv.append(q.e); });
    app.append(rv);
  }
}

/* ---------- THÊM ---------- */
VIEWS.more = app => hub(app, 'Thêm', 'Sổ lỗi, mẹo làm bài, tài liệu và cài đặt.', [
  ['review', '📒', 'Sổ lỗi sai', 'Tất cả câu bạn làm sai, kèm giải thích', store.get('wrong2', []).length + ' câu'],
  ['tips', '💡', 'Mẹo & cấu trúc đề', 'Mẹo từng Part, phân bổ thời gian', ''],
  ['resources', '🔗', 'Tài liệu & đăng ký thi', 'Đề mẫu ETS, đề full miễn phí, IIG', ''],
  ['settings', '⚙️', 'Cài đặt & sao lưu', 'Giọng đọc, sao lưu tiến độ, làm lại từ đầu', ''],
]);
function lookup(key) {
  const [p, a, b] = key.split(':'); const i = +a, j = +b;
  try {
    if (p === 'p5') { const q = P5[i]; return { part: 'Part 5', q: esc(q[1]).replace('___', '<b class="okc">' + esc(q[2][q[3]]) + '</b>'), ex: q[4] }; }
    if (p === 'p2') { const q = P2[i]; return { part: 'Part 2', q: esc(q[0]) + ' → <b class="okc">' + esc(q[1][q[2]]) + '</b>', ex: q[3].replace(/(^|[\s,(>])([A-C])(?=[\s,)<.])/g, '$1') }; }
    if (p === 'p6') { const q = P6[i].qs[j]; return { part: 'Part 6', q: P6[i].title + ' · chỗ trống ' + (j + 1) + ' → <b class="okc">' + esc(q[0][q[1]]) + '</b>', ex: q[2] }; }
    if (['p7', 'p3', 'p4'].includes(p)) { const bank = { p7: P7, p3: P3, p4: P4 }[p]; const q = bank[i].qs[j]; return { part: { p7: 'Part 7', p3: 'Part 3', p4: 'Part 4' }[p], q: esc(q[0]) + ' → <b class="okc">' + esc(q[1][q[2]]) + '</b>', ex: q[3] }; }
  } catch (e) { }
  return null;
}
VIEWS.review = app => {
  header(app, 'Sổ lỗi sai', 'Lộ trình đã tự đưa các câu này vào phần "Chữa lỗi sai" mỗi ngày.', ['more', 'Thêm']);
  const w = store.get('wrong2', []); const groups = {};
  w.forEach(k => { const r = lookup(k); if (r) (groups[r.part] = groups[r.part] || []).push(r); });
  if (!w.length) app.append(h('<div class="card"><div class="empty">Chưa có câu sai nào.</div></div>'));
  Object.entries(groups).sort().forEach(([g, list]) => app.append(h(`<details class="gram"><summary><span><b>${g}</b><small>${list.length} câu</small></span></summary><div class="body">${list.map(r => `<div class="wr"><div>${r.q}</div><div class="muted small">${r.ex}</div></div>`).join('')}</div></details>`)));
};
VIEWS.tips = app => {
  header(app, 'Mẹo & cấu trúc đề', '', ['more', 'Thêm']);
  app.append(h(`<div class="card"><h3>Cấu trúc đề thật (200 câu · 120 phút)</h3>
    <div class="kv"><span><b>Listening · 45 phút</b></span><span></span></div>
    <div class="kv"><span>Part 1 · Mô tả tranh</span><span>6</span></div><div class="kv"><span>Part 2 · Hỏi đáp</span><span>25</span></div><div class="kv"><span>Part 3 · Hội thoại</span><span>39</span></div><div class="kv"><span>Part 4 · Bài nói</span><span>30</span></div>
    <div class="kv"><span><b>Reading · 75 phút</b></span><span></span></div>
    <div class="kv"><span>Part 5 · Điền câu</span><span>30 · ~10'</span></div><div class="kv"><span>Part 6 · Điền đoạn</span><span>16 · ~8'</span></div><div class="kv"><span>Part 7 · Đọc hiểu</span><span>54 · ~55'</span></div>
    <p class="sub" style="margin:8px 0 0">Thang điểm 10–990. Với 550 chỉ cần đúng khoảng 55–60% mỗi phần.</p></div>`));
  app.append(h(`<div class="card">${TIPS.map(([n, t, p]) => `<div class="tip"><div class="n">${n}</div><div><h4>${t}</h4><p>${p}</p></div></div>`).join('')}</div>`));
};
VIEWS.resources = app => {
  header(app, 'Tài liệu & đăng ký thi', 'Web này đã đủ để học hằng ngày. Các link dưới đây dùng cho tuần 5–6 (làm đề full) và đăng ký thi.', ['more', 'Thêm']);
  app.append(h(`<div class="card accent-card"><h3>⚠️ Đăng ký thi sớm</h3><p class="sub" style="margin:0">Muốn có chứng chỉ trong năm nay thì nên đăng ký ngay lịch thi cuối tháng 12 tại IIG, vì cuối năm thường hết chỗ. Hai lần thi phải cách nhau ít nhất 5 ngày làm việc. Lệ phí bài 2 kỹ năng khoảng 1,3–1,5 triệu đồng (sinh viên được ưu đãi), kiểm tra lại trên trang IIG.</p></div>`));
  RESOURCES.forEach(g => app.append(h(`<div class="card"><h3>${g.g}</h3>${g.items.map(([t, u, d]) => u ? `<a class="res" href="${u}" target="_blank" rel="noopener"><b>${esc(t)} ↗</b><small>${esc(d)}</small></a>` : `<div class="res"><b class="plain">${esc(t)}</b><small>${esc(d)}</small></div>`).join('')}</div>`)));
};
VIEWS.settings = app => {
  header(app, 'Cài đặt & sao lưu', '', ['more', 'Thêm']);
  const c1 = h('<div class="card"><h3>Giọng đọc</h3><p class="sub">Trên iPhone dùng Safari; Android dùng Chrome. Nếu không nghe được, kiểm tra nút gạt im lặng.</p></div>'); c1.append(audioBar()); app.append(c1);
  const t = h('<button class="btn">🔊 Thử giọng</button>'); t.onclick = () => speak([['M', 'Where is the conference room?'], ['W', 'It is on the second floor.']]); c1.append(t);
  const c2 = h(`<div class="card"><h3>Sao lưu tiến độ</h3><p class="sub">Tiến độ lưu trong trình duyệt này. Muốn chuyển sang máy khác: bấm "Sao chép mã", dán mã vào máy kia rồi bấm "Khôi phục".</p>
    <textarea rows="3" id="bk" placeholder="Dán mã sao lưu vào đây để khôi phục"></textarea>
    <div class="row" style="margin-top:8px"><button class="btn" id="cp">📋 Sao chép mã</button><button class="btn" id="rs">↩️ Khôi phục</button></div></div>`);
  app.append(c2);
  const KEYS = ['prog', 'srs', 'seen', 'stats', 'wrong2', 'tests', 'items', 'days', 'exam', 'aim', 'placement', 'dictDone', 'rate', 'voice'];
  $('#cp', c2).onclick = async () => { const data = {}; KEYS.forEach(k => data[k] = store.get(k, null)); const code = btoa(unescape(encodeURIComponent(JSON.stringify(data)))); $('#bk').value = code; try { await navigator.clipboard.writeText(code); toast('Đã sao chép mã'); } catch (e) { $('#bk').select(); toast('Hãy tự sao chép đoạn mã'); } };
  $('#rs', c2).onclick = () => { try { const data = JSON.parse(decodeURIComponent(escape(atob($('#bk').value.trim())))); KEYS.forEach(k => { if (data[k] != null) store.set(k, data[k]); }); toast('Đã khôi phục'); go('home'); } catch (e) { toast('Mã không hợp lệ'); } };
  const c3 = h('<div class="card"><h3>Làm lại từ đầu</h3><p class="sub">Xoá toàn bộ tiến độ trên máy này.</p><button class="btn danger" id="rst">Xoá tiến độ</button></div>'); app.append(c3);
  let armed = false; $('#rst', c3).onclick = e => { if (!armed) { armed = true; e.target.textContent = 'Bấm lần nữa để xác nhận'; return; } try { Object.keys(localStorage).filter(k => k.startsWith('toeic_')).forEach(k => localStorage.removeItem(k)); } catch (er) { } Object.keys(mem).forEach(k => delete mem[k]); toast('Đã xoá'); go('home'); };
};

/* ---------- migrate dữ liệu bản cũ ---------- */
(function migrate() {
  const old = store.get('vk', null); if (!old || store.get('srs', null)) return;
  const s = {}; Object.entries(old).forEach(([k, n]) => { const w = k.includes('|') ? k.split('|')[1] : k; if (n >= 1) s[w.toLowerCase()] = { b: Math.min(n, 3), due: todayKey() }; }); store.set('srs', s);
})();

/* ---------- init ---------- */
renderStreak();
render(location.hash.slice(1) || 'home');
