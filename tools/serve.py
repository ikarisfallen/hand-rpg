"""Development server for Hand RPG.

Serves the project folder with caching turned off, and answers /__stamp with the time the
newest page file changed. The page polls that and reloads itself when it moves.

    python tools/serve.py [port=5175]
"""
import http.server
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WATCHED = (".html", ".js", ".css")


def stamp():
    newest = 0
    for name in os.listdir(ROOT):
        if name.endswith(WATCHED):
            newest = max(newest, os.stat(os.path.join(ROOT, name)).st_mtime_ns)
    return newest


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        if self.path.startswith("/__stamp"):
            body = str(stamp()).encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/plain")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):
        if "/__stamp" not in str(args[0] if args else ""):
            super().log_message(fmt, *args)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5175
    print(f"Hand RPG on http://localhost:{port}")
    http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
