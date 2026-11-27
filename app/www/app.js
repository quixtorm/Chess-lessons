"use strict";
/* ---------- storage ---------- */
const KEY = "road2000";
function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
let S = Object.assign({ rating: null, done: {}, missed: [], cursor: {}, solved: 0, attempts: 0, viewStage: null }, load());
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

const LESSONS = {}; const LESSON_STAGE = {};
STAGES.forEach(st => st.lessons.forEach(l => { LESSONS[l.id] = l; LESSON_STAGE[l.id] = st; }));
const PZ = window.PUZZLES || {};
const PZ_BY_ID = {};
Object.keys(PZ).forEach(k => PZ[k].forEach(p => PZ_BY_ID[p[0]] = p));
const DEMOS = window.DEMOS || {};

const $view = document.getElementById("view");
const $title = document.getElementById("title");
const $back = document.getElementById("backBtn");
$back.onclick = () => history.back();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function setTitle(t, back) { $title.textContent = t; $back.style.visibility = back ? "visible" : "hidden"; document.body.classList.toggle("noback", !back); }
function go(h) { location.hash = h; }

function stageFor(r) { const i = STAGES.findIndex(s => r < s.max); return i === -1 ? STAGES.length - 1 : i; }
function stageProgress(st) { const d = st.lessons.filter(l => S.done[l.id] >= 7).length; return [d, st.lessons.length]; }
function nextLesson() {
  const ci = stageFor(S.rating || 0);
  for (let i = ci; i < STAGES.length; i++) for (const l of STAGES[i].lessons) if (!(S.done[l.id] >= 7)) return l;
  return null;
}

/* ---------- Coach Knight (original mascot) ---------- */
const COACH_SVG = `<svg viewBox="0 0 100 100" class="coach" aria-hidden="true">
 <circle cx="50" cy="54" r="44" fill="#3b3f8f"/>
 <path d="M28 92 L72 92 L68 74 C80 66 84 50 77 36 C71 25 59 19 48 21 L43 12 L38 25 C30 31 24 42 21 53 C19 60 23 65 30 63 L40 59 C44 63 42 69 35 75 Z" fill="#f4ead2" stroke="#2a2a2a" stroke-width="2.5" stroke-linejoin="round"/>
 <path d="M47 22 C55 26 60 34 62 44" fill="none" stroke="#c9b98f" stroke-width="5" stroke-linecap="round"/>
 <circle cx="50" cy="40" r="7.5" fill="#fff" stroke="#2a2a2a" stroke-width="2.5"/><circle cx="66" cy="42" r="7.5" fill="#fff" stroke="#2a2a2a" stroke-width="2.5"/>
 <path d="M57.5 40.5 L58.5 40.5" stroke="#2a2a2a" stroke-width="2.5"/>
 <circle cx="51" cy="41" r="2.6" fill="#2a2a2a"/><circle cx="67" cy="43" r="2.6" fill="#2a2a2a"/>
 <path d="M26 56 C30 58 34 57 37 55" fill="none" stroke="#2a2a2a" stroke-width="2" stroke-linecap="round"/>
 <circle cx="25" cy="54" r="1.6" fill="#2a2a2a"/>
 <path d="M30 18 L56 8 L82 18 L56 28 Z" fill="#1d1f23"/><path d="M42 23 L42 31 C50 36 62 36 70 31 L70 23" fill="#1d1f23"/>
 <path d="M80 18 L80 32" stroke="#e6b450" stroke-width="2.5"/><circle cx="80" cy="34" r="3" fill="#e6b450"/>
</svg>`;
function teacher(html, mood) { return `<div class="teacher ${mood || ""}">${COACH_SVG}<div class="bubble" id="bubble">${html}</div></div>`; }
function say(html, mood) { const b = document.getElementById("bubble"); if (b) { b.innerHTML = html; b.parentElement.className = "teacher " + (mood || ""); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); } }

/* ---------- screens ---------- */
const CAT_ICON = { Tactics: "n", Attacking: "q", Endgames: "k", Openings: "p", Strategy: "r", "Master Games": "b" };
function home() {
  if (!S.rating) return ratingScreen(true);
  setTitle("Learn", false);
  const ci = stageFor(S.rating);
  const si = S.viewStage != null ? S.viewStage : ci;
  const st = STAGES[si];
  const nx = nextLesson();
  const nextInStage = st.lessons.find(l => !(S.done[l.id] >= 7));
  const [d, n] = stageProgress(st);
  const X = [50, 76, 50, 24]; // zigzag columns (%)
  let tiles = "";
  st.lessons.forEach((l, i) => {
    const done = S.done[l.id] >= 7, cur = nextInStage && nextInStage.id === l.id;
    const x = X[i % 4];
    const deco = i % 2 === 0 ? `<span class="deco" style="left:${x > 50 ? 16 : 70}%;top:${i * 112 + 18}px">${GLYPH[["q", "r", "b", "k", "n", "p"][i % 6]]}︎</span>` : "";
    tiles += deco + `<button class="tile ${done ? "done" : cur ? "cur" : "todo"}" style="left:${x}%;top:${i * 112 + 30}px" onclick="go('#/lesson/${l.id}')" aria-label="${esc(l.title)}">
      <span class="dia"><span class="ic">${GLYPH[CAT_ICON[l.cat] || "n"]}︎</span></span>
      ${done ? `<span class="chk">&#10003;</span>` : ""}${cur ? `<span class="flag">Next</span>` : ""}
      <span class="tlabel">${esc(l.title)}</span></button>`;
  });
  $view.innerHTML = `
  ${teacher(`<b>${esc(st.name)}</b> &middot; ${esc(st.goal)}`)}
  <div class="chips">${STAGES.map((s, i) => `<button class="chip ${i === si ? "on" : ""} ${i === ci ? "me" : ""}" onclick="S.viewStage=${i};save();route()">${i + 1}</button>`).join("")}</div>
  <div class="row muted" style="margin:0 4px"><span>Stage ${si + 1}: ${st.min ? st.min : "&lt;"}${st.min ? "&ndash;" + (st.max >= 3000 ? "2000+" : st.max) : st.max}</span><span>${d}/${n} passed</span></div>
  <div class="path" style="height:${st.lessons.length * 112 + 90}px">${tiles}</div>
  <div class="stagename">${esc(st.name)}</div>
  <div class="dock"><button class="sq-btn" onclick="go('#/menu')" aria-label="Menu">&#9776;</button>
   <button class="btn go" onclick="go('#/lesson/${(nextInStage || nx || st.lessons[0]).id}')">${nextInStage || nx ? "Next lesson" : "Review lessons"}</button></div>`;
}

function menu() {
  setTitle("Menu", true);
  const ci = stageFor(S.rating);
  $view.innerHTML = `<div class="card"><div class="row"><div><div class="muted">Your rating</div><div class="big" style="text-align:left;margin:0">${S.rating}</div></div>
    <div style="text-align:right"><div class="muted">Stage</div><b>${esc(STAGES[ci].name)}</b><div class="muted">${S.solved}/${S.attempts} problems solved</div></div></div></div>
  <button class="btn" onclick="go('#/rating')">My Roadmap</button>
  <button class="btn sec" onclick="go('#/review')">Woodpecker Review (${S.missed.length} missed)</button>
  <button class="btn sec" onclick="go('#/books')">Library &amp; Training Plan</button>`;
}

function ratingScreen(first) {
  setTitle("My Roadmap", !first);
  $view.innerHTML = teacher(first ? "Hi, I'm <b>Coach Knight</b>! Let's get you to 2000. What's your rating right now?" : "Let's update your roadmap. What's your rating today?") +
  `<div class="card"><p class="muted">Chess.com rapid rating, or your honest "current form" estimate.</p>
  <input id="r" type="number" inputmode="numeric" min="100" max="3000" value="${S.rating || 1000}">
  <button class="btn" id="go">Build my roadmap</button></div>`;
  document.getElementById("go").onclick = () => {
    const r = parseInt(document.getElementById("r").value, 10);
    if (!(r >= 100 && r <= 3000)) { say("Please enter a rating between 100 and 3000.", "sad"); return; }
    S.rating = r; S.viewStage = null; save();
    if (first) { history.replaceState(null, "", "#/roadmap"); route(); } else go("#/roadmap");
  };
}

function roadmap() {
  setTitle("Roadmap to 2000+", true);
  const ci = stageFor(S.rating);
  const remaining = STAGES.length - ci;
  let html = teacher(`Rating <b>${S.rating}</b>: you start at <b>${esc(STAGES[ci].name)}</b>. About 4&ndash;6 weeks per stage (~${remaining * 4}&ndash;${remaining * 6} weeks) at 45&ndash;60 min a day.`);
  STAGES.forEach((st, i) => {
    const [d, n] = stageProgress(st);
    const cls = i < ci ? "passed" : i === ci ? "current" : "";
    const tag = i < ci ? `<span class="badge done">Review</span>` : i === ci ? `<span class="badge cur">Current</span>` : `<span class="badge">Upcoming</span>`;
    html += `<div class="card click stage ${cls}" onclick="S.viewStage=${i};save();go('#/')">
      <div class="row"><h2>${i + 1}. ${esc(st.name)}</h2>${tag}</div>
      <div class="muted">${st.min ? st.min : "&lt;"}${st.min ? "&ndash;" + (st.max >= 3000 ? "2000+" : st.max) : st.max} &middot; ${esc(st.goal)}</div>
      <div class="bar"><i style="width:${(100 * d / n) | 0}%"></i></div><div class="muted">${d}/${n} lessons passed</div></div>`;
  });
  $view.innerHTML = html;
}

/* lesson = Coach Knight walks you through a demo on the board */
let L = null;
function lessonScreen(id) {
  const l = LESSONS[id]; if (!l) return go("#/");
  const demo = DEMOS[id];
  setTitle(l.title, true);
  L = { id, demo, step: 0 };
  $view.innerHTML = teacher("") + `<div class="boardwrap"><div class="board" id="board"></div><svg class="arrows" id="arrows" viewBox="0 0 8 8"></svg></div>
  <div class="dots" id="sdots"></div>
  <div class="lessonbar"><button class="sq-btn" id="prevB" aria-label="Previous">&#8592;</button><button class="btn go" id="nextB">Next</button></div>
  <details class="card lesson"><summary><b>Lesson notes</b> <span class="muted">(read after the demo)</span></summary>${l.html}</details>`;
  document.getElementById("prevB").onclick = () => { if (L.step > 0) { L.step--; showStep(); } };
  document.getElementById("nextB").onclick = () => {
    if (L.step < L.demo.steps.length - 1) { L.step++; showStep(); }
    else go(`#/practice/${id}`);
  };
  showStep();
}
function showStep() {
  const { demo } = L;
  let pos = parseFen(demo.fen), last = null;
  for (let i = 0; i <= L.step; i++) for (const m of (demo.steps[i].move || "").split(" ").filter(Boolean)) { pos = applyUci(pos, m); last = [sqIdx(m.slice(0, 2)), sqIdx(m.slice(2, 4))]; }
  const st = demo.steps[L.step];
  const flip = demo.orient === "b";
  drawBoard(pos, { flip, last, marks: st.marks || [], arrows: st.arrows || [] });
  say(st.say);
  document.getElementById("sdots").innerHTML = demo.steps.map((_, i) => `<i class="${i < L.step ? "ok" : ""} ${i === L.step ? "cur" : ""}"></i>`).join("");
  const isLast = L.step === demo.steps.length - 1;
  document.getElementById("nextB").textContent = isLast ? "Start 10 problems" : "Next";
  document.getElementById("prevB").style.visibility = L.step ? "visible" : "hidden";
}

function books() {
  setTitle("Library & Plan", true);
  $view.innerHTML = teacher("Train a little every day. Here's the plan and the books I recommend.") + `<div class="card lesson"><h2>Daily training plan (45-60 min)</h2><ol>
  <li><b>15 min</b> &mdash; Review deck (your missed problems). This is the Woodpecker cycle: re-solve until instant.</li>
  <li><b>20 min</b> &mdash; One lesson + its 10 problems.</li>
  <li><b>1 game</b> of 15|10 rapid on Chess.com. Afterwards, find your biggest mistake yourself <i>before</i> running the engine.</li></ol>
  <h3>Rules that gain rating</h3><ul><li>Blunder-check every move (checks, captures, threats).</li><li>Play slower time controls (15|10 or longer) while you improve.</li><li>Endgames are a quarter of your training once above 1400.</li></ul></div>
  <h2 style="font-size:17px">Recommended books</h2>` + BOOKS.map(b => `<div class="card"><h2>${esc(b.title)}</h2><div class="muted">${esc(b.author)}</div><p>${esc(b.why)}</p></div>`).join("") +
  `<p class="muted">Puzzles in this app: Lichess open puzzle database (public domain, CC0).</p>`;
}

/* ---------- chess core ---------- */
const FILES = "abcdefgh";
const sqIdx = s => (s.charCodeAt(1) - 49) * 8 + (s.charCodeAt(0) - 97);
const sqName = i => FILES[i & 7] + ((i >> 3) + 1);
const isW = p => p && p === p.toUpperCase();
function parseFen(fen) {
  const [pl, turn, cas, ep] = fen.split(" ");
  const b = new Array(64).fill(null);
  pl.split("/").forEach((row, ri) => { let f = 0; for (const c of row) { if (/\d/.test(c)) f += +c; else { b[(7 - ri) * 8 + f] = c; f++; } } });
  return { b, turn, cas: cas === "-" ? "" : cas, ep: ep === "-" ? null : sqIdx(ep) };
}
function applyUci(pos, uci) {
  const b = pos.b.slice(); const from = sqIdx(uci.slice(0, 2)), to = sqIdx(uci.slice(2, 4)); const pr = uci[4];
  const p = b[from]; let ep = null; let cas = pos.cas;
  if (p.toLowerCase() === "k" && Math.abs((to & 7) - (from & 7)) === 2) {
    const r = from >> 3; if ((to & 7) === 6) { b[r * 8 + 5] = b[r * 8 + 7]; b[r * 8 + 7] = null; } else { b[r * 8 + 3] = b[r * 8]; b[r * 8] = null; }
  }
  if (p.toLowerCase() === "p") {
    if (to === pos.ep && (to & 7) !== (from & 7) && !b[to]) b[to + (isW(p) ? -8 : 8)] = null;
    if (Math.abs(to - from) === 16) ep = (to + from) / 2;
  }
  b[to] = pr ? (isW(p) ? pr.toUpperCase() : pr) : p; b[from] = null;
  if (p === "K") cas = cas.replace(/[KQ]/g, ""); if (p === "k") cas = cas.replace(/[kq]/g, "");
  [[0, "Q"], [7, "K"], [56, "q"], [63, "k"]].forEach(([s, c]) => { if (from === s || to === s) cas = cas.replace(c, ""); });
  return { b, turn: pos.turn === "w" ? "b" : "w", cas, ep };
}
// pseudo-legal targets (for move dots only; correctness is judged against the solution)
function targets(pos, from) {
  const b = pos.b, p = b[from]; if (!p) return [];
  const w = isW(p), t = p.toLowerCase(), f = from & 7, r = from >> 3, out = [];
  const own = i => b[i] && isW(b[i]) === w;
  const add = (ff, rr) => { if (ff < 0 || ff > 7 || rr < 0 || rr > 7) return false; const i = rr * 8 + ff; if (own(i)) return false; out.push(i); return !b[i]; };
  if (t === "p") {
    const d = w ? 1 : -1, start = w ? 1 : 6;
    const one = (r + d) * 8 + f;
    if (r + d >= 0 && r + d <= 7 && !b[one]) { out.push(one); if (r === start && !b[(r + 2 * d) * 8 + f]) out.push((r + 2 * d) * 8 + f); }
    [-1, 1].forEach(df => { const ff = f + df, rr = r + d; if (ff < 0 || ff > 7 || rr < 0 || rr > 7) return; const i = rr * 8 + ff; if ((b[i] && isW(b[i]) !== w) || i === pos.ep) out.push(i); });
  } else if (t === "n") { [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].forEach(([a, c]) => add(f + a, r + c)); }
  else if (t === "k") {
    for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) if (a || c) add(f + a, r + c);
    const home = w ? 0 : 56;
    if (from === home + 4) {
      if (pos.cas.includes(w ? "K" : "k") && !b[home + 5] && !b[home + 6]) out.push(home + 6);
      if (pos.cas.includes(w ? "Q" : "q") && !b[home + 1] && !b[home + 2] && !b[home + 3]) out.push(home + 2);
    }
  } else {
    const dirs = []; if (t !== "b") dirs.push([1, 0], [-1, 0], [0, 1], [0, -1]); if (t !== "r") dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
    dirs.forEach(([a, c]) => { let ff = f + a, rr = r + c; while (add(ff, rr)) { ff += a; rr += c; } });
  }
  return out;
}
const GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const ACOL = { g: "#2fa84f", r: "#e0463a", b: "#3a8dde", y: "#f0b429" };

/* generic board renderer: marks ["e4:r"], arrows ["e2e4:g"] */
function drawBoard(pos, o) {
  const el = document.getElementById("board"); if (!el) return;
  const flip = !!o.flip; let h = "";
  const marks = {}; (o.marks || []).forEach(m => { const [s, c] = m.split(":"); marks[sqIdx(s)] = c || "g"; });
  for (let vr = 0; vr < 8; vr++) for (let vf = 0; vf < 8; vf++) {
    const r = flip ? vr : 7 - vr, f = flip ? 7 - vf : vf, i = r * 8 + f, p = pos.b[i];
    let cls = "sq " + ((r + f) % 2 ? "l" : "d");
    if (o.last && o.last.includes(i)) cls += " last"; if (o.sel === i) cls += " sel";
    if (o.hint === i) cls += " hint"; if (o.wrong === i) cls += " wrong";
    let inner = marks[i] ? `<span class="mark m-${marks[i]}"></span>` : "";
    inner += p ? `<span class="pc ${isW(p) ? "w" : "b"}">${GLYPH[p.toLowerCase()]}︎</span>` : "";
    if (o.targets && o.targets.includes(i)) inner += p ? `<span class="ring"></span>` : `<span class="dot"></span>`;
    if (vf === 0) inner += `<span class="coord r">${r + 1}</span>`; if (vr === 7) inner += `<span class="coord f">${FILES[f]}</span>`;
    h += `<div class="${cls}" data-i="${i}">${inner}</div>`;
  }
  el.innerHTML = h;
  const svg = document.getElementById("arrows");
  if (svg) {
    const xy = s => { const i = sqIdx(s), f = i & 7, r = i >> 3; return flip ? [7 - f + .5, r + .5] : [f + .5, 7 - r + .5]; };
    let a = `<defs>${Object.entries(ACOL).map(([k, c]) => `<marker id="ah-${k}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${c}"/></marker>`).join("")}</defs>`;
    (o.arrows || []).forEach(s => {
      const [mv, c = "g"] = s.split(":"); const [x1, y1] = xy(mv.slice(0, 2)), [x2, y2] = xy(mv.slice(2, 4));
      const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      a += `<line x1="${x1 + ux * .25}" y1="${y1 + uy * .25}" x2="${x2 - ux * .45}" y2="${y2 - uy * .45}" stroke="${ACOL[c]}" stroke-width=".17" stroke-linecap="round" opacity=".85" marker-end="url(#ah-${c})"/>`;
    });
    svg.innerHTML = a;
  }
}

/* ---------- puzzle session ---------- */
let P = null;
const PRAISE = ["Great move!", "Excellent!", "That's it!", "Brilliant!", "Well spotted!"];
const pick = a => a[Math.floor(Math.random() * a.length)];
function pickSet(lessonId) {
  const pool = PZ[lessonId] || []; if (!pool.length) return [];
  let c = S.cursor[lessonId] || 0; const set = [];
  for (let i = 0; i < Math.min(10, pool.length); i++) set.push(pool[(c + i) % pool.length]);
  S.cursor[lessonId] = (c + 10) % pool.length; save();
  return set.sort((a, b) => a[3] - b[3]);
}
function practice(lessonId, review) {
  const set = review ? S.missed.slice(0, 10).map(id => PZ_BY_ID[id]).filter(Boolean) : pickSet(lessonId);
  setTitle(review ? "Woodpecker Review" : LESSONS[lessonId].title, true);
  if (!set.length) { $view.innerHTML = teacher(review ? "Nothing to review yet! Problems you miss in lessons land here." : "No problems found for this lesson yet."); return; }
  P = { lessonId, review, set, idx: 0, results: [] };
  startPuzzle();
}
function startPuzzle() {
  const [id, fen, moves, rating] = P.set[P.idx];
  P.pos = parseFen(fen); P.moves = moves.split(" "); P.ply = 0; P.sel = null; P.failed = false; P.hinted = false; P.busy = true; P.last = null; P.finished = false;
  P.userColor = P.pos.turn === "w" ? "b" : "w"; P.rating = rating; P.id = id;
  renderPuzzle();
  say("Watch your opponent's move...");
  setTimeout(() => {
    playAuto(); P.busy = false;
    const side = P.userColor === "w" ? "White" : "Black";
    const theme = P.review ? "" : ` Theme: <b>${esc(LESSONS[P.lessonId].title)}</b>.`;
    say(`${side} to move. Find the best move!${theme}`);
  }, 700);
}
function playAuto() { const m = P.moves[P.ply]; P.pos = applyUci(P.pos, m); P.last = [sqIdx(m.slice(0, 2)), sqIdx(m.slice(2, 4))]; P.ply++; renderBoard(); }
function renderPuzzle() {
  $view.innerHTML = teacher("") + `<div class="row muted"><span>Problem ${P.idx + 1}/${P.set.length}</span><span>Puzzle rating ${P.rating}</span></div>
  <div class="boardwrap"><div class="board" id="board"></div><svg class="arrows" id="arrows" viewBox="0 0 8 8"></svg></div>
  <div class="dots">${P.set.map((_, i) => `<i class="${P.results[i] === true ? "ok" : P.results[i] === false ? "bad" : ""} ${i === P.idx ? "cur" : ""}"></i>`).join("")}</div>
  <div style="text-align:center" id="ctrl"><button class="btn small sec" id="hintB">Hint</button><button class="btn small sec" id="solB">Show solution</button></div>`;
  document.getElementById("hintB").onclick = hint; document.getElementById("solB").onclick = showSolution;
  renderBoard();
  document.getElementById("board").onclick = e => { const sq = e.target.closest(".sq"); if (sq) tap(+sq.dataset.i); };
}
function renderBoard(extra) {
  drawBoard(P.pos, Object.assign({ flip: P.userColor === "b", last: P.last, sel: P.sel, targets: P.sel != null ? targets(P.pos, P.sel) : [] }, extra || {}));
}
function tap(i) {
  if (P.busy || P.finished) return;
  const p = P.pos.b[i]; const mine = p && (isW(p) ? "w" : "b") === P.userColor;
  if (P.sel == null || mine) { P.sel = mine ? i : null; renderBoard(); return; }
  const from = P.sel; P.sel = null;
  const pc = P.pos.b[from];
  if (!targets(P.pos, from).includes(i)) { renderBoard(); return; }
  const uci = sqName(from) + sqName(i);
  if (pc.toLowerCase() === "p" && ((i >> 3) === 7 || (i >> 3) === 0)) return askPromo(uci);
  tryMove(uci);
}
function askPromo(uci) {
  const w = P.userColor === "w"; const d = document.createElement("div"); d.className = "promo";
  d.innerHTML = ["q", "r", "b", "n"].map(x => `<button data-p="${x}"><span class="pc ${w ? "w" : "b"}" style="font-size:44px">${GLYPH[x]}︎</span></button>`).join("");
  d.onclick = e => { const b = e.target.closest("button"); if (!b) return; d.remove(); tryMove(uci + b.dataset.p); };
  document.querySelector(".boardwrap").appendChild(d);
}
function tryMove(uci) {
  const exp = P.moves[P.ply];
  if (uci === exp) {
    P.pos = applyUci(P.pos, uci); P.last = [sqIdx(uci.slice(0, 2)), sqIdx(uci.slice(2, 4))]; P.ply++; renderBoard();
    if (P.ply >= P.moves.length) return finish(!P.failed);
    say("Good! Keep going &mdash; there's more.", "happy"); P.busy = true;
    setTimeout(() => { playAuto(); P.busy = false; if (P.ply >= P.moves.length) finish(!P.failed); else say("Correct! Now find the next move.", "happy"); }, 600);
  } else {
    P.failed = true; say("Hmm, not that one. Look for checks, captures and threats &mdash; try again!", "sad");
    renderBoard({ wrong: sqIdx(uci.slice(2, 4)) });
  }
}
function hint() {
  if (P.busy || P.finished) return; P.hinted = true;
  const from = P.moves[P.ply].slice(0, 2);
  renderBoard({ hint: sqIdx(from) }); say(`Hint: move the piece on <b>${from}</b>.`);
}
function showSolution() {
  if (P.busy || P.finished) return; P.failed = true; P.busy = true; say("Let me show you. Watch closely...", "sad");
  const step = () => {
    if (P.ply >= P.moves.length) { P.busy = false; return finish(false); }
    const m = P.moves[P.ply]; renderBoard({ arrows: [m.slice(0, 4) + ":b"] });
    setTimeout(() => { playAuto(); setTimeout(step, 450); }, 650);
  };
  step();
}
function finish(ok) {
  P.finished = true; P.results[P.idx] = ok; S.attempts++; if (ok) S.solved++;
  const inMissed = S.missed.indexOf(P.id);
  if (!ok || P.hinted) { if (inMissed < 0) S.missed.push(P.id); }
  else if (inMissed >= 0 && P.review) S.missed.splice(inMissed, 1);
  save();
  say(ok ? (P.hinted ? "Solved with a hint &mdash; I'll put it in your Review deck." : pick(PRAISE)) : "This one goes to your Review deck. You'll get it next time!", ok ? "happy" : "sad");
  document.querySelectorAll(".dots i")[P.idx].className = ok ? "ok" : "bad";
  document.getElementById("ctrl").innerHTML = `<button class="btn go" id="nextB">${P.idx + 1 < P.set.length ? "Next problem" : "See results"}</button>`;
  document.getElementById("nextB").onclick = () => { P.idx++; if (P.idx < P.set.length) startPuzzle(); else results(); };
}
function results() {
  const sc = P.results.filter(x => x).length, n = P.set.length;
  if (!P.review) { S.done[P.lessonId] = Math.max(S.done[P.lessonId] || 0, sc); save(); }
  const pass = sc >= 7;
  const nx = nextLesson();
  const msg = P.review ? `Review round done: <b>${sc}/${n}</b>. Repetition makes patterns automatic!` :
    pass ? `<b>${sc}/${n}</b> &mdash; lesson passed! Missed problems went to your Review deck.` : `<b>${sc}/${n}</b>. You need 7 to pass. Re-read the notes and try 10 new problems!`;
  $view.innerHTML = teacher(msg, pass || P.review ? "happy" : "sad") + `<div class="big">${sc}/${n}</div>
  ${P.review ? `<button class="btn" onclick="go('#/review?'+Date.now())">Another review round</button>` :
    `<button class="btn ${pass ? "sec" : ""}" onclick="go('#/practice/${P.lessonId}?'+Date.now())">Try 10 more</button>`}
  ${nx ? `<button class="btn ${pass ? "go" : "sec"}" onclick="go('#/lesson/${nx.id}')">Next lesson: ${esc(nx.title)}</button>` : ""}
  <button class="btn sec" onclick="go('#/')">Lesson map</button>`;
}

/* ---------- router ---------- */
function route() {
  window.scrollTo(0, 0);
  const h = location.hash.replace(/\?.*$/, "") || "#/";
  const [, a, b] = h.split("/");
  if (!S.rating && a !== "rating") return home();
  if (!a) home();
  else if (a === "rating") ratingScreen(false);
  else if (a === "roadmap") roadmap();
  else if (a === "menu") menu();
  else if (a === "lesson") lessonScreen(b);
  else if (a === "practice") practice(b, false);
  else if (a === "review") practice(null, true);
  else if (a === "books") books();
  else home();
}
window.addEventListener("hashchange", route);
route();
