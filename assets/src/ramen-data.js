/* =========================================================
   푸드픽 — 라면 꿀조합·토핑·칼로리·나트륨 계산기 데이터 (RAMEN_DATA)
   ---------------------------------------------------------
   · 라면 종류 8종 × 스프 양 3단계(전부·2/3·절반) × 국물 섭취 3단계
     (다 마심·절반·거의 안 마심) × 토핑 14종으로
     한 그릇의 칼로리·나트륨을 나눠 계산합니다.
   · kcal·sodium(1개 기준)은 시중 주요 제품 표시값의 평균을 반올림한
     어림값입니다(제품마다 ±20% 차이). 특정 브랜드·가격은 넣지 않습니다.
   · powders[].factor 는 스프 양에 따라 라면 나트륨에 곱하는 비율,
     intakes[].factor 는 국물 섭취량에 따라 라면 나트륨에 곱하는 비율입니다.
     (국물이 없는 짜장·비빔면은 soup:false 라 국물 배율을 쓰지 않습니다.)
   · 나트륨 하루 기준치는 식품 표시 기준 2,000mg.
   ========================================================= */
window.RAMEN_DATA = {
  version: "2026.12.27",
  updated: "2026-12-27",
  dailySodium: 2000,

  defaults: { base: "bag-mild", powder: "full", intake: "full", tops: {} },

  /* 라면 종류 8종 — kcal·sodium 은 1개(1봉지) 기준 어림값 */
  bases: [
    { id: "bag-mild", name: "일반 봉지라면", emoji: "🍜", amount: "1봉지", kcal: 500, sodium: 1790, soup: true, family: "mild",
      desc: "순한 국물형 봉지라면(시중 평균)", tip: "물 550ml가 기본이에요. 면을 넣고 4분~4분 30초가 쫄깃해요." },
    { id: "bag-spicy", name: "매운 봉지라면", emoji: "🌶️", amount: "1봉지", kcal: 530, sodium: 1800, soup: true, family: "spicy",
      desc: "얼큰한 국물형 봉지라면(시중 평균)", tip: "스프의 매운맛은 마지막 1분 전에 넣으면 덜 날아가요." },
    { id: "cup", name: "컵라면(일반)", emoji: "🥡", amount: "1개", kcal: 420, sodium: 1650, soup: true, family: "cup",
      desc: "소형 컵라면(시중 평균)", tip: "뚜껑을 살짝 열고 표시선까지 끓는 물을 부어 3분이에요." },
    { id: "bigcup", name: "큰컵·용기면", emoji: "🍲", amount: "1개", kcal: 510, sodium: 1930, soup: true, family: "cup",
      desc: "큰컵·사발·용기면(시중 평균)", tip: "양이 많아 물을 조금 적게 부으면 싱겁지 않아요." },
    { id: "jjajang", name: "짜장라면", emoji: "🥢", amount: "1봉지", kcal: 600, sodium: 1350, soup: false, family: "sauce",
      desc: "짜장 소스형 라면(시중 평균)", tip: "물을 8분의 1 남기고 소스를 넣어 볶듯 비비면 고소해요." },
    { id: "bibim", name: "비빔면", emoji: "🥗", amount: "1봉지", kcal: 530, sodium: 1300, soup: false, family: "sauce",
      desc: "매콤 새콤 비빔면(시중 평균)", tip: "면은 찬물에 헹군 뒤 물기를 빼고 비비면 덜 불어요." },
    { id: "udon", name: "컵우동", emoji: "🍥", amount: "1개", kcal: 360, sodium: 1500, soup: true, family: "mild",
      desc: "국물형 컵우동(시중 평균)", tip: "뚜껑을 덮고 3~4분 뒤 잘 저어 먹어요." },
    { id: "gomtang", name: "사골·곰탕 봉지라면", emoji: "🍖", amount: "1봉지", kcal: 470, sodium: 1620, soup: true, family: "mild",
      desc: "사골·곰탕 국물형 봉지라면(시중 평균)", tip: "들깨가루·후추를 조금 넣으면 진한 국물 맛이 살아요." }
  ],

  /* 스프 양 3단계 — 라면 나트륨에 곱하는 비율 */
  powders: [
    { id: "full", label: "스프 전부", short: "전부", percent: 100, factor: 1,
      desc: "스프 한 봉지(1개)를 전부 넣는 기준" },
    { id: "two3", label: "스프 2/3", short: "2/3", percent: 67, factor: 0.67,
      desc: "스프의 약 3분의 2만 넣는 기준" },
    { id: "half", label: "스프 절반", short: "절반", percent: 50, factor: 0.5,
      desc: "스프의 절반만 넣는 기준" }
  ],

  /* 국물 섭취량 3단계 — 라면 나트륨에 곱하는 비율(국물 있는 라면만) */
  intakes: [
    { id: "full", label: "국물까지 다 마심", short: "다 마심", emoji: "🥣", factor: 1,
      desc: "국물을 다 마시는 기준(라면 나트륨 100%)" },
    { id: "half", label: "국물 절반만", short: "절반", emoji: "🥄", factor: 0.65,
      desc: "국물을 절반쯤 남기는 기준(라면 나트륨 약 65%)" },
    { id: "less", label: "국물 거의 안 마심", short: "거의 안 마심", emoji: "🚫", factor: 0.35,
      desc: "면·건더기만 먹고 국물은 버리는 기준(라면 나트륨 약 35%)" }
  ],

  /* 토핑 14종 — kcal·sodium 은 1회 분량(amount) 기준 어림값 */
  toppings: [
    { id: "egg", name: "계란", emoji: "🥚", amount: "1개", kcal: 70, sodium: 65,
      tip: "계란은 면이 풀린 뒤 넣고 2~3분 더 끓이면 반숙, 5분이면 완숙이 돼요." },
    { id: "rice", name: "밥", emoji: "🍚", amount: "1/2공기(105g)", kcal: 150, sodium: 0,
      tip: "밥은 면을 건진 뒤 국물에 말아 먹으면 면이 불지 않아요." },
    { id: "cheese", name: "슬라이스 치즈", emoji: "🧀", amount: "1장", kcal: 70, sodium: 200,
      tip: "치즈는 불을 끄기 30초 전에 올려야 눌어붙지 않아요." },
    { id: "greenonion", name: "대파", emoji: "🌿", amount: "1대(30g)", kcal: 10, sodium: 2,
      tip: "대파는 향을 살리려면 마지막 30초에 넣어요." },
    { id: "beansprout", name: "콩나물", emoji: "🌱", amount: "한 줌(50g)", kcal: 15, sodium: 3,
      tip: "콩나물은 물과 함께 처음부터 넣어야 아삭하고 국물도 시원해져요." },
    { id: "kimchi", name: "김치", emoji: "🥬", amount: "50g", kcal: 15, sodium: 400,
      tip: "김치는 먼저 기름에 1분 볶으면 신맛이 줄고 감칠맛이 살아요." },
    { id: "tuna", name: "참치캔", emoji: "🐟", amount: "1개(100g)", kcal: 110, sodium: 350,
      tip: "참치는 기름을 살짝 빼고 마지막에 올려야 비린내가 적어요." },
    { id: "spam", name: "스팸·햄", emoji: "🥓", amount: "50g", kcal: 130, sodium: 600,
      tip: "스팸·햄은 먼저 구워 넣으면 기름이 줄고 향이 좋아요." },
    { id: "tteok", name: "떡", emoji: "🍡", amount: "3개(60g)", kcal: 130, sodium: 10,
      tip: "떡은 물에 10분 불려 처음부터 넣어야 속까지 쫄깃해요." },
    { id: "mandu", name: "만두", emoji: "🥟", amount: "2개(50g)", kcal: 90, sodium: 160,
      tip: "만두는 마지막 4~5분에 넣어야 터지지 않아요." },
    { id: "mushroom", name: "버섯", emoji: "🍄", amount: "한 줌(50g)", kcal: 10, sodium: 2,
      tip: "버섯은 처음부터 넣고 3분 이상 끓여야 향이 국물에 배어요." },
    { id: "chili", name: "청양고추", emoji: "🌶️", amount: "2개", kcal: 10, sodium: 2,
      tip: "청양고추는 썰어서 마지막 1분에 넣으면 매운 향이 살아요." },
    { id: "butter", name: "버터", emoji: "🧈", amount: "10g", kcal: 70, sodium: 80,
      tip: "버터는 불을 끄고 여열에 녹이면 고소한 향이 날아가지 않아요." },
    { id: "milk", name: "우유", emoji: "🥛", amount: "100ml", kcal: 60, sodium: 45,
      tip: "우유는 국물 200ml를 덜 붓고 같은 양의 우유를 넣으면 매운맛이 부드러워져요." }
  ],

  /* 빠른 선택 3종 — 누르면 라면·스프 양·국물 섭취·토핑이 한 번에 바뀝니다 */
  presets: [
    { id: "p-haesang", label: "해장 라면: 매운 봉지 + 콩나물·대파·계란", short: "해장 라면",
      base: "bag-spicy", powder: "full", intake: "half", tops: ["beansprout", "greenonion", "egg"] },
    { id: "p-cheese", label: "매운맛 중화: 매운 봉지 + 치즈·우유", short: "치즈·우유 중화",
      base: "bag-spicy", powder: "two3", intake: "half", tops: ["cheese", "milk"] },
    { id: "p-light", label: "나트륨 반토막: 일반 봉지 + 버섯·콩나물·청양고추", short: "나트륨 반토막",
      base: "bag-mild", powder: "half", intake: "less", tops: ["mushroom", "beansprout", "chili"] }
  ],

  /* 늘 함께 보여 주는 기본 팁 3줄 */
  tips: [
    "스프는 면이 반쯤 익은 뒤(마지막 1분 전)에 넣으면 면이 덜 불고 맛이 진해요.",
    "물은 봉지라면 550ml가 기본이에요. 물을 적게 넣으면 짜지고 나트륨 섭취도 늘어나요.",
    "국물을 절반만 남기는 것만으로 라면 나트륨을 약 35% 줄일 수 있어요."
  ]
};
