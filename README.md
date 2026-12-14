# Knight School

A personal chess trainer (Android + Windows, formerly "Road to 2000") with eight sections in a bottom tab bar, built for an **attacking style** (sacrifices, king attacks, speed), unlocked in a fixed order.

**My Path** (Profile → My Path): 28 steps — Openings I → Counter-openings → Middlegame 1 → **Speed I** → Mind's Eye 1 → Middlegame 2 → **Attack I** → **Gambits I** → **Speed II** → Mind's Eye 2 → Intro to Calculation → Endgame I → Openings II → Middlegame 3 → **Speed III** → Mind's Eye 3 → **Attack II** → **Gambits II** → Middlegame 4 → **Speed IV** → Endgame II → Mind's Eye 4 → Advanced Calculation → Openings III → Middlegame 5 → **Speed V** → Mind's Eye 5 → Middlegame 6. A step opens only when the one before is finished; inside a step lessons/openings/levels open one by one (lesson = 7/10, opening = every line at 3 stars, Mind's Eye level = 90%, speed level = target score in a 3-minute run). Middlegame stages below your rating count as done. Rated puzzles and the Woodpecker review are always open. Logic in `app/www/road.js`.

- **Puzzles** – *Rated*: puzzles from 400 to 2800, ~75% of them attacking (sacrifices, mates, king attacks), pure defence tasks left out. A perfect solve adds rating points; one wrong move, a hint or "show solution" gives **0 points**. *Speed*: 5 levels of 3-minute runs with 3 lives, easy to hard inside a run (mate in 1 → one-move strikes → mate-in-2 patterns → sacrifice reflexes → attacking blitz); reach the target score to finish the path step. Missed puzzles go to the Woodpecker Review deck.
- **Openings** – I: principles, **Italian Game** (White), **Queen's Gambit Declined** (Black). II: **Ruy Lopez**, **Sicilian Najdorf**. III: **1.e4 vs the Sicilian** (Rossolimo/Moscow, 3.d4 vs ...e6), **1.e4 vs French & Caro-Kann**, **vs English & Réti**. The GM openings were chosen from the Lichess masters database (OTB games since 2015, ~1.1M games): e.g. after 1.e4 e5 2.Nf3 Nc6, 3.Bb5 is 61%; vs 1.e4, 1...c5 is 43.5%; after 5.Nc3 in the Open Sicilian, 5...a6 is 82%. Every move of every line was checked against that database and with python-chess.
  **Gambits** (attacking repertoire): **Evans Gambit** and **Two Knights 4.d4** (White vs 1...e5), **French: Winawer 7.Qg4 & Alekhine-Chatard 6.h4**, **Caro-Kann Fantasy 3.f3**, and for Black the **Marshall Attack** and the **Benko Gambit**. Chosen by master-game results (Lichess masters, all years / since 2010), score for the gambiting side: Evans 49.5%, Winawer 7.Qg4 59.5%, Alekhine-Chatard 58.5%, Fantasy 53.7%, Marshall 49% for Black (Najdorf 47.5%), Benko 43% for Black (= QGD). Rejected by the same data: Smith-Morra 43.5%, Danish 38%, Milner-Barry main line ~35%, Budapest 37%, Albin 41%, Traxler 39%.
- **Counter** – Beating the London, Beating the Italian, Early Queen Attacks.
- **Middlegame** – 6 rating stages, 30 lessons, 10 problems each (the defensive lessons were replaced by *Opposite-Side Castling Attacks* and *Brilliant Combinations*).
- **Mind's Eye** – blindfold training, 18 levels in 5 stages.
- **Attack** – *The Art of Attack* (rules of attack, queen sacrifice into mate, h-file sacrifices, decoys, f7/f2, knight sacrifices) and *Brilliant Sacrifices* (Greek gift Bxh7+, smashing g7, exchange sacrifice, king hunt, quiet sacrifice, "find the brilliant move"). Based on Vukovic's *Art of Attack in Chess* and Aagaard's *Attacking Manual*. The sacrifice types were measured on 838k Lichess puzzles (queen 12.8k, h-file 6.3k, decoy 5.6k, exchange 4.5k, knight 4.3k, g7 1.7k, f7 1.4k, Greek gift 549, quiet 545) and each lesson's problems are puzzles whose first move is exactly that sacrifice (`tools/attack_patterns.py`). Demos are real game positions.
- **Calc** – how masters calculate (Kotov's candidate moves, Dvoretsky/Aagaard: forcing moves first, the opponent's best reply, elimination & comparison; Tisdall's stepping stones; blind spots). *Intro to Calculation* (6 lessons) and *Advanced Calculation* (6 lessons), each with a Coach Knight demo and new exercise types: count every check/capture, play a line in your head and count the material, pick the one working candidate out of three, and solve while the pieces do NOT move. Advanced ends with *Calculate the Sacrifice to the End*.
- **Endgame** – 8 endgame lessons, each followed by 10 problems.

Puzzles come from the [Lichess puzzle database](https://database.lichess.org/#puzzles) (CC0). Opening lines are checked move by move with python-chess.

## Install
**Windows 10/11:** run `KnightSchool.exe` (one file, nothing else to install; it uses the Edge WebView2 built into Windows). Progress is saved in `%LOCALAPPDATA%\KnightSchool`. On the PC you can draw Chess.com-style annotations: right-drag = arrow, right-click = highlight a square (Shift green, Ctrl red, Alt blue), left-click clears.

**Android:** download `KnightSchool.apk` to an Android phone (7.0+) and open it. Allow "Install unknown apps" when asked. It is signed with the same key as Road to 2000, so it installs over it and keeps your progress.

## Build
Requires JDK 17, Python 3 (`zstandard`, `chess`) and Android build-tools 34 + platform 34 in `D:\Android\Sdk`.

```powershell
python -I tools/validate_demos.py app/www/demos.js app/www/attackdemos.js app/www/lessons.js app/www/calc.js app/www/attack.js
python -I tools/build_repertoire.py app/www/repertoire.js
python -I tools/build_puzzles.py <lichess_db_puzzle.csv.zst> app/www/lessons.js app/www/puzzles.js
python -I tools/build_extra.py <lichess_db_puzzle.csv.zst> app/www/puzzles.js app/www/rated.js app/www/blind.js
python -I tools/build_calc.py <lichess_db_puzzle.csv.zst> app/www/calc.js app/www/calcpz.js CALCPZ app/www/puzzles.js app/www/rated.js app/www/blind.js
python -I tools/build_calc.py <lichess_db_puzzle.csv.zst> app/www/attack.js app/www/attackpz.js ATTACKPZ app/www/puzzles.js app/www/rated.js app/www/blind.js app/www/calcpz.js
python -I tools/build_calc.py <lichess_db_puzzle.csv.zst> app/www/speed.js app/www/speedpz.js SPEEDPZ app/www/puzzles.js app/www/rated.js app/www/blind.js app/www/calcpz.js app/www/attackpz.js
python -I tools/build_auto_demos.py <lichess_db_puzzle.csv.zst> app/www/attackdemos.js app/www/puzzles.js app/www/rated.js app/www/blind.js app/www/calcpz.js app/www/attackpz.js app/www/speedpz.js
powershell -ExecutionPolicy Bypass -File tools/build_apk.ps1
powershell -ExecutionPolicy Bypass -File tools/build_windows.ps1   # needs the .NET 9 SDK
```

Both the APK and the Windows app are thin shells around the same `app/www` code.

`build_apk.ps1` creates a signing key in `android/` on first run (git-ignored). Keep it safe: updates must be signed with the same key.
