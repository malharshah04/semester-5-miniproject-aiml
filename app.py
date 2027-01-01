"""Opens the answer sheet in your browser. Nothing to install: it only serves the docs folder."""

import functools
import http.server
import threading
import webbrowser
from pathlib import Path

PORT = 8000
FOLDER = Path(__file__).parent / "docs"


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".woff2": "font/woff2"}

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    server = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Handler, directory=str(FOLDER)))
    print(f"Open http://localhost:{PORT} (Ctrl+C to stop)")
    threading.Timer(0.5, webbrowser.open, [f"http://localhost:{PORT}"]).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
