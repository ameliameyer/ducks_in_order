"""Structural QA, not academic certification. Run from any directory."""
import ast
import csv
import json
import re
import subprocess
import sys
import tempfile
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote

ROOT = Path(__file__).resolve().parents[1]
errors, review = [], []
def require(condition, message):
    if not condition:
        errors.append(message)
def load(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))
catalog = load("data/catalog.json")
academy = load("data/academy.json")
ids = [x["id"] for x in catalog]
by_id = {x["id"]: x for x in catalog}
require(len(ids) == len(set(ids)), "Duplicate catalog IDs")
path_ids = [i for stage in academy for i in stage["lessons"]]
require(len(path_ids) == len(set(path_ids)), "Duplicate Academy IDs")
for i in path_ids:
    require(i in by_id and by_id[i]["status"] == "ready", f"Missing/unready Academy lesson: {i}")
compiled = 0
for row in catalog:
    if row["status"] != "ready":
        continue
    i = row["id"]
    file = ROOT / row["file"]
    if not file.is_file():
        errors.append(f"Missing lesson file {i}")
        continue
    d = json.loads(file.read_text(encoding="utf-8"))
    for field in ("concept", "example", "breakdown", "practice", "answer"):
        require(bool(d.get(field)), f"{i}: missing {field}")
    bank = d.get("questions") or [d.get("check")]
    for q in bank:
        valid = isinstance(q, dict) and isinstance(q.get("question"), str) and isinstance(q.get("options"), list) and len(q["options"]) >= 2 and type(q.get("correct")) is int and 0 <= q["correct"] < len(q["options"])
        if not valid:
            review.append(f"{i}: invalid or missing quiz question")
    # Lesson examples can be SQL, prose, pseudocode or mixed language.
    # Only detect clear Python imports; compilation does not execute code.
    for label, code in (("example", d.get("example")), ("deep_dive", (d.get("deep_dive") or {}).get("code"))):
        if not isinstance(code, str) or not re.search(r"(?m)^\s*(?:from\s+[A-Za-z_][\w.]*\s+import\s|import\s+[A-Za-z_])", code):
            continue
        try:
            ast.parse(code)
            compiled += 1
        except SyntaxError as exc:
            review.append(f"{i}/{label}: Python candidate syntax: {exc.msg} at line {exc.lineno}")
assessments = load("data/cumulative-assessments.json")
test_ids = [x["id"] for x in assessments if "id" in x]
require(len(test_ids) == len(set(test_ids)), "Duplicate assessment IDs")
for a in assessments:
    if "sections" not in a:
        continue
    require(sum(s["points"] for s in a["sections"]) == 100, f"{a['id']}: total != 100")
    for s in a["sections"]:
        require(sum(n for _, n in s["rubric"]) == s["points"], f"{a['id']}/{s['title']}: rubric mismatch")
        require(bool(s.get("solution")), f"{a['id']}: missing solution")
capstones = load("data/capstones.json")
for p in capstones:
    for i in p["topics"]:
        require(i in by_id, f"{p['id']}: unknown prerequisite {i}")
    scores = [int(re.search(r"\((\d+)\)$", r).group(1)) for r in p["rubric"]]
    require(sum(scores) == 100, f"{p['id']}: rubric mismatch")
class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in ("href", "src") and value:
                self.links.append(value)
for file in ROOT.glob("*.html"):
    parser = Links()
    parser.feed(file.read_text(encoding="utf-8"))
    for link in parser.links:
        u = urlsplit(link)
        if u.scheme or u.netloc or not u.path or u.path.startswith("/"):
            continue
        require((file.parent / unquote(u.path)).exists(), f"{file.name}: missing local link {link}")
# Execute trusted repository generator in a disposable directory.
with tempfile.TemporaryDirectory() as tmp:
    folder = Path(tmp)
    generator = folder / "generate_capstone_data.py"
    generator.write_bytes((ROOT / "datasets/generate_capstone_data.py").read_bytes())
    subprocess.run([sys.executable, str(generator)], check=True, timeout=30)
    expected = {"customers.csv":1200, "churn.csv":2400, "clv.csv":2400, "experiment.csv":8000, "demand.csv":208, "score_input.csv":301}
    snapshot = {}
    for name, count in expected.items():
        path = folder / "capstone_data" / name
        snapshot[name] = path.read_bytes()
        with path.open(newline="", encoding="utf-8") as f:
            rows = list(csv.DictReader(f))
        require(len(rows) == count, f"{name}: incorrect row count")
        require(all(None not in row and all(v is not None for v in row.values()) for row in rows), f"{name}: malformed CSV")
        if name == "experiment.csv":
            require(Counter(r["assigned_arm"] for r in rows) == {"A":4000,"B":4000}, "Experiment assignment mismatch")
        if name == "score_input.csv":
            require(len({r["customer_id"] for r in rows}) == 300, "Expected duplicate fixture missing")
            require(any(r["contribution_90d"] == "" for r in rows), "Expected missing fixture absent")
    subprocess.run([sys.executable, str(generator)], check=True, timeout=30)
    for name, contents in snapshot.items():
        require((folder / "capstone_data" / name).read_bytes() == contents, f"{name}: nondeterministic generation")
print(f"Catalog: {len(ids)}; Academy: {len(path_ids)}; assessments: {len(assessments)}; capstones: {len(capstones)}")
print(f"Python candidates compiled: {compiled}; review flags: {len(review)}; structural failures: {len(errors)}")
for msg in review:
    print("REVIEW:", msg)
for msg in errors:
    print("ERROR:", msg)
sys.exit(bool(errors))
