/* =========================================================
   푸드픽 — 한 달 금주·절주 절약 계산 데이터 (SOBER_DATA)
   ---------------------------------------------------------
   · 주종별 1잔 용량(ml)·도수(%) — ALCOHOL_DATA와 같은 시판 대표값.
     알코올 g = ml × 도수 ÷ 100 × 0.789(비중), 알코올 칼로리 = 알코올 g × 7kcal.
   · 위험 음주 기준(보건복지부·질병관리청):
       고위험 음주 = 1회 평균 남성 7잔(맥주 5캔)·여성 5잔(맥주 3캔) 이상,
                     주 2회 이상
       월간 폭음   = 1회 평균 남성 7잔·여성 5잔 이상, 월 1회 이상
     WHO: 건강을 위해 안전한 음주량은 없다고 권고.
   · 1개월 = 4.345주(52주 ÷ 12), 체중 1kg = 7,700kcal, 쌀밥 1공기 = 300kcal 기준.
   ========================================================= */
window.SOBER_DATA = {
  version: "2026.12.25",
  updated: "2026-12-25",

  weeksPerMonth: 4.345,
  weeksPerYear: 52,
  density: 0.789,
  kcalPerGram: 7,
  kcalPerKg: 7700,
  riceKcal: 300,

  limits: {
    perWeek: { min: 0, max: 7 },
    perSession: { min: 1, max: 20 },
    price: { min: 0, max: 2000000 }
  },

  defaults: { sex: "male", drink: "soju", perWeek: 3, perSession: 5, pricePerSession: 30000, goal: "zero" },

  sexes: [
    { id: "male", label: "남성", emoji: "👨", highDrinks: 7, highBeerCans: 5 },
    { id: "female", label: "여성", emoji: "👩", highDrinks: 5, highBeerCans: 3 }
  ],

  /* 주종 7종 — 1잔 용량·도수는 시판 대표값 */
  drinks: [
    { id: "soju", name: "소주", emoji: "🍶", unit: "잔", ml: 50, abv: 17, note: "소주잔 1잔(50ml)" },
    { id: "beer", name: "맥주", emoji: "🍺", unit: "잔", ml: 200, abv: 4.5, note: "맥주잔 1잔(200ml)" },
    { id: "wine", name: "와인", emoji: "🍷", unit: "잔", ml: 150, abv: 13, note: "와인잔 1잔(150ml)" },
    { id: "makgeolli", name: "막걸리", emoji: "🥣", unit: "사발", ml: 300, abv: 6, note: "막걸리 사발 1개(300ml)" },
    { id: "highball", name: "하이볼", emoji: "🥃", unit: "잔", ml: 350, abv: 8, note: "하이볼 1잔(350ml)" },
    { id: "whisky", name: "위스키", emoji: "🥃", unit: "샷", ml: 30, abv: 40, note: "위스키 1샷(30ml)" },
    { id: "cheongha", name: "청하", emoji: "🍶", unit: "잔", ml: 50, abv: 13, note: "청하 1잔(50ml)" }
  ],

  /* 목표 — 주간 음주 횟수 기준 */
  goals: [
    { id: "zero", label: "완전 금주", perWeek: 0, emoji: "🚫", note: "한 달 내내 0회" },
    { id: "once", label: "주 1회 이하", perWeek: 1, emoji: "1️⃣", note: "주말 한 번만" },
    { id: "twice", label: "주 2회 이하", perWeek: 2, emoji: "2️⃣", note: "고위험 기준(주 2회) 아래로" },
    { id: "half", label: "지금의 절반", perWeek: null, emoji: "✂️", note: "횟수를 반으로" }
  ],

  priceChips: [10000, 20000, 30000, 50000],

  /* 실천 팁 */
  tips: [
    { emoji: "📅", title: "금주일을 먼저 정하기", text: "일주일에 술 안 마시는 날을 3~4일 정해 두면 ‘오늘까지만’이 줄어요." },
    { emoji: "🥤", title: "술 대신 마실 것 준비", text: "무알콜 맥주·탄산수·차를 집에 채워 두면 습관적으로 손이 덜 가요." },
    { emoji: "🍚", title: "빈속은 피하고 안주는 단백질·채소", text: "술자리 전에 밥이나 달걀·두부를 조금 먹으면 폭음이 줄어요." },
    { emoji: "📝", title: "음주 일지 3~4주", text: "언제·누구와·얼마나 마셨는지 적으면 줄이는 속도가 빨라져요." },
    { emoji: "💰", title: "아낀 술값은 따로 모으기", text: "줄인 술값을 눈에 보이는 통장에 넣으면 금주가 더 오래가요." },
    { emoji: "🆘", title: "혼자 어려우면 도움 요청", text: "조절이 어렵다면 보건소 절주 상담이나 알코올 상담 전문가와 이야기해 보세요." }
  ],

  sources: [
    "질병관리청 국가건강정보포털 ‘위험음주! 알려드리겠습니다!’ (고위험 음주·월간 폭음 기준, 표준잔)",
    "질병관리청 ‘2025 지역사회건강조사 음주 지표 심층분석’ 보도자료(2026-07-27)",
    "WHO — 건강을 위한 안전한 알코올 섭취량은 없음"
  ]
};
