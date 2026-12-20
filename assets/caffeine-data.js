/* =========================================================
   푸드픽 — 오늘 카페인·당류 권장량 체크 & 저당 대체 음료 추천 데이터 (CAFFEINE_DATA)
   ---------------------------------------------------------
   · groups 2종(하루 기준 토글):
       adult     성인 — 카페인 400mg · 당류 상한 50g · 권고 25g
       sensitive 임산부·청소년 — 카페인 200mg · 당류 상한 50g · 권고 25g
     당류 상한 50g·권고 25g은 WHO(세계보건기구)의 유리당 10%·5% 기준입니다.
   · items 20종: 오늘 마신·먹은 대표 메뉴의 1인분 기준 카페인(mg)·당류(g) 대략값.
     (아메리카노 150mg·0g, 카페라떼 150mg·12g, 버블티 100mg·50g, 케이크 0mg·30g 등)
   · alternatives 10종: 남은 하루 동안 마셔도 괜찮은 저카페인·저당 대체 음료.
     caffeineMg·sugarG가 남은 여유 안에 들어오는 음료만 위에서부터 최대 4가지 추천합니다.
   · 수치는 1잔·1개 기준의 대략값(식약처·한국소비자원·브랜드 공개값 참고)이라
     매장·레시피·얼음 양·토핑에 따라 크게 달라질 수 있고, 의학적 조언이 아닙니다.
   ========================================================= */
window.CAFFEINE_DATA = {
  version: "2026.12.20",
  updated: "2026-12-20",

  /* 하루 기준 2종 (성인 / 임산부·청소년) */
  groups: [
    {
      id: "adult",
      label: "성인",
      emoji: "🧑",
      caffeineLimit: 400,
      sugarLimit: 50,
      sugarIdeal: 25,
      note: "성인 하루 카페인 400mg 이하(식약처·FDA) · 당류는 WHO 기준 50g 미만, 25g 이하 권고"
    },
    {
      id: "sensitive",
      label: "임산부·청소년",
      emoji: "🤰",
      caffeineLimit: 200,
      sugarLimit: 50,
      sugarIdeal: 25,
      note: "임산부·청소년은 카페인을 200mg 이하로 낮춰요 · 당류 기준은 WHO 50g·권고 25g 그대로"
    }
  ],

  /* 1인 1회 기준 카페인·당류 대표 메뉴 20종 */
  items: [
    { id: "americano", name: "아메리카노", emoji: "☕", unit: "1잔(355ml)", caffeineMg: 150, sugarG: 0 },
    { id: "cafe-latte", name: "카페라떼", emoji: "🥛", unit: "1잔(355ml)", caffeineMg: 150, sugarG: 12 },
    { id: "vanilla-latte", name: "바닐라라떼", emoji: "🍦", unit: "1잔(355ml)", caffeineMg: 130, sugarG: 25 },
    { id: "caramel-macchiato", name: "카라멜마키아토", emoji: "🍮", unit: "1잔(355ml)", caffeineMg: 130, sugarG: 30 },
    { id: "cold-brew", name: "콜드브루", emoji: "🧊", unit: "1잔(355ml)", caffeineMg: 200, sugarG: 0 },
    { id: "frappuccino", name: "프라푸치노", emoji: "🥤", unit: "1잔(355ml)", caffeineMg: 110, sugarG: 45 },
    { id: "bubble-tea", name: "버블티", emoji: "🧋", unit: "1잔(500ml)", caffeineMg: 100, sugarG: 50 },
    { id: "energy-drink", name: "에너지음료", emoji: "⚡", unit: "1캔(355ml)", caffeineMg: 160, sugarG: 40 },
    { id: "cola", name: "콜라", emoji: "🥤", unit: "1캔(355ml)", caffeineMg: 35, sugarG: 39 },
    { id: "zero-cola", name: "제로콜라", emoji: "🥤", unit: "1캔(355ml)", caffeineMg: 35, sugarG: 0 },
    { id: "green-tea", name: "녹차", emoji: "🍵", unit: "1잔", caffeineMg: 30, sugarG: 0 },
    { id: "black-tea", name: "홍차", emoji: "🫖", unit: "1잔", caffeineMg: 45, sugarG: 0 },
    { id: "peach-iced-tea", name: "복숭아 아이스티", emoji: "🍑", unit: "1잔(355ml)", caffeineMg: 15, sugarG: 25 },
    { id: "hot-choco", name: "핫초코", emoji: "🍫", unit: "1잔(355ml)", caffeineMg: 10, sugarG: 30 },
    { id: "strawberry-latte", name: "딸기라떼", emoji: "🍓", unit: "1잔(355ml)", caffeineMg: 15, sugarG: 35 },
    { id: "cake", name: "케이크", emoji: "🍰", unit: "1조각", caffeineMg: 0, sugarG: 30 },
    { id: "cookie", name: "쿠키", emoji: "🍪", unit: "2장", caffeineMg: 0, sugarG: 15 },
    { id: "donut", name: "도넛", emoji: "🍩", unit: "1개", caffeineMg: 0, sugarG: 20 },
    { id: "choco-bar", name: "초콜릿바", emoji: "🍫", unit: "1개(50g)", caffeineMg: 20, sugarG: 25 },
    { id: "ice-cream", name: "아이스크림", emoji: "🍨", unit: "1개(100ml)", caffeineMg: 0, sugarG: 25 }
  ],

  /* 남은 하루에 마셔도 괜찮은 대체 음료 10종 (앞에서부터 우선 추천) */
  alternatives: [
    { id: "alt-decaf-americano", name: "디카페인 아메리카노", emoji: "☕", unit: "1잔", caffeineMg: 5, sugarG: 0,
      note: "카페인은 거의 없고 쓴맛·향은 그대로" },
    { id: "alt-barley-tea", name: "보리차", emoji: "🌾", unit: "1잔", caffeineMg: 0, sugarG: 0,
      note: "카페인 0mg, 물처럼 부담 없이" },
    { id: "alt-green-tea", name: "녹차", emoji: "🍵", unit: "1잔", caffeineMg: 30, sugarG: 0,
      note: "카페인이 적고 당류 0g" },
    { id: "alt-rooibos", name: "루이보스티", emoji: "🫖", unit: "1잔", caffeineMg: 0, sugarG: 0,
      note: "카페인 없는 달콤한 향의 홍차 대용" },
    { id: "alt-peppermint", name: "페퍼민트티", emoji: "🌿", unit: "1잔", caffeineMg: 0, sugarG: 0,
      note: "카페인 0mg, 식후 입가심으로" },
    { id: "alt-camomile", name: "캐모마일티", emoji: "🌼", unit: "1잔", caffeineMg: 0, sugarG: 0,
      note: "카페인 0mg, 늦은 오후·저녁에" },
    { id: "alt-sparkling", name: "탄산수", emoji: "🫧", unit: "1잔", caffeineMg: 0, sugarG: 0,
      note: "콜라 대신 청량감만 챙기기" },
    { id: "alt-zero-cola", name: "제로콜라", emoji: "🥤", unit: "1캔", caffeineMg: 35, sugarG: 0,
      note: "당류 0g이지만 카페인은 35mg" },
    { id: "alt-decaf-latte", name: "디카페인 라떼", emoji: "🥛", unit: "1잔", caffeineMg: 5, sugarG: 12,
      note: "커피 향은 나지만 당류 12g" },
    { id: "alt-warm-milk", name: "따뜻한 우유", emoji: "🥛", unit: "1잔", caffeineMg: 0, sugarG: 12,
      note: "카페인 0mg, 포만감이 가볍게" }
  ]
};
