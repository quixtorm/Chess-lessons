// Curriculum: 6 stages from ~600 to 2000+. Each lesson = theory + 10 problems.
// "themes" are Lichess puzzle tags used to pick the problems (see tools/build_puzzles.py).
// "band" = puzzle rating range used for that stage's problems.
window.STAGES = [
{
  id: "s1", name: "Foundations", min: 0, max: 1000, band: [700, 1300],
  goal: "Stop losing pieces for free and spot the basic tactics in one move.",
  lessons: [
  { id: "hanging", title: "Hanging Pieces & Blunder Check", cat: "Tactics", themes: ["hangingPiece"],
    html: `<p>Most games under 1200 are decided by a piece left <b>undefended</b> (hanging). Before every single move, you need a habit that catches these.</p>
<h3>The Blunder Check (every move!)</h3>
<ol><li><b>What did my opponent's last move change?</b> What does the moved piece attack now? What did it stop defending?</li>
<li><b>Checks, Captures, Threats</b> &mdash; for <i>both</i> sides. Can I take something for free? Can they?</li>
<li>After choosing your move, <b>picture the board after it</b> and ask: "Is anything of mine now undefended or attacked more times than it is defended?"</li></ol>
<h3>Counting attackers vs defenders</h3>
<p>A piece is safe only if it is defended at least as many times as it is attacked <i>and</i> the cheapest attacker isn't worth less than it. A knight attacked by a pawn is lost even if it is defended twice.</p>
<h3>Values</h3><p>Pawn 1 &middot; Knight 3 &middot; Bishop 3 &middot; Rook 5 &middot; Queen 9. Win material first, then the game becomes much easier.</p>
<div class="tip">In the problems: look for the piece that nobody protects. Take it &mdash; but make sure the capture itself is safe.</div>` },
  { id: "fork", title: "The Fork", cat: "Tactics", themes: ["fork"],
    html: `<p>A <b>fork</b> is one piece attacking two (or more) targets at once. The opponent can only save one.</p>
<h3>Key ideas</h3><ul><li><b>Knights</b> are the best forkers: they attack in a ring and can't be blocked. Classic: Nc7+ hitting king on e8 and rook on a8.</li>
<li><b>Pawn forks</b> are deadly: a pawn attacking two pieces wins one of them.</li>
<li><b>Queen forks</b>: a check plus an attack on a loose piece, e.g. Qa4+ picking up a bishop on b4.</li>
<li>The best targets: the <b>king</b> (check forces a reply), the <b>queen</b>, <b>undefended pieces</b>.</li></ul>
<h3>How to spot it</h3><p>Look at your opponent's king, queen and loose pieces. Is there one square from which one of your pieces hits two of them? If the square is defended, can you <b>force</b> the enemy piece onto a forkable square first (a check or capture)?</p>
<div class="tip">Remember "LPDO": Loose Pieces Drop Off. Forks love loose pieces.</div>` },
  { id: "pin", title: "The Pin", cat: "Tactics", themes: ["pin"],
    html: `<p>A <b>pin</b> attacks a piece that cannot (or should not) move because a more valuable piece stands behind it on the same line. Only bishops, rooks and queens can pin.</p>
<h3>Two kinds</h3><ul><li><b>Absolute pin</b>: the king is behind. The pinned piece is legally frozen.</li>
<li><b>Relative pin</b>: a queen or rook is behind. Moving is legal but loses material.</li></ul>
<h3>How to exploit a pin</h3><ol><li><b>Attack the pinned piece again</b> &mdash; especially with a pawn ("pile on the pin").</li>
<li>The pinned piece <b>doesn't defend</b> anything anymore &mdash; capture what it was guarding.</li>
<li>Create a pin with tempo: Bb5 vs knight c6 with king e8, Bg5 vs knight f6 with queen d8.</li></ul>
<div class="tip">When your opponent's king and queen are on the same line (diagonal, file or rank), always look for a pin.</div>` },
  { id: "skewer", title: "The Skewer", cat: "Tactics", themes: ["skewer"],
    html: `<p>A <b>skewer</b> is a reversed pin: the <b>more valuable</b> piece is in front, it must move, and the piece behind it is captured.</p>
<h3>Typical patterns</h3><ul><li>Rook check on the edge: Ra8+ the king moves, and Rxa-something / Rxh-something wins the rook behind.</li>
<li>Bishop check through king to queen or rook: Bb5+ king moves, Bxe8.</li>
<li>Endgames: king and queen on the same diagonal = queen skewer wins the queen.</li></ul>
<h3>How to spot it</h3><p>Find two enemy pieces on the same line with nothing between them. If the front one is the king or queen, a check or attack along that line is often a skewer.</p>` },
  { id: "mate1", title: "Checkmate in One", cat: "Attacking", themes: ["mateIn1"],
    html: `<p>Checkmate ends the game regardless of material. Train yourself to <b>check every check</b>, every move.</p>
<h3>Method</h3><ol><li>List all your checks (even the "crazy" ones that sacrifice a piece).</li>
<li>For each: can the king <b>capture</b> the checker, <b>block</b> the check, or <b>escape</b> to a free square?</li>
<li>If none &mdash; it is mate.</li></ol>
<h3>Common mating patterns</h3><ul><li><b>Back-rank mate</b>: king trapped by its own pawns, rook or queen checks on the last rank.</li>
<li><b>Queen kiss</b>: queen next to the king, protected by another piece.</li>
<li><b>Smothered mate</b>: king surrounded by its own pieces, a knight gives check.</li></ul>` },
  { id: "backrank", title: "Back-Rank Weakness", cat: "Attacking", themes: ["backRankMate"],
    html: `<p>A castled king behind three unmoved pawns (f7-g7-h7) has <b>no escape square</b>. Any rook or queen reaching the back rank with no defender gives mate.</p>
<h3>Attacking ideas</h3><ul><li>Look for undefended back-rank squares. Count defenders of the back rank: often just one rook.</li>
<li><b>Deflect</b> or <b>sacrifice</b> to remove that defender: Rxe8+! Rxe8, Qxe8#.</li></ul>
<h3>Defending</h3><ul><li>Make "luft" (an escape square) at a quiet moment: h3/h6 or g3/g6.</li>
<li>Keep one rook on the back rank until the danger is gone.</li></ul>` },
  { id: "opposition", title: "Opposition & Key Squares", cat: "Endgames", themes: ["pawnEndgame"],
    html: `<p>In king-and-pawn endings, the kings fight for squares. Two ideas decide almost every position.</p>
<h3>Opposition</h3><p>When the kings stand on the same file with <b>one square between them</b>, the side that does <i>not</i> have to move "has the opposition". The other king must step aside and let the enemy king through.</p>
<h3>Key squares</h3><p>For a pawn on its 2nd-4th rank, the key squares are the three squares <b>two ranks in front of it</b> (pawn e2 &rarr; d4, e4, f4). If your king reaches a key square, the pawn queens &mdash; no matter who is to move.</p>
<h3>Recipe</h3><ol><li>King <b>in front</b> of the pawn, not behind it.</li><li>Take the opposition to push the enemy king aside.</li><li>Walk to a key square, then push the pawn.</li></ol>
<div class="tip">Defending? Stay in front of the pawn and keep the opposition yourself. A rook pawn (a/h) is a draw if your king reaches the corner.</div>` },
  { id: "basicmates", title: "Basic Checkmates", cat: "Endgames", themes: ["endgame+mateIn1", "endgame+mateIn2"],
    html: `<p>You must be able to mate with a queen or a rook against a lone king &mdash; quickly and without stalemate.</p>
<h3>Two rooks (or queen + rook): the ladder</h3><p>One rook cuts off a rank, the other gives check on the next rank. They "climb" the board until the king is on the edge.</p>
<h3>King + queen</h3><ol><li>Put the queen a knight's jump away from the king to shrink its box.</li><li>Push the king to the edge.</li><li>Bring <b>your king</b> close, then mate on the edge.</li></ol>
<h3>King + rook</h3><p>Cut the king off with the rook, bring your king to face it (opposition), then check along the edge. Always make a waiting rook move when you need the opposition.</p>
<div class="tip">Stalemate check: before every quiet move, ask "Does the enemy king still have a legal move?"</div>` }
  ]
},
{
  id: "s2", name: "Club Player", min: 1000, max: 1200, band: [1000, 1500],
  goal: "Calculate two-move combinations and win simple endgames.",
  lessons: [
  { id: "discovered", title: "Discovered Attacks", cat: "Tactics", themes: ["discoveredAttack"],
    html: `<p>A <b>discovered attack</b> happens when one piece moves out of the way and <b>uncovers</b> an attack by the piece behind it (a rook, bishop or queen). Now two pieces attack at once.</p>
<h3>Why it's so strong</h3><ul><li>The moving piece can do <b>anything</b>: capture, check, attack the queen &mdash; while the hidden piece also attacks.</li>
<li><b>Discovered check</b>: the uncovered piece gives check, so the moving piece is free to grab anything.</li></ul>
<h3>How to spot it</h3><p>Look for your long-range piece lined up with an enemy piece, with <b>your own piece in between</b>. That middle piece is a loaded gun. Where can it go with maximum effect?</p>` },
  { id: "doublecheck", title: "Double Check", cat: "Attacking", themes: ["doubleCheck"],
    html: `<p>A <b>double check</b> is a discovered check where the moving piece <i>also</i> gives check. The king is attacked twice.</p>
<h3>The rule</h3><p>You cannot block two checks or capture two pieces at once &mdash; <b>the king must move</b>. That's why double checks often allow huge sacrifices: the checking pieces can be standing on attacked squares!</p>
<h3>Patterns</h3><ul><li>Rook + bishop battery on the king: the bishop moves with check, the rook checks too.</li>
<li>Many famous mates (e.g. Réti's mate pattern) use a double check followed by mate.</li></ul>` },
  { id: "mate2", title: "Mate in Two", cat: "Attacking", themes: ["mateIn2"],
    html: `<p>Now we calculate <b>two moves deep</b>: my move, every reasonable reply, my mate.</p>
<h3>Method</h3><ol><li>Start with <b>forcing moves</b>: checks first, then captures, then threats.</li>
<li>For a check: list <i>all</i> the opponent's replies. Each one must allow a mate.</li>
<li>Look for the <b>sacrifice that drags the king</b> into a mating net, or that removes a key defender.</li>
<li>Sometimes the first move is a <b>quiet move</b> that cuts off the king &mdash; when checks don't work, look at escape squares.</li></ol>
<div class="tip">Visualize the final mating picture first, then ask: what is in the way, and how do I remove it with tempo?</div>` },
  { id: "defender", title: "Removing the Defender", cat: "Tactics", themes: ["capturingDefender"],
    html: `<p>If a piece or square is protected by just one defender, <b>capture or chase away the defender</b>, then win what it protected.</p>
<h3>Ways to remove a defender</h3><ul><li><b>Capture</b> it (even with an exchange sacrifice: Rxf6! when the knight on f6 guards h7).</li>
<li><b>Attack</b> it with a pawn or lower-value piece so it must move.</li>
<li><b>Exchange</b> it off.</li></ul>
<h3>How to spot it</h3><p>Ask about each enemy piece: "What is this piece's job?" A piece with a job is a target.</p>` },
  { id: "trapped", title: "Trapped Pieces", cat: "Tactics", themes: ["trappedPiece"],
    html: `<p>A piece with <b>no safe squares</b> can be attacked and won. Bishops and knights on the edge, and queens that grab pawns, are the usual victims.</p>
<h3>Classic traps</h3><ul><li>A bishop on a7/h7 (after Bxa7 or Bxh7) trapped by b6 / g6.</li>
<li>A knight on the rim: "A knight on the rim is dim" &mdash; check if all its squares are covered.</li>
<li>Queen grabbing the b2 pawn ("poisoned pawn") can get trapped by Rb1 / Nc4 / Na4 ideas.</li></ul>
<h3>Method</h3><p>When an enemy piece goes far from home, count its escape squares. If one move can take all of them away &mdash; do it, then attack it.</p>` },
  { id: "pawnend", title: "King & Pawn Endgames", cat: "Endgames", themes: ["pawnEndgame"],
    html: `<p>Pawn endgames are pure calculation. When you trade down, you must know who wins.</p>
<h3>Essential rules</h3><ul><li><b>Rule of the square</b>: draw a square from the pawn to its promotion rank. If the enemy king can step inside, it catches the pawn.</li>
<li><b>Opposition</b>: kings facing each other with one square between; the side <i>not</i> to move has the opposition and usually wins the key squares.</li>
<li><b>Key squares</b>: for a pawn on the 5th rank or lower, if your king reaches two squares in front of the pawn, the pawn promotes.</li>
<li><b>Outside passed pawn</b>: it deflects the enemy king while your king eats the other pawns.</li>
<li><b>King activity</b>: in the endgame, the king is a strong attacking piece. Centralize it!</li></ul>` }
  ]
},
{
  id: "s3", name: "Sharp Tactician", min: 1200, max: 1400, band: [1200, 1700],
  goal: "Use sacrifices to force tactics; start playing sound openings.",
  lessons: [
  { id: "deflection", title: "Deflection", cat: "Tactics", themes: ["deflection"],
    html: `<p><b>Deflection</b> forces an enemy piece away from an important square or duty, usually with a check or a sacrifice.</p>
<h3>Patterns</h3><ul><li>A rook guards the back rank &mdash; offer a piece it must capture, then mate on the back rank.</li>
<li>The queen defends a piece &mdash; attack the queen or offer an exchange to pull it away.</li></ul>
<h3>Question to ask</h3><p>"Which enemy piece is <b>overloaded</b> &mdash; doing two jobs at once?" Give it a reason to do one job, and the other job collapses.</p>` },
  { id: "attraction", title: "Attraction (Decoy)", cat: "Tactics", themes: ["attraction"],
    html: `<p><b>Attraction</b> lures a piece &mdash; usually the king or queen &mdash; <b>onto</b> a bad square by sacrifice, where a fork, skewer or mate follows.</p>
<h3>Examples</h3><ul><li>Sacrifice on f7 or h7 to drag the king out, then a knight fork with check.</li>
<li>Sacrifice on a square to force the queen there, then a knight fork on king + queen.</li></ul>
<p>Deflection pulls a piece <i>away</i>; attraction pulls it <i>to</i> a square. Both are about "where would I like that piece to stand?"</p>` },
  { id: "exposed", title: "Attacking the Exposed King", cat: "Attacking", themes: ["exposedKing"],
    html: `<p>A king without pawn cover is in danger even with lots of material on the board.</p>
<h3>Principles</h3><ul><li><b>Open lines</b> toward the king: files, diagonals.</li>
<li><b>Bring more attackers than defenders</b>. Count them!</li>
<li>Use <b>checks</b> to gain time, but avoid checks that only push the king to safety.</li>
<li>The queen + knight and queen + bishop are the best attacking duos.</li></ul>
<div class="tip">Before you check, ask: "Where does the king go, and what's my next move then?"</div>` },
  { id: "promotion", title: "Passed Pawns & Promotion", cat: "Endgames", themes: ["promotion", "advancedPawn"],
    html: `<p>A pawn on the 6th or 7th rank is worth almost a piece. Tactics around promotion decide many games.</p>
<h3>Ideas</h3><ul><li><b>Deflect the blocker</b>: sacrifice to remove the piece that stops the pawn.</li>
<li><b>Promotion with check</b> or with a skewer of the king and queen.</li>
<li><b>Underpromotion</b> to a knight when it gives check or avoids stalemate.</li>
<li>Rooks belong <b>behind</b> passed pawns &mdash; yours or your opponent's.</li></ul>` },
  { id: "opening", title: "Opening Principles & Early Traps", cat: "Openings", themes: ["opening"],
    html: `<p>Under 1600 you don't need deep theory; you need <b>principles</b> and awareness of early tactics.</p>
<h3>Principles</h3><ol><li>Control the center with pawns (e4/d4 or e5/d5).</li>
<li>Develop knights before bishops; don't move the same piece twice without a reason.</li>
<li>Castle early (usually by move 10).</li><li>Don't bring the queen out early; connect your rooks.</li></ol>
<h3>Recommended simple repertoire</h3><ul><li>White: 1.e4 with the Italian (Bc4) &mdash; open, tactical, teaches attacking.</li>
<li>Black vs 1.e4: 1...e5 &middot; vs 1.d4: 1...d5 with the Queen's Gambit Declined.</li></ul>
<div class="tip">These problems come from the opening phase: punish early mistakes like unprotected pieces and f7/f2 weaknesses.</div>` },
  { id: "kingside", title: "Kingside Attack", cat: "Attacking", themes: ["kingsideAttack"],
    html: `<p>When the kings castled on the same side, the attack is about <b>pieces</b>. When castled on opposite sides, it's a <b>pawn storm</b> race.</p>
<h3>Classic sacrifices</h3><ul><li><b>Bxh7+</b> (Greek gift): Bxh7+ Kxh7, Ng5+ and Qh5. Needs a knight to reach g5 and the queen to h5.</li>
<li><b>Rxf6 / Nxf6</b> removing the knight that defends h7.</li>
<li><b>Qxh7+ / Qh8+</b> with support from a bishop on the b1-h7 or a1-h8 diagonal.</li></ul>` }
  ]
},
{
  id: "s4", name: "Strong Club Player", min: 1400, max: 1600, band: [1400, 1900],
  goal: "Master in-between moves, line tactics and the basic rook endgames.",
  lessons: [
  { id: "intermezzo", title: "Zwischenzug (In-between Move)", cat: "Tactics", themes: ["intermezzo"],
    html: `<p>A <b>zwischenzug</b> is an unexpected move played <i>instead of</i> the "obvious" recapture or reply &mdash; usually a check or a bigger threat.</p>
<h3>Why players miss it</h3><p>We assume recaptures are automatic. Strong players always ask: "Before I recapture, do I have a <b>check</b> or a <b>stronger threat</b>?"</p>
<h3>Typical uses</h3><ul><li>Insert a check to improve your position, then recapture.</li>
<li>Attack the queen first, then take back the piece.</li>
<li>Defensively: answer a threat with a counter-threat.</li></ul>` },
  { id: "clearance", title: "Clearance & Interference", cat: "Tactics", themes: ["clearance", "interference"],
    html: `<p>Two line tactics:</p><ul><li><b>Clearance</b>: move (often sacrifice) <i>your own</i> piece out of the way to open a line or square for another piece.</li>
<li><b>Interference</b>: put a piece <i>between</i> an enemy piece and what it defends, cutting the line.</li></ul>
<h3>How to spot</h3><p>Clearance: "If my own piece on X weren't there, I would have a mate or a fork." Interference: "These two enemy pieces protect each other along a line. Can I put something in between?"</p>` },
  { id: "xray", title: "X-Ray Attacks", cat: "Tactics", themes: ["xRayAttack"],
    html: `<p>An <b>x-ray</b> is an attack or defense <i>through</i> another piece. A rook on d1 behind your queen on d4 also "defends" d8 through the enemy pieces once they trade.</p>
<h3>Use it</h3><ul><li>In exchange sequences on a file, the x-ray decides who has the last capture.</li>
<li>Skewers are a kind of x-ray: the attack continues through the front piece.</li></ul>
<div class="tip">Count the full battery, not just the front piece, when you calculate trades.</div>` },
  { id: "mates", title: "Mating Patterns", cat: "Attacking", themes: ["smotheredMate", "anastasiaMate", "arabianMate", "hookMate", "bodenMate", "dovetailMate"],
    html: `<p>Strong players don't calculate mates from scratch &mdash; they <b>recognize the picture</b>.</p>
<ul><li><b>Smothered mate</b>: Qg8+! Rxg8, Nf7# &mdash; knight mates a king boxed in by its own pieces.</li>
<li><b>Anastasia's mate</b>: knight on e7 covers g6/g8, a rook mates on the h-file.</li>
<li><b>Arabian mate</b>: rook and knight in the corner (knight on f6, rook on h7 / g8 squares).</li>
<li><b>Hook mate</b>: rook protected by a knight, the knight protected by a pawn.</li>
<li><b>Boden's mate</b>: two bishops on crossing diagonals mate a king castled long.</li>
<li><b>Dovetail mate</b>: queen mates diagonally adjacent to the king, whose escape squares are blocked by its own pieces.</li></ul>` },
  { id: "rookend", title: "Rook Endgames", cat: "Endgames", themes: ["rookEndgame"],
    html: `<p>Rook endgames are the most common endgames. "All rook endings are drawn" &mdash; unless you know the technique.</p>
<h3>Must-know positions</h3><ul><li><b>Lucena</b> (winning): your pawn on the 7th, king in front &mdash; "build a bridge": rook to the 4th rank to shield your king from checks.</li>
<li><b>Philidor</b> (drawing): the defending rook guards its own 3rd rank (the attacker's 6th) until the pawn advances, then check from behind.</li></ul>
<h3>Principles</h3><ul><li><b>Active rook</b> beats passive rook, even a pawn down.</li><li>Rook behind passed pawns. Cut off the enemy king along a file or rank.</li></ul>` },
  { id: "advantage", title: "Converting an Advantage", cat: "Strategy", themes: ["advantage"],
    html: `<p>Not every puzzle ends in mate. Many problems ask for the move that gives a <b>clear, lasting advantage</b>.</p>
<h3>Ask yourself</h3><ul><li>What is my opponent's biggest weakness: a loose piece, weak king, weak pawn, bad piece?</li>
<li>Which move <b>improves my worst piece</b> or <b>exploits</b> that weakness with tempo?</li>
<li>When ahead in material: trade pieces (not pawns), simplify, avoid counterplay.</li></ul>` }
  ]
},
{
  id: "s5", name: "Expert Path", min: 1600, max: 1800, band: [1600, 2100],
  goal: "Find quiet moves, defend accurately and calculate 3+ moves deep.",
  lessons: [
  { id: "quiet", title: "Quiet Moves", cat: "Tactics", themes: ["quietMove"],
    html: `<p>The hardest combinations contain a move that is <b>not a check, capture or direct threat</b> &mdash; yet the opponent cannot stop what follows.</p>
<h3>Where to find them</h3><ul><li>A move that <b>takes away the last escape square</b> before a mate.</li>
<li>A retreat that <b>creates a double threat</b>.</li><li>A move that puts the opponent in <b>zugzwang</b>.</li></ul>
<div class="tip">If all forcing moves fail, ask: "What would I play if it were my move twice?" Then find the quiet move that sets it up.</div>` },
  { id: "oppcastle", title: "Opposite-Side Castling Attacks", cat: "Attacking", themes: ["queensideAttack"],
    html: `<p>When the kings castle on <b>opposite sides</b>, the game becomes a race: whoever opens the enemy king first wins. Defence is too slow &mdash; attack!</p>
<h3>Race rules</h3><ul><li><b>Pawn storm</b>: push the pawns in front of HIS king (they cost you nothing, your own king is not behind them).</li>
<li><b>Open a file</b>: sacrifice a pawn or a piece to open the b-, c- or g-, h-file. One tempo matters more than a pawn.</li>
<li><b>Don't defend, counter</b>: answer his attack with a faster one. Every move must create a threat.</li></ul>
<div class="tip">These problems are attacks on a king castled queenside (a1-c1 area). Look for sacrifices on b2/b7, a2/a7 and c2/c7.</div>` },
  { id: "mate3", title: "Mate in Three and More", cat: "Attacking", themes: ["mateIn3", "mateIn4"],
    html: `<p>Longer mates train <b>calculation</b>: holding a position in your head and checking every defense.</p>
<h3>Calculation discipline</h3><ol><li>Choose <b>candidate moves</b> (forcing first).</li>
<li>Calculate each line to the end <b>once</b>, clearly; don't jump between lines.</li>
<li>At every opponent move, consider their <b>best</b> defense, not the one you hope for.</li>
<li>When you think you're done, <b>blunder-check the final position</b>.</li></ol>` },
  { id: "zugzwang", title: "Zugzwang", cat: "Endgames", themes: ["zugzwang"],
    html: `<p><b>Zugzwang</b>: any move the opponent makes worsens their position, but they must move.</p>
<ul><li>Most common in <b>king and pawn endgames</b> (opposition is a form of zugzwang).</li>
<li>Also in the middlegame, when all enemy pieces are tied down.</li>
<li>Technique: <b>"lose a move"</b> (triangulation with the king, a spare pawn move) to give the move back to your opponent.</li></ul>` },
  { id: "sacrifice", title: "Sacrifices", cat: "Attacking", themes: ["sacrifice"],
    html: `<p>A sacrifice gives material for something more valuable: mate, bigger material back, or a crushing attack.</p>
<h3>Before sacrificing, check</h3><ul><li><b>Concrete</b>: can I calculate a forced win of material or mate?</li>
<li><b>Intuitive</b>: if not fully calculable &mdash; do I have more attackers, an exposed king, and initiative that lasts?</li></ul>
<div class="tip">In these problems the sacrifice always works &mdash; find the follow-up that proves it.</div>` },
  { id: "long", title: "Longer Combinations", cat: "Tactics", themes: ["long"],
    html: `<p>Three-move combinations combine the motifs you learned: <i>deflection then fork</i>, <i>check then skewer</i>, <i>sacrifice then discovered attack</i>.</p>
<h3>Woodpecker approach</h3><p>Solve, note the motif, and redo your missed problems later from the <b>Review</b> screen. Patterns become automatic through repetition, not through reading.</p>` },
  { id: "philidor", title: "Rook Endgame Defence (Philidor)", cat: "Endgames", themes: ["rookEndgame"],
    html: `<p>Half of all endgames are rook endgames, and most of them are drawn with correct defence. The <b>Philidor position</b> is the defender's best friend.</p>
<h3>The Philidor method</h3><ol><li>Your king stands <b>in front of the pawn</b>.</li><li>Your rook guards your <b>3rd rank</b> (the 6th from White's side), so the enemy king cannot come forward.</li><li>As soon as the pawn steps onto that rank, the rook goes to the <b>back</b> and checks from behind: the enemy king has no shelter.</li></ol>
<h3>Rook endgame rules</h3><ul><li>Rooks belong <b>behind passed pawns</b> &mdash; yours and the opponent's.</li><li>An active rook is worth a pawn. Never defend passively if you can attack.</li><li>Cut off the enemy king (Lucena idea) when you are winning.</li></ul>` }
  ]
},
{
  id: "s6", name: "The 2000 Club", min: 1800, max: 3000, band: [1800, 2400],
  goal: "Deep calculation, endgame technique and positional judgment.",
  lessons: [
  { id: "verylong", title: "Deep Calculation", cat: "Tactics", themes: ["veryLong"],
    html: `<p>2000-level players calculate forcing lines 4-5 moves deep accurately.</p>
<h3>Training rules</h3><ul><li>Solve <b>without moving the pieces</b> in your head first; play the move only when sure.</li>
<li>Write down (or say aloud) the main line and the critical defenses.</li>
<li>Spend real time: 3-5 minutes per problem is normal at this level.</li></ul>` },
  { id: "crushing", title: "The Crushing Blow", cat: "Attacking", themes: ["crushing"],
    html: `<p>In these positions one move wins decisively. Your task: find the move that leaves the opponent <b>no defense</b>, not merely a good move.</p>
<p>Compare candidate moves by the <b>opponent's best reply</b>. A move that wins a queen but allows perpetual check is worse than a quiet move that wins a rook with no counterplay.</p>` },
  { id: "minorend", title: "Minor Piece & Queen Endgames", cat: "Endgames", themes: ["bishopEndgame", "knightEndgame", "queenEndgame"],
    html: `<ul><li><b>Bishop endings</b>: put your pawns on the opposite color of your bishop. Opposite-colored bishops are very drawish.</li>
<li><b>Knight endings</b>: like pawn endings &mdash; outside passed pawns are decisive; knights are bad at stopping rook pawns.</li>
<li><b>Queen endings</b>: centralize the queen, use checks to bring your king closer, watch for perpetual check and skewers.</li></ul>` },
  { id: "master", title: "Master Game Moments", cat: "Master Games", themes: ["master", "masterVsMaster"],
    html: `<p>These positions come from games of titled players. Strong players lose to tactics too &mdash; and win with them.</p>
<p>Study how the pieces were placed <b>before</b> the tactic: active pieces, open lines and weaknesses are the soil from which tactics grow. That's the bridge between strategy and tactics.</p>` },
  { id: "brilliant", title: "Brilliant Combinations", cat: "Attacking", themes: ["sacrifice+veryLong", "sacrifice+mateIn4", "sacrifice+mateIn5"],
    html: `<p>The combinations that end up in books: a sacrifice, then another, then mate or a crushing material win. They are long (4+ moves) and every move is forcing.</p>
<h3>How 2000+ players find them</h3><ul><li>They <b>know the patterns</b> (Greek gift, h-file, decoy, smothered mate) &mdash; the Attack section trained exactly these.</li>
<li>They <b>trust forcing moves</b>: each check or capture removes the opponent's choice, so the line can be calculated to the end.</li>
<li>They <b>check the final position</b> once more before the first sacrifice.</li></ul>
<div class="tip">Take your time: 3&ndash;5 minutes per problem is normal. A brilliant combination is calculated, not guessed.</div>` },
  { id: "underpromo", title: "Rare Tricks", cat: "Tactics", themes: ["underPromotion", "enPassant", "castling", "attackingF2F7"],
    html: `<p>Special moves create special tactics: <b>underpromotion</b> (to avoid stalemate or give a knight check), <b>en passant</b> (opening a line), <b>castling</b> with tempo, and attacks on <b>f2/f7</b>.</p>
<p>A 2000 player never forgets the rules can be weapons.</p>` }
  ]
}
];

window.BOOKS = [
  { title: "The Woodpecker Method", author: "Axel Smith & Hans Tikkanen (Quality Chess, 2018)",
    why: "The best-known tactics book for club players heading to 2000+. 1,128 puzzles from easy to hard; you solve the whole set in repeated, faster cycles until the patterns become automatic. This app's Review mode copies that method." },
  { title: "Chess Tactics for Champions", author: "Susan Polgar & Paul Truong",
    why: "A clear, step-by-step tactics primer ideal around 1000-1400: one motif per chapter with many puzzles." },
  { title: "Silman's Complete Endgame Course", author: "Jeremy Silman",
    why: "Endgames organized by rating level: read only your section and the ones below it." },
  { title: "Logical Chess: Move by Move", author: "Irving Chernev",
    why: "Every move of 33 master games explained. Builds strategy and opening understanding." }
];
