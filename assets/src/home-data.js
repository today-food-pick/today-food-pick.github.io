/* =========================================================
   푸드픽 — 집밥 vs 외식·배달 비용·시간 손익 비교기 데이터 (HOME_DATA)
   ---------------------------------------------------------
   · 대표 메뉴 프리셋 14종. 각 메뉴는 1인 기준 외식·배달 예상 금액(out),
     1인 기준 집밥 장보기 재료비(grocery), 조리·설거지 소요 시간(minutes, 분)을
     기본값으로 가집니다. 화면에서 인원을 곱해 기본값을 채우고 직접 고칠 수 있어요.
   · shop: 기존 MENU_DATA·SHOPPING_DATA에 연결되는 메뉴 위치(cat/id).
     ‘🛒 장보기 담기’를 누르면 이 메뉴의 핵심 재료가 장보기 체크리스트에 합산됩니다.
   · 가격은 2026년 서울·수도권 기준의 대략값이고, 장보기 단위·집밥 조리법에 따라
     달라질 수 있습니다. 조리·설거지 시간은 1~2인 기준 대표값이며 인원·조리법에
     따라 더 걸릴 수 있어요.
   · 최저시급 기본값(10,700원)은 2027년 고용노동부 고시 최저임금(시간급, 고용노동부고시 제2026-60호)입니다.
   ========================================================= */
window.HOME_DATA = {
  version: "2026.12.27",
  updated: "2026-12-27",

  /* 시간 가치 기본값: 2027년 적용 최저시급(시간급, 2026-08-05 고시 · 2027-01-01~12-31) */
  minWage: 10700,
  minWageNote: "2027년 최저시급 10,700원",

  /* 주 2회(월 8회·연 96회) 집밥 전환 기준 */
  monthCount: 8,
  yearCount: 96,

  /* 대표 메뉴 프리셋 14종 (out·grocery는 1인 기준, minutes는 조리+설거지 분) */
  menus: [
    { id: "kimchi-jjigae", name: "김치찌개", emoji: "🍲", out: 10000, grocery: 4200, minutes: 40, shop: { cat: "lunch", id: "kimchi-jjigae" } },
    { id: "doenjang-jjigae", name: "된장찌개", emoji: "🍲", out: 9000, grocery: 3500, minutes: 35, shop: { cat: "lunch", id: "doenjang-jjigae" } },
    { id: "jeyuk-bokkeum", name: "제육볶음", emoji: "🍖", out: 11000, grocery: 5200, minutes: 45, shop: { cat: "lunch", id: "jeyuk-bokkeum" } },
    { id: "pasta", name: "파스타", emoji: "🍝", out: 15000, grocery: 5800, minutes: 30, shop: { cat: "lunch", id: "pasta" } },
    { id: "curry", name: "카레라이스", emoji: "🍛", out: 10000, grocery: 3800, minutes: 35, shop: { cat: "lunch", id: "curry" } },
    { id: "bibimbap", name: "비빔밥", emoji: "🥗", out: 10000, grocery: 4200, minutes: 30, shop: { cat: "lunch", id: "bibimbap" } },
    { id: "samgyeopsal", name: "삼겹살", emoji: "🥓", out: 18000, grocery: 9000, minutes: 35, shop: { cat: "dinner", id: "samgyeopsal" } },
    { id: "salad", name: "샐러드", emoji: "🥗", out: 9500, grocery: 5000, minutes: 15, shop: { cat: "lunch", id: "salad-lunch" } },
    { id: "tteokbokki", name: "떡볶이", emoji: "🌶️", out: 7000, grocery: 3200, minutes: 25, shop: { cat: "lunch", id: "tteokbokki" } },
    { id: "budae-jjigae", name: "부대찌개", emoji: "🍲", out: 14000, grocery: 6200, minutes: 45, shop: { cat: "dinner", id: "budae-jjigae" } },
    { id: "omurice", name: "오므라이스", emoji: "🍳", out: 11000, grocery: 3500, minutes: 30, shop: { cat: "lunch", id: "omurice" } },
    { id: "steak-deopbap", name: "스테이크덮밥", emoji: "🥩", out: 15000, grocery: 7500, minutes: 40, shop: { cat: "lunch", id: "steak-deopbap" } },
    { id: "chicken-breast-salad", name: "닭가슴살 샐러드", emoji: "🥗", out: 11000, grocery: 6000, minutes: 20, shop: { cat: "dinner", id: "chicken-breast-salad" } },
    { id: "udon", name: "우동", emoji: "🍜", out: 9500, grocery: 3600, minutes: 25, shop: { cat: "lunch", id: "udon" } }
  ],

  /* ‘직접 입력’ 메뉴를 골랐을 때 비어 있는 칸의 기본값 (1인 기준) */
  custom: { out: 15000, grocery: 6000, minutes: 40 }
};
