/* 180-item mock exam UI: full exam or one part at a time, phone-first.
   Depends on window.CSE180 (data.js + gen.js). Builds its own markup. */
(function () {
  "use strict";
  var D = window.CSE180;
  if (!D || !D.buildExam) return;

  var SAVE_KEY = "cse180-progress", HIST_KEY = "cse180-history", REVIEW_KEY = "cse180-review";
  var FULL_SECONDS = 210 * 60, TARGET = 0.8, LETTERS = "ABCDE";
  var $ = function (id) { return document.getElementById(id); };
  var ex = null, tick = null, lastTick = 0, reviewFilter = "wrong";

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } }
  function fmtTime(s) {
    s = Math.max(0, Math.round(s));
    var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60;
    return (h ? h + ":" + (m < 10 ? "0" : "") : "") + m + ":" + (x < 10 ? "0" : "") + x;
  }
  function fmtMins(s) { var m = Math.round(s / 60); return m >= 60 ? Math.floor(m / 60) + "h" + (m % 60 ? " " + (m % 60) + "m" : "") : m + " min"; }
  function partSeconds(n) { return Math.round(n * FULL_SECONDS / 180 / 60) * 60; }
  function shuffleArr(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function partById(id) { for (var i = 0; i < D.PARTS.length; i++) if (D.PARTS[i].id === id) return D.PARTS[i]; return null; }

  /* ---------- screens ---------- */
  var appScreens = ["setup", "game", "results"];
  function showScreen(id) {
    appScreens.concat(["m180", "m180r", "m180v"]).forEach(function (s) { var el = $(s); if (el) el.classList.add("hidden"); });
    $(id).classList.remove("hidden");
    window.scrollTo(0, 0);
  }
  function backToPanel() {
    stopClock();
    closeSheet();
    showScreen("setup");
    var tab = $("mockExamTab"); if (tab) tab.click();
    renderStart();
  }

  /* ---------- review list (saved across exams) ---------- */
  function qKey(q) {
    var t = q.stem + "\u0001" + q.opts[q.ans], h = 0;
    for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
    return "r" + (h >>> 0).toString(36) + t.length;
  }
  function reviewList() { return load(REVIEW_KEY, []); }
  function inReview(key) { return reviewList().some(function (r) { return r.k === key; }); }
  function cloud() { return D.cloud || { available: false, onAdd: function () {}, onRemove: function () {}, onClear: function () {} }; }
  function addReview(q, ctxHtml, mine) {
    var list = reviewList(), k = qKey(q);
    if (list.some(function (r) { return r.k === k; })) return false;
    var item = { k: k, at: Date.now(), mine: mine == null ? null : mine, ctx: ctxHtml || null,
      q: { topic: q.topic, stem: q.stem, opts: q.opts, ans: q.ans, expl: q.expl, dir: q.dir || "", part: q.part, partName: q.partName } };
    list.unshift(item);
    store(REVIEW_KEY, list.slice(0, 500));
    cloud().onAdd(item);
    return true;
  }
  function removeReview(k) { store(REVIEW_KEY, reviewList().filter(function (r) { return r.k !== k; })); cloud().onRemove(k); }
  function clearReview() { store(REVIEW_KEY, []); cloud().onClear(); }

  /* ---------- Google account box ---------- */
  function accountHTML() {
    var c = cloud();
    if (!c.available) return "";
    var h = '<div class="m180-acct">';
    if (!c.ready) h += '<p class="m180-acct-t">Connecting…</p>';
    else if (!c.user) {
      h += '<p class="m180-acct-t">Sign in to save your Review List online and open it on any phone or computer.</p>' +
        (c.homeApp ? '<div class="m180-acct-note"><b>Using the iPhone Home Screen app?</b> Google sign-in may not open here, so <b>sign in with email below</b>.' +
          ' Already saved your list with Google before? Type that same Gmail address, tap <b>Forgot password?</b>, and set a password from the email you get. Then sign in here with that email and password to see the same Review List.</div>' : "") +
        (c.inApp ? '<p class="m180-acct-err" style="margin:0 0 10px !important">You opened this inside an app (like Messenger or Facebook). Google sign-in won\'t work here: tap ⋮ or ⋯ and choose <b>Open in Chrome</b> / <b>Open in browser</b>, or sign in with email below.</p>' : "") +
        '<button class="m180-gbtn" type="button" id="m180SignIn"' + (c.status === "signing-in" ? " disabled" : "") + '>' +
        '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>' +
        "<span>" + (c.status === "signing-in" ? "Signing in…" : "Sign in with Google") + "</span></button>" +
        '<div class="m180-or"><span>or use email</span></div>' +
        '<form class="m180-eform" id="m180EForm" novalidate>' +
          '<label>Email<input type="email" id="m180Email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" value="' + esc(acct.email) + '"></label>' +
          '<label>Password<span class="m180-pw"><input type="password" id="m180Pw" autocomplete="current-password" minlength="6">' +
            '<button type="button" id="m180PwShow" aria-label="Show password">Show</button></span></label>' +
          '<div class="btn-row"><button class="btn" type="submit" id="m180ESignIn"' + (c.status ? " disabled" : "") + ">Sign in</button>" +
          '<button class="btn alt" type="button" id="m180ESignUp"' + (c.status ? " disabled" : "") + ">Create account</button></div>" +
          '<button class="m180-forgot" type="button" id="m180Forgot"' + (c.status ? " disabled" : "") + ">" + (c.status === "sending" ? "Sending…" : "Forgot password?") + "</button>" +
        "</form>";
    } else {
      var st = c.status === "syncing" ? "Syncing…" : c.status === "error" ? "Not synced" : "Review List saved online ✓";
      h += '<div class="m180-acct-row">' + (c.user.photo ? '<img src="' + esc(c.user.photo) + '" alt="" referrerpolicy="no-referrer">' : '<span class="m180-avatar">' + esc(c.user.name.charAt(0).toUpperCase()) + "</span>") +
        '<div class="m180-acct-who"><b>' + esc(c.user.name) + '</b><span class="' + (c.status === "error" ? "bad" : "") + '">' + st + "</span></div>" +
        '<button class="m180-linkbtn" type="button" id="m180SignOut">Sign out</button></div>';
    }
    if (c.error) h += '<p class="m180-acct-err" role="alert">' + esc(c.error) + "</p>";
    if (c.info) h += '<p class="m180-acct-info" role="status">' + esc(c.info) + "</p>";
    return h + "</div>";
  }
  var acct = { email: "" };
  function bindAccount() {
    if ($("m180SignIn")) $("m180SignIn").onclick = function () { cloud().signIn(); };
    if ($("m180EForm")) {
      var em = $("m180Email"), pw = $("m180Pw");
      em.oninput = function () { acct.email = em.value; };
      $("m180PwShow").onclick = function () {
        var show = pw.type === "password"; pw.type = show ? "text" : "password";
        this.textContent = show ? "Hide" : "Show"; this.setAttribute("aria-label", show ? "Hide password" : "Show password");
      };
      $("m180EForm").onsubmit = function (e) { e.preventDefault(); acct.email = em.value; cloud().signInEmail(em.value, pw.value).catch(function () {}); };
      $("m180ESignUp").onclick = function () { acct.email = em.value; cloud().signUpEmail(em.value, pw.value).catch(function () {}); };
      $("m180Forgot").onclick = function () { acct.email = em.value; cloud().resetPassword(em.value).catch(function () {}); };
    }
    if ($("m180SignOut")) $("m180SignOut").onclick = function () {
      dialog("Sign out? Your Review List stays saved in your account and comes back when you sign in again.", "Sign out", function () { cloud().signOut(); });
    };
  }
  function saveExamQ(i) { var q = ex.qs[i]; return addReview(q, q.ctx ? ex.ctx[q.ctx] : null, ex.answers[i]); }

  /* ---------- start panel (inside the Mock Exam tab) ---------- */
  function buildStart() {
    var panel = $("mockExamPanel");
    if (!panel) return;
    var box = document.createElement("div");
    box.className = "detail m180-start";
    box.id = "m180Start";
    panel.insertBefore(box, panel.firstChild);
  }
  function renderStart() {
    var box = $("m180Start"); if (!box) return;
    var saved = load(SAVE_KEY, null), hist = load(HIST_KEY, []);
    var h = "<h2>180-Item Mock Exam</h2>" +
      "<p>Answer on your phone, one question at a time. Every time you start, a <b>new set of questions</b> is generated.</p>" +
      '<ul class="m180-meta"><li>180 items</li><li>3h 30m</li><li>Target 80%</li><li>Pro + Subpro</li></ul>';
    if (saved && saved.qs) {
      var answered = saved.answers.filter(function (a) { return a != null; }).length;
      h += '<div class="m180-resume"><p><b>Exam in progress:</b> ' + esc(saved.label) + "<br>" + answered + " of " + saved.qs.length +
        " answered · " + fmtTime(saved.remaining) + " left</p>" +
        '<div class="btn-row"><button class="btn" id="m180Resume" type="button">Resume</button>' +
        '<button class="btn alt" id="m180Discard" type="button">Discard</button></div></div>';
    }
    var rl = reviewList().length;
    h += accountHTML() + '<button class="btn" id="m180Full" type="button">Start Full Exam (180 items)</button>' +
      '<button class="btn alt m180-revbtn" id="m180RevOpen" type="button">⚑ My Review List (' + rl + ")</button>" +
      '<h3 class="m180-sub">Per-part exam</h3><p class="best" style="text-align:left;margin:0">Take one part as its own timed exam.</p>' +
      '<div class="m180-parts">' + D.PARTS.map(function (p) {
        return '<button class="m180-part" type="button" data-part="' + p.id + '"><span class="pid">' + p.id + '</span><span class="pn">' + esc(p.name) +
          '</span><span class="pm"><b>' + p.n + " items</b>" + fmtMins(partSeconds(p.n)) + "</span></button>";
      }).join("") + "</div>";
    if (hist.length) {
      h += '<h3 class="m180-sub">Recent attempts</h3><ul class="m180-hist">' + hist.slice(0, 6).map(function (a) {
        var pc = Math.round(a.score / a.n * 100);
        return "<li><span>" + esc(a.label) + "<br><small>" + esc(new Date(a.at).toLocaleDateString()) + "</small></span><span class=\"" + (pc >= 80 ? "ok" : "no") + "\">" +
          a.score + "/" + a.n + " · " + pc + "%</span></li>";
      }).join("") + "</ul>";
    }
    h += '<p class="best">Unofficial practice exam. Not affiliated with the Civil Service Commission.</p>';
    box.innerHTML = h;

    $("m180Full").onclick = function () { confirmNew(null); };
    $("m180RevOpen").onclick = openReviewList;
    bindAccount();
    Array.prototype.forEach.call(box.querySelectorAll(".m180-part"), function (b) {
      b.onclick = function () { confirmNew([b.getAttribute("data-part")]); };
    });
    if ($("m180Resume")) {
      $("m180Resume").onclick = function () { resume(load(SAVE_KEY, null)); };
      $("m180Discard").onclick = function () {
        dialog("Discard the exam in progress? Your answers will be lost.", "Discard", function () { localStorage.removeItem(SAVE_KEY); renderStart(); });
      };
    }
  }
  function confirmNew(parts) {
    if (load(SAVE_KEY, null)) dialog("You have an exam in progress. Starting a new one will discard it.", "Start new", function () { startExam(parts); });
    else startExam(parts);
  }

  /* ---------- exam state ---------- */
  function startExam(parts) {
    var qs, isRev = parts && parts[0] === "REVIEW";
    if (isRev) {
      var list = reviewList();
      if (!list.length) { renderStart(); return; }
      qs = shuffleArr(list.map(function (r, i) {
        var q = JSON.parse(JSON.stringify(r.q));
        if (r.ctx) q.ctx = { id: "rv" + i, html: r.ctx };
        return q;
      }));
      // keep questions of the same part together, in part order
      var ord = D.PARTS.map(function (p) { return p.id; });
      qs.sort(function (a, b) { return ord.indexOf(a.part) - ord.indexOf(b.part); });
    } else {
      try { qs = D.buildExam(parts); } catch (e) { alert("Sorry, the exam could not be generated. Please try again."); return; }
    }
    var p = !isRev && parts && partById(parts[0]);
    // Keep each shared figure/passage once; questions point to it by id.
    var ctx = {};
    qs.forEach(function (q) { if (q.ctx) { ctx[q.ctx.id] = q.ctx.html; q.ctx = q.ctx.id; } });
    ex = {
      label: isRev ? "Review List Practice (" + qs.length + " items)" : p ? "Part " + p.id + ": " + p.name : "Full Mock Exam (180 items)",
      parts: parts, qs: qs, ctx: ctx,
      answers: qs.map(function () { return null; }), flags: qs.map(function () { return false; }),
      cur: 0, total: isRev ? Math.max(60, partSeconds(qs.length)) : p ? partSeconds(qs.length) : FULL_SECONDS, started: Date.now()
    };
    ex.remaining = ex.total;
    save();
    openExam();
  }
  function resume(saved) { if (!saved || !saved.qs) { renderStart(); return; } ex = saved; openExam(); }
  function save() { if (ex) store(SAVE_KEY, ex); }

  /* ---------- exam screen ---------- */
  function buildExamScreen() {
    var main = document.querySelector("main.wrap") || document.body;
    var sec = document.createElement("section");
    sec.id = "m180"; sec.className = "hidden";
    sec.innerHTML =
      '<div class="m180-top">' +
        '<button class="icon-btn" id="m180Exit" type="button" aria-label="Save and exit" title="Save and exit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '<div class="mid"><div class="pt" id="m180Part"></div><div class="cnt" id="m180Count"></div></div>' +
        '<div class="m180-clock" id="m180Clock" role="timer" aria-label="Time left"></div>' +
        '<button class="icon-btn" id="m180Grid" type="button" aria-label="All questions" title="All questions"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/></svg></button>' +
      "</div>" +
      '<div class="m180-bar"><i id="m180Bar"></i></div>' +
      '<p class="m180-dir" id="m180Dir"></p>' +
      '<div class="m180-ctx" id="m180Ctx"></div>' +
      '<div class="m180-qcard"><div class="m180-qnum"><span id="m180Num"></span><span id="m180FlagNote" class="flagged"></span></div><div class="m180-stem" id="m180Stem"></div></div>' +
      '<div class="m180-opts" id="m180Opts" role="group" aria-label="Choices"></div>' +
      '<div class="m180-nav"><div class="in">' +
        '<button class="btn alt" id="m180Prev" type="button">‹ Prev</button>' +
        '<button class="m180-flag" id="m180Flag" type="button" aria-pressed="false">⚑ Flag</button>' +
        '<button class="btn" id="m180Next" type="button">Next ›</button>' +
      "</div></div>";
    main.appendChild(sec);

    var res = document.createElement("section");
    res.id = "m180r"; res.className = "hidden";
    main.appendChild(res);
    var rv = document.createElement("section");
    rv.id = "m180v"; rv.className = "hidden";
    main.appendChild(rv);

    $("m180Exit").onclick = function () {
      save();
      dialog("Save and exit? The timer stops and you can resume this exam later from the Mock Exam tab.", "Save & exit", backToPanel);
    };
    $("m180Grid").onclick = openNavigator;
    $("m180Prev").onclick = function () { go(ex.cur - 1); };
    $("m180Next").onclick = function () { if (ex.cur === ex.qs.length - 1) openNavigator(); else go(ex.cur + 1); };
    $("m180Flag").onclick = function () { ex.flags[ex.cur] = !ex.flags[ex.cur]; save(); renderQ(); };

    // Swipe left/right between questions.
    var sx = 0, sy = 0, st = 0;
    sec.addEventListener("touchstart", function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
    sec.addEventListener("touchend", function (e) {
      if (!ex || $("m180Sheet")) return;
      if (e.target.closest && e.target.closest(".m180-fig, .m180-stem table")) return;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Date.now() - st < 600 && Math.abs(dx) > 80 && Math.abs(dy) < 50) go(ex.cur + (dx < 0 ? 1 : -1));
    }, { passive: true });

    document.addEventListener("keydown", function (e) {
      if (!ex || sec.classList.contains("hidden") || $("m180Sheet") || e.ctrlKey || e.metaKey || e.altKey) return;
      var k = e.key.toUpperCase(), i = LETTERS.indexOf(k);
      if (i < 0 && k >= "1" && k <= "5") i = +k - 1;
      if (i >= 0 && k.length === 1) { choose(i); e.preventDefault(); }
      else if (e.key === "ArrowRight") go(ex.cur + 1);
      else if (e.key === "ArrowLeft") go(ex.cur - 1);
    });
    document.addEventListener("visibilitychange", function () {
      if (!ex || sec.classList.contains("hidden")) return;
      if (document.hidden) { pauseClock(); save(); } else startClock();
    });
    window.addEventListener("pagehide", function () { if (ex && !sec.classList.contains("hidden")) { pauseClock(); save(); } });
  }

  function openExam() {
    showScreen("m180");
    renderQ();
    startClock();
  }
  function go(i) {
    if (!ex || i < 0 || i >= ex.qs.length || i === ex.cur) return;
    var prevCtx = ex.qs[ex.cur].ctx;
    ex.cur = i; save(); renderQ();
    var q = ex.qs[i];
    // Same passage/figure: jump to the question card (below the sticky bar); else go to top.
    if (q.ctx && q.ctx === prevCtx) {
      var card = $("m180Stem").parentNode, bar = document.querySelector(".m180-top");
      window.scrollTo(0, card.getBoundingClientRect().top + window.pageYOffset - bar.offsetHeight - 12);
    } else window.scrollTo(0, 0);
  }
  function choose(i) {
    if (!ex) return;
    ex.answers[ex.cur] = ex.answers[ex.cur] === i ? null : i;
    save(); renderQ();
  }
  function renderQ() {
    var q = ex.qs[ex.cur], n = ex.qs.length, a = ex.answers[ex.cur];
    var answered = ex.answers.filter(function (x) { return x != null; }).length;
    $("m180Part").textContent = "Part " + q.part + " · " + q.partName;
    $("m180Count").textContent = answered + " / " + n + " answered";
    $("m180Bar").style.width = (answered / n * 100) + "%";
    $("m180Dir").innerHTML = q.dir ? q.dir : "";
    $("m180Dir").classList.toggle("hidden", !q.dir);
    var c = $("m180Ctx");
    if (c.getAttribute("data-id") !== String(q.ctx || "")) {
      c.innerHTML = q.ctx ? ex.ctx[q.ctx] : "";
      c.setAttribute("data-id", q.ctx || "");
    }
    c.classList.toggle("hidden", !q.ctx);
    $("m180Num").textContent = "Question " + (ex.cur + 1) + " of " + n;
    $("m180FlagNote").textContent = ex.flags[ex.cur] ? "⚑ Flagged" : "";
    $("m180Stem").innerHTML = q.stem;
    $("m180Opts").innerHTML = q.opts.map(function (o, i) {
      return '<button class="m180-opt" type="button" data-i="' + i + '" aria-pressed="' + (a === i) + '"><span class="L">' + LETTERS[i] + "</span><span>" + o + "</span></button>";
    }).join("");
    Array.prototype.forEach.call($("m180Opts").children, function (b) { b.onclick = function () { choose(+b.getAttribute("data-i")); }; });
    $("m180Prev").disabled = ex.cur === 0;
    $("m180Next").textContent = ex.cur === n - 1 ? "Finish" : "Next ›";
    $("m180Flag").setAttribute("aria-pressed", ex.flags[ex.cur] ? "true" : "false");
  }

  /* ---------- clock (counts only while the exam is on screen) ---------- */
  function startClock() {
    stopClock();
    lastTick = Date.now();
    drawClock();
    tick = setInterval(function () {
      var now = Date.now();
      ex.remaining -= (now - lastTick) / 1000; lastTick = now;
      drawClock();
      if (Math.floor(ex.remaining) % 10 === 0) save();
      if (ex.remaining <= 0) { ex.remaining = 0; stopClock(); timeUp(); }
    }, 500);
  }
  function pauseClock() { if (tick) { ex.remaining -= (Date.now() - lastTick) / 1000; stopClock(); } }
  function stopClock() { if (tick) clearInterval(tick); tick = null; }
  function drawClock() {
    var el = $("m180Clock");
    el.textContent = fmtTime(ex.remaining);
    el.classList.toggle("low", ex.remaining <= Math.min(600, ex.total * 0.1));
  }
  function timeUp() {
    save();
    closeSheet();
    dialog("Time is up! Your exam will now be scored.", "See results", finish, true);
  }

  /* ---------- navigator sheet ---------- */
  function sheet(html, extraClass) {
    closeSheet();
    var s = document.createElement("div");
    s.id = "m180Sheet"; s.className = "m180-sheet" + (extraClass ? " " + extraClass : "");
    s.innerHTML = '<div class="panel" role="dialog" aria-modal="true">' + html + "</div>";
    s.addEventListener("click", function (e) { if (e.target === s && !s.hasAttribute("data-locked")) closeSheet(); });
    document.body.appendChild(s);
    document.body.style.overflow = "hidden";
    return s;
  }
  function closeSheet() { var s = $("m180Sheet"); if (s) s.remove(); document.body.style.overflow = ""; }
  function dialog(msg, okText, onOk, locked) {
    var s = sheet("<p>" + msg + '</p><div class="btn-row">' + (locked ? "" : '<button class="btn alt" type="button" id="m180No">Cancel</button>') +
      '<button class="btn" type="button" id="m180Yes"' + (locked ? ' style="grid-column:1 / -1"' : "") + ">" + okText + "</button></div>", "m180-dialog");
    if (locked) s.setAttribute("data-locked", "1");
    if ($("m180No")) $("m180No").onclick = closeSheet;
    $("m180Yes").onclick = function () { closeSheet(); onOk(); };
    $("m180Yes").focus();
  }
  function gridHTML(cls, onlyIdx) {
    var h = "", lastPart = null;
    ex.qs.forEach(function (q, i) {
      if (onlyIdx && onlyIdx.indexOf(i) < 0) return;
      if (q.part !== lastPart) {
        if (lastPart !== null) h += "</div>";
        h += '<div class="m180-ptitle">Part ' + q.part + " · " + esc(q.partName) + '</div><div class="m180-grid">';
        lastPart = q.part;
      }
      h += '<button type="button" data-q="' + i + '" class="' + cls(i) + '" aria-label="Question ' + (i + 1) + '">' + (i + 1) + "</button>";
    });
    return h + (lastPart !== null ? "</div>" : "");
  }
  function openNavigator() {
    var answered = ex.answers.filter(function (x) { return x != null; }).length, n = ex.qs.length;
    var flagged = ex.flags.filter(Boolean).length;
    var s = sheet('<div class="hd"><h2>All questions</h2><button class="icon-btn" type="button" id="m180Close" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<p class="m180-legend"><span><i class="a"></i>Answered (' + answered + ")</span><span><i></i>Blank (" + (n - answered) + ")</span><span><i class=\"f\"></i>Flagged (" + flagged + ")</span></p>" +
      gridHTML(function (i) { return (ex.answers[i] != null ? "a" : "") + (ex.flags[i] ? " f" : "") + (i === ex.cur ? " cur" : ""); }) +
      '<button class="btn" type="button" id="m180Submit">Submit exam</button>');
    $("m180Close").onclick = closeSheet;
    Array.prototype.forEach.call(s.querySelectorAll("[data-q]"), function (b) {
      b.onclick = function () { closeSheet(); go(+b.getAttribute("data-q")); };
    });
    $("m180Submit").onclick = function () {
      var blank = n - answered;
      dialog((blank ? "You still have <b>" + blank + " unanswered</b> question" + (blank > 1 ? "s" : "") + ". " : "All questions answered. ") +
        (flagged ? "Your " + flagged + " flagged question" + (flagged > 1 ? "s" : "") + " will be saved to your Review List. " : "") + "Submit and see your score?", "Submit", finish);
    };
    var cur = s.querySelector(".cur"); if (cur) cur.scrollIntoView({ block: "center" });
  }

  /* ---------- results ---------- */
  function finish() {
    pauseClock(); stopClock();
    var n = ex.qs.length, score = 0, byPart = {}, order = [];
    ex.qs.forEach(function (q, i) {
      if (!byPart[q.part]) { byPart[q.part] = { id: q.part, name: q.partName, n: 0, c: 0 }; order.push(q.part); }
      byPart[q.part].n++;
      if (ex.answers[i] === q.ans) { score++; byPart[q.part].c++; }
    });
    ex.score = score; ex.used = ex.total - ex.remaining; ex.done = true;
    var hist = load(HIST_KEY, []);
    ex.savedFlags = 0;
    ex.flags.forEach(function (f, i) { if (f && saveExamQ(i)) ex.savedFlags++; });
    hist.unshift({ label: ex.parts ? (ex.parts[0] === "REVIEW" ? "Review list" : "Part " + ex.parts[0]) : "Full exam (180)", score: score, n: n, at: Date.now() });
    store(HIST_KEY, hist.slice(0, 20));
    localStorage.removeItem(SAVE_KEY);
    reviewFilter = score === n ? "all" : "wrong";
    renderResults(order.map(function (k) { return byPart[k]; }));
    showScreen("m180r");
  }
  function renderResults(parts) {
    var n = ex.qs.length, pc = ex.score / n, pass = pc >= TARGET;
    var need = Math.ceil(n * TARGET);
    var h = '<h1 style="font-size:24px">' + esc(ex.label) + "</h1>" +
      '<div class="m180-score"><div class="big">' + ex.score + " / " + n + '</div><div class="pc">' + (Math.round(pc * 1000) / 10) + "%</div>" +
      '<p class="verdict ' + (pass ? "ok" : "no") + '">' + (pass ? "Target reached! You scored at least 80%." : "Below the 80% target. You needed " + need + " correct. Keep practicing!") + "</p>" +
      '<p class="small">Time used: ' + fmtTime(ex.used) + " of " + fmtTime(ex.total) + "</p></div>";
    if (parts.length > 1) {
      h += '<h2>Score by part</h2><table class="m180-ptable"><tbody>' + parts.map(function (p) {
        var r = p.c / p.n;
        return "<tr><td><b>Part " + p.id + "</b> · " + esc(p.name) + '<div class="meter"><i class="' + (r < TARGET ? "lo" : "") + '" style="width:' + (r * 100) + '%"></i></div></td><td class="n">' + p.c + "/" + p.n + "<br>" + Math.round(r * 100) + "%</td></tr>";
      }).join("") + "</tbody></table>";
    }
    var wrong = 0, flagged = 0;
    ex.qs.forEach(function (q, i) { if (ex.answers[i] !== q.ans) wrong++; if (ex.flags[i]) flagged++; });
    var isRev = ex.parts && ex.parts[0] === "REVIEW";
    if (ex.savedFlags) h += '<p class="m180-saved">⚑ ' + ex.savedFlags + " flagged question" + (ex.savedFlags > 1 ? "s were" : " was") + " saved to your Review List.</p>";
    h += "<h2>Review answers</h2>" +
      '<p class="m180-hint">Tap <b>⚑ Save to review</b> on any question to keep it in your Review List.</p>' +
      (isRev ? '<button class="btn alt m180-more" type="button" id="m180DropRight">Remove the ' + (n - wrong) + " I got right from Review List</button>"
             : (wrong ? '<button class="btn alt m180-more" type="button" id="m180SaveWrong">⚑ Save all ' + wrong + " wrong/blank to Review List</button>" : "")) +
      '<div class="m180-filters" id="m180Filters">' +
        '<button type="button" data-f="wrong">Wrong/blank (' + wrong + ")</button>" +
        '<button type="button" data-f="flag">Flagged (' + flagged + ")</button>" +
        '<button type="button" data-f="all">All (' + n + ")</button></div>" +
      '<ol class="m180-review" id="m180Review"></ol><div id="m180More"></div>' +
      '<div class="btn-row"><button class="btn" type="button" id="m180Again">New exam</button><button class="btn alt" type="button" id="m180Back">Back</button></div>';
    $("m180r").innerHTML = h;
    Array.prototype.forEach.call($("m180Filters").children, function (b) {
      b.onclick = function () { reviewFilter = b.getAttribute("data-f"); renderReview(); };
    });
    $("m180Again").onclick = function () { startExam(ex.parts); };
    if ($("m180SaveWrong")) $("m180SaveWrong").onclick = function () {
      var c = 0; ex.qs.forEach(function (q, i) { if (ex.answers[i] !== q.ans && saveExamQ(i)) c++; });
      this.textContent = "✓ Saved " + c + " new question" + (c === 1 ? "" : "s") + " to Review List"; this.disabled = true; renderReview();
    };
    if ($("m180DropRight")) $("m180DropRight").onclick = function () {
      ex.qs.forEach(function (q, i) { if (ex.answers[i] === q.ans) removeReview(qKey(q)); });
      this.textContent = "✓ Removed. " + reviewList().length + " left in Review List"; this.disabled = true; renderReview();
    };
    $("m180Back").onclick = function () { ex = null; backToPanel(); };
    renderReview();
  }
  function renderReview(limit) {
    limit = limit || 30;
    Array.prototype.forEach.call($("m180Filters").children, function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-f") === reviewFilter ? "true" : "false"); });
    var idx = [];
    ex.qs.forEach(function (q, i) {
      if (reviewFilter === "all" || (reviewFilter === "wrong" && ex.answers[i] !== q.ans) || (reviewFilter === "flag" && ex.flags[i])) idx.push(i);
    });
    var shownCtx = {};
    $("m180Review").innerHTML = idx.length ? idx.slice(0, limit).map(function (i) {
      var q = ex.qs[i], a = ex.answers[i], ok = a === q.ans;
      var ctx = "";
      if (q.ctx && !shownCtx[q.ctx]) { shownCtx[q.ctx] = 1; ctx = "<details><summary>Show passage / figure</summary>" + ex.ctx[q.ctx] + "</details>"; }
      return '<li class="' + (ok ? "" : a == null ? "s" : "w") + '"><p class="h">#' + (i + 1) + " · Part " + q.part + " · " + esc(q.topic) + (ex.flags[i] ? " · ⚑" : "") + "</p>" + ctx +
        '<div class="st">' + q.stem + "</div>" +
        '<p class="ans you ' + (ok ? "" : "no") + '">Your answer: <b>' + (a == null ? "(blank)" : LETTERS[a] + ") " + q.opts[a]) + "</b>" + (ok ? " ✓" : "") + "</p>" +
        (ok ? "" : '<p class="ans">Correct: <b>' + LETTERS[q.ans] + ") " + q.opts[q.ans] + "</b></p>") +
        (q.expl ? '<p class="ex">' + q.expl + "</p>" : "") + revToggle(qKey(q), i) + "</li>";
    }).join("") : '<li class="s">Nothing to show here.</li>';
    bindToggles($("m180Review"), function (b) { saveExamQ(+b.getAttribute("data-i")); });
    $("m180More").innerHTML = idx.length > limit ? '<button class="btn alt m180-more" type="button" id="m180MoreBtn">Show more (' + (idx.length - limit) + " left)</button>" : "";
    if ($("m180MoreBtn")) $("m180MoreBtn").onclick = function () { renderReview(limit + 30); };
  }

  function revToggle(k, i) {
    var on = inReview(k);
    return '<button type="button" class="m180-rtog" data-k="' + k + '" data-i="' + i + '" aria-pressed="' + on + '">' + (on ? "⚑ Saved to review" : "⚑ Save to review") + "</button>";
  }
  function bindToggles(root, onAdd) {
    Array.prototype.forEach.call(root.querySelectorAll(".m180-rtog"), function (b) {
      b.onclick = function () {
        var k = b.getAttribute("data-k");
        if (inReview(k)) removeReview(k); else onAdd(b);
        var on = inReview(k);
        b.setAttribute("aria-pressed", on); b.textContent = on ? "⚑ Saved to review" : "⚑ Save to review";
      };
    });
  }

  /* ---------- review list screen ---------- */
  function openReviewList() {
    stopClock();
    var sec = $("m180v");
    var list = reviewList(), n = list.length;
    var counts = {};
    list.forEach(function (r) { counts[r.q.part] = (counts[r.q.part] || 0) + 1; });
    var h = '<h1 style="font-size:26px">⚑ My Review List</h1>' +
      '<p class="sub" style="margin-bottom:14px">Questions you flagged or saved. Study the answers, then practice them again.</p>';
    if (!n) {
      h += '<div class="detail"><p style="margin:0">Your review list is empty.</p><p class="m180-hint" style="margin:8px 0 0">During an exam, tap <b>⚑ Flag</b> on a question; flagged questions are saved here when you submit. On the results screen you can also tap <b>⚑ Save to review</b> or save all wrong answers.</p></div>';
    } else {
      h += '<p class="m180-legend">' + D.PARTS.filter(function (p) { return counts[p.id]; }).map(function (p) { return "<span>Part " + p.id + ": <b>" + counts[p.id] + "</b></span>"; }).join("") + "</p>" +
        '<button class="btn" type="button" id="m180RevPractice">Practice these ' + n + " question" + (n > 1 ? "s" : "") + " (" + fmtMins(Math.max(60, partSeconds(n))) + ")</button>" +
        '<ol class="m180-review" style="margin-top:14px">' + list.map(function (r) {
          var q = r.q;
          return '<li class="' + (r.mine === q.ans ? "" : r.mine == null ? "s" : "w") + '"><p class="h">Part ' + q.part + " · " + esc(q.topic) + " · saved " + esc(new Date(r.at).toLocaleDateString()) + "</p>" +
            (r.ctx ? "<details><summary>Show passage / figure</summary>" + r.ctx + "</details>" : "") +
            '<div class="st">' + q.stem + "</div>" +
            (r.mine != null && r.mine !== q.ans ? '<p class="ans you no">You answered: <b>' + LETTERS[r.mine] + ") " + q.opts[r.mine] + "</b></p>" : "") +
            '<p class="ans">Correct: <b>' + LETTERS[q.ans] + ") " + q.opts[q.ans] + "</b></p>" +
            (q.expl ? '<p class="ex">' + q.expl + "</p>" : "") +
            '<button type="button" class="m180-rtog" data-k="' + r.k + '" aria-pressed="true">✕ Remove</button></li>';
        }).join("") + "</ol>" +
        '<button class="btn alt m180-more" type="button" id="m180RevClear">Clear review list</button>';
    }
    h += '<button class="btn alt" type="button" id="m180RevBack">Back</button>';
    sec.innerHTML = h;
    showScreen("m180v");
    $("m180RevBack").onclick = backToPanel;
    if ($("m180RevPractice")) $("m180RevPractice").onclick = function () { confirmNew(["REVIEW"]); };
    if ($("m180RevClear")) $("m180RevClear").onclick = function () {
      dialog("Remove all " + n + " questions from your review list?", "Clear", function () { clearReview(); openReviewList(); });
    };
    Array.prototype.forEach.call(sec.querySelectorAll(".m180-rtog"), function (b) {
      b.onclick = function () {
        removeReview(b.getAttribute("data-k"));
        var li = b.closest("li"); li.parentNode.removeChild(li);
        if (!reviewList().length) openReviewList();
        else $("m180RevPractice").textContent = "Practice these " + reviewList().length + " question" + (reviewList().length > 1 ? "s" : "");
      };
    });
  }

  /* ---------- init ---------- */
  function init() {
    buildStart();
    buildExamScreen();
    renderStart();
    var tab = $("mockExamTab");
    if (tab) tab.addEventListener("click", renderStart);
    // Re-draw when sign-in state or sync status changes.
    D.onCloudChange = function () {
      if (!$("setup").classList.contains("hidden")) renderStart();
      else if (!$("m180v").classList.contains("hidden")) openReviewList();
    };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
