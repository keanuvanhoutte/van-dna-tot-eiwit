"""Ingekorte PDB-kopie (alleen CA/P, één bolletje per bouwsteen) vervangen door een ruggengraatkopie, zodat 3Dmol een
echte cartoon kan tekenen (helices als spiralen, beta-strengen als pijlen, RNA/DNA als band).

    py -3.12 tools/pdb-ruggengraat.py 7QXA 6RO4 ...
    py -3.12 tools/pdb-ruggengraat.py --licht 6ZTJ 5AFI   # RNA/DNA enkel P + OP2: band zonder sporten (grote ribosomen)

- Haalt het volledige mmCIF van RCSB (files.rcsb.org) en houdt per eiwit N, CA, C, O en per nucleotide de
  suiker-fosfaatketen + N1/N3 (voor de sporten) over (alternatieve conformatie A, model 1, geen waterstof).
- De bestaande kopie in data/pdb kan gedraaid zijn of hernoemde ketens hebben (bv. 7RFW: tweede kopie = B). Per keten
  in de bestaande kopie zoeken we de keten in het origineel met dezelfde residuen en berekenen we met Kabsch de starre
  beweging (CA/P-paren); die passen we toe op de ruggengraat. Zo blijven camera's, labels en selecties van de scènes geldig.
- Rijen uit de bestaande kopie die geen ruggengraat zijn (bv. ligand 4WI of volledige zijketens) blijven ongewijzigd.
"""
import gzip, io, sys, urllib.request
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
PROT = {'N', 'CA', 'C', 'O'}
NUC = {'P', 'OP1', 'OP2', "O5'", "C5'", "C4'", "O4'", "C3'", "O3'", "C2'", "O2'", "C1'", 'N1', 'N3'}
NUC_LICHT = {'P', 'OP2'}
NUCRES = {'A', 'C', 'G', 'U', 'DA', 'DC', 'DG', 'DT', 'DU', 'I', 'DI'}
COLS = ['group_PDB', 'id', 'type_symbol', 'label_atom_id', 'label_alt_id', 'label_comp_id', 'label_asym_id', 'label_entity_id',
        'label_seq_id', 'pdbx_PDB_ins_code', 'Cartn_x', 'Cartn_y', 'Cartn_z', 'occupancy', 'B_iso_or_equiv', 'pdbx_formal_charge',
        'auth_seq_id', 'auth_comp_id', 'auth_asym_id', 'auth_atom_id', 'pdbx_PDB_model_num']


def tok(line):
    out, i, n = [], 0, len(line)
    while i < n:
        if line[i] in ' \t': i += 1; continue
        if line[i] in '"\'':
            q = line[i]; j = i + 1
            while j < n and not (line[j] == q and (j + 1 == n or line[j + 1] in ' \t')): j += 1
            out.append(line[i + 1:j]); i = j + 1
        else:
            j = i
            while j < n and line[j] not in ' \t': j += 1
            out.append(line[i:j]); i = j
    return out


def atom_site(text):
    """(kolommen, rijen) van de _atom_site-lus"""
    cols, rows, inloop = [], [], False
    for line in text.splitlines():
        if line.startswith('_atom_site.'):
            cols.append(line.split('.', 1)[1].strip()); inloop = True; continue
        if inloop and cols:
            if line.startswith(('ATOM', 'HETATM')):
                rows.append(dict(zip(cols, tok(line))))
            elif line.startswith(('#', 'loop_', '_')):
                if rows: break
    return cols, rows


def fmt(r):
    v = [r.get(c, '?') for c in COLS]
    v = [("'" + x + "'") if ("'" not in x and ("\"" in x or ' ' in x)) else ('"' + x + '"' if "'" in x else x) for x in v]
    return ' '.join(v)


def kabsch(P, Q):
    """R, t zodat R @ p + t ≈ q"""
    pc, qc = P.mean(0), Q.mean(0)
    H = (P - pc).T @ (Q - qc)
    U, S, Vt = np.linalg.svd(H)
    d = np.sign(np.linalg.det(Vt.T @ U.T))
    R = Vt.T @ np.diag([1, 1, d]) @ U.T
    return R, qc - R @ pc


def key(r):
    return (r['auth_seq_id'], r.get('pdbx_PDB_ins_code', '?'), r['label_atom_id'])


def main(code, licht=False):
    nuc = NUC_LICHT if licht else NUC
    dst = ROOT / 'data' / 'pdb' / f'{code}.cif'
    old_text = dst.read_text(encoding='utf-8')
    header = [l for l in old_text.splitlines()[:4] if l.startswith('#') and len(l) > 2]
    _, old = atom_site(old_text)
    url = f'https://files.rcsb.org/download/{code}.cif.gz'
    raw = urllib.request.urlopen(url, timeout=120).read()
    full_text = gzip.decompress(raw).decode('utf-8')
    _, full = atom_site(full_text)
    model1 = full[0].get('pdbx_PDB_model_num', '1')
    full = [r for r in full if r.get('pdbx_PDB_model_num', '1') == model1 and r['label_alt_id'] in ('.', 'A', '?')
            and r['type_symbol'] not in ('H', 'D')]
    bychain = {}
    for r in full: bychain.setdefault(r['auth_asym_id'], []).append(r)

    def keep(r):
        if r['group_PDB'] != 'ATOM': return False
        return r['label_atom_id'] in (nuc if r['label_comp_id'] in NUCRES else PROT)

    oldchains = {}
    for r in old: oldchains.setdefault(r['auth_asym_id'], []).append(r)
    out, nid, report = [], 1, []
    for ch, rows in oldchains.items():
        anchors = {key(r): np.array([float(r['Cartn_x']), float(r['Cartn_y']), float(r['Cartn_z'])]) for r in rows
                   if r['group_PDB'] == 'ATOM' and r['label_atom_id'] in ('CA', 'P')}
        best = None
        if anchors:
            for src in ([ch] if ch in bychain else []) + [c for c in bychain if c != ch]:
                idx = {key(r): r for r in bychain[src]}
                pairs = [(idx[k], v) for k, v in anchors.items() if k in idx]
                if len(pairs) < max(3, .9 * len(anchors)): continue
                P = np.array([[float(a['Cartn_x']), float(a['Cartn_y']), float(a['Cartn_z'])] for a, _ in pairs])
                Q = np.array([v for _, v in pairs])
                R, t = kabsch(P, Q)
                rmsd = float(np.sqrt(((P @ R.T + t - Q) ** 2).sum(1).mean()))
                if best is None or rmsd < best[0]: best = (rmsd, src, R, t)
                if rmsd < .01: break
        bb = set()
        if best:
            rmsd, src, R, t = best
            if rmsd > .05: raise SystemExit(f'{code} keten {ch}: geen passend origineel (RMSD {rmsd:.3f} Å)')
            have = {(r['auth_seq_id'], r.get('pdbx_PDB_ins_code', '?')) for r in rows}
            n = 0
            for r in bychain[src]:
                if not keep(r) or (r['auth_seq_id'], r.get('pdbx_PDB_ins_code', '?')) not in have: continue
                x = R @ np.array([float(r['Cartn_x']), float(r['Cartn_y']), float(r['Cartn_z'])]) + t
                r2 = dict(r, Cartn_x=f'{x[0]:.3f}', Cartn_y=f'{x[1]:.3f}', Cartn_z=f'{x[2]:.3f}', auth_asym_id=ch,
                          label_alt_id='.', id=str(nid), pdbx_PDB_model_num='1')
                if ch != src: r2['label_asym_id'] = ch
                out.append(r2); nid += 1; n += 1; bb.add(key(r))
            report.append(f'{ch}<-{src} {rmsd:.3f}Å {n}')
        for r in rows:                                   # rest van de bestaande kopie (ligand, volledige zijketens)
            if key(r) in bb: continue
            out.append(dict(r, id=str(nid))); nid += 1
    note = (f'# Ruggengraatkopie (30-11-2026, tools/pdb-ruggengraat.py): eiwit N/CA/C/O, nucleotiden '
            + ('P + OP2, ' if licht else 'suiker-fosfaat + N1/N3, ') +
            f'zelfde ligging en ketennamen als de vorige CA/P-kopie ({len(old)} -> {len(out)} atomen)')
    text = '\n'.join([f'data_{code}', note] + ['# Vorige kopie: ' + h[2:] for h in header if 'Ruggengraatkopie' not in h] + ['#', 'loop_'] + [f'_atom_site.{c}' for c in COLS]
                     + [fmt(r) for r in out] + ['#', ''])
    dst.write_text(text, encoding='utf-8', newline='\n')
    print(code, len(old), '->', len(out), f'{len(text) // 1024} kB', '; '.join(report))


if __name__ == '__main__':
    licht = '--licht' in sys.argv
    for c in sys.argv[1:]:
        if not c.startswith('--'): main(c.upper(), licht)
