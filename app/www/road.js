"use strict";
/* ---------- The Path: one fixed order through every section ----------
   A step opens only when every step before it is finished, and inside a step the items open one by one.
   Item keys: "L:<lessonId>" (lesson passed = 7/10), "O:<openingId>" (every line mastered once = 3 perfect runs),
   "M:<mind level index>" (level passed = 90%+), "S:<speed level index>" (target score reached in a 3-minute run). Middlegame stages below your rating stage count as done.
   Rated puzzles and the Woodpecker review are always open. */
const ROAD_DEF = [
  { id: "op1", tab: "openings", name: "Openings I: principles + first repertoire", why: "Start with a sound opening for each colour.", items: ["L:opening", "O:italian", "O:qgd"] },
  { id: "ctr", tab: "counter", name: "Counter-openings", why: "Then learn to beat the London, the Italian and early queen attacks.", items: ["O:anti_london", "O:anti_italian", "O:anti_queen"] },
  { id: "mg1", tab: "middle", name: "Middlegame 1: Foundations", stage: 0 },
  { id: "sp1", tab: "speed", name: "Speed I: mate-in-one flash", items: ["S:0"] },
  { id: "me1", tab: "mind", name: "Mind's Eye 1: see the squares", mstage: 0 },
  { id: "mg2", tab: "middle", name: "Middlegame 2: Club Player", stage: 1 },
  { id: "at1", tab: "attack", name: "Attack I: The Art of Attack", attack: 0 },
  { id: "gb1", tab: "openings", name: "Gambits I: Evans, Two Knights 4.d4, Benko", why: "Attacking openings that hold up in master games.", items: ["O:evans", "O:twoknights", "O:benko"] },
  { id: "sp2", tab: "speed", name: "Speed II: one-move strikes", items: ["S:1"] },
  { id: "me2", tab: "mind", name: "Mind's Eye 2: piece geometry", mstage: 1 },
  { id: "ca1", tab: "calc", name: "Intro to Calculation", calc: 0 },
  { id: "eg1", tab: "endgame", name: "Endgame I: kings and pawns", items: ["L:opposition", "L:basicmates", "L:pawnend", "L:promotion"] },
  { id: "op2", tab: "openings", name: "Openings II: Ruy Lopez & Najdorf", why: "The two most played GM openings.", items: ["O:ruy", "O:najdorf"] },
  { id: "mg3", tab: "middle", name: "Middlegame 3: Sharp Tactician", stage: 2 },
  { id: "sp3", tab: "speed", name: "Speed III: mate-in-two patterns", items: ["S:2"] },
  { id: "me3", tab: "mind", name: "Mind's Eye 3: board memory", mstage: 2 },
  { id: "at2", tab: "attack", name: "Attack II: Brilliant Sacrifices", attack: 1 },
  { id: "gb2", tab: "openings", name: "Gambits II: French Qg4/h4, Fantasy, Marshall", items: ["O:frattack", "O:fantasy", "O:marshall"] },
  { id: "mg4", tab: "middle", name: "Middlegame 4: Strong Club Player", stage: 3 },
  { id: "sp4", tab: "speed", name: "Speed IV: sacrifice reflexes", items: ["S:3"] },
  { id: "eg2", tab: "endgame", name: "Endgame II: rooks and minor pieces", items: ["L:rookend", "L:zugzwang", "L:philidor", "L:minorend"] },
  { id: "me4", tab: "mind", name: "Mind's Eye 4: moves in your head", mstage: 3 },
  { id: "ca2", tab: "calc", name: "Advanced Calculation", calc: 1 },
  { id: "op3", tab: "openings", name: "Openings III: the rest of a GM repertoire", items: ["O:anti_sic", "O:fr_caro", "O:eng_reti"] },
  { id: "mg5", tab: "middle", name: "Middlegame 5: Expert Path", stage: 4 },
  { id: "sp5", tab: "speed", name: "Speed V: attacking blitz", items: ["S:4"] },
  { id: "me5", tab: "mind", name: "Mind's Eye 5: blindfold puzzles", mstage: 4 },
  { id: "mg6", tab: "middle", name: "Middlegame 6: The 2000 Club", stage: 5 }
];
let ROAD = null;
function roadInit() {
  if (ROAD) return ROAD;
  ROAD = ROAD_DEF.map(s => {
    let items = s.items;
    if (s.stage != null) items = STAGES[s.stage].lessons.filter(l => tabOf(l) === "middle").map(l => "L:" + l.id);
    if (s.mstage != null) items = LV.filter(l => l.stage === s.mstage).map(l => "M:" + l.idx);
    if (s.calc != null) items = CALC[s.calc].lessons.map(l => "L:" + l.id);
    if (s.attack != null) items = ATTACK[s.attack].lessons.map(l => "L:" + l.id);
    items = items.filter(k => k[0] !== "L" || LESSONS[k.slice(2)]).filter(k => k[0] !== "O" || REP_BY[k.slice(2)]);
    return Object.assign({}, s, { items });
  });
  return ROAD;
}
function opDoneEver(o) { return o.lines.every((_, i) => { const st = lineSt(o.id, i); return Math.max(st.best || 0, st.streak) >= MASTER; }); }
function itemDone(k) {
  const t = k[0], id = k.slice(2);
  if (t === "L") {
    if (S.done[id] >= 7) return true;
    const l = LESSONS[id]; // middlegame stages below your rating are skipped
    return !!l && tabOf(l) === "middle" && S.rating != null && STAGES.indexOf(LESSON_STAGE[id]) < stageFor(S.rating);
  }
  if (t === "O") return opDoneEver(REP_BY[id]);
  if (t === "M") return lvSt(+id).stars > 0;
  if (t === "S") return !!SPEED[+id] && speedBest(+id) >= SPEED[+id].target;
  return false;
}
/* status of every item and step: "done" | "open" | "locked" */
function roadState() {
  roadInit();
  const item = {}, step = [];
  let blocked = false, cur = null;
  ROAD.forEach((s, si) => {
    const done = s.items.map(itemDone), all = done.every(x => x);
    const st = blocked ? "locked" : all ? "done" : "open";
    step.push(st);
    let prevDone = true;
    s.items.forEach((k, i) => {
      item[k] = st === "locked" ? "locked" : done[i] ? "done" : prevDone ? "open" : "locked";
      if (!cur && item[k] === "open") cur = { k, si };
      prevDone = prevDone && done[i];
    });
    if (!all) blocked = true;
  });
  const reached = step.filter(x => x !== "locked").length - 1;
  if (reached > (S.roadMax || 0)) { S.roadMax = reached; save(); }
  return { item, step, cur };
}
const itemStatus = k => roadState().item[k] || "open";
const itemOpen = k => itemStatus(k) !== "locked";
function itemName(k) {
  const t = k[0], id = k.slice(2);
  if (t === "L") return LESSONS[id] ? LESSONS[id].title : id;
  if (t === "O") return REP_BY[id] ? REP_BY[id].name : id;
  if (t === "S") return SPEED[+id] ? "Speed: " + SPEED[+id].title : id;
  return LV[+id] ? "Mind's Eye: " + LV[+id].name : id;
}
function itemHref(k) {
  const t = k[0], id = k.slice(2);
  return t === "L" ? "#/lesson/" + id : t === "O" ? "#/op/" + id : t === "S" ? "#/speed" : "#/mlevel/" + id;
}
function itemProgress(k) {
  const t = k[0], id = k.slice(2);
  if (t === "L") return S.done[id] != null ? `best ${S.done[id]}/10, need 7` : "not started";
  if (t === "O") { const o = REP_BY[id]; return `${o.lines.filter((_, i) => Math.max(lineSt(id, i).best || 0, lineSt(id, i).streak) >= MASTER).length}/${o.lines.length} lines mastered`; }
  if (t === "S") return `best ${speedBest(+id)}, need ${SPEED[+id].target} in 3 min`;
  const s = lvSt(+id); return s.plays ? `best ${s.best}%, need 90%` : "not started";
}
/* the item that has to be finished before k opens */
function blockerOf(k) {
  const r = roadState(); roadInit();
  for (const s of ROAD) for (const x of s.items) { if (x === k) return null; if (r.item[x] !== "done") return x; }
  return null;
}
function tabOpen(tab) {
  if (tab === "puzzles") return true;
  const r = roadState(); roadInit();
  return ROAD.some((s, i) => s.tab === tab && r.step[i] !== "locked");
}
function firstStepOf(tab) { roadInit(); return ROAD.findIndex(s => s.tab === tab); }
const LOCK = "&#128274;";

/* screen shown when you try to open something that is still locked */
function lockedScreen(k, title) {
  const b = blockerOf(k);
  setTitle(title || "Locked", true);
  $view.innerHTML = teacher(`${LOCK} <b>${esc(itemName(k))}</b> is still locked. Knight School goes in a fixed order, so every skill is built on the one before.` +
    (b ? `<br>First finish: <b>${esc(itemName(b))}</b> (${esc(itemProgress(b))}).` : ""), "sad") +
    (b ? `<button class="btn go" onclick="go('${itemHref(b)}')">Go to ${esc(itemName(b))}</button>` : "") +
    `<button class="btn sec" onclick="go('#/path')">See my whole path</button>`;
}
/* a tab whose first step is not open yet */
function lockedTab(tab, title) {
  setTitle(title, false, tab);
  roadInit();
  const si = firstStepOf(tab), r = roadState();
  const prev = ROAD.slice(0, si).filter((s, i) => r.step[i] !== "done");
  $view.innerHTML = teacher(`${LOCK} <b>${esc(title)}</b> opens at step ${si + 1} of your path: <b>${esc(ROAD[si].name)}</b>.<br>Finish ${prev.length === 1 ? "this step" : "these steps"} first:`, "sad") +
    prev.map(s => { const i = ROAD.indexOf(s), d = s.items.filter(itemDone).length;
      return `<div class="card"><div class="row"><b>${i + 1}. ${esc(s.name)}</b><span class="muted">${d}/${s.items.length}</span></div><div class="bar"><i style="width:${(100 * d / s.items.length) | 0}%"></i></div></div>`; }).join("") +
    (r.cur ? `<button class="btn go" onclick="go('${itemHref(r.cur.k)}')">Continue: ${esc(itemName(r.cur.k))}</button>` : "") +
    `<button class="btn sec" onclick="go('#/path')">See my whole path</button>`;
}
const TABNAME = { openings: "Openings", counter: "Counter", middle: "Middlegame", endgame: "Endgame", mind: "Mind's Eye", calc: "Calculation", attack: "Attack", speed: "Puzzles &rarr; Speed" };
function pathScreen() {
  setTitle("My Path", true);
  const r = roadState(); roadInit();
  const done = r.step.filter(x => x === "done").length;
  $view.innerHTML = teacher(`Your training path: <b>${ROAD.length} steps</b> in the right order &mdash; openings first, then counter-openings, middlegame, <b>speed runs</b>, Mind's Eye, <b>attack &amp; sacrifices</b>, calculation and endgames, rising in difficulty. Each step opens when the one before is finished. <b>Puzzles</b> are always open.`) +
    `<div class="row muted" style="margin:0 4px 8px"><span>${done}/${ROAD.length} steps finished</span><span>Middlegame stages below your rating are skipped</span></div>` +
    (r.cur ? `<button class="btn go" onclick="go('${itemHref(r.cur.k)}')">Continue: ${esc(itemName(r.cur.k))}</button>` : "") +
    ROAD.map((s, i) => {
      const st = r.step[i], d = s.items.filter(k => r.item[k] === "done").length;
      return `<div class="card stage pathstep ${st === "done" ? "passed" : st === "open" ? "current" : "lockedstep"}" ${st !== "locked" ? `onclick="go('#/${s.tab}')"` : ""}>
        <div class="row"><h2>${i + 1}. ${esc(s.name)}</h2>${st === "done" ? `<span class="badge done">Done</span>` : st === "open" ? `<span class="badge cur">Now</span>` : LOCK}</div>
        <div class="muted">${TABNAME[s.tab]} &middot; ${d}/${s.items.length} done</div>
        ${st !== "locked" ? `<div class="bar"><i style="width:${(100 * d / s.items.length) | 0}%"></i></div>` : ""}</div>`;
    }).join("");
}
