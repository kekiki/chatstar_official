"""Render/check the public agreement from the same UTF-8 text the app displays."""
from hashlib import sha256
from html import escape
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
version = sys.argv[1]
assert re.fullmatch(r'v[1-9][0-9]{0,7}', version)
folder = root / 'host-agreement' / version
source = (folder / 'agreement.txt').read_bytes()
intro, *sections = source.decode('utf-8').strip().split('\n\n')
title, edition = intro.split('\n', 1)
body = f'      <p class="legal-meta">{escape(edition)}</p>\n'
for section in sections:
    heading, paragraph = section.split('\n', 1)
    body += f'      <h2>{escape(heading)}</h2>\n      <p>{escape(paragraph)}</p>\n\n'
body += ('      <p><a href="../../privacy_policy.html">Privacy Policy</a> · '
         '<a href="agreement.txt">Plain text</a> · '
         '<a href="mailto:nilingqi623@gmail.com">Email the ChatStar team</a></p>\n')
page = (root / 'registration.html').read_text()
page = re.sub(r'((?:href|src)=")(?!https?:|mailto:|#)([^"\s]+)', r'\1../../\2', page)
page = re.sub(r'<meta name="description"\s+content="[^"]+">',
              '<meta name="description" content="ChatStar Host Cooperation Agreement">', page)
page = page.replace('Registration Agreement - ChatStar', title + ' - ChatStar')
page = page.replace('class="active" href="../../registration.html"', 'href="../../registration.html"')
page = re.sub(r'(<h1>).*?(</h1>)', lambda m: m[1] + escape(title) + m[2], page, count=1)
page = re.sub(r'(<h1>[^<]*</h1>\n).*?(    </div>\s*</main>)',
              lambda m: m[1] + body + m[2], page, count=1, flags=re.S)
assert body in page and '<h2>1. Account' not in page
if '--check' in sys.argv:
    assert (folder / 'index.html').read_text() == page, 'Public HTML and app text differ'
else:
    (folder / 'index.html').write_text(page)
print(f'{version} {sha256(source).hexdigest()}')
