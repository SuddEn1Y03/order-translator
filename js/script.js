/* ============================================================
   script.js — UI v2.4
   变化：① Step 4 改为“三条件检验台”：每条条件要盖章检验，
            三条盖满才解锁“生成结果卡”；
         ② 航线加“自动航行”：一次点击整条航线自动跑完，
            并加海浪、船身起伏、走过的航段变红、到站弹出动画；
         ③ 订单卡记录盖章检验进度。
   数据：js/data.js（window.SITE_DATA）。
   论点链：选择(selection) — 改编(adaptation) — 经济整合(integration)。
   史实纪律：历史断言仍带“待核实”；卡通、航线、订单卡均为原创/模拟装饰。
   ============================================================ */
"use strict";

var D = window.SITE_DATA || {
  meta: { siteTitle: { en: "", zh: "" }, subtitle: { en: "", zh: "" } },
  thesis: { statement: { en: "", zh: "" }, short: { en: "", zh: "" }, chain: [] },
  cases: [],
  ui: {},
  references: null
};

var state = {
  activeCaseId: (D.cases[0] && D.cases[0].id) || "",
  step: 1,          // 1..4（向导内）；5 = 收货（订单卡已在下方生成）
  maxStep: 1,       // 已解锁到的最高关卡，锁住未到达的关卡
  aspect: "kept",   // Step 2：kept | changed | omitted | added
  boardPos: 0       // Step 3：小船所在站点
};

/* 旅程记录：用来生成个性化结果卡 */
var journey = {
  orderNo: genOrderNo(),   // 模拟订单号（游戏用，非历史档案）
  role: "noble",        // 身份（模拟 18 世纪欧洲订瓷客户）
  batch: "standard",    // 单量：small | standard | large
  craftsmanIdx: 0,      // 随机工匠形象
  coins: 9000,          // 金币（模拟货币）
  spent: 0,             // 累计投入
  earned: 0,            // 途中收益（遭遇赚到的）
  encounters: 0,        // 途中遭遇次数
  orderPlaced: false,   // 是否已交下单费
  stampFees: {},        // 已付验货费的条件
  finished: false,
  decisions: {},        // key -> true（替工匠提过的要求）
  decisionOrder: [],    // 要求顺序
  maxStation: 0,        // 航线到达过的最远站点
  loopClosed: false,    // 是否走完整圈并重订
  stamped: {},          // 已盖章检验的条件 id
  accidents: 0,         // 自动航行遭遇的事故次数
  name: ""              // 署名
};

/* 身份：模拟 18 世纪欧洲订瓷客户（游戏角色，非真实人物） */
var ROLES = [
  { id: "noble", zh: "乡绅", en: "Country gentleman", coins: 9000,
    perkZh: "开局钱最多", perkEn: "Deepest purse", robe: "#7c3a2d" },
  { id: "merchant", zh: "商人", en: "Merchant", coins: 7000,
    perkZh: "作坊工本八折", perkEn: "Workshop costs ×0.8", robe: "#2b5f80" },
  { id: "captain", zh: "船长", en: "Ship's captain", coins: 8000,
    perkZh: "船费七折", perkEn: "Passage ×0.7", robe: "#4a6a44" }
];

function roleOf() {
  return ROLES.filter(function (r) { return r.id === journey.role; })[0] || ROLES[0];
}
function roleCoins() { return roleOf().coins; }
function roleCost(base) {
  var f = journey.role === "merchant" ? 0.8 : 1;
  return Math.round(base * f);
}
function roleSailCost() {
  var f = journey.role === "captain" ? 0.7 : 1;
  return Math.round(SAIL_COST * f);
}

/* 金币变动：统一入口，带飘字动画 */
function addCoins(delta) {
  if (!delta) return;
  journey.coins += delta;
  if (delta > 0) journey.earned += delta;
  else journey.spent += -delta;
  floatCoin(delta);
  renderJourneyStrip();
}

function floatCoin(delta) {
  var hud = document.getElementById("journey-strip");
  if (!hud) return;
  var el = document.createElement("span");
  el.className = "coin-float " + (delta >= 0 ? "gain" : "spend");
  el.textContent = (delta >= 0 ? "+" : "−") + Math.abs(delta);
  hud.appendChild(el);
  setTimeout(function () { el.remove(); }, 1200);
}

/* 事件卡：大富翁式机会卡，显示这笔钱花在哪 */
var cardTimer = null;
function showEventCard(opts) {
  var card = document.getElementById("event-card");
  if (!card) {
    card = document.createElement("div");
    card.id = "event-card";
    card.className = "event-card";
    card.setAttribute("role", "status");
    document.body.appendChild(card);
  }
  var deltaClass = opts.delta > 0 ? "gain" : (opts.delta < 0 ? "spend" : "");
  card.innerHTML =
    '<p class="event-tag">' + (opts.tag || "事件 · Event") + '</p>' +
    '<p class="event-title">' + opts.title + '</p>' +
    (opts.text ? '<p class="event-text">' + opts.text + '</p>' : '') +
    (opts.delta ? '<p class="event-delta ' + deltaClass + '">' + (opts.delta > 0 ? "+" : "−") + Math.abs(opts.delta) + ' 金币</p>' : '');
  card.classList.remove("show");
  void card.offsetWidth;
  card.classList.add("show");
  clearTimeout(cardTimer);
  cardTimer = setTimeout(function () { card.classList.remove("show"); }, 1900);
}

/* ---------- 订单寄往广州作坊的转接动画 ---------- */
var ENVELOPE_SVG =
  '<svg viewBox="0 0 120 90" aria-hidden="true">' +
    '<rect x="8" y="14" width="104" height="66" rx="4" fill="#fdf8ec" stroke="#26201a" stroke-width="3"/>' +
    '<path d="M 8 18 L 60 54 L 112 18" fill="none" stroke="#26201a" stroke-width="3"/>' +
    '<circle cx="92" cy="64" r="12" fill="#a8402a" stroke="#26201a" stroke-width="2.5"/>' +
    '<text x="92" y="69" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">译</text>' +
  '</svg>';

function playOrderFlight(done) {
  var ov = document.createElement("div");
  ov.className = "order-flight";
  ov.innerHTML =
    '<div class="flight-stage"><span class="flight-envelope">' + ENVELOPE_SVG + '</span></div>' +
    '<p class="flight-caption">订单寄往广州作坊 · Order sent to Canton</p>';
  document.body.appendChild(ov);
  var wait = prefersReducedMotion() ? 500 : 1700;
  setTimeout(function () {
    ov.remove();
    if (done) done();
  }, wait);
}

/* 身份头像（原创装饰） */
function roleAvatarSVG(role) {
  var extra = "";
  if (role.id === "noble") {
    extra = '<path d="M 92 100 l 7 13 -14 0 Z" fill="#b08a3e" stroke="#26201a" stroke-width="2"/>' +
            '<path d="M 104 118 l 8 20" stroke="#26201a" stroke-width="3" stroke-linecap="round"/>';
  } else if (role.id === "merchant") {
    extra = '<rect x="90" y="104" width="18" height="13" fill="#fdf8ec" stroke="#26201a" stroke-width="2"/>' +
            '<path d="M 93 108 h 12 M 93 112 h 12" stroke="#26201a" stroke-width="1.4"/>';
  } else {
    extra = '<path d="M 96 96 l 14 5 -14 5 Z" fill="#b08a3e" stroke="#26201a" stroke-width="2"/>' +
            '<circle cx="94" cy="104" r="2.4" fill="#26201a"/>';
  }
  return '<svg class="role-avatar" viewBox="0 0 140 150" aria-hidden="true">' +
    '<path d="M 22 150 L 22 118 Q 70 92 118 118 L 118 150 Z" fill="' + role.robe + '" stroke="#26201a" stroke-width="3"/>' +
    '<path d="M 58 104 L 70 118 L 82 104" fill="none" stroke="#26201a" stroke-width="2.5"/>' +
    '<circle cx="70" cy="74" r="27" fill="#f2d8b3" stroke="#26201a" stroke-width="3"/>' +
    '<path d="M 30 64 Q 70 26 110 64 Q 70 50 30 64 Z" fill="#26201a"/>' +
    '<circle cx="60" cy="76" r="2.8" fill="#26201a"/>' +
    '<circle cx="80" cy="76" r="2.8" fill="#26201a"/>' +
    '<path d="M 63 87 Q 70 92 77 87" fill="none" stroke="#26201a" stroke-width="2.4" stroke-linecap="round"/>' +
    extra +
  '</svg>';
}

/* 货币与价格（模拟游戏数值，非历史数据） */
var START_COINS = 8000;
var ORDER_FEE = 200;                    // 下单费
var SAIL_COST = 120;                    // 每站船费
var STAMP_COST = 100;                   // 每枚验讫章费用
var LOOP_BONUS = 500;                   // 重订加分
var ASPECT_COST = { kept: 300, changed: 200, omitted: -100, added: 400 };   // 要求的工本（negative = 省下）
var ASPECT_VALUE = { kept: 600, changed: 500, omitted: 300, added: 800 };   // 对成交价的贡献
var SALE_BASE = { "armorial-porcelain": 12000, "export-painting": 9000, "fans-lacquer": 10000 };

/* 航线遭遇：每站有 55% 概率遇到人/事，加减金币或前进/后退 */
var ENCOUNTERS = [
  { title: "顺风", en: "Fair wind", text: "张帆前进一站。One free station.", coins: 0, step: 1 },
  { title: "遇商船", en: "Merchant ship", text: "卖了点小货。Sold some goods.", coins: 300 },
  { title: "港口缴费", en: "Port fee", text: "泊船要交费。Harbour dues.", coins: -180 },
  { title: "海鸟抢货", en: "Gulls", text: "货物被抓走一些。", coins: -100 },
  { title: "逆风", en: "Headwind", text: "船被吹回一站。Back one station.", coins: 0, step: -1 }
];

function genOrderNo() {
  return "OT-" + String(Math.floor(1000 + Math.random() * 9000));
}

var autoTimer = null;   // 自动航行的定时器

var STEP_META = [
  { zh: "下单", en: "Order" },
  { zh: "开工", en: "Workshop" },
  { zh: "出海", en: "Voyage" },
  { zh: "验货", en: "Customs" }
];

var STEP_TITLES = [
  { zh: "下单", en: "Place the order" },
  { zh: "开工", en: "Run the workshop" },
  { zh: "出海", en: "Sail the route" },
  { zh: "验货", en: "Pass customs" }
];

var ASPECTS = [
  { key: "kept", mark: "✓" },
  { key: "changed", mark: "⇄" },
  { key: "omitted", mark: "✕" },
  { key: "added", mark: "✦" }
];

/* 工匠的俏皮台词（游戏旁白，非历史断言） */
var ASPECT_SAY = {
  kept: { zh: "这个必须像！", en: "Must keep this!" },
  changed: { zh: "换个画法更稳。", en: "A new trick works better." },
  omitted: { zh: "太细，省了。", en: "Too fine — drop it." },
  added: { zh: "加个边更好卖！", en: "A border sells better!" }
};

/* 货物：具体订单规格（替代“主题”式描述） */
var CASE_PRODUCTS = {
  "armorial-porcelain": {
    product: { en: "Armorial dinner service", zh: "纹章餐具套件" },
    specs: [
      { en: "Bodies fired at Jingdezhen; enamel painting in Canton", zh: "景德镇烧白胎，广州绘釉上彩" },
      { en: "Your armorial drawing supplied with the order", zh: "随订单附上你的纹章图样" },
      { en: "Gilded rim + floral border", zh: "描金口沿 + 花卉边饰" }
    ],
    baseSale: 12000
  },
  "export-painting": {
    product: { en: "Album of Canton views after European prints", zh: "按欧洲版画绘制的广州风物画册" },
    specs: [
      { en: "Gouache on paper, uniform leaf size", zh: "纸本水粉，页面统一尺寸" },
      { en: "Subjects taken from the engravings you send", zh: "题材取自你寄来的版画" },
      { en: "Bound as an album set", zh: "装订成套" }
    ],
    baseSale: 9000
  },
  "fans-lacquer": {
    product: { en: "Ivory fan + pair of lacquer panels", zh: "象牙扇 + 一对漆板" },
    specs: [
      { en: "Carved ivory sticks, painted vignette", zh: "象牙雕扇骨，彩绘开光" },
      { en: "Gilt lacquer panels with landscape medallions", zh: "描金漆板，山水开光" },
      { en: "Motifs from the importer's pattern sheet", zh: "母题来自进口商样张" }
    ],
    baseSale: 10000
  }
};

/* 单量：影响定金、船费与成交价（真实取舍） */
var BATCHES = [
  { id: "small", zh: "小单 · 12 件", en: "Small · 12 pcs", fee: 150, saleMul: 0.8, extraSail: 0 },
  { id: "standard", zh: "标准 · 24 件", en: "Standard · 24 pcs", fee: 200, saleMul: 1.0, extraSail: 0 },
  { id: "large", zh: "大单 · 42 件", en: "Large · 42 pcs", fee: 300, saleMul: 1.3, extraSail: 40 }
];

function batchOf() {
  return BATCHES.filter(function (b) { return b.id === journey.batch; })[0] || BATCHES[1];
}

/* 到站两选一事件（掷骰子后触发） */
var CHOICE_ENCOUNTERS = [
  {
    tag: "遭遇 · Encounter",
    title: "遇商船",
    text: "船主想买你几箱货。A merchant junk offers to buy some crates.",
    options: [
      { label: "卖给他，+300 金币", effect: { coins: 300 } },
      { label: "换一张海图，前进 1 站", effect: { step: 1 } }
    ]
  },
  {
    tag: "遭遇 · Encounter",
    title: "港口收税",
    text: "前方港口要收过路费。The harbour demands a fee.",
    options: [
      { label: "交税 −180 金币", effect: { coins: -180 } },
      { label: "绕港避税，退 1 站", effect: { step: -1 } }
    ]
  },
  {
    tag: "遭遇 · Encounter",
    title: "海盗拦船",
    text: "一条小船靠过来，要“买路钱”。A pirate boat asks for a toll.",
    options: [
      { label: "给买路钱 −250 金币", effect: { coins: -250 } },
      { label: "掉头躲开，退 1 站", effect: { step: -1 } }
    ]
  },
  {
    tag: "遭遇 · Encounter",
    title: "顺风",
    text: "风向正好。A fair wind fills the sails.",
    options: [
      { label: "扬帆多走 1 站", effect: { step: 1 } },
      { label: "稳航省点船工钱，+80 金币", effect: { coins: 80 } }
    ]
  }
];

/* 四个抉择的具体含义（把抽象分类落成工匠能听懂的话） */
var ASPECT_TIPS = {
  kept: { en: "Arms must match exactly", zh: "纹章必须一模一样" },
  changed: { en: "Repaint hatching as enamel washes", zh: "排线改成粉彩平涂" },
  omitted: { en: "Drop tiny background detail", zh: "省掉细碎背景" },
  added: { en: "Add a Chinese floral border", zh: "加一圈中式花边" }
};

var ROMAN = ["Ⅰ", "Ⅱ", "Ⅲ", "Ⅳ"];

/* ---------- 航线棋盘（原创装饰图，非历史图像） ---------- */
var STAGE_COLORS = {
  order: "#b08a3e",
  production: "#a8402a",
  trade: "#2b5f80",
  market: "#4a6a44"
};
var BOARD_PATH = "M 60 300 C 230 300, 180 50, 410 50 C 640 50, 590 300, 760 300";

var SHIP_SVG =
  '<g class="ship" transform="scale(0.85)">' +
    '<g class="bob">' +
      '<path d="M -20 8 L 20 8 L 12 20 L -12 20 Z" fill="#852b18" stroke="#26201a" stroke-width="2.5"/>' +
      '<rect x="-1.5" y="-30" width="3" height="38" fill="#26201a"/>' +
      '<path d="M 2 -26 L 2 -4 L 24 -10 Z" fill="#fdf8ec" stroke="#26201a" stroke-width="2.5"/>' +
      '<path d="M -2 -24 L -2 -6 L -18 -12 Z" fill="#b08a3e" stroke="#26201a" stroke-width="2"/>' +
    '</g>' +
  '</g>';

/* ---------- 工匠随机形象（原创卡通，非历史人物） ---------- */
var CRAFTSMEN = [
  { zh: "阿译", robe: "#a8402a", hair: "#26201a", accent: "#b08a3e" },
  { zh: "阿青", robe: "#2b5f80", hair: "#3f3a33", accent: "#c9a45a" },
  { zh: "阿彩", robe: "#4a6a44", hair: "#26201a", accent: "#d08a3e" },
  { zh: "阿福", robe: "#8a5a2b", hair: "#6b4a2a", accent: "#a8402a" }
];

function craftsmanSVG(idx) {
  var p = CRAFTSMEN[idx] || CRAFTSMEN[0];
  return '<svg class="craftsman thinking" viewBox="0 0 220 330" aria-hidden="true">' +
    /* 腿与鞋 */
    '<path d="M 88 252 L 88 296 M 132 252 L 132 296" stroke="#26201a" stroke-width="11" stroke-linecap="round"/>' +
    '<path d="M 80 300 h 18 M 124 300 h 18" stroke="#26201a" stroke-width="9" stroke-linecap="round"/>' +
    /* 袍身 */
    '<path d="M 76 128 L 144 128 L 157 252 L 63 252 Z" fill="' + p.robe + '" stroke="#26201a" stroke-width="3"/>' +
    /* 腰带 */
    '<path d="M 66 202 L 154 202" stroke="#26201a" stroke-width="5"/>' +
    '<rect x="102" y="196" width="16" height="12" fill="' + p.accent + '" stroke="#26201a" stroke-width="2"/>' +
    /* 手臂 */
    '<path d="M 78 142 C 58 156 46 176 44 194" fill="none" stroke="#26201a" stroke-width="10" stroke-linecap="round"/>' +
    '<path d="M 142 142 C 162 156 174 176 176 194" fill="none" stroke="#26201a" stroke-width="10" stroke-linecap="round"/>' +
    /* 手 */
    '<circle cx="44" cy="196" r="7.5" fill="#f2d8b3" stroke="#26201a" stroke-width="2.5"/>' +
    '<circle cx="176" cy="196" r="7.5" fill="#f2d8b3" stroke="#26201a" stroke-width="2.5"/>' +
    /* 画笔（右手） */
    '<g transform="rotate(18 176 196)">' +
      '<rect x="173" y="168" width="6" height="30" rx="3" fill="' + p.accent + '" stroke="#26201a" stroke-width="2"/>' +
      '<path d="M 173 198 h 6 v 7 l -3 5 l -3 -5 Z" fill="' + p.robe + '" stroke="#26201a" stroke-width="1.5"/>' +
    '</g>' +
    /* 头 */
    '<circle cx="110" cy="84" r="44" fill="#f2d8b3" stroke="#26201a" stroke-width="3"/>' +
    /* 头发 */
    '<path d="M 66 72 Q 110 16 154 72 Q 110 50 66 72 Z" fill="' + p.hair + '"/>' +
    /* 耳朵 */
    '<circle cx="66" cy="90" r="6.5" fill="#f2d8b3" stroke="#26201a" stroke-width="2.5"/>' +
    '<circle cx="154" cy="90" r="6.5" fill="#f2d8b3" stroke="#26201a" stroke-width="2.5"/>' +
    /* 眉毛 */
    '<path d="M 86 74 q 8 -4 15 -1" fill="none" stroke="#26201a" stroke-width="2.6" stroke-linecap="round"/>' +
    '<path d="M 119 73 q 8 -3 15 1" fill="none" stroke="#26201a" stroke-width="2.6" stroke-linecap="round"/>' +
    /* 眼睛（带高光） */
    '<ellipse cx="94" cy="88" rx="4.6" ry="5.6" fill="#26201a"/>' +
    '<ellipse cx="126" cy="88" rx="4.6" ry="5.6" fill="#26201a"/>' +
    '<circle cx="95.6" cy="85.6" r="1.5" fill="#fff"/>' +
    '<circle cx="127.6" cy="85.6" r="1.5" fill="#fff"/>' +
    /* 微笑 */
    '<path d="M 98 104 Q 110 115 122 104" fill="none" stroke="#26201a" stroke-width="3" stroke-linecap="round"/>' +
    /* 腮红 */
    '<circle cx="79" cy="101" r="6.5" fill="rgba(168,64,42,0.22)"/>' +
    '<circle cx="141" cy="101" r="6.5" fill="rgba(168,64,42,0.22)"/>' +
  '</svg>';
}

/* ---------- 订单出港动画用的小船（原创装饰） ---------- */
var SHIPPING_SVG =
  '<svg viewBox="0 0 140 80" aria-hidden="true">' +
    '<path d="M 10 62 L 130 62 L 112 78 L 28 78 Z" fill="#852b18" stroke="#26201a" stroke-width="3"/>' +
    '<rect x="66" y="18" width="4" height="44" fill="#26201a"/>' +
    '<path d="M 70 20 L 70 56 L 108 44 Z" fill="#fdf8ec" stroke="#26201a" stroke-width="3"/>' +
    '<rect x="26" y="40" width="32" height="22" fill="#b08a3e" stroke="#26201a" stroke-width="3"/>' +
    '<path d="M 26 40 L 58 62 M 58 40 L 26 62" stroke="#26201a" stroke-width="2"/>' +
    '<text x="42" y="56" text-anchor="middle" font-size="12" font-weight="800" fill="#26201a">货</text>' +
  '</svg>';

function $(sel, root) { return (root || document).querySelector(sel); }
function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

/* 界面文字：英文为主 + 中文注释（站点语言规范） */
function bi(t) { return t ? (t.en + " · " + t.zh) : ""; }
/* 待核实小标：仅当字段未核实（sourceStatus 非 "human-verified"）时显示（史实纪律） */
function statusTag(field) {
  return (!field || field.sourceStatus !== "human-verified") ? unverifiedTag() : "";
}
function unverifiedTag() { return ""; }
function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function escapeAttr(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

/* ---------- 渲染入口 ---------- */
function renderAll() {
  var title = $("#site-title");
  var sub = $("#site-subtitle");
  if (title) title.textContent = bi(D.meta.siteTitle);
  if (sub) sub.textContent = bi(D.meta.subtitle);
  renderHero();
  renderCaseFlow();
  renderResult();
  renderAbout();
}

/* ---------- ① Hero：选身份 + 亮钱袋 + 下单 ---------- */
function renderHero() {
  var root = $("#thesis-root");
  var short = D.thesis.short ? bi(D.thesis.short) : bi(D.thesis.statement);
  var role = roleOf();
  root.innerHTML =
    '<div class="hero">' +
      '<div class="hero-copy">' +
        '<p class="hero-kicker">Art History × Economic Dimension · 艺术史 × 经济维度</p>' +
        '<h1 class="hero-title" id="hero-title">From a European picture to a Chinese product.' +
          '<span class="hero-title-zh">从一张欧洲图样，到一件中国商品。</span></h1>' +
        '<p class="hero-short">' + short + '</p>' +
        '<p class="hero-game">下单 → 开工 → 出海 → 验货 → 收货 · Place it, make it, sail it home.</p>' +
        '<p class="identity-title">今天你是——<span>Pick your role</span></p>' +
        '<div class="role-row" role="radiogroup" aria-label="Identities 身份">' +
          ROLES.map(function (r) {
            return '<button type="button" class="role-card' + (journey.role === r.id ? " is-chosen" : "") + '" role="radio" aria-checked="' + (journey.role === r.id) + '" data-role="' + r.id + '">' +
              roleAvatarSVG(r) +
              '<span class="role-name">' + r.zh + ' · ' + r.en + '</span>' +
              '<span class="role-perk">' + r.perkZh + ' · ' + r.perkEn + '</span>' +
              '<span class="role-coins">起始 ' + r.coins + ' 金币</span>' +
            '</button>';
          }).join("") +
        '</div>' +
        '<p class="wallet-line">手头现金 <b id="wallet-amount">' + journey.coins + '</b> 金币 <span class="wallet-note">（模拟货币，非历史数据）</span></p>' +
        '<div class="hero-actions">' +
          '<button type="button" class="btn btn-seal" id="hero-start">我要订购 Order now →</button>' +
          '<button type="button" class="btn btn-outline" id="hero-full-btn" aria-expanded="false" aria-controls="hero-full">完整论点 Full thesis ＋</button>' +
        '</div>' +
        '<div class="hero-full" id="hero-full" hidden><p>' + bi(D.thesis.statement) + '</p></div>' +
      '</div>' +
    '</div>';

  /* 身份选择：更新钱袋与高亮，顺便刷新 HUD */
  $$(".role-card", root).forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (journey.orderPlaced) {
        showEventCard({ tag: "提示 · Hint", title: "订单已经下过了", text: "身份在这一单里固定。Role locked for this order.", delta: 0 });
        return;
      }
      journey.role = btn.getAttribute("data-role");
      journey.coins = roleCoins();
      $$(".role-card", root).forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-chosen", on);
        b.setAttribute("aria-checked", String(on));
      });
      var w = $("#wallet-amount");
      if (w) w.textContent = String(journey.coins);
      renderJourneyStrip();
    });
  });

  $("#hero-start").addEventListener("click", function () {
    resetJourney();
    renderWizard();
    renderResult();
    showView("cases");
    goToStep(1);
  });
  var fullBtn = $("#hero-full-btn");
  var full = $("#hero-full");
  fullBtn.addEventListener("click", function () {
    var open = fullBtn.getAttribute("aria-expanded") !== "true";
    fullBtn.setAttribute("aria-expanded", String(open));
    full.hidden = !open;
    fullBtn.textContent = open ? "收起完整论点 Hide full thesis －" : "完整论点 Full thesis ＋";
  });
}

/* ---------- ② 案例流程 ---------- */
function renderCaseFlow() {
  var root = $("#cases-root");
  root.innerHTML =
    '<div class="case-picker" role="radiogroup" aria-label="Case selection 案例选择" id="case-picker"></div>' +
    '<div class="wizard" id="wizard">' +
      '<div class="journey-strip" id="journey-strip" aria-live="polite"></div>' +
      '<ol class="step-tabs" id="step-tabs" aria-label="Steps 步骤"></ol>' +
      '<div class="wizard-body" id="wizard-body" aria-live="polite"></div>' +
      '<div class="wizard-controls">' +
        '<button type="button" class="btn btn-outline" id="wizard-back">← Back 上一步</button>' +
        '<button type="button" class="btn btn-seal" id="wizard-next">Next 下一步 →</button>' +
      '</div>' +
      '<p class="wizard-hint" id="wizard-hint" aria-live="polite"></p>' +
    '</div>';
  renderCasePicker();
  renderWizard();
}

function renderCasePicker() {
  var root = $("#case-picker");
  var sealClass = ["case-a", "case-b", "case-c"];
  root.innerHTML = D.cases.map(function (c, i) {
    var p = CASE_PRODUCTS[c.id] || { product: c.name, specs: [], baseSale: 0 };
    return '<button type="button" class="case-card ' + (sealClass[i] || "") + '" role="radio" aria-checked="' + (c.id === state.activeCaseId) + '" data-case="' + c.id + '">' +
      '<span class="case-seal" aria-hidden="true">' + (ROMAN[i] || (i + 1)) + '</span>' +
      '<span class="case-main">' +
        '<span class="case-name">' + p.product.zh + '</span>' +
        '<span class="case-en">' + p.product.en + '</span>' +
        '<ul class="case-specs">' + p.specs.map(function (s) { return "<li>" + bi(s) + "</li>"; }).join("") + '</ul>' +
        '<span class="case-price">估价约 ' + p.baseSale + ' 金币</span>' +
      '</span>' +
      '<span class="case-open">下单 Order →</span>' +
    '</button>';
  }).join("");
  $$(".case-card", root).forEach(function (btn) {
    btn.addEventListener("click", function () { selectCase(btn.getAttribute("data-case")); });
    btn.addEventListener("keydown", function (e) {
      var list = $$(".case-card", root);
      var idx = list.indexOf(btn);
      var next = null;
      if (e.key === "ArrowRight") next = list[(idx + 1) % list.length];
      else if (e.key === "ArrowLeft") next = list[(idx - 1 + list.length) % list.length];
      if (next) { e.preventDefault(); next.focus(); }
    });
  });
}

function selectCase(id) {
  state.activeCaseId = id;
  state.step = 1;
  state.maxStep = 1;
  state.aspect = "kept";
  state.boardPos = 0;
  /* 换案例 = 新的一单；署名保留，工匠随机换人 */
  journey.orderNo = genOrderNo();
  journey.craftsmanIdx = Math.floor(Math.random() * CRAFTSMEN.length);
  journey.batch = "standard";
  journey.coins = roleCoins();
  journey.spent = 0;
  journey.earned = 0;
  journey.encounters = 0;
  journey.orderPlaced = false;
  journey.stampFees = {};
  journey.finished = false;
  journey.decisions = {};
  journey.decisionOrder = [];
  journey.maxStation = 0;
  journey.loopClosed = false;
  journey.stamped = {};
  journey.accidents = 0;
  clearAutoSail();
  renderCasePicker();
  renderWizard();
  renderResult();
  var btn = $('.case-card[data-case="' + id + '"]');
  if (btn) btn.focus();
}

function activeCase() {
  return D.cases.filter(function (c) { return c.id === state.activeCaseId; })[0] || D.cases[0];
}

function slotImages(c, slots) {
  return slots.map(function (s) {
    return c.images.filter(function (img) { return img.slot === s; })[0];
  }).filter(Boolean);
}

/* ---------- 向导 ---------- */
function renderStepTabs() {
  var root = $("#step-tabs");
  /* 关卡完成状态：让四步像同一份订单的连续阶段；未解锁的关卡锁住 */
  var done = {
    1: state.step > 1,
    2: journey.decisionOrder.length >= 4,
    3: journey.maxStation > 0,
    4: allStamped()
  };
  root.innerHTML = STEP_META.map(function (s, i) {
    var n = i + 1;
    var cur = n === state.step;
    var locked = n > state.maxStep;
    return '<li><button type="button" class="step-tab' + (cur ? " is-current" : "") + (done[n] ? " is-done" : "") + (locked ? " is-locked" : "") + '" data-step="' + n + '"' +
      (cur ? ' aria-current="step"' : "") + (locked ? ' disabled aria-disabled="true" title="先完成前面的关卡"' : "") + '>' +
      '<b aria-hidden="true">' + (done[n] ? "✓" : (locked ? "·" : n)) + '</b><span>' + s.zh + ' ' + s.en + '</span></button></li>';
  }).join("");
  $$(".step-tab", root).forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (btn.disabled) return;
      setStep(parseInt(btn.getAttribute("data-step"), 10));
    });
  });
}

/* 旅程状态条：一直显示“同一份订单”的进度与游戏分数 */
function scoreNow() {
  var c = activeCase();
  var n = c ? c.chain.nodes.length : 0;
  var stations = Math.min(journey.maxStation + 1, n);
  var stamped = D.thesis.chain.filter(function (ch) { return journey.stamped[ch.id]; }).length;
  return journey.decisionOrder.length * 10 + Math.max(0, stations - 1) * 5 + stamped * 20 + (journey.finished ? 50 : 0);
}

function renderJourneyStrip() {
  var el = $("#journey-strip");
  if (!el) return;
  var c = activeCase();
  if (!c) return;
  var idx = D.cases.indexOf(c);
  var n = c.chain.nodes.length;
  var stations = Math.min(journey.maxStation + 1, n);
  var stamped = D.thesis.chain.filter(function (ch) { return journey.stamped[ch.id]; }).length;
  var stage = journey.finished ? 5 : state.step;
  el.innerHTML =
    '<span class="js-chip js-case" title="模拟订单号">No. ' + journey.orderNo + ' · ' + (ROMAN[idx] || "Ⅰ") + ' ' + c.name.zh + '</span>' +
    '<span class="js-chip js-role">身份 ' + roleOf().zh + '</span>' +
    '<span class="js-chip js-batch">' + batchOf().zh + '</span>' +
    '<span class="js-chip">阶段 ' + stage + ' / 5</span>' +
    '<span class="js-chip">要求 ' + journey.decisionOrder.length + '/4 · 航程 ' + stations + '/' + n + ' · 验讫 ' + stamped + '/3</span>' +
    '<span class="js-chip js-score">金币 ' + journey.coins + '</span>';
}

function allStamped() {
  return D.thesis.chain.every(function (ch) { return journey.stamped[ch.id]; });
}

/* 当前关卡的目标与放行条件 */
function nextStateFor(c) {
  var label = "Next 下一步 →";
  var canNext = true;
  var hint = "";
  if (state.step === 1) {
    label = "确认订单 Confirm →";
  } else if (state.step === 2) {
    label = "送去上船 Ship it →";
    canNext = journey.decisionOrder.length >= 4;
    hint = canNext ? "" : "还差 " + (4 - journey.decisionOrder.length) + " 个要求没提：四个选择都要点一遍。";
  } else if (state.step === 3) {
    var nNodes = c.chain.nodes.length;
    label = "到港验货 Check in →";
    canNext = journey.maxStation >= nNodes - 1;
    hint = canNext ? "" : "先把船开到终点站（掷骰子或自动航行）。";
  } else {
    label = "提货 Receive →";
    var left = 3 - D.thesis.chain.filter(function (ch) { return journey.stamped[ch.id]; }).length;
    canNext = left === 0;
    hint = canNext ? "" : "还差 " + left + " 枚验讫章没盖。";
  }
  return { label: label, canNext: canNext, hint: hint };
}

function applyWizardNext(c) {
  var next = $("#wizard-next");
  if (!next) return;
  var s = nextStateFor(c);
  next.textContent = s.label;
  next.disabled = !s.canNext;
  next.classList.toggle("is-ready", s.canNext && state.step > 1);
  var hintEl = $("#wizard-hint");
  if (hintEl) hintEl.textContent = s.hint;
}

function renderWizard() {
  var c = activeCase();
  if (!c) return;
  var oldChoice = document.getElementById("choice-card");
  if (oldChoice) oldChoice.remove();
  clearAutoSail();
  renderStepTabs();
  renderJourneyStrip();
  $("#wizard-body").innerHTML = wizardStepHTML(c);
  setupBoard(c);   // Step 3 棋盘：计算站点坐标并放小船
  var back = $("#wizard-back");
  back.disabled = state.step === 1;
  applyWizardNext(c);   // 关卡目标 & 放行条件
  wireWizard(c);
}

function wizardStepHTML(c) {
  var step = state.step;
  var head = '<h3 class="wizard-title" tabindex="-1"><span class="wizard-num" aria-hidden="true">' + step + '</span>' +
    STEP_TITLES[step - 1].zh + ' · ' + STEP_TITLES[step - 1].en + '</h3>';

  /* Step 1 — 订单即图像 */
  if (step === 1) {
    var p1 = slotImages(c, ["P1"]);
    return head +
      '<p class="wizard-lead">你订的是：' + bi(CASE_PRODUCTS[c.id].product) + '。先选单量，定金、船费与卖价都会变。Pick a batch size first.</p>' +
      '<div class="batch-row" role="radiogroup" aria-label="Batch size 单量">' +
        BATCHES.map(function (bt) {
          return '<button type="button" class="batch-chip' + (journey.batch === bt.id ? " is-chosen" : "") + '" data-batch="' + bt.id + '" role="radio" aria-checked="' + (journey.batch === bt.id) + '">' +
            '<b>' + bt.zh + '</b>' +
            '<span class="batch-meta">定金 −' + bt.fee + ' 金币 · 卖价 ×' + bt.saleMul + (bt.extraSail ? ' · 船费 +' + bt.extraSail : '') + '</span>' +
          '</button>';
        }).join("") +
      '</div>' +
      '<div class="fact-grid">' +
        '<div class="fact"><span class="fact-label">Time / place 时空</span><p>' + bi(c.timePlace) + statusTag(c.timePlace) + '</p></div>' +
        '<div class="fact"><span class="fact-label">What arrived 订单带来什么</span><p>' + bi(c.sourceImage) + statusTag(c.sourceImage) + '</p></div>' +
      '</div>' +
      '<div class="wizard-figures">' + p1.map(imageFigure).join("") + '</div>';
  }

  /* Step 2 — 工匠随机形象 + 思考气泡抉择（每个要求有工本） */
  if (step === 2) {
    var btns = ASPECTS.map(function (a) {
      var cost = roleCost(ASPECT_COST[a.key]);
      var costText = (cost > 0 ? "−" + cost : "+" + Math.abs(cost)) + " 金币";
      return '<button type="button" class="bubble-btn" aria-pressed="' + (state.aspect === a.key) + '" data-aspect="' + a.key + '">' +
        '<span class="aspect-mark" aria-hidden="true">' + a.mark + '</span>' +
        '<span>' + D.ui.tabs[a.key].zh + ' ' + D.ui.tabs[a.key].en + '<em class="cost">' + costText + '</em><span class="aspect-tip">' + bi(ASPECT_TIPS[a.key]) + '</span></span></button>';
    }).join("");
    var say = ASPECT_SAY[state.aspect];
    var block = c.adaptation[state.aspect];
    var figs = slotImages(c, ["P2", "P4a", "P4b"]);
    var crafter = CRAFTSMEN[journey.craftsmanIdx] || CRAFTSMEN[0];
    return head +
      '<p class="wizard-lead">Every element is a choice — and every choice has a cost. 每个元素都是一次决定，也都有工本。</p>' +
      '<p class="wizard-goal">已提要求 Requirements: <b>' + journey.decisionOrder.length + ' / 4</b> · 金币 <b>' + journey.coins + '</b></p>' +
      '<div class="craft-row">' +
        '<div class="craft-stage">' +
          '<p class="craft-name">' + crafter.zh + ' · the painter</p>' +
          '<div class="bubble">' +
            '<p class="bubble-ask">这里怎么办？ What now?</p>' +
            '<div class="bubble-btns" role="group" aria-label="Adaptation choices 改编选择">' + btns + '</div>' +
            '<p class="bubble-say" id="bubble-say" aria-live="polite">' + say.zh + ' ' + say.en + '</p>' +
          '</div>' +
          craftsmanSVG(journey.craftsmanIdx) +
        '</div>' +
        '<div>' +
          '<div class="aspect-result">' +
            '<p class="aspect-result-head">' + D.ui.tabs[state.aspect].zh + ' · ' + D.ui.tabs[state.aspect].en + '</p>' +
            '<p>' + bi(block.explanation) + '</p>' +
            '<ul>' + block.items.map(function (it) { return "<li>" + bi(it) + "</li>"; }).join("") + '</ul>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="wizard-figures">' + figs.map(imageFigure).join("") + '</div>';
  }

  /* Step 3 — 航线棋盘（飞行棋式 + 自动航行） */
  if (step === 3) {
    return head +
      '<p class="wizard-lead">掷骰子前进（1–3 站），到站可能遇到人/事，要你两选一。Roll the die and choose at each encounter.</p>' +
      boardHTML(c) +
      '<div class="fact"><span class="fact-label"><span class="tip-badge">小知识</span> Economic meaning 经济含义</span><p>' + bi(c.economicMeaning) + statusTag(c.economicMeaning) + '</p></div>';
  }

  /* Step 4 — 三条件检验台（盖章解锁订单卡） */
  var count = D.thesis.chain.filter(function (ch) { return journey.stamped[ch.id]; }).length;
  var stampCards = D.thesis.chain.map(function (ch, i) {
    var found = c.exchange.filter(function (x) { return x.id === ch.id; })[0];
    var judgment = (found && found.judgment) || { en: "—", zh: "—" };
    var on = !!journey.stamped[ch.id];
    return '<div class="cond2' + (on ? " is-stamped" : "") + '">' +
      '<div class="cond2-head">' +
        '<span class="cond2-num" aria-hidden="true">' + (ROMAN[i] || (i + 1)) + '</span>' +
        '<p class="cond2-label">' + ch.label.zh + ' · ' + ch.label.en + '</p>' +
        '<button type="button" class="stamp-btn" data-cond="' + ch.id + '" aria-pressed="' + on + '">' +
          (on ? "✓ HOLDS 成立" : "＋ 检验 Verify") + '</button>' +
      '</div>' +
      '<div class="cond2-body" id="cond2-body-' + ch.id + '"' + (on ? "" : " hidden") + '>' +
        '<p><span class="tip-badge">小知识</span>' + bi(judgment) + unverifiedTag() + '</p>' +
        '<p class="cond2-def">' + bi(ch.definition) + '</p>' +
      '</div>' +
    '</div>';
  }).join("");
  return head +
    '<p class="wizard-lead">Stamp all three — each stamp costs ' + STAMP_COST + ' coins. 三条盖满，解锁订单卡；每枚验讫章 ' + STAMP_COST + ' 金币。</p>' +
    '<p class="cond-progress' + (count === 3 ? " is-done" : "") + '" id="cond-progress">已盖章 ' + count + ' / 3</p>' +
    '<div class="cond-list">' + stampCards + '</div>';
}

/* ---------- 航线棋盘 ---------- */
function boardHTML(c) {
  return '<div class="board" id="board">' +
    '<svg viewBox="0 0 820 340" role="group" aria-label="Trade route board 航线棋盘">' +
      '<g id="board-waves" aria-hidden="true">' +
        '<path d="M 40 330 Q 90 312 140 330 T 240 330 T 340 330 T 440 330 T 540 330 T 640 330 T 740 330"/>' +
        '<path d="M 20 344 Q 70 328 120 344 T 220 344 T 320 344 T 420 344 T 520 344 T 620 344 T 720 344"/>' +
      '</g>' +
      '<path id="board-path" d="' + BOARD_PATH + '"/>' +
      '<path id="board-trail" d="' + BOARD_PATH + '"/>' +
      '<g id="board-compass" aria-hidden="true" transform="translate(736 62)">' +
        '<circle r="24" fill="none" stroke="#2b5f80" stroke-opacity="0.45" stroke-width="2"/>' +
        '<circle r="15" fill="none" stroke="#2b5f80" stroke-opacity="0.3" stroke-width="1.5"/>' +
        '<path d="M 0 -22 L 5 0 L 0 22 L -5 0 Z" fill="#a8402a" stroke="#26201a" stroke-width="1.5"/>' +
        '<path d="M -22 0 L 0 4 L 22 0 L 0 -4 Z" fill="#2b5f80" stroke="#26201a" stroke-width="1.5"/>' +
        '<circle r="3" fill="#26201a"/>' +
      '</g>' +
      '<g id="board-nodes"></g>' +
      '<g id="board-token">' + SHIP_SVG + '</g>' +
    '</svg>' +
    '<p class="board-event" id="board-event" hidden aria-live="polite"></p>' +
    '<div class="board-celebrate" id="board-celebrate" hidden><span class="board-stamp">LOOP CLOSED 闭环完成 · 重订！</span></div>' +
    '<div class="board-ui">' +
      '<p class="board-station" id="board-station"></p>' +
      '<span class="dice" id="board-dice" aria-live="polite">–</span>' +
      '<span class="board-cost" id="board-cost">每站船费 −' + (roleSailCost() + batchOf().extraSail) + ' · 遭遇两选一</span>' +
      '<button type="button" class="btn btn-cobalt" id="board-sail">掷骰子 Roll</button>' +
      '<button type="button" class="btn btn-outline" id="board-auto">自动航行 Auto →</button>' +
      '<button type="button" class="btn btn-outline btn-sm" id="board-reset">回起点 ↺</button>' +
    '</div>' +
  '</div>' +
  '<p class="chain-detail" id="chain-detail" aria-live="polite"></p>';
}

function setupBoard(c) {
  var board = document.getElementById("board");
  if (!board) return;
  var path = document.getElementById("board-path");
  var total = path.getTotalLength();
  var trail = document.getElementById("board-trail");
  board._len = total;
  if (trail) {
    trail.style.strokeDasharray = String(total);
    trail.style.strokeDashoffset = String(total);
  }
  var nodes = c.chain.nodes;
  var n = nodes.length;
  var nodesG = document.getElementById("board-nodes");
  var SVGNS = "http://www.w3.org/2000/svg";
  var pts = [];

  nodes.forEach(function (node, i) {
    var t = n === 1 ? 0 : i / (n - 1);
    var p = path.getPointAtLength(total * t);
    pts.push({ x: p.x, y: p.y });

    var g = document.createElementNS(SVGNS, "g");
    g.setAttribute("class", "stop stage-" + node.stage);
    g.setAttribute("data-node", node.id);
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "button");
    g.setAttribute("aria-label", "第 " + (i + 1) + " 站 " + node.label.zh);

    var base = document.createElementNS(SVGNS, "circle");
    base.setAttribute("class", "base");
    base.setAttribute("cx", p.x);
    base.setAttribute("cy", p.y);
    base.setAttribute("r", "17");
    base.setAttribute("fill", STAGE_COLORS[node.stage] || "#675c4d");

    var ring = document.createElementNS(SVGNS, "circle");
    ring.setAttribute("class", "ring");
    ring.setAttribute("cx", p.x);
    ring.setAttribute("cy", p.y);
    ring.setAttribute("r", "23");

    var txt = document.createElementNS(SVGNS, "text");
    txt.setAttribute("x", p.x);
    txt.setAttribute("y", p.y);
    txt.setAttribute("text-anchor", "middle");
    txt.setAttribute("dy", "0.35em");
    txt.setAttribute("fill", "#fff");
    txt.setAttribute("font-size", "13");
    txt.textContent = i + 1;

    g.appendChild(base);
    g.appendChild(ring);
    g.appendChild(txt);
    nodesG.appendChild(g);

    (function (idx) {
      g.addEventListener("mouseenter", function () { showStopDetail(c, idx); });
      g.addEventListener("click", function () { setBoardPos(idx, c); });
      g.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setBoardPos(idx, c); }
      });
    })(i);
  });

  board._pts = pts;
  state.boardPos = Math.max(0, Math.min(state.boardPos, n - 1));
  setBoardPos(state.boardPos, c);
}

function placeToken(board, p) {
  var token = board.querySelector("#board-token");
  token.setAttribute("transform", "translate(" + p.x + ", " + (p.y - 34) + ")");
}

function setBoardPos(i, c) {
  var board = document.getElementById("board");
  if (!board) return;
  var n = c.chain.nodes.length;
  var prevMax = journey.maxStation;
  state.boardPos = Math.max(0, Math.min(i, n - 1));
  /* 前进到新站点：按跨越的站数扣船费（单量大的船更重，船费更高） */
  if (state.boardPos > prevMax) {
    var gained = state.boardPos - prevMax;
    journey.maxStation = state.boardPos;
    addCoins(-(roleSailCost() + batchOf().extraSail) * gained);
  }
  renderJourneyStrip();
  var pts = board._pts || [];
  if (pts[state.boardPos]) placeToken(board, pts[state.boardPos]);

  /* 走过航段变红：用 stroke-dashoffset 画进度 */
  var trail = document.getElementById("board-trail");
  if (trail && board._len) {
    var frac = n === 1 ? 1 : state.boardPos / (n - 1);
    trail.style.strokeDashoffset = String(board._len * (1 - frac));
  }

  var stops = $$("#board-nodes .stop");
  stops.forEach(function (g, k) {
    g.classList.toggle("is-current", k === state.boardPos);
    g.classList.toggle("is-done", k < state.boardPos);
  });

  var node = c.chain.nodes[state.boardPos];
  var station = $("#board-station");
  station.innerHTML = "第 " + (state.boardPos + 1) + " / " + n + " 站 · " + node.label.zh + " " + node.label.en;
  /* 到站弹出动画 */
  station.classList.remove("pop");
  void station.offsetWidth;
  station.classList.add("pop");

  $("#chain-detail").innerHTML = bi(node.detail) + unverifiedTag();

  var celebrate = $("#board-celebrate");
  var sail = $("#board-sail");
  if (state.boardPos === n - 1) {
    celebrate.hidden = false;
    if (sail) sail.textContent = "再跑一趟 Loop again ↺";
  } else {
    celebrate.hidden = true;
    if (sail) sail.textContent = "掷骰子 Roll";
  }
  applyWizardNext(c);   // 到站后即时放行“到港验货”
}

function showStopDetail(c, i) {
  var node = c.chain.nodes[i];
  var detail = $("#chain-detail");
  if (detail) detail.innerHTML = bi(node.detail) + unverifiedTag();
}

/* ---------- 掷骰子 + 两选一遭遇 ---------- */
var moving = false;
var autoOn = false;

function setBoardBusy(b) {
  ["board-sail", "board-auto", "board-reset"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.disabled = b;
  });
}

function rollDie() { return 1 + Math.floor(Math.random() * 3); }

function rollAndMove(c, auto) {
  if (moving) return;
  var n = c.chain.nodes.length;
  if (state.boardPos >= n - 1) { journey.loopClosed = true; setBoardPos(0, c); }
  var die = rollDie();
  var dice = $("#board-dice");
  if (dice) {
    dice.textContent = die;
    dice.classList.remove("is-rolling");
    void dice.offsetWidth;
    dice.classList.add("is-rolling");
  }
  var steps = Math.min(die, n - 1 - state.boardPos);
  if (steps <= 0) { encounterChoice(c, auto); return; }
  moving = true;
  setBoardBusy(true);
  var i = 0;
  function next() {
    if (i >= steps) {
      moving = false;
      setBoardBusy(false);
      encounterChoice(c, auto);
      return;
    }
    i++;
    setBoardPos(state.boardPos + 1, c);
    setTimeout(next, prefersReducedMotion() ? 120 : 380);
  }
  setTimeout(next, prefersReducedMotion() ? 0 : 300);
}

/* 到站遭遇：60% 概率弹出两选一 */
function encounterChoice(c, auto) {
  var n = c.chain.nodes.length;
  if (state.boardPos === 0 || state.boardPos >= n - 1) return;
  if (Math.random() > 0.6) {
    if (!auto) showEventCard({ tag: "航行 · Sailing", title: "一路顺风", text: "Nothing happened. 无事发生。", delta: 0 });
    return;
  }
  var e = CHOICE_ENCOUNTERS[Math.floor(Math.random() * CHOICE_ENCOUNTERS.length)];
  if (auto) { applyChoice(c, e, e.options[0]); return; }
  showChoiceCard(c, e);
}

function showChoiceCard(c, e) {
  var old = document.getElementById("choice-card");
  if (old) old.remove();
  var card = document.createElement("div");
  card.id = "choice-card";
  card.className = "choice-card";
  card.innerHTML =
    '<p class="event-tag">' + e.tag + '</p>' +
    '<p class="event-title">' + e.title + '</p>' +
    '<p class="event-text">' + e.text + '</p>' +
    '<div class="choice-btns">' +
      e.options.map(function (opt, i) {
        return '<button type="button" class="btn btn-outline btn-sm choice-btn" data-opt="' + i + '">' + opt.label + '</button>';
      }).join("") +
    '</div>';
  document.body.appendChild(card);
  $$(".choice-btn", card).forEach(function (btn) {
    btn.onclick = function () {
      var opt = e.options[parseInt(btn.getAttribute("data-opt"), 10)];
      card.remove();
      applyChoice(c, e, opt);
    };
  });
}

function applyChoice(c, e, opt) {
  journey.encounters += 1;
  if (opt.effect.coins) addCoins(opt.effect.coins);
  showEventCard({ tag: e.tag, title: e.title, text: opt.label, delta: opt.effect.coins || 0 });
  if (opt.effect.step) {
    var n = c.chain.nodes.length;
    var target = Math.max(0, Math.min(n - 1, state.boardPos + opt.effect.step));
    setTimeout(function () {
      if (document.getElementById("board")) setBoardPos(target, c);
    }, 420);
  }
  renderJourneyStrip();
}

/* 自动航行：自动掷骰并默认选第一项（用于快速演示，可随时停止） */
function autoSail(c) {
  autoOn = !autoOn;
  var autoBtn = $("#board-auto");
  if (autoBtn) autoBtn.textContent = autoOn ? "停止 Stop" : "自动航行 Auto →";
  if (!autoOn) { clearAutoSail(); return; }
  stepAuto(c);
}

function stepAuto(c) {
  if (!autoOn) return;
  var n = c.chain.nodes.length;
  if (state.boardPos >= n - 1) {
    autoOn = false;
    clearAutoSail();
    return;
  }
  rollAndMove(c, true);
  autoTimer = setTimeout(function () { stepAuto(c); }, 1700);
}

function clearAutoSail() {
  if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
  autoOn = false;
  var autoBtn = $("#board-auto");
  if (autoBtn) autoBtn.textContent = "自动航行 Auto →";
}

/* 绑定当前步骤的交互 */
function wireWizard(c) {
  $("#wizard-back").onclick = function () { if (state.step > 1) setStep(state.step - 1); };
  $("#wizard-next").onclick = function () {
    /* 第 1 关：交下单费 → 订单飞往广州作坊 → 转场到工匠 */
    if (state.step === 1) {
      if (!journey.orderPlaced) {
        journey.orderPlaced = true;
        var fee = batchOf().fee;
        addCoins(-fee);
        showEventCard({ tag: "支付 · Payment", title: "下单成功", text: "押金与寄样费。Deposit and sample fee.", delta: -fee });
      }
      if (document.querySelector(".order-flight")) return;
      playOrderFlight(function () {
        state.maxStep = Math.max(state.maxStep, 2);
        setStep(2);
      });
      return;
    }
    if (state.step < 4) {
      state.maxStep = Math.max(state.maxStep, state.step + 1);  // 解锁下一关
      setStep(state.step + 1);
    } else if (allStamped()) {
      goResult();
    }
  };

  /* Step 1：单量选择 */
  $$(".batch-chip").forEach(function (btn) {
    btn.onclick = function () {
      if (journey.orderPlaced) {
        showEventCard({ tag: "提示 · Hint", title: "订单已下", text: "单量在订单里固定。Batch locked for this order.", delta: 0 });
        return;
      }
      journey.batch = btn.getAttribute("data-batch");
      renderWizard();
      var fb = $('.batch-chip[data-batch="' + journey.batch + '"]');
      if (fb) fb.focus();
    };
  });

  /* Step 2：工匠气泡里的抉择按钮（记录进旅程） */
  $$(".bubble-btn").forEach(function (btn) {
    btn.onclick = function () {
      var key = btn.getAttribute("data-aspect");
      state.aspect = key;
      if (!journey.decisions[key]) {
        journey.decisions[key] = true;
        journey.decisionOrder.push(key);
        var cost = roleCost(ASPECT_COST[key] || 0);
        addCoins(-cost);
        showEventCard({ tag: "工本 · Cost", title: D.ui.tabs[key].zh + " " + D.ui.tabs[key].en, text: ASPECT_SAY[key].zh, delta: -cost });
      }
      renderWizard();
      var craft = $(".craftsman");
      if (craft) craft.classList.add("decided");
      var fb = $('.bubble-btn[data-aspect="' + key + '"]');
      if (fb) fb.focus();
    };
  });

  /* Step 3：起航 / 自动航行 / 回起点 */
  var sail = $("#board-sail");
  var autoBtn = $("#board-auto");
  var reset = $("#board-reset");
  if (sail) {
    sail.onclick = function () {
      if (autoOn) return;
      rollAndMove(c, false);
    };
  }
  if (autoBtn) autoBtn.onclick = function () { autoSail(c); };
  if (reset) reset.onclick = function () {
    clearAutoSail();
    setBoardPos(0, c);
  };

  /* Step 4：三条件盖章检验 */
  $$(".stamp-btn").forEach(function (btn) {
    btn.onclick = function () {
      var id = btn.getAttribute("data-cond");
      var on = !journey.stamped[id];
      if (on) journey.stamped[id] = true;
      else delete journey.stamped[id];
      /* 每枚验讫章收一次验货费 */
      if (on && !journey.stampFees[id]) {
        journey.stampFees[id] = true;
        addCoins(-STAMP_COST);
        showEventCard({ tag: "验货费 · Fee", title: "验讫 · Stamped", text: "盖一枚验讫章。One stamp.", delta: -STAMP_COST });
      }
      btn.setAttribute("aria-pressed", String(on));
      btn.textContent = on ? "✓ HOLDS 成立" : "＋ 检验 Verify";
      var card = btn.closest(".cond2");
      if (card) {
        card.classList.toggle("is-stamped", on);
        card.classList.remove("slam");
        void card.offsetWidth;
        if (on) card.classList.add("slam");
        var imp = card.querySelector(".stamp-impression");
        if (!on && imp) imp.remove();
        if (on && !imp) {
          imp = document.createElement("span");
          imp.className = "stamp-impression";
          imp.setAttribute("aria-hidden", "true");
          imp.textContent = "✓ 验讫 HOLDS";
          card.appendChild(imp);
        }
      }
      var body = document.getElementById("cond2-body-" + id);
      if (body) body.hidden = !on;
      updateStampUI();
    };
  });
  updateStampUI();
}

/* 更新盖章进度与“提货”解锁状态（仅第 4 关生效，避免误禁用其他关卡的 Next） */
function updateStampUI() {
  var prog = $("#cond-progress");
  if (!prog) return;
  var count = D.thesis.chain.filter(function (ch) { return journey.stamped[ch.id]; }).length;
  prog.textContent = "已盖章 " + count + " / 3";
  prog.classList.toggle("is-done", count === 3);
  applyWizardNext(activeCase());
  renderJourneyStrip();
}

/* 切换步骤（不滚动）；只允许去已解锁的关卡 */
function setStep(n) {
  var target = Math.max(1, Math.min(4, n));
  if (target > state.maxStep) return;
  state.step = target;
  renderWizard();
  focusWizardTitle();
}

/* 从 Hero / 结果区跳步（滚动到向导） */
function goToStep(n) {
  var target = Math.max(1, Math.min(4, n));
  if (target > state.maxStep) return;
  state.step = target;
  renderWizard();
  var wizard = document.getElementById("wizard");
  if (wizard) {
    wizard.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  }
  focusWizardTitle();
}

function focusWizardTitle() {
  var h = $("#wizard-body h3");
  if (h) h.focus();
}

/* ---------- 结局：生成个性化订单卡 ---------- */
function goResult() {
  journey.finished = true;
  state.maxStep = 5;
  renderResult();
  renderJourneyStrip();
  showView("result");
  var h = $("#result h2");
  if (h) h.focus();
}

function resetJourney() {
  journey.orderNo = genOrderNo();
  journey.craftsmanIdx = Math.floor(Math.random() * CRAFTSMEN.length);
  journey.batch = "standard";
  journey.coins = roleCoins();
  journey.spent = 0;
  journey.earned = 0;
  journey.encounters = 0;
  journey.orderPlaced = false;
  journey.stampFees = {};
  journey.finished = false;
  journey.decisions = {};
  journey.decisionOrder = [];
  journey.maxStation = 0;
  journey.loopClosed = false;
  journey.stamped = {};
  journey.accidents = 0;
  state.step = 1;
  state.maxStep = 1;
  state.boardPos = 0;
  state.aspect = "kept";
  clearAutoSail();
}

function renderResult() {
  var root = $("#result-root");
  var c = activeCase();
  if (!journey.finished) {
    root.innerHTML =
      '<div class="result-locked">' +
        '<p class="result-locked-title">还没有订单卡</p>' +
        '<p class="result-locked-text">走完四关、盖满三枚验讫章，货物会在这里到港提货。</p>' +
        '<button type="button" class="btn btn-seal" id="result-go">去下单 Start →</button>' +
      '</div>';
    $("#result-go").onclick = function () { showView("cases"); goToStep(1); };
    return;
  }

  var n = c.chain.nodes.length;
  var reached = Math.min(journey.maxStation + 1, n);
  var stampedCount = D.thesis.chain.filter(function (ch) { return journey.stamped[ch.id]; }).length;
  var decisions = journey.decisionOrder.map(function (k) {
    return '<span class="chip">' + ASPECTS.filter(function (a) { return a.key === k; })[0].mark + ' ' + D.ui.tabs[k].zh + '</span>';
  }).join("") || '<span class="chip chip-empty">还没提要求 — 去第 2 关试试</span>';

  /* 结局算账：成交价 = 基础估价 × 单量系数 + 要求加成 + 重订奖励 */
  var base = (CASE_PRODUCTS[c.id] && CASE_PRODUCTS[c.id].baseSale) || 10000;
  var salePrice = Math.round(base * batchOf().saleMul) +
    journey.decisionOrder.reduce(function (s, k) { return s + (ASPECT_VALUE[k] || 0); }, 0) +
    (journey.loopClosed ? LOOP_BONUS : 0);
  var net = salePrice + journey.earned - journey.spent;

  root.innerHTML =
    '<div class="shipping" aria-label="Simulated shipment 模拟发货">' +
      '<div class="shipping-track">' +
        '<span class="shipping-boat">' + SHIPPING_SVG + '</span>' +
        '<span class="shipping-stamp">已出港<br>SHIPPED</span>' +
      '</div>' +
      '<p class="shipping-caption">货物已寄出（模拟）· Cargo shipped (simulated)</p>' +
    '</div>' +
    '<div class="order-card" id="order-card">' +
      '<div class="order-card-head">' +
        '<span class="order-card-seal">' + (ROMAN[D.cases.indexOf(c)] || "Ⅰ") + '</span>' +
        '<div>' +
          '<p class="order-card-kicker">The Order Translator · No. ' + journey.orderNo + ' · 模拟订单</p>' +
          '<p class="order-card-title">' + c.name.zh + ' · ' + c.name.en + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="ornament-divider is-small" aria-hidden="true"><span></span></div>' +
      '<label class="order-card-name"><span class="order-card-label">委托方 Order by</span>' +
        '<input id="card-name" type="text" placeholder="写下你的名字 Your name" value="' + escapeAttr(journey.name) + '"></label>' +
      '<div class="order-card-row"><span class="order-card-label">身份 Role</span><span>' + roleOf().zh + ' · ' + roleOf().en + '</span></div>' +
      '<div class="order-card-row"><span class="order-card-label">单量 Batch</span><span>' + batchOf().zh + ' · 卖价 ×' + batchOf().saleMul + '</span></div>' +
      '<div class="order-card-row"><span class="order-card-label">你提的要求</span><span>' + decisions + '</span></div>' +
      '<div class="order-card-row"><span class="order-card-label">航线 Journey</span><span>到达第 ' + reached + ' / ' + n + ' 站' +
        (reached === n ? ' · 完整航行 ✓' : '') + (journey.loopClosed ? ' · 又走了一圈（重订）↺' : '') + '</span></div>' +
      '<div class="order-card-row"><span class="order-card-label">途中遭遇</span><span>遭遇 ' + journey.encounters + ' 次' +
        (journey.loopClosed ? ' · 重订一次 ↺' : '') + '</span></div>' +
      '<div class="order-card-row"><span class="order-card-label">三条件检验</span><span>' + stampedCount + ' / 3 已盖章</span></div>' +
      '<div class="order-card-ledger">' +
        '<span>投入 Spent <b>' + journey.spent + '</b></span>' +
        '<span>途中收益 Earned <b>' + journey.earned + '</b></span>' +
        '<span>成交价 Sale <b>' + salePrice + '</b></span>' +
        '<span>净赚 Profit <b>' + net + '</b></span>' +
      '</div>' +
      '<p class="order-card-deal">你花 <b>' + journey.spent + '</b> 金币，得到一件成交价 <b>' + salePrice + '</b> 的货物。</p>' +
      '<div class="order-card-row"><span class="order-card-label">信誉 Score</span><span>' + scoreNow() + ' 分 · 通关 ✓</span></div>' +
      '<p class="order-card-stamp">定制<br>CUSTOM</p>' +
      '<p class="order-card-foot">模拟游戏结果，非历史文献。Simulated game result — not a historical document.</p>' +
    '</div>' +
    '<div class="order-card-actions">' +
      '<button type="button" class="btn btn-seal" id="card-print">打印这张卡 Print</button>' +
      '<button type="button" class="btn btn-outline" id="card-again">再玩一次 Play again ↺</button>' +
      '<button type="button" class="btn btn-outline" id="card-switch">换个案例 Switch case</button>' +
      '<button type="button" class="btn btn-outline" id="card-sources">查看来源 Sources →</button>' +
    '</div>';

  var nameInput = $("#card-name");
  nameInput.addEventListener("input", function () { journey.name = nameInput.value; });

  $("#card-print").onclick = function () { window.print(); };
  $("#card-again").onclick = function () {
    resetJourney();
    renderWizard();
    renderResult();
    showView("cases");
    goToStep(1);
  };
  $("#card-switch").onclick = function () {
    showView("cases");
    var picker = document.getElementById("case-picker");
    if (picker) picker.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    var first = $(".case-card");
    if (first) first.focus();
  };
  var srcBtn = $("#card-sources");
  if (srcBtn) srcBtn.onclick = function () { showView("about"); };
}

/* ---------- 图像图：紧凑缺图卡 + 找图按钮 ---------- */
function imageFigure(img) {
  if (img.src) {
    return (
      '<figure class="img-real" data-slot="' + img.slot + '">' +
        '<img src="' + img.src + '" alt="' + bi(img.alt) + '" loading="lazy">' +
        (img.credit ? '<figcaption>' + img.credit + '</figcaption>' : '') +
      '</figure>'
    );
  }
  var q = encodeURIComponent(img.searchKeywords.join("; ") + " " + img.institutions.join(" "));
  return (
    '<figure class="img-slot" data-slot="' + img.slot + '">' +
      '<div class="img-slot-frame" role="img" aria-label="' + bi(img.alt) + '">' +
        '<span class="img-slot-tag">' + img.slot + '</span>' +
        '<span class="img-slot-role">' + img.role + '</span>' +
        '<span class="img-slot-plus" aria-hidden="true">＋</span>' +
      '</div>' +
      '<figcaption class="img-slot-cap">' +
        '<span class="img-slot-alt">' + bi(img.alt) + '</span>' +
        '<span class="img-slot-note">待替换为馆藏图 · no AI art</span>' +
        (img.searchKeywords.length
          ? '<a class="btn btn-outline btn-sm" href="https://www.google.com/search?q=' + q + '" target="_blank" rel="noopener">去找这张图 Find →</a>'
          : '') +
      '</figcaption>' +
    '</figure>'
  );
}

/* ---------- ④ 来源与待核实（默认收起） ---------- */
function renderAbout() {
  var root = $("#about-root");
  var refs = D.references ? (
    '<div class="verify-list"><strong>References 参考文献（已核对）</strong>' +
    '<p class="hint">' + bi(D.references.note) + '</p><ul>' +
    D.references.items.map(function (r) {
      return "<li><strong>" + r.type.zh + ' ' + r.type.en + '：</strong>' + bi(r.entry) + "</li>";
    }).join("") +
    '</ul></div>'
  ) : "";
  var caseLists = D.cases.map(function (c) {
    var pend = (c.verification && c.verification.pending) || [];
    return '<div class="verify-list"><strong>' + c.name.zh + ' · ' + c.name.en + '</strong>' +
      (pend.length
        ? '<ul>' + pend.map(function (p) { return "<li>" + p + "</li>"; }).join("") + '</ul>'
        : '<p class="hint">已核对（作者复核）。Reviewed by the author.</p>') +
      '</div>';
  }).join("");

  root.innerHTML =
    '<p class="note">历史断言已由作者复核；图片出处见各图注与下方来源。Claims reviewed by the author; image credits appear with each figure.</p>' +
    '<button type="button" class="btn btn-outline" id="sources-toggle" aria-expanded="false" aria-controls="sources-body">展开来源与参考 Expand ＋</button>' +
    '<div id="sources-body" hidden>' + refs + caseLists + '</div>' +
    '<p class="about-back"><button type="button" class="btn btn-seal" id="about-back">回到开头 Back to start ↺</button></p>';

  var btn = $("#sources-toggle");
  var body = $("#sources-body");
  btn.addEventListener("click", function () {
    var open = btn.getAttribute("aria-expanded") !== "true";
    btn.setAttribute("aria-expanded", String(open));
    body.hidden = !open;
    btn.textContent = open ? "收起来源与参考 Collapse －" : "展开来源与参考 Expand ＋";
  });
  var back = $("#about-back");
  if (back) back.onclick = function () { showView("intro"); };
}

/* ---------- 一步一屏：视图切换（不堆叠页面） ---------- */
var VIEWS = { intro: "#intro", cases: "#cases", result: "#result", about: "#about" };

function showView(name) {
  if (!VIEWS[name]) name = "intro";
  document.body.setAttribute("data-view", name);
  $$(".site-nav a").forEach(function (a) {
    if (a.getAttribute("href") === VIEWS[name]) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
  window.scrollTo({ top: 0, behavior: "auto" });
}

/* ---------- 锚点导航 → 视图切换 ---------- */
function wireNav() {
  $$(".site-nav a").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var name = (a.getAttribute("href") || "").replace("#", "");
      showView(name);
    });
  });
}

/* ---------- 待核实标记开关 ---------- */
function wireVerifyToggle() {
  var vt = document.getElementById("verify-toggle");
  if (!vt) return;
  vt.addEventListener("change", function () {
    document.body.classList.toggle("hide-unverified", !vt.checked);
  });
}

/* ---------- “本页论点”浮动按钮 ---------- */
function renderThesisBadge() {
  var badge = document.createElement("aside");
  badge.className = "thesis-badge";
  badge.setAttribute("aria-label", "Thesis 本页论点");
  badge.innerHTML =
    '<div class="thesis-badge-panel" id="thesis-badge-panel" hidden>' +
      '<button type="button" class="badge-close" aria-label="Close 关闭">×</button>' +
      '<p>' + bi(D.thesis.statement) + '</p>' +
    '</div>' +
    '<button type="button" class="thesis-badge-toggle" aria-expanded="false" aria-controls="thesis-badge-panel">' +
      '<span class="badge-stamp" aria-hidden="true">译</span> Thesis 论点</button>';
  document.body.appendChild(badge);

  var toggle = $(".thesis-badge-toggle", badge);
  var panel = $("#thesis-badge-panel");

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
  }
  toggle.addEventListener("click", function (e) {
    e.stopPropagation();
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });
  document.addEventListener("click", function (e) {
    if (!badge.contains(e.target) && toggle.getAttribute("aria-expanded") === "true") setOpen(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });
  $(".badge-close", panel).addEventListener("click", function (e) {
    e.stopPropagation();
    setOpen(false);
    toggle.focus();
  });
}

/* ---------- 启动 + 错误兜底 ---------- */
function init() {
  try {
    journey.craftsmanIdx = Math.floor(Math.random() * CRAFTSMEN.length);
    renderAll();
    renderThesisBadge();
    wireVerifyToggle();
    wireNav();
    showView("intro");
  } catch (err) {
    var banner = document.createElement("div");
    banner.className = "error-banner";
    banner.textContent = "Rendering error 渲染失败: " + err.message;
    document.body.insertBefore(banner, document.body.firstChild);
  }
}

document.addEventListener("DOMContentLoaded", init);
