# Knight School

A personal chess trainer (Android + Windows, formerly "Road to 2000") with seven sections in a bottom tab bar, unlocked in a fixed order.

**My Path** (Profile → My Path): 19 steps — Openings I → Counter-openings → Middlegame 1 → Mind's Eye 1 → Middlegame 2 → Mind's Eye 2 → Intro to Calculation → Endgame I → Openings II → Middlegame 3 → Mind's Eye 3 → Middlegame 4 → Endgame II → Mind's Eye 4 → Advanced Calculation → Openings III → Middlegame 5 → Mind's Eye 5 → Middlegame 6. A step opens only when the one before is finished; inside a step lessons/openings/levels open one by one (lesson = 7/10, opening = every line at 3 stars, Mind's Eye level = 90%). Middlegame stages below your rating count as done. Rated puzzles and the Woodpecker review are always open. Logic in `app/www/road.js`.

- **Puzzles** – rated puzzles (3,360 from 400 to 2800). A perfect solve adds rating points (more for harder puzzles); one wrong move, a hint or "show solution" gives **0 points**. Missed puzzles go to the Woodpecker Review deck.
- **Openings** – I: principles, **Italian Game** (White), **Queen's Gambit Declined** (Black). II: **Ruy Lopez**, **Sicilian Najdorf**. III: **1.e4 vs the Sicilian** (Rossolimo/Moscow, 3.d4 vs ...e6), **1.e4 vs French & Caro-Kann**, **vs English & Réti**. The GM openings were chosen from the Lichess masters database (OTB games since 2015, ~1.1M games): e.g. after 1.e4 e5 2.Nf3 Nc6, 3.Bb5 is 61%; vs 1.e4, 1...c5 is 43.5%; after 5.Nc3 in the Open Sicilian, 5...a6 is 82%. Every move of every line was checked against that database and with python-chess.
- **Counter** – Beating the London, Beating the Italian, Early Queen Attacks.
- **Middlegame** – 6 rating stages, 30 lessons, 10 problems each.
- **Mind's Eye** – blindfold training, 18 levels in 5 stages.
- **Calc** – how masters calculate (Kotov's candidate moves, Dvoretsky/Aagaard: forcing moves first, the opponent's best reply, elimination & comparison; Tisdall's stepping stones; blind spots). *Intro to Calculation* (6 lessons) and *Advanced Calculation* (6 lessons), each with a Coach Knight demo and new exercise types: count every check/capture, play a line in your head and count the material, pick the one working candidate out of three, and solve while the pieces do NOT move.
- **Endgame** – 8 endgame lessons, each followed by 10 problems.

Puzzles come from the [Lichess puzzle database](https://database.lichess.org/#puzzles) (CC0). Opening lines are checked move by move with python-chess.

## Install
**Windows 10/11:** run `KnightSchool.exe` (one file, nothing else to install; it uses the Edge WebView2 built into Windows). Progress is saved in `%LOCALAPPDATA%\KnightSchool`. On the PC you can draw Chess.com-style annotations: right-drag = arrow, right-click = highlight a square (Shift green, Ctrl red, Alt blue), left-click clears.

**Android:** download `KnightSchool.apk` to an Android phone (7.0+) and open it. Allow "Install unknown apps" when asked. It is signed with the same key as Road to 2000, so it installs over it and keeps your progress.

## Build
Requires JDK 17, Python 3 (`zstandard`, `chess`) and Android build-tools 34 + platform 34 in `D:\Android\Sdk`.

```powershell
python -I tools/validate_demos.py app/www/demos.js app/www/lessons.js app/www/calc.js
python -I tools/build_repertoire.py app/www/repertoire.js
python -I tools/build_puzzles.py <lichess_db_puzzle.csv.zst> app/www/lessons.js app/www/puzzles.js
python -I tools/build_extra.py <lichess_db_puzzle.csv.zst> app/www/puzzles.js app/www/rated.js app/www/blind.js
python -I tools/build_calc.py <lichess_db_puzzle.csv.zst> app/www/calc.js app/www/calcpz.js app/www/puzzles.js app/www/rated.js app/www/blind.js
powershell -ExecutionPolicy Bypass -File tools/build_apk.ps1
powershell -ExecutionPolicy Bypass -File tools/build_windows.ps1   # needs the .NET 9 SDK
```

Both the APK and the Windows app are thin shells around the same `app/www` code.

`build_apk.ps1` creates a signing key in `android/` on first run (git-ignored). Keep it safe: updates must be signed with the same key.
