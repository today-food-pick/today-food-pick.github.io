/* =========================================================
   푸드픽 — 한식 양념 비율·만능장 인원별 계량 계산기 데이터 (SEASONING_DATA)
   ---------------------------------------------------------
   · 한식 대표 요리 18종 × 인원 1~10명 × 간 맞춤 3단계(덜 짜게·기본·칼칼하게)
     × 단위(큰술 15ml / ml·g)로 양념 비율과 계량을 계산합니다.
   · amount 는 basePeople 인분 기준이고, unit 은
     "spoon"(큰술 = 15ml) · "ml" · "g" · "piece"(개) 중 하나입니다.
   · key 는 간 맞춤(덜 짜게·칼칼하게) 때 곱하는 배율 묶음:
     soy(간장·국간장) · salt(소금) · doenjang(된장) · gochujang(고추장) ·
     gochugaru(고춧가루) · chili(청양고추) · sugar(설탕, 배율 없음).
   · 양은 일반 가정 조리 기준의 어림 비율입니다. 가격·브랜드는 넣지 않습니다.
   ========================================================= */
window.SEASONING_DATA = {
  version: "2026.12.27",
  updated: "2026-12-27",
  spoonMl: 15,

  defaults: { dish: "jeyuk", people: 2, unit: "spoon", taste: "basic", check: {} },

  /* 간 맞춤 3단계 — mult 에 없는 key 는 1배 그대로 */
  tastes: [
    { id: "mild", label: "덜 짜게", short: "덜 짜게", emoji: "🧂",
      desc: "간장 80% · 된장·고추장 85% · 고춧가루 80%로 줄인 간",
      mult: { soy: 0.8, salt: 0.8, doenjang: 0.85, gochujang: 0.85, gochugaru: 0.8, chili: 0.8 },
      tip: "간은 80%만 넣고 국물·재료가 익은 뒤 맛을 봐서 부족한 간만 간장·소금으로 채우면 실패가 적어요." },
    { id: "basic", label: "기본", short: "기본", emoji: "👌",
      desc: "흔히 쓰는 기본 비율 그대로",
      mult: {},
      tip: "레시피의 기본 비율이에요. 마지막에 간을 봐서 간장·소금으로 입맛에 맞게 맞춰요." },
    { id: "spicy", label: "칼칼하게", short: "칼칼하게", emoji: "🌶️",
      desc: "고춧가루 1.5배 · 고추장 1.3배 · 청양고추 1.5배로 매콤하게",
      mult: { gochugaru: 1.5, gochujang: 1.3, chili: 1.5 },
      tip: "매운맛은 고춧가루·고추장으로 올렸어요. 더 맵게 원하면 고춧가루나 청양고추를 0.5큰술(1개)만큼 더해요." }
  ],

  /* 요리 갈래(쿠팡 추천 묶음) — family 값과 같습니다 */
  families: [
    { id: "stirfry", label: "볶음·구이" },
    { id: "jorim", label: "조림" },
    { id: "stew", label: "찜·국·찌개" },
    { id: "sauce", label: "분식·양념장·밥" },
    { id: "side", label: "밑반찬·반찬" }
  ],

  /* 한식 대표 요리 18종 (모두 basePeople 인분 기준) */
  dishes: [
    { id: "jeyuk", name: "제육볶음", emoji: "🥘", family: "stirfry", kind: "볶음", time: 20, level: "쉬움", basePeople: 2,
      desc: "매콤달콤 고추장 양념 제육볶음",
      ratio: ["soy", "gochugaru", "gochujang", "sugar"],
      ingredients: [
        { id: "pork", name: "돼지고기 앞다리살", amount: 400, unit: "g", group: "main" },
        { id: "onion", name: "양파", amount: 100, unit: "g", group: "veg" },
        { id: "greenonion", name: "대파", amount: 50, unit: "g", group: "veg" },
        { id: "gochujang", name: "고추장", amount: 1, unit: "spoon", group: "sauce", key: "gochujang" },
        { id: "gochugaru", name: "고춧가루", amount: 2, unit: "spoon", group: "sauce", key: "gochugaru" },
        { id: "soy", name: "간장", amount: 2, unit: "spoon", group: "sauce", key: "soy" },
        { id: "sugar", name: "설탕", amount: 1.5, unit: "spoon", group: "sauce", key: "sugar" },
        { id: "mirim", name: "맛술", amount: 2, unit: "spoon", group: "sauce" },
        { id: "garlic", name: "다진 마늘", amount: 1, unit: "spoon", group: "sauce" },
        { id: "sesame", name: "참기름", amount: 1, unit: "spoon", group: "sauce" }
      ],
      steps: [
        "간장 1큰술·맛술 1큰술로 고기를 먼저 10분쯤 밑간해요.",
        "팬에 기름을 두르고 고기를 중불에서 3~4분 볶다가 고추장·고춧가루·설탕·남은 간장·마늘을 넣어 2분 더 볶아요.",
        "양파·대파를 넣고 센 불에서 2분 볶은 뒤 불을 끄고 참기름을 둘러요."
      ],
      tip: "고추장·고춧가루는 고기가 반쯤 익은 뒤에 넣어야 타지 않아요. 앞다리살·목살이 부드러워요." },

    { id: "bulgogi", name: "소불고기", emoji: "🥩", family: "stirfry", kind: "볶음", time: 25, level: "쉬움", basePeople: 2,
      desc: "간장·배즙 양념에 재워 부드러운 소불고기",
      ratio: ["soy", "sugar", "pear", "mirim"],
      ingredients: [
        { id: "beef", name: "소고기 불고기용", amount: 400, unit: "g", group: "main" },
        { id: "onion", name: "양파", amount: 100, unit: "g", group: "veg" },
        { id: "greenonion", name: "대파", amount: 25, unit: "g", group: "veg" },
        { id: "soy", name: "간장", amount: 3, unit: "spoon", group: "sauce", key: "soy" },
        { id: "sugar", name: "설탕", amount: 1.5, unit: "spoon", group: "sauce", key: "sugar" },
        { id: "pear", name: "배즙(또는 간 배)", amount: 3, unit: "spoon", group: "sauce" },
        { id: "mirim", name: "맛술", amount: 2, unit: "spoon", group: "sauce" },
        { id: "sesame", name: "참기름", amount: 1, unit: "spoon", group: "sauce" },
        { id: "garlic", name: "다진 마늘", amount: 1, unit: "spoon", group: "sauce" },
        { id: "water", name: "물", amount: 45, unit: "ml", group: "liquid" }
      ],
      steps: [
        "간장·설탕·배즙·맛술·참기름·마늘을 먼저 섞어 설탕을 녹여요.",
        "고기를 양념에 넣고 30분 이상(가능하면 1시간) 재워요.",
        "센 불에 양파·대파와 함께 2~3분만 빠르게 볶아요."
      ],
      tip: "오래 볶으면 질겨져요. 센 불에서 재료가 겉만 익을 때 바로 불을 꺼요." },

    { id: "tteokbokki", name: "떡볶이", emoji: "🍢", family: "sauce", kind: "분식", time: 20, level: "쉬움", basePeople: 2,
      desc: "고추장·고춧가루·설탕 비율의 기본 떡볶이",
      ratio: ["gochujang", "gochugaru", "sugar", "soy"],
      ingredients: [
        { id: "tteok", name: "밀떡(떡볶이용)", amount: 300, unit: "g", group: "main" },
        { id: "eomuk", name: "사각어묵", amount: 100, unit: "g", group: "main" },
        { id: "cabbage", name: "양배추", amount: 70, unit: "g", group: "veg" },
        { id: "greenonion", name: "대파", amount: 25, unit: "g", group: "veg" },
        { id: "gochujang", name: "고추장", amount: 1.5, unit: "spoon", group: "sauce", key: "gochujang" },
        { id: "gochugaru", name: "고춧가루", amount: 1.5, unit: "spoon", group: "sauce", key: "gochugaru" },
        { id: "sugar", name: "설탕", amount: 2, unit: "spoon", group: "sauce", key: "sugar" },
        { id: "mulyeot", name: "물엿", amount: 1, unit: "spoon", group: "sauce" },
        { id: "soy", name: "간장", amount: 0.5, unit: "spoon", group: "sauce", key: "soy" },
        { id: "garlic", name: "다진 마늘", amount: 0.5, unit: "spoon", group: "sauce" },
        { id: "water", name: "물(또는 멸치 육수)", amount: 500, unit: "ml", group: "liquid" }
      ],
      steps: [
        "고추장·고춧가루·설탕·물엿·간장·마늘을 물 500ml에 먼저 풀어요.",
        "떡과 어묵을 넣고 중불에서 8~10분, 떡이 말랑해질 때까지 저어 가며 끓여요.",
        "양배추·대파를 넣고 국물이 걸쭉해질 때까지 2~3분 더 졸여요."
      ],
      tip: "설탕·물엿이 많아 금방 탈 수 있어요. 국물이 졸면 불을 줄이고 자주 저어 주세요." },

    { id: "japchae", name: "잡채", emoji: "🍜", family: "stirfry", kind: "볶음", time: 35, level: "보통", basePeople: 2,
      desc: "간장·설탕·참기름 비율의 잡채 양념장",
      ratio: ["soy", "sugar", "sesame"],
      ingredients: [
        { id: "dangmyeon", name: "당면", amount: 100, unit: "g", group: "main" },
        { id: "beef", name: "소고기(채썬 것)", amount: 100, unit: "g", group: "main" },
        { id: "spinach", name: "시금치", amount: 60, unit: "g", group: "veg" },
        { id: "carrot", name: "당근", amount: 40, unit: "g", group: "veg" },
        { id: "onion", name: "양파", amount: 50, unit: "g", group: "veg" },
        { id: "mushroom", name: "목이버섯", amount: 10, unit: "g", group: "veg" },
        { id: "soy", name: "간장", amount: 3, unit: "spoon", group: "sauce", key: "soy" },
        { id: "sugar", name: "설탕", amount: 1.5, unit: "spoon", group: "sauce", key: "sugar" },
        { id: "sesame", name: "참기름", amount: 1.5, unit: "spoon", group: "sauce" },
        { id: "garlic", name: "다진 마늘", amount: 0.5, unit: "spoon", group: "sauce" },
        { id: "sesameSalt", name: "깨소금", amount: 0.5, unit: "spoon", group: "sauce" },
        { id: "water", name: "물", amount: 30, unit: "ml", group: "liquid" }
      ],
      steps: [
        "당면은 미지근한 물에 30분 불려 끓는 물에 5분 삶고 찬물에 헹궈요.",
        "간장·설탕·참기름·마늘·물을 섞어 당면 양념장을 만들어요.",
        "소고기와 채소를 각각 볶은 뒤 당면·양념장·깨소금을 넣고 센 불에서 2~3분 버무려요."
      ],
      tip: "당면에 먼저 양념을 입힌 뒤 채소를 합치면 색이 고루 들어요. 참기름은 불을 끄고 마지막에 둘러요." },

    { id: "dakbokkeum", name: "닭볶음탕", emoji: "🍗", family: "stew", kind: "탕·조림", time: 40, level: "보통", basePeople: 2,
      desc: "고추장·고춧가루·간장으로 얼큰하게 졸이는 닭볶음탕",
      ratio: ["soy", "gochugaru", "gochujang", "sugar"],
      ingredients: [
        { id: "chicken", name: "닭(닭볶음탕용)", amount: 700, unit: "g", group: "main" },
        { id: "potato", name: "감자", amount: 150, unit: "g", group: "veg" },
        { id: "carrot", name: "당근", amount: 60, unit: "g", group: "veg" },
        { id: "onion", name: "양파", amount: 100, unit: "g", group: "veg" },
        { id: "greenonion", name: "대파", amount: 50, unit: "g", group: "veg" },
        { id: "gochujang", name: "고추장", amount: 1.5, unit: "spoon", group: "sauce", key: "gochujang" },
        { id: "gochugaru", name: "고춧가루", amount: 2, unit: "spoon", group: "sauce", key: "gochugaru" },
        { id: "soy", name: "간장", amount: 2, unit: "spoon", group: "sauce", key: "soy" },
        { id: "sugar", name: "설탕", amount: 1, unit: "spoon", group: "sauce", key: "sugar" },
        { id: "mulyeot", name: "물엿", amount: 1, unit: "spoon", group: "sauce" },
        { id: "mirim", name: "맛술", amount: 1, unit: "spoon", group: "sauce" },
        { id: "garlic", name: "다진 마늘", amount: 1, unit: "spoon", group: "sauce" },
        { id: "water", name: "물", amount: 500, unit: "ml", group: "liquid" }
      ],
      steps: [
        "닭은 찬물에 10분 담가 핏물을 빼고, 끓는 물에 2분 데쳐 기름을 걷어요.",
        "냄비에 닭·물·양념을 넣고 센 불에서 끓어오르면 중불로 줄여 15분 끓여요.",
        "감자·당근·양파를 넣고 10분, 대파를 넣고 국물이 걸쭉해질 때까지 5분 더 졸여요."
      ],
      tip: "데쳐 낸 닭을 쓰면 국물이 맑고 잡내가 줄어요. 감자는 너무 일찍 넣으면 부서져요." },

    { id: "ojingeo", name: "오징어볶음", emoji: "🦑", family: "stirfry", kind: "볶음", time: 20, level: "쉬움", basePeople: 2,
      desc: "매콤한 고추장·고춧가루 양념 오징어볶음",
      ratio: ["soy", "gochugaru", "gochujang", "sugar"],
      ingredients: [
        { id: "squid", name: "오징어", amount: 250, unit: "g", group: "main" },
        { id: "onion", name: "양파", amount: 100, unit: "g", group: "veg" },
        { id: "carrot", name: "당근", amount: 40, unit: "g", group: "veg" },
        { id: "greenonion", name: "대파", amount: 25, unit: "g", group: "veg" },
        { id: "chili", name: "청양고추", amount: 1, unit: "piece", group: "veg", key: "chili" },
        { id: "gochujang", name: "고추장", amount: 1, unit: "spoon", group: "sauce", key: "gochujang" },
        { id: "gochugaru", name: "고춧가루", amount: 2, unit: "spoon", group: "sauce", key: "gochugaru" },
        { id: "soy", name: "간장", amount: 1.5, unit: "spoon", group: "sauce", key: "soy" },
        { id: "sugar", name: "설탕", amount: 1, unit: "spoon", group: "sauce", key: "sugar" },
        { id: "mirim", name: "맛술", amount: 1, unit: "spoon", group: "sauce" },
        { id: "garlic", name: "다진 마늘", amount: 1, unit: "spoon", group: "sauce" },
        { id: "sesame", name: "참기름", amount: 0.5, unit: "spoon", group: "sauce" }
      ],
      steps: [
        "오징어는 손질해 한입 크기로 썰고, 양념을 모두 섞어 두어요.",
        "센 불에 기름을 두르고 오징어를 1분만 볶아요.",
        "양념·양파·당근·청양고추를 넣고 2~3분 볶은 뒤 대파와 참기름으로 마무리해요."
      ],
      tip: "오징어는 오래 볶으면 질겨져요. 양념을 넣은 뒤에는 센 불에서 짧게 끝내요." },

    { id: "gyeranmari", name: "계란말이", emoji: "🍳", family: "side", kind: "반찬", time: 15, level: "쉬움", basePeople: 2,
      desc: "간장·맛술·설탕으로 간을 맞춘 촉촉한 계란말이",
      ratio: ["soy", "sugar", "mirim"],
      ingredients: [
        { id: "egg", name: "달걀", amount: 4, unit: "piece", group: "main" },
        { id: "carrot", name: "당근", amount: 30, unit: "g", group: "veg" },
        { id: "greenonion", name: "대파", amount: 25, unit: "g", group: "veg" },
        { id: "onion", name: "양파", amount: 30, unit: "g", group: "veg" },
        { id: "soy", name: "간장", amount: 0.5, unit: "spoon", group: "sauce", key: "soy" },
        { id: "sugar", name: "설탕", amount: 0.5, unit: "spoon", group: "sauce", key: "sugar" },
        { id: "mirim", name: "맛술", amount: 1, unit: "spoon", group: "sauce" },
        { id: "salt", name: "소금", amount: 0.2, unit: "spoon", group: "sauce", key: "salt" }
      ],
      steps: [
        "달걀을 곱게 풀고 간장·설탕·맛술·소금을 넣어 고루 섞어요.",
        "채소를 잘게 다져 달걀물에 섞어요.",
        "약불로 달군 팬에 달걀물을 얇게 부어 반쯤 익으면 말아 주기를 3~4번 반복해요."
      ],
      tip: "불이 세면 부풀고 갈색이 돼요. 약불에서 얇게 부쳐 겹겹이 말아야 촉촉해요." },

    { id: "bibimjang", name: "비빔장", emoji: "🥣", family: "sauce", kind: "양념장", time: 10, level: "쉬움", basePeople: 2,
      desc: "고추장·된장·식초·참기름의 비빔밥 양념장",
      ratio: ["gochujang", "gochugaru", "sugar", "sesame", "vinegar"],
      ingredients: [
        { id: "rice", name: "밥", amount: 420, unit: "g", group: "main" },
        { id: "gochujang", name: "고추장", amount: 2, unit: "spoon", group: "sauce", key: "gochujang" },
        { id: "doenjang", name: "된장", amount: 0.5, unit: "spoon", group: "sauce", key: "doenjang" },
        { id: "gochugaru", name: "고춧가루", amount: 1, unit: "spoon", group: "sauce", key: "gochugaru" },
        { id: "sugar", name: "설탕", amount: 1, unit: "spoon", group: "sauce", key: "sugar" },
        { id: "mulyeot", name: "물엿", amount: 1, unit: "spoon", group: "sauce" },
        { id: "soy", name: "간장", amount: 0.5, unit: "spoon", group: "sauce", key: "soy" },
        { id: "sesame", name: "참기름", amount: 1, unit: "spoon", group: "sauce" },
        { id: "vinegar", name: "식초", amount: 1, unit: "spoon", group: "sauce" },
        { id: "garlic", name: "다진 마늘", amount: 0.5, unit: "spoon", group: "sauce" },
        { id: "sesameSalt", name: "깨소금", amount: 0.5, unit: "spoon", group: "sauce" }
      ],
      steps: [
        "고추장·된장에 간장·물엿·설탕을 넣어 먼저 풀어요.",
        "고춧가루·식초·마늘·참기름·깨소금을 넣고 고루 섞어요.",
        "밥에 채소와 함께 나눠 비벼요."
      ],
      tip: "된장을 조금 넣으면 감칠맛이 살고 덜 맵게 느껴져요. 식초는 먹기 직전에 넣어야 향이 남아요." },

    { id: "ganjang-gyran-bap", name: "간장계란밥", emoji: "🍚", family: "sauce", kind: "간단밥", time: 10, level: "쉬움", basePeople: 1,
      desc: "간장·참기름·설탕 비율의 1인 간장계란밥",
      ratio: ["soy", "sesame", "sugar"],
      ingredients: [
        { id: "rice", name: "따뜻한 밥", amount: 210, unit: "g", group: "main" },
        { id: "egg", name: "달걀", amount: 1, unit: "piece", group: "main" },
        { id: "soy", name: "간장", amount: 1, unit: "spoon", group: "sauce", key: "soy" },
        { id: "sesame", name: "참기름", amount: 1, unit: "spoon", group: "sauce" },
        { id: "sugar", name: "설탕", amount: 0.5, unit: "spoon", group: "sauce", key: "sugar" },
        { id: "sesameSalt", name: "깨소금", amount: 0.5, unit: "spoon", group: "sauce" }
      ],
      steps: [
        "간장·참기름·설탕을 섞어 양념장을 만들어요.",
        "밥에 달걀을 올리고 노른자를 살짝 터뜨려요.",
        "양념장을 두르고 깨소금을 뿌린 뒤 비벼 먹어요."
      ],
      tip: "간장은 1큰술이라 짜지 않게 느껴져요. 버터를 5g 얹으면 더 고소해요." },

    { id: "eomuk", name: "어묵볶음", emoji: "🍥", family: "side", kind: "반찬", time: 15, level: "쉬움", basePeople: 2,
      desc: "간장·설탕·물엿의 밑반찬 어묵볶음",
      ratio: ["soy", "sugar", "mulyeot", "gochugaru"],
      ingredients: [
        { id: "eomuk", name: "사각어묵", amount: 200, unit: "g", group: "main" },
        { id: "greenonion", name: "대파", amount: 25, unit: "g", group: "veg" },
        { id: "soy", name: "간장", amount: 2, unit: "spoon", group: "sauce", key: "soy" },
        { id: "mirim", name: "맛술", amount: 1, unit: "spoon", group: "sauce" },
        { id: "sugar", name: "설탕", amount: 1, unit: "spoon", group: "sauce", key: "sugar" },
        { id: "mulyeot", name: "물엿", amount: 1, unit: "spoon", group: "sauce" },
        { id: "gochugaru", name: "고춧가루", amount: 0.5, unit: "spoon", group: "sauce", key: "gochugaru" },
        { id: "sesame", name: "참기름", amount: 1, unit: "spoon", group: "sauce" },
        { id: "garlic", name: "다진 마늘", amount: 0.5, unit: "spoon", group: "sauce" },
        { id: "water", name: "물", amount: 45, unit: "ml", group: "liquid" }
      ],
      steps: [
        "어묵은 끓는 물에 30초 데쳐 기름을 빼고 한입 크기로 썰어요.",
        "팬에 간장·맛술·설탕·물엿·물·마늘을 넣고 끓어오르면 어묵을 넣어요.",
        "중불에서 국물이 거의 졸 때까지 3~4분 볶고 대파·고춧가루·참기름을 넣어 마무리해요."
      ],
      tip: "데쳐서 기름을 빼면 양념이 더 잘 배요. 물엿은 마지막에 조금 더 넣으면 윤기가 나요." },

    { id: "dubu-jorim", name: "두부조림", emoji: "🧈", family: "jorim", kind: "조림", time: 20, level: "쉬움", basePeople: 2,
      desc: "간장·고춧가루·물엿의 양념 두부조림",
      ratio: ["soy", "gochugaru", "sugar", "mulyeot"],
      ingredients: [
        { id: "tofu", name: "두부", amount: 300, unit: "g", group: "main" },
        { id: "onion", name: "양파", amount: 30, unit: "g", group: "veg" },
        { id: "greenonion", name: "대파", amount: 25, unit: "g", group: "veg" },
        { id: "chili", name: "청양고추", amount: 1, unit: "piece", group: "veg", key: "chili" },
        { id: "soy", name: "간장", amount: 2.5, unit: "spoon", group: "sauce", key: "soy" },
        { id: "gochugaru", name: "고춧가루", amount: 1, unit: "spoon", group: "sauce", key: "gochugaru" },
        { id: "sugar", name: "설탕", amount: 0.5, unit: "spoon", group: "sauce", key: "sugar" },
        { id: "mirim", name: "맛술", amount: 1, unit: "spoon", group: "sauce" },
        { id: "mulyeot", name: "물엿", amount: 0.5, unit: "spoon", group: "sauce" },
        { id: "garlic", name: "다진 마늘", amount: 0.5, unit: "spoon", group: "sauce" },
        { id: "sesame", name: "참기름", amount: 1, unit: "spoon", group: "sauce" },
        { id: "water", name: "물", amount: 100, unit: "ml", group: "liquid" }
      ],
      steps: [
        "두부는 1cm 두께로 썰어 소금을 아주 살짝 뿌리고 키친타월로 물기를 빼요.",
        "간장·고춧가루·설탕·맛술·물엿·마늘·물을 섞어 양념장을 만들어요.",
        "팬에 두부를 노릇하게 굽고 양념장을 부어 3~4분 조린 뒤 양파·청양고추·대파를 올려 1~2분 더 익혀요."
      ],
      tip: "두부를 굽기 전에 물기를 꼭 빼야 양념이 배고 부서지지 않아요. 뒤집을 때는 숟가락으로 받쳐요." },

    { id: "myeolchi", name: "멸치볶음", emoji: "🐟", family: "side", kind: "반찬", time: 15, level: "쉬움", basePeople: 2,
      desc: "간장·물엿·설탕의 달콤짭짤 멸치볶음",
      ratio: ["soy", "mulyeot", "sugar"],
      ingredients: [
        { id: "anchovy", name: "마른멸치(중멸치)", amount: 50, unit: "g", group: "main" },
        { id: "nut", name: "견과류(호두·아몬드)", amount: 20, unit: "g", group: "main" },
        { id: "soy", name: "간장", amount: 1, unit: "spoon", group: "sauce", key: "soy" },
        { id: "mulyeot", name: "물엿", amount: 1.5, unit: "spoon", group: "sauce" },
        { id: "sugar", name: "설탕", amount: 1, unit: "spoon", group: "sauce", key: "sugar" },
        { id: "mirim", name: "맛술", amount: 0.5, unit: "spoon", group: "sauce" },
        { id: "sesame", name: "참기름", amount: 0.5, unit: "spoon", group: "sauce" },
        { id: "garlic", name: "다진 마늘", amount: 0.3, unit: "spoon", group: "sauce" },
        { id: "sesameSalt", name: "통깨", amount: 0.5, unit: "spoon", group: "sauce" }
      ],
      steps: [
        "마른 팬에 멸치를 넣고 2분 볶아 비린내를 날려요.",
        "간장·물엿·설탕·맛술·마늘을 넣고 중불에서 2~3분 볶아요.",
        "견과류를 넣고 1분 더 볶은 뒤 불을 끄고 참기름·통깨를 뿌려요."
      ],
      tip: "멸치는 오래 볶으면 쓰고 질겨져요. 양념이 멸치에 고루 입으면 바로 불을 꺼요." },

    { id: "gamja-jorim", name: "감자조림", emoji: "🥔", family: "jorim", kind: "조림", time: 25, level: "쉬움", basePeople: 2,
      desc: "간장·물엿·설탕의 밥도둑 감자조림",
      ratio: ["soy", "mulyeot", "sugar"],
      ingredients: [
        { id: "potato", name: "감자(중간 크기)", amount: 300, unit: "g", group: "main" },
        { id: "greenonion", name: "대파", amount: 20, unit: "g", group: "veg" },
        { id: "soy", name: "간장", amount: 2.5, unit: "spoon", group: "sauce", key: "soy" },
        { id: "mulyeot", name: "물엿", amount: 1.5, unit: "spoon", group: "sauce" },
        { id: "sugar", name: "설탕", amount: 1, unit: "spoon", group: "sauce", key: "sugar" },
        { id: "mirim", name: "맛술", amount: 1, unit: "spoon", group: "sauce" },
        { id: "garlic", name: "다진 마늘", amount: 0.5, unit: "spoon", group: "sauce" },
        { id: "sesame", name: "참기름", amount: 0.5, unit: "spoon", group: "sauce" },
        { id: "sesameSalt", name: "통깨", amount: 0.5, unit: "spoon", group: "sauce" },
        { id: "water", name: "물", amount: 200, unit: "ml", group: "liquid" }
      ],
      steps: [
        "감자는 한입 크기로 썰어 찬물에 5분 담가 전분을 빼요.",
        "팬에 감자·간장·물엿·설탕·맛술·마늘·물을 넣고 중불에서 12분 조려요.",
        "국물이 거의 졸면 대파·참기름·통깨를 넣고 1분 더 볶아요."
      ],
      tip: "감자를 너무 작게 썰면 부서져요. 간장은 감자에 붉은기가 돌 정도로만 넣어요." },

    { id: "godeungeo-jorim", name: "고등어무조림", emoji: "🐠", family: "jorim", kind: "조림", time: 30, level: "보통", basePeople: 2,
      desc: "간장·고춧가루·맛술의 고등어무조림",
      ratio: ["soy", "gochugaru", "sugar", "mirim"],
      ingredients: [
        { id: "mackerel", name: "고등어(손질)", amount: 400, unit: "g", group: "main" },
        { id: "radish", name: "무", amount: 200, unit: "g", group: "veg" },
        { id: "greenonion", name: "대파", amount: 25, unit: "g", group: "veg" },
        { id: "onion", name: "양파", amount: 50, unit: "g", group: "veg" },
        { id: "chili", name: "청양고추", amount: 1, unit: "piece", group: "veg", key: "chili" },
        { id: "soy", name: "간장", amount: 3, unit: "spoon", group: "sauce", key: "soy" },
        { id: "gochugaru", name: "고춧가루", amount: 2, unit: "spoon", group: "sauce", key: "gochugaru" },
        { id: "gochujang", name: "고추장", amount: 0.5, unit: "spoon", group: "sauce", key: "gochujang" },
        { id: "sugar", name: "설탕", amount: 1.5, unit: "spoon", group: "sauce", key: "sugar" },
        { id: "mirim", name: "맛술", amount: 2, unit: "spoon", group: "sauce" },
        { id: "garlic", name: "다진 마늘", amount: 1, unit: "spoon", group: "sauce" },
        { id: "ginger", name: "다진 생강", amount: 0.3, unit: "spoon", group: "sauce" },
        { id: "mulyeot", name: "물엿", amount: 0.5, unit: "spoon", group: "sauce" },
        { id: "water", name: "물", amount: 300, unit: "ml", group: "liquid" }
      ],
      steps: [
        "무는 1cm 두께로 썰고 고등어는 키친타월로 물기를 닦아요.",
        "냄비에 무를 깔고 고등어를 올린 뒤 양념을 섞어 붓고 물 300ml를 부어요.",
        "중불에서 10분 끓인 뒤 양파·대파·청양고추를 올리고 국물이 자작해질 때까지 8~10분 더 조려요."
      ],
      tip: "양념을 고등어 위에 고루 끼얹으면 비린내가 줄어요. 국물을 너무 졸이면 짜져요." },

    { id: "kimchi-bokkeumbap", name: "김치볶음밥", emoji: "🍛", family: "stirfry", kind: "볶음밥", time: 15, level: "쉬움", basePeople: 2,
      desc: "고추장·고춧가루·간장으로 감칠맛 나는 김치볶음밥",
      ratio: ["soy", "gochugaru", "gochujang", "sugar"],
      ingredients: [
        { id: "rice", name: "밥", amount: 420, unit: "g", group: "main" },
        { id: "kimchi", name: "잘 익은 김치", amount: 150, unit: "g", group: "main" },
        { id: "spam", name: "스팸·햄", amount: 50, unit: "g", group: "main" },
        { id: "greenonion", name: "대파", amount: 25, unit: "g", group: "veg" },
        { id: "onion", name: "양파", amount: 30, unit: "g", group: "veg" },
        { id: "gochujang", name: "고추장", amount: 0.5, unit: "spoon", group: "sauce", key: "gochujang" },
        { id: "gochugaru", name: "고춧가루", amount: 1, unit: "spoon", group: "sauce", key: "gochugaru" },
        { id: "soy", name: "간장", amount: 1, unit: "spoon", group: "sauce", key: "soy" },
        { id: "sugar", name: "설탕", amount: 0.5, unit: "spoon", group: "sauce", key: "sugar" },
        { id: "sesame", name: "참기름", amount: 1, unit: "spoon", group: "sauce" }
      ],
      steps: [
        "김치와 스팸·햄을 잘게 썰고 양념(고추장·고춧가루·간장·설탕)을 섞어 두어요.",
        "팬에 기름을 두르고 스팸·김치·대파·양파를 3분 볶아요.",
        "밥과 양념을 넣고 센 불에서 2~3분 고루 볶은 뒤 참기름을 둘러요."
      ],
      tip: "김치가 익을수록 짜고 찰져서 설탕이나 감자가 덜 들고 감칠맛이 좋아요. 찬밥이면 더 고슬해요." },

    { id: "galbijjim", name: "갈비찜", emoji: "🍖", family: "stew", kind: "찜", time: 60, level: "보통", basePeople: 2,
      desc: "간장·배즙·물엿의 달큰한 갈비찜",
      ratio: ["soy", "sugar", "pear", "mirim"],
      ingredients: [
        { id: "galbi", name: "소갈비", amount: 600, unit: "g", group: "main" },
        { id: "potato", name: "감자", amount: 150, unit: "g", group: "veg" },
        { id: "carrot", name: "당근", amount: 60, unit: "g", group: "veg" },
        { id: "onion", name: "양파", amount: 100, unit: "g", group: "veg" },
        { id: "greenonion", name: "대파", amount: 25, unit: "g", group: "veg" },
        { id: "soy", name: "간장", amount: 4, unit: "spoon", group: "sauce", key: "soy" },
        { id: "sugar", name: "설탕", amount: 2, unit: "spoon", group: "sauce", key: "sugar" },
        { id: "mulyeot", name: "물엿", amount: 1, unit: "spoon", group: "sauce" },
        { id: "mirim", name: "맛술", amount: 2, unit: "spoon", group: "sauce" },
        { id: "pear", name: "배즙", amount: 3, unit: "spoon", group: "sauce" },
        { id: "garlic", name: "다진 마늘", amount: 1, unit: "spoon", group: "sauce" },
        { id: "sesame", name: "참기름", amount: 1, unit: "spoon", group: "sauce" },
        { id: "water", name: "물", amount: 700, unit: "ml", group: "liquid" }
      ],
      steps: [
        "갈비는 찬물에 30분 담가 핏물을 뺀 뒤 끓는 물에 5분 데쳐 닦아요.",
        "냄비에 갈비·양념·물을 넣고 끓어오르면 중불로 줄여 25분 끓여요.",
        "감자·당근·양파를 넣고 15분, 국물이 걸쭉해질 때까지 졸인 뒤 대파·참기름으로 마무리해요."
      ],
      tip: "데쳐서 핏물을 제거하면 국물이 맑아요. 배즙 대신 갈아 둔 배 1/8개를 넣어도 좋아요." },

    { id: "miyeok-guk", name: "미역국", emoji: "🍲", family: "stew", kind: "국", time: 25, level: "쉬움", basePeople: 2,
      desc: "국간장·참기름으로 간을 맞추는 소고기 미역국",
      ratio: ["soy", "sesame", "garlic"],
      ingredients: [
        { id: "seaweed", name: "건미역", amount: 10, unit: "g", group: "main" },
        { id: "beef", name: "소고기 국거리", amount: 100, unit: "g", group: "main" },
        { id: "soy", name: "국간장", amount: 1.5, unit: "spoon", group: "sauce", key: "soy" },
        { id: "sesame", name: "참기름", amount: 1, unit: "spoon", group: "sauce" },
        { id: "garlic", name: "다진 마늘", amount: 0.5, unit: "spoon", group: "sauce" },
        { id: "salt", name: "소금", amount: 0.2, unit: "spoon", group: "sauce", key: "salt" },
        { id: "water", name: "물", amount: 600, unit: "ml", group: "liquid" }
      ],
      steps: [
        "건미역을 물에 10분 불려 헹군 뒤 먹기 좋은 크기로 썰어요.",
        "냄비에 참기름을 두르고 소고기·미역을 2~3분 볶아요.",
        "물을 부어 15분 끓이고 국간장·마늘로 간을 한 뒤 부족하면 소금으로 맞춰요."
      ],
      tip: "미역을 참기름에 먼저 볶아야 국물이 진해요. 국간장은 마지막에 넣어 향과 간을 살려요." },

    { id: "kimchi-jjigae", name: "김치찌개", emoji: "🥘", family: "stew", kind: "찌개", time: 25, level: "쉬움", basePeople: 2,
      desc: "고춧가루·고추장·간장으로 얼큰한 김치찌개",
      ratio: ["soy", "gochugaru", "gochujang", "sugar"],
      ingredients: [
        { id: "kimchi", name: "잘 익은 김치", amount: 250, unit: "g", group: "main" },
        { id: "pork", name: "돼지고기", amount: 150, unit: "g", group: "main" },
        { id: "tofu", name: "두부", amount: 150, unit: "g", group: "main" },
        { id: "onion", name: "양파", amount: 50, unit: "g", group: "veg" },
        { id: "greenonion", name: "대파", amount: 25, unit: "g", group: "veg" },
        { id: "gochugaru", name: "고춧가루", amount: 1, unit: "spoon", group: "sauce", key: "gochugaru" },
        { id: "gochujang", name: "고추장", amount: 0.5, unit: "spoon", group: "sauce", key: "gochujang" },
        { id: "soy", name: "간장", amount: 1, unit: "spoon", group: "sauce", key: "soy" },
        { id: "garlic", name: "다진 마늘", amount: 0.5, unit: "spoon", group: "sauce" },
        { id: "sugar", name: "설탕", amount: 0.5, unit: "spoon", group: "sauce", key: "sugar" },
        { id: "water", name: "물(또는 멸치 육수)", amount: 500, unit: "ml", group: "liquid" }
      ],
      steps: [
        "김치와 돼지고기를 기름에 3~4분 볶아요.",
        "고춧가루·고추장·간장·마늘·설탕을 넣고 1분 더 볶은 뒤 물을 부어 10분 끓여요.",
        "두부·양파·대파를 넣고 5분 더 끓여요."
      ],
      tip: "김치를 먼저 볶으면 국물 맛이 깊어져요. 묵은지면 설탕을 조금 더해 신맛을 눌러요." }
  ],

  /* 빠른 선택 3종 — 누르면 요리·인원·간 맞춤이 한 번에 바뀝니다 */
  presets: [
    { id: "p-jeyuk", label: "제육볶음 2인분 기본", short: "제육볶음 2인분", dish: "jeyuk", people: 2, taste: "basic" },
    { id: "p-tteok", label: "떡볶이 4인분 칼칼하게", short: "떡볶이 4인분 칼칼", dish: "tteokbokki", people: 4, taste: "spicy" },
    { id: "p-bulgogi", label: "소불고기 2인분 덜 짜게", short: "소불고기 2인분 덜 짜게", dish: "bulgogi", people: 2, taste: "mild" }
  ],

  /* 늘 함께 보여 주는 기본 팁 3줄 */
  tips: [
    "큰술은 밥숟가락 기준 15ml, 작은술은 5ml예요. 1큰술을 3등분하면 작은술 1개예요.",
    "덜 짜게 조리할 때는 양념을 80%만 넣고 재료가 익은 뒤 간을 봐서 부족한 만큼만 채워요.",
    "간장은 진간장 기준이에요. 국간장·조선간장은 짜기가 달라 같은 큰술이라도 간이 다를 수 있어요."
  ]
};
