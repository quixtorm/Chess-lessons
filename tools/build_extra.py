"""Builds rated.js (rated puzzle pool) and blind.js (few-piece puzzles for blindfold training)
from the Lichess puzzle database (CC0). Puzzles already used in lessons (puzzles.js) are skipped.
Usage: python -I tools/build_extra.py <puzzles.csv.zst> <puzzles.js> <out rated.js> <out blind.js>
"""
import io, json, random, sys
import chess, zstandard

src, lesson_js, out_rated, out_blind = sys.argv[1:5]
t = open(lesson_js, encoding="utf-8").read()
used = {p[0] for v in json.loads(t[t.index("{"): t.rindex("}") + 1]).values() for p in v}

rng = random.Random(7)
R_LO, R_HI, STEP, PER = 400, 2800, 50, 70
rated = {b: [] for b in range(R_LO, R_HI, STEP)}     # attacking puzzles
quiet = {b: [] for b in range(R_LO, R_HI, STEP)}     # other tactics
# The user's style is attacking: ~75% of rated puzzles hit the king or sacrifice, and pure defence tasks are left out.
ATTACK = {"sacrifice", "kingsideAttack", "queensideAttack", "attackingF2F7", "exposedKing", "mate", "doubleCheck"}
DEFENCE = {"defensiveMove", "equality"}
ATTACK_SHARE = 0.75
blind = {"m1": [], "tac": [], "m2": []}
LIMIT = {"m1": (8, 1700), "tac": (8, 1900), "m2": (9, 2000)}  # (max pieces, max rating)


def san_line(board, ucis):
    b = board.copy(); out = []
    for u in ucis:
        m = chess.Move.from_uci(u)
        num = f"{b.fullmove_number}." if b.turn else f"{b.fullmove_number}..."
        out.append(num + b.san(m)); b.push(m)
    return out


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
            if pid in used or rd > 90 or pop < 70 or plays < 150:
                continue
            themes = set(p[7].split())
            b = (rating - R_LO) // STEP * STEP + R_LO
            tgt = rated if themes & ATTACK else quiet
            if b in rated and not themes & DEFENCE and len(tgt[b]) < PER * 4:
                tgt[b].append([pid, fen, " ".join(moves), rating])
            kind = "m1" if "mateIn1" in themes else "m2" if "mateIn2" in themes else \
                "tac" if ("short" in themes and "mate" not in themes and "endgame" in themes) else None
            if kind and len(blind[kind]) < 2000:
                board = chess.Board(fen)
                if len(board.piece_map()) <= LIMIT[kind][0] and rating <= LIMIT[kind][1]:
                    sans = san_line(board, moves)
                    board.push_uci(moves[0])
                    blind[kind].append([pid, board.fen(), sans[0], moves[1:], sans[1:], rating])
    except zstandard.ZstdError as e:
        print("stream ended (truncated file is expected):", e)

pool = []
for b, lst in rated.items():
    rng.shuffle(lst); rng.shuffle(quiet[b])
    na = min(len(lst), round(PER * ATTACK_SHARE))
    take = lst[:na] + quiet[b][:PER - na]
    pool += take
    print(f"rated {b}-{b + STEP - 1}: {len(take)} ({na} attacking)")
pool.sort(key=lambda x: x[3])
with open(out_rated, "w", encoding="utf-8") as f:
    f.write("// Rated puzzle pool from the Lichess puzzle database (CC0). [id, fen, moves, rating], sorted by rating\n")
    f.write("window.RATED=" + json.dumps(pool, separators=(",", ":")) + ";\n")

N = {"m1": 300, "tac": 250, "m2": 250}
res = {}
for k, lst in blind.items():
    rng.shuffle(lst)
    res[k] = sorted(lst[:N[k]], key=lambda x: x[5])
    print(f"blind {k}: {len(res[k])} (candidates {len(lst)})")
with open(out_blind, "w", encoding="utf-8") as f:
    f.write("// Few-piece puzzles for blindfold training, Lichess puzzle database (CC0).\n")
    f.write("// [id, fen after opponent's move, opponent's move SAN, solution UCI, solution SAN, rating]\n")
    f.write("window.BLIND=" + json.dumps(res, separators=(",", ":")) + ";\n")
print("total rated", len(pool))
