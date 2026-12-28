{
const $ = s => document.querySelector(s), KEY = 'ingliz-tili-v1';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
let S = { ans: {}, checked: {}, best: {}, q: '', unit: 'all', card: 0, back: false, cards: false };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} };
const canSpeak = 'speechSynthesis' in window;
if (!canSpeak) document.body.classList.add('mute');

const sayBtn = t => `<button type="button" class="say" data-say="${esc(t)}" aria-label="Tinglash: ${esc(t)}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 7h4l5-4v14l-5-4H2zM13 6q3 4 0 8l1.500 1.300q4.500-5.300 0-10.600z"/></svg></button>`;
function speak(t) {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices();
  u.lang = 'en-GB'; u.rate = .9;
  u.voice = v.find(x => /^en.GB/.test(x.lang)) || v.find(x => /^en/.test(x.lang)) || null;
  speechSynthesis.speak(u);
}

// Mashqlar
const tasksOf = k => k === 'test' ? FINAL : LESSONS.find(l => l.id == k).tasks;
const norm = s => String(s ?? '').toLowerCase().replace(/[’‘ʻ`]/g, "'").replace(/[.?!]+$/, '').replace(/\s+/g, ' ').trim();
const given = (q, v) => q.t === 'order' ? (v || []).map(i => q.w[i]).join(' ') : v;
const right = (q, v) => q.t === 'pick' ? v === q.a : [].concat(q.a).some(a => norm(a) === norm(given(q, v)));
const empty = (q, v) => q.t === 'pick' ? v == null : !norm(given(q, v));
const answer = q => q.t === 'pick' ? q.o[q.a] : [].concat(q.a)[0] + (q.end || '');

function taskHTML(k, q, i) {
  const v = (S.ans[k] || {})[i], done = S.checked[k], id = `q-${k}-${i}`, off = done ? 'disabled' : '';
  let body;
  if (q.t === 'pick') body = `<div class="opts">${q.o.map((o, n) => `<label><input type="radio" id="${id}-${n}" name="${id}" value="${n}" ${v === n ? 'checked' : ''} ${off}><span>${esc(o)}</span></label>`).join('')}</div>`;
  else if (q.t === 'gap') body = `<input type="text" class="gap" id="${id}" value="${esc(v || '')}" aria-label="Javob" placeholder="Javobni yozing" autocomplete="off" autocapitalize="off" spellcheck="false" ${off}>`;
  else {
    const used = v || [];
    body = `<div class="built" aria-label="Tuzilgan gap">${used.map(n => `<button type="button" class="tok" data-tok="${n}" ${off}>${esc(q.w[n])}</button>`).join('') || '<span>So‘zlarni tartib bilan bosing</span>'}</div>
    <div class="opts">${q.w.map((w, n) => used.includes(n) ? '' : `<button type="button" class="tok" data-tok="${n}" ${off}>${esc(w)}</button>`).join('')}</div>`;
  }
  const ok = right(q, v);
  const fb = done ? `<p class="fb ${ok ? '' : 'no'}"><b>${ok ? 'To‘g‘ri.' : 'To‘g‘ri javob: ' + esc(answer(q)) + (q.t === 'order' ? '' : '.')}</b> ${esc(q.why)}</p>` : '';
  return `<li data-i="${i}"><fieldset><legend>${i + 1}. ${esc(q.q)}</legend>${body}</fieldset>${fb}</li>`;
}
function setHTML(k) {
  const T = tasksOf(k), A = S.ans[k] || {}, done = S.checked[k];
  let foot = `<div class="row" style="margin-top:28px"><button type="button" class="btn" id="check">Javoblarni tekshirish</button><span id="warn" role="status"></span></div>`;
  if (done) {
    const n = T.filter((q, i) => right(q, A[i])).length;
    const weak = k === 'test' ? [...new Set(T.filter((q, i) => !right(q, A[i])).map(q => q.l))] : [];
    foot = `<div class="score" id="score" role="status" tabindex="-1"><strong>${n} / ${T.length}</strong>${n === T.length ? 'Hamma javob to‘g‘ri!' : k === 'test' ? 'Takrorlash kerak: ' + weak.map(l => `<a href="#dars-${l}">${l}-dars</a>`).join(', ') : 'Xatolarning izohi har bir savol ostida.'}</div>
    <div class="row" style="margin-top:18px"><button type="button" class="btn alt" id="again">Qayta ishlash</button>${k === 'test' ? '' : k < LESSONS.length ? `<a class="btn" href="#dars-${+k + 1}">Keyingi dars</a>` : '<a class="btn" href="#test">Yakuniy test</a>'}</div>`;
  }
  return `<ol class="tasks">${T.map((q, i) => taskHTML(k, q, i)).join('')}</ol>${foot}`;
}

// Sahifalar
const wordRow = w => `<li><div><b>${esc(w[0])}</b><em>${esc(w[1])}</em><em>${esc(w[2])}</em></div>${sayBtn(w[0].replace(/^to /, ''))}</li>`;
function lessonHTML(l) {
  const r = l.rule, h = r.head || ['', 'Darak', 'Inkor', 'Savol'];
  return `<section class="band head"><div class="in"><h1 tabindex="-1">${l.id}-dars. ${esc(l.title)}</h1><p>${esc(l.uz)}. Grammatika: ${esc(l.grammar)}</p><ul>${l.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul></div></section>
  <section class="band"><div class="in read"><div lang="en"><h2>${esc(l.text.title)}</h2>${l.text.lines.map(([who, t]) => `<div class="line">${sayBtn(t)}<p>${who ? `<b>${esc(who)}</b>` : ''}${esc(t)}</p></div>`).join('')}</div>
  <div><h2>Yangi so‘zlar</h2><ul class="words-list">${l.words.map(wordRow).join('')}</ul></div></div></section>
  <section class="band fill"><div class="in"><h2>${esc(l.grammar)}</h2><p style="margin-top:12px">${esc(r.intro)}</p><table class="stack"><thead><tr>${h.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${r.rows.map(x => `<tr><th scope="row">${esc(x[0])}</th>${x.slice(1).map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="tip">${esc(r.tip)}</p></div></section>
  <section class="band"><div class="in"><h2>Mashqlar</h2><div id="set" data-k="${l.id}">${setHTML(l.id)}</div></div></section>`;
}
const pool = () => LESSONS.filter(l => S.unit === 'all' || l.id == S.unit).flatMap(l => l.words);
function dictBody() {
  if (S.cards) {
    const P = pool(), n = S.card % P.length, w = P[n];
    return `<button type="button" class="card ${S.back ? 'back' : ''}" id="flip"><span>${esc(S.back ? w[1] : w[0])}</span><small>${S.back ? esc(w[2]) : 'Tarjimasini ko‘rish uchun bosing'}</small></button><div class="row"><button type="button" class="btn alt" id="prev">Oldingi</button><button type="button" class="btn" id="next">Keyingi</button>${sayBtn(w[0].replace(/^to /, ''))}<span>${n + 1} / ${P.length}</span></div>`;
  }
  const q = norm(S.q), P = pool().filter(w => !q || norm(w[0] + ' ' + w[1]).includes(q));
  return P.length ? `<ul class="words-list dict">${P.map(wordRow).join('')}</ul>` : '<p style="margin-top:20px">Bunday so‘z topilmadi. Boshqacha yozib ko‘ring yoki barcha darslarni tanlang.</p>';
}
const dictHTML = () => `<section class="band"><div class="in"><h1 tabindex="-1">Lug‘at</h1><div class="row" style="margin-top:20px"><input type="search" id="find" value="${esc(S.q)}" placeholder="So‘z qidirish" aria-label="So‘z qidirish" ${S.cards ? 'hidden' : ''}><select id="unit" aria-label="Dars"><option value="all">Barcha darslar</option>${LESSONS.map(l => `<option value="${l.id}" ${S.unit == l.id ? 'selected' : ''}>${l.id}-dars</option>`).join('')}</select><button type="button" class="btn alt" id="mode">${S.cards ? 'Ro‘yxatni ko‘rish' : 'Kartochkalar bilan yodlash'}</button></div><div id="dict">${dictBody()}</div></div></section>`;
const testHTML = () => `<section class="band head"><div class="in"><h1 tabindex="-1">Yakuniy test</h1><p>12 ta savol, vaqt cheklanmagan.</p></div></section><section class="band"><div class="in"><div id="set" data-k="test">${setHTML('test')}</div></div></section>`;

function home() {
  $('#stops').innerHTML = LESSONS.map(l => { const b = S.best[l.id]; return `<li class="${b != null ? 'ok' : ''}"><a href="#dars-${l.id}"><h3>${l.id}. ${esc(l.title)}</h3><small>${esc(l.uz)}</small><small>${esc(l.grammar)}</small>${b != null ? `<small class="mark">Eng yaxshi natija: ${b} / ${l.tasks.length}</small>` : ''}</a></li>` }).join('');
  const next = LESSONS.find(l => S.best[l.id] == null), any = Object.keys(S.best).length;
  $('#go').href = next ? '#dars-' + next.id : '#test';
  $('#go').textContent = next ? `${next.id}-dars${any ? 'ni davom ettirish' : 'ni boshlash'}` : 'Yakuniy testga o‘tish';
}
function route(first) {
  const h = location.hash.slice(1), m = h.match(/^dars-(\d+)$/), l = m && LESSONS.find(x => x.id == m[1]);
  const html = l ? lessonHTML(l) : h === 'lugat' ? dictHTML() : h === 'test' ? testHTML() : '';
  if (canSpeak) speechSynthesis.cancel();
  $('#home').hidden = !!html; $('#view').hidden = !html; $('#view').innerHTML = html;
  if (!html) home();
  document.querySelectorAll('nav a').forEach(a => { const on = a.hash === '#' + h || (l && a.hash === '#darslar'); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current') });
  if (first === true && !h) return;
  if (h === 'darslar') $('#route').scrollIntoView();
  else { scrollTo(0, 0); (html ? $('#view h1') : $('#home h1')).focus({ preventScroll: true }) }
}
const redraw = () => { const s = $('#set'); s.innerHTML = setHTML(s.dataset.k) };
const put = (k, i, v) => { (S.ans[k] ||= {})[i] = v; save() };

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const set = $('#set'), k = set?.dataset.k;
  if (b.dataset.say) speak(b.dataset.say);
  else if (b.dataset.tok) {
    const li = b.closest('li'), i = +li.dataset.i, n = +b.dataset.tok, cur = (S.ans[k] || {})[i] || [];
    put(k, i, cur.includes(n) ? cur.filter(x => x !== n) : [...cur, n]);
    li.outerHTML = taskHTML(k, tasksOf(k)[i], i);
    set.querySelector(`li[data-i="${i}"] .opts .tok, li[data-i="${i}"] .tok`)?.focus();
  }
  else if (b.id === 'check') {
    const T = tasksOf(k), A = S.ans[k] || {}, left = T.filter((q, i) => empty(q, A[i])).length;
    if (left && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Baribir tekshirish'; $('#warn').textContent = `${left} ta savolga javob berilmagan.`; return }
    S.checked[k] = true; S.best[k] = Math.max(S.best[k] || 0, T.filter((q, i) => right(q, A[i])).length);
    save(); redraw(); $('#score').focus();
  }
  else if (b.id === 'again') { delete S.ans[k]; delete S.checked[k]; save(); redraw(); set.scrollIntoView(); set.querySelector('input,button').focus({ preventScroll: true }) }
  else if (b.id === 'mode') { S.cards = !S.cards; S.card = 0; S.back = false; save(); $('#view').innerHTML = dictHTML(); $('#mode').focus() }
  else if (['flip', 'prev', 'next'].includes(b.id)) {
    const N = pool().length;
    if (b.id === 'flip') S.back = !S.back; else { S.back = false; S.card = (S.card + (b.id === 'next' ? 1 : N - 1)) % N }
    save(); $('#dict').innerHTML = dictBody(); $('#' + b.id).focus();
  }
});
document.addEventListener('input', e => {
  const t = e.target, li = t.closest('#set li');
  if (li) put($('#set').dataset.k, li.dataset.i, t.type === 'radio' ? +t.value : t.value);
  else if (t.id === 'find') { S.q = t.value; save(); $('#dict').innerHTML = dictBody() }
  else if (t.id === 'unit') { S.unit = t.value; S.card = 0; S.back = false; save(); $('#dict').innerHTML = dictBody() }
});
addEventListener('hashchange', route);
const start = d => {
  try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch {}
  if (d && d.ans) S = { ...S, ...d };
  route(true);
};
const hot = window.claude?.hot;
hot?.snapshot?.(() => S);
hot?.ready ? hot.ready(start) : start(hot?.data);
}
