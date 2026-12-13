"""Run private local staging. Prints a fresh admin key each run; no real payments."""
import os,secrets,sys,subprocess
from pathlib import Path
root=Path(__file__).resolve().parent;key=secrets.token_urlsafe(36)
env={**os.environ,'ADMIN_KEY':key,'TEST_MODE':'1','HOST':'127.0.0.1','PORT':'8080','APP_ORIGIN':'http://127.0.0.1:8080','DB_PATH':str(root/'data'/'staging.sqlite3')}
print('Customer: http://127.0.0.1:8080/\nTest admin: http://127.0.0.1:8080/#admin\nTemporary admin key: '+key+'\nUse test accounts only. No real payments.',flush=True)
subprocess.run([sys.executable,str(root/'server/app.py')],env=env,cwd=root,check=True)
