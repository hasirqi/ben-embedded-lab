"""Serve test checkout locally and run real Chromium tests sequentially."""
import os,sys,subprocess,threading
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
root=Path(__file__).resolve().parent.parent
os.chdir(root)
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
env={**os.environ,'BEN_TEST_URL':f'http://127.0.0.1:{server.server_port}/?tool=canoe#bench'}
try:
    for name,args in [('browser-validation.py',[]),('browser-release.py',[sys.argv[1]]),('browser-boundary.py',[]),('browser-offline.py',[]),('browser-v14-dev.py',[]),('browser-v15-dev.py',[])]:
        subprocess.run([sys.executable,str(root/'tests'/name),*args],env=env,check=True)
finally:server.shutdown()
