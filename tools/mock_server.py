# Local test server: serves the site and imitates the Apps Script API at /api.
# Usage: python3 tools/mock_server.py [port]   then in the browser console on localhost:
#   localStorage.sg_api_dev = '/api'
# Test codes: JP1-TEST-0001 (2 devices), JP1-ADMIN-TEST (creator)
import http.server, json, os, sys

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CODES = {'JP1-TEST-0001': {'book': 'JP1', 'devices': []}, 'JP1-ADMIN-TEST': {'book': 'JP1', 'creator': True, 'devices': []}}

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=SITE, **k)
    def log_message(self, *a): pass
    def do_POST(self):
        if self.path != '/api': self.send_error(404); return
        req = json.loads(self.rfile.read(int(self.headers.get('Content-Length', 0))) or b'{}')
        code = str(req.get('code', '')).upper(); dev = str(req.get('device', ''))
        c = CODES.get(code)
        if not c: out = {'ok': False, 'error': 'invalid'}
        elif not c.get('creator') and dev not in c['devices'] and len(c['devices']) >= 2: out = {'ok': False, 'error': 'devices'}
        else:
            if dev not in c['devices']: c['devices'].append(dev)
            out = {'ok': True, 'book': c['book'].lower()}
            if not req.get('light'):
                out['content'] = json.load(open(os.path.join(SITE, 'server', 'private', 'latihan-' + c['book'].lower() + '-content.json')))
        b = json.dumps(out, ensure_ascii=False).encode()
        self.send_response(200); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    print(f'http://localhost:{port}/', flush=True)
    http.server.ThreadingHTTPServer(('127.0.0.1', port), H).serve_forever()
