# Knight School

A personal Android chess trainer (formerly "Road to 2000") with six sections in a bottom tab bar:

- **Puzzles** – rated puzzles (3,360 from 400 to 2800). A perfect solve adds rating points (more for harder puzzles); one wrong move, a hint or "show solution" gives **0 points**. Missed puzzles go to the Woodpecker Review deck.
- **Openings** – a small GM repertoire: the **Italian Game** for White (6 lines) and the **Queen's Gambit Declined** for Black (5 lines). Learn each line move by move with Coach Knight, then quiz: any mistake sends the line back into the queue until every line is played perfectly. 3 perfect runs in a row = mastered.
- **Counter** – counter-openings for Black: **Beating the London** (5 lines), **Beating the Italian** (5 lines) and **Early Queen Attacks** (2 lines), same learn + quiz-until-perfect loop.
- **Middlegame** – the tactics, attack and strategy lesson map (6 rating stages, 30 lessons, 10 problems each).
- **Endgame** – 8 endgame lessons (opposition, basic mates, K+P, passed pawns, zugzwang, Lucena, Philidor, minor pieces), each followed by 10 problems.
- **Mind's Eye** – blindfold training from zero: 18 levels in 5 stages (square colours and coordinates → piece geometry → board memory → following moves in your head → blindfold puzzles on an empty board). 90% to pass a level, stars for 100% and speed, plus a daily workout and day streak.

Puzzles come from the [Lichess puzzle database](https://database.lichess.org/#puzzles) (CC0). Opening lines are checked move by move with python-chess.

## Install
**Windows 10/11:** run `KnightSchool.exe` (one file, nothing else to install; it uses the Edge WebView2 built into Windows). Progress is saved in `%LOCALAPPDATA%\KnightSchool`. On the PC you can draw Chess.com-style annotations: right-drag = arrow, right-click = highlight a square (Shift green, Ctrl red, Alt blue), left-click clears.

**Android:** download `KnightSchool.apk` to an Android phone (7.0+) and open it. Allow "Install unknown apps" when asked. It is signed with the same key as Road to 2000, so it installs over it and keeps your progress.

## Build
Requires JDK 17, Python 3 (`zstandard`, `chess`) and Android build-tools 34 + platform 34 in `D:\Android\Sdk`.

```powershell
python -I tools/validate_demos.py app/www/demos.js app/www/lessons.js
python -I tools/build_repertoire.py app/www/repertoire.js
python -I tools/build_puzzles.py <lichess_db_puzzle.csv.zst> app/www/lessons.js app/www/puzzles.js
python -I tools/build_extra.py <lichess_db_puzzle.csv.zst> app/www/puzzles.js app/www/rated.js app/www/blind.js
powershell -ExecutionPolicy Bypass -File tools/build_apk.ps1
powershell -ExecutionPolicy Bypass -File tools/build_windows.ps1   # needs the .NET 9 SDK
```

Both the APK and the Windows app are thin shells around the same `app/www` code.

`build_apk.ps1` creates a signing key in `android/` on first run (git-ignored). Keep it safe: updates must be signed with the same key.
