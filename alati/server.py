# npm start: lokalni server bez automatskog osvezavanja; F5 uvek ucitava poslednje izmene
import functools, http.server, os

PORT = 8000

class Rukovalac(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # bez ovoga pregledac posle izmene ume da zadrzi staru kopiju modula
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def log_request(self, *_):
        pass

class Server(http.server.ThreadingHTTPServer):
    allow_reuse_address = False  # na Windowsu bi se inace dva servera tiho pokrenula na istom portu

koren = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
try:
    with Server(('127.0.0.1', PORT), functools.partial(Rukovalac, directory=koren)) as server:
        print(f'http://localhost:{PORT}  (Ctrl+C za kraj)', flush=True)
        server.serve_forever()
except KeyboardInterrupt:
    pass
except OSError as e:
    raise SystemExit(f'Port {PORT} nije dostupan, verovatno je server već pokrenut: {e}')
