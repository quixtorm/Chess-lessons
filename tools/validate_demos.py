"""Checks every lesson demo in app/www/demos.js with python-chess.
Usage: python -I tools/validate_demos.py app/www/demos.js app/www/attackdemos.js app/www/lessons.js app/www/calc.js app/www/attack.js
(files ending in "demos.js" hold demos, the others lessons)
"""
import json, re, sys
import chess

demos = {}
for f in [a for a in sys.argv[1:] if a.endswith("demos.js")]:
    txt = open(f, encoding="utf-8").read()
    demos.update(json.loads(txt[txt.index("{"): txt.rindex("}") + 1]))
lessons_files = [a for a in sys.argv[1:] if not a.endswith("demos.js")]
lesson_ids = [i for f in lessons_files for i in re.findall(r'\{ id: "(\w+)", title', open(f, encoding="utf-8").read())]

def mate_in(b, n):
    for m in list(b.legal_moves):
        b.push(m)
        if b.is_checkmate():
            b.pop(); return m
        ok = n > 1 and not b.is_game_over()
        if ok:
            for r in list(b.legal_moves):
                b.push(r)
                if mate_in(b, n - 1) is None: ok = False
                b.pop()
                if not ok: break
        b.pop()
        if ok: return m
    return None

def perpetual(b, depth, path):
    key = b.board_fen()
    if key in path: return True
    if depth == 0: return False
    for m in [m for m in b.legal_moves if b.gives_check(m)]:
        b.push(m)
        ok = not b.is_game_over()
        if ok:
            for r in list(b.legal_moves):
                b.push(r)
                if not perpetual(b, depth - 1, path | {key}): ok = False
                b.pop()
                if not ok: break
        b.pop()
        if ok: return True
    return False

errors = 0
def err(lid, msg):
    global errors
    errors += 1
    print(f"  FAIL {lid}: {msg}")

for lid in lesson_ids:
    if lid not in demos: err(lid, "no demo")
for lid, d in demos.items():
    b = chess.Board(d["fen"])
    if not b.is_valid(): err(lid, f"invalid FEN {b.status()}"); continue
    start = b.copy()
    for i, st in enumerate(d["steps"]):
        for a in st.get("arrows", []):
            a = a.split(":")[0]
            if not re.fullmatch(r"[a-h][1-8][a-h][1-8]", a): err(lid, f"bad arrow {a}")
        for m in st.get("marks", []):
            if not re.fullmatch(r"[a-h][1-8]", m.split(":")[0]): err(lid, f"bad mark {m}")
        for u in st.get("move", "").split():
            mv = chess.Move.from_uci(u)
            if mv not in b.legal_moves:
                err(lid, f"step {i}: illegal {u} in {b.fen()}"); break
            b.push(mv)
    if d.get("mate") and not b.is_checkmate(): err(lid, "final position is not checkmate")
    if lid == "mate3":
        if mate_in(start.copy(), 2) or not mate_in(start.copy(), 3): err(lid, "not a true mate in 3")
    print(f"ok   {lid:12s} {len(d['steps'])} steps{'  (mate)' if d.get('mate') else ''}")
print("ERRORS:", errors)
sys.exit(1 if errors else 0)
