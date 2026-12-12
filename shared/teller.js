/*
 * Bezoekersteller (GoatCounter, https://dogma-bio.goatcounter.com): hoe vaak de app gebruikt wordt, zonder dat iemand
 * iets moet aanklikken. Anoniem: geen cookies, niets bewaard op het toestel, geen IP-adres opgeslagen, dus geen
 * toestemmingsvenster nodig. Telt enkel op het officiële adres: lokaal (tests, niveau-check) telt niets mee.
 *
 *   pagina's      /start, /3d-bibliotheek, /over, en /animatie/<scène-id> per geopende animatie
 *   gebeurtenissen niveau/<hobby|secundair|hoger> en taal/<nl|en>, één keer per keer dat de animaties openen
 */
const ON = /^(dogma-bio|van-dna-tot-eiwit)\.(web\.app|firebaseapp\.com)$/.test(location.hostname);
const queue = [];
let ready = false;

const send = v => { try { window.goatcounter.count(v); } catch {} };

if (ON) {
  window.goatcounter = { no_onload: true };             // zelf tellen: de adresbalk (?scene=…) is geen nette paginanaam
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = 'https://dogma-bio.goatcounter.com/count';
  s.onload = () => { ready = true; queue.splice(0).forEach(send); };
  document.head.append(s);
}

/* tel(pad, titel) telt een pagina; tel(naam, titel, true) een gebeurtenis */
export function tel(path, title = path, event = false) {
  if (!ON) return;
  const v = { path, title, event };
  if (ready) send(v); else queue.push(v);
}
