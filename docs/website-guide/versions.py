"""Version history, read from the app_versions rows in supabase/migrations."""
import pathlib, re

MIGRATIONS = pathlib.Path(__file__).resolve().parents[2] / 'supabase' / 'migrations'
TOKEN = re.compile(r"--[^\n]*|'((?:[^']|'')*)'|([A-Za-z_]+)|(\S)")

def _tokens(sql):
    for m in TOKEN.finditer(sql):
        if m.group(1) is not None:
            yield ('str', m.group(1).replace("''", "'"))
        elif m.group(2):
            yield ('word', m.group(2).lower())
        elif m.group(3):
            yield ('sym', m.group(3))

def _rows(sql):
    """Yield (version, {column: value}) for every row inserted into app_versions."""
    toks = list(_tokens(sql))
    i = 0
    while i < len(toks):
        if toks[i] != ('word', 'app_versions') or i == 0 or toks[i - 1] not in (('word', 'into'), ('sym', '.')) \
                or i + 1 >= len(toks) or toks[i + 1] != ('sym', '('):
            i += 1
            continue
        i += 2
        columns = []
        while toks[i] != ('sym', ')'):
            if toks[i][0] == 'word':
                columns.append(toks[i][1])
            i += 1
        i += 1
        if toks[i] != ('word', 'values'):
            continue
        i += 1
        while i < len(toks) and toks[i] == ('sym', '('):
            depth, values, current = 0, [], []
            while i < len(toks):
                kind, text = toks[i]
                if kind == 'sym' and text in '([':
                    depth += 1
                elif kind == 'sym' and text in ')]':
                    depth -= 1
                    if depth == 0:
                        break
                if kind == 'sym' and text == ',' and depth == 1:
                    values.append(current)
                    current = []
                elif kind == 'str':
                    current.append(text)
                i += 1
            values.append(current)
            row = dict(zip(columns, values))
            if row.get('version'):
                yield row['version'][0], row
            i += 1
            if i < len(toks) and toks[i] == ('sym', ','):
                i += 1
            else:
                break

def load():
    """Newest first. Items are plain strings; released_at is '' when set to now()."""
    found = {}
    for path in sorted(MIGRATIONS.glob('*.sql')):
        for version, row in _rows(path.read_text(encoding='utf-8')):
            if not re.fullmatch(r'\d+\.\d+\.\d+', version):
                continue
            found.setdefault(version, {
                'version': version,
                'date': path.name[:8],
                'released_at': (row.get('released_at') or [''])[0],
                'adds': row.get('adds', []),
                'changes': row.get('changes', []),
                'removes': row.get('removes', []),
            })
    return sorted(found.values(), key=lambda r: [int(n) for n in r['version'].split('.')], reverse=True)
