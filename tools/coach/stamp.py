#!/usr/bin/env python3
"""assets/coach/ 의 파일을 고친 뒤에 실행합니다: load.js 의 버전(V)을 파일 내용으로 맞춰 브라우저가 새 파일을 받게 합니다. 바뀐 것이 없으면 그대로 둡니다."""
import hashlib, pathlib, re
B = pathlib.Path(__file__).resolve().parents[2] / 'assets/coach'
h = hashlib.sha1(b''.join(f.read_bytes() for f in sorted(B.rglob('*')) if f.is_file() and f.name != 'load.js')).hexdigest()[:10]
p = B / 'load.js'; t = p.read_text('utf8'); n = re.sub(r"V = '\?v=\w+'", "V = '?v=%s'" % h, t)
if n != t: p.write_text(n, 'utf8')
print('눈치코치 버전', h)
