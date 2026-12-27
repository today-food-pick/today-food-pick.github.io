/* =========================================================
   푸드픽 — 2027 설 차례상 진설·배치 가이드 데이터 (CHARYE_DATA)
   ---------------------------------------------------------
   · 차례상 차림 3가지(전통 5열 · 간소 3열 · 불교식)의 기본 배치를
     rows(신위 앞 → 맨 앞줄)로 정리했습니다.
   · 진설 원칙(어동육서·두동미서·홍동백서·조율이시·좌반우갱·생동숙서)은
     널리 쓰이는 유교식 기본형을 옮긴 참고용 설명입니다. 가정·지역·종교에
     따라 접시 수와 좌우가 달라질 수 있어요.
   · items의 type: dish(음식) · drink(술·차·음료) · utensil(시접·수저).
     준비물 체크리스트에는 layout에 오른 items가 모두 들어갑니다.
   ========================================================= */
window.CHARYE_DATA = {
  version: "2026.12.27",
  updated: "2026-12-27",

  limits: { people: { min: 1, max: 30 } },
  defaults: { style: "traditional", people: 6 },

  styles: [
    { id: "traditional", label: "전통 5열", short: "전통", emoji: "🕯️",
      desc: "신위 앞부터 5열로 차리는 기본형", note: "탕 3종·전 3종·나물 3종까지 넉넉하게 차려요." },
    { id: "simple", label: "간소 3열", short: "간소", emoji: "🍽️",
      desc: "핵심만 3열로 줄인 차림", note: "전·잡채·과일 중심. 처음 차리거나 적은 인원에 좋아요." },
    { id: "buddhist", label: "불교식 (채식·무술)", short: "불교식", emoji: "🪷",
      desc: "육류·생선·술을 뺀 차림", note: "차·두부·버섯·나물·과일로 차리고 술 대신 차를 올려요." }
  ],

  items: [
    { id: "jan", name: "술잔", emoji: "🍶", type: "drink",
      note: "제주가 첫잔을 올린 뒤 자리에 두는 술잔. 가정에 따라 잔 하나만 두기도 해요." },
    { id: "tteokguk", name: "떡국", emoji: "🍲", type: "dish",
      note: "설 차례에는 떡국 한 그릇. 가족 수만큼 그릇을 준비해요." },
    { id: "sijeop", name: "시접(수저)", emoji: "🥄", type: "utensil",
      note: "수저를 담아 신위 앞에 놓는 그릇." },
    { id: "saengseon", name: "생선", emoji: "🐟", type: "dish",
      note: "조기·동태 등 생선 구이·찜. 어동육서 — 생선은 동쪽." },
    { id: "dubu", name: "두부", emoji: "⬜", type: "dish",
      note: "두부 한 모를 접시에. 두동미서 — 두부는 동쪽." },
    { id: "minari", name: "미나리", emoji: "🌿", type: "dish",
      note: "미나리 무침. 두동미서 — 미나리는 서쪽." },
    { id: "yukryu", name: "육류(편육·산적)", emoji: "🥩", type: "dish",
      note: "편육·산적 등 고기. 어동육서 — 고기는 서쪽." },
    { id: "yuktang", name: "육탕", emoji: "🍲", type: "dish",
      note: "고기·무를 넣은 맑은 탕." },
    { id: "eotang", name: "어탕", emoji: "🐟", type: "dish",
      note: "생선을 넣은 탕." },
    { id: "sotang", name: "소탕(두부·채소탕)", emoji: "🥘", type: "dish",
      note: "두부·채소를 넣은 맑은 탕." },
    { id: "po", name: "포(육포·어포)", emoji: "🥓", type: "dish",
      note: "육포나 어포를 접시에 담아요." },
    { id: "jeon3", name: "전 3종", emoji: "🍳", type: "dish",
      note: "동태전·육전·동그랑땡 등 3가지. 전날 미리 부쳐 두면 당일이 편해요." },
    { id: "namul3", name: "나물 3종", emoji: "🥬", type: "dish",
      note: "시금치·고사리·도라지 등 3가지. 전날 무쳐 두면 좋아요." },
    { id: "japchae", name: "잡채", emoji: "🍜", type: "dish",
      note: "각색 잡채. 하루 전에 만들어 두면 간이 배어 더 맛있어요." },
    { id: "joryul", name: "조율이시", emoji: "🍒", type: "dish",
      note: "대추·밤·배·감을 홀수로 담아요(조율이시 순서)." },
    { id: "apple", name: "사과·홍시", emoji: "🍎", type: "dish",
      note: "붉은 과일은 동쪽, 흰 과일(배·밤)은 서쪽 — 홍동백서." },
    { id: "hangwa", name: "한과", emoji: "🍘", type: "dish",
      note: "약과·유과·강정을 한 접시에." },
    { id: "sikhye", name: "식혜", emoji: "🥛", type: "drink",
      note: "차례 뒤 온 가족이 나눠 마시는 음복 음료." },
    { id: "cha", name: "차(茶)", emoji: "🍵", type: "drink",
      note: "불교식 차례에서는 술 대신 차를 올려요." },
    { id: "beoseot", name: "버섯조림", emoji: "🍄", type: "dish",
      note: "표고·느타리버섯을 간장으로 조려요." }
  ],

  layouts: {
    traditional: [
      { row: "1열 · 신위 앞", hint: "술잔 · 떡국 · 시접", items: ["jan", "tteokguk", "sijeop"] },
      { row: "2열", hint: "어동육서 · 두동미서", items: ["saengseon", "dubu", "minari", "yukryu"] },
      { row: "3열", hint: "탕류 3종", items: ["yuktang", "eotang", "sotang"] },
      { row: "4열", hint: "포 · 전 · 나물 · 잡채", items: ["po", "jeon3", "namul3", "japchae"] },
      { row: "5열 · 맨 앞", hint: "조율이시 · 홍동백서 · 한과 · 식혜", items: ["joryul", "apple", "hangwa", "sikhye"] }
    ],
    simple: [
      { row: "1열 · 신위 앞", hint: "술잔 · 떡국 · 시접", items: ["jan", "tteokguk", "sijeop"] },
      { row: "2열", hint: "어동육서 · 전 · 잡채", items: ["saengseon", "yukryu", "jeon3", "japchae"] },
      { row: "3열 · 맨 앞", hint: "조율이시 · 과일 · 한과", items: ["joryul", "apple", "hangwa"] }
    ],
    buddhist: [
      { row: "1열 · 신위 앞", hint: "차 · 떡국 · 시접", items: ["cha", "tteokguk", "sijeop"] },
      { row: "2열", hint: "두부 · 버섯 · 나물 · 잡채", items: ["dubu", "beoseot", "namul3", "japchae"] },
      { row: "3열 · 맨 앞", hint: "조율이시 · 과일 · 한과 · 식혜", items: ["joryul", "apple", "hangwa", "sikhye"] }
    ]
  },

  rules: [
    { id: "eodong", hanja: "魚東肉西", title: "어동육서", text: "생선은 동쪽, 고기는 서쪽에 놓아요." },
    { id: "dudong", hanja: "頭東尾西", title: "두동미서", text: "두부는 동쪽, 미나리는 서쪽에 놓아요." },
    { id: "hongdong", hanja: "紅東白西", title: "홍동백서", text: "붉은 과일은 동쪽, 흰 과일은 서쪽에 놓아요." },
    { id: "joryul", hanja: "棗栗梨柿", title: "조율이시", text: "대추·밤·배·감 순서로 놓아요." },
    { id: "jwap", hanja: "左飯右羹", title: "좌반우갱", text: "밥(반)은 왼쪽, 국(갱)은 오른쪽에 놓아요." },
    { id: "saengdong", hanja: "生東熟西", title: "생동숙서", text: "날것은 동쪽, 익힌 것은 서쪽에 놓아요." }
  ],

  /* 준비 순서 예시 — 차례 전날·당일 할 일 */
  plan: [
    { when: "이틀 전", text: "갈비찜·수육처럼 오래 두는 찬을 푹 익혀 식혀요." },
    { when: "하루 전", text: "나물 무치기 · 잡채 만들기 · 전 부치기 · 떡국떡 불리기." },
    { when: "차례 당일", text: "떡국 끓이기 · 과일과 한과 접시 담기 · 차례상 차리기." },
    { when: "차례 뒤", text: "음복하고 남은 음식은 소분해 냉장 보관해요." }
  ],

  /* style 비교표에 쓰는 문구 (rows는 계산 결과로 채웁니다) */
  compareNotes: {
    traditional: { meat: "육류·생선 포함", drink: "술(술잔)", rows: 5, feature: "탕 3종·전·나물·잡채까지 기본형" },
    simple: { meat: "육류·생선 포함", drink: "술(술잔)", rows: 3, feature: "전·잡채·과일 중심으로 간소하게" },
    buddhist: { meat: "육류·생선 없음", drink: "차(茶)", rows: 3, feature: "채식·무술, 차와 나물 중심" }
  },

  caveat: "진설 방식은 집안·지역·종교에 따라 접시 수와 좌우가 달라요. 아래 배치도는 가장 널리 쓰이는 기본형을 예로 보여 주는 참고용이에요. 동·서 방향은 신위 쪽에서 보느냐 제주 쪽에서 보느냐에 따라 좌우가 뒤집혀 보일 수 있어요."
};
