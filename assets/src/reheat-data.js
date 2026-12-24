/* =========================================================
   푸드픽 — 전자레인지 · 에어프라이어 재가열 시간 계산기 데이터 (REHEAT_DATA)
   ---------------------------------------------------------
   · foods: 이미 조리한 음식·남은 명절 음식 24종 — 1인분 기준 대략 시간
     (mw700·mw1000: 전자레인지 냉장 기준 초, af: 에어프라이어 온도(°C)·분,
      pan: 팬·냄비 분 — af/pan의 null은 그 기기에 맞지 않는 음식)
   · states: 냉장(기본)·냉동·실온 — 전자레인지는 배수(1·1.5·0.7),
     에어프라이어·팬은 분을 더하거나 뺍니다.
   · 시간은 일반 가정용 기기·1인분 기준 어림값입니다. 음식 양·초기 온도·기기 출력에
     따라 달라지니 속까지 뜨거운지 꼭 확인하세요.
   · 조리 타이머(timer)는 라면·파스타·계란을 새로 익히는 타이머이고,
     이 데이터는 이미 익힌 음식을 데우는 용도입니다.
   ========================================================= */
window.REHEAT_DATA = {
  version: "2026.12.24",
  updated: "2026-12-24",

  defaults: { appliance: "mw700", state: "chilled", group: "all", food: "jeon" },

  /* 전자레인지 상태별 배수 — 냉장 1 · 냉동 1.5 · 실온 0.7 */
  stateFactors: { chilled: 1, frozen: 1.5, room: 0.7 },
  /* 에어프라이어·팬 상태 보정(분) */
  afAdd: { chilled: 0, frozen: 2, room: -1 },
  panAdd: { chilled: 0, frozen: 1, room: -1 },

  appliances: [
    { id: "mw700", label: "전자레인지 700W", emoji: "♨️", short: "700W" },
    { id: "mw1000", label: "전자레인지 1000W", emoji: "♨️", short: "1000W" },
    { id: "airfryer", label: "에어프라이어", emoji: "🍟", short: "에어프라이어" },
    { id: "pan", label: "팬·냄비", emoji: "🍳", short: "팬·냄비" }
  ],

  states: [
    { id: "chilled", label: "냉장", emoji: "🧊" },
    { id: "frozen", label: "냉동", emoji: "❄️" },
    { id: "room", label: "실온", emoji: "🌡️" }
  ],

  groups: [
    { id: "all", label: "전체", emoji: "🍽️" },
    { id: "soup", label: "국·찌개·죽", emoji: "🍲" },
    { id: "main", label: "찜·반찬", emoji: "🍖" },
    { id: "rice", label: "밥·면", emoji: "🍚" },
    { id: "jeon", label: "전·만두", emoji: "🥟" },
    { id: "snack", label: "빵·간식", emoji: "🍞" },
    { id: "fried", label: "고기·튀김", emoji: "🍗" }
  ],

  /* 안전 수칙 */
  notes: [
    "전자레인지에 금속·알루미늄 호일·금박 인쇄 용기는 넣지 마세요.",
    "국물·찌개는 끓어 넘칠 수 있어 넓은 용기에 담고 1분씩 끊어 데우세요.",
    "한 번 데운 음식은 다시 데우지 말고 그날 바로 먹어요.",
    "700W는 용량이 작은 집, 1000W는 일반 가정용(약 1.4배 빠름) 기준이에요.",
    "시간은 1인분 기준 어림값이에요. 음식 양·초기 온도·기기에 따라 달라지니 속까지 뜨거운지 확인하세요."
  ],

  foods: [
    /* 국·찌개·죽 (4) */
    { id: "tteokguk", name: "떡국", emoji: "🍲", group: "soup", serving: "1그릇 500g",
      mw700: 180, mw1000: 130, af: null, pan: 3,
      tip: "국물은 끓어 넘치기 쉬워 1분씩 끊어 데우세요. 냄비에 데우면 떡이 더 부드러워요." },
    { id: "kimchijjigae", name: "김치찌개", emoji: "🍲", group: "soup", serving: "1그릇 400g",
      mw700: 150, mw1000: 110, af: null, pan: 3,
      tip: "국물이 많은 찌개는 냄비에 데우면 더 깊은 맛이 나요. 전자레인지는 1분씩 끊어 데우세요." },
    { id: "gyeranjjim", name: "계란찜", emoji: "🥚", group: "soup", serving: "1그릇 200g",
      mw700: 90, mw1000: 65, af: null, pan: 2,
      tip: "부풀어 오르지 않게 약불에서 천천히 데우세요." },
    { id: "juk", name: "죽", emoji: "🥣", group: "soup", serving: "1그릇 300g",
      mw700: 90, mw1000: 65, af: null, pan: 2,
      tip: "전자레인지 1분 데운 뒤 한 번 저으면 고르게 데워져요." },

    /* 찜·반찬 (5) */
    { id: "galbijjim", name: "갈비찜", emoji: "🍖", group: "main", serving: "1접시 250g",
      mw700: 150, mw1000: 110, af: { temp: 160, min: 8 }, pan: 5,
      tip: "고기는 속까지 뜨겁게(75℃ 이상). 국물이 있으면 냄비가 더 맛있어요." },
    { id: "japchae", name: "잡채", emoji: "🍜", group: "main", serving: "1접시 200g",
      mw700: 90, mw1000: 65, af: { temp: 160, min: 5 }, pan: 3,
      tip: "당면이 들러붙지 않게 30초마다 한 번 섞어 주세요." },
    { id: "namul", name: "나물", emoji: "🥬", group: "main", serving: "1접시 100g",
      mw700: 40, mw1000: 30, af: null, pan: 2,
      tip: "참기름은 데운 뒤에 몇 방울만 넣으면 향이 살아요." },
    { id: "saengseongui", name: "생선구이", emoji: "🐟", group: "main", serving: "1인분 150g",
      mw700: 60, mw1000: 45, af: { temp: 180, min: 4 }, pan: 3,
      tip: "생선은 전자레인지보다 에어프라이어·팬이 비린내가 적어요." },
    { id: "chickenbreast", name: "닭가슴살", emoji: "🍗", group: "main", serving: "1인분 150g",
      mw700: 60, mw1000: 45, af: { temp: 180, min: 5 }, pan: 3,
      tip: "전자레인지 1분 이상 돌리면 퍽퍽해져요. 에어프라이어·팬이 촉촉해요." },

    /* 밥·면 (5) */
    { id: "rice", name: "흰밥", emoji: "🍚", group: "rice", serving: "1공기 210g",
      mw700: 90, mw1000: 60, af: null, pan: 3,
      tip: "밥은 전자레인지 1분이면 충분해요. 남은 밥은 팬·에어프라이어로 볶음밥." },
    { id: "curry", name: "카레", emoji: "🍛", group: "rice", serving: "1그릇 300g",
      mw700: 120, mw1000: 90, af: null, pan: 3,
      tip: "1분 데운 뒤 한 번 저으면 골고루 데워져요." },
    { id: "pasta", name: "파스타", emoji: "🍝", group: "rice", serving: "1접시 250g",
      mw700: 90, mw1000: 65, af: null, pan: 3,
      tip: "면이 불지 않게 30초씩 끊어 데우고 소스를 섞어요." },
    { id: "friedrice", name: "볶음밥", emoji: "🍚", group: "rice", serving: "1공기 250g",
      mw700: 90, mw1000: 65, af: { temp: 180, min: 4 }, pan: 3,
      tip: "에어프라이어로 데우면 밥알이 살아나요." },
    { id: "dosirak", name: "도시락", emoji: "🍱", group: "rice", serving: "1개 300g",
      mw700: 120, mw1000: 90, af: null, pan: null,
      tip: "뚜껑을 덮은 채 1분 데운 뒤, 반찬을 따로 돌리면 더 고르게 데워져요." },

    /* 전·만두 (2) */
    { id: "jeon", name: "전·부침개", emoji: "🍳", group: "jeon", serving: "1인분(전 3~4조각)",
      mw700: 40, mw1000: 30, af: { temp: 180, min: 4 }, pan: 2,
      tip: "바삭하게 먹으려면 에어프라이어·팬. 전자레인지는 30초씩 끊어 데우세요." },
    { id: "mandu", name: "만두", emoji: "🥟", group: "jeon", serving: "1인분 5개",
      mw700: 60, mw1000: 45, af: { temp: 180, min: 5 }, pan: 4,
      tip: "찐 만두는 전자레인지, 군만두는 에어프라이어·팬. 냉동 만두는 시간을 늘려요." },

    /* 빵·간식 (3) */
    { id: "tteok", name: "떡", emoji: "🍡", group: "snack", serving: "2~3개 100g",
      mw700: 20, mw1000: 15, af: { temp: 180, min: 2 }, pan: 2,
      tip: "전자레인지 20초면 부드러워져요. 오래 돌리면 딱딱해져요." },
    { id: "bungeoppang", name: "붕어빵", emoji: "🐟", group: "snack", serving: "2개 100g",
      mw700: 40, mw1000: 30, af: { temp: 180, min: 3 }, pan: 2,
      tip: "전자레인지는 20~30초. 에어프라이어로 데우면 겉이 바삭해요." },
    { id: "bread", name: "식빵", emoji: "🍞", group: "snack", serving: "2장 100g",
      mw700: 20, mw1000: 15, af: { temp: 180, min: 2 }, pan: 2,
      tip: "전자레인지 20초면 부드러워지고, 에어프라이어는 바삭한 토스트가 돼요." },

    /* 고기·튀김 (5) */
    { id: "chicken", name: "치킨", emoji: "🍗", group: "fried", serving: "1~2조각 200g",
      mw700: 90, mw1000: 60, af: { temp: 180, min: 6 }, pan: 4,
      tip: "전자레인지는 눅눅해져요. 에어프라이어·팬이 바삭함을 살려요." },
    { id: "pizza", name: "피자", emoji: "🍕", group: "fried", serving: "2조각 200g",
      mw700: 60, mw1000: 45, af: { temp: 180, min: 4 }, pan: 3,
      tip: "에어프라이어로 데우면 도우가 바삭해요." },
    { id: "fries", name: "감자튀김", emoji: "🍟", group: "fried", serving: "1인분 150g",
      mw700: 50, mw1000: 40, af: { temp: 190, min: 4 }, pan: 3,
      tip: "에어프라이어 190℃가 바삭해요." },
    { id: "burger", name: "햄버거", emoji: "🍔", group: "fried", serving: "1개 200g",
      mw700: 50, mw1000: 35, af: { temp: 170, min: 3 }, pan: 3,
      tip: "빵·패티를 따로 데우면 눅눅해지지 않아요." },
    { id: "sausage", name: "소시지", emoji: "🌭", group: "fried", serving: "2개 100g",
      mw700: 30, mw1000: 20, af: { temp: 180, min: 3 }, pan: 4,
      tip: "팬에 기름 없이 약불로 굴려 주세요." }
  ]
};
