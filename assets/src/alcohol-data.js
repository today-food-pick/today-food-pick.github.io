/* =========================================================
   푸드픽 — 술 깨는 시간 · 혈중알코올농도 계산 데이터 (ALCOHOL_DATA)
   ---------------------------------------------------------
   · Widmark 공식(어림값): 혈중알코올농도(%) =
       섭취 알코올(g) ÷ (체중(g) × 분포용적 r) × 100 − 시간당 분해량 × 경과 시간
     r(분포용적) 남성 0.68 · 여성 0.55, 시간당 분해량 0.015%p/h(어림값).
     알코올 g = 음료량(ml) × 도수(%) ÷ 100 × 0.789(알코올 비중).
     알코올 칼로리 = 알코올 g × 7kcal.
   · 잔 수·도수는 시판 제품의 대표값을 단순화한 대략값이고, 체질·음주 속도·
     안주·복용 중인 약에 따라 실제 혈중알코올농도는 크게 달라집니다.
   · 의학적 조언이 아니며, 술을 마신 뒤에는 계산 결과와 상관없이 운전하면 안 됩니다.
   ========================================================= */
window.ALCOHOL_DATA = {
  version: "2026.12.22",
  updated: "2026-12-22",

  /* 분포용적·분해량·단위 환산 */
  r: { male: 0.68, female: 0.55 },
  elimPerHour: 0.015,        /* %p / 1시간 (어림값) */
  density: 0.789,            /* 알코올 비중 g/ml */
  kcalPerGram: 7,            /* 알코올 1g = 7kcal */

  /* 법적 기준(도로교통법 — 2026년 기준) */
  thresholds: [
    { id: "stop", bac: 0.03, label: "면허 정지 기준", text: "0.03% 이상" },
    { id: "revoke", bac: 0.08, label: "면허 취소 기준", text: "0.08% 이상" }
  ],
  gaugeMax: 0.15,            /* 게이지 최댓값(%) */

  limits: {
    weight: { min: 40, max: 150 },
    hours: { min: 0, max: 24 },
    count: { min: 0, max: 20 }
  },
  defaults: { sex: "male", weight: 70, hours: 0 },

  sexes: [
    { id: "male", label: "남성", emoji: "👨" },
    { id: "female", label: "여성", emoji: "👩" }
  ],

  /* 경과 시간 빠른 선택(시간) */
  hourChips: [0, 1, 2, 3, 5, 8],

  /* 대표 음료 12종 — ml·도수는 시판 제품의 대략값 */
  drinks: [
    { id: "soju-shot", name: "소주 1잔", note: "50ml · 17%", emoji: "🍶", ml: 50, abv: 17 },
    { id: "soju-bottle", name: "소주 1병", note: "360ml · 17%", emoji: "🍶", ml: 360, abv: 17 },
    { id: "beer-glass", name: "맥주 1잔", note: "200ml · 4.5%", emoji: "🍺", ml: 200, abv: 4.5 },
    { id: "beer-can", name: "맥주 1캔", note: "355ml · 4.5%", emoji: "🍺", ml: 355, abv: 4.5 },
    { id: "beer-bottle", name: "맥주 1병", note: "500ml · 4.5%", emoji: "🍺", ml: 500, abv: 4.5 },
    { id: "wine-glass", name: "와인 1잔", note: "150ml · 13%", emoji: "🍷", ml: 150, abv: 13 },
    { id: "champagne-glass", name: "샴페인 1잔", note: "150ml · 12%", emoji: "🥂", ml: 150, abv: 12 },
    { id: "makgeolli-bowl", name: "막걸리 1사발", note: "300ml · 6%", emoji: "🥣", ml: 300, abv: 6 },
    { id: "makgeolli-bottle", name: "막걸리 1병", note: "750ml · 6%", emoji: "🥣", ml: 750, abv: 6 },
    { id: "highball", name: "하이볼 1잔", note: "350ml · 8%", emoji: "🥃", ml: 350, abv: 8 },
    { id: "whisky-shot", name: "위스키 1샷", note: "30ml · 40%", emoji: "🥃", ml: 30, abv: 40 },
    { id: "cheongha-glass", name: "청하 1잔", note: "50ml · 13%", emoji: "🍶", ml: 50, abv: 13 }
  ],

  /* 상태별 문구 */
  statuses: {
    none: { label: "아직 마신 술이 없어요", tone: "ok" },
    under: { label: "0.03% 미만", tone: "ok" },
    stop: { label: "면허 정지 기준(0.03%) 이상", tone: "warn" },
    revoke: { label: "면허 취소 기준(0.08%) 이상", tone: "danger" }
  },

  /* 음주 후 안전·해장 수칙 */
  tips: [
    { emoji: "🚫", title: "술을 마셨다면 운전은 안 돼요", text: "계산 결과가 기준 아래로 내려와도 운전하지 말고 대리운전·택시를 부르세요." },
    { emoji: "💧", title: "한 잔마다 물 한 컵", text: "술 사이사이 물을 같이 마시면 다음 날 탈수·숙취가 덜해요." },
    { emoji: "🥩", title: "빈속은 피하기", text: "단백질·지방이 있는 안주를 먼저 먹으면 알코올 흡수가 느려져요." },
    { emoji: "🛌", title: "자기 전·아침에 물 먼저", text: "잠들기 전 물 한 잔, 아침에는 이온음료·맑은 국물로 수분을 채우세요." },
    { emoji: "☕", title: "커피·목욕은 술을 깨게 하지 않아요", text: "분해는 시간이 지나야 해요. 해장은 수분·전해질·부드러운 음식부터 챙기세요." },
    { emoji: "⏱️", title: "개인차가 큰 어림값", text: "Widmark 공식 어림값이라 체질·음주 속도·안주·복용 중인 약에 따라 달라집니다." }
  ],

  /* 해장 음식 연결(기존 메뉴·모드) */
  hangoverNote: "맑은 국물·죽·수분이 부담이 적어요. 얼큰한 해장은 속이 쓰리면 피하세요."
};
