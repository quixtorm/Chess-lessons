# Road to 2000

A personal Android chess trainer that takes you from about 1000 to 2000+.

- **Lesson map:** 36 lessons in 6 stages (Foundations → The 2000 Club). Each tile on the map is one lesson.
- **Coach Knight:** a teacher in a speech bubble walks you through each idea on the board, with arrows and highlighted squares.
- **10 problems per lesson:** real puzzles from the [Lichess puzzle database](https://database.lichess.org/#puzzles) (CC0), picked by theme and rating. Score 7/10 to pass.
- **Woodpecker Review:** puzzles you miss come back until you solve them instantly, based on *The Woodpecker Method* (Smith & Tikkanen).
- **Rating-based roadmap:** the app asks your rating and starts you at the right stage.

## Install
Download `Road2000.apk` to an Android phone (7.0+) and open it. Allow "Install unknown apps" when asked.

## Build
Requires JDK 17, Python 3 (`zstandard`, `chess`) and Android build-tools 34 + platform 34 in `D:\Android\Sdk`.

```powershell
python -I tools/validate_demos.py app/www/demos.js app/www/lessons.js
python -I tools/build_puzzles.py <lichess_db_puzzle.csv.zst> app/www/lessons.js app/www/puzzles.js
powershell -ExecutionPolicy Bypass -File tools/build_apk.ps1
```

`build_apk.ps1` creates a signing key in `android/` on first run (git-ignored). Keep it safe: updates must be signed with the same key.
