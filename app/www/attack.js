// Attack section: The Art of Attack, then Brilliant Sacrifices.
// Built on Vukovic (The Art of Attack in Chess: the Bxh7+ conditions, sacrifices on f7/g7/h-file),
// Aagaard (Attacking Manual: bring every piece, attack the weakest point, keep the initiative) and
// the "brilliant move" idea used by game-review engines: a sound piece sacrifice that is the best or nearly best move.
// pattern = how the first move of the solution looks (see tools/attack_patterns.py), measured on 838k Lichess puzzles.
window.ATTACK = [
{ id: "art", name: "The Art of Attack", goal: "The classic sacrifices that rip open the enemy king.",
  lessons: [
  { id: "at_rules", title: "Rules of Attack", mode: "normal", themes: ["kingsideAttack"], band: [1000, 1600], plies: [4, 8], pattern: "nosac",
    html: `<p>Attacking players are not gamblers. Before a single sacrifice, strong attackers check a short list. Vukovic, Tal and Aagaard all describe the same ingredients.</p>
<h3>Ingredients of a winning attack</h3><ol><li><b>More attackers than defenders</b> near the king. Count them: pieces that can reach the king zone in 1&ndash;2 moves.</li>
<li><b>Open lines</b>: a file, a diagonal or a weak pawn (h7, g7, f7) that lets your pieces in.</li>
<li><b>The initiative</b>: every move creates a threat, so the opponent never gets time to bring defenders.</li>
<li><b>Bring everything</b>: the rook on a1 and the bishop on c1 win attacks too. Aagaard's first rule: include all your pieces.</li></ol>
<div class="tip">In these problems the attack is already there. Find the move that keeps hitting the king &mdash; no sacrifice needed yet.</div>` },
  { id: "at_queen", title: "Queen Sacrifice into Mate", mode: "normal", themes: ["sacrifice+mate"], band: [900, 1700], plies: [4, 8], pattern: "queen",
    html: `<p>The most spectacular sacrifice is also the most common one in real games: the <b>queen</b> is given away so the other pieces can mate. In our analysis of 838,000 Lichess puzzles it was the #1 sacrifice type (12,800 good examples).</p>
<h3>When does a queen sacrifice work?</h3><ul><li>The enemy king has <b>no free squares</b> (blocked by its own pieces).</li>
<li>Your <b>minor pieces or rooks</b> are ready to give the final check.</li><li>The queen's capture <b>drags a piece away</b> from defending (deflection) or <b>drags the king</b> onto a mating square (decoy).</li></ul>
<div class="tip">Look at the position after the queen is captured. If your remaining pieces mate in 1&ndash;2, sacrifice without fear.</div>` },
  { id: "at_hfile", title: "Sacrifices on the h-File", mode: "normal", themes: ["sacrifice"], band: [1100, 1800], plies: [4, 8], pattern: "hfile",
    html: `<p>The h-file is the attacker's highway. A rook or queen crashes into <b>h7 or h8</b>, the king must take, and the next piece arrives with check.</p>
<h3>Typical set-ups</h3><ul><li><b>Doubled heavy pieces</b> on the h-file: the first one sacrifices, the second one mates.</li>
<li>A <b>bishop or knight controlling g7/g8</b>: the king cannot run after Rxh7+ or Rh8+.</li><li>The <b>h-pawn is gone</b> (after h4-h5xg6 or a trade on g6/h6) &mdash; open the file first, then sacrifice on it.</li></ul>
<div class="tip">Count: after the sacrifice, how many of your pieces check the king? If the answer is "the next one always has a check", it works.</div>` },
  { id: "at_decoy", title: "Decoy: Drag the King Out", mode: "normal", themes: ["sacrifice"], band: [1100, 1800], plies: [4, 8], pattern: "decoy",
    html: `<p>A <b>decoy</b> sacrifice forces the king (or a key defender) onto a square where it gets mated or forked. The piece you give is a bait.</p>
<h3>How to spot it</h3><ul><li>You see a mate or fork that would work <b>if the king stood one square away</b>.</li>
<li>Find the capture or check that <b>forces it there</b>: sacrifice on that square.</li><li>Typical targets: f7, g7, h7, the back rank, and the square in front of the castled king.</li></ul>
<div class="tip">Think backwards: first the mating picture, then the sacrifice that creates it.</div>` },
  { id: "at_f7", title: "The f7 / f2 Sacrifice", mode: "normal", themes: ["sacrifice"], band: [1300, 2100], plies: [4, 8], pattern: "f7",
    html: `<p>f7 (f2 for White) is defended only by the king at the start of the game. A piece sacrifice there drags the king out into the open &mdash; the oldest attacking idea in chess.</p>
<h3>It works when</h3><ul><li>The king is still <b>in the centre</b> or the e-file is opening.</li><li>After Kxf7 you have a <b>check with tempo</b>: Ng5+, Qb3+, Qh5+ or a fork on e6.</li>
<li>Your development is <b>ahead</b>: more pieces in play than the opponent.</li></ul>
<div class="tip">Also look at Bxf7+ followed by Ng5+ and Qxg4 or Ne6 forks: the sacrifice often wins the material straight back.</div>` },
  { id: "at_knight", title: "Knight Sacrifices", mode: "normal", themes: ["sacrifice"], band: [1200, 2000], plies: [4, 8], pattern: "knight",
    html: `<p>Knights jump into squares like <b>f5, d5, e6, g6 and h6</b> where pawns can take them &mdash; and then the opened lines decide the game.</p>
<h3>Classic knight sacrifices</h3><ul><li><b>Nf5 / Nd5 in the Sicilian</b>: if exd5 or exf5, the e-file opens against the king.</li>
<li><b>Ne6</b>: fxe6 opens the a2-g8 diagonal or the f-file.</li><li><b>Nxg6 / Nxh6</b>: breaks the pawn shield in front of the castled king.</li></ul>
<div class="tip">After the knight is taken, which line just opened? Your rook, queen or bishop must be ready to use it at once.</div>` }
  ]},
{ id: "brilliant", name: "Brilliant Sacrifices", goal: "The !! moves: sound sacrifices that a game-review engine marks as brilliant.",
  lessons: [
  { id: "at_greek", title: "The Greek Gift (Bxh7+)", mode: "normal", themes: ["sacrifice"], band: [1400, 2300], plies: [4, 10], pattern: "greek",
    html: `<p>The most famous sacrifice in chess. Bxh7+ Kxh7, Ng5+ and Qh5 (or Qd3, Qc2) crashes through the castled king.</p>
<h3>Vukovic's conditions</h3><ol><li>You have <b>queen, light bishop and knight</b>; the bishop can take on h7.</li>
<li>The knight can reach <b>g5 safely</b> (no pawn or piece covers g5).</li><li>The queen can reach the <b>h-file</b> (h5, h4) quickly.</li>
<li>Black has <b>no knight on f6</b> and no easy defender of h7 (Bf5, Nf8).</li><li>A pawn on <b>e5</b> helps: it removes Nf6 and covers f6.</li></ol>
<h3>Check all three king moves</h3><p>After Ng5+: <b>...Kg8</b> (Qh5 and mate threats), <b>...Kg6</b> (most dangerous for both; look for Qg4, h4-h5+), <b>...Kh6</b> (discovered checks).</p>` },
  { id: "at_g7", title: "Smashing g7", mode: "normal", themes: ["sacrifice"], band: [1400, 2200], plies: [4, 10], pattern: "g7",
    html: `<p>g7 (g2 for White) is the heart of the castled king. When a bishop, rook or knight is sacrificed there, the king loses its shelter at once.</p>
<h3>Typical ideas</h3><ul><li><b>Bxg7</b> with the queen coming to g4/h6: the famous double-bishop sacrifice (Bxh7+ and Bxg7) of Lasker.</li>
<li><b>Rxg7+</b> when a rook reaches the 7th rank or the g-file is open: the king takes, then a discovered check or queen check follows.</li>
<li><b>Nxg7</b> to destroy the dark squares around the king (f6, h6).</li></ul>
<div class="tip">Look at the dark squares f6, g7 and h6. If your queen and dark bishop see them, a sacrifice on g7 is near.</div>` },
  { id: "at_exchange", title: "The Exchange Sacrifice", mode: "normal", themes: ["sacrifice"], band: [1400, 2200], plies: [4, 10], pattern: "exchange",
    html: `<p>Giving a rook for a bishop or knight (an "exchange") is Petrosian's and Kasparov's favourite weapon &mdash; and a typical Sicilian sacrifice (...Rxc3).</p>
<h3>Why give the exchange?</h3><ul><li>To <b>remove the key defender</b> of the king or of a square.</li><li>To <b>wreck the pawns</b> in front of the king (Rxc3 bxc3).</li>
<li>To win the initiative: after the trade your minor pieces are stronger than his rook.</li></ul>
<div class="tip">In these problems the exchange sacrifice wins material back or more. Calculate one move further than the recapture.</div>` },
  { id: "at_kinghunt", title: "King Hunt", mode: "normal", themes: ["exposedKing+mate"], band: [1300, 2400], plies: [6, 14], pattern: "kinghunt",
    html: `<p>Once the king has left its shelter, <b>don't let it go back</b>. A king hunt drives it across the board with checks until it is mated.</p>
<h3>Rules of the hunt</h3><ul><li>Use <b>checks that bring a new piece</b> into play, not checks that just push the king.</li>
<li><b>Cut off escape routes</b> with a quiet move if needed &mdash; the king cannot defend itself.</li><li>Count the king's <b>flight squares</b> after each check; aim for zero.</li></ul>
<div class="tip">These are long: 3 to 7 moves. Stay calm and play one forcing move at a time.</div>` },
  { id: "at_quiet", title: "The Quiet Sacrifice", mode: "normal", themes: ["sacrifice"], band: [1500, 2400], plies: [4, 10], pattern: "quiet",
    html: `<p>The rarest and most beautiful sacrifices are <b>not checks and not captures</b>. A piece is simply put where it can be taken &mdash; and taking it loses. Only 0.06% of Lichess puzzles are like this.</p>
<h3>How to find them</h3><ul><li>The opponent is in a kind of <b>zugzwang</b>: every capture opens a line or a square for you.</li>
<li>The piece <b>blocks</b> a defender (interference) or <b>clears</b> a line for another piece (clearance).</li><li>Ask: "If my opponent had to pass, what would I play?" Then find the sacrifice that threatens it.</li></ul>` },
  { id: "at_brill", title: "Find the Brilliant Move", mode: "choose", themes: ["sacrifice+crushing", "sacrifice+mate"], band: [1500, 2200], plies: [4, 10],
    html: `<p>A move is called <b>brilliant</b> when it is a <b>good piece sacrifice</b>: it gives material and is still the best (or almost the best) move, and you are not worse after it.</p>
<h3>The final exam</h3><p>Three forcing candidates are shown. Only one is the brilliant sacrifice; the others look tempting but fail. For each candidate, find the opponent's <b>best answer</b> &mdash; then pick, and play the combination to the end.</p>
<div class="tip">Brilliant moves are not hope: every one in these problems has been checked by the engine. Trust the calculation, not the material count.</div>` }
  ]}
];
