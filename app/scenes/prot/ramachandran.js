import { C, L, T2, svgOpen, txt, mono, cam, FULL, sub, ease, clamp, lerp, f1, THREE } from '../../kit.js';
import { fetchPDB, parsePDB, residues, phiPsi } from './_a_geo.js';

/* plotgebied: φ −180…180 → x, ψ 180…−180 → y */
const X0 = 170, Y0 = 90, S = 690;
const X = phi => X0 + (phi + 180) / 360 * S, Y = psi => Y0 + (180 - psi) / 360 * S;

/* Schematische gebieden (graden) naar de algemene MolProbity-contouren (Lovell et al. 2003). */
const ALLOWED = [
  [[-180, 180], [-35, 180], [-35, 135], [-45, 100], [-40, 60], [-20, 20], [-15, -25], [-25, -60], [-45, -80], [-100, -75], [-150, -55], [-180, -45]],
  [[-180, -180], [-45, -180], [-50, -165], [-180, -150]],
  [[40, 90], [75, 95], [95, 55], [95, 5], [70, -15], [45, 0], [35, 45]],
];
const FAV = [
  [[-180, 180], [-48, 180], [-52, 150], [-68, 128], [-100, 110], [-140, 100], [-180, 110]],
  [[-95, -5], [-40, -5], [-35, -30], [-50, -65], [-80, -65], [-100, -40]],
  [[48, 65], [70, 60], [72, 25], [55, 15], [45, 35]],
];
const inPoly = (x, y, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const allowed = r => ALLOWED.some(p => inPoly(r.phi, r.psi, p));
const isAlpha = r => r.phi > -160 && r.phi < -20 && r.psi > -100 && r.psi < 50;
const isBeta = r => r.phi < -45 && (r.psi > 90 || r.psi < -150);
const polyPath = poly => poly.map((p, i) => `${i ? 'L' : 'M'}${f1(X(p[0]))},${f1(Y(p[1]))}`).join('') + 'Z';
const CHAIN = { A: 'α1', B: 'β1', C: 'α2', D: 'β2' };

/* kleine pictogrammen: spiraal (helix) en pijl (β-streng), zoals in cartoontekeningen van eiwitten */
const HELIX_G = (x, y, col, sc = 1) => [0, 1, 2, 3].map(i => `<ellipse cx="${f1(x + i * 11 * sc)}" cy="${f1(y)}" rx="${f1(8 * sc)}" ry="${f1(14 * sc)}" fill="none" stroke="${col}" stroke-width="${f1(3.5 * sc)}"/>`).join('');
const STRAND_G = (x, y, col, sc = 1) => `<path d="M${f1(x - 8 * sc)},${f1(y - 6 * sc)} h${f1(34 * sc)} v${f1(-9 * sc)} l${f1(20 * sc)},${f1(15 * sc)} l${f1(-20 * sc)},${f1(15 * sc)} v${f1(-9 * sc)} h${f1(-34 * sc)}z" fill="${col}"/>`;
const HCOL = '#ffc247', BCOL = '#4fd1ff';

const ST = (dur, camv, nl, en, tnl, ten) => ({ dur, cam: camv, title: { nl, en }, text: { nl: tnl, en: ten } });

export default {
  id: 'ramachandran',
  title: { nl: 'Ramachandran-plot', en: 'Ramachandran plot' },
  scale: { nl: '1 residu · 0,1–1 nm', en: '1 residue · 0.1–1 nm' }, time: { nl: 'geen tijdsas (structuuranalyse)', en: 'no time axis (structure analysis)' },
  org: { nl: 'mens (hemoglobine, PDB 1BBB)', en: 'human (haemoglobin, PDB 1BBB)' },
  legend: [['#2b5ea8', { nl: 'voorkeursgebied', en: 'favoured region' }], ['#173a6b', { nl: 'toegestaan gebied', en: 'allowed region' }], ['#ffc247', { nl: 'residu (φ,ψ)', en: 'residue (φ,ψ)' }], ['#ff8a3d', 'Gly'], ['#7fdc6a', 'Pro'], [C.danger, { nl: 'uitschieter', en: 'outlier' }]],
  extra: {
    nl: '<p style="font-size:13px;color:#93a0bb">De punten worden live berekend: de scène downloadt 1BBB van de RCSB PDB, leest de backbone-atomen N, Cα en C van alle vier ketens en berekent per residu φ = C(i−1)–N–Cα–C en ψ = N–Cα–C–N(i+1). Zelf proberen met andere structuren kan met de Ramachandran-tool uit de les.</p>',
    en: '<p style="font-size:13px;color:#93a0bb">The points are computed live: the scene downloads 1BBB from the RCSB PDB, reads the backbone atoms N, Cα and C of all four chains and computes for each residue φ = C(i−1)–N–Cα–C and ψ = N–Cα–C–N(i+1). You can try other structures with the Ramachandran tool from the course.</p>' },
  simplified: {
    nl: 'De gekleurde gebieden zijn met de hand vereenvoudigde contouren van de algemene (niet-Gly, niet-Pro) MolProbity-verdeling; echte validatie gebruikt aparte verdelingen voor Gly, Pro, pre-Pro en Ile/Val. "Uitschieter" betekent hier: buiten die vereenvoudigde contour — geen officieel validatierapport. Het eerste en laatste residu van elke keten hebben geen φ of ψ en ontbreken dus.',
    en: 'The coloured regions are hand-simplified outlines of the general (non-Gly, non-Pro) MolProbity distribution; real validation uses separate distributions for Gly, Pro, pre-Pro and Ile/Val. "Outlier" here means: outside that simplified outline — not an official validation report. The first and last residue of each chain have no φ or ψ and are therefore missing.' },
  /* "Wat zie je?" (zijpaneel): elk onderdeel van de figuur in één zin — d = eenvoudig, p = vaktaal (hoger) */
  parts: [
    { c: C.chain, t: 'φ (°)', m: ['φ', 'N', 'Cα', 'C(i−1)'], d: { nl: 'De liggende as: de eerste draaihoek (phi) van een aminozuur, rond de binding tussen N en het centrale koolstofatoom (Cα).', en: 'The horizontal axis: the first rotation angle (phi) of an amino acid, around the bond between N and the central carbon atom (Cα).' },
      p: { nl: 'Torsiehoek φ = C(i−1)–N–Cα–C, van −180° tot 180°.', en: 'Torsion angle φ = C(i−1)–N–Cα–C, from −180° to 180°.' } },
    { c: C.trna, t: 'ψ (°)', m: ['ψ', 'C', 'N(i+1)'], d: { nl: 'De staande as: de tweede draaihoek (psi), rond de binding tussen Cα en C.', en: 'The vertical axis: the second rotation angle (psi), around the bond between Cα and C.' },
      p: { nl: 'Torsiehoek ψ = N–Cα–C–N(i+1), van −180° tot 180°.', en: 'Torsion angle ψ = N–Cα–C–N(i+1), from −180° to 180°.' } },
    { c: '#ffc247', t: { nl: 'Voorbeeld: ideale α-helix', en: 'Example: ideal α-helix' }, m: ['φ −180°ψ ?', 'φ −120°', 'φ −120°ψ ?', 'φ −60°', 'φ −60°ψ ?', 'ψ −155°', 'φ −60°ψ −155°', 'ψ −45°', 'φ −60°ψ −45°'], d: { nl: 'Elk aminozuur wordt één punt: zijn phi-hoek bepaalt links-rechts, zijn psi-hoek boven-onder. Een ideale spiraal ligt rond φ −60°, ψ −45°.', en: 'Each amino acid becomes one point: its phi angle sets left–right, its psi angle up–down. An ideal spiral lies around φ −60°, ψ −45°.' },
      p: { nl: 'Elk residu is een punt (φ, ψ); de ideale rechtsdraaiende α-helix ligt bij ongeveer (−60°, −45°).', en: 'Each residue is a point (φ, ψ); the ideal right-handed α-helix lies at about (−60°, −45°).' } },
    { c: '#2b5ea8', t: { nl: 'voorkeur', en: 'favoured' }, m: ['toegestaan', 'allowed'], d: { nl: 'De blauwe gebieden: hoeken waarbij geen atomen botsen. Donkerblauw kan, lichter blauw komt het vaakst voor.', en: 'The blue regions: angles at which no atoms clash. Dark blue is possible, lighter blue is most common.' },
      p: { nl: 'Voorkeurs- en toegestane gebieden, vereenvoudigd naar de algemene MolProbity-contouren (Lovell et al. 2003).', en: 'Favoured and allowed regions, simplified from the general MolProbity contours (Lovell et al. 2003).' } },
    { c: C.danger, t: { nl: 'verboden:', en: 'forbidden:' }, m: ['atomen botsen', 'atoms clash'], d: { nl: 'Buiten de blauwe gebieden zouden atomen tegen elkaar botsen. Daar komen bijna geen punten voor.', en: 'Outside the blue regions atoms would bump into each other. Almost no points occur there.' },
      p: { nl: 'Sterisch verboden combinaties door van-der-Waals-botsingen tussen ruggengraat- en Cβ-atomen.', en: 'Sterically disallowed combinations due to van der Waals clashes between backbone and Cβ atoms.' } },
    { c: HCOL, t: 'α-helix', m: ['In het α-gebied', 'In the α region'], d: { nl: 'Het gebied van de spiralen (onder links van het midden). Hemoglobine bestaat vooral uit spiralen, dus hier liggen de meeste punten.', en: 'The region of the spirals (below left of centre). Haemoglobin is mostly made of spirals, so most points lie here.' },
      p: { nl: 'Rechtsdraaiend helixgebied (αR), φ ≈ −60°, ψ ≈ −45°; dominant in de volledig α-helicale globine.', en: 'Right-handed helical region (αR), φ ≈ −60°, ψ ≈ −45°; dominant in the all-α globin.' } },
    { c: BCOL, t: { nl: 'β-blad (gestrekt)', en: 'β-sheet (stretched)' }, m: ['In het β-gebied', 'In the β region'], d: { nl: 'Het gebied van gestrekte stukken (links boven). Hemoglobine heeft geen bladen: de punten hier zitten in lussen.', en: 'The region of stretched-out parts (top left). Haemoglobin has no sheets: the points here are in loops.' },
      p: { nl: 'β-gebied (φ ≈ −120°, ψ ≈ +130°); in hemoglobine bezet door lusresiduen.', en: 'β region (φ ≈ −120°, ψ ≈ +130°); in haemoglobin occupied by loop residues.' } },
    { c: C.muted, t: { nl: 'linkse helix', en: 'left-handed helix' }, d: { nl: 'Een klein gebied rechts (φ positief) voor een linksdraaiende spiraal. Vooral glycine komt hier voor.', en: 'A small region on the right (positive φ) for a left-handed spiral. Mainly glycine occurs here.' },
      p: { nl: 'Linkshandig helixgebied (αL, φ > 0); grotendeels voorbehouden aan Gly (en soms Asn/Asp).', en: 'Left-handed helical region (αL, φ > 0); largely reserved for Gly (and sometimes Asn/Asp).' } },
    { c: '#ffc247', t: { nl: 'residu (φ,ψ)', en: 'residue (φ,ψ)' }, m: ['1BBB laden uit de PDB…', 'Loading 1BBB from the PDB…'], d: { nl: 'Elk gele punt is één aminozuur van echt menselijk hemoglobine, berekend uit de 3D-structuur.', en: 'Each yellow point is one amino acid of real human haemoglobin, calculated from the 3D structure.' },
      p: { nl: 'φ/ψ per residu, live berekend uit de backbone-coördinaten van PDB 1BBB (vier ketens).', en: 'φ/ψ per residue, computed live from the backbone coordinates of PDB 1BBB (four chains).' } },
    { c: '#ff8a3d', t: 'Glycine (Gly)', m: ['Gly'], d: { nl: 'De oranje punten. Glycine heeft maar een H als zijketen, botst minder en mag ook in ‘verboden’ gebieden liggen.', en: 'The orange points. Glycine has only an H as side chain, bumps less and may also lie in ‘forbidden’ regions.' },
      p: { nl: 'Gly mist Cβ en heeft een veel ruimere, symmetrische φ/ψ-verdeling, ook met φ > 0.', en: 'Gly lacks Cβ and has a much broader, symmetric φ/ψ distribution, including φ > 0.' } },
    { c: '#7fdc6a', t: 'Proline (Pro)', m: ['Pro'], d: { nl: 'De groene punten. De ring van proline zit vast aan zijn stikstof, dus φ blijft rond −60°.', en: 'The green points. Proline’s ring is attached to its nitrogen, so φ stays around −60°.' },
      p: { nl: 'De pyrrolidinering legt φ vast op ≈ −65°.', en: 'The pyrrolidine ring fixes φ at ≈ −65°.' } },
    { c: C.danger, t: { nl: 'Uitschieters (zonder Gly)', en: 'Outliers (Gly excluded)' }, m: ['uitschieter', 'outlier'], d: { nl: 'Punten buiten de toegestane gebieden kunnen op een fout in het model wijzen. In een goed model ligt meer dan 98 % in de voorkeursgebieden.', en: 'Points outside the allowed regions can point to an error in the model. In a good model more than 98 % lie in the favoured regions.' },
      p: { nl: 'Ramachandran-uitschieters als validatiecriterium; hier t.o.v. de vereenvoudigde contour, geen officieel validatierapport.', en: 'Ramachandran outliers as a validation criterion; here relative to the simplified outline, not an official validation report.' } },
  ],
  steps: [
    ST(7500, FULL, 'Elk aminozuur = één punt', 'Each amino acid = one point', 'De twee draaihoeken φ en ψ van een aminozuur vormen samen één punt. Voorbeeld: een ideale helix.', 'The two rotation angles φ and ψ of an amino acid make one point. Example: an ideal helix.'),
    ST(8500, FULL, 'Toegestane en verboden gebieden', 'Allowed and forbidden regions', 'Bij de meeste hoeken botsen atomen. Alleen de blauwe gebieden blijven over.', 'At most angles atoms bump into each other. Only the blue regions remain.'),
    ST(10000, FULL, 'Echte data: hemoglobine', 'Real data: haemoglobin', 'Nu de hoeken van alle aminozuren van menselijk hemoglobine, berekend uit de 3D-structuur.', 'Now the angles of all amino acids of human haemoglobin, calculated from its 3D structure.'),
    ST(8000, FULL, 'De grote wolk: spiralen', 'The big cloud: spirals', 'Hemoglobine bestaat vooral uit spiralen (helices). Daarom liggen de meeste punten in het helixgebied.', 'Haemoglobin is mostly made of spirals (helices). That is why most points lie in the helix region.'),
    ST(8000, FULL, 'Het gebied van gestrekte stukken', 'The region of stretched-out parts', 'Gestrekte aminozuren liggen linksboven. Hemoglobine heeft geen β-bladen: deze punten zitten in lussen.', 'Stretched-out amino acids lie at the top left. Haemoglobin has no β-sheets: these points are in loops.'),
    ST(8500, FULL, 'Glycine: de uitzondering', 'Glycine: the exception', 'Glycine heeft maar een H als zijketen en botst dus minder. Het mag ook in ‘verboden’ gebieden liggen.', 'Glycine has only an H as side chain, so it bumps less. It can also lie in ‘forbidden’ regions.'),
    ST(8000, FULL, 'Proline zit vast', 'Proline is locked', 'De ring van proline zit vast aan zijn eigen stikstof. Daardoor kan φ bijna niet draaien (rond −60°).', 'Proline’s ring is attached to its own nitrogen. So φ can hardly rotate (around −60°).'),
    ST(8500, FULL, 'Een kwaliteitscontrole', 'A quality check', 'Punten in verboden gebieden wijzen op fouten. In een goed model ligt > 98 % in de gunstige gebieden.', 'Points in forbidden regions point to errors. In a good model > 98 % lie in the favoured regions.'),
  ],
  svg() {
    const grid = [], ticks = [];
    for (let a = -180; a <= 180; a += 60)
      grid.push(`<line x1="${X(a)}" y1="${Y0}" x2="${X(a)}" y2="${Y0 + S}" stroke="#2a3550" stroke-width="${a === 0 ? 2 : 1}"/>`, `<line x1="${X0}" y1="${Y(a)}" x2="${X0 + S}" y2="${Y(a)}" stroke="#2a3550" stroke-width="${a === 0 ? 2 : 1}"/>`);
    for (let a = -180; a <= 180; a += 90) {
      const s = a < 0 ? '−' + (-a) : String(a);
      ticks.push(txt(X(a), Y0 + S + 34, s, C.muted, 22), txt(X0 - 14, Y(a) + 8, s, C.muted, 22, 'end'));
    }
    /* gebiedsnaam (met pictogram links ervan): groot, met donkere rand zodat ze leesbaar blijft boven de punten */
    const reg = (id, x, y, s, anchor = 'middle', col = '#dfe8ff', glyph = '', size = 27) => `<g id="${id}" opacity="0">${glyph}<text x="${f1(x)}" y="${f1(y)}" font-size="${size}" text-anchor="${anchor}" fill="${col}" font-family="Inter" font-weight="700" paint-order="stroke" stroke="#0b1224" stroke-width="6" stroke-linejoin="round">${s}</text></g>`;
    return svgOpen() + `
    <rect x="${X0}" y="${Y0}" width="${S}" height="${S}" fill="#0b1224" stroke="#3a4a6b" stroke-width="2"/>
    <g id="ra-reg" opacity="0">
      ${ALLOWED.map(p => `<path d="${polyPath(p)}" fill="#173a6b"/>`).join('')}
      ${FAV.map(p => `<path d="${polyPath(p)}" fill="#2b5ea8"/>`).join('')}
    </g>
    ${grid.join('')}${ticks.join('')}
    ${txt(X0 + S / 2, Y0 + S + 76, 'φ (°)', C.chain, 26)}
    <text x="${X0 - 88}" y="${Y0 + S / 2}" font-size="26" text-anchor="middle" fill="${C.trna}" font-family="Inter" font-weight="600" transform="rotate(-90 ${X0 - 88} ${Y0 + S / 2})">ψ (°)</text>
    <g id="ra-pts"></g>
    <g>
      <g data-node="secundair" data-color="${C.trna}" data-nolabel>
        <rect x="${X(-180)}" y="${Math.min(Y(180), Y(90))}" width="${X(-45) - X(-180)}" height="${Math.abs(Y(90) - Y(180))}" fill="transparent"/>
        ${reg('ra-lb', X(-150) + 58, Y(150) + 9, T2('β-blad (gestrekt)', 'β-sheet (stretched)'), 'start', BCOL, STRAND_G(X(-150), Y(150), BCOL))}
      </g>
      <g data-node="secundair" data-color="${C.prot}" data-label="${T2('α-helix → secundaire structuur', 'α-helix → secondary structure')}">
        <rect x="${X(-100)}" y="${Y(10)}" width="${X(-30) - X(-100)}" height="${Y(-80) - Y(10)}" fill="transparent"/>
        ${reg('ra-la', X(-12) + 52, Y(-40) + 9, T2('α-helix', 'α-helix'), 'start', HCOL, HELIX_G(X(-12), Y(-40), HCOL))}
        <circle data-anchor="secundair" cx="1245" cy="720" r="1" fill="none"/>
      </g>
      ${reg('ra-ll', X(100), Y(40) + 8, T2('linkse helix', 'left-handed helix'), 'start', '#dfe8ff', '', 22)}
      ${reg('ra-lf', X(90), Y(-110), T2('verboden:', 'forbidden:'), 'middle', '#93a0bb')}
      ${reg('ra-lf2', X(90), Y(-110) + 34, T2('atomen botsen', 'atoms clash'), 'middle', '#93a0bb', '', 23)}
    </g>
    <g id="ra-hi"></g>
    <!-- één residu: waar liggen φ en ψ -->
    <g data-node="peptide" data-color="${C.chain}" data-label="${T2('φ en ψ: peptidebinding', 'φ and ψ: peptide bond')}">
      <rect x="930" y="110" width="630" height="230" rx="16" fill="#0d1426" stroke="#2a3550" stroke-width="2"/>
      <circle data-anchor="peptide" cx="1245" cy="110" r="1" fill="none"/>
      <g font-family="JetBrains Mono" font-weight="700" font-size="32">
        <line x1="975" y1="250" x2="1080" y2="250" stroke="${C.muted}" stroke-width="5"/>
        <line x1="1118" y1="250" x2="1225" y2="250" stroke="${C.chain}" stroke-width="7"/>
        <line x1="1282" y1="250" x2="1385" y2="250" stroke="${C.trna}" stroke-width="7"/>
        <line x1="1422" y1="250" x2="1520" y2="250" stroke="${C.muted}" stroke-width="5"/>
        <text x="1100" y="261" text-anchor="middle" fill="#4f8ff7">N</text>
        <text x="1253" y="261" text-anchor="middle" fill="${C.text}">Cα</text>
        <text x="1404" y="261" text-anchor="middle" fill="${C.text}">C</text>
        <text x="990" y="306" text-anchor="middle" fill="${C.muted}" font-size="23">C(i−1)</text>
        <text x="1510" y="306" text-anchor="middle" fill="${C.muted}" font-size="23">N(i+1)</text>
      </g>
      <path d="M1150,222 a24,14 0 1,1 45,0" fill="none" stroke="${C.chain}" stroke-width="3" marker-end="url(#arrow)"/>
      <path d="M1310,222 a24,14 0 1,1 45,0" fill="none" stroke="${C.trna}" stroke-width="3" marker-end="url(#arrow)"/>
      ${txt(1172, 194, 'φ', C.chain, 36)}${txt(1332, 194, 'ψ', C.trna, 36)}
    </g>
    <g id="ra-info"></g>
    <text id="ra-load" x="${X0 + S / 2}" y="${Y0 + S / 2}" font-size="25" text-anchor="middle" fill="${C.muted}" font-family="Inter" opacity="0">${T2('1BBB laden uit de PDB…', 'Loading 1BBB from the PDB…')}</text>
    </svg>`;
  },
  init(svg, api) {
    const $ = id => svg.getElementById(id);
    let data = null, err = null, redo = null;
    fetchPDB('1BBB').then(t => { data = phiPsi(residues(parsePDB(t))); redo?.(); }).catch(e => { err = e.message; redo?.(); });   // ook gepauzeerd meteen tekenen
    const L3 = r => `${CHAIN[r.chain] ?? r.chain} ${r.resn[0] + r.resn.slice(1).toLowerCase()}${r.resi}`;
    const deg = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v)) + '°';
    const box = (y, h) => `<rect x="930" y="${y}" width="630" height="${h}" rx="16" fill="#0d1426" stroke="#2a3550" stroke-width="2"/>`;
    /* welk gebiedslabel is zichtbaar in welke stap (stap 1–2: alle vier) */
    const REG = { 'ra-lb': 4, 'ra-la': 3, 'ra-ll': 5, 'ra-lf': 7, 'ra-lf2': 7 };
    const vis = (id, k) => k <= 0 ? 0 : k <= 2 ? 1 : REG[id] === k ? 1 : 0;
    let lastKey = '';
    return {
      update(t, s) {
        const { step, p } = s; redo = () => this.update(t, s);
        $('ra-reg').setAttribute('opacity', f1(step === 0 ? 0 : step === 1 ? ease(sub(p, 0, .35)) : 1));
        for (const id in REG) {
          const o = step === 0 ? 0 : step === 1 ? ease(sub(p, .35, .6)) : lerp(vis(id, step - 1), vis(id, step), ease(sub(p, 0, .3)));
          $(id).setAttribute('opacity', f1(o));
        }
        $('ra-load').setAttribute('opacity', !data && step >= 2 ? 1 : 0);
        if (err) $('ra-load').textContent = 'PDB 1BBB: ' + err;
        const n = data ? data.length : 0;
        const shown = !data || step < 2 ? 0 : step === 2 ? Math.round(n * clamp(p / .85)) : n;
        const key = (data ? 1 : 0) + ':' + step + ':' + shown + (step <= 1 ? f1(p) : '');
        if (key === lastKey) return; lastKey = key;

        /* punten */
        let pts = '';
        const hl = { 3: isAlpha, 4: isBeta, 5: r => r.resn === 'GLY', 6: r => r.resn === 'PRO', 7: r => r.resn !== 'GLY' && !allowed(r) }[step];
        const hcol = { 3: '#ffc247', 4: '#ffc247', 5: '#ff8a3d', 6: '#7fdc6a', 7: C.danger }[step];
        for (let i = 0; i < shown; i++) {
          const r = data[i];
          const on = !hl || hl(r);
          pts += `<circle cx="${f1(X(r.phi))}" cy="${f1(Y(r.psi))}" r="${on && hl ? 6 : 4.5}" fill="${on ? (hl ? hcol : '#ffc247') : '#6b7590'}" opacity="${on ? .95 : .35}" stroke="#0a1224" stroke-width="1"/>`;
        }
        $('ra-pts').innerHTML = pts;

        /* uitgelicht punt + korte info rechts */
        let hi = '', info = '';
        const title = s2 => txt(960, 434, s2, C.text, 25, 'start');
        const big = (s2, col) => `<text x="960" y="492" font-size="36" fill="${col}" font-family="JetBrains Mono" font-weight="700">${s2}</text>`;
        const small = s2 => txt(960, 545, s2, '#c3cde2', 23, 'start');
        /* Stap 1: eerst φ kiezen (groene lijn langs de onderas → verticale hulplijn), dan ψ (gele lijn langs de zijas →
         * horizontale hulplijn); waar beide lijnen kruisen komt het punt: zo leest de kijker hoe een punt ontstaat.
         * Stap 2: het helixpunt blijft staan, er komt een voorbeeldpunt van een β-streng bij; vanaf de echte data verdwijnen ze. */
        const exBox = (op, ph, ps, k2) => `<g opacity="${f1(op)}">` + box(390, 150) + title(T2('Voorbeeld: ideale α-helix', 'Example: ideal α-helix')) +
          `<text x="960" y="492" font-size="36" font-family="JetBrains Mono" font-weight="700"><tspan fill="${C.chain}">φ ${deg(ph)}</tspan><tspan fill="${C.trna}" dx="28">ψ ${k2 > 0 ? deg(ps) : '?'}</tspan></text>` + '</g>';
        const dot = (ph, ps, col, r = 11) => `<circle cx="${f1(X(ph))}" cy="${f1(Y(ps))}" r="${r}" fill="${col}" stroke="#fff" stroke-width="2.5"/>`;
        if (step === 0) {
          const k1 = ease(sub(p, .06, .34)), k2 = ease(sub(p, .4, .68)), k3 = ease(sub(p, .72, .84));
          const ph = -180 + k1 * 120, ps = -180 + k2 * 135;
          info = exBox(1, ph, ps, k2);
          const bot = Y0 + S, lft = X0;
          // φ: dikke groene balk langs de onderas + verticale hulplijn
          hi += `<line x1="${lft}" y1="${bot}" x2="${f1(X(ph))}" y2="${bot}" stroke="${C.chain}" stroke-width="7" stroke-linecap="round" opacity="${f1(k1 > 0 ? 1 : 0)}"/>`;
          if (k1 > 0) hi += `<line x1="${f1(X(ph))}" y1="${Y0}" x2="${f1(X(ph))}" y2="${bot}" stroke="${C.chain}" stroke-width="2.5" stroke-dasharray="7 6" opacity=".9"/>` +
            `<text x="${f1(X(ph))}" y="${bot - 16}" font-size="27" text-anchor="middle" fill="${C.chain}" font-family="JetBrains Mono" font-weight="700" paint-order="stroke" stroke="#0b1224" stroke-width="6">φ ${deg(ph)}</text>`;
          // ψ: dikke gele balk langs de zijas + horizontale hulplijn
          if (k2 > 0) hi += `<line x1="${lft}" y1="${bot}" x2="${lft}" y2="${f1(Y(ps))}" stroke="${C.trna}" stroke-width="7" stroke-linecap="round"/>` +
            `<line x1="${lft}" y1="${f1(Y(ps))}" x2="${X0 + S}" y2="${f1(Y(ps))}" stroke="${C.trna}" stroke-width="2.5" stroke-dasharray="7 6" opacity=".9"/>` +
            `<text x="${lft + 16}" y="${f1(Y(ps) + 34)}" font-size="27" fill="${C.trna}" font-family="JetBrains Mono" font-weight="700" paint-order="stroke" stroke="#0b1224" stroke-width="6">ψ ${deg(ps)}</text>`;
          // snijpunt = het punt van dit aminozuur
          if (k3 > 0) hi += `<g opacity="${f1(k3)}">` + `<circle cx="${f1(X(-60))}" cy="${f1(Y(-45))}" r="${f1(11 + 14 * (1 - k3))}" fill="none" stroke="#fff" stroke-width="2"/>` + dot(-60, -45, HCOL) +
            HELIX_G(X(-60) + 34, Y(-45) - 34, HCOL) + `<text x="${f1(X(-60) + 86)}" y="${f1(Y(-45) - 25)}" font-size="27" fill="${HCOL}" font-family="Inter" font-weight="700" paint-order="stroke" stroke="#0b1224" stroke-width="6">${T2('α-helix', 'α-helix')}</text></g>`;
        } else if (step === 1) {
          const kb = ease(sub(p, .62, .8));
          info = `<g opacity="${f1(1 - ease(sub(p, 0, .3)))}">` + exBox(1, -60, -45, 1) + '</g>';
          hi += dot(-60, -45, HCOL) + `<g opacity="${f1(kb)}">${dot(-120, 130, BCOL)}</g>`;
        } else if (step === 2 && p < .25) {
          const fo = 1 - ease(sub(p, 0, .25));
          hi += `<g opacity="${f1(fo)}">${dot(-60, -45, HCOL)}${dot(-120, 130, BCOL)}</g>`;
        }
        if (step === 1) {
          info += `<g opacity="${f1(ease(sub(p, .35, .6)))}">` + box(390, 150) +
            `<rect x="960" y="418" width="34" height="26" rx="4" fill="#2b5ea8"/>` + txt(1010, 440, T2('voorkeur', 'favoured'), C.text, 25, 'start') +
            `<rect x="960" y="472" width="34" height="26" rx="4" fill="#173a6b" stroke="#3a4a6b"/>` + txt(1010, 494, T2('toegestaan', 'allowed'), C.text, 25, 'start') + '</g>';
        } else if (step >= 2 && data) {
          const cur = data[Math.max(0, Math.min(n - 1, shown - 1))];
          const cnt = f => data.slice(0, shown).filter(f).length;
          const pct = f => Math.round(100 * cnt(f) / Math.max(1, shown));
          if (step === 2 && cur) {
            hi += `<circle cx="${f1(X(cur.phi))}" cy="${f1(Y(cur.psi))}" r="12" fill="none" stroke="#fff" stroke-width="3"/>`;
            info = box(390, 200) + `<text x="960" y="440" font-size="32" fill="#ffc247" font-family="JetBrains Mono" font-weight="700">${L3(cur)}</text>` +
              `<text x="960" y="490" font-size="27" fill="${C.text}" font-family="JetBrains Mono">φ ${deg(cur.phi)}  ψ ${deg(cur.psi)}</text>` +
              txt(960, 545, T2(`${shown} van ${n} residuen`, `${shown} of ${n} residues`), C.muted, 23, 'start');
          } else {
            const nGp = cnt(r => r.resn === 'GLY' && r.phi > 0);
            const lines = {
              3: [T2('In het α-gebied', 'In the α region'), `${cnt(isAlpha)} / ${n} (${pct(isAlpha)} %)`],
              4: [T2('In het β-gebied', 'In the β region'), `${cnt(isBeta)} / ${n} (${pct(isBeta)} %)`],
              5: [T2('Glycine (Gly)', 'Glycine (Gly)'), `${cnt(r => r.resn === 'GLY')}`, T2(`waarvan ${nGp} met φ > 0`, `of which ${nGp} with φ > 0`)],
              6: [T2('Proline (Pro)', 'Proline (Pro)'), `${cnt(r => r.resn === 'PRO')}`],
              7: [T2('Uitschieters (zonder Gly)', 'Outliers (Gly excluded)'), `${cnt(r => r.resn !== 'GLY' && !allowed(r))}`],
            }[step];
            info = box(390, lines[2] ? 200 : 140) + title(lines[0]) + big(lines[1], hcol) + (lines[2] ? small(lines[2]) : '');
            if (step === 6) hi += `<line x1="${f1(X(-60))}" y1="${Y0}" x2="${f1(X(-60))}" y2="${Y0 + S}" stroke="#7fdc6a" stroke-width="2.5" stroke-dasharray="8 6" opacity=".9"/>` +
              `<text x="${f1(X(-60) + 12)}" y="${Y0 + 40}" font-size="25" fill="#7fdc6a" font-family="Inter" font-weight="700" paint-order="stroke" stroke="#0b1224" stroke-width="5">φ ≈ −60°</text>`;
            if (step === 7) data.filter(r => r.resn !== 'GLY' && !allowed(r)).forEach(r => { hi += `<circle cx="${f1(X(r.phi))}" cy="${f1(Y(r.psi))}" r="12" fill="none" stroke="${C.danger}" stroke-width="2.5"/>`; });
          }
        }
        $('ra-hi').innerHTML = hi; $('ra-info').innerHTML = info;
      },
    };
  },
};
