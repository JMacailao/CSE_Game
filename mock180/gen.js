/* Generators for the 180-item CSE mock exam. Every call produces a new exam:
   numbers, charts, names, codes and series are randomized; bank items are
   sampled (preferring items not seen in recent attempts) and choices shuffled. */
(function () {
  var D = window.CSE180;
  var KEEP_LAST = { "No error": 1, "Cannot be determined": 1 };

  /* ---------- utilities ---------- */
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[ri(0, a.length - 1)]; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = ri(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sample(a, n) { return shuffle(a.slice()).slice(0, n); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function round(x, p) { var m = Math.pow(10, p || 0); return Math.round(x * m) / m; }
  function com(n) {
    var neg = n < 0; n = Math.abs(n);
    var s = String(round(n, 2)), parts = s.split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (neg ? "−" : "") + parts.join(".");
  }
  function peso(n) { return "₱" + com(n); }
  function pct(n) { return com(round(n, 2)) + "%"; }
  function sgn(n) { return n < 0 ? "− " + Math.abs(n) : "+ " + n; }
  function F(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d) || 1; return { n: n / g, d: d / g }; }
  function fadd(a, b) { return F(a.n * b.d + b.n * a.d, a.d * b.d); }
  function fsub(a, b) { return F(a.n * b.d - b.n * a.d, a.d * b.d); }
  function fmul(a, b) { return F(a.n * b.n, a.d * b.d); }
  function fdiv(a, b) { return F(a.n * b.d, a.d * b.n); }
  function fs(f) { // fraction string, mixed when improper
    if (f.d === 1) return com(f.n);
    var neg = f.n < 0, n = Math.abs(f.n);
    if (n > f.d) return (neg ? "−" : "") + Math.floor(n / f.d) + " " + (n % f.d) + "/" + f.d;
    return (neg ? "−" : "") + n + "/" + f.d;
  }
  function fv(f) { return f.n / f.d; }

  // Build a question object. correct + 4 wrongs; correct gets a random position.
  function tidy(t) { return String(t).replace(/(^|[\s(=\[])-(\d)/g, "$1\u2212$2").replace(/(^|[^\w.\u2212])1([xys])(?![a-z])/g, "$1$2").replace(/\u22121([xys])(?![a-z])/g, "\u2212$1"); }
  function mk(topic, stem, correct, wrongs, expl, extra) {
    correct = typeof correct === "number" ? com(correct) : tidy(correct);
    stem = tidy(stem); expl = tidy(expl || "");
    wrongs = wrongs.map(function (x) { return typeof x === "number" ? com(x) : tidy(x); });
    var seen = {}, w = [];
    seen[correct] = 1;
    wrongs.forEach(function (x) { x = String(x); if (!seen[x]) { seen[x] = 1; w.push(x); } });
    if (w.length < 4) throw new Error("not enough distinct choices: " + stem);
    w = w.slice(0, 4);
    var keep = w.filter(function (x) { return KEEP_LAST[x]; });
    var free = shuffle(w.filter(function (x) { return !KEEP_LAST[x]; }));
    var opts;
    if (KEEP_LAST[correct]) { opts = free.concat([correct]); }
    else {
      var slots = 5 - keep.length, pos = ri(0, slots - 1);
      free.splice(pos, 0, correct);
      opts = free.concat(keep);
    }
    var q = { topic: topic, stem: stem, opts: opts, ans: opts.indexOf(correct), expl: expl || "" };
    if (extra) for (var k in extra) q[k] = extra[k];
    return q;
  }
  function fixedQ(topic, stem, opts, ans, expl, extra) {
    var q = { topic: topic, stem: stem, opts: opts, ans: ans, expl: expl };
    if (extra) for (var k in extra) q[k] = extra[k];
    return q;
  }
  // numeric distractors: candidate wrong values first, then neighbours
  function numW(ans, cands, step, fmt, allowNeg) {
    fmt = fmt || com; step = step || 1;
    var out = [], seen = {}; seen[fmt(ans)] = 1;
    function add(v) {
      if (v === undefined || v === null || !isFinite(v)) return;
      if (!allowNeg && v <= 0 && ans > 0) return;
      var s = fmt(v);
      if (seen[s]) return;
      seen[s] = 1; out.push(s);
    }
    (cands || []).forEach(add);
    var k = 1, guard = 0;
    while (out.length < 4 && guard++ < 200) {
      add(ans + k * step); if (out.length >= 4) break;
      add(ans - k * step); k++;
    }
    return shuffle(out.slice(0, 4));
  }

  /* ---------- recently-seen tracking for bank items ---------- */
  var SEEN_KEY = "cse180-seen";
  var seenStore = {};
  try { seenStore = JSON.parse(localStorage.getItem(SEEN_KEY)) || {}; } catch (e) { seenStore = {}; }
  var usedNow = {};
  // draw n items from bank, preferring ones not used in recent attempts
  function draw(name, bank, n) {
    var idx = bank.map(function (_, i) { return i; });
    var recent = seenStore[name] || [];
    var fresh = shuffle(idx.filter(function (i) { return recent.indexOf(i) < 0; }));
    var old = shuffle(idx.filter(function (i) { return recent.indexOf(i) >= 0; }));
    var chosen = fresh.concat(old).slice(0, n);
    usedNow[name] = (usedNow[name] || []).concat(chosen);
    return chosen.map(function (i) { return bank[i]; });
  }
  function commitSeen() {
    Object.keys(usedNow).forEach(function (name) {
      var prev = seenStore[name] || [];
      var merged = usedNow[name].concat(prev.filter(function (i) { return usedNow[name].indexOf(i) < 0; }));
      // remember roughly the last two attempts' worth of items
      seenStore[name] = merged.slice(0, Math.max(usedNow[name].length * 2, 1));
    });
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(seenStore)); } catch (e) {}
    usedNow = {};
  }
  function bankQ(topic, it) {
    if (Array.isArray(it)) return mk(topic, it[0], it[1], it[2], it[3]);
    return mk(topic, it.stem, it.a, it.w, it.e);
  }

  /* ======================================================================
     SVG CHARTS (colors follow the app theme via CSS variables)
     ====================================================================== */
  var INK = "var(--ink)", SOFT = "var(--ink-soft)", LINE = "var(--line)";
  function svgOpen(w, h) { return '<svg class="m180-chart" viewBox="0 0 ' + w + " " + h + '" role="img" xmlns="http://www.w3.org/2000/svg" font-family="inherit">'; }
  function axisTicks(max) {
    var step = [100, 200, 250, 500, 1000, 2000, 2500, 5000][0];
    var steps = [50, 100, 200, 250, 500, 1000, 2000, 2500, 5000];
    for (var i = 0; i < steps.length; i++) { if (max / steps[i] <= 7) { step = steps[i]; break; } }
    var top = Math.ceil(max / step) * step;
    return { step: step, top: top };
  }
  function barChart(cats, series, names) {
    var W = 360, H = 230, L = 44, Rr = 8, T = 30, B = 26;
    var max = 0; series.forEach(function (s) { s.forEach(function (v) { max = Math.max(max, v); }); });
    var ax = axisTicks(max * 1.12), pw = W - L - Rr, ph = H - T - B;
    var s = svgOpen(W, H);
    for (var v = 0; v <= ax.top; v += ax.step) {
      var y = T + ph - v / ax.top * ph;
      s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + y + '" y2="' + y + '" style="stroke:' + LINE + '" stroke-width="1"/>';
      s += '<text x="' + (L - 4) + '" y="' + (y + 3.5) + '" font-size="9.5" text-anchor="end" style="fill:' + SOFT + '">' + com(v) + "</text>";
    }
    var gw = pw / cats.length, bw = gw * 0.34, fills = ["var(--c8)", "var(--c1)"];
    cats.forEach(function (c, i) {
      series.forEach(function (ser, k) {
        var x = L + i * gw + gw * 0.15 + k * bw, h = ser[i] / ax.top * ph, y = T + ph - h;
        s += '<rect x="' + x + '" y="' + y + '" width="' + (bw - 1) + '" height="' + h + '" style="fill:' + fills[k] + '"/>';
        s += '<text x="' + (x + bw / 2) + '" y="' + (y - 3) + '" font-size="8.2" text-anchor="middle" style="fill:' + INK + '">' + com(ser[i]) + "</text>";
      });
      s += '<text x="' + (L + i * gw + gw / 2) + '" y="' + (H - 9) + '" font-size="10.5" text-anchor="middle" style="fill:' + INK + '">' + c + "</text>";
    });
    names.forEach(function (n, k) {
      var x = L + k * 130;
      s += '<rect x="' + x + '" y="8" width="11" height="11" style="fill:' + fills[k] + '"/>';
      s += '<text x="' + (x + 15) + '" y="17.5" font-size="10.5" style="fill:' + INK + '">' + n + "</text>";
    });
    return s + "</svg>";
  }
  function lineChart(cats, vals) {
    var W = 360, H = 220, L = 44, Rr = 14, T = 18, B = 26;
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
    var lo = Math.floor((mn - 400) / 500) * 500, hi = Math.ceil((mx + 300) / 500) * 500;
    var pw = W - L - Rr, ph = H - T - B, s = svgOpen(W, H);
    for (var v = lo; v <= hi; v += 500) {
      var y = T + ph - (v - lo) / (hi - lo) * ph;
      s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + y + '" y2="' + y + '" style="stroke:' + LINE + '"/>';
      s += '<text x="' + (L - 4) + '" y="' + (y + 3.5) + '" font-size="9.5" text-anchor="end" style="fill:' + SOFT + '">' + com(v) + "</text>";
    }
    var pts = vals.map(function (v, i) { return [L + pw * (i + 0.5) / cats.length, T + ph - (v - lo) / (hi - lo) * ph]; });
    s += '<polyline fill="none" stroke-width="2.4" style="stroke:var(--c9)" points="' + pts.map(function (p) { return p.join(","); }).join(" ") + '"/>';
    pts.forEach(function (p, i) {
      s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" stroke-width="2" style="fill:var(--surface);stroke:var(--c9)"/>';
      s += '<text x="' + p[0] + '" y="' + (p[1] - 8) + '" font-size="9" text-anchor="middle" style="fill:' + INK + '">' + com(vals[i]) + "</text>";
      s += '<text x="' + p[0] + '" y="' + (H - 9) + '" font-size="10.5" text-anchor="middle" style="fill:' + INK + '">' + cats[i] + "</text>";
    });
    return s + "</svg>";
  }
  function pieChart(labels, vals) {
    var W = 360, H = 200, cx = 95, cy = 100, r = 82, s = svgOpen(W, H);
    var fills = ["var(--c8)", "var(--c1)", "var(--c5)", "var(--c10)", "var(--c6)"];
    var a0 = -Math.PI / 2;
    vals.forEach(function (v, i) {
      var a1 = a0 + v / 100 * 2 * Math.PI;
      var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      s += '<path d="M' + cx + "," + cy + " L" + x0 + "," + y0 + " A" + r + "," + r + " 0 " + (v > 50 ? 1 : 0) + " 1 " + x1 + "," + y1 + ' Z" stroke-width="1.5" style="fill:' + fills[i] + ';stroke:var(--surface)"/>';
      var am = (a0 + a1) / 2;
      s += '<text x="' + (cx + r * 0.64 * Math.cos(am)) + '" y="' + (cy + r * 0.64 * Math.sin(am) + 4) + '" font-size="11" font-weight="700" text-anchor="middle" fill="#1E1A2E">' + v + "%</text>";
      a0 = a1;
    });
    labels.forEach(function (l, i) {
      var y = 38 + i * 26;
      s += '<rect x="196" y="' + (y - 10) + '" width="12" height="12" style="fill:' + fills[i] + '"/>';
      s += '<text x="213" y="' + y + '" font-size="10.5" style="fill:' + INK + '">' + l + " (" + vals[i] + "%)</text>";
    });
    return s + "</svg>";
  }
  function ctxFig(id, title, svg, note) {
    return { id: id, html: '<div class="m180-fig"><div class="m180-figt">' + title + "</div>" + svg + (note ? '<div class="m180-note">' + note + "</div>" : "") + "</div>" };
  }

  /* ======================================================================
     PART I – DATA INTERPRETATION (10)
     ====================================================================== */
  function partI() {
    var out = [], T = "Data Interpretation";
    // ---- bar chart (3)
    var theme = pick([
      { t: "Number of Applicants Processed by a Field Office", s: ["Professional", "Subprofessional"], u: "applicants" },
      { t: "Number of Employees Hired by Agency Z", s: ["Male", "Female"], u: "employees" },
      { t: "Number of Business Permits Issued by Municipality Y", s: ["New", "Renewal"], u: "permits" }
    ]);
    var y0 = ri(2018, 2021), yrs = [0, 1, 2, 3, 4].map(function (i) { return String(y0 + i); });
    var A, Bv, tot, mxI;
    for (var g = 0; g < 200; g++) {
      A = yrs.map(function () { return ri(8, 26) * 100; });
      Bv = yrs.map(function () { return ri(5, 18) * 100; });
      tot = A.map(function (v, i) { return v + Bv[i]; });
      var mx = Math.max.apply(null, tot);
      if (tot.filter(function (v) { return v === mx; }).length === 1) { mxI = tot.indexOf(mx); break; }
    }
    var bar = ctxFig("bar" + Math.random(), "Figure 1. " + theme.t + ", " + yrs[0] + "–" + yrs[4], barChart(yrs, [A, Bv], theme.s));
    var barQs = [];
    barQs.push(mk(T, "In which year was the TOTAL number of " + theme.u + " (" + theme.s[0] + " and " + theme.s[1] + " combined) the highest?", yrs[mxI], yrs.filter(function (_, i) { return i !== mxI; }),
      "Totals: " + yrs.map(function (y, i) { return y + " = " + com(A[i]) + " + " + com(Bv[i]) + " = " + com(tot[i]); }).join("; ") + ". Highest: " + yrs[mxI] + "."));
    // percent change in A between two consecutive years with an increase
    var incs = []; for (var i = 0; i < 4; i++) if (A[i + 1] > A[i]) incs.push(i);
    if (!incs.length) { A[1] = A[0] + 400; incs = [0]; bar = ctxFig("bar" + Math.random(), "Figure 1. " + theme.t + ", " + yrs[0] + "–" + yrs[4], barChart(yrs, [A, Bv], theme.s)); }
    var pi = pick(incs), p = (A[pi + 1] - A[pi]) / A[pi] * 100;
    barQs.push(mk(T, "By approximately what percent did the number of " + theme.s[0] + " " + theme.u + " increase from " + yrs[pi] + " to " + yrs[pi + 1] + "?",
      pct(round(p, 1)), numW(round(p, 1), [round((A[pi + 1] - A[pi]) / A[pi + 1] * 100, 1), round(p + 5, 1), round(p - 5, 1), round(p * 2, 1)], 2.5, function (v) { return pct(round(v, 1)); }),
      "Increase = " + com(A[pi + 1]) + " − " + com(A[pi]) + " = " + com(A[pi + 1] - A[pi]) + ". Percent increase = " + com(A[pi + 1] - A[pi]) + " ÷ " + com(A[pi]) + " × 100% ≈ " + pct(round(p, 1)) + ". (Divide by the OLD value.)"));
    var sA = A.reduce(function (a, b) { return a + b; }, 0), avg = sA / 5;
    var which = ri(0, 1);
    if (which === 0) {
      barQs.push(mk(T, "What was the average annual number of " + theme.s[0] + " " + theme.u + " from " + yrs[0] + " to " + yrs[4] + "?", com(avg),
        numW(avg, [sA / 4, avg + 100, avg - 100, avg + 50], 20),
        "Sum = " + A.map(com).join(" + ") + " = " + com(sA) + ". Average = " + com(sA) + " ÷ 5 = " + com(avg) + "."));
    } else {
      var yi = ri(0, 4), d = Math.abs(A[yi] - Bv[yi]), more = A[yi] >= Bv[yi] ? 0 : 1;
      if (d === 0) { yi = (yi + 1) % 5; d = Math.abs(A[yi] - Bv[yi]); more = A[yi] >= Bv[yi] ? 0 : 1; }
      barQs.push(mk(T, "In " + yrs[yi] + ", how many more " + theme.s[more] + " than " + theme.s[1 - more] + " " + theme.u + " were there?", com(d),
        numW(d, [A[yi] + Bv[yi], d + 100, d - 100, d + 200], 100),
        "In " + yrs[yi] + ": " + com(Math.max(A[yi], Bv[yi])) + " − " + com(Math.min(A[yi], Bv[yi])) + " = " + com(d) + "."));
    }
    barQs[0].ctx = bar; barQs.forEach(function (q) { q.ctx = bar; });
    out = out.concat(barQs);

    // ---- line chart (3)
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], vals, mi;
    for (g = 0; g < 300; g++) {
      vals = months.map(function () { return ri(30, 60) * 100; });
      var dif = []; for (i = 0; i < 5; i++) dif.push(vals[i + 1] - vals[i]);
      var md = Math.max.apply(null, dif);
      if (md > 0 && dif.filter(function (x) { return x === md; }).length === 1 && dif.some(function (x) { return x < 0; })) { mi = dif.indexOf(md); break; }
    }
    var line = ctxFig("line" + Math.random(), "Figure 2. Monthly Electricity Consumption of a Municipal Hall (in kWh)", lineChart(months, vals));
    var full = ["January", "February", "March", "April", "May", "June"];
    var pairs = [0, 1, 2, 3, 4].map(function (k) { return full[k] + " to " + full[k + 1]; });
    out.push(mk(T, "Between which two consecutive months did electricity consumption increase the MOST?", pairs[mi], pairs.filter(function (_, k) { return k !== mi; }),
      "Changes: " + pairs.map(function (pp, k) { var x = vals[k + 1] - vals[k]; return pp + " = " + (x >= 0 ? "+" : "−") + com(Math.abs(x)); }).join("; ") + ". Largest increase: " + pairs[mi] + ".", { ctx: line }));
    var rate = ri(10, 15), sum = vals.reduce(function (a, b) { return a + b; }, 0);
    out.push(mk(T, "If electricity costs " + peso(rate) + ".00 per kWh, how much was the total electricity cost for the six months?", peso(sum * rate),
      numW(sum * rate, [(sum + 1000) * rate, (sum - 1000) * rate, sum * (rate + 1), sum * (rate - 1)], 6000, peso),
      "Total consumption = " + vals.map(com).join(" + ") + " = " + com(sum) + " kWh. Cost = " + com(sum) + " × " + peso(rate) + " = " + peso(sum * rate) + ".", { ctx: line }));
    var decs = []; for (i = 0; i < 5; i++) if (vals[i + 1] < vals[i]) decs.push(i);
    var di = pick(decs), pd = (vals[di] - vals[di + 1]) / vals[di] * 100;
    out.push(mk(T, "By approximately what percent did consumption DECREASE from " + full[di] + " to " + full[di + 1] + "?", pct(round(pd, 1)),
      numW(round(pd, 1), [round((vals[di] - vals[di + 1]) / vals[di + 1] * 100, 1), round(pd + 3, 1), round(pd - 3, 1), round(pd * 1.5, 1)], 1.5, function (v) { return pct(round(v, 1)); }),
      "Decrease = " + com(vals[di]) + " − " + com(vals[di + 1]) + " = " + com(vals[di] - vals[di + 1]) + ". Percent = " + com(vals[di] - vals[di + 1]) + " ÷ " + com(vals[di]) + " × 100% ≈ " + pct(round(pd, 1)) + ". (Divide by the earlier month.)", { ctx: line }));

    // ---- table (2)
    var sectors = ["Health", "Education", "Infrastructure", "Social Welfare", "Agriculture", "General Administration"];
    var total = pick([200, 300, 400, 500]), ps;
    for (g = 0; g < 500; g++) {
      ps = [ri(8, 20), ri(10, 25), ri(15, 35), ri(5, 15), ri(5, 12)];
      var rest = 100 - ps.reduce(function (a, b) { return a + b; }, 0);
      if (rest >= 6 && rest <= 25) { ps.push(rest); break; }
    }
    var amts = ps.map(function (x) { return x * total / 100; });
    var tbl = '<table class="m180-table"><thead><tr><th>Sector</th><th>Allocation (₱ millions)</th></tr></thead><tbody>' +
      sectors.map(function (s, k) { return "<tr><td>" + s + "</td><td>" + com(amts[k]) + "</td></tr>"; }).join("") +
      '<tr class="tot"><td>TOTAL</td><td>' + com(total) + "</td></tr></tbody></table>";
    var tctx = { id: "tbl" + Math.random(), html: '<div class="m180-fig"><div class="m180-figt">Table 1. Annual Budget Allocation of Municipality X</div>' + tbl + "</div>" };
    var si = ri(0, 5);
    out.push(mk(T, "What percent of the total budget is allocated to " + sectors[si] + "?", ps[si] + "%",
      numW(ps[si], [round(amts[si] / (total - amts[si]) * 100, 0), ps[si] + 5, ps[si] - 3, ps[si] + 2], 2, function (v) { return com(v) + "%"; }),
      sectors[si] + " share = " + com(amts[si]) + " ÷ " + com(total) + " × 100% = " + ps[si] + "%.", { ctx: tctx }));
    var xi, yi2, qp, inc;
    for (g = 0; g < 200; g++) {
      xi = ri(0, 5); yi2 = ri(0, 5); qp = pick([10, 15, 20, 25, 30, 40, 50]);
      inc = amts[xi] * qp / 100;
      if (xi !== yi2 && Math.round(inc * 10) === inc * 10 && amts[yi2] - inc > 0) break;
    }
    var ny = round(amts[yi2] - inc, 1);
    out.push(mk(T, "Next year, the " + sectors[xi] + " allocation will be increased by " + qp + "%. If the total stays the same and the entire increase is taken from " + sectors[yi2] + ", what will be the new allocation of " + sectors[yi2] + "?",
      peso(ny) + " million", numW(ny, [round(amts[yi2] - amts[yi2] * qp / 100, 1), round(amts[yi2] + inc, 1), round(ny - 2, 1), round(ny + 2, 1)], 1, function (v) { return peso(round(v, 1)) + " million"; }),
      "Increase = " + qp + "% × " + com(amts[xi]) + " = " + com(inc) + ". New " + sectors[yi2] + " = " + com(amts[yi2]) + " − " + com(inc) + " = " + peso(ny) + " million.", { ctx: tctx }));

    // ---- pie (2)
    var labs = ["College graduate", "Master's degree", "Doctorate", "Vocational/Technical", "High school"];
    var pv;
    for (g = 0; g < 500; g++) {
      pv = [ri(7, 10) * 5, ri(3, 5) * 5, ri(1, 2) * 5, ri(2, 4) * 5];
      var r5 = 100 - pv.reduce(function (a, b) { return a + b; }, 0);
      if (r5 >= 5 && r5 <= 20 && pv[3] !== r5) { pv.push(r5); break; }
    }
    var N = pick([800, 1000, 1200, 1500, 2000, 2400]);
    var pie = ctxFig("pie" + Math.random(), "Figure 3. Distribution of " + com(N) + " Employees of Agency Y by Highest Educational Attainment", pieChart(labs, pv));
    var a = 0, b = pick([3, 4]), dd = (pv[a] - pv[b]) * N / 100;
    out.push(mk(T, "How many MORE employees are " + labs[a].toLowerCase() + "s than " + (b === 3 ? "vocational/technical graduates" : "high school graduates") + "?", com(dd),
      numW(dd, [(pv[a] + pv[b]) * N / 100, dd + N / 20, dd - N / 20, pv[a] * N / 100], N / 100),
      "Difference in percent = " + pv[a] + "% − " + pv[b] + "% = " + (pv[a] - pv[b]) + "%. " + (pv[a] - pv[b]) + "% × " + com(N) + " = " + com(dd) + "."));
    out[out.length - 1].ctx = pie;
    var r1 = pick([10, 20, 25, 40, 50]), r2 = pick([20, 40, 50, 60, 80]);
    var n1 = pv[1] * N / 100, n2 = pv[2] * N / 100, pr = n1 * r1 / 100 + n2 * r2 / 100, pp = pr / N * 100;
    out.push(mk(T, "If " + r1 + "% of the master's degree holders and " + r2 + "% of the doctorate holders were promoted, and no one else was, what percent of ALL employees were promoted?",
      pct(pp), numW(round(pp, 2), [round((r1 + r2) / 2, 2), round(pp + 1, 2), round(pp - 1, 2), round((pv[1] + pv[2]) * (r1 + r2) / 200, 2)], 0.5, function (v) { return pct(v); }),
      "Master's = " + pv[1] + "% × " + com(N) + " = " + com(n1) + "; promoted = " + r1 + "% × " + com(n1) + " = " + com(n1 * r1 / 100) + ". Doctorate = " + pv[2] + "% × " + com(N) + " = " + com(n2) + "; promoted = " + r2 + "% × " + com(n2) + " = " + com(n2 * r2 / 100) + ". Total = " + com(pr) + ". Percent = " + com(pr) + " ÷ " + com(N) + " × 100% = " + pct(pp) + ".", { ctx: pie }));
    return out;
  }

  /* ======================================================================
     PART II – VOCABULARY (20)
     ====================================================================== */
  var DIR = {
    syn: "Choose the word CLOSEST in meaning to the word in capital letters.",
    ant: "Choose the word most nearly OPPOSITE in meaning to the word in capital letters.",
    ctx: "Choose the word or phrase that best expresses the meaning of the capitalized word as used in the sentence.",
    idiom: "Choose the meaning of the underlined expression.",
    gram: "Choose the answer that makes the sentence grammatically correct, or answer as directed.",
    spell: "Choose the correctly spelled word to complete the sentence.",
    analogy: "Choose the word, number, or pair that best completes the relationship.",
    logic: "Read each item carefully and choose the best answer.",
    para: "The sentences are in jumbled order. Choose the sequence that forms the most logical paragraph.",
    num: "Solve and choose the correct answer. Calculators are not allowed."
  };
  function withDir(q, d) { q.dir = d; return q; }
  function partII() {
    var o = [];
    draw("syn", D.synonyms, 8).forEach(function (it) { o.push(withDir(bankQ("Synonyms", it), DIR.syn)); });
    draw("ant", D.antonyms, 7).forEach(function (it) { o.push(withDir(bankQ("Antonyms", it), DIR.ant)); });
    draw("ctx", D.context, 5).forEach(function (it) { o.push(withDir(bankQ("Meaning in Context", it), DIR.ctx)); });
    return o;
  }
  /* ======================================================================
     PART III – IDIOMS, GRAMMAR, SPELLING (20)
     ====================================================================== */
  function partIII() {
    var o = [];
    draw("idiom", D.idioms, 7).forEach(function (it) { o.push(withDir(bankQ("Idiomatic Expressions", it), DIR.idiom)); });
    draw("gram", D.grammar, 7).forEach(function (it) { o.push(withDir(bankQ("Grammar", it), DIR.gram)); });
    draw("spell", D.spelling, 6).forEach(function (it) {
      o.push(withDir(mk("Correct Spelling", it[0], it[1], it[2], "Correct spelling: <b>" + it[1].toUpperCase() + "</b>."), DIR.spell));
    });
    return o;
  }

  /* ======================================================================
     PART IV – ANALOGY & LOGIC (20)
     ====================================================================== */
  var AL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  function shiftWord(w, k) { return w.split("").map(function (c) { var i = AL.indexOf(c); return AL[((i + k) % 26 + 26) % 26]; }).join(""); }
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var NAMES = ["Ana", "Ben", "Carlo", "Dina", "Ella", "Fidel", "Gina", "Hector", "Ivy", "Jun", "Karen", "Leo", "Mila", "Nestor", "Olga", "Paolo"];

  function genAnalogyNum() {
    var t = ri(0, 2), a = ri(2, 4), b = ri(5, 9);
    if (t === 0) return mk("Analogy", a + " : " + a * a * a + " :: " + b + " : ______", b * b * b, numW(b * b * b, [b * b, b * 3, b * b * 2, (b + 1) * (b + 1) * (b + 1)], 10), "Number : its cube. " + a + "³ = " + a * a * a + ", so " + b + "³ = " + b * b * b + ".");
    if (t === 1) return mk("Analogy", a + " : " + a * a + " :: " + b + " : ______", b * b, numW(b * b, [b * 2, b * b * b, b * b + b, (b + 1) * (b + 1)], 3), "Number : its square. " + a + "² = " + a * a + ", so " + b + "² = " + b * b + ".");
    var k = ri(2, 4), c = ri(1, 5);
    return mk("Analogy", a + " : " + (a * k + c) + " :: " + b + " : ______", b * k + c, numW(b * k + c, [b * k, b * k - c, b + (a * k + c - a), b * (k + 1) + c], 2), "Rule: multiply by " + k + " then add " + c + ". " + a + " × " + k + " + " + c + " = " + (a * k + c) + "; " + b + " × " + k + " + " + c + " = " + (b * k + c) + ".");
  }
  function genAnalogyLetters() {
    var k = ri(1, 4), s1 = ri(0, 8), s2 = ri(0, 14), st = ri(1, 3);
    function tri(s) { return AL[s] + AL[s + st] + AL[s + 2 * st]; }
    var a = tri(s1), b = tri(s2), ans = shiftWord(b, k);
    var wr = [shiftWord(b, k + 1), shiftWord(b, k - 1 === 0 ? k + 2 : k - 1), ans.slice(0, 2) + AL[(AL.indexOf(ans[2]) + 1) % 26], ans[0] + AL[(AL.indexOf(ans[1]) + 1) % 26] + ans[2]];
    return mk("Analogy", a + " : " + shiftWord(a, k) + " :: " + b + " : ______", ans, wr, "Each letter moves forward " + k + " place" + (k > 1 ? "s" : "") + ": " + a.split("").map(function (c) { return c + "→" + shiftWord(c, k); }).join(", ") + ". So " + b + " → " + ans + ".");
  }
  function genCoding() {
    var words = ["CIVIL", "SERVICE", "OFFICE", "PUBLIC", "MERIT", "CLERK", "NATION", "BUDGET", "AUDIT", "POLICY", "RECORD", "AGENCY"];
    var w = sample(words, 2), k = pick([1, 2, 3, -1, -2]);
    var ans = shiftWord(w[1], k);
    var wr = [shiftWord(w[1], k + (k > 0 ? 1 : -1)), shiftWord(w[1], -k), ans.slice(0, -1) + shiftWord(ans.slice(-1), 1), shiftWord(ans.slice(0, 1), 1) + ans.slice(1)];
    return mk("Coding", "If " + w[0] + " is written in a certain code as " + shiftWord(w[0], k) + ", how is " + w[1] + " written in that code?", ans, wr,
      "Each letter is replaced by the letter " + Math.abs(k) + " place" + (Math.abs(k) > 1 ? "s" : "") + (k > 0 ? " AFTER" : " BEFORE") + " it in the alphabet. " + w[1] + " → " + ans + ".");
  }
  function genLetterSeries() {
    var s = ri(0, 4), d = ri(1, 3), seq = [s];
    for (var i = 1; i < 5; i++) seq.push(seq[i - 1] + d + i - 1);
    if (seq[4] > 25) return genLetterSeries();
    var shown = seq.slice(0, 4).map(function (x) { return AL[x]; }), a = AL[seq[4]];
    var wr = [AL[seq[4] - 1], AL[Math.min(25, seq[4] + 1)], AL[Math.max(0, seq[4] - 2)], AL[Math.min(25, seq[4] + 2)]];
    return mk("Letter Series", "What letter comes next?  " + shown.join(", ") + ", ___", a, wr,
      "Positions: " + shown.map(function (c, i) { return c + " = " + (seq[i] + 1); }).join(", ") + ". The gaps are " + [d, d + 1, d + 2].join(", ") + ", so the next gap is " + (d + 3) + ": " + (seq[3] + 1) + " + " + (d + 3) + " = " + (seq[4] + 1) + " = " + a + ".");
  }
  function genDays() {
    var today = ri(0, 6), x = pick([1, 2]), back = ri(2, 4);
    var given = (today + x) % 7, target = ((today - 1 - back) % 7 + 7) % 7;
    var lbl = x === 1 ? "tomorrow" : "the day after tomorrow";
    var wr = [1, 2, 3, 4, 5, 6].map(function (k) { return DAYS[(target + k) % 7]; });
    return mk("Logical Reasoning", "If " + lbl + " is " + DAYS[given] + ", what day was it " + back + " days before yesterday?", DAYS[target], sample(wr, 4),
      "Since " + lbl + " is " + DAYS[given] + ", today is " + DAYS[today] + " and yesterday was " + DAYS[(today + 6) % 7] + ". Counting back " + back + " days from " + DAYS[(today + 6) % 7] + " gives " + DAYS[target] + ".");
  }
  function genCalendar() {
    var d1 = ri(1, 9), dw = ri(0, 6), d2 = d1 + ri(10, 21), ans = DAYS[(dw + d2 - d1) % 7];
    var wr = [1, 2, 3, 4, 5, 6].map(function (k) { return DAYS[(dw + d2 - d1 + k) % 7]; });
    var mn = pick(["March", "May", "July", "October"]);
    return mk("Logical Reasoning", "If " + mn + " " + d1 + " of a certain year falls on a " + DAYS[dw] + ", on what day of the week does " + mn + " " + d2 + " fall?", ans, sample(wr, 4),
      d2 + " − " + d1 + " = " + (d2 - d1) + " days later. " + (d2 - d1) + " ÷ 7 = " + Math.floor((d2 - d1) / 7) + " weeks remainder " + ((d2 - d1) % 7) + ". Move " + ((d2 - d1) % 7) + " day(s) forward from " + DAYS[dw] + ": " + ans + ".");
  }
  function genDirection() {
    var tr = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [9, 12, 15]]);
    var east = tr[0], south = tr[1], north = ri(2, 9), back = north + south;
    var ans = tr[2] + " km southeast";
    return mk("Logical Reasoning", "A messenger walks " + north + " km north, turns right and walks " + east + " km, then turns right again and walks " + back + " km. How far and in what direction is he from his starting point?",
      ans, [tr[2] + " km southwest", (east + south) + " km southeast", south + " km south", tr[2] + " km northeast"],
      "After the moves he is " + east + " km east and " + back + " − " + north + " = " + south + " km south of the start. Distance = √(" + east + "² + " + south + "²) = " + tr[2] + " km, toward the southeast.");
  }
  function genOrdering() {
    var ns = sample(NAMES, 4), adj = pick([["taller", "shorter", "SHORTEST", "TALLEST"], ["older", "younger", "YOUNGEST", "OLDEST"]]);
    // ns[0] > ns[1] > ns[2] > ns[3]
    var st = shuffle([
      ns[0] + " is " + adj[0] + " than " + ns[1] + ".",
      ns[2] + " is " + adj[1] + " than " + ns[1] + ".",
      ns[3] + " is " + adj[1] + " than " + ns[2] + "."
    ]);
    var askLow = ri(0, 1), ans = askLow ? ns[3] : ns[0];
    return mk("Logical Reasoning", st.join(" ") + " Who is the " + (askLow ? adj[2] : adj[3]) + "?", ans, ns.filter(function (n) { return n !== ans; }).concat(["Cannot be determined"]).slice(0, 4).concat(["Cannot be determined"]).filter(function (v, i, a) { return a.indexOf(v) === i; }),
      "From the statements, the order is " + ns.join(" > ") + " (from " + (adj[0] === "taller" ? "tallest" : "oldest") + "). The " + (askLow ? adj[2] : adj[3]).toLowerCase() + " is " + ans + ".");
  }
  function genSeating() {
    var p = sample(["P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y"], 5); // seat order: p[0]..p[4]
    // clues: p[0] extreme left; p[1] immediately right of p[0]; p[4] extreme right; p[2] not beside p[4]
    return mk("Logical Reasoning", "Five employees – " + shuffle(p.slice()).join(", ") + " – sit in a row facing north. " + p[0] + " is at the extreme left. " + p[1] + " sits immediately to the right of " + p[0] + ". " + p[4] + " is at the extreme right. " + p[2] + " is not seated beside " + p[4] + ". Who sits in the MIDDLE?",
      p[2], [p[0], p[1], p[3], p[4]],
      "Seats 1–5 from the left: " + p[0] + " = 1, " + p[1] + " = 2, " + p[4] + " = 5. " + p[2] + " and " + p[3] + " take seats 3 and 4, but " + p[2] + " is not beside " + p[4] + ", so " + p[2] + " is in seat 3 (middle).");
  }
  function genMustFalse() {
    var o = sample(["A", "B", "C", "D", "E", "F", "G", "H"], 4).map(function (x) { return "Office " + x; }); // o[0] > o[1] > o[2] > o[3]
    var st = o[1] + " has more staff than " + o[2] + ". " + o[3] + " has fewer staff than " + o[2] + ". " + o[0] + " has more staff than " + o[1] + ".";
    var trues = [o[3] + " has the fewest staff.", o[0] + " has more staff than " + o[3] + ".", o[1] + " has more staff than " + o[3] + ".", o[0] + " has the most staff."];
    return mk("Logical Reasoning", st + " Which statement must be FALSE?", o[2] + " has more staff than " + o[0] + ".", trues,
      "Order: " + o.join(" > ") + ". " + o[0] + " has more staff than " + o[2] + ", so the statement is false; the rest are true.");
  }
  function partIV() {
    var o = [];
    draw("analogy", D.analogies, 5).forEach(function (it) { o.push(withDir(bankQ("Analogy", it), DIR.analogy)); });
    o.push(withDir(genAnalogyNum(), DIR.analogy), withDir(genAnalogyLetters(), DIR.analogy), withDir(genAnalogyNum(), DIR.analogy));
    var gens = sample([genCoding, genLetterSeries, genDays, genCalendar, genDirection, genOrdering, genSeating, genMustFalse], 7);
    var lg = draw("logic", D.logic, 5).map(function (it) { return bankQ("Logical Reasoning", it); });
    gens.forEach(function (f) { lg.push(f()); });
    shuffle(lg).forEach(function (q) { o.push(withDir(q, DIR.logic)); });
    return o;
  }

  /* ======================================================================
     PART V – READING (20): 2 English + 2 Filipino passages, 5 questions each
     ====================================================================== */
  function partV() {
    var en = D.passages.filter(function (p) { return p.lang === "en"; });
    var fil = D.passages.filter(function (p) { return p.lang === "fil"; });
    var chosen = draw("pass-en", en, 2).concat(draw("pass-fil", fil, 2));
    var o = [], n = 0;
    chosen.forEach(function (p) {
      n++;
      var ctx = { id: "p-" + p.title + Math.random(), html: '<div class="m180-passage"><div class="m180-figt">' + (p.lang === "fil" ? "Basahin ang teksto: " : "Read the passage: ") + p.title + "</div><p>" + p.text + "</p></div>" };
      p.qs.forEach(function (it) { o.push(bankQ(p.lang === "fil" ? "Pag-unawa sa Binasa" : "Reading Comprehension", it)); o[o.length - 1].ctx = ctx; });
    });
    return o;
  }

  /* ======================================================================
     PART VI – PARAGRAPH ORGANIZATION (15)
     ====================================================================== */
  function perms(n) {
    var res = [];
    (function go(a, rest) { if (!rest.length) { res.push(a); return; } rest.forEach(function (x, i) { go(a.concat([x]), rest.slice(0, i).concat(rest.slice(i + 1))); }); })([], Array.from({ length: n }, function (_, i) { return i; }));
    return res;
  }
  function orderQ(sents) {
    var n = sents.length, disp = shuffle(sents.map(function (_, i) { return i; })); // disp[k] = original index shown as label k+1
    var label = {}; disp.forEach(function (orig, k) { label[orig] = k + 1; });
    var correctSeq = sents.map(function (_, orig) { return label[orig]; });
    var key = correctSeq.join("-");
    // distractors: sequences closest to the correct one (adjacent swaps etc.)
    var cand = perms(n).map(function (p) { return p.map(function (x) { return x + 1; }); }).filter(function (p) { return p.join("-") !== key; });
    function dist(p) { var d = 0; p.forEach(function (v, i) { if (v !== correctSeq[i]) d++; }); return d; }
    cand = shuffle(cand).sort(function (a, b) { return dist(a) - dist(b); });
    var near = cand.slice(0, 6), wr = sample(near, 4).map(function (p) { return p.join("-"); });
    var stem = disp.map(function (orig, k) { return "(" + (k + 1) + ") " + sents[orig]; }).join("<br>");
    return mk("Paragraph Organization", stem, key, wr, "Logical order: " + correctSeq.map(function (l) { return "(" + l + ")"; }).join(" → ") + ". Read in that order, each sentence follows from the one before it (look at transition words such as First/Then, However, Because of this, Therefore, Finally).", { dir: DIR.para });
  }
  function partVI() {
    var o = draw("para", D.paragraphs, 12).map(orderQ);
    var op = draw("paraOpen", D.paraOpeners, 1)[0], cl = draw("paraClose", D.paraClosers, 1)[0], od = draw("paraOdd", D.paraOdd, 1)[0];
    o.push(mk("Paragraph Organization", "Choose the sentence that BEST BEGINS the paragraph:<br>" + op[0], op[1], op[2], op[3]));
    o.push(mk("Paragraph Organization", "Choose the sentence that BEST CONCLUDES the paragraph:<br>" + cl[0], cl[1], cl[2], cl[3]));
    o.push(fixedQ("Paragraph Organization", od.stem, ["Sentence 1", "Sentence 2", "Sentence 3", "Sentence 4", "Sentence 5"], od.ans, od.e));
    return o;
  }

  /* ======================================================================
     PART VII – CLERICAL (10)
     ====================================================================== */
  // "Nothing before something": a low separator keeps CRUZ before CRUZADO; Ñ files after N, before O.
  function nameKey(p) { return (p.s.replace(/ /g, "") + "\u0001" + p.f + "\u0001" + p.m).toUpperCase().replace(/Ñ/g, "N{"); }
  function randPeople(n, prefixHeavy) {
    var out = [], keys = {};
    var pool = prefixHeavy ? D.surnames.filter(function (s) { return /^D/.test(s); }) : D.surnames;
    var fam = pick([["Santos", "Santiago", "Santillan"], ["Reyes", "Reyna"], ["Cruz", "Cruzado"], ["Garcia", "Garcellano"], ["Mendoza", "Mendez"], ["Ramos", "Ramirez"], ["Castillo", "Castro"], ["Flores", "Florentino"], ["Navarro", "Navarra"], ["Domingo", "Dominguez"]]);
    var g = 0;
    while (out.length < n && g++ < 500) {
      var s = prefixHeavy ? pick(pool) : (Math.random() < 0.7 ? pick(fam) : pick(pool));
      var p = { s: s, f: pick(D.firstnames), m: AL[ri(0, 25)] };
      var k = nameKey(p);
      if (keys[k]) continue;
      keys[k] = 1; out.push(p);
    }
    return out;
  }
  function pstr(p) { return p.s + ", " + p.f + " " + p.m + "."; }
  function genFiling() {
    var ppl = randPeople(5, false), sorted = ppl.slice().sort(function (a, b) { return nameKey(a) < nameKey(b) ? -1 : 1; });
    var pos = ri(1, 5), ord = ["FIRST", "SECOND", "THIRD", "FOURTH", "LAST"][pos - 1], ans = sorted[pos - 1];
    return mk("Clerical Operations", "If the following names are arranged alphabetically (surname, then first name, then middle initial), which name will be " + ord + "?<br>" + ppl.map(pstr).join(" &nbsp;|&nbsp; "),
      pstr(ans), ppl.filter(function (p) { return p !== ans; }).map(pstr), "Alphabetical order: " + sorted.map(function (p, i) { return "(" + (i + 1) + ") " + pstr(p); }).join("; "));
  }
  function genFilingPrefix() {
    var ppl = randPeople(5, true), sorted = ppl.slice().sort(function (a, b) { return nameKey(a) < nameKey(b) ? -1 : 1; });
    var first = ri(0, 1) === 0, ans = first ? sorted[0] : sorted[4];
    return mk("Clerical Operations", "Disregarding spaces in surnames (e.g., “De Leon” is filed as DELEON), which name should be filed " + (first ? "FIRST" : "LAST") + "?",
      pstr(ans), ppl.filter(function (p) { return p !== ans; }).map(pstr), "Filing order: " + sorted.map(function (p) { return p.s.replace(/ /g, "").toUpperCase() + " (" + p.f + ")"; }).join(", ") + ".");
  }
  function mutate(str) {
    var t = ri(0, 2), chars = str.split("");
    var idx = [];
    chars.forEach(function (c, i) { if (/[A-Za-z0-9]/.test(c)) idx.push(i); });
    var i = pick(idx);
    if (t === 0 && i + 1 < chars.length && /[A-Za-z0-9]/.test(chars[i + 1]) && chars[i] !== chars[i + 1]) { var x = chars[i]; chars[i] = chars[i + 1]; chars[i + 1] = x; }
    else if (t === 1 && /[a-z]/.test(chars[i])) { chars.splice(i, 1); }
    else if (/[0-9]/.test(chars[i])) { chars[i] = String((+chars[i] + ri(1, 8)) % 10); }
    else if (/[A-Z]/.test(chars[i])) { chars[i] = AL[(AL.indexOf(chars[i]) + ri(1, 5)) % 26]; }
    else { chars.splice(i, 0, chars[i]); }
    var r = chars.join("");
    return r === str ? mutate(str) : r;
  }
  function genSameAddress() {
    var p = randPeople(1, false)[0];
    var addr = p.f + " " + p.m + ". " + p.s + ", " + ri(100, 9899) + " " + pick(D.streets) + ", Brgy. " + pick(D.barangays) + ", " + pick(D.cities);
    var w = [], g = 0; while (w.length < 4 && g++ < 50) { var m = mutate(addr); if (w.indexOf(m) < 0 && m !== addr) w.push(m); }
    return mk("Clerical Operations", "Which of the following is EXACTLY THE SAME as:<br><b>" + addr + "</b>", addr, w, "Compare letter by letter and digit by digit; each of the other choices has one small difference.");
  }
  function genSameNumber() {
    function grp(n) { var s = ""; for (var i = 0; i < n; i++) s += ri(0, 9); return s; }
    var num = grp(4) + "-" + grp(4) + "-" + grp(4);
    var w = [], g = 0; while (w.length < 4 && g++ < 50) { var m = mutate(num); if (w.indexOf(m) < 0 && m !== num) w.push(m); }
    return mk("Clerical Operations", "Which number is IDENTICAL to <b>" + num + "</b>?", num, w, "Only " + num + " matches digit for digit.");
  }
  function genPairs() {
    var src = [String(ri(10000000, 99999999)), pick(D.surnames) + ", " + AL[ri(0, 25)] + "." + AL[ri(0, 25)] + ".", "PRC-0" + ri(1, 9) + "-" + ri(10000, 99999), "Brgy. " + pick(D.barangays), "09" + ri(10, 99) + "-" + ri(100, 999) + "-" + ri(1000, 9999), "CSC-RO " + pick(["I", "II", "III", "IV-A", "V", "VI", "VII"])];
    var alike = ri(2, 5), flags = shuffle(src.map(function (_, i) { return i < alike; }));
    var rows = src.map(function (s, i) { return (i + 1) + ") " + s + " &mdash; " + (flags[i] ? s : mutate(s)); });
    return mk("Clerical Operations", "How many of the following pairs are EXACTLY ALIKE?<br>" + rows.join("<br>"), String(alike), ["1", "2", "3", "4", "5", "6"].filter(function (x) { return x !== String(alike); }).slice(0, 4),
      "Alike pairs: " + flags.map(function (f, i) { return f ? i + 1 : null; }).filter(Boolean).join(", ") + ". Total = " + alike + ".");
  }
  function genCode() {
    var letters = "ADEILMNRST".split(""), digits = shuffle("0123456789".split(""));
    var map = {}; letters.forEach(function (l, i) { map[l] = digits[i]; });
    var tableHTML = '<table class="m180-table code"><tr><th>Letter</th>' + letters.map(function (l) { return "<td>" + l + "</td>"; }).join("") + "</tr><tr><th>Code</th>" + letters.map(function (l) { return "<td>" + map[l] + "</td>"; }).join("") + "</tr></table>";
    var ctx = { id: "code" + Math.random(), html: '<div class="m180-fig"><div class="m180-figt">Code Table</div>' + tableHTML + "</div>" };
    function enc(w) { return w.split("").map(function (c) { return map[c]; }).join(""); }
    var words = sample(D.codeWords, 2);
    var w1 = words[0], c1 = enc(w1);
    var q1 = mk("Clerical Operations", "Using the code table, what is the code for <b>" + w1 + "</b>?", c1,
      [mutate(c1), c1.slice(0, -2) + c1.slice(-1) + c1.slice(-2, -1), c1.slice(1, 2) + c1.slice(0, 1) + c1.slice(2), mutate(mutate(c1))],
      w1.split("").map(function (c) { return c + " = " + map[c]; }).join(", ") + ". So " + w1 + " = " + c1 + ".", { ctx: ctx });
    var w2 = words[1], c2 = enc(w2);
    var sim = D.codeWords.filter(function (w) { return w !== w2 && w.length === w2.length; });
    var others = shuffle(sim).slice(0, 4);
    while (others.length < 4) others.push(w2.split("").reverse().join("") + others.length);
    var q2 = mk("Clerical Operations", "Using the same code table, the code <b>" + c2 + "</b> stands for which word?", w2, others,
      c2.split("").map(function (d, i) { return d + " = " + w2[i]; }).join(", ") + ". The word is " + w2 + ".", { ctx: ctx });
    return [q1, q2];
  }
  function genDates() {
    var MN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    var yr = ri(2021, 2025), m = ri(1, 9), base = new Date(yr, m - 1, ri(1, 20));
    var ds = []; var used = {};
    while (ds.length < 5) { var dt = new Date(base.getTime() + ri(0, 40) * 86400000); var k = dt.toDateString(); if (!used[k]) { used[k] = 1; ds.push(dt); } }
    var fmts = shuffle([
      function (d) { return MN[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear(); },
      function (d) { return d.getDate() + " " + MN[d.getMonth()] + " " + d.getFullYear(); },
      function (d) { return d.getDate() + "-" + MN[d.getMonth()].slice(0, 3) + "-" + d.getFullYear(); },
      function (d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); },
      function (d) { return MN[d.getMonth()].slice(0, 3) + ". " + d.getDate() + ", " + d.getFullYear(); }
    ]);
    var strs = ds.map(function (d, i) { return "the document dated " + fmts[i](d); });
    var latest = ri(0, 1) === 0, idx = 0;
    ds.forEach(function (d, i) { if (latest ? d > ds[idx] : d < ds[idx]) idx = i; });
    return mk("Clerical Operations", "A records officer must file documents by date. Which document is the " + (latest ? "MOST RECENT" : "OLDEST") + "?", strs[idx], strs.filter(function (_, i) { return i !== idx; }),
      "In order: " + ds.slice().sort(function (a, b) { return a - b; }).map(function (d) { return MN[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear(); }).join(" → ") + ".");
  }
  function genDigitCount() {
    var t = ri(1, 9), s = "";
    for (var i = 0; i < 16; i++) s += Math.random() < 0.3 ? t : ri(0, 9);
    var cnt = s.split("").filter(function (c) { return +c === t; }).length;
    var grp = s.match(/.{4}/g).join(" &nbsp;");
    return mk("Clerical Operations", "How many times does the digit <b>" + t + "</b> appear in the following series?<br><span class=\"m180-mono\">" + grp + "</span>", String(cnt),
      numW(cnt, [cnt - 1, cnt + 1, cnt + 2, cnt - 2], 1), "Counting group by group: " + s.match(/.{4}/g).map(function (g) { return g + " (" + g.split("").filter(function (c) { return +c === t; }).length + ")"; }).join(", ") + ". Total = " + cnt + ".");
  }
  function partVII() {
    var o = [genFiling(), genFilingPrefix(), genSameAddress(), genSameNumber(), genPairs()].concat(genCode()).concat([genDates(), genDigitCount()]);
    o.push(bankQ("Clerical Operations", draw("cler", D.clericalBank, 1)[0]));
    return o;
  }

  /* ======================================================================
     PART VIII – GENERAL INFORMATION (15)
     ====================================================================== */
  function partVIII() {
    var want = { con: 5, eth: 3, hr: 2, peace: 2, env: 3 }, o = [];
    Object.keys(want).forEach(function (c) {
      var bank = D.genInfo.filter(function (x) { return x[0] === c; });
      draw("gi-" + c, bank, want[c]).forEach(function (x) { o.push(mk("General Information", x[1], x[2], x[3], x[4])); });
    });
    return shuffle(o);
  }

  /* ======================================================================
     PART IX – NUMERICAL REASONING (50)
     ====================================================================== */
  var NS = "Number Series", FR = "Fractions", PC = "Percentages", RT = "Ratio and Proportion", AG = "Algebra", WP = "Word Problems";
  function seriesQ(seq, ans, rule, extra) {
    return mk(NS, "What number comes next?  " + seq.map(com).join(", ") + ", ____", com(ans), numW(ans, extra, 1), rule);
  }
  var SERIES = [
    function () { var a = ri(2, 30), d = ri(3, 15), s = [0, 1, 2, 3, 4].map(function (i) { return a + i * d; }); return seriesQ(s, a + 5 * d, "Add " + d + " each time: " + com(s[4]) + " + " + d + " = " + com(a + 5 * d) + ".", [a + 5 * d + 1, a + 6 * d, a + 4 * d + d - 1, a + 5 * d - 2]); },
    function () { var k = pick([2, 3]), c = pick([1, -1, 2]), a = ri(2, 4), s = [a]; for (var i = 1; i < 5; i++) s.push(s[i - 1] * k + c); var n = s[4] * k + c; return seriesQ(s, n, "Multiply by " + k + " then " + (c > 0 ? "add " + c : "subtract " + -c) + ": " + com(s[4]) + " × " + k + " " + sgn(c) + " = " + com(n) + ".", [s[4] * k, n + k, n - 2 * c, s[4] * k + 2 * c]); },
    function () { var a = ri(1, 10), d = ri(1, 5), inc = ri(1, 3), s = [a], dd = d; for (var i = 1; i < 5; i++) { s.push(s[i - 1] + dd); dd += inc; } var n = s[4] + dd; return seriesQ(s, n, "The differences increase by " + inc + ": " + [0, 1, 2, 3].map(function (k) { return d + k * inc; }).join(", ") + ", so the next difference is " + dd + ": " + s[4] + " + " + dd + " = " + n + ".", [n - inc, n + inc, s[4] + dd - 1, n + 2]); },
    function () { var n0 = ri(1, 4), c = ri(-3, 5), s = [0, 1, 2, 3, 4].map(function (i) { return (n0 + i) * (n0 + i) + c; }), m = n0 + 5, n = m * m + c; return seriesQ(s, n, "Pattern: n² " + sgn(c) + " for n = " + n0 + ", " + (n0 + 1) + ", ... Next: " + m + "² " + sgn(c) + " = " + n + ".", [n - 1, n + 1, n + 2, (m - 1) * (m - 1) + c + 2 * m]); },
    function () { var a = ri(3, 20), p = ri(4, 9), q = ri(1, p - 2), s = [a]; for (var i = 1; i < 6; i++) s.push(s[i - 1] + (i % 2 ? p : -q)); var n = s[5] - q; return seriesQ(s, n, "Alternately add " + p + " and subtract " + q + ": " + s[5] + " − " + q + " = " + n + ".", [s[5] + p, n + 1, n - 1, s[5] + q]); },
    function () { var a = ri(1, 5), b = ri(2, 7), s = [a, b]; for (var i = 2; i < 7; i++) s.push(s[i - 1] + s[i - 2]); var n = s[5] + s[6]; return seriesQ(s, n, "Each term is the sum of the two before it: " + s[5] + " + " + s[6] + " = " + n + ".", [n - 1, n + 1, s[6] * 2, n - s[4] + 2]); },
    function () { var k = pick([2, 3]), m = ri(1, 5), s = [5, 4, 3, 2, 1].map(function (e) { return m * Math.pow(k, e); }); return seriesQ(s, m, "Divide by " + k + " each time: " + s[4] + " ÷ " + k + " = " + m + ".", [m + 1, m * 2 + 1, Math.max(1, m - 1) === m ? m + 2 : m - 1, m + 3]); },
    function () { var a = ri(1, 9), d1 = ri(2, 6), b = ri(20, 40), d2 = ri(2, 6), s = [a, b, a + d1, b - d2, a + 2 * d1, b - 2 * d2], n = a + 3 * d1; return seriesQ(s, n, "Two series alternate: " + [a, a + d1, a + 2 * d1].join(", ") + " (add " + d1 + ") and " + [b, b - d2, b - 2 * d2].join(", ") + " (subtract " + d2 + "). Next is from the first series: " + n + ".", [b - 3 * d2, n + 1, n - 1, n + d1]); },
    function () { var n0 = ri(1, 3), s = [0, 1, 2, 3, 4].map(function (i) { return Math.pow(n0 + i, 3); }), m = n0 + 5; return seriesQ(s, m * m * m, "Cubes: " + n0 + "³, ..., next is " + m + "³ = " + m * m * m + ".", [m * m * m - 1, m * m * m + m, m * m * m - m * m, m * m * 10]); },
    function () { var P = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53], st = ri(0, 9), s = P.slice(st, st + 5), n = P[st + 5]; return seriesQ(s, n, "Consecutive prime numbers. The next prime after " + s[4] + " is " + n + ".", [n - 1, n + 1, n + 2, s[4] + 2 === n ? n + 4 : s[4] + 2]); },
    function () { var a = ri(1, 3), s = [a]; for (var i = 1; i < 5; i++) s.push(s[i - 1] * (i + 1)); var n = s[4] * 6; return seriesQ(s, n, "Multiply by 2, 3, 4, 5, then 6: " + com(s[4]) + " × 6 = " + com(n) + ".", [s[4] * 5, n + s[4], n - 6, s[4] * 7]); }
  ];

  var FRACS = [
    function () {
      var dens = [2, 3, 4, 5, 6, 8, 10, 12], a, b, c, r;
      for (var g = 0; g < 100; g++) { a = F(ri(1, 5), pick(dens)); b = F(ri(1, 5), pick(dens)); c = F(ri(1, 3), pick(dens)); if (fv(a) < 1 && fv(b) < 1 && fv(c) < 1) { r = fsub(fadd(a, b), c); if (r.n > 0 && r.d > 1) break; } }
      var L = lcm(lcm(a.d, b.d), c.d);
      return mk(FR, fs(a) + " + " + fs(b) + " − " + fs(c) + " = ____", fs(r),
        [fs(F(a.n + b.n - c.n || 1, a.d + b.d + c.d)), fs(fadd(fadd(a, b), c)), fs(fadd(r, F(1, L))), fs(fsub(r, F(1, L)).n > 0 ? fsub(r, F(1, L)) : fadd(r, F(2, L))), fs(F(r.d, r.n))],
        "LCD = " + L + ". " + [a, b, c].map(function (f) { return fs(f) + " = " + (f.n * L / f.d) + "/" + L; }).join("; ") + ". " + (a.n * L / a.d) + " + " + (b.n * L / b.d) + " − " + (c.n * L / c.d) + " = " + (r.n * L / r.d) + "/" + L + " = " + fs(r) + ".");
    },
    function () {
      var a = F(ri(1, 3) * 3 + 1, 3), b = F(ri(3, 9), pick([2, 4, 5, 7]));
      if (fv(b) < 1) b = F(b.n + b.d * 1, b.d);
      var r = fmul(a, b);
      return mk(FR, fs(a) + " × " + fs(b) + " = ____", fs(r), [fs(fadd(r, F(1, 2))), fs(fsub(r, F(1, 3)).n > 0 ? fsub(r, F(1, 3)) : fadd(r, F(2, 3))), fs(fdiv(a, b)), fs(fadd(a, b))],
        "Convert to improper fractions: " + a.n + "/" + a.d + " × " + b.n + "/" + b.d + " = " + (a.n * b.n) + "/" + (a.d * b.d) + " = " + fs(r) + ".");
    },
    function () {
      var a = F(ri(3, 15), 2), b = F(pick([1, 3]), pick([4, 8])), r = fdiv(a, b);
      return mk(FR, fs(a) + " ÷ " + fs(b) + " = ____", fs(r), [fs(fmul(a, b)), fs(fadd(r, F(2, 1))), fs(fsub(r, F(2, 1)).n > 0 ? fsub(r, F(2, 1)) : fadd(r, F(3, 1))), fs(fdiv(b, a))],
        "Dividing by " + fs(b) + " is the same as multiplying by its reciprocal " + b.d + "/" + b.n + ": " + a.n + "/" + a.d + " × " + b.d + "/" + b.n + " = " + fs(r) + ".");
    },
    function () {
      var fr = [], vals = {}, g = 0;
      while (fr.length < 5 && g++ < 500) { var d = ri(5, 20), n = ri(Math.ceil(d * 0.52), Math.floor(d * 0.82)), f = F(n, d), k = fv(f).toFixed(6); if (!vals[k] && f.d > 2) { vals[k] = 1; fr.push(f); } }
      var greatest = ri(0, 1) === 0, best = fr.slice().sort(function (x, y) { return fv(y) - fv(x); })[greatest ? 0 : 4];
      return mk(FR, "Which of the following fractions has the " + (greatest ? "GREATEST" : "LEAST") + " value?", fs(best), fr.filter(function (f) { return f !== best; }).map(fs),
        "In decimals: " + fr.map(function (f) { return fs(f) + " ≈ " + fv(f).toFixed(3); }).join("; ") + ". The " + (greatest ? "greatest" : "least") + " is " + fs(best) + ".");
    },
    function () {
      var h = pick([1, 2, 3]), m = ri(1, 11) * 5 * h; if (m % 60 === 0) m += 5;
      var r = F(m, 60 * h);
      return mk(FR, "What fraction of " + h + " hour" + (h > 1 ? "s" : "") + " is " + m + " minutes?", fs(r), [fs(F(m, 100 * h)), fs(F(m + 5, 60 * h)), fs(F(Math.max(5, m - 5), 60 * h)), fs(F(60 * h, m))],
        h + " hour" + (h > 1 ? "s" : "") + " = " + 60 * h + " minutes. " + m + "/" + 60 * h + " = " + fs(r) + ".");
    },
    function () {
      var fs_ = [F(1, 4), F(1, 3), F(1, 2), F(2, 3), F(3, 4), F(3, 5), F(2, 5), F(4, 5), F(5, 6), F(1, 6)], p, q, g = 0;
      do { p = pick(fs_); q = pick(fs_); } while (fv(p) <= fv(q) && g++ < 100);
      var diff = fsub(p, q), C = lcm(p.d, q.d) * ri(2, 8) * (diff.d / gcd(diff.d, lcm(p.d, q.d)) || 1);
      var Lt = C * diff.n / diff.d;
      return mk(FR, "A water tank is " + fs(p) + " full. After " + com(Lt) + " liters are used, it is " + fs(q) + " full. What is the capacity of the tank?", com(C) + " liters",
        numW(C, [Lt / fv(p), Lt / fv(q), C + Lt, Math.round(C * 1.2)], lcm(p.d, q.d), function (v) { return com(v) + " liters"; }),
        "Fraction used = " + fs(p) + " − " + fs(q) + " = " + fs(diff) + ". Capacity = " + com(Lt) + " ÷ " + fs(diff) + " = " + com(Lt) + " × " + diff.d + "/" + diff.n + " = " + com(C) + " liters.");
    },
    function () {
      var a = F(ri(1, 4), pick([5, 6, 8])), b = F(ri(1, 2), pick([3, 4])); if (a.n >= a.d) a = F(1, a.d);
      var N = a.d * b.d * ri(2, 6), r = N * a.n / a.d * b.n / b.d;
      return mk(FR, "What is " + fs(a) + " of " + fs(b) + " of " + com(N) + "?", com(r), numW(r, [N * fv(a), N * fv(b), r * 2, N * (fv(a) + fv(b))], Math.max(1, Math.round(r / 6))),
        fs(b) + " of " + com(N) + " = " + com(N * fv(b)) + ". Then " + fs(a) + " of " + com(N * fv(b)) + " = " + com(r) + ".");
    },
    function () {
      var list = [[0.125, F(1, 8)], [0.375, F(3, 8)], [0.625, F(5, 8)], [0.875, F(7, 8)], [0.45, F(9, 20)], [0.35, F(7, 20)], [0.24, F(6, 25)], [0.16, F(4, 25)], [0.85, F(17, 20)], [0.0625, F(1, 16)]];
      var it = pick(list);
      return mk(FR, "Express " + it[0] + " as a fraction in lowest terms.", fs(it[1]), [fs(F(it[1].n + 1, it[1].d)), fs(F(it[1].n, it[1].d + 2)), Math.round(it[0] * 100) + "/1000", fs(F(it[1].d - it[1].n, it[1].d)) === fs(it[1]) ? "1/3" : fs(F(it[1].d - it[1].n, it[1].d))],
        it[0] + " = " + Math.round(it[0] * 10000) + "/10000 = " + fs(it[1]) + " (in lowest terms).");
    }
  ];

  var PCTS = [
    function () { var p = pick([12, 15, 18, 24, 35, 45, 65, 75, 125, 150]), N = ri(5, 60) * 20, r = p * N / 100; return mk(PC, "What is " + p + "% of " + com(N) + "?", com(r), numW(r, [N / p, r + N / 10, r - N / 20, (p + 10) * N / 100], Math.max(1, r / 12)), p + "% of " + com(N) + " = " + (p / 100) + " × " + com(N) + " = " + com(r) + "."); },
    function () {
      var A, p, B, g = 0; do { A = pick([40, 50, 80, 120, 200, 250, 400, 500]); p = pick([5, 10, 12.5, 15, 20, 25, 30, 40, 60]); B = A * (1 + p / 100); } while (B % 1 && g++ < 50);
      var item = pick(["a kilo of rice", "a liter of gasoline", "a bus fare", "a box of bond paper", "a sack of cement"]);
      return mk(PC, "The price of " + item + " increased from " + peso(A) + " to " + peso(B) + ". What is the percent increase?", pct(p),
        numW(p, [round((B - A) / B * 100, 1), p + 5, p - 2.5, B - A], 2.5, function (v) { return pct(round(v, 1)); }),
        "Increase = " + peso(B) + " − " + peso(A) + " = " + peso(B - A) + ". Percent = " + com(B - A) + " ÷ " + com(A) + " × 100% = " + pct(p) + ".");
    },
    function () { var d = pick([10, 15, 20, 25, 30, 40]), O = ri(5, 200) * 100, S = O * (100 - d) / 100; var item = pick(["printer", "office chair", "laptop", "filing cabinet", "electric fan"]); return mk(PC, "After a " + d + "% discount, " + (/^[aeiou]/.test(item) ? "an " : "a ") + item + " costs " + peso(S) + ". What was its original price?", peso(O), numW(O, [S * (1 + d / 100), O + 500, O - 200, S + d * 10], 100, peso), "Sale price = " + (100 - d) + "% of original. Original = " + peso(S) + " ÷ " + ((100 - d) / 100) + " = " + peso(O) + "."); },
    function () { var a = pick([10, 20, 25, 30]), b = pick([10, 15, 20]), r = 100 - (100 - a) * (100 - b) / 100; return mk(PC, "Two successive discounts of " + a + "% and " + b + "% are equivalent to a single discount of", pct(r), numW(r, [a + b, a + b - 1, r + 1, r - 2], 1, function (v) { return pct(round(v, 2)); }), "After " + a + "% off, " + (100 - a) + "% remains; after " + b + "% more, " + (100 - b) + "% of that remains: " + ((100 - a) / 100) + " × " + ((100 - b) / 100) + " = " + round((100 - a) * (100 - b) / 10000, 4) + ". Single discount = 100% − " + pct(100 - r) + " = " + pct(r) + "."); },
    function () { var S = ri(15, 60) * 1000, p = pick([10, 20, 25]), r = S * (1 + p / 100) * (1 - p / 100); return mk(PC, "An employee's monthly salary of " + peso(S) + " was increased by " + p + "%. Later, the new salary was decreased by " + p + "%. What is the final salary?", peso(r), numW(r, [S, S * (1 + p / 100), S - S * p / 1000, r + 300], 500, peso), "After the increase: " + peso(S) + " × " + (1 + p / 100) + " = " + peso(S * (1 + p / 100)) + ". After the decrease: × " + (1 - p / 100) + " = " + peso(r) + ". (A percent increase followed by the same percent decrease always gives LESS than the original.)"); },
    function () { var p = pick([5, 12.5, 15, 20, 25, 30, 40, 60, 75]), y = pick([40, 48, 64, 80, 120, 160, 240]), x = p * y / 100; if (x % 1) { y = 80; x = p * 0.8; } return mk(PC, com(x) + " is what percent of " + com(y) + "?", pct(p), numW(p, [round(y / x, 2), p + 5, p * 2, p - 5], 5, function (v) { return pct(round(v, 2)); }), com(x) + " ÷ " + com(y) + " × 100% = " + pct(p) + "."); },
    function () { var N, m, k, M, r, g = 0; do { N = pick([40, 50, 60, 80, 100]); m = pick([30, 40, 50, 60]); k = ri(2, 20); M = N * m / 100; r = M / (N + k) * 100; } while ((Math.round(r * 100) !== r * 100 || M % 1) && g++ < 200); return mk(PC, "In an office of " + N + " employees, " + m + "% are male. If " + k + " more FEMALE employees are hired, what percent of the staff will be male?", pct(r), numW(r, [m, M / (N - k) * 100, r + 2, r - 1.5], 2.5, function (v) { return pct(round(v, 2)); }), "Males = " + m + "% × " + N + " = " + M + " (unchanged). New total = " + N + " + " + k + " = " + (N + k) + ". Percent male = " + M + " ÷ " + (N + k) + " × 100% = " + pct(r) + "."); },
    function () { var P = ri(1, 20) * 5000, r = pick([4, 5, 6, 8, 10, 12]), t = pick([1.5, 2, 2.5, 3, 4]), I = P * r / 100 * t; return mk(PC, "How much simple interest will " + peso(P) + " earn at " + r + "% per annum in " + (t % 1 ? Math.floor(t) + " years and 6 months" : t + " years") + "?", peso(I), numW(I, [P * r / 100 * Math.floor(t), P * r / 100, I + P * r / 100, P * r / 100 * (t + 1)], P * r / 400, peso), "I = P × r × t = " + peso(P) + " × " + (r / 100) + " × " + t + " = " + peso(I) + "."); },
    function () { var C = ri(4, 40) * 50, p = pick([10, 20, 25, 30, 40, 50]), S = C * (1 + p / 100); return mk(PC, "A vendor buys an item for " + peso(C) + " and sells it for " + peso(S) + ". What is the percent profit based on cost?", pct(p), numW(p, [round((S - C) / S * 100, 1), p + 5, p - 5, p * 2], 5, function (v) { return pct(round(v, 1)); }), "Profit = " + peso(S - C) + ". Percent profit = " + com(S - C) + " ÷ " + com(C) + " × 100% = " + pct(p) + "."); }
  ];

  var RATIOS = [
    function () { var r = [ri(1, 5), ri(2, 6), ri(3, 7)], t = r[0] + r[1] + r[2], u = ri(2, 12) * 500, T = t * u, w = ri(0, 2), nm = ["A", "B", "C"]; return mk(RT, peso(T) + " is to be divided among A, B, and C in the ratio " + r.join(" : ") + ". How much is " + nm[w] + "'s share?", peso(r[w] * u), numW(r[w] * u, [T / 3, r[(w + 1) % 3] * u, T / r[w], (r[w] + 1) * u], u, peso), "Total parts = " + r.join(" + ") + " = " + t + ". One part = " + peso(T) + " ÷ " + t + " = " + peso(u) + ". " + nm[w] + " = " + r[w] + " × " + peso(u) + " = " + peso(r[w] * u) + "."); },
    function () { var s = pick([25000, 50000, 100000, 200000, 250000]), d = ri(2, 12), km = d * s / 100000; return mk(RT, "On a map with a scale of 1 : " + com(s) + ", two towns are " + d + " cm apart. What is the actual distance between them?", com(km) + " km", numW(km, [km * 10, km / 10, d * s / 1000, km * 2], Math.max(0.5, km / 4), function (v) { return com(v) + " km"; }), "Actual = " + d + " × " + com(s) + " = " + com(d * s) + " cm. 1 km = 100,000 cm, so " + com(d * s) + " cm = " + com(km) + " km."); },
    function () { var w1, d1, w2, g = 0; do { w1 = ri(4, 15); d1 = ri(6, 30); w2 = ri(3, 20); } while ((w1 * d1 % w2 || w1 === w2) && g++ < 300); var r = w1 * d1 / w2; return mk(RT, w1 + " workers can finish a job in " + d1 + " days. At the same rate, how many days will " + w2 + " workers need to finish the same job?", r + " days", numW(r, [w2 * d1 / w1, d1 + w1 - w2, d1 * w2 / w1 + 1, r + 2], 1, function (v) { return com(round(v, 1)) + " days"; }), "Inverse proportion. Total work = " + w1 + " × " + d1 + " = " + w1 * d1 + " worker-days. " + w1 * d1 + " ÷ " + w2 + " = " + r + " days."); },
    function () { var a = ri(2, 6), b = a + ri(1, 4), u = ri(3, 9), T = (a + b) * u; return mk(RT, "The ratio of boys to girls in a class is " + a + " : " + b + ". If there are " + T + " students, how many MORE girls than boys are there?", (b - a) * u, numW((b - a) * u, [b - a, b * u, a * u, (b - a) * u + u], Math.max(1, u - 1)), "Total parts = " + (a + b) + "; one part = " + T + " ÷ " + (a + b) + " = " + u + ". Boys = " + a * u + ", girls = " + b * u + ". Difference = " + (b - a) * u + "."); },
    function () { var a = ri(1, 5), b = ri(2, 6), c = ri(2, 6), d = ri(3, 8); if (a === b) b++; var L = lcm(b, c), A = a * L / b, Bv = L, C = d * L / c, g = gcd(gcd(A, Bv), C); A /= g; Bv /= g; C /= g; var ans = A + " : " + Bv + " : " + C; return mk(RT, "If A : B = " + a + " : " + b + " and B : C = " + c + " : " + d + ", what is A : B : C?", ans, [a + " : " + b + " : " + d, A + " : " + Bv + " : " + (C + 1), (A + 1) + " : " + Bv + " : " + C, a * c + " : " + b + " : " + d, A + " : " + C + " : " + Bv], "Make B equal in both ratios (LCM of " + b + " and " + c + " = " + L + "). A : B = " + a * L / b + " : " + L + "; B : C = " + L + " : " + d * L / c + ". So A : B : C = " + ans + "."); },
    function () { var x = ri(2, 6), p = pick([4, 5, 6, 8, 10]), q = p * ri(2, 4) + pick([0, p / 2]), r = x * q / p; return mk(RT, "A recipe uses " + x + " cups of rice for " + p + " persons. How many cups are needed for " + q + " persons?", com(round(r, 2)) + " cups", numW(round(r, 2), [x * p / q, x + q - p, r + 1, r - 0.5], 0.5, function (v) { return com(round(v, 2)) + " cups"; }), "Direct proportion: " + x + "/" + p + " = n/" + q + " → n = " + x + " × " + q + " ÷ " + p + " = " + com(round(r, 2)) + " cups."); },
    function () { var a = ri(2, 5), u = ri(4, 10), T = (a + 1) * u, milk = a * u, water = u, c = a - 1 >= 1 ? a - 1 : 1; var need = milk / c - water; if (need <= 0 || need % 1) throw new Error("retry"); return mk(RT, "A " + T + "-liter mixture contains milk and water in the ratio " + a + " : 1. How many liters of water must be added to make the ratio " + c + " : 1?", com(need) + " liters", numW(need, [milk / c, need + u, need - 1, u], 1, function (v) { return com(v) + " liters"; }), "Milk = " + milk + " L, water = " + water + " L. For " + c + " : 1, water must be " + milk + " ÷ " + c + " = " + milk / c + " L. Add " + milk / c + " − " + water + " = " + need + " liters."); },
    function () { var n = ri(3, 9), cost = n * ri(8, 25), m = ri(4, 15), r = cost / n * m; return mk(RT, "If " + n + " ballpens cost " + peso(cost) + ", how much do " + m + " ballpens cost?", peso(r), numW(r, [cost + m, cost * m / (n + 1), r + cost / n, r - cost / n], cost / n, peso), "One ballpen = " + peso(cost) + " ÷ " + n + " = " + peso(cost / n) + ". " + m + " ballpens = " + m + " × " + peso(cost / n) + " = " + peso(r) + "."); }
  ];

  var ALGS = [
    function () { var x = ri(-12, 15), a = ri(3, 9), c = ri(1, a - 1), b = ri(-15, 15), d = (a - c) * x + b; return mk(AG, "If " + a + "x " + sgn(b) + " = " + c + "x " + sgn(d) + ", what is the value of x?", x, numW(x, [-x, (d + b) / (a - c), x + 2, (d - b) / (a + c)], 1, null, true), a + "x − " + c + "x = " + d + " " + sgn(-b) + " → " + (a - c) + "x = " + (d - b) + " → x = " + x + "."); },
    function () { var x = ri(1, 12), a = ri(2, 5), b = ri(1, 8), c = a + ri(1, 4), d = c * x - a * (x + b); return mk(AG, "If " + a + "(x + " + b + ") = " + c + "x " + sgn(-d) + ", what is the value of x?", x, numW(x, [x + 1, x - 1, (d + a * b) / (c - a), x + 3], 1, null, true), a + "x + " + a * b + " = " + c + "x " + sgn(-d) + " → " + a * b + " " + sgn(d) + " = " + (c - a) + "x → x = " + x + "."); },
    function () { var x = ri(5, 15), y = ri(1, x - 1); return mk(AG, "If x + y = " + (x + y) + " and x − y = " + (x - y) + ", what is the value of xy?", x * y, numW(x * y, [(x + y) * (x - y), x * y + x, x * y - y, (x + 1) * (y - 1)], 3), "Add the equations: 2x = " + 2 * x + " → x = " + x + ". Then y = " + (x + y) + " − " + x + " = " + y + ". xy = " + x * y + "."); },
    function () { var r1 = ri(1, 6), r2 = ri(r1 + 1, 9), s = r1 + r2, p = r1 * r2; return mk(AG, "What are the roots of x² − " + s + "x + " + p + " = 0?", "x = " + r1 + " or x = " + r2, ["x = −" + r1 + " or x = −" + r2, "x = 1 or x = " + p, "x = " + r1 + " or x = −" + r2, "x = −" + r1 + " or x = " + r2], "Factor: (x − " + r1 + ")(x − " + r2 + ") = 0, so x = " + r1 + " or x = " + r2 + ". (Check: " + r1 + " + " + r2 + " = " + s + ", " + r1 + " × " + r2 + " = " + p + ".)"); },
    function () { var a = ri(1, 4), b = ri(-6, 6), c = ri(-5, 9), k = ri(-4, -1), v = a * k * k + b * k + c; return mk(AG, "If f(x) = " + a + "x² " + sgn(b) + "x " + sgn(c) + ", what is f(" + k + ")?", v, numW(v, [-a * k * k + b * k + c, a * k * k - b * k + c, v + 2, a * k * 2 + b * k + c], 2, null, true), "f(" + k + ") = " + a + "(" + k + ")² " + sgn(b) + "(" + k + ") " + sgn(c) + " = " + a * k * k + " " + sgn(b * k) + " " + sgn(c) + " = " + v + "."); },
    function () { var cnt = pick([3, 4]), even = ri(0, 1), x = ri(5, 40) * 2 + (even ? 0 : 1), S = 0; for (var i = 0; i < cnt; i++) S += x + 2 * i; var big = ri(0, 1), ans = big ? x + 2 * (cnt - 1) : x; return mk(AG, "The sum of " + cnt + " consecutive " + (even ? "EVEN" : "ODD") + " integers is " + S + ". What is the " + (big ? "LARGEST" : "SMALLEST") + " of these integers?", ans, numW(ans, [big ? x : x + 2 * (cnt - 1), S / cnt, ans + 2, ans - 2], 2), "Let them be x, x + 2" + (cnt > 2 ? ", x + 4" : "") + (cnt > 3 ? ", x + 6" : "") + ". " + cnt + "x + " + (cnt * (cnt - 1)) + " = " + S + " → x = " + x + ". The integers are " + Array.from({ length: cnt }, function (_, i) { return x + 2 * i; }).join(", ") + "; the " + (big ? "largest" : "smallest") + " is " + ans + "."); },
    function () { var b = pick([2, 3, 5]), n = b === 2 ? ri(4, 7) : b === 3 ? ri(3, 5) : ri(2, 4), m = ri(1, 3), x = n - m, P = Math.pow(b, n); return mk(AG, "If " + b + "<sup>x + " + m + "</sup> = " + com(P) + ", what is the value of x?", x, numW(x, [n, n + m, x + 1, P / b], 1, null, true), com(P) + " = " + b + "<sup>" + n + "</sup>, so x + " + m + " = " + n + " and x = " + x + "."); },
    function () { var a = ri(2, 9), b = ri(1, 8), s = a + b, p = a * b; return mk(AG, "If (a + b)² = " + s * s + " and ab = " + p + ", what is a² + b²?", s * s - 2 * p, numW(s * s - 2 * p, [s * s + 2 * p, s * s - p, s * s - 4 * p, s * s], 2), "(a + b)² = a² + 2ab + b², so a² + b² = " + s * s + " − 2(" + p + ") = " + (s * s - 2 * p) + "."); },
    function () { var x = ri(1, 9), y = ri(1, 9), a = ri(1, 4), b = ri(1, 4), c = ri(1, 4), d = ri(1, 4); if (a * d === b * c) d++; var e = a * x + b * y, f = c * x + d * y; return mk(AG, "If " + a + "x + " + b + "y = " + e + " and " + c + "x + " + d + "y = " + f + ", what is the value of x?", x, numW(x, [y, x + 1, x - 1, x + y], 1, null, true), "Solve the system (e.g., by elimination): x = " + x + " and y = " + y + ". Check: " + a + "(" + x + ") + " + b + "(" + y + ") = " + e + "; " + c + "(" + x + ") + " + d + "(" + y + ") = " + f + "."); }
  ];

  var WORDS = [
    function () { var k = pick([3, 4]), m = k === 3 ? 2 : pick([2, 3]), s, y, g = 0; do { y = ri(4, 20); s = y * (m - 1) / (k - m); } while ((s % 1 || s < 4 || s > 18) && g++ < 200); var M = k * s; return mk(WP, "A mother is " + k + " times as old as her son. In " + y + " years, she will be " + m + " times as old as her son. How old is the mother now?", M, numW(M, [s, M + y, M - 3, k * (s + 1)], 3), "Let son = s, mother = " + k + "s. In " + y + " years: " + k + "s + " + y + " = " + m + "(s + " + y + ") → " + (k - m) + "s = " + y * (m - 1) + " → s = " + s + ". Mother = " + k + " × " + s + " = " + M + "."); },
    function () { var pr = pick([[6, 3], [4, 12], [10, 15], [6, 12], [20, 30], [8, 24], [3, 6], [5, 20], [9, 18], [12, 24]]), t = pr[0] * pr[1] / (pr[0] + pr[1]); return mk(WP, "Clerk A can encode a batch of forms in " + pr[0] + " hours, and Clerk B can do it in " + pr[1] + " hours. Working together, how long will they take?", t + " hours", numW(t, [(pr[0] + pr[1]) / 2, Math.abs(pr[1] - pr[0]), t + 1, t - 0.5], 0.5, function (v) { return com(round(v, 2)) + " hours"; }), "Rates: 1/" + pr[0] + " + 1/" + pr[1] + " = " + fs(F(pr[0] + pr[1], pr[0] * pr[1])) + " batch per hour. Time = " + (t % 1 ? fs(F(pr[0] * pr[1], pr[0] + pr[1])) + " = " : "") + com(t) + " hours."); },
    function () { var v1 = ri(4, 9) * 10, v2 = ri(3, 8) * 5, t = ri(2, 6), D_ = (v1 + v2) * t; return mk(WP, "Two vehicles leave the same town at the same time, traveling in opposite directions at " + v1 + " kph and " + v2 + " kph. After how many hours will they be " + com(D_) + " km apart?", t + " hours", numW(t, [D_ / (v1 - v2), t + 0.5, t - 0.5, t + 1], 0.5, function (v) { return com(round(v, 2)) + " hours"; }), "Moving apart, speeds add: " + v1 + " + " + v2 + " = " + (v1 + v2) + " kph. Time = " + com(D_) + " ÷ " + (v1 + v2) + " = " + t + " hours."); },
    function () { var lo = pick([1, 5]), hi = lo === 1 ? 5 : 10, n = ri(15, 40), h = ri(3, n - 3), V = lo * (n - h) + hi * h; return mk(WP, "A cashier has " + n + " coins consisting of " + peso(lo) + " and " + peso(hi) + " coins with a total value of " + peso(V) + ". How many " + peso(hi) + " coins are there?", h, numW(h, [n - h, h + 1, h - 1, h + 2], 1), "Let t = number of " + peso(hi) + " coins. " + lo + "(" + n + " − t) + " + hi + "t = " + V + " → " + lo * n + " + " + (hi - lo) + "t = " + V + " → t = " + h + "."); },
    function () { var n = ri(4, 8), A = ri(15, 40), B = A - ri(1, 4), x = n * A - (n - 1) * B; return mk(WP, "The average of " + n + " numbers is " + A + ". When one number is removed, the average of the rest becomes " + B + ". What number was removed?", x, numW(x, [A - B, A + B, x + n, x - (n - 1)], 2), "Sum of " + n + " = " + n + " × " + A + " = " + n * A + ". Sum of " + (n - 1) + " = " + (n - 1) + " × " + B + " = " + (n - 1) * B + ". Removed = " + x + "."); },
    function () { var C = ri(4, 30) * 100, m = pick([20, 25, 30, 40, 50]), d = pick([10, 20]), P = C * (1 + m / 100) * (1 - d / 100) - C; if (P <= 0) return WORDS[4](); return mk(WP, "A store buys an item for " + peso(C) + ", marks it up by " + m + "% of the cost, then gives a " + d + "% discount on the marked price. How much is the profit?", peso(P), numW(P, [C * (m - d) / 100, C * m / 100, P + C * 0.05, C * (1 + m / 100) * d / 100], C / 20, peso), "Marked price = " + peso(C) + " × " + (1 + m / 100) + " = " + peso(C * (1 + m / 100)) + ". Sale price = × " + (1 - d / 100) + " = " + peso(C * (1 + m / 100) * (1 - d / 100)) + ". Profit = " + peso(P) + "."); },
    function () { var h = ri(1, 11), m = pick([10, 15, 20, 30, 40, 45, 50]), ang = Math.abs(30 * h - 5.5 * m); if (ang > 180) ang = 360 - ang; return mk(WP, "What is the smaller angle between the hour hand and the minute hand of a clock at " + h + ":" + ("0" + m).slice(-2) + "?", com(ang) + "°", numW(ang, [Math.abs(30 * h - 6 * m) > 180 ? 360 - Math.abs(30 * h - 6 * m) : Math.abs(30 * h - 6 * m), ang + 15, 360 - ang, ang + 30], 7.5, function (v) { return com(v) + "°"; }), "Minute hand = " + m + " × 6 = " + 6 * m + "°. Hour hand = " + h + " × 30 + " + m + " × 0.5 = " + (30 * h + m / 2) + "°. Difference = " + Math.abs(30 * h - 5.5 * m) + "°" + (Math.abs(30 * h - 5.5 * m) > 180 ? "; smaller angle = 360 − " + Math.abs(30 * h - 5.5 * m) + " = " + ang + "°" : "") + "."); },
    function () { var T = ri(5, 20) * 20000, r1 = pick([4, 5, 6]), r2 = r1 + pick([2, 3, 4]), x = ri(1, T / 10000 - 1) * 10000, I = x * r2 / 100 + (T - x) * r1 / 100; return mk(WP, "Part of " + peso(T) + " was invested at " + r1 + "% and the rest at " + r2 + "% simple annual interest. The total annual interest is " + peso(I) + ". How much was invested at " + r2 + "%?", peso(x), numW(x, [T - x, x + 10000, x - 10000, T / 2], 5000, peso), "Let x = amount at " + r2 + "%. " + r2 / 100 + "x + " + r1 / 100 + "(" + com(T) + " − x) = " + com(I) + " → " + round((r2 - r1) / 100, 2) + "x = " + com(I - T * r1 / 100) + " → x = " + peso(x) + "."); },
    function () { var w = ri(5, 25), d = ri(2, 10), l = w + d, P = 2 * (w + l); return mk(WP, "A rectangular lot has a perimeter of " + P + " meters. Its length is " + d + " meters more than its width. What is its area?", com(w * l) + " square meters", numW(w * l, [w * w, l * l, (w + 1) * (l + 1), P * d], d, function (v) { return com(v) + " square meters"; }), "2(w + w + " + d + ") = " + P + " → 2w + " + d + " = " + P / 2 + " → w = " + w + ", length = " + l + ". Area = " + w + " × " + l + " = " + w * l + " m²."); },
    function () { var r = ri(3, 6), b = ri(3, 7), gg = ri(3, 7), T = r + b + gg, col = pick(["red", "blue"]), c = col === "red" ? r : b, P = F(c * (c - 1), T * (T - 1)); return mk(WP, "A box contains " + r + " red, " + b + " blue, and " + gg + " green balls. Two balls are drawn one after the other WITHOUT replacement. What is the probability that both are " + col + "?", fs(P), [fs(F(c * c, T * T)), fs(F(c, T)), fs(F(c * (c - 1), T * T)), fs(F(2 * c, T * (T - 1))), fs(F(c - 1, T - 1))], "P = " + c + "/" + T + " × " + (c - 1) + "/" + (T - 1) + " = " + c * (c - 1) + "/" + T * (T - 1) + " = " + fs(P) + "."); },
    function () { var pr = pick([[4, 6], [3, 6], [6, 10], [4, 12], [2, 3], [6, 12], [8, 24], [10, 15]]), t = pr[0] * pr[1] / (pr[1] - pr[0]); return mk(WP, "An inlet pipe can fill a tank in " + pr[0] + " hours; a drain can empty the full tank in " + pr[1] + " hours. If the tank is empty and both are opened, how long will it take to fill the tank?", com(t) + " hours", numW(t, [pr[0] * pr[1] / (pr[0] + pr[1]), pr[1] - pr[0], t + 2, t - 1], 1, function (v) { return com(round(v, 2)) + " hours"; }), "Net rate = 1/" + pr[0] + " − 1/" + pr[1] + " = " + fs(F(pr[1] - pr[0], pr[0] * pr[1])) + " tank per hour. Time = " + t + " hours."); },
    function () { var v = pick([10, 15, 20, 25]), t = pick([10, 12, 15, 16, 20, 24]), tot = v * t, L = ri(5, Math.floor(tot / 50) - 1) * 25, Bl = tot - L; if (Bl <= 0) return WORDS[2](); var kph = v * 3.6; return mk(WP, "A train " + L + " meters long completely crosses a bridge " + Bl + " meters long in " + t + " seconds. What is the speed of the train in kph?", com(kph) + " kph", numW(kph, [L / t * 3.6, Bl / t * 3.6, v, kph + 18], 9, function (v2) { return com(round(v2, 1)) + " kph"; }), "Distance = train + bridge = " + L + " + " + Bl + " = " + tot + " m. Speed = " + tot + " ÷ " + t + " = " + v + " m/s = " + v + " × 3.6 = " + com(kph) + " kph."); },
    function () { var v1 = ri(4, 8) * 10, h = ri(1, 3), v2 = v1 + pick([10, 20, 30]), t = v1 * h / (v2 - v1); if (t % 0.5) return WORDS[2](); return mk(WP, "A car leaves a town at " + v1 + " kph. " + h + " hour" + (h > 1 ? "s" : "") + " later, a second car leaves the same town on the same road at " + v2 + " kph. How many hours after it starts will the second car overtake the first?", com(t) + " hours", numW(t, [t + h, v1 * h / v2, t - 0.5, t * 2], 0.5, function (v) { return com(round(v, 2)) + " hours"; }), "Head start = " + v1 + " × " + h + " = " + v1 * h + " km. Closing speed = " + v2 + " − " + v1 + " = " + (v2 - v1) + " kph. Time = " + v1 * h + " ÷ " + (v2 - v1) + " = " + com(t) + " hours."); },
    function () { var v = ri(4, 9) * 10, t = ri(2, 5), t2 = t + pick([1.5, 2.5, 3, 0.5]), d = v * t, d2 = v * t2; return mk(WP, "A bus travels " + d + " km in " + t + " hours. At the same speed, how far will it travel in " + t2 + " hours?", com(d2) + " km", numW(d2, [d + v, d * t2, d2 + v / 2, d2 - v], v / 2, function (x) { return com(x) + " km"; }), "Speed = " + d + " ÷ " + t + " = " + v + " kph. Distance = " + v + " × " + t2 + " = " + com(d2) + " km."); }
  ];

  function runAll(list, n) {
    return sample(list, n).map(function (f) {
      for (var t = 0; t < 8; t++) { try { return f(); } catch (e) { /* regenerate on rare collisions */ } }
      return list[0]();
    });
  }
  function partIX() {
    var o = [];
    runAll(SERIES, 8).forEach(function (q) { o.push(q); });
    runAll(FRACS, 7).forEach(function (q) { o.push(q); });
    runAll(PCTS, 8).forEach(function (q) { o.push(q); });
    runAll(RATIOS, 7).forEach(function (q) { o.push(q); });
    runAll(ALGS, 8).forEach(function (q) { o.push(q); });
    runAll(WORDS, 12).forEach(function (q) { o.push(q); });
    o.forEach(function (q) { q.dir = DIR.num; });
    return o;
  }

  /* ======================================================================
     PUBLIC API
     ====================================================================== */
  D.PARTS = [
    { id: "I", name: "Graphs, Charts, Tables, and Data Interpretation", n: 10, make: partI },
    { id: "II", name: "Vocabulary: Synonyms and Antonyms", n: 20, make: partII },
    { id: "III", name: "Idiomatic Expressions, Grammar, and Correct Spelling", n: 20, make: partIII },
    { id: "IV", name: "Analogy, Analytical Ability, and Logical Reasoning", n: 20, make: partIV },
    { id: "V", name: "Reading Comprehension (English and Filipino)", n: 20, make: partV },
    { id: "VI", name: "Paragraph Organization", n: 15, make: partVI },
    { id: "VII", name: "Clerical Operations", n: 10, make: partVII },
    { id: "VIII", name: "Philippine Constitution, General Information, RA 6713, Human Rights, Peace, and Environment", n: 15, make: partVIII },
    { id: "IX", name: "Numerical Reasoning", n: 50, make: partIX }
  ];
  function safePart(p) {
    for (var t = 0; t < 5; t++) {
      try { var qs = p.make(); if (qs.length === p.n) return qs; } catch (e) { if (t === 4) throw e; }
    }
    return p.make();
  }
  // Build an exam. partIds: array of part ids, or null for the full 180-item exam.
  D.buildExam = function (partIds) {
    var parts = D.PARTS.filter(function (p) { return !partIds || partIds.indexOf(p.id) >= 0; });
    var qs = [];
    parts.forEach(function (p) {
      safePart(p).forEach(function (q) { q.part = p.id; q.partName = p.name; qs.push(q); });
    });
    commitSeen();
    return qs;
  };
  D._util = { ri: ri, pick: pick, shuffle: shuffle };
})();
