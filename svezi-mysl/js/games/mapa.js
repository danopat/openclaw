/* Mapa Česka — nejdřív si hráč prohlédne kraje na mapě, pak odpovídá: jak se jmenuje zvýrazněný kraj,
   kde leží kraj se zadaným jménem, nebo ve kterém kraji je krajské město (paměť na místa, orientace).
   Hranice krajů jsou v js/mapa.js (Natural Earth, volné dílo). */
(function () {
  'use strict';
  const SM = window.SM;
  const U = SM.util;
  const h = U.h;
  const K = SM.kit;
  const NS = 'http://www.w3.org/2000/svg';

  /* kraje ve hře podle úrovně (velké a dobře rozlišitelné napřed) */
  const ORDER = ['jihocesky', 'stredocesky', 'jihomoravsky', 'moravskoslezsky', 'plzensky', 'ustecky', 'praha', 'vysocina', 'olomoucky',
    'karlovarsky', 'liberecky', 'kralovehradecky', 'pardubicky', 'zlinsky'];
  /* n = krajů ve hře, ask = druh otázek (name = vyber název, tap = najdi na mapě, mix = střídavě, city = krajské město), opts = možností */
  const LEVELS = [{ n: 4, ask: 'name', opts: 3 }, { n: 6, ask: 'name', opts: 4 }, { n: 9, ask: 'mix', opts: 4 }, { n: 14, ask: 'tap' }, { n: 14, ask: 'city' }];
  const COLORS = ['#f2c6a0', '#b9d7ea', '#c9e4c5', '#f4e3a1', '#d9c8ea', '#f6c9d3', '#b7e0dc', '#e6d3b3', '#c8cfee', '#f3d6b8', '#cde5b0', '#e2c4c4', '#bfe0f0', '#ead9a6'];
  const PRAHA_R = 15; // větší plocha pro klepnutí na Prahu (jednotky mapy)

  const kraje = () => SM.mapa.kraje;
  const byId = (id) => kraje().find((k) => k.id === id);
  const label = (k) => k.name;
  const short = (k) => k.name.replace(' kraj', '').replace('Kraj ', ''); // na tlačítka

  /** Otázky jedné hry: [{ kind: 'name' | 'tap' | 'city', id }] (pro kontrolu generátoru i hru). */
  function makeQuiz(L, count) {
    const ids = ORDER.slice(0, L.n);
    const pool = L.ask === 'city' ? ids.filter((id) => byId(id).city) : ids;
    const order = [];
    while (order.length < count) order.push.apply(order, U.shuffle(pool));
    return order.slice(0, count).map((id, i) => ({ kind: L.ask === 'mix' ? (i % 2 ? 'tap' : 'name') : L.ask, id: id }));
  }

  SM.registerGame({
    id: 'mapa',
    name: 'Mapa Česka',
    domain: 'pamet',
    trains: 'paměť na místa a orientaci na mapě',
    short: 'Prohlédněte si kraje a pak je poznejte na mapě.',
    duration: 'asi 3 minuty',
    pace: { per: 'na otázku' }, // rychlost pro přehled pokroku
    maxLevel: LEVELS.length,
    /** Otázky jedné hry dané úrovně (pro kontrolu generátoru). */
    gen(level) { return makeQuiz(LEVELS[level - 1], 8); },
    howTo(level) {
      const L = LEVELS[level - 1];
      const steps = ['Nejdřív si prohlédněte mapu. Klepnutím na kraj uvidíte jeho jméno, tlačítko „Další kraj“ je ukáže postupně.',
        'Až budete připraveni, klepněte na „Mám zapamatováno“.'];
      if (L.ask === 'name') steps.push('Pak se na mapě rozsvítí jeden kraj a vy vyberete jeho jméno.');
      else if (L.ask === 'mix') steps.push('Pak buď vyberete jméno rozsvíceného kraje, nebo klepnete na mapě na kraj, který hra jmenuje.');
      else if (L.ask === 'tap') steps.push('Pak klepnete na mapě na kraj, který hra jmenuje.');
      else steps.push('Pak hra jmenuje krajské město a vy klepnete na kraj, ve kterém leží.');
      steps.push('Na Prahu stačí klepnout zhruba, má větší plochu.');
      return steps;
    },
    async run(ctx) {
      const L = LEVELS[ctx.level - 1];
      const M = SM.mapa;
      const ids = ORDER.slice(0, L.n);
      const quiz = makeQuiz(L, ctx.short ? 5 : 8);
      let correct = 0;

      // mapa: kraje ve hře barevně, ostatní šedě; Praha má navíc kruh pro snazší klepnutí
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 ' + M.w + ' ' + M.h);
      svg.setAttribute('class', 'mp-svg');
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', 'Mapa krajů České republiky');
      const paths = {};
      kraje().forEach((k) => {
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', k.d);
        p.setAttribute('fill-rule', 'evenodd');
        p.setAttribute('class', 'mp-kraj' + (ids.indexOf(k.id) === -1 ? ' is-off' : ''));
        p.style.fill = ids.indexOf(k.id) === -1 ? '' : COLORS[ORDER.indexOf(k.id)];
        p.dataset.id = k.id;
        svg.appendChild(p);
        paths[k.id] = p;
      });
      const pr = byId('praha');
      const ring = document.createElementNS(NS, 'circle');
      ring.setAttribute('cx', pr.x); ring.setAttribute('cy', pr.y); ring.setAttribute('r', PRAHA_R);
      ring.setAttribute('class', 'mp-praha');
      ring.dataset.id = 'praha';
      if (ids.indexOf('praha') !== -1) svg.appendChild(ring);
      const city = document.createElementNS(NS, 'g');
      city.setAttribute('class', 'mp-city');
      svg.appendChild(city);
      const map = h('div', { class: 'mp-map' });
      map.appendChild(svg);
      const nameBox = h('p', { class: 'mp-name', 'aria-live': 'polite' });
      const nextBtn = h('button', { class: 'btn btn-secondary btn-small', type: 'button' }, 'Další kraj');
      const box = h('div', { class: 'stack mapa', 'data-ask': 'study' }, map, nameBox, nextBtn);

      let onTap = null;
      function regionAt(e) {
        const t = e.target;
        return t && t.dataset && t.dataset.id ? t.dataset.id : null;
      }
      U.tap(svg, (e) => { const id = regionAt(e); if (id && onTap) onTap(id); });
      function paintStudy(sel) {
        kraje().forEach((k) => paths[k.id].classList.toggle('is-sel', k.id === sel));
        ring.classList.toggle('is-sel', sel === 'praha');
        showCity(L.ask === 'city' && sel ? sel : null);
        if (!sel) { nameBox.textContent = 'Klepněte na kraj na mapě.'; nameBox.classList.add('is-empty'); return; }
        const k = byId(sel);
        nameBox.classList.remove('is-empty');
        nameBox.textContent = L.ask === 'city' && k.city && k.id !== 'praha' ? label(k) + ': ' + k.city : label(k);
      }
      function showCity(id) {
        city.textContent = '';
        const k = id && byId(id);
        if (!k || !k.city || k.id === 'praha') return;
        const c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', k.cx); c.setAttribute('cy', k.cy); c.setAttribute('r', 4.5);
        city.appendChild(c);
      }
      function size() {
        // mapa co nejširší, ale aby se pod ni vešlo jméno a tlačítko
        const room = ctx.stage.clientHeight - nameBox.offsetHeight - (nextBtn.hidden ? 0 : nextBtn.offsetHeight) - 48;
        const w = Math.floor(Math.min(ctx.size().w - 8, 560, room * M.w / M.h));
        map.style.width = Math.max(160, w) + 'px';
      }

      // 1) prohlížení
      ctx.progress('Prohlížení');
      ctx.stage.appendChild(box);
      ctx.status(L.ask === 'city' ? 'Prohlédněte si kraje a města.' : 'Prohlédněte si kraje.');
      nameBox.textContent = 'Jihomoravský kraj: České Budějovice'; // nejdelší řádek kvůli místu
      const studied = K.study(ctx, { label: 'Mám zapamatováno' }); // tlačítko dole musí být v patičce před měřením
      size();
      paintStudy(null);
      let tour = -1;
      onTap = (id) => { if (ids.indexOf(id) === -1) return; ctx.sound.tap(); tour = ids.indexOf(id); paintStudy(id); };
      U.tap(nextBtn, () => { tour = (tour + 1) % ids.length; ctx.sound.tap(); paintStudy(ids[tour]); });
      await studied;
      onTap = null;
      nextBtn.hidden = true;
      paintStudy(null);
      nameBox.textContent = '';
      nameBox.classList.add('is-empty');

      // 2) otázky
      for (let i = 0; i < quiz.length && ctx.alive; i++) {
        const q = quiz[i];
        const k = byId(q.id);
        ctx.progress('Otázka ' + (i + 1) + ' z ' + quiz.length);
        ctx.foot.textContent = '';
        box.dataset.ask = q.kind;
        box.dataset.target = q.id;
        kraje().forEach((x) => { paths[x.id].classList.remove('is-sel', 'is-ok', 'is-bad'); });
        ring.classList.remove('is-sel', 'is-ok', 'is-bad');
        showCity(null);
        let ok;
        if (q.kind === 'name') {
          paths[q.id].classList.add('is-sel');
          if (q.id === 'praha') ring.classList.add('is-sel');
          ctx.status('Jak se jmenuje rozsvícený kraj?');
          nameBox.textContent = '';
          const others = U.shuffle(ids.filter((x) => x !== q.id)).slice(0, L.opts - 1);
          const opts = U.shuffle([q.id].concat(others)).map((x) => ({ label: short(byId(x)), value: x }));
          const r = await K.choose(ctx, opts, { answer: q.id, layout: 'grid', cls: 'mp-opts' });
          ok = r.correct;
          paths[q.id].classList.remove('is-sel');
          paths[q.id].classList.add('is-ok');
          if (!ok) paths[r.value].classList.add('is-bad');
          nameBox.textContent = label(k);
        } else {
          const plural = ['Karlovy Vary', 'České Budějovice', 'Pardubice'].indexOf(k.city) !== -1;
          ctx.status(q.kind === 'city' ? 'Ve kterém kraji ' + (plural ? 'jsou ' : 'je ') + k.city + '?' : 'Klepněte na mapě: ' + label(k) + '.');
          nameBox.textContent = '';
          const t0 = performance.now();
          box.dataset.wait = '1';
          const pick = await new Promise((resolve) => { onTap = (id) => { if (ids.indexOf(id) === -1) return; onTap = null; resolve(id); }; });
          box.dataset.wait = '0';
          ok = pick === q.id;
          ctx.mark(ok, (performance.now() - t0) / SM.timeScale);
          ctx.feedback(ok);
          paths[q.id].classList.add('is-ok');
          if (q.id === 'praha') ring.classList.add('is-ok');
          if (!ok) { paths[pick].classList.add('is-bad'); if (pick === 'praha') ring.classList.add('is-bad'); }
          if (q.kind === 'city') showCity(q.id);
          nameBox.textContent = ok ? label(k) + (q.kind === 'city' ? ': ' + k.city : '') : 'Tohle je ' + label(byId(pick)) + '. Hledaný kraj svítí zeleně.';
        }
        nameBox.classList.remove('is-empty');
        if (ok) correct++;
        ctx.status(ok ? 'Správně!' : 'Tentokrát ne.');
        await ctx.sleep(ok ? 1100 : 2200);
      }

      const acc = correct / quiz.length;
      ctx.finish({
        perf: acc, acc: acc,
        levelDelta: K.levelByAcc(acc, 0.85, 0.6),
        big: correct + ' z ' + quiz.length, bigLabel: 'správných odpovědí',
        details: [], metric: { correct: correct }
      });
    }
  });
})();
