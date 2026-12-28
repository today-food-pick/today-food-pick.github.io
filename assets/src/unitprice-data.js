/* =========================================================
   푸드픽 — 마트 100g당·1개당 가성비 단가 비교기 데이터 (UNITPRICE_DATA)
   ---------------------------------------------------------
   · 단위 3종: g(무게 → 100g당) · ml(부피 → 100ml당) · ea(개수 → 1개당)
   · 상품(최대 4개)마다 price(가격)·amount(용량)·bundle(묶음 수량)·discount(쿠폰 할인)
     을 받아 실결제액 = price − discount, 총량 = amount × bundle,
     실단가 = 실결제액 ÷ 총량 × perUnit(100 또는 1)로 계산합니다.
   · presets 4종은 2026년 마트·편의점 기준 대략값 예시입니다. 가격은 매장·시점·쿠폰에
     따라 달라지므로 실제 판매 조건을 확인하세요.
   ========================================================= */
window.UNITPRICE_DATA = {
  version: "2026.12.28",
  updated: "2026-12-28",

  limits: { price: 9999999, amount: 999999, bundle: 999, discount: 9999999, nameMax: 24 },

  units: [
    { id: "g", label: "무게", emoji: "⚖️", amountUnit: "g", perUnit: 100, perName: "100g", refAmount: 1000, refLabel: "1kg",
      desc: "라면·과자·채소·고기처럼 g으로 파는 상품" },
    { id: "ml", label: "부피", emoji: "🥛", amountUnit: "ml", perUnit: 100, perName: "100ml", refAmount: 1000, refLabel: "1L",
      desc: "우유·음료·생수·기름처럼 ml로 파는 상품" },
    { id: "ea", label: "개수", emoji: "🥚", amountUnit: "개", perUnit: 1, perName: "1개", refAmount: 100, refLabel: "100개",
      desc: "계란·두부·물티슈처럼 낱개로 세는 상품" }
  ],

  /* 기본값 — 라면 5입 vs 낱개 (g 기준) 2개 + 빈 칸 2개 */
  defaults: {
    unit: "g",
    slots: [
      { name: "라면 5입 (120g×5)", price: 4280, amount: 120, bundle: 5, discount: 0 },
      { name: "라면 낱개 (120g)", price: 1000, amount: 120, bundle: 1, discount: 0 },
      { name: "", price: 0, amount: 0, bundle: 1, discount: 0 },
      { name: "", price: 0, amount: 0, bundle: 1, discount: 0 }
    ]
  },

  /* 빠른 예시 4종 — 실제 마트·편의점 가격을 참고한 대략값 */
  presets: [
    { id: "ramen", label: "라면 5입 vs 낱개", unit: "g",
      slots: [
        { name: "라면 5입 (120g×5)", price: 4280, amount: 120, bundle: 5, discount: 0 },
        { name: "라면 낱개 (120g)", price: 1000, amount: 120, bundle: 1, discount: 0 }
      ] },
    { id: "milk", label: "우유 1L vs 900ml", unit: "ml",
      slots: [
        { name: "우유 1L", price: 2990, amount: 1000, bundle: 1, discount: 0 },
        { name: "우유 900ml", price: 2880, amount: 900, bundle: 1, discount: 0 }
      ] },
    { id: "egg", label: "계란 30구 vs 10구", unit: "ea",
      slots: [
        { name: "계란 30구", price: 7690, amount: 1, bundle: 30, discount: 0 },
        { name: "계란 10구", price: 3290, amount: 1, bundle: 10, discount: 0 }
      ] },
    { id: "water", label: "생수 2L 6병 vs 1병", unit: "ml",
      slots: [
        { name: "생수 2L 6병", price: 5400, amount: 2000, bundle: 6, discount: 0 },
        { name: "생수 2L 1병", price: 1200, amount: 2000, bundle: 1, discount: 0 }
      ] }
  ],

  tips: [
    "단가는 같은 기준끼리 비교하세요. g은 100g당, ml는 100ml당, 개수는 1개당으로 비교 기준을 맞춰야 공정해요.",
    "묶음으로 파는 상품은 ‘용량’에 한 개의 양, ‘묶음 수량’에 들어 있는 개수를 넣어야 총량이 맞아요. 예: 라면 5입(120g×5) → 용량 120g·묶음 5 = 총 600g.",
    "쿠폰·할인이 있으면 ‘쿠폰·할인’에 할인 금액(원)을 넣어 실결제액 기준으로 비교하세요. 쿠폰 한 장의 효과가 단가를 크게 바꿔요.",
    "100g당이 조금 싸도 유통기한이 짧거나 많이 남기면 손해예요. 실제로 다 먹을 양인지도 함께 보세요.",
    "단위가격 표시제와 계산기 결과가 맞는지 한 번 더 확인하세요. 매장·시점·카드 할인에 따라 실제 가격은 달라질 수 있어요."
  ]
};
