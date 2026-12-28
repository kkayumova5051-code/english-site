// O'yinlar. Har bir o'yin start(el, words, all, done, esc) ko'rinishida ishlaydi va to'xtatish funksiyasini qaytaradi.
// words: tanlangan darslar so'zlari, all: barcha so'zlar, done(natija): o'yin tugaganda chaqiriladi.
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const GAMES = [
{ id: 'juft', c: 'c1', title: 'So‘z juftlash', text: 'Inglizcha so‘zni o‘zbekcha tarjimasi bilan juftlang. Oltita juftni iloji boricha tez toping.', unit: 'soniya', low: true,
  start(el, words, all, done, esc) {
    const P = shuffle(words).slice(0, 6), t0 = Date.now(); let pick = null, left = P.length, miss = 0;
    const col = (k, a) => `<div>${a.map(w => `<button type="button" class="tok" data-k="${k}" data-n="${P.indexOf(w)}" aria-pressed="false">${esc(w[k])}</button>`).join('')}</div>`;
    el.innerHTML = `<div class="pairs">${col(0, shuffle(P))}${col(1, shuffle(P))}</div><p class="fb" role="status">Avval bir so‘zni, keyin uning juftini bosing.</p>`;
    const msg = el.querySelector('.fb');
    el.onclick = e => {
      const b = e.target.closest('.tok'); if (!b || b.disabled) return;
      if (!pick || pick.dataset.k === b.dataset.k) { pick?.setAttribute('aria-pressed', 'false'); pick = pick === b ? null : b; pick?.setAttribute('aria-pressed', 'true'); return }
      if (pick.dataset.n === b.dataset.n) { for (const x of [pick, b]) { x.classList.add('good'); x.disabled = true } left--; msg.textContent = `To‘g‘ri. Yana ${left} ta juft qoldi.` }
      else { miss++; msg.textContent = 'Bu juft mos emas, yana urinib ko‘ring.' }
      pick.setAttribute('aria-pressed', 'false'); pick = null;
      if (!left) done(Math.max(1, Math.round((Date.now() - t0) / 1000)), `Xatolar: ${miss} ta.`);
    };
    return () => {};
  } },
{ id: 'tez', c: 'c4', title: 'Bir daqiqa', text: '60 soniya ichida iloji boricha ko‘p so‘zning tarjimasini toping.', unit: 'ta to‘g‘ri',
  start(el, words, all, done, esc) {
    let end = Date.now() + 60000, n = 0, bad = 0, wait = 0, w, deck = [];
    const ask = () => {
      if (!deck.length) deck = shuffle(words);
      w = deck.pop();
      const o = shuffle([w[1], ...shuffle([...new Set(all.map(x => x[1]))].filter(x => x !== w[1])).slice(0, 3)]);
      el.querySelector('.q').innerHTML = `<p class="big" lang="en">${esc(w[0])}</p><div class="opts">${o.map(x => `<button type="button" class="tok" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
    };
    el.innerHTML = '<p class="row"><b class="time"></b><span class="pts">0 ta to‘g‘ri</span></p><div class="q"></div>'; ask();
    const tick = () => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); el.querySelector('.time').textContent = s + ' soniya'; if (!s) { stop(); done(n, `Xatolar: ${bad} ta.`) } };
    const id = setInterval(tick, 250), stop = () => { clearInterval(id); clearTimeout(wait); el.onclick = null };
    el.onclick = e => {
      const b = e.target.closest('.tok'); if (!b || b.disabled) return;
      const ok = b.dataset.v === w[1]; ok ? n++ : bad++;
      el.querySelectorAll('.tok').forEach(x => { x.disabled = true; if (x.dataset.v === w[1]) x.classList.add('good') }); if (!ok) b.classList.add('bad');
      el.querySelector('.pts').textContent = n + ' ta to‘g‘ri'; wait = setTimeout(ask, ok ? 350 : 1100);
    };
    tick(); return stop;
  } },
{ id: 'harf', c: 'c5', title: 'Harflardan so‘z', text: 'O‘zbekcha ma’nosiga qarab, aralashgan harflardan inglizcha so‘zni yig‘ing.', unit: 'ta to‘g‘ri',
  start(el, words, all, done, esc) {
    const D = shuffle(words.map(w => [w[0].replace(/^to /, '').split(',')[0], w[1]]).filter(w => /^[a-z]{3,}$/.test(w[0]))).slice(0, 6);
    let i = 0, n = 0, L, used, over;
    const draw = () => {
      const [en, uz] = D[i], got = used.map(x => L[x]).join('');
      el.innerHTML = `<p>${i + 1} / ${D.length}</p><p class="big">${esc(uz)}</p><div class="built" aria-label="Yig‘ilgan so‘z">${used.map(x => `<button type="button" class="tok" data-x="${x}" ${over ? 'disabled' : ''}>${L[x]}</button>`).join('') || '<span>Harflarni tartib bilan bosing</span>'}</div>
      <div class="opts">${L.map((c, x) => used.includes(x) ? '' : `<button type="button" class="tok" data-x="${x}" ${over ? 'disabled' : ''}>${c}</button>`).join('')}</div>
      <p class="fb ${over && got !== en ? 'no' : ''}" role="status">${over ? `<b>${got === en ? 'To‘g‘ri.' : 'To‘g‘ri javob: ' + en + '.'}</b>` : ''}</p>
      <div class="row" style="margin-top:16px">${over ? `<button type="button" class="btn" data-go="next">${i + 1 < D.length ? 'Keyingi so‘z' : 'Natijani ko‘rish'}</button>` : '<button type="button" class="btn alt" data-go="skip">Javobni ko‘rsatish</button>'}</div>`;
    };
    const set = () => { const en = D[i][0]; do L = shuffle([...en]); while (L.join('') === en); used = []; over = false; draw() };
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.go === 'next') { if (++i < D.length) set(); else return done(n, `Jami ${D.length} ta so‘z.`) }
      else if (b.dataset.go === 'skip') { over = true; draw() }
      else { const x = +b.dataset.x; used = used.includes(x) ? used.filter(y => y !== x) : [...used, x]; if (used.length === L.length) { over = true; if (used.map(y => L[y]).join('') === D[i][0]) n++ } draw() }
      el.querySelector(over ? '[data-go]' : '.opts .tok')?.focus();
    };
    set(); return () => {};
  } },
{ id: 'jamoa', c: 'c3', title: 'Jamoalar bellashuvi', text: 'Dars uchun: so‘zni katta ekranda ko‘rsating, birinchi to‘g‘ri tarjima qilgan jamoaga ball bering.', unit: '', team: true,
  start(el, words, all, done, esc) {
    const T = [0, 0]; let deck = shuffle(words), open = false;
    const draw = () => {
      const w = deck[0];
      el.innerHTML = `<p class="big">${esc(w[1])}</p><p class="big" lang="en" style="min-height:1.2em;color:var(--tile)">${open ? esc(w[0]) : ''}</p>
      <div class="row"><button type="button" class="btn" data-a="open">${open ? 'Keyingi so‘z' : 'Javobni ko‘rsatish'}</button><button type="button" class="btn alt" data-a="add" ${T.length > 3 ? 'disabled' : ''}>Jamoa qo‘shish</button></div>
      <div class="teams">${T.map((p, i) => `<div><h3>${i + 1}-jamoa</h3><p class="big">${p}</p><button type="button" class="btn" data-p="${i}" aria-label="${i + 1}-jamoaga bir ball qo‘shish">+1 ball</button></div>`).join('')}</div>`;
    };
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.p) T[b.dataset.p]++;
      else if (b.dataset.a === 'add') T.push(0);
      else if (open) { deck.shift(); if (!deck.length) deck = shuffle(words); open = false } else open = true;
      const q = b.dataset.p ? `[data-p="${b.dataset.p}"]` : '[data-a=open]'; draw(); el.querySelector(q).focus();
    };
    draw(); return () => {};
  } }];

// Gap tuzgich
const SUBJ = ['I', 'You', 'She', 'We', 'They'];
const VERBS = [['work', 'works', 'working', 'worked', 'in a bank'], ['study', 'studies', 'studying', 'studied', 'English'], ['cook', 'cooks', 'cooking', 'cooked', 'plov'], ['read', 'reads', 'reading', 'read', 'a book'], ['go', 'goes', 'going', 'went', 'to the library']];
const TENSES = [
  ['Present Simple', 'every day', 'Odat yoki doimiy ish. She bilan darak gapda fe’lga -s qo‘shiladi, inkor va savolda do yoki does keladi.'],
  ['Present Continuous', 'now', 'Ayni paytda davom etayotgan ish: am, is yoki are + fe’l + -ing.'],
  ['Past Simple', 'yesterday', 'Tugagan ish. Inkor va savolda did keladi, fe’l esa birinchi shaklga qaytadi.'],
  ['Will', 'tomorrow', 'Shu paytdagi qaror yoki va’da: will + fe’l. Hamma ega bilan shakli bir xil.'],
  ['Be going to', 'next week', 'Oldindan qilingan reja: am, is yoki are + going to + fe’l.']];
const FORMS = ['Darak', 'Inkor', 'Savol'];
function sentence({ s, v, t, f }) {
  const S = SUBJ[s], [base, es, ing, past, obj] = VERBS[v], time = TENSES[t][1], she = s === 2;
  const be = s === 0 ? 'am' : she ? 'is' : 'are', not = s === 0 ? 'am not' : be + 'n’t', aux = she ? 'does' : 'do';
  const cap = x => x[0].toUpperCase() + x.slice(1), low = s === 0 ? 'I' : S.toLowerCase();
  const row = [
    [`${S} ${she ? es : base}`, `${S} ${aux}n’t ${base}`, `${cap(aux)} ${low} ${base}`],
    [`${S} ${be} ${ing}`, `${S} ${not} ${ing}`, `${cap(be)} ${low} ${ing}`],
    [`${S} ${past}`, `${S} didn’t ${base}`, `Did ${low} ${base}`],
    [`${S} will ${base}`, `${S} won’t ${base}`, `Will ${low} ${base}`],
    [`${S} ${be} going to ${base}`, `${S} ${not} going to ${base}`, `${cap(be)} ${low} going to ${base}`]][t][f];
  return `${row} ${obj} ${time}${f === 2 ? '?' : '.'}`;
}
