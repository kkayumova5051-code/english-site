{
const $ = s => document.querySelector(s), KEY = 'ingliz-tili-v2';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const blank = () => ({ ans: {}, checked: {}, best: {}, games: {}, q: '', unit: 'all', card: 0, back: false, cards: false });
let S = blank();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} };
const canSpeak = 'speechSynthesis' in window;
if (!canSpeak) document.body.classList.add('mute');

const sayBtn = t => `<button type="button" class="say" data-say="${esc(t)}" aria-label="Listen: ${esc(t)}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 7h4l5-4v14l-5-4H2zM13 6q3 4 0 8l1.500 1.300q4.500-5.300 0-10.600z"/></svg></button>`;
function speak(t) {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices();
  u.lang = 'en-GB'; u.rate = .9;
  u.voice = v.find(x => /^en.GB/.test(x.lang)) || v.find(x => /^en/.test(x.lang)) || null;
  speechSynthesis.speak(u);
}

// Mashqlar: har bir mashq kaliti "unit-bo'lak", masalan "3-4".
const norm = s => String(s ?? '').toLowerCase().replace(/[’‘ʻ`]/g, "'").replace(/[.?!]+$/, '').replace(/\s+/g, ' ').trim();
const part = k => { const [u, i] = k.split('-'); return UNITS[u - 1].parts[i] };
const right = (f, v) => !!norm(v) && norm(v) === norm(f.a);
const keysOf = u => u.parts.map((p, i) => p.f ? `${u.id}-${i}` : '').filter(Boolean);
const totalOf = u => u.parts.reduce((n, p) => n + (p.f?.length || 0), 0);
const bestOf = u => keysOf(u).reduce((n, k) => n + (S.best[k] || 0), 0);
const started = u => keysOf(u).some(k => S.best[k] != null);
function exercise(k) {
  const p = part(k), A = S.ans[k] || {}, done = S.checked[k];
  const html = p.html.replace(/\{\{(\d+)\}\}/g, (_, i) => {
    const f = p.f[i], v = A[i] || '', ok = right(f, v), off = done ? 'disabled' : '', cls = done ? (ok ? 'good' : 'bad') : '';
    const box = f.o ? `<select data-i="${i}" class="${cls}" aria-label="Answer ${+i + 1}" ${off}><option value="">Choose</option>${f.o.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`
      : `<input type="text" data-i="${i}" class="${cls}" value="${esc(v)}" size="${Math.max(8, f.a.length + 2)}" aria-label="Answer ${+i + 1}" autocomplete="off" autocapitalize="off" spellcheck="false" ${off}>`;
    return box + (done ? ok ? ' <b class="yes">correct</b>' : ` <b class="not">${esc(f.a)}</b>` : '');
  });
  const n = p.f.filter((f, i) => right(f, A[i])).length;
  return html + (done ? `<div class="row end-row" role="status" tabindex="-1"><b class="big">${n} / ${p.f.length}</b><button type="button" class="btn alt" data-again>Try again</button></div>`
    : '<div class="row end-row"><button type="button" class="btn" data-check>Check</button><span class="warn" role="status"></span></div>');
}

// Sahifalar
const page = (crumb, title, lead, body) => `<section class="band fill" style="min-height:70vh"><div class="in"><p class="crumb"><a href="#bosh">Home</a> › ${crumb}</p><h1 tabindex="-1">${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}${body}</div></section>`;
const icon = d => `<span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></span>`;
const file = (u, name) => `mashqlar/unit-${String(u.id).padStart(2, '0')}/${name}.html`;
const ACTIVITY = [['taqdimot', 'c2', 'Presentation', 'Lesson slides, pictures and speaking tasks.', 'M3 5h18v11H3zM12 16v4M8 20h8'], ['quest', 'c5', 'Quest', 'For independent work at home, with hints and a second chance.', 'M5 21V4h13l-3 4 3 4H5'], ['jamoa', 'c3', 'Team Challenge', 'A classroom contest for 2–4 teams, with a scoreboard.', 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20q0-6 5-6t5 6M14 14q6-1 7 6'], ['finale', 'c4', 'The Great Finale', 'A final lesson that the whole group plays together.', 'M7 4h10v5q0 5-5 5t-5-5zM12 14v5M8 20h8M7 6H4q0 5 4 5M17 6h3q0 5-4 5']];
const unitTile = u => `<a class="tile c${(u.id - 1) % 5 + 1}" href="#unit-${u.id}"><span class="ico">${u.id}</span><h3>${esc(u.title)}</h3><p>${esc(u.grammar)}</p><p>${u.terms.length} terms, ${totalOf(u)} questions</p><p class="end"><span>${started(u) ? `Score: ${bestOf(u)} / ${totalOf(u)}` : 'Not started'}</span><b>Open</b></p></a>`;
const results = () => UNITS.map(u => `<div class="res"><a href="#unit-${u.id}">${u.id}. ${esc(u.title)}</a><div class="bar"><i style="width:${bestOf(u) / totalOf(u) * 100}%"></i></div><span>${started(u) ? bestOf(u) + ' / ' + totalOf(u) : '–'}</span></div>`).join('') + `<div class="res"><a href="#test">Terms test</a><div class="bar"><i style="width:${(S.best.test || 0) * 5}%"></i></div><span>${S.best.test != null ? S.best.test + ' / 20' : '–'}</span></div>`;
const termRow = t => `<li><div><b lang="en">${esc(t[0])}</b><em lang="en">${esc(t[1])}</em><em lang="uz">${esc(t[2])}</em><em lang="ru">${esc(t[3])}</em></div>${sayBtn(t[0])}</li>`;
const seen = new Set(), allTerms = UNITS.flatMap(u => u.terms).filter(t => { const k = norm(t[0]); return !seen.has(k) && seen.add(k) });

const TABS = [['umumiy', 'Overview'], ['sozlar', 'Vocabulary'], ['oqish', 'Reading'], ['grammatika', 'Grammar and writing'], ['gapirish', 'Speaking']];
const GROUP = { sozlar: 'soz', oqish: 'oqish', grammatika: 'gram', gapirish: 'gap', umumiy: 'yakun' };
const drill = '<div class="row" style="margin:14px 0"><button type="button" class="btn alt" data-timer>Start 60 seconds</button><b role="timer"></b></div>';
function unitHTML(u, tab) {
  const box = (p, i) => `<section class="box part" ${p.f ? `data-ex="${u.id}-${i}"` : ''} lang="en"><h2>${esc(p.h)}</h2><div class="body">${p.f ? exercise(`${u.id}-${i}`) : (p.h.startsWith('Speaking drill') ? drill : '') + p.html}</div></section>`;
  const parts = u.parts.map((p, i) => p.g === GROUP[tab] ? box(p, i) : '').join('');
  const main = tab === 'umumiy' ? `<section class="box" lang="en"><h2>Warm-up</h2><p style="margin-top:12px">${esc(u.warm)}</p></section><div class="cards pairs2">${ACTIVITY.map(([f, c, t, d, i]) => `<a class="tile ${c}" href="${file(u, f)}">${icon(i)}<h3>${t}</h3><p>${d}</p></a>`).join('')}</div>${parts}`
    : tab === 'sozlar' ? `<section class="box"><h2>Key terms</h2><ul class="words-list">${u.terms.map(termRow).join('')}</ul><div class="row" style="margin-top:18px"><button type="button" class="btn alt" data-play="${u.id}">Play with these terms</button></div></section>${parts}` : parts;
  const next = TABS[TABS.findIndex(t => t[0] === tab) + 1];
  return page(`<a href="#unitlar">Units</a> › Unit ${u.id}`, `<span lang="en">Unit ${u.id}. ${esc(u.title)}</span>`, `Grammar: ${esc(u.grammar)}`, `<nav class="tabs" aria-label="Unit sections">${TABS.map(([k, t]) => `<a href="#unit-${u.id}/${k}" ${k === tab ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
  <div class="lay"><div>${main}<div class="row" style="margin-top:22px">${next ? `<a class="btn" href="#unit-${u.id}/${next[0]}">Next: ${next[1]}</a>` : u.id < UNITS.length ? `<a class="btn" href="#unit-${u.id + 1}">Next: Unit ${u.id + 1}</a>` : '<a class="btn" href="#test">Terms test</a>'}</div></div>
  <aside class="side"><nav class="box" aria-label="Units"><h3>Units</h3>${UNITS.map(x => `<a href="#unit-${x.id}" lang="en" ${x === u ? 'aria-current="page"' : ''}><b>${x.id}</b>${esc(x.title)}</a>`).join('')}</nav></aside></div>`);
}
const catalog = () => page('Units', `${UNITS.length} units`, 'Each unit has key terms, readings, grammar, speaking tasks and games.', `<div class="cards three">${UNITS.map(unitTile).join('')}</div>`);
const about = () => page('About', 'What does the course cover?', 'English for accounting and taxation: professional terms, reading, grammar, writing and discussing real-life situations.', `<div class="box" style="margin-top:26px"><h2>Course map</h2><table class="stack"><thead><tr><th>Unit</th><th>Grammar</th></tr></thead><tbody>${UNITS.map(u => `<tr><th scope="row"><a href="#unit-${u.id}" lang="en">${u.id}. ${esc(u.title)}</a></th><td lang="en">${esc(u.grammar)}</td></tr>`).join('')}</tbody></table></div>`);
const materials = () => page('Materials', 'Learning materials', 'Presentations, readings and terms, arranged by unit.', `<div class="cards three"><a class="tile c1" href="#lugat">${icon('M4 5q4-2 8 1 4-3 8-1v13q-4-2-8 1-4-3-8-1zM12 6v13')}<h3>Glossary</h3><p>${allTerms.length} terms with definitions and Uzbek and Russian translations.</p></a><a class="tile c5" href="#gap">${icon('M4 7h10M4 12h16M4 17h7')}<h3>Sentence builder</h3><p>Compare five tenses in one sentence.</p></a><a class="tile c4" href="#oyinlar">${icon('M8 8h8q5 0 5 9-3 2-5-2H8q-2 4-5 2 0-9 5-9zM8 10v4M6 12h4M16 12h.1')}<h3>Games</h3><p>A quest, a team game and a finale for every unit.</p></a></div>
  <div class="box" style="margin-top:20px"><h2>By unit</h2><table class="stack"><thead><tr><th>Unit</th><th>Presentation</th><th>Terms</th><th>Reading</th><th>Grammar</th><th>Speaking</th></tr></thead><tbody>${UNITS.map(u => `<tr><th scope="row" lang="en">${u.id}. ${esc(u.title)}</th><td><a href="${file(u, 'taqdimot')}">Slides</a></td><td><a href="#unit-${u.id}/sozlar">${u.terms.length} terms</a></td><td><a href="#unit-${u.id}/oqish">Texts</a></td><td><a href="#unit-${u.id}/grammatika">Grammar</a></td><td><a href="#unit-${u.id}/gapirish">Situations</a></td></tr>`).join('')}</tbody></table></div>`);

// Keyslar: "gapirish" bo'limidagi "Case N: ..." bo'laklari. id: "unit-bo'lak".
const CASES = UNITS.flatMap(u => u.parts.flatMap((p, i) => {
  const m = p.h.match(/^Case (\d+): (.+)$/);
  return m ? [{ id: `${u.id}-${i}`, u, n: m[1], title: m[2], text: p.html.match(/<p>(.*?)<\/p>/s)[1], html: p.html }] : [];
}));
const cases = () => page('Cases', 'Cases', `${CASES.length} real-life situations from accounting and taxation. Read the case, discuss the questions, then check the suggested answers.`, UNITS.map(u => `<h2 class="unit-h">Unit ${u.id}. ${esc(u.title)}</h2><div class="cards three">${CASES.filter(c => c.u === u).map(c => `<a class="tile c${(u.id - 1) % 5 + 1}" href="#keys-${c.id}"><h3>${esc(c.title)}</h3><p>${c.text}</p><p class="end"><span>Case ${c.n}</span><b>Open</b></p></a>`).join('')}</div>`).join(''));
const caseHTML = c => {
  const next = CASES[CASES.indexOf(c) + 1];
  return page(`<a href="#keyslar">Cases</a> › Unit ${c.u.id}, case ${c.n}`, esc(c.title), `Unit ${c.u.id}. ${esc(c.u.title)}`, `<section class="box part" style="margin-top:26px"><div class="body">${c.html}</div></section><div class="row" style="margin-top:22px">${next ? `<a class="btn" href="#keys-${next.id}">Next case</a>` : ''}<a class="btn alt" href="#keyslar">All cases</a><a class="btn alt" href="#unit-${c.u.id}/sozlar">Unit ${c.u.id} vocabulary</a></div>`);
};
const unitSelect = id => `<select id="${id}" aria-label="Unit"><option value="all">All units</option>${UNITS.map(u => `<option value="${u.id}" ${S.unit == u.id ? 'selected' : ''}>Unit ${u.id}. ${esc(u.title)}</option>`).join('')}</select>`;
const tests = () => page('Tests', 'Tests', 'Take the terms test or do the unit exercises.', `<div class="cards" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));margin-top:24px"><div class="tile c4"><h2>Terms test</h2><p>Find the term that matches the definition: 20 questions, a new set each time.</p><div class="row">${unitSelect('testUnit')}<a class="btn" href="#test">Start</a></div></div>
  <div class="tile c1"><h2>Unit exercises</h2><p>Self-checking exercises on readings, terms and grammar.</p><div class="row"><select id="pickTest" aria-label="Unit">${UNITS.map(u => `<option value="${u.id}">Unit ${u.id}. ${esc(u.title)}</option>`).join('')}</select><button type="button" class="btn" id="openTest">Start</button></div></div></div><div class="box" style="margin-top:20px"><h2 style="margin-bottom:14px">Your results</h2>${results()}</div>`);

// Terms test
let T = null;
function newTest() {
  const src = shuffle(pool()).slice(0, 20);
  T = { n: S.unit === 'all' ? 'All units' : 'Unit ' + S.unit, i: 0, ok: 0, miss: [], q: src.map(t => ({ t, o: shuffle([t[0], ...shuffle([...new Set(pool().map(x => x[0]))].filter(x => norm(x) !== norm(t[0]))).slice(0, 3)]) })) };
}
function testBody() {
  if (T.i >= T.q.length) return `<div role="status" tabindex="-1" id="over"><p class="big">${T.ok} / ${T.q.length}</p><p>${T.miss.length ? 'Terms to review:' : 'All answers are correct!'}</p></div><ul class="words-list">${T.miss.map(termRow).join('')}</ul><div class="row" style="margin-top:20px"><button type="button" class="btn" id="newTest">New test</button><a class="btn alt" href="#testlar">Back to tests</a></div>`;
  const q = T.q[T.i];
  return `<p>${T.i + 1} / ${T.q.length}</p><p class="ask" lang="en">${esc(q.t[1])}</p><div class="opts" lang="en">${q.o.map(o => `<button type="button" class="tok" data-term="${esc(o)}">${esc(o)}</button>`).join('')}</div><p class="fb" role="status"></p>`;
}
const testHTML = () => { newTest(); return page('<a href="#testlar">Tests</a> › Terms test', 'Terms test', `${T.n}. Choose the term that matches the definition.`, `<div class="box" style="margin-top:26px" id="quiz">${testBody()}</div>`) };

const pool = () => S.unit === 'all' ? allTerms : UNITS[S.unit - 1].terms;
function dictBody() {
  if (S.cards) {
    const P = pool(), n = S.card % P.length, w = P[n];
    return `<button type="button" class="card ${S.back ? 'back' : ''}" id="flip"><span lang="${S.back ? 'uz' : 'en'}">${esc(S.back ? w[2] : w[0])}</span><small>${S.back ? `<span lang="ru">${esc(w[3])}</span><br>` + esc(w[1]) : 'Click to see the translation'}</small></button><div class="row"><button type="button" class="btn alt" id="prev">Previous</button><button type="button" class="btn" id="next">Next</button>${sayBtn(w[0])}<span>${n + 1} / ${P.length}</span></div>`;
  }
  const q = norm(S.q), P = pool().filter(w => !q || norm(w.join(' ')).includes(q));
  return P.length ? `<ul class="words-list">${P.map(termRow).join('')}</ul>` : '<p>No terms found. Try another spelling or choose all units.</p>';
}
const dictHTML = () => page('<a href="#materiallar">Materials</a> › Glossary', 'Glossary', 'Search in English, Uzbek or Russian.', `<div class="row tools"><input type="search" id="find" value="${esc(S.q)}" placeholder="Search terms" aria-label="Search terms" ${S.cards ? 'hidden' : ''}>${unitSelect('unit')}<button type="button" class="btn alt" id="mode">${S.cards ? 'Show list' : 'Study with flashcards'}</button></div><div class="box" style="margin-top:20px" id="dict">${dictBody()}</div>`);

// O'yinlar
let stopGame = null;
const gamesHTML = () => page('Games', 'Games', 'Play on your own or compete with your group in class.', `<div class="box" style="margin-top:26px"><h2>Unit games</h2><p style="margin-top:10px">The Quest is for independent work. Play Team Challenge and the Finale in class on a big screen.</p><table class="stack"><thead><tr><th>Unit</th><th>Independent</th><th>Team</th><th>Whole group</th></tr></thead><tbody>${UNITS.map(u => `<tr><th scope="row" lang="en">${u.id}. ${esc(u.title)}</th><td><a href="${file(u, 'quest')}">Quest</a></td><td><a href="${file(u, 'jamoa')}">Team Challenge</a></td><td><a href="${file(u, 'finale')}">Finale</a></td></tr>`).join('')}</tbody></table></div>
  <h2 style="margin-top:34px">Quick term games</h2><div class="row tools">${unitSelect('gameUnit')}</div><div class="cards three">${GAMES.map(g => `<a class="tile ${g.c}" href="#oyin-${g.id}"><h3>${g.title}</h3><p>${g.text}</p><p class="end"><span>${S.games[g.id] != null ? `Best: ${S.games[g.id]} ${g.unit}` : 'Not played yet'}</span><b>Play</b></p></a>`).join('')}</div>`);
const gameHTML = g => page('<a href="#oyinlar">Games</a> › ' + g.title, g.title, `${g.text} Terms: ${S.unit === 'all' ? 'all units' : 'Unit ' + S.unit}.`, '<div class="box" style="margin-top:26px" id="game"></div>');
const gameWords = P => P.map(t => [t[0], t[2]]);
function play(g) {
  stopGame?.();
  const el = $('#game');
  stopGame = g.start(el, gameWords(pool()), gameWords(allTerms), (n, note) => {
    const old = S.games[g.id], top = old == null || (g.low ? n < old : n > old);
    if (top) { S.games[g.id] = n; save() }
    el.onclick = null;
    el.innerHTML = `<div role="status" tabindex="-1" id="over"><p class="big">${n} ${g.unit}</p><p>${note} ${top ? 'This is your best result.' : `Your best: ${S.games[g.id]} ${g.unit}.`}</p></div><div class="row" style="margin-top:20px"><button type="button" class="btn" id="replay">Play again</button><a class="btn alt" href="#oyinlar">Other games</a></div>`;
    $('#over').focus();
  }, esc);
}

// Gap tuzgich
const G = { s: 2, v: 0, t: 0, f: 0 };
const output = () => `<output><b lang="en">${sentence(G)}</b>${TENSES[G.t][2]}</output>`;
const choice = (k, name, list) => `<div role="group" aria-label="${name}"><b>${name}</b><div class="opts">${list.map((x, i) => `<button type="button" class="tok" data-g="${k}" data-n="${i}" aria-pressed="${G[k] === i}">${x}</button>`).join('')}</div></div>`;
const maker = () => `<div class="make">${output()}${choice('s', 'Subject', SUBJ)}${choice('v', 'Verb', VERBS.map(x => x[0]))}${choice('t', 'Tense', TENSES.map(x => x[0]))}${choice('f', 'Sentence type', FORMS)}</div>`;
const mini = () => `<div class="make">${output()}${choice('t', 'Tense', TENSES.map(x => x[0]))}</div>`;
const makerHTML = () => page('Sentence builder', 'Sentence builder', 'Choose a subject, verb, tense and sentence type.', `<div class="box" style="margin-top:26px" id="maker">${maker()}</div>`);

// Natijalar
const summary = () => ['English for Accounting and Taxation, results:', ...UNITS.map(u => `Unit ${u.id}: ${started(u) ? bestOf(u) + ' / ' + totalOf(u) : 'not started'}`), `Terms test: ${S.best.test != null ? S.best.test + ' / 20' : 'not started'}`].join('\n');
const cabinet = () => page('My results', 'My results', `Units started: ${UNITS.filter(started).length} of ${UNITS.length}. Your results are saved only in this browser on this device.`, `<div class="lay"><div class="box"><h2 style="margin-bottom:14px">Units and test</h2>${results()}<div class="row" style="margin-top:20px"><button type="button" class="btn" id="copy">Copy results</button><span id="copied" role="status">You can send the copy to your teacher in a message.</span></div></div>
  <div class="side"><div class="box"><h3>Best game scores</h3>${GAMES.map(g => `<a href="#oyin-${g.id}">${g.title}: ${S.games[g.id] != null ? S.games[g.id] + ' ' + g.unit : 'none yet'}</a>`).join('')}</div><div class="box"><h3>Saved data</h3><p style="margin-top:12px"><button type="button" class="btn alt" id="wipe">Delete everything</button></p></div></div></div>`);

function home() {
  const qs = UNITS.reduce((n, u) => n + totalOf(u), 0);
  $('#nums').innerHTML = [[UNITS.length, 'units'], [allTerms.length, 'terms'], [qs, 'questions'], [UNITS.length * 3 + GAMES.length, 'games']].map(([n, t]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join('');
  $('#parts').innerHTML = [['c1', '#unitlar', 'Units', 'Terms, reading, grammar, speaking', 'M4 5q4-2 8 1 4-3 8-1v13q-4-2-8 1-4-3-8-1zM12 6v13'], ['c2', '#materiallar', 'Materials', 'Presentations and glossary', 'M5 4v16M10 4v16M15 4l4 16'], ['c6', '#keyslar', 'Cases', 'Discuss real-life situations', 'M8 7V4h8v3M3 7h18v13H3zM3 12h18M12 11v3'], ['c3', '#testlar', 'Tests', 'Check your knowledge', 'M6 4h12v16H6zM9 12l2 2 4-5'], ['c4', '#oyinlar', 'Games', 'Solo and team games', 'M8 8h8q5 0 5 9-3 2-5-2H8q-2 4-5 2 0-9 5-9zM8 10v4M6 12h4M16 12h.1'], ['c5', '#gap', 'Sentence builder', 'Compare the tenses', 'M4 7h10M4 12h16M4 17h7']].map(([c, h, t, d, p]) => `<a class="tile ${c}" href="${h}">${icon(p)}<h3>${t}</h3><p>${d}</p></a>`).join('');
  $('#stops').innerHTML = UNITS.slice(0, 6).map(unitTile).join('');
  $('#mini').innerHTML = mini();
  const next = UNITS.find(u => !started(u));
  $('#go').href = next ? '#unit-' + next.id : '#test';
  $('#go').textContent = next ? `Start Unit ${next.id}` : 'Terms test';
}
const PAGES = { fan: about, unitlar: catalog, darslar: catalog, materiallar: materials, keyslar: cases, lugat: dictHTML, testlar: tests, test: testHTML, oyinlar: gamesHTML, gap: makerHTML, natijalar: cabinet };
const SECTION = { lugat: 'materiallar', test: 'testlar', darslar: 'unitlar' };
let timer = 0;
function route(first) {
  const h = location.hash.slice(1), m = h.match(/^unit-(\d+)(?:\/(\w+))?$/), u = m && UNITS[m[1] - 1], g = GAMES.find(x => 'oyin-' + x.id === h), c = CASES.find(x => 'keys-' + x.id === h);
  if (canSpeak) speechSynthesis.cancel();
  stopGame?.(); stopGame = null; clearInterval(timer);
  const html = u ? unitHTML(u, GROUP[m[2]] ? m[2] : 'umumiy') : g ? gameHTML(g) : c ? caseHTML(c) : Object.hasOwn(PAGES, h) ? PAGES[h]() : '';
  $('#home').hidden = !!html; $('#view').hidden = !html; $('#view').innerHTML = html;
  if (!html) home();
  if (g) play(g);
  const on = u ? 'unitlar' : g ? 'oyinlar' : c ? 'keyslar' : SECTION[h] || h;
  document.querySelectorAll('#nav a').forEach(a => a.hash === '#' + on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('#nav').classList.remove('open'); $('#menu').setAttribute('aria-expanded', 'false');
  if (first === true && !h) return;
  scrollTo(0, 0); (html ? $('#view h1') : $('#home h1')).focus({ preventScroll: true });
}

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const ex = b.closest('[data-ex]'), k = ex?.dataset.ex;
  if (b.dataset.say) speak(b.dataset.say);
  else if (b.id === 'menu') b.setAttribute('aria-expanded', $('#nav').classList.toggle('open'));
  else if (b.dataset.g) {
    G[b.dataset.g] = +b.dataset.n; const box = b.closest('#maker, #mini');
    box.innerHTML = box.id === 'maker' ? maker() : mini();
    box.querySelector(`[data-g="${b.dataset.g}"][data-n="${b.dataset.n}"]`).focus({ preventScroll: true });
  }
  else if (b.dataset.check != null) {
    const p = part(k), A = S.ans[k] || {}, left = p.f.filter((f, i) => !norm(A[i])).length;
    if (left && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Check anyway'; ex.querySelector('.warn').textContent = `Empty answers: ${left}.`; return }
    S.checked[k] = true; S.best[k] = Math.max(S.best[k] || 0, p.f.filter((f, i) => right(f, A[i])).length); save();
    ex.querySelector('.body').innerHTML = exercise(k); ex.querySelector('.end-row').focus();
  }
  else if (b.dataset.again != null) { delete S.ans[k]; delete S.checked[k]; save(); ex.querySelector('.body').innerHTML = exercise(k); ex.scrollIntoView(); ex.querySelector('select, input').focus({ preventScroll: true }) }
  else if (b.dataset.timer != null) {
    clearInterval(timer); const end = Date.now() + 60000, out = b.nextElementSibling;
    const tick = () => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); out.textContent = s ? s + ' s' : 'Time is up'; if (!s) clearInterval(timer) };
    timer = setInterval(tick, 250); tick();
  }
  else if (b.dataset.term) {
    const q = T.q[T.i], ok = b.dataset.term === q.t[0], box = $('#quiz');
    ok ? T.ok++ : T.miss.push(q.t);
    box.querySelectorAll('.tok').forEach(x => { x.disabled = true; if (x.dataset.term === q.t[0]) x.classList.add('good') }); if (!ok) b.classList.add('bad');
    box.querySelector('.fb').innerHTML = `<b>${ok ? 'Correct.' : 'Correct answer: ' + esc(q.t[0]) + '.'}</b> <span lang="uz">${esc(q.t[2])}</span>`;
    box.insertAdjacentHTML('beforeend', `<div class="row" style="margin-top:16px"><button type="button" class="btn" id="step">${T.i + 1 < T.q.length ? 'Next question' : 'See result'}</button></div>`); $('#step').focus();
  }
  else if (b.id === 'step') {
    if (++T.i >= T.q.length && T.q.length === 20) { S.best.test = Math.max(S.best.test || 0, T.ok); save() }
    $('#quiz').innerHTML = testBody(); ($('#over') || $('#quiz .tok')).focus();
  }
  else if (b.id === 'newTest') { newTest(); $('#quiz').innerHTML = testBody(); $('#quiz .tok').focus() }
  else if (b.dataset.play) { S.unit = b.dataset.play; save(); location.hash = 'oyinlar' }
  else if (b.id === 'replay') play(GAMES.find(x => 'oyin-' + x.id === location.hash.slice(1)));
  else if (b.id === 'openTest') location.hash = `unit-${$('#pickTest').value}/oqish`;
  else if (b.id === 'copy') (navigator.clipboard ? navigator.clipboard.writeText(summary()) : Promise.reject()).then(() => $('#copied').textContent = 'Copied. Now paste it into a message.', () => { $('#copied').innerHTML = `<span style="white-space:pre-line">${esc(summary())}</span>` });
  else if (b.id === 'wipe') {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Yes, delete my results'; return }
    S = blank(); save(); route();
  }
  else if (b.id === 'mode') { S.cards = !S.cards; S.card = 0; S.back = false; save(); $('#view').innerHTML = dictHTML(); $('#mode').focus() }
  else if (['flip', 'prev', 'next'].includes(b.id)) {
    const N = pool().length;
    if (b.id === 'flip') S.back = !S.back; else { S.back = false; S.card = (S.card + (b.id === 'next' ? 1 : N - 1)) % N }
    save(); $('#dict').innerHTML = dictBody(); $('#' + b.id).focus();
  }
});
document.addEventListener('input', e => {
  const t = e.target, ex = t.closest('[data-ex]');
  if (ex) { (S.ans[ex.dataset.ex] ||= {})[t.dataset.i] = t.value; save() }
  else if (t.id === 'find') { S.q = t.value; save(); $('#dict').innerHTML = dictBody() }
  else if (['unit', 'gameUnit', 'testUnit'].includes(t.id)) { S.unit = t.value; S.card = 0; S.back = false; save(); if (t.id === 'unit') $('#dict').innerHTML = dictBody() }
});
addEventListener('hashchange', route);
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch {}
route(true);
}
