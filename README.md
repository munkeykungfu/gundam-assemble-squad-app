# gundam-assemble-squad-app
Creating squads and tracking games for Gundam Assemble

## Use it

Open https://munkeykungfu.github.io/gundam-assemble-squad-app/ in Chrome on Android, then menu → **Add to Home screen** (or **Install app**). It works offline and keeps all data on the phone.

- **Log game**: date, scenario, both players' squads, VP and notes. Pick a saved squad to fill the units and cards.
- **History**: edit or delete games, filter by player or squad.
- **Squads**: build named squads of 3 units + 9 tactics cards, with rule checks and a win/loss record.
- **Export PDF**: on the Squads and Tournament tabs, make a PDF of a squad, all squads or a registration, as a text list or with card images. Made on the phone (jsPDF in `lib/`, MIT licence), so it works offline; share, print or save it.
- **Stats**, **Cards** (card gallery) and **Backup and lists** (download/load a backup file).

Plain HTML, CSS and JavaScript: no build step. `sw.js` caches the app for offline use; bump `V` in it when changing files.

## Cloud sync

Optional Google sign-in keeps a copy of everything in Firebase (Firestore, free plan), one document per person at `users/{uid}`, and syncs between devices. Turn it on by putting the Firebase web config in `firebase-config.js` and the rules from `firestore.rules` into Firestore. `sync.js` is built from `src/sync-src.js`:

    npm i firebase@13.4.0 esbuild
    npx esbuild src/sync-src.js --bundle --minify --format=esm --outfile=sync.js
