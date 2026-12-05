"""Builds app/www/puzzles.js from (a prefix of) the Lichess puzzle DB (CC0).
Usage: python -I tools/build_puzzles.py <puzzles.csv.zst> <lessons.js> <out puzzles.js>
"""
import io, json, random, re, sys
import zstandard

src, lessons_js, out = sys.argv[1:4]
PER_LESSON = 80

# Read lesson -> themes / stage band from lessons.js (simple regex parse).
text = open(lessons_js, encoding="utf-8").read()
lessons = []  # (id, themes, band)
for stage in re.split(r"\n\{\n", text)[1:]:
    band = json.loads(re.search(r"band: (\[\d+, \d+\])", stage).group(1))
    for m in re.finditer(r'\{ id: "(\w+)",.*?themes: (\[[^\]]*\])', stage, re.S):
        lessons.append((m.group(1), json.loads(m.group(2)), band))
print(len(lessons), "lessons")

cands = {lid: [] for lid, _, _ in lessons}
backup = {lid: [] for lid, _, _ in lessons}  # looser filters, used only if a lesson is short
n = 0
with open(src, "rb") as fh:
    reader = zstandard.ZstdDecompressor().stream_reader(fh, read_across_frames=True)
    tr = io.TextIOWrapper(reader, encoding="utf-8", errors="replace")
    try:
        header = tr.readline()
        for line in tr:
            p = line.rstrip("\n").split(",")
            if len(p) < 8:
                continue
            try:
                pid, fen, moves, rating, rd, pop, plays = p[0], p[1], p[2], int(p[3]), int(p[4]), int(p[5]), int(p[6])
            except ValueError:
                continue
            n += 1
            themes = set(p[7].split())
            strict = rd <= 90 and pop >= 75 and plays >= 200
            loose = rd <= 120 and pop >= 40 and plays >= 50
            if not loose:
                continue
            for lid, lt, (lo, hi) in lessons:
                if not any(set(t.split("+")) <= themes for t in lt):
                    continue
                if strict and lo <= rating <= hi:
                    cands[lid].append((pid, fen, moves, rating))
                elif lo - 300 <= rating <= hi + 200:
                    backup[lid].append((pid, fen, moves, rating))
    except zstandard.ZstdError as e:
        print("stream ended (truncated file is expected):", e)
print(n, "puzzles scanned")

rng = random.Random(2000)
used = set()
result = {}
for lid, _, (lo, hi) in lessons:
    pool = [c for c in cands[lid] if c[0] not in used]
    if len(pool) < PER_LESSON:
        extra = [c for c in backup[lid] if c[0] not in used]
        rng.shuffle(extra)
        pool += extra[:PER_LESSON - len(pool)]
        lo, hi = min([lo] + [c[3] for c in pool]), max([hi] + [c[3] for c in pool])
    rng.shuffle(pool)
    # spread evenly across the rating band
    buckets = [[] for _ in range(8)]
    for c in pool:
        buckets[min(7, (c[3] - lo) * 8 // (hi - lo + 1))].append(c)
    chosen = []
    while len(chosen) < PER_LESSON and any(buckets):
        for b in buckets:
            if b and len(chosen) < PER_LESSON:
                chosen.append(b.pop())
    rng.shuffle(chosen)
    used.update(c[0] for c in chosen)
    result[lid] = [list(c) for c in chosen]
    print(f"{lid:12s} {len(chosen):3d}  (candidates {len(cands[lid])})")

with open(out, "w", encoding="utf-8") as f:
    f.write("// Generated from the Lichess puzzle database (CC0). [id, fen, moves, rating]\n")
    f.write("window.PUZZLES=" + json.dumps(result, separators=(",", ":")) + ";\n")
print("wrote", out)
