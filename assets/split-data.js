/* =========================================================
   푸드픽 — 회식·술자리 차등 정산 데이터 (SPLIT_DATA)
   ---------------------------------------------------------
   · 1·2·3차 차수별로 음식·안주 금액과 술·주류 금액을 나눠 담고,
     사람마다 '술 마심'과 '참석한 차수'를 체크해 차등 정산합니다.
   · 금액은 2026년 서울·수도권 회식·술자리 기준의 대략값이라
     실제 영수증과 다를 수 있습니다.
   ========================================================= */
window.SPLIT_DATA = {
  version: "2026.12.22",
  updated: "2026-12-22",

  limits: {
    people: { min: 2, max: 8 },
    amountMax: 9999999,
    nameMax: 10
  },

  defaults: {
    people: 4,
    names: ["", "", "", ""],
    drink: [true, true, true, false],
    attend: [
      [true, true, true],
      [true, true, true],
      [true, true, true],
      [true, true, false]
    ],
    rounds: [
      { on: true, food: "120000", drink: "0" },
      { on: true, food: "23000", drink: "30000" },
      { on: true, food: "15000", drink: "18000" }
    ]
  },

  /* 차수 정의 — 1차 식사 · 2차 안주와 술 · 3차 마무리 */
  rounds: [
    { id: 1, label: "1차", title: "1차 · 저녁 식사", emoji: "🍖",
      hint: "고기·식사 위주. 1차에는 술을 안 마시는 경우가 많아 술값은 0원으로 둬도 돼요." },
    { id: 2, label: "2차", title: "2차 · 안주와 술", emoji: "🍗",
      hint: "안주(음식)와 술을 나눠서 넣으면 술 마신 사람끼리만 술값을 나눠요." },
    { id: 3, label: "3차", title: "3차 · 마무리 한 잔", emoji: "🥃",
      hint: "호프·해장·마무리. 늦게 온 사람·먼저 간 사람은 참석 차수로 조절해요." }
  ],

  /* 빠른 금액 프리셋 39종 — round 1~3, kind: food(음식·안주) | drink(술·주류),
     per: person(참석 인원 곱하기) | item(한 번에 금액 그대로) */
  presets: [
    /* ---- 1차: 식사 ---- */
    { id: "r1-samgyeopsal", round: 1, kind: "food", per: "person", name: "삼겹살 1인", price: 17000, emoji: "🥓" },
    { id: "r1-gogi", round: 1, kind: "food", per: "person", name: "고기구이 1인", price: 20000, emoji: "🥩" },
    { id: "r1-gopchang", round: 1, kind: "food", per: "person", name: "곱창·막창 1인", price: 19000, emoji: "🍢" },
    { id: "r1-dakgalbi", round: 1, kind: "food", per: "person", name: "닭갈비 1인", price: 15000, emoji: "🍗" },
    { id: "r1-jokbal", round: 1, kind: "food", per: "person", name: "족발·보쌈 1인", price: 18000, emoji: "🍖" },
    { id: "r1-hoe", round: 1, kind: "food", per: "person", name: "횟집 1인", price: 38000, emoji: "🐟" },
    { id: "r1-izakaya", round: 1, kind: "food", per: "person", name: "이자카야 안주 1인", price: 22000, emoji: "🏮" },
    { id: "r1-jung", round: 1, kind: "food", per: "person", name: "중식당 요리 1인", price: 24000, emoji: "🥡" },
    { id: "r1-pasta", round: 1, kind: "food", per: "person", name: "파스타·피자 1인", price: 25000, emoji: "🍕" },
    { id: "r1-hansik", round: 1, kind: "food", per: "person", name: "한식 백반 1인", price: 12000, emoji: "🍚" },
    { id: "r1-gukbap", round: 1, kind: "food", per: "person", name: "국밥·수육 1인", price: 13000, emoji: "🍲" },
    { id: "r1-chicken", round: 1, kind: "food", per: "person", name: "치킨·호프 1인", price: 18000, emoji: "🍺" },

    /* ---- 2차: 안주 ---- */
    { id: "r2-chicken", round: 2, kind: "food", per: "item", name: "치킨 한 마리", price: 23000, emoji: "🍗" },
    { id: "r2-jokbal", round: 2, kind: "food", per: "item", name: "족발 중 사이즈", price: 40000, emoji: "🐷" },
    { id: "r2-dakbokkeum", round: 2, kind: "food", per: "item", name: "닭볶음탕 한 냄비", price: 38000, emoji: "🍲" },
    { id: "r2-golbaengi", round: 2, kind: "food", per: "item", name: "골뱅이 무침", price: 30000, emoji: "🐚" },
    { id: "r2-mareun", round: 2, kind: "food", per: "item", name: "먹태·노가리", price: 15000, emoji: "🐟" },
    { id: "r2-jeon", round: 2, kind: "food", per: "item", name: "해물 부침개", price: 18000, emoji: "🥞" },
    { id: "r2-sausage", round: 2, kind: "food", per: "item", name: "소시지 야채볶음", price: 22000, emoji: "🌭" },
    { id: "r2-egg", round: 2, kind: "food", per: "item", name: "계란찜·라면", price: 12000, emoji: "🥚" },
    { id: "r2-fruit", round: 2, kind: "food", per: "item", name: "과일 안주", price: 25000, emoji: "🍉" },

    /* ---- 2차: 술 ---- */
    { id: "r2-soju", round: 2, kind: "drink", per: "item", name: "소주 1병", price: 5000, emoji: "🍶" },
    { id: "r2-beer-bottle", round: 2, kind: "drink", per: "item", name: "맥주 1병", price: 5000, emoji: "🍺" },
    { id: "r2-draft", round: 2, kind: "drink", per: "item", name: "생맥주 500cc", price: 6000, emoji: "🍻" },
    { id: "r2-highball", round: 2, kind: "drink", per: "item", name: "하이볼 1잔", price: 9000, emoji: "🥃" },
    { id: "r2-wine", round: 2, kind: "drink", per: "item", name: "와인 1병", price: 25000, emoji: "🍷" },
    { id: "r2-makgeolli", round: 2, kind: "drink", per: "item", name: "막걸리 1병", price: 4500, emoji: "🥣" },
    { id: "r2-whisky", round: 2, kind: "drink", per: "item", name: "위스키 1병", price: 70000, emoji: "🥃" },
    { id: "r2-cocktail", round: 2, kind: "drink", per: "item", name: "칵테일 1잔", price: 12000, emoji: "🍸" },
    { id: "r2-cheongha", round: 2, kind: "drink", per: "item", name: "청하 1병", price: 6000, emoji: "🍶" },

    /* ---- 3차: 마무리 ---- */
    { id: "r3-haejangguk", round: 3, kind: "food", per: "person", name: "해장국 1인", price: 10000, emoji: "🍲" },
    { id: "r3-udon", round: 3, kind: "food", per: "person", name: "우동·라면 1인", price: 9000, emoji: "🍜" },
    { id: "r3-friedrice", round: 3, kind: "food", per: "person", name: "볶음밥 1인", price: 9000, emoji: "🍚" },
    { id: "r3-nurungji", round: 3, kind: "food", per: "item", name: "누룽지 한 솥", price: 8000, emoji: "🥣" },
    { id: "r3-omelet", round: 3, kind: "food", per: "item", name: "어묵탕 한 냄비", price: 15000, emoji: "🍢" },
    { id: "r3-fruit", round: 3, kind: "food", per: "person", name: "과일·아이스크림 1인", price: 6000, emoji: "🍦" },
    { id: "r3-sundae", round: 3, kind: "food", per: "person", name: "순대·내장 1인", price: 12000, emoji: "🥘" },
    { id: "r3-beer-can", round: 3, kind: "drink", per: "item", name: "맥주 1캔", price: 3500, emoji: "🍺" },
    { id: "r3-soju", round: 3, kind: "drink", per: "item", name: "소주 1병", price: 5000, emoji: "🍶" }
  ],

  /* 정산 안내에 쓰는 짧은 문구 */
  notes: {
    share: "음식·안주 금액은 그 차수 참석자끼리 똑같이 나눠요.",
    drink: "술·주류 금액은 그 차수에 참석한 ‘술 마심’ 사람끼리만 나눠요.",
    noDrinker: "이 차수에 술 마신 사람이 없어 술값을 참석자끼리 나눠요.",
    noBody: "이 차수에 참석자가 없어 금액이 나눠지지 않아요. 참석 차수를 확인해 주세요.",
    rounding: "1원 단위는 나머지가 큰 사람부터 1원씩 더해 총액과 딱 맞춰요."
  }
};
