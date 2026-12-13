"""Create a private, consistent SQLite backup. Never upload it to public hosting."""
import argparse, os, sqlite3, tempfile, hashlib
from pathlib import Path

def backup(source: Path, destination: Path):
    source, destination = source.resolve(), destination.resolve()
    if not source.is_file() or source == destination or destination.exists():
        raise ValueError('Existing source and a new destination are required')
    destination.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(prefix='.backup-',dir=destination.parent)
    os.close(fd)
    try:
        with sqlite3.connect(source.as_uri()+'?mode=ro',uri=True) as src, sqlite3.connect(tmp) as dst:
            src.backup(dst)
            if dst.execute('PRAGMA integrity_check').fetchone()[0]!='ok':
                raise ValueError('Backup integrity check failed')
            if dst.execute('PRAGMA foreign_key_check').fetchone():
                raise ValueError('Backup foreign key check failed')
        os.chmod(tmp,0o600)
        os.link(tmp,destination) # atomic, does not overwrite an existing backup
        return hashlib.sha256(destination.read_bytes()).hexdigest()
    finally:
        Path(tmp).unlink(missing_ok=True)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('source',type=Path);p.add_argument('destination',type=Path);a=p.parse_args()
    print(backup(a.source,a.destination),a.destination.name)
