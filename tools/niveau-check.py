"""Niveaucontrole: past elke tekst (staptitel, uitleg, tekst in de figuur) bij hobby, secundair en hoger?

Gebruik (vanuit de projectmap):
    py -3.12 tools/niveau-check.py                 alle animaties, NL en EN
    py -3.12 tools/niveau-check.py ifnb,mmp1       enkel deze animaties
    py -3.12 tools/niveau-check.py --lang nl       enkel Nederlands
    py -3.12 tools/niveau-check.py --alles         ook de gekende meldingen tonen (tools/niveau-check-ok.txt)
    py -3.12 tools/niveau-check.py --basis         huidige meldingen als 'gekend' opslaan (enkel na nakijken!)

Wat het meldt (de regels staan bovenaan tools/niveau-check.html):
  hobby      afkortingen, Griekse letters, 5'/3', Å, PDB-codes, residunummers, aminozuurcodes, ladingen, eiwitnamen
  secundair  Å, PDB-codes, residunummers, afkortingen die nergens in de secundair-teksten van die animatie uitgelegd staan
  hoger      verkleinde of kinderlijke woorden (fabriekje, postkantoor, adreslabel, ...), ook als hoger de basistekst toont

Uitvoer: één regel per melding  'animatie · stap · niveau · plaats · soort · woord · tekst'.
Afsluitcode 1 als er nieuwe meldingen zijn (niet in tools/niveau-check-ok.txt), anders 0.
Het script verandert niets aan de app: het meldt alleen. Start zelf een server op een vrije poort en sluit alles af.
Vereist: Python 3.12 met playwright (py -3.12 -m pip install playwright; py -3.12 -m playwright install chromium).
"""
import os, sys, json, threading, functools, argparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OKF = os.path.join(ROOT, 'tools', 'niveau-check-ok.txt')
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from serve import Server, NoCache  # noqa: E402  (zelfde server als de app, zonder cache)

ap = argparse.ArgumentParser(description='Niveaucontrole van teksten en figuurlabels')
ap.add_argument('ids', nargs='?', help='animaties, komma-gescheiden (standaard: alle)')
ap.add_argument('--lang', default='nl,en')
ap.add_argument('--alles', action='store_true', help='ook gekende meldingen tonen')
ap.add_argument('--basis', action='store_true', help='huidige meldingen opslaan als gekend')
a = ap.parse_args()
try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass

def key(r, lg): return '|'.join([r['id'], lg, r['lvl'], r['waar'], r['soort'], r['detail']])
def load_ok():
    if not os.path.exists(OKF): return set()
    return {l.split('#')[0].strip() for l in open(OKF, encoding='utf-8') if l.split('#')[0].strip()}

class Quiet(NoCache):
    def log_message(self, *x): pass
class QuietServer(Server):
    def handle_error(self, *x): pass          # browser sluit verbindingen af bij het sluiten van de pagina: geen ruis
srv = QuietServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
results = {}
try:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch()
        try:
            for lg in a.lang.split(','):
                pg = b.new_page()
                errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
                url = f'http://127.0.0.1:{port}/tools/niveau-check.html?lang={lg}' + (f'&ids={a.ids}' if a.ids else '')
                pg.goto(url, wait_until='load', timeout=120000)
                pg.wait_for_function('window.__result || /fout|Error/.test(document.getElementById("out").textContent)', timeout=900000)
                res = pg.evaluate('window.__result')
                if not res: sys.exit('niveau-check: de pagina gaf geen resultaat. ' + ' / '.join(errs[:3]))
                results[lg] = res; pg.close()
        finally:
            b.close()
finally:
    srv.shutdown(); srv.server_close()

ok = set() if a.alles else load_ok()
new, known, allkeys = [], 0, []
for lg, res in results.items():
    for r in res['rows']:
        k = key(r, lg); allkeys.append((k, r, lg))
        if k in ok: known += 1; continue
        new.append((lg, r))

if a.basis:
    with open(OKF, 'w', encoding='utf-8') as f:
        f.write('# Gekende meldingen van tools/niveau-check.py (de stand bij het opslaan met --basis).\n'
                '# Wat hier staat, meldt het script niet meer: zo vallen NIEUWE problemen op. Het is geen goedkeuring:\n'
                '# py -3.12 tools/niveau-check.py --alles toont ook deze lijst. Los je er een op, verwijder dan de regel.\n'
                '# Formaat: animatie|taal|niveau|plaats|soort|woord   # voorbeeldtekst\n')
        for k, r, lg in sorted(allkeys, key=lambda x: x[0]):
            f.write(f"{k}    # {r['tekst'][:80]}\n")
    print(f'{len(allkeys)} meldingen opgeslagen als gekend in tools/niveau-check-ok.txt')
    sys.exit(0)

new.sort(key=lambda x: (x[1]['id'], x[1]['step'], x[1]['lvl'], x[0]))
for lg, r in new:
    st = 'kort' if r['step'] < 0 else f"stap {r['step']}"
    org = f"   [sleutel: {r['id']}|{r['orig']}]" if r.get('orig') else (f"   [sleutel: {r['id']}|{r['tekst']}]" if r['waar'] == 'figuur' else '')
    print(f"{r['id']} · {st} · {r['lvl']} · {lg} · {r['waar']} · {r['soort']} «{r['detail']}» · {r['tekst'][:110]}{org}")
tot = sum(r['scenes'] for r in results.values()); fe = sum(r['errors'] for r in results.values())
print(f"\n{len(new)} nieuwe meldingen" + (f", {known} gekend (tools/niveau-check-ok.txt)" if known else '')
      + f" · {tot} animatie-talen nagekeken" + (f" · {fe} fouten bij het tekenen" if fe else ''))
sys.exit(1 if new else 0)
