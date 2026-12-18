/* =========================================================
   푸드픽 — 다이어트·고단백 한 끼와 하루 칼로리 계산 데이터
   ---------------------------------------------------------
   · MENU_DATA(273종 실사 사진)·BRAND_DATA·FRIDGE_DATA·COURSE_DATA와
     완전히 분리된 파일입니다. 사진(photo) 필드를 쓰지 않습니다.
   · activities : 활동량 4단계 (계수는 Harris-Benedict 개정식의
     표준 활동 계수 1.2 / 1.375 / 1.55 / 1.725)
   · goals      : 목표 3종 (감량 -20% · 유지 ±0% · 근성장 +10%,
     단백질은 체중 1kg당 1.6 / 1.2 / 1.8g)
   · filters    : 한 끼 목록의 목표 필터 (저칼로리 400kcal 이하,
     고단백 30g 이상, 저탄수 25g 이하, 전체)
   · meals      : 식단용 메뉴·조합 35종
       kind — cvs(편의점) | out(외식·배달) | home(집밥)
       kcal — 1인분 대략 칼로리 / protein·carb·fat — g
       price — 1인분 예상 금액(원, 2026년 수도권 기준 대략값)
       tip — 포만감·주문 팁 한 줄
   · 칼로리·영양값은 일반적인 조리법과 1인분 양을 가정한 참고값입니다.
     브랜드·매장·양에 따라 달라질 수 있어 화면에서도 참고값임을 함께
     안내합니다. 의학적 조언이 아니며, 질환이 있거나 임신 중이라면
     전문가와 상담하도록 안내합니다.
   ========================================================= */
window.DIET_DATA = {
  version: "2026.12.18",
  updated: "2026-12-18",

  /* 활동량 — TDEE = BMR × 계수 */
  activities: [
    { id: "sedentary", label: "거의 움직이지 않음", short: "거의 없음", factor: 1.2, hint: "재택·하루 대부분 앉아서" },
    { id: "light", label: "가벼운 활동", short: "가볍게", factor: 1.375, hint: "주 1~3회 산책·가벼운 운동" },
    { id: "moderate", label: "보통 활동", short: "보통", factor: 1.55, hint: "주 3~5회 운동" },
    { id: "active", label: "많은 활동", short: "많이", factor: 1.725, hint: "주 6~7회 운동·육체 노동" }
  ],

  /* 목표 — 섭취 칼로리 계수와 체중 1kg당 단백질 */
  goals: [
    {
      id: "lose", label: "체중 감량", short: "감량",
      kcalFactor: 0.8, proteinPerKg: 1.6,
      note: "소비 칼로리에서 20%를 덜어 잡습니다. 주 0.3~0.5kg 정도의 완만한 감량이 오래 갑니다."
    },
    {
      id: "keep", label: "체중 유지", short: "유지",
      kcalFactor: 1.0, proteinPerKg: 1.2,
      note: "소비 칼로리와 같게 먹습니다. 체중이 오르내리면 2주 평균으로 다시 맞춰 보세요."
    },
    {
      id: "bulk", label: "근성장·벌크업", short: "벌크업",
      kcalFactor: 1.1, proteinPerKg: 1.8,
      note: "소비 칼로리에 10%를 더합니다. 한 달에 1kg 안팎이 근손실 없이 붙는 속도입니다."
    }
  ],

  /* 한 끼 목록 필터 — 숫자는 meals의 kcal·protein·carb와 비교 */
  filters: [
    { id: "all", label: "전체", short: "전체", note: "단백질을 칼로리 대비 많이 담은 순서" },
    { id: "low", label: "저칼로리 400kcal 이하", short: "저칼로리", maxKcal: 400, note: "칼로리 낮은 순서" },
    { id: "protein", label: "고단백 30g 이상", short: "고단백", minProtein: 30, note: "단백질 많은 순서" },
    { id: "lowcarb", label: "저탄수 25g 이하", short: "저탄수", maxCarb: 25, note: "탄수화물 적은 순서" }
  ],

  kinds: [
    { id: "cvs", label: "편의점", hint: "편의점에서 바로 조합" },
    { id: "out", label: "외식·배달", hint: "매장·배달 메뉴" },
    { id: "home", label: "집밥", hint: "집에서 간단히" }
  ],

  /* 35종 — 편의점 12 · 외식·배달 13 · 집밥 10 */
  meals: [
    /* ---------------- 편의점 고단백 조합 (12) ---------------- */
    { id: "cvs-chicken-salad-egg", kind: "cvs", name: "닭가슴살 샐러드 + 삶은 계란 2개",
      kcal: 330, protein: 38, carb: 14, fat: 12, price: 6500,
      tip: "계란 2개를 더하면 단백질 50g까지 올라갑니다. 드레싱은 반만 넣으세요." },
    { id: "cvs-tofu-egg", kind: "cvs", name: "두부 반 모 + 삶은 계란 2개",
      kcal: 300, protein: 26, carb: 8, fat: 18, price: 4800,
      tip: "두부는 수분이 많아 양에 비해 칼로리가 낮습니다. 김·쪽파를 곁들이면 간이 맞습니다." },
    { id: "cvs-greek-yogurt-nuts", kind: "cvs", name: "그릭요거트 + 견과류 한 줌",
      kcal: 290, protein: 20, carb: 26, fat: 11, price: 5500,
      tip: "플레인 그릭요거트로 고르세요. 설탕 들어간 제품은 탄수가 두 배입니다." },
    { id: "cvs-smoked-chicken-tomato", kind: "cvs", name: "훈제 닭가슴살 + 방울토마토",
      kcal: 280, protein: 36, carb: 9, fat: 11, price: 6000,
      tip: "훈제는 간이 세니 물을 한 잔 곁들이세요. 방울토마토가 포만감을 채웁니다." },
    { id: "cvs-shrimp-salad-yogurt", kind: "cvs", name: "새우 샐러드 + 그릭요거트",
      kcal: 260, protein: 29, carb: 12, fat: 10, price: 7200,
      tip: "새우와 요거트로 단백질을 채우는 조합. 소스는 따로 받아 찍어 드세요." },
    { id: "cvs-tuna-wrap", kind: "cvs", name: "참치 샐러드 랩 + 제로콜라",
      kcal: 360, protein: 24, carb: 34, fat: 14, price: 5300,
      tip: "참치는 기름을 빼고 드세요. 랩 하나로는 부족하면 삶은 계란을 더하세요." },
    { id: "cvs-protein-shake-banana", kind: "cvs", name: "단백질 음료 + 바나나",
      kcal: 340, protein: 27, carb: 45, fat: 4, price: 4500,
      tip: "운동 직후에 빠르게 채우기 좋습니다. 바나나는 탄수와 칼륨을 같이 줍니다." },
    { id: "cvs-chicken-gimbap-soymilk", kind: "cvs", name: "닭가슴살 김밥 + 두유",
      kcal: 480, protein: 27, carb: 62, fat: 12, price: 5200,
      tip: "밥 양이 많아 한 끼로 든든합니다. 저탄수 목표면 김밥 절반만 드세요." },
    { id: "cvs-egg-sandwich-americano", kind: "cvs", name: "에그 샌드위치 + 아메리카노",
      kcal: 380, protein: 19, carb: 33, fat: 19, price: 4800,
      tip: "마요가 많아 지방이 높습니다. 단백질은 부족하니 삶은 계란을 하나 더하세요." },
    { id: "cvs-soymilk-egg-sweetpotato", kind: "cvs", name: "두유 + 삶은 계란 2개 + 고구마",
      kcal: 420, protein: 22, carb: 48, fat: 14, price: 4900,
      tip: "고구마는 식이섬유가 많아 오래 갑니다. 두유는 무가당으로 고르세요." },
    { id: "cvs-chicken-porridge", kind: "cvs", name: "닭가슴살 죽 + 단백질 음료",
      kcal: 390, protein: 30, carb: 48, fat: 6, price: 5800,
      tip: "속이 불편한 날에도 부담이 적습니다. 단백질 음료로 모자란 양을 채우세요." },
    { id: "cvs-ham-cheese-muffin", kind: "cvs", name: "햄치즈 에그 머핀 + 우유",
      kcal: 430, protein: 26, carb: 36, fat: 20, price: 5100,
      tip: "지방이 높은 편이라 주 1~2회가 적당합니다. 우유는 저지방으로 바꿀 수 있습니다." },

    /* ---------------- 외식·배달 다이어트 메뉴 (13) ---------------- */
    { id: "out-chicken-steak-salad", kind: "out", name: "닭가슴살 스테이크 샐러드",
      kcal: 380, protein: 42, carb: 16, fat: 15, price: 12000,
      tip: "단백질 42g으로 한 끼 기준을 넘깁니다. 소스는 따로 받아 절반만 쓰세요." },
    { id: "out-salmon-poke", kind: "out", name: "연어 포케 (밥 2/3)",
      kcal: 450, protein: 30, carb: 45, fat: 14, price: 13500,
      tip: "밥을 2/3로 줄이고 연어·아보카도는 그대로 두면 포만감이 유지됩니다." },
    { id: "out-shabu-salad", kind: "out", name: "샤브샤브 샐러드",
      kcal: 350, protein: 33, carb: 12, fat: 18, price: 14000,
      tip: "고기를 건져 기름을 빼고 드세요. 국물은 마시지 않는 게 좋습니다." },
    { id: "out-memil-soba", kind: "out", name: "메밀 소바 (1인)",
      kcal: 400, protein: 18, carb: 64, fat: 8, price: 9500,
      tip: "지방은 낮지만 단백질이 적습니다. 삶은 계란·유부를 곁들이세요." },
    { id: "out-chicken-dosirak", kind: "out", name: "닭가슴살 구이 도시락",
      kcal: 480, protein: 40, carb: 52, fat: 11, price: 8500,
      tip: "밥은 2/3만 먹고 반찬 위주로 드시면 400kcal 아래로 내려갑니다." },
    { id: "out-sashimi-set", kind: "out", name: "모둠회 (1인, 밥 소량)",
      kcal: 340, protein: 38, carb: 18, fat: 12, price: 25000,
      tip: "양념초장보다 간장+와사비가 칼로리가 낮습니다. 값은 세지만 단백질이 많습니다." },
    { id: "out-beef-salad", kind: "out", name: "소고기 샐러드 (부채살 120g)",
      kcal: 400, protein: 34, carb: 12, fat: 24, price: 15500,
      tip: "지방이 많은 부위는 100g으로 줄이세요. 드레싱은 발사믹이 낫습니다." },
    { id: "out-tofu-steak-bowl", kind: "out", name: "두부 스테이크 덮밥 (현미밥 1/2)",
      kcal: 440, protein: 22, carb: 44, fat: 18, price: 10500,
      tip: "단백질이 조금 모자라니 계란이나 닭가슴살 토핑을 더하세요." },
    { id: "out-seafood-pasta", kind: "out", name: "해산물 토마토 파스타 (치즈 없이)",
      kcal: 480, protein: 24, carb: 62, fat: 12, price: 13000,
      tip: "크림소스 대신 토마토소스를 고르세요. 면은 2/3만 먹어도 충분합니다." },
    { id: "out-shrimp-burrito-bowl", kind: "out", name: "새우 부리토 볼",
      kcal: 470, protein: 26, carb: 48, fat: 18, price: 12500,
      tip: "밥을 절반으로 줄여 달라고 하면 100kcal 정도 빠집니다. 사워크림은 빼세요." },
    { id: "out-mackerel-set", kind: "out", name: "고등어구이 정식 (밥 1/2)",
      kcal: 430, protein: 30, carb: 40, fat: 15, price: 11000,
      tip: "고등어의 지방은 몸에 좋은 편이지만, 밥을 절반으로 줄이면 목표에 더 가깝습니다." },
    { id: "out-grilled-chicken-burger", kind: "out", name: "그릴드 치킨버거 (번 1/2)",
      kcal: 390, protein: 28, carb: 31, fat: 17, price: 7500,
      tip: "튀긴 패티 대신 그릴드로 고르세요. 감자튀김은 빼야 칼로리가 지켜집니다." },
    { id: "out-salmon-steak", kind: "out", name: "연어 스테이크 + 샐러드",
      kcal: 410, protein: 35, carb: 10, fat: 25, price: 19000,
      tip: "단백질·오메가3가 많은 한 끼. 값이 세니 기분 내는 날에 어울립니다." },

    /* ---------------- 집밥 저칼로리 메뉴 (10) ---------------- */
    { id: "home-chicken-fried-rice", kind: "home", name: "닭가슴살 볶음밥 (현미)",
      kcal: 420, protein: 33, carb: 48, fat: 10, price: 5000,
      tip: "기름은 한 숟갈만. 밥은 하루 전 밥을 쓰면 기름이 덜 흡수됩니다." },
    { id: "home-tofu-kimchi", kind: "home", name: "두부 김치",
      kcal: 320, protein: 22, carb: 14, fat: 18, price: 4500,
      tip: "김치는 볶지 않고 그대로 곁들이면 지방과 나트륨이 줄어듭니다." },
    { id: "home-egg-tomato-stir", kind: "home", name: "계란 토마토 볶음 + 잡곡밥 1/2",
      kcal: 400, protein: 20, carb: 42, fat: 15, price: 4000,
      tip: "계란 3개로 단백질을 올리세요. 토마토는 기름에 볶아야 흡수가 좋습니다." },
    { id: "home-chicken-veg-soup", kind: "home", name: "닭가슴살 채소 수프",
      kcal: 250, protein: 30, carb: 16, fat: 6, price: 4200,
      tip: "물을 넉넉히 넣고 오래 끓이면 적은 양으로도 배가 부릅니다." },
    { id: "home-soft-tofu-shrimp", kind: "home", name: "순두부 새우탕",
      kcal: 290, protein: 26, carb: 12, fat: 14, price: 4800,
      tip: "고춧가루는 기호대로. 새우 대신 닭가슴살을 넣어도 됩니다." },
    { id: "home-mackerel-grain-rice", kind: "home", name: "고등어구이 + 잡곡밥 + 나물",
      kcal: 460, protein: 31, carb: 45, fat: 16, price: 5500,
      tip: "밥은 반 공기만. 나물에 참기름을 두르면 지방이 금방 올라갑니다." },
    { id: "home-chicken-salad-bowl", kind: "home", name: "닭가슴살 샐러드 볼",
      kcal: 340, protein: 38, carb: 14, fat: 14, price: 6000,
      tip: "삶은 닭가슴살을 미리 익혀 두면 5분 만에 완성됩니다." },
    { id: "home-eggroll-veg", kind: "home", name: "계란말이 + 채소 무침 + 잡곡밥 1/2",
      kcal: 410, protein: 24, carb: 36, fat: 18, price: 4300,
      tip: "계란말이에 우유를 조금 넣으면 부드러워지고 지방은 늘지 않습니다." },
    { id: "home-yogurt-oat-bowl", kind: "home", name: "그릭요거트 오트 볼",
      kcal: 370, protein: 24, carb: 38, fat: 12, price: 5000,
      tip: "오트는 30g만 넣으세요. 견과류는 한 줌(10알)이면 충분합니다." },
    { id: "home-chicken-curry-rice", kind: "home", name: "닭가슴살 카레 현미밥",
      kcal: 500, protein: 32, carb: 62, fat: 12, price: 5500,
      tip: "카레는 밥과 따로 담아 양을 조절하세요. 저탄수 목표면 밥을 절반으로." }
  ]
};
