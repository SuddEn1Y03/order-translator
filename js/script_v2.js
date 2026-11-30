/* ============================================================
   V2 · index_v2.html 的脚本
   三阶段：接单 → 开工（多选操作）→ 验收（按组合结算）
   历史文本全部来自 V1 的 js/data.js（案例 A），此处不复制正文。
   ============================================================ */
(function () {
  "use strict";

  var D2 = window.V2_DATA;
  var SITE = window.SITE_DATA || { cases: [] };
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function currentCase() {
    return (SITE.cases || []).filter(function (c) { return c.id === "armorial-porcelain"; })[0] || null;
  }
  function bi(t) { return t ? (t.en + " · " + t.zh) : ""; }
  function zh(t) { return t ? t.zh : ""; }
  function en(t) { return t ? t.en : ""; }

  var state = {
    stage: 1,
    selected: [],
    coins: D2.ui.startFloat,
    animToken: 0
  };

  function money(n) {
    var sign = n < 0 ? "−" : "";
    return sign + Math.abs(n).toLocaleString("en-US");
  }

  /* ---------- 金币滚动 ---------- */
  function animateCoins(el, from, to) {
    if (!el) return;
    var token = ++state.animToken;
    var start = performance.now();
    var dur = 340;
    function frame(now) {
      if (token !== state.animToken) return;
      var k = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - k, 3);
      var val = Math.round(from + (to - from) * eased);
      el.textContent = money(val);
      if (k < 1) requestAnimationFrame(frame);
      else el.textContent = money(to);
    }
    requestAnimationFrame(frame);
  }

  function setCoin(el, value, animate) {
    if (!el) return;
    if (animate) {
      var from = Number(String(el.textContent).replace(/[^\d-]/g, "")) || 0;
      animateCoins(el, from, value);
    } else {
      el.textContent = money(value);
    }
  }

  /* ---------- 时间轴 ---------- */
  function renderSteps() {
    var root = $("#v2-steps");
    root.innerHTML = D2.ui.stages.map(function (s, i) {
      var n = i + 1;
      var cls = "v2-step" + (n === state.stage ? " is-current" : "") + (n < state.stage ? " is-done" : "");
      return '<li class="' + cls + '"><b>' + (n < state.stage ? "✓" : n) + '</b>' +
        '<span>' + s.zh + '<em>' + s.en + '</em></span></li>';
    }).join("");
  }

  /* ---------- 场景 ---------- */
  function renderScene() {
    var img = $("#v2-image");
    var cap = $("#v2-caption");
    if (state.stage === 1) {
      img.src = "images/A-P1.jpg";
      img.alt = "European armorial bookplate 欧洲纹章藏书票";
      cap.innerHTML = '<b>Stage 1 · 接单</b> — ' + zh(D2.client.caption1);
    } else if (state.stage === 2) {
      img.src = "images/A-P4a.jpg";
      img.alt = "Detail of the arms to paint 待画的纹章局部";
      cap.innerHTML = '<b>Stage 2 · 开工</b> — ' + zh(D2.client.caption2);
    } else {
      img.src = "images/A-P2.jpg";
      img.alt = "Armorial teapot 粉彩纹章茶壶";
      cap.innerHTML = '<b>Stage 3 · 验收</b> — ' + zh(D2.client.caption3);
    }
  }

  /* ---------- 阶段 1 ---------- */
  function renderStage1() {
    var c = currentCase();
    var panel = $("#v2-panel");
    var facts = "";
    if (c) {
      facts += '<li><b>Time / place 时空</b>' + bi(c.timePlace) + tag(c.timePlace) + '</li>';
      facts += '<li><b>What arrived 订单带来什么</b>' + bi(c.sourceImage) + tag(c.sourceImage) + '</li>';
    }
    facts += '<li><b>' + zh(D2.client.briefTitle) + ' · ' + en(D2.client.briefTitle) + '</b>' +
      D2.client.brief.map(function (b) { return "「" + zh(b) + "」"; }).join("") + '</li>';

    panel.innerHTML =
      '<h2>阶段 1 · 接单<small>Stage 1 · The client and the print</small></h2>' +
      '<p class="v2-lead">一位欧洲客户带来版画图样与定金。你作为行商，决定接不接单。</p>' +
      '<ul class="v2-facts">' + facts + '</ul>' +
      '<div class="v2-ledger">' +
        '<div class="v2-money"><span>Deposit 定金</span><b>+' + money(D2.ui.deposit) + '</b></div>' +
        '<div class="v2-cost"><span>Workshop float 周转金</span><b id="v2-coins">' + money(state.coins) + '</b></div>' +
      '</div>' +
      '<button type="button" class="v2-btn primary" id="v2-accept">接下订单 Receive order →</button>';

    $("#v2-accept").onclick = function () {
      state.stage = 2;
      var from = state.coins;
      state.coins += D2.ui.deposit;
      renderSteps();
      renderScene();
      renderStage2();
      var el = $("#v2-coins");
      if (el) {
        el.textContent = money(from);
        animateCoins(el, from, state.coins);
      }
      void from;
    };
  }

  /* ---------- 阶段 2 ---------- */
  function costSum() {
    return state.selected.reduce(function (s, id) {
      var o = D2.options.filter(function (x) { return x.id === id; })[0];
      return s + (o ? o.cost : 0);
    }, 0);
  }
  function balance() {
    return D2.ui.startFloat + D2.ui.deposit - costSum();
  }

  function optionPrice(o) {
    if (o.cost > 0) return "−" + o.cost;
    if (o.cost < 0) return "+" + Math.abs(o.cost);
    return "0";
  }

  function renderStage2() {
    var panel = $("#v2-panel");
    var buttons = D2.options.map(function (o) {
      var on = state.selected.indexOf(o.id) !== -1;
      return '<button type="button" class="v2-option" data-id="' + o.id + '" aria-pressed="' + on + '">' +
        '<span class="mark" aria-hidden="true">' + (on ? "✓" : "＋") + '</span>' +
        '<span class="label">' + zh(o.label) +
          '<small>' + en(o.label) + '</small>' +
          '<small class="v2-ref">V1 文案 ' + o.ref + '</small>' +
        '</span>' +
        '<span class="price">' + optionPrice(o) + '</span>' +
      '</button>';
    }).join("");

    panel.innerHTML =
      '<h2>阶段 2 · 开工<small>Stage 2 · The workshop decides</small></h2>' +
      '<p class="v2-lead">面对这张版画，画师/瓷工要决定：保留什么、改什么、省什么、加什么。每选一项，金币余额立即变化。</p>' +
      '<div class="v2-ledger">' +
        '<div class="v2-money" id="v2-money"><span>Balance 钱袋</span><b id="v2-coins">' + money(balance()) + '</b></div>' +
        '<div class="v2-cost"><span>Workmanship 工本</span><b id="v2-cost">' + money(costSum()) + '</b></div>' +
      '</div>' +
      '<div class="v2-options">' + buttons + '</div>' +
      '<button type="button" class="v2-btn primary" id="v2-deliver"' + (state.selected.length ? "" : " disabled") + '>交货验收 Deliver →</button>';

    $$(".v2-option").forEach(function (btn) {
      btn.onclick = function () { toggleOption(btn.getAttribute("data-id")); };
    });
    $("#v2-deliver").onclick = function () { if (state.selected.length) goStage3(); };

    if (state.selected.length) {
      showFeedback(state.selected[state.selected.length - 1]);
    }
  }

  function toggleOption(id) {
    var idx = state.selected.indexOf(id);
    var before = balance();
    if (idx === -1) state.selected.push(id);
    else state.selected.splice(idx, 1);

    var btn = $('.v2-option[data-id="' + id + '"]');
    var on = state.selected.indexOf(id) !== -1;
    if (btn) {
      btn.setAttribute("aria-pressed", String(on));
      var mark = btn.querySelector(".mark");
      if (mark) mark.textContent = on ? "✓" : "＋";
    }
    var coinsEl = $("#v2-coins");
    $("#v2-cost").textContent = money(costSum());
    var moneyWrap = $("#v2-money");
    if (moneyWrap) {
      moneyWrap.classList.remove("is-up", "is-down");
      moneyWrap.classList.add(balance() >= before ? "is-up" : "is-down");
    }
    animateCoins(coinsEl, before, balance());
    var deliver = $("#v2-deliver");
    if (deliver) deliver.disabled = state.selected.length === 0;
    showFeedback(id);
  }

  /* ---------- 反馈（复用 V1 文案） ---------- */
  function tag(field) {
    if (!field || field.sourceStatus === "human-verified") return "";
    return ' <span class="v2-tag">（待核实 / to be verified）</span>';
  }

  function feedbackData(id) {
    var c = currentCase();
    var opt = D2.options.filter(function (o) { return o.id === id; })[0];
    if (!c) return { title: "", body: "", items: [], ref: "" };
    if (id === "integration") {
      var found = (c.exchange || []).filter(function (x) { return x.id === "integration"; })[0];
      return {
        title: zh(opt.label),
        body: found ? bi(found.judgment) : "",
        items: [],
        ref: opt.ref
      };
    }
    var block = c.adaptation && c.adaptation[opt.source];
    if (!block) return { title: zh(opt.label), body: "", items: [], ref: opt.ref };
    return {
      title: zh(opt.label),
      body: bi(block.explanation),
      items: (block.items || []).map(bi),
      ref: opt.ref
    };
  }

  function showFeedback(id) {
    var opt = D2.options.filter(function (o) { return o.id === id; })[0];
    if (!opt) return;
    var fb = feedbackData(id);
    var empty = $("#v2-feedback-empty");
    var body = $("#v2-feedback-body");
    empty.hidden = true;
    body.hidden = false;
    body.innerHTML =
      '<h3><span class="v2-badge">小知识</span>' + opt.label.zh + '</h3>' +
      '<p><b>经济影响 · Economics：</b>' + bi(opt.econ) + '</p>' +
      (fb.body ? '<p><b>艺术史笔记 · Art history：</b>' + fb.body + tag(currentCase() ? (opt.source === "integration" ? null : currentCase().adaptation[opt.source]) : null) + '</p>' : '') +
      (fb.items.length ? '<ul>' + fb.items.map(function (x) { return "<li>" + x + "</li>"; }).join("") + '</ul>' : '') +
      '<p class="v2-ref">Reused from V1 · ' + fb.ref + '</p>';
  }

  /* ---------- 阶段 3：结算 ---------- */
  function settlement() {
    var cost = costSum();
    var sat = state.selected.reduce(function (s, id) {
      var o = D2.options.filter(function (x) { return x.id === id; })[0];
      return s + (o ? o.sat : 0);
    }, 0);
    var market = state.selected.reduce(function (s, id) {
      var o = D2.options.filter(function (x) { return x.id === id; })[0];
      return s + (o ? o.market : 0);
    }, 0);
    var price = Math.max(6000, D2.ui.basePrice + sat * 500 + market);
    var net = D2.ui.deposit + price - D2.ui.baseCost - cost;
    var repeat = state.selected.indexOf("integration") !== -1;
    return { cost: cost, sat: sat, market: market, price: price, net: net, repeat: repeat };
  }

  function verdictLines() {
    var out = [];
    var s = settlement();
    if (!state.selected.length) out.push(D2.settlement.empty);
    if (state.selected.indexOf("kept") !== -1) out.push(D2.settlement.verdict.kept);
    if (state.selected.indexOf("changed") !== -1) out.push(D2.settlement.verdict.changed);
    if (state.selected.indexOf("added") !== -1) out.push(D2.settlement.verdict.added);
    if (state.selected.indexOf("omitted") !== -1) out.push(D2.settlement.verdict.omitted);
    if (s.repeat) out.push(D2.settlement.verdict.repeat);
    return out;
  }

  function goStage3() {
    state.stage = 3;
    renderSteps();
    renderScene();
    renderStage3();
  }

  function renderStage3() {
    var s = settlement();
    var panel = $("#v2-panel");
    var rows = state.selected.map(function (id) {
      var o = D2.options.filter(function (x) { return x.id === id; })[0];
      var amount = o.cost === 0 ? "0" : (o.cost > 0 ? "−" : "+") + Math.abs(o.cost);
      return '<tr><td>' + zh(o.label) + '</td><td class="num">' + amount + '</td></tr>';
    }).join("");

    panel.innerHTML =
      '<h2>阶段 3 · 验收<small>Stage 3 · Settlement</small></h2>' +
      '<p class="v2-lead">货物抵达欧洲。客户按你作坊里的选择验货、付尾款。</p>' +
      '<table class="v2-settle">' +
        '<thead><tr><th>Ledger 账目</th><th style="text-align:right">Coins 金币</th></tr></thead>' +
        '<tbody>' +
          '<tr><td>定金 Deposit</td><td class="num pos">+' + money(D2.ui.deposit) + '</td></tr>' +
          rows +
          '<tr><td>基础成本 Base cost</td><td class="num neg">−' + money(D2.ui.baseCost) + '</td></tr>' +
          '<tr><td>工本 Workmanship</td><td class="num ' + (s.cost > 0 ? "neg" : "pos") + '">' +
            (s.cost >= 0 ? "−" : "+") + money(Math.abs(s.cost)) + '</td></tr>' +
          '<tr><td>成交价 Sale price</td><td class="num pos">+' + money(s.price) + '</td></tr>' +
          '<tr class="total"><td>净赚 Net profit</td><td class="num ' + (s.net >= 0 ? "pos" : "neg") + '">' + money(s.net) + '</td></tr>' +
        '</tbody>' +
      '</table>' +
      '<div class="v2-verdict">' + verdictLines().map(function (v) { return "<p>" + bi(v) + "</p>"; }).join("") + '</div>' +
      '<div class="v2-summary">' + D2.settlement.summary.zh +
        '<small>' + D2.settlement.summary.en + '</small></div>' +
      '<p class="v2-ref">' + bi(D2.settlement.note) + '</p>' +
      '<div class="v2-btn-row">' +
        '<button type="button" class="v2-btn primary" id="v2-restart">再走一单 Start over ↺</button>' +
        '<a class="v2-btn" href="index.html">回到 V1 桌游版 →</a>' +
      '</div>';

    $("#v2-restart").onclick = restart;
  }

  function restart() {
    state.stage = 1;
    state.selected = [];
    state.coins = D2.ui.startFloat;
    renderSteps();
    renderScene();
    renderStage1();
    var empty = $("#v2-feedback-empty");
    var body = $("#v2-feedback-body");
    empty.hidden = false;
    body.hidden = true;
    body.innerHTML = "";
  }

  /* ---------- 启动 ---------- */
  function init() {
    if (!D2) return;
    renderSteps();
    renderScene();
    renderStage1();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
