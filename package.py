from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
target=Path('dist/engchou-source.zip')
with ZipFile(target,'w',ZIP_DEFLATED) as z:
    for f in [Path('README.md'), Path('check.cjs'),Path('package.py'),*sorted(Path('dist').iterdir())]:
        if f.is_file() and f!=target and not f.name.startswith('.'):
            z.write(f)
