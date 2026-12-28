/* =========================================================
   푸드픽 — 에어프라이어 온도·시간 변환기 데이터 (AIRFRYER_DATA)
   ---------------------------------------------------------
   · foods: 생·냉동 식품 24종 — 기준 조리(오븐·전자레인지·프라이팬)와
     1인분·보통 두께 기준 에어프라이어 권장 온도·시간.
   · base: { device, temp, time } — device 가 oven/convection 이면 temp(°C)와 time(분),
     microwave/pan 이면 temp 는 null(온도 없음)이고 time(분)만 씁니다.
   · 에어프라이어 값은 picker-core.js 의 airfryerConvert 공식으로 자동 환산합니다.
       오븐 → 에어프라이어: 온도 −20°C, 시간 ×0.8(−20%)
       컨벡션 오븐 → 에어프라이어: 온도 −10°C, 시간 ×0.85(−15%)
       전자레인지 → 에어프라이어: 180°C 고정, 시간 ×2.5
       프라이팬 → 에어프라이어: 190°C 고정, 시간 그대로
   · thick: 두께 보정 대상 여부(고기·생선·통채소·두부 등). false 인 음식은 두께 보정을 쓰지 않습니다.
   · turn: 중간에 뒤집기/흔들기. "없음"은 뒤집지 않아요.
   · 숫자는 시중·일반 가정용 에어프라이어 기준 참고값입니다. 기종·용량·두께·초기 온도에 따라
     달라지니 조리 중 70% 시점에 상태를 확인하세요.
   ========================================================= */
window.AIRFRYER_DATA = {
  version: "2026.12.28",
  updated: "2026-12-28",

  defaults: { food: "frozen-fries", group: "all", servings: 1, thickness: "normal", device: "oven", temp: 200, time: 20 },

  servings: { min: 1, max: 4, factors: [1, 1.15, 1.3, 1.45] },

  /* 두께 보정 배율 — 고기·통채소·두부처럼 두께로 익힘 차이가 나는 음식에만 적용 */
  thicknesses: [
    { id: "thin", label: "얇게", desc: "1.5cm 이하", factor: 0.85 },
    { id: "normal", label: "보통", desc: "2cm 안팎", factor: 1 },
    { id: "thick", label: "두껍게", desc: "2.5cm 이상", factor: 1.2 }
  ],

  groups: [
    { id: "all", label: "전체", emoji: "🍽️" },
    { id: "frozen", label: "냉동식품", emoji: "❄️" },
    { id: "meat", label: "고기·생선", emoji: "🥩" },
    { id: "veg", label: "채소·구이", emoji: "🥬" },
    { id: "etc", label: "두부·떡", emoji: "🍢" }
  ],

  /* 원래 조리 기기 → 에어프라이어 변환 기준 */
  devices: [
    { id: "oven", label: "일반 오븐", emoji: "🔥", hasTemp: true, tempDelta: -20, timeFactor: 0.8,
      rule: "온도 −20°C · 시간 −20%", desc: "오븐 레시피의 온도를 20°C 낮추고 시간을 20% 줄여요." },
    { id: "convection", label: "컨벡션 오븐", emoji: "🌀", hasTemp: true, tempDelta: -10, timeFactor: 0.85,
      rule: "온도 −10°C · 시간 −15%", desc: "이미 열풍이 도는 컨벡션 오븐은 온도 10°C·시간 15%만 줄여요." },
    { id: "microwave", label: "전자레인지", emoji: "♨️", hasTemp: false, tempSet: 180, timeFactor: 2.5,
      rule: "180°C 고정 · 시간 × 2.5", desc: "전자레인지는 온도가 없어 180°C로 바삭하게, 시간은 2.5배로 잡아요." },
    { id: "pan", label: "프라이팬", emoji: "🍳", hasTemp: false, tempSet: 190, timeFactor: 1,
      rule: "190°C 고정 · 시간 그대로", desc: "프라이팬 중불 기준 시간은 그대로, 온도는 190°C로 잡아요." }
  ],

  preheatMin: 3,
  checkRatio: 0.7,
  turnRatio: 0.5,
  tempMin: 120,
  tempMax: 220,

  /* 빠른 선택 4종 — food·servings·thickness 조건이 그대로 맞으면 칩이 켜집니다. */
  presets: [
    { id: "p-fries", short: "냉동 감자튀김 1인분", label: "냉동 감자튀김 1인분", food: "frozen-fries", servings: 1, thickness: "normal" },
    { id: "p-samgyeopsal", short: "삼겹살 2인분 두껍게", label: "삼겹살 2인분 두껍게", food: "samgyeopsal", servings: 2, thickness: "thick" },
    { id: "p-goguma", short: "고구마 1인분 보통", label: "고구마 1인분 보통", food: "goguma", servings: 1, thickness: "normal" },
    { id: "p-gunmandu", short: "냉동 군만두 2인분", label: "냉동 군만두 2인분", food: "gunmandu", servings: 2, thickness: "normal" }
  ],

  /* 음식 24종 — 냉동식품 8 · 고기·생선 7 · 채소·구이 7 · 두부·떡 2 */
  foods: [
    /* ---------- 냉동식품 (8) ---------- */
    { id: "frozen-fries", name: "냉동 감자튀김", emoji: "🍟", group: "frozen", servingText: "1인분 150g",
      base: { device: "oven", temp: 200, time: 15 }, thick: false, turn: "흔들기",
      tip: "겹치지 않게 한 겹으로 펼치고 절반 시점에 바구니를 흔들어 주세요. 소금·파마산은 다 구운 뒤에." },
    { id: "chicken-nugget", name: "냉동 치킨너겟", emoji: "🍗", group: "frozen", servingText: "1인분 8~10개",
      base: { device: "microwave", temp: null, time: 3 }, thick: false, turn: "흔들기",
      tip: "전자레인지 3분 기준이면 에어프라이어로는 2.5배 시간이에요. 반쯤에서 흔들면 뒤집은 것처럼 바삭해요." },
    { id: "gunmandu", name: "냉동 군만두", emoji: "🥟", group: "frozen", servingText: "1인분 6~8개",
      base: { device: "pan", temp: null, time: 8 }, thick: false, turn: "뒤집기",
      tip: "만두 표면에 기름을 살짝 발라 주면 팬에 구운 것처럼 노릇해져요. 서로 붙지 않게 펼쳐 담아요." },
    { id: "mini-pizza", name: "냉동 미니피자", emoji: "🍕", group: "frozen", servingText: "1인분 1판",
      base: { device: "microwave", temp: null, time: 3 }, thick: false, turn: "없음",
      tip: "전자레인지 3분이면 눅눅해지기 쉬워요. 에어프라이어 180°C로 도우 밑면까지 바삭하게 구워 보세요." },
    { id: "hotdog", name: "냉동 핫도그", emoji: "🌭", group: "frozen", servingText: "1인분 1개",
      base: { device: "oven", temp: 190, time: 10 }, thick: false, turn: "뒤집기",
      tip: "꼬치가 있으면 꼬치를 잡고 뒤집어요. 반으로 갈라 치즈를 넣으면 속까지 뜨겁게 녹아요." },
    { id: "donkatsu", name: "냉동 돈까스", emoji: "🍖", group: "frozen", servingText: "1인분 1장",
      base: { device: "microwave", temp: null, time: 4 }, thick: false, turn: "뒤집기",
      tip: "전자레인지로 익히면 튀김옷이 눅눅해져요. 에어프라이어로 양면을 바삭하게 마무리해요." },
    { id: "shrimp-fry", name: "냉동 새우튀김", emoji: "🍤", group: "frozen", servingText: "1인분 5~6개",
      base: { device: "oven", temp: 200, time: 10 }, thick: false, turn: "흔들기",
      tip: "새우튀김은 금방 마르니 시간을 넘기지 말고 70% 시점에 먼저 확인하세요." },
    { id: "cheese-ball", name: "냉동 치즈볼", emoji: "🧀", group: "frozen", servingText: "1인분 5~6개",
      base: { device: "oven", temp: 180, time: 10 }, thick: false, turn: "흔들기",
      tip: "온도를 낮게 잡아야 속 치즈가 터지지 않아요. 구멍이 난 치즈볼은 먼저 꺼내요." },

    /* ---------- 고기·생선 (7) — 두께 보정 대상 ---------- */
    { id: "samgyeopsal", name: "삼겹살", emoji: "🥓", group: "meat", servingText: "1인분 200g · 2cm",
      base: { device: "oven", temp: 200, time: 25 }, thick: true, turn: "뒤집기",
      tip: "겉면에 소금·후추를 뿌리고 중간에 한 번 뒤집어요. 기름이 빠져 오븐보다 담백해져요." },
    { id: "moksal", name: "목살", emoji: "🥩", group: "meat", servingText: "1인분 200g · 2cm",
      base: { device: "oven", temp: 200, time: 22 }, thick: true, turn: "뒤집기",
      tip: "지방이 적어 겉면에 기름을 살짝 발라 주면 마르지 않아요. 절반 시점에 뒤집어요." },
    { id: "chicken-leg", name: "닭다리살", emoji: "🍗", group: "meat", servingText: "1인분 200g · 2cm",
      base: { device: "oven", temp: 200, time: 30 }, thick: true, turn: "뒤집기",
      tip: "껍질 쪽을 위로 시작해 뒤집으며 노릇하게. 굵은 뼈가 있으면 시간을 3~5분 더 잡아요." },
    { id: "chicken-breast", name: "닭가슴살", emoji: "🍗", group: "meat", servingText: "1인분 150g · 2cm",
      base: { device: "oven", temp: 200, time: 20 }, thick: true, turn: "뒤집기",
      tip: "겉면에 기름을 살짝 바르고, 다 구운 뒤 3분 쉬어야 속 수분이 빠지지 않아요." },
    { id: "salmon", name: "연어", emoji: "🐟", group: "meat", servingText: "1인분 1토막 · 2cm",
      base: { device: "oven", temp: 200, time: 12 }, thick: true, turn: "뒤집기",
      tip: "키친타월로 물기를 닦고 소금·후추만 뿌려요. 두꺼운 토막은 1~2분 더." },
    { id: "steak", name: "스테이크", emoji: "🥩", group: "meat", servingText: "1인분 1장 · 2cm",
      base: { device: "pan", temp: null, time: 10 }, thick: true, turn: "뒤집기",
      tip: "프라이팬 중불 10분 기준이면 에어프라이어 190°C 10분이에요. 다 구운 뒤 3~5분 쉬어 주세요." },
    { id: "shrimp", name: "새우(생)", emoji: "🦐", group: "meat", servingText: "1인분 8~10마리",
      base: { device: "pan", temp: null, time: 6 }, thick: false, turn: "뒤집기",
      tip: "내장을 빼고 물기를 닦은 뒤 기름·소금을 살짝. 너무 오래 돌리면 질겨져요." },

    /* ---------- 채소·구이 (7) ---------- */
    { id: "goguma", name: "고구마", emoji: "🍠", group: "veg", servingText: "1인분 1~2개 · 두께 보정",
      base: { device: "oven", temp: 220, time: 35 }, thick: true, turn: "뒤집기",
      tip: "포크로 2~3군데 찔러 두면 속이 터지지 않아요. 굵은 고구마는 5분씩 더 확인해요." },
    { id: "potato", name: "감자", emoji: "🥔", group: "veg", servingText: "1인분 1개 · 깍둑 3cm",
      base: { device: "oven", temp: 200, time: 25 }, thick: true, turn: "흔들기",
      tip: "깍둑 썬 감자는 물에 헹궈 전분을 빼고 물기를 닦은 뒤 기름·소금을 발라요." },
    { id: "sweet-pumpkin", name: "단호박", emoji: "🎃", group: "veg", servingText: "1인분 1/4통",
      base: { device: "oven", temp: 200, time: 25 }, thick: true, turn: "뒤집기",
      tip: "씨를 파내고 껍질째 썰어 담아요. 껍질 쪽이 바삭해져요." },
    { id: "broccoli", name: "브로콜리", emoji: "🥦", group: "veg", servingText: "1인분 한 줌",
      base: { device: "oven", temp: 200, time: 15 }, thick: false, turn: "흔들기",
      tip: "물기를 완전히 닦고 기름·소금을 살짝. 끝이 갈색이 되면 바로 꺼내요." },
    { id: "mushroom", name: "새송이버섯", emoji: "🍄", group: "veg", servingText: "1인분 2~3개",
      base: { device: "oven", temp: 200, time: 12 }, thick: false, turn: "뒤집기",
      tip: "밑동을 자르고 길이로 썰어 담아요. 소금·후추·기름만 살짝 뿌려요." },
    { id: "corn", name: "옥수수", emoji: "🌽", group: "veg", servingText: "1인분 1개 · 두께 보정",
      base: { device: "oven", temp: 200, time: 20 }, thick: true, turn: "뒤집기",
      tip: "냉동 옥수수는 해동하지 말고 바로 돌려요. 생옥수수는 껍질째 감싸면 촉촉해요." },
    { id: "asparagus", name: "아스파라거스", emoji: "🥬", group: "veg", servingText: "1인분 한 줌",
      base: { device: "oven", temp: 200, time: 10 }, thick: false, turn: "흔들기",
      tip: "굵은 밑동은 꺾어 버리고 올리브오일·소금만 살짝. 8분 뒤 먼저 확인해요." },

    /* ---------- 두부·떡 (2) ---------- */
    { id: "tofu", name: "두부", emoji: "🧊", group: "etc", servingText: "1인분 1/2모 · 2cm",
      base: { device: "pan", temp: null, time: 10 }, thick: true, turn: "뒤집기",
      tip: "키친타월로 물기를 꼭 짜고 겉면에 기름을 발라요. 부침용 두부가 모양이 잘 잡혀요." },
    { id: "rice-cake", name: "떡(가래떡)", emoji: "🍢", group: "etc", servingText: "1인분 5~6개",
      base: { device: "pan", temp: null, time: 6 }, thick: false, turn: "뒤집기",
      tip: "떡이 붙지 않게 떨어뜨려 담고, 부풀어 오르면 바로 꺼내요. 고추장·꿀을 곁들여요." }
  ],

  tips: [
    "예열은 3분이면 충분해요. 예열 없이 돌렸다면 계산된 시간에 2~3분 더하세요.",
    "시간은 계산값의 70% 시점에 먼저 열어 확인하고, 부족하면 1~2분씩 추가하세요.",
    "바구니에 겹치지 않게 펼쳐 담아야 바삭해져요. 3인분 이상은 나눠 조리하는 편이 좋아요.",
    "겉면에 기름을 살짝 발라 주면 색이 고루 들고 바삭해요.",
    "온도·시간은 시중·일반 가정용 에어프라이어 기준 참고값이에요. 기종·용량·재료 상태에 따라 달라지니 조리 중 상태를 보며 조절하세요."
  ]
};
