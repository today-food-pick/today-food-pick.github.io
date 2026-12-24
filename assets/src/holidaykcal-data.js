/* =========================================================
   푸드픽 — 설 명절 음식 칼로리 · 나트륨 · 운동 환산기 데이터 (HOLIDAYKCAL_DATA)
   ---------------------------------------------------------
   · foods: 설 명절·차례상에 자주 오르는 음식 28종 — 1인분 기준 대략 칼로리·나트륨(mg)·당류(g)
     (식약처 식품영양성분 데이터베이스, 식약처 '명절·제사음식 영양성분 자료집'(2014.9),
      일반 가정 조리법 기준을 참고한 반올림 어림값)
   · daily: 1일 기준 — 칼로리 2,000kcal(1일 영양성분 기준치)·나트륨 2,000mg(WHO·식약처)·
     당류 50g(WHO 권고) — 기준값과의 비율(%)으로 보여 줍니다.
   · exercises: 대표 운동 6종 MET(대사당량) — kcal = MET × 3.5 × 체중(kg) / 200 × 분
     (Compendium of Physical Activities 기준값)
   · 기존 273종 MENU_DATA·346종 NUTRITION_DATA·야식 20종 WORKOUT_DATA와 분리된 파일입니다.
   ========================================================= */
window.HOLIDAYKCAL_DATA = {
  version: "2026.12.24",
  updated: "2026-12-24",

  limits: { weight: { min: 30, max: 200 } },
  defaults: { weight: 65, preset: "meal", group: "all" },

  /* 1일 기준 — kcal: 1일 영양성분 기준치(2,000kcal) · 나트륨: WHO·식약처 2,000mg · 당류: WHO 50g */
  daily: { kcal: 2000, sodium: 2000, sugar: 50 },

  groups: [
    { id: "all", label: "전체", emoji: "🍽️" },
    { id: "guk", label: "국·탕", emoji: "🍲" },
    { id: "main", label: "주찬", emoji: "🍖" },
    { id: "jeon", label: "전·부침", emoji: "🍳" },
    { id: "namul", label: "나물·무침", emoji: "🥬" },
    { id: "kimchi", label: "김치", emoji: "🥗" },
    { id: "dessert", label: "후식·한과", emoji: "🍯" }
  ],

  /* 운동 6종 — MET 값은 운동 환산(workout) 모드와 같은 기준 */
  exercises: [
    { id: "walk", name: "빠르게 걷기", emoji: "🚶", met: 4.3, unit: "분" },
    { id: "jog", name: "조깅", emoji: "🏃", met: 8.0, unit: "분" },
    { id: "bike", name: "자전거", emoji: "🚴", met: 6.8, unit: "분" },
    { id: "jump", name: "줄넘기", emoji: "🪢", met: 11.8, unit: "분" },
    { id: "stairs", name: "계단 오르기", emoji: "🪜", met: 8.8, unit: "분" },
    { id: "swim", name: "수영", emoji: "🏊", met: 7.0, unit: "분" }
  ],

  /* 명절 한 끼·모둠 빠른 예시 — counts: 음식 id → 인분 수(1~3) */
  presets: [
    { id: "meal", label: "명절 한 끼 예시",
      note: "떡국·소갈비찜·동태전·잡채·시금치나물·배추김치 1인분씩",
      counts: { tteokguk: 1, galbijjim: 1, dongtaejeon: 1, japchae: 1, spinach: 1, baechukimchi: 1 } },
    { id: "jeon", label: "전 모둠",
      note: "전·부침 6종 1인분씩",
      counts: { dongtaejeon: 1, yukjeon: 1, donggeurangttaeng: 1, hobakjeon: 1, beoseotjeon: 1, haemuljeon: 1 } },
    { id: "dessert", label: "한과·후식",
      note: "약과·유과·강정·식혜·곶감·배 1인분씩",
      counts: { yakgwa: 1, yugwa: 1, gangjeong: 1, sikhye: 1, gotgam: 1, pear: 1 } }
  ],

  foods: [
    /* 국·탕 (2) */
    { id: "tteokguk", name: "떡국", emoji: "🍲", group: "guk", serving: "1그릇 800g",
      grams: 800, kcal: 672, sodium: 1410, sugar: 0.7,
      note: "식약처 식품영양성분 DB 기준. 국물을 절반만 먹으면 나트륨을 약 700mg 줄일 수 있어요." },
    { id: "tteokmandutguk", name: "떡만둣국", emoji: "🥟", group: "guk", serving: "1그릇 700g",
      grams: 700, kcal: 560, sodium: 1250, sugar: 2.5,
      note: "국물 양에 따라 나트륨 차이가 커요. 떡·만두는 건더기 위주로, 국물은 적게 먹어요." },

    /* 주찬 (5) */
    { id: "galbijjim", name: "소갈비찜", emoji: "🍖", group: "main", serving: "1접시 250g",
      grams: 250, kcal: 495, sodium: 754, sugar: 4.3,
      note: "식약처 식품영양성분 DB 기준. 밥 대신 채소와 함께 먹고 양념은 조금만 곁들여요." },
    { id: "dwaejigalbijjim", name: "돼지갈비찜", emoji: "🍖", group: "main", serving: "1접시 300g",
      grams: 300, kcal: 480, sodium: 850, sugar: 9.0,
      note: "단맛 양념이 들어 당류가 높은 편이에요. 국물에 밥을 비비지 않기." },
    { id: "japchae", name: "잡채", emoji: "🍜", group: "main", serving: "1접시 200g",
      grams: 200, kcal: 291, sodium: 720, sugar: 1.5,
      note: "식약처 식품영양성분 DB 기준. 당면·간장 양이 많으면 열량·나트륨이 올라가요." },
    { id: "suyuk", name: "수육", emoji: "🥩", group: "main", serving: "1접시 200g",
      grams: 200, kcal: 420, sodium: 220, sugar: 0.5,
      note: "삶아서 기름·나트륨이 적은 편이에요. 찍어 먹는 소금·새우젓은 조금만." },
    { id: "mandu", name: "만두", emoji: "🥟", group: "main", serving: "1인분 150g(3~4개)",
      grams: 150, kcal: 380, sodium: 520, sugar: 1.5,
      note: "찐 만두는 기름이 적어요. 간장 소스는 반만 찍기." },

    /* 전·부침 (6) */
    { id: "dongtaejeon", name: "동태전", emoji: "🐟", group: "jeon", serving: "1인분 6조각 150g",
      grams: 150, kcal: 268, sodium: 702, sugar: 1.0,
      note: "식약처 명절·제사음식 자료집(75g 134kcal·351mg)을 1인분 150g으로 환산. 기름을 뺀 뒤 드세요." },
    { id: "yukjeon", name: "육전", emoji: "🥩", group: "jeon", serving: "1인분 150g",
      grams: 150, kcal: 380, sodium: 600, sugar: 2.0,
      note: "달걀옷을 입혀 부쳐 단백질이 있어요. 키친타월에 올려 기름을 빼면 열량을 줄일 수 있어요." },
    { id: "donggeurangttaeng", name: "동그랑땡", emoji: "🍡", group: "jeon", serving: "1인분 150g(약 10개)",
      grams: 150, kcal: 309, sodium: 553, sugar: 1.0,
      note: "식약처 식품영양성분 DB 기준. 작은 것 5개면 약 155kcal·277mg이에요." },
    { id: "hobakjeon", name: "호박전", emoji: "🎃", group: "jeon", serving: "1인분 150g",
      grams: 150, kcal: 280, sodium: 420, sugar: 2.5,
      note: "밀가루옷을 얇게 입히면 탄수화물을 줄일 수 있어요." },
    { id: "beoseotjeon", name: "버섯전", emoji: "🍄", group: "jeon", serving: "1인분 150g",
      grams: 150, kcal: 250, sodium: 380, sugar: 1.2,
      note: "버섯·두부 위주로 부치면 전 중에서 열량이 낮은 편이에요." },
    { id: "haemuljeon", name: "해물파전", emoji: "🦑", group: "jeon", serving: "1인분 200g",
      grams: 200, kcal: 400, sodium: 900, sugar: 1.5,
      note: "초간장 대신 후추·고춧가루로 간을 줄여 보세요." },

    /* 나물·무침 (4) */
    { id: "spinach", name: "시금치나물", emoji: "🥬", group: "namul", serving: "1작은접시 50g",
      grams: 50, kcal: 40, sodium: 218, sugar: 0.5,
      note: "식약처 명절·제사음식 영양성분 자료집 기준. 기름 대신 참기름 몇 방울로 무치세요." },
    { id: "kongnamul", name: "콩나물무침", emoji: "🫘", group: "namul", serving: "1작은접시 50g",
      grams: 50, kcal: 45, sodium: 200, sugar: 0.8,
      note: "국물 없이 무치면 나트륨이 더 낮아요." },
    { id: "doraji", name: "도라지생채", emoji: "🥕", group: "namul", serving: "1작은접시 50g",
      grams: 50, kcal: 55, sodium: 180, sugar: 4.0,
      note: "생채 양념에 설탕·물엿이 들어가면 당류가 올라가요." },
    { id: "gosari", name: "고사리나물", emoji: "🍂", group: "namul", serving: "1작은접시 50g",
      grams: 50, kcal: 25, sodium: 160, sugar: 0.5,
      note: "불려 데친 뒤 참기름 조금으로 무쳐요." },

    /* 김치 (3) */
    { id: "baechukimchi", name: "배추김치", emoji: "🥬", group: "kimchi", serving: "1/2작은접시 50g",
      grams: 50, kcal: 19, sodium: 312, sugar: 0.5,
      note: "식약처 명절·제사음식 영양성분 자료집 기준. 한 접시면 나트륨 300mg이 넘어요." },
    { id: "dongchimi", name: "동치미", emoji: "🥣", group: "kimchi", serving: "1그릇 100g(건더기 위주)",
      grams: 100, kcal: 15, sodium: 400, sugar: 3.0,
      note: "동치미 국물은 담백해 보여도 나트륨이 있어요. 건더기 위주로." },
    { id: "geotjeori", name: "겉절이", emoji: "🥗", group: "kimchi", serving: "1/2작은접시 50g",
      grams: 50, kcal: 25, sodium: 350, sugar: 2.0,
      note: "갓 버무린 겉절이는 간장 양념이 많아 나트륨이 높아요." },

    /* 후식·한과 (8) */
    { id: "yakgwa", name: "약과", emoji: "🍯", group: "dessert", serving: "1개 30g",
      grams: 30, kcal: 119, sodium: 17, sugar: 5.1,
      note: "식약처 식품영양성분 DB 기준. 한 개면 119kcal·당류 5.1g이에요." },
    { id: "yugwa", name: "유과", emoji: "🍬", group: "dessert", serving: "1봉 30g",
      grams: 30, kcal: 127, sodium: 7, sugar: 7.2,
      note: "식약처 식품영양성분 DB 기준. 당류 7.2g으로 한과 중 당이 많아요." },
    { id: "gangjeong", name: "강정", emoji: "🥜", group: "dessert", serving: "1개 30g",
      grams: 30, kcal: 140, sodium: 15, sugar: 8.0,
      note: "견과와 조청이 들어가 열량·당류가 웃돌아요." },
    { id: "sikhye", name: "식혜", emoji: "🥤", group: "dessert", serving: "1컵 150ml",
      grams: 150, kcal: 130, sodium: 3, sugar: 17.0,
      note: "식약처 식품영양성분 DB 기준. 한 컵에 당류 17g이 들어 있어요." },
    { id: "gotgam", name: "곶감", emoji: "🟠", group: "dessert", serving: "1개 60g",
      grams: 60, kcal: 140, sodium: 5, sugar: 20.0,
      note: "말린 과일이라 당이 진해요. 한 개면 충분히 달아요." },
    { id: "pear", name: "배", emoji: "🍐", group: "dessert", serving: "중 1/2개 225g",
      grams: 225, kcal: 89, sodium: 8, sugar: 17.0,
      note: "식약처 명절·제사음식 영양성분 자료집 기준. 식혜·한과 대신 후식으로 좋아요." },
    { id: "apple", name: "사과", emoji: "🍎", group: "dessert", serving: "중 1/2개 150g",
      grams: 150, kcal: 75, sodium: 2, sugar: 15.0,
      note: "껍질째 먹으면 식이섬유까지 챙길 수 있어요." },
    { id: "bam", name: "밤", emoji: "🌰", group: "dessert", serving: "5알 100g",
      grams: 100, kcal: 160, sodium: 5, sugar: 10.0,
      note: "삶은 밤 기준 어림값. 단맛이 당겨요." }
  ]
};
