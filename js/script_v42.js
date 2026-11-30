/* ============================================================
   V4.2 · 产业博弈版（在 V4.1 基础上加：开场论点 / Period IV / 三个 case families / 行为者）
   订单簿（6 线，随机 2 个特质）→ 接单 → 开工（选项随机成色）
   → 运输（船期 + 事件）→ 验收；一局最多 3 单
   ============================================================ */
(function () {
  "use strict";

  var D = window.V42_DATA;
  var S = window.SITE_DATA || { cases: [] };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function bi(t) { return t ? t.en : ""; }
  function zh(t) { return t ? t.en : ""; }
  function en(t) { return t ? t.en : ""; }
  function money(n) { return (n < 0 ? "−" : "") + Math.abs(n).toLocaleString("en-US"); }
  function stars(n) { var s = ""; for (var i = 0; i < 5; i++) s += i < n ? "★" : "☆"; return s; }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function lineById(id) { return D.lines.filter(function (l) { return l.id === id; })[0] || null; }
  function caseOf(line) { return (S.cases || []).filter(function (c) { return c.id === line.caseId; })[0] || null; }
  function clientOf() { return D.clientTypes.filter(function (c) { return c.id === state.clientId; })[0] || D.clientTypes[0]; }
  function shipOf() { return D.shipping.filter(function (s) { return s.id === state.shipId; })[0] || null; }
  function eventOf() { return state.event ? D.events.filter(function (e) { return e.id === state.event; })[0] : null; }
  function tag(field) {
    if (!field || field.sourceStatus === "human-verified") return "";
    return ' <span class="v3-tag">(to be verified)</span>';
  }
  function pickTraits(n) {
    var pool = D.traits.slice();
    var out = [];
    while (out.length < n && pool.length) {
      out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    }
    return out;
  }

  /* ---------- V4.2 argument / period / case families ---------- */
  var ARGUMENT = "Art knowledge crossed cultures as a commodity only when the producing side institutionalized its adaptation — selection, translation, repeat orders.";
  var PERIOD = "IV · Enlightenment & Industrial Modernity (late 17th century–1945)";
  var ACTORS = "European client · supercargo · Hong merchant · Jingdezhen potter · Canton painter · ship's captain";
  function familyOf(l) {
    if (l.id === "armorial-porcelain" || l.id === "armorial-service") return "Armorial porcelain";
    if (l.id === "export-painting" || l.id === "reverse-glass") return "Export painting";
    return "Fans & lacquer";
  }

  var state = {
    lineId: null,
    stage: 1,
    round: 1,
    selected: [],
    clientId: "strict",
    shipId: null,
    event: null,
    bank: D.ui.startFunds,
    craftBase: D.ui.craftStart,
    rep: D.ui.repStart,
    anim: 0,
    bookTraits: {},
    traits: [],
    rolls: {}
  };

  /* ---------- 存档（V4 新增） ---------- */
  var SAVE_KEY = "v42-order-translator";
  function saveState() {
    try {
      if (!state.lineId) return;
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        lineId: state.lineId, stage: state.stage, round: state.round,
        selected: state.selected, clientId: state.clientId,
        shipId: state.shipId, event: state.event,
        bank: state.bank, craftBase: state.craftBase, rep: state.rep,
        traits: state.traits, rolls: state.rolls, bookTraits: state.bookTraits
      }));
    } catch (e) {}
  }
  function loadSaved() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function clearSaved() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
  }

  /* ---------- 怎么玩（V4 新增） ---------- */
  function initHelp() {
    var modal = $("#v4-help"), btn = $("#v4-help-btn"), close = $("#v4-help-close");
    if (!modal || !btn || !close) return;
    function open() { modal.hidden = false; close.focus(); }
    function shut() { modal.hidden = true; btn.focus(); }
    btn.onclick = open;
    close.onclick = shut;
    modal.onclick = function (e) { if (e.target === modal) shut(); };
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) shut();
    });
    var seen = false;
    try { seen = localStorage.getItem("v42-help-seen") === "1"; } catch (e) {}
    if (!seen) {
      open();
      try { localStorage.setItem("v42-help-seen", "1"); } catch (e) {}
    }
  }

  function renderContinue(saved) {
    var el = $("#v4-continue");
    if (!el) return;
    var l = lineById(saved.lineId);
    if (!l) { clearSaved(); return; }
    el.innerHTML = '<div class="v4-continue-bar">' +
      '<span>Unfinished run: order ' + saved.round + ' of ' + D.ui.maxRounds + ' · ' + zh(l.title) + '</span>' +
      '<button type="button" class="v3-btn primary" id="v4-resume">Continue</button>' +
      '<button type="button" class="v3-btn" id="v4-discard">Clear</button>' +
    '</div>';
    $("#v4-resume").onclick = function () { restoreSaved(saved); };
    $("#v4-discard").onclick = function () { clearSaved(); el.innerHTML = ""; };
  }

  function restoreSaved(saved) {
    state.lineId = saved.lineId;
    state.stage = saved.stage || 1;
    state.round = saved.round || 1;
    state.selected = saved.selected || [];
    state.clientId = saved.clientId || "strict";
    state.shipId = saved.shipId || null;
    state.event = saved.event || null;
    state.bank = typeof saved.bank === "number" ? saved.bank : D.ui.startFunds;
    state.craftBase = typeof saved.craftBase === "number" ? saved.craftBase : D.ui.craftStart;
    state.rep = typeof saved.rep === "number" ? saved.rep : D.ui.repStart;
    state.traits = saved.traits || pickTraits(2);
    state.rolls = saved.rolls || {};
    state.bookTraits = saved.bookTraits || state.bookTraits;
    var l = lineById(state.lineId);
    if (!l) return;
    $("#v3-book").hidden = true;
    $("#v3-game").hidden = false;
    $("#v3-stage-title").textContent = zh(l.title) + " · " + en(l.title);
    renderGame();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* 这一单证明了什么（V4 新增） */
  function proofLine(s) {
    var pts = [];
    if (state.selected.indexOf("perfect") !== -1) pts.push("perfect copying buys satisfaction but not automatically a market premium");
    if (state.selected.indexOf("adapt") !== -1) pts.push("adaptation builds craft but loses the print's modelling");
    if (state.selected.indexOf("add") !== -1) pts.push("cheap borders buy market appeal at the cost of satisfaction");
    if (state.selected.indexOf("omit") !== -1) pts.push("saved labour turns into return risk");
    if (state.selected.indexOf("integrate") !== -1) pts.push("a reusable kit turns this order into the next one's starting point");
    if (s.repeat) pts.push("stars and profit clear the bar, so the client reorders next year — this is lasting integration");
    if (s.stars <= 2) pts.push("too few stars mean a deduction and a return — aesthetic judgement becomes economic loss");
    return pts.length ? pts.join("; ") + "." : "No substantive adaptation: the client receives an ordinary copy.";
  }

  /* ---------- 数字滚动 ---------- */
  function animateNumber(el, from, to) {
    if (!el) return;
    var token = ++state.anim;
    var t0 = performance.now();
    function frame(now) {
      if (token !== state.anim) return;
      var k = Math.min(1, (now - t0) / 340);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = money(Math.round(from + (to - from) * eased));
      if (k < 1) requestAnimationFrame(frame);
      else el.textContent = money(to);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- 特质加成 ---------- */
  function tsum(key) { return state.traits.reduce(function (s, t) { return s + (t[key] || 0); }, 0); }
  function tmul(key) { return state.traits.reduce(function (s, t) { return s * (t[key] || 1); }, 1); }
  function depositNow() { return D.ui.deposit + tsum("deposit"); }
  function baseCostNow() { return D.ui.baseCost + tsum("baseCost"); }
  function traitShip() { return tsum("shipCost"); }

  /* ---------- 数值 ---------- */
  function opt(id) { var l = lineById(state.lineId); return l ? l.options.filter(function (o) { return o.id === id; })[0] : null; }
  function rollOf(o) { return state.rolls[o.id] || { costMul: 1, satJ: 0, craftJ: 0, q: "—" }; }
  function costOf(o) {
    var r = rollOf(o);
    var mul = r.costMul * (o.id === "perfect" ? tmul("perfectCostMul") : 1);
    return Math.round(o.cost * mul);
  }
  function satOf(o) { return o.sat + rollOf(o).satJ; }
  function craftOf(o) { return o.craft + rollOf(o).craftJ; }
  function optionCost() { return state.selected.reduce(function (s, id) { var o = opt(id); return s + (o ? costOf(o) : 0); }, 0); }
  function shipCost() { var s = shipOf(); return (s ? s.cost : 0) + (s ? traitShip() : 0); }
  function eventCost() { var e = eventOf(); return e ? (e.effect.cost || 0) : 0; }
  function costNow() { return optionCost() + shipCost() + eventCost(); }
  function craftNow() { return clamp(state.craftBase + state.selected.reduce(function (s, id) { var o = opt(id); return s + (o ? craftOf(o) : 0); }, 0), 0, D.ui.craftMax); }
  function satNow() {
    var c = clientOf();
    var s = state.selected.reduce(function (sum, id) { var o = opt(id); return sum + (o ? satOf(o) : 0); }, 0);
    var sh = shipOf(); if (sh) s += sh.sat;
    var ev = eventOf(); if (ev) s += ev.effect.sat || 0;
    s += c.satBonus + tsum("sat");
    if (state.selected.some(function (id) { var o = opt(id); return o && o.redLine; })) s -= c.redPenalty;
    return s;
  }
  function marketNow() { return Math.round(state.selected.reduce(function (s, id) { var o = opt(id); return s + (o ? o.market : 0); }, 0) * clientOf().marketMul); }
  function fundsNow() { return state.bank + depositNow() - costNow(); }
  function starsFor(sat) { return sat >= 5 ? 5 : sat >= 3 ? 4 : sat >= 1 ? 3 : sat >= -1 ? 2 : 1; }

  /* ---------- 订单簿 ---------- */
  function traitChips(traits) {
    return traits.map(function (t) {
      return '<span class="v3-trait" title="' + zh(t.desc) + '">' + zh(t.label) + '</span>';
    }).join("");
  }

  function renderBook() {
    var root = $("#v3-orders");
    D.lines.forEach(function (l) {
      if (!state.bookTraits[l.id]) state.bookTraits[l.id] = pickTraits(2);
    });
    root.innerHTML = D.lines.map(function (l) {
      var diff = "";
      for (var i = 0; i < 5; i++) diff += i < l.difficulty ? "◆" : "◇";
      var traits = state.bookTraits[l.id];
      return '<article class="v3-order" data-line="' + l.id + '">' +
        '<div class="v3-order-cover"><img src="' + l.cover + '" alt="' + zh(l.title) + '" loading="lazy" decoding="async"></div>' +
        '<div class="v3-order-top"><span class="v3-roman">' + l.roman + '</span><span class="v3-era">' + l.tag + '</span></div>' +
        '<p class="v42-family">Case family · ' + familyOf(l) + '</p>' +
        '<h3>' + zh(l.title) + '</h3>' +
        '<div class="v3-traits">' + traitChips(traits) + '</div>' +
        '<dl class="v3-order-meta">' +
          '<div><dt>Technique</dt><dd>' + bi(l.technique) + '</dd></div>' +
          '<div><dt>Craft required</dt><dd class="v3-diff">' + diff + '</dd></div>' +
        '</dl>' +
        '<p class="v3-order-red"><b>Red line</b>' + bi(l.redLine) + '</p>' +
        '<div class="v3-order-foot">' +
          '<span class="v3-order-price">Base price ' + money(l.basePrice) + ' ' + zh(D.ui.currency) + '</span>' +
          '<button type="button" class="v3-btn primary" data-take="' + l.id + '">Take this order →</button>' +
        '</div>' +
      '</article>';
    }).join("");
    $$("[data-take]", root).forEach(function (b) { b.onclick = function () { startLine(b.getAttribute("data-take")); }; });
    saveState();
  }

  function startLine(id) {
    state.lineId = id;
    state.stage = 1;
    state.round = 1;
    state.selected = [];
    state.clientId = "strict";
    state.shipId = null;
    state.event = null;
    state.bank = D.ui.startFunds;
    state.rep = D.ui.repStart;
    state.traits = (state.bookTraits[id] || pickTraits(2)).slice();
    state.rolls = {};
    state.craftBase = clamp(D.ui.craftStart + tsum("craft"), 0, D.ui.craftMax);
    $("#v3-book").hidden = true;
    $("#v3-game").hidden = false;
    var l = lineById(id);
    $("#v3-stage-title").textContent = zh(l.title) + " · " + en(l.title);
    renderGame();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function backToBook() {
    $("#v3-game").hidden = true;
    $("#v3-book").hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- 游戏屏 ---------- */
  function renderGame() { renderSteps(); renderScene(); renderPanel(); saveState(); }

  function renderSteps() {
    $("#v3-steps").innerHTML = D.copy.stages.map(function (s, i) {
      var n = i + 1;
      var cls = "v3-step" + (n === state.stage ? " is-current" : "") + (n < state.stage ? " is-done" : "");
      return '<li class="' + cls + '"><b>' + (n < state.stage ? "✓" : n) + '</b><span>' + s.zh + '<em>' + s.en + '</em></span></li>';
    }).join("");
  }

  function renderScene() {
    var l = lineById(state.lineId);
    var key = "stage" + Math.min(state.stage, 3);
    var img = l.images[key];
    $("#v3-image").loading = "lazy";
    $("#v3-image").decoding = "async";
    $("#v3-image").src = img.src;
    $("#v3-image").alt = img.alt;
    $("#v3-caption").innerHTML = '<b>' + D.copy.stages[state.stage - 1].zh + '</b> — ' + zh(img.caption);
  }

  function statsHTML() {
    var craft = craftNow();
    var redTouched = state.selected.some(function (id) { var o = opt(id); return o && o.redLine; });
    return '<div class="v3-stats">' +
      '<div class="v3-stat"><span>Order ' + state.round + ' / ' + D.ui.maxRounds + ' · Funds</span><b id="v3-funds">' + money(fundsNow()) + '</b></div>' +
      '<div class="v3-stat"><span>Craft</span><b>' + craft + ' / ' + D.ui.craftMax + '</b>' +
        '<div class="v3-meter"><i style="width:' + Math.round(craft / D.ui.craftMax * 100) + '%"></i></div></div>' +
      '<div class="v3-stat"><span>Reputation</span><b>' + state.rep + '</b></div>' +
      '<div class="v3-stat v3-stat-red"><span>Client red line</span><p>' + bi(lineById(state.lineId).redLine) + '</p>' +
        (redTouched ? '<em class="v3-alert">⚠ Crossed (satisfaction −' + clientOf().redPenalty + ')</em>' : '') + '</div>' +
      '<div class="v3-stat"><span>Projected satisfaction</span><b class="v3-stars">' + stars(starsFor(satNow())) + '</b></div>' +
    '</div>';
  }

  function panelTraits() {
    return '<div class="v3-traits v3-traits-inline">' + traitChips(state.traits) +
      '<span class="v3-traits-note">Order traits</span></div>';
  }

  /* ---------- 阶段 1 ---------- */
  function renderPanel() {
    if (state.stage === 1) return renderStage1();
    if (state.stage === 2) return renderStage2();
    if (state.stage === 3) return renderStage3();
    return renderStage4();
  }

  function renderStage1() {
    var l = lineById(state.lineId);
    var c = caseOf(l);
    var clients = D.clientTypes.map(function (t) {
      return '<button type="button" class="v3-client' + (t.id === state.clientId ? " is-chosen" : "") + '" data-client="' + t.id + '">' +
        '<b>' + zh(t.label) + '</b><small>' + zh(t.desc) + '</small></button>';
    }).join("");
    var facts = "";
    if (c) {
      facts += '<p><b>Time / place</b>' + bi(c.timePlace) + tag(c.timePlace) + '</p>';
      facts += '<p><b>What arrived</b>' + bi(c.sourceImage) + tag(c.sourceImage) + '</p>';
    }
    $("#v3-panel").innerHTML =
      '<h3>1 · Order<small>Choose a client; this order already carries two traits.</small></h3>' +
      panelTraits() +
      '<div class="v3-clients">' + clients + '</div>' +
      '<ul class="v3-brief">' + l.brief.map(function (b) { return '<li>' + bi(b) + '</li>'; }).join("") + '</ul>' +
      '<p class="v42-period"><b>Period</b> ' + PERIOD + '</p>' +
      '<p class="v42-actors"><b>Actors</b> ' + ACTORS + '</p>' +
      '<details class="v3-details"><summary>Order dossier (open)</summary>' + facts + '</details>' +
      statsHTML() +
      '<button type="button" class="v3-btn primary" id="v3-accept">Accept order (deposit +' + money(depositNow()) + ' ' + zh(D.ui.currency) + ') →</button>';

    $$("[data-client]").forEach(function (b) {
      b.onclick = function () { state.clientId = b.getAttribute("data-client"); renderStage1(); };
    });
    $("#v3-accept").onclick = function () {
      state.stage = 2;
      renderGame();
      var el = $("#v3-funds");
      if (el) { var to = fundsNow(); el.textContent = money(state.bank); animateNumber(el, state.bank, to); }
    };
  }

  /* ---------- 阶段 2 ---------- */
  function renderStage2() {
    var l = lineById(state.lineId);
    var craft = craftNow();
    var options = l.options.map(function (o) {
      var on = state.selected.indexOf(o.id) !== -1;
      var locked = o.reqCraft && o.reqCraft > craft;
      var r = rollOf(o);
      var cost = costOf(o);
      var chips = '<span class="price">' + (cost === 0 ? "0" : (cost > 0 ? "−" + Math.abs(cost) : "+" + Math.abs(cost))) + '</span>';
      var rollLine = on ? '<small class="roll">Quality ' + r.q + ' · Satisfaction ' + (satOf(o) >= 0 ? "+" : "") + satOf(o) + (craftOf(o) ? ' · Craft +' + craftOf(o) : '') + '</small>' : '';
      return '<button type="button" class="v3-option" data-id="' + o.id + '" aria-pressed="' + on + '"' + (locked ? " disabled" : "") + '>' +
        '<span class="mark" aria-hidden="true">' + (on ? "✓" : "＋") + '</span>' +
        '<span class="label">' + zh(o.label) +
          (o.redLine ? '<small class="risk">⚠ Crosses red line</small>' : '') +
          (locked ? '<small class="lock">Requires craft ' + o.reqCraft + '</small>' : '') +
          rollLine +
        '</span>' +
        '<span class="chips">' + chips + '</span>' +
      '</button>';
    }).join("");

    $("#v3-panel").innerHTML =
      '<h3>2 · Workshop<small>Each option rolls once for quality; the result appears immediately.</small></h3>' +
      panelTraits() +
      statsHTML() +
      '<div class="v3-options">' + options + '</div>' +
      '<button type="button" class="v3-btn primary" id="v3-deliver"' + (state.selected.length ? "" : " disabled") + '>Ship it →</button>';

    $$(".v3-option").forEach(function (b) { b.onclick = function () { toggleOption(b.getAttribute("data-id")); }; });
    $("#v3-deliver").onclick = function () { if (state.selected.length) { state.stage = 3; renderGame(); } };
    saveState();
  }

  function toggleOption(id) {
    var before = fundsNow();
    var i = state.selected.indexOf(id);
    if (i === -1) {
      state.selected.push(id);
      var o = opt(id);
      if (!state.rolls[id]) {
        var f = 0.85 + Math.random() * 0.3;
        var mul = f * (id === "perfect" ? tmul("perfectCostMul") : 1);
        var rolled = Math.round(o.cost * mul);
        state.rolls[id] = {
          costMul: f,
          satJ: Math.floor(Math.random() * 3) - 1,
          craftJ: Math.random() < 0.25 ? 1 : 0,
          q: rolled < o.cost ? "smooth" : (rolled > o.cost ? "rough" : "average")
        };
      }
    } else {
      state.selected.splice(i, 1);
    }
    state.selected = state.selected.filter(function (sid) {
      var o = opt(sid);
      return !(o && o.reqCraft && o.reqCraft > craftNow());
    });
    renderStage2();
    var el = $("#v3-funds");
    if (el) { el.textContent = money(before); animateNumber(el, before, fundsNow()); }
  }

  /* ---------- 阶段 3：运输 ---------- */
  function renderStage3() {
    var ships = D.shipping.map(function (s) {
      var real = s.cost + traitShip();
      return '<button type="button" class="v3-ship' + (s.id === state.shipId ? " is-chosen" : "") + '" data-ship="' + s.id + '"' + (state.event ? " disabled" : "") + '>' +
        '<b>' + zh(s.label) + '</b>' +
        '<span>' + (real >= 0 ? "Freight +" + money(real) : "Saves " + money(-real)) + '</span>' +
        '<small>Delay risk ' + Math.round(s.risk * 100) + '% · Satisfaction ' + (s.sat >= 0 ? "+" + s.sat : s.sat) + '</small>' +
      '</button>';
    }).join("");
    var ev = eventOf();
    var evHTML = ev ? '<div class="v3-event"><b>Voyage event · ' + zh(ev.label) + '</b>' +
      '<p>' + (ev.effect.sat ? "Satisfaction " + (ev.effect.sat > 0 ? "+" : "") + ev.effect.sat + " · " : "") +
      (ev.effect.cost ? "Extra cost −" + ev.effect.cost : "No extra cost") + '</p></div>' : "";

    $("#v3-panel").innerHTML =
      '<h3>3 · Shipping<small>Pick a passage; then the sea decides once.</small></h3>' +
      panelTraits() +
      statsHTML() +
      '<div class="v3-ships">' + ships + '</div>' +
      evHTML +
      '<button type="button" class="v3-btn primary" id="v3-ship-go"' + (state.shipId ? "" : " disabled") + '>' +
        (state.event ? "Continue → Delivery" : "Load cargo →") + '</button>';

    $$("[data-ship]").forEach(function (b) {
      b.onclick = function () { state.shipId = b.getAttribute("data-ship"); state.event = null; renderStage3(); };
    });
    $("#v3-ship-go").onclick = function () {
      if (!state.shipId) return;
      if (!state.event) {
        var risk = shipOf().risk;
        state.event = Math.random() < risk ? "storm" : (Math.random() < 0.5 ? "tailwind" : "customs");
        renderStage3();
      } else {
        state.stage = 4;
        renderGame();
      }
    };
    saveState();
  }

  /* ---------- 阶段 4：验收 ---------- */
  function compute() {
    var l = lineById(state.lineId);
    var c = clientOf();
    var cost = costNow();
    var craft = craftNow();
    var sat = satNow();
    var st = starsFor(sat);
    var base = Math.round(l.basePrice * (1 + D.ui.roundBoost * (state.round - 1)) * tmul("priceMul"));
    var price = Math.max(0, base + sat * D.ui.satPerPoint + craft * D.ui.craftPerPoint + marketNow());
    var returnRisk = st <= 2;
    var penalty = returnRisk ? D.ui.returnPenalty : 0;
    var paid = Math.max(0, price - penalty);
    var minStars = Math.max(1, c.repeatMinStars + tsum("repeatStarBonus"));
    var repeat = st >= minStars &&
      (depositNow() + paid - baseCostNow() - cost) >= D.ui.repeatMinNet &&
      (state.selected.indexOf("integrate") !== -1 || craft >= 3);
    var repeatDeposit = repeat ? D.ui.repeatDeposit : 0;
    var net = depositNow() + paid + repeatDeposit - baseCostNow() - cost;
    var rep = state.rep + (returnRisk ? -10 : (st >= 4 ? 5 : 0));
    return { base: base, cost: cost, craft: craft, sat: sat, stars: st, price: price, penalty: penalty,
             paid: paid, repeat: repeat, repeatDeposit: repeatDeposit, net: net, rep: rep,
             redTouched: state.selected.some(function (id) { var o = opt(id); return o && o.redLine; }) };
  }

  function evidence(option) {
    var c = caseOf(lineById(state.lineId));
    if (!c) return "";
    if (option.source === "integration") {
      var found = (c.exchange || []).filter(function (x) { return x.id === "integration"; })[0];
      return found ? '<p>' + bi(found.judgment) + '</p>' : "";
    }
    var block = c.adaptation && c.adaptation[option.source];
    if (!block) return "";
    return '<p>' + bi(block.explanation) + '</p>' +
      (block.items ? '<ul>' + block.items.slice(0, 2).map(function (x) { return "<li>" + bi(x) + "</li>"; }).join("") + '</ul>' : "");
  }

  function renderStage4() {
    var l = lineById(state.lineId);
    var s = compute();
    var rows = state.selected.map(function (id) {
      var o = opt(id);
      var c = costOf(o);
      var amount = c === 0 ? "0" : (c > 0 ? "−" + money(c) : "+" + money(Math.abs(c)));
      return '<tr><td>' + zh(o.label) + ' <span class="v3-roll">Quality ' + rollOf(o).q + '</span></td><td class="num">' + amount + '</td></tr>' +
        '<tr class="v3-note-row"><td colspan="2"><details class="v3-details"><summary>Evidence · V1 ' + o.ref + ' (open)</summary>' +
          evidence(o) + (o.redLine ? '<p class="v3-alert">⚠ Red line crossed: satisfaction −' + clientOf().redPenalty + '</p>' : '') +
        '</details></td></tr>';
    }).join("");
    var sh = shipOf();
    var ev = eventOf();
    var verdicts = [];
    verdicts.push(s.stars >= 4 ? D.copy.verdict.starHigh : (s.stars >= 3 ? D.copy.verdict.starMid : D.copy.verdict.starLow));
    if (s.redTouched) verdicts.push(D.copy.verdict.redLine);
    if (s.returnRisk) verdicts.push(D.copy.verdict.return);
    if (s.repeat) verdicts.push(D.copy.verdict.repeat);

    var nextBtn = state.round < D.ui.maxRounds
      ? '<button type="button" class="v3-btn primary" id="v3-next-round">Next order (' + (state.round + 1) + ') →</button>'
      : '<button type="button" class="v3-btn primary" id="v3-total">End run and see the ledger →</button>';

    $("#v3-panel").innerHTML =
      '<h3>4 · Delivery<small>' + zh(clientOf().label) + ' · order ' + state.round + '</small></h3>' +
      panelTraits() +
      '<div class="v3-stars-big">' + stars(s.stars) + '<span>' + s.stars + ' / 5 · Satisfaction</span></div>' +
      '<p class="v3-final-stats">Craft ' + s.craft + ' / ' + D.ui.craftMax + ' · Reputation ' + state.rep + ' → <b>' + s.rep + '</b></p>' +
      '<table class="v3-ledger">' +
        '<thead><tr><th>Ledger</th><th>' + zh(D.ui.currency) + '</th></tr></thead><tbody>' +
          '<tr><td>Deposit</td><td class="num pos">+' + money(depositNow()) + '</td></tr>' +
          rows +
          (sh ? '<tr><td>Passage · ' + zh(sh.label) + (traitShip() ? ' (trait +' + traitShip() + ')' : '') + '</td><td class="num ' + (sh.cost + traitShip() >= 0 ? "neg" : "pos") + '">' + (sh.cost + traitShip() >= 0 ? "−" : "+") + money(Math.abs(sh.cost + traitShip())) + '</td></tr>' : "") +
          (ev ? '<tr><td>Event · ' + zh(ev.label) + '</td><td class="num ' + (ev.effect.cost ? "neg" : "") + '">' + (ev.effect.cost ? "−" + money(ev.effect.cost) : "0") + '</td></tr>' : "") +
          '<tr><td>Base cost' + (tsum("baseCost") ? ' (trait +' + tsum("baseCost") + ')' : '') + '</td><td class="num neg">−' + money(baseCostNow()) + '</td></tr>' +
          '<tr><td>Sale price<br><small>Base ' + money(s.base) + ' + Satisfaction ' + (s.sat * D.ui.satPerPoint >= 0 ? "+" : "") + money(s.sat * D.ui.satPerPoint) + ' + Craft ' + (s.craft * D.ui.craftPerPoint) + ' + Market ' + money(marketNow()) + '</small></td><td class="num pos">+' + money(s.price) + '</td></tr>' +
          (s.penalty ? '<tr><td>Return deduction</td><td class="num neg">−' + money(s.penalty) + '</td></tr>' : "") +
          (s.repeatDeposit ? '<tr><td>Next-year repeat deposit</td><td class="num pos">+' + money(s.repeatDeposit) + '</td></tr>' : "") +
          '<tr class="total"><td>Net profit</td><td class="num ' + (s.net >= 0 ? "pos" : "neg") + '">' + money(s.net) + '</td></tr>' +
        '</tbody>' +
      '</table>' +
      '<div class="v4-proof"><b>What this order proves</b><p>' + proofLine(s) + '</p></div>' +
      '<div class="v3-verdict">' + verdicts.map(function (v) { return "<p>" + bi(v) + "</p>"; }).join("") + '</div>' +
      '<p class="v3-ref-line">Funds ' + money(state.bank) + ' → ' + money(state.bank + s.net) + '</p>' +
      '<div class="v3-btn-row">' + nextBtn + '<button type="button" class="v3-btn" id="v3-book-again">Back to order book</button></div>';

    if (state.round < D.ui.maxRounds) {
      $("#v3-next-round").onclick = function () {
        state.bank += s.net;
        state.craftBase = s.craft;
        state.rep = s.rep;
        state.round += 1;
        state.stage = 1;
        state.selected = [];
        state.shipId = null;
        state.event = null;
        state.rolls = {};
        state.traits = pickTraits(2);
        state.clientId = D.clientTypes[Math.floor(Math.random() * D.clientTypes.length)].id;
        renderGame();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
    } else {
      $("#v3-total").onclick = function () { state.bank += s.net; state.craftBase = s.craft; state.rep = s.rep; renderTotal(); };
    }
    $("#v3-book-again").onclick = backToBook;
    saveState();
  }

  function renderTotal() {
    $("#v3-panel").innerHTML =
      '<h3>Final ledger<small>Results after three orders</small></h3>' +
      '<p class="v3-lead">You started with ' + money(D.ui.startFunds) + ' ' + zh(D.ui.currency) + ' and completed ' + D.ui.maxRounds + ' orders.</p>' +
      '<ul class="v3-brief">' +
        '<li>Closing funds: <b>' + money(state.bank) + ' ' + zh(D.ui.currency) + '</b></li>' +
        '<li>Workshop craft: <b>' + state.craftBase + ' / ' + D.ui.craftMax + '</b></li>' +
        '<li>Reputation: <b>' + state.rep + '</b></li>' +
      '</ul>' +
      '<div class="v3-summary">' + en(D.copy.summary) + '</div>' +
      '<div class="v3-btn-row"><button type="button" class="v3-btn primary" id="v3-again">Play again ↺</button>' +
      '<button type="button" class="v3-btn" id="v3-book-again2">Back to order book</button></div>';
    $("#v3-again").onclick = function () { startLine(state.lineId); };
    $("#v3-book-again2").onclick = backToBook;
    clearSaved();
  }

  /* ---------- 启动 ---------- */
  function init() {
    if (!D) return;
    renderBook();
    var saved = loadSaved();
    if (saved) renderContinue(saved);
    initHelp();
    $("#v3-back").onclick = backToBook;
  }

  document.addEventListener("DOMContentLoaded", init);
})();
