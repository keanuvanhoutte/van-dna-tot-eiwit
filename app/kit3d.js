/*
 * structure3d(): bouwt een 3D-scène rond een echte PDB-structuur (3Dmol.js, pas geladen wanneer nodig).
 *
 * structure3d({
 *   id: 'nucleosoom', pdb: '1KX5', format: 'cif' | 'pdb' (standaard 'cif'),
 *   title, scale, time, org, legend, simplified, extra,     // zoals elke scène
 *   base: [ { sel: {...3Dmol-selectie}, style: {...} }, ... ],   // basisweergave (volgorde telt)
 *   steps: [ { dur, title, text,
 *              focus: { sel, style, label: {nl,en}, node } | [ … ] | null,   // wat deze stap uitlicht (rest wordt gedimd)
 *              tags: [ { sel, label: {nl,en}, labelColor, labelOff } ],   // optioneel: enkel naamkaartjes, zonder iets te dimmen of te herkleuren
 *                     (optioneel labelSel: selectie waarop het label staat, labelColor: randkleur van het label,
 *                      labelOff: [dx, dy] verschuiving in px (dy > 0 = omhoog), node: knoop/scène waarnaar een klik op het label gaat)
 *              zoom: sel | null,                                  // waarop inzoomen (standaard focus.sel of alles)
 *              spin: 0.02,                                        // graden per ms rond de y-as
 *              rock: 35,                                          // optioneel: heen en weer wiegen (± graden) i.p.v. rond draaien
 *              pad: .8 } ],                                       // optioneel: iets verder uitzoomen dan zoomTo (< 1 = meer ruimte rondom)
 *   zoomPad: .85,                                                 // standaard-pad voor alle stappen
 *   hotspots: [ { node: 'histonmod', label: {nl,en}, color, href? } ],   // klikbare knoppen links in beeld (href: bv. '../atlas/index.html?pdb=1TUP')
 *   hide: { resn: ['HOH'] },                                      // wat te verbergen (standaard water)
 *   dimOpacity: false,                                            // optioneel: niet doorschijnend dimmen (de scène dimt dan zelf in focus)
 *   outline: true,                                                // optioneel: donkere omtreklijn rond alle vormen (handboekstijl)
 *   rotate: [['x', 90]],                                          // optioneel: beginoriëntatie (draaiingen in graden, na het laden)
 * })
 *
 * Vlot draaien en wisselen: het PDB-bestand wordt één keer geparst (en bewaard: warm()), en elke weergave wordt per keten
 * één keer als apart 3Dmol-model opgebouwd. Een stapwissel toont/verbergt dan alleen modellen (geen nieuwe geometrie).
 * De weergaven van de volgende stappen worden op de achtergrond voorbereid, telkens een klein stukje per beeld.
 * Labels zijn HTML-naamkaartjes boven het 3D-beeld: ze blijven binnen beeld, overlappen niet, krijgen een lijntje naar
 * hun onderdeel als ze verschoven zijn, en zijn klikbaar als ze een `node` hebben.
 * Testhulp: ?ang3d=90 zet het beeld vast onder die hoek (geen draaiing, geen zoomanimatie) voor beeldcontrole.
 */
import { L, C, SPIN, TRNA_SITE } from './kit.js';
import { pdbUrl } from '../shared/pdb.js';
import { LOOK } from './look3d.js';

/* 3Dmol.js pas laden wanneer een 3D-scène het nodig heeft (anders wacht de hele app op ~1 MB van de CDN) */
let lib = null;
export function load3Dmol() {
  if (window.$3Dmol) return Promise.resolve(window.$3Dmol);
  return lib ??= new Promise((res, rej) => {
    const sc = document.createElement('script');
    sc.src = 'https://cdn.jsdelivr.net/npm/3dmol@2.5.5/build/3Dmol-min.js';
    sc.onload = () => res(window.$3Dmol); sc.onerror = () => { lib = null; rej(new Error('3Dmol.js')); };
    document.head.append(sc);
  });
}

/* ---------- één stijl voor alle ribosomen in 3D ----------
 * Handboekstijl (zoals PDB-101): de lokale kopieën bevatten alleen CA/P-atomen; grote bollen daarop smelten samen tot een
 * gesloten vorm in vlakke kleuren, met een donkere omlijning (optie outline). Kleuren volgen de 2D-afspraak:
 * kleine eenheid licht groenblauw, grote eenheid donker groenblauw; rRNA verzadigd, ribosoomeiwitten grijziger;
 * tRNA geel (P) / lichtgeel (A) / oker (E), mRNA oranje. Gedimde delen: één rustige, doorschijnende grijsblauwe vorm. */
export const RIBO3D = { r30: '#8df0dc', p30: '#b2d6cf', r50: '#23a88f', p50: '#5f9a90', tP: TRNA_SITE.P, tA: TRNA_SITE.A, tE: TRNA_SITE.E, mrna: C.rna, ghost: '#8a9ac0' };
export const blob = (color, r = 4.2) => ({ sphere: { color, radius: r } });
/* doorschijnende bollen kosten veel grafisch werk (overlappende lagen): gedimde vormen tekenen maar één op de drie atomen,
 * met iets grotere bollen — de omtrek blijft, de grafische kaart doet ≈ 3× minder (thin: zie prepare in makeStage) */
export const ghost = (r = 4.2, op = .1, color = RIBO3D.ghost, thin = 3) => ({ sphere: { color, radius: r * (thin > 1 ? 1.25 : 1), opacity: op, thin } });

/* ---------- twee vormen: cartoon of bollen (schakelaar naast ⚙, zie look3d.js) ----------
 * Scènes schrijven hun stijlen in één vorm ("authored"); de andere vorm wordt hier afgeleid:
 * - cartoon: bollen → cartoon in dezelfde kleur (helices als spiralen, β-strengen als brede platte band zonder pijlpunt, RNA/DNA als band). Dikke bollen
 *   (straal 3–7: het onderdeel waar de stap over gaat) op RNA/DNA → dikke buis (fat), dunne bollen (< 1: achtergrond) → half
 *   doorschijnend. Doorschijnende (gedimde) bollen blijven een zacht omhulsel op Cα/P (bb: een doorschijnende cartoon is in
 *   3Dmol bijna onzichtbaar). Een bol met `keep: true` (merkteken, bv. een actieve plaats) en stokjes blijven.
 * - bollen: cartoon → één bol per bouwsteen (Cα/P), in dezelfde kleur en doorzichtigheid.
 * CARTOON: lokale kopieën die tot de ruggengraat ingekort zijn (tools/pdb-ruggengraat.py) en in bollen geschreven zijn;
 * bollen tekenen we daar alleen op Cα/P (anders 4× zoveel bollen). Andere scènes zijn in cartoon geschreven, tenzij
 * o.authored = 'sphere' (bv. dnahelix: alle atomen). De standaardvorm kiest de scène (o.look) of de stap (st.look). */
export const CARTOON = new Set(['7QXA', '6RO4', '7W1Y', '7PFO', '8BQ2', '7W1M', '6MSB', '6M0J', '7RFW', '6ZTJ', '5AFI']);
export const BB = ['CA', 'P'];
const up = p => String(p ?? '').toUpperCase();
export const authoredOf = (pdb, o = {}) => o.authored ?? (CARTOON.has(up(pdb)) ? 'sphere' : 'cartoon');
/* standaardvorm van een stap: st.look, anders o.look, anders cartoon (de vorm met de meeste uitleg over de vouwing) */
export const lookOf = (o = {}, st = {}) => st?.look ?? o.look ?? 'cartoon';
/* passen bollen bij deze figuur? Bollen tonen vooral vorm en volume: nuttig bij grote complexen (ribosoom, polymerase,
 * nucleosoom, proteasoom), niet bij één RNA of een klein eiwit waar de vouwing (cartoon) de boodschap is.
 * Ja als de scène het zelf zegt (o.spheres), in bollen begint of geschreven is, of als het molecuul ≥ 900 bouwstenen telt. */
const SPH_MIN = 900;
export function spheresFit(o, master, steps = o.steps) {
  if (typeof o.spheres === 'boolean') return o.spheres;
  if (o.look === 'sphere' || [].concat(steps ?? []).some(st => st?.look === 'sphere') || authoredOf(o.pdb, o) === 'sphere') return true;
  try { return master.selectedAtoms({ atom: BB }).length >= SPH_MIN; } catch { return true; }
}
export function toCartoon(st) {
  const s = st?.sphere;
  if (!s || s.keep || st.stick) return st;
  if ((s.opacity ?? 1) < 1) return { ...st, sphere: { ...s, bb: true } };
  const c = { color: s.color ?? RIBO3D.ghost };
  if (s.colorfunc) { delete c.color; c.colorfunc = s.colorfunc; }
  if ((s.radius ?? 0) >= 3 && s.radius < 7) c.fat = true;
  else if (s.radius != null && s.radius < 1) c.opacity = .6;
  const { sphere, ...rest } = st;
  return { ...rest, cartoon: c };
}
export function toSphere(st) {
  const c = st?.cartoon;
  if (!c) return st;
  const { cartoon, ...rest } = st;
  if (rest.sphere) return rest;                       // al een bol (bv. merkteken met cartoon eronder)
  const op = c.opacity ?? 1, s = { radius: op < .5 ? 3.2 : 2.3, bb: true, auto: true };   // auto: afgeleid uit cartoon (zie nucBall)
  if (c.colorfunc) s.colorfunc = c.colorfunc; else s.color = !c.color || c.color === 'spectrum' ? '#9aa8c8' : c.color;
  if (op < 1) s.opacity = op;
  return { ...rest, sphere: s };
}
const bbOnly = st => st?.sphere && !st.sphere.keep && !st.stick && !st.sphere.bb ? { ...st, sphere: { ...st.sphere, bb: true } } : st;
/* de stijl in vorm `mode` voor een structuur die in `authored` geschreven is */
export function styleFor(st, mode, authored, backbone) {
  if (mode === 'sphere') return backbone ? bbOnly(toSphere(st)) : toSphere(st);     // ook losse cartoons in een bollenscène
  return authored === 'cartoon' ? st : toCartoon(st);                                // in cartoon geschreven: merktekens blijven
}
export const NUCRES = ['A', 'C', 'G', 'U', 'DA', 'DC', 'DG', 'DT', 'DU'];
/* de vorm voor RNA/DNA bij fat: dikke buis langs de fosfaten */
const FAT = new WeakMap();
export const fatOf = st => { let f = FAT.get(st); if (!f) { const { fat, ...c } = st.cartoon; FAT.set(st, f = { cartoon: { ...c, style: 'trace', thickness: 1.5 } }); } return f; };
export const isBackbone = pdb => CARTOON.has(up(pdb));
/* bollen voor RNA/DNA (30-11-2026): één bol op het fosfaat liet losse kralen met gaten zien (P's liggen ± 6,5 Å uit elkaar).
 * Nu per nucleotide drie bollen: fosfaat (ruggengraat), C1' (suiker) en het atoom van de base dat naar de partner wijst
 * (N1 bij A/G, N3 bij C/U/T). Zo wordt een dubbele helix een gesloten wenteltrap met sporten (de basenparen). Alleen voor
 * bollen die uit een cartoon afgeleid zijn (auto); in bollen geschreven scènes (bv. het ribosoom) blijven zoals ontworpen. */
const PUR = new Set(['A', 'G', 'DA', 'DG']);
export const NUCBB = ['P', "C1'", 'N1', 'N3'];
export const nucAtom = a => a.atom === 'P' || a.atom === "C1'" || a.atom === (PUR.has(a.resn) ? 'N1' : 'N3');
const NUCB = new WeakMap();
export const nucBall = (st, atom) => {
  let m = NUCB.get(st); if (!m) NUCB.set(st, m = {});
  const k = atom === 'P' ? 'p' : atom === "C1'" ? 's' : 'b', f = { p: 1.3, s: 1.0, b: 1.15 }[k];
  return m[k] ??= { ...st, sphere: { ...st.sphere, radius: st.sphere.radius * f } };
};
/* banddikte van elke cartoon (30-11-2026, zoals de ribosoomfiguur): RNA/DNA een bredere en dikkere band (standaard 0,8 breed,
 * 0,4 dik: te dun in een overzicht); eiwitten dikkere linten. Geen width bij eiwitten (dan verdwijnt het verschil helix/lus) en
 * geen arrows: true (β-pijlen getest op 30-11-2026 in schaar en proteasoom: werken, maar te weinig meerwaarde; op vraag van de
 * gebruiker weer uit). Wat een scène zelf zet, wint. */
export const BAND = { nuc: { width: 1.7, thickness: .9 }, prot: { thickness: .7 } };
const BANDC = new WeakMap();
export const bandOf = (st, nuc) => {
  if (!st?.cartoon || st.cartoon.style) return st;
  let m = BANDC.get(st); if (!m) BANDC.set(st, m = {});
  return m[nuc ? 'n' : 'p'] ??= { ...st, cartoon: { ...(nuc ? BAND.nuc : BAND.prot), ...st.cartoon } };
};

/* ---------- cache op moduleniveau: bestand + geparst model (nooit zelf getekend) ---------- */
const TXT = new Map(), MOD = new Map(), MAXMOD = 4;
const idle = () => new Promise(r => { window.requestIdleCallback?.(() => r(), { timeout: 1200 }); setTimeout(r, 1300); });   // vangnet: sommige omgevingen (headless) roepen idle-callbacks nooit aan
function getText(pdb, fmt) {
  const k = `${pdb}.${fmt}`;
  if (!TXT.has(k)) {
    const p = fetch(pdbUrl(pdb, fmt)).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); });
    p.catch(() => TXT.delete(k));
    TXT.set(k, p);
  }
  return TXT.get(k);
}
/* geparst model (3Dmol GLModel zonder viewer): het parsen gebeurt op een rustig moment (requestIdleCallback) */
export function getModel(pdb, fmt = 'cif') {
  const k = `${pdb}.${fmt}`;
  let p = MOD.get(k);
  if (p) { MOD.delete(k); MOD.set(k, p); return p; }      // LRU: recent gebruikt achteraan
  p = Promise.all([load3Dmol(), getText(pdb, fmt)]).then(async ([M, txt]) => {
    await idle();
    const m = new M.GLModel(0, {});
    m.addMolData(txt, fmt === 'cif' ? 'cif' : 'pdb', {});
    TXT.delete(k);                                          // de tekst is niet meer nodig
    return m;
  });
  p.catch(() => MOD.delete(k));
  MOD.set(k, p);
  while (MOD.size > MAXMOD) MOD.delete(MOD.keys().next().value);
  return p;
}
/* op voorhand ophalen en parsen (de engine roept scene.warm() aan voor scènes die waarschijnlijk volgen) */
export const warm3d = (pdb, fmt = 'cif') => { getModel(pdb, fmt).catch(() => {}); };

const WATER = { resn: ['HOH', 'WAT', 'DOD'] };
const DIM = .28;
const q = new URLSearchParams(location.search);
const FIXANG = q.has('ang3d') ? +q.get('ang3d') : null;   // testhulp: vaste hoek

/* de lijst setStyle-opdrachten van één weergave */
function viewOps(base, focus, dimOpacity, hide) {
  const ops = [];
  const dim = !!focus;
  for (const b of base) {
    const st = JSON.parse(JSON.stringify(b.style));
    if (dim && dimOpacity !== false) for (const k of Object.keys(st)) st[k].opacity = Math.min(st[k].opacity ?? 1, DIM);
    ops.push({ sel: b.sel, style: st });
  }
  for (const f of [].concat(focus ?? [])) ops.push({ sel: f.sel, style: f.style });
  ops.push({ sel: hide, style: {} });
  return ops;
}

/*
 * Stage: één 3Dmol-viewer met vooraf opgebouwde weergaven.
 *   views: [{ ops, labels: [{ text, color, node, sel, off }], zoom, spin, rock }]
 */
function makeStage(M, el, master, views, o) {
  /* elke weergave in beide vormen: 0..n-1 cartoon, n..2n-1 bollen; setMode kiest welke helft show/plan/buildView gebruiken */
  const nV = views.length, auth = authoredOf(o.pdb, o), bbk = isBackbone(o.pdb);
  const conv = m => views.map(v => ({ ...v, ops: v.ops.map(op => ({ ...op, style: styleFor(op.style, m, auth, bbk) })) }));
  views = [...conv('cartoon'), ...conv('sphere')];
  let off = 0;
  const viewer = M.createViewer(el, { backgroundColor: '#0b1224', antialias: true });
  /* omlijning (handboekstijl) alleen in weergaven zonder doorschijnende delen: 3Dmol omlijnt anders elke doorschijnende bol zwart */
  const OUTLINE = o.outline ? { style: 'outline', color: '#04070f', width: o.outline.width ?? .3 } : null;
  let outlined = false;
  const setOutline = on => { if (!OUTLINE || on === outlined) return; outlined = on; viewer.setViewStyle(on ? { ...OUTLINE } : { style: '' }); };
  const atoms = master.atoms;
  const EMPTY = {};                  // gedeelde lege stijl (geen duizenden nieuwe objecten per weergave)
  for (const a of atoms) a.style = EMPTY;
  /* proxy: alle atomen één keer, zonder stijl (geen geometrie) — voor zoomTo en de diepte (slab); de stukken zelf houden
   * na het opbouwen geen atomen meer bij (scheelt veel geheugen) */
  const proxy = viewer.addModel();
  proxy.addAtoms(atoms);
  const styleIds = new Map();
  const sid = st => { const k = JSON.stringify(st); if (!styleIds.has(k)) styleIds.set(k, styleIds.size); return styleIds.get(k); };
  const pieces = new Map();          // sleutel keten|handtekening → { model | null, atoms, styles, n }
  const prepared = [];               // per weergave: lijst sleutels
  let msPerAtom = .004;              // schatting bouwkost (kopiëren + geometrie + inkorten; wordt bijgesteld)
  const stats = { prep: 0, pump: 0, built: 0, doneAt: 0 };
  const selCache = new Map();

  /* weergave i voorbereiden: stijlen op het hoofdmodel zetten en per keten een handtekening maken (geen geometrie) */
  function prepare(i) {
    if (prepared[i]) return prepared[i];
    const t0 = performance.now();
    for (const a of atoms) a.style = EMPTY;
    const sig = new Map();
    for (const op of views[i].ops) {
      const sk = JSON.stringify(op.sel);
      let sel = selCache.get(sk); if (!sel) selCache.set(sk, sel = master.selectedAtoms(op.sel));   // dezelfde selecties keren in elke weergave terug
      const id = sid(op.style), per = new Map();
      const st = Object.keys(op.style).length ? op.style : EMPTY;
      const thin = st.sphere?.thin > 1 ? st.sphere.thin : 0, bb = !!st.sphere?.bb;
      let nb = 0;
      for (const a of sel) {
        const nuc = NUCRES.includes(a.resn);
        a.style = bb && st.sphere.auto && nuc ? (nucAtom(a) ? nucBall(st, a.atom) : EMPTY) : bb && !BB.includes(a.atom) ? EMPTY : thin && (bb ? nb++ : a.index) % thin ? EMPTY : st.cartoon?.fat && nuc ? fatOf(st) : bandOf(st, nuc);   // gedeeld stijlobject (3Dmol muteert het niet); 'thin': de rest leeg
        const c = a.chain ?? '';
        let e = per.get(c); if (!e) per.set(c, e = [0, 0]);
        e[0]++; e[1] += a.index;
      }
      for (const [c, e] of per) sig.set(c, (sig.get(c) ?? '') + `${id}:${e[0]}:${e[1]};`);
    }
    const byChain = new Map();
    for (const a of atoms) {
      if (a.style === EMPTY) continue;
      const c = a.chain ?? '';
      let g = byChain.get(c); if (!g) byChain.set(c, g = []);
      g.push(a);
    }
    const keys = [];
    for (const [c, g] of byChain) {
      const k = `${c}|${sig.get(c)}`;
      keys.push(k);
      if (!pieces.has(k)) {
        const styles = g.map(a => a.style);
        const see = styles.some(st => Object.values(st).some(x => (x.opacity ?? 1) < 1));
        // gedimde (doorschijnende) stukken: grovere cartoon (half zoveel geometrie; onder 28 % dekking niet te zien)
        const ghost = styles.every(st => Object.values(st).every(x => (x.opacity ?? 1) < .5));
        pieces.set(k, { model: null, atoms: g, styles, n: g.length, ghost, see });
      }
    }
    for (const a of atoms) a.style = EMPTY;
    stats.prep = Math.max(stats.prep, performance.now() - t0); (stats.preps ??= []).push(Math.round(performance.now() - t0));
    return (prepared[i] = keys);
  }
  function build(p) {
    const m = viewer.addModel(undefined, '', { cartoonQuality: p.ghost ? 4 : 6 });
    m.addAtoms(p.atoms);
    for (let k = 0; k < m.atoms.length; k++) m.atoms[k].style = p.styles[k];
    m.hide();
    p.model = m; p.atoms = p.styles = null;
    fresh.push(m);
    return p.n;
  }
  let fresh = [];
  /* na het opbouwen: atomen loslaten en de geometrie-buffers inkorten (3Dmol reserveert per groep een vaste, ruime
   * capaciteit en kort die alleen in schijn in; bij veel kleine stukken liep dat op tot honderden MB) */
  const trim = o => {
    if (!o) return;
    for (const g of o.geometry?.geometryGroups ?? []) g.truncateArrayBuffers?.(o.geometry.mesh, true);
    for (const c of o.children ?? []) trim(c);
  };
  const drop = () => { for (const m of fresh) if (m.molObj) { m.atoms = []; m.frames = []; trim(m.molObj); } fresh = fresh.filter(m => m.atoms.length); };
  let shown = -1, queue = [];
  function show(i) {
    const keys = prepare(i);
    let n = 0;
    for (const k of keys) { const p = pieces.get(k); if (!p.model) n += build(p); }
    const on = new Set(keys);
    for (const [k, p] of pieces) if (p.model) { if (on.has(k)) p.model.show(); else p.model.hide(); }
    setOutline(!keys.some(k => pieces.get(k).see));
    shown = i;
    return n;
  }
  /* op de achtergrond: weergaven in volgorde voorbereiden, een beperkt aantal atomen per beeld */
  function plan(from) {
    queue = [];
    for (let d = 1; d < nV; d++) queue.push(off + (from + d) % nV);   // alleen de vorm die nu getoond wordt
  }
  function pump(budget = 10) {
    if (!queue.length) return 0;
    const i = queue[0];
    if (!prepared[i]) { prepare(i); return 0; }          // voorbereiden is al een stukje werk: bouwen pas volgend beeld
    let n = 0;
    for (const k of prepared[i]) {
      const p = pieces.get(k);
      if (p.model) continue;
      if (n && (n + p.n) * msPerAtom > budget) return n;
      n += build(p);
    }
    queue.shift();
    return n;
  }
  /* een weergave stukje per stukje opbouwen (achter de laadmelding), zonder het beeld lang te bevriezen */
  async function buildView(i, dead) {
    const frame = () => new Promise(r => { requestAnimationFrame(() => r()); setTimeout(r, 40); });   // ook als er geen beelden komen (achtergrond, headless)
    prepare(i); await frame();
    for (const k of prepared[i]) {
      if (dead()) return;
      const p = pieces.get(k); if (p.model) continue;
      const t0 = performance.now(), n = build(p);
      render(n, t0);
      await frame();
    }
  }
  /* een render die nieuwe stukken opbouwt: kost meten en de schatting bijstellen */
  let baseMs = 4;
  function render(nNew, t = performance.now()) {
    viewer.render();
    if (fresh.length) drop();
    const ms = performance.now() - t;
    if (nNew > 200) msPerAtom = .6 * msPerAtom + .4 * Math.max(.0005, (ms - baseMs) / nNew);
    else if (!nNew) baseMs = .8 * baseMs + .2 * ms;
    if (nNew) { (stats.list ??= []).push([nNew, Math.round(ms)]); stats.pump = Math.max(stats.pump, ms); stats.built += nNew; if (!queue.length) stats.doneAt = performance.now(); }
    return ms;
  }
  /* zwaartepunt van een selectie (op het hoofdmodel: elk atoom één keer) */
  function centroid(sel) {
    const s = master.selectedAtoms(sel); if (!s.length) return null;
    let x = 0, y = 0, z = 0; for (const a of s) { x += a.x; y += a.y; z += a.z; }
    return { x: x / s.length, y: y / s.length, z: z / s.length };
  }
  /* camera: zelf vloeiend verschuiven/zoomen (alleen positie en afstand; de draaiing loopt intussen gewoon door) */
  let anim = null;
  function cam(sel, dur = 900, pad = o.zoomPad ?? 1) {
    const cur = viewer.getView();
    viewer.zoomTo({ ...sel, model: proxy });
    if (pad !== 1) viewer.zoom(pad);
    const to = viewer.getView();
    if (!dur) { anim = null; return; }
    viewer.setView(cur, true);
    anim = { from: cur, to, t0: performance.now(), dur, sel, pad };
  }
  /* aan het einde van een camerabeweging nog één keer precies op de selectie richten: het berekende eindpunt kwam bij
   * een stapwissel soms naast het onderdeel uit (het stond dan half buiten beeld of piepklein in een lege ruimte) */
  function settle(a) {
    const q = viewer.getView();
    viewer.zoomTo({ ...a.sel, model: proxy });
    if (a.pad !== 1) viewer.zoom(a.pad);
    const v = viewer.getView();
    for (const j of [4, 5, 6, 7]) v[j] = q[j];          // de draaiing niet aanraken
    viewer.setView(v, true);
  }
  function tick() {
    if (!anim) return false;
    const k = Math.min(1, (performance.now() - anim.t0) / anim.dur), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    const v = viewer.getView();
    for (const j of [0, 1, 2, 3, 8, 9]) if (anim.to[j] !== undefined && anim.from[j] !== undefined) v[j] = anim.from[j] + (anim.to[j] - anim.from[j]) * e;
    viewer.setView(v, true);
    if (k >= 1) { const a = anim; anim = null; settle(a); }
    return true;
  }
  return { viewer, proxy, show: i => show(i + off), plan, pump, buildView: (i, dead) => buildView(i + off, dead), render, centroid, stats, cam, tick,
    setMode(m) { off = m === 'sphere' ? nV : 0; }, get moving() { return !!anim; }, get shown() { return shown; } };
}

/* link naar een andere scène (de engine vult href in): klikbare naamkaartjes zijn echte links, zodat rechtsklik →
 * "Openen in nieuw tabblad" werkt */
export const NAV = { href: null };

/* HTML-naamkaartjes boven een 3D-beeld */
export function makeLabels(host, viewer, onNode, fs) {
  const wrap = document.createElement('div');
  wrap.className = 'lab3d';
  wrap.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:2;overflow:hidden';
  wrap.innerHTML = '<svg style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"></svg>';
  host.append(wrap);
  const svg = wrap.firstChild;
  let items = [];
  /* zelf zoomen (scrollwiel/knijpen): de kaartjes schalen mee, zoals de 3D-labels in de bibliotheek (begrensd, zodat ze
   * leesbaar blijven); elke stap begint weer op ware grootte (de camera van de stap zelf telt niet mee) */
  let k = 1, dPrev = 0, zoomed = false;
  const dist = () => { try { return viewer.getPerceivedDistance?.() ?? 0; } catch { return 0; } };
  function set(list) {
    k = 1; dPrev = 0;
    for (const it of items) it.el.remove();
    svg.innerHTML = '';
    items = list.filter(l => l.pos).map(l => {
      const href = l.node ? NAV.href?.(l.node) : null;
      const el = document.createElement(href ? 'a' : 'div');
      if (href) el.href = href;
      const col = l.color ?? '#7cc4ff';
      el.textContent = l.text;
      el.style.cssText = `position:absolute;left:0;top:0;white-space:nowrap;font:600 ${fs}px/1.25 system-ui,sans-serif;color:#fff;text-decoration:none;background:rgba(11,18,36,.88);` +
        `border:${l.color ? 2 : 1}px solid ${col};border-radius:7px;padding:3px 9px;visibility:hidden;transform-origin:0 0;pointer-events:auto;` + (l.node ? 'cursor:pointer;' : '');   // ook zonder link aanklikbaar: engine toont dan de uitleg (Wat zie je?)
      if (l.node) {
        el.title = '→';
        el.insertAdjacentHTML('beforeend', ' <span style="opacity:.75;font-weight:500">›</span>');
        el.addEventListener('click', e => {
          if (href && (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) return;   // nieuw tabblad: de browser doet het
          e.preventDefault(); e.stopPropagation(); onNode(l.node);
        });
        el.addEventListener('mouseenter', () => { el.style.background = 'rgba(30,44,80,.95)'; });
        el.addEventListener('mouseleave', () => { el.style.background = 'rgba(11,18,36,.88)'; });
      }
      wrap.append(el);
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('stroke', col); line.setAttribute('stroke-width', '1.5'); line.setAttribute('opacity', '.85');
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('r', '3.5'); dot.setAttribute('fill', col);
      svg.append(line, dot);
      return { ...l, el, line, dot, w: 0, h: 0, bw: 0, bh: 0 };
    });
  }
  /* plaatsen: anker + verschuiving, daarna binnen beeld houden en overlap wegduwen */
  function place(avoid = []) {
    if (!items.length) return;
    const W = wrap.clientWidth, H = wrap.clientHeight;
    if (!W || !H) return;
    const off = viewer.canvasOffset();                 // modelToScreen geeft paginacoördinaten; het canvas vult dezelfde ruimte als de labellaag
    const d = dist();
    if (d > 0 && dPrev > 0 && zoomed) k = Math.max(.65, Math.min(1.35, k * dPrev / d));
    if (d > 0) dPrev = d;
    zoomed = false;
    for (const it of items) {
      if (!it.bw) { it.bw = it.el.offsetWidth; it.bh = it.el.offsetHeight; }
      it.w = it.bw * k; it.h = it.bh * k;
      const s = viewer.modelToScreen(it.pos);
      it.ax = s.x - off.left; it.ay = s.y - off.top;
      it.x = it.ax + (it.off?.[0] ?? 0); it.y = it.ay - (it.off?.[1] ?? 0);
    }
    const M = 8;
    const clampIt = it => {
      it.x = Math.max(M + it.w / 2, Math.min(W - M - it.w / 2, it.x));
      it.y = Math.max(M + it.h / 2, Math.min(H - M - it.h / 2, it.y));
      for (const a of avoid) {                                         // hotspotknoppen, uitlegvenster e.d. niet bedekken
        const ox = Math.min(it.x + it.w / 2, a.r) - Math.max(it.x - it.w / 2, a.l), oy = Math.min(it.y + it.h / 2, a.b) - Math.max(it.y - it.h / 2, a.t);
        if (ox <= 0 || oy <= 0) continue;
        // kleinste verschuiving die binnen beeld blijft: links, rechts, boven of onder het obstakel
        const opts = [[a.l - it.w / 2 - 6, it.y], [a.r + it.w / 2 + 6, it.y], [it.x, a.t - it.h / 2 - 6], [it.x, a.b + it.h / 2 + 6]]
          .filter(([x, y]) => x - it.w / 2 >= M && x + it.w / 2 <= W - M && y - it.h / 2 >= M && y + it.h / 2 <= H - M)
          .sort((u, v) => Math.hypot(u[0] - it.x, u[1] - it.y) - Math.hypot(v[0] - it.x, v[1] - it.y));
        if (opts.length) [it.x, it.y] = opts[0];
      }
    };
    items.forEach(clampIt);
    for (let pass = 0; pass < 6; pass++) {
      let moved = false;
      for (let a = 0; a < items.length; a++) for (let b = a + 1; b < items.length; b++) {
        const A = items[a], B = items[b];
        const ox = (A.w + B.w) / 2 + 6 - Math.abs(A.x - B.x), oy = (A.h + B.h) / 2 + 9 - Math.abs(A.y - B.y);
        if (ox > 0 && oy > 0) {
          const d = (oy / 2 + .5) * (A.y <= B.y ? 1 : -1);
          A.y -= d; B.y += d; clampIt(A); clampIt(B); moved = true;
        }
      }
      if (!moved) break;
    }
    for (const it of items) {
      it.el.style.transform = `translate(${(it.x - it.w / 2).toFixed(1)}px,${(it.y - it.h / 2).toFixed(1)}px)` + (k !== 1 ? ` scale(${k.toFixed(3)})` : '');
      it.el.style.visibility = 'visible';
      // lijntje naar het onderdeel als het kaartje er niet meer op staat
      const dx = it.ax - it.x, dy = it.ay - it.y, far = Math.abs(dx) > it.w / 2 + 4 || Math.abs(dy) > it.h / 2 + 4;
      const inside = it.ax > -20 && it.ax < W + 20 && it.ay > -20 && it.ay < H + 20;
      if (far && inside) {
        const k = Math.min((it.w / 2) / Math.max(1e-6, Math.abs(dx)), (it.h / 2) / Math.max(1e-6, Math.abs(dy)));
        it.line.setAttribute('x1', (it.x + dx * k).toFixed(1)); it.line.setAttribute('y1', (it.y + dy * k).toFixed(1));
        it.line.setAttribute('x2', it.ax.toFixed(1)); it.line.setAttribute('y2', it.ay.toFixed(1));
        it.dot.setAttribute('cx', it.ax.toFixed(1)); it.dot.setAttribute('cy', it.ay.toFixed(1));
        it.line.style.display = it.dot.style.display = '';
      } else it.line.style.display = it.dot.style.display = 'none';
    }
  }
  /* zelf draaien/zoomen met de muis (ook als de animatie gepauzeerd is en niemand anders place() aanroept):
   * de kaartjes volgen het onderdeel, één keer per beeld */
  let lastAvoid = [], raf = 0, drag = false;
  const placeAt = avoid => { lastAvoid = avoid ?? []; place(lastAvoid); };
  const soon = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; place(lastAvoid); }); };
  const cv = viewer.getCanvas?.() ?? host.querySelector('canvas');
  const evs = [['pointerdown', () => { drag = true; }], ['pointermove', () => { if (drag) soon(); }], ['wheel', () => { zoomed = true; soon(); }], ['touchmove', e => { if (e.touches?.length > 1) zoomed = true; soon(); }]];
  const up = () => { if (drag) { drag = false; soon(); } };
  for (const [n, f] of evs) cv?.addEventListener(n, f, { passive: true });
  window.addEventListener('pointerup', up);
  return {
    set, place: placeAt,
    remove() {
      wrap.remove(); cancelAnimationFrame(raf);
      for (const [n, f] of evs) cv?.removeEventListener(n, f);
      window.removeEventListener('pointerup', up);
    },
  };
}

/* de draaiing van een stap: rond draaien (spin) of heen en weer wiegen (rock, ± graden).
 * Wiegen gaat bewust heel traag (één volle zwaai per 60 s): snel heen en weer leidt af en helpt niet om de figuur te lezen. */
const ROCK_PERIOD = 60000;
function rotor(viewer) {
  let lastT = performance.now(), rockA = 0, tRock = 0;
  return (st, force) => {
    const now = performance.now(), dt = now - lastT;
    if (dt < 32 && !force) return false;         // ~30 beelden/s volstaat voor rustig draaien
    lastT = now;
    if (FIXANG !== null || dt > 200) return true;
    if (st.rock) {
      tRock += dt;
      const a = st.rock * Math.sin(tRock / ROCK_PERIOD * 2 * Math.PI);
      viewer.rotate(a - rockA, st.axis ?? 'y'); rockA = a;
    } else {
      const spin = (st.spin ?? .012) * SPIN;
      if (spin) viewer.rotate(dt * spin, st.axis ?? 'y');   // as in het modelassenstelsel (3Dmol), standaard y
    }
    return true;
  };
}

/* wachten tot de zoomovergang van de engine voorbij is (de laag heeft dan geen transform meer), anders hapert die */
function whenSettled(layer, cb) {
  const t0 = performance.now();
  let saw = false;
  const tick = () => {
    if (!layer.isConnected && performance.now() - t0 > 4000) return;
    const tr = layer.style.transform;
    if (tr) saw = true;
    if ((saw && !tr) || performance.now() - t0 > 1900) return cb();
    setTimeout(tick, 60);
  };
  tick();
}

/* close-ups (zoom op residuen of liganden): standaard iets meer ruimte rondom en heen en weer wiegen i.p.v. rond draaien,
 * anders schuiven delen vlak voor de camera over het uitgelichte stukje of draait het uit beeld */
const isClose = z => !!z && !!(z.resi || z.resn || z.or || z.atom);
export function motion(st, o) {
  const z = st.zoom === undefined ? [].concat(st.focus ?? [])[0]?.sel : st.zoom, close = isClose(z);
  return { spin: st.spin, rock: st.rock ?? (close ? 30 : 0), pad: st.pad ?? (close ? .7 : o.zoomPad ?? 1), axis: st.spinAxis };
}

function labelsOf(focus) {
  return [].concat(focus ?? []).filter(f => f.label).map(f => ({ text: L(f.label), color: f.labelColor, node: f.node, sel: f.labelSel ?? f.sel, off: f.labelOff }));
}

export function structure3d(o) {
  const fmt = o.format ?? 'cif';
  const nodes = [...new Set(o.steps.flatMap(st => [].concat(st.focus ?? []).map(f => f.node).filter(Boolean)))];
  return {
    ...o,
    kind: '3d',
    warm() { warm3d(o.pdb, fmt); },
    html() {
      const hs = (o.hotspots ?? []).map(h => `<a class="h3" data-node="${h.node}"${h.href ? ` data-href="${h.href}"` : ''} data-nolabel style="--c:${h.color ?? C.accent ?? '#7cc4ff'}">${L(h.label)}</a>`).join('');   // <a>: de engine zet er een href op (rechtsklik → nieuw tabblad)
      // verborgen knoppen voor de klikbare 3D-labels (de engine koppelt navigatie aan elk [data-node] in de laag)
      const hid = nodes.filter(n => !(o.hotspots ?? []).some(h => h.node === n)).map(n => `<button data-node="${n}" data-nolabel hidden tabindex="-1"></button>`).join('');
      return `<div class="v3d"></div>
        <div class="h3wrap">${hs}</div>${hid}
        <div class="load3d">${L({ nl: `Structuur ${o.pdb} laden uit de Protein Data Bank…`, en: `Loading structure ${o.pdb} from the Protein Data Bank…` })}</div>
        <a class="pdbtag" href="https://www.rcsb.org/structure/${o.pdb}" target="_blank" rel="noopener">PDB ${o.pdb} ↗</a>`;
    },
    init(layer) {
      const el = layer.querySelector('.v3d');
      let stage = null, labs = null, spin = null, dead = false, ready = false, lastStep = -1;
      const base = o.base ?? [{ sel: {}, style: { cartoon: { color: 'spectrum' } } }];
      const hide = o.hide ?? WATER;
      const views = o.steps.map(st => ({ ops: viewOps(base, st.focus, o.dimOpacity, hide), focus: st.focus }));
      const MOT = o.steps.map(st => motion(st, o));
      const onNode = n => layer.querySelector(`[data-node="${n}"]`)?.click();
      let want = 0, fit = true;
      Promise.all([load3Dmol(), getModel(o.pdb, fmt)]).then(([M, master]) => new Promise(r => whenSettled(layer, () => r([M, master])))).then(async ([M, master]) => {
        if (dead) return;
        stage = makeStage(M, el, master, views, o);
        fit = spheresFit(o, master);
        LOOK.want(me, lookOf(o, o.steps[want]), fit); stage.setMode(LOOK.mode);
        await stage.buildView(want, () => dead);
        if (dead) return;
        labs = makeLabels(layer, stage.viewer, onNode, 15);
        spin = rotor(stage.viewer);
        ready = true; lastStep = -1;
        layer.querySelector('.load3d')?.remove();
        if (FIXANG !== null) {                       // testhulp voor beeldcontrole: hoek instellen vanuit de console/CDP
          let cur = FIXANG;
          window.__k3d = { stats: stage.stats, get step() { return lastStep; }, get rock() { return lastStep >= 0 ? motion(o.steps[lastStep], o).rock : 0; }, ang(d) { stage.viewer.rotate(d - cur, 'y'); cur = d; stage.render(0); avT = 0; place(); } };
        }
      }).catch(e => { const l = layer.querySelector('.load3d'); if (l) l.textContent = L({ nl: `Structuur ${o.pdb} kon niet geladen worden (geen internet?)`, en: `Structure ${o.pdb} could not be loaded (offline?)` }) + ` · ${e.message}`; });

      let first = true;
      // niet onder de hotspotknoppen, het PDB-label of het zwevende uitlegvenster van de engine (#caption) leggen
      const avoid = () => { const h = layer.getBoundingClientRect(); return [...layer.querySelectorAll('.h3wrap, .pdbtag'), document.querySelector('#caption.float:not([hidden])')].filter(Boolean)
        .map(e => e.getBoundingClientRect()).filter(r => r.width && r.height).map(r => { const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1; return { l: (r.left - h.left) / z, r: (r.right - h.left) / z, t: (r.top - h.top) / z, b: (r.bottom - h.top) / z }; }); };
      let av = [], avT = 0;
      const place = () => { const now = performance.now(); if (now - avT > 500) { av = avoid(); avT = now; } labs.place(av); };
      /* vorm (cartoon/bollen): de stap meldt haar standaard; de schakelaar van de gebruiker wint (look3d.js) */
      const me = {};
      let mode = null;
      const swap = () => { if (!ready || lastStep < 0 || LOOK.mode === mode) return; mode = LOOK.mode; stage.setMode(mode); stage.render(stage.show(lastStep)); stage.plan(lastStep); };
      const offLook = LOOK.on(swap);
      function applyStep(i) {
        const st = o.steps[i], v = stage.viewer;
        LOOK.want(me, lookOf(o, st), fit);
        mode = LOOK.mode; stage.setMode(mode);
        const nNew = stage.show(i);
        if (first) {
          stage.cam({}, 0);
          for (const [axis, deg] of o.rotate ?? []) v.rotate(deg, axis);   // optioneel: beginoriëntatie (bv. lange as verticaal)
          if (FIXANG) v.rotate(FIXANG, 'y');
        }
        const z = st.zoom === undefined ? ([].concat(st.focus ?? [])[0]?.sel ?? {}) : (st.zoom ?? {});
        stage.cam(z, first || FIXANG !== null ? 0 : 900, motion(st, o).pad);
        first = false;
        labs.set(labelsOf([].concat(st.focus ?? [], st.tags ?? [])).map(l => ({ ...l, pos: stage.centroid(l.sel) })));
        avT = 0;
        stage.render(nNew);
        place();
        stage.plan(i);
      }
      return {
        update(t, s) {
          want = s.step;
          if (!ready) return;
          if (s.step !== lastStep) { lastStep = s.step; applyStep(s.step); return; }
          if (!spin(MOT[s.step], stage.moving)) return;
          stage.tick();
          const t0 = performance.now(), n = stage.pump();
          stage.render(n, t0);
          place();
        },
        destroy() {
          dead = true;
          offLook(); LOOK.want(me, null);
          labs?.remove();
          try { stage?.viewer.clear(); } catch {}
          // WebGL-geheugen meteen vrijgeven (anders stapelen de 3D-beelden zich op bij elke scènewissel)
          try { for (const cv of el.querySelectorAll('canvas')) (cv.getContext('webgl2') ?? cv.getContext('webgl'))?.getExtension('WEBGL_lose_context')?.loseContext(); } catch {}
        },
      };
    },
  };
}

/*
 * inset3d(): een echte 3D-structuur als venster in een 2D-scène (SVG), alleen tijdens bepaalde stappen.
 * De 2D-scène tekent zelf het kader (een <rect id="…"> in de SVG); het 3D-venster volgt dat kader op het scherm,
 * ook als de camera van de engine zoomt of het scherm smal is.
 *
 *   const v = inset3d(svg, { pdb, format, box: 'mi-box', base, dimOpacity, off: !api?.node, steps: { 2: { focus, zoom, spin }, 3: {…} } });
 *   in update(t, s):  const op = v.update(s);     // 0..1: zichtbaarheid (zelfde waarde gebruiken voor het SVG-kader)
 *   in destroy():     v.destroy();
 *   in init():        return withInset({ update(t, s) {…}, destroy() {…} }, v);
 *   op het scèneobject (optioneel): warm() { warm3d(pdb, format); }   → bestand al ophalen en parsen
 * withInset zorgt dat de engine update() elk beeld blijft aanroepen zolang het 3D-venster te zien is (de engine slaat
 * update anders over als t niet verandert, bv. tijdens het wachten op het eindbeeld): de sleutel api.__k klopt dan nooit.
 * Zichtbaarheid: een 3D-stap na een 2D-stap fadet in (eerste 15 % van de stap); een 2D-stap na een 3D-stap fadet uit.
 * Het 3D-venster is dekkend: teken in het SVG-kader een eenvoudige plaatsvervanger (die zien de testhulpmiddelen en wie geen WebGL heeft).
 * Labels met `node` zijn klikbaar: de klik gaat naar het eerste [data-node="…"]-element in de SVG.
 */
export const insetOp = (steps, s) => {
  const now = !!steps[s.step], prev = !!steps[s.step - 1], k = Math.min(1, Math.max(0, s.p / .15));
  return now ? (prev || s.step === 0 ? 1 : k) : (prev ? 1 - k : 0);   // een 3D-eerste stap is er meteen (geen leeg beginbeeld)
};
export function inset3d(svg, o) {
  // in de testhulpmiddelen (tools/*.html: init zonder api.node) geen 3D laden: daar telt alleen de SVG
  if (o.off) return { live: false, update: s => insetOp(o.steps, s), destroy() {} };
  const host = svg.parentNode, box = svg.getElementById(o.box);
  const el = document.createElement('div');
  el.className = 'v3d-inset';
  el.style.cssText = 'position:absolute;left:0;top:0;width:10px;height:10px;opacity:0;pointer-events:none;z-index:2';
  host.append(el);
  let stage = null, labs = null, spin = null, dead = false, ready = false, lastStep = -1, lastSize = '', first = true, fit = true;
  const fmt = o.format ?? 'pdb';
  const keys = Object.keys(o.steps).map(Number).sort((a, b) => a - b);
  const views = keys.map(k => ({ ops: viewOps(o.base, o.steps[k].focus, o.dimOpacity, WATER) }));
  const onNode = n => svg.querySelector(`[data-node="${n}"]`)?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  Promise.all([load3Dmol(), getModel(o.pdb, fmt)]).then(([M, master]) => new Promise(r => whenSettled(host, () => r([M, master])))).then(async ([M, master]) => {
    if (dead) return;
    stage = makeStage(M, el, master, views, o);
    fit = spheresFit(o, master, Object.values(o.steps));
    stage.setMode(LOOK.live ? LOOK.mode : lookOf(o, o.steps[keys[0]]));
    await stage.buildView(0, () => dead);
    if (dead) return;
    labs = makeLabels(el, stage.viewer, onNode, 16);
    spin = rotor(stage.viewer);
    ready = true; lastStep = -1;
  }).catch(e => console.warn(`[inset3d] ${o.pdb}: ${e.message}`));
  const me = {};
  let mode = null;
  const swap = () => { if (!ready || lastStep < 0 || !o.steps[lastStep] || LOOK.mode === mode) return; mode = LOOK.mode; stage.setMode(mode); const i = keys.indexOf(lastStep); stage.render(stage.show(i)); stage.plan(i); };
  const offLook = LOOK.on(swap);
  function applyStep(key) {
    const st = o.steps[key], v = stage.viewer, i = keys.indexOf(key);
    mode = LOOK.mode; stage.setMode(mode);
    const nNew = stage.show(i);
    if (first) { stage.cam({}, 0); for (const [axis, deg] of o.rotate ?? []) v.rotate(deg, axis); if (FIXANG) v.rotate(FIXANG, 'y'); }   // o.rotate: beginoriëntatie zoals bij structure3d
    stage.cam(st.zoom ?? {}, first || FIXANG !== null ? 0 : 900, motion({ zoom: st.zoom ?? {}, ...st }, o).pad);
    first = false;
    labs.set(labelsOf([].concat(st.focus ?? [], st.tags ?? [])).map(l => ({ ...l, pos: stage.centroid(l.sel) })));
    stage.render(nNew);
    labs.place();
    stage.plan(i);
  }
  return {
    live: false,                                      // true zolang het venster zichtbaar is
    update(s) {
      const op = insetOp(o.steps, s);
      this.live = op > .005;
      { const k = o.steps[s.step] ? s.step : null; LOOK.want(me, k !== null && op > .5 ? lookOf(o, o.steps[k]) : null, fit); }
      el.style.opacity = op.toFixed(3);
      el.style.visibility = op > .005 ? 'visible' : 'hidden';
      if (op <= .005) return op;
      // het kader volgen (de engine kan de camera van de SVG veranderen)
      const zf = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;   // CSS-zoom op brede schermen: beeldpixels → CSS-pixels
      const hb = host.getBoundingClientRect(), bb = box.getBoundingClientRect(), bw = bb.width / zf, bh = bb.height / zf;
      const size = `${Math.round(bw)}x${Math.round(bh)}`;
      el.style.left = `${((bb.left - hb.left) / zf).toFixed(1)}px`; el.style.top = `${((bb.top - hb.top) / zf).toFixed(1)}px`;
      el.style.width = `${bw.toFixed(1)}px`; el.style.height = `${bh.toFixed(1)}px`;
      if (!ready) return op;
      if (size !== lastSize) { lastSize = size; stage.viewer.resize(); stage.render(0); labs.place(); }
      const key = o.steps[s.step] ? s.step : s.step - 1, st = o.steps[key];
      if (key !== lastStep && st) { lastStep = key; applyStep(key); return op; }
      if (!st || !spin(motion({ zoom: st.zoom ?? {}, ...st }, o), stage.moving)) return op;
      stage.tick();
      const t0 = performance.now(), n = stage.pump();
      stage.render(n, t0);
      labs.place();
      return op;
    },
    destroy() {
      dead = true;
      offLook(); LOOK.want(me, null);
      labs?.remove();
      try { stage?.viewer.clear(); } catch {}
      try { for (const cv of el.querySelectorAll('canvas')) (cv.getContext('webgl2') ?? cv.getContext('webgl'))?.getExtension('WEBGL_lose_context')?.loseContext(); } catch {}
      el.remove();
    },
  };
}

/* het api-object van een 2D-scène met inset3d: elk beeld opnieuw tekenen zolang het 3D-venster zichtbaar is */
export function withInset(api, v) {
  let k;
  Object.defineProperty(api, '__k', { get: () => (v.live ? null : k), set: x => { k = x; }, configurable: true });
  return api;
}
