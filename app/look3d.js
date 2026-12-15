/*
 * Weergave van echte moleculen: cartoon (linten met spiralen) of bollen (één bol per bouwsteen).
 * - Elke 3D-weergave (structure3d, inset3d, with3d, de ribosoomfiguur) meldt zolang ze in beeld is welke vorm op dat
 *   moment het best past (LOOK.want(id, 'cartoon' | 'sphere')): dat is de standaard, per scène en per stap gekozen.
 * - De engine toont dan naast ⚙ een tijdelijke schakelaar; de gebruiker kan altijd wisselen (LOOK.pick). Die keuze geldt
 *   tot de volgende scène (LOOK.reset bij elke scènewissel), want wat het best past verschilt per figuur.
 * - Bollen enkel waar ze iets toevoegen (30-11-2026): een weergave meldt met het derde argument of bollen bij haar molecuul
 *   passen (kit3d spheresFit: grote complexen, of een figuur die zelf in bollen begint). Past het bij geen enkele zichtbare
 *   weergave, dan verdwijnt de schakelaar en blijft het cartoon.
 * - Weergaven luisteren met LOOK.on(fn) en tekenen opnieuw wanneer LOOK.mode verandert.
 * - Een paneel dat over de scène ligt ("Bekijk echt in 3D", real3d.js) neemt de schakelaar over zolang het open is
 *   (LOOK.cover): 'any' = cartoon én bollen kunnen, 'sphere' = alleen bollen (ingekorte kopie: schakelaar weg), null = dicht.
 *   Daarvoor stond de schakelaar er soms niet, of veranderde hij alleen de verborgen scène onder het paneel.
 */
const subs = new Set();
const wants = new Map();            // id van een zichtbare weergave → haar standaardvorm op dit moment
const sph = new Map();              // id → passen bollen bij deze weergave?
let user = null, cover = null;
const emit = () => { for (const f of subs) try { f(); } catch (e) { console.warn(e); } };
export const LOOK = {
  /* de vorm die nu getekend moet worden: de keuze van de gebruiker, anders de standaard van de (laatste) zichtbare weergave */
  get mode() { return (user === 'sphere' && !this.canSphere ? null : user) ?? [...wants.values()].pop() ?? 'cartoon'; },
  get live() { return cover ? cover === 'any' : wants.size > 0; },
  get canSphere() { if (cover) return true; for (const id of wants.keys()) if (sph.get(id) !== false) return true; return false; },
  get user() { return user; },
  want(id, d, s = true) {
    if (d) { if (wants.get(id) === d && sph.get(id) === s) return; wants.delete(id); wants.set(id, d); sph.set(id, s); }
    else if (!wants.has(id)) return; else { wants.delete(id); sph.delete(id); }
    emit();
  },
  pick(m) { user = m; emit(); },
  cover(c) { if (c === cover) return; cover = c; emit(); },
  reset() { user = null; wants.clear(); sph.clear(); emit(); },
  on(fn) { subs.add(fn); return () => subs.delete(fn); },
};
