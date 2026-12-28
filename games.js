// O'yinlar. Har bir o'yin start(el, words, all, done, esc) ko'rinishida ishlaydi va to'xtatish funksiyasini qaytaradi.
// words: tanlangan darslar so'zlari, all: barcha so'zlar, done(natija): o'yin tugaganda chaqiriladi.
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const GAMES = [
{ id: 'juft', c: 'c1', title: 'Term match', text: 'Match each English term with its Uzbek translation. Find all six pairs as fast as you can.', unit: 'seconds', low: true,
  start(el, words, all, done, esc) {
    const P = [], t0 = Date.now(); for (const w of shuffle(words)) if (P.length < 6 && !P.some(x => x[0] === w[0] || x[1].toLowerCase() === w[1].toLowerCase())) P.push(w);
    let pick = null, left = P.length, miss = 0;
    const col = (k, a) => `<div lang="${k ? 'uz' : 'en'}">${a.map(w => `<button type="button" class="tok" data-k="${k}" data-n="${P.indexOf(w)}" aria-pressed="false">${esc(w[k])}</button>`).join('')}</div>`;
    el.innerHTML = `<div class="pairs">${col(0, shuffle(P))}${col(1, shuffle(P))}</div><p class="fb" role="status">Choose a word, then choose its pair.</p>`;
    const msg = el.querySelector('.fb');
    el.onclick = e => {
      const b = e.target.closest('.tok'); if (!b || b.disabled) return;
      if (!pick || pick.dataset.k === b.dataset.k) { pick?.setAttribute('aria-pressed', 'false'); pick = pick === b ? null : b; pick?.setAttribute('aria-pressed', 'true'); return }
      if (pick.dataset.n === b.dataset.n) { for (const x of [pick, b]) { x.classList.add('good'); x.disabled = true } left--; msg.textContent = `Correct. Pairs left: ${left}.` }
      else { miss++; msg.textContent = 'Not a match. Try again.' }
      pick.setAttribute('aria-pressed', 'false'); pick = null;
      if (!left) done(Math.max(1, Math.round((Date.now() - t0) / 1000)), `Mistakes: ${miss}.`);
    };
    return () => {};
  } },
{ id: 'tez', c: 'c4', title: 'One minute', text: 'Find the translation of as many terms as you can in 60 seconds.', unit: 'correct',
  start(el, words, all, done, esc) {
    let end = Date.now() + 60000, n = 0, bad = 0, wait = 0, w, deck = [];
    const ask = () => {
      if (!deck.length) deck = shuffle(words);
      w = deck.pop();
      const o = shuffle([w[1], ...shuffle([...new Set(all.map(x => x[1]))].filter(x => x !== w[1])).slice(0, 3)]);
      el.querySelector('.q').innerHTML = `<p class="big" lang="en">${esc(w[0])}</p><div class="opts" lang="uz">${o.map(x => `<button type="button" class="tok" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
    };
    el.innerHTML = '<p class="row"><b class="time"></b><span class="pts">0 correct</span></p><div class="q"></div>'; ask();
    const tick = () => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); el.querySelector('.time').textContent = s + ' s'; if (!s) { stop(); done(n, `Mistakes: ${bad}.`) } };
    const id = setInterval(tick, 250), stop = () => { clearInterval(id); clearTimeout(wait); el.onclick = null };
    el.onclick = e => {
      const b = e.target.closest('.tok'); if (!b || b.disabled) return;
      const ok = b.dataset.v === w[1]; ok ? n++ : bad++;
      el.querySelectorAll('.tok').forEach(x => { x.disabled = true; if (x.dataset.v === w[1]) x.classList.add('good') }); if (!ok) b.classList.add('bad');
      el.querySelector('.pts').textContent = n + ' correct'; wait = setTimeout(ask, ok ? 350 : 1100);
    };
    tick(); return stop;
  } },
{ id: 'harf', c: 'c5', title: 'Word scramble', text: 'Read the Uzbek meaning and build the English term from the mixed letters.', unit: 'correct',
  start(el, words, all, done, esc) {
    const D = shuffle(words.map(w => [w[0].toLowerCase(), w[1]]).filter(w => /^[a-z]{3,12}$/.test(w[0]))).slice(0, 6);
    let i = 0, n = 0, L, used, over;
    const draw = () => {
      const [en, uz] = D[i], got = used.map(x => L[x]).join('');
      el.innerHTML = `<p>${i + 1} / ${D.length}</p><p class="big" lang="uz">${esc(uz)}</p><div class="built" aria-label="Your word">${used.map(x => `<button type="button" class="tok" data-x="${x}" ${over ? 'disabled' : ''}>${L[x]}</button>`).join('') || '<span>Choose the letters in order</span>'}</div>
      <div class="opts">${L.map((c, x) => used.includes(x) ? '' : `<button type="button" class="tok" data-x="${x}" ${over ? 'disabled' : ''}>${c}</button>`).join('')}</div>
      <p class="fb ${over && got !== en ? 'no' : ''}" role="status">${over ? `<b>${got === en ? 'Correct.' : 'Correct answer: ' + en + '.'}</b>` : ''}</p>
      <div class="row" style="margin-top:16px">${over ? `<button type="button" class="btn" data-go="next">${i + 1 < D.length ? 'Next word' : 'See result'}</button>` : '<button type="button" class="btn alt" data-go="skip">Show answer</button>'}</div>`;
    };
    const set = () => { const en = D[i][0]; do L = shuffle([...en]); while (L.join('') === en); used = []; over = false; draw() };
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.go === 'next') { if (++i < D.length) set(); else return done(n, `Words in total: ${D.length}.`) }
      else if (b.dataset.go === 'skip') { over = true; draw() }
      else { const x = +b.dataset.x; used = used.includes(x) ? used.filter(y => y !== x) : [...used, x]; if (used.length === L.length) { over = true; if (used.map(y => L[y]).join('') === D[i][0]) n++ } draw() }
      el.querySelector(over ? '[data-go]' : '.opts .tok')?.focus();
    };
    set(); return () => {};
  } }];

// Gap tuzgich
const SUBJ = ['I', 'You', 'She', 'We', 'They'];
const VERBS = [['record', 'records', 'recording', 'recorded', 'the transaction'], ['pay', 'pays', 'paying', 'paid', 'the tax'], ['check', 'checks', 'checking', 'checked', 'the records'], ['prepare', 'prepares', 'preparing', 'prepared', 'the report'], ['send', 'sends', 'sending', 'sent', 'the invoice']];
const TENSES = [
  ['Present Simple', 'every day', 'A habit or regular action. Add -s to the verb after she in positive sentences. Use do or does in negatives and questions.'],
  ['Present Continuous', 'now', 'An action happening now: am, is or are + verb + -ing.'],
  ['Past Simple', 'yesterday', 'A finished action. Use did in negatives and questions, with the base form of the verb.'],
  ['Will', 'tomorrow', 'A decision made now or a promise: will + verb. The form is the same for every subject.'],
  ['Be going to', 'next week', 'A plan made earlier: am, is or are + going to + verb.']];
const FORMS = ['Positive', 'Negative', 'Question'];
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
