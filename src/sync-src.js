// Cloud sync: Google sign-in + one Firestore document per user (users/{uid}).
// Build: npx esbuild src/sync-src.js --bundle --minify --format=esm --outfile=sync.js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut } from "firebase/auth";
import { getFirestore, doc, runTransaction, serverTimestamp } from "firebase/firestore/lite";

const cfg = window.FIREBASE_CONFIG;
const LS = "gat1sync";
let meta = {};
try { meta = JSON.parse(localStorage.getItem(LS) || "{}"); } catch (e) {}
const keep = () => { try { localStorage.setItem(LS, JSON.stringify(meta)); } catch (e) {} };

let user = null, busy = false, again = false, timer = null, err = "", ready = false;
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const when = (t) => t ? new Date(t).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "never";

function paint() {
  const el = document.getElementById("cloud");
  if (!el) return;
  if (!cfg) { el.innerHTML = '<p class="mute">Cloud sync isn’t set up yet.</p>'; return; }
  if (!ready) { el.innerHTML = '<p class="mute">Checking sign-in…</p>'; return; }
  if (!user) {
    el.innerHTML = '<p class="mute">Sign in with Google to save your games and squads online. They sync between your devices and are safe if you lose or reset your phone. The app still works offline.</p>'
      + (err ? '<p class="chk">' + esc(err) + "</p>" : "")
      + '<div class="acts"><button class="go" data-a="csin">Sign in with Google</button></div>';
    return;
  }
  const st = busy ? "Syncing…" : meta.dirty ? (navigator.onLine ? "Changes waiting to sync" : "Offline: changes will sync when you’re back online") : "Up to date";
  el.innerHTML = '<p>Signed in as <b>' + esc(user.email || user.displayName) + "</b></p>"
    + '<p class="rec">' + st + " · last synced " + when(meta.last) + "</p>"
    + (err ? '<p class="chk">' + esc(err) + "</p>" : "")
    + '<div class="acts"><button class="sm" data-a="csync">Sync now</button> <button class="sm" data-a="csout">Sign out</button></div>';
}

if (!cfg) {
  window.GAsync = { changed() {}, replaced() {}, paint };
} else {
  const app = initializeApp(cfg);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  async function sync() {
    if (!user) return;
    if (busy) { again = true; return; }
    if (!navigator.onLine) { paint(); return; }
    busy = true; err = ""; paint();
    const replace = !!meta.replace;
    try {
      const ref = doc(db, "users", user.uid);
      const merged = await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        let remote = null;
        if (snap.exists()) { try { remote = JSON.parse(snap.data().data); } catch (e) { remote = null; } }
        const local = window.S;
        const out = remote && !replace ? window.mergeData(local, remote) : local;
        tx.set(ref, { data: JSON.stringify(out), updated: serverTimestamp(), games: out.games.length });
        return out;
      });
      const before = JSON.stringify(window.S);
      window.S = merged;
      try { localStorage.setItem("gat1", JSON.stringify(merged)); } catch (e) {}
      meta.dirty = false; meta.replace = false; meta.last = Date.now(); meta.uid = user.uid; keep();
      // Redraw only on read-only views so a half-filled form is never wiped.
      if (before !== JSON.stringify(merged) && ["hist", "sq", "stats", "lib"].includes(window.tab) && !(window.tab === "sq" && window.sqe !== null)) window.R();
    } catch (e) {
      err = navigator.onLine ? "Sync failed: " + (e && (e.code || e.message)) + ". Your data is still saved on this phone." : "";
    }
    busy = false; paint();
    if (again) { again = false; sync(); }
  }

  window.GAsync = {
    changed() { meta.dirty = true; keep(); clearTimeout(timer); timer = setTimeout(sync, 1500); paint(); },
    replaced() { meta.replace = true; keep(); },
    paint,
  };

  document.addEventListener("click", async (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const a = b.dataset.a;
    if (a === "csin") {
      err = "";
      try { await signInWithPopup(auth, provider); }
      catch (x) {
        if (x && (x.code === "auth/popup-blocked" || x.code === "auth/operation-not-supported-in-this-environment")) await signInWithRedirect(auth, provider);
        else if (!(x && x.code === "auth/popup-closed-by-user" || x && x.code === "auth/cancelled-popup-request")) { err = "Sign-in failed: " + (x && (x.code || x.message)); paint(); }
      }
    }
    if (a === "csout") { await signOut(auth); window.say && window.say("Signed out. Your data stays on this phone."); }
    if (a === "csync") sync();
  });
  window.addEventListener("online", () => { if (meta.dirty) sync(); else paint(); });
  window.addEventListener("offline", paint);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") sync(); });

  getRedirectResult(auth).catch((x) => { err = "Sign-in failed: " + (x && (x.code || x.message)); paint(); });
  onAuthStateChanged(auth, (u) => {
    ready = true;
    const changedUser = u && meta.uid && meta.uid !== u.uid;
    user = u;
    paint();
    if (u) {
      if (changedUser) meta.replace = false; // different account: merge this phone's data into it
      sync();
    }
  });
}
paint();
