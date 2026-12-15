/*
 * Engine v2 — één doorlopend, doorklikbaar verhaal.
 *  - klok met stappen (afspelen/pauze, stap vooruit/achteruit, snelheid), ondertiteling per stap
 *  - camera die per stap inzoomt (cam in de stap), vloeiende overgang tussen scènes
 *  - verhaallijn (STORY), overzichtskaart "Waar ben ik?", uitzoomen naar het bovenliggende niveau, start
 *  - zijpaneel met uitgebreide uitleg (shared/details) en bronnen
 */
import { NODES, STAGES, SCALES, title, sub, summary, stageTitle } from '../shared/content.js';
import { L, U, statusText, langSwitch, lang } from '../shared/i18n.js';
import { DETAILS } from '../shared/details/index.js';
import { GLOSSARY } from '../shared/glossary.js';
import { SCENES } from './scenes/index.js';
import { LINES, LINE_KEYS, MAIN_KEYS, SIDE_KEYS } from './story.js';
import { orgButton } from './orgswitch.js';
import { makeSearch } from '../shared/search.js';
import { STEP_TAGS } from '../shared/steptags.js';
import { colourWords } from '../shared/colourwords.js';
import { mountSearch, whereText, lineColor } from '../shared/searchbox.js';
import { S_EN, SCALES_EN } from '../shared/graph.en.js';
import { mountMap } from '../shared/contentmap.js';
import { LINKS } from '../shared/links.js';
import { level, rank, levelSelect } from '../shared/level.js';
import { SIMPLE } from '../shared/simple/index.js';
import { LABELS, LEGEND } from '../shared/simple/labels.js';
import { SEC_LABELS } from '../shared/simple/labels-sec.js';
import { PRO_LABELS, PRO_STEPS, PRO_DETAILS, PRO_GLOSS, PRO_BRIDGE, PRO_META, PRO_PATTERNS } from '../shared/pro/index.js';   // hoger onderwijs: vaktaal-laag
import { STEP_LEVEL } from '../shared/levels.js';
import { tel } from '../shared/teller.js';
import { LOOK } from './look3d.js';
import { NAV } from './kit3d.js';
import { keyBold, whyBold } from '../shared/howkeys.js';   // 'Zo werkt het' en 'Waarom belangrijk': kernwoorden in het vet

/* ---------- verhaallijnen ---------- */
const LINE_KEY = 'dna-app-story';
let line = (() => {
  const u = new URLSearchParams(location.search).get('story');
  if (LINES[u]) { try { localStorage.setItem(LINE_KEY, u); } catch {} return u; }
  try { const v = localStorage.getItem(LINE_KEY); if (LINES[v]) return v; } catch {}
  return 'signaal';   // verhaal 1 (15-12-2026: het signaalverhaal staat voorop)
})();
let STORY = LINES[line].chapters, STORY_IDS = STORY.map(c => c.id);
function setLine(k) {
  if (!LINES[k] || k === line) return;
  line = k; STORY = LINES[k].chapters; STORY_IDS = STORY.map(c => c.id);
  try { localStorage.setItem(LINE_KEY, k); } catch {}
}
/* scène die alleen in een andere lijn voorkomt → naar die (hoofd)lijn overschakelen; zijpaden kies je alleen zelf (startpagina of kaart) */
function lineFor(id) {
  if (STORY_IDS.includes(id)) return line;
  return MAIN_KEYS.find(k => LINES[k].chapters.some(c => c.id === id)) ?? line;
}

const UI2 = {
  home: { nl: 'Startmenu', en: 'Main menu' }, zoomOut: { nl: 'Uitzoomen', en: 'Zoom out' }, whereAmI: { nl: 'Waar ben ik?', en: 'Where am I?' },
  atlas: { nl: '3D-bibliotheek', en: '3D library' }, labels: { nl: 'Labels', en: 'Labels' }, captions: { nl: 'Ondertitels', en: 'Captions' }, info: { nl: 'Uitleg', en: 'Info' },
  chapter: { nl: 'Hoofdstuk', en: 'Chapter' }, sidePath: { nl: 'Zijsprong', en: 'Detour' }, backTo: { nl: '↩ terug naar hoofdstuk', en: '↩ back to chapter' },
  nextChapter: { nl: 'Volgend hoofdstuk', en: 'Next chapter' }, step: { nl: 'stap', en: 'step' },
  what: { nl: 'Wat', en: 'What' }, how: { nl: 'Zo werkt het', en: 'How it works' }, facts: { nl: 'Kerncijfers', en: 'Key numbers' },
  why: { nl: 'Waarom belangrijk', en: 'Why it matters' }, sources: { nl: 'Bronnen', en: 'Sources' }, stepsHere: { nl: 'Stappen in deze animatie', en: 'Steps in this animation' },
  up: { nl: 'Uitzoomen naar', en: 'Zoom out to' }, zoomIn: { nl: 'Inzoomen', en: 'Zoom in' }, next: { nl: 'Volgende stap', en: 'Next step' }, side: { nl: 'Zijsprongen', en: 'Side paths' },
  legend: { nl: 'Legende', en: 'Legend' }, parts: { nl: 'Wat zie je?', en: 'What you see' },
  tabExplain: { nl: 'Uitleg', en: 'Explanation' }, tabFurther: { nl: 'Verder & bronnen', en: 'Further & sources' },
  whatQ: { nl: 'Wat is het?', en: 'What is it?' }, whyQ: { nl: 'Waarom belangrijk?', en: 'Why it matters' },
  whatHint: { nl: 'De volledige beschrijving', en: 'The full description' }, howHint: { nl: 'Stap voor stap, met de vaktermen', en: 'Step by step, with the technical terms' },
  factsHint: { nl: 'Getallen en feiten op een rij', en: 'Numbers and facts at a glance' }, whyHint: { nl: 'Waarom dit ertoe doet', en: 'Why this matters' },
  stepsHint: { nl: 'Klik om naar een stap te springen', en: 'Click to jump to a step' }, simpHint: { nl: 'Waar de tekening afwijkt van de werkelijkheid', en: 'Where the drawing differs from reality' },
  srcHint: { nl: 'Waar de uitleg vandaan komt', en: 'Where the explanation comes from' },
  partsHint: { nl: 'Klik op een onderdeel hieronder, of op een woord in de figuur, voor de uitleg.', en: 'Click a part below, or a word in the figure, for its explanation.' },
  partsHintAll: { nl: 'Elk onderdeel van de figuur met één zin uitleg. Klik op een woord in de figuur om het hier terug te vinden.', en: 'Every part of the figure, explained in one sentence. Click a word in the figure to find it here.' },
  hotShow: { nl: 'Toon wat klikbaar is', en: 'Show what you can click' }, hotHide: { nl: 'Verberg klikbare delen', en: 'Hide clickable parts' },
  hotTip: { nl: 'Licht in de figuur alles op waarop je kunt klikken om in te zoomen of een zijsprong te maken', en: 'Highlights everything in the figure you can click to zoom in or take a side path' },
  partsMore: { nl: 'Toon alle uitleg onder elkaar', en: 'Show all explanations in a list' }, partsLess: { nl: 'Toon compact', en: 'Show compact' },
  simplified: { nl: 'Wat is hier vereenvoudigd?', en: 'What is simplified here?' },
  struct3d: { nl: '3D-structuren (PDB)', en: '3D structures (PDB)' }, mapTitle: { nl: 'Waar ben ik?', en: 'Where am I?' },
  mapSub: { nl: 'Zie waar je zit in het verhaal en spring naar een ander onderwerp.', en: 'See where you are in the story and jump to another topic.' },
  close: { nl: 'Sluiten', en: 'Close' }, noScene: { nl: 'Voor deze knoop is nog geen animatie gebouwd.', en: 'No animation has been built for this node yet.' },
  play: { nl: 'Afspelen (spatie)', en: 'Play (space)' }, pause: { nl: 'Pauze (spatie)', en: 'Pause (space)' }, prevStep: { nl: 'Vorige stap (←)', en: 'Previous step (←)' }, nextStep: { nl: 'Volgende stap (→)', en: 'Next step (→)' }, inShort: { nl: 'In het kort', en: 'In short' },
  repeatOn: { nl: 'Herhalen staat aan: deze stap speelt opnieuw tot je verder klikt (klik om uit te zetten)', en: 'Repeat is on: this step replays until you click on (click to turn off)' },
  repeatOff: { nl: 'Deze stap blijven herhalen in plaats van verder te gaan', en: 'Keep repeating this step instead of moving on' },
  stateAuto: { nl: '▶ speelt · gaat vanzelf verder', en: '▶ playing · continues by itself' }, stateRepeat: { nl: '🔁 herhaalt deze stap', en: '🔁 repeating this step' },
  statePaused: { nl: '⏸ gepauzeerd · ▶ of spatie om verder te kijken', en: '⏸ paused · ▶ or space to continue' },
  speedLbl: { nl: 'Snelheid', en: 'Speed' }, settings: { nl: 'Instellingen', en: 'Settings' }, more: { nl: 'Verdieping', en: 'In depth' },
  pPlay: { nl: 'Vanzelf verder', en: 'Continue by itself' }, pRead: { nl: 'Leestijd na een stap', en: 'Reading time after a step' },
  look3d: { nl: 'Cartoon', en: 'Cartoon' }, look3dSph: { nl: 'Bollen', en: 'Spheres' },
  look3dTip: { nl: 'Vorm van het echte molecuul. Cartoon: de keten als lint, met spiralen voor de helices. Bollen: de bouwstenen als bollen, om vorm en volume van grote complexen te zien. De figuur kiest zelf de vorm die het best past; jouw keuze geldt tot de volgende figuur.', en: 'Shape of the real molecule. Cartoon: the chain as a ribbon, with spirals for the helices. Spheres: the building blocks as balls, to see the shape and bulk of large complexes. The figure picks the shape that fits best; your choice holds until the next figure.' },
  pLevel: { nl: 'Niveau', en: 'Level' }, pCap: { nl: 'Uitleg bij de stap', en: 'Step explanation' }, pLabels: { nl: 'Labels in de figuur', en: 'Labels in the figure' },
  pReset: { nl: 'Uitlegvenster terug op zijn plaats', en: 'Put the explanation window back' },
  pKeys: { nl: 'Sneltoetsen: spatie ▶/⏸ · ← → stap · Esc uitzoomen · / zoeken · M kaart · C uitleg in-/uitklappen', en: 'Shortcuts: space ▶/⏸ · ← → step · Esc zoom out · / search · M map · C fold explanation' },
  pSaved: { nl: 'Je keuzes blijven bewaard op dit toestel tot je ze verandert.', en: 'Your choices are kept on this device until you change them.' },
  playAll: { nl: 'het hele verhaal door', en: 'through the whole story' }, playChapter: { nl: 'tot einde hoofdstuk', en: 'to end of chapter' },
  playStep: { nl: 'nee, stap herhalen', en: 'no, repeat the step' },
  readShort: { nl: 'kort', en: 'short' }, readNormal: { nl: 'normaal', en: 'normal' }, readLong: { nl: 'lang', en: 'long' },
  capFloat: { nl: 'zwevend venster', en: 'floating window' }, capDock: { nl: 'onder de figuur', en: 'below the figure' }, capOff: { nl: 'verbergen', en: 'hide' },
  capGrip: { nl: 'uitleg · versleep mij', en: 'explanation · drag me' }, capMin: { nl: 'In- of uitklappen (C)', en: 'Fold or unfold (C)' }, capDockTip: { nl: 'Onder de figuur zetten', en: 'Put below the figure' },
  stateChapter: { nl: '▶ speelt · stopt aan het einde van het hoofdstuk', en: '▶ playing · stops at the end of the chapter' },
  real3d: { nl: 'Bekijk echt in 3D', en: 'View in real 3D' },
  backFig: { nl: 'Terug', en: 'Back' }, backTip: { nl: 'Terug naar de vorige figuur, bij de stap waar je was (Backspace)', en: 'Back to the previous figure, at the step where you were (Backspace)' },
  homeTip: { nl: 'Terug naar het startmenu (kies een ander verhaal of zijpad)', en: 'Back to the main menu (pick another story or side path)' }, upTip: { nl: 'Eén niveau uitzoomen (Esc)', en: 'Zoom out one level (Esc)' },
  /* lay-out "3a": verhaal links (rail), uitleg rechts in tabbladen, speler onderaan */
  story: { nl: 'Verhaal', en: 'Story' }, railOpen: { nl: 'Het hele verhaal tonen: fases, hoofdstukken en stappen', en: 'Show the whole story: phases, chapters and steps' },
  railClose: { nl: 'Verhaal inklappen', en: 'Fold the story away' }, railNav: { nl: 'Verhaal', en: 'Story' },
  sideClose: { nl: 'Uitleg inklappen (de figuur wordt groter)', en: 'Fold the explanation away (the figure gets bigger)' }, sideOpen: { nl: 'Uitleg over het proces tonen', en: 'Show the explanation of the process' },
  about: { nl: 'Over het proces', en: 'About the process' }, aboutS: { nl: 'Over de structuur', en: 'About the structure' }, tabMore: { nl: 'Meer', en: 'More' },
  nextShort: { nl: 'Volgend', en: 'Next' }, stepWord: { nl: 'Stap', en: 'Step' },
  capFold: { nl: 'Uitleg bij de stap inklappen (C)', en: 'Fold the step explanation (C)' }, capUnfold: { nl: 'Uitleg bij de stap tonen (C)', en: 'Show the step explanation (C)' },
  stPlay: { nl: 'speelt', en: 'playing' }, stPause: { nl: 'gepauzeerd', en: 'paused' }, stRepeat: { nl: 'herhaalt', en: 'repeating' }, stChapter: { nl: 'speelt tot einde hoofdstuk', en: 'playing to end of chapter' },
  jumpFrom: { nl: 'Zijsprong vanuit hoofdstuk', en: 'Detour from chapter' },
  sources2: { nl: 'Bronnen', en: 'Sources' },
};
/* korte namen van de fases (kleur per fase in de rail; dezelfde indeling als in de inhoudskaart) */
const PHASE = {
  entry: { nl: 'Binnenkomst', en: 'Entry', c: 'var(--membrane)' }, genome: { nl: 'Genoom', en: 'Genome', c: 'var(--dna)' },
  repl: { nl: 'Replicatie', en: 'Replication', c: 'var(--dna-2)' }, txn: { nl: 'Transcriptie', en: 'Transcription', c: 'var(--prot)' },
  rna: { nl: 'RNA', en: 'RNA', c: 'var(--rna)' }, tl: { nl: 'Translatie', en: 'Translation', c: 'var(--rrna)' },
  prot: { nl: 'Eiwit', en: 'Protein', c: 'var(--chain)' }, bact: { nl: 'Bacterie', en: 'Bacterium', c: 'var(--bact)' },
};
const V = k => L(UI2[k]);

const $ = id => document.getElementById(id);
const stage = $('stage'), labelsEl = $('labels'), side = $('side');
const FULL = [0, 0, 1600, 900];
const q = new URLSearchParams(location.search);

let current = null;            // { id, def, base, steps, offset, total, layer, svg, is3d, api }
let trail = [];                // broodkruimels (scène-id's)
let lastChapter = 0;           // laatst bezochte hoofdstuk
let busy = false, playing = true, speed = 1, showLabels = true, t = 0, endedOnce = false;
/* Stap-voor-stap: elke stap speelt één keer en blijft dan staan op het eindbeeld (goal).
 * De gebruiker gaat zelf verder; 'ff' spoelt eerst zichtbaar (snel, maar zonder sprong) naar een tijdstip. */
let goal = 0, ff = null, held = false, done = false, holdT = 0, endStop = false;
const FF_MS = 650;
/* Na afloop blijft een stap niet stilstaan: na een korte pauze speelt ze opnieuw (zacht overvloeiend),
 * tot de gebruiker zelf verder klikt. Pauze (⏸ / spatie) zet alles stil. */
const LOOP_WAIT = 2600;
/* Automatisch verder (standaard aan): na een stap blijft het eindbeeld een leestijd staan en gaat het dan vanzelf
 * (zacht overvloeiend) naar de volgende stap; aan het einde van een hoofdstuk naar het volgende hoofdstuk van de lijn.
 * Uit: de stap herhaalt zich tot de gebruiker zelf klikt. ⏸ zet altijd alles stil. Keuze wordt onthouden (?auto=0|1). */
const AUTO_KEY = 'dna-app-auto';
/* Instellingen (⚙) blijven bewaard op dit toestel tot de gebruiker ze verandert:
 *   play  'all' (hele verhaal door) | 'chapter' (stopt aan het einde van het hoofdstuk) | 'step' (elke stap herhalen)
 *   read  leestijd-factor na een stap (0,6 / 1 / 1,6) · speed · labels (aan/uit)
 *   cap   uitleg bij de stap: 'float' (zwevend, versleepbaar venster op een leeg stuk van de figuur) | 'dock' (onder de figuur) | 'off'
 *   capPos  zelf versleepte plaats van het venster (fracties van de vrije ruimte), anders kiest de app een lege hoek */
const PREF_KEY = 'dna-app-prefs';
const prefs = (() => { try { const v = JSON.parse(localStorage.getItem(PREF_KEY)); return v && typeof v === 'object' ? v : {}; } catch { return {}; } })();
const savePrefs = () => { try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch {} };
if (!['all', 'chapter', 'step'].includes(prefs.play)) {          // overnemen uit de oudere aan/uit-keuze
  let a = true; try { const v = localStorage.getItem(AUTO_KEY); if (v === '0' || v === '1') a = v === '1'; } catch {}
  prefs.play = a ? 'all' : 'step';
}
{ const u = new URLSearchParams(location.search).get('auto'); if (u === '0' || u === '1') prefs.play = u === '1' ? 'all' : 'step'; }
if (![.6, 1, 1.6].includes(prefs.read)) prefs.read = 1;
/* uitleg bij de stap: standaard onder de figuur (ontwerp 3a). Eén keer omzetten: 'float' was vroeger de standaard, niet zelf gekozen. */
if (prefs.capV !== 2) { if (prefs.cap !== 'off') prefs.cap = 'dock'; prefs.capV = 2; }
if (!['float', 'dock', 'off'].includes(prefs.cap)) prefs.cap = 'dock';
/* in- en uitgeklapt (bewaard): rail (verhaal links, standaard ingeklapt), uitlegpaneel rechts (standaard open), uitleg bij de stap (standaard open) */
if (typeof prefs.rail !== 'boolean') prefs.rail = false;
if (typeof prefs.side !== 'boolean') prefs.side = true;
if (typeof prefs.capFold !== 'boolean') prefs.capFold = false;
savePrefs();
let auto = prefs.play !== 'step';
if ([.5, .75, 1, 1.5, 2].includes(prefs.speed)) speed = prefs.speed;
if (typeof prefs.labels === 'boolean') showLabels = prefs.labels;
const CHAPTER_WAIT = 2500;                        // extra pauze vóór een nieuw hoofdstuk
/* leestijd: genoeg om titel + ondertitel rustig te lezen (≈ 55 ms per teken), 4–12 s, sneller bij hogere snelheid; × leestijd-keuze */
function readMs(i) {
  const st = current?.steps[i]; if (!st) return 5000;
  const n = stepTitle(st).length + stepText(st).length;
  return Math.min(12000, Math.max(4000, 1800 + 55 * n)) * prefs.read / Math.max(.5, speed);
}
let camNow = FULL.slice(), camTarget = FULL.slice(), camSnap = false;

/* ---------- vaste teksten ---------- */
document.querySelectorAll('[data-u]').forEach(e => e.textContent = V(e.dataset.u));
$('bHome').title = V('homeTip'); $('bUp').title = V('upTip'); $('bAtlas').title = V('atlas');
$('look3d').title = V('look3dTip');
$('tPrev').title = V('prevStep'); $('tNext').title = V('nextStep'); $('gearBtn').title = V('settings');
for (const [id, k] of [['railBtn', 'railOpen'], ['railClose', 'railClose'], ['bMap', 'whereAmI'], ['sideClose', 'sideClose'], ['sideTab', 'sideOpen']]) { $(id).title = V(k); $(id).setAttribute('aria-label', V(k)); }
$('rail').setAttribute('aria-label', V('railNav'));
$('langBox').append(langSwitch('btn'));
document.title = 'Dogma';
if (lang === 'en') for (const o of $('speed').options) o.textContent = o.textContent.replace(',', '.');   // 0,5× → 0.5×
$('bAtlas').href = new URL(`../atlas/index.html?lang=${lang}`, import.meta.url).href;   // werkt ook als de pagina elders staat (online)
/* fase 4: echte 3D-structuur over de tekening (app/real3d.js) en de schakelaar mens ⇄ bacterie (app/orgswitch.js) */
/* apart geladen: lukt het 3D-paneel niet (bv. een half bijgewerkt bestand in de browsercache), dan werkt de rest van de app gewoon */
let real3d = { sync() {}, close() {}, isOpen: () => false };
import('./real3d.js').then(m => {
  real3d = m.createReal3D({ stage, button: $('bReal3d'), pause: () => { const was = playing; setPlaying(false); return was; }, resume: () => setPlaying(true) });
  if (current) real3d.sync(current.id, current.is3d);
}).catch(e => console.warn('3D-paneel niet geladen:', e));
function syncOrg() {
  const o = current && orgButton(current.id), b = $('bOrg');
  b.hidden = !o; if (!o) return;
  b.innerHTML = o.html; b.title = o.tip; b.dataset.target = o.target;
}
$('bOrg').onclick = () => { const id = $('bOrg').dataset.target; if (id && hasScene(id)) go(id, null, 'in'); };

/* ---------- scène-definities ---------- */
function resolve(id) {
  const def = SCENES[id];
  if (!def) return null;
  /* Overzichtsscène (bv. de cel): één volledig beeld met een korte uitleg, geen verhaal met inzoomen.
   * def.overview = { step: k, text: {nl,en}, title?, cam?, dur? } → toont het eindbeeld van stap k van de scène. */
  if (def.overview) {
    const ov = def.overview, st = def.steps[ov.step ?? 0];
    const before = def.steps.slice(0, ov.step ?? 0).reduce((a, x) => a + x.dur, 0);
    return { def, base: def, offset: 0, ov: { ...ov, t0: before + st.dur * .999 },
      steps: [{ dur: ov.dur ?? 9000, cam: ov.cam ?? st.cam ?? FULL, title: ov.title ?? st.title, text: ov.text }] };
  }
  if (!def.alias) return { def, base: def, steps: byLevel(id, mark(def.steps, 0, 0)), offset: 0 };
  const base = SCENES[def.alias];
  const from = def.from ?? 0, to = def.to ?? base.steps.length - 1;
  const offset = base.steps.slice(0, from).reduce((s, x) => s + x.dur, 0);
  const steps = base.steps.slice(from, to + 1).map((s, i) => ({ ...s, ...(def.steps?.[i] ?? {}) }));
  return { def, base, steps: byLevel(id, mark(steps, from, offset)), offset, from };
}
/* Elke stap onthoudt waar ze in de volledige scène staat (_i = index in deze knoop, _o = stapnummer in de scène,
 * _t0 = begintijd in de scène), zodat de engine op een lager niveau stappen kan overslaan zonder de tijd van de scène te verschuiven. */
function mark(steps, from, offset) {
  let acc = offset;
  return steps.map((s, i) => { const r = { ...s, _i: i, _o: from + i, _t0: acc }; acc += s.dur; return r; });
}
/* niveau (shared/level.js): hobbyist en secundair zien enkel de kernstappen (STEP_LEVEL cijfer 1), hoger onderwijs alles */
function byLevel(id, steps) {
  const code = STEP_LEVEL[id];
  if (rank >= 3 || !code || code.length !== steps.length) return steps;
  const keep = steps.filter((s, i) => code[i] === '1');
  return keep.length ? keep : steps;
}
/* eenvoudige teksten per niveau (shared/simple/*.js): titel, uitleg en korte naam van een kernstap, en "In het kort" */
const simpleOf = id => (rank < 3 ? SIMPLE[id]?.[level] : null) ?? null;
const simpleStep = st => (rank >= 3 ? PRO_STEPS[current?.id]?.[st?._i ?? 0] : simpleOf(current?.id)?.steps?.[st?._i ?? 0]) ?? null;   // hoger: vaktaal-versie van de stap
const stepTitle = st => L(simpleStep(st)?.title ?? st?.title) ?? '';
function stepTag(st, i) {
  const tg = simpleStep(st)?.tag ?? STEP_TAGS[current.id]?.[st._i ?? i];
  return tg ? (lang === 'en' ? tg[1] : tg[0]) : '';
}
/* uitleg bij een stap: eenvoudige tekst van het niveau; ontbreekt die, dan krijgt de hobbyist de eerste zin zonder haakjes */
function stepText(st) {
  const sx = simpleStep(st)?.text; if (sx) return L(sx);
  const x = L(st?.text) ?? '';
  if (level !== 'hobby') return x;
  const first = x.split(/(?<!\b(?:bv|vb|ca|nl|enz|o\.a|e\.g|i\.e|vs|resp|St))\.\s+(?=[A-ZÀ-Ý‘“'"(])/)[0];
  const out = first.replace(/\s*\([^()]*\)/g, '').replace(/\s+([,.;:!?])/g, '$1').trim();
  return /[.!?…→]$/.test(out) ? out : out + '.';
}
/* een stap van de volledige knoop (bv. uit de zoekfunctie) → de dichtstbijzijnde getoonde stap op dit niveau */
const shownIndex = i => { let k = 0; current.steps.forEach((s, j) => { if ((s._i ?? j) <= i) k = j; }); return k; };
const hasScene = id => !!SCENES[id];
/* bezoekersteller (shared/teller.js): elke geopende animatie, met de Nederlandse titel zodat NL en EN samen tellen */
const telScene = id => tel('/animatie/' + id, SCENES[id]?.title?.nl ?? SCENES[id]?.title ?? id);
/* overgangszin naar het volgende hoofdstuk; op niveau hoger de vaktaalversie (shared/pro/misc.js) */
/* titel van een scène; op niveau hoger de vaktaalversie (shared/pro/, meta.title) */
const sceneTitle = id => (rank >= 3 && PRO_META[id]?.title) || SCENES[id]?.title;
const bridgeOf = b => (rank >= 3 && b && PRO_BRIDGE[b.nl]) || b;

/* hobbyist: teksten IN de figuur (SVG-tekst, 3D-labels) vervangen door eenvoudige woorden (shared/simple/labels-*.js; '' = verbergen).
 * Eerst een vervanging voor deze animatie ('id|tekst', labels-fix.js), anders de algemene. Scènes schrijven hun tekst vaak opnieuw in
 * update(): een MutationObserver vervangt elke nieuwe of gewijzigde tekst meteen. Daarna: een langer woord in een pil wordt kleiner gezet
 * tot het past, en een pil waarvan alle tekst verborgen is verdwijnt mee (geen lege vakjes). */
/* hoger onderwijs: dezelfde vervanging, maar naar vaktaal (shared/pro/) */
/* secundair: enkel ruis weg of korter, per animatie (shared/simple/labels-sec.js) */
const LMAP = level === 'hobby' ? LABELS[lang] ?? null : level === 'secundair' ? SEC_LABELS[lang] ?? null : rank >= 3 && Object.keys(PRO_LABELS[lang] ?? {}).length ? PRO_LABELS[lang] : null;
const LPAT = rank >= 3 ? PRO_PATTERNS[lang] ?? [] : [];
/* geen exacte sleutel: op hoger nog de patronen voor labels met een getal (shared/pro/live.js) */
const patLabel = (k, id) => { for (const [pid, re, out] of LPAT) if (pid === id && re.test(k)) return k.replace(re, out); };
const pickLabel = (k, map, id) => { const sk = id + '|' + k; return sk in map ? map[sk] : k in map ? map[k] : map === LMAP && LPAT.length ? patLabel(k, id) : undefined; };
const easyLabel = s => { if (!LMAP || !s) return s; const v = pickLabel(s.replace(/\s+/g, ' ').trim(), LMAP, current?.id ?? ''); return v === undefined ? s : v; };
/* voor 3D-labels die in het beeld zelf getekend worden (geen tekst in de pagina): de scène vraagt de eenvoudige tekst op */
const easyFor = (s, id) => { if (!LMAP || typeof s !== 'string' || !s) return s; const v = pickLabel(s.replace(/\s+/g, ' ').trim(), LMAP, id); return v === undefined ? s : v; };
const fitQ = new Set(); let fitH = 0;
function easyText(n, map = LMAP, id = current?.id ?? '') {
  if (n.__lab === n.nodeValue) return;                      // al vervangen (of niets te doen)
  const v = n.nodeValue, k = v.replace(/\s+/g, ' ').trim(), r = k ? pickLabel(k, map, id) : undefined;
  if (r !== undefined) {
    n.nodeValue = v.replace(k === v.trim() ? v.trim() : v, r);
    const t = n.parentNode?.closest?.('text'); if (t) { fitQ.add(t); fitH ||= requestAnimationFrame(fitAll); }
    const p = n.parentNode; if (r === '' && p?.tagName === 'DIV' && p.parentNode?.closest?.('.lab3d')) p.style.display = 'none';   // leeg 3D-naamkaartje: weg
  }
  n.__lab = n.nodeValue;
}
function fitAll() { fitH = 0; for (const t of fitQ) { try { fitPill(t); } catch {} } fitQ.clear(); }
function fitPill(t) {
  const g = t.parentNode;
  if (!t.isConnected || g?.tagName !== 'g' || g.children.length > 4) return;
  const kids = [...g.children], box = kids.find(e => e.tagName === 'rect' || e.tagName === 'ellipse');
  if (!box) return;
  const empty = kids.filter(e => e.tagName === 'text').every(e => !e.textContent.trim());
  g.style.display = empty ? 'none' : '';                    // pil zonder tekst: weg
  if (empty) return;
  const bw = box.tagName === 'rect' ? +box.getAttribute('width') : 2 * +box.getAttribute('rx'), w = t.getComputedTextLength();
  if (!(bw > 0) || w <= bw - 6) return;
  const tb = t.getBBox(), bb = box.getBBox();               // enkel echte pillen: de tekst staat midden in het vak (niet ernaast)
  if (bb.height > 60 || Math.abs(tb.y + tb.height / 2 - (bb.y + bb.height / 2)) > bb.height / 2) return;
  if (tb.x > bb.x + bb.width / 2 || tb.x + tb.width < bb.x + bb.width / 2) return;   // tekst naast een streepje (lijst) is geen pil
  const fs = parseFloat(t.getAttribute('font-size')) || 12;
  t.setAttribute('font-size', (fs * Math.max(.55, (bw - 8) / w)).toFixed(1));
}
function easyTree(root, id) {
  if (root.nodeType === 3) { if (!root.parentNode?.closest?.('style,script')) easyText(root, LMAP, id); return; }
  if (root.nodeType !== 1 || root.closest?.('style,script')) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) if (!n.parentNode.closest('style,script')) easyText(n, LMAP, id);
  const lab = e => { const v = pickLabel(e.dataset.label.replace(/\s+/g, ' ').trim(), LMAP, id); if (v !== undefined) e.dataset.label = v; };
  if (root.dataset?.label) lab(root);
  root.querySelectorAll?.('[data-label]').forEach(lab);
}
function easyWatch(layer, id) {
  if (!LMAP) return;
  easyTree(layer, id);
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') easyText(m.target, LMAP, id); else m.addedNodes.forEach(n => easyTree(n, id)); } })
    .observe(layer, { subtree: true, childList: true, characterData: true });
}
/* hobbyist: ook de legende in het zijpaneel in eenvoudige woorden */
if (LMAP) new MutationObserver(() => side.querySelectorAll('.legend span').forEach(sp => sp.childNodes.forEach(n => { if (n.nodeType === 3) easyText(n, level === 'hobby' ? LEGEND[lang] ?? LMAP : LMAP); })))
  .observe(side, { subtree: true, childList: true });

function build(id) {
  const r = resolve(id);
  const layer = document.createElement('div'); layer.className = 'layer';
  const is3d = r.base.kind === '3d';
  layer.innerHTML = is3d ? r.base.html() : r.base.svg();
  easyWatch(layer, id);
  stage.insertBefore(layer, labelsEl);
  const svg = is3d ? null : layer.querySelector('svg');
  const root = is3d ? layer : svg;
  if (svg) svg.setAttribute('viewBox', FULL.join(' '));
  root.querySelectorAll('[data-node]').forEach(el => {
    linkUp(el, id);
    el.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); activate(el); });
    el.addEventListener('mouseenter', () => hoverNode(el.dataset.node, true));
    el.addEventListener('mouseleave', () => hoverNode(el.dataset.node, false));
  });
  let api = null;
  try { api = r.base.init?.(is3d ? layer : svg, { lang, L, node: id, level, easy: s => easyFor(s, id) }) ?? null; } catch (e) { console.error(e); }
  const total = r.steps.reduce((s, x) => s + x.dur, 0);
  return { id, ...r, total, layer, svg, root, is3d, api };
}

/* korte melding onderaan (bv. als een scène niet laadt) */
function toast(msg) {
  let el = $('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; document.body.append(el); }
  el.textContent = msg; el.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('show'), 5000);
}

/* ---------- klok ---------- */
function stepInfo(tt) {
  let acc = 0;
  for (let i = 0; i < current.steps.length; i++) {
    const d = current.steps[i].dur;
    if (tt < acc + d || i === current.steps.length - 1) return { step: i, p: Math.min(1, Math.max(0, (tt - acc) / d)), start: acc };
    acc += d;
  }
}
const stepStart = i => current.steps.slice(0, i).reduce((s, x) => s + x.dur, 0);

// test-hulp: ?rafpoly vervangt requestAnimationFrame door een timer (headless Chrome rendert anders geen frames)
if (q.has('rafpoly')) window.requestAnimationFrame = cb => setTimeout(() => cb(performance.now()), 16);
let lastFrame = performance.now(), lastStep = -1;
/* Zuinig tekenen: hoogstens ~60 beelden/s (ook op 120/144 Hz-schermen), en alleen opnieuw tekenen wat veranderd is.
 * Staat het beeld stil (pauze of wachten op het eindbeeld), dan kost een frame bijna niets. */
const MIN_FRAME = 1000 / 62;
let lastScene = null, lastVB = '', lastLabelsAt = 0, labelsDirty = true;
function frame(now) {
  requestAnimationFrame(frame);
  if (now - lastFrame < MIN_FRAME - 1) return;
  const dt = Math.min(60, now - lastFrame); lastFrame = now;
  if (current && !busy) {
    if (playing) {
      if (ff) {                                   // zichtbaar vooruit/terug spoelen
        const d = ff.to - t, stepT = Math.sign(d) * Math.min(Math.abs(d), ff.rate * dt);
        t += stepT;
        if (Math.abs(ff.to - t) < 1e-6) { t = ff.to; ff = null; }
      } else if (held) {                          // even op het eindbeeld: daarna verder (auto) of de stap opnieuw
        holdT += dt;
        const si = stepInfo(t);
        if (auto) {
          const last = si.step >= current.steps.length - 1, ci = STORY_IDS.indexOf(current.id);
          const wait = readMs(si.step) + (last ? CHAPTER_WAIT : 0);
          setAutoFill(Math.min(1, holdT / wait), last);
          if (holdT > wait) {
            if (!last) playStep(si.step + 1);
            else if (prefs.play === 'chapter') { setAutoFill(0, true); holdT = 0; endStop = true; setPlaying(false); }   // einde hoofdstuk: hier stoppen (knop "Volgend hoofdstuk" blijft staan; ▶ gaat verder)
            else if (ci >= 0 && ci < STORY.length - 1) { held = false; chapterGo(ci + 1); }
            else { makeGhost(); t = stepStart(si.step) + 1; held = false; }   // einde verhaal of zijpad: rustig herhalen
          }
        } else if (holdT > LOOP_WAIT) { makeGhost(); t = stepStart(si.step) + 1; held = false; }
      } else {
        t = Math.min(goal, t + dt * speed);
        if (t >= goal) hold();
      }
    }
    const si = stepInfo(t);
    if (si.step !== lastStep && lastStep >= 0) makeGhost();      // vorig beeld bewaren om zacht over te vloeien
    const s = current.ov ? { step: current.ov.step ?? 0, p: .999, t: current.ov.t0 + t, total: current.total }   // overzicht: vast eindbeeld, omgeving beweegt mee
      : (() => { const st = current.steps[si.step]; return { step: st._o, p: si.p, t: st._t0 + (t - si.start), total: current.total }; })();
    // update(t, s) is deterministisch: zelfde tijd → zelfde beeld, dus overslaan als er niets veranderd is (3D draait wel altijd)
    const key = `${s.t}|${s.step}|${s.p}`;
    let changed = false;
    if ((current.is3d && playing) || lastScene !== current.api || current.api?.__k !== key) {
      try { current.api?.update?.(s.t, s); } catch (e) { console.error(e); }
      if (current.api) current.api.__k = key;
      lastScene = current.api; changed = true;
    }
    if (si.step !== lastStep) { lastStep = si.step; onStep(si.step); }
    // camera
    if (current.svg) {
      camTarget = current.steps[si.step].cam ?? FULL;
      const k = camSnap ? 1 : 1 - Math.exp(-dt / 550); camSnap = false;
      camNow = camNow.map((v, i) => Math.abs(camTarget[i] - v) < .01 ? camTarget[i] : v + (camTarget[i] - v) * k);
      const vb = camNow.map(n => n.toFixed(2)).join(' ');
      if (vb !== lastVB || current.svg.getAttribute('viewBox') !== vb) { current.svg.setAttribute('viewBox', vb); lastVB = vb; changed = true; }
    }
    if (ghost) { fadeGhost(now); changed = true; }
    updateSegs(si);
    // labels volgen het beeld; bij stilstand enkel af en toe nakijken (bv. na het openklappen van een paneel)
    if ((showLabels || hotOn) && (changed || labelsDirty || now - lastLabelsAt > 300)) { updateLabels(); lastLabelsAt = now; labelsDirty = false; }
  }
}
requestAnimationFrame(frame);

/* Overvloeien tussen stappen: een kopie van het laatste beeld van de vorige stap ligt even over de nieuwe stap en
 * vervaagt. Zo ontstaat er nooit een donker gat of een harde sprong, ook niet als een stap zijn inhoud vernieuwt. */
let ghost = null;
const GHOST_MS = 1100;
function makeGhost() {
  if (!current?.svg) return;
  ghost?.el.remove();
  const el = current.svg.cloneNode(true);
  el.querySelectorAll('[id]').forEach(n => { if (!n.closest('defs')) n.removeAttribute('id'); });
  el.querySelectorAll('[data-node]').forEach(n => n.removeAttribute('data-node'));
  el.classList.add('ghost');
  el.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  current.svg.after(el);
  ghost = { el, t0: performance.now(), owner: current };
}
function fadeGhost(now) {
  if (!ghost) return;
  if (ghost.owner !== current) { ghost.el.remove(); ghost = null; return; }
  const k = Math.min(1, Math.max(0, (now - ghost.t0 - 120) / GHOST_MS));   // heel even vasthouden, dan vervagen
  ghost.el.style.opacity = (1 - k * k * (3 - 2 * k)).toFixed(3);
  ghost.el.setAttribute('viewBox', camNow.map(n => n.toFixed(2)).join(' '));
  if (k >= 1) { ghost.el.remove(); ghost = null; }
}

function onStep(i) {
  const st = current.steps[i], n = current.steps.length;
  $('capTitle').textContent = stepTitle(st);
  $('capText').innerHTML = colourWords(esc(stepText(st)));
  $('capNum').textContent = `${i + 1}/${n}`;
  $('stepNo').innerHTML = `${i + 1}/${n} · <b>${esc(stepTag(st, i) || stepTitle(st))}</b>`;
  $('stepNo').title = `${V('stepWord')} ${i + 1}/${n}: ${stepTitle(st)}`;
  side.querySelectorAll('.stepsList li').forEach((li, k) => li.classList.toggle('cur', k === i));
  $('railList').querySelectorAll('.rst').forEach((b, k) => { b.classList.toggle('cur', k === i); b.classList.toggle('done', k < i); });
  syncPlayBtn();
  // zwevend uitlegvenster: kort na het begin van de stap de rustigste hoek kiezen (en bij de grootte van de nieuwe tekst)
  capPlace(); clearTimeout(onStep.h); onStep.h = setTimeout(() => capAuto(), 900);
}
/* Geen extra verhaalregels in het uitlegvenster: waar we in de cel zijn staat in de verhaalbalk links,
 * en hoe het verdergaat staat in de knop "Volgend: …" rechts in de speler. */
function setPlaying(v) {
  playing = v; syncPlayBtn();
  if (current?.svg) current.svg[v ? 'unpauseAnimations' : 'pauseAnimations']();
}
const stepEnd = i => stepStart(i + 1) - 1;       // net vóór het begin van de volgende stap
const isLast = () => stepInfo(t).step >= current.steps.length - 1;
/* Bediening als videospeler: ▶ speelt (en gaat na een leespauze vanzelf naar de volgende stap), ⏸ zet alles meteen stil.
 * 🔁 (aan/uit) = de huidige stap blijven herhalen in plaats van verder te gaan. */
function syncPlayBtn() {
  $('tPlay').textContent = playing ? '⏸' : '▶'; $('tPlay').title = V(playing ? 'pause' : 'play');
  $('tPlay').setAttribute('aria-label', $('tPlay').title);
  $('tRepeat').setAttribute('aria-pressed', String(!auto)); $('tRepeat').title = V(auto ? 'repeatOff' : 'repeatOn'); $('tRepeat').setAttribute('aria-label', $('tRepeat').title);
  $('playState').textContent = V(!playing ? 'statePaused' : !auto ? 'stateRepeat' : prefs.play === 'chapter' ? 'stateChapter' : 'stateAuto');
  if (current) {                                   // bovenregel van de uitleg: STAP 5/9 · SPEELT
    const i = stepInfo(t).step;
    $('capMeta').textContent = `${V('stepWord')} ${i + 1}/${current.steps.length} · ${V(!playing ? 'stPause' : !auto ? 'stRepeat' : prefs.play === 'chapter' ? 'stChapter' : 'stPlay')}`;
    $('capMeta').title = $('playState').textContent;
  }
  if ($('pPlay').value !== prefs.play) $('pPlay').value = prefs.play;
  const last = !!current && isLast();
  $('tNext').disabled = last;
  $('tPrev').disabled = !!current && stepInfo(t).step === 0;
  $('tNext').classList.toggle('pulse', done && !auto && !last);
}
let autoFill = 0;                                 // leespauze (0–1) van de huidige stap, getoond in haar stuk van de tijdlijn
function setAutoFill(k, last) {
  autoFill = last ? 0 : k;
  const b = $('nextCh').querySelector('button');
  if (b) b.style.setProperty('--fill', ((last ? k : 0) * 100).toFixed(1) + '%');
}
function setAuto(v) {
  auto = v; try { localStorage.setItem(AUTO_KEY, v ? '1' : '0'); } catch {}
  if (!v) setAutoFill(0, false);
  if (held) holdT = 0;
  syncPlayBtn();
}
function hold() {
  held = true; holdT = 0; done = true; syncPlayBtn();
  if (isLast() && !endedOnce) { endedOnce = true; renderNext(); }
}
/* speel stap i vanaf tijdstip 'from' (optioneel eerst zichtbaar spoelen) tot het einde van die stap */
function playStep(i, from = null) {
  if (!current) return;
  i = Math.max(0, Math.min(current.steps.length - 1, i));
  goal = stepEnd(i); held = false; done = false; endStop = false; setAutoFill(0, false);
  if (from !== null && Math.abs(from - t) > 1) ff = { to: from, rate: Math.max(1, Math.abs(from - t) / FF_MS) };
  setPlaying(true);
}
function nextStep() {
  const si = stepInfo(t);
  if (si.step >= current.steps.length - 1) return;
  if (held || t >= stepEnd(si.step) - 2) playStep(si.step + 1);      // op het eindbeeld: gewoon verder
  // midden in een stap (ook tijdens een herhaling): eerst zichtbaar doorspoelen naar het einde, dan de volgende stap
  else { ff = { to: stepEnd(si.step), rate: Math.max(1, (stepEnd(si.step) - t) / FF_MS) }; goal = stepEnd(si.step + 1); held = false; done = false; setPlaying(true); }
}
function prevStep() {
  const si = stepInfo(t);
  const i = si.p > .15 ? si.step : si.step - 1;
  playStep(Math.max(0, i), stepStart(Math.max(0, i)) + 1);
}
function gotoStep(i) { i = Math.max(0, Math.min(current.steps.length - 1, i)); t = stepStart(i) + 1; ff = null; playStep(i); }
$('tPlay').onclick = () => {
  if (!playing && endStop) {                       // gestopt aan het einde van een hoofdstuk: ▶ = verder met het volgende hoofdstuk
    endStop = false; const ci = STORY_IDS.indexOf(current.id);
    if (ci >= 0 && ci < STORY.length - 1) { held = false; setPlaying(true); chapterGo(ci + 1); return; }
  }
  setPlaying(!playing);
};
$('tRepeat').onclick = () => setPlay(auto ? 'step' : (prefs.lastPlay ?? 'all'));
$('tPrev').onclick = prevStep;
$('tNext').onclick = nextStep;

/* ---------- ⚙ instellingen ---------- */
const opts = (sel, list) => { sel.innerHTML = list.map(([v, k]) => `<option value="${v}">${V(k)}</option>`).join(''); };
opts($('pPlay'), [['all', 'playAll'], ['chapter', 'playChapter'], ['step', 'playStep']]);
opts($('pRead'), [['0.6', 'readShort'], ['1', 'readNormal'], ['1.6', 'readLong']]);
opts($('pCap'), [['float', 'capFloat'], ['dock', 'capDock'], ['off', 'capOff']]);
function setPlay(v) {
  prefs.play = v; if (v !== 'step') prefs.lastPlay = v; savePrefs();
  try { localStorage.setItem(AUTO_KEY, v === 'step' ? '0' : '1'); } catch {}
  setAuto(v !== 'step');
}
function syncPrefsUI() {
  $('pPlay').value = prefs.play; $('pRead').value = String(prefs.read); $('pCap').value = prefs.cap;
  $('speed').value = String(speed); $('pLabels').checked = showLabels;
  $('pReset').hidden = prefs.cap !== 'float' || !prefs.capPos;
}
$('pPlay').onchange = e => { setPlay(e.target.value); syncPrefsUI(); };
$('pRead').onchange = e => { prefs.read = +e.target.value; savePrefs(); if (held) holdT = Math.min(holdT, readMs(stepInfo(t).step) * .5); };
$('speed').onchange = e => { speed = +e.target.value; prefs.speed = speed; savePrefs(); };
$('pCap').onchange = e => setCapMode(e.target.value);
$('pLabels').onchange = e => setLabels(e.target.checked);
/* cartoon/bollen (look3d.js): de schakelaar staat er alleen zolang een echt molecuul in 3D te zien is */
const syncLook = () => {
  $('look3d').hidden = !LOOK.live || !LOOK.canSphere;   // bollen enkel bij grote complexen (kit3d spheresFit)
  for (const b of $('look3d').querySelectorAll('[data-look]')) { const on = b.dataset.look === LOOK.mode; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }
};
LOOK.on(syncLook); syncLook();
for (const b of $('look3d').querySelectorAll('[data-look]')) { b.onclick = () => LOOK.pick(b.dataset.look); b.setAttribute('aria-label', V(b.dataset.look === 'cartoon' ? 'look3d' : 'look3dSph')); }
/* niveau: andere stappen en uitleg → de huidige animatie opnieuw openen op het nieuwe niveau */
function reopenAtLevel() {
  const u = new URL(location.href);
  for (const k of ['level', 't', 'step', 'p', 'freeze', 'from']) u.searchParams.delete(k);
  if (current) u.searchParams.set('scene', current.id);
  u.searchParams.set('story', line);
  location.href = u.toString();
}
levelSelect($('pLevel'), { onChange: reopenAtLevel });
$('pReset').onclick = () => { prefs.capPos = null; savePrefs(); capAuto(true); syncPrefsUI(); };
document.addEventListener('click', e => { if (!e.target.closest('#gear')) $('gear').open = false; });
/* stappen als bolletjes in de speler (klikbaar, met de naam als tooltip); het huidige bolletje is breder en vult zich
 * terwijl de stap speelt, een lichtere vulling toont de leespauze voor het vanzelf verder gaat. De namen staan in de rail. */
function drawTicks() {
  const tr = $('track'); tr.innerHTML = ''; segKey = '';
  current.steps.forEach((s, i) => {
    const b = document.createElement('button'); b.className = 'seg';
    b.title = `${i + 1}. ${stepTitle(s)}`; b.setAttribute('aria-label', `${V('step')} ${b.title}`);
    b.innerHTML = '<i><s></s><em></em></i>';
    b.onclick = () => gotoStep(i);
    tr.append(b);
  });
}
let segKey = '';
function updateSegs(si) {
  const sk = `${si.step}|${si.p.toFixed(3)}|${autoFill.toFixed(3)}|${$('track').children.length}`;
  if (sk === segKey) return;
  segKey = sk;
  const segs = $('track').children;
  for (let i = 0; i < segs.length; i++) {
    const b = segs[i], k = i < si.step ? 1 : i > si.step ? 0 : si.p;
    b.classList.toggle('cur', i === si.step); b.classList.toggle('done', i < si.step);
    b.querySelector('em').style.width = (k * 100).toFixed(1) + '%';
    b.querySelector('s').style.width = (i === si.step ? autoFill * 100 : 0).toFixed(1) + '%';
  }
}

/* ---------- labels ---------- */
let labelItems = [];
function hoverNode(node, on) { current?.root.querySelectorAll(`[data-node="${node}"]`).forEach(e => e.classList.toggle('hl', on)); }
function placeLabels() {
  labelsEl.innerHTML = ''; labelItems = [];
  if (!current) return;
  hotEls = [...current.root.querySelectorAll('[data-node]')];
  const seen = new Set();
  for (const el of current.root.querySelectorAll('[data-node]')) {
    const node = el.dataset.node;
    const extra = el.dataset.nolabel !== undefined || (level === 'hobby' && !hobbyLabel(node));   // normaal zonder kaartje
    if (seen.has(node) || (extra && !hotOn)) continue;
    seen.add(node);   // hobbyist: minder labels (zie hobbyLabel); klikken blijft kunnen. "Toon wat klikbaar is" (hotOn) toont ze allemaal
    const anchor = current.root.querySelector(`[data-anchor="${node}"]`) ?? el;
    const href = el.closest('a[href]')?.getAttribute('href');   // doorklikbaar → echte link (rechtsklik → nieuw tabblad)
    const lb = document.createElement(href ? 'a' : 'div');
    if (href) lb.href = href;
    const kind = target(el);
    lb.className = 'lbl' + (kind.type === 'card' ? ' leaf' : '') + (kind.type === 'url' ? ' ext' : '') + (extra ? ' xtra' : '');
    el.style.setProperty('--hc', el.dataset.color ?? '#7cc4ff');
    lb.style.setProperty('--dot', el.dataset.color ?? '#7cc4ff');
    lb.textContent = easyLabel(el.dataset.label ?? (NODES[node] ? title(NODES[node]) : node));
    if (!lb.textContent && hotOn && NODES[node]) { const t = title(NODES[node]); lb.textContent = easyLabel(t) || t; lb.classList.add('xtra'); }
    if (!lb.textContent) continue;                          // hobbyist: verborgen label
    lb.onclick = e => { if (href && modClick(e)) return; e.preventDefault(); activate(el); };
    lb.onmouseenter = () => hoverNode(node, true);
    lb.onmouseleave = () => hoverNode(node, false);
    labelsEl.append(lb);
    labelItems.push({ lb, anchor, el });
  }
  updateLabels();
  $('hotBtn').hidden = !hotEls.length;
}
/* "Toon wat klikbaar is" (knop bovenaan het uitlegpaneel): alles waarop je kunt klikken licht op in zijn eigen kleur en krijgt
 * een kaartje, ook de zijsprongen zonder kaartje (hobbyniveau, data-nolabel). Blijft aan over scènes heen tot je hem uitzet;
 * met de muis over de knop zie je het al even (voorproef). */
let hotOn = false, hotPinned = false;
function setHot(on) {
  if (on === hotOn) return;
  hotOn = on;
  stage.classList.toggle('showhot', on);
  labelsEl.classList.toggle('hide', !showLabels && !on);
  placeLabels();
}
function hotSync() {
  const b = $('hotBtn');
  b.setAttribute('aria-pressed', String(hotPinned));
  b.querySelector('span').textContent = V(hotPinned ? 'hotHide' : 'hotShow');
  b.title = V('hotTip');
}
$('hotBtn').onclick = () => { hotPinned = !hotPinned; setHot(hotPinned); hotSync(); };
$('hotBtn').onmouseenter = () => setHot(true);
$('hotBtn').onmouseleave = () => setHot(hotPinned);
$('hotBtn').onfocus = () => setHot(true);
$('hotBtn').onblur = () => setHot(hotPinned);
/* hobbyist: enkel labels naar hoofdstukken van de hoofdverhalen en naar het volgende hoofdstuk; zijsprongen blijven klikbaar zonder label */
const MAIN_IDS = new Set(MAIN_KEYS.flatMap(k => LINES[k].chapters.map(c => c.id)));
function hobbyLabel(node) {
  const ci = STORY_IDS.indexOf(current.id);
  return MAIN_IDS.has(node) || node === STORY[ci + 1]?.id;
}
function visible(el) {
  for (let e = el; e && e !== current.root && e.getAttribute; e = e.parentNode) { const o = e.getAttribute('opacity'); if (o !== null && +o < .1) return false; }
  return true;
}
let hotEls = [];
function updateHot() {
  // onzichtbare hotspots (opacity < 0,1) niet klikbaar maken
  for (const el of hotEls) { const v = visible(el); if (el.__v !== v) { el.__v = v; el.style.pointerEvents = v ? '' : 'none'; } }
}
/* CSS-zoom op brede schermen (shared/theme.css): getBoundingClientRect/clientX zijn in beeldpixels, style-posities in CSS-pixels */
const zoomF = () => parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
/* woorden in de figuur (zichtbaar, minstens 2 tekens: losse letters van een DNA-ladder tellen niet): daar mag geen kaartje
 * over komen. In stage-CSS-pixels [links, boven, rechts, onder]; hoogstens om de 150 ms opnieuw opgemeten.
 * Opmeten gebeurt NA dit beeld (microtaak): tijdens het afspelen zet de scène haar teksten elk beeld opnieuw en de
 * vervanging per niveau (easyWatch) volgt pas daarna, dus nu meten zou de oude, vaak kortere tekst geven. */
let wordBoxes = [], wordsAt = 0, wordsQ = false;
function measureWords() {
  wordsQ = false; wordsAt = performance.now(); if (!current) return;
  const s = stage.getBoundingClientRect(), z = zoomF(), out = [];
  for (const t of [...current.root.querySelectorAll('text'), ...stage.querySelectorAll('.lab3d > div')]) {
    if (t.textContent.replace(/\s/g, '').length < 2) continue;
    const r = t.getBoundingClientRect(); if (!r.width || !r.height || r.right < s.left || r.left > s.right || r.bottom < s.top || r.top > s.bottom || !visible(t)) continue;
    out.push([(r.left - s.left) / z, (r.top - s.top) / z, (r.right - s.left) / z, (r.bottom - s.top) / z]);
  }
  wordBoxes = out; labelsDirty = true;
}
function figWords() {
  if (!wordsQ && performance.now() - wordsAt >= 150) { wordsQ = true; queueMicrotask(measureWords); }
  return wordBoxes;
}
const overlap = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
function updateLabels() {
  updateHot();
  if (!current) return;
  const s = stage.getBoundingClientRect(), z = zoomF(), W = s.width / z, H = s.height / z, M = 6, G = 6;
  /* naamkaartjes schalen mee met de camera: zoomt de stap in, dan worden ze groter, bij uitzoomen weer kleiner (zoals de
   * 3D-labels). Zachter dan de figuur zelf (vierkantswortel) en begrensd, zodat ze leesbaar blijven en niet alles bedekken. */
  const ks = current.svg ? Math.max(.7, Math.min(1.35, Math.sqrt(FULL[2] / camNow[2]))) : 1;
  const words = figWords(), placed = [];
  const top = s.top + 40 * z, bot = s.bottom - 120 * z;   // boven: knoppenrij; onder: de uitleg bij de stap
  const B = (bot - s.top) / z;
  const inView = r => !(r.width === 0 && r.height === 0 || r.right < s.left || r.left > s.right || r.bottom < top || r.top > bot);
  for (const { lb, anchor, el } of labelItems) {
    let r = anchor.getBoundingClientRect(), ok = inView(r) && visible(anchor);
    /* vast ankerpunt buiten beeld (bv. onderkant van het celmembraan achter de uitleg), maar het onderdeel zelf is wel te
     * zien: dan het zichtbare deel van het onderdeel als anker, zodat het kaartje elders langs het onderdeel komt */
    if (!ok && anchor !== el && visible(el)) {
      const e = el.getBoundingClientRect();
      if (inView(e)) { r = { left: Math.max(e.left, s.left), right: Math.min(e.right, s.right), top: Math.max(e.top, top), bottom: Math.min(e.bottom, bot) }; ok = true; }
    }
    const off = !ok;
    lb.style.display = off ? 'none' : '';
    if (off) continue;
    if (lb.__k !== ks) { lb.__k = ks; lb.style.transformOrigin = '50% 50%'; lb.style.transform = 'translate(-50%, -50%)' + (ks !== 1 ? ` scale(${ks.toFixed(3)})` : ''); }
    const w0 = lb.__w || (lb.__w = lb.offsetWidth), h0 = lb.__h || (lb.__h = lb.offsetHeight), w = w0 * ks, h = h0 * ks;   // maat één keer meten (tekst verandert niet)
    /* kandidaat-plekken, allemaal vlak tegen het onderdeel: eerst de gewone plek (erboven, of eronder bij data-pos="below"),
     * dan wat opzij geschoven, de andere kant, links en rechts ernaast, en pas daarna een of twee rijen verder van het
     * onderdeel af (drukke plekken). Het eerste plekje zonder woord of ander kaartje wint;
     * een vrij plekje van het vorige beeld blijft staan (geen gespring tijdens het afspelen). */
    const x0 = (r.left - s.left) / z, x1 = (r.right - s.left) / z, y0 = (r.top - s.top) / z, y1 = (r.bottom - s.top) / z, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const up = y0 - G - h / 2, down = y1 + G + h / 2, dxs = [0, -.55 * w, .55 * w, -w, w];
    const rows = anchor.dataset.pos === 'below' ? [down, up] : [up, down];
    const out = (y, k) => y + (y < cy ? -1 : 1) * (h + 4) * k;   // k rijen verder van het onderdeel af
    const sx = [x0 - G - w / 2, x1 + G + w / 2], sy = [cy, cy - h - 4, cy + h + 4];
    const cands = [...dxs.map(d => [cx + d, rows[0]]), ...dxs.map(d => [cx + d, rows[1]]), ...sy.flatMap(y => sx.map(x => [x, y])),
      ...[1, 2].flatMap(k => [...dxs.map(d => [cx + d, out(rows[0], k)]), ...dxs.map(d => [cx + d, out(rows[1], k)])])]
      .map(([x, y]) => [Math.max(w / 2 + M, Math.min(W - w / 2 - M, x)), Math.max(h / 2 + M, Math.min(H - h / 2 - M, y))]);
    const cost = ([x, y]) => { const b = [x - w / 2 - 2, y - h / 2 - 2, x + w / 2 + 2, y + h / 2 + 2];   /* 2 px lucht rond het kaartje */ let c = 3 * w * Math.max(0, b[3] - B); for (const o of words) c += overlap(b, o); for (const o of placed) c += 3 * overlap(b, o); return c; };   // B: niet achter de uitleg onderaan
    let best = lb.__ci != null && lb.__ci < cands.length && cost(cands[lb.__ci]) === 0 ? lb.__ci : -1;
    if (best < 0) { let bc = Infinity; for (let i = 0; i < cands.length; i++) { const c = cost(cands[i]); if (c < bc) { bc = c; best = i; if (!c) break; } } }
    lb.__ci = best;
    const [x, y] = cands[best];
    placed.push([x - w / 2, y - h / 2, x + w / 2, y + h / 2]);
    lb.style.left = x + 'px';
    lb.style.top = y + 'px';
  }
}
/* ---------- in- en uitklappen (bewaard in prefs): rail links, uitlegpaneel rechts, uitleg bij de stap ---------- */
const narrow = () => matchMedia('(max-width: 1000px)').matches;
const appEl = $('app');
function setSide(on) {
  prefs.side = on; savePrefs();
  appEl.classList.toggle('noside', !on);
  $('sideTab').setAttribute('aria-expanded', String(on)); $('sideClose').setAttribute('aria-expanded', String(on));
}
$('sideClose').onclick = () => setSide(false);
$('sideTab').onclick = () => { setSide(true); $('sideClose').focus({ preventScroll: true }); };
/* klik op een onderdeel dat deze scène zelf is: toon de uitleg erover (paneel open, eerste tabblad, even oplichten) */
function showSelf() {
  setSide(true); selectTab('kort'); side.scrollTop = 0;
  side.classList.remove('flash'); void side.offsetWidth; side.classList.add('flash');
}
function setRail(on) {
  prefs.rail = on; savePrefs();
  $('rail').classList.toggle('open', on);
  $('railBtn').setAttribute('aria-expanded', String(on));
  if (on) requestAnimationFrame(() => $('railList').querySelector('.rch.cur, .rch.from')?.scrollIntoView({ block: 'nearest' }));
}
$('railBtn').onclick = () => setRail(true);
$('railClose').onclick = () => setRail(false);
setSide(prefs.side); setRail(prefs.rail);
/* uitleg bij de stap in- of uitklappen (▾ / C); onder de figuur wordt ze dan een klein pilletje, zwevend enkel de titel */
function setCapFold(v) {
  prefs.capFold = v; savePrefs();
  $('caption').classList.toggle('folded', v);
  const k = v ? 'capUnfold' : 'capFold';
  $('capFold').textContent = v ? '▴' : '▾'; $('capFold').title = V(k); $('capFold').setAttribute('aria-label', V(k)); $('capFold').setAttribute('aria-expanded', String(!v));
  labelsDirty = true; capAuto();
}
function toggleCap() { setCapFold(!prefs.capFold); }
$('capFold').onclick = e => { e.stopPropagation(); toggleCap(); };
$('caption').addEventListener('click', e => { if (prefs.capFold && !floating() && !e.target.closest('button')) toggleCap(); });   // pilletje: klik = weer openklappen
/* de figuur verandert van grootte (paneel of rail in-/uitgeklapt, uitleg ingeklapt): labels en zwevend venster opnieuw plaatsen */
/* contextknoppen (echt 3D, mens ⇄ bacterie) zichtbaar: in de bovenbalk wat woorden weglaten zodat alles op één rij past */
for (const b of [$('bReal3d'), $('bOrg')]) new MutationObserver(() => appEl.classList.toggle('r3', !$('bReal3d').hidden || !$('bOrg').hidden)).observe(b, { attributes: true, attributeFilter: ['hidden'] });
new ResizeObserver(() => { labelsDirty = true; requestAnimationFrame(() => { placeLabels(); capPlace(); }); }).observe(stage);
function setLabels(v) {
  showLabels = v; prefs.labels = v; savePrefs();
  labelsEl.classList.toggle('hide', !v && !hotOn); stage.classList.toggle('nolab', !v); $('pLabels').checked = v;
  if (v) labelsDirty = true;
}
// labels aan/uit enkel via de instellingen (⚙ → "Labels in de figuur"); geen aparte knop bovenaan
labelsEl.classList.toggle('hide', !showLabels); stage.classList.toggle('nolab', !showLabels); $('pLabels').checked = showLabels;

/* ---------- uitleg bij de stap: onder de figuur (standaard) of als zwevend venster (versleepbaar) ----------
 * Zwevend: het venster ligt op de figuur, in de hoek waar op dat moment het minst te zien is (gemeten met
 * elementsFromPoint op een raster punten; grote achtergrondvlakken en het 3D-canvas tellen niet als inhoud).
 * Heeft de gebruiker het zelf versleept, dan blijft het daar (bewaard), tot "terug op zijn plaats". */
const cap = $('caption'), dockEl = document.querySelector('.dock');
$('capGripTxt').textContent = V('capGrip');
$('capMin').title = V('capMin'); $('capMin').setAttribute('aria-label', V('capMin'));
$('capDock').title = V('capDockTip'); $('capDock').setAttribute('aria-label', V('capDockTip'));
$('capMin').onclick = e => { e.stopPropagation(); toggleCap(); };
$('capDock').onclick = e => { e.stopPropagation(); setCapMode('dock'); };
const floating = () => prefs.cap === 'float' && !narrow();
function setCapMode(m) {
  prefs.cap = m; savePrefs(); applyCapMode(); syncPrefsUI();
}
function applyCapMode() {
  const fl = floating();
  if (fl && cap.parentNode !== stage) stage.append(cap);
  if (!fl && cap.nextElementSibling !== dockEl) dockEl.before(cap);   // onder de figuur, boven de speler
  cap.classList.toggle('float', fl);
  cap.hidden = prefs.cap === 'off';
  if (!fl) { cap.style.left = cap.style.top = ''; }
  labelsDirty = true;
  requestAnimationFrame(() => { placeLabels(); capPlace(); });
}
const CAP_M = 12;                                  // marge tot de rand van de figuur
function capBounds() {
  const W = stage.clientWidth, H = stage.clientHeight, w = cap.offsetWidth, h = cap.offsetHeight;
  return { W, H, w, h, maxX: Math.max(CAP_M, W - w - CAP_M), maxY: Math.max(CAP_M, H - h - CAP_M) };
}
function capMove(x, y, anim) {
  const b = capBounds();
  cap.classList.toggle('anim', !!anim);
  cap.style.left = Math.min(b.maxX, Math.max(CAP_M, x)).toFixed(0) + 'px';
  cap.style.top = Math.min(b.maxY, Math.max(CAP_M, y)).toFixed(0) + 'px';
}
let capCorner = null;
function capPlace() {
  if (!floating() || cap.hidden) return;
  const b = capBounds();
  if (prefs.capPos) return capMove(CAP_M + prefs.capPos.x * (b.maxX - CAP_M), CAP_M + prefs.capPos.y * (b.maxY - CAP_M), false);
  capMove(...capPos(capCorner ?? 'bl', b), false);
}
/* plaatsen voor het venster: 1e letter t/m/b (boven/midden/onder), 2e l/c/r (links/midden/rechts) */
const CAP_KEYS = ['bl', 'br', 'tr', 'tl', 'ml', 'mr', 'bc', 'tc'];
function capPos(k, b = capBounds()) {
  const top = 54;                                     // bovenaan iets lager: daar staan vaak knoppen van de scène
  const x = k[1] === 'l' ? CAP_M : k[1] === 'r' ? b.maxX : (CAP_M + b.maxX) / 2;
  const y = k[0] === 't' ? top : k[0] === 'b' ? b.maxY : (top + b.maxY) / 2;
  return [x, y];
}
/* hoeveel figuurtekst (scènetekst, labels, 3D-naamkaartjes) zou het venster op (x, y) bedekken? Telt elke tekst die
 * voor meer dan 15 % onder het venster valt; zichtbaarheid = niet verborgen en niet (bijna) doorzichtig. */
function textCover(x, y, w, h) {
  if (!current) return 0;
  const z = zoomF(), sr = stage.getBoundingClientRect(), L0 = sr.left + x * z, T0 = sr.top + y * z, R0 = L0 + w * z, B0 = T0 + h * z;
  const vis = el => { for (let e = el; e && e !== stage; e = e.parentElement) {
    const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .15) return false;
    const o = e.getAttribute?.('opacity'); if (o !== null && o !== undefined && +o < .15) return false; } return true; };
  let n = 0;
  for (const el of stage.querySelectorAll('svg text, .lbl, .lab3d > div')) {
    if (cap.contains(el)) continue;
    const r = el.getBoundingClientRect(); if (r.width < 3 || r.height < 3) continue;
    const ix = Math.min(R0, r.right) - Math.max(L0, r.left), iy = Math.min(B0, r.bottom) - Math.max(T0, r.top);
    if (ix <= 0 || iy <= 0 || ix * iy < .15 * r.width * r.height) continue;
    if (vis(el)) n++;
  }
  return n;
}
/* hoe "vol" is een rechthoek van de figuur (in stage-coördinaten)? */
function busyness(x, y, w, h) {
  if (!current) return 0;
  const sr = stage.getBoundingClientRect(), big = sr.width * sr.height * .3;
  let n = 0;
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
    const z = zoomF(), px = sr.left + (x + w * (i + .5) / 5) * z, py = sr.top + (y + h * (j + .5) / 4) * z;
    for (const el of document.elementsFromPoint(px, py)) {
      if (el === cap || cap.contains(el)) continue;
      if (el.classList?.contains('lbl')) { n += 1.5; break; }
      if (!current.layer.contains(el)) continue;
      if (el.tagName === 'svg' || el.tagName === 'CANVAS' || el.classList.contains('layer') || el.classList.contains('v3d')) break;
      const r = el.getBoundingClientRect();
      if (r.width * r.height > big) continue;        // achtergrondvlak (bv. cytoplasma) telt niet
      n += 1; break;
    }
  }
  return n;
}
function capAuto(force, soft) {
  if (!floating() || cap.hidden || prefs.capPos || drag) return;
  const b = capBounds();
  const score = k => { const [x, y] = capPos(k, b); return textCover(x, y, b.w, b.h) * 10 + busyness(x, y, b.w, b.h); };
  const curK = capCorner ?? 'bl';
  if (soft) { const [x, y] = capPos(curK, b); if (!textCover(x, y, b.w, b.h)) return; }   // tussendoor: enkel verhuizen als het venster tekst bedekt
  let best = curK, bestS = Infinity;
  const cur = capCorner ? score(capCorner) : Infinity;
  for (const k of CAP_KEYS) { const s = score(k) + (k[0] === 'm' || k[1] === 'c' ? 1.5 : 0); if (s < bestS) { bestS = s; best = k; } }   // hoeken lichtjes verkozen
  if (!force && capCorner && cur - bestS < 2) best = capCorner;   // pas verhuizen als het elders duidelijk beter is
  capCorner = best; capMove(...capPos(best, b), !force);
}
setInterval(() => { if (!document.hidden) capAuto(false, true); }, 2500);   // tekst die later in de stap verschijnt: alsnog uitwijken
let drag = null;
cap.addEventListener('pointerdown', e => {
  if (!floating() || e.target.closest('button, a') || e.button !== 0) return;
  const r = cap.getBoundingClientRect();
  drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, moved: false };
  cap.setPointerCapture(e.pointerId); cap.classList.add('drag');
});
cap.addEventListener('pointermove', e => {
  if (!drag) return;
  const sr = stage.getBoundingClientRect();
  const z = zoomF(); drag.moved = true; capMove((e.clientX - sr.left - drag.dx) / z, (e.clientY - sr.top - drag.dy) / z, false);
});
const endDrag = () => {
  if (!drag) return;
  cap.classList.remove('drag');
  if (drag.moved) {
    const b = capBounds(), x = parseFloat(cap.style.left), y = parseFloat(cap.style.top);
    prefs.capPos = { x: b.maxX > CAP_M ? (x - CAP_M) / (b.maxX - CAP_M) : 0, y: b.maxY > CAP_M ? (y - CAP_M) / (b.maxY - CAP_M) : 0 };
    savePrefs(); syncPrefsUI();
  }
  drag = null;
};
cap.addEventListener('pointerup', endDrag); cap.addEventListener('pointercancel', endDrag);
addEventListener('resize', () => { applyCapMode(); });
applyCapMode(); syncPrefsUI(); setCapFold(prefs.capFold);

/* ---------- op voorhand laden ----------
 * Kort nadat een scène start, laten de scènes waar je waarschijnlijk naartoe gaat (volgend hoofdstuk, aanklikbare onderdelen)
 * hun zware gegevens al ophalen (bv. 3D-structuren: def.warm()), zodat ze daarna meteen en zonder haperen openen. */
function warmAround() {
  if (!current) return;
  const ids = new Set();
  const ci = STORY_IDS.indexOf(current.id);
  if (ci >= 0 && STORY[ci + 1]) ids.add(STORY[ci + 1].id);
  current.root.querySelectorAll('[data-node]').forEach(el => { if (hasScene(el.dataset.node)) ids.add(el.dataset.node); });
  for (const id of ids) {
    const d = SCENES[id], b = d?.alias ? SCENES[d.alias] : d;
    try { b?.warm?.(); } catch (e) { console.warn('warm', id, e); }
  }
}
let warmH = 0;
const scheduleWarm = () => { clearTimeout(warmH); warmH = setTimeout(() => (window.requestIdleCallback ?? (f => f()))(warmAround), 2000); };

/* ---------- navigatie ---------- */
/* Doorklikbare onderdelen zijn echte links (?scene=…): rechtsklik → "Openen in nieuw tabblad", Ctrl/middelklik werken ook.
 * Een gewone klik blijft de zoomovergang in dit tabblad. */
const sceneHref = id => { const u = new URL(location.pathname, location.href); u.searchParams.set('scene', id); u.searchParams.set('story', lineFor(id)); u.searchParams.set('lang', lang); return u.href; };
function hrefFor(el, from) {
  const tg = target(el);
  if (tg.type === 'scene') return sceneHref(tg.id);
  if (tg.type === 'url') { const u = new URL(tg.href, location.href); u.searchParams.set('lang', lang); u.searchParams.set('from', from); return u.href; }
  return null;
}
NAV.href = id => (hasScene(id) ? sceneHref(id) : null);   // voor de klikbare 3D-naamkaartjes (kit3d.js)
const SVGNS = 'http://www.w3.org/2000/svg';
const modClick = e => e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey;
function linkUp(el, from) {
  if (el.hidden) return;
  const href = hrefFor(el, from); if (!href) return;
  let a = el;
  if (el.localName !== 'a') {
    if (!(el instanceof SVGElement) || el instanceof SVGSVGElement) return;   // HTML-knoppen: de scène maakt zelf een <a> (kit3d .h3)
    a = document.createElementNS(SVGNS, 'a');
    el.replaceWith(a); a.append(el);
  }
  a.setAttribute('href', href);
  // Ctrl/Shift/middelklik: de browser opent de link zelf (nieuw tabblad/venster), de scène doet niets
  a.addEventListener('click', e => { if (modClick(e)) e.stopImmediatePropagation(); else e.preventDefault(); }, true);
}
function target(el) {
  const node = el.dataset.node;
  if (el.dataset.href) return { type: 'url', href: el.dataset.href };
  if (hasScene(node)) return { type: 'scene', id: node };
  return { type: 'card', id: node };
}
function boxOf(el) {
  const bb = el.getBBox ? el.getBBox() : { x: 700, y: 400, width: 200, height: 100 };
  const pad = Math.max(bb.width, bb.height) * .35 + 20;
  let box = [bb.x - pad, bb.y - pad, bb.width + 2 * pad, bb.height + 2 * pad];
  const ar = 16 / 9;
  if (box[2] / box[3] > ar) { const h = box[2] / ar; box[1] -= (h - box[3]) / 2; box[3] = h; }
  else { const w = box[3] * ar; box[0] -= (w - box[2]) / 2; box[2] = w; }
  return box;
}
async function activate(el) {
  if (busy) return;
  const tg = target(el);
  if (tg.type === 'card') return showCard(tg.id);
  const box = current.svg && el.getBBox ? boxOf(el) : null;
  if (tg.type === 'url') {
    const u = new URL(tg.href, location.href); u.searchParams.set('lang', lang); u.searchParams.set('from', current.id);
    await tween(600, k => { current.layer.style.opacity = 1 - k; });
    location.href = u.toString(); return;
  }
  go(tg.id, box, 'in');
}

const easeIO = x => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const tween = (ms, fn) => new Promise(res => {
  const t0 = performance.now();
  const step = now => { const k = Math.min(1, (now - t0) / ms); fn(easeIO(k)); k < 1 ? requestAnimationFrame(step) : res(); };
  requestAnimationFrame(step);
});
const lerpBox = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);

async function go(id, box, dir = 'in', push = true, back = false) {
  if (busy || !hasScene(id)) return id && !hasScene(id) ? showCard(id) : null;
  if (current && id === current.id) return showSelf();
  LOOK.reset();                                   // cartoon/bollen: elke figuur begint weer met haar eigen standaard
  real3d.close();
  busy = true; hideOverlays(); hideNote(); labelsEl.classList.add('hide'); $('nextCh').classList.remove('show'); $('bBack').hidden = true; stage.classList.remove('hasback');
  const old = current;
  let nxt;
  try { nxt = build(id); } catch (e) {
    console.error(e); busy = false; labelsEl.classList.remove('hide'); renderBack();
    toast(L({ nl: 'Deze scène kon niet geladen worden. Probeer opnieuw of kies een andere.', en: 'This scene could not be loaded. Try again or choose another one.' }));
    return;
  }
  if (old && !back) { backStack.push({ id: old.id, step: stepInfo(t).step }); saveBack(); }   // onthouden waar je was (terugknop)
  nxt.layer.style.opacity = 0;
  // de nieuwe scène meteen tekenen (anders is ze tijdens de overgang leeg → zwart beeld)
  const drawFirst = () => { try {
    if (nxt.ov) nxt.api?.update?.(nxt.ov.t0, { step: nxt.ov.step ?? 0, p: .999, t: nxt.ov.t0, total: nxt.total });
    else nxt.api?.update?.(nxt.steps[0]._t0, { step: nxt.steps[0]._o, p: 0, t: nxt.steps[0]._t0, total: nxt.total });
  } catch (e) { console.error(e); } };
  drawFirst();
  const firstCam = nxt.steps[0].cam ?? FULL;
  /* Doorlopende zoom-overgang (≈ 1,7 s):
   *  in : de oude scène zoomt (met gelijkmatige zoomsnelheid) in op het aangeklikte onderdeel; de nieuwe scène groeit
   *       precies uit dat onderdeel tevoorschijn en neemt het beeld over; de oude vervaagt pas daarna (geen donker gat).
   *  out: omgekeerd — de nieuwe (grotere) scène zoomt uit vanaf het onderdeel dat de oude scène voorstelt, en de oude
   *       krimpt terug in dat onderdeel. */
  const W = stage.clientWidth, H = stage.clientHeight;
  const fit = vb => { const sc = Math.min(W / vb[2], H / vb[3]); return { sc, ox: (W - vb[2] * sc) / 2, oy: (H - vb[3] * sc) / 2 }; };
  const rectOf = (bx, vb) => { const f = fit(vb); return [f.ox + (bx[0] - vb[0]) * f.sc, f.oy + (bx[1] - vb[1]) * f.sc, bx[2] * f.sc, bx[3] * f.sc]; };
  const contentRect = vb => { const f = fit(vb); return [f.ox, f.oy, vb[2] * f.sc, vb[3] * f.sc]; };
  const place = (lay, from, to) => {            // laag zo transformeren dat rechthoek 'from' (in beeld) op 'to' komt
    const sc = to[2] / from[2];
    lay.style.transformOrigin = '0 0';
    lay.style.transform = `translate(${(to[0] - from[0] * sc).toFixed(2)}px, ${(to[1] - from[1] * sc).toFixed(2)}px) scale(${sc.toFixed(4)})`;
  };
  /* zoomen met gelijkmatige snelheid: breedte geometrisch, middelpunt mee in verhouding */
  const zoomBox = (a, b, k) => {
    const w = a[2] * Math.pow(b[2] / a[2], k), h = w * a[3] / a[2];
    const u = Math.abs(b[2] - a[2]) < 1e-6 ? k : (a[2] - w) / (a[2] - b[2]);
    const cx = a[0] + a[2] / 2 + (b[0] + b[2] / 2 - a[0] - a[2] / 2) * u, cy = a[1] + a[3] / 2 + (b[1] + b[3] / 2 - a[1] - a[3] / 2) * u;
    return [cx - w / 2, cy - h / 2, w, h];
  };
  const centerBox = (vb, f = .28) => [vb[0] + vb[2] * (1 - f) / 2, vb[1] + vb[3] * (1 - f) / 2, vb[2] * f, vb[3] * f];
  const smooth = (k, a, b) => { const x = Math.min(1, Math.max(0, (k - a) / (b - a))); return x * x * (3 - 2 * x); };
  const oFrom = old ? camNow.slice() : FULL;
  if (nxt.svg) nxt.svg.setAttribute('viewBox', firstCam.join(' '));
  if (dir === 'in') {
    const target = box ?? centerBox(oFrom);
    await tween(1700, k => {
      const vb = zoomBox(oFrom, target, k);
      if (old) {
        if (old.svg) old.svg.setAttribute('viewBox', vb.join(' '));
        else { old.layer.style.transformOrigin = '50% 50%'; old.layer.style.transform = `scale(${(oFrom[2] / vb[2]).toFixed(4)})`; }   // 3D: met CSS inzoomen
        old.layer.style.opacity = (1 - smooth(k, .5, .95)).toFixed(3);
      }
      place(nxt.layer, contentRect(firstCam), rectOf(target, vb));
      nxt.layer.style.opacity = smooth(k, .12, .5).toFixed(3);
    });
  } else {
    const back = old && nxt.svg ? [...nxt.root.querySelectorAll(`[data-node="${old.id}"]`)].find(e => visible(e)) : null;
    const target = back ? boxOf(back) : centerBox(firstCam);
    const oRect = old ? contentRect(oFrom) : null;
    await tween(1700, k => {
      const vb = zoomBox(target, firstCam, k);
      if (nxt.svg) nxt.svg.setAttribute('viewBox', vb.join(' '));
      else { nxt.layer.style.transformOrigin = '50% 50%'; nxt.layer.style.transform = `scale(${(1 + .6 * (1 - k)).toFixed(4)})`; }
      nxt.layer.style.opacity = smooth(k, 0, .35).toFixed(3);
      if (old) {
        place(old.layer, oRect, nxt.svg ? rectOf(target, vb) : zoomBox(oRect, contentRect(centerBox(FULL)), k));
        old.layer.style.opacity = (1 - smooth(k, .45, .9)).toFixed(3);
      }
    });
  }
  if (old) { try { old.api?.destroy?.(); } catch {} old.layer.remove(); }
  nxt.layer.style.transform = ''; nxt.layer.style.transformOrigin = ''; nxt.layer.style.opacity = '';
  current = nxt; camNow = firstCam.slice();
  t = 0; endedOnce = false; lastStep = -1; ff = null; capCorner = null; playStep(0); scheduleWarm();
  const lk = lineFor(id); if (lk !== line) { setLine(lk); lastChapter = 0; }
  /* kruimelpad: een hoofdstuk van de gekozen lijn is altijd een nieuw begin; daaronder komen de zijsprongen */
  if (push) { const i = trail.indexOf(id); trail = STORY_IDS.includes(id) ? [id] : i >= 0 ? trail.slice(0, i + 1) : [...trail, id]; }
  const ci = STORY_IDS.indexOf(id); if (ci >= 0) lastChapter = ci;
  render(); drawTicks();
  busy = false; renderBack();
  labelsEl.classList.toggle('hide', !showLabels && !hotOn);
  requestAnimationFrame(placeLabels);
  history.replaceState(null, '', `?scene=${id}&story=${line}`);
  telScene(id);
  if (dir !== 'out' && !back) { if (ci === 0) showIntro(); else if (ci > 0) showNote(STORY[ci]); }
}

/* ---------- terugknop naast de figuur: terug naar de vorige figuur, bij de stap waar je was ("terugspoelen") ----------
 * Elke sprong naar een andere figuur (doorklikken, uitzoomen, hoofdstuk, zoeken) legt de figuur en stap waar je was op een
 * stapel; ‹ Terug haalt de bovenste er weer af. Bewaard per tabblad, zodat herladen het niet wist. */
let backStack = [];
try { backStack = JSON.parse(sessionStorage.getItem('dogma-back') || '[]').filter(b => b && hasScene(b.id)); } catch {}
function saveBack() { backStack = backStack.slice(-30); try { sessionStorage.setItem('dogma-back', JSON.stringify(backStack)); } catch {} }
function renderBack() {
  const b = backStack[backStack.length - 1], el = $('bBack');
  el.hidden = !b || busy;
  stage.classList.toggle('hasback', !el.hidden);   // 3D-knoppen schuiven onder de Terug-knop (ook zonder :has-ondersteuning)
  if (b) { const nm = NODES[b.id] ? title(NODES[b.id]) : ''; el.querySelector('small').textContent = nm; el.title = `${V('backTip')}${nm ? ` — ${nm}` : ''}`; }
}
async function goBack() {
  if (busy || !backStack.length) return;
  const b = backStack.pop(); saveBack();
  if (current?.id !== b.id) await go(b.id, null, 'out', true, true);
  if (current?.id === b.id) gotoStep(b.step ?? 0);
  renderBack();
}
$('bBack').querySelector('b').textContent = V('backFig');
$('bBack').onclick = goBack;

function parentOf(id) {
  const n = NODES[id]; if (!n) return 'cel';
  const cand = [...n.parents, ...n.prev].filter(hasScene);
  const inTrail = cand.filter(c => trail.includes(c));
  if (inTrail.length) return inTrail.sort((a, b) => trail.indexOf(b) - trail.indexOf(a))[0];
  if (cand.length) return cand[0];
  const ci = STORY_IDS.indexOf(id);
  if (ci > 0) return STORY_IDS[ci - 1];
  return id === 'cel' || id === STORY_IDS[0] ? null : STORY_IDS[lastChapter] ?? 'cel';
}
function zoomOut() { const p = parentOf(current.id); if (p) go(p, null, 'out'); }
$('bUp').onclick = zoomOut;
$('bHome').href = new URL(`../index.html?lang=${lang}`, import.meta.url).href;   // Startmenu = de startpagina (uitzoomen brengt je al terug naar de hele cel)

/* ---------- verhaallijn ---------- */
function chapterGo(i) {
  if (i < 0 || i >= STORY.length) return;
  const id = STORY[i].id, cur = NODES[current.id], nx = NODES[id];
  const dir = (nx?.scale ?? 3) >= (cur?.scale ?? 3) ? 'in' : 'out';
  // staat het volgende hoofdstuk als onderdeel in het huidige beeld (bv. de groeifactor in de cel)? dan daarop inzoomen
  const el = dir === 'in' && current.svg ? [...current.root.querySelectorAll(`[data-node="${id}"]`)].find(e => e.__v !== false && visible(e)) : null;
  go(id, el ? boxOf(el) : null, dir);
}
/* ---------- rail links: het verhaal ----------
 * Ingeklapt: per fase een groepje streepjes in de kleur van die fase (één per hoofdstuk; huidig = breder en geel).
 * Uitgeklapt (☰): de fases met hun hoofdstukken; de fase waarin je zit staat open, met onder het huidige hoofdstuk de stappen. */
function phasesOf() {
  const out = [];
  STORY.forEach((c, i) => {
    const st = NODES[c.id]?.stage ?? 'entry', g = out[out.length - 1];
    if (g && g.stage === st) g.to = i; else out.push({ stage: st, from: i, to: i });
  });
  return out;
}
const phaseCol = st => PHASE[st]?.c ?? 'var(--accent)';
const phaseName = st => LINES[line].phases?.[st] ? L(LINES[line].phases[st]) : PHASE[st] ? L(PHASE[st]) : (stageTitle(STAGES.find(s => s.id === st) ?? { t: st, en: st }));
let railOpenPh = null, railKey = '';
function renderRail() {
  const ci = STORY_IDS.indexOf(current.id), here = ci >= 0 ? ci : lastChapter, ln = LINES[line];
  const groups = phasesOf(), nm = i => title(NODES[STORY[i].id]);
  const key = `${line}|${here}`;
  if (key !== railKey) { railKey = key; railOpenPh = new Set([groups.findIndex(g => here >= g.from && here <= g.to)]); }
  $('railTitle').innerHTML = `${V('story')}<span>${here + 1}/${STORY.length}</span>`;   // zoals in het ontwerp: VERHAAL 11/21 (welk verhaal: kruimelpad bovenaan en tooltip)
  $('railTitle').title = L(ln.title);
  /* waar zijn we nu in de cel? (uit story.js) — de rode draad van het verhaal, ook zichtbaar als de balk ingeklapt is */
  const waarNu = ci >= 0 ? STORY[ci].waar : null;
  $('railWaar').textContent = waarNu ? L(waarNu) : '';
  $('railWaar').hidden = !waarNu;
  /* ingeklapt: streepjes */
  $('railStripes').innerHTML = groups.map(g => STORY.slice(g.from, g.to + 1).map((c, k) => {
    const i = g.from + k, cls = ['rs', k === 0 ? 'ps' : '', i === ci ? 'cur' : ci < 0 && i === lastChapter ? 'from' : i > here ? 'fut' : ''].join(' ');
    return `<button class="${cls}" style="--c:${phaseCol(g.stage)}" data-ci="${i}" title="${V('chapter')} ${i + 1}: ${esc(nm(i))} · ${esc(phaseName(g.stage))}" aria-label="${V('chapter')} ${i + 1}: ${esc(nm(i))}"${i === ci ? ' aria-current="step"' : ''}><i></i></button>`;
  }).join('')).join('');
  /* uitgeklapt: fases › hoofdstukken › stappen */
  const steps = () => `<div class="rsteps">${current.steps.map((s, i) => `<button class="rst" data-i="${i}" title="${esc(stepTitle(s))}">${esc(stepTag(s, i) || stepTitle(s))}</button>`).join('')}</div>`;
  const jumps = () => trail.filter(id => !STORY_IDS.includes(id)).map(id => {
    const me = id === current.id, nmj = NODES[id] ? title(NODES[id]) : L(sceneTitle(id)) ?? id;
    return `<button class="rch jump ${me ? 'cur' : ''}" ${me ? '' : `data-go="${id}"`}><i>↪</i>${esc(nmj)}</button>${me ? steps() : ''}`;
  }).join('');
  let h = STORY[0]?.intro ? `<button class="rintro" id="railIntro" type="button">🧭 ${esc(L({ nl: 'Waar gaat dit verhaal heen?', en: 'Where does this story go?' }))}</button>` : '';
  if (ci < 0) {
    const deep = Math.max(1, trail.length - 1);
    h += `<div class="rnote">${V('jumpFrom')} ${lastChapter + 1} · ${deep} ${L(deep === 1 ? { nl: 'niveau dieper', en: 'level deeper' } : { nl: 'niveaus dieper', en: 'levels deeper' })}<button data-back="1">${V('backTo')} ${lastChapter + 1}</button></div>`;
  }
  /* komt een fase twee keer voor (bv. translatie in het cytosol en daarna aan het ER)? zet er dan kort de plaats bij, zodat de kopjes niet dubbel staan */
  const twice = g => groups.filter(o => o.stage === g.stage).length > 1;
  const placeOf = g => { const w = STORY[g.from].waar; return w ? L(w).split(' →')[0].replace(/^(in|aan|at|outside) (het|de|the) /i, '') : ''; };
  groups.forEach((g, gi) => {
    const open = railOpenPh.has(gi), cur = here >= g.from && here <= g.to;
    h += `<button class="rph ${cur ? 'cur' : ''}" style="--c:${phaseCol(g.stage)}" data-g="${gi}" aria-expanded="${open}"><span>${esc(phaseName(g.stage))}${twice(g) ? `<em class="rw">${esc(placeOf(g))}</em>` : ''}</span><span class="rr">${g.from + 1}${g.to > g.from ? '–' + (g.to + 1) : ''}</span></button>`;
    if (!open) return;
    for (let i = g.from; i <= g.to; i++) {
      const cls = i === ci ? 'cur' : ci < 0 && i === lastChapter ? 'from' : '';
      // waar in de cel: als kopje boven het eerste hoofdstuk dat daar speelt (zo lees je de route door de cel af)
      const w = STORY[i].waar, wPrev = i > 0 ? STORY[i - 1].waar : null;
      if (w && w !== wPrev) h += `<div class="rplace">${esc(L(w))}</div>`;
      h += `<button class="rch ${cls}" style="--c:${phaseCol(g.stage)}" data-ci="${i}"${i === ci ? ' aria-current="step"' : ''}><i>${i + 1}</i>${esc(nm(i))}</button>`;
      if (i === ci) h += steps();
      if (ci < 0 && i === lastChapter) h += jumps();
    }
  });
  $('railList').innerHTML = h;
  const toChapter = i => { if (STORY[i].id === current.id) return; trail = []; chapterGo(i); };
  $('railStripes').querySelectorAll('.rs').forEach(b => b.onclick = () => toChapter(+b.dataset.ci));
  $('railList').querySelectorAll('.rch[data-ci]').forEach(b => b.onclick = () => toChapter(+b.dataset.ci));
  $('railList').querySelectorAll('.rch[data-go]').forEach(b => b.onclick = () => go(b.dataset.go, null, 'out'));
  $('railList').querySelectorAll('.rst').forEach(b => b.onclick = () => gotoStep(+b.dataset.i));
  $('railList').querySelectorAll('.rph').forEach(b => b.onclick = () => { const gi = +b.dataset.g; railOpenPh.has(gi) ? railOpenPh.delete(gi) : railOpenPh.add(gi); renderRail(); onStep(stepInfo(t).step); });
  $('railList').querySelector('[data-back]')?.addEventListener('click', () => chapterGo(lastChapter));
  $('railIntro')?.addEventListener('click', () => showIntro(true));
}
/* Waar ben ik? Kruimelpad = [gekleurde lijn] › hoofdstuk N › zijsprong › … (lange paden ingekort in het midden) */
function renderCrumbs() {
  const nm = id => L(sceneTitle(id)) ?? (NODES[id] ? title(NODES[id]) : id);
  const ln = LINES[line];
  const items = trail.map((id, i) => {
    const k = STORY_IDS.indexOf(id), last = i === trail.length - 1;
    const num = k >= 0 ? `<i class="cn">${k + 1}</i>` : '';
    const cls = k >= 0 ? 'ch' : 'jump';
    return last ? `<b class="${cls}">${num}${nm(id)}</b>` : `<button class="${cls}" data-i="${i}" title="${nm(id)}">${num}${nm(id)}</button>`;
  });
  const shown = items.length > 4 ? [items[0], `<span class="more" title="${trail.slice(1, -2).map(nm).join(' › ')}">…</span>`, ...items.slice(-2)] : items;
  $('crumbs').innerHTML = `<button class="linebadge" id="lineBadge" style="--c:${lineColor(line)}" title="${L(ln.title)} — ${L({ nl: 'klik voor het overzicht', en: 'click for the overview' })}">${L(ln.short)}</button>` +
    shown.map(h => `<span class="sep">›</span>${h}`).join('');
  $('crumbs').querySelectorAll('button[data-i]').forEach(b => b.onclick = () => go(trail[+b.dataset.i], null, 'out'));
  $('lineBadge').onclick = showMap;
}
/* speler rechts: "Volgend: <hoofdstuk> ›" (vult zich tijdens de leespauze na de laatste stap); na een zijsprong: terug naar het hoofdstuk */
function renderNext() {
  const ci = STORY_IDS.indexOf(current.id), box = $('nextCh');
  if (ci < 0) {
    const ch = STORY[lastChapter]; if (!ch) { box.classList.remove('show'); return; }
    box.innerHTML = `<button class="back" title="${esc(title(NODES[ch.id]))}">${V('backTo')} ${lastChapter + 1}</button>`;
    box.querySelector('button').onclick = () => chapterGo(lastChapter);
  } else if (ci < STORY.length - 1) {
    const nx = STORY[ci + 1], nm = title(NODES[nx.id]);
    box.innerHTML = `<button title="${esc(L(bridgeOf(STORY[ci].bridge)) ?? '')}" aria-label="${V('nextChapter')}: ${esc(nm)}"><span>${V('nextShort')}: <b>${esc(nm)}</b> ›</span></button>`;
    box.querySelector('button').onclick = () => chapterGo(ci + 1);
  } else { box.classList.remove('show'); box.innerHTML = ''; return; }
  box.classList.add('show');
}

/* ---------- zijpaneel ---------- */
const chipsOf = (ids, cls) => ids.filter(i => NODES[i]).map(i => `<button class="chip ${cls} ${hasScene(i) ? 'has' : ''}" data-id="${i}">${title(NODES[i])}</button>`).join('');
/* "In het kort": 2–3 zinnen in eenvoudige taal (details[lang].kort), bovenaan het uitlegpaneel.
 * Vaktermen staan erin als [[zoals in de zin|sleutel]] → aantikbaar woord met een uitleg van één zin (shared/glossary.js). */
const glossOf = k => { const g = (rank >= 3 && PRO_GLOSS[k]) || GLOSSARY[k]; return g ? (g[lang] ?? g.nl) : null; };
const termsHTML = txt => txt.replace(/\[\[([^\]|]+)\|([a-z0-9-]+)\]\]/g, (_, w, k) => glossOf(k) ? `<button class="term" data-g="${k}">${w}</button>` : w);
const kortOf = id => {
  const k = simpleOf(id)?.kort; if (k) return colourWords(esc(L(k)));            // hobbyist / secundair: eigen eenvoudige versie
  const d = DETAILS[id]; return d ? termsHTML(colourWords(detailOf(id).kort ?? '')) : '';
};
/* uitleg van een knoop in de gekozen taal; op niveau hoger met de vaktaal-velden van shared/pro/ erover */
const detailOf = id => { const d = DETAILS[id]; if (!d) return null; return { ...(d[lang] ?? d.nl), ...(rank >= 3 ? PRO_DETAILS[id]?.[lang] ?? PRO_DETAILS[id]?.nl : null) }; };
/* secundair: lijstje kernbegrippen met uitleg van één zin */
function termsCard(id) {
  const t = level === 'secundair' ? simpleOf(id)?.terms : null; if (!t?.length) return '';
  return `<div class="card c-terms"><div class="ch"><i>🔑</i>${L({ nl: 'Kernbegrippen', en: 'Key terms' })}</div><dl class="facts">${t.map(([a, b]) => `<dt>${esc(L(a))}</dt><dd>${esc(L(b))}</dd>`).join('')}</dl></div>`;
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function showGloss(btn) {
  const box = btn.closest('.kort, .cardbox'); if (!box) return;
  const open = box.querySelector('.gloss');
  if (open) { open.remove(); if (open.dataset.g === btn.dataset.g) return; }
  const [t, d] = glossOf(btn.dataset.g);
  const el = document.createElement('div'); el.className = 'gloss'; el.dataset.g = btn.dataset.g; el.setAttribute('role', 'note');
  el.innerHTML = `<b></b> <span></span>`; el.querySelector('b').textContent = t + ':'; el.querySelector('span').textContent = d;
  btn.closest('.kort, p')?.after(el) ?? box.append(el);
}
document.addEventListener('click', e => { const b = e.target.closest('.term'); if (b) { e.preventDefault(); showGloss(b); } });
function detailsHTML(id, open = true) {
  const d = DETAILS[id]; if (!d) return '';
  const hobby = rank < 3;                                           // hobbyist en secundair: enkel "In het kort" (+ kernbegrippen) en de bronnen
  const x = detailOf(id);
  let h = '';
  // de diepere uitleg (vakterminologie, cijfers, bronnen) zit samen in één dichtgeklapte laag "Verdieping"
  if (x.what && !hobby) h += `<details class="sec" ${open ? 'open' : ''}><summary>${V('what')}</summary><p>${x.what}</p></details>`;
  if (x.how?.length && !hobby) h += `<details class="sec" ><summary>${V('how')}</summary><ol class="how">${x.how.map((s, i) => `<li>${keyBold(s, id, lang, i)}</li>`).join('')}</ol></details>`;
  if (x.facts?.length && !hobby) h += `<details class="sec" ><summary>${V('facts')}</summary><dl class="facts">${x.facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></details>`;
  if (x.why && !hobby) h += `<details class="sec"><summary>${V('why')}</summary><p class="why">${whyBold(x.why, id, lang)}</p></details>`;
  if (d.sources?.length) h += `<details class="sec"><summary>${V('sources')} (${d.sources.length})</summary><ol class="src">${d.sources.map(s => `<li>${s.url ? `<a href="${s.url}" target="_blank" rel="noopener">${L(s.t)}</a>` : L(s.t)}</li>`).join('')}</ol></details>`;
  if (hobby) return h;                                              // enkel de (dichtgeklapte) bronnenlijst
  return h ? `<details class="more"><summary>${V('more')}</summary><div class="morebody">${h}</div></details>` : '';
}
/* "Wat zie je?": elk onderdeel van de figuur (kleur + naam zoals in de figuur + één zin uitleg; verborgen label op dit niveau = niet in de lijst).
 * Scène-veld parts: [{ c: kleur, t: naam, m: [andere schrijfwijzen in de figuur, NL en EN], d: {nl,en} eenvoudig, p: {nl,en} vaktaal (hoger) }] */
const partsOf = () => current?.def.parts ?? current?.base.parts;
/* Compact (standaard): een korte lijst met enkel de namen; klik = de uitleg klapt onder die naam open.
 * "Toon alles onder elkaar" (prefs.partsAll) geeft de volledige lijst. */
const partName = p => easyLabel(L(p.t));
const partText = p => L((rank >= 3 && p.p) || p.d);
function partsHTML(parts) {
  const vis = parts.map((p, i) => [p, i]).filter(([p]) => partName(p) !== '');
  const toggle = `<button class="pall" type="button">${V(prefs.partsAll ? 'partsLess' : 'partsMore')}</button>`;
  if (prefs.partsAll) return `<p class="phint">${V('partsHintAll')}</p>${toggle}<ul class="parts">${vis.map(([p, i]) => `<li data-p="${i}" style="--c:${p.c}"><i></i><div><b>${esc(partName(p))}</b><span>${partText(p)}</span></div></li>`).join('')}</ul>`;
  return `<p class="phint">${V('partsHint')}</p><ul class="plist">${vis.map(([p, i]) => `<li data-p="${i}" style="--c:${p.c}"><button class="prow" type="button" aria-expanded="false"><i></i><b>${esc(partName(p))}</b></button><div class="ptext">${partText(p)}</div></li>`).join('')}</ul>${toggle}`;
}
/* compacte lijst: één onderdeel tegelijk open (nogmaals klikken = dicht, behalve vanuit de figuur) */
function pickPart(i, fromFig = false) {
  const li = $('sideBody').querySelector(`.plist li[data-p="${i}"]`); if (!li) return null;
  const open = fromFig || !li.classList.contains('open');
  $('sideBody').querySelectorAll('.plist li').forEach(x => { const on = open && x === li; x.classList.toggle('open', on); x.firstChild.setAttribute('aria-expanded', on); });
  if (open) { li.classList.remove('flash'); void li.offsetWidth; li.classList.add('flash'); }
  return li;
}
/* een woord in de figuur dat bij een onderdeel hoort: aanklikbaar → tabblad "Wat zie je?" op dat onderdeel */
function partAt(target) {
  const parts = partsOf(), tx = target?.closest?.('text, .lab3d > div'); if (!parts || !tx || !current.root.contains(tx)) return -1;
  const s = tx.textContent.replace(/\s+/g, ' ').trim(); if (!s || s.endsWith('›')) return -1;   // 3D-kaartje met › = link naar een andere scène
  /* woord in een link-groep (data-node): de groep blijft een link via haar vormen en pil, het woord toont zijn uitleg —
   * behalve als de groep enkel uit dat woord bestaat (een echte linkknop) */
  const g = tx.closest('[data-node]'); if (g && g.textContent.replace(/\s+/g, ' ').trim() === s) return -1;
  return parts.findIndex(p => [L(p.t), ...(p.m ?? [])].some(m => m === s || easyLabel(m) === s));
}
function showPart(i) {
  setSide(true); selectTab('parts');
  if (!prefs.partsAll) { pickPart(i, true)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
  const li = $('sideBody').querySelector(`[data-p="${i}"]`); if (!li) return;
  li.scrollIntoView({ block: 'center', behavior: 'smooth' });
  li.classList.remove('flash'); void li.offsetWidth; li.classList.add('flash');
}
stage.addEventListener('mouseover', e => { if (partAt(e.target) >= 0) e.target.closest('text, .lab3d > div').classList.add('partlab'); });
stage.addEventListener('click', e => { const i = partAt(e.target); if (i >= 0) { e.stopPropagation(); showPart(i); } }, true);   // capture: vóór de klik van een link-groep
function render() {
  // oude voorkeur (los tabblad Wat/Zo werkt het/Kerncijfers/Waarom) → tabblad Uitleg met dat deel open
  if (['what', 'how', 'facts', 'why'].includes(prefs.tab)) { prefs.folds = { ...prefs.folds, [prefs.tab]: true }; prefs.tab = 'kort'; savePrefs(); }
  const def = current.def, base = current.base, n = NODES[current.id];
  renderCrumbs();
  const ups = n ? [...new Set([...n.parents, ...n.prev])] : [];
  /* uitlegpaneel rechts: kop + tabbladen (In het kort · Wat · Zo werkt het · Kerncijfers · Waarom belangrijk · Meer).
   * Een tabblad zonder inhoud (voor dit onderwerp of dit niveau) wordt niet getoond. */
  const st = n ? STAGES.find(s => s.id === n.stage) : null, org = L(def.org ?? base.org) ?? '';
  $('sideKind').textContent = `${V(n?.kind === 'process' || !n ? 'about' : 'aboutS')}${org ? ` · ${org}` : ''}`;
  $('sideKind').title = `${n ? U(n.kind === 'process' ? 'process' : 'structure') : ''}${org ? ` · ${org}` : ''}${st ? ` · ${stageTitle(st)}` : ''}`;
  $('sideTitle').innerHTML = `${n ? title(n) : L(sceneTitle(current.id) ?? def.title) ?? ''}${n ? `<span class="status ${n.status === 'nagekeken' ? 'ok' : ''}">${statusText(n.status)}</span>` : ''}`;
  $('sideSub').textContent = n && lang !== 'en' ? sub(n) : '';   // NL: Engelse vakterm als hulp; EN: geen Nederlandse regel (geen mengtaal)
  const d = DETAILS[current.id], x = detailOf(current.id), hobby = rank < 3;
  const legend = def.legend ?? base.legend;
  const tabs = [];
  const kort = n ? (kortOf(current.id) ? `<div class="kort"><b>${V('inShort')}</b>${kortOf(current.id)}</div>` : `<p>${summary(n)}</p>`) : '';
  const legendH = legend ? `<div class="card c-leg"><div class="ch"><i>🎨</i>${V('legend')}</div><div class="legend">${legend.slice(0, level === 'hobby' ? 4 : level === 'secundair' ? 6 : 99).map(([c, t]) => `<span style="--c:${c}"><i></i>${L(t)}</span>`).join('')}</div></div>` : '';
  const parts = def.parts ?? base.parts;
  /* Drie tabbladen, elk over één ding:
   *   Uitleg            = over het onderwerp: "In het kort" altijd zichtbaar, de rest openklapbaar (Wat is het? · Zo werkt het · Kerncijfers · Waarom belangrijk?)
   *   Wat zie je?       = over deze figuur: de onderdelen (of de legende), openklapbaar de stappen en wat vereenvoudigd is
   *   Verder & bronnen  = waar je naartoe kan (uit-/inzoomen, volgende, zijsprongen, 3D-structuren) en de bronnen
   * Welke delen open staan, onthoudt de app (prefs.folds). */
  const fold = (k, icon, ttl, hint, body, dflt = false) => body ? `<details class="fold" data-f="${k}" ${(prefs.folds?.[k] ?? dflt) ? 'open' : ''}><summary><i aria-hidden="true">${icon}</i><span><b>${ttl}</b><small>${hint}</small></span></summary><div class="foldbody">${body}</div></details>` : '';
  const uitleg = kort + termsCard(current.id) + (hobby || !x ? '' :
    fold('what', '📖', V('whatQ'), V('whatHint'), x.what ? `<p>${x.what}</p>` : '') +
    fold('how', '⚙️', V('how'), V('howHint'), x.how?.length ? `<ol class="how">${x.how.map((s, i) => `<li>${keyBold(s, current.id, lang, i)}</li>`).join('')}</ol>` : '') +
    fold('facts', '🔢', V('facts'), V('factsHint'), x.facts?.length ? `<dl class="facts">${x.facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>` : '') +
    fold('why', '💡', V('whyQ'), V('whyHint'), x.why ? `<p class="why">${whyBold(x.why, current.id, lang)}</p>` : ''));
  if (uitleg) tabs.push(['kort', V('tabExplain'), uitleg]);
  const simp = L((rank >= 3 && PRO_META[current.id]?.simplified) || def.simplified || base.simplified) ?? '';
  tabs.push(['parts', V('parts'), (parts?.length ? partsHTML(parts) : legendH) +
    fold('steps', '🎬', V('stepsHere'), V('stepsHint'), `<ol class="stepsList">${current.steps.map((s, i) => { const tg = stepTag(s, i); return `<li data-i="${i}">${tg ? `<span class="stag">${esc(tg)}</span>` : ''}${esc(stepTitle(s))}</li>`; }).join('')}</ol>`) +
    fold('simp', '✂️', V('simplified'), V('simpHint'), simp ? `<p>${simp}</p>` : '')]);
  tabs.push(['more', V('tabFurther'), `
    ${level === 'hobby' ? '' : L(def.extra ?? base.extra) ?? ''}
    ${ups.length ? `<div class="card c-up"><div class="ch"><i>↑</i>${V('up')}</div>${chipsOf(ups, 'up')}</div>` : ''}
    ${n?.in.length ? `<div class="card c-in"><div class="ch"><i>🔍</i>${V('zoomIn')}</div>${chipsOf(n.in, '')}</div>` : ''}
    ${n?.next.length ? `<div class="card c-next"><div class="ch"><i>→</i>${V('next')}</div>${chipsOf(n.next, 'next')}</div>` : ''}
    ${n?.rel.length && rank >= 2 ? `<div class="card c-rel"><div class="ch"><i>↪</i>${V('side')}</div>${chipsOf(n.rel, 'rel')}</div>` : ''}
    ${n?.pdb.length && rank >= 3 ? `<div class="card c-pdb"><div class="ch"><i>◆</i>${V('struct3d')}</div>${n.pdb.map(p => `<a class="chip" href="https://www.rcsb.org/structure/${p}" target="_blank" rel="noopener">PDB ${p} ↗</a>`).join('')}</div>` : ''}
    ${d?.sources?.length ? fold('src', '📚', `${V('sources')} (${d.sources.length})`, V('srcHint'), `<ol class="src">${d.sources.map(s => `<li>${s.url ? `<a href="${s.url}" target="_blank" rel="noopener">${L(s.t)}</a>` : L(s.t)}</li>`).join('')}</ol>`) : ''}`]);
  sideTabs = tabs;
  $('sideTabs').innerHTML = tabs.map(([k, lbl]) => `<button class="tab" role="tab" data-t="${k}" aria-selected="false">${lbl}</button>`).join('');
  $('sideTabs').querySelectorAll('.tab').forEach(b => b.onclick = () => { prefs.tab = b.dataset.t; savePrefs(); selectTab(b.dataset.t); });
  selectTab(tabs.some(([k]) => k === prefs.tab) ? prefs.tab : tabs[0][0]);
  side.scrollTop = 0;
  renderRail(); renderNext(); hotSync();
  onStep(stepInfo(t).step);
  real3d.sync(current.id, current.is3d); syncOrg();
}
let sideTabs = [];
function selectTab(k) {
  const tab = sideTabs.find(([key]) => key === k) ?? sideTabs[0]; if (!tab) return;
  $('sideTabs').querySelectorAll('.tab').forEach(b => b.setAttribute('aria-selected', String(b.dataset.t === tab[0])));
  const body = $('sideBody'); body.innerHTML = tab[2];
  body.querySelectorAll('.chip[data-id]').forEach(c => c.onclick = () => chipGo(c.dataset.id));
  body.querySelectorAll('.stepsList li').forEach(li => { li.onclick = () => gotoStep(+li.dataset.i); });
  body.querySelectorAll('details.fold').forEach(f => f.addEventListener('toggle', () => { prefs.folds = { ...prefs.folds, [f.dataset.f]: f.open }; savePrefs(); }));
  body.querySelectorAll('.prow').forEach(c => c.onclick = () => pickPart(+c.parentNode.dataset.p));
  body.querySelector('.pall')?.addEventListener('click', () => { prefs.partsAll = !prefs.partsAll; savePrefs(); render(); selectTab('parts'); });
  if (current) { const i = stepInfo(t).step; body.querySelectorAll('.stepsList li').forEach((li, j) => li.classList.toggle('cur', j === i)); }
}
function chipGo(id) {
  const el = current.root.querySelector(`[data-node="${id}"]`);
  if (el) return activate(el);
  if (!hasScene(id)) return showCard(id);
  const n = NODES[id], cur = NODES[current.id];
  const ups = cur ? [...cur.parents, ...cur.prev] : [];
  go(id, null, ups.includes(id) || (n && cur && n.scale < cur.scale) ? 'out' : 'in');
}

/* ---------- kaart en conceptkaart ---------- */
function hideOverlays() {
  $('card').classList.remove('show'); $('map').classList.remove('show'); $('card').classList.remove('intro');
  if (introWas !== null) { const w = introWas; introWas = null; if (w) setPlaying(true); }   // startkaart dicht: verder spelen zoals voordien
}
/* ---------- startkaart van een verhaal (story.js: intro op het 1ste hoofdstuk) ----------
 * Bij de start van een hoofdverhaal: waar gaat dit verhaal heen? De hele route als één lijn, zodat je onderweg weet dat
 * alles naar een eiwit leidt. Eén keer per verhaal per tabblad; daarna kan het via de verhaalbalk opnieuw. */
let introWas = null;
const INTRO_KEY = 'dogma-intro-';
function showIntro(force = false) {
  const ch = STORY[0], it = ch?.intro; if (!it) return false;
  if (!force) { try { if (sessionStorage.getItem(INTRO_KEY + line)) return false; sessionStorage.setItem(INTRO_KEY + line, '1'); } catch {} }
  const ln = LINES[line], [lab, ...rest] = L(ln.title).split(' · ');
  const T3 = (nl, en) => esc(L({ nl, en }));
  /* route per fase, met de namen en kleuren van de verhaalbalk */
  const groups = [];
  it.route.forEach(r => { const g = groups[groups.length - 1]; if (g && g.ph === r.ph) g.stops.push(r); else groups.push({ ph: r.ph, stops: [r] }); });
  const route = groups.map((g, gi) => `<div class="iph" style="--c:${phaseCol(g.ph)}"><span class="iphn">${esc(phaseName(g.ph))}</span>
      <div class="istops">${g.stops.map((r, i) => `<span class="rstop${gi === groups.length - 1 && i === g.stops.length - 1 ? ' end' : ''}">${esc(L(r))}</span>`).join('<i class="rarr" aria-hidden="true">→</i>')}</div></div>`)
    .join('');
  /* hoe het verder gaat: volgt de keuze onder ⚙ (Vanzelf verder) */
  const play = prefs.play === 'all' ? T3('Het verhaal speelt vanzelf door, stap na stap en hoofdstuk na hoofdstuk.', 'The story plays on by itself, step by step and chapter by chapter.')
    : prefs.play === 'chapter' ? T3('Elk hoofdstuk speelt tot het einde en wacht dan op jou.', 'Each chapter plays to the end and then waits for you.')
    : T3('Elke stap herhaalt tot je zelf verder klikt.', 'Each step repeats until you click on yourself.');
  const nxt = STORY[1] ? title(NODES[STORY[1].id]) : '';
  const how = [
    [`<span class="mk play">▶</span><span class="mk">⏸</span>`, `${play} ${T3('Met ⏸ zet je het stil.', 'Use ⏸ to pause it.')}`],
    [`<span class="mk">‹</span><span class="mk">›</span>`, T3('Eén stap terug of verder, onderaan de animatie.', 'One step back or forward, below the animation.')],
    [`<span class="mk next">${esc(V('nextShort'))} ›</span>`, T3('Rechtsonder: meteen naar het volgende hoofdstuk', 'Bottom right: straight to the next chapter') + (nxt ? ` (${T3('eerst', 'first')}: ${esc(nxt)}).` : '.')],
    [`<span class="mk hot">👆</span>`, T3('Klik op wat oplicht om in te zoomen. ‹ Terug, linksboven in de figuur, brengt je terug.', 'Click what lights up to zoom in. ‹ Back, top left in the figure, takes you back.')],
    [`<span class="mk">⚙</span>`, T3('Kies hoe ver het vanzelf doorspeelt en hoe lang je leestijd krijgt.', 'Choose how far it plays on by itself and how much reading time you get.')],
    [`<span class="mk">🧭</span>`, T3('Deze kaart opnieuw openen: in de verhaalbalk links.', 'Open this card again: in the story bar on the left.')],
  ];
  $('cardbody').innerHTML = `<div class="ihead"><span class="ikind" style="--c:${lineColor(line)}">${esc(lab)}</span><span class="icount">${STORY.length} ${T3('hoofdstukken', 'chapters')}</span></div>
    <h2 class="ititle">${esc(rest.join(' · ') || lab)}</h2>
    <p class="itext">${esc(L(it.text))}</p>
    <div class="icols">
      <section><div class="ilabel">${T3('Wat je volgt', 'What you follow')}</div><div class="iroute">${route}</div>
        <p class="ihint">${T3('Dezelfde fasen en kleuren zie je links in de verhaalbalk, met het hoofdstuk waarin je zit.', 'You see the same phases and colours in the story bar on the left, with the chapter you are in.')}</p></section>
      <section><div class="ilabel">${T3('Zo ga je verder', 'How to move on')}</div>
        <ul class="ihow">${how.map(([k, t]) => `<li><span class="mks">${k}</span><span>${t}</span></li>`).join('')}</ul></section>
    </div>
    <button class="btn istart" id="iStart" type="button">${T3('Start het verhaal ▶', 'Start the story ▶')}</button>`;
  introWas = playing; setPlaying(false);
  $('card').classList.add('show', 'intro');
  $('iStart').onclick = hideOverlays;
  setTimeout(() => $('iStart')?.focus(), 50);
  return true;
}
/* kantelpunt (story.js: note): een korte regel bovenaan in het uitlegvak, zolang je in dat hoofdstuk bent (de figuur blijft vrij).
 * Staat het uitlegvak verborgen of ingeklapt, dan als melding bovenaan die vanzelf verdwijnt. */
function hideNote() { $('capNote')?.remove(); $('storynote')?.classList.remove('show'); }
function showNote(ch) {
  hideNote(); if (!ch?.note) return;
  const cap = $('caption');
  if (cap && cap.offsetParent && !cap.classList.contains('folded') && !cap.classList.contains('float')) {
    const n = document.createElement('div'); n.id = 'capNote'; n.className = 'capnote'; n.setAttribute('role', 'status');
    n.textContent = L(ch.note); cap.insertBefore(n, $('capMeta')); return;
  }
  let el = $('storynote');
  if (!el) { el = document.createElement('div'); el.id = 'storynote'; el.className = 'toast info storynote'; el.setAttribute('role', 'status'); document.body.append(el); }
  el.textContent = L(ch.note); el.classList.add('show');
  clearTimeout(showNote.h); showNote.h = setTimeout(() => el.classList.remove('show'), 8000);
}
['card', 'map'].forEach(k => $(k).addEventListener('click', e => { if (e.target === $(k)) hideOverlays(); }));
function showCard(id) {
  const n = NODES[id]; if (!n) return;
  $('cardbody').innerHTML = `<button class="btn close" id="cClose">${V('close')} ✕</button>
    <div class="kind" style="font:500 10.5px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--accent)">${U(n.kind === 'process' ? 'process' : 'structure')}</div>
    <h2 style="margin:6px 0 2px">${title(n)}<span class="status ${n.status === 'nagekeken' ? 'ok' : ''}">${statusText(n.status)}</span></h2>
    <div style="color:var(--muted);font-style:italic;font-size:13px">${sub(n)}</div>
    ${kortOf(id) ? `<div class="kort"><b>${V('inShort')}</b>${kortOf(id)}</div>` : `<p style="font-size:14px;line-height:1.6;color:#c9d2e4">${summary(n)}</p>`}${termsCard(id)}${detailsHTML(id, true)}
    <div>${chipsOf(n.in, '')}${chipsOf(n.next, 'next')}${chipsOf(n.rel, 'rel')}</div>
    <p style="font-size:12.5px;color:var(--muted);margin-top:14px">${V('noScene')}</p>`;
  $('card').classList.add('show');
  $('cClose').onclick = hideOverlays;
  $('cardbody').querySelectorAll('.chip[data-id]').forEach(c => c.onclick = () => { hideOverlays(); chipGo(c.dataset.id); });
}
const STAGECOL = { entry: 'var(--tdna)', genome: 'var(--dna)', repl: 'var(--dna-2)', txn: 'var(--prot)', rna: 'var(--rna)', tl: 'var(--rrna)', prot: 'var(--chain)', bact: '#d65a5a' };
function showMap() {
  $('mapbody').innerHTML = `<button class="btn close" id="mClose">${V('close')} ✕</button><h2>${V('mapTitle')}</h2><p class="sub">${V('mapSub')}</p><div id="cmapHost"></div>`;
  mountMap($('cmapHost'), {
    NODES, STAGES, SCALES, SCALES_EN, LINES, MAIN_KEYS, SIDE_KEYS, DETAILS, S_EN, lang, L, here: current.id, line,
    engine: async () => SEARCH,
    onOpen: (id, k) => {
      hideOverlays();
      if (k && k !== line) { setLine(k); lastChapter = Math.max(0, STORY_IDS.indexOf(id)); if (id === current.id) { render(); return; } }
      if (id === current.id) return;
      chipGo(id);
    },
  });
  $('map').classList.add('show');
  $('mClose').onclick = hideOverlays;
}
$('bMap').onclick = showMap;

/* ---------- zoeken (bovenbalk): kernwoorden → "Bedoel je …?" → naar die scène, met het pad vanaf het hoofdstuk ---------- */
const SEARCH = makeSearch({ NODES, LINES, LINKS, DETAILS, S_EN, STEPS: STEP_TAGS, has: hasScene });
const ctx = { NODES, LINES, L, title };
function info(msg) {
  let el = $('where');
  if (!el) { el = document.createElement('div'); el.id = 'where'; el.className = 'toast info'; document.body.append(el); }
  el.innerHTML = msg; el.classList.add('show'); clearTimeout(info.h); info.h = setTimeout(() => el.classList.remove('show'), 5200);
}
async function jumpTo(r) {
  if (busy || !current) return;
  const loc = r.loc; hideOverlays(); real3d.close();
  if (loc.line && loc.line !== line) setLine(loc.line);
  if (loc.ci >= 0) lastChapter = loc.ci;
  const path = loc.path.filter(hasScene);
  if (r.id === current.id) { trail = path; render(); }
  else { trail = path.slice(0, -1); await go(r.id, null, 'in'); trail = path; render(); }
  if (r.step !== null && r.step !== undefined && current?.id === r.id) gotoStep(shownIndex(r.step));   // gevonden via een stapstitel: meteen naar die stap
  info(`📍 ${L({ nl: 'Je bent nu bij', en: 'You are now at' })} <b>${title(NODES[r.id])}</b><br><span>${whereText(loc, ctx)}</span>`);
}
mountSearch($('searchBox'), {
  engine: () => SEARCH, NODES, LINES, L, title, summary, compact: true,
  line: () => line, onPick: jumpTo,
  atlasHref: qv => new URL(`../atlas/index.html?lang=${lang}&find=${encodeURIComponent(qv)}`, import.meta.url).href,
});
document.addEventListener('keydown', e => { if (e.key === '/' && !e.target.closest?.('input, select, textarea')) { e.preventDefault(); $('searchBox').querySelector('input').focus(); } });

/* ---------- toetsenbord ---------- */
document.addEventListener('keydown', e => {
  if (e.target.closest?.('select, input')) return;
  if (real3d.isOpen()) { if (e.key === 'Escape') real3d.close(); return; }   // het 3D-paneel heeft voorrang
  if (e.key === 'Escape') { if ($('card').classList.contains('show') || $('map').classList.contains('show')) hideOverlays(); else zoomOut(); }
  else if (e.key === ' ') { e.preventDefault(); $('tPlay').click(); }   // ▶ vanzelf verder / ⏸ blijf bij deze stap
  else if (e.key === 'ArrowRight') $('tNext').click();
  else if (e.key === 'ArrowLeft') $('tPrev').click();
  else if (e.key === 'Backspace') { e.preventDefault(); goBack(); }
  else if (e.key === 'm') showMap();
  else if (e.key === 'c') toggleCap();
  else if (e.key === 'a') $('tPlay').click();
});
addEventListener('resize', () => { labelsDirty = true; requestAnimationFrame(placeLabels); });

/* ---------- start ---------- */
const startId = hasScene(q.get('scene')) ? q.get('scene') : (hasScene('cel') ? 'cel' : Object.keys(SCENES)[0]);
const fromId = q.get('from');
if (fromId && hasScene(fromId) && fromId !== startId) trail = [fromId];
if (startId) {
  current = build(startId);
  tel('niveau/' + level, 'Niveau: ' + level, true); tel('taal/' + lang, 'Taal: ' + lang, true); telScene(startId);
  setLine(lineFor(startId));
  const ci = STORY_IDS.indexOf(startId); if (ci >= 0) lastChapter = ci;
  /* geen hoofdstuk van de lijn (bv. via een link of de zoekbalk op de startpagina): het pad vanaf het hoofdstuk erbij zoeken */
  if (ci < 0 && !trail.length) {
    const loc = SEARCH.locate(startId, line);
    if (loc.line === line && loc.ci >= 0) { lastChapter = loc.ci; trail = loc.path.filter(hasScene).slice(0, -1); }
  }
  trail = ci >= 0 ? [startId] : [...trail, startId];
  camNow = (current.steps[0].cam ?? FULL).slice();
  if (q.has('t')) t = Math.min(current.total - 1, +q.get('t'));
  if (q.has('step')) { const k = shownIndex(Math.max(0, +q.get('step') || 0)); t = stepStart(k) + (q.has('p') ? +q.get('p') * current.steps[k].dur : 1); }   // stap buiten bereik (bv. overzichtsscène) → begrenzen
  camSnap = true;
  render(); drawTicks(); renderBack();
  playStep(stepInfo(t).step);
  if (q.has('freeze')) setPlaying(false); else scheduleWarm();
  if (!q.has('step') && !q.has('t') && !q.has('freeze')) { if (ci === 0) showIntro(); else if (ci > 0) showNote(STORY[ci]); }
  const boot = $('boot'); if (boot) { boot.classList.add('gone'); setTimeout(() => boot.remove(), 500); }
  requestAnimationFrame(placeLabels);
}
