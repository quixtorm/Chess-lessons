"use strict";
/* ---------- Speed: 3-minute puzzle runs ----------
   Why it works: strong players are fast because they recognise patterns ("chunks", Chase & Simon) instead of
   calculating everything. Fast, repeated solving of the same pattern families makes them automatic (Woodpecker Method).
   Each level is a path step: reach the target score in a 3-minute run (3 mistakes end the run).
   The problem sets are built by tools/build_calc.py from the lines below (one level per line). */
window.SPEED = [
  { id: "sp1", title: "Mate in One Flash", mode: "speed", themes: ["mateIn1"], band: [400, 1300], plies: [2, 2], n: 300, target: 15, tip: "Checks first. Which check leaves the king no square?" },
  { id: "sp2", title: "One-Move Strikes", mode: "speed", themes: ["fork", "hangingPiece", "pin", "skewer", "discoveredAttack", "doubleCheck"], band: [600, 1400], plies: [2, 4], n: 300, target: 12, tip: "Scan loose pieces and the king: forks, pins, discovered attacks." },
  { id: "sp3", title: "Mate in Two Patterns", mode: "speed", themes: ["mateIn2"], band: [900, 1600], plies: [4, 4], n: 300, target: 10, tip: "Back rank, smothered, Anastasia, Arabian: recognise the picture, then play it." },
  { id: "sp4", title: "Sacrifice Reflexes", mode: "speed", themes: ["sacrifice+short", "kingsideAttack+short", "attraction+short"], band: [1100, 1800], plies: [4, 4], n: 300, target: 9, tip: "The sacrifice IS the pattern: h7, f7, g7, the queen into mate." },
  { id: "sp5", title: "Attacking Blitz", mode: "speed", themes: ["sacrifice", "kingsideAttack", "exposedKing"], band: [1300, 2000], plies: [4, 6], n: 300, target: 8, tip: "Longer attacks at blitz speed: trust forcing moves." }
];
const SPEED = window.SPEED, SPEED_SECS = 180, SPEED_LIVES = 3;
const SPZ = window.SPEEDPZ || {};
Object.keys(SPZ).forEach(k => SPZ[k].forEach(p => PZ_BY_ID[p[0]] = p));
function speedBest(i) { return (S.speed || {})[i] || 0; }

function puzzleModes(on) {
  return `<div class="chips modes"><button class="chip ${on === "rated" ? "on" : ""}" onclick="go('#/puzzles')">Rated</button><button class="chip ${on === "speed" ? "on" : ""}" onclick="go('#/speed')">&#9889; Speed</button></div>`;
}
function speedHome() {
  setTitle("Speed", false, "puzzles");
  const r = roadState();
  $view.innerHTML = puzzleModes("speed") + teacher(`<b>Speed runs: 3 minutes, 3 lives.</b> Masters are fast because they <b>recognise</b> patterns instead of calculating them. Each run starts easy and gets harder. Reach the target to finish the level on your path. Missed puzzles go to your Review deck &mdash; repeat them until they are automatic.`) +
    SPEED.map((lv, i) => {
      const k = "S:" + i, st = r.item[k] || "open", best = speedBest(i);
      return `<div class="card stage ${st === "done" ? "passed" : st === "open" ? "current" : "lockedstep"}">
        <div class="row"><h2>${i + 1}. ${esc(lv.title)}</h2>${st === "done" ? `<span class="badge done">Done</span>` : st === "open" ? `<span class="badge cur">Open</span>` : LOCK}</div>
        <div class="muted">Puzzles ${lv.band[0]}&ndash;${lv.band[1]} &middot; target <b>${lv.target}</b> in 3 min &middot; best <b>${best}</b></div>
        <div class="bar"><i style="width:${Math.min(100, (100 * best / lv.target) | 0)}%"></i></div>
        ${st !== "locked" ? `<button class="btn ${st === "open" ? "go" : "sec"} small" onclick="go('#/srun/${i}?'+Date.now())">${best ? "Run again" : "Start run"}</button>` : `<div class="muted">${LOCK} Opens at its step on your path.</div>`}</div>`;
    }).join("");
}
/* the run: puzzles ordered from easy to hard, drawn from 40 rating slots */
function speedSet(i) {
  const pool = (SPZ[SPEED[i].id] || []).slice().sort((a, b) => a[3] - b[3]);
  const out = [], used = new Set(), SL = 40;
  for (let k = 0; k < 80 && pool.length; k++) {
    const s = Math.min(k, SL - 1), lo = Math.floor(s * pool.length / SL), hi = Math.max(lo + 1, Math.floor((s + 1) * pool.length / SL));
    for (let t = 0; t < 8; t++) { const p = pool[lo + Math.floor(Math.random() * (hi - lo))]; if (!used.has(p[0])) { used.add(p[0]); out.push(p); break; } }
  }
  return out;
}
let SPT = null;
function speedRun(i) {
  if (!SPEED[i]) return go("#/speed");
  if (!itemOpen("S:" + i)) return lockedScreen("S:" + i, "Speed: " + SPEED[i].title);
  setTitle("Speed: " + SPEED[i].title, true, "puzzles");
  const set = speedSet(i);
  if (!set.length) { $view.innerHTML = teacher("No speed puzzles found."); return; }
  P = { mode: "speed", kind: "normal", set, idx: 0, results: [], lv: i, score: 0, lives: SPEED_LIVES, end: Date.now() + SPEED_SECS * 1000 };
  clearInterval(SPT);
  const pz = P;
  SPT = setInterval(() => { if (P !== pz || !document.getElementById("stime")) { clearInterval(SPT); return; } speedTick(); }, 250);
  startPuzzle();
}
function speedHead() {
  const left = Math.max(0, P.end - Date.now()), s = Math.ceil(left / 1000);
  return `<div class="rhead speedhead"><div><div class="muted">Time</div><b class="rnum" id="stime">${(s / 60) | 0}:${String(s % 60).padStart(2, "0")}</b></div>
    <div><div class="muted">Score</div><b id="sscore">${P.score}</b><span class="muted"> / ${SPEED[P.lv].target}</span></div>
    <div><div class="muted">Lives</div><b id="slives">${"&#10084;".repeat(P.lives)}${"&#9825;".repeat(SPEED_LIVES - P.lives)}</b></div></div>
    <div class="bar timebar"><i id="sbar" style="width:${(100 * left / (SPEED_SECS * 1000)) | 0}%"></i></div>`;
}
function speedTick() {
  const left = Math.max(0, P.end - Date.now()), s = Math.ceil(left / 1000);
  const t = document.getElementById("stime"); if (t) { t.textContent = `${(s / 60) | 0}:${String(s % 60).padStart(2, "0")}`; t.classList.toggle("hurry", s <= 20); }
  const b = document.getElementById("sbar"); if (b) b.style.width = ((100 * left / (SPEED_SECS * 1000)) | 0) + "%";
  if (!left) speedEnd("time");
}
/* a puzzle of the run is over: solved (ok) or a mistake (one life lost) */
function speedNext(ok) {
  if (P.over) return;
  P.finished = true; P.results[P.idx] = ok;
  if (ok) P.score++;
  else { P.lives--; if (S.missed.indexOf(P.id) < 0) S.missed.push(P.id); save(); }
  const sc = document.getElementById("sscore"), lv = document.getElementById("slives");
  if (sc) sc.textContent = P.score;
  if (lv) lv.innerHTML = "&#10084;".repeat(Math.max(0, P.lives)) + "&#9825;".repeat(SPEED_LIVES - Math.max(0, P.lives));
  if (P.lives <= 0) return speedEnd("lives");
  if (P.idx + 1 >= P.set.length) return speedEnd("done");
  const pz = P;
  setTimeout(() => { if (P !== pz || P.over) return; P.idx++; startPuzzle(); }, ok ? 250 : 900);
}
function speedEnd(why) {
  if (P.over) return; P.over = true; P.busy = true; clearInterval(SPT);
  const i = P.lv, lv = SPEED[i], sc = P.score;
  S.speed = S.speed || {}; const prev = speedBest(i), rec = sc > prev;
  if (rec) S.speed[i] = sc;
  save();
  const pass = sc >= lv.target, r = roadState(), nk = pass && r.cur ? r.cur.k : null;
  const reason = why === "time" ? "Time's up!" : why === "lives" ? "Three mistakes &mdash; run over." : why === "quit" ? "Run ended." : "You solved the whole run!";
  $view.innerHTML = puzzleModes("speed") + teacher(`${reason} Score <b>${sc}</b> (target ${lv.target}).` +
    (pass ? ` <b>Level passed!</b>` : ` ${lv.tip}`) + (rec ? ` New personal best!` : ` Best: ${prev}.`), pass ? "happy" : "sad") +
    `<div class="big">${sc}</div>
    <button class="btn ${pass ? "sec" : "go"}" onclick="go('#/srun/${i}?'+Date.now())">Run again</button>
    ${nk ? `<button class="btn go" onclick="go('${itemHref(nk)}')">Next on your path: ${esc(itemName(nk))}</button>` : ""}
    ${!pass ? `<p class="muted" style="text-align:center">${LOCK} Reach ${lv.target} to finish this step of your path.</p>` : ""}
    <button class="btn sec" onclick="go('#/review')">Review missed puzzles (${S.missed.length})</button>
    <button class="btn sec" onclick="go('#/speed')">All speed levels</button>`;
}
