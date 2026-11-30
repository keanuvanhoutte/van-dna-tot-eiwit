/*
 * Weergave van echte moleculen: cartoon (linten, spiralen, pijlen) of bollen (één bol per bouwsteen).
 * - Elke 3D-weergave (structure3d, inset3d, with3d, de ribosoomfiguur) meldt zolang ze in beeld is welke vorm op dat
 *   moment het best past (LOOK.want(id, 'cartoon' | 'sphere')): dat is de standaard, per scène en per stap gekozen.
 * - De engine toont dan naast ⚙ een tijdelijke schakelaar; de gebruiker kan altijd wisselen (LOOK.pick). Die keuze geldt
 *   tot de volgende scène (LOOK.reset bij elke scènewissel), want wat het best past verschilt per figuur.
 * - Weergaven luisteren met LOOK.on(fn) en tekenen opnieuw wanneer LOOK.mode verandert.
 */
const subs = new Set();
const wants = new Map();            // id van een zichtbare weergave → haar standaardvorm op dit moment
let user = null;
const emit = () => { for (const f of subs) try { f(); } catch (e) { console.warn(e); } };
export const LOOK = {
  /* de vorm die nu getekend moet worden: de keuze van de gebruiker, anders de standaard van de (laatste) zichtbare weergave */
  get mode() { return user ?? [...wants.values()].pop() ?? 'cartoon'; },
  get live() { return wants.size > 0; },
  get user() { return user; },
  want(id, d) { if (d) { if (wants.get(id) === d) return; wants.delete(id); wants.set(id, d); } else if (!wants.has(id)) return; else wants.delete(id); emit(); },
  pick(m) { user = m; emit(); },
  reset() { user = null; wants.clear(); emit(); },
  on(fn) { subs.add(fn); return () => subs.delete(fn); },
};
