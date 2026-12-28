/* =========================================================
   푸드픽 — 국·찌개 육수 황금 비율 & 인분 계산기 데이터 (BROTH_DATA)
   ---------------------------------------------------------
   · 기본 육수 12종 × 인분 1~10인분 × 진하기 3단계(연하게·보통·진하게)로
     물(ml)과 핵심 재료(멸치 마리·다시마·무·대파 등), 우리는 시간·불 세기·보관 팁을 계산합니다.
   · waterPerServing 은 1인분 국물 양(ml) — 기본 300ml(밥그릇 한 그릇 기준)입니다.
   · ingredients 의 amount 는 ‘1인분 · 보통’ 기준이고, 계산기가
     인분 × 진하기 factor(연하게 0.7 · 보통 1.0 · 진하게 1.35)를 곱합니다.
   · simmerMin 은 ‘보통’ 기준 우리는 시간(분), restMin 은 불을 끈 뒤 우려내는 시간(분)이고,
     진하기 strength.timePct(연하게 −20% · 보통 0 · 진하게 +20%)를 simmerMin 에만 적용합니다.
   · heatShort·heatNote 는 불 세기 안내입니다.
   · 수치는 일반 가정 조리 기준의 어림값입니다. 가격·브랜드는 넣지 않습니다.
   ========================================================= */
window.BROTH_DATA = {
  version: "2026.12.28",
  updated: "2026-12-28",

  limits: { servingsMin: 1, servingsMax: 10 },
  defaults: { broth: "anchovy", servings: 2, strength: "normal" },

  /* 진하기 3단계 — 재료 배율(factor)과 우리는 시간 가감(timePct) */
  strengths: [
    { id: "light", label: "연하게", short: "연하게", emoji: "💧",
      factor: 0.7, timePct: -0.2,
      desc: "재료 70% · 우리는 시간 20% 짧게 — 아이·순한 국물·밑국물용",
      tip: "연하게 낸 육수는 그대로 마시거나 아이 음식·순한 국물에 좋아요. 간은 먹기 직전에 조금만 더해요." },
    { id: "normal", label: "보통", short: "보통", emoji: "👌",
      factor: 1.0, timePct: 0,
      desc: "기본 비율 그대로 — 국·찌개·전골 두루 쓰는 기본 육수",
      tip: "기본 비율이에요. 간은 하지 않고 낸 뒤 국·찌개에 맞춰 간장·소금으로 맞춰요." },
    { id: "rich", label: "진하게", short: "진하게", emoji: "🔥",
      factor: 1.35, timePct: 0.2,
      desc: "재료 135% · 우리는 시간 20% 더 — 찌개·전골·국밥 베이스용",
      tip: "진하게 낸 육수는 찌개·전골·국밥 베이스에 좋아요. 물을 조금 넣어 농도를 맞춰도 돼요." }
  ],

  /* 육수 갈래(칩 필터 · 쿠팡 추천 묶음) */
  groups: [
    { id: "anchovy", label: "멸치·다시마", emoji: "🐟" },
    { id: "veg", label: "채소·다시마", emoji: "🥬" },
    { id: "meat", label: "고기·사골", emoji: "🥩" },
    { id: "seafood", label: "해물·조개", emoji: "🦐" }
  ],

  /* 기본 육수 12종 */
  broths: [
    { id: "anchovy", name: "멸치·다시마 육수", emoji: "🐟", group: "anchovy",
      desc: "멸치와 다시마로 낸 맑고 시원한 기본 육수 — 찌개·국·어묵탕·떡만둣국",
      waterPerServing: 300, simmerMin: 15, restMin: 5,
      heat: "센 불 → 중불", heatShort: "중불 15분",
      heatNote: "센 불로 끓어오르면 중불로 줄이고 뚜껑을 살짝 연 채 끓여요. 다시마는 끓기 시작하면 건져내요.",
      ingredients: [
        { id: "anchovy", name: "국물용 멸치(중·소)", amount: 4, unit: "마리", note: "머리·내장 제거" },
        { id: "dashima", name: "다시마", amount: 1.5, unit: "g", note: "흰 가루는 감칠맛" },
        { id: "greenonion", name: "대파(흰 부분)", amount: 8, unit: "g", note: "굵게 썰어 넣기" }
      ],
      storage: "냉장 3일 · 냉동 2~3주",
      storageTip: "식힌 뒤 체에 밭쳐 밀폐 용기에 — 냉동은 300ml씩 얼려요.",
      tip: "멸치는 머리·내장을 떼고 마른 팬에 살짝 볶으면 비린내가 줄어요. 끓어오르면 중불로 줄여 15분 넘게 끓이지 않아야 쓴맛이 적어요.",
      uses: ["김치찌개", "된장찌개", "어묵탕", "떡만둣국"],
      steps: [
        "냄비에 물 {water}ml를 붓고 멸치 {anchovy}·다시마 {dashima}·대파 {greenonion}을 넣어요.",
        "센 불로 끓어오르면 중불로 줄여 {simmerText} 끓여요 — 다시마는 끓기 시작하면 건져요.",
        "불을 끄고 {rest}분 그대로 두어 우려낸 뒤 체에 밭쳐 건더기를 건져요.",
        "간은 하지 않고 그대로 두었다가 국·찌개에 맞춰 간장·소금으로 맞춰요."
      ] },

    { id: "anchovy-radish", name: "멸치·무·다시마 육수", emoji: "🥬", group: "anchovy",
      desc: "무를 함께 넣어 더 시원하고 깔끔한 멸치 육수 — 국·찌개·미역국·수제비",
      waterPerServing: 300, simmerMin: 18, restMin: 5,
      heat: "센 불 → 중불", heatShort: "중불 18분",
      heatNote: "센 불로 끓어오르면 중불로 줄여요. 무가 투명해질 때까지 우려요.",
      ingredients: [
        { id: "anchovy", name: "국물용 멸치(중·소)", amount: 4, unit: "마리", note: "머리·내장 제거" },
        { id: "dashima", name: "다시마", amount: 2, unit: "g", note: "끓으면 건져내기" },
        { id: "radish", name: "무", amount: 25, unit: "g", note: "나박썰기" },
        { id: "greenonion", name: "대파(흰 부분)", amount: 8, unit: "g", note: "굵게 썰어 넣기" },
        { id: "onion", name: "양파", amount: 8, unit: "g", note: "반으로 썰기" }
      ],
      storage: "냉장 3일 · 냉동 2~3주",
      storageTip: "무·대파를 건져낸 뒤 밀폐 용기에 — 냉동은 300ml씩 얼려요.",
      tip: "무는 나박하게 썰수록 국물이 빨리 우러나요. 무를 넣으면 단맛이 살아 소금·간장을 줄일 수 있어요.",
      uses: ["김치찌개", "미역국", "칼국수", "수제비"],
      steps: [
        "냄비에 물 {water}ml, 멸치 {anchovy}, 다시마 {dashima}, 무 {radish}, 대파 {greenonion}, 양파 {onion}을 넣어요.",
        "센 불로 끓어오르면 중불로 줄여 {simmerText} 끓여요 — 다시마는 끓기 시작하면 건져요.",
        "불을 끄고 {rest}분 그대로 두어 우려낸 뒤 체에 밭쳐 건더기를 건져요.",
        "간은 하지 않고 그대로 두었다가 국·찌개에 맞춰 간장·소금으로 맞춰요."
      ] },

    { id: "kalguksu", name: "칼국수·잔치국수 멸치 육수", emoji: "🍜", group: "anchovy",
      desc: "멸치와 무를 넉넉히 넣어 진하게 우린 국수용 육수 — 칼국수·잔치국수·수제비·떡국",
      waterPerServing: 300, simmerMin: 25, restMin: 5,
      heat: "센 불 → 중불", heatShort: "중불 25분",
      heatNote: "센 불로 끓어오르면 중불로 줄여 25분 우려요. 국물이 줄면 뜨거운 물을 보충해요.",
      ingredients: [
        { id: "anchovy", name: "국물용 멸치(중·소)", amount: 6, unit: "마리", note: "머리·내장 제거" },
        { id: "dashima", name: "다시마", amount: 2, unit: "g", note: "끓으면 건져내기" },
        { id: "radish", name: "무", amount: 30, unit: "g", note: "나박썰기" },
        { id: "greenonion", name: "대파(흰 부분)", amount: 12, unit: "g", note: "굵게 썰어 넣기" },
        { id: "onion", name: "양파", amount: 10, unit: "g", note: "반으로 썰기" },
        { id: "shrimp", name: "건새우", amount: 1.5, unit: "g", note: "선택 — 구수함 추가" }
      ],
      storage: "냉장 3일 · 냉동 2~3주",
      storageTip: "국수용 육수는 체에 밭친 뒤 300ml씩 소분해 얼리면 국수 한 그릇씩 쓰기 좋아요.",
      tip: "국수용 육수는 멸치를 1인분 6마리로 넉넉히 넣고 중불에서 25분 우려요. 잔치국수는 국간장·소금으로 맑게 간해요.",
      uses: ["칼국수", "잔치국수", "수제비", "떡국"],
      steps: [
        "냄비에 물 {water}ml, 멸치 {anchovy}, 다시마 {dashima}, 무 {radish}, 대파 {greenonion}, 양파 {onion}, 건새우 {shrimp}을 넣어요.",
        "센 불로 끓어오르면 중불로 줄여 {simmerText} 끓여요 — 다시마는 끓기 시작하면 건져요.",
        "불을 끄고 {rest}분 그대로 두어 우려낸 뒤 체에 밭쳐 건더기를 건져요.",
        "국수·수제비를 끓일 때는 육수에 국간장·소금으로 간을 맞춰요."
      ] },

    { id: "veggie", name: "채소 육수", emoji: "🥕", group: "veg",
      desc: "다시마·무·양파·대파·당근·표고로 낸 채식 육수 — 국·찌개·우동·라면",
      waterPerServing: 300, simmerMin: 20, restMin: 5,
      heat: "중불 → 약불", heatShort: "약불 20분",
      heatNote: "중불로 끓어오르면 약불로 줄여 뭉근하게 우려요. 다시마는 끓기 시작하면 건져요.",
      ingredients: [
        { id: "dashima", name: "다시마", amount: 2.5, unit: "g", note: "미지근한 물에 먼저 불리기" },
        { id: "radish", name: "무", amount: 25, unit: "g", note: "나박썰기" },
        { id: "onion", name: "양파", amount: 20, unit: "g", note: "굵게 썰기" },
        { id: "greenonion", name: "대파(흰 부분)", amount: 12, unit: "g", note: "굵게 썰기" },
        { id: "carrot", name: "당근", amount: 8, unit: "g", note: "얇게 썰기" },
        { id: "mushroom", name: "건표고", amount: 3, unit: "g", note: "불린 물까지 함께" }
      ],
      storage: "냉장 3~4일 · 냉동 2~3주",
      storageTip: "채소 육수는 냉장 3~4일까지 버텨요. 끓여서 식힌 뒤 밀폐 용기에 담아요.",
      tip: "채소 육수는 미지근한 물에 다시마·표고를 30분 불려 두면 맛이 깊어져요. 끓는 물에 다시마를 오래 끓이면 점성이 생겨요.",
      uses: ["된장찌개", "미역국", "라면", "우동"],
      steps: [
        "다시마 {dashima}·건표고 {mushroom}은 미지근한 물에 30분 불려요(불린 물도 함께 써요).",
        "냄비에 물 {water}ml와 무 {radish}, 양파 {onion}, 대파 {greenonion}, 당근 {carrot}, 불린 다시마·표고를 넣어요.",
        "중불로 끓어오르면 약불로 줄여 {simmerText} 우려요 — 다시마는 끓기 시작하면 건져요.",
        "불을 끄고 {rest}분 두었다가 체에 밭쳐 건더기를 건져요."
      ] },

    { id: "mushroom", name: "표고·다시마 육수", emoji: "🍄", group: "veg",
      desc: "건표고와 다시마로 낸 맑고 감칠맛 도는 채식 육수 — 국·찌개·조림·라면",
      waterPerServing: 300, simmerMin: 20, restMin: 10,
      heat: "중불 → 약불", heatShort: "약불 20분",
      heatNote: "중불로 끓어오르면 약불로 줄여 우려요. 불을 끈 뒤 10분 더 두면 감칠맛이 올라와요.",
      ingredients: [
        { id: "mushroom", name: "건표고", amount: 5, unit: "g", note: "찬물에 불리기" },
        { id: "dashima", name: "다시마", amount: 2.5, unit: "g", note: "끓으면 건져내기" },
        { id: "radish", name: "무", amount: 15, unit: "g", note: "나박썰기" },
        { id: "onion", name: "양파", amount: 10, unit: "g", note: "굵게 썰기" },
        { id: "greenonion", name: "대파(흰 부분)", amount: 8, unit: "g", note: "굵게 썰기" }
      ],
      storage: "냉장 3~4일 · 냉동 2~3주",
      storageTip: "표고 향이 진해 냉장 3~4일까지 OK — 냉동은 300ml씩 얼려요.",
      tip: "건표고는 밤새 찬물에 불리면 감칠맛이 훨씬 많이 나와요. 불린 물까지 함께 끓여요.",
      uses: ["된장찌개", "미역국", "조림", "라면"],
      steps: [
        "건표고 {mushroom}은 찬물에 2시간 이상(가능하면 밤새) 불려요. 불린 물은 버리지 마세요.",
        "냄비에 물 {water}ml, 불린 물, 다시마 {dashima}, 무 {radish}, 양파 {onion}, 대파 {greenonion}을 넣어요.",
        "중불로 끓어오르면 약불로 줄여 {simmerText} 우려요 — 다시마는 끓기 시작하면 건져요.",
        "불을 끄고 {rest}분 그대로 두어 우려낸 뒤 체에 밭쳐요."
      ] },

    { id: "katsuo", name: "다시마·가쓰오 육수", emoji: "🍥", group: "veg",
      desc: "다시마와 가쓰오부시로 낸 맑은 우동·메밀 육수 — 우동·메밀·오뎅·계란찜",
      waterPerServing: 300, simmerMin: 10, restMin: 2,
      heat: "중불(끓기 직전 70~80°C)", heatShort: "중불 10분",
      heatNote: "끓게 하지 않고 70~80°C(가장자리에 작은 기포)에서 10분 우려요. 불을 끈 뒤 가쓰오부시를 넣어 2분만 우려요.",
      ingredients: [
        { id: "dashima", name: "다시마", amount: 3, unit: "g", note: "표면 흰 가루는 감칠맛" },
        { id: "katsuo", name: "가쓰오부시", amount: 4, unit: "g", note: "불 끈 뒤 마지막에" }
      ],
      storage: "냉장 2일 · 냉동 2주",
      storageTip: "가쓰오 향은 금방 날아가니 냉장 2일 안에 쓰고, 남으면 300ml씩 얼려요.",
      tip: "다시마를 넣고 70~80°C에서 10분 우려낸 뒤 불을 끄고 가쓰오부시를 넣어 2분만 우려요. 끓이면 비린맛·쓴맛이 나요.",
      uses: ["우동", "메밀소바", "오뎅탕", "계란찜"],
      steps: [
        "냄비에 물 {water}ml와 다시마 {dashima}을 넣고 중불에서 끓기 직전(70~80°C)까지 올려요.",
        "작은 기포가 올라오면 {simmerText} 더 우려낸 뒤 다시마를 건져요. (끓이지 않아요)",
        "불을 끄고 가쓰오부시 {katsuo}을 넣어 {rest}분만 우려낸 뒤 체에 밭쳐요.",
        "맑게 간하려면 국간장·맛술·소금을 조금씩 넣어요."
      ] },

    { id: "sagol", name: "사골 육수 (소)", emoji: "🍖", group: "meat",
      desc: "소 사골을 오래 뭉근히 끓인 뽀얀 육수 — 곰탕·떡국·우거지국·설렁탕",
      waterPerServing: 300, simmerMin: 240, restMin: 10,
      heat: "센 불 → 중불 → 약불", heatShort: "약불 4시간",
      heatNote: "한 번 끓어오르면 중불 30분, 이후 약불로 뭉근히 끓여요. 물이 줄면 뜨거운 물을 보충해요.",
      ingredients: [
        { id: "sagol", name: "사골(소)", amount: 60, unit: "g", note: "핏물 빼고 데치기" },
        { id: "onion", name: "양파", amount: 10, unit: "g", note: "반으로 썰기" },
        { id: "greenonion", name: "대파(흰 부분)", amount: 10, unit: "g", note: "굵게 썰기" },
        { id: "garlic", name: "마늘", amount: 3, unit: "g", note: "편으로 썰기" },
        { id: "ginger", name: "생강", amount: 1, unit: "g", note: "얇게 썰기" }
      ],
      storage: "냉장 3~4일 · 냉동 2~3개월",
      storageTip: "사골 육수는 한 번에 많이 끓여 300ml씩 얼려 두면 국·떡국에 쓰기 좋아요.",
      tip: "사골은 찬물에 2~3시간 피를 빼고 한 번 끓여 데친 뒤 새 물로 끓여야 잡내가 적어요. 끓는 동안 물이 줄면 뜨거운 물을 보충해요.",
      uses: ["곰탕", "떡국", "우거지국", "설렁탕"],
      steps: [
        "사골 {sagol}은 찬물에 2~3시간 담가 핏물을 빼고, 끓는 물에 5분 데쳐 헹궈요.",
        "냄비에 사골과 물 {water}ml, 양파 {onion}, 대파 {greenonion}, 마늘 {garlic}, 생강 {ginger}을 넣어요.",
        "센 불로 끓어오르면 중불 30분 → 약불로 줄여 {simmerText} 뭉근히 끓여요. 물이 줄면 뜨거운 물을 보충해요.",
        "불을 끄고 {rest}분 두었다가 체에 밭쳐 건더기와 기름을 걷어요.",
        "간은 하지 않고 국·떡국에 맞춰 소금·국간장으로 맞춰요."
      ] },

    { id: "beef", name: "소고기 맑은 육수", emoji: "🥩", group: "meat",
      desc: "양지와 무를 넣고 맑게 낸 소고기 육수 — 떡국·미역국·칼국수·국밥",
      waterPerServing: 300, simmerMin: 30, restMin: 5,
      heat: "센 불 → 중불", heatShort: "중불 30분",
      heatNote: "센 불로 끓어오르면 중불로 줄이고 거품을 걷어요. 불을 끈 뒤 5분 두면 맑아져요.",
      ingredients: [
        { id: "beef", name: "소고기 양지", amount: 50, unit: "g", note: "핏물 빼기" },
        { id: "radish", name: "무", amount: 30, unit: "g", note: "나박썰기" },
        { id: "greenonion", name: "대파(흰 부분)", amount: 10, unit: "g", note: "굵게 썰기" },
        { id: "onion", name: "양파", amount: 10, unit: "g", note: "반으로 썰기" },
        { id: "garlic", name: "마늘", amount: 2, unit: "g", note: "편으로 썰기" }
      ],
      storage: "냉장 3일 · 냉동 2~3주",
      storageTip: "건진 고기는 얇게 썰어 담고, 국물은 식혀 기름을 걷은 뒤 보관해요.",
      tip: "고기는 찬물에 30분 담가 핏물을 빼고, 끓어오를 때 올라오는 거품을 걷어야 국물이 맑아요. 양지는 익은 뒤 건져 얇게 썰어 고명으로 올려요.",
      uses: ["떡국", "미역국", "칼국수", "국밥"],
      steps: [
        "소고기 양지 {beef}은 찬물에 30분 담가 핏물을 빼요. 무 {radish}, 대파 {greenonion}, 양파 {onion}, 마늘 {garlic}도 준비해요.",
        "냄비에 물 {water}ml와 양지·채소를 넣고 센 불로 끓어요. 끓어오르면 올라오는 거품을 걷어요.",
        "중불로 줄여 {simmerText} 끓여요. 양지는 익으면 건져 얇게 썰어요.",
        "불을 끄고 {rest}분 두었다가 체에 밭쳐 기름을 걷어요.",
        "간은 하지 않고 떡국·미역국에 맞춰 국간장·소금으로 맞춰요."
      ] },

    { id: "chicken", name: "닭 육수", emoji: "🍗", group: "meat",
      desc: "닭과 채소로 낸 담백한 육수 — 삼계탕·닭칼국수·닭죽·전골",
      waterPerServing: 300, simmerMin: 40, restMin: 10,
      heat: "센 불 → 중불 → 약불", heatShort: "중불 40분",
      heatNote: "센 불로 끓어오르면 거품을 걷고 중불로 줄여요. 20분 뒤 약불로 줄여 뭉근히 끓여요.",
      ingredients: [
        { id: "chicken", name: "닭(반 마리 기준)", amount: 75, unit: "g", note: "껍질은 벗기기" },
        { id: "onion", name: "양파", amount: 15, unit: "g", note: "반으로 썰기" },
        { id: "greenonion", name: "대파(흰 부분)", amount: 10, unit: "g", note: "굵게 썰기" },
        { id: "garlic", name: "마늘", amount: 3, unit: "g", note: "편으로 썰기" },
        { id: "ginger", name: "생강", amount: 1, unit: "g", note: "얇게 썰기" }
      ],
      storage: "냉장 3일 · 냉동 2~3주",
      storageTip: "식혀 기름을 걷은 뒤 보관해요. 냉동은 300ml씩 얼려요.",
      tip: "닭은 끓어오른 뒤 거품을 걷고 중불에서 끓여야 탁해지지 않아요. 닭껍질을 걷어내면 기름이 적어요.",
      uses: ["삼계탕", "닭칼국수", "닭죽", "전골"],
      steps: [
        "닭 {chicken}은 껍질을 벗기고 찬물에 10분 담가 핏물을 빼요. 양파 {onion}, 대파 {greenonion}, 마늘 {garlic}, 생강 {ginger}도 준비해요.",
        "냄비에 닭·채소와 물 {water}ml을 넣고 센 불로 끓어요. 끓어오르면 올라오는 거품을 걷어요.",
        "중불로 줄여 20분, 약불로 줄여 {simmerText} 뭉근히 끓여요.",
        "불을 끄고 {rest}분 두었다가 체에 밭쳐 기름을 걷어요.",
        "간은 하지 않고 삼계탕·닭죽에 맞춰 소금으로 맞춰요."
      ] },

    { id: "clam", name: "바지락·조개 육수", emoji: "🐚", group: "seafood",
      desc: "바지락으로 낸 시원하고 개운한 조개 육수 — 칼국수·수제비·된장찌개·조개탕",
      waterPerServing: 300, simmerMin: 12, restMin: 3,
      heat: "중불", heatShort: "중불 12분",
      heatNote: "중불로 끓여 입을 벌리면 불을 줄여요. 오래 끓이면 조개 살이 질겨져요.",
      ingredients: [
        { id: "clam", name: "바지락", amount: 60, unit: "g", note: "소금물 30~60분 해감" },
        { id: "dashima", name: "다시마", amount: 1, unit: "g", note: "끓기 시작하면 건져내기" },
        { id: "radish", name: "무", amount: 15, unit: "g", note: "얇게 썰기" },
        { id: "greenonion", name: "대파(흰 부분)", amount: 8, unit: "g", note: "굵게 썰기" }
      ],
      storage: "냉장 2일 · 냉동 2주",
      storageTip: "조개 육수는 냉장 2일 안에 쓰고, 남으면 바닥 침전물을 남기고 윗물만 얼려요.",
      tip: "바지락은 소금물(물 1L당 소금 1큰술)에 30~60분 해감해요. 입을 벌린 것만 쓰고, 육수는 끓인 뒤 체에 밭쳐 바닥 모래를 남겨요.",
      uses: ["바지락칼국수", "수제비", "된장찌개", "조개탕"],
      steps: [
        "바지락 {clam}은 소금물에 30~60분 해감하고 문질러 씻어요. 무 {radish}, 대파 {greenonion}도 준비해요.",
        "냄비에 물 {water}ml, 다시마 {dashima}, 무를 넣고 중불로 끓여요. 끓기 시작하면 다시마는 건져요.",
        "바지락을 넣고 입을 벌리기 시작하면 중불에서 {simmerText} 더 끓여요.",
        "불을 끄고 {rest}분 두었다가 체에 밭쳐 바닥 모래를 남기고 대파를 넣어요.",
        "간은 하지 않고 국·찌개에 맞춰 소금·간장으로 맞춰요."
      ] },

    { id: "shrimp", name: "건새우·다시마 육수", emoji: "🦐", group: "seafood",
      desc: "건새우와 다시마로 낸 구수하고 진한 육수 — 국·찌개·라면·떡국",
      waterPerServing: 300, simmerMin: 15, restMin: 5,
      heat: "센 불 → 중불", heatShort: "중불 15분",
      heatNote: "센 불로 끓어오르면 중불로 줄여요. 건새우가 떠오르면 불을 줄여요.",
      ingredients: [
        { id: "shrimp", name: "건새우", amount: 5, unit: "g", note: "마른 팬에 살짝 볶기" },
        { id: "dashima", name: "다시마", amount: 1.5, unit: "g", note: "끓으면 건져내기" },
        { id: "radish", name: "무", amount: 15, unit: "g", note: "나박썰기" },
        { id: "greenonion", name: "대파(흰 부분)", amount: 8, unit: "g", note: "굵게 썰기" },
        { id: "mushroom", name: "건표고", amount: 2, unit: "g", note: "선택 — 감칠맛 추가" }
      ],
      storage: "냉장 3일 · 냉동 2~3주",
      storageTip: "건새우 육수는 냉장 3일까지 — 냉동은 300ml씩 얼려요.",
      tip: "건새우는 마른 팬에 살짝 볶으면 비린내가 날아가고 향이 진해져요. 염분이 있으니 간은 간장·소금을 적게 해요.",
      uses: ["된장찌개", "김치찌개", "라면", "떡국"],
      steps: [
        "건새우 {shrimp}은 마른 팬에 1~2분 살짝 볶아 비린내를 날려요.",
        "냄비에 물 {water}ml, 건새우, 다시마 {dashima}, 무 {radish}, 대파 {greenonion}, 건표고 {mushroom}을 넣어요.",
        "센 불로 끓어오르면 중불로 줄여 {simmerText} 끓여요 — 다시마는 끓기 시작하면 건져요.",
        "불을 끄고 {rest}분 두었다가 체에 밭쳐요. 간은 간장·소금을 적게 해요."
      ] },

    { id: "haemul", name: "해물 육수 (해물칼국수·해물탕)", emoji: "🦑", group: "seafood",
      desc: "바지락·건새우·멸치·다시마를 함께 우린 진한 해물 육수 — 해물칼국수·해물탕·짬뽕",
      waterPerServing: 300, simmerMin: 18, restMin: 5,
      heat: "센 불 → 중불", heatShort: "중불 18분",
      heatNote: "센 불로 끓어오르면 중불로 줄여요. 바지락을 먼저 넣고 입을 벌리면 나머지 재료를 넣어요.",
      ingredients: [
        { id: "clam", name: "바지락", amount: 40, unit: "g", note: "소금물 30~60분 해감" },
        { id: "shrimp", name: "건새우", amount: 4, unit: "g", note: "마른 팬에 살짝 볶기" },
        { id: "anchovy", name: "국물용 멸치(중·소)", amount: 3, unit: "마리", note: "머리·내장 제거" },
        { id: "dashima", name: "다시마", amount: 2, unit: "g", note: "끓으면 건져내기" },
        { id: "radish", name: "무", amount: 20, unit: "g", note: "나박썰기" },
        { id: "greenonion", name: "대파(흰 부분)", amount: 10, unit: "g", note: "굵게 썰기" }
      ],
      storage: "냉장 2~3일 · 냉동 2주",
      storageTip: "해물 육수는 냉장 2~3일 안에 쓰고, 냉동은 300ml씩 얼려요.",
      tip: "해물 육수는 센 불에서 끓기 시작하면 중불로 줄여 18분 우려요. 바지락을 먼저 넣고 입을 벌리면 나머지 재료를 넣어도 좋아요.",
      uses: ["해물칼국수", "해물탕", "짬뽕", "해물찜"],
      steps: [
        "바지락 {clam}은 소금물에 30~60분 해감하고, 건새우 {shrimp}는 마른 팬에 살짝 볶아요.",
        "냄비에 물 {water}ml와 바지락을 먼저 넣고 중불로 끓여 입을 벌리면 나머지 재료(건새우·멸치 {anchovy}·다시마 {dashima}·무 {radish}·대파 {greenonion})를 넣어요.",
        "센 불로 끓어오르면 중불로 줄여 {simmerText} 끓여요 — 다시마는 끓기 시작하면 건져요.",
        "불을 끄고 {rest}분 두었다가 체에 밭쳐 바닥 모래를 남겨요.",
        "간은 하지 않고 해물칼국수·해물탕에 맞춰 소금·간장으로 맞춰요."
      ] }
  ],

  /* 빠른 선택 4종 */
  presets: [
    { id: "anchovy2", label: "멸치·다시마 2인분 · 보통", short: "멸치 2인분", broth: "anchovy", servings: 2, strength: "normal" },
    { id: "anchovy4rich", label: "멸치·다시마 4인분 · 진하게", short: "멸치 4인분 진하게", broth: "anchovy", servings: 4, strength: "rich" },
    { id: "kalguksu2", label: "칼국수 육수 2인분 · 보통", short: "칼국수 2인분", broth: "kalguksu", servings: 2, strength: "normal" },
    { id: "sagol6", label: "사골 육수 6인분 · 보통", short: "사골 6인분", broth: "sagol", servings: 6, strength: "normal" }
  ],

  tips: [
    "물이 끓기 전에 멸치·다시마를 넣고, 끓어오르면 중불로 줄여야 비린내와 쓴맛이 적어요.",
    "다시마는 끓는 물에 오래 끓이면 점액질이 나와 국물이 텁텁해져요. 끓기 시작하면 건져내세요.",
    "진하기는 재료 배율(연하게 70% · 보통 100% · 진하게 135%)과 우리는 시간(±20%)으로 조절해요. 물 양은 인분에 비례해요.",
    "육수는 식힌 뒤 체에 밭쳐 건더기를 건지고, 기름기가 뜨면 걷어내요.",
    "냉장 보관은 2~4일, 냉동은 2~3주가 기준이에요. 냉동은 1회분(300ml)씩 얼리면 쓰기 편해요.",
    "간은 국간장·소금·새우젓으로 마지막에 맞춰요. 육수 자체에는 간을 하지 않는 것이 기본이에요.",
    "멸치·다시마 육수는 건더기를 다시 한 번 우려내면(두 번째 우린 물) 덮밥·조림·국에 쓰기 좋아요."
  ]
};
