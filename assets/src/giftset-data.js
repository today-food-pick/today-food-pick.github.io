/* =========================================================
   푸드픽 — 설 선물세트 실속(100g당) 비교 데이터 (GIFTSET_DATA)
   ---------------------------------------------------------
   · 2026~2027년 설 선물세트 실제 판매가·중량을 보도·판매 페이지에서 옮긴
     참고용 실데이터 26종입니다(2027 설 사전예약 보도 2026-12-15 포함).
   · 가격은 유통사·시점·카드 할인에 따라 달라집니다. 중량은 판매 페이지의
     '100g당 가격'으로 역산한 값(반올림)이 섞여 있어 대략값입니다.
   · 계산: 실결제 = 가격 + 배송비
           100g당 = 실결제 ÷ (내용량 g ÷ 100)
           1만원당 g = 내용량 g ÷ (실결제 ÷ 10,000)
           갈래 중간값 대비 = 100g당 ÷ 갈래 중간값 − 1
   ========================================================= */
window.GIFTSET_DATA = {
  version: "2026.12.25",
  updated: "2026-12-25",

  limits: {
    budget: { min: 0, max: 10000000 },
    price: { min: 0, max: 10000000 },
    grams: { min: 0, max: 100000 },
    ship: { min: 0, max: 200000 },
    count: { min: 0, max: 1000 },
    nameMax: 28
  },

  /* 기본값 — 2026 설 판매가 기준 실속 3종 (5만원 안팎) */
  defaults: {
    budget: 200000,
    preset: "value",
    slots: [
      { name: "영광참굴비 특선 2호", cat: "seafood", price: 69440, grams: 640, ship: 0, count: 0 },
      { name: "유명산지 사과 세트", cat: "fruit", price: 47400, grams: 2280, ship: 0, count: 0 },
      { name: "고소한 견과 5종 실속", cat: "nut", price: 39980, grams: 616, ship: 0, count: 0 }
    ]
  },

  groups: [
    { id: "beef", label: "한우·육류", emoji: "🥩" },
    { id: "seafood", label: "굴비·수산", emoji: "🐟" },
    { id: "fruit", label: "과일", emoji: "🍎" },
    { id: "nut", label: "견과·건과", emoji: "🥜" },
    { id: "canned", label: "김·통조림·가공", emoji: "🥫" }
  ],

  /* 빠른 예시 3조합 — 실제 판매 세트 3개를 한 번에 채웁니다 */
  presets: [
    { id: "value", label: "5만원 안팎 실속", note: "굴비·사과·견과 3종",
      slots: [
        { name: "영광참굴비 특선 2호", cat: "seafood", price: 69440, grams: 640, ship: 0, count: 0 },
        { name: "유명산지 사과 세트", cat: "fruit", price: 47400, grams: 2280, ship: 0, count: 0 },
        { name: "고소한 견과 5종 실속", cat: "nut", price: 39980, grams: 616, ship: 0, count: 0 }
      ] },
    { id: "hanwoo", label: "한우 비교", note: "한우 세트 3종",
      slots: [
        { name: "한우 1+ 모둠구이 세트", cat: "beef", price: 127840, grams: 800, ship: 0, count: 0 },
        { name: "제동목장 한우 정육세트", cat: "beef", price: 119840, grams: 1200, ship: 0, count: 0 },
        { name: "직경매 암소 한우 풍족 세트", cat: "beef", price: 174400, grams: 2000, ship: 0, count: 0 }
      ] },
    { id: "popular", label: "명절 인기 3종", note: "한우·굴비·배",
      slots: [
        { name: "직경매 암소 한우 풍족 세트", cat: "beef", price: 174400, grams: 2000, ship: 0, count: 0 },
        { name: "영광참굴비 명품 1호", cat: "seafood", price: 182400, grams: 1040, ship: 0, count: 0 },
        { name: "나주 전통배", cat: "fruit", price: 59920, grams: 4876, ship: 0, count: 0 }
      ] }
  ],

  /* 실데이터 26종 — source: 어느 보도·판매 페이지에서 옮겼는지 */
  sets: [
    /* ---------------- 한우·육류 ---------------- */
    { cat: "beef", name: "한우 1+ 모둠구이 세트", price: 127840, grams: 800, source: "이마일 2026 설" },
    { cat: "beef", name: "제동목장 한우 정육세트", price: 119840, grams: 1200, source: "이마일 2026 설" },
    { cat: "beef", name: "피코크 한우 냉동 등심불고기 세트", price: 198400, grams: 1920, source: "이마일 2026 설" },
    { cat: "beef", name: "피코크 횡성축협 한우 1++ 갈비세트", price: 326400, grams: 2560, source: "이마일 2026 설" },
    { cat: "beef", name: "한우 냉동 로스 특선 2호", price: 174400, grams: 960, source: "이마일 2026 설" },
    { cat: "beef", name: "호주산 LA식 갈비세트 2kg", price: 99800, grams: 2000, source: "이마일 2026 설 · 2027 설 사전예약 보도" },
    { cat: "beef", name: "1등급 한우 찜갈비 2kg", price: 99000, grams: 2000, source: "롯데마트 2027 설 사전예약(2026-12-15)" },
    { cat: "beef", name: "직경매 암소 한우 풍족 세트", price: 174400, grams: 2000, source: "이마트 2026 설 보도" },
    { cat: "beef", name: "CAB 토마호크 스테이크 세트", price: 118400, grams: 1000, source: "이마트 2026 설 보도" },

    /* ---------------- 굴비·수산 ---------------- */
    { cat: "seafood", name: "영광참굴비 특선 2호", price: 69440, grams: 640, source: "이마일 2026 설" },
    { cat: "seafood", name: "영광참굴비 명품 1호", price: 182400, grams: 1040, source: "이마일 2026 설" },
    { cat: "seafood", name: "특선 영광 백굴비 세트 2호", price: 49920, grams: 1800, source: "이마트 2026 설 보도" },
    { cat: "seafood", name: "수조기 굴비세트 1.8kg·5미", price: 59850, grams: 1800, source: "이마트 2026 설 보도" },
    { cat: "seafood", name: "제주 옥돔·갈치 세트", price: 150400, grams: 1300, source: "이마트 2026 설 보도" },
    { cat: "seafood", name: "제주 굴비갈치세트", price: 169600, grams: 1240, source: "이마일 2026 설" },

    /* ---------------- 과일 ---------------- */
    { cat: "fruit", name: "나주 전통배", price: 59920, grams: 4876, source: "이마일 2026 설" },
    { cat: "fruit", name: "유명산지 사과 세트", price: 47400, grams: 2280, source: "이마일 2026 설" },
    { cat: "fruit", name: "사과&배 혼합 세트", price: 49800, grams: 2460, source: "이마일 2026 설" },
    { cat: "fruit", name: "프리미엄 제주 레드향", price: 56000, grams: 2800, source: "이마일 2026 설" },
    { cat: "fruit", name: "상주 곶감 VIP", price: 39540, grams: 1800, source: "이마일 2026 설" },
    { cat: "fruit", name: "상주 곶감 GOLD", price: 29880, grams: 600, source: "이마일 2026 설" },
    { cat: "fruit", name: "샤인&애플망고&한라봉 세트", price: 78750, grams: 3500, source: "이마트 2026 설 보도" },

    /* ---------------- 견과·건과 ---------------- */
    { cat: "nut", name: "고소한 견과 5종 실속", price: 39980, grams: 616, source: "이마일 2026 설" },
    { cat: "nut", name: "시그니처 고소한 견과 10종", price: 89980, grams: 1741, source: "이마일 2026 설" },
    { cat: "nut", name: "고소한 견과 블렌딩 모어", price: 64980, grams: 1511, source: "이마일 2026 설" },

    /* ---------------- 김·통조림·가공 ---------------- */
    { cat: "canned", name: "대천 곱창김 선물세트 6캔(25g×6)", price: 29900, grams: 150, source: "롯데마트 2026 설(연합뉴스 2026-01-12)" }
  ]
};
