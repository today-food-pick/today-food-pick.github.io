/* =========================================================
   푸드픽 — 냉장고 소비기한 · 장보기 주기 알림기 데이터
   ---------------------------------------------------------
   · MINI DATA: 자주 사는 식재료 30종 (카테고리 5개)
       days — 보관 방법별 권장 소비기한(일). null 이면 그 방법은 권장하지 않음
       def  — 기본 보관 방법 (fridge | freeze | room)
       cycle — 보통 다시 사는 장보기 주기(일)
       lf   — 냉장고 파먹기(LEFTOVER_DATA) 재료 id. 있으면 그 재료로 바로
              만들 수 있는 레시피 추천에 연결됩니다. 없으면 "".
   · 권장 기한은 식약처·농식품 정보를 참고한 대략값입니다. 개봉 여부·
     보관 온도·신선도에 따라 달라질 수 있어요.
   ========================================================= */
window.EXPIRY_DATA = {
  version: 1,
  updated: "2026-12-21",

  categories: [
    { id: "dairy", label: "유제품·달걀", emoji: "🥛" },
    { id: "protein", label: "고기·두부·가공", emoji: "🥩" },
    { id: "veg", label: "채소·과일", emoji: "🥕" },
    { id: "carb", label: "빵·밥·면", emoji: "🍞" },
    { id: "basic", label: "김치·반찬", emoji: "🥬" }
  ],

  storages: [
    { id: "fridge", label: "냉장", emoji: "❄️" },
    { id: "freeze", label: "냉동", emoji: "🧊" },
    { id: "room", label: "실온", emoji: "🌤️" }
  ],

  items: [
    /* --- 유제품·달걀 --- */
    { id: "milk", label: "우유", emoji: "🥛", cat: "dairy", lf: "milk", def: "fridge", cycle: 7,
      days: { fridge: 7, freeze: null, room: null },
      tip: "개봉 후 3~4일 안에 마시는 게 좋아요. 냉장고 문 쪽보다 안쪽 칸에 두세요." },
    { id: "egg", label: "달걀", emoji: "🥚", cat: "dairy", lf: "egg", def: "fridge", cycle: 14,
      days: { fridge: 21, freeze: null, room: 7 },
      tip: "사 오면 바로 냉장. 씻지 말고 뾰족한 쪽을 아래로 두세요." },
    { id: "cheese", label: "치즈", emoji: "🧀", cat: "dairy", lf: "cheese", def: "fridge", cycle: 14,
      days: { fridge: 14, freeze: 60, room: null },
      tip: "개봉 후 랩이나 지퍼백으로 감싸 냉장 보관하세요." },
    { id: "yogurt", label: "요거트", emoji: "🥣", cat: "dairy", lf: "", def: "fridge", cycle: 7,
      days: { fridge: 14, freeze: null, room: null },
      tip: "개봉하면 3~5일 안에 먹는 게 좋아요." },
    { id: "butter", label: "버터", emoji: "🧈", cat: "dairy", lf: "butter", def: "fridge", cycle: 30,
      days: { fridge: 60, freeze: 180, room: null },
      tip: "냄새가 배지 않게 밀폐해 냉장 보관하세요." },

    /* --- 고기·두부·가공 --- */
    { id: "tofu", label: "두부", emoji: "🥡", cat: "protein", lf: "tofu", def: "fridge", cycle: 5,
      days: { fridge: 5, freeze: 30, room: 1 },
      tip: "남으면 물에 담가 냉장하고 물을 매일 갈아 주세요." },
    { id: "pork", label: "돼지고기", emoji: "🐖", cat: "protein", lf: "", def: "fridge", cycle: 10,
      days: { fridge: 3, freeze: 60, room: null },
      tip: "구매 당일부터 냉장 3일 안. 오래 두려면 소분해 냉동하세요." },
    { id: "chicken-breast", label: "닭가슴살", emoji: "🍗", cat: "protein", lf: "", def: "fridge", cycle: 10,
      days: { fridge: 2, freeze: 60, room: null },
      tip: "냉장 2일 안에 조리. 한 조각씩 소분 냉동하면 2달까지." },
    { id: "beef", label: "소고기", emoji: "🥩", cat: "protein", lf: "", def: "fridge", cycle: 14,
      days: { fridge: 3, freeze: 90, room: null },
      tip: "핏물을 키친타월로 닦아 밀폐 냉장. 남으면 소분 냉동하세요." },
    { id: "spam", label: "스팸·햄", emoji: "🥫", cat: "protein", lf: "spam", def: "room", cycle: 21,
      days: { room: 30, fridge: 30, freeze: 60 },
      tip: "개봉 전에는 실온, 개봉 후에는 밀폐해 냉장 보관하세요." },
    { id: "sausage", label: "소시지", emoji: "🌭", cat: "protein", lf: "sausage", def: "fridge", cycle: 14,
      days: { fridge: 7, freeze: 60, room: null },
      tip: "개봉 후 냉장 7일 안에 먹는 게 안전해요." },
    { id: "bacon", label: "베이컨", emoji: "🥓", cat: "protein", lf: "bacon", def: "fridge", cycle: 14,
      days: { fridge: 7, freeze: 30, room: null },
      tip: "한 장씩 떼어 랩으로 싸 냉동하면 오래 가요." },
    { id: "tuna", label: "참치캔", emoji: "🐟", cat: "protein", lf: "tuna", def: "room", cycle: 30,
      days: { room: 365, fridge: 365, freeze: null },
      tip: "개봉 전에는 실온 보관, 개봉 후에는 바로 드세요." },
    { id: "dumpling", label: "만두", emoji: "🥟", cat: "protein", lf: "", def: "freeze", cycle: 21,
      days: { freeze: 60, fridge: 3, room: null },
      tip: "사 온 만두는 바로 냉동. 해동하면 다시 얼리지 마세요." },
    { id: "fishcake", label: "어묵", emoji: "🍥", cat: "protein", lf: "fishcake", def: "fridge", cycle: 10,
      days: { fridge: 7, freeze: 30, room: null },
      tip: "냉장 5~7일 안. 남으면 냉동 보관하세요." },

    /* --- 채소·과일 --- */
    { id: "onion", label: "양파", emoji: "🧅", cat: "veg", lf: "onion", def: "room", cycle: 21,
      days: { room: 30, fridge: 60, freeze: 180 },
      tip: "햇빛 안 드는 서늘한 곳에 망으로. 깐 양파는 냉장 보관하세요." },
    { id: "potato", label: "감자", emoji: "🥔", cat: "veg", lf: "potato", def: "room", cycle: 14,
      days: { room: 14, fridge: 30, freeze: null },
      tip: "사과와 같이 두면 싹이 덜 나요. 햇빛은 피하세요." },
    { id: "carrot", label: "당근", emoji: "🥕", cat: "veg", lf: "carrot", def: "fridge", cycle: 14,
      days: { fridge: 21, freeze: 90, room: 4 },
      tip: "흙을 털고 키친타월에 싸 냉장 보관하세요." },
    { id: "leek", label: "대파", emoji: "🌿", cat: "veg", lf: "leek", def: "fridge", cycle: 10,
      days: { fridge: 10, freeze: 60, room: 3 },
      tip: "뿌리 쪽을 키친타월로 감싸 냉장. 송송 썰어 냉동도 좋아요." },
    { id: "garlic", label: "마늘", emoji: "🧄", cat: "veg", lf: "garlic", def: "room", cycle: 30,
      days: { room: 30, fridge: 60, freeze: 180 },
      tip: "통마늘은 서늘한 곳에, 깐 마늘은 냉동 보관하세요." },
    { id: "mushroom", label: "버섯", emoji: "🍄", cat: "veg", lf: "mushroom", def: "fridge", cycle: 7,
      days: { fridge: 7, freeze: 30, room: null },
      tip: "물에 씻지 말고 종이봉투에 넣어 냉장 보관하세요." },
    { id: "bean-sprout", label: "콩나물", emoji: "🌱", cat: "veg", lf: "bean-sprout", def: "fridge", cycle: 4,
      days: { fridge: 4, freeze: null, room: null },
      tip: "물에 담가 냉장하면 2~3일. 물을 자주 갈아 주세요." },
    { id: "tomato", label: "토마토", emoji: "🍅", cat: "veg", lf: "tomato", def: "room", cycle: 7,
      days: { room: 5, fridge: 10, freeze: 60 },
      tip: "덜 익은 건 실온, 잘 익은 건 냉장. 냉동은 조리용으로." },
    { id: "spinach", label: "시금치", emoji: "🥬", cat: "veg", lf: "", def: "fridge", cycle: 4,
      days: { fridge: 3, freeze: 30, room: null },
      tip: "젖은 키친타월에 싸 냉장. 데쳐 냉동하면 오래 가요." },
    { id: "banana", label: "바나나", emoji: "🍌", cat: "veg", lf: "", def: "room", cycle: 7,
      days: { room: 5, fridge: 7, freeze: 60 },
      tip: "꼭지를 랩으로 감싸 실온에. 갈변하면 껍질 벗겨 냉동하세요." },

    /* --- 빵·밥·면 --- */
    { id: "bread", label: "식빵", emoji: "🍞", cat: "carb", lf: "bread", def: "room", cycle: 5,
      days: { room: 3, fridge: 7, freeze: 30 },
      tip: "실온 2~3일, 남으면 한 장씩 냉동. 냉장은 오히려 빨리 굳어요." },
    { id: "rice", label: "밥·햇반", emoji: "🍚", cat: "carb", lf: "rice", def: "room", cycle: 14,
      days: { room: 180, fridge: 3, freeze: 30 },
      tip: "햇반은 실온, 지은 밥은 식혀서 1인분씩 냉동하세요." },
    { id: "ramen", label: "라면", emoji: "🍜", cat: "carb", lf: "ramen", def: "room", cycle: 30,
      days: { room: 180, fridge: null, freeze: null },
      tip: "유통기한이 길어도 습기와 직사광선은 피하세요." },
    { id: "noodle", label: "국수·소면", emoji: "🍝", cat: "carb", lf: "noodle", def: "room", cycle: 30,
      days: { room: 180, fridge: null, freeze: null },
      tip: "밀봉해 습기 없는 곳에 보관하세요." },

    /* --- 김치·반찬 --- */
    { id: "kimchi", label: "김치", emoji: "🌶️", cat: "basic", lf: "kimchi", def: "fridge", cycle: 21,
      days: { fridge: 30, freeze: null, room: 2 },
      tip: "냉장 30일까지 맛있어요. 묵은지가 되면 볶음·찌개로 드세요." }
  ]
};
