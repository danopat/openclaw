/* Křížovka s tajenkou — každý řádek je jedno slovo podle legendy a písmena ve žlutém sloupci dají
   po vyluštění tajenku (vybavování slov podle významu, slovní zásoba). Legendy jsou vlastní,
   tajenky sdílí s Osmisměrkou (SM.content.TAJENKY). */
(function () {
  'use strict';
  const SM = window.SM;
  const U = SM.util;
  const h = U.h;
  const K = SM.kit;

  /* Slovo a legenda. CH se píše jako dvě písmena. */
  const BANK = `KOČKA|Domácí zvíře, které mňouká
PES|Domácí hlídač, který štěká
KŮŇ|Jezdí se na něm v sedle
KRÁVA|Pase se na louce a dává mléko
OVCE|Stříháme z ní vlnu
KOZA|Domácí zvíře s bradkou, mečí
PRASE|Domácí zvíře, které chrochtá
SLEPICE|Snáší vejce
KOHOUT|Ráno kokrhá na dvoře
HUSA|Peče se na svatého Martina
KACHNA|Pták, který dělá kvák
KRÁLÍK|Ušák chovaný v kotci
MYŠ|Malý hlodavec, loví ji kočka
LIŠKA|Mazaná zrzavá šelma z bajek
ZAJÍC|Ušák, který běhá po poli
VLK|Šelma, která vyje na měsíc
MEDVĚD|Velká šelma, která má ráda med
JEŽEK|Zvířátko s bodlinami
VEVERKA|Zrzka, která skáče po stromech
SOVA|Noční pták, symbol moudrosti
ČÁP|Pták, který prý nosí děti
VRABEC|Malý hnědý pták, který čimčará
LABUŤ|Bílý pták s dlouhým krkem
KAPR|Ryba na vánoční stůl
ŠTIKA|Dravá ryba našich řek
RAK|Má klepeta a prý leze pozpátku
ŽÁBA|Kváká v rybníce
HAD|Plaz bez nohou
MOTÝL|Hmyz s barevnými křídly
VČELA|Hmyz, který dělá med
SLON|Velké zvíře s chobotem
LEV|Král zvířat s hřívou
TYGR|Velká pruhovaná kočka
OPICE|Leze po stromech a jí banány
ŽIRAFA|Zvíře s nejdelším krkem
DELFÍN|Chytrý mořský savec
OREL|Dravý pták, král oblohy
HOLUB|Pták z náměstí, symbol míru
DATEL|Pták, který ťuká do kmene
JELEN|Lesní zvíře s parožím
SRNA|Matka srnčete
KANEC|Divoký samec prasete
VEJCE|Snáší ho slepice
CHLÉB|Kupuje se celý bochník
ROHLÍK|Podlouhlé pečivo ke snídani
MÁSLO|Mažeme ho na chleba
SÝR|Vyrábí se z mléka, třeba eidam
MLÉKO|Bílý nápoj od krávy
MED|Sladkost od včel
CUKR|Sladí se jím káva
SŮL|Solí se jí polévka
POLÉVKA|Jí se lžící před hlavním jídlem
KNEDLÍK|Příloha ke svíčkové
GULÁŠ|Masité jídlo s paprikou
KOLÁČ|Pečivo s tvarohem nebo povidly
BÁBOVKA|Moučník z formy s dírou
BUCHTA|Pečivo s povidly z pekáče
JABLKO|Ovoce, které spadlo Newtonovi
HRUŠKA|Ovoce, má tvar jako žárovka
ŠVESTKA|Modré ovoce na povidla
JAHODA|Ovoce s jadérky na povrchu
MALINA|Červené ovoce z keře
BANÁN|Žluté ovoce, které mají opice
CITRON|Kyselé žluté ovoce
MRKEV|Oranžová zelenina pro zajíce
CIBULE|Při jejím krájení pláčeme
ČESNEK|Prý chrání před upíry
OKURKA|Zelenina, nakládá se do sklenic
RAJČE|Červená zelenina do salátu
PAPRIKA|Zelenina i koření do guláše
ZELÍ|Kysané se jí k vepřové pečeni
HOUBA|Roste v lese po dešti
KÁVA|Ranní nápoj z pražených zrn
ČAJ|Lístky zalité horkou vodou
PIVO|Zlatavý nápoj z chmele a sladu
VÍNO|Nápoj z hroznů
VODA|Pijeme ji, když máme žízeň
DORT|Moučník se svíčkami
PERNÍK|Vánoční pečivo s kořením
RÝŽE|Bílá zrnka, příloha k masu
MOUKA|Mele se ze zrní
DŮM|Bydlíme v něm
OKNO|Díváme se jím ven
DVEŘE|Vcházíme jimi do pokoje
STŮL|Jíme u něj
ŽIDLE|Sedíme na ní u stolu
POSTEL|Spíme v ní
SKŘÍŇ|Věšíme do ní šaty
LAMPA|Svítí na stole
KAMNA|Topí se v nich dřevem
KOMÍN|Jde jím kouř ze střechy
STŘECHA|Kryje dům shora
SKLEP|Místnost pod domem na brambory
PŮDA|Místnost pod střechou
ZAHRADA|Pěstujeme v ní zeleninu
PLOT|Ohraničuje zahradu
KLÍČ|Odemyká se jím zámek
HRNEC|Vaří se v něm polévka
TALÍŘ|Jíme z něj
LŽÍCE|Jíme jí polévku
NŮŽ|Krájí se jím chleba
HRNEK|Pijeme z něj čaj
KONVICE|Vaří se v ní voda na čaj
ZRCADLO|Vidíme v něm sami sebe
HODINY|Ukazují čas
RÁDIO|Vysílá zprávy a písničky
KOBEREC|Leží na podlaze
POLŠTÁŘ|Dáváme si ho pod hlavu
DEKA|Přikrýváme se jí
MÝDLO|Myjeme si jím ruce
RUČNÍK|Utíráme se jím
KOŠ|Hází se do něj odpadky
HLAVA|Na ní rostou vlasy
RUKA|Má pět prstů
NOHA|Chodíme po ní
OKO|Vidíme jím
UCHO|Slyšíme jím
NOS|Čicháme jím
ÚSTA|Jíme a mluvíme jimi
ZUB|Kousáme jím
SRDCE|Bije nám v hrudi
PRST|Je jich pět na ruce
KOLENO|Kloub uprostřed nohy
LOKET|Kloub uprostřed paže
VLASY|Stříhá je kadeřník
SLUNCE|Svítí ve dne na nebi
MĚSÍC|Svítí v noci na nebi
HVĚZDA|Třpytí se v noci na nebi
MRAK|Může z něj pršet
DÉŠŤ|Padá z mraků
SNÍH|Bílá peřina v zimě
LED|Zmrzlá voda
MLHA|Je v ní špatně vidět
VÍTR|Fouká a ohýbá stromy
BOUŘKA|Hřmí a blýská se
DUHA|Barevný oblouk po dešti
ŘEKA|Teče až do moře
MOŘE|Velká slaná voda
RYBNÍK|Chovají se v něm kapři
LES|Hodně stromů pohromadě
STROM|Má kmen a větve
LIST|Na podzim žloutne a opadá
KVĚT|Rozkvete na jaře
TRÁVA|Zelená na louce, sekáme ji
HORA|Vysoký kopec
KOPEC|Menší hora
SKÁLA|Lezou po ní horolezci
KÁMEN|Tvrdý kus horniny
PÍSEK|Je ho plno na pláži
JARO|Období, kdy kvetou stromy
LÉTO|Nejteplejší roční období
PODZIM|Roční období, kdy padá listí
ZIMA|Roční období se sněhem
RÁNO|Začátek dne
VEČER|Konec dne
NOC|Spíme v ní
TÝDEN|Má sedm dní
ROK|Má dvanáct měsíců
RŮŽE|Květina s trny
TULIPÁN|Jarní květina z Holandska
LÍPA|Národní strom Čechů
DUB|Strom, na kterém rostou žaludy
BŘÍZA|Strom s bílou kůrou
SMRK|Nejčastější strom našich lesů
KAŠTAN|Z jeho plodů jsou panáčci
MÁK|Modrá semínka na koláč
AUTO|Má čtyři kola a volant
VLAK|Jezdí po kolejích s vagony
TRAMVAJ|Jezdí po kolejích ve městě
KOLO|Šlape se na něm do pedálů
LOĎ|Pluje po vodě
LETADLO|Létá s cestujícími
MOST|Vede přes řeku
SILNICE|Jezdí po ní auta
MĚSTO|Velká obec s náměstím
VESNICE|Malá obec na venkově
KOSTEL|Má věž se zvony
ŠKOLA|Chodí do ní děti učit se
POŠTA|Posíláme z ní dopisy a balíky
OBCHOD|Nakupujeme v něm
HRAD|Starobylé sídlo králů na kopci
KNIHA|Čteme ji
NOVINY|Denní tisk
DOPIS|Píšeme ho a posíláme poštou
PERO|Píše se jím
TUŽKA|Píše se jí a dá se gumovat
PAPÍR|Píše se na něj
BRÝLE|Nosí je, kdo špatně vidí
DEŠTNÍK|Chrání nás před deštěm
KABÁT|Nosíme ho v zimě přes šaty
ČEPICE|Nosíme ji na hlavě v zimě
BOTY|Nosíme je na nohou
ŠÁLA|Nosíme ji kolem krku
SVETR|Pletený oděv z vlny
KOŠILE|Má knoflíky a límeček
SUKNĚ|Dámský oděv od pasu dolů
TAŠKA|Nosí se v ní nákup
KORUNA|Česká měna, nosí ji i král
MÍČ|Kope se do něj
PANENKA|Hračka pro holčičky
KYTARA|Nástroj se šesti strunami
HOUSLE|Hraje se na ně smyčcem
BUBEN|Bubnuje se na něj
ZVON|Zvoní na kostelní věži
SVÍČKA|Hoří na adventním věnci
SIRKA|Škrtneme jí a zapálíme oheň
OHEŇ|Hoří a hřeje
MÁMA|Jinak maminka
TÁTA|Jinak tatínek
BABIČKA|Maminka maminky nebo tatínka
DĚDA|Jinak dědeček
SESTRA|Dcera stejných rodičů
BRATR|Syn stejných rodičů
TETA|Sestra maminky nebo tatínka
STRÝC|Bratr maminky nebo tatínka
VNUK|Syn syna nebo dcery
LÉKAŘ|Léčí nemocné
KUCHAŘ|Vaří v restauraci
PEKAŘ|Peče chleba a rohlíky
HASIČ|Hasí požáry
UČITEL|Učí děti ve škole
KRÁL|Vládne v království
ČERT|Pohádková bytost z pekla
ANDĚL|Má křídla, chodí s Mikulášem
DRAK|Pohádková saň
ZPÍVAT|Co děláme s písní
TANČIT|Pohybovat se do rytmu hudby
ČÍST|Co děláme s knihou
PSÁT|Co děláme perem na papír
PLAVAT|Pohybovat se ve vodě
SPÁT|Co děláme v noci v posteli
VAŘIT|Připravovat jídlo na sporáku
PÉCT|Co děláme s koláčem v troubě
BĚŽET|Rychle se pohybovat po svých
SMÁT|Co děláme, když je legrace
PLAKAT|Co děláme, když je nám smutno`.split('\n').map((l) => { const [w, c] = l.split('|'); return { w: w, c: c }; });

  const letters = (t) => t.toUpperCase().replace(/[^A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]/g, '');
  /* rows = počet slov (podle délky tajenky), mode = výběr slova / skládání z písmen, extra = navíc písmen */
  const LEVELS = [{ min: 5, max: 6, mode: 'pick' }, { min: 7, max: 8, mode: 'pick' }, { min: 7, max: 9, mode: 'tiles', extra: 0 }, { min: 9, max: 11, mode: 'tiles', extra: 3 }];
  const SIDE = 5; // nejvýš 5 písmen vlevo i vpravo od sloupce s tajenkou

  /** Křížovka: tajenka, řádky {w, c, p} (p = pozice písmena tajenky ve slově), šířka vlevo a vpravo. */
  function makePuzzle(L) {
    const pool = SM.content.TAJENKY.filter((t) => letters(t).length >= L.min && letters(t).length <= L.max);
    for (let t = 0; t < 200; t++) {
      const taj = U.pick(pool);
      const used = [];
      const rows = [];
      for (const ch of letters(taj)) {
        const cands = [];
        BANK.forEach((b) => {
          if (used.indexOf(b.w) !== -1) return;
          for (let p = 0; p < b.w.length; p++) if (b.w[p] === ch && p <= SIDE && b.w.length - 1 - p <= SIDE) cands.push({ w: b.w, c: b.c, p: p });
        });
        if (!cands.length) break;
        const r = U.pick(cands);
        used.push(r.w);
        rows.push(r);
      }
      if (rows.length !== letters(taj).length) continue;
      const left = Math.max.apply(null, rows.map((r) => r.p));
      const right = Math.max.apply(null, rows.map((r) => r.w.length - 1 - r.p));
      return { taj: taj, rows: rows, left: left, right: right };
    }
    return null;
  }
  /** Dvě jiná slova stejné (nebo podobné) délky do nabídky. */
  function decoys(w, avoid) {
    const others = BANK.filter((b) => b.w !== w && avoid.indexOf(b.w) === -1);
    const same = U.shuffle(others.filter((b) => b.w.length === w.length));
    const near = U.shuffle(others.filter((b) => Math.abs(b.w.length - w.length) === 1));
    return same.concat(near).slice(0, 2).map((b) => b.w);
  }

  SM.registerGame({
    id: 'krizovka',
    name: 'Křížovka s tajenkou',
    domain: 'slova',
    trains: 'vybavování slov podle významu a slovní zásobu',
    short: 'Luštěte slova podle legendy, žlutý sloupec dá tajenku.',
    duration: 'asi 4 minuty',
    pace: { per: 'na slovo' }, // rychlost pro přehled pokroku
    maxLevel: LEVELS.length,
    /** Jedna křížovka dané úrovně (pro kontrolu generátoru). */
    gen(level) { return makePuzzle(LEVELS[level - 1]); },
    howTo(level, info) {
      const L = LEVELS[level - 1];
      const steps = ['Každý řádek křížovky je jedno slovo. Legenda k němu je nahoře, rozluštěná slova se vepisují do mřížky.'];
      if (L.mode === 'pick') steps.push('Vyberte správné slovo ze tří možností dole.');
      else steps.push('Slovo skládejte klepáním na písmena dole' + (L.extra ? '; tři písmena jsou navíc' : '') + '. „Vrátit“ smaže poslední písmeno, „Nápověda“ doplní jedno správné.');
      steps.push('Na jiný řádek se přepnete klepnutím na něj. CH se píše jako dvě písmena.');
      steps.push('Písmena ve žlutém sloupci dají shora dolů tajenku.');
      if (info && info.short) steps.push('V lekci je jedna malá křížovka.');
      return steps;
    },
    async run(ctx) {
      const L0 = LEVELS[ctx.level - 1];
      const L = ctx.short ? { min: 5, max: 6, mode: L0.mode, extra: L0.extra } : L0;
      const P = makePuzzle(L);
      const n = P.rows.length;
      const width = P.left + 1 + P.right;
      const state = P.rows.map(() => ({ done: false, typed: [], tries: 0, hints: 0, score: 0 }));
      let now = 0;
      const t0 = performance.now();
      let last = t0;

      const grid = h('div', { class: 'kz-grid', style: { gridTemplateColumns: 'auto repeat(' + width + ', var(--kc))' } });
      const cells = P.rows.map((r, i) => {
        const num = h('button', { class: 'kz-num', type: 'button', 'data-row': i, style: { gridRow: String(i + 1), gridColumn: '1' } }, (i + 1) + '.');
        grid.appendChild(num);
        U.tap(num, () => select(i));
        const start = P.left - r.p;
        return [...r.w].map((ch, j) => {
          const c = h('button', { class: 'kz-cell' + (j === r.p ? ' is-taj' : ''), type: 'button', 'data-row': i, tabindex: -1, style: { gridRow: String(i + 1), gridColumn: String(start + j + 2) } });
          U.tap(c, () => select(i));
          grid.appendChild(c);
          return c;
        });
      });
      const tajEl = h('p', { class: 'kz-taj', hidden: true });
      const box = h('div', { class: 'stack krizovka', 'data-rows': P.rows.map((r) => r.w).join(' '), 'data-mode': L.mode }, grid, tajEl);
      ctx.stage.appendChild(box);

      /* Velikost políček podle místa, které teď zbývá (legenda nahoře a ovládání dole se mění slovo od slova). */
      function fit(min) {
        box.style.maxHeight = '';
        const extra = tajEl.hidden ? 0 : tajEl.offsetHeight + 10;
        const room = ctx.stage.clientHeight - 20 - extra;
        const kc = Math.floor(U.clamp(Math.min((room - 3 * (n - 1)) / n, (ctx.size().w - 8 - 40) / width - 3), min || 16, 44));
        grid.style.setProperty('--kc', kc + 'px');
        if (box.scrollHeight > ctx.stage.clientHeight) box.style.maxHeight = ctx.stage.clientHeight + 'px'; // jinak se dá posunout
      }

      let answer = null; // ukončení čekání na odpověď u aktivního řádku
      function paint() {
        P.rows.forEach((r, i) => {
          const st = state[i];
          cells[i].forEach((c, j) => {
            c.textContent = st.done ? r.w[j] : (i === now ? st.typed[j] || '' : '');
            c.classList.toggle('is-now', i === now && !st.done);
            c.classList.toggle('is-done', st.done);
          });
        });
        box.dataset.now = now;
      }
      function select(i) {
        if (state[i].done || i === now || !answer) return;
        ctx.sound.tap();
        answer(i);
      }

      for (let guard = 0; guard < 200 && ctx.alive; guard++) {
        if (state[now].done) {
          const nx = state.findIndex((s, i) => !s.done && i > now);
          now = nx !== -1 ? nx : state.findIndex((s) => !s.done);
          if (now === -1) break;
        }
        ctx.progress('Slovo ' + (state.filter((s) => s.done).length + 1) + ' z ' + n);
        paint();
        const r = P.rows[now];
        ctx.status((now + 1) + '. ' + r.c);
        ctx.foot.textContent = '';
        const switched = await (L.mode === 'pick' ? askPick(now) : askTiles(now));
        if (switched != null) { now = switched; continue; }
        paint();
        await ctx.sleep(state[now].score > 0 ? 700 : 1600);
      }

      // tajenka
      ctx.foot.textContent = '';
      ctx.progress('');
      paint();
      grid.classList.add('is-solved');
      tajEl.textContent = P.taj;
      tajEl.hidden = false;
      ctx.sound.done();
      ctx.status('Tajenka je vyluštěná:');
      const goOn = K.next(ctx, 'Pokračovat');
      fit(12);
      await goOn;

      const perf = U.mean(state.map((s) => s.score));
      const clean = state.filter((s) => s.score === 1).length;
      const hints = state.reduce((a, s) => a + s.hints, 0);
      const details = ['Tajenka: ' + P.taj];
      if (hints) details.push('Nápověda: ' + hints + '×');
      ctx.finish({
        perf: perf, acc: perf,
        levelDelta: K.levelByAcc(perf, 0.85, 0.5),
        big: clean + ' z ' + n, bigLabel: 'slov bez chyby',
        details: details, metric: { clean: clean, hints: hints }
      });

      /* Výběr slova ze tří možností. Vrací index jiného řádku, když se hráč přepne, jinak null. */
      function askPick(i) {
        const r = P.rows[i];
        const st = state[i];
        return new Promise((resolve) => {
          let over = false;
          answer = (j) => { if (over) return; over = true; answer = null; resolve(j); };
          const opts = U.shuffle([r.w].concat(decoys(r.w, P.rows.map((x) => x.w)))).map((w) => ({ label: w, value: w }));
          const chosen = K.choose(ctx, opts, { answer: r.w, layout: 'col', cls: 'kz-opts' });
          fit();
          chosen.then((res) => {
            if (over) return;
            over = true;
            answer = null;
            st.done = true;
            st.score = res.correct ? 1 : 0;
            last = performance.now();
            resolve(null);
          });
        });
      }
      /* Skládání slova z písmen (u nejvyšší úrovně s písmeny navíc). Vrací index jiného řádku, když se hráč přepne. */
      function askTiles(i) {
        const r = P.rows[i];
        const st = state[i];
        const word = [...r.w];
        const pool = word.slice();
        const ABC = 'AAEEIIOOUKLMNPRSTVDBJZÁÍÉĚŘČŠŽŮÝ';
        for (let k = 0; k < (L.extra || 0); k++) pool.push(ABC[Math.floor(Math.random() * ABC.length)]);
        const tiles = U.shuffle(pool).map((ch) => h('button', { class: 'btn kz-tile', type: 'button', 'data-ch': ch }, ch));
        const backB = h('button', { class: 'btn btn-secondary btn-small', type: 'button' }, 'Vrátit');
        const hintB = h('button', { class: 'btn btn-secondary btn-small', type: 'button' }, 'Nápověda');
        ctx.foot.appendChild(h('div', { class: 'kz-answer' }, h('div', { class: 'kz-tiles' }, tiles), h('div', { class: 'kz-tools' }, backB, hintB)));
        fit();
        const picked = [];
        return new Promise((resolve) => {
          let over = false;
          const t1 = performance.now();
          function stop(v) { over = true; answer = null; resolve(v); }
          answer = (j) => { if (!over) { st.typed = []; stop(j); } };
          function sync() {
            st.typed = picked.map((k) => tiles[k].dataset.ch);
            tiles.forEach((b, k) => { b.disabled = over || picked.indexOf(k) !== -1; });
            backB.disabled = over || !picked.length;
            hintB.disabled = over;
            paint();
          }
          async function check() {
            if (st.typed.join('') === r.w) {
              ctx.mark(st.tries === 0 && st.hints === 0, (performance.now() - t1) / SM.timeScale);
              st.done = true;
              st.score = st.tries ? 0.5 : Math.max(0.25, 1 - 0.25 * st.hints);
              ctx.feedback(true);
              stop(null);
              sync();
              return;
            }
            st.tries++;
            ctx.sound.wrong();
            if (st.tries >= 2) {
              ctx.mark(false, (performance.now() - t1) / SM.timeScale);
              st.done = true;
              st.score = 0;
              ctx.status('Správně je ' + r.w + '.');
              stop(null);
              sync();
              return;
            }
            ctx.status('To není ono, zkuste to znovu.');
            await ctx.sleep(900);
            if (over) return;
            picked.length = 0;
            sync();
            ctx.status((i + 1) + '. ' + r.c);
          }
          tiles.forEach((b, k) => U.tap(b, () => {
            if (over || b.disabled || picked.length >= word.length) return;
            picked.push(k);
            ctx.sound.tap();
            sync();
            if (picked.length === word.length) check();
          }));
          U.tap(backB, () => { if (over || !picked.length || picked.length === word.length) return; picked.pop(); ctx.sound.tap(); sync(); });
          U.tap(hintB, () => {
            if (over || picked.length >= word.length) return;
            // nejdřív smazat špatně složený konec, pak doplnit další správné písmeno
            while (picked.length && picked.some((k, j) => tiles[k].dataset.ch !== word[j])) picked.pop();
            const need = word[picked.length];
            const k = tiles.findIndex((b, x) => picked.indexOf(x) === -1 && b.dataset.ch === need);
            if (k === -1) return;
            st.hints++;
            picked.push(k);
            ctx.sound.tap();
            sync();
            if (picked.length === word.length) check();
          });
          sync();
        });
      }
    }
  });
})();
