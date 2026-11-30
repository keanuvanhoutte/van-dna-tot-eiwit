/*
 * Ribosoombiogenese (mens) — rDNA → 47S pre-rRNA (Pol I) → snoRNP-modificaties → knippen (90S/SSU-processoom)
 * → r-eiwitten + 5S (Pol III) → aparte export van pre-40S en pre-60S → rijping in het cytoplasma.
 */
import { C, BASE, L, T2, svgOpen, pill, txt, cam, FULL, sub, ease, lerp, f1 } from '../../kit.js';
import { hud, placeHud, textBox, factor } from './_tlkit.js';
import { kernEnvelop, kernporie, ptsEllips, eiwit, ribosoom80S, polymerase } from '../../bio.js';

const NUC = [560, 460, 470, 390], NO = [500, 430, 265, 215];      // kern en nucleolus (ellipsen)
const PORE1 = [1020, 380], PORE2 = [1020, 540];
/* kernenvelop (dubbel membraan) langs de ellips van de kern; poriën als fractie van de omtrek (gemeten vanaf de rechterkant, met de klok mee) */
const PW = 82, NUCP = ptsEllips(NUC[0], NUC[1], NUC[2], NUC[3], 260);
const POREF = (() => { const L = [0]; for (let i = 1; i <= NUCP.length; i++) { const a = NUCP[i - 1], b = NUCP[i % NUCP.length]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const tot = L[L.length - 1]; return [PORE1, PORE2].map(([px, py]) => { let bi = 0, bd = 1e9; NUCP.forEach((q, i) => { const d = Math.hypot(q[0] - px, q[1] - py); if (d < bd) { bd = d; bi = i; } }); return L[bi] / tot; }); })();
const PANG = [PORE1, PORE2].map(([px, py]) => { const a = Math.atan2((py - NUC[1]) / NUC[3], (px - NUC[0]) / NUC[2]); return Math.atan2(NUC[3] * Math.cos(a), -NUC[2] * Math.sin(a)) * 180 / Math.PI; });
/* 47S pre-rRNA (≈ 13,4 kb): segmenten met lengte in kb */
const SEG = [['5′ETS', 3.66, 'sp'], ['18S', 1.87, 'r40'], ['ITS1', 1.08, 'sp'], ['5.8S', .16, 'r60'], ['ITS2', 1.17, 'sp'], ['28S', 5.07, 'r60'], ['3′ETS', .36, 'sp']];
const BX = 180, BY = 250, KB = 47;                               // balk: begin x, hoogte, px per kb
const SEGX = []; { let x = BX; for (const s of SEG) { const w = Math.max(16, s[1] * KB); SEGX.push([x, w]); x += w; } }
const COL = { sp: '#6b7894', r40: '#8df0dc', r60: C.rrna };
const ST = (dur, camv, nl, en, tnl, ten) => ({ dur, cam: camv, title: { nl, en }, text: { nl: tnl, en: ten } });
const E2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
/* door een porie: aanloop, even in de porie (met exportine), dan erdoor */
const VIA = (a, pore, b, k) => k < .4 ? E2(a, pore, k / .4) : k < .6 ? [pore[0], pore[1]] : E2(pore, b, (k - .6) / .4);
const EXO = [SEGX[4][0] + 115, BY + 167];                         // exosoom (stap 5): hier verdwijnen de spacers
const P40 = [400, 500], P60 = [640, 500];                        // plaats van pre-40S / pre-60S in de nucleolus
const R80 = ribosoom80S(0, 0, { s: .5, tRNAs: 0, mrna: false });   // rijp 80S (bio.js), gespiegeld getekend: 60S boven, 40S onder

export default {
  id: 'ribogenese',
  title: { nl: 'Ribosoombiogenese', en: 'Ribosome biogenesis' },
  scale: '≈ 1–5 µm', time: { nl: 'sterk versneld getoond', en: 'shown greatly sped up' },
  org: { nl: 'mens', en: 'human' },
  legend: [[C.dna, 'rDNA'], ['#8df0dc', '18S (→ 40S)'], [C.rrna, { nl: '5,8S + 28S (→ 60S)', en: '5.8S + 28S (→ 60S)' }], ['#6b7894', { nl: 'spacers (worden afgebroken)', en: 'spacers (degraded)' }], [C.prot, { nl: 'r-eiwitten / factoren', en: 'r-proteins / factors' }], ['#c3f06b', '5S rRNA'], ['#ffc247', 'snoRNA']],
  extra: {
    nl: '<p style="font-size:13px;color:#93a0bb">Lagen van de nucleolus: FC = fibrillair centrum (rDNA), DFC = dicht fibrillaire component (processing), GC = granulaire component (assemblage); de transcriptie gebeurt op de grens FC/DFC. De rRNA-modificaties (Me, Ψ) liggen vooral in de functionele centra van het ribosoom.</p>',
    en: '<p style="font-size:13px;color:#93a0bb">Layers of the nucleolus: FC = fibrillar centre (rDNA), DFC = dense fibrillar component (processing), GC = granular component (assembly); transcription takes place at the FC/DFC border. The rRNA modifications (Me, Ψ) lie mostly in the functional centres of the ribosome.</p>' },
  simplified: {
    nl: 'Sterk vereenvoudigd: in werkelijkheid gebeuren transcriptie, modificatie, knippen en assemblage grotendeels tegelijk (co-transcriptioneel), met > 200 assemblagefactoren en meerdere alternatieve knip-routes. Het 47S-transcript is op schaal (≈ 13 kb) maar de balk is 2D. Aantal en plaats van de getoonde modificaties zijn illustratief.',
    en: 'Strongly simplified: in reality transcription, modification, cleavage and assembly largely overlap (co-transcriptional), with > 200 assembly factors and several alternative processing pathways. The 47S transcript is to scale (≈ 13 kb) but the bar is 2D. Number and position of the modifications shown are illustrative.' },
  parts: [
    { c: C.rrna, t: 'nucleolus', d: { nl: 'Een plek in de kern zonder membraan (gestippelde rand) waar ribosomen gebouwd worden.', en: 'A spot in the nucleus without a membrane (dotted edge) where ribosomes are built.' },
      p: { nl: 'Nucleolus: membraanloos subnucleair compartiment rond de rDNA-clusters (NOR’s).', en: 'Nucleolus: membraneless subnuclear compartment around the rDNA clusters (NORs).' } },
    { c: '#9cc0ff', t: { nl: 'kern (nucleoplasma)', en: 'nucleus (nucleoplasm)' }, m: ['cytoplasma', 'cytoplasm'], d: { nl: 'Links de kern met dubbele wand, rechts het celvocht (cytoplasma), waar de ribosomen later werken.', en: 'On the left the nucleus with its double wall, on the right the cell fluid (cytoplasm), where the ribosomes work later.' },
      p: { nl: 'Nucleoplasma en cytoplasma, gescheiden door de kernenvelop.', en: 'Nucleoplasm and cytoplasm, separated by the nuclear envelope.' } },
    { c: '#9db4d8', t: { nl: 'kernporie', en: 'nuclear pore' }, d: { nl: 'Een poort in de kernwand. Eiwitten gaan hierlangs naar binnen, de ribosoomhelften naar buiten.', en: 'A gate in the nuclear envelope. Proteins come in this way, the ribosome halves go out.' },
      p: { nl: 'Kernporiecomplex; import van r-eiwitten en CRM1-afhankelijke export van pre-40S en pre-60S.', en: 'Nuclear pore complex; import of r-proteins and CRM1-dependent export of pre-40S and pre-60S.' } },
    { c: C.rrna, t: { nl: 'Lagen van de nucleolus', en: 'Layers of the nucleolus' }, m: ['FC: rDNA', 'FC/DFC-grens: transcriptie', 'FC/DFC border: transcription', 'DFC: processing', 'GC: assemblage', 'GC: assembly'], d: { nl: 'De nucleolus heeft drie lagen: in het midden de genen, daarrond waar het RNA bewerkt wordt, en buiten waar de onderdelen samenkomen.', en: 'The nucleolus has three layers: the genes in the middle, around them where the RNA is processed, and outside where the parts come together.' },
      p: { nl: 'Fibrillair centrum (FC), dicht fibrillaire component (DFC) en granulaire component (GC); transcriptie op de FC/DFC-grens.', en: 'Fibrillar centre (FC), dense fibrillar component (DFC) and granular component (GC); transcription at the FC/DFC border.' } },
    { c: C.dna2, t: { nl: 'rRNA-gen (≈ 13 kb)', en: 'rRNA gene (≈ 13 kb)' }, m: ['honderden kopieën', 'hundreds of copies', 'in tandem op chr', 'in tandem on chr', '13, 14, 15, 21, 22'], d: { nl: 'Het gen voor ribosoom-RNA. Het ligt in honderden kopieën achter elkaar, op vijf chromosomen.', en: 'The gene for ribosome RNA. It lies in hundreds of copies in a row, on five chromosomes.' },
      p: { nl: 'rDNA-eenheden in tandemherhaling op de korte armen van de acrocentrische chromosomen 13, 14, 15, 21 en 22.', en: 'rDNA units in tandem repeats on the short arms of the acrocentric chromosomes 13, 14, 15, 21 and 22.' } },
    { c: C.muted, t: { nl: 'spacer', en: 'spacer' }, d: { nl: 'Een stuk DNA tussen twee kopieën van het gen, dat niet wordt afgelezen.', en: 'A stretch of DNA between two copies of the gene that is not read.' },
      p: { nl: 'Intergene spacer (IGS) tussen rDNA-eenheden, met promoter- en regelelementen.', en: 'Intergenic spacer (IGS) between rDNA units, with promoter and regulatory elements.' } },
    { c: C.prot, t: { nl: 'Pol I + groeiende transcripten', en: 'Pol I + growing transcripts' }, d: { nl: 'Veel RNA-enzymen lezen tegelijk één gen. Hun RNA’s worden langer naar het einde toe: het lijkt een kerstboom.', en: 'Many RNA enzymes read one gene at once. Their RNAs get longer towards the end: it looks like a Christmas tree.' },
      p: { nl: 'RNA-polymerase I met nascente pre-rRNA’s (Miller-spreads, ‘kerstboom’).', en: 'RNA polymerase I with nascent pre-rRNAs (Miller spreads, ‘Christmas tree’).' } },
    { c: C.text, t: { nl: '47S pre-rRNA ≈ 13 kb (Pol I)', en: '47S pre-rRNA ≈ 13 kb (Pol I)' }, m: ['rijp rRNA ≈ 7 kb · spacers ≈ 6 kb', 'mature rRNA ≈ 7 kb · spacers ≈ 6 kb'], d: { nl: 'Eén lang voorloper-RNA met drie ribosoom-RNA’s en opvulstukken. Bijna de helft wordt later weggeknipt.', en: 'One long precursor RNA with three ribosome RNAs and spacer pieces. Almost half is cut away later.' },
      p: { nl: '47S-precursor die 18S, 5,8S en 28S rRNA bevat; ≈ 7 kb rijp rRNA en ≈ 6 kb getranscribeerde spacers.', en: '47S precursor containing 18S, 5.8S and 28S rRNA; ≈ 7 kb mature rRNA and ≈ 6 kb transcribed spacers.' } },
    { c: '#8df0dc', t: '18S', m: ['18S-E', '18S-E → 18S'], d: { nl: 'Het RNA voor de kleine helft van het ribosoom. Buiten de kern wordt het nog op maat geknipt.', en: 'The RNA for the small half of the ribosome. Outside the nucleus it is trimmed to size.' },
      p: { nl: '18S rRNA van de 40S-subeenheid; de precursor 18S-E wordt in het cytoplasma door NOB1 tot 18S gekliefd.', en: '18S rRNA of the 40S subunit; the 18S-E precursor is cleaved to 18S by NOB1 in the cytoplasm.' } },
    { c: C.rrna, t: '28S', m: ['5,8S', '5.8S'], d: { nl: 'De twee RNA’s voor de grote helft van het ribosoom: een lang (28S) en een kort (5,8S).', en: 'The two RNAs for the large half of the ribosome: a long one (28S) and a short one (5.8S).' },
      p: { nl: '28S en 5,8S rRNA van de 60S-subeenheid; het 5,8S is gepaard met het 28S.', en: '28S and 5.8S rRNA of the 60S subunit; the 5.8S is base-paired with the 28S.' } },
    { c: '#6b7894', t: '5′ETS', m: ['ITS1', 'ITS2', '3′ETS'], d: { nl: 'De grijze opvulstukken tussen en rond de ribosoom-RNA’s. Ze worden eruit geknipt en afgebroken.', en: 'The grey spacer pieces between and around the ribosome RNAs. They are cut out and broken down.' },
      p: { nl: 'Externe (5′/3′ETS) en interne (ITS1/ITS2) getranscribeerde spacers, verwijderd door endo- en exonucleasen.', en: 'External (5′/3′ETS) and internal (ITS1/ITS2) transcribed spacers, removed by endo- and exonucleases.' } },
    { c: C.methyl, t: 'Me', m: ['Me = 2′-O-methylribose (≈ 100×)'], d: { nl: 'Een klein methylgroepje dat op de suiker van een RNA-letter wordt gezet. Het ribosoom-RNA krijgt er zo’n honderd.', en: 'A small methyl group put onto the sugar of an RNA letter. Ribosome RNA gets about a hundred of them.' },
      p: { nl: '2′-O-methylering van de ribose, gestuurd door C/D-box-snoRNP’s.', en: 'Ribose 2′-O-methylation, guided by C/D box snoRNPs.' } },
    { c: '#ffc247', t: 'Ψ', m: ['Ψ = pseudo-uridine (≈ 100×)', 'Ψ = pseudouridine (≈ 100×)'], d: { nl: 'Een U die omgedraaid aan de suiker wordt vastgemaakt: pseudo-uridine. Ook daarvan zijn er zo’n honderd.', en: 'A U that is reattached to the sugar the other way round: pseudouridine. There are about a hundred of those too.' },
      p: { nl: 'Pseudo-uridylering (isomerisatie van U tot Ψ), gestuurd door H/ACA-snoRNP’s.', en: 'Pseudouridylation (isomerisation of U to Ψ), guided by H/ACA snoRNPs.' } },
    { c: '#ffc247', t: { nl: 'C/D-box-snoRNA', en: 'C/D box snoRNA' }, m: ['fibrillarine', 'fibrillarin'], d: { nl: 'Een klein gids-RNA met een eiwit. Het gids-RNA paart met het ribosoom-RNA, het eiwit zet er het methylgroepje op.', en: 'A small guide RNA with a protein. The guide RNA pairs with the ribosome RNA and the protein adds the methyl group.' },
      p: { nl: 'C/D-box-snoRNP; het snoRNA basepaart met het doel, fibrillarine is de methyltransferase.', en: 'C/D box snoRNP; the snoRNA base-pairs with the target, fibrillarin is the methyltransferase.' } },
    { c: '#ffe08a', t: { nl: 'H/ACA-snoRNA', en: 'H/ACA snoRNA' }, m: ['dyskerine', 'dyskerin'], d: { nl: 'Een ander gids-RNA met een eiwit, dat U’s omzet in pseudo-uridine.', en: 'Another guide RNA with a protein, which turns U’s into pseudouridine.' },
      p: { nl: 'H/ACA-snoRNP; dyskerine is de pseudo-uridinesynthase.', en: 'H/ACA snoRNP; dyskerin is the pseudouridine synthase.' } },
    { c: C.prot, t: { nl: 'SSU-processoom (90S) + U3', en: 'SSU processome (90S) + U3' }, d: { nl: 'Een grote knip- en bouwmachine met een klein RNA (U3). Ze knipt het RNA voor de kleine helft los.', en: 'A large cutting and building machine with a small RNA (U3). It cuts free the RNA for the small half.' },
      p: { nl: 'Small-subunit-processoom (90S-pre-ribosoom) met U3-snoRNA; vereist voor vroege klievingen rond het 18S.', en: 'Small-subunit processome (90S pre-ribosome) with U3 snoRNA; required for the early cleavages around 18S.' } },
    { c: '#5b6478', t: { nl: 'exosoom: spacers weg', en: 'exosome: spacers gone' }, d: { nl: 'Een afbraakmachine die de weggeknipte opvulstukken afbreekt.', en: 'A breakdown machine that degrades the cut-out spacer pieces.' },
      p: { nl: 'RNA-exosoom (3′→5′), o.a. betrokken bij afbraak van spacerfragmenten en 3′-rijping van 5,8S.', en: 'RNA exosome (3′→5′), involved among other things in spacer fragment decay and 3′ maturation of 5.8S.' } },
    { c: '#8df0dc', t: 'pre-40S', d: { nl: 'De kleine helft van het ribosoom in aanbouw, nog met hulpeiwitten (paarse bolletjes).', en: 'The small half of the ribosome under construction, still with helper proteins (purple dots).' },
      p: { nl: 'Pre-40S-deeltje: 18S-E-rRNA, r-eiwitten en assemblagefactoren.', en: 'Pre-40S particle: 18S-E rRNA, r-proteins and assembly factors.' } },
    { c: C.rrna, t: 'pre-60S', m: ['pre-60S → 60S'], d: { nl: 'De grote helft van het ribosoom in aanbouw. Na de laatste afwerking is het een echte grote helft (60S).', en: 'The large half of the ribosome under construction. After the final finishing it becomes a real large half (60S).' },
      p: { nl: 'Pre-60S-deeltje: 28S, 5,8S en 5S rRNA met r-eiwitten en assemblagefactoren.', en: 'Pre-60S particle: 28S, 5.8S and 5S rRNA with r-proteins and assembly factors.' } },
    { c: C.prot, t: { nl: 'r-eiwitten uit het cytoplasma', en: 'r-proteins from the cytoplasm' }, d: { nl: 'Zo’n 80 ribosoom-eiwitten worden buiten de kern gemaakt en naar binnen gebracht om in te bouwen.', en: 'About 80 ribosome proteins are made outside the nucleus and brought in to be built in.' },
      p: { nl: 'Ribosomale eiwitten (≈ 80 bij de mens), in het cytoplasma gesynthetiseerd en via importines de kern ingebracht.', en: 'Ribosomal proteins (≈ 80 in humans), synthesised in the cytoplasm and imported into the nucleus via importins.' } },
    { c: '#c3f06b', t: '5S rRNA (+ uL5, uL18)', m: ['5S-gen (chr 1) · Pol III', '5S gene (chr 1) · Pol III'], d: { nl: 'Een klein ribosoom-RNA dat apart gemaakt wordt, door een ander RNA-enzym. Het gaat met twee eiwitten naar de grote helft.', en: 'A small ribosome RNA that is made separately, by another RNA enzyme. It joins the large half together with two proteins.' },
      p: { nl: '5S rRNA, door Pol III getranscribeerd van genclusters op chr 1; ingebouwd als 5S-RNP met uL5 en uL18.', en: '5S rRNA, transcribed by Pol III from gene clusters on chr 1; incorporated as a 5S RNP with uL5 and uL18.' } },
    { c: C.prot2, t: 'CRM1', m: ['CRM1 · NMD3', 'apart, niet als 80S!', 'separately, not as 80S!'], d: { nl: 'Transporteiwitten die elke helft apart door de kernporie naar buiten brengen.', en: 'Transport proteins that carry each half out through the nuclear pore separately.' },
      p: { nl: 'Exportine CRM1 (XPO1, RanGTP-afhankelijk); NMD3 is de adaptor voor pre-60S. De subeenheden worden afzonderlijk geëxporteerd.', en: 'Exportin CRM1 (XPO1, RanGTP-dependent); NMD3 is the adaptor for pre-60S. The subunits are exported separately.' } },
    { c: C.prot2, t: 'NOB1', m: ['eIF6', 'NMD3'], d: { nl: 'Hulpeiwitten die er in het celvocht afgaan. Zolang ze erop zitten, kunnen de twee helften nog niet samen werken.', en: 'Helper proteins that come off in the cell fluid. As long as they are on, the two halves cannot work together yet.' },
      p: { nl: 'Cytoplasmatische rijping: NOB1 klieft 18S-E; eIF6 en NMD3 blokkeren subeenheidsassociatie tot ze worden vrijgezet.', en: 'Cytoplasmic maturation: NOB1 cleaves 18S-E; eIF6 and NMD3 block subunit joining until they are released.' } },
    { c: C.rna, t: 'mRNA', m: ['80S op het startcodon (AUG)', '80S on the start codon (AUG)'], d: { nl: 'Een boodschapper-RNA. Pas op het startcodon komen de kleine en de grote helft samen tot één ribosoom (80S).', en: 'A messenger RNA. Only at the start codon do the small and large halves come together into one ribosome (80S).' },
      p: { nl: 'Subeenheidsassociatie tot het 80S-initiatiecomplex gebeurt pas bij translatie-initiatie op het AUG-startcodon.', en: 'Subunit joining into the 80S initiation complex only occurs at translation initiation on the AUG start codon.' } },
    { c: C.text, t: '5′', m: ['3′'], d: { nl: 'De twee uiteinden van een RNA-streng.', en: 'The two ends of an RNA strand.' },
      p: { nl: '5′- en 3′-uiteinde van het transcript.', en: '5′ and 3′ ends of the transcript.' } },
  ],
  steps: [
    ST(8000, FULL, 'De bouw begint in de kern', 'Building starts in the nucleus', 'Dat gebeurt in de nucleolus: een plek in de kern zonder membraan, rond de genen voor ribosoom-RNA.', 'This happens in the nucleolus: a spot in the nucleus without a membrane, around the genes for ribosome RNA.'),
    ST(9000, cam(560, 470, 900), 'Honderden kopieën van het gen', 'Hundreds of copies of the gene', 'Deze genen liggen in honderden kopieën achter elkaar. Veel enzymen lezen tegelijk één gen: een kerstboom.', 'These genes lie in hundreds of copies in a row. Many enzymes read one gene at once: a Christmas tree.'),
    ST(8500, cam(510, 300, 820), 'Eén lang voorloper-RNA', 'One long precursor RNA', 'Eén lang RNA bevat drie ribosoom-RNA’s met opvulstukken ertussen. Zo ontstaan ze in gelijke aantallen.', 'One long RNA contains three ribosome RNAs with spacer pieces in between. This makes them in equal numbers.'),
    ST(9000, cam(520, 360, 900), 'Het RNA wordt aangepast', 'The RNA is modified', 'Kleine RNA’s met eiwitten zoeken de juiste plekken op en passen daar letters van het RNA chemisch aan.', 'Small RNAs with proteins find the right spots and chemically modify letters of the RNA there.'),
    ST(9000, cam(520, 400, 900), 'Knippen in twee routes', 'Cutting into two routes', 'Het RNA wordt geknipt: een deel voor de kleine helft, de rest voor de grote. Opvulstukken worden afgebroken.', 'The RNA is cut: one part goes to the small half, the rest to the large one. Spacer pieces are broken down.'),
    ST(9000, cam(720, 490, 1250), 'Eiwitten komen erbij', 'Proteins join', '≈ 80 eiwitten worden buiten de kern gemaakt en binnengebracht. Een klein RNA (5S) gaat naar de grote helft.', '≈ 80 proteins are made outside the nucleus and brought in. A small RNA (5S) joins the large half.'),
    ST(9000, cam(820, 460, 1350), 'Apart de kern uit', 'Leaving the nucleus separately', 'De twee helften verlaten de kern apart, door poriën in de kernwand, met hulp van transporteiwitten.', 'The two halves leave the nucleus separately, through the nuclear pores, helped by transport proteins.'),
    ST(9500, cam(1240, 460, 820), 'Afwerking buiten de kern', 'Finishing outside the nucleus', 'Buiten de kern wordt het RNA op maat geknipt en gaan hulpeiwitten eraf. Pas bij de start van translatie vormen ze samen een ribosoom.', 'Outside the nucleus the RNA is trimmed and helper proteins come off. Only at the start of translation do the halves form a ribosome.'),
  ],
  svg() {
    const [nx, ny, nrx, nry] = NUC, [ox, oy, orx, ory] = NO;
    return svgOpen() + `
    <path d="M${nx + nrx},-200 h1200 v1300 h-1200 Z" fill="url(#gCyto)" opacity=".5"/>
    <g data-node="kern" data-color="${C.dna}" data-label="${T2('Celkern', 'Nucleus')}" data-nolabel>
      <ellipse cx="${nx}" cy="${ny}" rx="${nrx}" ry="${nry}" fill="url(#gNuc)"/>
      ${kernEnvelop(NUCP, { poriën: POREF, poreW: PW, w: 12, gap: 12, npc: false })}
    </g>
    <g data-node="kernimport" data-color="#9db4d8" data-label="${T2('Kernporie', 'Nuclear pore')}" data-nolabel>${[PORE1, PORE2].map(([x, y], k) => kernporie(x, y, PANG[k], { s: 1.3, H: 36, poreW: PW })).join('')}</g>
    <g data-node="nucleolus" data-color="${C.rrna}" data-label="${T2('Nucleolus', 'Nucleolus')}">
      <ellipse cx="${ox}" cy="${oy}" rx="${orx}" ry="${ory}" fill="rgba(44,198,168,.08)" stroke="${C.rrna}" stroke-width="2.5" stroke-dasharray="3 7"/>
      ${[[360, 330], [620, 320], [420, 600], [640, 590]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="42" fill="rgba(44,198,168,.14)"/><circle cx="${x}" cy="${y}" r="20" fill="rgba(79,143,247,.18)"/>`).join('')}
      <circle id="rg-nA" data-anchor="nucleolus" cx="${ox + orx - 40}" cy="${oy + 40}" r="1" fill="none"/>
    </g>
    <g id="rg-lab"></g>
    <g data-node="polymerasen" data-color="${C.dna}" data-label="${T2('RNA-polymerase I', 'RNA polymerase I')}"><g id="rg-rdna"></g><circle id="rg-pA" data-anchor="polymerasen" r="1" fill="none"/></g>
    <g data-node="rnastructuur" data-color="${C.rrna}" data-label="rRNA" data-href="../atlas/index.html?id=rrna"><g id="rg-bar"></g><circle id="rg-bA" data-anchor="rnastructuur" r="1" fill="none"/></g>
    <g id="rg-sno"></g>
    <g data-node="ribosoom" data-color="${C.rrna}" data-label="${T2('Ribosoom (80S)', 'Ribosome (80S)')}"><g id="rg-part"></g><circle id="rg-rA" data-anchor="ribosoom" r="1" fill="none"/></g>
    <g data-node="translatie" data-color="${C.rna}" data-label="${T2('Translatie', 'Translation')}"><g id="rg-tl"></g><circle id="rg-tA" data-anchor="translatie" r="1" fill="none"/></g>
    <g id="rg-ov"></g>
    ${hud('rg-hud', [
      { node: 'translatie', label: { nl: '↩ Translatie (hoofdverhaal)', en: '↩ Translation (main story)' }, color: C.rrna },
      { node: 'ribosoom', label: { nl: 'Ribosoom (structuur)', en: 'Ribosome (structure)' }, color: C.rrna },
      { node: 'rnastructuur', label: { nl: 'rRNA in 3D', en: 'rRNA in 3D' }, color: C.rrna, href: '../atlas/index.html?id=ribosome' },
    ])}
    </svg>`;
  },
  init(svg) {
    const STEPS = this?.steps ?? [];
    const $ = id => svg.getElementById(id);
    const hide = id => $(id).setAttribute('cx', '-9999');
    /* deeltjes: kleine (pre-)40S en grote (pre-)60S subeenheid, met factoren (grijs-paarse bolletjes) */
    /* pre-40S (klein) en pre-60S (groot): rRNA met r-eiwitten, als bobbelige deeltjes; f = assemblagefactoren (paarse eiwitjes) */
    const small = (x, y, op = 1, f = 1, lab = '') => op <= .01 ? '' : `<g opacity="${f1(op)}">${eiwit(x, y, 30, 18, '#8df0dc', { seed: 40, bumps: .08 })}` +
      (f > .01 ? `<g opacity="${f1(f)}">${eiwit(x - 27, y + 14, 9, 7, C.prot3, { seed: 3 })}${eiwit(x + 27, y + 13, 8, 7, C.prot3, { seed: 4 })}</g>` : '') +
      (lab ? txt(x, y - 30, lab, '#8df0dc', 20, 'middle', 700) : '') + '</g>';
    const large = (x, y, op = 1, f = 1, lab = '', onder = false) => op <= .01 ? '' : `<g opacity="${f1(op)}">${eiwit(x, y, 38, 27, C.rrna, { seed: 60, bumps: .07 })}` +
      (f > .01 ? `<g opacity="${f1(f)}">${eiwit(x - 33, y - 17, 9, 8, C.prot3, { seed: 5 })}${eiwit(x + 34, y - 12, 9, 7, C.prot3, { seed: 6 })}${eiwit(x + 4, y - 29, 9, 7, C.prot3, { seed: 7 })}</g>` : '') +
      (lab ? txt(x, onder ? y + 64 : y - 50, lab, C.rrna, 20, 'middle', 700) : '') + '</g>';
    /* de 47S-balk; cut = 0..1 (knippen en uit elkaar), marks = modificaties */
    /* plaats van segment j bij knipstand cut: eerst gaan de knipplekken open (kleine spleten), dan vallen de spacers naar het exosoom
       en worden ze kleiner, en gaan de rRNA's naar hun deeltje */
    function segPos(j, cut) {
      const [name, , kind] = SEG[j];
      let [x, w] = SEGX[j], y = BY, o = 1;
      if (cut > 0) {
        x += (j - 3) * 10 * sub(cut, .02, .2);
        if (kind === 'sp') { const d = sub(cut, .22, .48); x = lerp(x, EXO[0] - 10 + (j - 3) * 8, d); y = lerp(BY, EXO[1] - 20, d); w = lerp(w, 18, d); o = 1 - sub(cut, .44, .54); }
        else if (kind === 'r40') { x += (P40[0] - 44 - x) * sub(cut, .55, 1); y += (P40[1] - 40 - BY) * sub(cut, .55, 1); }
        else { const tx = name === '28S' ? P60[0] - 100 : P60[0] - 130; x += (tx - x) * sub(cut, .55, 1); y += (P60[1] - 44 - BY) * sub(cut, .55, 1); if (name === '28S') w = lerp(w, 200, sub(cut, .55, 1)); }
        if (kind !== 'sp') o = 1 - sub(cut, .85, 1);
      }
      return [x, y, w, o];
    }
    function bar(op, cut, marks) {
      if (op <= .01) return '';
      let s = `<g opacity="${f1(op)}">`;
      SEG.forEach(([name, kb, kind], j) => {
        let [x, y, w, o] = segPos(j, cut);
        if (o <= .01) return;
        s += `<g opacity="${f1(o)}"><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="40" rx="6" fill="${COL[kind]}" fill-opacity="${kind === 'sp' ? .55 : .9}" stroke="#0a1224" stroke-width="2"/>`;
        const lab = name.replace('5.8S', L({ nl: '5,8S', en: '5.8S' }));
        if (cut < .22) s += txt(x + w / 2, j % 2 ? y + 72 : y - 14, lab, kind === 'sp' ? C.muted : COL[kind], kind === 'sp' ? 18 : 22, 'middle', 800);
        s += '</g>';
      });
      if (cut < .3) s += txt(BX - 16, BY + 28, "5′", '#fff', 22, 'end', 700) + txt(SEGX[6][0] + SEGX[6][1] + 12, BY + 28, "3′", '#fff', 22, 'start', 700);
      for (const [x, kind, k] of marks) if (k > .01) s += `<g opacity="${f1(k)}"><circle cx="${f1(x)}" cy="${BY - 2}" r="11" fill="${kind === 'm' ? C.methyl : '#ffc247'}" stroke="#0a1224" stroke-width="2"/><text x="${f1(x)}" y="${BY + 3}" font-size="${kind === 'm' ? 12 : 14}" text-anchor="middle" fill="#0a1224" font-family="Inter" font-weight="800">${kind === 'm' ? 'Me' : 'Ψ'}</text></g>`;
      return s + '</g>';
    }
    const MARKS = [[SEGX[1][0] + 20, 'm'], [SEGX[1][0] + 60, 'p'], [SEGX[5][0] + 30, 'p'], [SEGX[5][0] + 90, 'm'], [SEGX[5][0] + 150, 'm'], [SEGX[5][0] + 210, 'p'], [SEGX[3][0] + 6, 'm']];

    return {
      update(t, s) {
        placeHud(svg, 'rg-hud', .015, .105, STEPS[s.step]?.cam);
        const { step: i, p } = s;
        let rd = '', br = '', sno = '', part = '', tl = '', ov = '', lab = '';
        // vaste labels (overzicht)
        if (i === 0) {
          const k = sub(p, .1, .3);
          lab += `<g opacity="${f1(k)}">` + txt(NO[0], NO[1] - NO[3] - 16, 'nucleolus', C.rrna, 30, 'middle', 800) + txt(NUC[0] - 200, NUC[1] + 250, T2('kern (nucleoplasma)', 'nucleus (nucleoplasm)'), '#9cc0ff', 24, 'middle', 700) + txt(1300, 200, T2('cytoplasma', 'cytoplasm'), C.muted, 26, 'middle', 700) + txt(1070, PORE1[1] - 40, T2('kernporie', 'nuclear pore'), C.prot, 24, 'start', 700) + '</g>';
          lab += `<g opacity="${f1(sub(p, .4, .6))}">` + textBox(1110, 420, 440, [T2('FC: rDNA', 'FC: rDNA'), T2('FC/DFC-grens: transcriptie', 'FC/DFC border: transcription'), T2('DFC: processing', 'DFC: processing'), T2('GC: assemblage', 'GC: assembly')], { title: T2('Lagen van de nucleolus', 'Layers of the nucleolus'), col: C.rrna, fs: 23 }) + '</g>';
        }
        $('rg-lab').innerHTML = lab;
        $('rg-nA').setAttribute('cx', i === 0 || i === 3 ? '-9999' : f1(NO[0] + NO[2] - 40));   // stap 4: de knop viel over 'C/D-box-snoRNA'   // stap 1 heeft de titel 'nucleolus' al op die plek
        $('rg-nA').setAttribute('cy', f1(NO[1] + (i >= 4 ? -40 : 40)));   // vanaf de eiwitten: hoger, zodat het niet op het label pre-60S valt
        // rDNA-kerstboom (stap 1–2)
        if (i <= 2) {
          const op = i === 0 ? .6 : i === 2 ? 1 - .7 * sub(p, 0, .3) : 1;
          const y = 520, g0 = 260, g1 = 700;
          rd += `<g opacity="${f1(op)}"><line x1="170" y1="${y}" x2="840" y2="${y}" stroke="${C.dna}" stroke-width="8" stroke-linecap="round"/>` +
            `<rect x="${g0}" y="${y - 8}" width="${g1 - g0}" height="16" rx="6" fill="${C.dna2}" opacity=".6"/>`;
          const n = 13, grow = i === 1 ? sub(p, .05, .9) : 1;
          for (let k = 0; k < n; k++) {
            const x = g0 + 12 + k * ((g1 - g0 - 24) / (n - 1)) * grow, len = 14 + (x - g0) * .36;
            rd += `<path d="M${f1(x)},${y - 10} q${f1(-len * .15)},${f1(-len * .5)} ${f1(len * .1)},${f1(-len)}" stroke="${C.rrna}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${y}" r="9" fill="${C.prot}" stroke="#0a1224" stroke-width="2"/>`;
          }
          if (i === 1) rd += `<g opacity="${f1(sub(p, .2, .35))}">` + txt(g0, y + 50, T2('rRNA-gen (≈ 13 kb)', 'rRNA gene (≈ 13 kb)'), C.dna2, 20, 'start', 700) + txt(790, y + 50, T2('spacer', 'spacer'), C.muted, 18, 'middle', 600) +
            txt(480, y + 90, T2('Pol I + groeiende transcripten', 'Pol I + growing transcripts'), '#fff', 20, 'middle', 700) + txt(g0 + 10, y - 60, "5′", '#fff', 18, 'middle') + '</g>' +
            `<g opacity="${f1(sub(p, .55, .7))}">` + textBox(705, 262, 300, [T2('honderden kopieën', 'hundreds of copies'), T2('in tandem op chr', 'in tandem on chr'), '13, 14, 15, 21, 22'], { col: C.dna2, fs: 18 }) + '</g>';
          rd += '</g>';
          $('rg-pA').setAttribute('cx', '215'); $('rg-pA').setAttribute('cy', f1(y - 14));
        } else if (i === 5) {
          // 5S-gen (Pol III) in het nucleoplasma
          rd += `<g opacity="${f1(sub(p, .3, .45))}"><line x1="430" y1="720" x2="650" y2="720" stroke="${C.dna}" stroke-width="7"/>${polymerase(512, 720, 30, 14, { col: C.prot2, gul: 6, hoog: 2.2, vul: .4, achter: .6, uit: 1.1, seed: 55 })}${txt(430, 768, T2('5S-gen (chr 1) · Pol III', '5S gene (chr 1) · Pol III'), C.dna2, 18, 'start', 700)}</g>`;
          hide('rg-pA');                                  // de chip hoort bij Pol I op het rDNA; hier staat 'Pol III' al bij het 5S-gen
        } else hide('rg-pA');
        $('rg-rdna').innerHTML = rd;
        // 47S-balk
        const barOp = i === 2 ? sub(p, .15, .4) : i === 3 ? 1 : i === 4 ? 1 - sub(p, .9, 1) : 0;
        const marks = MARKS.map(([x, k], j) => [x, k, i === 3 ? sub(p, .25 + j * .08, .3 + j * .08) : i === 4 ? 1 - sub(p, .5, .6) : 0]);
        br = bar(barOp, i === 4 ? sub(p, .1, .9) : 0, marks);
        if (i === 2) ov += `<g opacity="${f1(sub(p, .5, .7))}">` + txt(BX + 330, BY + 150, T2('47S pre-rRNA ≈ 13 kb (Pol I)', '47S pre-rRNA ≈ 13 kb (Pol I)'), '#fff', 26, 'middle', 800) + txt(BX + 330, BY + 184, T2('rijp rRNA ≈ 7 kb · spacers ≈ 6 kb', 'mature rRNA ≈ 7 kb · spacers ≈ 6 kb'), C.muted, 20, 'middle', 600) + '</g>';
        $('rg-bar').innerHTML = br;
        if (barOp > .1) { $('rg-bA').setAttribute('cx', f1(SEGX[5][0] + 120)); $('rg-bA').setAttribute('cy', f1(BY - 40)); } else hide('rg-bA');
        // snoRNP's
        if (i === 3) {
          const cd = ease(sub(p, .05, .3)), ha = ease(sub(p, .35, .6));
          const guide = (x, y, col, name, prot, k) => k <= .01 ? '' : `<g opacity="${f1(k)}"><path d="M${x - 60},${y} h120" stroke="${col}" stroke-width="6" stroke-linecap="round"/><path d="M${x - 60},${y} q-30,30 0,60 h120 q30,-30 0,-60" stroke="${col}" stroke-width="4" fill="none" opacity=".7"/>` +
            `<ellipse cx="${x}" cy="${y + 58}" rx="54" ry="22" fill="${C.prot}" opacity=".85"/>${txt(x, y + 64, prot, '#fff', 16, 'middle', 700)}${txt(x, y + 110, name, col, 20, 'middle', 800)}` +
            [-40, -20, 0, 20, 40].map(dx => `<path d="M${x + dx},${y - 4} V${BY + 80} M${x + dx},${BY + 52} V${BY + 44}" stroke="#fff" stroke-width="2" stroke-dasharray="3 3"/>`).join('') + '</g>';
          sno += guide(SEGX[5][0] + 90, BY + 96 + (1 - cd) * 80, '#ffc247', T2('C/D-box-snoRNA', 'C/D box snoRNA'), T2('fibrillarine', 'fibrillarin'), cd);
          sno += guide(SEGX[1][0] + 60, BY + 96 + (1 - ha) * 80, '#ffe08a', T2('H/ACA-snoRNA', 'H/ACA snoRNA'), T2('dyskerine', 'dyskerin'), ha);
          ov += `<g opacity="${f1(sub(p, .7, .85))}">` + textBox(330, 505, 470, [T2('Me = 2′-O-methylribose (≈ 100×)', 'Me = 2′-O-methylribose (≈ 100×)'), T2('Ψ = pseudo-uridine (≈ 100×)', 'Ψ = pseudouridine (≈ 100×)')], { col: '#ffc247', fs: 19 }) + '</g>';
        }
        $('rg-sno').innerHTML = sno;
        // deeltjes
        const fac = i < 7 ? 1 : 1 - sub(p, .15, .45);
        if (i === 4) {
          part += small(P40[0], P40[1], sub(p, .75, .95), 1, T2('pre-40S', 'pre-40S')) + large(P60[0] + 30, P60[1] + 30, sub(p, .75, .95), 1, T2('pre-60S', 'pre-60S'));
          ov += `<g opacity="${f1(sub(p, .1, .3) * (1 - sub(p, .6, .7)))}">` + txt(SEGX[2][0] + SEGX[2][1] / 2, BY - 30, '✂', '#fff', 40, 'middle', 800) + txt(SEGX[0][0] + SEGX[0][1], BY - 30, '✂', '#fff', 40, 'middle', 800) + txt(SEGX[4][0] + SEGX[4][1] / 2, BY - 30, '✂', '#fff', 40, 'middle', 800) + '</g>';
          /* SSU-processoom: groot complex dat het 5′ETS en het 18S omvat (U3 paart met het 5′ETS); het gaat mee met het 18S en wordt pre-40S */
          { const cut = sub(p, .1, .9), a = segPos(0, cut), b = segPos(1, cut), pk = sub(p, .05, .15) * (1 - sub(p, .8, .95));
            const x0 = Math.min(a[0], b[0]) - 14, x1 = b[0] + b[2] + 14, cx = (x0 + x1) / 2, cy = b[1] + 20, rx = Math.max(60, (x1 - x0) / 2) * (1 - .5 * sub(cut, .5, 1));
            ov += `<g opacity="${f1(pk)}">${eiwit(cx, cy, rx, 44, C.prot, { seed: 90, bumps: .05, op: .3 })}` +
              `<path d="M${f1(a[0] + a[2] - 70)},${f1(a[1] + 41)} q30,10 60,0" stroke="#ffc247" stroke-width="5" fill="none" stroke-linecap="round" opacity="${f1(1 - sub(cut, .2, .3))}"/>` +
              `<g opacity="${f1(1 - sub(cut, .18, .26))}">${txt(cx, cy + 100, T2('SSU-processoom (90S) + U3', 'SSU processome (90S) + U3'), C.prot, 20, 'middle', 700)}</g></g>`; }
          ov += `<g opacity="${f1(sub(p, .26, .36) * (1 - sub(p, .5, .58)))}">` + pill(SEGX[4][0] + 20, BY + 150, 190, 34, T2('exosoom: spacers weg', 'exosome: spacers gone'), '#5b6478', 1, 17) + '</g>';
        }
        let p40 = P40, p60 = [P60[0] + 30, P60[1] + 30];
        if (i === 5) {
          part += small(p40[0], p40[1], 1, 1, T2('pre-40S', 'pre-40S')) + large(p60[0], p60[1], 1, 1, T2('pre-60S', 'pre-60S'));
          // r-eiwitten importeren
          for (let k = 0; k < 10; k++) {
            const t0 = .05 + k * .05, kk = sub(p, t0, t0 + .35), path = kk < .5 ? E2([1400 - k * 20, 250 + k * 50], [PORE1[0] + (k % 2) * 0, (k % 2 ? PORE2 : PORE1)[1]], kk * 2) : E2((k % 2 ? PORE2 : PORE1), k % 2 ? p60 : p40, (kk - .5) * 2);
            if (kk > 0 && kk < 1) part += eiwit(path[0], path[1], 12, 10, C.prot, { seed: 20 + k });
          }
          /* 5S rRNA groeit uit Pol III op het 5S-gen, krijgt uL5 en uL18 en gaat naar het pre-60S */
          const g5 = sub(p, .38, .5), k5 = ease(sub(p, .55, .85)), f5 = E2([500, 690], [p60[0] + 10, p60[1] - 20], k5);
          if (g5 > .01) part += `<g transform="translate(${f1(f5[0])} ${f1(f5[1])}) scale(${f1(.4 + .6 * g5)}) translate(${f1(-f5[0])} ${f1(-f5[1])})"><path d="M${f1(f5[0] - 10)},${f1(f5[1] + 18)} v-26 a10,10 0 0 1 20,0 v26" stroke="#c3f06b" stroke-width="6" fill="none" stroke-linecap="round"/>` +
            `<g opacity="${f1(sub(p, .5, .56))}">${eiwit(f5[0] - 16, f5[1] + 6, 8, 7, C.prot, { seed: 71 })}${eiwit(f5[0] + 16, f5[1] + 8, 8, 7, C.prot, { seed: 72 })}</g></g>`;
          ov += `<g opacity="${f1(sub(p, .1, .25))}">` + txt(1170, 200, T2('r-eiwitten uit het cytoplasma', 'r-proteins from the cytoplasm'), C.prot, 22, 'middle', 700) + '</g>' +
            `<g opacity="${f1(sub(p, .6, .75))}">` + txt(p60[0], p60[1] + 66, T2('5S rRNA (+ uL5, uL18)', '5S rRNA (+ uL5, uL18)'), '#c3f06b', 20, 'middle', 700) + '</g>';
        }
        if (i === 6) {
          const k6 = ease(sub(p, .1, .55)), k4 = ease(sub(p, .4, .85));
          const q60 = VIA(p60, PORE2, [1260, 590], k6), q40 = VIA(p40, PORE1, [1250, 350], k4);   // elk deeltje blijft even in de porie zitten
          part += large(q60[0], q60[1], 1, 1, T2('pre-60S', 'pre-60S')) + small(q40[0], q40[1], 1, 1, T2('pre-40S', 'pre-40S'));
          part += `<g opacity="${f1(sub(p, .1, .2) * (1 - sub(p, .6, .7)))}">${factor(q60[0], q60[1] + 40, 128, 26, 'CRM1 · NMD3', C.prot2, 1, 15)}</g>`;   // exportine zit tegen het deeltje
          part += `<g opacity="${f1(sub(p, .4, .5) * (1 - sub(p, .88, .95)))}">${factor(q40[0], q40[1] + 31, 70, 26, 'CRM1', C.prot2, 1, 15)}</g>`;
          ov += `<g opacity="${f1(sub(p, .85, 1))}">` + txt(1250, 780, T2('apart, niet als 80S!', 'separately, not as 80S!'), '#fff', 24, 'middle', 800) + '</g>';
        }
        if (i === 7) {
          // zoals bij de start van translatie: eerst bindt de 40S (onder het mRNA) op het startcodon AUG, daarna komt de 60S (erboven) erbij
          const j40 = ease(sub(p, .45, .68)), j60 = ease(sub(p, .64, .85)), join = j60;
          const a40 = E2([1215, 620], [1185, 524], j40), a60 = E2([1225, 330], [1190, 474], j60);   // 60S boven, 40S onder, het mRNA ertussen
          const mk = sub(p, .8, .92);                       // de losse helften gaan over in één 80S: twee eenheden tegen elkaar, het mRNA ertussen
          part += `<g opacity="${f1(1 - mk)}">` + large(a60[0], a60[1], 1, fac, join < .5 ? T2('pre-60S → 60S', 'pre-60S → 60S') : '') + small(a40[0], a40[1], 1, fac, '') +
            (j40 < .5 ? txt(a40[0], a40[1] + 44, sub(p, .2, .4) > .5 ? '18S-E → 18S' : '18S-E', '#8df0dc', 20, 'middle', 700) : '') + '</g>';
          if (mk > .01) part += `<g opacity="${f1(mk)}" transform="translate(1190 511) scale(1 -1) translate(0 ${f1(-R80.mrnaY)})">${R80.svg}</g>`;
          { const off = ease(sub(p, .15, .45)), fo = 1 - sub(p, .45, .6);   // rijpingsfactoren (klein t.o.v. de subeenheden) zitten er eerst nog op en gaan er dan af
            const fz = (x, y, lab, sd, an) => eiwit(x, y, 13, 10, C.prot2, { seed: sd }) + txt(x + (an === 'end' ? -20 : 20), y + 7, lab, '#c9bfff', 21, an, 700);
            ov += `<g opacity="${f1(fo)}">` + fz(lerp(1282, 1380, off), lerp(362, 320, off), 'NOB1', 31, 'start') +
              fz(lerp(1282, 1400, off), lerp(612, 660, off), 'eIF6', 32, 'start') + fz(lerp(1226, 1120, off), lerp(616, 680, off), 'NMD3', 33, 'end') + '</g>'; }
          tl += `<g><line x1="1066" y1="511" x2="1500" y2="511" stroke="${C.rna}" stroke-width="7"/>${[...'GCCACCAUGGCUUCAGGAUCUGAAUAA'].map((b, k) => { const bx = 1078 + k * 16; return `<rect x="${bx - 6}" y="514" width="12" height="16" rx="3" fill="${BASE[b]}"/>`; }).join('')}${txt(1500, 494, "mRNA", C.rna, 22, "end", 700)}${txt(1066, 545, "5′", C.rna, 20, 'start', 700)}${txt(1500, 545, "3′", C.rna, 20, 'end', 700)}</g>`;
          ov += `<g opacity="${f1(sub(p, .85, .95))}">` + txt(1190, 650, T2('80S op het startcodon (AUG)', '80S on the start codon (AUG)'), '#fff', 24, 'middle', 800) + '</g>';
          $('rg-tA').setAttribute('cx', '1100'); $('rg-tA').setAttribute('cy', '505');
          $('rg-rA').setAttribute('cx', f1(a60[0])); $('rg-rA').setAttribute('cy', f1(a60[1] - 70));
        } else { hide('rg-tA'); hide('rg-rA'); }
        $('rg-part').innerHTML = part; $('rg-tl').innerHTML = tl; $('rg-ov').innerHTML = ov;
      },
    };
  },
};
