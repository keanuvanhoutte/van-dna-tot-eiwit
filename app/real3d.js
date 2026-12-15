/*
 * "Bekijk echt in 3D" (fase 4, uit poc/03-diepte): een paneel dat over de (vereenvoudigde) 2D-tekening schuift en de echte
 * PDB-structuur van de knoop toont. Achtergrond = paneelkleur (nooit zwart), zachte CSS-fade, afspelen pauzeert.
 *  - weergave: cartoon of bollen, via de schakelaar naast ⚙ (look3d.js); water en ionen verborgen; langste as liggend (PCA)
 *  - meerdere PDB-codes → keuzechips; link naar de atlas; sluiten met ✕ of Esc
 *  - "Atoomniveau" (waterstofbruggen + Ramachandran-grafiek in een zijpaneel) is op 15-12-2026 geschrapt: weinig zeggende
 *    getallen. De DSSP-toewijzing (atomic.js) blijft voor de kleuren helix/blad.
 * Alleen lokale kopieën (data/pdb) worden getoond, zodat het ook zonder RCSB werkt.
 */
import { L, lang } from '../shared/i18n.js';
import { NODES, title } from '../shared/content.js';
import { localPdb, rcsbEntryUrl } from '../shared/pdb.js';
import { load3Dmol, BAND, NUCRES } from './kit3d.js';
import { inspect, analyseProtein, principalFrame, applyFrame, WATER_IONS } from './atomic.js';
import { LOOK } from './look3d.js';

const BG = '#0d1426';                                         // = var(--bg-2), de paneelkleur
const SS = { helix: '#9b7bff',   /* α-helix paars (C.prot), zoals in de 2D-scène secundair */  sheet: '#ffc247', other: '#8a93a8' };
const ELEM = { N: '#3050f8', O: '#ff3b3b', P: '#ff8000', S: '#ffd84a', H: '#e8edf7', FE: '#e06633', ZN: '#7d80b0', MG: '#8aff00' };

const T = {
  open: { nl: 'Bekijk echt in 3D', en: 'View in real 3D' },
  openTip: { nl: 'Leg het echte molecuul (PDB) over de tekening', en: 'Lay the real molecule (PDB) over the drawing' },
  close: { nl: 'Sluiten', en: 'Close' }, closeTip: { nl: 'Terug naar de tekening (Esc)', en: 'Back to the drawing (Esc)' },
  atlas: { nl: 'Verder in de 3D-bibliotheek →', en: 'More in the 3D library →' },
  loading: { nl: 'Structuur laden…', en: 'Loading structure…' },
  loadErr: { nl: 'De structuur kon niet geladen worden.', en: 'The structure could not be loaded.' },
  help: { nl: 'Sleep om te draaien · scroll om te zoomen · echte atoomcoördinaten uit de Protein Data Bank', en: 'Drag to rotate · scroll to zoom · real atomic coordinates from the Protein Data Bank' },
  src: { nl: 'Bronnen', en: 'Sources' },
  coarse: { nl: 'Ingekorte kopie: alleen één atoom per bouwsteen (Cα of P). Genoeg voor de buitenvorm (bollen), te weinig voor een echte cartoon (een lint met spiralen).', en: 'Trimmed copy: only one atom per building block (Cα or P). Enough for the outer shape (spheres), too few for a real cartoon (a ribbon with spirals).' },
  helix: { nl: 'α-helix', en: 'α-helix' }, keyProt: { nl: 'eiwit', en: 'protein' }, keyDna: { nl: 'DNA', en: 'DNA' }, keyRna: { nl: 'RNA', en: 'RNA' }, keyTrna: { nl: 'tRNA', en: 'tRNA' }, keyTitle: { nl: 'Kleuren', en: 'Colours' }, sheet: { nl: 'blad (β)', en: 'sheet (β)' }, other: { nl: 'rest', en: 'other' },
};
const t = k => L(T[k]) ?? k;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const SRC = {
  mol3d: { t: 'Rego & Koes (2015) 3Dmol.js. Bioinformatics 31:1322', url: 'https://doi.org/10.1093/bioinformatics/btu829' },
};

let ENTRIES = null;
const textCache = new Map(), metaCache = new Map();
const getText = code => { if (!textCache.has(code)) textCache.set(code, fetch(localPdb(code).url).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).catch(e => { textCache.delete(code); throw e; })); return textCache.get(code); };
const getMeta = code => { if (!metaCache.has(code)) metaCache.set(code, fetch(rcsbEntryUrl(code)).then(r => r.ok ? r.json() : null).catch(() => null)); return metaCache.get(code); };

/* PDB-codes van een knoop die lokaal beschikbaar zijn */
export const localCodes = id => (NODES[id]?.pdb ?? []).filter(c => localPdb(c));

export function createReal3D({ stage, button, pause, resume }) {
  const ov = document.createElement('div');
  ov.className = 'r3d'; ov.id = 'r3d';
  ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-hidden', 'true'); ov.setAttribute('aria-labelledby', 'r3T');
  ov.innerHTML = `
    <div class="r3bar">
      <b id="r3T"></b>
      <div class="r3chips" id="r3Chips"></div>
      <span class="r3sp"></span>
      <a class="r3atl" id="r3Atlas"></a>
      <button class="r3x" id="r3Close" title="${t('closeTip')}">${t('close')} ✕</button>
    </div>
    <div class="r3body">
      <div class="r3view" id="r3View"></div>
      <div class="r3load" id="r3Load"></div>
      <div class="r3key" id="r3Key"></div>
    </div>
    <div class="r3foot"><span id="r3Note"></span><span id="r3Help">${t('help')}</span><span class="r3src" id="r3Src"></span></div>`;
  stage.append(ov);
  const $ = id => ov.querySelector('#' + id);
  const view = $('r3View');
  button.title = t('openTip');

  let nodeId = null, codes = [], code = null, style = 'cartoon', isOpen = false, wasPlaying = false, token = 0;
  let v = null, atoms = [], info = null, prot = null, mol = null, lastFocus = null;

  /* ---------- kleuren ---------- */
  function molColors() {
    const chainIdx = new Map(), protChains = new Set(), nuc = new Set(), rnaRes = new Set();
    for (const a of atoms) {
      if (!chainIdx.has(a.chain)) chainIdx.set(a.chain, chainIdx.size);
      if (a.atom === "C4'") nuc.add(a.chain + '|' + a.resi);
      if (a.atom === "O2'") rnaRes.add(a.chain + '|' + a.resi);
      // ingekorte kopie (één P per nucleotide) of lichte ruggengraatkopie (P + OP2, bv. ribosomen): P telt als nucleotide;
      // RNA/DNA uit de residunaam (A/C/G/U vs DA/DC/DG/DT)
      if (a.atom === 'P' && !a.hetflag && (info?.coarse || /^D?[ACGTUI]$/.test(a.resn))) { nuc.add(a.chain + '|' + a.resi); if (!/^D[ACGTU]$/.test(a.resn)) rnaRes.add(a.chain + '|' + a.resi); }
      if (a.atom === 'CA' && !a.hetflag) protChains.add(a.chain);
    }
    /* standaardweergave volgt dezelfde kleurafspraak als de 2D-scènes: α-helix paars, β-blad geel, rest grijs;
       DNA blauw (twee tinten per streng), RNA oranje (tRNA geel). Voor het eerste eiwit gebruiken we een DSSP-achtige
       toewijzing (atomic.js); voor andere ketens de toewijzing van 3Dmol (a.ss: h/s/c). Ingekorte kopieën
       (één bolletje per bouwsteen) hebben geen secundaire structuur: daar is eiwit gewoon paars. */
    const rnaCol = nodeId === 'trna' ? '#ffc247' : '#ff8a3d', coarse = !!info?.coarse;
    const ssCol = a => {
      if (coarse) return SS.helix;
      const k = prot && a.chain === prot.chain ? ssOf.get(a.resi) : a.ss === 'h' ? 'helix' : a.ss === 's' ? 'sheet' : 'other';
      return SS[k ?? 'other'];
    };
    let hasDna = false, hasRna = false;
    for (const k of nuc) if (rnaRes.has(k)) hasRna = true; else hasDna = true;
    mol = a => {
      const k = a.chain + '|' + a.resi;
      if (nuc.has(k)) return rnaRes.has(k) ? rnaCol : (chainIdx.get(a.chain) % 2 ? '#9cc0ff' : '#4f8ff7');
      if (protChains.has(a.chain)) return ssCol(a);
      return '#c9d2e4';
    };
    /* ribosoom (een rRNA-keten van ≥ 1400 nt): kleuren per helft zoals in de verhaal-app — kleine helft licht, grote helft
       donker groenblauw, rRNA verzadigd, eiwitten grijziger; tRNA geel, mRNA oranje. De helft van een keten: de grootste
       rRNA-keten (> 2500 nt) is de grote helft, een rRNA van 1400–2500 nt de kleine; 5S/5.8S en eiwitten horen bij de helft
       waarvan het rRNA het dichtst bij hun zwaartepunt ligt. Een wolk oranje en paars zei niets over de bouw. */
    const ntOf = new Map(), cen = new Map();
    for (const k of nuc) if (rnaRes.has(k)) { const c = k.split('|')[0]; ntOf.set(c, (ntOf.get(c) ?? 0) + 1); }
    const big = [...ntOf].filter(([, n]) => n > 2500).map(([c]) => c), small = [...ntOf].filter(([, n]) => n >= 1400 && n <= 2500).map(([c]) => c);
    let ribo = null;
    if (big.length || small.length) {
      for (const a of atoms) { if (a.hetflag) continue; let e = cen.get(a.chain); if (!e) cen.set(a.chain, e = [0, 0, 0, 0]); e[0] += a.x; e[1] += a.y; e[2] += a.z; e[3]++; }
      const pts = cs => atoms.filter(a => cs.includes(a.chain) && (a.atom === 'P' || a.atom === 'CA')).filter((_, i) => i % 4 === 0);
      const P = { s: pts(small), l: pts(big) };
      const near = (c, list) => { const e = cen.get(c); if (!e || !list.length) return 1e9; const x = e[0] / e[3], y = e[1] / e[3], z = e[2] / e[3]; let m = 1e9; for (const a of list) m = Math.min(m, (a.x - x) ** 2 + (a.y - y) ** 2 + (a.z - z) ** 2); return m; };
      ribo = new Map();
      for (const c of chainIdx.keys()) {
        const n = ntOf.get(c) ?? 0;
        if (n && n < 120 && n >= 60) { ribo.set(c, '#ffc247'); continue; }                    // tRNA
        if (n && n < 60) { ribo.set(c, '#ff8a3d'); continue; }                                 // mRNA-stukje
        const half = big.includes(c) ? 'l' : small.includes(c) ? 's' : near(c, P.s) < near(c, P.l) ? 's' : 'l';
        ribo.set(c, n ? (half === 's' ? '#8df0dc' : '#23a88f') : (half === 's' ? '#b2d6cf' : '#5f9a90'));
      }
      mol = a => ribo.get(a.chain) ?? '#c9d2e4';
    }
    /* legende bij de standaardweergave */
    const key = [];
    if (ribo) {
      const has = col => [...ribo.values()].includes(col);
      for (const [col, nl, en] of [['#8df0dc', 'kleine helft: rRNA', 'small subunit: rRNA'], ['#b2d6cf', 'kleine helft: eiwitten', 'small subunit: proteins'], ['#23a88f', 'grote helft: rRNA', 'large subunit: rRNA'], ['#5f9a90', 'grote helft: eiwitten', 'large subunit: proteins'], ['#ffc247', 'tRNA', 'tRNA'], ['#ff8a3d', 'mRNA', 'mRNA']])
        if (has(col)) key.push([col, L({ nl, en })]);
      $('r3Key').innerHTML = `<b>${t('keyTitle')}</b>` + key.map(([c, l]) => `<span><i style="background:${c}"></i>${l}</span>`).join('');
      return;
    }
    if (protChains.size) { if (coarse) key.push([SS.helix, t('keyProt')]); else for (const k of ['helix', 'sheet', 'other']) key.push([SS[k], t(k)]); }
    if (hasDna) key.push(['#4f8ff7', t('keyDna')]);
    if (hasRna) key.push([rnaCol, t(nodeId === 'trna' ? 'keyTrna' : 'keyRna')]);
    $('r3Key').innerHTML = `<b>${t('keyTitle')}</b>` + key.map(([c, l]) => `<span><i style="background:${c}"></i>${l}</span>`).join('');
  }
  const elemCol = a => (a.elem === 'C' ? mol(a) : ELEM[a.elem?.toUpperCase()] ?? '#c9d2e4');
  const NOT_WATER = { not: { resn: WATER_IONS } };

  /* ---------- weergave ---------- */
  function baseStyle() {
    v.setStyle({}, {});
    /* ingekorte kopie (alleen Cα/P, bv. een heel ribosoom): kleine losse bolletjes waren een onleesbare wolk; nu grote bollen
       die samen een gesloten vorm geven (met omlijning, zoals in de verhaal-app). Geen cartoon: zonder N, C en O kan 3Dmol
       geen lint met spiralen tekenen, alleen een lijn door de bolletjes (dat is geen cartoon). */
    /* Bollen betekent overal in de app één bol per bouwsteen (look3d.js): ook bij een volledige kopie dus één grote bol per
       Cα/P, in de kleuren per deel (bollen op elk atoom gaven een onleesbare wolk). */
    const blobs = info?.coarse || style === 'sphere';
    v.setViewStyle(blobs ? { style: 'outline', color: '#04070f', width: .25 } : { style: '' });
    if (blobs) {
      v.setStyle(info.coarse ? NOT_WATER : { atom: ['CA', 'P'], hetflag: false }, { sphere: { radius: info.nRes > 2500 ? 4.2 : 2.6, colorfunc: mol } });
      if (!info.coarse) v.addStyle({ hetflag: true, not: { resn: WATER_IONS } }, { stick: { radius: .16, colorfunc: elemCol } });
    } else {
      v.setStyle(NOT_WATER, { cartoon: { ...BAND.prot, colorfunc: mol } });
      v.setStyle({ resn: NUCRES, hetflag: false }, { cartoon: { ...BAND.nuc, colorfunc: mol } });   // banddikte zoals in de verhaal-app (kit3d BAND)
      v.addStyle({ hetflag: true, not: { resn: WATER_IONS } }, { stick: { radius: .16, colorfunc: elemCol } });
    }
    v.setStyle({ resn: WATER_IONS }, {});
  }
  function render() {
    if (!v) return;
    baseStyle();
    v.render();
  }
  /* cartoon/bollen: het paneel volgt de schakelaar naast ⚙ (look3d.js), zoals elke andere 3D-weergave. Zolang het open is,
     neemt het die schakelaar over (LOOK.cover); een ingekorte kopie kan alleen bollen, dan verdwijnt de schakelaar. */
  const syncLook = () => { style = info?.coarse ? 'sphere' : LOOK.mode; };
  LOOK.on(() => { if (!isOpen || !v) return; const was = style; syncLook(); if (style !== was) render(); });

  const ssOf = new Map();
  /* ---------- bronnen in de voetregel ---------- */
  async function sources() {
    const my = token, list = [];
    const meta = await getMeta(code);
    if (my !== token) return;
    const c = meta?.rcsb_primary_citation, au = c?.rcsb_authors ?? [];
    const who = au.length ? `${au[0].split(',')[0]}${au.length > 2 ? ' et al.' : au.length === 2 ? ' & ' + au[1].split(',')[0] : ''}` : '';
    list.push({ t: `PDB ${code}${who ? ` — ${who}${c.year ? ` (${c.year})` : ''}${c.journal_abbrev ? ` ${c.journal_abbrev}` : ''}` : ''}`, title: c?.title ?? meta?.struct?.title ?? '', url: c?.pdbx_database_id_DOI ? `https://doi.org/${c.pdbx_database_id_DOI}` : `https://www.rcsb.org/structure/${code}` });
    list.push(SRC.mol3d);
    $('r3Src').innerHTML = `${t('src')}: ` + list.map(s => `<a href="${s.url}" target="_blank" rel="noopener" title="${esc(s.title ?? '')}">${s.k ? `[${s.k}] ` : ''}${esc(lang === 'en' && s.tEn ? s.tEn : s.t)}</a>`).join(' · ');
  }

  /* ---------- structuur laden ---------- */
  async function load(c) {
    code = c; const my = ++token;
    $('r3T').textContent = `${title(NODES[nodeId])} · PDB ${c}`;
    $('r3Chips').innerHTML = codes.length > 1 ? codes.map(x => `<button data-c="${x}" aria-pressed="${x === c}">${x}</button>`).join('') : '';
    $('r3Chips').querySelectorAll('button').forEach(b => b.onclick = () => { if (b.dataset.c !== code) load(b.dataset.c); });
    atlasLink(c);
    $('r3Load').textContent = t('loading'); $('r3Load').hidden = false; $('r3Note').textContent = '';
    sources();
    try {
      const [M, txt] = await Promise.all([load3Dmol(), getText(c)]);
      if (my !== token) return;
      /* nieuwe viewer per structuur: verse camera, niets van de vorige blijft hangen */
      dispose();
      v = M.createViewer(view, { backgroundColor: BG, antialias: true });
      const model = v.addModel(txt, localPdb(c).fmt);
      atoms = model.selectedAtoms({});
      /* langste as liggend in het brede venster (starre draaiing), behalve als de lokale kopie al bewust gedraaid is */
      if (!/star gedraaid|starre draaiing/i.test(txt.slice(0, 3000))) applyFrame(atoms, principalFrame(atoms.filter(a => !WATER_IONS.includes(a.resn))));
      info = inspect(atoms);
      prot = info.prot ? analyseProtein(info.prot) : null;     // helix/blad-toewijzing voor de kleuren (DSSP-regel, atomic.js)
      ssOf.clear(); if (prot) for (const r of prot.res) ssOf.set(r.resi, r.ss);
      molColors();
      LOOK.cover(info.coarse ? 'sphere' : 'any');
      syncLook();
      $('r3Note').textContent = info.coarse ? t('coarse') : '';
      render();
      v.zoomTo(NOT_WATER); v.zoom(info.prot && !info.pairs ? 1.45 : 1.2); v.render();
      $('r3Load').hidden = true;
      sources();
      if (window.__r3dTest) window.__r3dTest = { info, prot, code, v, style: () => style };          // alleen voor tests
    } catch (e) {
      if (my !== token) return;
      console.warn('[real3d]', e); $('r3Load').textContent = t('loadErr');
    }
  }
  async function atlasLink(c) {
    const a = $('r3Atlas');
    a.textContent = t('atlas');
    const base = new URL('../atlas/index.html', import.meta.url);
    base.searchParams.set('pdb', c); base.searchParams.set('lang', lang); base.searchParams.set('from', nodeId);
    a.href = base.href;
    try {
      ENTRIES ??= (await import('../atlas/entries.js')).ENTRIES;
      const hits = ENTRIES.filter(x => x.pdb === c);
      const e = hits.find(x => x.scenes?.includes(nodeId)) ?? hits.find(x => x.id === nodeId) ?? hits[0];
      if (e && code === c) { const u = new URL('../atlas/index.html', import.meta.url); u.searchParams.set('id', e.id); u.searchParams.set('lang', lang); u.searchParams.set('from', nodeId); a.href = u.href; }
    } catch {}
  }
  function dispose() {
    if (!v) return;
    try { v.clear(); } catch {}
    view.innerHTML = ''; v = null;
  }

  /* ---------- openen / sluiten ---------- */
  function open(c) {
    if (!codes.length) return;
    if (!isOpen) {
      isOpen = true; lastFocus = document.activeElement;
      wasPlaying = pause();
      ov.setAttribute('aria-hidden', 'false');
      ov.classList.add('open');                                // zichtbaar (fade via CSS), dan pas de focus erin
      requestAnimationFrame(() => $('r3Close').focus({ preventScroll: true }));
    }
    load(c ?? (codes.includes(code) ? code : codes[0]));
  }
  function close() {
    if (!isOpen) return;
    isOpen = false; token++;
    ov.classList.remove('open'); ov.setAttribute('aria-hidden', 'true');
    LOOK.cover(null);
    setTimeout(() => { if (!isOpen) dispose(); }, 400);       // na de fade de WebGL-viewer vrijgeven
    if (wasPlaying) resume();
    const back = lastFocus && lastFocus !== document.body && document.contains(lastFocus) && !lastFocus.hidden ? lastFocus : button;
    if (!button.hidden || back !== button) back.focus?.({ preventScroll: true });
  }

  /* bediening */
  button.addEventListener('click', () => open());
  $('r3Close').onclick = close;
  ov.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = [...ov.querySelectorAll('button, a[href], [tabindex="0"]')].filter(x => !x.hidden && x.offsetParent !== null);
    if (!f.length) return;
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  });
  new ResizeObserver(() => v?.resize()).observe(view);
  addEventListener('resize', () => v?.resize());

  return {
    /* bij elke scènewissel: knop tonen als de knoop een lokale PDB heeft en de scène zelf 2D is */
    sync(id, is3d) {
      if (id !== nodeId) { if (isOpen) close(); code = null; nodeId = id; }
      codes = localCodes(id);
      button.hidden = !(codes.length && !is3d);
    },
    open, close,
    isOpen: () => isOpen,
  };
}
