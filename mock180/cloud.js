/* Google sign-in + cloud Review List (Firebase Auth + Firestore).
   Data: users/{uid}/review/{itemKey}, readable and writable only by that user.
   Active only when mock180/firebase-config.js sets window.CSE180_FIREBASE_CONFIG. */
(function () {
  "use strict";
  var D = window.CSE180 = window.CSE180 || {};
  var REVIEW_KEY = "cse180-review", OWNER_KEY = "cse180-review-owner";
  var SDK = "https://www.gstatic.com/firebasejs/10.12.5/";
  var cfg = window.CSE180_FIREBASE_CONFIG;

  var cloud = D.cloud = {
    available: !!(cfg && cfg.apiKey),
    ready: false, user: null, status: "", error: "",
    signIn: function () {}, signOut: function () {},
    onAdd: function () {}, onRemove: function () {}, onClear: function () {}
  };
  if (!cloud.available) return;

  function notify() { if (typeof D.onCloudChange === "function") D.onCloudChange(); }
  function setStatus(s, err) { cloud.status = s; cloud.error = err || ""; notify(); }
  function loadLocal() { try { return JSON.parse(localStorage.getItem(REVIEW_KEY)) || []; } catch (e) { return []; } }
  function saveLocal(list) { try { localStorage.setItem(REVIEW_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ } }
  function loadScript(src) {
    return new Promise(function (ok, bad) {
      var s = document.createElement("script"); s.src = src; s.onload = ok;
      s.onerror = function () { bad(new Error("Could not load " + src)); };
      document.head.appendChild(s);
    });
  }

  var auth, db;
  function col() { return db.collection("users").doc(cloud.user.uid).collection("review"); }
  function friendly(e) {
    var c = (e && e.code) || "";
    if (c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request") return "";
    if (c === "auth/unauthorized-domain") return "This website is not yet allowed to sign in. Add it under Firebase Authentication → Settings → Authorized domains.";
    if (c === "auth/operation-not-allowed") return "Google sign-in is not turned on in Firebase Authentication yet.";
    if (c === "auth/network-request-failed" || c === "unavailable") return "No internet connection. Your list is still saved on this phone.";
    if (c === "permission-denied") return "Firestore refused access. Check the security rules.";
    return (e && e.message) || "Something went wrong.";
  }

  // Merge this phone's list with the cloud list (union, newest first), then upload what the cloud lacks.
  function sync() {
    if (!cloud.user) return Promise.resolve();
    setStatus("syncing");
    return col().get().then(function (snap) {
      var remote = {}, list = loadLocal(), have = {};
      snap.forEach(function (d) { remote[d.id] = d.data(); });
      // A list left over from another account is not merged into this one.
      var owner = localStorage.getItem(OWNER_KEY);
      if (owner && owner !== cloud.user.uid) list = [];
      list.forEach(function (r) { have[r.k] = 1; });
      var uploads = list.filter(function (r) { return !remote[r.k]; });
      Object.keys(remote).forEach(function (k) { if (!have[k]) list.push(remote[k]); });
      list.sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
      saveLocal(list.slice(0, 500));
      localStorage.setItem(OWNER_KEY, cloud.user.uid);
      var batch = db.batch(), n = 0, chain = Promise.resolve();
      uploads.forEach(function (r) {
        batch.set(col().doc(r.k), r);
        if (++n === 400) { var b = batch; chain = chain.then(function () { return b.commit(); }); batch = db.batch(); n = 0; }
      });
      if (n) { var last = batch; chain = chain.then(function () { return last.commit(); }); }
      return chain;
    }).then(function () { setStatus("synced"); }, function (e) { setStatus("error", friendly(e)); });
  }

  function write(p) {
    if (!cloud.user) return;
    setStatus("syncing");
    p.then(function () { setStatus("synced"); }, function (e) { setStatus("error", friendly(e)); });
  }
  cloud.onAdd = function (item) { if (cloud.user) write(col().doc(item.k).set(item)); };
  cloud.onRemove = function (k) { if (cloud.user) write(col().doc(k).delete()); };
  cloud.onClear = function () {
    if (!cloud.user) return;
    write(col().get().then(function (snap) {
      var batch = db.batch(); snap.forEach(function (d) { batch.delete(d.ref); }); return batch.commit();
    }));
  };

  cloud.signIn = function () {
    if (!auth) return;
    var provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    setStatus("signing-in");
    auth.signInWithPopup(provider).catch(function (e) {
      if (e && (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment")) return auth.signInWithRedirect(provider);
      setStatus(cloud.user ? "synced" : "", friendly(e));
    });
  };
  cloud.signOut = function () {
    if (!auth) return;
    auth.signOut().then(function () {
      // The list belongs to the account; it stays in the cloud, not on this phone.
      saveLocal([]); localStorage.removeItem(OWNER_KEY);
    });
  };

  Promise.all([loadScript(SDK + "firebase-app-compat.js")])
    .then(function () { return Promise.all([loadScript(SDK + "firebase-auth-compat.js"), loadScript(SDK + "firebase-firestore-compat.js")]); })
    .then(function () {
      firebase.initializeApp(cfg);
      auth = firebase.auth();
      db = firebase.firestore();
      try { db.enablePersistence({ synchronizeTabs: true }).catch(function () {}); } catch (e) { /* optional */ }
      auth.getRedirectResult().catch(function (e) { setStatus("", friendly(e)); });
      auth.onAuthStateChanged(function (u) {
        cloud.ready = true;
        cloud.user = u ? { uid: u.uid, name: u.displayName || u.email || "Google user", email: u.email || "", photo: u.photoURL || "" } : null;
        if (u) sync(); else setStatus("");
      });
    })
    .catch(function (e) { cloud.ready = true; setStatus("error", "Could not reach Firebase. " + (e.message || "")); });
})();
