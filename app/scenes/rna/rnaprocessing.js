import { C, L, svgOpen, cam, FULL } from '../../kit.js';
import { kernEnvelop, kernporie, ptsBoog, eiwitPad, polII } from '../../bio.js';

/* kernenvelop bovenaan (ver weg, dus dun): dubbel membraan langs een flauwe boog, kernporie op x = 900 */
const ENV = ptsBoog(-50, 103, 800, 48, 1650, 103, 60);
const PORE_T = 950 / 1700;
const poreAt = (() => { const t = PORE_T, u = 1 - t; const y = u * u * 103 + 2 * u * t * 48 + t * t * 103, dy = 2 * u * (48 - 103) + 2 * t * (103 - 48); return [900, y, Math.atan2(dy, 1700) * 180 / Math.PI]; })();
/* bobbelig eiwit met naam (vaste vorm per naam) */
const seedOf = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h; };

/* RNA-processing: cap → splicing (2 transesterificaties) → knippen + poly(A) → export. Getekend op ~3 px per nucleotide. */
function sceneProcessing() {
  const T = (nl, en) => L({ nl, en });
  return svgOpen() + `
    <!-- kernenvelop met porie bovenaan -->
    <g data-node="kern" data-color="#7aa0d8" data-nolabel>${kernEnvelop(ENV, { closed: false, poriën: [PORE_T], w: 9, gap: 8, poreW: 24, npc: false })}</g>
    <g data-node="export" data-color="${C.prot}" data-label="${T('Kernporie · export', 'Nuclear pore · export')}">
      <rect x="870" y="${(poreAt[1] - 34).toFixed(1)}" width="60" height="68" fill="transparent"/>${kernporie(poreAt[0], poreAt[1], poreAt[2], { H: 26, poreW: 24 })}
    </g>
    <text x="1440" y="40" fill="${C.muted}" font-size="20" font-family="Inter" opacity=".7">${T('cytoplasma', 'cytoplasm')}</text>
    <text x="1440" y="150" fill="${C.muted}" font-size="20" font-family="Inter" opacity=".7">${T('nucleoplasma', 'nucleoplasm')}</text>

    <g data-node="rnapol" data-color="${C.prot}" data-label="${T('RNA-polymerase II', 'RNA polymerase II')}"><g id="pr-pol"></g></g><g data-node="dnahelix" data-color="${C.dna}" data-nolabel><g id="pr-dna"></g></g>
    <g id="pr-down"></g>
    <g data-node="splicing" data-color="${C.prot}" data-label="${T('Knipmachine (spliceosoom)', 'Cutting machine (spliceosome)')}"><g id="pr-intron"></g><g id="pr-snrnp"></g></g>
    <g data-node="rnaprocessing" data-nolabel><g id="pr-mrna"></g></g>
    <g data-node="capping" data-color="${C.rna}" data-label="${T("5′-cap", "5′ cap")}"><g id="pr-cap"></g></g>
    <g data-node="nmd" data-color="${C.prot}" data-label="${T('Merkteken bij de naad (EJC)', 'Seam marker (EJC)')}"><g id="pr-ejc"></g></g><rect id="pr-ejc-a" data-anchor="nmd" x="0" y="0" width="0" height="0" fill="transparent" pointer-events="none"/>
    <g data-node="polya" data-color="${C.rna}" data-label="${T('Knippen & poly(A)', 'Cleavage & poly(A)')}"><g id="pr-pa"></g></g>

    <g id="pr-legend" font-family="Inter" font-size="12" fill="${C.muted}">
      <rect x="60" y="850" width="26" height="8" rx="4" fill="${C.rna}"/><text x="94" y="858">${T('exon', 'exon')}</text>
      <rect x="160" y="852" width="26" height="4" rx="2" fill="#a9876f"/><text x="194" y="858">${T('intron', 'intron')}</text>
    </g>
  </svg>`;
}

function initProcessing(svg) {
  const $ = id => svg.getElementById(id);
  const T = (nl, en) => L({ nl, en });
  const Y = 520;
  // oorspronkelijke posities (px) langs het pre-mRNA; ~3 px per nucleotide
  const X = { cap: 146, e1: [160, 360], i1: [360, 680], br1: 590, e2: [680, 850], i2: [850, 1010], e3: [1010, 1200], utr: [1200, 1330], pas: [1250, 1292], cut: 1330, dse: [1362, 1404], down: [1330, 1500], pol: 1535 };
  const L1 = X.i1[1] - X.i1[0], L2 = X.i2[1] - X.i2[0];
  let ph = 0, P = 0, noTxt = false;   // noTxt: kleine namen weglaten als het mRNP verkleind naar de porie gaat
  const prog = i => (i < ph ? 1 : i === ph ? P : 0);   // 0..1 binnen stap i
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  // fs = lettergrootte; sub = kleine vakterm onder de rolnaam
  const pill = (x, y, w, h, txt, col = C.prot, op = 1, fs = 12, sub = '') => { if (op <= 0) return ''; const d = eiwitPad(x, y, w / 2 + 2, h / 2 + 2, seedOf(txt), .07);
    const tx = noTxt ? '' : sub ? `<text x="${x}" y="${y - 1}" font-size="${fs}" text-anchor="middle" fill="#fff" font-family="Inter" font-weight="600">${txt}</text><text x="${x}" y="${y + 10}" font-size="9" text-anchor="middle" fill="#e6dcff" font-family="Inter">${sub}</text>`
      : `<text x="${x}" y="${y + fs / 3}" font-size="${fs}" text-anchor="middle" fill="#fff" font-family="Inter" font-weight="600">${txt}</text>`;
    return `<g opacity="${op.toFixed(2)}"><path d="${d}" fill="#0b1224"/><path d="${d}" fill="${col}" fill-opacity=".85" stroke="${col}" stroke-width="1.5"/>${tx}</g>`; };
  const word = (x, y, s, col, size = 13, op = 1) => op <= 0 ? '' : `<text x="${x.toFixed(1)}" y="${y}" font-size="${size}" text-anchor="middle" fill="${col}" font-family="Inter" font-weight="600" opacity="${op.toFixed(2)}">${s}</text>`;
  const seg = (x0, x1, y, col, w) => `<line x1="${x0.toFixed(1)}" y1="${y}" x2="${x1.toFixed(1)}" y2="${y}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  const txt = (x, y, s, col = C.text, size = 12) => `<text x="${x.toFixed(1)}" y="${y}" font-size="${size}" text-anchor="middle" fill="${col}" font-family="JetBrains Mono" font-weight="600">${s}</text>`;

  function draw() {

    // 2de transesterificatie: exon 1 (vrij 3′-OH, vastgehouden door U5) schuift onder de lus door naar de 3′-splitsplaats;
    // de exonverbinding en het vrijkomen van de lariat zijn één reactie, dus de lariat komt pas los op het moment dat de exonen raken
    const win = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
    const lig1 = ease(win(prog(5), 0, .55)), lig2 = ease(prog(6));        // exon 1 schuift naar exon 2; daarna exon 1+2 naar exon 3
    const off = x => x + (x <= X.e1[1] + .1 ? lig1 * L1 : 0) + (x <= X.e2[1] + .1 ? lig2 * L2 : 0);
    const cut = prog(8) > .35, gone = ease(prog(10));
    // stap 11: het mRNP wordt met de 5′-kant (cap + CBC) voorop naar de kernporie gebracht en blijft daar aan de korf liggen
    const cap0 = off(X.cap), sc = 1 - .4 * gone, poreIn = poreAt[1] + 62;
    const dx = cap0 + (900 - cap0) * gone - sc * cap0, dy = Y + (poreIn - Y) * gone - sc * Y;
    const upT = gone > 0 ? `translate(${dx.toFixed(1)} ${dy.toFixed(1)}) scale(${sc.toFixed(3)})` : '';
    const lab = (1 - Math.min(1, gone * 2.5)).toFixed(2);
    noTxt = gone > .35;   // kleine labels vervagen bij het verkleinen
    const up = `transform="${upT}"`;

    // mRNA-exonen (+ 3′-UTR)
    let m = `<g ${up}>`;
    m += seg(off(X.e1[0]), off(X.e1[1]), Y, C.rna, 9) + seg(off(X.e2[0]), off(X.e2[1]), Y, C.rna, 9) + seg(X.e3[0], X.e3[1], Y, C.rna, 9);
    m += seg(X.utr[0], X.utr[1], Y, '#d9854a', 6);
    m += `<g opacity="${lab}">` + txt(off((X.e1[0] + X.e1[1]) / 2), Y + 34, 'exon 1', C.rna) + txt(off((X.e2[0] + X.e2[1]) / 2), Y + 34, 'exon 2', C.rna) + txt((X.e3[0] + X.e3[1]) / 2, Y + 34, 'exon 3', C.rna);
    m += txt((X.pas[0] + X.pas[1]) / 2, Y + 18, 'AAUAAA', '#ffb27a', 13) + txt(X.utr[0] + 30, Y + 34, "3′-UTR", '#d9854a', 13) + '</g>';
    // poly(A)-staart
    const pa = ease(prog(9));
    if (ph >= 9) {
      const len = 150 * Math.min(1, pa + (ph > 9 ? 1 : 0));
      // de staart buigt omhoog, weg van het DNA en Pol II
      m += `<path d="M${X.cut},${Y} q${len * .4},${-len * .02} ${len * .7},${-len * .1} t${len * .3},${-len * .06}" stroke="#ffb27a" stroke-width="5" fill="none" stroke-dasharray="2 3"/>`;
      for (let k = 12; k < len; k += 26) m += `<path d="${eiwitPad(X.cut + k * .95, Y - k * .12 - 9, 7, 6, 30 + k, .09)}" fill="${C.prot}" fill-opacity=".75" stroke="${C.prot}" stroke-width="1"/>`;   // PABPN1 op de staart
      if (len > 60) m += `<g opacity="${lab}">` + txt(X.cut + 90, Y + 22, 'poly(A)', '#ffb27a', 12) + '</g>';
    }
    m += `</g>`;
    // stap 11: grote namen bij het ingepakte mRNA aan de kernporie (de kleine namen zijn dan weg)
    const fin = Math.min(1, Math.max(0, (gone - .7) / .3));
    if (fin > 0) {
      const mx = x => dx + sc * x, my = dy + sc * Y;
      m += word(mx(off(X.cap)) - 6, my + 34, T('kapje voorop', 'cap first'), '#ffb27a', 15, fin)
        + word(mx((off(X.e1[0]) + X.e3[1]) / 2), my + 34, T('exonen aan elkaar', 'exons joined'), C.rna, 15, fin)
        + word(mx((off(X.e1[1]) + off(X.e2[1])) / 2 - 66), my - 30, T('eiwitten blijven erop', 'proteins stay on'), '#b9a6ff', 13, fin)
        + word(mx(X.cut + 90), my + 34, T('poly(A)-staart', 'poly(A) tail'), '#ffb27a', 15, fin);
    }
    $('pr-mrna').innerHTML = m;

    // 5′-cap (+ CBC)
    const capOp = Math.min(1, prog(0) * 1.6), capX = off(X.cap);
    $('pr-cap').innerHTML = `<g ${up}>`
      + pill(capX + 46, Y - 19, 124, 26, 'RNGTT · RNMT', C.prot, ph === 0 ? 1 - Math.max(0, (prog(0) - .75) / .25) : 0)   // het capenzym ligt op het 5′-uiteinde, het kapje in zijn greep
      + pill(capX + 22, Y - 21, 76, 30, T('kapbinder', 'cap binder'), '#6f5bd6', ph >= 1 ? 1 : 0, 11, 'CBC')                // CBC zit op het kapje en het RNA
      + (capOp > 0 ? `<g opacity="${capOp}"><circle cx="${capX}" cy="${Y}" r="13" fill="#ffb27a" stroke="${C.rna}" stroke-width="2"/><text x="${capX}" y="${Y + 4}" font-size="9" text-anchor="middle" fill="#3a1a05" font-family="Inter" font-weight="700" opacity="${lab}">m⁷G</text></g>` : '')
      + `<g opacity="${lab}">` + txt(capX - 10, Y + 30, "5′", C.text, 13) + `</g></g>`;

    // introns: intron 1 vormt de lariat, intron 2 wordt korter en verdwijnt
    const lar = ease(prog(4));                                // 0 = recht, 1 = lariat
    const LIFT = 105;                                         // de vrije lasso stijgt op, maar blijft in beeld
    const rel = ease(win(prog(5), .55, 1));                   // lariat komt vrij, tegelijk met de exonverbinding
    let intr = '';
    if (ph <= 5) {
      const a0 = X.i1[0], bx = X.br1, a1 = X.i1[1], r = (bx - a0) / (2 * Math.PI);
      const cx = bx, cy = Y - 18 - r;
      let d = '';
      for (let k = 0; k <= 40; k++) {
        const f = k / 40, sx = a0 + f * (bx - a0), sy = Y;
        const ang = Math.PI / 2 + f * 2 * Math.PI;             // cirkel die sluit aan het vertakkingspunt
        const lx = cx + r * Math.cos(ang) * -1, ly = cy + r * Math.sin(ang);
        const px = sx + (lx - sx) * lar, py = sy + (ly - sy) * lar;
        d += `${k ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`;
      }
      d += `L${bx},${Y - 18 * lar} L${a1},${Y}`;
      intr += `<g transform="translate(0 ${(-LIFT * rel).toFixed(1)})" opacity="${(1 - rel * .55).toFixed(2)}">
        <path d="${d}" stroke="#a9876f" stroke-width="4" fill="none" stroke-linejoin="round"/>
        ${txt(a0 + 14, ph > 3 || (ph === 3 && prog(3) > .5) ? Y + 22 : Y - 14, lar < .3 ? 'GU' : '', '#ffc247', 11)}
        ${word(a0 + 44, Y - 32, T('begin intron', 'intron start'), '#ffc247', 13, ph === 1 ? Math.min(1, prog(1) * 3) : ph === 2 ? 1 - Math.min(1, prog(2) * 4) : 0)}
        ${word(a1 - 40, Y - 32, T('einde intron', 'intron end'), '#ffc247', 13, ph === 1 ? Math.min(1, prog(1) * 3) : ph === 2 ? 1 - Math.min(1, prog(2) * 4) : 0)}
        ${word(cx + r + 34, cy + 5, 'lasso', '#c9a98f', 14, lar > .6 ? (lar - .6) / .4 : 0)}
        <circle cx="${bx}" cy="${(Y - 18 * lar).toFixed(1)}" r="10" fill="#5ad17a" stroke="#0b1224" stroke-width="1.5"/>${txt(bx, Y - 18 * lar + 4.5, 'A', '#0b1224', 13)}
        ${txt(a1 - 14, Y - 14, 'AG', '#ffc247', 11)}
      </g>`;
    }
    if (ph <= 6) {
      const s2 = off(X.i2[0]), e2 = X.i2[1];
      if (e2 - s2 > 2) intr += `<g opacity="${(1 - lig2).toFixed(2)}">${seg(s2, e2, Y, '#a9876f', 4)}${lig2 < .2 ? txt(s2 + 14, Y - 14, 'GU', '#ffc247', 11) + txt(e2 - 16, Y - 14, 'AG', '#ffc247', 11) : ''}</g>`;
      if (ph === 6) {   // het tweede intron vertrekt als lasso, nog in zijn (kleiner getekend) spliceosoom, van de nieuwe naad omhoog
        const lo = Math.min(1, prog(6) * 4) * (1 - .45 * ease(win(prog(6), .7, 1))), lx = e2 - 24, ly = Y - 34 - 60 * lig2, lr = 15;
        intr += `<g opacity="${lo.toFixed(2)}"><ellipse cx="${lx}" cy="${(ly + 4).toFixed(1)}" rx="40" ry="32" fill="rgba(155,123,255,.13)" stroke="${C.prot}" stroke-width="2" stroke-dasharray="6 4"/>`
          + `<circle cx="${lx}" cy="${(ly - 6).toFixed(1)}" r="${lr}" fill="none" stroke="#a9876f" stroke-width="3.5"/><path d="M${lx + 6},${(ly + lr - 7).toFixed(1)} q14,10 22,20" stroke="#a9876f" stroke-width="3.5" fill="none"/>`
          + `<circle cx="${lx + 4}" cy="${(ly + lr - 8).toFixed(1)}" r="6" fill="#5ad17a" stroke="#0b1224" stroke-width="1.2"/></g>`;
      }
    }
    $('pr-intron').innerHTML = intr;

    // snRNP's rond intron 1
    const fadeIn = (i, t0 = 0) => Math.min(1, Math.max(0, (prog(i) - t0) * 3));
    const u1 = ph < 1 ? 0 : ph <= 2 ? fadeIn(1) : ph === 3 ? 1 - prog(3) * 1.5 : 0;
    const u2af = ph < 1 ? 0 : ph === 1 ? fadeIn(1) : ph === 2 ? 1 - prog(2) * 2 : 0;   // U2AF verlaat het complex al zodra U2 stevig zit (complex A)
    const u2 = ph < 1 ? 0 : ph === 1 ? fadeIn(1, .4) : ph <= 5 ? 1 - (ph === 5 ? prog(5) : 0) : 0;
    const tri = ph < 2 ? 0 : ph === 2 ? fadeIn(2) : ph <= 5 ? 1 - (ph === 5 ? prog(5) : 0) : 0;
    const u4 = ph < 2 ? 0 : ph === 2 ? fadeIn(2) : ph === 3 ? 1 - prog(3) * 1.5 : 0;
    const lyUp = -LIFT * rel;
    let sn = '';
    // U1 op de 5′-splitsplaats (GU), U2 op het vertakkings-A, U2AF op (Py)n + AG: alle drie onder tegen het RNA.
    // Het tri-snRNP (U4/U6·U5) zakt in stap 3 op het intron tussen U1 en U2; samen vormen ze één complex (gestippelde rand).
    const triDrop = ph === 2 ? -90 * (1 - ease(Math.min(1, prog(2) * 1.4))) : 0;
    const act = ph < 3 ? 0 : ph === 3 ? ease(prog(3)) : 1;    // U6 neemt de 5′-splitsplaats over van U1
    if (tri > 0) sn += `<g opacity="${tri.toFixed(2)}" transform="translate(0 ${(lyUp + triDrop).toFixed(1)})"><ellipse cx="${(X.i1[0] + X.br1) / 2 + 10}" cy="${Y - 4}" rx="${(X.br1 - X.i1[0]) / 2 + 58}" ry="54" fill="rgba(155,123,255,.13)" stroke="${C.prot}" stroke-width="2" stroke-dasharray="6 4"/></g>`;
    sn += `<g transform="translate(0 ${lyUp.toFixed(1)})">`;
    sn += pill(X.i1[0] + 12, Y + 14 + (ph === 3 ? 40 * ease(prog(3)) : 0), 44, 24, 'U1', '#8e6cf0', Math.max(0, u1), 10);
    // stap 6: U2 blijft aan het vertakkings-A (rechts ervan, op het intron) en gaat eerst opzij en dan omhoog uit de baan,
    // zodat exon 1 (en zijn label) er vrij onderdoor kan zonder dat U2 over het A schuift
    const u2Dx = ph >= 5 ? 40 * ease(win(prog(5), 0, .15)) : 0, u2Up = ph >= 5 ? 44 * ease(win(prog(5), .12, .3)) : 0;
    sn += pill(X.br1 + u2Dx, Y + 26 - 18 * lar - u2Up, 44, 24, 'U2', '#6f5bd6', Math.max(0, u2), 10);
    sn += pill((X.br1 + X.i1[1]) / 2 + 12, Y + 14, 60, 22, 'U2AF', '#5a4bb8', Math.max(0, u2af), 10);
    sn += `<g transform="translate(0 ${triDrop.toFixed(1)})">`;
    sn += pill(X.i1[0] + 190, Y - 16 - (ph === 3 ? 60 * prog(3) : 0), 50, 24, 'U4', '#5a4bb8', Math.max(0, u4), 10);
    sn += `</g>`;
    sn += `</g>`;
    // U6·U5 gaat niet mee omhoog met de lasso: het blijft op het vrije 3′-uiteinde van exon 1 en schuift ermee naar exon 2
    sn += `<g transform="translate(0 ${triDrop.toFixed(1)})">` + pill(off(X.i1[0]) + 100 - 70 * act, Y - 16 + 8 * act, 86, 24, 'U6·U5', '#8e6cf0', tri, 10) + `</g>`;
    $('pr-snrnp').innerHTML = sn;

    // EJC ~20–24 nt stroomopwaarts van elke exon-exonjunctie
    const ejc = [];
    if (ph >= 5 && lig1 > .95 && rel > .6) ejc.push(off(X.e1[1]) - 66);   // EJC pas zichtbaar als de lariat weg is (anders overlapt het met U2)
    if (ph >= 6 && lig2 > .95) ejc.push(off(X.e2[1]) - 66);
    $('pr-ejc').innerHTML = `<g ${up}>` + ejc.map(x => pill(x, Y - 15, 44, 20, 'EJC', '#7a62e0')).join('') + `</g>`;
    // label 'EJC → NMD-controle' boven de laatst gevormde EJC (niet boven het midden van de groep, dat soms buiten beeld valt)
    const ea = $('pr-ejc-a'), ex = ejc.length ? ejc[ejc.length - 1] : 0;
    const eOn = ejc.length && ph < 10;   // stap 11: geen los zwevend label boven het verkleinde mRNP
    ea.setAttribute('x', ex - 22); ea.setAttribute('y', Y - 25); ea.setAttribute('width', eOn ? 44 : 0); ea.setAttribute('height', eOn ? 20 : 0);
    if (upT) ea.setAttribute('transform', upT); else ea.removeAttribute('transform');

    // 3′-uiteinde: CPSF/CstF, knippen, PAP, Xrn2-torpedo op het stroomafwaartse RNA, Pol II
    const f3 = ph < 7 ? 0 : ph === 7 ? fadeIn(7) : ph <= 9 ? 1 : 0;
    const cstf = ph < 7 ? 0 : ph === 7 ? fadeIn(7) : ph === 8 ? 1 - prog(8) : 0;
    let p3 = `<g ${up}>`;
    p3 += pill((X.pas[0] + X.pas[1]) / 2, Y - 15, 64, 24, 'CPSF', '#8e6cf0', f3);   // CPSF zit op AAUAAA (de letters staan onder het RNA)
    p3 += `</g>`;
    p3 += pill((X.dse[0] + X.dse[1]) / 2, Y - 12, 60, 22, 'CstF', '#5a4bb8', cstf);   // CstF op het GU-rijke RNA stroomafwaarts van de knipplaats
    if (ph === 8 && prog(8) > .3 && prog(8) < .6) p3 += `<path d="M${X.cut - 10},${Y - 22} l20,44 M${X.cut + 10},${Y - 22} l-20,44" stroke="#fff" stroke-width="3" opacity=".9"/>`;
    if (ph === 9) { const tl = 150 * ease(prog(9)); p3 += pill(X.cut + tl - 6, Y - .16 * tl - 12, 50, 22, 'PAP', '#6f5bd6'); }   // PAP zit op het 3′-uiteinde van de groeiende staart
    $('pr-pa').innerHTML = p3;

    // stroomafwaarts RNA naar Pol II + Xrn2
    const chew = ph < 8 ? 0 : ph === 8 ? Math.max(0, (prog(8) - .45) / .55) * .5 : ph === 9 ? .5 + .5 * prog(9) : 1;
    const polOp = ph < 9 ? 1 : ph === 9 ? 1 - Math.max(0, (prog(9) - .6) / .4) : 0;
    let dn = '';
    const ds = cut ? X.cut + 6 + chew * (X.down[1] - X.cut) : X.cut;
    if (!cut) dn += seg(X.cut, X.down[1], Y, '#c07a4a', 5);
    else if (ds < X.down[1] - 2) dn += seg(ds, X.down[1], Y, '#c07a4a', 5) + `<g opacity="${polOp.toFixed(2)}">${pill(ds - 4, Y - 14, 52, 22, 'Xrn2', '#5a4bb8')}</g>`;
    dn += txt((X.dse[0] + X.dse[1]) / 2, Y + 20, ph < 9 ? L({ nl: 'GU-rijk', en: 'GU-rich' }) : '', '#c07a4a', 10);
    $('pr-down').innerHTML = dn;
    // Pol II zit op het DNA (dat er dwars door loopt); het RNA komt er aan de linkerkant uit
    // Pol II in de app-vorm (bio.js): klem boven, kaak onder, het DNA (y = Y + 18) loopt door de geul
    $('pr-pol').innerHTML = polOp > 0 ? polII(X.pol, Y + 18, 56, 26, { op: polOp, gul: 11, hoog: 2.3, vul: .28, achter: .7, uit: .35, seed: 22, label: 'Pol II', fs: 12, lc: C.text, labelY: -38 }) : '';
    $('pr-dna').innerHTML = polOp > 0 ? `<linearGradient id="pr-dnag" gradientUnits="userSpaceOnUse" x1="${X.pol - 210}" y1="0" x2="${X.pol - 110}" y2="0"><stop offset="0" stop-color="${C.dna}" stop-opacity="0"/><stop offset="1" stop-color="${C.dna}"/></linearGradient>` +
      `<path d="M${X.pol - 210},${Y + 34} H${X.pol - 120}" stroke="url(#pr-dnag)" stroke-width="5" opacity="${polOp.toFixed(2)}"/><path d="M${X.pol - 120},${Y + 34} C${X.pol - 60},${Y + 34} ${X.pol - 40},${Y + 18} ${X.pol},${Y + 18} S${X.pol + 60},${Y + 34} 1650,${Y + 34}" stroke="${C.dna}" stroke-width="5" fill="none" opacity="${polOp.toFixed(2)}"/>` : '';
  }
  return { update(t, s) { ph = s.step; P = s.p; draw(); } };
}


export default {
  id: 'rnaprocessing',
  title: { nl: 'RNA-processing', en: 'RNA processing' }, scale: '≈ 50 nm',
  time: { nl: 'seconden – minuten (hier vertraagd)', en: 'seconds – minutes (slowed down here)' },
  org: { nl: 'mens (Pol II-transcripten)', en: 'human (Pol II transcripts)' },
  legend: [[C.rna, 'exon'], ['#a9876f', 'intron'], ['#ffb27a', { nl: 'm⁷G-cap / poly(A)', en: 'm⁷G cap / poly(A)' }], [C.prot, { nl: "snRNP's & processingfactoren", en: 'snRNPs & processing factors' }], [C.dna, 'DNA']],
  extra: {
    nl: `<p style="font-size:13px;color:#93a0bb">Kern van de zaak: splicing = <b>twee transesterificaties</b>. Eerst valt de 2′-OH van het vertakkingspunt-A de 5′-splicesite aan (lariat), daarna de vrije 3′-OH van exon 1 de 3′-splicesite. De katalyse gebeurt door RNA (U2/U6): het spliceosoom is een ribozym.</p>`,
    en: `<p style="font-size:13px;color:#93a0bb">The key point: splicing = <b>two transesterifications</b>. First the 2′-OH of the branch-point A attacks the 5′ splice site (lariat), then the free 3′-OH of exon 1 attacks the 3′ splice site. Catalysis is carried out by RNA (U2/U6): the spliceosome is a ribozyme.</p>` },
  simplified: {
    nl: "De stappen staan na elkaar, maar in de cel overlappen ze en gebeuren ze grotendeels terwijl Pol II nog transcribeert. Het spliceosoom bevat ook meer dan 100 eiwitten (o.a. Prp8, helicasen) die niet getekend zijn; de U-snRNP's zijn bolletjes. De poly(A)-staart en afstanden zijn niet op schaal (~3 px per nt). Echte structuren: PDB 5YZG (humaan C-complex na stap 1), 5XJC (C*-complex vlak voor de exonligatie).",
    en: 'The steps are shown one after another, but in the cell they overlap and happen largely while Pol II is still transcribing. The spliceosome also contains more than 100 proteins (e.g. Prp8, helicases) that are not drawn; the U snRNPs are shown as blobs. The poly(A) tail and distances are not to scale (~3 px per nt). Real structures: PDB 5YZG (human C complex after step 1), 5XJC (C* complex just before exon ligation).' },
  parts: [
    { c: C.muted, t: { nl: 'cytoplasma', en: 'cytoplasm' }, m: ['nucleoplasma', 'nucleoplasm'], d: { nl: 'Boven de dubbele kernwand ligt het celvocht (cytoplasma), eronder de binnenkant van de kern, waar alles hier gebeurt.', en: 'Above the double nuclear envelope lies the cell fluid (cytoplasm), below it the inside of the nucleus, where everything here happens.' },
      p: { nl: 'Cytoplasma en nucleoplasma, gescheiden door de kernenvelop; RNA-processing gebeurt co-transcriptioneel in het nucleoplasma.', en: 'Cytoplasm and nucleoplasm, separated by the nuclear envelope; RNA processing occurs co-transcriptionally in the nucleoplasm.' } },
    { c: C.prot, t: 'Pol II', d: { nl: 'Het enzym dat het DNA (blauw) afleest en het RNA maakt. Het RNA komt er links uit.', en: 'The enzyme that reads the DNA (blue) and makes the RNA. The RNA comes out on the left.' },
      p: { nl: 'RNA-polymerase II; zijn CTD koppelt capping, splicing en 3′-processing aan de transcriptie.', en: 'RNA polymerase II; its CTD couples capping, splicing and 3′ processing to transcription.' } },
    { c: '#ffb27a', t: 'm⁷G', m: ['kapje voorop', 'cap first'], d: { nl: 'Het kapje op de kop van het RNA: een speciale G-bouwsteen die het RNA beschermt. Het gaat voorop naar de kernporie.', en: 'The cap on the head of the RNA: a special G building block that protects the RNA. It goes first towards the nuclear pore.' },
      p: { nl: '7-methylguanosine-cap, via een 5′-5′-trifosfaatbrug gebonden; beschermt tegen 5′-exonucleasen en stuurt splicing, export en translatie.', en: '7-methylguanosine cap, attached via a 5′-5′ triphosphate bridge; protects against 5′ exonucleases and promotes splicing, export and translation.' } },
    { c: C.prot, t: 'RNGTT · RNMT', d: { nl: 'De twee enzymen die het kapje maken en erop zetten.', en: 'The two enzymes that make the cap and put it on.' },
      p: { nl: 'RNGTT (RNA-trifosfatase + guanylyltransferase) en RNMT (guanine-N7-methyltransferase).', en: 'RNGTT (RNA triphosphatase + guanylyltransferase) and RNMT (guanine-N7 methyltransferase).' } },
    { c: '#6f5bd6', t: { nl: 'kapbinder', en: 'cap binder' }, m: ['CBC'], d: { nl: 'Een eiwit dat op het kapje gaat zitten en het mee de kern uit begeleidt.', en: 'A protein that sits on the cap and escorts it out of the nucleus.' },
      p: { nl: 'Cap-binding complex (CBP80–CBP20); bevordert splicing van het eerste intron en mRNA-export.', en: 'Cap-binding complex (CBP80–CBP20); promotes splicing of the first intron and mRNA export.' } },
    { c: C.rna, t: 'exon', m: ['exon 1', 'exon 2', 'exon 3', 'exonen aan elkaar', 'exons joined'], d: { nl: 'De dikke oranje stukken: de delen die in het mRNA blijven. Na het knippen worden ze aan elkaar geplakt.', en: 'The thick orange pieces: the parts that stay in the mRNA. After cutting they are joined together.' },
      p: { nl: 'Exonen; worden door splicing geligeerd tot het rijpe mRNA.', en: 'Exons; ligated by splicing into the mature mRNA.' } },
    { c: '#a9876f', t: 'intron', m: ['begin intron', 'einde intron', 'intron start', 'intron end'], d: { nl: 'De dunne bruine tussenstukken die eruit geknipt worden.', en: 'The thin brown stretches in between that are cut out.' },
      p: { nl: 'Introns; worden als lariat verwijderd en daarna afgebroken.', en: 'Introns; removed as lariats and then degraded.' } },
    { c: '#ffc247', t: 'GU', m: ['AG'], d: { nl: 'De letters aan het begin (GU) en het einde (AG) van een intron. Zo herkent de knipmachine waar ze moet knippen.', en: 'The letters at the start (GU) and the end (AG) of an intron. This is how the cutting machine knows where to cut.' },
      p: { nl: 'Geconserveerde dinucleotiden van de 5′-splitsplaats (GU) en de 3′-splitsplaats (AG) (GU-AG-regel).', en: 'Conserved dinucleotides of the 5′ splice site (GU) and the 3′ splice site (AG) (GU-AG rule).' } },
    { c: '#5ad17a', t: { nl: 'vertakkings-A', en: 'branch-point A' }, m: ['A'], d: { nl: 'De groene A in het intron. Het begin van het intron hecht hieraan vast, zodat een lus ontstaat.', en: 'The green A in the intron. The start of the intron attaches to it, forming a loop.' },
      p: { nl: 'Vertakkingspunt-adenosine; zijn 2′-OH valt bij de eerste transesterificatie de 5′-splitsplaats aan.', en: 'Branch-point adenosine; its 2′-OH attacks the 5′ splice site in the first transesterification.' } },
    { c: '#8e6cf0', t: 'U1', d: { nl: 'Onderdeel van de knipmachine (een RNA met eiwitten) dat het begin van het intron herkent.', en: 'Part of the cutting machine (an RNA with proteins) that recognises the start of the intron.' },
      p: { nl: 'U1-snRNP; U1-snRNA basepaart met de 5′-splitsplaats (complex E).', en: 'U1 snRNP; U1 snRNA base-pairs with the 5′ splice site (complex E).' } },
    { c: '#5a4bb8', t: 'U2AF', d: { nl: 'Helper die het einde van het intron herkent en het volgende onderdeel erbij haalt.', en: 'Helper that recognises the end of the intron and brings in the next part.' },
      p: { nl: 'U2 auxiliary factor (U2AF65/35); bindt de polypyrimidinestreng en het 3′-AG en rekruteert U2.', en: 'U2 auxiliary factor (U2AF65/35); binds the polypyrimidine tract and the 3′ AG and recruits U2.' } },
    { c: '#6f5bd6', t: 'U2', d: { nl: 'Onderdeel van de knipmachine dat bij de groene A gaat zitten.', en: 'Part of the cutting machine that sits at the green A.' },
      p: { nl: 'U2-snRNP; U2-snRNA paart met de vertakkingsplaats en laat het vertakkings-A uitpuilen (complex A).', en: 'U2 snRNP; U2 snRNA pairs with the branch site and bulges out the branch-point A (complex A).' } },
    { c: '#8e6cf0', t: 'U6·U5', d: { nl: 'Onderdelen die samen met U2 het eigenlijke knipwerk doen. Het knippen gebeurt door hun RNA.', en: 'Parts that do the actual cutting together with U2. The cutting is done by their RNA.' },
      p: { nl: 'U6 neemt de 5′-splitsplaats over van U1 en vormt met U2 het katalytische RNA-centrum; U5 houdt de exonen op hun plaats.', en: 'U6 takes over the 5′ splice site from U1 and forms the catalytic RNA core with U2; U5 holds the exons in place.' } },
    { c: '#5a4bb8', t: 'U4', d: { nl: 'Een onderdeel dat U6 inactief houdt. Als het vertrekt, wordt de knipmachine actief.', en: 'A part that keeps U6 inactive. When it leaves, the cutting machine switches on.' },
      p: { nl: 'U4-snRNP, gepaard met U6 in het tri-snRNP; zijn vertrek (samen met U1) activeert het spliceosoom (Bact).', en: 'U4 snRNP, paired with U6 in the tri-snRNP; its release (together with U1) activates the spliceosome (Bact).' } },
    { c: '#c9a98f', t: 'lasso', d: { nl: 'Het uitgeknipte intron in de vorm van een lus met een staart. Het wordt daarna afgebroken.', en: 'The cut-out intron, shaped as a loop with a tail. It is broken down afterwards.' },
      p: { nl: 'Lariat-intron met een 2′-5′-fosfodiësterbinding op het vertakkingspunt; wordt gedebranched en afgebroken.', en: 'Lariat intron with a 2′-5′ phosphodiester bond at the branch point; debranched and degraded.' } },
    { c: '#7a62e0', t: 'EJC', m: ['eiwitten blijven erop', 'proteins stay on'], d: { nl: 'Merkteken dat na het plakken vlak vóór elke naad op het mRNA blijft. Het reist mee de kern uit.', en: 'Marker that stays on the mRNA just before each seam after joining. It travels with it out of the nucleus.' },
      p: { nl: 'Exon junction complex, ~20–24 nt stroomopwaarts van de junctie afgezet; speelt een rol in export, translatie en NMD.', en: 'Exon junction complex, deposited ~20–24 nt upstream of the junction; involved in export, translation and NMD.' } },
    { c: '#ffb27a', t: 'AAUAAA', d: { nl: 'Het signaal dat zegt: het mRNA stopt hier vlak achter.', en: 'The signal that says: the mRNA ends just after this.' },
      p: { nl: 'Polyadenylatiesignaal (PAS), herkend door CPSF; de knipplaats ligt ≈ 10–30 nt stroomafwaarts.', en: 'Polyadenylation signal (PAS), recognised by CPSF; the cleavage site lies ≈ 10–30 nt downstream.' } },
    { c: '#d9854a', t: '3′-UTR', d: { nl: 'Het dunnere stuk na het bouwplan. Het wordt niet in eiwit vertaald.', en: 'The thinner part after the blueprint. It is not translated into protein.' },
      p: { nl: '3′-onvertaalde regio tussen stopcodon en poly(A)-plaats.', en: '3′ untranslated region between the stop codon and the poly(A) site.' } },
    { c: '#8e6cf0', t: 'CPSF', d: { nl: 'Eiwitgroep die het eind-signaal herkent en het RNA daar doorknipt.', en: 'Protein group that recognises the end signal and cuts the RNA there.' },
      p: { nl: 'Cleavage and polyadenylation specificity factor; bindt AAUAAA, en zijn subeenheid CPSF73 is de endonuclease.', en: 'Cleavage and polyadenylation specificity factor; binds AAUAAA, and its subunit CPSF73 is the endonuclease.' } },
    { c: '#5a4bb8', t: 'CstF', d: { nl: 'Helper die het stukje achter de knipplaats vastgrijpt.', en: 'Helper that grips the stretch behind the cutting site.' },
      p: { nl: 'Cleavage stimulation factor; bindt het GU-rijke stroomafwaartse element.', en: 'Cleavage stimulation factor; binds the GU-rich downstream element.' } },
    { c: '#c07a4a', t: { nl: 'GU-rijk', en: 'GU-rich' }, d: { nl: 'Het stukje RNA achter de knipplaats, vol G’s en U’s. Het wordt na het knippen afgebroken.', en: 'The stretch of RNA behind the cutting site, full of G’s and U’s. It is broken down after cutting.' },
      p: { nl: 'GU/U-rijk stroomafwaarts element (DSE), bindingsplaats van CstF.', en: 'GU/U-rich downstream element (DSE), the binding site of CstF.' } },
    { c: '#5a4bb8', t: 'Xrn2', d: { nl: 'Een afbraakenzym dat het restje achter de knip opeet. Als het het RNA-enzym inhaalt, laat dat het DNA los.', en: 'A breakdown enzyme that eats the leftover piece behind the cut. When it catches up with the RNA enzyme, that enzyme lets go of the DNA.' },
      p: { nl: '5′→3′-exonuclease (torpedomodel) die het stroomafwaartse RNA afbreekt en de terminatie van Pol II bevordert.', en: '5′→3′ exonuclease (torpedo model) that degrades the downstream RNA and promotes Pol II termination.' } },
    { c: '#6f5bd6', t: 'PAP', d: { nl: 'Het enzym dat een lange staart van A’s aan het einde plakt. Die staart staat niet in het DNA.', en: 'The enzyme that adds a long tail of A’s to the end. That tail is not written in the DNA.' },
      p: { nl: 'Poly(A)-polymerase; voegt sjabloonvrij ≈ 250 adenosines toe, gestimuleerd door PABPN1.', en: 'Poly(A) polymerase; adds ≈ 250 adenosines without a template, stimulated by PABPN1.' } },
    { c: '#ffb27a', t: 'poly(A)', m: ['poly(A)-staart', 'poly(A) tail'], d: { nl: 'De staart van A-bouwstenen (gestippeld) met kleine eiwitjes erop. Ze beschermt het mRNA.', en: 'The tail of A building blocks (dotted) with small proteins on it. It protects the mRNA.' },
      p: { nl: 'Poly(A)-staart, bedekt met PABPN1; nodig voor export, stabiliteit en translatie.', en: 'Poly(A) tail, coated with PABPN1; required for export, stability and translation.' } },
    { c: C.text, t: '5′', d: { nl: 'Het begin van het RNA, waar het kapje zit.', en: 'The start of the RNA, where the cap sits.' },
      p: { nl: '5′-uiteinde van het transcript.', en: '5′ end of the transcript.' } },
  ],
  steps: [
    { dur: 6600, cam: cam(210, 500, 520), title: { nl: "Er komt een kapje op", en: "A cap goes on" },
      text: { nl: "Enzymen zetten een beschermkapje (de cap) op het begin van het RNA. Dat kapje beschermt het RNA.", en: "Enzymes put a protective cap on the start of the RNA. The cap protects the RNA." } },
    { dur: 7200, cam: cam(520, 500, 820), title: { nl: "De knipmachine zoekt een intron", en: "The cutting machine finds an intron" },
      text: { nl: "Een knipmachine zoekt een tussenstuk dat uit het RNA moet: een intron. Ze herkent waar het begint.", en: "A cutting machine looks for a stretch that must leave the RNA: an intron. It recognises where it begins." } },
    { dur: 5400, cam: cam(520, 470, 820), title: { nl: "Er komen meer onderdelen bij", en: "More parts join" },
      text: { nl: "Er komen meer onderdelen bij. De knipmachine is nu compleet, maar nog niet actief.", en: "More parts join. The cutting machine is now complete, but not yet active." } },
    { dur: 4800, cam: cam(540, 470, 820), title: { nl: "De knipmachine wordt actief", en: "The cutting machine switches on" },
      text: { nl: "Een paar onderdelen vertrekken. De RNA’s die blijven, vormen samen het deel dat straks knipt.", en: "A few parts leave. The RNAs that stay together form the part that will do the cutting." } },
    { dur: 7200, cam: cam(560, 470, 700), title: { nl: "De eerste knip", en: "The first cut" },
      text: { nl: "Het begin van het intron komt los en hecht aan een A verderop: een lus met staart, als een lasso.", en: "The start of the intron comes free and joins an A further on: a loop with a tail, like a lasso." } },
    { dur: 7800, cam: cam(530, 460, 820), title: { nl: "De stukken worden aan elkaar geplakt", en: "The pieces are joined" },
      text: { nl: "De stukken die blijven (exonen) worden aan elkaar geplakt; tegelijk komt de lasso los. Bij de naad blijft een eiwit als merkteken.", en: "The pieces that stay (exons) are joined together; at the same moment the lasso comes free. A protein stays at the seam as a marker." } },
    { dur: 5400, cam: cam(860, 480, 900), title: { nl: "Het tweede intron gaat eruit", en: "The second intron goes" },
      text: { nl: "Het tweede intron gaat er net zo uit, vaak al terwijl het RNA nog gemaakt wordt.", en: "The second intron is removed the same way, often while the RNA is still being made." } },
    { dur: 6000, cam: cam(1255, 500, 760), title: { nl: "Waar stopt het mRNA?", en: "Where does the mRNA end?" },
      text: { nl: "Eiwitten herkennen een signaal (AAUAAA) in het RNA. Zo ligt vast waar het mRNA eindigt.", en: "Proteins recognise a signal (AAUAAA) in the RNA. This fixes where the mRNA ends." } },
    { dur: 6400, cam: cam(1380, 500, 700), title: { nl: "Het RNA wordt doorgeknipt", en: "The RNA is cut" },
      text: { nl: "Het RNA wordt kort na het signaal doorgeknipt. Het restje wordt afgebroken; zo laat het RNA-enzym het DNA los.", en: "The RNA is cut just after the signal. The leftover piece is broken down; this lets the RNA enzyme release the DNA." } },
    { dur: 7800, cam: cam(1255, 520, 760), title: { nl: "Er komt een staart van A’s aan", en: "A tail of A’s is added" },
      text: { nl: "Een enzym plakt zo’n 250 A’s aan het uiteinde: de poly(A)-staart. Die staat niet in het DNA.", en: "An enzyme adds about 250 A’s to the end: the poly(A) tail. It is not written in the DNA." } },
    { dur: 9000, cam: cam(1170, 190, 840), title: { nl: "Klaar om de kern uit te gaan", en: "Ready to leave the nucleus" },
      text: { nl: "Het rijpe mRNA, ingepakt met eiwitten, wordt naar een poort in de kernwand gebracht: een kernporie.", en: "The mature mRNA, packed with proteins, is taken to a gate in the nuclear envelope: a nuclear pore." } },
  ],
  svg: sceneProcessing,
  init: initProcessing,
};
