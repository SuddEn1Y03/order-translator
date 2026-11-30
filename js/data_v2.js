/* ============================================================
   V2 数据：产业链叙事模拟器的玩法文案
   - 历史文本不在这里：全部从 V1 的 js/data.js 读取（案例 A）
   - 这里只放 V2 特有的：客户要求、操作选项、经济数值、结算文案
   ============================================================ */
window.V2_DATA = {
  ui: {
    stages: [
      { zh: "接单", en: "Order" },
      { zh: "开工", en: "Workshop" },
      { zh: "验收", en: "Delivery" }
    ],
    startFloat: 5000,   // 作坊周转金
    deposit: 3000,      // 客户定金
    baseCost: 2000,     // 基础物料 + 基本工钱
    basePrice: 9000,    // 基础成交价
    currency: { zh: "金币", en: "coins" }
  },

  client: {
    briefTitle: { en: "Client's brief", zh: "客户要求" },
    brief: [
      { en: "The family arms must be preserved exactly.", zh: "家族徽章必须完整保留。" },
      { en: "It should look a little exotic — a touch of China.", zh: "最好带一点异国情调、一点中国味。" }
    ],
    depositLine: { en: "Deposit paid with the order", zh: "随订单支付的定金" },
    caption1: {
      en: "A European client arrives with a black-and-white heraldic bookplate and a deposit. 客户带着一张黑白纹章藏书票和定金来到行商面前。",
      zh: "客户带着一张黑白纹章藏书票和定金来到行商面前。"
    },
    caption2: {
      en: "On the workshop bench in Canton: the same bookplate, now a pattern to be translated. 广州作坊的案头：这张藏书票已经变成待翻译的图样。",
      zh: "广州作坊的案头：这张藏书票已经变成待翻译的图样。"
    },
    caption3: {
      en: "The finished service reaches Europe. The client opens the crate and inspects. 成品抵达欧洲，客户开箱验货。",
      zh: "成品抵达欧洲，客户开箱验货。"
    }
  },

  /* 选项：
     cost 为正 = 花掉；为负 = 省下
     sat = 客户满意度；market = 市场溢价；repeat = 是否带来重订 */
  options: [
    {
      id: "kept",
      ref: "A04–A06",
      label: { en: "Keep: copy the Latin motto letter by letter", zh: "保留：忠实抄写拉丁文铭文" },
      cost: 200,
      sat: 2,
      market: 0,
      econ: {
        en: "Cost +200: painters spend hours on letters they cannot read, and one slip may make the client refuse the service.",
        zh: "成本 +200：画工要花大量时间辨认自己不认识的字母；抄错一处，客户可能拒收整套。"
      },
      source: "kept"
    },
    {
      id: "changed",
      ref: "A07–A09",
      label: { en: "Adapt: turn the engraving's hatching into flat famille-rose washes", zh: "改编：把版画排线改成粉彩平涂" },
      cost: 100,
      sat: 1,
      market: 200,
      econ: {
        en: "Cost +100: the surface suits enamel, but the print's modelled depth is lost.",
        zh: "成本 +100：适应了瓷面与珐琅，但原版版画的立体感被削弱。"
      },
      source: "changed"
    },
    {
      id: "added",
      ref: "A13–A15",
      label: { en: "Add: a ring of Chinese floral border in cheap local enamels", zh: "新增：加一圈廉价本土粉彩的中式花卉边饰" },
      cost: -50,
      sat: -1,
      market: 600,
      econ: {
        en: "Saves 50 coins: cheap local enamels ride the chinoiserie fashion, but the client's armorial commission drifts off-brief.",
        zh: "省下 50 金币：廉价本土粉彩迎合欧洲中国风热潮，但偏离了客户的纹章定制初衷。"
      },
      source: "added"
    },
    {
      id: "omitted",
      ref: "A10–A12",
      label: { en: "Omit: skip the tiny background detail and hatching", zh: "省略：略去细碎背景与排线" },
      cost: 0,
      sat: -3,
      market: 0,
      econ: {
        en: "Cost 0: saves labour, but a strict client may dock the final payment.",
        zh: "成本 0：省下工时，但严格客户可能因此扣尾款。"
      },
      source: "omitted"
    },
    {
      id: "integration",
      ref: "A23–A25 · A03",
      label: { en: "Systemise: make arms + border + palette a reusable kit", zh: "整合：把纹章、边饰、配色做成可复用的套件模板" },
      cost: 150,
      sat: 0,
      market: 400,
      repeat: true,
      econ: {
        en: "Cost +150: the workshop builds a template it can re-run for later orders — the first step from one object to a product category.",
        zh: "成本 +150：作坊留下一套可复用的模板，后续订单可以直接照着做——单件器物变成商品类别的第一步。"
      },
      source: "integration"
    }
  ],

  settlement: {
    verdict: {
      repeat: { en: "The client registers this pattern for a repeat order.", zh: "客户把这一套图案登记为下次续订的模板。" },
      omitted: { en: "The missing background detail was noticed: part of the final payment was docked.", zh: "背景细节的缺失被发现了：尾款被扣掉一部分。" },
      added: { en: "The Chinese border sold the piece, but the client felt the arms had been upstaged.", zh: "中式边饰让货更好卖，但客户觉得纹章被抢了风头。" },
      kept: { en: "The motto was copied faithfully — the client recognised the arms at once.", zh: "铭文被忠实抄写，客户一眼认出了自己的纹章。" },
      changed: { en: "The enamel surface was accepted as a fair translation of the print.", zh: "珐琅彩绘被接受为对版画的合理转译。" }
    },
    empty: {
      en: "You shipped the order untouched: a plain copy with no local work put into it.",
      zh: "你把订单原样发了出去：没有任何本地加工的普通复制品。"
    },
    summary: {
      zh: "每一次颜色的替换、每一段铭文的省略，不仅是艺术风格的碰撞，更是作坊为了控制成本、规避风险而做出的经济决策。这正是艺术知识转化为持久商品的过程。",
      en: "Every substitution of colour and every omitted inscription was more than a clash of styles: it was an economic decision about controlling cost and avoiding risk. That is how artistic knowledge became a lasting commodity."
    },
    note: { zh: "本页数值为模拟游戏设定，非历史数据；历史断言已由作者复核。", en: "All figures are simulated game values, not historical data; historical claims were reviewed by the author." }
  }
};
