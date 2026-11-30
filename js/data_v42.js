/* ============================================================
   V4.1 数据：六条商品线 + 客户类型 + 运输事件 + 结算规则
   历史正文不在此：全部从 V1 的 js/data.js 按 caseId 读取。
   货币：银元（Spanish dollar）——模拟数值，非史料数据。
   ============================================================ */
window.V42_DATA = {
  ui: {
    currency: { zh: "银元", en: "silver dollars" },
    startFunds: 5000,
    deposit: 800,
    baseCost: 4200,
    repeatDeposit: 600,
    returnPenalty: 3000,
    craftPerPoint: 80,
    satPerPoint: 150,
    craftStart: 1,
    craftMax: 6,
    repStart: 50,
    repeatMinStars: 4,
    repeatMinNet: 800,
    maxRounds: 3,
    roundBoost: 0.08
  },

  clientTypes: [
    { id: "strict", label: { zh: "严格纹章客户", en: "Strict armorial client" },
      desc: { zh: "徽章错一笔就扣钱", en: "One slip in the arms costs you." },
      marketMul: 1.0, redPenalty: 3, satBonus: 1, repeatMinStars: 4 },
    { id: "fashion", label: { zh: "时尚商人", en: "Fashion merchant" },
      desc: { zh: "要好卖，愿意为“中国风”多付", en: "Wants what sells; pays for chinoiserie." },
      marketMul: 1.3, redPenalty: 1, satBonus: 0, repeatMinStars: 4 },
    { id: "company", label: { zh: "公司采购", en: "Company buyer" },
      desc: { zh: "要成套、要稳定，重订门槛低", en: "Wants sets and consistency; easier to reorder." },
      marketMul: 1.1, redPenalty: 2, satBonus: 0, repeatMinStars: 3 }
  ],

  traits: [
    { id: "rush", label: { zh: "急单", en: "Rush order" },
      desc: { zh: "交期紧：卖价 +15%，船费 +100", en: "Tight deadline: +15% price, +100 shipping" },
      priceMul: 1.15, shipCost: 100 },
    { id: "complex", label: { zh: "纹章复杂", en: "Complex arms" },
      desc: { zh: "完美复刻成本 ×1.2，但满意度 +1", en: "Perfect copy ×1.2 cost, +1 satisfaction" },
      perfectCostMul: 1.2, sat: 1 },
    { id: "materials", label: { zh: "材料涨价", en: "Materials up" },
      desc: { zh: "基础成本 +300", en: "Base cost +300" },
      baseCost: 300 },
    { id: "season", label: { zh: "港口旺季", en: "Peak season" },
      desc: { zh: "船费 +100", en: "Shipping +100" },
      shipCost: 100 },
    { id: "patron", label: { zh: "老客户", en: "Repeat patron" },
      desc: { zh: "定金 +200，重订门槛降 1 星", en: "Deposit +200, easier reorder" },
      deposit: 200, repeatStarBonus: -1 },
    { id: "apprentice", label: { zh: "新手画工", en: "Apprentice" },
      desc: { zh: "起始技艺 −1", en: "Start craft −1" },
      craft: -1 }
  ],

  shipping: [
    { id: "fast", label: { zh: "快船：加急", en: "Fast passage" }, cost: 400, sat: 1, risk: 0.15 },
    { id: "safe", label: { zh: "保险：稳妥", en: "Insured passage" }, cost: 250, sat: 0, risk: 0 },
    { id: "slow", label: { zh: "慢船：省钱", en: "Slow passage" }, cost: -150, sat: -1, risk: 0.4 }
  ],

  events: [
    { id: "tailwind", label: { zh: "顺风：提前到港", en: "Fair wind" }, effect: { sat: 1, cost: 0 } },
    { id: "storm", label: { zh: "风暴：船期延误", en: "Storm: delayed" }, effect: { sat: -1, cost: 120 } },
    { id: "customs", label: { zh: "海关抽检：补税", en: "Customs inspection" }, effect: { sat: 0, cost: 180 } }
  ],

  copy: {
    stages: [
      { zh: "接单", en: "Order" },
      { zh: "开工", en: "Workshop" },
      { zh: "运输", en: "Shipping" },
      { zh: "验收", en: "Delivery" }
    ],
    stats: {
      funds: { zh: "作坊资金", en: "Workshop funds" },
      craft: { zh: "作坊技艺", en: "Craftsmanship" },
      rep: { zh: "作坊声誉", en: "Reputation" },
      redLine: { zh: "客户底线", en: "Client's red line" },
      stars: { zh: "客户满意度", en: "Satisfaction" },
      cost: { zh: "已投入工本", en: "Workmanship spent" }
    },
    verdict: {
      repeat: {
        zh: "客户很满意，利润也站得住：他把这一单登记为下一年的重复订单——这个品类被市场记住了。",
        en: "Satisfied and profitable: the client books the same order for next year — the category has been remembered by the market."
      },
      return: {
        zh: "满意度太低，客户拒收：最终收入被扣，作坊声誉受损。",
        en: "Satisfaction too low: the client rejects the goods, final income is docked and the workshop's reputation is damaged."
      },
      redLine: {
        zh: "你触碰了客户底线——这一项在结算时直接扣满意度。",
        en: "You crossed the client's red line — this deducts satisfaction at settlement."
      },
      starHigh: {
        zh: "客户验货后很满意：纹章、颜色与边饰都对得上他的想象。",
        en: "The client is pleased: arms, colours and border match what he imagined."
      },
      starMid: {
        zh: "客户勉强接受：东西能用，但没有达到他的期待。",
        en: "The client accepts the goods, but they fall short of his expectations."
      },
      starLow: {
        zh: "客户明显不满：东西做得太省，已经不是他订的那一件。",
        en: "The client is visibly unhappy: too much was cut, and this is no longer the object he ordered."
      }
    },
    summary: {
      zh: "每一次颜色的替换、每一段铭文的省略，不仅是艺术风格的碰撞，更是作坊为了控制成本、规避风险而做出的经济决策。这正是艺术知识转化为持久商品的过程。",
      en: "Every substitution of colour and every omitted inscription was more than a clash of styles: it was an economic decision about controlling cost and avoiding risk. That is how artistic knowledge became a lasting commodity."
    },
    note: {
      zh: "本页数值为模拟游戏设定，非历史数据；历史断言已由作者复核。",
      en: "All figures are simulated game values, not historical data; historical claims are flagged “to be verified”."
    },
    refund: { zh: "退货扣款", en: "Return deduction" },
    repeatRow: { zh: "下一年重复订单定金", en: "Next-year repeat-order deposit" }
  },

  lines: [
    {
      id: "armorial-porcelain",
      caseId: "armorial-porcelain",
      roman: "Ⅰ",
      tag: "18th century",
      title: { zh: "纹章瓷·单件", en: "Armorial porcelain · single piece" },
      product: { zh: "纹章盘/杯（单件或小套）", en: "One armorial plate or cup" },
      technique: { zh: "平面版画 → 曲面珐琅", en: "Flat print → curved enamel" },
      difficulty: 2,
      client: { zh: "严格纹章客户", en: "Strict armorial client" },
      brief: [
        { zh: "徽章要完整、可辨认。", en: "The arms must be complete and recognisable." },
        { zh: "颜色要接近原图。", en: "Colours should stay close to the original." }
      ],
      redLine: { zh: "家族徽章绝不能变形或省略。", en: "The family arms must never be distorted or omitted." },
      basePrice: 4800,
      cover: "images/A-P2.jpg",
      images: {
        stage1: { src: "images/A-P1.jpg", alt: "European armorial bookplate 欧洲纹章藏书票",
                  caption: { en: "The client's armorial drawing: every decision starts from this black-and-white sheet.", zh: "客户带来的纹章图样：所有决定都从这张黑白图开始。" } },
        stage2: { src: "images/A-P2.jpg", alt: "Armorial teapot 粉彩纹章茶壶",
                  caption: { en: "Translate it onto a famille-rose body: curvature, enamel and firing are the limits.", zh: "要把它做在这样的粉彩器身上——曲面、珐琅、火候都是限制。" } },
        stage3: { src: "images/A-P4a.jpg", alt: "Painted arms detail 纹章彩绘局部",
                  caption: { en: "Inspection checks two things: whether the arms are right and whether the colours match.", zh: "验货只看两件事：徽章对不对、颜色像不像。" } }
      },
      options: [
        { id: "perfect", kind: "复刻", label: { zh: "高成本完美复刻：逐字抄铭文、徽章原色", en: "Perfect copy: letter-by-letter motto, original tinctures" },
          ref: "A04–A06", cost: 700, sat: 3, craft: 1, market: 0, source: "kept" },
        { id: "adapt", kind: "改编", label: { zh: "折中改编：排线转粉彩，盾徽结构不动", en: "Compromise: hatching into enamel, shield kept" },
          ref: "A07–A09", cost: 420, sat: 1, craft: 2, market: 200, source: "changed" },
        { id: "add", kind: "新增", label: { zh: "低成本本地化：加中式边饰、省金彩", en: "Cheap localisation: Chinese border, less gilding" },
          ref: "A13–A15", cost: -180, sat: -2, craft: 0, market: 300, source: "added" },
        { id: "omit", kind: "省略", label: { zh: "省工省略：略去背景排线与细部", en: "Cut labour: drop background and detail" },
          ref: "A10–A12", cost: 0, sat: -3, craft: -1, market: 0, redLine: true, source: "omitted" },
        { id: "integrate", kind: "整合", label: { zh: "整合模板：纹章＋边饰＋配色做成套件", en: "Systemise: arms + border + palette as a kit" },
          ref: "A23–A25", cost: 520, sat: 0, craft: 2, market: 500, reqCraft: 2, repeat: true, source: "integration" }
      ]
    },

    {
      id: "armorial-service",
      caseId: "armorial-porcelain",
      roman: "Ⅱ",
      tag: "18th century",
      title: { zh: "纹章瓷·大套件", en: "Armorial porcelain · large service" },
      product: { zh: "42 件纹章餐具套件", en: "42-piece armorial dinner service" },
      technique: { zh: "同一徽章 → 42 件一致复制", en: "One coat of arms → 42 matching pieces" },
      difficulty: 4,
      client: { zh: "严格纹章客户", en: "Strict armorial client" },
      brief: [
        { zh: "42 件每一件的徽章都要一致。", en: "All 42 pieces must carry the same arms." },
        { zh: "交期紧，破损要补。", en: "Tight deadline; breakages must be replaced." }
      ],
      redLine: { zh: "任何一件的徽章不一致，整批退货。", en: "One mismatched piece and the whole batch is refused." },
      basePrice: 6200,
      cover: "images/A-P2cup.jpg",
      images: {
        stage1: { src: "images/A-P2.jpg", alt: "Armorial teapot 粉彩纹章茶壶",
                  caption: { en: "The client specifies these arms; all 42 pieces must match.", zh: "客户指定这套徽章，42 件全部要一致。" } },
        stage2: { src: "images/A-P2cup.jpg", alt: "Armorial cup with the Le Grand arms 纹章杯（Le Grand 家族）",
                  caption: { en: "One piece of the service: every piece needs the same arms and border.", zh: "套件里的一件：每一件都要同样的徽章与边饰。" } },
        stage3: { src: "images/A-P4a.jpg", alt: "Painted arms detail 纹章彩绘局部",
                  caption: { en: "Check piece by piece: one mismatch endangers the batch.", zh: "验收要逐件对徽章——一件不对，整批危险。" } }
      },
      options: [
        { id: "perfect", kind: "复刻", label: { zh: "高成本完美复刻：逐件对徽章", en: "Perfect copy: check every piece" },
          ref: "A04–A06", cost: 1100, sat: 3, craft: 1, market: 0, source: "kept" },
        { id: "adapt", kind: "改编", label: { zh: "折中改编：统一模板、逐件手绘", en: "Compromise: one template, hand-painted per piece" },
          ref: "A07–A09", cost: 650, sat: 1, craft: 2, market: 300, source: "changed" },
        { id: "add", kind: "新增", label: { zh: "低成本本地化：边饰简化、省金彩", en: "Cheap localisation: simpler borders, less gilding" },
          ref: "A13–A15", cost: -250, sat: -2, craft: 0, market: 450, source: "added" },
        { id: "omit", kind: "省略", label: { zh: "省工省略：小件不做细部", en: "Cut labour: skip detail on small pieces" },
          ref: "A10–A12", cost: 0, sat: -3, craft: -1, market: 0, redLine: true, source: "omitted" },
        { id: "integrate", kind: "整合", label: { zh: "整合模板：套版 + 分工，做可复用产线", en: "Systemise: templates + division of labour" },
          ref: "A23–A25", cost: 780, sat: 0, craft: 2, market: 700, reqCraft: 2, repeat: true, source: "integration" }
      ]
    },

    {
      id: "export-painting",
      caseId: "export-painting",
      roman: "Ⅲ",
      tag: "19th century",
      title: { zh: "通草纸画册", en: "Pith-paper album" },
      product: { zh: "广州风物画册（一套）", en: "Album of Canton views" },
      technique: { zh: "版画排线 → 水粉平涂", en: "Engraved hatching → gouache washes" },
      difficulty: 2,
      client: { zh: "版画收藏商", en: "Print collector" },
      brief: [
        { zh: "构图照原版画，别改成我看不懂的。", en: "Keep the composition close to the print." },
        { zh: "成套、尺寸一致，方便转卖。", en: "Uniform set — I resell these." }
      ],
      redLine: { zh: "人物面部与构图不能改到认不出。", en: "Faces and composition must stay recognisable." },
      basePrice: 4600,
      cover: "images/B-P2.jpg",
      images: {
        stage1: { src: "images/B-P1.jpg", alt: "European engraving 欧洲版画",
                  caption: { en: "The European print the client brought: he wants a set that looks like it.", zh: "客户带来的欧洲版画：他要“像这张画”的一批画。" } },
        stage2: { src: "images/B-P2.jpg", alt: "Export painting album 外销画册",
                  caption: { en: "Turn it into a uniform album that can be sold as a set.", zh: "要把它变成尺寸统一、可批量出售的画册。" } },
        stage3: { src: "images/B-P2-detail.jpg", alt: "Album figures detail 画册人物局部",
                  caption: { en: "Inspection: are the figures consistent and the sizes uniform?", zh: "验收看：人物是否成套、尺寸是否一致。" } }
      },
      options: [
        { id: "perfect", kind: "复刻", label: { zh: "高成本完美复刻：严格照版画", en: "Perfect copy: follow the print" },
          ref: "B04–B06", cost: 620, sat: 3, craft: 1, market: 0, source: "kept" },
        { id: "adapt", kind: "改编", label: { zh: "折中改编：排线转水粉、保留轮廓", en: "Compromise: hatching into gouache" },
          ref: "B07–B09", cost: 380, sat: 1, craft: 2, market: 200, source: "changed" },
        { id: "add", kind: "新增", label: { zh: "低成本本地化：统一边框、简化背景", en: "Cheap localisation: uniform borders" },
          ref: "B13–B15", cost: -160, sat: -2, craft: 0, market: 300, source: "added" },
        { id: "omit", kind: "省略", label: { zh: "省工省略：略去面部层次", en: "Cut labour: drop facial modelling" },
          ref: "B10–B12", cost: 0, sat: -3, craft: -1, market: 0, redLine: true, source: "omitted" },
        { id: "integrate", kind: "整合", label: { zh: "整合模板：固定尺寸、编号、成套", en: "Systemise: fixed sizes, serial numbers" },
          ref: "B21–B23", cost: 480, sat: 0, craft: 2, market: 450, reqCraft: 2, repeat: true, source: "integration" }
      ]
    },

    {
      id: "reverse-glass",
      caseId: "export-painting",
      roman: "Ⅳ",
      tag: "18th century",
      title: { zh: "玻璃背画", en: "Reverse painting on glass" },
      product: { zh: "广州江岸玻璃背画（一对）", en: "Pair of Canton river views on glass" },
      technique: { zh: "版画 → 反序分层彩绘", en: "Print → reverse-layer painting" },
      difficulty: 3,
      client: { zh: "时尚商人", en: "Fashion merchant" },
      brief: [
        { zh: "要通透、要亮，挂起来好看。", en: "It must glow on the wall." },
        { zh: "画面别反错、别糊。", en: "Do not reverse the image or blur it." }
      ],
      redLine: { zh: "画面镜像不能反、人物不能变形。", en: "No mirroring errors, no distorted figures." },
      basePrice: 4400,
      cover: "images/B-P3.jpg",
      images: {
        stage1: { src: "images/B-P2.jpg", alt: "Export painting album as reference 参考画册",
                  caption: { en: "The client brings an album as reference; he wants the print translated into reverse glass.", zh: "客户带来一本画册作参考；他要的是把版画做成玻璃背画。" } },
        stage2: { src: "images/B-P1.jpg", alt: "European engraving 欧洲版画",
                  caption: { en: "Workshop: before painting, plan the whole image in reverse order.", zh: "开工：面对版画，先想好整幅反序怎么画。" } },
        stage3: { src: "images/B-P3.jpg", alt: "Reverse glass painting 玻璃背画",
                  caption: { en: "Finished reverse glass: luminous, and the image must not be mirrored.", zh: "成品玻璃背画：透亮、图案不能反。" } }
      },
      options: [
        { id: "perfect", kind: "复刻", label: { zh: "高成本完美复刻：整幅反序绘制", en: "Perfect copy: full reverse painting" },
          ref: "B04–B06", cost: 700, sat: 3, craft: 1, market: 0, source: "kept" },
        { id: "adapt", kind: "改编", label: { zh: "折中改编：分层反画、保留轮廓", en: "Compromise: layered reverse painting" },
          ref: "B07–B09", cost: 450, sat: 1, craft: 2, market: 250, source: "changed" },
        { id: "add", kind: "新增", label: { zh: "低成本本地化：加金边、简化远景", en: "Cheap localisation: gilt border, simpler distance" },
          ref: "B13–B15", cost: -150, sat: -2, craft: 0, market: 350, source: "added" },
        { id: "omit", kind: "省略", label: { zh: "省工省略：只画前景", en: "Cut labour: foreground only" },
          ref: "B10–B12", cost: 0, sat: -3, craft: -1, market: 0, redLine: true, source: "omitted" },
        { id: "integrate", kind: "整合", label: { zh: "整合模板：固定画幅、配色与工序", en: "Systemise: standard sizes and palette" },
          ref: "B21–B23", cost: 500, sat: 0, craft: 2, market: 480, reqCraft: 2, repeat: true, source: "integration" }
      ]
    },

    {
      id: "fans-lacquer",
      caseId: "fans-lacquer",
      roman: "Ⅴ",
      tag: "18th century",
      title: { zh: "象牙镂雕扇", en: "Ivory folding fan" },
      product: { zh: "象牙镂雕折扇（一批）", en: "Batch of pierced ivory fans" },
      technique: { zh: "平面图案 → 立体镂雕", en: "Flat pattern → pierced relief" },
      difficulty: 4,
      client: { zh: "时尚商人", en: "Fashion merchant" },
      brief: [
        { zh: "扇骨要镂空、要轻。", en: "Sticks must be pierced and light." },
        { zh: "图案要有欧洲味，但别太贵。", en: "European-looking, but keep the price down." }
      ],
      redLine: { zh: "镂雕不能崩坏，也不能省到看不清。", en: "The pierced pattern must not collapse." },
      basePrice: 5000,
      cover: "images/C-P2.jpg",
      images: {
        stage1: { src: "images/C-P1.jpg", alt: "Rococo ornamental print 洛可可装饰版画",
                  caption: { en: "Flat scrollwork and figures must become openwork on the sticks.", zh: "平面卷草与人物，要变成扇骨上的镂空。" } },
        stage2: { src: "images/C-P2.jpg", alt: "Pierced ivory fan 透雕象牙扇",
                  caption: { en: "Every stick is a trade-off: how deep to pierce, how much to leave.", zh: "每一根扇骨都是一次取舍：镂多深、留多厚。" } },
        stage3: { src: "images/C-P2-detail.jpg", alt: "Fan medallion detail 扇面盾徽局部",
                  caption: { en: "Inspection: is the openwork intact and the shield medallion legible?", zh: "验收看：镂空完不完整、盾徽清不清楚。" } }
      },
      options: [
        { id: "perfect", kind: "复刻", label: { zh: "高成本完美复刻：逐根照图镂雕", en: "Perfect copy: carve every stick" },
          ref: "C04–C06", cost: 680, sat: 3, craft: 1, market: 0, source: "kept" },
        { id: "adapt", kind: "改编", label: { zh: "折中改编：平面卷草改扇弧浮雕", en: "Compromise: scrollwork into fan-arc relief" },
          ref: "C07–C09", cost: 420, sat: 1, craft: 2, market: 300, source: "changed" },
        { id: "add", kind: "新增", label: { zh: "低成本本地化：加描金、简化人物", en: "Cheap localisation: gilt, simplified figures" },
          ref: "C13–C15", cost: -220, sat: -2, craft: 0, market: 400, source: "added" },
        { id: "omit", kind: "省略", label: { zh: "省工省略：省掉细部镂空", en: "Cut labour: skip fine piercing" },
          ref: "C10–C12", cost: 0, sat: -3, craft: -1, market: 0, redLine: true, source: "omitted" },
        { id: "integrate", kind: "整合", label: { zh: "整合模板：固定扇骨规格与纹样", en: "Systemise: standard sticks and patterns" },
          ref: "C21–C23", cost: 520, sat: 0, craft: 2, market: 550, reqCraft: 2, repeat: true, source: "integration" }
      ]
    },

    {
      id: "lacquer-screen",
      caseId: "fans-lacquer",
      roman: "Ⅵ",
      tag: "18th century",
      title: { zh: "外销漆屏", en: "Export lacquer screen" },
      product: { zh: "描金山水漆屏（一对）", en: "Pair of gilt lacquer screens" },
      technique: { zh: "平面样张 → 描金漆面", en: "Flat sheet → gilt lacquer" },
      difficulty: 3,
      client: { zh: "公司采购", en: "Company buyer" },
      brief: [
        { zh: "金要亮、山水要满，别露底。", en: "Bright gold, full landscape, no bare ground." },
        { zh: "一对要对称。", en: "The pair must match." }
      ],
      redLine: { zh: "描金不能盖住图案，也不能露漆底。", en: "Gilding must not bury the design or leave bare lacquer." },
      basePrice: 5400,
      cover: "images/C-P3.jpg",
      images: {
        stage1: { src: "images/C-P2.jpg", alt: "Canton fan as reference 参考扇",
                  caption: { en: "The client brings a fan as reference: the same motifs must go onto a lacquer screen.", zh: "客户带来一把扇子作参考：同样的图案要落到漆屏上。" } },
        stage2: { src: "images/C-P3.jpg", alt: "Export lacquer screen 外销漆屏",
                  caption: { en: "Gild the lacquer layer by layer: lines, then fields, then polish.", zh: "漆面要一层层描金：先线、再面、最后抛光。" } },
        stage3: { src: "images/C-P3-detail.jpg", alt: "Lacquer screen detail 漆屏局部",
                  caption: { en: "Inspection: are the figures and gilding buried under the finish?", zh: "验收看：人物与描金有没有被盖住。" } }
      },
      options: [
        { id: "perfect", kind: "复刻", label: { zh: "高成本完美复刻：满工描金", en: "Perfect copy: full gilt work" },
          ref: "C04–C06", cost: 760, sat: 3, craft: 1, market: 0, source: "kept" },
        { id: "adapt", kind: "改编", label: { zh: "折中改编：样张改漆面开光", en: "Compromise: sheet into lacquer medallions" },
          ref: "C07–C09", cost: 460, sat: 1, craft: 2, market: 300, source: "changed" },
        { id: "add", kind: "新增", label: { zh: "低成本本地化：机雕边、少描金", en: "Cheap localisation: stamped border, less gold" },
          ref: "C13–C15", cost: -240, sat: -2, craft: 0, market: 450, source: "added" },
        { id: "omit", kind: "省略", label: { zh: "省工省略：远景只勾线", en: "Cut labour: outline only for distance" },
          ref: "C10–C12", cost: 0, sat: -3, craft: -1, market: 0, redLine: true, source: "omitted" },
        { id: "integrate", kind: "整合", label: { zh: "整合模板：固定开光与金样", en: "Systemise: standard medallions and gold" },
          ref: "C21–C23", cost: 560, sat: 0, craft: 2, market: 600, reqCraft: 2, repeat: true, source: "integration" }
      ]
    }
  ]
};
