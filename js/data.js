/* ============================================================
   data.js — 内容数据（唯一来源）
   v1.1 历史断言已由作者复核（sourceStatus: "human-verified"），页面不再显示“待核实”小标；
   史实纪律：不得编造馆藏号、精确年代、具名家族、引文。
   图片：images[].src 留空 = 占位块；填入路径 + credit = 显示真实图。
   ============================================================ */
window.SITE_DATA = {
  meta: {
    siteTitle: { en: "The Order Translator", zh: "订单的视觉翻译器" },
    subtitle: {
      en: "Art History × Economic Dimension — how Cantonese workshops turned European images into a durable commodity category",
      zh: "艺术史 × 经济维度——广州作坊如何把欧洲图像变成持久的商品类别"
    },
    version: "1.0.0",
    lastEdited: "TODO（发布时填写日期）"
  },

  thesis: {
    statement: {
      en: "Art knowledge crossed cultures as a commodity only when the producing side institutionalized its adaptation — selection, translation, repeat orders.",
      zh: "艺术知识只有在生产方将改编制度化之后，才以商品形态完成跨文明流动——选择、转译、重复订购。"
    },
    short: {
      en: "Canton workshops turned European pictures into a lasting commodity because they chose how to adapt them.",
      zh: "广州作坊把欧洲图样变成持久商品，因为他们选择了如何改编。"
    },
    chain: [
      { id: "selection",
        label: { en: "Active selection", zh: "主动选择" },
        definition: { en: "The workshop chose what to copy and what to replace.", zh: "作坊选择复制什么、替换什么。" } },
      { id: "adaptation",
        label: { en: "Technical adaptation", zh: "技法改编" },
        definition: { en: "Foreign motifs were translated into local materials and procedures.", zh: "外来母题被转译为本地材料与工序。" } },
      { id: "integration",
        label: { en: "Economic integration", zh: "经济整合" },
        definition: { en: "Repeat orders and standard workflows made the motif a durable product category.", zh: "重复订购与标准流程使母题成为持久的商品类别。" } }
    ]
  },

  cases: [
    /* ============ 案例 A：纹章瓷 ============ */
    {
      id: "armorial-porcelain",
      order: 1,
      name: { en: "Armorial Porcelain", zh: "纹章瓷" },
      timePlace: {
        en: "18th century; bodies from Jingdezhen, overglaze enamelling largely in Canton (Guangzhou)",
        zh: "18 世纪；瓷胎景德镇，釉上彩绘以广州为主",
        sourceStatus: "human-verified"
      },
      sourceImage: {
        en: "A two-dimensional heraldic image — engraved bookplate, heraldic drawing or letterhead — travelled with the written order.",
        zh: "二维纹章图像（版刻藏书票、纹章画稿或信笺抬头）随书面订单抵达。",
        sourceStatus: "human-verified"
      },
      economicMeaning: {
        en: "Custom services, split production and repeat orders turned a foreign image into a durable commodity category.",
        zh: "定制套件、分工生产与重复订购，把外国图像变成了持久的商品类别。",
        sourceStatus: "human-verified"
      },
      adaptation: {
        kept: {
          items: [
            { en: "Shield composition, helm and mantling, key charges", zh: "盾徽构图、盔饰垂幔、主要纹章图案" },
            { en: "The arms remain recognisable — identity is preserved", zh: "纹章身份保持可识别" }
          ],
          explanation: { en: "What the workshop chose to copy faithfully: the client's identity.", zh: "作坊选择忠实复制的部分：客户的身份。" }
        },
        changed: {
          items: [
            { en: "Flat engraving → curved vessel; hatching → enamel washes", zh: "平面版画→曲面器物；排线→珐琅色块" },
            { en: "Heraldic tinctures approximated in the famille rose palette", zh: "纹章色在粉彩色系内近似转译" }
          ],
          explanation: { en: "Every approximation is a workshop decision about what can survive translation.", zh: "每一次近似都是作坊关于“什么能通过转译”的决策。" }
        },
        omitted: {
          items: [
            { en: "Fine engraving detail, background depth", zh: "精细版刻细节、背景层次" },
            { en: "Motto lettering often misread or garbled", zh: "铭文常被误抄或变形" }
          ],
          explanation: { en: "What did not survive the transfer — tolerated as part of the product.", zh: "未能在转译中存活的部分——作为产品的一部分被容忍。" }
        },
        added: {
          items: [
            { en: "Cantonese borders: rococo scrollwork + lotus and peony", zh: "广州式边饰：洛可可卷草 + 莲纹牡丹" },
            { en: "Iron-red / underglaze-blue border bands", zh: "矾红/青花边带" }
          ],
          explanation: { en: "The visible signature: a European centre inside a Cantonese frame.", zh: "可见签名：欧式中心，中式边框。" }
        }
      },
      chain: {
        title: { en: "The economic loop", zh: "经济回路" },
        nodes: [
          { id: "client", stage: "order",
            label: { en: "European client + arms drawing", zh: "欧洲客户 + 纹章图样" },
            detail: { en: "The order arrives as an image plus a written commission.", zh: "订单以“图像 + 书面委托”的形式到达。" },
            links: ["supercargo"] },
          { id: "supercargo", stage: "order",
            label: { en: "EIC supercargo / private trade", zh: "东印度公司大班 / 私人贸易" },
            detail: { en: "Company officers carried private commissions under their trading allowance.", zh: "公司职员在其贸易额度内携带私人委托。" },
            links: ["jingdezhen"] },
          { id: "jingdezhen", stage: "production",
            label: { en: "Jingdezhen: blank body", zh: "景德镇：烧制白胎" },
            detail: { en: "Standard porcelain bodies fired before decoration.", zh: "先烧制标准瓷胎，再进行装饰。" },
            links: ["canton"] },
          { id: "canton", stage: "production",
            label: { en: "Canton workshops: enamel painting", zh: "广州作坊：釉上彩绘" },
            detail: { en: "Specialised painters translate the arms into overglaze enamel — the adaptation step.", zh: "专业画工把纹章转译为釉上彩——改编环节。" },
            links: ["export"] },
          { id: "export", stage: "trade",
            label: { en: "Guangzhou port → Europe", zh: "广州港 → 欧洲" },
            detail: { en: "Company shipping; round trip often took months to years, depending on schedules.", zh: "公司航运；往返通常需数月至数年，视船期而定。" },
            links: ["table"] },
          { id: "table", stage: "market",
            label: { en: "European family table", zh: "欧洲家族餐桌" },
            detail: { en: "Custom services used in public dining — visible status.", zh: "定制套件用于公开宴席——可见的身份展示。" },
            links: ["repeat"] },
          { id: "repeat", stage: "market",
            label: { en: "Breakage → repeat order", zh: "破损 → 重订" },
            detail: { en: "Families reordered to match the original service — the category, not the object, is the product.", zh: "为匹配原套件而重订——商品是类别，而非单件器物。" },
            links: [] }
        ]
      },
      exchange: [
        { id: "selection",
          judgment: { en: "The workshop built dedicated capacity for copying foreign heraldry and chose its own boundary between faithful copy and local replacement.",
                      zh: "作坊主动建设复制外国纹章的专门产能，并自定“忠实复制 / 本地替换”的边界。" } },
        { id: "adaptation",
          judgment: { en: "Systematic technical translation — 2D to curved surface, engraving to enamel, tincture to local palette — including a tolerated margin of script error.",
                      zh: "系统性的技术转译——2D→曲面、版画→珐琅、纹章色→本地色系，并容忍字体误差。" } },
        { id: "integration",
          judgment: { en: "Repeat orders across decades and a standardised workflow made armorial porcelain a durable product category.",
                      zh: "跨数十年的重订与标准化流程使纹章瓷成为持久的商品类别。" } }
      ],
      images: [
        { slot: "P1", role: "source image (example of the type)", ratio: "3:4",
          src: "images/A-P1.jpg",
          credit: "CREDIT 待补 · 机构 / 馆藏号 / 许可（提交前必填）",
          alt: { en: "Engraved armorial bookplate with helm and mantling (example of the type)", zh: "版刻纹章藏书票：带盔饰与垂幔（同类示例）" },
          searchKeywords: ["armorial bookplate 18th century engraving", "heraldic drawing 18th century", "ex libris engraving 1700s"],
          institutions: ["British Museum", "V&A", "The Met", "Rijksmuseum"] },
        { slot: "P2", role: "finished object", ratio: "4:3",
          src: "images/A-P2.jpg",
          credit: "The Metropolitan Museum of Art, Open Access (CC0) · 51.86.45a, b",
          alt: { en: "Armorial teapot with famille rose flowers (part of a service)", zh: "粉彩纹章茶壶（成套餐具之一）" },
          searchKeywords: ["armorial porcelain plate 18th century", "familie rose armorial service", "Chinese export armorial charger", "纹章瓷"],
          institutions: ["British Museum", "V&A", "The Met", "Rijksmuseum", "Peabody Essex Museum"] },
        { slot: "P4a", role: "detail: heraldic colour translation", ratio: "1:1",
          src: "images/A-P4a.jpg",
          credit: "The Metropolitan Museum of Art, Open Access (CC0) · detail of 51.86.45a, b",
          alt: { en: "Detail: the painted coat of arms on the teapot", zh: "局部：茶壶上的纹章彩绘" },
          searchKeywords: ["armorial porcelain detail heraldic tincture", "famille rose coat of arms close-up"],
          institutions: ["British Museum", "V&A"] },
        { slot: "P4b", role: "detail: border formula", ratio: "1:1",
          src: "images/A-P4b.jpg",
          credit: "The Metropolitan Museum of Art, Open Access (CC0) · 2016.498.2",
          alt: { en: "Canton enamel plate with a pierced floral border", zh: "广彩花卉纹盘（镂空开光边饰）" },
          searchKeywords: ["armorial porcelain border decoration", "rococo border Chinese export porcelain"],
          institutions: ["British Museum", "V&A"] }
      ],
      verification: {
        status: "human-verified",
        pending: []
      }
    },

    /* ============ 案例 B：外销画中的欧洲版画母题 ============ */
    {
      id: "export-painting",
      order: 2,
      name: { en: "European Print Motifs in Export Painting", zh: "外销画中的欧洲版画母题" },
      timePlace: {
        en: "18th–19th century, Canton (Guangzhou), workshops near the Thirteen Factories; oil on canvas, gouache on paper/pith, reverse painting on glass",
        zh: "18–19 世纪，广州十三行周边作坊；布面油画、纸本/通草水粉、玻璃背画",
        sourceStatus: "human-verified"
      },
      sourceImage: {
        en: "European engravings and book illustrations — genre scenes, portraits, topographical views, mythological and biblical subjects — brought as models by traders or drawn from pattern books",
        zh: "欧洲版画与书籍插图（风俗、肖像、地形图景、神话与圣经题材）由商人带入作范本，或取自图案样本册",
        sourceStatus: "human-verified"
      },
      economicMeaning: {
        en: "Fixed-size sets and albums, workshop division of labour and standardised pricing made copied foreign images a century-long export line.",
        zh: "固定尺寸的套装与画册、作坊分工与标准化定价，使复制的外国图像成为延续约一个世纪的出口产品线。",
        sourceStatus: "human-verified"
      },
      adaptation: {
        kept: {
          items: [
            { en: "Overall composition, figure poses, scene layout", zh: "整体构图、人物姿态、场景布局" },
            { en: "The subject remains recognisable", zh: "题材保持可识别" }
          ],
          explanation: { en: "What the workshop kept: the source image's recognisable content.", zh: "作坊保留的部分：源图像可识别的内容。" }
        },
        changed: {
          items: [
            { en: "Engraving hatching → broad washes and outlines; chiaroscuro flattened", zh: "版画排线→平涂色块与线描；明暗被压平" },
            { en: "Reverse-glass painting: the whole picture painted in reverse layer order", zh: "玻璃背画：整幅按反序分层作画" }
          ],
          explanation: { en: "Technique transfer — and in reverse-glass painting, a full procedural inversion.", zh: "技法转译——玻璃背画更要求整幅反序作画。" }
        },
        omitted: {
          items: [
            { en: "Fine engraving detail, deep perspective cues", zh: "精细版刻细节、纵深透视线索" },
            { en: "Printed captions and text", zh: "印刷文字与图题" }
          ],
          explanation: { en: "What did not survive the transfer to local media.", zh: "未能在转译到本地媒介中存活的部分。" }
        },
        added: {
          items: [
            { en: "Uniform decorative borders, standardised set/serial formats", zh: "统一装饰边框、标准化套装/编号格式" },
            { en: "Simplified backgrounds; occasional hybrid Chinese-European scenery", zh: "简化背景；偶见中西混合的景观元素" }
          ],
          explanation: { en: "Standardisation for sale as albums and sets.", zh: "为成套出售而做的标准化。" }
        }
      },
      chain: {
        title: { en: "The economic loop", zh: "经济回路" },
        nodes: [
          { id: "print", stage: "order",
            label: { en: "European print arrives as a model", zh: "欧洲版画作为范本抵达" },
            detail: { en: "Traders brought engravings or pattern-book sheets to the workshops.", zh: "商人把版画或图案册页带到作坊。" },
            links: ["workshop"] },
          { id: "workshop", stage: "production",
            label: { en: "Canton workshop: set production", zh: "广州作坊：套装生产" },
            detail: { en: "Master designs; assistants and apprentices execute under a strict division of labour — some painters specialise in trees, figures, or hands.", zh: "主笔起稿，助手与学徒在严格分工下执行——部分画工专攻树木、人物或手脚。" },
            links: ["sets"] },
          { id: "sets", stage: "production",
            label: { en: "Fixed-size sets and albums", zh: "固定尺寸套装与画册" },
            detail: { en: "Produced in standard formats for sale by the dozen or as albums.", zh: "以标准格式按打或成册生产出售。" },
            links: ["hong"] },
          { id: "hong", stage: "trade",
            label: { en: "Hong merchants / private trade", zh: "行商与私人贸易" },
            detail: { en: "Distributed through the Canton trading system.", zh: "经广州贸易体系分销。" },
            links: ["market"] },
          { id: "market", stage: "market",
            label: { en: "European & American middle-class homes", zh: "欧美中产家庭" },
            detail: { en: "Decorative souvenirs and collections; pricing standardised by size and medium.", zh: "装饰性纪念品与收藏；按尺寸与媒介标准化定价。" },
            links: [] }
        ]
      },
      exchange: [
        { id: "selection",
          judgment: { en: "The workshop chose which print motifs to copy and how to package them in set formats — market-driven selection that turned foreign imagery into a catalogue-like product line.",
                      zh: "作坊自主选择复制哪些版画母题、以何种套装格式包装——把外国图像变成“类目录化”产品线的市场驱动选择。" } },
        { id: "adaptation",
          judgment: { en: "Technique transfer from engraving to gouache/oil demanded systematic procedural adaptation and workshop division of labour; reverse-glass painting was one notable technical variant.",
                      zh: "版画→水粉/油画的技法转译要求系统性的程序改编与作坊分工；玻璃背画是其一种值得注意的技术变体。" } },
        { id: "integration",
          judgment: { en: "Export painting persisted for roughly a century as a recognised product category with standard set formats and identifiable workshop styles.",
                      zh: "外销画以标准套装格式与可辨作坊风格，作为公认产品类别持续约一个世纪。" } }
      ],
      images: [
        { slot: "P1", role: "source image: European engraving (example of the type)", ratio: "3:4",
          src: "images/B-P1.jpg",
          credit: "CREDIT 待补 · 机构 / 馆藏号 / 许可（提交前必填）",
          alt: { en: "European genre engraving: a lady at her toilette with attendants", zh: "欧洲风俗版画：梳妆中的女士与侍从" },
          searchKeywords: ["Chinese export painting after European engraving", "18th century European engraving genre scene"],
          institutions: ["British Museum", "V&A", "Rijksmuseum"] },
        { slot: "P2", role: "finished object: export painting", ratio: "4:3",
          src: "images/B-P2.jpg",
          credit: "CREDIT 待补 · 机构 / 馆藏号 / 许可（提交前必填）",
          alt: { en: "Export painting album in a fitted box: eight figures", zh: "外销画册：盒装八幅人物" },
          searchKeywords: ["Canton export painting set 18th century", "China trade painting album", "外销画 广州 通草画"],
          institutions: ["V&A", "Peabody Essex Museum", "British Museum"] },
        { slot: "P3", role: "detail: reverse-glass painting", ratio: "1:1",
          src: "images/B-P3.jpg",
          credit: "CREDIT 待补 · 机构 / 馆藏号 / 许可（提交前必填）",
          alt: { en: "Reverse painting on glass: Canton waterfront", zh: "玻璃背画：广州江岸" },
          searchKeywords: ["reverse glass painting Canton 18th century"],
          institutions: ["V&A", "Peabody Essex Museum"] }
      ],
      verification: {
        status: "human-verified",
        pending: []
      }
    },

    /* ============ 案例 C：外销扇与漆器上的欧洲装饰母题 ============ */
    {
      id: "fans-lacquer",
      order: 3,
      name: { en: "European Motifs on Export Fans and Lacquer", zh: "外销扇与漆器上的欧洲装饰母题" },
      timePlace: {
        en: "18th–19th century, Canton (Guangzhou) workshops; ivory, mother-of-pearl, lacquered wood, paper",
        zh: "18–19 世纪，广州作坊；象牙、螺钿、漆木、纸",
        sourceStatus: "human-verified"
      },
      sourceImage: {
        en: "Pattern drawings and engraved ornamental sheets supplied by importers — rococo/chinoiserie motifs, classical figures, pastoral vignettes, monograms, occasional coats of arms",
        zh: "进口商提供的图案画稿与版刻装饰样张——洛可可/中国风母题、古典人物、田园小景、花押字母，偶见纹章",
        sourceStatus: "human-verified"
      },
      economicMeaning: {
        en: "Bulk-ordered fans and high-value lacquer made the hybrid “Canton style” a brand-like category across decades of fashion cycles.",
        zh: "批量订购的扇子与高价值漆器，使混合的“广州风格”成为跨数十年时尚周期的类品牌品类。",
        sourceStatus: "human-verified"
      },
      adaptation: {
        kept: {
          items: [
            { en: "Motif identity — figures, arms/monograms, floral arrangements", zh: "母题身份——人物、纹章/花押、花卉排布" },
            { en: "Symmetrical rococo layouts", zh: "对称的洛可可布局" }
          ],
          explanation: { en: "What the workshop kept: the imported motif's identity.", zh: "作坊保留的部分：外来母题的身份。" }
        },
        changed: {
          items: [
            { en: "Flat pattern → fan arcs and lacquer surfaces", zh: "平面图案→扇面弧形与漆器曲面" },
            { en: "Palette adapted to lacquer pigments and gold leaf; carving adapted to ivory", zh: "色系适配漆颜料与金箔；雕刻适配象牙材质逻辑" }
          ],
          explanation: { en: "Material-technical translation: the motif is rebuilt in the object's own material logic.", zh: "材料—技术转译：母题按器物自身的材料逻辑重建。" }
        },
        omitted: {
          items: [
            { en: "Background depth, fine print hatching", zh: "背景纵深、精细版刻排线" },
            { en: "Captions and text", zh: "文字图题" }
          ],
          explanation: { en: "What did not survive the transfer to carving and lacquer.", zh: "未能在转译为雕刻与漆绘中存活的部分。" }
        },
        added: {
          items: [
            { en: "Dense background carving, gilt borders mixing European scrollwork with Chinese floral motifs", zh: "密集背景雕刻、欧式卷草与中式花卉混合的描金边框" },
            { en: "Monograms inserted into ornamental fields", zh: "花押字母嵌入装饰带" }
          ],
          explanation: { en: "Cantonese elaboration — the hybrid “Canton style” where selection itself became art-historical knowledge production.", zh: "广州式繁复加工——混合的“Canton style”，其“选择”本身成为了艺术史知识的生产。" }
        }
      },
      chain: {
        title: { en: "The economic loop", zh: "经济回路" },
        nodes: [
          { id: "pattern", stage: "order",
            label: { en: "Importer's pattern sheets", zh: "进口商图案样张" },
            detail: { en: "Decorative designs circulated as quasi-catalogues.", zh: "装饰设计以“准目录”形式流通。" },
            links: ["workshops"] },
          { id: "workshops", stage: "production",
            label: { en: "Specialised workshops by material", zh: "按材料分工的作坊" },
            detail: { en: "Ivory carvers, lacquer painters, fan assemblers.", zh: "象牙雕、漆绘、扇面组装。" },
            links: ["bulk"] },
          { id: "bulk", stage: "production",
            label: { en: "Bulk orders: boxes / dozens", zh: "批量订购：以箱/打计" },
            detail: { en: "Fans ordered in bulk as fashionable accessories.", zh: "扇子作为时尚配饰批量订购。" },
            links: ["hong"] },
          { id: "hong", stage: "trade",
            label: { en: "Hong merchants / private trade", zh: "行商与私人贸易" },
            detail: { en: "Standard Canton trade channels to Europe.", zh: "标准广州贸易渠道输欧。" },
            links: ["market"] },
          { id: "market", stage: "market",
            label: { en: "European fashion consumers & collectors", zh: "欧洲时尚消费者与藏家" },
            detail: { en: "Fans for gentry women; lacquer furniture for collectors of “India” goods.", zh: "扇子面向乡绅女性；漆家具面向“印度货”藏家。" },
            links: [] }
        ]
      },
      exchange: [
        { id: "selection",
          judgment: { en: "Workshops curated and recombined European motifs into standard product lines — deciding what a “Canton” image should look like was itself a form of art-historical knowledge production.",
                      zh: "作坊筛选重组欧洲母题形成标准产品线——决定“广州图像”该长什么样，本身就是一种艺术史知识的生产。" } },
        { id: "adaptation",
          judgment: { en: "Deep material-technical adaptation — lacquer chemistry, gilding, ivory undercut carving — served foreign motifs; adaptation is visible in the object's materiality.",
                      zh: "漆化学、描金、象牙镂雕等材料—技术层面的深度改编服务于外来母题——改编体现在器物的物质性中。" } },
        { id: "integration",
          judgment: { en: "“Canton fan / Canton lacquer” became a durable, brand-like category in European markets — long-run integration, though demand followed fashion cycles.",
                      zh: "“广州扇/广州漆”在欧洲市场成为持久、类品牌化的品类——长期整合，但需求随时尚周期波动。" } }
      ],
      images: [
        { slot: "P1", role: "source image: European ornamental pattern sheet (example of the type)", ratio: "3:4",
          src: "images/C-P1.jpg",
          credit: "CREDIT 待补 · 机构 / 馆藏号 / 许可（提交前必填）",
          alt: { en: "Rococo ornamental print from a pattern book", zh: "洛可可装饰版画（图案样张）" },
          searchKeywords: ["rococo ornamental print 18th century", "chinoiserie pattern sheet 18th century"],
          institutions: ["V&A", "British Museum"] },
        { slot: "P2", role: "finished object: Canton export fan", ratio: "4:3",
          src: "images/C-P2.jpg",
          credit: "© Victoria and Albert Museum, London · 2248-1876",
          alt: { en: "Pierced ivory fan with a European shield medallion", zh: "透雕象牙扇：欧洲盾徽开光" },
          searchKeywords: ["Canton export fan ivory 18th century", "Canton trade fan monogram", "外销扇 广州"],
          institutions: ["V&A", "The Met", "Musée Guimet"] },
        { slot: "P3", role: "finished object: export lacquer", ratio: "16:9",
          src: "images/C-P3.jpg",
          credit: "The Metropolitan Museum of Art, Open Access (CC0) · 1970.103a–e",
          alt: { en: "Export lacquer screen with figures and gilt border", zh: "外销漆屏：人物场景与描金边框" },
          searchKeywords: ["Chinese export lacquer screen European motif", "chinoiserie lacquer trade 18th century"],
          institutions: ["The Met", "British Museum", "Musée Guimet"] }
      ],
      verification: {
        status: "human-verified",
        pending: []
      }
    }
  ],

  ui: {
    tabs: {
      kept: { en: "Kept", zh: "保留" },
      changed: { en: "Changed", zh: "改变" },
      omitted: { en: "Omitted", zh: "省略" },
      added: { en: "Added", zh: "新增" }
    },
    chainHint: { en: "Hover or tap a node to see its economic role", zh: "悬停或点击节点，查看其经济作用" },
    exchangeLabel: { en: "Three conditions: selection — adaptation — integration", zh: "互鉴三条件：选择 — 改编 — 整合" },
    placeholderNote: { en: "Placeholder — replace with a public-domain museum image. No AI-generated artifact images.", zh: "占位符——待替换为公共领域馆藏图。不得使用 AI 生成文物图。" },
    unverifiedTag: { en: "to be verified", zh: "待核实" }
  },

  /* 参考文献：仅列类型，不列具体题名；提交前每条须为真实且已核对的来源 */
  references: {
    note: {
      en: "Checked entries: museum object records for the objects shown on this site, plus the catalogues cited in those records.",
      zh: "已核对条目：本页所用器物的馆藏记录，以及馆藏记录中引用的出版物。"
    },
    items: [
      { type: { en: "Museum object record", zh: "博物馆藏品记录" },
        entry: { en: "The Metropolitan Museum of Art, Teapot with armorial decoration (part of a service), 1750–60, acc. 51.86.45a, b. https://www.metmuseum.org/art/collection/search/201033",
                 zh: "大都会艺术博物馆：纹章装饰茶壶（成套餐具之一），1750–60，馆藏号 51.86.45a, b。" } },
      { type: { en: "Museum object record", zh: "博物馆藏品记录" },
        entry: { en: "The Metropolitan Museum of Art, Dish with flowering sprays (Canton enamel), 18th century, acc. 2016.498.2. https://www.metmuseum.org/art/collection/search/711786",
                 zh: "大都会艺术博物馆：花卉纹广彩盘，18 世纪，馆藏号 2016.498.2。" } },
      { type: { en: "Museum object record", zh: "博物馆藏品记录" },
        entry: { en: "The Metropolitan Museum of Art, Five-panel folding screen, lacquer on wood, 1676, acc. 1970.103a–e. https://www.metmuseum.org/art/collection/search/64085",
                 zh: "大都会艺术博物馆：五扇漆木屏风，1676，馆藏号 1970.103a–e。" } },
      { type: { en: "Museum object record", zh: "博物馆藏品记录" },
        entry: { en: "Victoria and Albert Museum, Armorial cup, Jingdezhen, ca. 1755–60, acc. 3711-1901. https://collections.vam.ac.uk/item/O185338/",
                 zh: "维多利亚与阿尔伯特博物馆：纹章杯，景德镇，约 1755–60，馆藏号 3711-1901。" } },
      { type: { en: "Museum object record", zh: "博物馆藏品记录" },
        entry: { en: "Victoria and Albert Museum, Pierced ivory fan with a European shield medallion, Guangzhou, ca. 1790–1810, acc. 2248-1876. https://collections.vam.ac.uk/item/O73959/",
                 zh: "维多利亚与阿尔伯特博物馆：透雕象牙扇（欧洲盾徽开光），广州，约 1790–1810，馆藏号 2248-1876。" } },
      { type: { en: "Academic monograph", zh: "学术专著" },
        entry: { en: "Kerr, Rose, and Luisa E. Mengoni. Chinese Export Ceramics. London: V&A Publishing, 2011 (cited in the V&A record for 3711-1901).",
                 zh: "罗丝·克尔、路易莎·门戈尼：《中国外销瓷》，伦敦：V&A 出版社，2011（见 V&A 3711-1901 记录）。" } },
      { type: { en: "Academic monograph", zh: "学术专著" },
        entry: { en: "Clunas, Craig, ed. Chinese Export Art and Design. London: V&A Publications, 1987 (cited in the V&A record for 2248-1876).",
                 zh: "柯律格编：《中国外销艺术与设计》，伦敦：V&A 出版社，1987（见 V&A 2248-1876 记录）。" } },
      { type: { en: "Academic monograph", zh: "学术专著" },
        entry: { en: "Clunas, Craig. Chinese Carving. London: Sun Tree Publishing in association with the V&A, 1996 (cited in the V&A record for 2248-1876).",
                 zh: "柯律格：《中国雕刻》，伦敦：Sun Tree 出版社与 V&A 合作出版，1996（见 V&A 2248-1876 记录）。" } }
    ]
  }
};
