/* =========================================================
   오늘수저 — 피클·장아찌·소금물 절임 비율 데이터 (PICKLE_DATA)
   ---------------------------------------------------------
   · 세 가지 계산기를 한 데이터로 돌립니다.
       1) 수제 피클 단촛물 — 물 : 식초 : 설탕 비율 4종(1:1:1 정석 / 2:1:1 순한 맛 / 1:1:2 새콤달콤 / 3:2:1 양배추·무)
          + 식초 산도(5%·6%·10%·15%) 보정 + 부재료(굵은소금·피클링 스파이스·월계수잎·통후추) 자동 계량
       2) 간장 장아찌 — 간장 : 물 : 식초 : 설탕 비율 3종(1:1:1:1 기본 / 2:1:1:1 짠맛 / 1:2:1:1 저염)
          + 재료 무게(100~3,000g) 기준 절임장 ml·g 환산
       3) 소금물 염도 계산기 — 목표 염도(0.5~20%) × 물 양(ml) → 천일염·꽃소금(g·큰술)
          + 소금 무게로 역산(염도 %) — 염도는 ‘소금 ÷ 물 × 100’으로 계산하고
            염도계가 읽는 ‘용액 전체(소금+물) 기준’ 염도도 함께 보여 줍니다.
   · 식초 산도는 USDA·NCHFP 기준인 5%를 표준으로 잡았습니다.
       NCHFP: “Do not alter vinegar, food, or water proportions … use vinegar with known acidity (5%)”,
       OSU Extension: “quick-pack pickle recipes should have at least as much vinegar as water”.
     → 물이 식초보다 많은 비율(2:1:1 · 3:2:1)은 ‘냉장 전용’으로 표시하고 경고를 띄웁니다.
   · 소금 숟가락 환산: 계량스푼(15ml) 기준 천일염(굵은) 약 12g · 꽃소금(고운) 약 15g.
     밥숟가락(10~12ml)은 계량스푼보다 작아서 저울(g)로 재는 게 가장 정확합니다.
   · 수치는 가정용 기준의 어림값이니 기호와 재료 상태에 맞춰 조절하세요.
   ========================================================= */
window.PICKLE_DATA = {
  version: "2026.12.30",
  updated: "2026-12-30",

  limits: {
    pWaterMin: 100, pWaterMax: 2000,
    jWeightMin: 100, jWeightMax: 3000,
    bWaterMin: 100, bWaterMax: 10000,
    bSalinityMin: 0.5, bSalinityMax: 20,
    bSaltMin: 0.5, bSaltMax: 1000
  },
  defaults: {
    tab: "pickle",
    pRatio: "1:1:1", pWater: 200, pAcid: 5,
    jRatio: "1:1:1:1", jWeight: 1000,
    bReverse: false, bSalinity: 5, bWater: 1000, bSalt: 50
  },

  tabs: [
    { id: "pickle", label: "피클 단촛물", short: "피클 단촛물", emoji: "🥒" },
    { id: "jang", label: "간장 장아찌", short: "간장 장아찌", emoji: "🧅" },
    { id: "brine", label: "소금물 염도", short: "소금물 염도", emoji: "🧂" }
  ],

  /* ---------- 1) 수제 피클 단촛물 ---------- */
  sugarDensity: 0.85,          /* 설탕 1ml ≈ 0.85g (200ml 컵 ≈ 170g) */
  pickleVinegarStandard: 5,    /* 기준 식초 산도 5% */
  picklePerL: { saltG: 12, spiceG: 4, pepperG: 2, bayEveryMl: 500 },  /* 절임물 1L 기준 부재료 */
  pickleVegFactor: 0.8,        /* 절임물 양 × 0.8 = 담그는 채소 무게(g) 어림값 */

  pickleRatios: [
    { id: "1:1:1", name: "1:1:1 정석 아삭", short: "1:1:1 정석", emoji: "🥒", water: 1, vinegar: 1, sugar: 1, safe: true,
      desc: "물·식초·설탕 같은 비율 — 식초가 물만큼(안전 기준 1:1)이라 아삭한 기본 단촛물이에요.",
      best: "오이·피망·양파·당근",
      shelf: "냉장 약 2주(열처리 없이) · 뜨거운 절임물+열탕 소독 병은 냉장 1개월" },
    { id: "2:1:1", name: "2:1:1 순한 맛", short: "2:1:1 순한 맛", emoji: "🥕", water: 2, vinegar: 1, sugar: 1, safe: false,
      desc: "물이 식초보다 많아 순해요 — 치킨무처럼 빨리 절여 먹는 냉장 피클용이에요.",
      best: "치킨무·단무지·오이",
      shelf: "냉장 2주 이내 (식초 < 물 — 상온 병조림 금지)" },
    { id: "1:1:2", name: "1:1:2 새콤달콤", short: "1:1:2 새콤달콤", emoji: "🍯", water: 1, vinegar: 1, sugar: 2, safe: true,
      desc: "설탕을 두 배로 — 단맛이 강한 새콤달콤 스타일이에요. 식초가 물만큼이라 안전 기준을 지켜요.",
      best: "무·파프리카·양파·마늘",
      shelf: "냉장 약 2주(열처리 없이) · 뜨거운 절임물+열탕 소독 병은 냉장 1개월" },
    { id: "3:2:1", name: "3:2:1 양배추·무", short: "3:2:1 양배추·무", emoji: "🥬", water: 3, vinegar: 2, sugar: 1, safe: false,
      desc: "물이 조금 많고 덜 단 양배추·무용 — 식초 < 물이라 냉장 보관 전용이에요.",
      best: "양배추·무·콜리플라워",
      shelf: "냉장 2주 이내 (식초 < 물 — 상온 병조림 금지)" }
  ],

  acids: [
    { pct: 5, label: "5% 표준", short: "5% 표준", emoji: "🍶",
      desc: "피클·병조림 기준 — USDA·NCHFP가 5% 산도 식초를 기준으로 안내해요.", note: "5% 식초 그대로" },
    { pct: 6, label: "한국 6% 양조", short: "한국 6% 양조", emoji: "",
      desc: "국내 양조식초에 흔한 산도 — 5%와 같은 산이 되게 양을 줄이고 물을 보충해요.", note: "6% 양조식초 보정" },
    { pct: 10, label: "10% 2배 식초", short: "10% 2배", emoji: "2️⃣",
      desc: "2배 식초 — 5% 기준 양의 절반만 넣고 나머지 절반은 물로 채워요.", note: "2배 식초(10%) 보정" },
    { pct: 15, label: "15% 3배 식초", short: "15% 3배", emoji: "3️⃣",
      desc: "3배 식초 — 5% 기준 양의 1/3만 넣고 나머지 2/3는 물로 채워요.", note: "3배 식초(15%) 보정" }
  ],

  /* ---------- 2) 간장 장아찌 ---------- */
  soyDensity: 1.15,       /* 간장 1ml ≈ 1.15g */
  vinegarDensity: 1.0,    /* 식초 1ml ≈ 1g */
  waterDensity: 1.0,
  jangBrinePerKgMl: 800,  /* 재료 1kg당 절임장 800ml (재료가 잠길 만큼) */

  jangRatios: [
    { id: "1:1:1:1", name: "1:1:1:1 기본", short: "1:1:1:1 기본", emoji: "🧅", soy: 1, water: 1, vinegar: 1, sugar: 1, level: "보통",
      desc: "간장·물·식초·설탕 같은 비율 — 양파·고추·마늘·오이·깻잎 장아찌의 기본이에요.",
      best: "양파·오이·고추·깻잎",
      shelf: "냉장 1~2개월 권장(맛·식감 기준)" },
    { id: "2:1:1:1", name: "2:1:1:1 짠맛", short: "2:1:1:1 짠맛", emoji: "🧄", soy: 2, water: 1, vinegar: 1, sugar: 1, level: "짠맛",
      desc: "간장을 두 배로 — 오래 두는 마늘·깻잎 장아찌용. 짜서 물에 헹구거나 양을 줄여 드세요.",
      best: "마늘·깻잎·고추",
      shelf: "냉장 2~3개월 권장(맛·식감 기준)" },
    { id: "1:2:1:1", name: "1:2:1:1 저염", short: "1:2:1:1 저염", emoji: "🥒", soy: 1, water: 2, vinegar: 1, sugar: 1, level: "저염",
      desc: "물을 두 배로 묽게 — 저염 스타일이에요. 반드시 냉장 보관하고 빨리 드세요.",
      best: "오이·양파·무",
      shelf: "냉장 1~2주 안에 (저염 — 상온 보관 금지)" }
  ],

  /* ---------- 3) 소금물 염도 ---------- */
  saltTypes: [
    { id: "solar", name: "천일염(굵은)", short: "천일염", tbspG: 12, nacl: "70~85%" },
    { id: "flower", name: "꽃소금(고운)", short: "꽃소금", tbspG: 15, nacl: "88% 이상" }
  ],

  /* 염도(%) = 소금(g) ÷ 물(g) × 100 기준의 용도별 범위 */
  salinityRanges: [
    { id: "fish", emoji: "🐟", label: "생선 간", short: "생선 간", min: 1, max: 2, note: "1~2%",
      use: "생선 살 밑간(간고등어·생선구이)", time: "냉장 30분~2시간" },
    { id: "meat", emoji: "🍗", label: "수육·닭가슴살", short: "수육·닭가슴살", min: 2, max: 2.5, note: "2%",
      use: "수육·닭가슴살 밑간·육즙 유지", time: "냉장 30분~1시간" },
    { id: "veg", emoji: "🥒", label: "오이·무 절임", short: "오이·무 절임", min: 3, max: 5, note: "3~5%",
      use: "오이·무 아삭 절임", time: "30분~2시간" },
    { id: "brine", emoji: "🍖", label: "고기 브라이닝", short: "고기 브라이닝", min: 3, max: 6, note: "3~5% (USDA 5.7%)",
      use: "닭·돼지 브라이닝 — USDA FSIS 3/4컵/1갤런 ≈ 5.7%", time: "냉장 30분~8시간" },
    { id: "ferment", emoji: "🫙", label: "발효 피클 소금물", short: "발효 피클", min: 6, max: 8, note: "6~8%",
      use: "발효 오이 피클 소금물 — NCHFP 1/2컵 소금 + 8컵 물 ≈ 7.6%", time: "약 3주 발효 후 냉장" },
    { id: "cabbage", emoji: "🥬", label: "배추 김장 절임", short: "배추 절임", min: 9, max: 12, note: "10~12%",
      use: "배추 김장 절임 — 배추 1포기(2.5~3kg)에 물 2L·소금 200g(10%)", time: "약 12~20시간" },
    { id: "storage", emoji: "🛢️", label: "절임·저장용 진한 소금물", short: "저장용 진한 소금물", min: 13, max: 20, note: "13~20%",
      use: "장기 절임·염장용 — 그대로 먹지 않고 씻어서 사용", time: "용도별 12~24시간" }
  ],

  /* 빠른 프리셋 5종 — 탭과 입력값을 함께 바꿉니다 */
  presets: [
    { id: "cucumber-pickle", emoji: "🥒", short: "오이피클", label: "오이피클 — 오이 500g · 물 400ml : 식초 400ml : 설탕 400ml(340g)",
      tab: "pickle", pRatio: "1:1:1", pWater: 400, pAcid: 5 },
    { id: "chicken-mu", emoji: "🍗", short: "치킨무", label: "치킨무 — 무 1kg · 물 400ml : 식초 200ml : 설탕 200ml(170g) · 냉장 2주",
      tab: "pickle", pRatio: "2:1:1", pWater: 400, pAcid: 5 },
    { id: "onion-jangajji", emoji: "🧅", short: "양파장아찌", label: "양파 장아찌 — 양파 1kg · 간장 200ml · 물 200ml · 식초 200ml · 설탕 200ml(170g)",
      tab: "jang", jRatio: "1:1:1:1", jWeight: 1000 },
    { id: "chicken-brine", emoji: "🍗", short: "닭가슴살 브라이닝", label: "닭가슴살 브라이닝 — 물 1L · 소금 50g(5%) · 냉장 30분~1시간",
      tab: "brine", bReverse: false, bSalinity: 5, bWater: 1000 },
    { id: "cabbage-10", emoji: "🥬", short: "배추 절임 10%", label: "배추 절임 10% — 물 2L · 소금 200g · 배추 1포기(2.5~3kg)",
      tab: "brine", bReverse: false, bSalinity: 10, bWater: 2000 }
  ],

  quick: {
    pWater: [200, 300, 400, 600, 800],
    jWeight: [300, 500, 1000, 1500, 2000],
    bSalinity: [1, 2, 3, 5, 10, 12],
    bWater: [500, 1000, 2000, 3000, 5000]
  },

  commonTips: [
    "유리병과 뚜껑은 끓는 물에 10분간 열탕 소독해 물기를 완전히 말린 뒤 써요 — 플라스틱·금속 뚜껑은 안쪽이 플라스틱인 병을 쓰세요.",
    "채소는 씻은 뒤 물기를 완전히 털어내요 — 물기가 남으면 곰팡이·무름의 원인이 돼요.",
    "꺼낼 때는 깨끗한 집게·포크를 쓰고, 물이 들어가지 않게 해요.",
    "용기 뚜껑이 부풀거나 액이 탁해지고 곰팡이·거품·이상한 냄새가 나면 버려요 — 보툴리눔 독소는 냄새·맛으로 알 수 없어요.",
    "담근 날짜를 병에 적어 두면 언제까지 먹을지 헷갈리지 않아요."
  ],

  /* 식품안전·보관 가이드 표 — 전용 페이지 본문과 계산기 아래 안내에 함께 씁니다 */
  safetyGuide: {
    vinegar: [
      { title: "5% 식초", text: "피클·병조림 기준. USDA·NCHFP는 5% 산도(50 grain) 흰 식초·사과 식초를 권하고, 산도를 모르는 식초·집에서 만든 식초는 쓰지 말라고 안내해요." },
      { title: "6% 국내 양조식초", text: "5% 기준 양 × 5/6만 넣고, 줄어든 만큼 물을 보충해요. (예: 5% 200ml → 6% 167ml + 물 33ml)" },
      { title: "10% 2배 식초", text: "5% 기준 양의 절반만 넣고, 나머지 절반은 물로 채워요. (예: 5% 200ml → 10% 100ml + 물 100ml)" },
      { title: "15% 3배 식초", text: "5% 기준 양의 1/3만 넣고, 나머지 2/3는 물로 채워요. (예: 5% 200ml → 15% 67ml + 물 133ml)" },
      { title: "식초 < 물 비율 주의", text: "OSU Extension은 빠른 피클도 식초가 물 이상이어야 한다고 안내해요. 물이 식초보다 많은 비율(2:1:1·3:2:1)은 냉장 전용으로만 쓰고 상온 병조림에는 쓰지 마세요. 덜 시게 하려면 식초를 줄이지 말고 설탕을 늘려요." }
    ],
    pouring: [
      { title: "뜨거운 절임물", text: "절임물을 끓여 뜨거울 때 부으면 간이 빨리 배고 채소가 아삭해요. 단, 열탕 소독한 유리병에만 붓고 곧바로 냉장 보관하며 빨리 드세요(맛·식감 기준 냉장 1개월)." },
      { title: "찬 절임물", text: "완전히 식힌 절임물을 부으면 천천히 절고 오래 아삭해요 — 3~4일 뒤부터 먹기 좋아요. 가열 살균을 하지 않았다면 냉장 약 2주 안에 드세요." }
    ],
    jar: [
      "유리병·뚜껑을 끓는 물에 10분간 열탕 소독하고, 깨끗한 수건 위에 엎어 물기를 말려요.",
      "뜨거운 절임물을 부을 때는 병이 깨지지 않게 병을 미리 따뜻하게 데워요.",
      "채소를 병에 꽉 채우고 절임물이 재료를 덮도록 부어요 — 떠오르면 소독한 작은 접시·비닐로 눌러요."
    ],
    shelf: [
      { kind: "빠른 냉장 피클", how: "가열·살균 없이 절임물만 부어 냉장", life: "냉장 약 2주 (고위험군은 3일 내)", source: "University of Wyoming Extension" },
      { kind: "뜨거운 절임물 + 열탕 소독 병", how: "끓여 붓고 밀봉, 냉장 보관", life: "냉장 1개월 안에(맛·식감 기준)", source: "권장 기준" },
      { kind: "병조림(열처리·밀봉)", how: "끓는 물 욕조 처리 후 밀봉", life: "개봉 전 1년(품질) · 개봉 후 냉장 1~3개월", source: "USDA FoodKeeper · Virginia Cooperative Extension" },
      { kind: "발효 피클", how: "소금물 발효 후 냉장", life: "냉장 4~6개월 (표면 곰팡이·거품은 걷어내고)", source: "NCHFP" },
      { kind: "간장 장아찌", how: "절임장을 부어 실온 하루 → 냉장", life: "냉장 1~2개월 권장 · 저염은 1~2주 안에", source: "맛·식감 기준" },
      { kind: "마늘·허브 기름 절임", how: "기름에 마늘·허브 담금", life: "냉장 보관 후 4일 안에 버리기", source: "CDC · NCHFP" }
    ],
    cautions: [
      "보툴리눔 위험: 산도(pH 4.6) 아래로 충분히 시지 않거나 염도가 낮은 절임은 밀봉 상온 보관 금지 — 저염 장아찌·묽은 장아찌는 반드시 냉장 보관하고 빨리 드세요 (식품안전나라·CDC).",
      "마늘·기름 절임: 기름은 산소를 막아 보툴리눔균이 자라기 쉬워요 — 냉장 보관 후 4일이 지나면 버리세요 (CDC·NCHFP).",
      "고나트륨: 세계보건기구(WHO)·식약처는 하루 나트륨 2,000mg 미만을 권장해요. 절임류는 국물을 털고 작게 먹어요.",
      "변질 신호: 뚜껑 부풀음·누수, 액이 흐리거나 거품·곰팡이, 미끌거림·이상한 냄새 — 의심되면 먹지 말고 버려요 (CDC).",
      "오이는 꽃이 달렸던 끝쪽을 1/16인치(약 1.5mm) 잘라내세요 — 꽃의 효소가 피클을 물러지게 해요 (NCHFP)."
    ]
  },

  /* 공식 출처 — 전용 페이지 하단·본문에 링크로 표기 */
  sources: [
    { id: "nchfp-general", label: "NCHFP — General Information on Pickling (5% 산도 식초, 비율 변경 금지, 보툴리눔 예방)", url: "https://nchfp.uga.edu/how/pickle/general-information/general-information-on-pickling" },
    { id: "nchfp-guide06", label: "NCHFP/USDA — Preparing and Canning Fermented Foods and Pickled Vegetables (Complete Guide 2015, p.6: Dill pickles 소금 1/2컵 + 물 8컵)", url: "https://nchfp.uga.edu/papers/guide/GUIDE06_HomeCan_rev0715.pdf" },
    { id: "nchfp-quick-dill", label: "NCHFP — Quick Fresh-Pack Dill Pickles (식초 1½쿼트 + 물 2쿼트 + 소금 1/2컵, 12시간 소금 절임)", url: "https://nchfp.uga.edu/how/pickle/cucumber-pickles/quick-fresh-pack-dill-pickles/" },
    { id: "nchfp-problems", label: "NCHFP — Causes and Possible Solutions for Problems with Pickled Foods (식초 5% 미만·약한 소금물 → 무르고 미끈거림)", url: "https://nchfp.uga.edu/how/pickle/general-information-pickling/causes-and-possible-solutions-for-problems-with-pickled-foods" },
    { id: "nchfp-garlic-oil", label: "NCHFP — Freezing Garlic-In-Oil (냉장 40°F 이하 4일 이내)", url: "https://nchfp.uga.edu/how/freeze/herbs/freezing-garlic-in-oil/" },
    { id: "osu-pnw355", label: "OSU Extension — Pickling vegetables (PNW 355): 식초 5% 이상, 빠른 피클은 식초 ≥ 물, 식초를 줄이지 말 것", url: "https://extension.oregonstate.edu/catalog/pnw-355-pickling-vegetables" },
    { id: "ndsu-fn189", label: "NDSU Extension — Food Preservation: Making Pickled Products (FN189): 5% 식초, 물 희석 금지", url: "https://www.ndsu.edu/agriculture/extension/publications/food-preservation-making-pickled-products" },
    { id: "msu-pickled", label: "MSU Extension — Pickled vegetables: Canning food safely (5% 산도 식초만, 소금 비율 변경 금지)", url: "https://www.canr.msu.edu/news/pickled_vegetables_canning_food_safely" },
    { id: "healthycanning-50", label: "Healthy Canning — Acidity of water and vinegar combinations in home canning (식초:물 최소 1:1)", url: "https://www.healthycanning.com/acidity-of-water-and-vinegar-combinations-in-home-canning/" },
    { id: "usda-fsis-brine", label: "USDA FSIS — Poultry: Basting, Brining, and Marinating (물 1갤런에 소금 3/4컵 ≈ 5.7%, 냉장 최소 하룻밤)", url: "https://www.govinfo.gov/content/pkg/GOVPUB-A101-PURL-gpo6145/pdf/GOVPUB-A101-PURL-gpo6145.pdf" },
    { id: "cdc-botulism", label: "CDC — Botulism Prevention (열었던 절임은 냉장, 마늘·허브 기름은 냉장 후 4일 뒤 폐기)", url: "https://www.cdc.gov/botulism/prevention/" },
    { id: "cdc-home-canned", label: "CDC — Home-Canned Foods (부푼 용기·거품·변색·곰팡이 = 버리기)", url: "https://www.cdc.gov/botulism/prevention/home-canned-foods.html" },
    { id: "vt-food-storage", label: "Virginia Cooperative Extension — Food Storage Guidelines (조리·개봉 피클: 냉장 1~3개월)", url: "https://www.pubs.ext.vt.edu/348/348-960/348-960.html" },
    { id: "ndsu-fn579", label: "NDSU Extension — Food Storage Guide (FN579): 개봉한 피클·올리브 냉장 1~3개월", url: "https://www.ndsu.edu/agriculture/sites/default/files/2023-01/fn579.pdf" },
    { id: "wonamu-vinegar", label: "WONAMU — 홈메이드 피클의 식초와 물 비율 (1:1이 최저선, 더 시게는 가능, 덜 시게는 설탕으로)", url: "https://wonamu.com/blog/ko/vinegar-to-water-ratio-for-pickles/" },
    { id: "luckpenny-vinegar", label: "2배·3배 식초 산도 환산 (산도 12%·18% 희석 예시 — 일반 식초 30ml → 2배 15ml, 3배 10ml)", url: "https://luckpenny010.tistory.com/280" },
    { id: "foodsafetykorea-pickle", label: "식품안전나라 — 식품공전 14. 절임류 또는 조림류 (절임류 정의·규격)", url: "https://www.foodsafetykorea.go.kr/popup/safefoodlife/food/foodRvlv/foodRvlvDetail.do?rvlv_no=34" },
    { id: "foodsafetykorea-storage", label: "식품안전나라 — 식품 보관방법 (염장법: 장아찌류·젓갈류, 냉장법)", url: "https://www.foodsafetykorea.go.kr/portal/board/boardDetail.do?bbs_no=bbs001&menu_no=3120&ntctxt_no=21796" },
    { id: "foodsafetykorea-botulism", label: "식품안전나라 — 클로스트리디움 보툴리눔 (병조림·저산성 통조림, pH 4.5 이하)", url: "https://www.foodsafetykorea.go.kr/portal/board/boardDetail.do?bbs_no=bbs401&menu_no=4419&ntctxt_no=1068744" },
    { id: "mfds-cabbage", label: "식품의약품안전처 — 절임배추 위생관리 가이드라인 (안내서-0112-01)", url: "https://www.mfds.go.kr/brd/m_1060/view.do?seq=12928" },
    { id: "foodnuri-cabbage", label: "농식품정보누리 — 배추 집에서 쉽게 절이기 (배추 5포기·물 12L·소금 1.2kg = 약 10%)", url: "https://www.foodnuri.go.kr/portal/bbs/B0000284/view.do?menuNo=300089&nttId=219119" },
    { id: "foods-2021-brine", label: "Foods 2021(세계김치연구소) — 배추 절임 최적 염수 농도 10.53%·15.4시간", url: "https://www.mdpi.com/2304-8158/10/8/1935" },
    { id: "koreansoc-cabbage", label: "한국식품조리과학회지 2003 — 배추 절임 10% 염용액 25°C 10시간 적정", url: "https://kiss.kstudy.com/Detail/Ar?key=2052817" },
    { id: "hp-recipe-jangajji", label: "10000레시피 — 양파장아찌 황금비율 1:1:1:1 (간장·식초·설탕·물)", url: "https://www.10000recipe.com/recipe/6944477" },
    { id: "hp-recipe-chickenmu", label: "10000레시피 — 치킨무 물2 : 설탕1 : 식초1 (무 1kg·물 500ml)", url: "https://www.10000recipe.com/recipe/6958369" }
  ]
};
