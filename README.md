# gundam-assemble-squad-app
Creating squads and tracking games for Gundam Assemble

## Use it

Open https://munkeykungfu.github.io/gundam-assemble-squad-app/ in Chrome on Android, then menu → **Add to Home screen** (or **Install app**). It works offline and keeps all data on the phone.

- **Log game**: date, scenario, both players' squads, VP and notes. Pick a saved squad to fill the units and cards.
- **History**: edit or delete games, filter by player or squad.
- **Squads**: build named squads of 3 units + 9 tactics cards, with rule checks and a win/loss record.
- **Stats**, **Cards** (card gallery) and **Backup and lists** (download/load a backup file).

Plain HTML, CSS and JavaScript: no build step. `sw.js` caches the app for offline use; bump `V` in it when changing files.
