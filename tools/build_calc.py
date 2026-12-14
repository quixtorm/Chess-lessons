"""Builds app/www/calcpz.js: problems for the Calculation section, from the Lichess puzzle DB (CC0).
Lessons, their mode, Lichess themes and rating band are read from app/www/calc.js.
Puzzles already used elsewhere in the app (puzzles.js, rated.js, blind.js) are skipped.

Modes:
  scan   - count every check / capture in the position (answer list precomputed here)
  line   - read the solution line, play it in your head, count the material at the end
  choose - pick the right move among 3 forcing candidates (decoys = other checks/captures,
           which Lichess guarantees are worse), then finish the puzzle
  blind  - solve without the pieces moving on the board
  normal - an ordinary puzzle

Lessons may also set  pattern: "greek"  (the kind of sacrifice, see attack_patterns.py) and  n: 300
(problems to keep; default 60). The same builder makes the Attack (attack.js) and Speed (speed.js) problem sets.

Usage: python -I tools/build_calc.py <puzzles.csv.zst> <lessons.js> <out.js> <VARNAME> <already-used .js files...>
  python -I tools/build_calc.py _downloads/puzzles_part.zst app/www/calc.js app/www/calcpz.js CALCPZ app/www/puzzles.js app/www/rated.js app/www/blind.js
"""
import io, json, os, random, re, sys
import chess, zstandard
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from attack_patterns import patterns

src, calc_js, out, var, *used_files = sys.argv[1:]
PER_LESSON = 60
VAL = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9, chess.KING: 0}

used = set()
for fn in used_files:
    used.update(re.findall(r'\["([0-9A-Za-z]{5})",', open(fn, encoding="utf-8").read()))
print(len(used), "puzzle ids already used elsewhere")

text = open(calc_js, encoding="utf-8").read()
lessons = []
for m in re.finditer(r'\{ id: "(\w+)", title: "[^"]*", mode: "(\w+)", themes: (\[[^\]]*\]), band: (\[\d+, \d+\]), plies: (\[\d+, \d+\])(?:, pattern: "(\w+)")?(?:, n: (\d+))?', text):
    lessons.append((m.group(1), m.group(2), json.loads(m.group(3)), json.loads(m.group(4)), json.loads(m.group(5)), m.group(6), int(m.group(7) or PER_LESSON)))
print(len(lessons), "lessons")
# rare patterns are tried first, so a puzzle goes to the most specific lesson
lessons.sort(key=lambda l: (l[5] is None or l[5] == "nosac"))


def material(b, color):
    return sum(VAL[p.piece_type] * (1 if p.color == color else -1) for p in b.piece_map().values())


def forcing(b):
    checks = [m for m in b.legal_moves if b.gives_check(m)]
    caps = [m for m in b.legal_moves if b.is_capture(m)]
    return checks, caps


def extra_for(mode, fen, moves):
    b = chess.Board(fen)
    sans = []
    t = b.copy()
    for u in moves:
        mv = chess.Move.from_uci(u)
        num = f"{t.fullmove_number}." if t.turn else f"{t.fullmove_number}..."
        sans.append(num + t.san(mv)); t.push(mv)
    b.push_uci(moves[0])  # the opponent's setup move
    me = b.turn
    if mode == "scan":
        checks, caps = forcing(b)
        if len(b.piece_map()) < 12:
            return None
        q = random.choice(["checks", "captures"])
        lst = checks if q == "checks" else caps
        if not (1 <= len(lst) <= 6):
            q = "captures" if q == "checks" else "checks"
            lst = caps if q == "captures" else checks
            if not (1 <= len(lst) <= 6):
                return None
        return {"q": q, "ans": [m.uci() for m in lst]}
    if mode == "line":
        start = material(b, me)
        e = b.copy()
        caps = 0
        for u in moves[1:]:
            mv = chess.Move.from_uci(u)
            caps += e.is_capture(mv)
            e.push(mv)
        if caps < 2:
            return None
        if e.is_checkmate():
            return {"san": sans, "diff": "mate"}
        diff = material(e, me) - start
        if not (1 <= diff <= 9):
            return None
        return {"san": sans, "diff": diff}
    if mode == "choose":
        sol = chess.Move.from_uci(moves[1])
        checks, caps = forcing(b)
        dec = []
        for m in checks + caps:
            if m != sol and m.uci() not in dec and m.to_square != sol.to_square:
                dec.append(m.uci())
        if len(dec) < 2:
            return None
        return {"dec": random.sample(dec, 2), "san": sans}
    if mode == "speed":
        return None
    return {"san": sans}


random.seed(77)
cands = {lid: [] for lid, *_ in lessons}
backup = {lid: [] for lid, *_ in lessons}  # looser quality, used only when a lesson is short
n = 0
with open(src, "rb") as fh:
    tr = io.TextIOWrapper(zstandard.ZstdDecompressor().stream_reader(fh, read_across_frames=True), encoding="utf-8", errors="replace")
    tr.readline()
    try:
        for line in tr:
            p = line.rstrip("\n").split(",")
            if len(p) < 8:
                continue
            try:
                pid, fen, moves, rating, rd, pop, plays = p[0], p[1], p[2].split(), int(p[3]), int(p[4]), int(p[5]), int(p[6])
            except ValueError:
                continue
            n += 1
            if pid in used or rd > 110 or pop < 50 or plays < 80:
                continue
            strict = rd <= 90 and pop >= 75 and plays >= 200
            themes = set(p[7].split())
            pats = None
            for lid, mode, lt, (lo, hi), (pmin, pmax), pat, per in lessons:
                bucket = cands[lid] if strict else backup[lid]
                if len(bucket) >= per * 6 or not (lo <= rating <= hi) or not (pmin <= len(moves) <= pmax):
                    continue
                if lt and not any(set(t.split("+")) <= themes for t in lt):
                    continue
                if pat:
                    if pats is None:
                        b0 = chess.Board(fen); b0.push_uci(moves[0]); pats = patterns(b0, moves, themes)
                    if pat not in pats:
                        continue
                ex = extra_for(mode, fen, moves)
                if ex is None and mode != "speed":
                    continue
                bucket.append([pid, fen, " ".join(moves), rating] + ([ex] if ex else []))
                break  # one lesson per puzzle
    except zstandard.ZstdError as e:
        print("stream ended (truncated file is expected):", e)
print(n, "puzzles scanned")

rng = random.Random(2026)
res = {}
for lid, mode, _, (lo, hi), _, pat, per in lessons:
    pool = cands[lid]
    rng.shuffle(pool)
    if len(pool) < per:
        extra = backup[lid]; rng.shuffle(extra); pool = pool + extra[:per - len(pool)]
    buckets = [[] for _ in range(6)]
    for c in pool:
        buckets[min(5, (c[3] - lo) * 6 // (hi - lo + 1))].append(c)
    chosen = []
    while len(chosen) < per and any(buckets):
        for bk in buckets:
            if bk and len(chosen) < per:
                chosen.append(bk.pop())
    rng.shuffle(chosen)
    res[lid] = chosen
    print(f"{lid:12s} {mode:7s} {str(pat or ''):9s} {len(chosen):3d}  (strict {len(cands[lid])}, loose {len(backup[lid])})")
    if len(chosen) < 30:
        print("  WARNING: too few problems")

with open(out, "w", encoding="utf-8") as f:
    f.write(f"// Problems for {os.path.basename(calc_js)} from the Lichess puzzle database (CC0). Generated by tools/build_calc.py\n")
    f.write("// [id, fen, moves, rating, extra]  extra: scan {q, ans} / line {san, diff} / choose {dec, san} / {san}; speed sets have no extra\n")
    f.write(f"window.{var}=" + json.dumps(res, separators=(",", ":"), ensure_ascii=False) + ";\n")
print("wrote", out)
