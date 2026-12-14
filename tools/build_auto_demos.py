"""Builds app/www/attackdemos.js: Coach Knight demos for the Attack lessons (and the attacking lessons
that replaced the old defensive ones), each one a real game position from the Lichess puzzle DB (CC0).
For every lesson the most popular puzzle of the right pattern near the bottom of the lesson's rating band is
picked (never one used in a problem set), and the steps are written from its solution line.

Usage: python -I tools/build_auto_demos.py <puzzles.csv.zst> app/www/attackdemos.js <already-used .js files...>
"""
import io, json, os, re, sys
import chess, zstandard
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from attack_patterns import patterns

src, out, *used_files = sys.argv[1:]
used = set()
for fn in used_files:
    used.update(re.findall(r'\["([0-9A-Za-z]{5})",', open(fn, encoding="utf-8").read()))

# id: (themes, pattern, band, plies, intro, idea, moral)
SPEC = {
    "at_rules": (["kingsideAttack"], "nosac", (1000, 1300), (4, 6),
                 "An attack in progress. Count the attackers near the enemy king, then the defenders.",
                 "My pieces outnumber his defenders, so the forcing move wins.",
                 "More attackers than defenders + open lines + every move a threat = a winning attack."),
    "at_queen": (["sacrifice", "mate"], "queen", (900, 1200), (4, 6),
                 "Look at the enemy king: which squares can it still use?",
                 "The queen goes where it can be taken. Taking it opens the way for the other pieces.",
                 "Material doesn't matter when the king is mated. Look at the position AFTER the queen is taken."),
    "at_hfile": (["sacrifice"], "hfile", (1100, 1400), (4, 6),
                 "The h-file is open toward the enemy king. Who controls the escape squares?",
                 "The heavy piece crashes in on the h-file.",
                 "Sacrifice on the h-file when the next piece is ready to check: the king can't escape."),
    "at_decoy": (["sacrifice"], "decoy", (1100, 1400), (4, 6),
                 "Imagine the enemy king one square away. Would a mate or fork work there?",
                 "The bait: this sacrifice forces the king (or the defender) onto the fatal square.",
                 "Think backwards: first the mating picture, then the sacrifice that drags the king into it."),
    "at_f7": (["sacrifice"], "f7", (1300, 1650), (4, 6),
              "The weak point f7 (f2) is guarded only by the king.",
              "The sacrifice on the weak point drags the king out.",
              "f7/f2 is the oldest target in chess: sacrifice there when your next move comes with check or a fork."),
    "at_knight": (["sacrifice"], "knight", (1200, 1550), (4, 6),
                  "Look at the pawns in front of the king. Which lines would open if one of them captured?",
                  "The knight jumps where a pawn or piece can take it.",
                  "After a knight sacrifice, use the line that opened immediately."),
    "at_greek": (["sacrifice"], "greek", (1400, 1800), (4, 8),
                 "Classic set-up: castled king, h7 (h2) guarded only by the king.",
                 "The Greek Gift: bishop takes on h7 (h2) with check.",
                 "Check Vukovic's conditions before Bxh7+: knight to g5, queen to the h-file, no defending knight on f6."),
    "at_g7": (["sacrifice"], "g7", (1400, 1750), (4, 8),
              "The g7 (g2) pawn is the king's last shelter.",
              "The piece crashes into g7 (g2).",
              "Smash g7 when your queen and bishop already aim at the dark squares around the king."),
    "at_exchange": (["sacrifice"], "exchange", (1400, 1750), (4, 8),
                    "A rook is worth more than a minor piece &mdash; usually.",
                    "The rook takes the key minor piece: an exchange sacrifice.",
                    "Give the exchange to kill the key defender or to wreck the king's pawns."),
    "at_kinghunt": (["exposedKing", "mate"], "kinghunt", (1300, 1700), (6, 10),
                    "The enemy king has left its shelter. Don't let it go back!",
                    "The hunt begins with a forcing move.",
                    "In a king hunt, every check should bring a new piece into the attack."),
    "at_quiet": (["sacrifice"], "quiet", (1500, 1900), (4, 8),
                 "No check and no capture works here... or does it?",
                 "A quiet move that puts a piece en prise, and taking it loses.",
                 "The quiet sacrifice: ask what you would play if your opponent had to pass."),
    "at_brill": (["sacrifice", "crushing"], None, (1500, 1800), (4, 6),
                 "Several forcing moves are possible. Only one is brilliant.",
                 "The brilliant move: a sound piece sacrifice.",
                 "A brilliant move gives material AND is the best move. Calculate the opponent's best answer to each candidate."),
    "a_attack": (["sacrifice", "long"], None, (1600, 1900), (6, 6),
                 "The attacker's routine: picture the target, then calculate every forcing follow-up.",
                 "First the sacrifice...",
                 "Calculate the sacrifice to the end before you touch the piece: forcing moves, best defence, final position."),
    "oppcastle": (["queensideAttack"], None, (1400, 1700), (4, 6),
                  "Kings on opposite sides: this is a race. The queenside king is the target.",
                  "Don't defend &mdash; attack the king on the queenside.",
                  "In opposite-castling positions, one tempo matters more than a pawn. Open lines toward his king."),
    "brilliant": (["sacrifice", "veryLong"], None, (1800, 2100), (8, 10),
                  "A position from a real game. A long, brilliant combination is hidden here.",
                  "It starts with a sacrifice.",
                  "Long combinations are a chain of forcing moves. Calculate them link by link."),
}

best = {k: [] for k in SPEC}  # top candidates per lesson; each demo position is used once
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
            if pid in used or rd > 85 or pop < 85 or plays < 500:
                continue
            themes = set(p[7].split())
            pats = None
            for k, (th, pat, (lo, hi), (pmin, pmax), *_) in SPEC.items():
                if not (lo <= rating <= hi and pmin <= len(moves) <= pmax and set(th) <= themes):
                    continue
                if pat:
                    if pats is None:
                        b0 = chess.Board(fen); b0.push_uci(moves[0]); pats = patterns(b0, moves, themes)
                    if pat not in pats:
                        continue
                score = pop * min(plays, 20000)
                best[k].append((score, pid, fen, moves, rating))
                best[k] = sorted(best[k], reverse=True)[:8]
    except zstandard.ZstdError as e:
        print("stream ended (truncated file is expected):", e)

demos = {}
taken = set()
for k in sorted(SPEC, key=lambda k: len(best[k])):  # lessons with fewest candidates choose first
    v = next((c for c in best[k] if c[1] not in taken), None)
    if v is None:
        print("NO DEMO for", k); continue
    taken.add(v[1])
    _, pid, fen, moves, rating = v
    intro, idea, moral = SPEC[k][4:]
    b = chess.Board(fen); b.push_uci(moves[0])
    me = b.turn
    king = chess.square_name(b.king(not me))
    sans = []
    t = b.copy()
    for u in moves[1:]:
        mv = chess.Move.from_uci(u); sans.append(t.san(mv)); t.push(mv)
    side = "White" if me else "Black"
    steps = [
        {"say": f"{side} to move (a real game, Lichess puzzle {pid}). {intro}", "marks": [king + ":r"]},
        {"say": f"Candidate: <b>{sans[0]}</b>. {idea}", "arrows": [moves[1][:4] + ":g"]},
        {"move": moves[1], "say": f"<b>{sans[0]}!</b>" + (" Check!" if "+" in sans[0] else "") + " Now every reply must be checked."},
    ]
    rest = moves[2:]
    for i in range(0, len(rest), 2):
        pair = rest[i:i + 2]
        s_opp = sans[1 + i]
        s_me = sans[2 + i] if len(pair) > 1 else None
        say = f"He answers <b>{s_opp}</b>" + (f", and <b>{s_me}</b>" if s_me else "") + "."
        if s_me and "#" in s_me:
            say += " Checkmate!"
        steps.append({"move": " ".join(pair), "say": say})
    steps.append({"say": moral})
    d = {"fen": b.fen(), "orient": "w" if me else "b", "steps": steps}
    if t.is_checkmate():
        d["mate"] = True
    demos[k] = d
    print(f"{k:12s} {pid} {rating} {' '.join(sans)}")

with open(out, "w", encoding="utf-8") as f:
    f.write("// Demos for the Attack lessons: real positions from the Lichess puzzle database (CC0). Generated by tools/build_auto_demos.py\n")
    f.write("Object.assign(window.DEMOS, " + json.dumps(demos, indent=0, ensure_ascii=False) + ");\n")
print("wrote", out, len(demos), "demos")
