"""Builds app/www/repertoire.js: opening + counter-opening lines, checked move by move with python-chess.
Lines are written like PGN: moves with {comments}. A comment belongs to the move before it.
Usage: python -I tools/build_repertoire.py app/www/repertoire.js
"""
import json, re, sys
import chess

REP = [
# ---------------------------------------------------------------- Openings: White
{"id": "italian", "group": "open", "side": "w", "tier": 1, "name": "Italian Game",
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
   "Nb4 {Black attacks c2.} 9.O-O! {Engine's choice: forget c2, bring the rook. Not 9.a3? Nxc2+ when Black is fine.} c6 10.d4! {Open the centre at the king.} "
   "Qf6 11.Qe2 Ke7 12.Ne4 {A piece down for two pawns, but Black's king is stranded: White is better (engine +0.5 to +0.9).}"),
  ("Hungarian (3...Be7)",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Be7 {The Hungarian: solid but passive.} 4.d4 {Against a passive move, grab the centre at once!} "
   "d6 5.d5 {Gain space and kick the knight.} Nb8 6.Bd3 {Clear the way for c4.} Nf6 7.c4 {Clamp the centre.} O-O 8.Nc3 {A big space advantage for White.}"),
  ("Trap 3...Nd4?!",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nd4 {A trick! 4.Nxe5? Qg5! hits e5 and g2 and Black wins.} 4.Nxd4 {Simply trade the knight.} "
   "exd4 5.O-O d6 6.c3 {Open lines while Black's pieces sleep.} dxc3 7.Nxc3 {A big lead in development.}"),
 ]},
# ---------------------------------------------------------------- Openings: Black
{"id": "qgd", "group": "open", "side": "b", "tier": 1, "name": "Queen's Gambit Declined",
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
# ---------------------------------------------------------------- Openings II-III (GM repertoire, chosen from Lichess masters statistics)
{"id": "ruy", "group": "open", "side": "w", "tier": 2, "name": "Ruy Lopez (Spanish)",
 "who": "The #1 answer to 2...Nc6 in master games (61%): Carlsen, Caruana, Anand, Kasparov",
 "intro": "1.e4 e5 2.Nf3 Nc6 <b>3.Bb5</b>. The bishop attacks the knight that defends e5. The pressure is slow but lasting: White castles, plays <b>c3 + d4</b>, and the knight goes <b>Nbd2-f1-g3</b>. Black's main defences: the Morphy (3...a6) and the Berlin (3...Nf6).",
 "lines": [
  ("Closed Ruy: Breyer",
   "1.e4 e5 2.Nf3 Nc6 3.Bb5 {Attack the defender of e5.} a6 {The Morphy Defence: ask the bishop.} 4.Ba4 {Keep the pin-like pressure.} Nf6 "
   "5.O-O {e4 is 'hanging', but ...Nxe4 is met by Re1 or d4.} Be7 6.Re1 {Now e4 is really defended.} b5 7.Bb3 {The bishop sits on the a2-g8 diagonal, aiming at f7.} "
   "d6 8.c3 {Prepares d4 and a retreat square c2 for the bishop.} O-O 9.h3 {Stop ...Bg4 pinning our knight.} Nb8 {The Breyer: the knight reroutes to d7.} "
   "10.d4 {Now we take the centre.} Nbd7 11.Nbd2 {Our knight heads for f1 and g3.} Bb7 12.Bc2 Re8 13.Nf1 {The classic Spanish manoeuvre. Next Ng3, and Black is under pressure for a long time.}"),
  ("Closed Ruy: Chigorin",
   "1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6 8.c3 O-O 9.h3 Na5 {The Chigorin: hunt our bishop.} "
   "10.Bc2 {It keeps its diagonal toward h7.} c5 {Black grabs queenside space.} 11.d4 Qc7 12.Nbd2 cxd4 13.cxd4 {An open c-file, but our big centre e4+d4 stays. Plan: Nf1-g3 or Nb3.}"),
  ("Modern 6.d3",
   "1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.d3 {The modern way (Carlsen, Caruana): protect e4 calmly, no forcing theory.} "
   "b5 7.Bb3 d6 8.a4 {Strike the b5 pawn at once.} Bd7 9.c3 O-O 10.Bc2 {Keep the bishop. Plan: Nbd2-f1-g3, Re1, d4 when ready.}"),
  ("Anti-Marshall 8.a4",
   "1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O {Black is ready for the Marshall Gambit (8.c3 d5!).} "
   "8.a4 {Avoid the gambit: attack b5 first.} b4 9.d3 {Solid. Now ...d5 is no longer a gambit.} d6 10.a5 {Grab queenside space and fix the b-pawn.}"),
  ("Berlin with 4.d3",
   "1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 {The Berlin: Kramnik used it to beat Kasparov.} 4.d3 {The modern GM answer: protect e4 and keep queens on.} "
   "Bc5 5.c3 {Prepare d4 and a retreat for the bishop.} O-O 6.O-O d6 7.h3 {No ...Bg4.} a6 8.Ba4 {Keep the bishop. Re1 and Nbd2-f1 come next.}"),
  ("Berlin endgame",
   "1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 {Black takes the pawn...} 5.d4 {...and we open lines at once.} Nd6 6.Bxc6 dxc6 7.dxe5 Nf5 "
   "8.Qxd8+ Kxd8 {The famous Berlin endgame. Black has the bishop pair but has lost castling.} 9.Nc3 {Develop. Our e5 pawn gives us more space.} "
   "Ke8 10.h3 {Stop ...Ng4/...Bg4. Plan: Rd1, g4, Kg2 and use the kingside pawn majority.}"),
  ("Open Ruy (5...Nxe4)",
   "1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Nxe4 {The Open Spanish: Black takes on e4.} 6.d4 {Open the centre while Black's king is still on e8.} "
   "b5 7.Bb3 d5 8.dxe5 Be6 9.Nbd2 {Challenge the e4 knight.} Nc5 10.c3 {The bishop gets c2. Plan: Bc2, Nd4 or Nb3, pressure on d5.}"),
 ]},
{"id": "najdorf", "group": "open", "side": "b", "tier": 2, "name": "Sicilian Najdorf",
 "who": "Against 1.e4 masters answer 1...c5 in 43% of games; after 5.Nc3, 82% choose the Najdorf. Fischer, Kasparov, Vachier-Lagrave",
 "intro": "1.e4 <b>c5</b>! fights for d4 from the side: an unbalanced game where Black plays to win. The Najdorf move <b>5...a6</b> stops Nb5 and Bb5 and prepares ...e5 or ...e6 and ...b5. Plans: queenside play with ...b5-b4, the half-open c-file, the d5 break.",
 "lines": [
  ("English Attack 6.Be3",
   "1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 {The Najdorf.} 6.Be3 {The English Attack, White's main try.} e5 {Kick the knight and take space.} "
   "7.Nb3 Be6 {Control d5 &mdash; the key square of this structure.} 8.f3 Be7 9.Qd2 O-O 10.O-O-O {Opposite-side castling: a race!} Nbd7 11.g4 b5! {Our attack starts: ...b4 and ...Nb6-a4/c4.}"),
  ("6.Bg5 classical",
   "1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Bg5 {The sharpest move.} e6 {Calm and solid.} 7.f4 Be7 {Unpin.} "
   "8.Qf3 Qc7 9.O-O-O Nbd7 {Cover e5 against the f5/e5 break.} 10.g4 b5 {Counter-attack at once: ...b4 drives the c3 knight away from e4 and d5.}"),
  ("6.h3 Adams Attack",
   "1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.h3 {White wants g4.} e5 7.Nde2 h5! {Stop g4 for good.} 8.g3 Be6 9.Bg2 {The bishop fights for d5. We continue ...Nbd7, ...Be7, ...b5 and keep an eye on the d5 square.}"),
  ("6.Be2 classical",
   "1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be2 {The quiet main line.} e5 7.Nb3 Be7 8.O-O O-O 9.Be3 Be6 {Fight for d5.} "
   "10.Qd2 Nbd7 11.a4 {White stops ...b5. We answer with ...Rc8, ...Qc7 and the ...d5 break when possible.}"),
  ("Moscow 3.Bb5+",
   "1.e4 c5 2.Nf3 d6 3.Bb5+ {The Moscow: White avoids the Najdorf.} Bd7 {Offer the trade.} 4.Bxd7+ Qxd7 5.O-O Nc6 6.c3 Nf6 7.Re1 e6 "
   "8.d4 cxd4 9.cxd4 d5! {Hit the centre.} 10.e5 Ne4 {A great outpost; Black is very comfortable.}"),
  ("Alapin 2.c3",
   "1.e4 c5 2.c3 {The Alapin: White prepares d4.} d5! {Strike before d4.} 3.exd5 Qxd5 {With no knight on c3 our queen is safe in the centre.} "
   "4.d4 Nf6 5.Nf3 e6 6.Be2 Be7 7.O-O O-O {Easy equality. If c4, the queen drops back to d8 and White's d4 pawn becomes isolated after ...cxd4: we aim at it with ...Nc6 and ...b6.}"),
  ("2.Nc3 then Nf3: back to the Najdorf",
   "1.e4 c5 2.Nc3 {Trying to avoid the open Sicilian.} d6 3.Nf3 Nf6 4.d4 cxd4 5.Nxd4 a6 {A transposition: we are back in our Najdorf.}"),
 ]},
{"id": "anti_sic", "group": "open", "side": "w", "tier": 3, "name": "1.e4 vs the Sicilian",
 "who": "Rossolimo and Moscow (3.Bb5) are top-level weapons: Caruana, Carlsen, Nepomniachtchi",
 "intro": "The Sicilian is the most common answer to 1.e4. Instead of learning huge Open Sicilian theory, use <b>3.Bb5</b>: the <b>Rossolimo</b> after 2...Nc6 and the <b>Moscow</b> 3.Bb5+ after 2...d6. Against 2...e6 we play the normal <b>3.d4</b>.",
 "lines": [
  ("Rossolimo 3...g6",
   "1.e4 c5 2.Nf3 Nc6 3.Bb5 {The Rossolimo: pin and pressure.} g6 4.Bxc6 {Give the bishop to ruin Black's pawns.} dxc6 5.d3 {Calm: Black's bishops get no targets.} "
   "Bg7 6.h3 {Prepare Be3 without ...Ng4.} Nf6 7.Nc3 O-O 8.Be3 b6 9.Qd2 {Plan: Bh6 to trade Black's best bishop.}"),
  ("Rossolimo 3...e6",
   "1.e4 c5 2.Nf3 Nc6 3.Bb5 e6 4.O-O Nge7 {Black wants ...a6 and ...d5.} 5.Re1 a6 6.Bf1 {Keep the bishop.} d5 7.exd5 Nxd5 8.d4 {Open the centre while Black's king is still in the middle.}"),
  ("Rossolimo 3...d6",
   "1.e4 c5 2.Nf3 Nc6 3.Bb5 d6 4.O-O Bd7 5.Re1 Nf6 6.c3 {Prepare d4.} a6 7.Bf1 Bg4 8.h3 {Ask the bishop. Then d3 or d4 with a big centre.}"),
  ("Moscow 3...Bd7",
   "1.e4 c5 2.Nf3 d6 3.Bb5+ {The Moscow: check and avoid the Najdorf.} Bd7 4.Bxd7+ Qxd7 5.O-O Nc6 6.c3 Nf6 7.Re1 e6 "
   "8.d4 cxd4 9.cxd4 d5 10.e5 Ne4 {A French-like structure. We play Nbd2 to trade the e4 knight, then use the e5 space on the kingside.}"),
  ("Moscow 3...Nd7",
   "1.e4 c5 2.Nf3 d6 3.Bb5+ Nd7 4.d4 {Open the centre.} cxd4 5.Qxd4 {With the knight on d7, Black can't hit our queen with ...Nc6.} a6 "
   "6.Bxd7+ Bxd7 7.c4 {The Maroczy bind: c4 + e4 grip d5 and Black has little play.}"),
  ("Taimanov 2...e6 / 4...Nc6",
   "1.e4 c5 2.Nf3 e6 3.d4 {Against 2...e6 we open the game.} cxd4 4.Nxd4 Nc6 {The Taimanov.} 5.Nc3 Qc7 6.Be3 a6 7.Qd2 Nf6 "
   "8.O-O-O {The English-attack setup: castle long and push the kingside pawns.} Bb4 9.f3 {Protect e4. Plan: g4, h4, g5.}"),
  ("Kan 4...a6",
   "1.e4 c5 2.Nf3 e6 3.d4 cxd4 4.Nxd4 a6 {The Kan.} 5.Bd3 {Protect e4 with the bishop.} Nf6 6.O-O Qc7 7.Qe2 d6 8.c4 {The Maroczy bind again: Black is cramped.}"),
 ]},
{"id": "fr_caro", "group": "open", "side": "w", "tier": 3, "name": "1.e4 vs French & Caro-Kann",
 "who": "Main lines from master practice: 3.Nc3 vs the French (51%), the Advance 3.e5 vs the Caro-Kann (51%)",
 "intro": "Against the <b>French</b> (1...e6) we play the main line <b>3.Nc3</b>. Against the <b>Caro-Kann</b> (1...c6) the GM favourite is the <b>Advance 3.e5</b>: space on the kingside and a cramped Black position.",
 "lines": [
  ("French: Winawer",
   "1.e4 e6 2.d4 d5 3.Nc3 Bb4 {The Winawer: pin the knight.} 4.e5 {Gain space.} c5 5.a3 Bxc3+ 6.bxc3 {We get the bishop pair; our pawns are doubled.} "
   "Ne7 7.Qg4 {Attack g7 &mdash; Black has no dark-squared bishop anymore.} Qc7 8.Qxg7 Rg8 9.Qxh7 cxd4 10.Ne2 {Sharp: our h-pawn can run, Black attacks our centre.}"),
  ("French: Classical Steinitz",
   "1.e4 e6 2.d4 d5 3.Nc3 Nf6 4.e5 {Kick the knight.} Nfd7 5.f4 {Support e5 with a big pawn chain.} c5 6.Nf3 Nc6 7.Be3 {Defend d4.} "
   "cxd4 8.Nxd4 Bc5 9.Qd2 O-O 10.O-O-O {Castle long, then attack on the kingside with g4 / h4 or f5.}"),
  ("French: Rubinstein",
   "1.e4 e6 2.d4 d5 3.Nc3 dxe4 {The Rubinstein: solid, gives up the centre.} 4.Nxe4 Nd7 5.Nf3 Ngf6 6.Nxf6+ Nxf6 "
   "7.Bd3 {Point at h7. We have more space and quick development.} c5 8.dxc5 Bxc5 {Next Qe2, Bd2 or Bg5 and O-O-O for an attack.}"),
  ("Caro-Kann Advance: Short system",
   "1.e4 c6 2.d4 d5 3.e5 {The Advance: space!} Bf5 {Black develops the bishop before ...e6.} 4.Nf3 e6 5.Be2 {Nigel Short's calm system: castle and keep the e5 clamp.} "
   "c5 6.Be3 {Protect d4 and invite ...cxd4.} Qb6 7.Nc3 {Develop; ...Qxb2 is too risky for Black.}"),
  ("Caro-Kann Advance: 5...Ne7",
   "1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 Ne7 {Heading for f5 or g6.} 6.O-O h6 {A hole for the bishop.} 7.Nbd2 Nd7 8.Nb3 {Stop ...c5 and keep the grip.}"),
 ]},
{"id": "eng_reti", "group": "open", "side": "b", "tier": 3, "name": "vs English & Reti",
 "who": "1.Nf3 and 1.c4 are 17% of master first moves. Our QGD setup answers both",
 "intro": "Against <b>1.c4</b> and <b>1.Nf3</b> we don't need new theory: play <b>...e6, ...d5, ...Nf6, ...Be7, ...O-O</b> &mdash; the same structure as our Queen's Gambit Declined. If White plays d4, we are back in the QGD.",
 "lines": [
  ("English 1.c4 e6 back to the QGD",
   "1.c4 e6 {Flexible: we wait for d4 to reach the QGD.} 2.Nc3 d5 3.d4 Nf6 {A transposition to our QGD!} 4.Bg5 Be7 5.e3 O-O 6.Nf3 h6 7.Bh4 b6 {The Tartakower setup.}"),
  ("English Catalan-style",
   "1.c4 e6 2.Nf3 d5 3.g3 Nf6 4.Bg2 Be7 5.O-O O-O 6.d4 {A Catalan.} dxc4 {Take and gain time.} 7.Qc2 a6 8.Qxc4 b5 9.Qc2 Bb7 {Same plan as in our QGD Catalan line.}"),
  ("Reti 2.c4",
   "1.Nf3 d5 2.c4 e6 {Solid: we keep d5.} 3.g3 Nf6 4.Bg2 Be7 5.O-O O-O 6.b3 c5 {Grab central space.} 7.Bb2 Nc6 8.e3 {Equal; our plan is ...b6, ...Bb7 and ...d4 if allowed.}"),
  ("King's Indian Attack",
   "1.Nf3 d5 2.g3 Nf6 3.Bg2 e6 4.O-O Be7 5.d3 O-O 6.Nbd2 c5 {Space on the queenside.} 7.e4 Nc6 8.Re1 {White will push e5 and attack the king; we answer with ...b5-b4 on the other wing.}"),
 ]},
# ---------------------------------------------------------------- Gambits: White
{"id": "evans", "group": "open", "side": "w", "tier": 4, "name": "Evans Gambit",
 "who": "Kasparov's surprise weapon; Nigel Short, Nakamura. 49.5% for White in 1,767 master games",
 "intro": "1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 <b>4.b4!?</b> A pawn for time: after ...Bxb4 c3 and d4 White gets a big centre and open lines against f7 and the black king. Only a 1-point drop from the quiet Italian in master games &mdash; and much harder to defend for a club player.",
 "lines": [
  ("Main line 5...Ba5 6.d4 d6",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 {The Evans Gambit: give a pawn to build a centre with tempo.} Bxb4 {Accepted in 86% of master games.} "
   "5.c3 {Hit the bishop and prepare d4.} Ba5 {The main retreat: the bishop keeps pinning c3.} 6.d4 {Now the centre opens.} d6 "
   "{Hold e5 (54%).} 7.Qb3 {93% of masters: the queen joins the bishop against f7.} Qd7 {Defends f7.} 8.dxe5 {Open the d-file.} "
   "Bb6 {Next: Nbd2-c4 or a4-a5 &mdash; White's pieces are faster.}"),
  ("6...exd4 7.O-O",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 exd4 {Take a second pawn.} 7.O-O {Castle first: the attack needs the rook.} "
   "Nge7 {The safest defence.} 8.cxd4 d5 {Black gives a pawn back to finish development.} 9.exd5 Nxd5 "
   "{Open files and diagonals: Ba3, Qb3 and Re1 come next.}"),
  ("5...Be7 6.d4 Na5",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Be7 {The solid retreat (29%).} 6.d4 Na5 {Black hunts the bishop (89%).} "
   "7.Be2 {Keep the bishop.} exd4 8.Qxd4 {Centralise: the queen hits g7 and a7.} Nf6 9.e5 Nc6 10.Qh4 {The queen swings to the kingside.} "
   "Nd5 11.Qg3 {Pressure on g7: Black can't castle easily.}"),
  ("Declined 4...Bb6 5.a4",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bb6 {Declined: Black keeps the bishop.} 5.a4 {Gain space and threaten a5, trapping the bishop.} "
   "a6 {Give the bishop air.} 6.Nc3 {Develop: White has extra queenside space for free.} Nf6 7.Nd5 {Jump in and trade the defender of e5.}"),
  ("Trap: 7...dxc3?! 8.Qb3",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 exd4 7.O-O dxc3?! {Greedy: a third pawn.} 8.Qb3 {f7 is the target.} "
   "Qf6 {The only defence of f7.} 9.e5 {Kick the queen. After ...Qg6 10.Nxc3 White is three pawns down &mdash; but every piece is out, and Ba3, Rad1 and Nd5 follow.}"),
 ]},
{"id": "twoknights", "group": "open", "side": "w", "tier": 4, "name": "Two Knights: 4.d4 Attack",
 "who": "The open, attacking way vs 3...Nf6 (Modern Attack). 1,797 master games",
 "intro": "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 <b>4.d4!</b> Instead of the slow 4.d3, open the centre at once: <b>4...exd4 5.e5</b> kicks the knight and White's pieces fly out. Black must find ...d5 to survive.",
 "lines": [
  ("5.e5 d5 6.Bb5 Ne4",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d4 {Open the centre while Black's king is in the middle.} exd4 {99% of masters take.} 5.e5 {Kick the knight!} "
   "d5 {The best reply (77%): hit the bishop.} 6.Bb5 {Pin the c6-knight.} Ne4 7.Nxd4 {Win the pawn back.} Bd7 8.Bxc6 bxc6 "
   "9.O-O {Next f3 to chase the e4-knight and f4-f5 with a kingside attack.}"),
  ("7...Bc5",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d4 exd4 5.e5 d5 6.Bb5 Ne4 7.Nxd4 Bc5 {Black hits the d4-knight.} 8.Be3 {Defend and develop.} "
   "Bd7 9.Bxc6 bxc6 10.O-O {Then f3 and f4: the e5 pawn cramps Black's kingside.}"),
  ("5...Ng4 6.O-O",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d4 exd4 5.e5 Ng4 {The knight jumps forward.} 6.O-O {Castle and keep the attack.} d6 7.exd6 Bxd6 "
   "8.Re1+ {Check on the open e-file.} Kf8 {The usual reply: Black's king gives up castling. White is ahead in development: h3, Bb3 and Nbd2-e4 bring every piece to the attack.}"),
  ("5...Ne4 6.Qe2",
   "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d4 exd4 5.e5 Ne4 6.Qe2 {Pin the knight on the e-file.} Nc5 7.O-O {Develop with threats: Rd1 and Nxd4.} "
   "Be7 8.Rd1 {Win the d4-pawn back with a lead in development.}"),
 ]},
{"id": "frattack", "group": "open", "side": "w", "tier": 4, "name": "French: Qg4 & Alekhine-Chatard",
 "who": "The sharpest anti-French: 7.Qg4 scores 59.5%, 6.h4 58.5% for White",
 "intro": "1.e4 e6 2.d4 d5 <b>3.Nc3</b>. Against the Winawer (3...Bb4) White grabs space with e5 and sends the queen to <b>g4</b> at Black's king. Against 3...Nf6 the <b>Alekhine-Chatard gambit 6.h4!</b> offers a pawn to open the h-file.",
 "lines": [
  ("Winawer 7.Qg4 Qc7 8.Qxg7",
   "1.e4 e6 2.d4 d5 3.Nc3 {The most aggressive move.} Bb4 {The Winawer.} 4.e5 c5 5.a3 {Ask the bishop.} Bxc3+ 6.bxc3 Ne7 "
   "7.Qg4 {Attack g7 at once (63%).} Qc7 {Counter-attack on c3.} 8.Qxg7 Rg8 9.Qxh7 cxd4 10.Ne2 {Defend c3.} Nbc6 11.f4 "
   "{The h-pawn is passed and Black's king has no shelter.}"),
  ("Winawer 7...O-O 8.Bd3 Nbc6",
   "1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+ 6.bxc3 Ne7 7.Qg4 O-O {Castle into it.} 8.Bd3 {Aim at h7.} Nbc6 9.Qh5 {67% of masters: "
   "Bxh7+ is threatened.} Ng6 10.Nf3 {Next h4-h5 to drive away the defender.}"),
  ("Winawer 7...O-O 8.Bd3 f5",
   "1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+ 6.bxc3 Ne7 7.Qg4 O-O 8.Bd3 f5 {Block the bishop.} 9.exf6 {Take en passant.} Rxf6 "
   "10.Bg5 {Hit the rook with tempo: White's bishops are monsters.}"),
  ("Alekhine-Chatard 6.h4 Bxg5",
   "1.e4 e6 2.d4 d5 3.Nc3 Nf6 4.Bg5 Be7 5.e5 Nfd7 6.h4 {The Alekhine-Chatard gambit.} Bxg5 {Accept.} 7.hxg5 Qxg5 "
   "8.Nh3 {The knight joins with tempo on the queen; the h-file is open for the rook.} Qe7 9.Nf4 {Eyes e6, h5 and d5. White has a strong initiative.}"),
  ("Alekhine-Chatard 6...a6 7.Qg4",
   "1.e4 e6 2.d4 d5 3.Nc3 Nf6 4.Bg5 Be7 5.e5 Nfd7 6.h4 a6 {Declining with ...c5 ideas.} 7.Qg4 {White scores 70% here: g7 is hit and the king can't castle short.}"),
  ("Alekhine-Chatard 6...c5 7.Bxe7",
   "1.e4 e6 2.d4 d5 3.Nc3 Nf6 4.Bg5 Be7 5.e5 Nfd7 6.h4 c5 {Counter-attack in the centre.} 7.Bxe7 {Trade first: the black king must recapture.} "
   "Kxe7 {Now the king is stuck in the centre.} 8.f4 {Support e5; next Nf3, Qd2 and dxc5.}"),
  ("4...dxe4 5.Nxe4",
   "1.e4 e6 2.d4 d5 3.Nc3 Nf6 4.Bg5 dxe4 {The Burn variation.} 5.Nxe4 Be7 6.Bxf6 Bxf6 7.Nf3 {Develop fast: Qd2 and O-O-O, then the kingside pawn storm.}"),
  ("Rubinstein 3...dxe4",
   "1.e4 e6 2.d4 d5 3.Nc3 dxe4 {The Rubinstein: solid but passive.} 4.Nxe4 Nd7 5.Nf3 Ngf6 6.Nxf6+ Nxf6 7.Bd3 {White scores 60%: "
   "bishop to the b1-h7 diagonal, then Qe2, Bg5 and O-O-O.}"),
 ]},
{"id": "fantasy", "group": "open", "side": "w", "tier": 4, "name": "Caro-Kann: Fantasy 3.f3",
 "who": "Aggressive and gambit-like: 53.7% for White in 2,642 master games",
 "intro": "1.e4 c6 2.d4 d5 <b>3.f3!?</b> White keeps the big centre at any price. If Black takes on e4, White recaptures with the f-pawn and opens the <b>f-file</b> for an attack; the critical gambit line 5...exd4 6.Bc4! scores 74% for White.",
 "lines": [
  ("3...dxe4 4.fxe4 e5 5.Nf3 Bg4",
   "1.e4 c6 2.d4 d5 3.f3 {The Fantasy: support e4 with a pawn.} dxe4 4.fxe4 {Open the f-file!} e5 {Black strikes back.} 5.Nf3 "
   "Bg4 {Pin the knight (62%).} 6.Bc4 {Develop with an eye on f7.} Nd7 7.c3 {Support d4; next O-O and the f-file attack.}"),
  ("5...exd4 6.Bc4!",
   "1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Nf3 exd4 {Grab the pawn?} 6.Bc4! {74% for White: f7 is the target and castling opens the f-file.}"),
  ("3...e6 4.Nc3 Bb4",
   "1.e4 c6 2.d4 d5 3.f3 e6 {The main answer (47%).} 4.Nc3 Bb4 {Pressure on e4.} 5.Bd2 {Unpin and keep the centre.}"),
  ("3...g6 4.Nc3 Bg7 5.Be3",
   "1.e4 c6 2.d4 d5 3.f3 g6 {Black attacks d4 with the bishop.} 4.Nc3 Bg7 5.Be3 {Protect d4. Next Qd2, O-O-O and h4-h5: a pawn storm.}"),
  ("3...Qb6 4.Nc3 dxe4",
   "1.e4 c6 2.d4 d5 3.f3 Qb6 {Hits d4 and b2.} 4.Nc3 {Develop and defend nothing: b2 is a gambit pawn.} dxe4 5.fxe4 e5 "
   "6.Nf3 {White's pieces come out with tempo.}"),
 ]},
# ---------------------------------------------------------------- Gambits: Black
{"id": "marshall", "group": "open", "side": "b", "tier": 4, "name": "Marshall Attack (vs Ruy Lopez)",
 "who": "Black's most famous gambit: Aronian, Adams, Caruana. Black scores 49% (better than the Najdorf)",
 "intro": "After 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O 8.c3 <b>8...d5!</b> Black gives the e5 pawn and gets a direct attack on White's castled king: ...Bd6, ...Qh4-h3, ...Bg4 and the rooks to the e-file.",
 "lines": [
  ("Main line 15.Be3 Bg4",
   "1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O {Castle first: we invite 8.c3.} 8.c3 d5! "
   "{The Marshall gambit.} 9.exd5 Nxd5 10.Nxe5 Nxe5 11.Rxe5 c6 {Support the knight; the c8-bishop is free.} 12.d4 Bd6 "
   "{Hit the rook and aim at h2.} 13.Re1 Qh4 {Straight at the king.} 14.g3 Qh3 {The queen sits next to White's king.} "
   "15.Be3 Bg4 {With tempo on the queen.} 16.Qd3 Rae8 {Every piece attacks. Next ...Re6-h6 or ...f5-f4.}"),
  ("15.Re4 g5",
   "1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O 8.c3 d5 9.exd5 Nxd5 10.Nxe5 Nxe5 11.Rxe5 c6 12.d4 Bd6 "
   "13.Re1 Qh4 14.g3 Qh3 15.Re4 {Planning Rh4 to swap queens.} g5! {Stop Rh4: attack with pawns too.}"),
  ("12.d3 Bd6 13.Re1 Bf5",
   "1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O 8.c3 d5 9.exd5 Nxd5 10.Nxe5 Nxe5 11.Rxe5 c6 "
   "12.d3 {The modern way: d3 instead of d4.} Bd6 13.Re1 Bf5 {Develop with an eye on d3. Next ...Qh4 and ...Rae8.}"),
  ("Anti-Marshall 8.h3 Bb7 9.d3 d5",
   "1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O 8.h3 {White avoids the gambit.} Bb7 9.d3 d5 "
   "{Strike anyway! The Marshall spirit: open the centre (44%).} 10.exd5 Nxd5 {Active pieces for Black.}"),
  ("Anti-Marshall 8.a4 b4",
   "1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O 8.a4 b4 {Gain space instead of allowing axb5.} "
   "9.d3 d6 10.a5 {Fix the queenside; Black plays ...Be6 and ...Rb8.}"),
  ("Exchange 4.Bxc6",
   "1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Bxc6 {The Exchange Variation.} dxc6 {Open lines for both bishops.} 5.O-O f6 {Protect e5.} "
   "6.d4 exd4 7.Nxd4 c5 {Chase the knight.} 8.Nb3 Qxd1 9.Rxd1 {The bishop pair gives Black easy play.}"),
  ("6.d3 b5 7.Bb3 d6",
   "1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.d3 {A quiet Ruy (no Re1).} b5 7.Bb3 d6 {Solid. ...O-O, ...Na5 and ...c5 follow.}"),
 ]},
{"id": "benko", "group": "open", "side": "b", "tier": 4, "name": "Benko Gambit",
 "who": "Black's most played gambit vs 1.d4 (17,000 master games). Black scores 43% &mdash; the same as the solid QGD",
 "intro": "1.d4 Nf6 2.c4 c5 3.d5 <b>3...b5!</b> Give a queenside pawn for <b>long-term pressure</b>: the a- and b-files open, the bishop on g7 bites along the long diagonal, and Black's rooks and queen attack a2 and b2 for the rest of the game.",
 "lines": [
  ("Accepted: 7.e4 Bxf1 8.Kxf1",
   "1.d4 Nf6 2.c4 c5 3.d5 b5 {The Benko Gambit.} 4.cxb5 a6 {Offer a second pawn to open the files.} 5.bxa6 g6 {Develop first (66%).} "
   "6.Nc3 Bxa6 7.e4 Bxf1 {Trade the bishop: White's king loses castling.} 8.Kxf1 d6 9.g3 Bg7 10.Kg2 O-O 11.Nf3 Nbd7 "
   "{Plan: ...Qa5, ...Rfb8, ...Ne8-c7-b5. Pressure on a2 and b2.}"),
  ("Accepted: 7.Nf3 d6 8.g3",
   "1.d4 Nf6 2.c4 c5 3.d5 b5 4.cxb5 a6 5.bxa6 g6 6.Nc3 Bxa6 7.Nf3 d6 8.g3 Bg7 9.Bg2 Nbd7 10.O-O O-O "
   "{Same plan: ...Qa5, ...Rfb8 and the rooks on the open files.}"),
  ("5.b6 d6 6.Nc3",
   "1.d4 Nf6 2.c4 c5 3.d5 b5 4.cxb5 a6 5.b6 {Return the pawn to keep the files closed.} d6 6.Nc3 Nbd7 {Win b6 back with ...Nxb6 later; easy development.}"),
  ("5.e3 g6 6.Nc3",
   "1.d4 Nf6 2.c4 c5 3.d5 b5 4.cxb5 a6 5.e3 {Keep the extra pawn quietly.} g6 6.Nc3 Bg7 {Then ...O-O and ...axb5: the files open anyway.}"),
  ("4.Nf3 g6",
   "1.d4 Nf6 2.c4 c5 3.d5 b5 4.Nf3 {Declined: White keeps developing.} g6 {Our setup is the same.} 5.cxb5 a6 {The gambit again.}"),
  ("2.Nf3 c5 3.d5 b5",
   "1.d4 Nf6 2.Nf3 c5 {Same idea without c4.} 3.d5 b5 {A Benko-style queenside expansion (37%).}"),
 ]},
# ---------------------------------------------------------------- Counter-openings (Black)
{"id": "anti_london", "group": "counter", "side": "b", "name": "Beating the London",
 "who": "The ...c5 + ...Qb6 recipe used by Carlsen, Nakamura, Firouzja",
 "intro": "The London (d4 + Bf4 + e3 + c3) is a system: White plays the same moves every game. Your antidote: <b>...c5!</b> early to hit d4, and <b>...Qb6</b> because the f4 bishop left b2 undefended. Later trade the London bishop with <b>...Nh5</b> or <b>...Bd6</b> &mdash; but only when d6 is defended!",
 "lines": [
  ("Main antidote: ...c5 & ...Qb6",
   "1.d4 d5 2.Bf4 c5! {Hit the centre right away &mdash; the London hates this.} 3.e3 Nc6 4.Nf3 Nf6 5.c3 "
   "Qb6! {Attack b2: the bishop left the queenside.} 6.Qb3 c4! {Gain space and kick the queen.} 7.Qc2 Bf5! {Kick the queen again (98% of masters). If 8.Qxf5?? Qxb2 wins the rook on a1.} "
   "8.Qc1 {The queen is back home: Black has won two tempi.} e6 9.Nbd2 Be7 {Solid. Not ...Bd6? &mdash; the c6-knight blocks our queen, so Bxd6 would win a piece.} "
   "10.Be2 O-O {Next ...Nh5 to trade the London bishop, or ...b5-b4 on the queenside. Black scores 61% here.}"),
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
   "6.Nc3 Nf6 7.Nd5 Nxd5 8.exd5 Nd4 {Jump into the hole on d4.} 9.Nxd4 Bxd4 10.c3? {A natural move &mdash; and a mistake.} Bxf2+! {f2 is defended only by the king.} "
   "11.Kxf2 Qh4+ {Fork: check and an attack on the c4 bishop.} 12.Ke3 Qxc4 {Black is a clean pawn up and White's king is exposed (engine &minus;1.8).}"),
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
   "{Open lines while White is undeveloped.} 7.Bxd5 Nxd5 8.exd5 Qxd5! {Two threats: ...Qxh1 and ...Nxc2+ forking king and rook.} 9.f3 {Saves the rook.} "
   "Bxg4! {The pawn is pinned: 10.fxg4?? Qxh1.} 10.Nc3 Qc6 {Black is two pawns up with a huge attack (engine &minus;8).}"),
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
