/* Posuvné sloupce — pět sloupců s písmeny. Tlačítky se sloupce posouvají nahoru a dolů a v rámečku
   se skládají slova o pěti písmenech (slovní zásoba, kombinování). Sady sloupců a slovník jsou
   v js/slova.js (Wikislovník, CC BY-SA 4.0). */
(function () {
  'use strict';
  const SM = window.SM;
  const U = SM.util;
  const h = U.h;
  const K = SM.kit;

  /* k = písmen ve sloupci, goal = kolik slov najít */
  const LEVELS = [{ k: 3, goal: 4 }, { k: 4, goal: 5 }, { k: 4, goal: 6 }, { k: 5, goal: 7 }, { k: 5, goal: 8 }];

  let DICT = null;
  function dict() {
    if (DICT) return DICT;
    const S = SM.slova;
    const common = S.bezna.split(' ');
    DICT = { five: common.filter((w) => w.length === 5), all: new Set(common.concat(S.dalsi.split(' '))) };
    return DICT;
  }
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

  /** Úloha: pět sloupců (pořadí písmen), výchozí natočení a běžná slova, která jdou složit (od nejčastějších). */
  function makeTask(k, goal) {
    const D = dict();
    for (let t = 0; t < 40; t++) {
      const cols = U.pick(SM.slova.sloupce[k]).split(' ').map((c) => U.shuffle([...c]));
      const words = D.five.filter((w) => [...w].every((c, i) => cols[i].indexOf(c) !== -1));
      if (words.length < goal + 2) continue;
      let off = null;
      for (let s = 0; s < 60; s++) { // v rámečku na začátku nesmí být slovo
        off = cols.map(() => U.randInt(0, k - 1));
        if (!D.all.has(cols.map((c, i) => c[off[i]]).join(''))) break;
      }
      return { cols: cols, off: off, words: words };
    }
    return null;
  }

  SM.registerGame({
    id: 'sloupce',
    name: 'Posuvné sloupce',
    domain: 'slova',
    trains: 'slovní zásobu a kombinování',
    short: 'Posouvejte sloupce, až v rámečku vznikne slovo.',
    duration: 'asi 3 minuty',
    pace: { per: 'na slovo' }, // rychlost pro přehled pokroku
    maxLevel: LEVELS.length,
    /** Jedna úloha dané úrovně (pro kontrolu generátoru). */
    gen(level) { const L = LEVELS[level - 1]; return makeTask(L.k, L.goal); },
    howTo(level, info) {
      const L = LEVELS[level - 1];
      const goal = info && info.short ? 3 : L.goal;
      return ['Máte pět sloupců, v každém ' + L.k + ' ' + U.plural(L.k, 'písmeno', 'písmena', 'písmen') + '. Písmena ve žlutém rámečku tvoří jeden řádek.',
        'Šipkami nad a pod sloupcem ho posunete o jedno písmeno nahoru nebo dolů. Můžete také klepnout přímo na písmeno, které chcete mít v rámečku.',
        'Posouvejte sloupce tak, aby v rámečku vzniklo slovo o pěti písmenech. Hra ho pozná sama.',
        'Najděte ' + goal + (goal < 5 ? ' různá slova' : ' různých slov') + '. Platí běžná slova v základním tvaru.',
        '„Nápověda“ označí modře začáteční písmena jednoho slova, „Nevím dál“ kolo ukončí.'];
    },
    async run(ctx) {
      const L = LEVELS[ctx.level - 1];
      const goal = ctx.short ? 3 : L.goal;
      const res = await round(makeTask(L.k, goal));
      const perf = U.clamp(Math.min(1, res.found / goal) - 0.08 * res.hints, 0, 1);
      const details = [];
      if (res.hints) details.push('Nápověda: ' + res.hints + '×');
      if (res.moves) details.push('Posunutí sloupců: ' + res.moves);
      ctx.finish({
        perf: perf, acc: perf,
        levelDelta: K.levelByAcc(perf, 0.85, 0.5),
        big: res.found + ' z ' + goal, bigLabel: 'slov jste našli',
        details: details, metric: { found: res.found, hints: res.hints, moves: res.moves }
      });

      function round(task) {
        return new Promise((resolve) => {
          ctx.clear();
          const D = dict();
          const k = task.cols[0].length;
          const off = task.off.slice();
          const got = [];
          let last = performance.now(), hintsHere = 0, moves = 0, hint = null, done = false, lastRow = '';

          const head = h('p', { class: 'kr-head' });
          const board = h('div', { class: 'sl-board', 'data-sol': task.words.join(' ') });
          const sum = h('div', { class: 'kr-sum', hidden: true });
          const box = h('div', { class: 'stack sloupce', 'data-goal': goal }, head, board, sum);
          ctx.stage.appendChild(box);
          const hintBtn = h('button', { class: 'btn btn-secondary btn-small', type: 'button' }, 'Nápověda');
          const giveUp = h('button', { class: 'btn btn-secondary btn-small', type: 'button' }, 'Nevím dál');
          ctx.foot.appendChild(h('div', { class: 'kr-actions' }, hintBtn, giveUp));
          ctx.status('Posouvejte sloupce šipkami.'); // dřív než měření místa

          // velikost políček; když se celý sloupec nevejde, ukazují se jen tři řádky kolem rámečku
          head.textContent = 'Nalezeno 0 z ' + goal + ': ' + Array.from({ length: goal }, () => 'SLOVO').join(', ');
          const btnH = 44;
          let avail = ctx.stage.clientHeight - head.offsetHeight - 2 * btnH - 2 * 4 - 24;
          const byW = (Math.min(ctx.size().w - 16, 400) - 4 * 8) / 5;
          let vis = k, arrows = true;
          if ((avail - 3 * (k - 1)) / k < 36 && k > 3) vis = 3;
          if ((avail - 6) / 3 < 30) { // ani tři řádky se šipkami: šipky pryč, posouvá se klepnutím na písmeno
            arrows = false;
            vis = 3;
            avail += 2 * btnH + 2 * 4;
            box.classList.add('no-arrows');
            ctx.status('Klepejte na písmena u rámečku.');
          }
          const c = Math.floor(U.clamp(Math.min((avail - 3 * (vis - 1)) / vis, byW), 30, 64));
          const f = Math.floor((vis - 1) / 2); // řádek s rámečkem
          board.style.setProperty('--sl', c + 'px');
          const cells = [], ups = [], downs = [];
          const colEls = task.cols.map((col, i) => {
            const up = h('button', { class: 'sl-move', type: 'button', 'aria-label': (i + 1) + '. sloupec nahoru', 'data-col': i, 'data-dir': 'up' }, '▲');
            const down = h('button', { class: 'sl-move', type: 'button', 'aria-label': (i + 1) + '. sloupec dolů', 'data-col': i, 'data-dir': 'down' }, '▼');
            U.tap(up, () => move(i, 1));
            U.tap(down, () => move(i, -1));
            ups.push(up); downs.push(down);
            const strip = h('div', { class: 'sl-strip' });
            cells[i] = [];
            for (let j = 0; j < vis; j++) {
              const cell = h('button', { class: 'sl-cell' + (j === f ? ' is-frame' : ''), type: 'button', tabindex: -1 });
              U.tap(cell, () => { if (j !== f) move(i, j - f); }); // klepnutí na písmeno ho posune do rámečku
              cells[i].push(cell);
              strip.appendChild(cell);
            }
            return h('div', { class: 'sl-col', 'data-letters': col.join('') }, arrows ? up : null, strip, arrows ? down : null);
          });
          colEls.forEach((el) => board.appendChild(el));
          if (box.scrollHeight > ctx.stage.clientHeight) box.style.maxHeight = ctx.stage.clientHeight + 'px'; // jinak se dá posunout
          paint();

          function row() { return task.cols.map((col, i) => col[off[i]]).join(''); }
          function paint() {
            task.cols.forEach((col, i) => {
              for (let j = 0; j < vis; j++) {
                const ch = col[((off[i] + j - f) % k + k) % k];
                cells[i][j].textContent = big(ch);
                cells[i][j].classList.toggle('is-hint', !!hint && i < hint.k && hint.w[i] === ch);
              }
              colEls[i].dataset.off = off[i];
            });
            paintHead(head, got, goal);
            box.dataset.found = got.join(' ');
          }
          function move(i, delta) {
            if (done) return;
            off[i] = ((off[i] + delta) % k + k) % k;
            moves++;
            ctx.sound.flip();
            paint();
            check();
          }
          function flash(cls) {
            cells.forEach((col) => col[f].classList.add(cls));
            ctx.after(900, () => cells.forEach((col) => col[f].classList.remove(cls)));
          }
          function check() {
            const w = row();
            if (w === lastRow) return;
            lastRow = w;
            if (task.words.indexOf(w) !== -1) {
              if (got.indexOf(w) !== -1) { ctx.status('Slovo ' + big(w) + ' už máte.'); return; }
              const now = performance.now();
              ctx.mark(true, (now - last) / SM.timeScale);
              last = now;
              got.push(w);
              ctx.sound.correct();
              flash('is-hit');
              ctx.status('Výborně: ' + big(w) + '!');
              if (hint && hint.w === w) hint = null;
              paint();
              if (got.length >= goal) end(true);
            } else if (D.all.has(w)) {
              ctx.status(big(w) + ': hledáme běžnější slova.');
            }
          }
          async function end(complete) {
            done = true;
            hint = null;
            box.classList.add('is-done');
            ups.concat(downs, hintBtn, giveUp).forEach((b) => { b.disabled = true; });
            cells.forEach((col) => col.forEach((b) => { b.disabled = true; }));
            paint();
            if (complete) { await ctx.sleep(900); ctx.feedback(true); }
            ctx.status(complete ? 'Výborně, máte ' + all(goal) + '!' : 'Kolo končí. Našli jste ' + got.length + ' ' + slov(got.length) + '.');
            const more = task.words.filter((w) => got.indexOf(w) === -1).slice(0, 8);
            board.hidden = true;
            box.style.maxHeight = '';
            if (more.length) sum.appendChild(h('p', null, 'Šlo složit i: ', h('strong', null, more.map(big).join(', '))));
            sum.hidden = false;
            await K.next(ctx, 'Pokračovat');
            resolve({ found: got.length, hints: hintsHere, moves: moves });
          }

          U.tap(hintBtn, () => {
            if (done) return;
            if (!hint) {
              const w = task.words.find((x) => got.indexOf(x) === -1);
              if (!w) return;
              hint = { w: w, k: 2 };
            } else if (hint.k < 4) hint.k++;
            else return;
            hintsHere++;
            ctx.sound.tap();
            ctx.status('Hledejte slovo s modrými písmeny.');
            paint();
          });
          U.tap(giveUp, () => { if (!done) end(false); });
        });
      }
    }
  });
})();
