"use strict";
/* ---------- Openings & Counter-openings: learn a line, then quiz until it is perfect ---------- */
const REP = window.REP || [];
const REP_BY = {}; REP.forEach(o => REP_BY[o.id] = o);
const MASTER = 3; // perfect runs in a row = line mastered
const opTab = o => o.group === "open" ? "openings" : "counter";
function lineSt(opId, li) { const o = S.op[opId] = S.op[opId] || {}; return o[li] = o[li] || { streak: 0, runs: 0, perfect: 0 }; }
function opMastered(o) { return o.lines.filter((_, i) => { const st = lineSt(o.id, i); return Math.max(st.best || 0, st.streak) >= MASTER; }).length; } // once mastered, a line stays mastered
function stars(n) { return `<span class="stars">${[0, 1, 2].map(i => `<i class="${i < n ? "on" : ""}">&#9733;</i>`).join("")}</span>`; }

function repList(group) {
  const open = group === "open", tab = open ? "openings" : "counter";
  if (!tabOpen(tab)) return lockedTab(tab, open ? "Openings" : "Counter-Openings");
  setTitle(open ? "Openings" : "Counter-Openings", false, tab);
  const ops = REP.filter(o => o.group === group);
  const r = roadState();
  const card = o => {
    const m = opMastered(o), n = o.lines.length, st = r.item["O:" + o.id] || "open", lock = st === "locked";
    return `<div class="card click opcard ${lock ? "locked" : ""}" onclick="go('#/op/${o.id}')">
      <div class="row"><h2>${lock ? LOCK + " " : ""}${esc(o.name)}</h2><span class="side ${o.side}">${o.side === "w" ? "White" : "Black"}</span></div>
      <div class="muted">${esc(o.who)}</div>
      <div class="bar"><i style="width:${(100 * m / n) | 0}%"></i></div><div class="muted">${m}/${n} lines mastered${st === "done" ? " &#10003; passed" : ""}</div></div>`;
  };
  const TIER = ["", "Openings I: your first repertoire", "Openings II: the most played GM openings", "Openings III: a complete 1.e4 / ...e6-d5 repertoire", "Gambits: attack from move one"];
  const ps = r.item["L:opening"] || "open";
  $view.innerHTML = open
    ? teacher("Learn a line, then the quiz repeats it until you play it <b>perfectly 3 times in a row</b>. An opening is passed when every line has 3 stars &mdash; then the next one opens. The GM openings were chosen from <b>1.1 million master games</b> (Lichess masters database, 2015&ndash;2026). The <b>gambits</b> were kept only if they hold up in master games.") +
      [1, 2, 3, 4].map(t => `<h3 class="sec-h">${esc(TIER[t])}</h3>` +
        (t === 1 ? `<div class="card click" onclick="go('#/lesson/opening')"><div class="row"><h2>Opening principles &amp; traps</h2><span class="badge ${ps === "done" ? "done" : "cur"}">${ps === "done" ? "Passed" : "Start here"}</span></div><div class="muted">Centre, development, king safety + 10 problems</div></div>` : "") +
        ops.filter(o => (o.tier || 1) === t).map(card).join("")).join("")
    : teacher("Club players love the <b>London System</b> and the <b>Italian Game</b>. Here is how strong players neutralise them as Black. Quiz each line until it is automatic &mdash; finish one to open the next.") +
      ops.map(card).join("");
}

function opScreen(id) {
  const o = REP_BY[id]; if (!o) return go("#/openings");
  if (!itemOpen("O:" + id)) return lockedScreen("O:" + id, o.name);
  setTitle(o.name, true, opTab(o));
  const m = opMastered(o);
  $view.innerHTML = teacher(o.intro) + o.lines.map((l, i) => {
    const st = lineSt(id, i);
    return `<div class="card line"><div class="row"><h2>${i + 1}. ${esc(l.name)}</h2>${stars(Math.min(st.streak, MASTER))}</div>
      <div class="muted mono">${esc(l.san.slice(0, 8).join(" "))}${l.san.length > 8 ? " &hellip;" : ""}</div>
      <div class="row" style="justify-content:flex-start"><button class="btn small sec" onclick="go('#/learn/${id}/${i}')">Learn</button><button class="btn small" onclick="go('#/quiz/${id}/${i}')">Quiz</button></div></div>`;
  }).join("") + `<button class="btn go" onclick="go('#/quiz/${id}')">Quiz all lines until perfect</button>
  <p class="muted" style="text-align:center">${m}/${o.lines.length} lines mastered (&#9733;&#9733;&#9733; = 3 perfect runs in a row)</p>`;
}

/* --- learn: step through the line with Coach Knight's comments --- */
let LN = null;
function posAt(line, n) { let pos = parseFen(START_FEN), last = null; for (let i = 0; i < n; i++) { const m = line.uci[i]; pos = applyUci(pos, m); last = [sqIdx(m.slice(0, 2)), sqIdx(m.slice(2, 4))]; } return { pos, last }; }
function moveList(line, n, cur) {
  return `<div class="moves">${line.san.slice(0, n).map((s, i) => `<span class="${i === cur ? "cur" : i > cur ? "fut" : ""}" data-p="${i + 1}">${esc(s)}</span>`).join(" ")}</div>`;
}
function learnScreen(id, li) {
  const o = REP_BY[id]; const line = o && o.lines[li]; if (!line) return go("#/openings");
  if (!itemOpen("O:" + id)) return lockedScreen("O:" + id, o.name);
  setTitle(line.name, true, opTab(o));
  LN = { o, line, li, ply: 0 };
  $view.innerHTML = teacher("") + BOARD_HTML + `<div id="ml"></div>
  <div class="lessonbar"><button class="sq-btn" id="prevB" aria-label="Previous">&#8592;</button><button class="btn go" id="nextB">Next</button></div>`;
  document.getElementById("prevB").onclick = () => { if (LN.ply > 0) { LN.ply--; showLearn(); } };
  document.getElementById("nextB").onclick = () => { if (LN.ply < line.uci.length) { LN.ply++; showLearn(); } else go(`#/quiz/${id}/${li}`); };
  document.getElementById("ml").onclick = e => { const s = e.target.closest("[data-p]"); if (s) { LN.ply = +s.dataset.p; showLearn(); } };
  showLearn();
}
function showLearn() {
  const { line, ply, o } = LN, n = line.uci.length;
  const { pos, last } = posAt(line, ply);
  const nxt = ply < n ? [line.uci[ply].slice(0, 4) + ":y"] : [];
  drawBoard(pos, { flip: o.side === "b", last, arrows: nxt });
  say(ply === 0 ? `<b>${esc(line.name)}</b>. You play ${o.side === "w" ? "White" : "Black"}. Press Next to see each move &mdash; the yellow arrow shows what comes next.`
    : `<b>${esc(line.san[ply - 1])}</b> ${line.notes[ply - 1] || ""}`);
  document.getElementById("ml").innerHTML = moveList(line, n, ply - 1);
  document.getElementById("nextB").textContent = ply === n ? "Quiz this line" : "Next";
  document.getElementById("prevB").style.visibility = ply ? "visible" : "hidden";
}

/* --- quiz: you play your side from memory; mistakes send the line back into the queue --- */
let Q = null;
function quizScreen(id, li) {
  const o = REP_BY[id]; if (!o) return go("#/openings");
  if (!itemOpen("O:" + id)) return lockedScreen("O:" + id, o.name);
  const single = li != null && li !== "" && o.lines[+li];
  setTitle(single ? "Quiz: " + o.lines[+li].name : o.name + " quiz", true, opTab(o));
  Q = { o, single, queue: single ? [+li] : shuffle(o.lines.map((_, i) => i)), clean: 0, repeats: 0, color: o.side };
  Q.total = Q.queue.length;
  $view.innerHTML = teacher("") + `<div class="row muted" id="qinfo"></div>` + BOARD_HTML + `<div id="ml"></div>
  <div style="text-align:center" id="ctrl"></div>`;
  const qz = Q; DRAG = { st: qz, redraw: quizDraw, onMove: quizMove, ok: () => Q === qz && !qz.busy && !qz.over };
  document.getElementById("board").onclick = e => {
    const sq = e.target.closest(".sq"); if (!sq || Q.busy || Q.over) return;
    boardTap(+sq.dataset.i, Q, quizDraw, quizMove);
  };
  nextQuizLine();
}
function quizDraw(extra) {
  drawBoard(Q.pos, Object.assign({ flip: Q.color === "b", last: Q.last, sel: Q.sel, targets: Q.sel != null ? targets(Q.pos, Q.sel) : [] }, extra || {}));
}
function quizCtrl() {
  document.getElementById("ctrl").innerHTML = `<button class="btn small sec" id="qh">Hint</button><button class="btn small sec" id="qs">Show move</button>`;
  document.getElementById("qh").onclick = () => { if (Q.busy || Q.over) return; Q.errors++; quizDraw({ hint: sqIdx(Q.line.uci[Q.ply].slice(0, 2)) }); say("Hint: move the highlighted piece. (This line will be repeated.)"); };
  document.getElementById("qs").onclick = () => { if (Q.busy || Q.over) return; Q.errors++; quizShow(); };
}
function nextQuizLine() {
  if (!Q.queue.length) return quizDone();
  Q.li = Q.queue.shift(); Q.line = Q.o.lines[Q.li];
  Q.pos = parseFen(START_FEN); Q.ply = 0; Q.errors = 0; Q.sel = null; Q.last = null; Q.over = false; Q.busy = false;
  document.getElementById("qinfo").innerHTML = `<span>${esc(Q.line.name)}</span><span>${Q.single ? "until perfect" : `${Q.clean}/${Q.total} perfect`}${Q.repeats ? ` &middot; ${Q.repeats} repeat${Q.repeats > 1 ? "s" : ""}` : ""}</span>`;
  quizCtrl();
  say(`<b>${esc(Q.line.name)}</b>. Play ${Q.color === "w" ? "White's" : "Black's"} moves from memory.`);
  quizDraw(); quizUpdateList();
  quizAuto(true);
}
const userTurn = () => (Q.ply % 2 === 0 ? "w" : "b") === Q.color;
function quizPlay(uci) { Q.pos = applyUci(Q.pos, uci); Q.last = [sqIdx(uci.slice(0, 2)), sqIdx(uci.slice(2, 4))]; Q.ply++; }
function quizUpdateList() { document.getElementById("ml").innerHTML = moveList(Q.line, Q.ply, Q.ply - 1); }
function quizAuto(first) {
  if (Q.ply >= Q.line.uci.length) return quizLineEnd();
  if (userTurn()) { Q.busy = false; return; }
  Q.busy = true;
  setTimeout(() => {
    if (!Q || Q.over) return;
    quizPlay(Q.line.uci[Q.ply]); quizDraw(); quizUpdateList();
    const n = Q.line.notes[Q.ply - 1];
    if (!first || Q.ply > 1) say(`Opponent: <b>${esc(Q.line.san[Q.ply - 1])}</b>${n ? " &mdash; " + n : ""}${Q.ply < Q.line.uci.length ? "<br>Your move." : ""}`);
    quizAuto(false);
  }, first ? 500 : 450);
}
function quizMove(uci) {
  const exp = Q.line.uci[Q.ply];
  if (uci === exp) {
    quizPlay(uci); quizDraw(); quizUpdateList();
    const n = Q.line.notes[Q.ply - 1];
    say(`&#10003; <b>${esc(Q.line.san[Q.ply - 1])}</b>${n ? " &mdash; " + n : ""}`, "happy");
    quizAuto(false);
  } else {
    Q.errors++;
    say(`Not quite. The move is <b>${esc(Q.line.san[Q.ply])}</b> &mdash; play it on the board. This line will come back.`, "sad");
    quizDraw({ wrong: sqIdx(uci.slice(2, 4)), arrows: [exp.slice(0, 4) + ":g"] });
  }
}
function quizShow() {
  const exp = Q.line.uci[Q.ply];
  say(`The move is <b>${esc(Q.line.san[Q.ply])}</b>. Play it on the board. (This line will be repeated.)`);
  quizDraw({ arrows: [exp.slice(0, 4) + ":g"] });
}
function quizLineEnd() {
  Q.over = true; Q.busy = false;
  const st = lineSt(Q.o.id, Q.li); st.runs++;
  const perfect = Q.errors === 0;
  if (perfect) { st.streak++; st.perfect++; Q.clean++; st.best = Math.max(st.best || 0, st.streak); } else { st.streak = 0; Q.queue.push(Q.li); Q.repeats++; }
  save();
  const s = Math.min(st.streak, MASTER);
  say(perfect ? `Perfect! ${stars(s)} ${st.streak >= MASTER ? "Line mastered." : `${MASTER - s} more perfect run${MASTER - s > 1 ? "s" : ""} to master it.`}`
    : `${Q.errors} mistake${Q.errors > 1 ? "s" : ""}. No problem &mdash; we play this line again until it's perfect.`, perfect ? "happy" : "sad");
  const more = Q.queue.length;
  document.getElementById("ctrl").innerHTML = `<button class="btn go" id="qn">${more ? (perfect ? "Next line" : "Repeat later") : "Finish"}</button>`;
  if (!perfect && Q.queue.length === 1) document.getElementById("qn").textContent = "Play it again";
  document.getElementById("qn").onclick = nextQuizLine;
}
function quizDone() {
  const o = Q.o, m = opMastered(o);
  const st = Q.single ? lineSt(o.id, Q.li) : null;
  $view.innerHTML = teacher(Q.single
    ? (st.streak >= MASTER ? `Line mastered ${stars(3)}! Keep it fresh with the full quiz now and then.` : `Perfect run! ${stars(Math.min(st.streak, MASTER))} Play it again to reach 3 stars.`)
    : `Every line played perfectly${Q.repeats ? ` (after ${Q.repeats} repeat${Q.repeats > 1 ? "s" : ""})` : " on the first try"}! ${m}/${o.lines.length} lines mastered.${opDoneEver(o) ? " <b>Opening passed</b> &mdash; the next step of your path is open." : " Every line needs 3 stars to pass the opening."}`, "happy") +
  `<div class="big">${Q.single ? stars(Math.min(st.streak, MASTER)) : `${m}/${o.lines.length}`}</div>
  ${Q.single ? `<button class="btn go" onclick="go('#/quiz/${o.id}/${Q.li}?'+Date.now())">Again</button>` : ""}
  <button class="btn ${Q.single ? "sec" : "go"}" onclick="go('#/quiz/${o.id}?'+Date.now())">Quiz all lines${Q.single ? "" : " again"}</button>
  <button class="btn sec" onclick="go('#/op/${o.id}')">Back to ${esc(o.name)}</button>
  ${opDoneEver(o) && roadState().cur ? `<button class="btn go" onclick="go('${itemHref(roadState().cur.k)}')">Next on your path: ${esc(itemName(roadState().cur.k))}</button>` : ""}`;
}
