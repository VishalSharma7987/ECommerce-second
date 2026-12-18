"""Local demo server: serves the static site AND receives chatbot enquiries.

  POST /api/lead   -> validates the JSON and appends it to data/leads.jsonl
  GET  /api/leads  -> returns all saved enquiries as JSON (used by leads.html)

Run:  python server.py        (then open http://localhost:8080)
Binds to 127.0.0.1 only, so it is reachable from this computer only.
For a real website, point the bot's endpoint (FLOW.endpoint in _source/build.js)
at your own backend or a form service instead of using this file.
"""
import json
import os
import re
import sys
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(ROOT, "data")
LEADS = os.path.join(DATA_DIR, "leads.jsonl")
PORT = int(os.environ.get("PORT", "8080"))
MAX_BODY = 20_000
BLOCKED_PREFIXES = ("/data/", "/_source/", "/server.py", "/.git")

EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")
PHONE_RE = re.compile(r"^\+?\d{8,15}$")


def clean(value, limit=400):
    """Plain text only, bounded length."""
    if not isinstance(value, (str, int, float)) or isinstance(value, bool):
        return ""
    return re.sub(r"[\x00-\x1f\x7f]", " ", str(value)).strip()[:limit]


def clean_list(value, limit=12):
    if not isinstance(value, list):
        return []
    return [clean(v, 80) for v in value[:limit] if str(v).strip()]


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    # ---- helpers -------------------------------------------------------
    def _json(self, status, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _same_origin(self):
        origin = self.headers.get("Origin")
        if not origin:
            return True
        host = self.headers.get("Host", "")
        return urlsplit(origin).netloc == host

    # ---- routes --------------------------------------------------------
    def do_POST(self):
        if urlsplit(self.path).path != "/api/lead":
            return self._json(404, {"ok": False, "error": "not found"})
        if not self._same_origin():
            return self._json(403, {"ok": False, "error": "origin not allowed"})
        if "application/json" not in (self.headers.get("Content-Type") or ""):
            return self._json(415, {"ok": False, "error": "send JSON"})
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            length = 0
        if length <= 0 or length > MAX_BODY:
            return self._json(413, {"ok": False, "error": "bad size"})
        try:
            data = json.loads(self.rfile.read(length).decode("utf-8"))
            assert isinstance(data, dict)
        except Exception:
            return self._json(400, {"ok": False, "error": "invalid JSON"})

        name = clean(data.get("name"), 80)
        email = clean(data.get("email"), 120).lower()
        phone = re.sub(r"[\s\-().]", "", clean(data.get("phone"), 30))
        errors = []
        if len(name) < 2:
            errors.append("name")
        if not EMAIL_RE.match(email):
            errors.append("email")
        if not PHONE_RE.match(phone):
            errors.append("phone")
        if data.get("consent") is not True:
            errors.append("consent")
        if errors:
            return self._json(422, {"ok": False, "error": "invalid fields", "fields": errors})

        record = {
            "receivedAt": time.strftime("%Y-%m-%d %H:%M:%S"),
            "name": name,
            "email": email,
            "phone": phone,
            "channels": clean_list(data.get("channels")),
            "services": clean_list(data.get("services")),
            "stage": clean(data.get("stage"), 80),
            "requirement": clean(data.get("requirement"), 400),
            "preferredTime": clean(data.get("preferredTime"), 40),
            "consent": True,
            "page": clean(data.get("page"), 200),
            "theme": clean(data.get("theme"), 20),
            "source": "chatbot",
        }
        os.makedirs(DATA_DIR, exist_ok=True)
        with open(LEADS, "a", encoding="utf-8") as f:
            f.write(json.dumps(record, ensure_ascii=False) + "\n")
        return self._json(200, {"ok": True})

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/api/leads":
            rows = []
            if os.path.exists(LEADS):
                with open(LEADS, encoding="utf-8") as f:
                    for line in f:
                        line = line.strip()
                        if line:
                            try:
                                rows.append(json.loads(line))
                            except ValueError:
                                pass
            return self._json(200, rows)
        if path.startswith(BLOCKED_PREFIXES):
            return self.send_error(404)
        return super().do_GET()

    def log_message(self, fmt, *args):
        sys.stderr.write("%s - %s\n" % (self.log_date_time_string(), fmt % args))


if __name__ == "__main__":
    srv = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    print(f"Serving on http://localhost:{PORT}  (enquiries saved to data/leads.jsonl)  Ctrl+C to stop")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
