// Calculation section: Intro to Calculation, then Advanced Calculation.
// Method synthesised from Kotov (Think Like a Grandmaster), Dvoretsky & Aagaard (candidate moves, elimination,
// comparison, forcing moves first, the opponent's resources), Tisdall (stepping stones) and Nunn (loose pieces).
// mode: scan (count checks/captures) | line (play a line in your head and count) | choose (pick the right candidate)
//       blind (pieces don't move while you solve) | normal.  themes/band/plies select Lichess puzzles (tools/build_calc.py).
window.CALC = [
{ id: "intro", name: "Intro to Calculation", goal: "A fixed routine: scan forcing moves, list candidates, check the reply, count at the end.",
  lessons: [
  { id: "c_cct", title: "Checks, Captures, Threats", mode: "scan", themes: [], band: [1000, 1700], plies: [2, 8],
    html: `<p>Every strong player starts the same way: before thinking about plans, they <b>scan the forcing moves</b>. Forcing moves limit the opponent's answers, so they are the only lines you can calculate to the end.</p>
<h3>The scan, in this order</h3><ol><li><b>Checks</b> &mdash; all of them, even the "silly" sacrifices. A check leaves the opponent 1&ndash;3 replies.</li>
<li><b>Captures</b> &mdash; every capture, for both sides. Which pieces are loose (undefended)?</li>
<li><b>Threats</b> &mdash; moves that attack something big or threaten mate next move.</li></ol>
<h3>Do it for the opponent too</h3><p>Ask: "If it were <i>his</i> move, what would he play?" His checks and captures tell you what you must not allow.</p>
<div class="tip">In these problems you only <b>count</b> &mdash; how many checks, or how many captures. No guessing: look at every piece, one by one. Missing a check you could have given is the most common reason club players miss tactics.</div>` },
  { id: "c_force", title: "Forcing Moves First", mode: "normal", themes: ["mateIn2"], band: [1000, 1600], plies: [4, 4],
    html: `<p>Kotov's famous "tree of analysis" taught to list all candidates and calculate each once. Later trainers (Dvoretsky, Aagaard) improved it with one key rule: <b>calculate the most forcing move first</b>.</p>
<h3>Why forcing first?</h3><ul><li>A check gives the opponent few answers, so the tree stays <b>narrow</b> and you can see to the end.</li>
<li>If a forcing line wins, you are done &mdash; no need to analyse quiet moves.</li>
<li>If it fails, you have learned something about the position (which squares are weak, which pieces are overloaded).</li></ul>
<h3>Order of work</h3><ol><li>Checks &rarr; 2. Captures &rarr; 3. Threats &rarr; 4. Only then quiet moves.</li></ol>
<div class="tip">Every problem here is a mate in 2. Start with the checks, even the queen sacrifice that "can't work".</div>` },
  { id: "c_cand", title: "Candidate Moves", mode: "normal", themes: ["long"], band: [1100, 1700], plies: [6, 6],
    html: `<p>A <b>candidate move</b> is a move worth calculating. Strong players pick <b>2&ndash;4 candidates</b> before calculating any of them &mdash; otherwise they fall in love with the first idea.</p>
<h3>How to find candidates</h3><ul><li>The forcing moves from your scan.</li><li>Moves that hit the opponent's <b>weaknesses</b>: loose pieces, a weak king, an overloaded defender.</li>
<li>Aagaard's three questions: <b>Where are the weaknesses? Which is my worst piece? What does my opponent want?</b></li></ul>
<h3>Then calculate them one by one</h3><p>Go through each line once, clearly, to the end. Don't jump back and forth between moves &mdash; that wastes time and creates confusion (the "Kotov syndrome": after long thinking, playing a move you never checked).</p>
<div class="tip">These are 3-move combinations. Before your first move, name at least two candidates to yourself.</div>` },
  { id: "c_reply", title: "Your Opponent's Best Reply", mode: "normal", themes: ["attraction", "deflection"], band: [1100, 1800], plies: [4, 8],
    html: `<p>The most common calculation mistake: you look at your move, then imagine the opponent plays the reply you <i>want</i>. Masters do the opposite &mdash; they look for the opponent's <b>strongest</b> answer.</p>
<h3>The opponent's resources</h3><ul><li>His <b>checks</b> and <b>captures</b> after your move (especially an in-between check).</li>
<li>Counter-attacks: attacking your queen or king instead of defending.</li><li>Defensive moves: blocking, giving the king air, bringing a defender.</li></ul>
<h3>Rule of thumb</h3><p>If you are sure your move works, start with his weakest-looking replies to confirm quickly. If you have doubts, start with his <b>best</b> reply &mdash; that is where the refutation hides.</p>
<div class="tip">In these problems you attack with a sacrifice (a decoy or a deflection). Before you play it, ask: <b>what is his best way to say no?</b> Take the bait, refuse it, give a check &mdash; your combination must beat every answer.</div>` },
  { id: "c_end", title: "Calculate to the End & Count", mode: "line", themes: ["long", "veryLong"], band: [1100, 1800], plies: [6, 10],
    html: `<p>A line is finished only when you reach a <b>quiet position</b>: no checks, no captures, no direct threats left. Stop in the middle of an exchange and you will misjudge it.</p>
<h3>At the end of every line</h3><ol><li>Make sure the position is quiet (can anyone take something?).</li><li><b>Count the material</b>: pawn 1, knight 3, bishop 3, rook 5, queen 9.</li>
<li>Then evaluate: king safety, active pieces, passed pawns.</li></ol>
<p>A classic error: in the middle of a capture sequence you are a piece up and stop calculating &mdash; one more move and the piece is gone.</p>
<div class="tip">Here you don't move pieces at all. Read the line, play it on the board in your head, and say how much material the winning side has gained at the end.</div>` },
  { id: "c_hands", title: "Hands Off: Two-Move Lines", mode: "blind", themes: ["short"], band: [900, 1500], plies: [4, 4],
    html: `<p>In a real game you can't move the pieces while you think. Every calculation is done <b>in your head</b> &mdash; so we train it that way.</p>
<h3>How it works</h3><ul><li>You play your first move. The pieces on the board <b>stay where they are</b>.</li>
<li>I tell you the opponent's reply. Update the picture in your head.</li><li>Play your second move as if the pieces had moved (tap the square where your piece <i>really</i> is now).</li></ul>
<h3>Tips</h3><ul><li>Say the moves to yourself: "bishop takes f7, king takes f7, knight g5 check".</li><li>Pay attention to the squares that became <b>empty</b> &mdash; new lines open for your rooks and bishops.</li></ul>
<div class="tip">This links the Mind's Eye training to real calculation. When you finish, I show the whole line on the board.</div>` }
  ] },
{ id: "adv", name: "Advanced Calculation", goal: "See the hidden moves, choose between candidates, and calculate deep lines without the board.",
  lessons: [
  { id: "a_blind", title: "Blind Spots: Quiet & Backward Moves", mode: "normal", themes: ["quietMove"], band: [1450, 2100], plies: [4, 8],
    html: `<p>Some moves are simply <b>invisible</b> to most players, even strong ones. Trainers call them blind spots:</p>
<ul><li><b>Backward moves</b> &mdash; a queen or bishop retreating to fork two pieces.</li><li><b>Quiet moves</b> &mdash; no check, no capture, but a threat that can't be stopped.</li>
<li><b>Long moves</b> &mdash; a rook or bishop crossing the whole board.</li><li>Moves of a piece that "already did its job" or a <b>pinned</b> piece that is pinned only relatively.</li></ul>
<h3>The fix</h3><p>When the forcing moves don't work, run a second scan: for <b>each</b> of your pieces, look at every square it can reach &mdash; backwards too. Ask "what would this piece threaten from there?"</p>
<div class="tip">Each solution contains a quiet move. If no check works, look for a move that threatens mate or wins a piece next move.</div>` },
  { id: "a_zwisch", title: "The In-Between Move", mode: "normal", themes: ["intermezzo"], band: [1450, 2100], plies: [4, 8],
    html: `<p>When you calculate an exchange, you assume the "automatic" recapture. A <b>zwischenzug</b> (in-between move) breaks that assumption: instead of recapturing, a player first gives a check or makes a bigger threat.</p>
<h3>Where to look</h3><ul><li>Before every recapture in your line, ask: "Is there a check first?"</li><li>Look at it for <b>both</b> sides &mdash; the opponent's zwischenzug is the most common way a calculated line collapses.</li>
<li>A piece that is attacked can often make a threat first ("desperado").</li></ul>
<div class="tip">In these problems the obvious recapture is not the best. Find the move in between.</div>` },
  { id: "a_elim", title: "Elimination & Comparison", mode: "choose", themes: ["long+advantage", "long+crushing", "veryLong"], band: [1450, 2100], plies: [6, 10],
    html: `<p>Two techniques from Aagaard's <i>Calculation</i>, built on Dvoretsky's school:</p>
<h3>Elimination</h3><p>When you have several candidates and you don't know which is best, look for each move's <b>fault</b> instead of its merit. A candidate with a clear refutation is crossed out. Often only one move survives.</p>
<h3>Comparison</h3><p>When two candidates lead to similar positions, don't calculate both to the end. Find the <b>difference</b> between them (a pawn on a different square, a tempo, a check that exists in one line only) and decide on that difference.</p>
<h3>Emergency rule</h3><p>If you can't decide, choose the move that keeps the most options and the safest king.</p>
<div class="tip">Each problem shows 3 forcing candidates (green, blue, yellow). Only one works. Find the faults of the other two, pick, then play the combination.</div>` },
  { id: "a_steps", title: "Stepping Stones: Deep Lines Blind", mode: "blind", themes: ["long"], band: [1300, 1900], plies: [6, 6],
    html: `<p>To calculate deep, you need clear "checkpoints". GM Jonathan Tisdall's <b>stepping stones</b>: every 2&ndash;3 moves, stop and build a <b>clear picture</b> of the position before going further.</p>
<h3>How to build a stone</h3><ul><li>Name what changed: which pieces moved, which squares are now empty, which pieces were captured.</li><li>Name the king positions and the loose pieces in the new position.</li>
<li>Only then look for the next forcing move from that picture.</li></ul>
<p>This is why Mind's Eye training matters: a clear picture at move 3 is worth more than a blurry one at move 6.</p>
<div class="tip">Three-move combinations, and the pieces never move until you finish. After each reply, stop for a second and rebuild the picture.</div>` },
  { id: "a_attack", title: "Calculate the Sacrifice to the End", mode: "blind", themes: ["sacrifice+long"], band: [1600, 2200], plies: [6, 6],
    html: `<p>Attacking players win because they <b>calculate the sacrifice to the end</b> before they play it. Tal could sacrifice "intuitively" because he had calculated thousands of such lines before.</p>
<h3>The attacker's calculation routine</h3><ol><li><b>Picture the target</b>: mate, or winning the material back with interest.</li>
<li>List every <b>forcing</b> follow-up after the sacrifice: checks first, then captures, then threats.</li>
<li>For each defence, find your <b>next forcing move</b>. If at some point you have no forcing move, the attack has run out &mdash; stop and count.</li>
<li><b>Blunder-check the final position</b>: no back-rank mate or perpetual for him.</li></ol>
<div class="tip">Hands off: the pieces do not move. Sacrifice, then play the whole combination in your head, like in a real game before you touch the piece.</div>` },
  { id: "a_deep", title: "Deep Calculation: Mate in 3 Blind", mode: "blind", themes: ["mateIn3"], band: [1400, 2100], plies: [6, 6],
    html: `<p>The final test: three-move mates, calculated completely in your head before the pieces show anything.</p>
<h3>The full routine</h3><ol><li><b>Scan</b>: checks, captures, threats &mdash; for both sides.</li><li><b>Candidates</b>: 2&ndash;4 moves, forcing ones first.</li>
<li><b>Calculate</b> each once, clearly, with the opponent's <b>best</b> reply and every check in between.</li><li><b>Stepping stones</b> every 2 moves.</li>
<li><b>Count and evaluate</b> at a quiet end position.</li><li><b>Blunder check</b> the move you are about to play: look at the board "with the eyes of a beginner".</li></ol>
<div class="tip">Mates in 3 without the pieces moving. Take your time &mdash; accuracy first, speed later.</div>` }
  ] }
];
