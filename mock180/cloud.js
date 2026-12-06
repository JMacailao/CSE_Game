/* Google sign-in + cloud Review List (Firebase Auth + Firestore).
   Data: users/{uid}/review/{itemKey}, readable and writable only by that user.
   Active only when mock180/firebase-config.js sets window.CSE180_FIREBASE_CONFIG. */
(function () {
  "use strict";
  var D = window.CSE180 = window.CSE180 || {};
  var REVIEW_KEY = "cse180-review", OWNER_KEY = "cse180-review-owner";
  var SDK = "https://www.gstatic.com/firebasejs/10.12.5/";
  var cfg = window.CSE180_FIREBASE_CONFIG;

  // Browsers inside Facebook, Messenger, Instagram, etc. can't do Google sign-in.
  var inApp = /FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\/|MicroMessenger|TikTok|musical_ly|Snapchat|; wv\)/i.test(navigator.userAgent || "");
  // Opened from the iPhone/iPad Home Screen: Google's sign-in window often can't return here.
  var isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent || "") || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var homeApp = isIOS && (navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches));
  var cloud = D.cloud = {
    inApp: inApp, homeApp: homeApp,
    available: !!(cfg && cfg.apiKey),
    ready: false, user: null, status: "", error: "", info: "",
    signIn: function () {}, signOut: function () {},
    onAdd: function () {}, onRemove: function () {}, onClear: function () {}
  };
  if (!cloud.available) return;

  function notify() { if (typeof D.onCloudChange === "function") D.onCloudChange(); }
  function setStatus(s, err, info) { cloud.status = s; cloud.error = err || ""; cloud.info = info || ""; notify(); }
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
    if (c === "auth/popup-blocked") return "Your browser blocked the Google sign-in window. Allow pop-ups for this site and try again, or sign in with email below.";
    if (c === "auth/operation-not-supported-in-this-environment" || c === "auth/web-storage-unsupported" || /initial state/i.test((e && e.message) || ""))
      return "Google sign-in doesn't work in this browser. Open the site in Chrome or Safari, or sign in with email below.";
    if (c === "auth/unauthorized-domain") return "This website is not yet allowed to sign in. Add it under Firebase Authentication → Settings → Authorized domains.";
    if (c === "auth/operation-not-allowed") return "Google sign-in is not turned on in Firebase Authentication yet.";
    if (c === "auth/network-request-failed" || c === "unavailable") return "No internet connection. Your list is still saved on this phone.";
    if (c === "auth/invalid-email") return "That email address doesn't look right.";
    if (c === "auth/missing-password") return "Please enter your password.";
    if (c === "auth/invalid-credential" || c === "auth/wrong-password" || c === "auth/user-not-found" || c === "auth/invalid-login-credentials")
      return "Wrong email or password. If you don't have an account yet, tap Create account. If you forgot your password, tap Forgot password.";
    if (c === "auth/email-already-in-use") return "An account with this email already exists. Tap Sign in instead, or Forgot password.";
    if (c === "auth/weak-password") return "Password is too short. Use at least 6 characters.";
    if (c === "auth/too-many-requests") return "Too many tries. Please wait a few minutes, or reset your password.";
    if (c === "auth/account-exists-with-different-credential") return "This email is already used with another sign-in method. Try Sign in with Google.";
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
    // Popup only: redirect sign-in breaks on phones that block cross-site storage
    // ("missing initial state"), because the site and the sign-in page are on different domains.
    auth.signInWithPopup(provider).catch(function (e) {
      setStatus(cloud.user ? "synced" : "", friendly(e));
    });
  };
  // Email + password accounts
  function emailAction(fn, busy) {
    if (!auth) return Promise.reject();
    setStatus(busy);
    return fn().catch(function (e) { setStatus("", friendly(e)); throw e; });
  }
  cloud.signInEmail = function (email, pw) {
    return emailAction(function () { return auth.signInWithEmailAndPassword(email.trim(), pw); }, "signing-in");
  };
  cloud.signUpEmail = function (email, pw) {
    return emailAction(function () { return auth.createUserWithEmailAndPassword(email.trim(), pw); }, "signing-in");
  };
  cloud.resetPassword = function (email) {
    if (!email || !email.trim()) { setStatus("", "Type your email address first, then tap Forgot password."); return Promise.reject(); }
    return emailAction(function () { return auth.sendPasswordResetEmail(email.trim()); }, "sending")
      .then(function () { setStatus("", "", "If an account exists for " + email.trim() + ", a password reset link was sent. Check your inbox and spam folder."); });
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
      auth.onAuthStateChanged(function (u) {
        cloud.ready = true;
        cloud.user = u ? { uid: u.uid, name: u.displayName || u.email || "Google user", email: u.email || "", photo: u.photoURL || "" } : null;
        if (u) sync(); else setStatus("");
      });
    })
    .catch(function (e) { cloud.ready = true; setStatus("error", "Could not reach Firebase. " + (e.message || "")); });
})();
