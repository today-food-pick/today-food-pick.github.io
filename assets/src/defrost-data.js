/* =========================================================
   오늘수저 — 냉동 해동 가이드 데이터 (DEFROST_DATA)
   ---------------------------------------------------------
   · 식재료 12종 × 중량 100g~2,000g × 해동 방법 3종(냉장·찬물·전자레인지)으로
     예상 해동 시간·안전 체크리스트·재냉동 주의·바로 조리 팁을 계산합니다.
   · 시간 공식은 공식 안전 기준에서 그대로 가져왔습니다(추측값 없음):
       [냉장 해동] USDA FSIS(The Big Thaw): 큰 덩어리 24시간/5파운드(2.27kg → 10.6h/kg),
                   USDA Turkey Basics: 24시간/4~5파운드(1.81kg → 13.2h/kg).
                   1파운드(0.45kg) 정도의 작은 포장도 꼬박 하루 → 하한 24시간.
                   식품안전나라: 100g 정도 해동에 12시간 → 하한 12시간.
       [찬물 해동] USDA: 약 0.45kg은 1시간 이내, 1.4~1.8kg은 2~3시간,
                   통닭 0.45kg당 30분(66분/kg) → 66~90분/kg, 최소 30분~1시간.
                   물은 30분마다 교체. 국내 위생 기준: 흐르는 물 해동 4시간 이내.
       [전자레인지] 제조사 해동 안내(700W 해동 모드): 300g 2~3분 · 600g 5~7분
                   → 100g당 0.8~1.15분(밀도 높은 고기·닭), 얇은 슬라이스·해산물 0.6~0.9분.
                   냉동밥(재가열): 600W 1인분 150~160g 약 3분(Tiger) → 100g당 1.8~2.2분.
   · 안전 기준: 냉장 0~5°C · 냉동 -18°C 이하 · 위험 온도대 5~60°C(USDA 40~140°F) ·
     실온 2시간 이내(32°C 이상 더우면 1시간) · 해동 후 조리 시까지 냉장 ·
     한 번 해동한 식품 재냉동 금지(식품공전, 분할 목적 예외만) ·
     냉장 해동은 USDA 기준 조리 없이 재냉동 가능(품질 저하), 찬물·전자레인지 해동은 완전히 조리한 뒤에만.
   · 수치는 가정용 냉장고(0~5°C)·일반적인 두께 기준의 어림값입니다. 제품 포장의 해동 안내가 항상 우선입니다.
   ========================================================= */
window.DEFROST_DATA = {
  version: "2026.12.30",
  updated: "2026-12-30",

  limits: { weightMin: 100, weightMax: 2000, weightStep: 50 },
  defaults: { food: "chicken_breast", weight: 500, method: "fridge" },

  /* 공통 시간 계수 — 위 공식의 숫자를 그대로 둡니다 */
  rates: {
    fridge: { minHPerKg: 10.6, maxHPerKg: 13.2, floorMinH: 12, floorMaxH: 24 },
    coldwater: { minMinPerKg: 66, maxMinPerKg: 90, floorMinMin: 30, floorMaxMin: 60, limitH: 4 },
    /* 전자레인지 기본값(100g당 분) — 식재료별 mw 값이 있으면 그쪽을 씁니다 */
    microwave: { minPer100: 0.8, maxPer100: 1.15, maxRecommendedG: 600, roundSec: 10 }
  },

  /* 해동 방법 3종 */
  methods: [
    { id: "fridge", label: "냉장 해동", short: "냉장", emoji: "🧊",
      where: "냉장실 0~5°C",
      desc: "가장 안전한 기본 방법 — 시간이 가장 오래 걸려요",
      basis: "24시간마다 5파운드(2.27kg) · 작은 포장도 하루 · 100g에 12시간(USDA·식약처)" },
    { id: "coldwater", label: "찬물 해동", short: "찬물", emoji: "💧",
      where: "찬 수돗물 21°C 이하",
      desc: "빠르지만 물을 30분마다 갈아야 해요",
      basis: "0.45kg 1시간 이내 · 1.4~1.8kg 2~3시간 · 통닭 0.45kg당 30분(USDA)" },
    { id: "microwave", label: "전자레인지 해동", short: "전자레인지", emoji: "⚡",
      where: "해동 모드 · 700W 기준",
      desc: "가장 빠르지만 해동 직후 바로 조리해야 해요",
      basis: "700W 해동 모드 300g 2~3분 · 600g 5~7분(제조사) · 냉동밥 150g 3분(재가열)" }
  ],

  /* 식재료 갈래(칩 필터 · 쿠팡 추천 묶음) */
  groups: [
    { id: "meat", label: "고기", emoji: "🥩" },
    { id: "poultry", label: "닭·가금", emoji: "🍗" },
    { id: "seafood", label: "해산물", emoji: "🐟" },
    { id: "cooked", label: "밥·떡·반찬", emoji: "🍚" },
    { id: "bakery", label: "빵", emoji: "🍞" }
  ],

  /* 식재료 12종
     · useAfter: 해동 후 냉장 보관하며 조리해야 하는 기간(USDA Leftovers·The Big Thaw: 붉은 고기 덩어리 3~5일, 다진 고기·가금·해산물 1~2일, 조리한 남은 음식 3~4일)
     · cook: 조리 기준 온도(식약처: 육류 중심 75°C, 어패류 85°C에서 1분 이상 / USDA: 스테이크 63°C·다진 고기 71°C·가금 74°C)
     · mw: 전자레인지 100g당 분 [최소, 최대]
     · notes: 방법별 주의 문구(품질·안전) */
  foods: [
    { id: "beef_block", name: "소고기 덩어리", emoji: "🥩", group: "meat",
      desc: "수육·스테이크·로스트·찜용 덩어리",
      useAfter: "3~5일", mw: [0.8, 1.15],
      cook: "중심 75°C 이상 — 스테이크는 63°C 후 3분 휴지(USDA)",
      notes: {},
      tips: [
        "핏물은 키친타월로 닦고, 한 번 쓸 만큼씩 나눠 얼리면 해동이 훨씬 빨라요.",
        "2cm 넘는 두꺼운 덩어리는 전자레인지보다 냉장·찬물 해동이 고르게 녹아요."
      ] },
    { id: "beef_slice", name: "소고기 슬라이스", emoji: "🥩", group: "meat",
      desc: "불고기·국거리·장조림용 얇은 고기",
      useAfter: "1~2일", mw: [0.6, 0.9],
      cook: "중심 75°C 이상",
      notes: {},
      tips: [
        "슬라이스는 얇아서 찬물 해동이 빠르고, 반쯤 녹으면 바로 볶아도 좋아요.",
        "전자레인지 해동은 겹치지 않게 펼쳐 담아야 가장자리가 익지 않아요."
      ] },
    { id: "pork_block", name: "돼지고기 덩어리", emoji: "🐖", group: "meat",
      desc: "목살·수육·보쌈·찌개용 덩어리",
      useAfter: "3~5일", mw: [0.8, 1.15],
      cook: "중심 75°C 이상",
      notes: {},
      tips: [
        "돼지고기는 중심까지 잘 익혀야 해요 — 수육은 중심 75°C 이상을 확인하세요.",
        "덩어리째 얼렸다면 냉동 전 소분만 해 둬도 해동 시간이 절반으로 줄어요."
      ] },
    { id: "pork_slice", name: "돼지고기 슬라이스", emoji: "🥓", group: "meat",
      desc: "삼겹살·대패·불고기용 슬라이스",
      useAfter: "1~2일", mw: [0.6, 0.9],
      cook: "중심 75°C 이상",
      notes: {},
      tips: [
        "대패삼겹살은 얼린 채로 바로 구워도 좋아요 — 녹이면 뭉쳐요.",
        "삼겹살·목살 구이용은 냉장 해동 후 키친타월로 물기를 닦으면 덜 튀어요."
      ] },
    { id: "chicken_breast", name: "닭가슴살", emoji: "🍗", group: "poultry",
      desc: "닭가슴살·안심",
      useAfter: "1~2일", mw: [0.8, 1.15],
      cook: "중심 75°C 이상 (가장 두꺼운 곳)",
      notes: {},
      tips: [
        "닭가슴살은 얇아서 500g이면 찬물 약 35분~1시간이면 충분해요.",
        "전자레인지 해동은 가장자리부터 익기 쉬워 1분씩 끊어 뒤집어 주세요.",
        "해동 후에는 1~2일 안에 조리 — 가금류는 보관 기간이 짧아요(USDA)."
      ] },
    { id: "whole_chicken", name: "통닭·닭다리", emoji: "🍗", group: "poultry",
      desc: "뼈 있는 닭 한 마리·닭다리",
      useAfter: "1~2일", mw: [0.9, 1.25],
      cook: "중심 75°C 이상 (가슴·넓적다리 가장 두꺼운 곳)",
      notes: {
        microwave: "뼈 있는 통닭은 전자레인지 해동을 권하지 않아요 — 겉만 익고 속은 얼 수 있어요. 꼭 필요하면 해동 모드로 짧게 끊어 돌리고 바로 구워요."
      },
      tips: [
        "통닭은 1.8~2.3kg이면 냉장 하루 꼬박이 기준이에요(USDA: 24시간/4~5파운드).",
        "속에 든 내장·목 부분을 먼저 꺼내고 해동하면 더 고르게 녹아요."
      ] },
    { id: "fish", name: "생선 (고등어·연어·조기)", emoji: "🐟", group: "seafood",
      desc: "토막·필렛·스테이크",
      useAfter: "1~2일", mw: [0.6, 0.9],
      cook: "중심 85°C에서 1분 이상 (식약처)",
      notes: {
        microwave: "생선은 전자레인지에서 살이 먼저 익어 질감이 무너지기 쉬워요 — 1분씩 짧게 끊고 바로 굽거나 조려요."
      },
      tips: [
        "비린내를 줄이려면 밀봉한 채 찬물에 20~30분 담갔다가 키친타월로 물기를 닦아요.",
        "조갯살·생선 토막은 국·찌개에 언 채로 바로 넣어도 괜찮아요."
      ] },
    { id: "shrimp_shellfish", name: "새우·조개살", emoji: "🦐", group: "seafood",
      desc: "껍질 새우·조갯살·바지락살",
      useAfter: "1~2일", mw: [0.5, 0.8],
      cook: "중심 85°C에서 1분 이상 (식약처)",
      notes: {
        microwave: "새우·조개살은 전자레인지 해동이 가장 질감을 망치기 쉬워요 — 찬물에 20~30분이 빠르고 안전해요."
      },
      tips: [
        "새우는 껍질째 밀봉해 찬물에 담그면 20~30분이면 탱탱하게 녹아요.",
        "해동한 새우는 물러지기 쉬워 당일 안에 조리하세요."
      ] },
    { id: "rice", name: "냉동밥", emoji: "🍚", group: "cooked",
      desc: "1인분 포장 냉동밥·볶음밥",
      useAfter: "3~4일", mw: [1.8, 2.2],
      cook: "중심 75°C 이상 — 충분히 뜨겁게",
      notes: {
        fridge: "냉동밥을 냉장 해동하면 전분 노화로 딱딱해져요 — 전자레인지 재가열(600~700W, 1인분 150~160g 약 3분)을 권장해요.",
        coldwater: "밥은 찬물 해동을 권하지 않아요 — 물러져요. 전자레인지 재가열이나 찜기로 데우세요.",
        microwave: "해동 모드보다 일반 재가열이 좋아요 — 600W 기준 30초~1분 돌려 밥알을 풀고, 랩·뚜껑을 덮어 2분 더(1인분 150~160g 약 3분)."
      },
      tips: [
        "랩이나 전자레인지용 뚜껑을 덮고 데우면 밥이 마르지 않아요.",
        "마른 느낌이 들면 물 한 숟갈을 뿌려요. 한 번 해동한 밥은 다시 얼리지 마세요."
      ] },
    { id: "tteok", name: "떡 (떡국떡·가래떡)", emoji: "🍡", group: "cooked",
      desc: "떡국떡·가래떡·떡볶이떡",
      useAfter: "1~2일", mw: [1.0, 1.5],
      cook: "충분히 뜨겁게 — 떡국·떡볶이는 끓여요",
      notes: {
        fridge: "떡도 냉장 해동은 전분 노화로 더 딱딱해져요 — 전자레인지·찜기·물에 담그기를 권장해요.",
        coldwater: "떡은 찬물에 오래 담그면 부스러질 수 있어요 — 밀봉해서 짧게 담그거나 전자레인지로 데우세요.",
        microwave: "전자레인지에 넣기 전 물을 살짝 적시거나 젖은 키친타월·뚜껑을 덮고 20~30초씩 끊어서 확인해요."
      },
      tips: [
        "냉동 떡국떡은 끓는 물에 10~20분 담가 두면 말랑해져요(농촌진흥청). 단, 고기·생선 해동에 뜨거운 물은 금지예요.",
        "떡은 0~4°C 냉장에서 전분 노화가 가장 빨라요 — 냉장 보관 대신 냉동 보관하세요."
      ] },
    { id: "bread", name: "식빵·베이글", emoji: "🍞", group: "bakery",
      desc: "식빵·베이글·모닝빵",
      useAfter: "실온 1~2일", mw: [0.2, 0.5],
      cook: "냉동 상태로 토스터·에어프라이어 160~180°C 3~5분",
      notes: {
        fridge: "빵을 냉장 해동하면 전분 노화로 더 딱딱해져요 — 실온 해동이나 냉동 상태로 토스터·에어프라이어에 바로 구우세요.",
        coldwater: "빵은 찬물 해동을 권하지 않아요 — 눅눅해져요. 실온 해동·토스터·에어프라이어를 쓰세요.",
        microwave: "전자레인지에 오래 돌리면 빵이 질겨져요 — 10~20초씩 짧게 녹인 뒤 토스터·에어프라이어로 마무리하세요."
      },
      tips: [
        "크림·우유가 든 빵은 실온 해동을 피하고 냉장 해동 후 빨리 먹어요(일반 빵은 실온 해동 가능, NCHFP).",
        "식빵은 냉동 상태 그대로 토스터에 넣어도 바삭하게 구워져요."
      ] },
    { id: "soup_container", name: "국·찌개·반찬 용기", emoji: "🍲", group: "cooked",
      desc: "소분해 얼린 국·찌개·반찬",
      useAfter: "3~4일", mw: [1.0, 1.5],
      cook: "국물은 끓어오를 때까지, 중심 75°C 이상",
      notes: {
        microwave: "넓은 용기에 옮겨 1~2분씩 끊어 저어요 — 해동 후 반드시 끓이거나 75°C 이상으로 재가열하세요."
      },
      tips: [
        "언 채로 냄비에 바로 끓여도 돼요 — 조리 시간이 약 1.5배(50% 더) 걸려요(USDA).",
        "국물·찌개는 100ml 얇게 얼릴수록 빨리 녹아요."
      ] }
  ],

  /* 빠른 선택 4종 */
  presets: [
    { id: "chicken500-fridge", food: "chicken_breast", weight: 500, method: "fridge",
      label: "닭가슴살 500g · 냉장", short: "닭가슴살 500g 냉장" },
    { id: "pork500-cold", food: "pork_slice", weight: 500, method: "coldwater",
      label: "돼지고기 슬라이스 500g · 찬물", short: "삼겹살 500g 찬물" },
    { id: "beef2k-fridge", food: "beef_block", weight: 2000, method: "fridge",
      label: "소고기 덩어리 2kg · 냉장", short: "소 2kg 냉장" },
    { id: "rice200-mw", food: "rice", weight: 200, method: "microwave",
      label: "냉동밥 200g · 전자레인지", short: "냉동밥 200g 전자레인지" }
  ],

  /* 방법별 안전 체크리스트(토큰: {weight} {time} {after} {cook}) */
  checklists: {
    fridge: [
      "냉장실 0~5°C 확인 — 냉장 해동이 가장 안전한 기본 방법이에요(USDA·식약처).",
      "접시·밀폐용기에 담아 냉장실 맨 아래 칸에 — 육즙이 다른 음식에 떨어지지 않게(USDA).",
      "다른 음식과 겹치지 않게 두고, 해동 중·해동 후까지 0~5°C를 유지해요.",
      "가운데를 눌러 말랑하고 얼음이 없으면 완료 — {weight} 기준 {time}.",
      "해동 후에는 {after} 안에 조리하고, 조리 전까지 냉장 보관해요."
    ],
    coldwater: [
      "물이 새지 않는 지퍼백·용기에 밀봉 — 물이 스며들면 맛·위생이 떨어져요(USDA).",
      "찬 수돗물(21°C 이하)에 완전히 잠기게 — 뜨거운 물·미지근한 물 금지.",
      "30분마다 물을 새로 갈아요 — 한 번에 한 시간 넘게 두지 않아요(USDA).",
      "다 녹으면 바로 조리 — 조리 전까지 상온에 두지 않아요.",
      "예상 {time} — 4시간을 넘으면 500g 이하로 나눠 해동해요(흐르는 물 해동 4시간 이내)."
    ],
    microwave: [
      "알루미늄 호일·금박 용기·스티로폼 트레이는 빼고 전자레인지용 접시에 담아요.",
      "해동 모드(또는 200~300W 저출력)로 1~2분씩 끊어서 돌려요.",
      "중간에 한 번 뒤집거나 섞어 열이 고르게 — 가장자리가 먼저 익지 않게.",
      "해동이 끝나면 바로 조리 — 일부가 이미 따뜻해져 익기 시작했을 수 있어요(USDA).",
      "예상 {time} ({weight}) — 600g 넘으면 나눠 해동하거나 냉장·찬물 해동으로."
    ]
  },

  /* 방법별 재냉동 안내 (결과 카드·복사 문구에 그대로 나갑니다) */
  refreeze: {
    fridge: "냉장 해동 직후라면 USDA는 조리 없이 재냉동해도 안전하다고 보지만(맛·식감 저하), 국내 식품공전은 한 번 해동한 냉동식품의 재냉동을 금지해요 — 해동한 만큼 다 조리해 쓰는 걸 권장해요.",
    coldwater: "찬물 해동한 식품은 완전히 조리한 뒤에만 재냉동할 수 있어요(USDA). 그냥 다시 얼리지 마세요.",
    microwave: "전자레인지 해동한 식품은 완전히 조리한 뒤에만 재냉동할 수 있어요(USDA). 해동 후 냉장고에 넣어 두고 나중에 쓰지 마세요."
  },

  /* 모든 계산에 함께 붙는 공통 주의·팁 */
  dangerNote: "위험 온도대 5~60°C — 세균이 가장 빨리 늘어요. 실온에 2시간 넘게 두지 마세요(32°C 이상 더우면 1시간). 조리대 위·뜨거운 물 해동은 금지예요(USDA·식약처).",
  tips: [
    "얼린 채로 바로 조리해도 안전해요 — 대신 조리 시간이 약 50% 더 걸려요(USDA).",
    "한 번에 쓸 만큼 소분해 얼리면 해동이 빠르고 재냉동 고민이 없어요(식품안전나라).",
    "해동한 음식은 조리 전까지 0~5°C 냉장 보관, 상온에 오래 두지 않아요(식품안전나라).",
    "전자레인지 해동은 기기 출력과 두께에 따라 달라요 — 설명서 해동 시간을 우선하고 1~2분씩 확인하세요.",
    "해동했어도 속까지 익혀야 해요 — 육류 중심 75°C 이상, 어패류 중심 85°C에서 1분 이상(식약처)."
  ],

  /* 공식 출처 — 전용 페이지 하단·복사 문구에 표기 */
  sources: [
    { id: "usda-big-thaw", label: "USDA FSIS — The Big Thaw: Safe Defrosting Methods", url: "https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/big-thaw-safe-defrosting-methods" },
    { id: "usda-basics", label: "USDA FSIS — Keep Food Safe! Food Safety Basics (냉장 40°F·냉동 0°F·조리 온도)", url: "https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/steps-keep-food-safe" },
    { id: "usda-danger", label: "USDA FSIS — Danger Zone 40°F–140°F", url: "https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/danger-zone-40f-140f" },
    { id: "usda-leftovers", label: "USDA FSIS — Leftovers and Food Safety", url: "https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety" },
    { id: "mfds-knowledge", label: "식품의약품안전처 식품안전나라 — 생선·고기 해동하기", url: "https://www.foodsafetykorea.go.kr/portal/board/boardDetail.do?bbs_no=bbs001&menu_grp=MENU_NEW01&menu_no=3120&ntctxt_no=21708" },
    { id: "mfds-freeze", label: "식품의약품안전처 식품안전나라 — 식품 냉동보관 요령", url: "https://www.foodsafetykorea.go.kr/portal/board/boardDetail.do?bbs_no=bbs001&menu_no=3120&ntctxt_no=21786" },
    { id: "mfds-2025", label: "식약처 보도자료(2025-08-01) — 냉장 5°C 이하·냉동 -18°C 이하, 육류 75°C·어패류 85°C 1분 이상", url: "https://www.mfds.go.kr/brd/m_99/down.do?data_tp=A&file_seq=2&seq=49241" },
    { id: "mfds-webzine", label: "식약처 열린마루 2024년 3월호 — 얼린 냉동고기 안전하게 해동하는 방법", url: "https://mfds.go.kr/webzine/202403/sub02.html" },
    { id: "foodcode", label: "식품공전(2026-10-01 시행) — 냉장 온도·21°C 이하 흐르는 물 해동, 해동 후 냉장, 재냉동 금지", url: "https://www.foodsafetykorea.go.kr/popup/safefoodlife/food/foodRvlv/foodRvlvDetail.do?rvlv_no=10253" },
    { id: "nchfp", label: "National Center for Home Food Preservation — Be Safe When Using Frozen Foods (빵 실온 해동)", url: "https://nchfp.uga.edu/blog/be-safe-when-using-frozen-foods" },
    { id: "tiger", label: "Tiger — 냉동밥 해동·재가열 요령 (600W 1인분 약 3분)", url: "https://www.tiger-corporation.com/ko/kor/magazine/weekly-tips/takitate50-11/" },
    { id: "manual", label: "전자레인지 제조사 해동 안내(700W 해동 모드 300g 2~3분·600g 5~7분)", url: "https://qr.skmagic.com/2019/model/MWO/MWO20EC2MDMS/Manual.htm" }
  ]
};
