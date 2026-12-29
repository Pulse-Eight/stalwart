#!/usr/bin/env python3
"""Puts Pulse-Eight's logo, colours and British English into the emails and public pages.
Run from the top of the source after merging a new version, then build. Safe to run twice."""
import base64, glob, gzip, hashlib, os, re, struct, sys
T = 'resources/html-templates/'
COLOURS = {  # Stalwart's -> ours
    'db2d54': '0f7a80', 'c12148': '0b6166', 'e8476b': '128389', 'bf1f45': '0f7a80', 'fbe7ea': 'def1f2', 'f7d5db': 'c6e6e8',
    'ff8199': '5fd3d8', '2f1a21': '142a2c', '45212d': '17383a', 'f5f2ec': 'f1f5f6', 'fffdf9': 'ffffff', 'ece6dc': 'dbe5e7',
    'efe9df': 'e9f3f4', 'e7e0d4': 'd9e7e9', '1c1a17': '17282b', '5a534b': '46585c', '6b645b': '566a6e',
}
png = open('p8/logo.png', 'rb').read(); W, H = struct.unpack('>II', png[16:24]); b64 = base64.b64encode(png).decode()
SVG = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-label="Pulse-Eight"><image width="{W}" height="{H}" href="data:image/png;base64,{b64}"/></svg>'
SITE = 'https://www.pulse-eight.com'
old_hash = open(T + 'ui.hash').read().strip()

def colours(s):
    for a, b in COLOURS.items():
        s = re.sub('#' + a, '#' + b, s, flags=re.I)
        dec = [str(int(a[i:i + 2], 16)) for i in (0, 2, 4)]; new = [str(int(b[i:i + 2], 16)) for i in (0, 2, 4)]
        s = re.sub(r'\b' + r'(\s*,\s*|\s+)'.join(dec) + r'\b', lambda m: new[0] + m[1] + new[1] + m[2] + new[2], s)
    return s

def page(s):
    s = colours(s)
    s = re.sub(r"var LOGO = '<svg.*?</svg>';", lambda m: "var LOGO = '" + SVG + "';", s, flags=re.S)       # readable script
    s = re.sub(r"""(['"])<svg xmlns="http://www\.w3\.org/2000/svg" viewBox="(?:95 84 500 90|0 0 \d+ \d+)" role="img" aria-label="(?:Stalwart|Pulse-Eight)".*?</svg>\1""", lambda m: "'" + SVG + "'", s, flags=re.S)
    s = re.sub(r'(\.logo-wrap svg\s*\{\s*display:\s*block;\s*height:\s*)1\.75rem', r'\g<1>2.75rem', s)
    return s.replace('https://stalw.art', SITE)

files = {}
for f in sorted(glob.glob(T + '*')):
    if os.path.isdir(f) or f.endswith('ui.hash'): continue
    raw = open(f, 'rb').read(); z = f.endswith('.gz')
    files[f] = (z, raw, page((gzip.decompress(raw) if z else raw).decode('utf-8')))
new_hash = hashlib.sha256(''.join(s.replace(old_hash, '') for _, _, s in files.values()).encode()).hexdigest()[:len(old_hash)]
for f, (z, raw, s) in files.items():
    out = s.replace(old_hash, new_hash).encode('utf-8')
    if out != (gzip.decompress(raw) if z else raw): open(f, 'wb').write(gzip.compress(out, 9, mtime=0) if z else out)
open(T + 'ui.hash', 'w', newline='').write(new_hash)

def edit(path, fn):
    s = open(path, encoding='utf-8', newline='').read(); n = fn(s)
    if n != s: open(path, 'w', encoding='utf-8', newline='').write(n)

def words(s):
    out, powered = [], False
    for line in s.split('\n'):
        if line and not line[0].isspace(): powered = line.startswith('brand.powered_by')
        m = re.match(r'(  [a-z]{2}-[A-Z]{2}: )(.*)$', line)
        if m and powered: line = m[1] + 'Pulse-Eight Limited'
        elif m and m[1] == '  en-US: ':
            t = re.sub(r'(?<!\{)\b([Oo]rgani|[Aa]uthori)z', r'\1s', m[2]); t = t.replace('e-mail', 'email'); line = m[1] + t
        out.append(line)
    return '\n'.join(out)
edit('resources/locales/i18n.yml', words)

rgb = lambda h: '[' + ', '.join('0x' + h[i:i + 2] for i in (0, 2, 4)) + ']'
def palette(s):
    for a, b in COLOURS.items(): s = s.replace(rgb(a), rgb(b))
    return s
edit('crates/common/src/brand/color.rs', palette)
edit('crates/common/src/lib.rs', lambda s: re.sub(r'(pub const DEFAULT_LOGO_BASE64: &str = ").*?(";)', lambda m: m[1] + '\\r\\n\\\n'.join(b64[i:i + 76] for i in range(0, len(b64), 76)) + m[2], s, flags=re.S))
# English text carries British dates
edit('crates/groupware/src/scheduling/format.rs', lambda s: s.replace(
    'let icu_locale = IcuLocale::try_from_str(locale.name).unwrap_or(locale!("en-US"));',
    'let icu_locale = match locale.name {\n            "en-US" => locale!("en-GB"),\n            name => IcuLocale::try_from_str(name).unwrap_or(locale!("en-GB")),\n        };'))

bad = []
for f in sorted(glob.glob(T + '*')):
    if os.path.isdir(f): continue
    raw = open(f, 'rb').read(); s = (gzip.decompress(raw) if f.endswith('.gz') else raw).decode('utf-8')
    for w in ['stalw.art', '95 84 500 90', 'aria-label="Stalwart"', old_hash if old_hash != new_hash else '\0'] + ['#' + a for a in COLOURS]:
        if w.lower() in s.lower() and 'SPDX' not in s[max(0, s.lower().find(w.lower()) - 90):s.lower().find(w.lower())]: bad.append((f, w))
print('hash', old_hash, '->', new_hash, '| left over:', bad)
sys.exit(bool(bad))
