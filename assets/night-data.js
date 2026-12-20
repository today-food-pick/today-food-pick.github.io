/* =========================================================
   푸드픽 — 야식·해장 전용 추천 데이터
   ---------------------------------------------------------
   · SITUATION_DATA(상황별 추천 7종)와는 별도 파일입니다.
     사진(photo) 필드를 쓰지 않고, 기존 273종 사진 시스템과 분리되어 있어요.
   · groups     : 상황 묶음 2개 (야식 / 다음 날 해장)
   · situations : 상황 5종
       - late-light (부담 없는 야식) · late-heavy (든든한 고칼로리 야식)
       - cure-spicy (얼큰 국물 해장) · cure-mild (담백 맑은 국물)
       - cure-soft  (속 달래는 죽·음료)
   · places     : 어디서 먹나 3종 (배달·포장 / 편의점 / 집밥)
   · budgets    : 예산 3종 (전체 / 1만 원 이하 / 1.5만 원 이하)
   · items      : 61종 — 상황·장소·가격·칼로리·한 줄 이유·팁.
     meal은 기존 MENU_DATA의 "카테고리/메뉴 id"로 ‘🍚 오늘 먹음’ 식사 기록과
     연결됩니다 (테스트가 모든 연결 id를 확인).
   ========================================================= */
window.NIGHT_DATA = {
  version: 1,
  updated: "2026-12-21",

  groups: [
    { id: "late", label: "밤 시간대 · 야식", situations: ["late-light", "late-heavy"] },
    { id: "cure", label: "다음 날 · 해장", situations: ["cure-spicy", "cure-mild", "cure-soft"] }
  ],

  situations: [
    {
      id: "late-light", group: "late", label: "부담 없는 야식", short: "부담 없는 야식", emoji: "🌙",
      kicker: "야식 · 가볍게",
      desc: "늦은 밤에도 속이 편한 가벼운 한 끼",
      lead: "늦은 밤엔 배를 덜 채우는 쪽이 다음 날이 편합니다.",
      tip: "먹고 바로 눕지 말고 1~2시간은 앉아서 쉬는 편이 낫습니다."
    },
    {
      id: "late-heavy", group: "late", label: "든든한 고칼로리 야식", short: "든든한 야식", emoji: "🍗",
      kicker: "야식 · 든든하게",
      desc: "배가 빵빵해지는 기름지고 매콤한 밤",
      lead: "기름지고 매콤한 게 땡기는 밤, 제대로 먹고 자야겠다 싶을 때.",
      tip: "양이 많은 메뉴는 반만 먹고 남은 건 바로 냉장 보관하세요."
    },
    {
      id: "cure-spicy", group: "cure", label: "얼큰 국물 해장", short: "얼큰 국물", emoji: "🌶️",
      kicker: "해장 · 얼큰 국물",
      desc: "땀 한 번 나는 얼큰한 국물로 속 풀기",
      lead: "술자리 다음 날엔 땀 한 번 나는 얼큰한 국물이 빠릅니다.",
      tip: "위가 비어 있으면 국물부터 천천히. 속이 쓰리면 담백한 국물로 바꾸세요."
    },
    {
      id: "cure-mild", group: "cure", label: "담백 맑은 국물", short: "담백 맑은 국물", emoji: "🍜",
      kicker: "해장 · 담백하게",
      desc: "속이 쓰리는 날 맑고 담백하게",
      lead: "속이 쓰리고 부대끼는 날엔 맑고 담백한 국물이 오래 갑니다.",
      tip: "국밥은 밥을 말아 국물과 같이 천천히, 간은 평소보다 싱겁게 드세요."
    },
    {
      id: "cure-soft", group: "cure", label: "속 달래는 죽·음료", short: "죽·음료", emoji: "🥣",
      kicker: "해장 · 부드럽게",
      desc: "죽 한 그릇과 따뜻한 음료로 부드럽게",
      lead: "속이 완전히 잠겨 있을 땐 씹지 않아도 되는 죽과 따뜻한 음료가 편합니다.",
      tip: "죽은 천천히 반 그릇부터. 헛개·생강 같은 따뜻한 음료를 곁들이세요."
    }
  ],

  places: [
    { id: "all", label: "전체", emoji: "🍽️" },
    { id: "delivery", label: "배달·포장", emoji: "🛵" },
    { id: "cvs", label: "편의점", emoji: "🏪" },
    { id: "home", label: "집밥", emoji: "🏠" }
  ],

  budgets: [
    { id: "all", label: "전체", max: 0 },
    { id: "under10", label: "1만 원 이하", max: 10000 },
    { id: "under15", label: "1.5만 원 이하", max: 15000 }
  ],

  items: [
    /* ========== 부담 없는 야식 ========== */
    { id: "nl-del-salad", name: "닭가슴살 샐러드", emoji: "🥗", situation: "late-light", place: "delivery", price: 9500, kcal: 320,
      why: "단백질과 채소로 배를 가볍게 채우는 야식.", tip: "드레싱은 절반만 뿌리면 칼로리를 더 줄일 수 있어요.", meal: "dinner/chicken-breast-salad" },
    { id: "nl-del-tofu-salad", name: "두부 샐러드", emoji: "🥬", situation: "late-light", place: "delivery", price: 10500, kcal: 280,
      why: "부드러운 두부와 채소로 속이 편한 한 끼.", tip: "두부는 반 모만 먹어도 포만감이 충분해요.", meal: "dinner/tofu-salad" },
    { id: "nl-del-pho", name: "쌀국수 한 그릇", emoji: "🍜", situation: "late-light", place: "delivery", price: 9000, kcal: 420,
      why: "맑은 국물이라 늦은 밤에도 부담이 적어요.", tip: "국물은 절반만 마시면 다음 날 얼굴 붓기가 덜해요.", meal: "dinner/pho-dinner" },
    { id: "nl-del-udon", name: "가케우동", emoji: "🍲", situation: "late-light", place: "delivery", price: 9500, kcal: 380,
      why: "따뜻한 국물 우동 한 그릇으로 속을 달래요.", tip: "튀김 토핑은 빼고 주문하면 더 가벼워요.", meal: "dinner/udon-dinner" },
    { id: "nl-cvs-triangle", name: "삼각김밥 + 두유", emoji: "🍙", situation: "late-light", place: "cvs", price: 3500, kcal: 230,
      why: "한 손에 들고 빠르게 먹는 편의점 가벼운 야식.", tip: "김밥은 참치·멸추 대신 나물 위주로 고르세요.", meal: "dinner/triangle-gimbap" },
    { id: "nl-cvs-juk", name: "편의점 전복죽", emoji: "🥣", situation: "late-light", place: "cvs", price: 4500, kcal: 310,
      why: "데워서 바로 먹는 편한 죽 한 그릇.", tip: "전자레인지 2분이면 완성. 반 그릇만 먹어도 좋아요.", meal: "dinner/juk" },
    { id: "nl-cvs-ochazuke", name: "오차즈케 컵", emoji: "🍵", situation: "late-light", place: "cvs", price: 3900, kcal: 210,
      why: "뜨거운 물만 붓는 가벼운 한 컵.", tip: "물을 적게 부으면 밥알이 불지 않아요.", meal: "lunch/ochazuke" },
    { id: "nl-cvs-tofu-cup", name: "두부 샐러드 컵", emoji: "🥗", situation: "late-light", place: "cvs", price: 5500, kcal: 220,
      why: "채소와 두부로 가볍게 채우는 편의점 한 끼.", tip: "소스는 따로 담아 반만 넣으세요.", meal: "dinner/tofu-salad" },
    { id: "nl-home-ochazuke", name: "달걀 오차즈케", emoji: "🍚", situation: "late-light", place: "home", price: 4000, kcal: 300,
      why: "밥에 따뜻한 물과 달걀을 더한 가정식 가벼운 야식.", tip: "김과 간장 반 작은술을 곁들이면 담백해요.", meal: "lunch/ochazuke" },
    { id: "nl-home-egg-juk", name: "달걀죽", emoji: "🥣", situation: "late-light", place: "home", price: 2500, kcal: 280,
      why: "밥과 달걀로 끓이는 부드러운 야식.", tip: "달걀은 불을 끄기 직전에 넣어야 부드러워요.", meal: "dinner/juk" },
    { id: "nl-home-udon", name: "가정식 우동", emoji: "🍲", situation: "late-light", place: "home", price: 3000, kcal: 360,
      why: "집에 있는 우동 면으로 끓이는 따뜻한 한 그릇.", tip: "국물은 간장 반 큰술과 가쓰오라는 최소로만.", meal: "lunch/udon" },
    { id: "nl-home-sandwich", name: "멜팅 샌드위치", emoji: "🥪", situation: "late-light", place: "home", price: 4000, kcal: 340,
      why: "식빵과 치즈로 만드는 가벼운 야식.", tip: "치즈와 햄을 반씩만 넣으면 더 가벼워요.", meal: "dinner/sandwich-dinner" },

    /* ========== 든든한 고칼로리 야식 ========== */
    { id: "nh-del-fried-chicken", name: "후라이드 치킨 반 마리", emoji: "🍗", situation: "late-heavy", place: "delivery", price: 12000, kcal: 900,
      why: "후라이드 반 마리로 제대로 채우는 늦은 밤.", tip: "반 마리는 2명이 나눠도 좋은 양이에요.", meal: "late/late-fried-chicken" },
    { id: "nh-del-yangnyeom", name: "양념치킨 반반", emoji: "🍗", situation: "late-heavy", place: "delivery", price: 13000, kcal: 980,
      why: "달콤매콤 양념치킨이 땡기는 밤.", tip: "치킨무를 같이 먹어야 속이 덜 부대껴요.", meal: "dinner/yangnyeom-chicken" },
    { id: "nh-del-tteokbokki", name: "떡볶이 + 튀김 세트", emoji: "🍢", situation: "late-heavy", place: "delivery", price: 9500, kcal: 780,
      why: "매콤한 떡볶이와 튀김으로 든든하게.", tip: "떡을 반만 먹고 남은 국물은 다음 날 볶음밥에 쓰세요.", meal: "dinner/tteokbokki-night" },
    { id: "nh-del-jeyuk", name: "제육덮밥 배달", emoji: "🍚", situation: "late-heavy", place: "delivery", price: 9500, kcal: 820,
      why: "매콤한 제육과 밥으로 배를 든든하게.", tip: "공기밥을 절반만 말아도 충분히 배가 불러요.", meal: "lunch/jeyuk-deopbap" },
    { id: "nh-del-budae", name: "부대찌개 2인분 포장", emoji: "🍲", situation: "late-heavy", place: "delivery", price: 14000, kcal: 950,
      why: "스팸·소시지·라면 사리로 꽉 찬 부대찌개.", tip: "1인분이면 라면 사리를 반만 넣으세요.", meal: "dinner/budae-jjigae" },
    { id: "nh-cvs-lunchbox", name: "편의점 도시락 + 컵라면", emoji: "🍱", situation: "late-heavy", place: "cvs", price: 6800, kcal: 820,
      why: "도시락에 컵라면까지 더한 든든한 편의점 야식.", tip: "국물은 절반만 마시면 다음 날이 편해요.", meal: "dinner/convenience-lunchbox" },
    { id: "nh-cvs-cup-tteok", name: "컵떡볶이 + 치즈볼", emoji: "🍢", situation: "late-heavy", place: "cvs", price: 5500, kcal: 650,
      why: "전자레인지로 데워 먹는 매콤한 컵떡볶이.", tip: "치즈볼은 2~3개만 곁들여도 만족스러워요.", meal: "dinner/cup-tteokbokki" },
    { id: "nh-cvs-cup-ramen", name: "컵라면 + 삼각김밥 2개", emoji: "🍜", situation: "late-heavy", place: "cvs", price: 5200, kcal: 640,
      why: "5천 원대로 배를 채우는 편의점 국민 조합.", tip: "삼각김밥 하나는 남겨 아침에 먹어도 좋아요.", meal: "dinner/cup-ramen" },
    { id: "nh-cvs-set", name: "편의점 꿀조합 세트", emoji: "🏪", situation: "late-heavy", place: "cvs", price: 7500, kcal: 780,
      why: "김밥·라면·튀김을 골고루 담은 든든한 세트.", tip: "단백질을 더하려면 반숙 계란을 하나 추가하세요.", meal: "dinner/pyeonuijeom-set" },
    { id: "nh-home-budae", name: "스팸 부대찌개", emoji: "🍲", situation: "late-heavy", place: "home", price: 6000, kcal: 850,
      why: "집에 있는 스팸과 김치로 끓이는 부대찌개.", tip: "라면 사리는 불을 끄기 직전에 넣으세요.", meal: "dinner/budae-jjigae" },
    { id: "nh-home-rabokki", name: "치즈 라볶이", emoji: "🧀", situation: "late-heavy", place: "home", price: 5500, kcal: 830,
      why: "라면과 떡볶이를 한 번에 해결하는 메뉴.", tip: "치즈는 불을 끈 뒤 올려야 눌어붙지 않아요.", meal: "dinner/cheese-rabokki" },
    { id: "nh-home-samgyeopsal", name: "삼겹살구이", emoji: "🥓", situation: "late-heavy", place: "home", price: 9000, kcal: 900,
      why: "집에서 철판에 구워 먹는 고기 야식.", tip: "상추와 마늘을 곁들이면 느끼함이 덜해요.", meal: "dinner/samgyeopsal" },
    { id: "nh-home-ramen-rice", name: "라면 + 공기밥 + 달걀", emoji: "🍜", situation: "late-heavy", place: "home", price: 3500, kcal: 650,
      why: "라면에 밥과 달걀까지 말아 먹는 든든한 야식.", tip: "밥은 반 공기만 말아도 충분합니다.", meal: "late/late-ramyeon" },

    /* ========== 얼큰 국물 해장 ========== */
    { id: "cs-del-haejangguk", name: "뼈해장국", emoji: "🍲", situation: "cure-spicy", place: "delivery", price: 11000, kcal: 700,
      why: "얼큰한 뼈해장국 국물로 속을 풀어요.", tip: "밥은 반 공기만 말아 국물과 천천히 드세요.", meal: "lunch/haejangguk" },
    { id: "cs-del-yukgaejang", name: "육개장", emoji: "🌶️", situation: "cure-spicy", place: "delivery", price: 11000, kcal: 650,
      why: "매콤한 국물에 고기와 채소를 넣은 대표 해장 메뉴.", tip: "속이 쓰리면 고춧가루 양을 줄여 달라고 하세요.", meal: "lunch/yukgaejang" },
    { id: "cs-del-kimchi-jjigae", name: "김치찌개 + 공기밥", emoji: "🍲", situation: "cure-spicy", place: "delivery", price: 10000, kcal: 620,
      why: "칼칼한 김치찌개 한 상으로 든든하게.", tip: "두부를 많이 넣어 달라고 하면 속이 편해요.", meal: "lunch/kimchi-jjigae" },
    { id: "cs-del-sundubu", name: "순두부찌개", emoji: "🍲", situation: "cure-spicy", place: "delivery", price: 9500, kcal: 480,
      why: "부드러운 순두부와 얼큰한 국물의 해장 조합.", tip: "달걀을 넣어 달라고 하면 더 든든해요.", meal: "lunch/sundubu-jjigae" },
    { id: "cs-cvs-ramen", name: "편의점 얼큰 라면", emoji: "🍜", situation: "cure-spicy", place: "cvs", price: 4000, kcal: 500,
      why: "얼큰한 국물 라면 한 그릇으로 간단히 해장.", tip: "물을 100ml 적게 넣으면 국물이 진해요.", meal: "late/late-ramyeon" },
    { id: "cs-cvs-jjamppong", name: "컵 짬뽕", emoji: "🌶️", situation: "cure-spicy", place: "cvs", price: 4500, kcal: 480,
      why: "얼큰하고 시원한 짬뽕 국물을 컵으로.", tip: "면은 반만 먹고 국물 위주로 드세요.", meal: "lunch/jjamppong" },
    { id: "cs-cvs-jjigae-lunch", name: "편의점 얼큰 찌개 도시락", emoji: "🍱", situation: "cure-spicy", place: "cvs", price: 4500, kcal: 520,
      why: "데워 먹는 얼큰 찌개 도시락으로 간단히.", tip: "전자레인지 2분 뒤 김을 곁들이세요.", meal: "lunch/kimchi-jjigae" },
    { id: "cs-cvs-yukgaejang-cup", name: "컵 육개장", emoji: "🌶️", situation: "cure-spicy", place: "cvs", price: 4800, kcal: 400,
      why: "매콤한 육개장을 컵으로 간편하게.", tip: "공기밥 반 공기와 먹으면 든든해요.", meal: "lunch/yukgaejang" },
    { id: "cs-home-kimchi-jjigae", name: "김치찌개 끓이기", emoji: "🍲", situation: "cure-spicy", place: "home", price: 4500, kcal: 520,
      why: "집에 있는 김치와 두부로 끓이는 해장찌개.", tip: "국물은 끓인 뒤 한 번 식혀서 먹으면 더 편해요.", meal: "lunch/kimchi-jjigae" },
    { id: "cs-home-ramen-egg", name: "라면 + 달걀 + 대파", emoji: "🍜", situation: "cure-spicy", place: "home", price: 2500, kcal: 550,
      why: "대파와 달걀을 넣어 얼큰하게 끓인 라면.", tip: "스프는 2/3만 넣으면 짜지 않아요.", meal: "late/late-ramyeon" },
    { id: "cs-home-doenjang", name: "청양고추 된장찌개", emoji: "🌶️", situation: "cure-spicy", place: "home", price: 3500, kcal: 400,
      why: "청양고추로 얼큰하게 끓인 된장찌개.", tip: "고추를 반만 넣어도 충분히 얼큰해요.", meal: "lunch/doenjang-jjigae" },
    { id: "cs-home-sundubu-egg", name: "순두부 달걀탕", emoji: "🍲", situation: "cure-spicy", place: "home", price: 4000, kcal: 380,
      why: "순두부와 달걀로 부드럽고 얼큰한 해장탕.", tip: "고춧가루 1작은술이면 충분히 얼큰합니다.", meal: "lunch/sundubu-jjigae" },

    /* ========== 담백 맑은 국물 ========== */
    { id: "cm-del-seolleongtang", name: "설렁탕", emoji: "🍲", situation: "cure-mild", place: "delivery", price: 11000, kcal: 600,
      why: "진한 사골 국물을 맑고 담백하게 즐기는 해장.", tip: "소금 대신 후추를 살짝만 뿌려 보세요.", meal: "lunch/seolleongtang" },
    { id: "cm-del-kongnamul", name: "콩나물국밥", emoji: "🍚", situation: "cure-mild", place: "delivery", price: 9500, kcal: 500,
      why: "시원한 콩나물 국밥 한 그릇으로 속 달래기.", tip: "국물에 달걀을 풀어 넣어도 맛있어요.", meal: "lunch/kongnamul-gukbap" },
    { id: "cm-del-dongtae", name: "동태찌개", emoji: "🍲", situation: "cure-mild", place: "delivery", price: 12000, kcal: 480,
      why: "시원한 동태 국물로 속을 편하게.", tip: "매운맛을 빼고 맑게 해 달라고 요청하세요.", meal: "dinner/dongtae-jjigae" },
    { id: "cm-del-pho", name: "쌀국수", emoji: "🍜", situation: "cure-mild", place: "delivery", price: 10000, kcal: 450,
      why: "맑은 소고기 국물과 면으로 가볍게 해장.", tip: "국물에 고수를 빼고 달라고 하면 부담이 적어요.", meal: "lunch/pho" },
    { id: "cm-cvs-rice-porridge", name: "편의점 흰죽", emoji: "🥣", situation: "cure-mild", place: "cvs", price: 4500, kcal: 300,
      why: "자극 없는 흰죽 한 그릇으로 속을 편하게.", tip: "반찬은 싱거운 것 하나만 곁들이세요.", meal: "dinner/juk" },
    { id: "cm-cvs-udon", name: "유부 우동 컵", emoji: "🍜", situation: "cure-mild", place: "cvs", price: 4200, kcal: 380,
      why: "맑은 국물 우동으로 부담 없이 속 달래기.", tip: "국물은 절반만 마셔도 충분해요.", meal: "lunch/udon" },
    { id: "cm-cvs-eomuk", name: "어묵국 + 주먹밥", emoji: "🍲", situation: "cure-mild", place: "cvs", price: 4500, kcal: 380,
      why: "따뜻한 어묵 국물에 주먹밥 한 알.", tip: "편의점에서 바로 데워 먹을 수 있어요.", meal: "lunch/eomuk-guk" },
    { id: "cm-cvs-katsuo-udon", name: "가쓰오 우동 컵", emoji: "🍜", situation: "cure-mild", place: "cvs", price: 4800, kcal: 400,
      why: "가쓰오 국물의 담백한 우동 한 컵.", tip: "뜨거운 물을 부은 뒤 3분 기다리세요.", meal: "lunch/udon" },
    { id: "cm-home-kongnamul", name: "콩나물 해장국", emoji: "🍲", situation: "cure-mild", place: "home", price: 3000, kcal: 250,
      why: "콩나물과 대파로 끓이는 시원한 해장국.", tip: "국물에 김을 한 장 넣어도 좋아요.", meal: "late/late-kongnamul-guk" },
    { id: "cm-home-bugeot", name: "북엇국", emoji: "🍲", situation: "cure-mild", place: "home", price: 4000, kcal: 280,
      why: "북어를 불려 끓이는 맑고 시원한 해장국.", tip: "북어를 먼저 기름에 1분 볶으면 비린내가 줄어요.", meal: "late/late-bugeotguk" },
    { id: "cm-home-hwangtae", name: "황태해장국", emoji: "🍲", situation: "cure-mild", place: "home", price: 4500, kcal: 300,
      why: "황태와 콩나물을 넣어 시원하게 끓인 국.", tip: "국물은 맑게 끓일수록 좋아요.", meal: "late/late-hwangtae-guk" },
    { id: "cm-home-eomuk", name: "맑은 어묵국", emoji: "🍲", situation: "cure-mild", place: "home", price: 3000, kcal: 240,
      why: "어묵과 대파로 끓인 담백한 맑은 국.", tip: "간장 대신 소금으로 간하면 더 맑아요.", meal: "lunch/eomuk-guk" },

    /* ========== 속 달래는 죽·음료 ========== */
    { id: "co-del-jeonbok", name: "전복죽", emoji: "🥣", situation: "cure-soft", place: "delivery", price: 11000, kcal: 420,
      why: "부드럽고 고소한 전복죽으로 속을 달래요.", tip: "반 그릇만 먹고 나머지는 다음 끼로 먹어도 좋아요.", meal: "dinner/juk" },
    { id: "co-del-hobak", name: "호박죽", emoji: "🥣", situation: "cure-soft", place: "delivery", price: 8000, kcal: 380,
      why: "달콤하고 부드러운 호박죽 한 그릇.", tip: "너무 달면 설탕 양을 줄여 달라고 하세요.", meal: "dinner/juk" },
    { id: "co-del-dakjuk", name: "닭죽", emoji: "🥣", situation: "cure-soft", place: "delivery", price: 10500, kcal: 450,
      why: "닭고기가 들어간 부드러운 죽으로 든든하게.", tip: "국물 대신 따뜻한 물을 곁들이면 녹이기 좋아요.", meal: "dinner/juk" },
    { id: "co-del-ginger-tea", name: "생강차 + 꿀차", emoji: "🍯", situation: "cure-soft", place: "delivery", price: 6000, kcal: 150,
      why: "따뜻한 생강차로 속을 데우고 잔기를 가라앉혀요.", tip: "꿀은 너무 뜨겁지 않을 때 넣어야 향이 살아요.", meal: "drinks/honey-ginger-tea" },
    { id: "co-cvs-jeonbok", name: "편의점 전복죽", emoji: "🥣", situation: "cure-soft", place: "cvs", price: 4500, kcal: 330,
      why: "데워서 바로 먹는 부드러운 전복죽.", tip: "반 그릇만 먹고 따뜻한 물을 곁들이세요.", meal: "dinner/juk" },
    { id: "co-cvs-hangover-drink", name: "숙취해소 음료 + 생수", emoji: "🧃", situation: "cure-soft", place: "cvs", price: 3000, kcal: 25,
      why: "물을 충분히 마시면서 속을 천천히 깨우는 조합.", tip: "음료보다 생수를 먼저 한 컵 마시는 게 좋아요.", meal: "drinks/honey-ginger-tea" },
    { id: "co-cvs-milk-bread", name: "바나나우유 + 식빵", emoji: "🍞", situation: "cure-soft", place: "cvs", price: 3500, kcal: 380,
      why: "부드러운 우유와 식빵으로 속을 편하게.", tip: "식빵은 한 조각만 먹어도 충분해요.", meal: "drinks/banana-latte" },
    { id: "co-cvs-sikhye", name: "식혜 한 컵", emoji: "🥤", situation: "cure-soft", place: "cvs", price: 2200, kcal: 130,
      why: "달콤한 식혜로 속을 부드럽게 달래요.", tip: "차갑게 마시기보다 실온에 두고 마시면 편해요.", meal: "drinks/ssikhye" },
    { id: "co-home-egg-juk", name: "달걀죽", emoji: "🥣", situation: "cure-soft", place: "home", price: 2500, kcal: 280,
      why: "밥에 달걀을 풀어 끓이는 부드러운 집밥 죽.", tip: "소금은 한 꼬집만 넣어 싱겁게 드세요.", meal: "dinner/juk" },
    { id: "co-home-ginger-tea", name: "생강차", emoji: "🍵", situation: "cure-soft", place: "home", price: 1500, kcal: 80,
      why: "생강을 우려낸 따뜻한 차로 속을 데워요.", tip: "꿀은 기호에 따라 한 작은술만.", meal: "drinks/honey-ginger-tea" },
    { id: "co-home-jujube-tea", name: "대추차", emoji: "🍵", situation: "cure-soft", place: "home", price: 2000, kcal: 100,
      why: "대추를 우려낸 따뜻하고 달콤한 차.", tip: "대추를 3~4알 넣고 10분 우려내세요.", meal: "drinks/jujube-tea" },
    { id: "co-home-misugaru", name: "미숫가루 한 잔", emoji: "🥛", situation: "cure-soft", place: "home", price: 2000, kcal: 200,
      why: "물이나 우유에 타서 속을 편하게 채우는 한 잔.", tip: "미지근한 물에 타야 덩어리가 안 생겨요.", meal: "drinks/misugaru" }
  ]
};
