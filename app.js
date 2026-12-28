{
const $ = s => document.querySelector(s), KEY = 'ingliz-tili-v1';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const blank = () => ({ ans: {}, checked: {}, best: {}, games: {}, q: '', unit: 'all', card: 0, back: false, cards: false });
let S = blank();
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
const best = k => S.best[k], total = k => tasksOf(k).length;
const wordRow = w => `<li><div><b lang="en">${esc(w[0])}</b><em>${esc(w[1])}</em><em lang="en">${esc(w[2])}</em></div>${sayBtn(w[0].replace(/^to /, ''))}</li>`;
const page = (crumb, title, lead, body) => `<section class="band fill" style="min-height:70vh"><div class="in"><p class="crumb"><a href="#bosh">Bosh sahifa</a> › ${crumb}</p><h1 tabindex="-1">${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}${body}</div></section>`;
const icon = d => `<span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></span>`;
const lessonTile = l => `<a class="tile c${(l.id - 1) % 5 + 1}" href="#dars-${l.id}"><span class="ico">${l.id}</span><h3 lang="en">${esc(l.title)}</h3><p>${esc(l.uz)}</p><ul>${l.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul><p>Grammatika: ${esc(l.grammar)}</p><p class="end"><span>${best(l.id) != null ? `Natija: ${best(l.id)} / ${total(l.id)}` : 'Hali ishlanmagan'}</span><b>Ochish</b></p></a>`;
const resRow = (k, name, href) => `<div class="res"><a href="${href}">${name}</a><div class="bar"><i style="width:${(best(k) || 0) / total(k) * 100}%"></i></div><span>${best(k) != null ? best(k) + ' / ' + total(k) : '–'}</span></div>`;
const results = () => LESSONS.map(l => resRow(l.id, `${l.id}. ${esc(l.title)}`, `#dars-${l.id}/mashqlar`)).join('') + resRow('test', 'Yakuniy test', '#test');
const allWords = LESSONS.flatMap(l => l.words), allTasks = LESSONS.reduce((n, l) => n + l.tasks.length, 0);

function lessonHTML(l) {
  const r = l.rule, h = r.head || ['', 'Darak', 'Inkor', 'Savol'];
  return page(`<a href="#darslar">Mavzular</a> › ${l.id}-dars`, `${l.id}-dars. ${esc(l.title)}`, `${esc(l.uz)}. Grammatika: ${esc(l.grammar)}`, `<ul class="goals">${l.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul>
  <div class="lay"><div>
  <section class="box" id="matn" lang="en"><h2>${esc(l.text.title)}</h2>${l.text.lines.map(([who, t]) => `<div class="line">${sayBtn(t)}<p>${who ? `<b>${esc(who)}</b>` : ''}${esc(t)}</p></div>`).join('')}</section>
  <section class="box" id="sozlar"><h2>Yangi so‘zlar</h2><ul class="words-list">${l.words.map(wordRow).join('')}</ul></section>
  <section class="box" id="grammatika"><h2>${esc(l.grammar)}</h2><p style="margin-top:12px">${esc(r.intro)}</p><table class="stack"><thead><tr>${h.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${r.rows.map(x => `<tr><th scope="row">${esc(x[0])}</th>${x.slice(1).map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="tip">${esc(r.tip)}</p></section>
  <section class="box" id="mashqlar"><h2>Mashqlar</h2><div id="set" data-k="${l.id}">${setHTML(l.id)}</div></section></div>
  <aside class="side"><nav class="box open" style="display:block" aria-label="Darslar"><h3>Darslar</h3>${LESSONS.map(x => `<a href="#dars-${x.id}" ${x === l ? 'aria-current="page"' : ''}><b>${x.id}</b>${esc(x.title)}</a>`).join('')}</nav>
  <div class="box"><h3>So‘zlarni mustahkamlash</h3><p style="margin:8px 0 14px">Shu dars so‘zlari bilan o‘ynang.</p><button type="button" class="btn alt" data-play="${l.id}">O‘yinlarni ochish</button></div></aside></div>`);
}
const catalog = () => page('Mavzular', `${LESSONS.length} ta mavzu`, 'Mavzuni tanlang: ichida suhbat yoki matn, yangi so‘zlar, grammatika va mashqlar bor.', `<div class="cards three">${LESSONS.map(lessonTile).join('')}</div>`);
const about = () => page('Fan haqida', 'Kurs nimani o‘rgatadi?', 'Kundalik vaziyatlarda sodda ingliz tilida gaplashish, qisqa matnni tushunish va gapni to‘g‘ri zamonda tuzish. Daraja hozircha A2 deb olingan.', `<div class="box" style="margin-top:26px"><h2>Mavzular yo‘l xaritasi</h2><table class="stack"><thead><tr><th>Mavzu</th><th>Nimani o‘rganasiz</th><th>Grammatika</th></tr></thead><tbody>${LESSONS.map(l => `<tr><th scope="row"><a href="#dars-${l.id}">${l.id}. ${esc(l.title)}</a></th><td>${l.goals.map(esc).join('. ')}.</td><td>${esc(l.grammar)}</td></tr>`).join('')}</tbody></table></div>`);
const materials = () => {
  const M = [['c1', 'Suhbat va matnlar', `${LESSONS.length} ta, har birini tinglash mumkin.`, '#darslar', 'M4 5h16v11H9l-5 4z'], ['c2', 'Lug‘at', `${allWords.length} ta so‘z, misol gaplari bilan.`, '#lugat', 'M4 5q4-2 8 1 4-3 8-1v13q-4-2-8 1-4-3-8-1zM12 6v13'], ['c5', 'Gap tuzgich', 'Besh zamonni yonma-yon solishtiring.', '#gap', 'M4 7h10M4 12h16M4 17h7']];
  const link = (l, a, t) => `<td><a href="#dars-${l.id}/${a}">${t}</a></td>`;
  return page('Materiallar', 'O‘quv materiallari', 'Hamma matn, so‘z va qoidalar mavzular bo‘yicha tartiblangan.', `<div class="cards three">${M.map(([c, t, d, h, p]) => `<a class="tile ${c}" href="${h}">${icon(p)}<h3>${t}</h3><p>${d}</p></a>`).join('')}</div>
  <div class="box" style="margin-top:20px"><h2>Mavzular bo‘yicha</h2><table class="stack"><thead><tr><th>Mavzu</th><th>Matn</th><th>So‘zlar</th><th>Grammatika</th><th>Mashqlar</th></tr></thead><tbody>${LESSONS.map(l => `<tr><th scope="row">${l.id}. ${esc(l.title)}</th>${link(l, 'matn', 'Matnni o‘qish')}${link(l, 'sozlar', l.words.length + ' ta so‘z')}${link(l, 'grammatika', esc(l.grammar))}${link(l, 'mashqlar', l.tasks.length + ' ta mashq')}</tr>`).join('')}</tbody></table></div>`);
};
const tests = () => page('Testlar', 'Testlar', 'Butun kursni tekshiring yoki bitta mavzu bo‘yicha mashq qiling.', `<div class="cards three" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))"><a class="tile c4" href="#test"><h2>Yakuniy test</h2><p>Har bir darsdan ikkitadan, jami ${FINAL.length} ta savol. Vaqt cheklanmagan.</p><p class="end"><span>${best('test') != null ? `Eng yaxshi natija: ${best('test')} / ${FINAL.length}` : 'Hali ishlanmagan'}</span><b>Boshlash</b></p></a>
  <div class="tile c1"><h2>Mavzu testi</h2><p>Har bir mavzuda 7 ta mashq bor.</p><div class="row"><select id="pickTest" aria-label="Mavzu">${LESSONS.map(l => `<option value="${l.id}">${l.id}. ${esc(l.title)}</option>`).join('')}</select><button type="button" class="btn" id="openTest">Boshlash</button></div></div></div><div class="box" style="margin-top:20px"><h2 style="margin-bottom:14px">Natijalaringiz</h2>${results()}</div>`);
const testHTML = () => page('<a href="#testlar">Testlar</a> › Yakuniy test', 'Yakuniy test', `${FINAL.length} ta savol, vaqt cheklanmagan.`, `<div class="box" style="margin-top:26px"><div id="set" data-k="test">${setHTML('test')}</div></div>`);

const pool = () => LESSONS.filter(l => S.unit === 'all' || l.id == S.unit).flatMap(l => l.words);
const unitSelect = id => `<select id="${id}" aria-label="Dars"><option value="all">Barcha darslar</option>${LESSONS.map(l => `<option value="${l.id}" ${S.unit == l.id ? 'selected' : ''}>${l.id}-dars</option>`).join('')}</select>`;
function dictBody() {
  if (S.cards) {
    const P = pool(), n = S.card % P.length, w = P[n];
    return `<button type="button" class="card ${S.back ? 'back' : ''}" id="flip"><span>${esc(S.back ? w[1] : w[0])}</span><small>${S.back ? esc(w[2]) : 'Tarjimasini ko‘rish uchun bosing'}</small></button><div class="row"><button type="button" class="btn alt" id="prev">Oldingi</button><button type="button" class="btn" id="next">Keyingi</button>${sayBtn(w[0].replace(/^to /, ''))}<span>${n + 1} / ${P.length}</span></div>`;
  }
  const q = norm(S.q), P = pool().filter(w => !q || norm(w[0] + ' ' + w[1]).includes(q));
  return P.length ? `<ul class="words-list dict">${P.map(wordRow).join('')}</ul>` : '<p style="margin-top:20px">Bunday so‘z topilmadi. Boshqacha yozib ko‘ring yoki barcha darslarni tanlang.</p>';
}
const dictHTML = () => page('<a href="#materiallar">Materiallar</a> › Lug‘at', 'Lug‘at', '', `<div class="row tools"><input type="search" id="find" value="${esc(S.q)}" placeholder="So‘z qidirish" aria-label="So‘z qidirish" ${S.cards ? 'hidden' : ''}>${unitSelect('unit')}<button type="button" class="btn alt" id="mode">${S.cards ? 'Ro‘yxatni ko‘rish' : 'Kartochkalar bilan yodlash'}</button></div><div class="box" style="margin-top:20px" id="dict">${dictBody()}</div>`);

// O'yinlar
let stopGame = null;
const record = g => S.games[g.id] != null ? `Rekord: ${S.games[g.id]} ${g.unit}` : g.team ? 'O‘qituvchi boshqaradi' : 'Hali o‘ynalmagan';
const gamesHTML = () => page('O‘yinlar', 'O‘yinlar', 'So‘zlarni o‘ynab takrorlang. Avval qaysi dars so‘zlari kerakligini tanlang.', `<div class="row tools">${unitSelect('gameUnit')}</div><div class="cards three" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))">${GAMES.map(g => `<a class="tile ${g.c}" href="#oyin-${g.id}"><h2>${g.title}</h2><p>${g.text}</p><p class="end"><span>${record(g)}</span><b>O‘ynash</b></p></a>`).join('')}</div>`);
const gameHTML = g => page('<a href="#oyinlar">O‘yinlar</a> › ' + g.title, g.title, `${g.text} So‘zlar: ${S.unit === 'all' ? 'barcha darslar' : S.unit + '-dars'}.`, '<div class="box" style="margin-top:26px" id="game"></div>');
function play(g) {
  stopGame?.();
  const el = $('#game');
  stopGame = g.start(el, pool(), allWords, (n, note) => {
    const old = S.games[g.id], top = old == null || (g.low ? n < old : n > old);
    if (top) { S.games[g.id] = n; save() }
    el.onclick = null;
    el.innerHTML = `<div role="status" tabindex="-1" id="over"><p class="big">${n} ${g.unit}</p><p>${note} ${top ? 'Bu sizning eng yaxshi natijangiz.' : `Rekordingiz: ${S.games[g.id]} ${g.unit}.`}</p></div><div class="row" style="margin-top:20px"><button type="button" class="btn" id="replay">Yana o‘ynash</button><a class="btn alt" href="#oyinlar">Boshqa o‘yin</a></div>`;
    $('#over').focus();
  }, esc);
}

// Gap tuzgich
const G = { s: 2, v: 1, t: 0, f: 0 };
const maker = () => {
  const set = (k, name, list) => `<div role="group" aria-label="${name}"><b>${name}</b><div class="opts">${list.map((x, i) => `<button type="button" class="tok" data-g="${k}" data-n="${i}" aria-pressed="${G[k] === i}">${x}</button>`).join('')}</div></div>`, text = sentence(G);
  return `<div class="make"><output><b lang="en">${text}</b>${TENSES[G.t][2]}</output>${set('s', 'Ega', SUBJ)}${set('v', 'Fe’l', VERBS.map(x => x[0]))}${set('t', 'Zamon', TENSES.map(x => x[0]))}${set('f', 'Gap turi', FORMS)}</div>`;
};
const makerHTML = () => page('Gap tuzgich', 'Gap tuzgich', 'Ega, fe’l, zamon va gap turini tanlang.', `<div class="box" style="margin-top:26px" id="maker">${maker()}</div>`);

// Natijalar
const summary = () => ['Ingliz tili darslari, natijalar:', ...LESSONS.map(l => `${l.id}-dars: ${best(l.id) != null ? best(l.id) + ' / ' + total(l.id) : 'ishlanmagan'}`), `Yakuniy test: ${best('test') != null ? best('test') + ' / ' + FINAL.length : 'ishlanmagan'}`].join('\n');
const cabinet = () => page('Natijalarim', 'Natijalarim', `${LESSONS.length} darsdan ${LESSONS.filter(l => best(l.id) != null).length} tasi ishlangan. Natijalar faqat shu qurilmadagi brauzerda saqlanadi.`, `<div class="lay"><div class="box"><h2 style="margin-bottom:14px">Darslar va test</h2>${results()}<div class="row" style="margin-top:20px"><button type="button" class="btn" id="copy">Natijani nusxalash</button><span id="copied" role="status">Nusxani o‘qituvchingizga xabar qilib yuborishingiz mumkin.</span></div></div>
  <div class="side"><div class="box"><h3>O‘yin rekordlari</h3>${GAMES.filter(g => !g.team).map(g => `<a href="#oyin-${g.id}"><span>${g.title}: ${S.games[g.id] != null ? S.games[g.id] + ' ' + g.unit : 'hali yo‘q'}</span></a>`).join('')}</div><div class="box"><h3>Ma’lumotlar</h3><p class="row" style="margin-top:12px"><button type="button" class="btn alt" id="wipe">Hammasini o‘chirish</button></p></div></div></div>`);

function home() {
  $('#nums').innerHTML = [[LESSONS.length, 'mavzu'], [allWords.length, 'so‘z'], [allTasks + FINAL.length, 'savol va mashq'], [GAMES.length, 'o‘yin']].map(([n, t]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join('');
  $('#parts').innerHTML = [['c1', '#darslar', 'Mavzular', 'Suhbat, grammatika va so‘zlar', 'M4 5q4-2 8 1 4-3 8-1v13q-4-2-8 1-4-3-8-1zM12 6v13'], ['c2', '#materiallar', 'Materiallar', 'Matnlar, qoidalar va lug‘at', 'M5 4v16M10 4v16M15 4l4 16'], ['c3', '#testlar', 'Testlar', 'Bilimingizni tekshiring', 'M6 4h12v16H6zM9 12l2 2 4-5'], ['c4', '#oyinlar', 'O‘yinlar', 'So‘zlarni o‘ynab yodlang', 'M8 8h8q5 0 5 9-3 2-5-2H8q-2 4-5 2 0-9 5-9zM8 10v4M6 12h4M16 12h.1'], ['c5', '#gap', 'Gap tuzgich', 'Zamonlarni solishtiring', 'M4 7h10M4 12h16M4 17h7']].map(([c, h, t, d, p]) => `<a class="tile ${c}" href="${h}">${icon(p)}<h3>${t}</h3><p>${d}</p></a>`).join('');
  $('#stops').innerHTML = LESSONS.map(lessonTile).join('');
  $('#mini').innerHTML = `<div class="make">${maker().match(/<output>.*?<\/output>/s)[0]}<div class="opts">${TENSES.map((x, i) => `<button type="button" class="tok" data-g="t" data-n="${i}" aria-pressed="${G.t === i}">${x[0]}</button>`).join('')}</div></div>`;
  const next = LESSONS.find(l => best(l.id) == null), any = Object.keys(S.best).length;
  $('#go').href = next ? '#dars-' + next.id : '#test';
  $('#go').textContent = next ? `${next.id}-dars${any ? 'ni davom ettirish' : 'ni boshlash'}` : 'Yakuniy testga o‘tish';
}
const PAGES = { fan: about, darslar: catalog, materiallar: materials, lugat: dictHTML, testlar: tests, test: testHTML, oyinlar: gamesHTML, gap: makerHTML, natijalar: cabinet };
const SECTION = { lugat: 'materiallar', test: 'testlar' };
function route(first) {
  const h = location.hash.slice(1), m = h.match(/^dars-(\d+)(?:\/(\w+))?$/), l = m && LESSONS.find(x => x.id == m[1]), g = GAMES.find(x => 'oyin-' + x.id === h);
  if (canSpeak) speechSynthesis.cancel();
  stopGame?.(); stopGame = null;
  const html = l ? lessonHTML(l) : g ? gameHTML(g) : Object.hasOwn(PAGES, h) ? PAGES[h]() : '';
  $('#home').hidden = !!html; $('#view').hidden = !html; $('#view').innerHTML = html;
  if (!html) home();
  if (g) play(g);
  const on = l ? 'darslar' : g ? 'oyinlar' : SECTION[h] || h;
  document.querySelectorAll('#nav a').forEach(a => a.hash === '#' + on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('#nav').classList.remove('open'); $('#menu').setAttribute('aria-expanded', 'false');
  if (first === true && !h) return;
  const part = l && m[2] && document.getElementById(m[2]);
  if (part) return part.scrollIntoView();
  scrollTo(0, 0); (html ? $('#view h1') : $('#home h1')).focus({ preventScroll: true });
}
const redraw = () => { const s = $('#set'); s.innerHTML = setHTML(s.dataset.k) };
const put = (k, i, v) => { (S.ans[k] ||= {})[i] = v; save() };

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const set = $('#set'), k = set?.dataset.k;
  if (b.dataset.say) speak(b.dataset.say);
  else if (b.id === 'menu') b.setAttribute('aria-expanded', $('#nav').classList.toggle('open'));
  else if (b.dataset.g) {
    G[b.dataset.g] = +b.dataset.n; const box = b.closest('#maker') ? $('#maker') : null;
    if (box) box.innerHTML = maker(); else home();
    (box || $('#mini')).querySelector(`[data-g="${b.dataset.g}"][data-n="${b.dataset.n}"]`).focus({ preventScroll: true });
  }
  else if (b.dataset.play) { S.unit = b.dataset.play; save(); location.hash = 'oyinlar' }
  else if (b.id === 'replay') play(GAMES.find(x => 'oyin-' + x.id === location.hash.slice(1)));
  else if (b.id === 'openTest') location.hash = `dars-${$('#pickTest').value}/mashqlar`;
  else if (b.id === 'copy') (navigator.clipboard ? navigator.clipboard.writeText(summary()) : Promise.reject()).then(() => $('#copied').textContent = 'Nusxalandi. Endi uni xabarga joylang.', () => { $('#copied').innerHTML = `<span style="white-space:pre-line">${esc(summary())}</span>` });
  else if (b.id === 'wipe') {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Ha, natijalarni o‘chirish'; return }
    S = blank(); save(); route();
  }
  else if (b.dataset.tok && set?.contains(b)) {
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
  else if (t.id === 'unit' || t.id === 'gameUnit') { S.unit = t.value; S.card = 0; S.back = false; save(); if (t.id === 'unit') $('#dict').innerHTML = dictBody() }
});
addEventListener('hashchange', route);
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch {}
route(true);
}
