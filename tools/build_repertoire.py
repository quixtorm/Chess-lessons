"""Builds app/www/repertoire.js: opening + counter-opening lines, checked move by move with python-chess.
Lines are written like PGN: moves with {comments}. A comment belongs to the move before it.
Usage: python -I tools/build_repertoire.py app/www/repertoire.js
"""
import json, re, sys
import chess

REP = [
# ---------------------------------------------------------------- Openings: White
{"id": "italian", "group": "open", "side": "w", "name": "Italian Game",
 "who": "Played by Carlsen, Caruana, Nepomniachtchi, So",
 "intro": "1.e4 e5 2.Nf3 Nc6 3.Bc4. The bishop aims at <b>f7</b>, Black's weakest square. The modern GM plan is slow and strong: <b>c3 + d3</b>, castle, Re1, then d4 or a kingside attack with Nbd2-f1-g3.",
 "lines": [
  ("Giuoco Pianissimo (3...Bc5)",
   "1.e4 {Take the centre and open lines for the queen and the bishop.} e5 2.Nf3 {Develop with tempo: e5 is attacked.} Nc6 "
   "3.Bc4 {The Italian bishop eyes f7.} Bc5 4.c3 {Prepares d4 and gives the bishop a retreat square on c2.} Nf6 "
   "5.d3 {The modern GM choice: protect e4 and build slowly.} d6 6.O-O O-O 7.Re1 {The rook supports e4 and a future d4.} a6 "
   "8.a4 {Stop ...b5 from chasing our bishop.} Ba7 9.h3 {Take g4 away from Black's pieces. Next: Nbd2-f1-g3.}"),
  ("Two Knights (3...Nf6 4.d3)",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 {The Two Knights: Black attacks e4.} 4.d3 {Just protect e4. Calm and strong.} "
   "Be7 {If 4...Bc5, play 5.c3 &mdash; the same setup as the first line.} 5.O-O O-O 6.Re1 d6 7.c3 {Our pawn triangle c3-d3-e4 again.} "
   "Na5 {Black hunts the bishop.} 8.Bb5 {Keep it! From b5 it can come back to c2.} a6 9.Ba4 b5 10.Bc2 {The bishop stays on the b1-h7 attacking diagonal.}"),
  ("Knight Attack (4.Ng5)",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 {Aggressive: knight and bishop both hit f7.} d5 {Black's only good defence.} "
   "5.exd5 Na5 {The correct reply. Black gives a pawn for quick development.} 6.Bb5+ c6 7.dxc6 bxc6 8.Be2 {Retreat and keep the extra pawn.} "
   "h6 9.Nf3 e4 10.Ne5 Bd6 11.d4 {Support the knight. We are a pawn up &mdash; consolidate with c3, O-O and f4.}"),
  ("Fried Liver trap (5...Nxd5?)",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5? {A very common club mistake!} 6.Nxf7! {The Fried Liver sacrifice.} "
   "Kxf7 7.Qf3+ {Check, and the d5 knight is attacked.} Ke6 {The king must defend its knight.} 8.Nc3 {Pile up on the pinned knight.} "
   "Nb4 9.a3 Nxc2+ 10.Kd1 Nxa1 11.Nxd5 {Forget the rook &mdash; Black's king is stuck in the centre and White's attack is crushing.}"),
  ("Hungarian (3...Be7)",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Be7 {The Hungarian: solid but passive.} 4.d4 {Against a passive move, grab the centre at once!} "
   "d6 5.d5 {Gain space and kick the knight.} Nb8 6.Bd3 {Clear the way for c4.} Nf6 7.c4 {Clamp the centre.} O-O 8.Nc3 {A big space advantage for White.}"),
  ("Trap 3...Nd4?!",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nd4 {A trick! 4.Nxe5? Qg5! hits e5 and g2 and Black wins.} 4.Nxd4 {Simply trade the knight.} "
   "exd4 5.O-O d6 6.c3 {Open lines while Black's pieces sleep.} dxc3 7.Nxc3 {A big lead in development.}"),
 ]},
# ---------------------------------------------------------------- Openings: Black
{"id": "qgd", "group": "open", "side": "b", "name": "Queen's Gambit Declined",
 "who": "Played by Carlsen, Kramnik, Anand, Ding Liren",
 "intro": "Against 1.d4: <b>1...d5 2.c4 e6</b>. The d5 pawn is rock solid. Plan: develop, castle, trade a few pieces and free the position with <b>...c5</b> or <b>...e5</b>. Very little theory &mdash; ideas matter more.",
 "lines": [
  ("Orthodox (4.Bg5)",
   "1.d4 d5 {Fight for the centre.} 2.c4 {The Queen's Gambit.} e6 {Declined: our d5 pawn stays rock solid.} 3.Nc3 Nf6 "
   "4.Bg5 {A pin on our knight.} Be7 {Unpin calmly.} 5.e3 O-O 6.Nf3 h6 {Ask the bishop what it wants.} 7.Bh4 b6 "
   "{The Tartakower: our light bishop goes to b7.} 8.cxd5 Nxd5 {Trade pieces to free our game.} 9.Bxe7 Qxe7 10.Nxd5 exd5 "
   "{Solid. Next ...Be6 or ...Bb7 and ...c5.}"),
  ("Exchange Variation",
   "1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 {The Exchange: White fixes the pawn structure.} exd5 5.Bg5 c6 {Support d5.} 6.e3 Be7 "
   "7.Qc2 Nbd7 8.Bd3 O-O 9.Nf3 Re8 10.O-O Nf8 {The classic regroup: knight to g6, bishop to e6 or g4.}"),
  ("Elephant Trap",
   "1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Nbd7 {Sets a famous trap.} 5.cxd5 exd5 6.Nxd5? {It looks like the knight on f6 is pinned...} "
   "Nxd5! {...but it is not a real pin!} 7.Bxd8 Bb4+ {Check! White has to give the queen back.} 8.Qd2 Bxd2+ 9.Kxd2 Kxd8 "
   "{Black is a whole piece up.}"),
  ("Catalan (4.g3)",
   "1.d4 d5 2.c4 e6 3.Nf3 Nf6 4.g3 {The Catalan: the bishop on g2 presses the long diagonal.} Be7 5.Bg2 O-O 6.O-O dxc4 "
   "{Take the pawn: White wins it back, but we gain time.} 7.Qc2 a6 8.Qxc4 b5 {With tempo!} 9.Qc2 Bb7 "
   "{Our bishop fights the g2 bishop on the long diagonal.}"),
  ("5.Bf4 System",
   "1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Nf3 Be7 5.Bf4 O-O 6.e3 c5 {Strike the centre.} 7.dxc5 Bxc5 8.Qc2 Nc6 9.a3 Qa5 "
   "{Active pieces and equal play.}"),
 ]},
# ---------------------------------------------------------------- Counter-openings (Black)
{"id": "anti_london", "group": "counter", "side": "b", "name": "Beating the London",
 "who": "The ...c5 + ...Qb6 recipe used by Carlsen, Nakamura, Firouzja",
 "intro": "The London (d4 + Bf4 + e3 + c3) is a system: White plays the same moves every game. Your antidote: <b>...c5!</b> early to hit d4, and <b>...Qb6</b> because the f4 bishop left b2 undefended. Later trade the London bishop with <b>...Bd6</b>.",
 "lines": [
  ("Main antidote: ...c5 & ...Qb6",
   "1.d4 d5 2.Bf4 c5! {Hit the centre right away &mdash; the London hates this.} 3.e3 Nc6 4.Nf3 Nf6 5.c3 "
   "Qb6! {Attack b2: the bishop left the queenside.} 6.Qb3 c4! {Gain space and kick the queen.} 7.Qc2 Bg4 {Develop with a pin.} "
   "8.Nbd2 e6 9.Be2 Bd6 {Offer to trade White's best piece, the London bishop.}"),
  ("White plays Nbd2",
   "1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.Nf3 Nf6 5.Nbd2 cxd4! {Open the c-file.} 6.exd4 Bf5 "
   "{Copy White: our bishop also gets out before ...e6.} 7.c3 e6 8.Bb5 Bd6 {Trade the f4 bishop.} 9.Bxd6 Qxd6 10.O-O O-O "
   "{Comfortable equality, and the plan ...Rac8/...Ne4 is easy.}"),
  ("Quiet c3 setup: aim for ...e5",
   "1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.c3 Nf6 5.Nd2 e6 6.Ngf3 Bd6 {Challenge the bishop.} 7.Bg3 O-O 8.Bd3 Qe7 "
   "{Plan: ...e5! and Black takes over the centre.}"),
  ("Jobava London (2.Nc3)",
   "1.d4 d5 2.Nc3 {Jobava London: Nc3 + Bf4, hoping for Nb5 tricks.} Nf6 3.Bf4 c5! {Same recipe: hit the centre.} "
   "4.e3 a6! {Stop Nb5 for good.} 5.Nf3 Nc6 6.Be2 Bg4 7.O-O e6 {Solid, and every piece is out.}"),
  ("London vs 1...Nf6 (KID setup)",
   "1.d4 Nf6 2.Bf4 g6 {King's Indian setup: the g7 bishop bites d4 and b2.} 3.e3 Bg7 4.Nf3 O-O 5.Be2 d6 6.h3 "
   "c5 {The same lever: strike d4.} 7.c3 Qb6 {And again Qb6 hits b2!} 8.Qb3 Nc6 {Black is very active.}"),
 ]},
{"id": "anti_italian", "group": "counter", "side": "b", "name": "Beating the Italian",
 "who": "Black's best answers, as played by Carlsen, Caruana, Giri",
 "intro": "Against 1.e4 e5 2.Nf3 Nc6 3.Bc4 keep it simple: develop, castle, and <b>trade or neutralise the c4 bishop</b> (...Be6 or ...Na5). Know the sharp tries &mdash; 4.Ng5, 5.d4 and the Evans Gambit &mdash; and you are never surprised.",
 "lines": [
  ("Giuoco Pianissimo plan",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 {Mirror White: develop and fight for d4.} 4.c3 Nf6 {Hit e4 at once.} 5.d3 d6 6.O-O "
   "a6 {A retreat square for the bishop.} 7.a4 Ba7 {Safe from d4 tricks.} 8.Re1 O-O 9.h3 h6 {Stop Bg5 and Ng5.} "
   "10.Nbd2 Re8 11.Nf1 Be6 {Trade off the dangerous Italian bishop!}"),
  ("Giuoco Piano 5.d4",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 {White grabs the centre.} exd4 6.cxd4 Bb4+ {Check gains time.} 7.Bd2 Bxd2+ "
   "8.Nbxd2 d5! {The key move: break White's big centre.} 9.exd5 Nxd5 10.Qb3 Nce7 {Defend d5 again.} 11.O-O O-O "
   "{Equal. White's isolated d4 pawn is a long-term target.}"),
  ("4.Ng5: no Fried Liver!",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 {White threatens Nxf7.} d5! {Counter-attack in the centre.} 5.exd5 "
   "Na5! {NEVER 5...Nxd5? &mdash; 6.Nxf7! is the Fried Liver attack.} 6.Bb5+ c6 7.dxc6 bxc6 8.Be2 h6 9.Nf3 e4 10.Ne5 Bd6 "
   "{A pawn down, but Black is faster and attacks. Engines call it fully fine.}"),
  ("Evans Gambit declined",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 {The Evans Gambit: a pawn for a fast centre.} Bb6 {Decline it calmly.} 5.a4 a6 "
   "6.Nc3 Nf6 7.Nd5 Nxd5 8.exd5 Nd4 {Jump into the hole on d4.} 9.Nxd4 Bxd4 10.c3 Ba7 11.d4 exd4 12.cxd4 O-O "
   "{White's centre is loose and our bishop on a7 hits d4.}"),
  ("4.d3 and a cheeky Ng5",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d3 Nf6 5.Ng5 {Attacking f7 again!} O-O {Castle &mdash; don't panic.} 6.Nxf7? {Greedy.} "
   "Rxf7 7.Bxf7+ Kxf7 {Two pieces for a rook and pawn: great for Black in the middlegame.}"),
 ]},
{"id": "anti_queen", "group": "counter", "side": "b", "name": "Early Queen Attacks",
 "who": "How to punish Scholar's Mate tries",
 "intro": "Below 1400 you will meet <b>Qh5 / Qf3 + Bc4</b> aiming at f7 all the time. Defend f7, develop with tempo on the queen, and White's early queen becomes a target.",
 "lines": [
  ("2.Qh5 Nc6 3.Bc4 g6",
   "1.e4 e5 2.Qh5 {Threatens Qxe5+ and, with Bc4, Qxf7#.} Nc6 {Protect e5.} 3.Bc4 g6 {Block the queen: f7 is safe now.} "
   "4.Qf3 Nf6 {Block again &mdash; and develop.} 5.Ne2 Bg7 6.Nbc3 d6 7.d3 O-O {Black is already better developed.}"),
  ("Punishing 5.g4?",
   "1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Nf6 5.g4? {White dreams of g5.} Nd4! {Hits the queen and c2.} 6.Qd1 d5! "
   "{Open lines while White is undeveloped.} 7.Bxd5 Nxd5 8.exd5 Bxg4 {With tempo on the queen &mdash; Black's pieces flood out.}"),
 ]},
]

def parse(text):
    b = chess.Board()
    uci, san, notes = [], [], []
    for tok in re.findall(r"\{[^}]*\}|\S+", text):
        if tok.startswith("{"):
            notes[-1] = tok[1:-1].strip()
            continue
        mv = re.sub(r"^\d+\.(\.\.)?", "", tok)
        if not mv:
            continue
        clean = re.sub(r"[!?]+$", "", mv)
        m = b.parse_san(clean)  # raises on an illegal move
        mv = b.san(m) + mv[len(clean):]  # normalise disambiguation, keep !/?
        num = f"{b.fullmove_number}." if b.turn else f"{b.fullmove_number}..."
        uci.append(m.uci()); san.append(num + mv); notes.append("")
        b.push(m)
    return uci, san, notes

out = []
for op in REP:
    lines = []
    for name, text in op["lines"]:
        uci, san, notes = parse(text)
        lines.append({"name": name, "uci": uci, "san": san, "notes": notes})
        print(f"ok  {op['id']:13s} {name:34s} {len(uci)} plies")
    o = dict(op); o["lines"] = lines
    out.append(o)
with open(sys.argv[1], "w", encoding="utf-8") as f:
    f.write("// Generated by tools/build_repertoire.py - every move checked with python-chess.\n")
    f.write("window.REP=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("wrote", sys.argv[1])
