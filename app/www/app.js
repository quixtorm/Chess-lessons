"use strict";
/* ---------- storage ---------- */
const KEY = "road2000"; // kept so progress survives the rename to Knight School
function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
let S = Object.assign({
  rating: null, done: {}, missed: [], cursor: {}, solved: 0, attempts: 0, viewStage: null, tab: "puzzles",
  prating: null, rseen: [], rstreak: 0, rbest: 0, rsolved: 0, rtries: 0, rhist: [],
  op: {}, mind: {}, mstats: { n: 0, ok: 0 }, mdays: []
}, load());
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

const LESSONS = {}; const LESSON_STAGE = {};
STAGES.forEach(st => st.lessons.forEach(l => { LESSONS[l.id] = l; LESSON_STAGE[l.id] = st; }));
const PZ = window.PUZZLES || {};
const PZ_BY_ID = {};
Object.keys(PZ).forEach(k => PZ[k].forEach(p => PZ_BY_ID[p[0]] = p));
const RATED = window.RATED || [];
RATED.forEach(p => PZ_BY_ID[p[0]] = p);
const DEMOS = window.DEMOS || {};

const $view = document.getElementById("view");
const $title = document.getElementById("title");
const $back = document.getElementById("backBtn");
$back.onclick = () => history.back();
document.getElementById("profBtn").onclick = () => go("#/menu");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function setTitle(t, back, tab) {
  $title.textContent = t; $back.style.visibility = back ? "visible" : "hidden"; document.body.classList.toggle("noback", !back);
  if (tab) { setTab(tab); if (!back) { S.tab = tab; save(); } }
}
function go(h) { location.hash = h; }
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- bottom tabs ---------- */
const EYE = `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M1.5 12S5.5 4.5 12 4.5 22.5 12 22.5 12 18.5 19.5 12 19.5 1.5 12 1.5 12Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.6" fill="currentColor"/></svg>`;
const TABS = [
  { id: "puzzles", label: "Puzzles", ic: "♞" }, { id: "openings", label: "Openings", ic: "♙" },
  { id: "counter", label: "Counter", ic: "♜" }, { id: "middle", label: "Middlegame", ic: "♛" },
  { id: "endgame", label: "Endgame", ic: "♚" }, { id: "mind", label: "Mind's Eye", ic: EYE }];
const $tabs = document.getElementById("tabs");
$tabs.innerHTML = TABS.map(t => `<button data-t="${t.id}" onclick="go('#/${t.id}')"><span class="ti">${t.ic.length < 3 ? t.ic + "︎" : t.ic}</span><span class="tl">${t.label}</span></button>`).join("");
function setTab(id) { $tabs.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.t === id)); }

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
const BOARD_HTML = `<div class="boardwrap"><div class="board" id="board"></div><svg class="arrows" id="arrows" viewBox="0 0 8 8"></svg><svg class="arrows" id="uarrows" viewBox="0 0 8 8"></svg></div>`;

/* ---------- rating & menu ---------- */
function stageFor(r) { const i = STAGES.findIndex(s => r < s.max); return i === -1 ? STAGES.length - 1 : i; }
function tabOf(l) { return l.cat === "Endgames" ? "endgame" : l.cat === "Openings" ? "openings" : "middle"; }
function tabLessons(tab) { return STAGES.flatMap(st => st.lessons.filter(l => tabOf(l) === tab)); }
function stageProgress(st) { const ls = st.lessons.filter(l => tabOf(l) === "middle"); return [ls.filter(l => S.done[l.id] >= 7).length, ls.length]; }
function nextInTab(tab, fromStage) {
  const ls = tabLessons(tab), ci = fromStage ? stageFor(S.rating || 0) : 0;
  return ls.find(l => STAGES.indexOf(LESSON_STAGE[l.id]) >= ci && !(S.done[l.id] >= 7)) || ls.find(l => !(S.done[l.id] >= 7)) || null;
}

function menu() {
  setTitle("Profile", true);
  const ci = stageFor(S.rating);
  $view.innerHTML = `<div class="card"><div class="row"><div><div class="muted">Your rating</div><div class="big" style="text-align:left;margin:0">${S.rating}</div></div>
    <div style="text-align:right"><div class="muted">Puzzle rating</div><b style="font-size:22px">${S.prating || S.rating}</b><div class="muted">Stage: ${esc(STAGES[ci].name)}</div></div></div></div>
  <button class="btn" onclick="go('#/rating')">My Roadmap (update rating)</button>
  <button class="btn sec" onclick="go('#/review')">Woodpecker Review (${S.missed.length} missed)</button>
  <button class="btn sec" onclick="go('#/books')">Library &amp; Training Plan</button>`;
}

function ratingScreen(first) {
  setTitle("My Roadmap", !first);
  $view.innerHTML = teacher(first ? "Hi, I'm <b>Coach Knight</b>! Welcome to Knight School. What's your rating right now?" : "Let's update your roadmap. What's your rating today?") +
  `<div class="card"><p class="muted">Chess.com rapid rating, or your honest "current form" estimate.</p>
  <input id="r" type="number" inputmode="numeric" min="100" max="3000" value="${S.rating || 1000}">
  <button class="btn" id="go">Build my roadmap</button></div>`;
  document.getElementById("go").onclick = () => {
    const r = parseInt(document.getElementById("r").value, 10);
    if (!(r >= 100 && r <= 3000)) { say("Please enter a rating between 100 and 3000.", "sad"); return; }
    S.rating = r; S.viewStage = null; if (S.prating == null) S.prating = r; save();
    if (first) { history.replaceState(null, "", "#/roadmap"); route(); } else go("#/roadmap");
  };
}

function roadmap() {
  setTitle("Roadmap to 2000+", true);
  const ci = stageFor(S.rating);
  const remaining = STAGES.length - ci;
  let html = teacher(`Rating <b>${S.rating}</b>: your middlegame path starts at <b>${esc(STAGES[ci].name)}</b>. About 4&ndash;6 weeks per stage (~${remaining * 4}&ndash;${remaining * 6} weeks) at 45&ndash;60 min a day.`);
  STAGES.forEach((st, i) => {
    const [d, n] = stageProgress(st);
    const cls = i < ci ? "passed" : i === ci ? "current" : "";
    const tag = i < ci ? `<span class="badge done">Review</span>` : i === ci ? `<span class="badge cur">Current</span>` : `<span class="badge">Upcoming</span>`;
    html += `<div class="card click stage ${cls}" onclick="S.viewStage=${i};save();go('#/middle')">
      <div class="row"><h2>${i + 1}. ${esc(st.name)}</h2>${tag}</div>
      <div class="muted">${st.min ? st.min : "&lt;"}${st.min ? "&ndash;" + (st.max >= 3000 ? "2000+" : st.max) : st.max} &middot; ${esc(st.goal)}</div>
      <div class="bar"><i style="width:${(100 * d / n) | 0}%"></i></div><div class="muted">${d}/${n} lessons passed</div></div>`;
  });
  html += `<button class="btn go" onclick="go('#/middle')">Open my lesson map</button>`;
  $view.innerHTML = html;
}

/* ---------- lesson maps (Middlegame, Endgame) ---------- */
const CAT_ICON = { Tactics: "n", Attacking: "q", Endgames: "k", Openings: "p", Strategy: "r", "Master Games": "b" };
function pathHtml(lessons) {
  const X = [50, 76, 50, 24]; // zigzag columns (%)
  const nextL = lessons.find(l => !(S.done[l.id] >= 7));
  let tiles = "";
  lessons.forEach((l, i) => {
    const done = S.done[l.id] >= 7, cur = nextL && nextL.id === l.id;
    const x = X[i % 4];
    const deco = i % 2 === 0 ? `<span class="deco" style="left:${x > 50 ? 16 : 70}%;top:${i * 112 + 18}px">${GLYPH[["q", "r", "b", "k", "n", "p"][i % 6]]}︎</span>` : "";
    tiles += deco + `<button class="tile ${done ? "done" : cur ? "cur" : "todo"}" style="left:${x}%;top:${i * 112 + 30}px" onclick="go('#/lesson/${l.id}')" aria-label="${esc(l.title)}">
      <span class="dia"><span class="ic">${GLYPH[CAT_ICON[l.cat] || "n"]}︎</span></span>
      ${done ? `<span class="chk">&#10003;</span>` : ""}${cur ? `<span class="flag">Next</span>` : ""}
      <span class="tlabel">${esc(l.title)}</span></button>`;
  });
  return `<div class="path" style="height:${lessons.length * 112 + 90}px">${tiles}</div>`;
}
function lessonMap(tab) {
  if (tab === "endgame") {
    setTitle("Endgame", false, "endgame");
    const ls = tabLessons("endgame"), d = ls.filter(l => S.done[l.id] >= 7).length, nx = ls.find(l => !(S.done[l.id] >= 7));
    $view.innerHTML = teacher(`<b>Endgame school.</b> Each lesson: I show the key position on the board, then you solve 10 endgame problems. Score 7/10 to pass.`) +
      `<div class="row muted" style="margin:0 4px"><span>${ls.length} lessons, easiest first</span><span>${d}/${ls.length} passed</span></div>` + pathHtml(ls) +
      `<div class="dock"><button class="btn go" onclick="go('#/lesson/${(nx || ls[0]).id}')">${nx ? "Next lesson" : "Review lessons"}</button></div>`;
    return;
  }
  setTitle("Middlegame", false, "middle");
  const ci = stageFor(S.rating);
  const si = S.viewStage != null ? S.viewStage : ci;
  const st = STAGES[si];
  const ls = st.lessons.filter(l => tabOf(l) === "middle");
  const nx = ls.find(l => !(S.done[l.id] >= 7)) || nextInTab("middle", true);
  const [d, n] = stageProgress(st);
  $view.innerHTML = `
  ${teacher(`<b>${esc(st.name)}</b> &middot; ${esc(st.goal)}`)}
  <div class="chips">${STAGES.map((s, i) => `<button class="chip ${i === si ? "on" : ""} ${i === ci ? "me" : ""}" onclick="S.viewStage=${i};save();route()">${i + 1}</button>`).join("")}</div>
  <div class="row muted" style="margin:0 4px"><span>Stage ${si + 1}: ${st.min ? st.min : "&lt;"}${st.min ? "&ndash;" + (st.max >= 3000 ? "2000+" : st.max) : st.max}</span><span>${d}/${n} passed</span></div>
  ${pathHtml(ls)}
  <div class="stagename">${esc(st.name)}</div>
  <div class="dock"><button class="sq-btn" onclick="go('#/roadmap')" aria-label="Roadmap">&#9776;</button>
   <button class="btn go" onclick="go('#/lesson/${(nx || ls[0]).id}')">${nx ? "Next lesson" : "Review lessons"}</button></div>`;
}

/* lesson = Coach Knight walks you through a demo on the board */
let L = null;
function lessonScreen(id) {
  const l = LESSONS[id]; if (!l) return go("#/");
  const demo = DEMOS[id];
  setTitle(l.title, true, tabOf(l));
  L = { id, demo, step: 0 };
  $view.innerHTML = teacher("") + BOARD_HTML + `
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
  drawBoard(pos, { flip: demo.orient === "b", last, marks: st.marks || [], arrows: st.arrows || [] });
  say(st.say);
  document.getElementById("sdots").innerHTML = demo.steps.map((_, i) => `<i class="${i < L.step ? "ok" : ""} ${i === L.step ? "cur" : ""}"></i>`).join("");
  document.getElementById("nextB").textContent = L.step === demo.steps.length - 1 ? "Start 10 problems" : "Next";
  document.getElementById("prevB").style.visibility = L.step ? "visible" : "hidden";
}

function books() {
  setTitle("Library & Plan", true);
  $view.innerHTML = teacher("Train a little every day. Here's the plan and the books I recommend.") + `<div class="card lesson"><h2>Daily training plan (60 min)</h2><ol>
  <li><b>10 min</b> &mdash; Mind's Eye drills (blindfold training needs daily repetition).</li>
  <li><b>15 min</b> &mdash; Rated puzzles, then your Review deck (Woodpecker cycle).</li>
  <li><b>10 min</b> &mdash; Opening quiz: keep every line at 3 stars.</li>
  <li><b>15 min</b> &mdash; One middlegame or endgame lesson + its 10 problems.</li>
  <li><b>1 game</b> of 15|10 rapid. Afterwards, find your biggest mistake yourself <i>before</i> running the engine.</li></ol>
  <h3>Rules that gain rating</h3><ul><li>Blunder-check every move (checks, captures, threats).</li><li>Play slower time controls (15|10 or longer) while you improve.</li><li>Endgames are a quarter of your training once above 1400.</li></ul></div>
  <h2 style="font-size:17px">Recommended books</h2>` + BOOKS.map(b => `<div class="card"><h2>${esc(b.title)}</h2><div class="muted">${esc(b.author)}</div><p>${esc(b.why)}</p></div>`).join("") +
  `<p class="muted">Puzzles in this app: Lichess open puzzle database (public domain, CC0).</p>`;
}

/* ---------- chess core ---------- */
const FILES = "abcdefgh";
const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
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

/* generic board renderer: marks ["e4:r"], arrows ["e2e4:g"], noCoords */
function drawBoard(pos, o) {
  const el = document.getElementById("board"); if (!el) return;
  const flip = !!o.flip; let h = "";
  if (el.dataset.flip !== String(flip)) { el.dataset.flip = String(flip); UA.arrows.clear(); UA.marks.clear(); drawUser(); }
  const marks = {}; (o.marks || []).forEach(m => { const [s, c] = m.split(":"); marks[sqIdx(s)] = c || "g"; });
  for (let vr = 0; vr < 8; vr++) for (let vf = 0; vf < 8; vf++) {
    const r = flip ? vr : 7 - vr, f = flip ? 7 - vf : vf, i = r * 8 + f, p = pos.b[i];
    let cls = "sq " + ((r + f) % 2 ? "l" : "d");
    if (o.last && o.last.includes(i)) cls += " last"; if (o.sel === i) cls += " sel";
    if (o.hint === i) cls += " hint"; if (o.wrong === i) cls += " wrong";
    let inner = marks[i] ? `<span class="mark m-${marks[i]}"></span>` : "";
    inner += p ? `<span class="pc ${isW(p) ? "w" : "b"}">${GLYPH[p.toLowerCase()]}︎</span>` : "";
    if (o.targets && o.targets.includes(i)) inner += p ? `<span class="ring"></span>` : `<span class="dot"></span>`;
    if (!o.noCoords) { if (vf === 0) inner += `<span class="coord r">${r + 1}</span>`; if (vr === 7) inner += `<span class="coord f">${FILES[f]}</span>`; }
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
/* tap-to-move on #board. st: {pos, sel, color}, onMove(uci) */
function boardTap(i, st, redraw, onMove) {
  const p = st.pos.b[i]; const mine = p && (isW(p) ? "w" : "b") === st.color;
  if (st.sel == null || mine) { st.sel = mine ? i : null; redraw(); return; }
  const from = st.sel; st.sel = null;
  if (!targets(st.pos, from).includes(i)) { redraw(); return; }
  const uci = sqName(from) + sqName(i);
  if (st.pos.b[from].toLowerCase() === "p" && ((i >> 3) === 7 || (i >> 3) === 0)) return askPromo(st.color === "w", pr => onMove(uci + pr));
  onMove(uci);
}
function askPromo(white, cb) {
  const d = document.createElement("div"); d.className = "promo";
  d.innerHTML = ["q", "r", "b", "n"].map(x => `<button data-p="${x}"><span class="pc ${white ? "w" : "b"}" style="font-size:44px">${GLYPH[x]}︎</span></button>`).join("");
  d.onclick = e => { const b = e.target.closest("button"); if (!b) return; d.remove(); cb(b.dataset.p); };
  document.querySelector(".boardwrap").appendChild(d);
}


/* ---------- your own arrows & highlights (like Chess.com) ----------
   Right-click a square = highlight it; right-drag = arrow (knight jumps get an L-arrow).
   Shift = green, Ctrl = red, Alt = blue, plain = orange. Left-click on the board clears them. */
const UA = { arrows: new Map(), marks: new Map(), from: null };
const UCOL = { o: "#ffaa00", g: "#15781b", r: "#d63b30", b: "#2f74c0" };
function uColor(e) { return e.shiftKey ? "g" : e.ctrlKey ? "r" : e.altKey ? "b" : "o"; }
function sqAt(e) { const t = document.elementFromPoint(e.clientX, e.clientY); const sq = t && t.closest("#board .sq"); return sq ? +sq.dataset.i : null; }
function drawUser() {
  const svg = document.getElementById("uarrows"), el = document.getElementById("board"); if (!svg || !el) return;
  const flip = el.dataset.flip === "true";
  const xy = i => { const f = i & 7, r = i >> 3; return flip ? [7 - f + .5, r + .5] : [f + .5, 7 - r + .5]; };
  let h = `<defs>${Object.entries(UCOL).map(([k, c]) => `<marker id="uh-${k}" viewBox="0 0 10 10" refX="4" refY="5" markerWidth="2.6" markerHeight="2.6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="${c}"/></marker>`).join("")}</defs>`;
  UA.marks.forEach((c, i) => { const [x, y] = xy(i); h += `<rect x="${x - .5}" y="${y - .5}" width="1" height="1" fill="${UCOL[c]}" opacity=".55"/>`; });
  UA.arrows.forEach((c, key) => {
    const [a, b] = key.split("-").map(Number); const [x1, y1] = xy(a), [x2, y2] = xy(b);
    const df = Math.abs((a & 7) - (b & 7)), dr = Math.abs((a >> 3) - (b >> 3));
    let pts = [[x1, y1], [x2, y2]];
    if (df * dr === 2) pts = [[x1, y1], df === 2 ? [x2, y1] : [x1, y2], [x2, y2]]; // knight: L-shape
    const [px, py] = pts[pts.length - 2], len = Math.hypot(x2 - px, y2 - py), ux = (x2 - px) / len, uy = (y2 - py) / len;
    pts[pts.length - 1] = [x2 - ux * .38, y2 - uy * .38];
    if (pts.length === 2) { const l0 = Math.hypot(x2 - x1, y2 - y1); pts[0] = [x1 + (x2 - x1) / l0 * .3, y1 + (y2 - y1) / l0 * .3]; }
    h += `<polyline points="${pts.map(p => p.join(",")).join(" ")}" fill="none" stroke="${UCOL[c]}" stroke-width=".2" stroke-linejoin="round" opacity=".8" marker-end="url(#uh-${c})"/>`;
  });
  svg.innerHTML = h;
}
function clearUser() { if (UA.arrows.size || UA.marks.size) { UA.arrows.clear(); UA.marks.clear(); drawUser(); } }
document.addEventListener("contextmenu", e => { if (e.target.closest(".boardwrap")) e.preventDefault(); });
document.addEventListener("mousedown", e => {
  if (!e.target.closest("#board")) return;
  if (e.button === 2) { UA.from = sqAt(e); e.preventDefault(); }
  else if (e.button === 0) clearUser();
});
document.addEventListener("mouseup", e => {
  if (e.button !== 2 || UA.from == null) return;
  const to = sqAt(e), from = UA.from, c = uColor(e); UA.from = null;
  if (to == null) return;
  const m = to === from ? UA.marks : UA.arrows, key = to === from ? from : from + "-" + to;
  if (m.get(key) === c) m.delete(key); else m.set(key, c);
  drawUser();
});


/* ---------- drag & drop pieces (mouse and finger) ----------
   Screens that accept moves set DRAG = {st, redraw, onMove, ok}; tap-to-move keeps working too. */
let DRAG = null, DG = null;
document.addEventListener("pointerdown", e => {
  if (!DRAG || e.button !== 0 || !DRAG.ok()) return;
  const sq = e.target.closest("#board .sq"); if (!sq) return;
  const i = +sq.dataset.i, p = DRAG.st.pos.b[i];
  if (!p || (isW(p) ? "w" : "b") !== DRAG.st.color) return;
  DG = { from: i, x: e.clientX, y: e.clientY, on: false, p, size: sq.getBoundingClientRect().width };
});
document.addEventListener("pointermove", e => {
  if (!DG) return;
  if (!DG.on) {
    if (Math.hypot(e.clientX - DG.x, e.clientY - DG.y) < 6) return;
    DG.on = true; DRAG.st.sel = DG.from; DRAG.redraw();
    const g = DG.el = document.createElement("div");
    g.className = "ghost " + (isW(DG.p) ? "w" : "b"); g.style.fontSize = (DG.size * .9) + "px"; g.textContent = GLYPH[DG.p.toLowerCase()] + "︎";
    document.body.appendChild(g);
    const f = document.querySelector(`#board .sq[data-i="${DG.from}"]`); if (f) f.classList.add("dragfrom");
  }
  DG.el.style.left = e.clientX + "px"; DG.el.style.top = e.clientY + "px";
});
document.addEventListener("pointerup", e => {
  const d = DG; DG = null; if (!d || !d.on) return;
  d.el.remove();
  const to = sqAt(e);
  if (to == null || to === d.from || !DRAG) { if (DRAG) { DRAG.st.sel = d.from; DRAG.redraw(); } return; }
  DRAG.st.sel = d.from; boardTap(to, DRAG.st, DRAG.redraw, DRAG.onMove);
});
document.addEventListener("pointercancel", () => { if (DG && DG.el) DG.el.remove(); DG = null; });

/* ---------- puzzle sessions: lesson problems, review deck, rated puzzles ---------- */
let P = null;
const PRAISE = ["Great move!", "Excellent!", "That's it!", "Brilliant!", "Well spotted!"];
function pickSet(lessonId) {
  const pool = PZ[lessonId] || []; if (!pool.length) return [];
  let c = S.cursor[lessonId] || 0; const set = [];
  for (let i = 0; i < Math.min(10, pool.length); i++) set.push(pool[(c + i) % pool.length]);
  S.cursor[lessonId] = (c + 10) % pool.length; save();
  return set.sort((a, b) => a[3] - b[3]);
}
function practice(lessonId, review) {
  if (!review && !LESSONS[lessonId]) return go("#/");
  const set = review ? S.missed.slice(0, 10).map(id => PZ_BY_ID[id]).filter(Boolean) : pickSet(lessonId);
  setTitle(review ? "Woodpecker Review" : LESSONS[lessonId].title, true, review ? "puzzles" : tabOf(LESSONS[lessonId]));
  if (!set.length) { $view.innerHTML = teacher(review ? "Nothing to review yet! Problems you miss land here." : "No problems found for this lesson yet."); return; }
  P = { mode: review ? "review" : "lesson", lessonId, set, idx: 0, results: [] };
  startPuzzle();
}

/* Rated puzzles: a perfect solve earns points (more for harder puzzles); one wrong move, a hint or the solution = 0 */
function ratedGain(pr) { return Math.max(3, Math.min(30, Math.round(10 + (pr - S.prating) / 15))); }
function nextRated() {
  const seen = new Set(S.rseen);
  for (let w = 100; w <= 3000; w += 100) {
    const lo = S.prating - w * 0.5, hi = S.prating + w * 1.5;
    const c = RATED.filter(p => p[3] >= lo && p[3] <= hi && !seen.has(p[0]));
    if (c.length >= 5 || w >= 3000) { if (c.length) return pick(c); S.rseen = []; save(); return pick(RATED); }
  }
}
function ratedScreen() {
  setTitle("Puzzles", false, "puzzles");
  if (S.prating == null) { S.prating = S.rating; save(); }
  if (!RATED.length) { $view.innerHTML = teacher("No rated puzzles found."); return; }
  P = { mode: "rated", set: [nextRated()], idx: 0, results: [] };
  startPuzzle();
}
function startPuzzle() {
  const [id, fen, moves, rating] = P.set[P.idx];
  P.pos = parseFen(fen); P.moves = moves.split(" "); P.ply = 0; P.sel = null; P.failed = false; P.hinted = false; P.busy = true; P.last = null; P.finished = false;
  P.color = P.pos.turn === "w" ? "b" : "w"; P.rating = rating; P.id = id;
  renderPuzzle();
  say("Watch your opponent's move...");
  setTimeout(() => {
    if (!P || P.id !== id) return;
    playAuto(); P.busy = false;
    const side = P.color === "w" ? "White" : "Black";
    const extra = P.mode === "rated" ? ` Worth <b>+${ratedGain(P.rating)}</b> if every move is right.` : P.mode === "lesson" ? ` Theme: <b>${esc(LESSONS[P.lessonId].title)}</b>.` : "";
    say(`${side} to move. Find the best move!${extra}`);
  }, 700);
}
function playAuto() { const m = P.moves[P.ply]; P.pos = applyUci(P.pos, m); P.last = [sqIdx(m.slice(0, 2)), sqIdx(m.slice(2, 4))]; P.ply++; renderBoard(); }
function renderPuzzle() {
  const head = P.mode === "rated"
    ? `<div class="rhead"><div><div class="muted">Puzzle rating</div><b class="rnum" id="rnum">${S.prating}</b></div>
       <div><div class="muted">Streak</div><b>${S.rstreak}</b></div><div><div class="muted">Solved</div><b>${S.rsolved}/${S.rtries}</b></div></div>`
    : `<div class="row muted"><span>Problem ${P.idx + 1}/${P.set.length}</span><span>Puzzle rating ${P.rating}</span></div>`;
  $view.innerHTML = teacher("") + head + BOARD_HTML +
  (P.mode === "rated" ? "" : `<div class="dots">${P.set.map((_, i) => `<i class="${P.results[i] === true ? "ok" : P.results[i] === false ? "bad" : ""} ${i === P.idx ? "cur" : ""}"></i>`).join("")}</div>`) +
  `<div style="text-align:center" id="ctrl"><button class="btn small sec" id="hintB">Hint</button><button class="btn small sec" id="solB">Show solution</button></div>`;
  document.getElementById("hintB").onclick = hint; document.getElementById("solB").onclick = showSolution;
  renderBoard();
  const pz = P; DRAG = { st: pz, redraw: renderBoard, onMove: tryMove, ok: () => P === pz && !pz.busy && !pz.finished };
  document.getElementById("board").onclick = e => {
    const sq = e.target.closest(".sq"); if (!sq || P.busy || P.finished) return;
    boardTap(+sq.dataset.i, P, renderBoard, tryMove);
  };
}
function renderBoard(extra) {
  drawBoard(P.pos, Object.assign({ flip: P.color === "b", last: P.last, sel: P.sel, targets: P.sel != null ? targets(P.pos, P.sel) : [] }, extra || {}));
}
function tryMove(uci) {
  const exp = P.moves[P.ply];
  if (uci === exp) {
    P.pos = applyUci(P.pos, uci); P.last = [sqIdx(uci.slice(0, 2)), sqIdx(uci.slice(2, 4))]; P.ply++; renderBoard();
    if (P.ply >= P.moves.length) return finish(!P.failed);
    say("Good! Keep going &mdash; there's more.", "happy"); P.busy = true;
    setTimeout(() => { playAuto(); P.busy = false; if (P.ply >= P.moves.length) finish(!P.failed); else say("Correct! Now find the next move.", "happy"); }, 600);
  } else {
    P.failed = true;
    say(P.mode === "rated" ? "Not that one &mdash; this puzzle now gives <b>0 points</b>. Find the right move to finish it." : "Hmm, not that one. Look for checks, captures and threats &mdash; try again!", "sad");
    renderBoard({ wrong: sqIdx(uci.slice(2, 4)) });
  }
}
function hint() {
  if (P.busy || P.finished) return; P.hinted = true;
  const from = P.moves[P.ply].slice(0, 2);
  renderBoard({ hint: sqIdx(from) }); say(`Hint: move the piece on <b>${from}</b>.${P.mode === "rated" ? " (Hint used: 0 points.)" : ""}`);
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
  P.finished = true; P.results[P.idx] = ok;
  const perfect = ok && !P.hinted;
  const inMissed = S.missed.indexOf(P.id);
  if (!perfect) { if (inMissed < 0) S.missed.push(P.id); }
  else if (inMissed >= 0 && P.mode === "review") S.missed.splice(inMissed, 1);
  if (P.mode === "rated") return finishRated(perfect);
  S.attempts++; if (ok) S.solved++;
  save();
  say(ok ? (P.hinted ? "Solved with a hint &mdash; I'll put it in your Review deck." : pick(PRAISE)) : "This one goes to your Review deck. You'll get it next time!", ok ? "happy" : "sad");
  document.querySelectorAll(".dots i")[P.idx].className = ok ? "ok" : "bad";
  document.getElementById("ctrl").innerHTML = `<button class="btn go" id="nextB">${P.idx + 1 < P.set.length ? "Next problem" : "See results"}</button>`;
  document.getElementById("nextB").onclick = () => { P.idx++; if (P.idx < P.set.length) startPuzzle(); else results(); };
}
function finishRated(perfect) {
  const gain = perfect ? ratedGain(P.rating) : 0;
  S.prating += gain; S.rtries++;
  if (gain) { S.rsolved++; S.rstreak++; S.rbest = Math.max(S.rbest, S.rstreak); } else S.rstreak = 0;
  S.rseen.push(P.id); if (S.rseen.length > 600) S.rseen.splice(0, S.rseen.length - 600);
  S.rhist.unshift([P.id, P.rating, gain]); S.rhist.length = Math.min(S.rhist.length, 30);
  save();
  say(gain ? `${pick(PRAISE)} <b>+${gain}</b> &rarr; your puzzle rating is <b>${S.prating}</b>.` :
    `<b>0 points</b> &mdash; ${P.hinted && !P.failed ? "a hint was used" : "one wrong move means no points"}. It went to your Review deck.`, gain ? "happy" : "sad");
  const rn = document.getElementById("rnum"); if (rn) { rn.textContent = S.prating; if (gain) { rn.classList.remove("up"); void rn.offsetWidth; rn.classList.add("up"); } }
  document.getElementById("ctrl").innerHTML = `<div class="muted" style="margin:4px 0">This puzzle was rated ${P.rating}</div><button class="btn go" id="nextB">Next puzzle</button>`;
  document.getElementById("nextB").onclick = () => { P = { mode: "rated", set: [nextRated()], idx: 0, results: [] }; startPuzzle(); window.scrollTo(0, 0); };
}
function results() {
  const sc = P.results.filter(x => x).length, n = P.set.length;
  const review = P.mode === "review";
  const tab = review ? null : tabOf(LESSONS[P.lessonId]);
  if (!review) { S.done[P.lessonId] = Math.max(S.done[P.lessonId] || 0, sc); save(); }
  const pass = sc >= 7;
  const nx = review ? null : nextInTab(tab, tab === "middle");
  const msg = review ? `Review round done: <b>${sc}/${n}</b>. Repetition makes patterns automatic!` :
    pass ? `<b>${sc}/${n}</b> &mdash; lesson passed! Missed problems went to your Review deck.` : `<b>${sc}/${n}</b>. You need 7 to pass. Re-read the notes and try 10 new problems!`;
  $view.innerHTML = teacher(msg, pass || review ? "happy" : "sad") + `<div class="big">${sc}/${n}</div>
  ${review ? `<button class="btn" onclick="go('#/review?'+Date.now())">Another review round</button>` :
    `<button class="btn ${pass ? "sec" : ""}" onclick="go('#/practice/${P.lessonId}?'+Date.now())">Try 10 more</button>`}
  ${nx ? `<button class="btn ${pass ? "go" : "sec"}" onclick="go('#/lesson/${nx.id}')">Next lesson: ${esc(nx.title)}</button>` : ""}
  <button class="btn sec" onclick="go('#/${tab || "puzzles"}')">${tab ? "Lesson map" : "Puzzles"}</button>`;
}

/* ---------- router ---------- */
function route() {
  window.scrollTo(0, 0); DRAG = null;
  const h = location.hash.replace(/\?.*$/, "") || "#/";
  const [, a, b, c] = h.split("/");
  if (!S.rating && a !== "rating") return ratingScreen(true);
  const R = {
    puzzles: ratedScreen, openings: () => repList("open"), counter: () => repList("counter"),
    middle: () => lessonMap("middle"), endgame: () => lessonMap("endgame"), mind: mindHome,
    rating: () => ratingScreen(false), roadmap, menu, books,
    lesson: () => lessonScreen(b), practice: () => practice(b, false), review: () => practice(null, true),
    op: () => opScreen(b), learn: () => learnScreen(b, +c), quiz: () => quizScreen(b, c),
    mlevel: () => mindLevel(+b), mwork: mindWorkout
  };
  (R[a] || R[S.tab] || ratedScreen)();
}
window.addEventListener("hashchange", route);
window.addEventListener("load", route);
