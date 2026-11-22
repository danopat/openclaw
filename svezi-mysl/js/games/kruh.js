/* Slovní kruh — písmena jednoho slova jsou v kruhu a klepáním se z nich skládají kratší slova
   (slovní zásoba, pohotovost). Platí základní tvary ze slovníku js/slova.js (Wikislovník, CC BY-SA 4.0). */
(function () {
  'use strict';
  const SM = window.SM;
  const U = SM.util;
  const h = U.h;
  const K = SM.kit;

  /* n = písmen v kruhu, goal = kolik slov najít */
  const LEVELS = [{ n: 5, goal: 3 }, { n: 6, goal: 4 }, { n: 6, goal: 5 }, { n: 7, goal: 6 }, { n: 7, goal: 8 }];

  let DICT = null;
  function dict() {
    if (DICT) return DICT;
    const S = SM.slova;
    const common = S.bezna.split(' ');
    DICT = { common: common, all: new Set(common.concat(S.dalsi.split(' '))), bases: {} };
    Object.keys(S.kruh).forEach((n) => { DICT.bases[n] = S.kruh[n].split(' '); });
    return DICT;
  }
  const counts = (w) => { const m = {}; for (const c of w) m[c] = (m[c] || 0) + 1; return m; };
  const fits = (w, have) => { const m = counts(w); return Object.keys(m).every((c) => (have[c] || 0) >= m[c]); };
  const big = (w) => w.toLocaleUpperCase('cs');
  const slov = (n) => U.plural(n, 'slovo', 'slova', 'slov');
  /** „všechna 4 slova“, „všech 6 slov“ */
  const all = (n) => (n >= 2 && n <= 4 ? 'všechna ' + n + ' slova' : 'všech ' + n + ' slov');
  /** Počítadlo a nalezená slova (nejnovější první) v jednom odstavci. */
  function paintHead(el, got, goal) {
    el.textContent = '';
    el.appendChild(h('strong', null, 'Nalezeno ' + got.length + ' z ' + goal));
    if (got.length) el.appendChild(document.createTextNode(': ' + got.slice().reverse().map(big).join(', ')));
  }

  /** Úloha: písmena základního slova a běžná slova, která z nich jdou složit (od nejčastějších, i základ). */
  function makeTask(n, goal) {
    const D = dict();
    for (let t = 0; t < 60; t++) {
      const base = U.pick(D.bases[n]);
      const have = counts(base);
      const words = D.common.filter((w) => w.length <= n && fits(w, have));
      if (words.length < goal + 2) continue;
      let letters = U.shuffle([...base]);
      for (let k = 0; k < 10 && letters.join('') === base; k++) letters = U.shuffle([...base]);
      return { base: base, letters: letters, words: words };
    }
    return null;
  }

  SM.registerGame({
    id: 'kruh',
    name: 'Slovní kruh',
    domain: 'slova',
    trains: 'slovní zásobu a pohotovost',
    short: 'Skládejte slova z písmen v kruhu.',
    duration: 'asi 4 minuty',
    pace: { per: 'na slovo' }, // rychlost pro přehled pokroku
    maxLevel: LEVELS.length,
    /** Jedna úloha dané úrovně (pro kontrolu generátoru). */
    gen(level) { const L = LEVELS[level - 1]; return makeTask(L.n, L.goal); },
    howTo(level, info) {
      const L = LEVELS[level - 1];
      const goal = info && info.short ? 5 : L.goal;
      return ['V kruhu je ' + (info && info.short ? Math.max(6, L.n) : L.n) + ' písmen jednoho slova. Skládejte z nich jiná slova, každé aspoň o 3 písmenech.',
        'Klepejte na písmena po sobě a pak na „Potvrdit“. Každé písmeno z kruhu jde ve slově použít jen jednou.',
        'Platí jen základní tvary, jak je najdete ve slovníku: PES, KNIHA, ZELENÝ, PSÁT. Ne tvary jako PSA nebo KNIHY.',
        'Najděte ' + goal + ' ' + slov(goal) + '. Kdo složí celé slovo ze všech písmen, zaslouží si pochvalu.',
        '„Nápověda“ ukáže začátek jednoho slova. „Nevím dál“ kolo ukončí a ukáže, co šlo ještě složit.'];
    },
    async run(ctx) {
      const L = LEVELS[ctx.level - 1];
      const n = ctx.short ? Math.max(6, L.n) : L.n;
      const goal = ctx.short ? 5 : L.goal;
      const R = ctx.short ? 1 : 2;
      const scores = [];
      let found = 0, hints = 0, fulls = 0;
      for (let r = 0; r < R && ctx.alive; r++) {
        if (R > 1) ctx.progress('Kruh ' + (r + 1) + ' z ' + R);
        const res = await round(makeTask(n, goal));
        scores.push(U.clamp(Math.min(1, res.found / goal) - 0.08 * res.hints, 0, 1));
        found += res.found; hints += res.hints;
        if (res.full) fulls++;
      }
      const perf = U.mean(scores);
      const details = [];
      if (fulls) details.push('Celé slovo z kruhu: ' + fulls + '×');
      if (hints) details.push('Nápověda: ' + hints + '×');
      ctx.finish({
        perf: perf, acc: perf,
        levelDelta: K.levelByAcc(perf, 0.85, 0.5),
        big: String(found), bigLabel: slov(found) + ' jste našli',
        details: details, metric: { found: found, hints: hints }
      });

      function round(task) {
        return new Promise((resolve) => {
          ctx.clear();
          const D = dict();
          let last = performance.now();
          const got = [];
          const picked = [];
          let order = task.letters.map((_, i) => i);
          let hintsHere = 0, hint = null, full = false, done = false;

          const head = h('p', { class: 'kr-head' });
          const word = h('div', { class: 'kr-word', 'aria-live': 'polite' });
          const ring = h('div', { class: 'kr-ring' });
          const tiles = task.letters.map((ch, i) => {
            const b = h('button', { class: 'kr-tile', type: 'button', 'data-ch': ch, 'aria-label': 'Písmeno ' + big(ch) }, big(ch));
            U.tap(b, () => press(i));
            return b;
          });
          const mix = h('button', { class: 'kr-mix', type: 'button', 'aria-label': 'Zamíchat písmena' });
          mix.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 8a8 8 0 0 0-14 1M5 16a8 8 0 0 0 14-1" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M19 3v5h-5M5 21v-5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
          tiles.forEach((b) => ring.appendChild(b));
          ring.appendChild(mix);
          const sum = h('div', { class: 'kr-sum', hidden: true });
          const box = h('div', { class: 'stack kruh', 'data-sol': task.words.join(' '), 'data-goal': goal }, head, word, ring, sum);
          ctx.stage.appendChild(box);
          const del = h('button', { class: 'btn btn-secondary', type: 'button' }, 'Smazat');
          const ok = h('button', { class: 'btn btn-primary', type: 'button' }, 'Potvrdit');
          const hintBtn = h('button', { class: 'btn btn-secondary btn-small', type: 'button' }, 'Nápověda');
          const giveUp = h('button', { class: 'btn btn-secondary btn-small', type: 'button' }, 'Nevím dál');
          const actions = h('div', { class: 'kr-actions' }, del, ok, hintBtn, giveUp);
          ctx.foot.appendChild(actions);
          ctx.status('Skládejte slova z písmen.'); // dřív než měření místa

          // velikost kruhu; místo pro nalezená slova (dva řádky, na malé obrazovce jeden) se počítá dopředu
          head.textContent = 'Nalezeno 0 z ' + goal + ': ' + Array.from({ length: goal }, () => 'SLOVO').join(', ');
          word.textContent = 'SLOVO';
          const wh = word.offsetHeight;
          word.classList.add('is-empty'); word.textContent = 'Klepejte na písmena';
          word.style.minHeight = Math.max(wh, word.offsetHeight) + 'px'; // stejná výška prázdného i plného řádku
          const room = () => ctx.stage.clientHeight - head.offsetHeight - word.offsetHeight - 40;
          if (room() < 180) { box.classList.add('is-tight'); actions.classList.add('is-tight'); }
          if (room() < 150) { box.classList.add('is-tiny'); ctx.progress('Slova 0 z ' + goal); } // počet slov jen nahoře u názvu hry
          const S = Math.floor(U.clamp(room(), 136, Math.min(ctx.size().w - 16, 340)));
          ring.style.width = ring.style.height = S + 'px';
          const d = Math.floor(U.clamp(S * 0.27, 40, 76));
          ring.style.setProperty('--kr', d + 'px');
          if (box.scrollHeight > ctx.stage.clientHeight) box.style.maxHeight = ctx.stage.clientHeight + 'px'; // jinak se dá posunout
          place();
          paint();

          function place() {
            const N = tiles.length, r = (S - d) / 2;
            order.forEach((i, k) => {
              const a = -Math.PI / 2 + 2 * Math.PI * k / N;
              tiles[i].style.left = Math.round(S / 2 + r * Math.cos(a) - d / 2) + 'px';
              tiles[i].style.top = Math.round(S / 2 + r * Math.sin(a) - d / 2) + 'px';
            });
          }
          function paint() {
            paintHead(head, got, goal);
            if (box.classList.contains('is-tiny')) ctx.progress('Slova ' + got.length + ' z ' + goal);
            // skládané slovo; s nápovědou zbytek hledaného slova šedě (_ nebo prozrazené písmeno)
            word.textContent = '';
            const typed = picked.map((i) => big(task.letters[i])).join('');
            if (typed) word.appendChild(document.createTextNode(typed));
            if (hint && typed.length < hint.w.length) {
              const rest = [...hint.w].slice(typed.length).map((c, j) => (typed.length + j < hint.k ? big(c) : '_')).join('');
              word.appendChild(h('span', { class: 'kr-ghost' }, rest));
            }
            if (!typed && !hint) word.textContent = 'Klepejte na písmena';
            word.classList.toggle('is-empty', !typed && !hint);
            tiles.forEach((b, i) => { b.classList.toggle('is-used', picked.indexOf(i) !== -1); });
            del.disabled = !picked.length || done;
            ok.disabled = !picked.length || done;
            box.dataset.found = got.join(' ');
          }
          function press(i) {
            if (done || picked.indexOf(i) !== -1) return;
            picked.push(i);
            ctx.sound.tap();
            paint();
          }
          function submit() {
            if (done || !picked.length) return;
            const w = picked.map((i) => task.letters[i]).join('');
            picked.length = 0;
            if (w.length < 3) { ctx.status('Slovo musí mít aspoň 3 písmena.'); paint(); return; }
            if (got.indexOf(w) !== -1) { ctx.status('Slovo ' + big(w) + ' už máte.'); paint(); return; }
            if (!D.all.has(w)) {
              ctx.sound.wrong();
              ctx.status(big(w) + ' ve slovníku nemáme.');
              paint();
              return;
            }
            const now = performance.now();
            ctx.mark(true, (now - last) / SM.timeScale);
            last = now;
            got.push(w);
            ctx.sound.correct();
            if (w.length === task.letters.length) { full = true; ctx.status('Výborně, celé slovo!'); }
            else ctx.status('Správně: ' + big(w) + '.');
            if (hint && hint.w === w) hint = null;
            paint();
            if (got.length >= goal) end(true);
          }
          async function end(complete) {
            done = true;
            hint = null;
            box.classList.add('is-done');
            tiles.concat(mix, hintBtn, giveUp, del, ok).forEach((b) => { b.disabled = true; });
            paint();
            const rest = task.words.filter((w) => got.indexOf(w) === -1);
            const more = rest.filter((w) => w !== task.base).slice(0, 8);
            if (complete) ctx.feedback(true);
            ctx.status(complete ? 'Výborně, máte ' + all(goal) + '!' : 'Kolo končí. Našli jste ' + got.length + ' ' + slov(got.length) + '.');
            word.hidden = true;
            ring.hidden = true;
            box.style.maxHeight = '';
            if (got.indexOf(task.base) === -1) sum.appendChild(h('p', null, 'Celé slovo z kruhu: ', h('strong', null, big(task.base))));
            if (more.length) sum.appendChild(h('p', null, 'Šlo složit třeba: ', h('strong', null, more.map(big).join(', '))));
            sum.hidden = false;
            await K.next(ctx, 'Pokračovat');
            resolve({ found: got.length, hints: hintsHere, full: full });
          }

          U.tap(del, () => { if (done || !picked.length) return; picked.pop(); ctx.sound.tap(); paint(); });
          U.tap(ok, submit);
          U.tap(mix, () => {
            if (done) return;
            order = U.shuffle(order);
            ctx.sound.flip();
            place();
          });
          U.tap(hintBtn, () => {
            if (done) return;
            if (!hint) {
              const w = task.words.find((x) => got.indexOf(x) === -1 && x !== task.base) || task.words.find((x) => got.indexOf(x) === -1);
              if (!w) return;
              hint = { w: w, k: 1 };
            } else if (hint.k < hint.w.length - 1) hint.k++;
            else return;
            hintsHere++;
            ctx.sound.tap();
            ctx.status('Začátek slova je vidět šedě.');
            paint();
          });
          U.tap(giveUp, () => { if (!done) end(false); });
        });
      }
    }
  });
})();
