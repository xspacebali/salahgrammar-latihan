# Builds the practice-site data from a finished book.
# Usage: ~/.venvs/jp/bin/python tools/make_site.py jp1
#   - copies the book's audio to audio/<code>/ (public, file names are random hashes)
#   - writes data/<code>-sample.json  (free lessons, public)
#   - writes server/private/latihan-<code>-content.json (full book, upload to Google Drive; NEVER commit)
import os, sys, json, shutil

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DCIM = os.path.dirname(SITE)
BOOKS = {
    'jp1': dict(src=os.path.join(DCIM, 'japanese', 'out', 'dasar', 'site', 'jp1.json'),
                audio=os.path.join(DCIM, 'japanese', 'audio', 'dasar'), free=(1, 2)),
}

def main(code):
    b = BOOKS[code]
    data = json.load(open(b['src']))
    ids = set()
    def walk(x):
        if isinstance(x, dict):
            for k, v in x.items():
                if k == 'a' and isinstance(v, str): ids.add(v)
                else: walk(v)
        elif isinstance(x, list):
            for v in x: walk(v)
    walk(data)
    adir = os.path.join(SITE, 'audio', code); os.makedirs(adir, exist_ok=True)
    have = missing = 0
    for a in sorted(ids):
        s = os.path.join(b['audio'], a + '.mp3')
        if os.path.exists(s):
            d = os.path.join(adir, a + '.mp3')
            if not os.path.exists(d) or os.path.getsize(d) != os.path.getsize(s): shutil.copy2(s, d)
            have += 1
        else: missing += 1
    sample = dict(data); sample['lessons'] = [L for L in data['lessons'] if L['n'] in b['free']]
    sample['sample'] = True; sample['total'] = len(data['lessons'])
    sample['outline'] = [dict(n=L['n'], title=L['title'], unit=L['unit']) for L in data['lessons']]
    json.dump(sample, open(os.path.join(SITE, 'data', code + '-sample.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    pdir = os.path.join(SITE, 'server', 'private'); os.makedirs(pdir, exist_ok=True)
    full = dict(data); full['total'] = len(data['lessons'])
    json.dump(full, open(os.path.join(pdir, 'latihan-' + code + '-content.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f'{code}: {len(data["lessons"])} lessons, audio {have} copied, {missing} missing')

if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'jp1')
