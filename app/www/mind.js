"use strict";
/* ---------- Mind's Eye: learn to see the board without looking ----------
   18 levels in 5 stages: coordinates -> geometry -> memory -> moves in your head -> blindfold puzzles.
   A level is passed with 90% in a 15-question session; stars for 100% and for speed. */
const BLIND = window.BLIND || { m1: [], tac: [], m2: [] };
const rnd = n => Math.floor(Math.random() * n);
const EMPTY = () => ({ b: new Array(64).fill(null), turn: "w", cas: "", ep: null });
const PNAME = { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" };
const pcName = p => `${isW(p) ? "white" : "black"} ${PNAME[p.toLowerCase()]}`;
const pcIcon = p => `<span class="pci ${isW(p) ? "w" : "b"}">${GLYPH[p.toLowerCase()]}︎</span>`;
const fr = i => [i & 7, i >> 3];

function reach(t, a, b) {
  const [f1, r1] = fr(a), [f2, r2] = fr(b), df = Math.abs(f1 - f2), dr = Math.abs(r1 - r2);
  if (a === b) return false;
  if (t === "b") return df === dr;
  if (t === "r") return df === 0 || dr === 0;
  if (t === "q") return df === dr || df === 0 || dr === 0;
  if (t === "n") return df * dr === 2;
  return df <= 1 && dr <= 1; // king
}
function knightDist(a, b) {
  const d = new Array(64).fill(-1); d[a] = 0; const q = [a];
  while (q.length) { const x = q.shift(); if (x === b) return d[x]; for (let y = 0; y < 64; y++) if (d[y] < 0 && reach("n", x, y)) { d[y] = d[x] + 1; q.push(y); } }
  return -1;
}
function pieceList(pos) {
  const order = "kqrbnp", side = w => {
    const ps = []; for (let i = 0; i < 64; i++) { const p = pos.b[i]; if (p && isW(p) === w) ps.push([order.indexOf(p.toLowerCase()), p, i]); }
    ps.sort((x, y) => x[0] - y[0] || x[2] - y[2]);
    const pcs = ps.filter(x => x[1].toLowerCase() !== "p").map(x => x[1].toUpperCase() + sqName(x[2]));
    const pw = ps.filter(x => x[1].toLowerCase() === "p").map(x => sqName(x[2]));
    return pcs.join(" ") + (pw.length ? ` &middot; pawns ${pw.join(" ")}` : "");
  };
  return `<div class="plist"><div><b>White:</b> ${side(true)}</div><div><b>Black:</b> ${side(false)}</div></div>`;
}
function randomPieces(n) {
  const kinds = shuffle(["K", "Q", "R", "B", "N", "P", "k", "q", "r", "b", "n", "p"]).slice(0, n), pos = EMPTY(), used = new Set();
  kinds.forEach(p => { let s; do { s = rnd(64); } while (used.has(s) || (p.toLowerCase() === "p" && (s < 8 || s > 55))); used.add(s); pos.b[s] = p; });
  return pos;
}

/* --- question generators. A question: {say, big, kind: choice|tap|multi|move, ...} --- */
const G = {
  color() { const s = rnd(64), [f, r] = fr(s); return { say: "Light or dark square?", big: sqName(s), kind: "choice", choices: ["Light", "Dark"], answer: (f + r) % 2 === 0 ? "Dark" : "Light" }; },
  find(coords, flip) { const s = rnd(64); return { say: `Tap <b>${sqName(s)}</b>.`, big: sqName(s), kind: "tap", board: { coords, flip }, answer: s }; },
  name() {
    const s = rnd(64), [f, r] = fr(s), c = new Set([s]);
    [[f + 1, r], [f - 1, r], [f, r + 1], [f, r - 1], [7 - f, r], [f, 7 - r], [r, f]].forEach(([a, b]) => { if (a >= 0 && a < 8 && b >= 0 && b < 8) c.add(b * 8 + a); });
    const ch = shuffle([s].concat(shuffle([...c].filter(x => x !== s)).slice(0, 3))).map(sqName);
    return { say: "Which square is highlighted?", kind: "choice", board: { coords: false, marks: [sqName(s) + ":y"] }, choices: ch, answer: sqName(s) };
  },
  diag() {
    const a = rnd(64), [f, r] = fr(a); let b;
    if (Math.random() < .5) { const opts = []; for (let i = 0; i < 64; i++) { const [g, h] = fr(i); if (i !== a && Math.abs(g - f) === Math.abs(h - r)) opts.push(i); } b = pick(opts); }
    else do { b = rnd(64); } while (b === a || reach("b", a, b));
    return { say: "Are these two squares on the same diagonal?", big: `${sqName(a)} &middot; ${sqName(b)}`, kind: "choice", choices: ["Yes", "No"], answer: reach("b", a, b) ? "Yes" : "No" };
  },
  knightSq() {
    const s = rnd(64), pos = EMPTY(); pos.b[s] = "N";
    const ans = []; for (let i = 0; i < 64; i++) if (reach("n", s, i)) ans.push(i);
    return { say: `Knight on <b>${sqName(s)}</b>: tap <b>every</b> square it attacks, then press Check.`, kind: "multi", board: { coords: false, pos }, answer: ans };
  },
  reach() {
    const t = pick(["b", "r", "q", "n", "k"]), a = rnd(64); let b;
    if (Math.random() < .5) { const o = []; for (let i = 0; i < 64; i++) if (reach(t, a, i)) o.push(i); b = pick(o); } else do { b = rnd(64); } while (b === a || reach(t, a, b));
    return { say: "On an empty board, can this piece get there in <b>one move</b>?", big: `${pcIcon(t.toUpperCase())} ${PNAME[t]} ${sqName(a)} &rarr; ${sqName(b)}`, kind: "choice", choices: ["Yes", "No"], answer: reach(t, a, b) ? "Yes" : "No" };
  },
  kdist() {
    let a, b, d; do { a = rnd(64); b = rnd(64); d = knightDist(a, b); } while (d < 1 || (d === 1 && Math.random() < .6));
    return { say: "Fewest knight moves from the first square to the second?", big: `${pcIcon("N")} ${sqName(a)} &rarr; ${sqName(b)}`, kind: "choice", choices: ["1", "2", "3", "4", "5", "6"], answer: String(d) };
  },
  snap(n, ms) {
    const pos = randomPieces(n), sqs = []; for (let i = 0; i < 64; i++) if (pos.b[i]) sqs.push(i);
    const s = pick(sqs);
    return { say: `Remember the position! (${ms / 1000}s)`, kind: "tap", board: { coords: false, pos, hideAfter: ms }, ask: `Where was the <b>${pcName(pos.b[s])}</b>? ${pcIcon(pos.b[s])}`, answer: s };
  },
  follow(plies, showStart) {
    const lines = REP.flatMap(o => o.lines).filter(l => l.uci.length >= plies), line = pick(lines);
    let pos = parseFen(START_FEN); const origin = {}; for (let i = 0; i < 64; i++) if (pos.b[i]) origin[i] = i; // square -> start square
    for (let k = 0; k < plies; k++) {
      const u = line.uci[k], from = sqIdx(u.slice(0, 2)), to = sqIdx(u.slice(2, 4)), wasK = pos.b[from].toLowerCase() === "k";
      const o = origin[from]; delete origin[to]; delete origin[from]; origin[to] = o;
      if (wasK && Math.abs((to & 7) - (from & 7)) === 2) { const r = from >> 3, rf = (to & 7) === 6 ? 7 : 0, rt = (to & 7) === 6 ? 5 : 3; origin[r * 8 + rt] = origin[r * 8 + rf]; delete origin[r * 8 + rf]; }
      pos = applyUci(pos, u);
    }
    const moves = line.san.slice(0, plies).join(" ");
    const moved = Object.keys(origin).map(Number).filter(s => origin[s] !== s && pos.b[s] && pos.b[s].toLowerCase() !== "p");
    if (moved.length && Math.random() < .55) {
      const s = pick(moved);
      return { say: `Follow the moves in your head, then answer.`, big: `<span class="mono">${esc(moves)}</span>`, kind: "tap", board: { coords: false, pos: showStart ? parseFen(START_FEN) : null },
        ask: `Where is the <b>${pcName(pos.b[s])}</b> that started on <b>${sqName(origin[s])}</b>? Tap it.`, answer: s, reveal: pos };
    }
    const touched = new Set(); line.uci.slice(0, plies).forEach(u => { touched.add(sqIdx(u.slice(0, 2))); touched.add(sqIdx(u.slice(2, 4))); });
    const s = pick([...touched]), here = pos.b[s], ansTxt = here ? pcName(here) : "empty";
    const opts = new Set([ansTxt, "empty"]); ["P", "N", "B", "Q", "p", "n", "b", "q", "R", "K", "k", "r"].forEach(p => opts.size < 4 && Math.random() < .5 && opts.add(pcName(p)));
    ["P", "n", "B", "p"].forEach(p => opts.size < 4 && opts.add(pcName(p)));
    return { say: "Follow the moves in your head, then answer.", big: `<span class="mono">${esc(moves)}</span><div class="q2">What stands on <b>${sqName(s)}</b> now?</div>`, kind: "choice",
      choices: shuffle([...opts]).map(x => x[0].toUpperCase() + x.slice(1)), answer: ansTxt[0].toUpperCase() + ansTxt.slice(1), reveal: pos };
  },
  blind(kind) {
    const pz = pick(BLIND[kind] || []); if (!pz) return G.color();
    const [id, fen, last, sol, sans, rating] = pz, pos = parseFen(fen), side = pos.turn === "w" ? "White" : "Black";
    const task = kind === "m1" ? "Mate in 1" : kind === "m2" ? "Mate in 2" : "Win material";
    return { say: `${side} to move &mdash; <b>${task}</b>. Opponent just played <b>${esc(last)}</b>. Tap the piece's square, then where it goes.`, big: pieceList(pos),
      kind: "move", board: { coords: true, flip: pos.turn === "b" }, pos, sol, sans, rating, id };
  }
};

const MIND = [
  { name: "See the squares", levels: [
    { name: "Light or dark?", gen: () => G.color(), fast: 2.5, tip: "Every square has a colour you can know without looking. <b>a1 is dark.</b> Count the file (a=1 &hellip; h=8) plus the rank: <b>even = dark, odd = light</b>. Soon you'll just <i>feel</i> it. Also: d1 (White's queen) is light, e1 is dark." },
    { name: "Find the square (with labels)", gen: () => G.find(true, false), fast: 2.5, tip: "Tap the square. Say its name out loud as you tap &mdash; this links the name to the place." },
    { name: "Find the square (no labels)", gen: () => G.find(false, false), fast: 3, tip: "No coordinates now. Use landmarks: the centre squares d4 e4 d5 e5, the long diagonals a1-h8 and h1-a8, and the files where the pieces start." },
    { name: "Find it from Black's side", gen: () => G.find(false, true), fast: 3.5, tip: "The board is flipped: h1 is now top-left. Strong players see both views &mdash; you need this when you play Black." },
    { name: "Name the square", gen: () => G.name(), fast: 3, tip: "Now the other way round: see a square, know its name." }] },
  { name: "Piece geometry", levels: [
    { name: "Same diagonal?", gen: () => G.diag(), fast: 4, tip: "Two squares are on one diagonal when the file distance equals the rank distance (c1-h6: 5 files, 5 ranks). Know the long diagonals by heart: a1-h8 and h1-a8." },
    { name: "Knight jumps", gen: () => G.knightSq(), fast: 8, tip: "A knight always lands on the <b>opposite colour</b>. From the centre it has 8 squares, from the edge 4, from a corner only 2." },
    { name: "Can it get there?", gen: () => G.reach(), fast: 4, tip: "Picture the lines of each piece: rook = same file or rank, bishop = same diagonal (same colour!), queen = both, knight = L-jump, king = one step." },
    { name: "Knight routes", gen: () => G.kdist(), fast: 7, tip: "Knight distance: same colour squares take an even number of moves, opposite colour an odd number. Two squares diagonally adjacent take 2 moves; a1 to h8 takes 6." }] },
  { name: "Board memory", levels: [
    { name: "Snapshot: 3 pieces", gen: () => G.snap(3, 4000), fast: 4, tip: "Look at the position, then it disappears. Name the pieces to yourself: <i>\"white rook f3, black queen c6\"</i>. Words stick better than pictures." },
    { name: "Snapshot: 5 pieces", gen: () => G.snap(5, 5000), fast: 5, tip: "Group pieces: which are near each other? Which attack each other? Relations are easier to remember than single squares." },
    { name: "Snapshot: 8 pieces", gen: () => G.snap(8, 6000), fast: 6, tip: "Masters remember positions as patterns. Scan the board in one order every time: from a1 upward, file by file." }] },
  { name: "Moves in your head", levels: [
    { name: "Follow 4 moves", gen: () => G.follow(4, true), fast: 8, tip: "Read the moves and play them on the board <b>in your head</b>. The starting position is shown, but it does NOT move &mdash; your mind does." },
    { name: "Follow 8 moves", gen: () => G.follow(8, false), fast: 10, tip: "No board now. Track every piece that moves. Say each move to yourself: <i>\"knight from g1 to f3\"</i>." },
    { name: "Follow 12 moves", gen: () => G.follow(12, false), fast: 14, tip: "Twelve moves deep: watch out for captures and castling, they change two squares at once." }] },
  { name: "Blindfold puzzles", levels: [
    { name: "Blindfold mate in 1", gen: () => G.blind("m1"), fast: 25, n: 10, tip: "No pieces on the board &mdash; only a list. Build the position in your head, find the mate, then tap <b>from</b> and <b>to</b> on the empty board." },
    { name: "Blindfold tactics", gen: () => G.blind("tac"), fast: 40, n: 10, tip: "Win material blind: look for checks, captures and forks in your mental picture. After your move I tell you the reply; keep updating the picture." },
    { name: "Blindfold mate in 2", gen: () => G.blind("m2"), fast: 60, n: 10, tip: "The final level: two-move mates without seeing the board. This is real blindfold chess." }] }
];
const LV = []; MIND.forEach((st, si) => st.levels.forEach(l => { l.stage = si; l.n = l.n || 15; l.idx = LV.length; LV.push(l); }));
const lvSt = i => S.mind[i] = S.mind[i] || { best: 0, stars: 0, plays: 0 };
const unlocked = i => itemOpen("M:" + i); // follows the training path (road.js)
function today() { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
function dayStreak() {
  const set = new Set(S.mdays); let n = 0; const d = new Date();
  if (!set.has(today())) d.setDate(d.getDate() - 1);
  for (;;) { const k = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); if (!set.has(k)) return n; n++; d.setDate(d.getDate() - 1); }
}

function mindHome() {
  if (!tabOpen("mind")) return lockedTab("mind", "Mind's Eye");
  setTitle("Mind's Eye", false, "mind");
  const passed = LV.filter((_, i) => lvSt(i).stars > 0).length, cur = LV.findIndex((_, i) => !lvSt(i).stars && unlocked(i));
  const acc = S.mstats.n ? Math.round(100 * S.mstats.ok / S.mstats.n) : 0;
  $view.innerHTML = teacher(`<b>Mind's Eye</b> teaches you to see the board <b>without looking</b> &mdash; from your first coordinate to full blindfold puzzles. It takes months: <b>10&ndash;15 minutes every day</b> beats one long session.`) +
  `<div class="rhead"><div><div class="muted">Levels</div><b>${passed}/${LV.length}</b></div><div><div class="muted">Day streak</div><b>${dayStreak()}</b></div><div><div class="muted">Answers</div><b>${S.mstats.n}</b> <span class="muted">${acc}%</span></div></div>
  <button class="btn go" onclick="go('#/${cur >= 0 ? "mlevel/" + cur : "mwork"}')">${cur >= 0 ? "Continue: " + esc(LV[cur].name) : "Daily workout"}</button>
  ${cur < 0 && passed < LV.length ? `<p class="muted" style="text-align:center">${LOCK} The next Mind's Eye stage opens later on your path.</p>` : ""}
  ${passed ? `<button class="btn sec" onclick="go('#/mwork')">Daily workout (mix of passed levels)</button>` : ""}` +
  MIND.map((st, si) => `<h3 class="sec-h">${si + 1}. ${esc(st.name)}</h3>` + st.levels.map(l => {
    const s = lvSt(l.idx), open = unlocked(l.idx);
    return `<div class="card click mlv ${open ? "" : "locked"}" onclick="go('#/mlevel/${l.idx}')"><div class="row"><span><b>${l.idx + 1}.</b> ${esc(l.name)}</span>
      ${open ? (s.plays ? stars(s.stars) + `<span class="muted" style="margin-left:6px">${s.best}%</span>` : `<span class="badge cur">New</span>`) : "&#128274;"}</div></div>`;
  }).join("")).join("");
}

let M = null;
function mindLevel(i) {
  const l = LV[i]; if (!l) return go("#/mind");
  setTitle(l.name, true, "mind");
  if (!unlocked(i)) return lockedScreen("M:" + i, l.name);
  const s = lvSt(i);
  $view.innerHTML = teacher(l.tip) + `<div class="card"><div class="row"><b>Level ${i + 1} &middot; ${l.n} questions</b>${stars(s.stars)}</div>
    <div class="muted">Pass: 90% correct. &#9733; pass &middot; &#9733;&#9733; 100% &middot; &#9733;&#9733;&#9733; 100% and fast (avg &le; ${l.fast}s)</div></div>
    <button class="btn go" id="mgo">Start</button>`;
  document.getElementById("mgo").onclick = () => mStart([l], l.n, i);
}
function mindWorkout() {
  setTitle("Daily workout", true, "mind");
  const pool = LV.filter((_, i) => lvSt(i).stars > 0 || unlocked(i));
  if (!pool.length) return go("#/mind");
  mStart(pool, 20, null);
}
function mStart(levels, n, li) {
  M = { levels, n, li, i: 0, ok: 0, times: [] };
  $view.innerHTML = teacher("") + `<div class="mprog"><i id="mbar"></i></div><div class="row muted"><span id="mcount"></span><span id="mlv"></span></div>
    <div id="mbig" class="mbig"></div><div id="marea"></div><div id="mctrl"></div>`;
  mNext();
}
function mNext() {
  if (M.i >= M.n) return mDone();
  const lv = M.levels[rnd(M.levels.length)];
  const q = M.q = lv.gen(); q.lv = lv; q.t0 = Date.now(); q.done = false; q.sel = []; q.step = 0; q.wrongs = 0;
  document.getElementById("mbar").style.width = (100 * M.i / M.n) + "%";
  document.getElementById("mcount").textContent = `${M.i + 1}/${M.n}  ·  ✓ ${M.ok}`;
  document.getElementById("mlv").textContent = M.li == null ? lv.name : "";
  say(q.say);
  document.getElementById("mbig").innerHTML = q.big || "";
  document.getElementById("mctrl").innerHTML = "";
  const area = document.getElementById("marea");
  if (q.board) {
    area.innerHTML = BOARD_HTML;
    mDraw(q.board.pos ? { pos: q.board.pos } : {});
    document.getElementById("board").onclick = e => { const sq = e.target.closest(".sq"); if (sq) mTap(+sq.dataset.i); };
    if (q.board.hideAfter) {
      q.locked = true;
      document.getElementById("mctrl").innerHTML = `<div class="mprog small"><i id="mtimer" style="width:100%;transition:width ${q.board.hideAfter}ms linear"></i></div>`;
      requestAnimationFrame(() => requestAnimationFrame(() => { const t = document.getElementById("mtimer"); if (t) t.style.width = "0%"; }));
      const myQ = q;
      setTimeout(() => { if (M && M.q === myQ) { q.locked = false; q.t0 = Date.now(); mDraw({}); say(q.ask); document.getElementById("mctrl").innerHTML = ""; } }, q.board.hideAfter);
    } else if (q.ask) { say(q.say + "<br>" + q.ask); }
  } else area.innerHTML = "";
  if (q.kind === "choice") {
    document.getElementById("mctrl").innerHTML = `<div class="choices ${q.choices.length > 4 ? "c3" : ""}">${q.choices.map(c => `<button class="btn sec" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div>`;
    document.querySelectorAll("[data-c]").forEach(b => b.onclick = () => mAnswer(b.dataset.c === q.answer, b));
  }
  if (q.kind === "multi") {
    document.getElementById("mctrl").innerHTML = `<button class="btn go" id="mchk">Check</button>`;
    document.getElementById("mchk").onclick = () => { const a = new Set(q.answer); mAnswer(q.sel.length === a.size && q.sel.every(x => a.has(x))); };
  }
}
function mDraw(o) {
  const q = M.q; const pos = o.pos || EMPTY();
  drawBoard(pos, Object.assign({ flip: q.board.flip, noCoords: !q.board.coords, marks: q.board.marks || [] }, o));
}
function mTap(i) {
  const q = M.q; if (q.done || q.locked) return;
  if (q.kind === "tap") return mAnswer(i === q.answer, null, i);
  if (q.kind === "multi") {
    const k = q.sel.indexOf(i); if (k >= 0) q.sel.splice(k, 1); else q.sel.push(i);
    return mDraw({ pos: q.board.pos, marks: q.sel.map(s => sqName(s) + ":b") });
  }
  if (q.kind === "move") {
    if (q.from == null) { q.from = i; return mDraw({ sel: i }); }
    if (i === q.from) { q.from = null; return mDraw({}); }
    const uci = sqName(q.from) + sqName(i), exp = q.sol[q.step]; q.from = null;
    if (uci === exp.slice(0, 4)) {
      q.pos = applyUci(q.pos, exp); q.step++;
      const done = q.step >= q.sol.length;
      let txt = `&#10003; <b>${esc(q.sans[q.step - 1])}</b>`;
      if (!done) { txt += `. Opponent replies <b>${esc(q.sans[q.step])}</b>. Your move!`; q.pos = applyUci(q.pos, q.sol[q.step]); q.step++; }
      if (q.step >= q.sol.length) return mAnswer(true);
      say(txt, "happy"); mDraw({ last: [sqIdx(exp.slice(0, 2)), sqIdx(exp.slice(2, 4))] });
    } else mAnswer(false, null, i);
  }
}
function mAnswer(ok, btn, tapped) {
  const q = M.q; if (q.done) return; q.done = true;
  const dt = (Date.now() - q.t0) / 1000;
  M.times.push(dt); if (ok) M.ok++; M.i++;
  S.mstats.n++; if (ok) S.mstats.ok++;
  if (!S.mdays.includes(today())) { S.mdays.push(today()); if (S.mdays.length > 400) S.mdays.shift(); }
  save();
  if (btn) btn.classList.add(ok ? "right" : "wrong");
  if (!ok && q.kind === "choice") document.querySelectorAll("[data-c]").forEach(b => { if (b.dataset.c === q.answer) b.classList.add("right"); });
  let wait = ok ? 450 : 1600;
  if (q.kind === "tap" && q.board) mDraw({ pos: q.reveal || q.board.pos, marks: [sqName(q.answer) + ":g"].concat(!ok && tapped != null ? [sqName(tapped) + ":r"] : []) });
  if (q.kind === "multi") mDraw({ pos: q.board.pos, marks: q.answer.map(s => sqName(s) + ":g").concat(q.sel.filter(s => !q.answer.includes(s)).map(s => sqName(s) + ":r")) });
  if (q.kind === "move") {
    const rest = q.sans.slice(q.step).join(" ");
    if (!ok) { const e = q.sol[q.step]; mDraw({ pos: q.pos, arrows: [e.slice(0, 4) + ":g"] }); say(`No &mdash; the solution is <b>${esc(rest)}</b>.`, "sad"); wait = 3500; }
    else { mDraw({ pos: q.pos }); say(`&#10003; <b>${esc(q.sans[q.sans.length - 1])}</b> &mdash; solved blindfold!`, "happy"); wait = 1800; }
    document.getElementById("mctrl").innerHTML = `<button class="btn go" id="mnx">Next</button>`;
    document.getElementById("mnx").onclick = mNext;
    return;
  }
  if (q.kind === "choice" && q.reveal) { document.getElementById("marea").innerHTML = BOARD_HTML; drawBoard(q.reveal, { noCoords: false }); wait = ok ? 900 : 2600; }
  else if (q.reveal && q.kind === "tap") wait = ok ? 900 : 2400;
  if (q.kind !== "multi") say(ok ? pick(["Correct!", "Yes!", "Right!", "Good!"]) : `No &mdash; the answer is <b>${q.kind === "tap" ? sqName(q.answer) : esc(q.answer)}</b>.`, ok ? "happy" : "sad");
  else say(ok ? "All squares found!" : "Not quite &mdash; green are the knight's squares.", ok ? "happy" : "sad");
  setTimeout(() => { if (M && M.q === q) mNext(); }, wait);
}
function mDone() {
  const pct = Math.round(100 * M.ok / M.n), avg = M.times.reduce((a, b) => a + b, 0) / M.times.length;
  let msg;
  if (M.li != null) {
    const l = LV[M.li], s = lvSt(M.li), st = pct < 90 ? 0 : pct < 100 ? 1 : avg <= l.fast ? 3 : 2;
    s.plays++; s.best = Math.max(s.best, pct); s.stars = Math.max(s.stars, st); save();
    const next = LV[M.li + 1];
    msg = st ? `${pct}% &mdash; level passed! ${stars(st)}${st < 3 ? (st < 2 ? " Get 100% for the second star." : ` Average ${avg.toFixed(1)}s &mdash; get it under ${l.fast}s for 3 stars.`) : " Perfect and fast!"}`
      : `${pct}%. You need 90% to pass. Again &mdash; repetition builds the picture in your head.`;
    $view.innerHTML = teacher(msg, st ? "happy" : "sad") + `<div class="big">${M.ok}/${M.n}</div><p class="muted" style="text-align:center">Average ${avg.toFixed(1)}s per answer</p>
      ${st && next && unlocked(M.li + 1) ? `<button class="btn go" onclick="go('#/mlevel/${M.li + 1}')">Next level: ${esc(next.name)}</button>` : st && next ? `<p class="muted" style="text-align:center">${LOCK} The next Mind's Eye stage opens later on your path.</p>${roadState().cur ? `<button class="btn go" onclick="go('${itemHref(roadState().cur.k)}')">Next on your path: ${esc(itemName(roadState().cur.k))}</button>` : ""}` : ""}
      <button class="btn ${st ? "sec" : "go"}" onclick="go('#/mlevel/${M.li}?'+Date.now())">Play again</button>
      <button class="btn sec" onclick="go('#/mind')">Mind's Eye</button>`;
    return;
  }
  $view.innerHTML = teacher(`Workout done: <b>${pct}%</b>, ${avg.toFixed(1)}s per answer. Same time tomorrow!`, "happy") + `<div class="big">${M.ok}/${M.n}</div>
    <button class="btn go" onclick="go('#/mwork?'+Date.now())">Another round</button><button class="btn sec" onclick="go('#/mind')">Mind's Eye</button>`;
}
