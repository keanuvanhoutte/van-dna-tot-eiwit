import { C, L, defs, rng, squiggle } from '../../kit.js';
import { kernEnvelop, kernporie, ptsCirkel, ptsBoog, membraanPts, ribosoomKlein, cisterne, eiwitPad } from '../../bio.js';

export function sceneKern() {
  const r = rng(11);
  const cx = 760, cy = 470, R = 400;
  const P = (a, rad) => [cx + Math.cos(a * Math.PI / 180) * rad, cy + Math.sin(a * Math.PI / 180) * rad];
  // chromatine-territoria
  let chrom = '';
  const terr = [[560, 330], [620, 640], [900, 620], [1000, 420], [820, 230], [480, 520]];
  terr.forEach(([x, y], k) => {
    for (let i = 0; i < 22; i++) chrom += `<path d="${squiggle(r, x + (r() - .5) * 120, y + (r() - .5) * 110, 9, 11, 12)}" stroke="${C.dna}" stroke-width="${1.6 + r() * 1.4}" fill="none" opacity="${.25 + r() * .5}"/>`;
  });
  // heterochromatine tegen de envelop
  let hetero = '';
  for (let a = 0; a < 360; a += 3) if (r() > .35) {
    const [x, y] = P(a, R - 30 - r() * 14);
    hetero += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${3 + r() * 5}" fill="#27457e" opacity=".7"/>`;
  }
  // kernenvelop: buiten- en binnenmembraan (dubbellagen) die bij elke porie in elkaar overlopen; poriecomplexen apart (hotspot)
  const RE = R + 8, PA = Array.from({ length: 24 }, (_, i) => i * 15);
  /* ER-hals: tussen de poriën op 0° en 15° loopt de buitenste kernmembraan door in het membraan van het ruw ER; de
   * perinucleaire ruimte en het ER-lumen zijn één doorlopende ruimte (Alberts/MBoC hfst. 12; English & Voeltz 2013).
   * De envelop wordt daarom als open boog getekend (van a2 rond tot a1) en de hals + eerste ER-zak als één membraan. */
  const LUM = 'rgba(143,179,232,.16)', MW = 9, HALF = (7 + MW) / 2, A1 = 4.9, A2 = 10.1, SPAN = 360 - (A2 - A1);
  const arc = (a0, a1, rad, n) => Array.from({ length: n + 1 }, (_, i) => P(a0 + (a1 - a0) * i / n, rad));
  const env = kernEnvelop(arc(A2, A1 + 360, RE, 220), { closed: false, poriën: PA.map(a => ((a < A2 ? a + 360 : a) - A2) / SPAN), w: MW, gap: 7, poreW: 20, npc: false, lumen: LUM });
  // eerste ER-zak (verticaal, zelfde vorm als bio.cisterne) als puntenlijst, zodat de hals erin kan overlopen
  const ER = { x: 1450, y: 470, a: 330, t: 11, buig: 14 };
  const erPt = (u, v) => [ER.x - ER.buig * (1 - (u / ER.a) ** 2) + v, ER.y + u];
  const links = [], rechts = [];
  for (let i = 0; i <= 24; i++) { const u = -ER.a + 2 * ER.a * i / 24, e = Math.abs(u / ER.a), h = ER.t + (ER.t * .5) * Math.max(0, (e - .7) / .3) ** 1.5; links.push(erPt(u, -h)); rechts.push(erPt(u, h)); }
  const kap = (from, to, end) => { const c = erPt(end * (ER.a + ER.t * 1.05), 0); return ptsBoog(from[0], from[1], c[0], c[1], to[0], to[1], 6).slice(1, -1); };
  const YT = 508, YB = 540, xL = y => erPt(y - ER.y, -ER.t)[0];                       // bovenwand en onderwand van de hals/buis
  const E1 = P(A1, RE + HALF), E2 = P(A2, RE + HALF);                                  // buitenmembraan aan beide kanten van de hals
  const boven = [...ptsBoog(E1[0], E1[1], 1192, YT, 1220, YT, 6), ...ptsBoog(1220, YT, (1220 + xL(YT)) / 2, YT, xL(YT) - 10, YT, 4).slice(1), ...ptsBoog(xL(YT) - 10, YT, xL(YT), YT, xL(YT), YT - 10, 3).slice(1)];
  const onder = [...ptsBoog(xL(YB), YB + 10, xL(YB), YB, xL(YB) - 10, YB, 3), ...ptsBoog(xL(YB) - 10, YB, (1220 + xL(YB)) / 2, YB, 1220, YB, 4).slice(1), ...ptsBoog(1220, YB, 1192, YB, E2[0], E2[1], 6).slice(1)];
  const halsPad = [...boven, ...links.filter(q => q[1] < YT - 12).reverse(), ...kap(rechts[0], links[0], -1).reverse(), ...rechts, ...kap(links[24], rechts[24], 1).reverse(), ...links.filter(q => q[1] > YB + 12).reverse(), ...onder];
  const binnenArc = arc(A1, A2, RE - HALF, 6);
  const ptsStr = Q => 'M' + Q.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' L');
  let erHals = `<path d="${ptsStr([...halsPad, ...binnenArc.slice().reverse()])}Z" fill="${LUM}"/>` + membraanPts(halsPad, { w: MW }) + membraanPts(binnenArc, { w: MW });
  // ruw ER: ribosomen aan de cytosolkant, grote eenheid tegen het membraan (rot 0 = grote eenheid onder)
  let erRib = '';
  for (let x = 1236; x <= 1400; x += 30) erRib += ribosoomKlein(x, YT - MW / 2 - 11, { s: .85 }) + ribosoomKlein(x + 15, YB + MW / 2 + 11, { s: .85, rot: 180 });
  for (let y = 170; y <= 780; y += 44) if (y < YT - 30 || y > YB + 30) erRib += ribosoomKlein(xL(y) - MW / 2 - 11, y, { s: .85, rot: -90 });
  let npc = '';
  for (const a of PA) { const [x, y] = P(a, RE); npc += kernporie(x, y, a + 90, { s: .7, H: 25, poreW: 20 }); }
  // cytoplasma: vrije polysomen naast de kern, ER-zakken (één membraan rond een lumen) verder naar rechts (niet over elkaar)
  let cyto = '';
  for (let k = 1; k < 3; k++) cyto += cisterne(1450 + k * 56, 470, { len: 660, dik: 22, buig: 14, w: 9, lumen: 'rgba(143,179,232,.16)' });   // eerste zak (k = 0) hoort bij de ER-hals hieronder; zelfde kromming en membraandikte (9) als de hals: de zakken raken elkaar niet
  let poly = '';
  for (const [x, y] of [[1195, 310], [1215, 615], [1165, 705], [1225, 410]]) {   // vrije polysomen, niet op de ER-hals
    poly += `<path d="M${x},${y} q25,-16 50,0 t50,0 t50,0" stroke="${C.rna}" stroke-width="2.5" fill="none"/>`;
    // ribosomen op het mRNA: grote + kleine eenheid; het mRNA loopt tussen beide (de golf ligt op y ± 6)
    for (let i = 0; i < 6; i++) { const xx = x + 12 + i * 25, u = xx - x, t = (u % 50) / 50, yy = y + (Math.floor(u / 50) % 2 ? 1 : -1) * 32 * t * (1 - t); poly += ribosoomKlein(xx, yy - 4, { s: .85, rot: 180 }); }   // grote eenheid boven, kleine onder het mRNA
  }
  // transcriptieplaats: "kerstboom" zoals in Miller-preparaten (RNA's worden langer richting het geneinde)
  const gx0 = 860, gy = 330, gx1 = 1060;
  let tree = `<path d="M${gx0 - 40},${gy + 30} C${gx0},${gy} ${gx1},${gy} ${gx1 + 40},${gy + 30}" stroke="${C.dna}" stroke-width="3" fill="none"/>`;
  for (let i = 0; i < 7; i++) {
    const x = gx0 + i * 30, len = 12 + i * 11;
    tree += `<path d="M${x},${gy + 8} q-6,${-len / 2} 0,${-len}" stroke="${C.rna}" stroke-width="2.2" fill="none" opacity=".95"/><path d="${eiwitPad(x, gy + 8, 5.5, 4.8, 30 + i, .1)}" fill="${C.prot}"/>`;   // Pol II op het gen
  }
  const exportPath = `M${gx1 + 10},${gy - 40} C1100,260 1110,230 ${P(-30, R + 40).map(v => v.toFixed(0)).join(',')} S1300,190 1330,240`;
  const importPath = `M${P(195, R + 20).map(v => v.toFixed(0)).join(',')} L${P(195, R - 40).map(v => v.toFixed(0)).join(',')} C430,480 480,560 520,575`;

  return `<svg viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg">${defs}
    <rect x="-800" y="-500" width="3200" height="1900" fill="#0c1530" opacity=".6"/>
    <g data-node="er" data-color="#8fb3e8" data-nolabel>${cyto}</g>
    <g data-node="translatie" data-color="${C.rrna}" data-label="${L({ nl: 'Polysomen · translatie', en: 'Polysomes · translation' })}">
      <rect x="1160" y="260" width="260" height="470" fill="transparent"/>${poly}
    </g>
    <!-- kernenvelop: dubbel membraan met perinucleaire ruimte -->
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#gNuc)"/>
    ${env}
    <g data-node="er" data-color="#8fb3e8" data-nolabel>${erHals}${erRib}</g><!-- ER-hals: buitenmembraan loopt door in het ruw ER -->
    <g data-node="chromatine" data-color="#27457e" data-nolabel>${hetero}</g>
    <g data-node="chromatine" data-color="${C.dna}">${chrom}<circle data-anchor="chromatine" cx="560" cy="300" r="1" fill="none"/></g>
    <g data-node="nucleolus" data-color="${C.rrna}">
      <path d="M640,420 C650,350 760,340 790,400 C830,470 770,540 700,520 C650,505 635,470 640,420Z" fill="#2a3d63" stroke="#4d6aa0" stroke-width="2"/>
      ${Array.from({ length: 40 }, () => `<circle cx="${(660 + r() * 120).toFixed(1)}" cy="${(390 + r() * 120).toFixed(1)}" r="${(1.5 + r() * 2.5).toFixed(1)}" fill="${C.rrna}" opacity=".55"/>`).join('')}
      <circle cx="690" cy="440" r="14" fill="#1b2a47"/><circle cx="740" cy="470" r="11" fill="#1b2a47"/>
    </g>
    <g data-node="kernimport" data-color="#9db4d8" data-label="${L({ nl: 'Kernporiecomplex', en: 'Nuclear pore complex' })}">${npc}<circle data-anchor="kernimport" cx="${P(225, R + 14)[0]}" cy="${P(225, R + 14)[1] - 6}" r="1" fill="none"/></g>

    <g data-node="transcriptie" data-color="${C.prot}" data-label="${L({ nl: 'Transcriptie van een gen', en: 'Transcription of a gene' })}">
      <rect x="${gx0 - 50}" y="${gy - 90}" width="${gx1 - gx0 + 100}" height="130" fill="transparent"/>${tree}
    </g>
    <g data-node="export" data-color="${C.rna}" data-label="${L({ nl: 'mRNA-export', en: 'mRNA export' })}">
      <circle data-anchor="export" cx="1150" cy="215" r="1" fill="none"/>
      <path d="${exportPath}" stroke="transparent" stroke-width="24" fill="none"/>
      ${[0, 1.5, 3].map(b => `<path d="M-12,0 q6,-8 12,0 t12,0" stroke="${C.rna}" stroke-width="3.5" fill="none"><animateMotion dur="4.5s" begin="-${b}s" repeatCount="indefinite" path="${exportPath}" rotate="auto"/></path>`).join('')}
    </g>
    <!-- adenovirus: capside dokt aan een kernporie, het DNA gaat de kern in en blijft episomaal -->
    <g data-node="adeno" data-color="${C.tdna}" data-label="${L({ nl: 'Adenovirus-DNA (episomaal)', en: 'Adenovirus DNA (episomal)' })}">
      <g transform="translate(${P(195, R + 50).map(v => v.toFixed(0)).join(' ')}) rotate(12)">
        ${[0, 60, 120, 180, 240, 300].map(a => `<circle cx="${(Math.cos(a * Math.PI / 180) * 40).toFixed(1)}" cy="${(Math.sin(a * Math.PI / 180) * 40).toFixed(1)}" r="4" fill="#f3a6d3"/>`).join('')}
        <polygon points="${[30, 90, 150, 210, 270, 330].map(a => `${(Math.cos(a * Math.PI / 180) * 30).toFixed(1)},${(Math.sin(a * Math.PI / 180) * 30).toFixed(1)}`).join(' ')}" fill="#4a2440" stroke="${C.tdna}" stroke-width="3" opacity=".75"/>
      </g>
      <path d="${importPath}" stroke="transparent" stroke-width="26" fill="none"/>
      <path d="${importPath}" stroke="${C.tdna}" stroke-width="2.5" fill="none" stroke-dasharray="5 7" opacity=".55"/>
      <path id="adenoDNA" d="${importPath}" stroke="${C.tdna}" stroke-width="3.5" fill="none" stroke-dasharray="900" stroke-dashoffset="900">
        <animate attributeName="stroke-dashoffset" values="900;0;0" keyTimes="0;.6;1" dur="6s" repeatCount="indefinite"/></path>
      <!-- lineair dubbelstrengs genoom met aan elk uiteinde het terminale eiwit -->
      <path d="M520,575 q20,40 60,30 q40,-10 50,30 q8,30 40,28" stroke="${C.tdna}" stroke-width="3.5" fill="none" opacity=".85" filter="url(#glow)"/>
      <circle cx="520" cy="575" r="6" fill="${C.prot}"/><circle cx="670" cy="663" r="6" fill="${C.prot}"/>
      <!-- de cel leest het virus-DNA af: één Pol II op het virus-DNA met een kort RNA (zelfde tekening als de kerstboom) -->
      <path d="M601,597 q-8,-14 0,-28" stroke="${C.rna}" stroke-width="3" fill="none" opacity=".95"/><path d="${eiwitPad(601, 603, 9, 7.5, 41, .1)}" fill="${C.prot}"/>
      <circle data-anchor="adeno" cx="555" cy="560" r="1" fill="none"/>
    </g>
    <text x="${cx}" y="${cy + R - 60}" fill="${C.muted}" font-size="22" text-anchor="middle" font-family="Inter" opacity=".75">${L({ nl: 'nucleoplasma', en: 'nucleoplasm' })}</text>
    <text x="1420" y="860" fill="${C.muted}" font-size="22" text-anchor="middle" font-family="Inter" opacity=".75">${L({ nl: 'cytoplasma', en: 'cytoplasm' })}</text>
  </svg>`;
}
