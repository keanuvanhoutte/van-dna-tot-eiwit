import { C, T2, svgOpen, txt, cam, sub, ease, lerp, clamp, f1 } from '../../kit.js';
import { K, dsRing, arcPath, onCircle, rodCell, prot, panel, arrow } from './_bkit.js';

/* Plasmide: eigen ori (kopieaantal), resistentiegen (bla → β-lactamase), overdracht via conjugatie (oriT, tra-genen).
 * Bronnen: del Solar et al. 1998 (replicatie & kopieaantal), Virolle et al. 2020 (conjugatie), UniProt P62593 (TEM-1 β-lactamase). */
const PX = 500, PY = 450, PR = 230;
const ARC = { ori: [-22, 22], bla: [55, 135], tra: [175, 285], oriT: [298, 306] };

/* β-lactamantibioticum als icoon: vierring (β-lactam) aan vijfring; open = de vierring is opengeknipt */
function lactam(x, y, open, op = 1) {
  if (op <= .01) return '';
  const sq = open ? `<path d="M${x - 30},${y - 15} h-26 v30 h26" fill="none" stroke="${K.amp}" stroke-width="3"/><path d="M${x - 64},${y - 22} l-10,-10" stroke="${C.danger}" stroke-width="3"/>`
    : `<rect x="${x - 56}" y="${y - 15}" width="26" height="30" fill="none" stroke="${K.amp}" stroke-width="3"/>`;
  return `<g opacity="${f1(op)}">${sq}<path d="M${x - 30},${y - 15} L${x - 4},${y - 26} L${x + 12},${y} L${x - 4},${y + 26} L${x - 30},${y + 15}" fill="none" stroke="${K.amp}" stroke-width="3"/></g>`;
}

export default {
  id: 'bplasmide',
  title: { nl: 'Plasmiden: kleine extra ringen', en: 'Plasmids: small extra rings' },
  scale: { nl: '≈ 2 tot > 100 kb', en: '≈ 2 to > 100 kb' }, time: { nl: 'conjugatie: minuten', en: 'conjugation: minutes' },
  org: { nl: 'bacterie (Escherichia coli)', en: 'bacterium (Escherichia coli)' },
  legend: [[K.plas, { nl: 'plasmide-DNA', en: 'plasmid DNA' }], [K.ori, { nl: 'ori: startplaats kopiëren', en: 'ori: origin of copying' }], [K.res, { nl: 'resistentiegen (bla)', en: 'resistance gene (bla)' }],
    [K.tra, { nl: 'tra-genen: overdracht', en: 'tra genes: transfer' }], [K.amp, { nl: 'ampicilline', en: 'ampicillin' }]],
  simplified: {
    nl: 'Eén getekend plasmide combineert onderdelen van verschillende soorten: kleine kloneerplasmiden (≈ 3 kb) hebben geen tra-genen, grote conjugatieve plasmiden (zoals F, ≈ 100 kb) wel; veel resistentieplasmiden (R-plasmiden) dragen beide. Replicatie gebeurt bij veel plasmiden in één richting vanaf ori (bij andere via een "rollende cirkel"); hier niet in detail. Bij conjugatie trekt de pilus de cellen naar elkaar; de DNA-streng gaat via een transportkanaal (type IV-secretiesysteem) op de contactplek over. β-lactamase werkt in de ruimte tussen de twee membranen (periplasma), niet in het cytoplasma.',
    en: 'One drawn plasmid combines parts of different kinds: small cloning plasmids (≈ 3 kb) have no tra genes, large conjugative plasmids (such as F, ≈ 100 kb) do; many resistance plasmids (R plasmids) carry both. Many plasmids replicate in one direction from ori (others by a "rolling circle"); not shown in detail. In conjugation the pilus pulls the cells together; the DNA strand passes through a transport channel (type IV secretion system) at the contact site. β-lactamase works in the space between the two membranes (periplasm), not in the cytoplasm.' },
  parts: [
    { c: K.plas, t: { nl: 'plasmide', en: 'plasmid' }, m: ['≈ 2–100+ kb'], d: { nl: 'Een kleine, losse DNA-ring naast het gewone chromosoom: van een paar duizend tot meer dan honderdduizend letterparen.', en: 'A small, separate DNA ring next to the ordinary chromosome: from a few thousand to more than a hundred thousand letter pairs.' },
      p: { nl: 'Extrachromosomaal, circulair dsDNA-replicon van ≈ 2 tot > 100 kb.', en: 'Extrachromosomal circular dsDNA replicon of ≈ 2 to > 100 kb.' } },
    { c: K.ori, t: 'ori', m: ['ori + regeleiwitten of -RNA’s', 'ori + control proteins or RNAs', 'houden het aantal constant', 'keep the number constant'], d: { nl: 'De eigen startplek voor het kopiëren (gele streep). Samen met regel-eiwitten of -RNA’s bepaalt ze hoeveel kopieën er in de cel zijn.', en: 'The plasmid’s own starting point for copying (yellow stripe). Together with control proteins or RNAs it sets how many copies the cell has.' },
      p: { nl: 'Replicatieoorsprong; het kopieaantal wordt geregeld via antisense-RNA’s of iteron-bindende Rep-eiwitten.', en: 'Origin of replication; copy number is controlled by antisense RNAs or iteron-binding Rep proteins.' } },
    { c: K.plas, t: { nl: 'groot plasmide (F)', en: 'large plasmid (F)' }, m: ['1–2 per cel', '1–2 per cell'], d: { nl: 'Grote plasmiden, zoals F, zijn er maar één of twee keer per cel.', en: 'Large plasmids, such as F, are present only once or twice per cell.' },
      p: { nl: 'Laag kopieaantal (1–2), strikt gekoppeld aan de celcyclus, met een actief verdelingssysteem.', en: 'Low copy number (1–2), tightly coupled to the cell cycle, with an active partitioning system.' } },
    { c: K.plas, t: { nl: 'klein plasmide', en: 'small plasmid' }, m: ['tientallen of meer', 'tens or more'], d: { nl: 'Kleine plasmiden komen in tientallen kopieën of meer per cel voor.', en: 'Small plasmids occur in tens of copies or more per cell.' },
      p: { nl: 'Hoog kopieaantal; verdeling over de dochtercellen gebeurt grotendeels willekeurig.', en: 'High copy number; distribution to the daughter cells is largely random.' } },
    { c: K.res, t: { nl: 'bla (resistentie)', en: 'bla (resistance)' }, d: { nl: 'Een gen dat de bacterie beschermt tegen penicilline-achtige antibiotica (rode boog; het bolletje toont de leesrichting).', en: 'A gene that protects the bacterium against penicillin-like antibiotics (red arc; the dot shows the reading direction).' },
      p: { nl: 'bla-gen (bv. TEM-1) dat codeert voor een β-lactamase.', en: 'bla gene (e.g. TEM-1) encoding a β-lactamase.' } },
    { c: K.res, t: 'β-lactamase', m: ['enzym van het bla-gen', 'enzyme from the bla gene'], d: { nl: 'Het enzym dat het bla-gen maakt. Het knipt de ring in het antibioticum open, zodat het niet meer werkt.', en: 'The enzyme made by the bla gene. It cuts open the ring in the antibiotic, so it no longer works.' },
      p: { nl: 'Serine-β-lactamase dat de amidebinding van de β-lactamring hydrolyseert; actief in het periplasma.', en: 'Serine β-lactamase that hydrolyses the amide bond of the β-lactam ring; active in the periplasm.' } },
    { c: K.amp, t: { nl: 'ampicilline', en: 'ampicillin' }, m: ['ring open = werkt niet meer', 'ring open = no longer works'], d: { nl: 'Een antibioticum uit de penicillinefamilie. Het vierkantje is de ring die het werkzaam maakt; open = onschadelijk.', en: 'An antibiotic from the penicillin family. The small square is the ring that makes it work; open = harmless.' },
      p: { nl: 'Aminopenicilline met een β-lactamring (vierring) gekoppeld aan een thiazolidinering (vijfring).', en: 'Aminopenicillin with a β-lactam ring (four-membered) fused to a thiazolidine ring (five-membered).' } },
    { c: K.tra, t: { nl: 'tra-genen', en: 'tra genes' }, d: { nl: 'Genen voor de overdracht: ze maken het draadje (pilus) en het kanaaltje waarlangs het plasmide naar een buurcel gaat.', en: 'Genes for transfer: they make the thread (pilus) and the channel through which the plasmid goes to a neighbouring cell.' },
      p: { nl: 'Transfergenen voor de F-pilus, het type IV-secretiesysteem en het relaxosoom.', en: 'Transfer genes for the F pilus, the type IV secretion system and the relaxosome.' } },
    { c: '#fff', t: 'oriT', d: { nl: 'Het witte streepje: de plek waar het plasmide wordt opengeknipt om één streng door te geven.', en: 'The white stripe: the spot where the plasmid is nicked open to pass on one strand.' },
      p: { nl: 'Origin of transfer; de relaxase knipt hier één streng en blijft covalent aan het 5′-einde gebonden.', en: 'Origin of transfer; the relaxase nicks one strand here and stays covalently attached to the 5′ end.' } },
    { c: C.text, t: { nl: 'donor (met plasmide)', en: 'donor (with plasmid)' }, d: { nl: 'De bacterie die het plasmide al heeft en het doorgeeft.', en: 'The bacterium that already has the plasmid and passes it on.' },
      p: { nl: 'Donorcel (bv. F⁺) die de conjugatieve overdracht start.', en: 'Donor cell (e.g. F⁺) that initiates conjugative transfer.' } },
    { c: C.text, t: { nl: 'ontvanger', en: 'recipient' }, m: ['→ ook resistent', '→ resistant too'], d: { nl: 'De buurcel die het plasmide krijgt, en daarmee ook de resistentie.', en: 'The neighbouring cell that receives the plasmid, and with it the resistance too.' },
      p: { nl: 'Recipiënte cel (F⁻), na de overdracht een transconjugant.', en: 'Recipient cell (F⁻), a transconjugant after transfer.' } },
    { c: K.tra, t: 'pilus', d: { nl: 'Het buisje tussen de twee cellen. Het trekt ze naar elkaar toe.', en: 'The tube between the two cells. It pulls them towards each other.' },
      p: { nl: 'F-pilus; trekt zich terug om cel-celcontact te vormen; de DNA-overdracht gebeurt via het T4SS op de contactplek.', en: 'F pilus; retracts to bring cells into contact; DNA transfer occurs via the T4SS at the contact site.' } },
    { c: K.plas, t: { nl: 'één streng', en: 'one strand' }, m: ['gaat over ↓', 'passes over ↓', 'weer dubbel', 'double again'], d: { nl: 'Er gaat maar één DNA-streng over. In de ontvanger wordt er een tweede streng bij gemaakt, zodat het plasmide weer dubbel is.', en: 'Only one DNA strand passes over. In the recipient a second strand is made, so the plasmid is double again.' },
      p: { nl: 'Enkelstrengse overdracht in 5′→3′-richting; complementaire synthese in donor en recipiënt herstelt dsDNA.', en: 'Single-strand transfer in the 5′→3′ direction; complementary synthesis in donor and recipient restores dsDNA.' } },
  ],
  steps: [
    { dur: 7000, cam: cam(800, 450, 1600), title: { nl: 'Een plasmide is een kleine DNA-ring', en: 'A plasmid is a small DNA ring' },
      text: { nl: 'Een plasmide is een eigen ring dubbelstrengs DNA. Meestal is het veel kleiner dan het chromosoom.', en: 'A plasmid is a separate ring of double-stranded DNA. It is usually much smaller than the chromosome.' } },
    { dur: 9000, cam: cam(800, 450, 1600), title: { nl: 'Een eigen startplaats: ori', en: 'Its own starting point: ori' },
      text: { nl: 'Het plasmide heeft een eigen startplaats voor kopiëren (ori). Die bepaalt mee hoeveel kopieën er in de cel zijn.', en: 'The plasmid has its own starting point for copying (ori). It helps set how many copies there are in the cell.' } },
    { dur: 9000, cam: cam(800, 450, 1600), title: { nl: 'Extra genen, zoals resistentie', en: 'Extra genes, such as resistance' },
      text: { nl: 'Plasmiden dragen vaak extra genen. Het bla-gen maakt β-lactamase: dat enzym knipt ampicilline open.', en: 'Plasmids often carry extra genes. The bla gene makes β-lactamase: this enzyme cuts ampicillin open.' } },
    { dur: 9000, cam: cam(800, 450, 1600), title: { nl: 'Doorgeven aan een buur: conjugatie', en: 'Passing it to a neighbour: conjugation' },
      text: { nl: 'Met een pilus maakt de bacterie contact met een andere. Eén streng van het plasmide gaat over.', en: 'With a pilus the bacterium makes contact with another one. One strand of the plasmid passes over.' } },
    { dur: 8000, cam: cam(800, 450, 1600), title: { nl: 'Nu hebben beide cellen het plasmide', en: 'Now both cells have the plasmid' },
      text: { nl: 'In beide cellen wordt de enkele streng weer dubbel. Zo verspreidt resistentie zich tussen bacteriën.', en: 'In both cells the single strand becomes double again. This is how resistance spreads between bacteria.' } },
  ],
  svg() {
    return svgOpen() + `
    <g id="bp-ring"></g>
    <g data-node="replicatie" data-color="${K.ori}" data-label="${T2('Hoe DNA gekopieerd wordt', 'How DNA is copied')}"><path d="${arcPath(PX, PY, PR, ...ARC.ori)}" stroke="${K.ori}" stroke-width="22" fill="none" stroke-opacity=".001"/><circle data-anchor="replicatie" cx="${PX}" cy="${PY - PR - 70}" r="1" fill="none"/></g>
    <g id="bp-copy"></g>
    <g id="bp-side"></g>
    <g data-node="bgen" data-color="${K.res}" data-label="${T2('Onderdelen van een gen', 'Parts of a gene')}" data-pos="below"><path d="${arcPath(PX, PY, PR, ...ARC.bla)}" stroke="${K.res}" stroke-width="22" fill="none" stroke-opacity=".001"/><circle data-anchor="bgen" cx="${PX + 250}" cy="${PY + 230}" r="1" fill="none"/></g>
    <g id="bp-lab"></g>
    </svg>`;
  },
  init(svg) {
    const $ = id => svg.getElementById(id);
    const feat = (k, col, w, op) => `<path d="${arcPath(PX, PY, PR, ...ARC[k])}" stroke="${col}" stroke-width="${w}" fill="none" opacity="${f1(op)}" stroke-linecap="butt"/>`;
    const fLab = (k, s, col, size, op, d = 62) => { const a = (ARC[k][0] + ARC[k][1]) / 2, [x, y] = onCircle(PX, PY, PR + d, a); const anc = x > PX + 60 ? 'start' : x < PX - 60 ? 'end' : 'middle'; return `<g opacity="${f1(op)}">` + txt(x, y + 8, s, col, size, anc, 700) + '</g>'; };
    return {
      update(t, s) {
        const { step, p } = s;
        const hi = k => ({ ori: step === 1, bla: step === 2, tra: step >= 3, oriT: step >= 3 }[k] ? 1 : step === 0 ? .9 : .35);
        // het plasmide zelf + onderdelen
        let g = dsRing(PX, PY, PR, K.plas, 6, 1);
        g += feat('ori', K.ori, 18, hi('ori')) + feat('bla', K.res, 18, hi('bla')) + feat('tra', K.tra, 18, hi('tra')) + feat('oriT', '#fff', 18, step >= 3 ? 1 : .4);
        // pijlpunt op bla (leesrichting)
        const [ax, ay] = onCircle(PX, PY, PR, ARC.bla[1] + 3);
        g += `<circle cx="${f1(ax)}" cy="${f1(ay)}" r="10" fill="${K.res}" opacity="${f1(hi('bla'))}"/>`;
        g += fLab('ori', 'ori', K.ori, 30, hi('ori'), 50) + fLab('bla', T2('bla (resistentie)', 'bla (resistance)'), K.res, 26, hi('bla'), 34) + fLab('tra', T2('tra-genen', 'tra genes'), K.tra, 26, hi('tra'), 34) + fLab('oriT', 'oriT', '#fff', 22, step >= 3 ? 1 : .4, 30);
        g += txt(PX, PY - 4, T2('plasmide', 'plasmid'), K.plas, 34, 'middle', 800) + `<g opacity="${f1(step === 0 ? sub(p, .3, .5) : 1)}">` + txt(PX, PY + 40, T2('≈ 2–100+ kb', '≈ 2–100+ kb'), C.muted, 24) + '</g>';
        // kopiëren vanaf ori (stap 1): een nieuwe streng groeit rond
        if (step === 1) {
          const u = ease(sub(p, .05, .5));
          if (u > .01) g += `<path d="${arcPath(PX, PY, PR - 22, 0, Math.min(359.5, u * 360))}" stroke="${K.ori}" stroke-width="5" fill="none" stroke-dasharray="10 6"/>` + (u < .99 ? `<circle cx="${f1(onCircle(PX, PY, PR - 22, u * 360)[0])}" cy="${f1(onCircle(PX, PY, PR - 22, u * 360)[1])}" r="9" fill="${K.ori}"/>` : '');
        }
        $('bp-ring').innerHTML = g;

        // zijpanelen
        let sd = '';
        if (step === 1) {
          const o = sub(p, .5, .7);
          sd += `<g opacity="${f1(o)}">` + panel(960, 170, 590, 560) + txt(1255, 225, T2('Hoeveel kopieën per cel?', 'How many copies per cell?'), C.text, 28, 'middle', 700) +
            rodCell(1000, 255, 240, 170) + dsRing(1120, 340, 22, K.plas, 3) + txt(1120, 450, T2('groot plasmide (F)', 'large plasmid (F)'), C.text, 22) + txt(1120, 482, T2('1–2 per cel', '1–2 per cell'), K.ori, 24, 'middle', 800) +
            rodCell(1290, 255, 240, 170) + [[1340, 315], [1380, 345], [1420, 310], [1460, 350], [1350, 365], [1410, 375], [1470, 315], [1440, 290]].map(([x, y]) => dsRing(1410 + (x - 1410) * .7, 340 + (y - 340) * .7, 10, K.plas, 2)).join('') +
            txt(1410, 450, T2('klein plasmide', 'small plasmid'), C.text, 22) + txt(1410, 482, T2('tientallen of meer', 'tens or more'), K.ori, 24, 'middle', 800) +
            txt(1255, 560, T2('ori + regeleiwitten of -RNA’s', 'ori + control proteins or RNAs'), C.muted, 22) + txt(1255, 594, T2('houden het aantal constant', 'keep the number constant'), C.muted, 22) + '</g>';
        }
        if (step === 2) {
          const o = sub(p, .15, .35), cut = ease(sub(p, .55, .7));
          /* β-lactamase met zijn naam erboven (de rechterkant van het enzym is de actieve plaats). Een ampicilline schuift met zijn
             β-lactamring (vierkantje) in de actieve plaats, wordt daar opengeknipt en het geopende product komt vrij (rechtsonder);
             daarna schuift een volgende ampicilline in het enzym.
             De pijl naar het enzym eindigt op x = 992, d.w.z. ín het enzym (dat op x = 980 begint), niet 5 px ervoor. */
          sd += `<g opacity="${f1(o)}">` + arrow(PX + 300, PY - 60, 992, 340, K.res, 4) + prot(1060, 330, 80, 52, K.res, 1, 8) + txt(1060, 264, 'β-lactamase', K.res, 22, 'middle', 700) +
            txt(1060, 420, T2('enzym van het bla-gen', 'enzyme from the bla gene'), C.muted, 21) + '</g>';
          const S0 = [1400, 250], DK = [1151, 330], PR0 = [1310, 440];
          const at = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
          const d1 = ease(sub(p, .3, .45)), r1 = ease(sub(p, .55, .7)), q1 = r1 > 0 ? at(DK, PR0, r1) : at(S0, DK, d1);
          const d2 = ease(sub(p, .75, .9)), q2 = at(S0, DK, d2);
          sd += lactam(q1[0], q1[1], p >= .5, sub(p, .2, .3)) + lactam(q2[0], q2[1], false, sub(p, .65, .75));
          sd += `<g opacity="${f1(sub(p, .3, .45))}">` + txt(1178, 324, T2('ampicilline', 'ampicillin'), K.amp, 24, 'start', 700) + '</g>';
          sd += `<g opacity="${f1(cut)}">` + txt(1300, 560, T2('ring open = werkt niet meer', 'ring open = no longer works'), C.ok, 24, 'middle', 700) + txt(1300, 596, T2('→ de bacterie overleeft', '→ the bacterium survives'), C.ok, 24, 'middle', 700) + '</g>';
        }
        if (step >= 3) {
          // donor (boven) en ontvanger (onder)
          const DX = 980, W = 520, H = 170, Y1 = 150, Y2 = 600;
          const tr = step === 3 ? ease(sub(p, .35, .9)) : 1;          // overdracht van de enkele streng
          const dbl = step === 4 ? ease(sub(p, .1, .55)) : 0;          // complementaire streng erbij
          sd += rodCell(DX, Y1, W, H) + rodCell(DX, Y2, W, H);
          sd += txt(DX + W / 2, Y1 - 18, T2('donor (met plasmide)', 'donor (with plasmid)'), C.text, 22) + txt(DX + W / 2, Y2 + H + 36, T2('ontvanger', 'recipient'), C.text, 22);
          // pilus + contactplek
          const pil = step === 3 ? ease(sub(p, 0, .3)) : 1;
          // pilus = doorschijnende buis tussen de cellen (zodat de streng erin zichtbaar is)
          const pyEnd = lerp(Y1 + H, Y2 + 4, pil);
          sd += `<line x1="${DX + W / 2}" y1="${Y1 + H - 4}" x2="${DX + W / 2}" y2="${f1(pyEnd)}" stroke="${K.tra}" stroke-width="26" stroke-linecap="round" stroke-opacity=".28"/>` +
            `<line x1="${DX + W / 2 - 13}" y1="${Y1 + H - 4}" x2="${DX + W / 2 - 13}" y2="${f1(pyEnd)}" stroke="${K.tra}" stroke-width="3"/><line x1="${DX + W / 2 + 13}" y1="${Y1 + H - 4}" x2="${DX + W / 2 + 13}" y2="${f1(pyEnd)}" stroke="${K.tra}" stroke-width="3"/>`;
          sd += `<g opacity="${f1(pil)}">` + txt(DX + W / 2 + 30, (Y1 + H + Y2) / 2 - 30, 'pilus', K.tra, 24, 'start', 700) + '</g>';
          // plasmide in donor: blijft; in ontvanger: groeiende enkele streng, daarna dubbel
          sd += dsRing(DX + 160, Y1 + H / 2, 40, K.plas, 4);
          if (tr > .01) {
            // de enkele streng loopt van het donorplasmide door de pilus naar de ontvanger (heldere roze draad met kop)
            const pts = [[DX + 200, Y1 + H / 2], [DX + W / 2, Y1 + H - 6], [DX + W / 2, Y2 + 6], [DX + 200, Y2 + H / 2]];
            const segL = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])), tot = segL.reduce((a, b) => a + b, 0);
            let left = Math.min(1, tr * 1.6) * tot, d = `M${pts[0][0]},${pts[0][1]}`, hx = pts[0][0], hy = pts[0][1];
            for (let i = 0; i < segL.length && left > 0; i++) { const k = Math.min(1, left / segL[i]); hx = lerp(pts[i][0], pts[i + 1][0], k); hy = lerp(pts[i][1], pts[i + 1][1], k); d += ` L${f1(hx)},${f1(hy)}`; left -= segL[i]; }
            sd += `<g opacity="${f1(1 - dbl)}"><path d="${d}" stroke="${K.plas}" stroke-width="6" fill="none" stroke-linejoin="round"/>` + (tr * 1.6 < 1 ? `<circle cx="${f1(hx)}" cy="${f1(hy)}" r="9" fill="#fff"/>` : '') + '</g>';
            if (step === 3) sd += `<g opacity="${f1(sub(p, .45, .6))}">` + txt(DX + W / 2 - 30, (Y1 + H + Y2) / 2 + 20, T2('één streng', 'one strand'), K.plas, 26, 'end', 800) + txt(DX + W / 2 - 30, (Y1 + H + Y2) / 2 + 50, T2('gaat over ↓', 'passes over ↓'), C.text, 22, 'end', 600) + '</g>';
            const ang = clamp((tr - .5) * 2) * 359.5;
            if (ang > 1 && dbl < .99) sd += `<path d="${arcPath(DX + 160, Y2 + H / 2, 40, 0, ang)}" stroke="${K.plas}" stroke-width="4" fill="none"/>`;
          }
          if (dbl > .01) sd += dsRing(DX + 160, Y2 + H / 2, 40, K.plas, 4, dbl);
          if (step === 4) sd += `<g opacity="${f1(sub(p, .55, .75))}">` + txt(DX + 360, Y2 + H / 2 - 6, T2('weer dubbel', 'double again'), K.plas, 22, 'middle', 700) + txt(DX + 360, Y2 + H / 2 + 26, T2('→ ook resistent', '→ resistant too'), C.ok, 22, 'middle', 700) + '</g>';
        }
        $('bp-side').innerHTML = sd;
      },
    };
  },
};
