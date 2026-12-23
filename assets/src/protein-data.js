/* =========================================================
   푸드픽 — 단백질 1g당 가성비 데이터 (PROTEIN_DATA)
   ---------------------------------------------------------
   · 고단백 식품 30종의 대표 판매 단위·가격·단백질 함량·칼로리.
   · 가격은 2026년 12월 국내 마트·온라인몰의 대략값(행사·브랜드·중량에 따라
     달라짐), 단백질·칼로리는 식품 성분표 평균값을 참고한 어림값(생·조리 전
     100g/mL 기준)입니다.
   · 계산: 단백질 1g당 가격 = 가격 ÷ (판매 단위 g/mL × 단백질g/100)
           하루 목표 단백질 = 체중(kg) × 목표별 g/kg
           (건강 유지 1.2 · 운동·근성장 1.6 · 감량·고강도 2.0)
   ========================================================= */
window.PROTEIN_DATA = {
  version: "2026.12.23",
  updated: "2026-12-23",

  limits: { weight: { min: 20, max: 200 } },
  defaults: { weight: 65, goal: "maintain", group: "all" },

  goals: [
    { id: "maintain", label: "건강 유지", perKg: 1.2, note: "일반 성인·가벼운 활동" },
    { id: "active", label: "운동·근성장", perKg: 1.6, note: "주 3회 이상 운동" },
    { id: "high", label: "감량·고강도", perKg: 2.0, note: "근력 운동·체중 감량기" }
  ],

  groups: [
    { id: "all", label: "전체", emoji: "🍽️" },
    { id: "meat", label: "육류·달걀", emoji: "🥩" },
    { id: "legume", label: "두부·콩·견과", emoji: "🫘" },
    { id: "dairy", label: "유제품", emoji: "🥛" },
    { id: "seafood", label: "수산·통조림", emoji: "🐟" },
    { id: "supp", label: "간편·보충제", emoji: "🥤" }
  ],

  foods: [
    /* ---------------- 육류·달걀 ---------------- */
    { id: "chickenbreast", name: "냉동 닭가슴살", emoji: "🍗", group: "meat",
      packLabel: "1kg", packGrams: 1000, unit: "팩", price: 10900,
      proteinPer100: 22.5, kcalPer100: 110,
      note: "가장 흔한 고단백 재료. 삶거나 데워 샐러드·덮밥에 올려요." },
    { id: "chickenleg", name: "닭다리살(정육)", emoji: "🍗", group: "meat",
      packLabel: "1kg", packGrams: 1000, unit: "팩", price: 8900,
      proteinPer100: 17.5, kcalPer100: 160,
      note: "가슴살보다 부드럽고 저렴해요. 구이나 볶음에 좋아요." },
    { id: "chickenfillet", name: "닭안심", emoji: "🍗", group: "meat",
      packLabel: "1kg", packGrams: 1000, unit: "팩", price: 11500,
      proteinPer100: 23.0, kcalPer100: 105,
      note: "가슴살보다 촉촉하고 단백질이 높아요." },
    { id: "chickenwing", name: "닭날개", emoji: "🍗", group: "meat",
      packLabel: "1kg", packGrams: 1000, unit: "팩", price: 12900,
      proteinPer100: 18.0, kcalPer100: 200,
      note: "뼈 무게가 있어 실제 고기 양은 줄어요. 구이·튀김용." },
    { id: "egg", name: "계란", emoji: "🥚", group: "meat",
      packLabel: "1개(50g)", packGrams: 50, unit: "개", price: 230,
      proteinPer100: 12.6, kcalPer100: 143,
      note: "30구 한 판(약 6,900원)이면 개당 약 230원. 완숙으로 삶으면 편해요." },
    { id: "porkneck", name: "돼지고기 목살", emoji: "🥩", group: "meat",
      packLabel: "600g", packGrams: 600, unit: "팩", price: 12900,
      proteinPer100: 20.0, kcalPer100: 250,
      note: "구이·수육용. 기름기가 있어 칼로리는 조금 높아요." },
    { id: "porkloin", name: "돼지고기 안심", emoji: "🥩", group: "meat",
      packLabel: "500g", packGrams: 500, unit: "팩", price: 12900,
      proteinPer100: 21.0, kcalPer100: 130,
      note: "지방이 적은 살코기 부위예요." },
    { id: "beefrump", name: "소고기 우둔살", emoji: "🥩", group: "meat",
      packLabel: "500g", packGrams: 500, unit: "팩", price: 24900,
      proteinPer100: 21.5, kcalPer100: 130,
      note: "지방이 적고 담백한 구이·장조림용 부위예요." },
    { id: "beefshank", name: "소고기 홍두깨살", emoji: "🥩", group: "meat",
      packLabel: "500g", packGrams: 500, unit: "팩", price: 21900,
      proteinPer100: 21.0, kcalPer100: 135,
      note: "결이 곱고 기름기가 적어 구이·육전에 좋아요." },

    /* ---------------- 두부·콩·견과 ---------------- */
    { id: "soybean", name: "대두(마른 콩)", emoji: "🫘", group: "legume",
      packLabel: "500g", packGrams: 500, unit: "봉", price: 4900,
      proteinPer100: 36.0, kcalPer100: 400,
      note: "마른 콩은 단백질 밀도가 가장 높아요. 밥에 섞어 먹으면 좋아요." },
    { id: "blackbean", name: "검은콩(마른 콩)", emoji: "🫘", group: "legume",
      packLabel: "500g", packGrams: 500, unit: "봉", price: 6900,
      proteinPer100: 36.0, kcalPer100: 400,
      note: "밥에 넣거나 콩밥·콩자반으로 많이 먹어요." },
    { id: "chickpea", name: "병아리콩(마른 콩)", emoji: "🫘", group: "legume",
      packLabel: "500g", packGrams: 500, unit: "봉", price: 5900,
      proteinPer100: 20.0, kcalPer100: 380,
      note: "불려서 샐러드·스튜에 넣어요. 마른 콩은 불리면 무게가 2배 넘게 늘어요." },
    { id: "lentil", name: "렌틸콩", emoji: "🫘", group: "legume",
      packLabel: "500g", packGrams: 500, unit: "봉", price: 6900,
      proteinPer100: 25.0, kcalPer100: 350,
      note: "불리지 않고 바로 삶을 수 있어요." },
    { id: "tofu", name: "두부", emoji: "⬜", group: "legume",
      packLabel: "1모(300g)", packGrams: 300, unit: "모", price: 3400,
      proteinPer100: 9.5, kcalPer100: 90,
      note: "가장 접근하기 쉬운 식물성 단백질이에요." },
    { id: "silken", name: "순두부", emoji: "🥣", group: "legume",
      packLabel: "1봉(350g)", packGrams: 350, unit: "봉", price: 2200,
      proteinPer100: 5.0, kcalPer100: 40,
      note: "수분이 많아 단백질 밀도는 낮은 편이에요." },
    { id: "peanutbutter", name: "땅콩버터", emoji: "🥜", group: "legume",
      packLabel: "500g", packGrams: 500, unit: "통", price: 8900,
      proteinPer100: 25.0, kcalPer100: 590,
      note: "단백질은 있지만 열량이 높아요. 한 숟가락씩이면 충분해요." },
    { id: "almond", name: "아몬드", emoji: "🌰", group: "legume",
      packLabel: "200g", packGrams: 200, unit: "봉", price: 5900,
      proteinPer100: 21.0, kcalPer100: 580,
      note: "간식으로 좋지만 열량이 높아 20~30g 정도가 적당해요." },
    { id: "soymilk", name: "두유", emoji: "🥛", group: "legume",
      packLabel: "1L", packGrams: 1000, unit: "L", price: 2900,
      proteinPer100: 3.0, kcalPer100: 50,
      note: "수분이 대부분이라 단백질 양은 적어요. 무가당 제품을 고르면 좋아요." },

    /* ---------------- 유제품 ---------------- */
    { id: "milk", name: "우유", emoji: "🥛", group: "dairy",
      packLabel: "1L", packGrams: 1000, unit: "L", price: 2850,
      proteinPer100: 3.3, kcalPer100: 60,
      note: "마시기 편하지만 단백질 밀도는 낮아요." },
    { id: "greekyogurt", name: "그릭요거트", emoji: "🍶", group: "dairy",
      packLabel: "100g", packGrams: 100, unit: "개", price: 1800,
      proteinPer100: 9.0, kcalPer100: 100,
      note: "단백질은 높지만 1개 단가가 있어요." },
    { id: "cottagecheese", name: "코티지치즈", emoji: "🧀", group: "dairy",
      packLabel: "100g", packGrams: 100, unit: "개", price: 2800,
      proteinPer100: 11.0, kcalPer100: 100,
      note: "고단백 저지방이지만 가격이 높은 편이에요." },
    { id: "cheddar", name: "체다 치즈", emoji: "🧀", group: "dairy",
      packLabel: "200g", packGrams: 200, unit: "개", price: 5900,
      proteinPer100: 25.0, kcalPer100: 400,
      note: "단백질이 들어 있지만 지방·열량도 높아요." },

    /* ---------------- 수산·통조림 ---------------- */
    { id: "tunacan", name: "참치캔(살코기)", emoji: "🥫", group: "seafood",
      packLabel: "1캔(150g)", packGrams: 150, unit: "캔", price: 2800,
      proteinPer100: 25.0, kcalPer100: 120,
      note: "밥·샐러드에 바로 넣기 좋아요. 기름을 뺀 살코기 제품이면 더 담백해요." },
    { id: "mackerel", name: "고등어", emoji: "🐟", group: "seafood",
      packLabel: "300g", packGrams: 300, unit: "팩", price: 5900,
      proteinPer100: 20.0, kcalPer100: 200,
      note: "구이나 조림으로 한 끼를 채우기 좋은 생선이에요." },
    { id: "salmon", name: "연어(생)", emoji: "🐟", group: "seafood",
      packLabel: "200g", packGrams: 200, unit: "팩", price: 9900,
      proteinPer100: 20.0, kcalPer100: 200,
      note: "단백질은 좋지만 가격이 높은 편이에요." },
    { id: "shrimp", name: "새우살", emoji: "🍤", group: "seafood",
      packLabel: "200g", packGrams: 200, unit: "봉", price: 6900,
      proteinPer100: 20.0, kcalPer100: 90,
      note: "지방이 적고 요리하기 편해요." },
    { id: "squid", name: "오징어", emoji: "🦑", group: "seafood",
      packLabel: "1마리(300g)", packGrams: 300, unit: "마리", price: 4500,
      proteinPer100: 18.0, kcalPer100: 90,
      note: "저지방 고단백이지만 손질·조리가 필요해요." },

    /* ---------------- 간편·보충제 ---------------- */
    { id: "whey", name: "웨이 프로틴 파우더", emoji: "🥤", group: "supp",
      packLabel: "1kg", packGrams: 1000, unit: "통", price: 32900,
      proteinPer100: 75.0, kcalPer100: 380,
      note: "단백질 밀도가 높아요. 1회 30g(단백질 약 22.5g)씩 타서 마셔요." },
    { id: "proteinbar", name: "프로틴바", emoji: "🍫", group: "supp",
      packLabel: "1개(50g)", packGrams: 50, unit: "개", price: 2500,
      proteinPer100: 40.0, kcalPer100: 380,
      note: "간편하지만 단백질 1g당 가격은 높은 편이에요." },
    { id: "chickensausage", name: "닭가슴살 소시지", emoji: "🌭", group: "supp",
      packLabel: "1팩(100g)", packGrams: 100, unit: "팩", price: 1900,
      proteinPer100: 15.0, kcalPer100: 110,
      note: "간식처럼 먹기 편해요. 나트륨은 제품 표시를 확인하세요." }
  ]
};
