/* =========================================================
   오늘수저 — 홈카페 원두·물 비율 계산기 데이터 (COFFEEBREW_DATA)
   ---------------------------------------------------------
   · 추출 방식 6종(핸드드립·아이스 급랭·콜드브루·프렌치프레스·에어로프레스·모카포트)
     × 진하기 3단계(연하게·표준·진하게) × 입력 기준 3종(잔 수·원두 g·완성량 ml)으로
     원두(g) ↔ 물(ml) ↔ 얼음(g) 양을 양방향으로 계산합니다.
   · 비율은 '물(ml) : 원두(g)' 기준입니다. 물 1ml ≈ 1g이라 ml와 g을 같은 숫자로 씁니다.
       아 이스 급랭 드립(icedrip)은 뜨거운 물 + 얼음의 합계를 물 총량으로 봅니다
       (표준 1:15 → 뜨거운 물 60% + 얼음 40%).
   · 공식 근거:
       SCA Standard 310-2021(Home Coffee Brewers) — 커피 55g/L(≈1:18), 추출 온도 90~96°C,
         결과 강도 1.15~1.55% TDS
       SCA Coffee Standards(2018·Golden Cup) — 55g/L ±10%(1:15~1:18), 93±3°C,
         추출 수율 18~22%, 접촉 시간 1~4분(가는 분쇄)·4~6분(드립)·6~8분(굵은 분쇄)
       핸드드립·푸어오버 — 1:16(1:15~1:17), 중간-가는 분쇄, 92~96°C, 2분 30초~3분 30초,
         블루밍 원두×2·30~45초(SCA·roast.com·Spiritus Coffee)
       아이스 급랭 드립 — 1:15(1:13~1:17) 총량, 뜨거운 물 60% + 얼음 40%, 중간-가는 분쇄,
         2분 30초~3분 30초(Partners Coffee flash brew: 20g+200g+100g)
       콜드브루 원액 — 1:8(1:4~1:10), 굵은 분쇄, 냉장 12~18시간(최대 24시간),
         원액:물·우유 1:1~1:3 희석(Counter Culture Coffee·Boxwood·Honorguard)
       프렌치프레스 — 1:15(1:13~1:16), 굵은 분쇄, 93~96°C, 4분 후 천천히 20초 누르기
       에어로프레스 — 1:12(1:10~1:15), 중간-가는 분쇄, 85°C(80~85°C), 1분 뜸 + 30초 누르기
         (AeroPress 공식 사용 안내: 85°C·16~18g·4눈금·60초 대기·'쉭' 소리까지 누르기)
       모카포트 — 1:10(1:8~1:12), 중간-굵은 분쇄(에스프레소보다 굵게), 중불 3~6분,
         안전밸브 아래까지 물·바스켓은 탭핑 없이 평평하게(Bialetti 공식 안내)
   · 예상 카페인: 원두 1g당 카페인 약 10mg(아라비카 1.0~1.4% 기준, 로부스타는 약 2배)에
     방식별 추출 효율(드립 70%·침지·프렌치 75%·콜드브루 80%)을 곱한 어림값입니다.
     참고 실측: 메이오 클리닉 커피 237ml 96mg·에스프레소 30ml 63mg,
     한국소비자원(2018) 아메리카노 285ml 평균 125mg·콜드브루 248ml 평균 212mg.
     성인 하루 최대 400mg·임산부 300mg·어린이·청소년 2.5mg/kg(식약처·FDA).
   · 수치는 가정용 홈카페 기준의 어림값이라 원두 종류·로스팅·장비에 따라 달라집니다.
   ========================================================= */
window.COFFEEBREW_DATA = {
  version: "2026.12.30",
  updated: "2026-12-30",

  limits: { servingsMin: 1, servingsMax: 6, beansMin: 5, beansMax: 200, yieldMin: 50, yieldMax: 3000 },
  defaults: { method: "handdrip", strength: "normal", basis: "servings", servings: 1, beans: 15.5, yieldMl: 250 },

  mgPerGram: 10,      /* 원두 1g당 카페인 약 10mg(아라비카 기준) */
  dailyLimitMg: 400,  /* 성인 하루 카페인 최대 섭취 권고량(식약처·FDA) */
  hotPct: 0.6,        /* 아이스 급랭 드립 — 뜨거운 물 비율(나머지 40%는 얼음) */

  strengths: [
    { id: "light", label: "연하게", short: "연하게", emoji: "💧", desc: "물 비율을 늘려 가볍고 부드럽게" },
    { id: "normal", label: "표준", short: "표준", emoji: "👌", desc: "방식별 기본 비율(SCA 골든컵 1:15~1:18 기준)" },
    { id: "rich", label: "진하게", short: "진하게", emoji: "🔥", desc: "물 비율을 줄여 더 진하고 묵직하게" }
  ],

  bases: [
    { id: "servings", label: "잔 수로", short: "잔 수", unit: "잔" },
    { id: "beans", label: "원두(g)로", short: "원두 g", unit: "g" },
    { id: "yield", label: "완성량(ml)으로", short: "완성량 ml", unit: "ml" }
  ],

  /* 추출 방식 6종
     ratios: 연하게·표준·진하게일 때 '물(ml) ÷ 원두(g)' 배수
     serveMl: 1잔 기준 (아이스 급랭은 뜨거운 물+얼음 총량, 콜드브루는 원액, 모카포트는 1컵 50ml) */
  methods: [
    {
      id: "handdrip", name: "핸드드립·푸어오버", short: "핸드드립", emoji: "🫖",
      desc: "드리퍼에 종이필터를 끼우고 천천히 부어 내려요 — 깔끔하고 향이 살아 있는 기본 드립.",
      ratios: { light: 17, normal: 16, rich: 14 },
      serveMl: 250, serveNote: "1잔 = 완성 250ml",
      grind: "중간-가는 분쇄 (소금 굵기)", grindShort: "중간-가는 분쇄",
      temp: "92~96°C", tempShort: "92~96°C",
      time: "2분 30초~3분 30초", timeShort: "2분 30초~3분 30초",
      bloom: true, caffeineRate: 0.70,
      caution: "물을 붓는 시간이 3분 30초를 넘거나 2분보다 짧으면 분쇄도를 조금 조정하세요 — 너무 빠르면 신맛, 너무 느리면 쓴맛이 도드라져요.",
      steps: [
        "드리퍼에 종이필터를 끼우고 뜨거운 물로 한 번 헹궈요 — 종이 냄새를 빼고 드리퍼를 데워요. 헹군 물은 버려요.",
        "원두 {beans}g을 중간-가는 분쇄로 갈아 필터에 넣고 가볍게 흔들어 평평하게 펴요.",
        "타이머를 켜고 {temp} 뜨거운 물 {bloom}ml(원두×2)를 부어 30~45초 블루밍 — 가스가 빠지며 부풀어 올라요.",
        "남은 물 {rest}ml를 원형으로 천천히 2~3번 나눠 부어요 — 물 높이가 드리퍼 끝까지 차지 않게 해요.",
        "물이 다 내려오면(총 2분 30초~3분 30초) 드리퍼를 떼고 가볍게 흔들어 향을 열어요."
      ],
      tips: [
        "물 온도는 끓인 물을 20~30초 식혀 92~96°C — 끓는 물을 바로 부으면 쓴맛이 늘어요.",
        "블루밍 때 원두가 부풀지 않으면 갓 볶은 원두가 아니거나 이미 향이 날아간 원두예요."
      ]
    },
    {
      id: "icedrip", name: "아이스 급랭 드립", short: "아이스 급랭", emoji: "🧊",
      desc: "얼음을 깐 서버 위로 뜨거운 물만 드립해 바로 차갑게 — 향과 산미가 살아 있어요.",
      ratios: { light: 16, normal: 15, rich: 13 },
      serveMl: 200, serveNote: "1잔 = 완성 200ml (뜨거운 물 + 얼음 합계)",
      grind: "중간-가는 분쇄 (핫 드립보다 1~2클릭 곱게)", grindShort: "중간-가는 분쇄(핫보다 곱게)",
      temp: "92~96°C", tempShort: "92~96°C",
      time: "2분 30초~3분 30초", timeShort: "2분 30초~3분 30초",
      bloom: true, caffeineRate: 0.70, iced: true,
      caution: "얼음을 물 총량에 포함한 비율이에요 — 뜨거운 물만 {hot}ml 쓰고 얼음 {ice}g은 아래 서버에 먼저 깔아요. 뜨거운 물로 1:15 드립한 뒤 얼음에 부으면 1:21처럼 묽어져요.",
      steps: [
        "서버에 얼음 {ice}g(물 총량의 40%)을 먼저 깔고 그 위에 드리퍼를 올려요.",
        "원두 {beans}g을 핫 드립보다 1~2클릭 곱게 갈아 고르게 펴요.",
        "{temp} 뜨거운 물 {bloom}ml(원두×2)로 30~45초 블루밍해요.",
        "남은 뜨거운 물 {rest}ml를 나눠 부어요 — 뜨거운 물은 총 {hot}ml만 써요.",
        "드리퍼를 떼고 서버를 흔들어 남은 얼음을 녹인 뒤 얼음을 담은 잔에 부어요 — 2분 30초~3분 30초."
      ],
      tips: [
        "얼음은 단단한 큰 얼음이 좋아요 — 잘게 부순 얼음은 빨리 녹아 향이 흐려져요.",
        "마실 때 새 얼음 위에 부으면 식지 않고 끝까지 진하게 마실 수 있어요."
      ]
    },
    {
      id: "coldbrew", name: "콜드브루 원액", short: "콜드브루", emoji: "🫙",
      desc: "찬물에 오래 우려 쓴맛·산미가 적은 원액 — 냉장 보관하고 물·우유에 희석해 마셔요.",
      ratios: { light: 10, normal: 8, rich: 6 },
      serveMl: 150, serveNote: "1잔 = 원액 150ml (1:2 희석 시 약 450ml)",
      grind: "굵은 분쇄 (굵은 소금·프렌치프레스보다 한 단계 굵게)", grindShort: "굵은 분쇄",
      temp: "냉장 4°C (실온 20~25°C도 가능)", tempShort: "냉장 4°C",
      time: "12~18시간 (냉장 최대 24시간)", timeShort: "12~18시간",
      bloom: false, caffeineRate: 0.80, coldbrew: true,
      caution: "원액이라 그대로 마시면 진해요 — 물·우유에 1:1~1:3으로 희석하세요. 냉장(4°C) 밀폐 보관 1~2주, 물을 섞은 뒤에는 2~3일 안에 마셔요.",
      steps: [
        "원두 {beans}g을 굵게 갈아 병·큰 용기에 넣어요.",
        "찬물 {water}ml를 붓고 모든 가루가 젖도록 30초 저어요 — 마른 가루 덩어리가 남으면 맛이 묽어져요.",
        "뚜껑을 덮어 냉장(4°C)에서 12~18시간 우려요 — 실온이면 6~10시간, 냉장은 최대 24시간이에요.",
        "고운 체나 종이필터에 천천히 걸러요 — 짜내지 말고 그대로 흘려보내요.",
        "원액과 물·우유를 1:1~1:3으로 희석해 얼음에 부어요 — 냉장 밀폐 1~2주 안에 마셔요."
      ],
      tips: [
        "분쇄가 가늘면 흙처럼 뿌옇고 거르기도 어려워요 — 12~18시간이 지나면 우려내기를 멈추고 꼭 거르세요.",
        "1:2로 희석하면 카페 눌러 마시던 진하기와 비슷하고, 1:3은 향을 천천히 음미하기 좋아요."
      ]
    },
    {
      id: "frenchpress", name: "프렌치프레스", short: "프렌치프레스", emoji: "🥃",
      desc: "가루를 물에 그대로 담가 4분 우린 뒤 천천히 누르는 방식 — 바디감이 진해요.",
      ratios: { light: 16, normal: 15, rich: 13 },
      serveMl: 250, serveNote: "1잔 = 완성 250ml",
      grind: "굵은 분쇄 (굵은 소금·거친 빵가루)", grindShort: "굵은 분쇄",
      temp: "93~96°C", tempShort: "93~96°C",
      time: "4분 우림 + 20초 누르기", timeShort: "4분 + 20초",
      bloom: false, caffeineRate: 0.75,
      caution: "누른 뒤 프렌치프레스에 그대로 두면 계속 우러나 쓴맛이 늘어요 — 누르자마자 모두 따라내세요.",
      steps: [
        "프렌치프레스에 굵은 분쇄로 간 원두 {beans}g을 넣어요.",
        "{temp}°C 뜨거운 물 {water}ml를 전부 붓고 숟가락으로 한 번 저어 가루가 모두 젖게 해요.",
        "뚜껑을 덮고(플런저는 올린 채) 4분 그대로 우려요.",
        "플런저를 20초에 걸쳐 천천히 누르고 컵에 바로 다 따라요."
      ],
      tips: [
        "누를 때 저항이 크면 분쇄가 너무 가는 거예요 — 다음에는 한 단계 굵게 갈아요.",
        "완성 커피를 컵에 따르기 전에 머그를 데워 두면 온도 유지가 좋아요."
      ]
    },
    {
      id: "aeropress", name: "에어로프레스", short: "에어로프레스", emoji: "🧪",
      desc: "1분 뜸 들인 뒤 손으로 천천히 눌러 내리는 방식 — 짧고 깔끔하며 실패가 적어요.",
      ratios: { light: 14, normal: 12, rich: 10 },
      serveMl: 200, serveNote: "1잔 = 완성 200ml",
      grind: "중간-가는 분쇄 (소금 입자)", grindShort: "중간-가는 분쇄",
      temp: "85°C (다크 로스팅 80°C)", tempShort: "85°C",
      time: "1분 뜸 + 30초 누르기", timeShort: "1분 + 30초",
      bloom: false, caffeineRate: 0.75,
      caution: "플런저를 세게 누르면 가루가 걸러져 쓴맛이 나요 — 천천히 일정한 힘으로, '쉭' 소리 직전에 멈춰요.",
      steps: [
        "캡에 종이필터를 끼워 뜨거운 물로 헹구고, 챔버를 컵 위에 올려요.",
        "원두 {beans}g을 중간-가는 분쇄로 갈아 넣고 가볍게 흔들어 펴요.",
        "{temp} 물 {water}ml를 붓고 10초 저은 뒤 1분 그대로 두어요.",
        "플런저를 끼우고 30초에 걸쳐 천천히 눌러요 — '쉭' 소리 직전에 멈춰요.",
        "진하게 느껴지면 뜨거운 물을 조금 더해 농도를 맞춰요."
      ],
      tips: [
        "AeroPress 공식 안내는 85°C·16~18g·챔버 4눈금·60초 대기예요 — 1:12는 이 안내의 200ml 기준입니다.",
        "다크 로스팅 원두는 80°C가 더 부드러워요."
      ]
    },
    {
      id: "mokapot", name: "모카포트", short: "모카포트", emoji: "⚗️",
      desc: "수증기 압력으로 물을 밀어 올리는 스토브탑 방식 — 진하고 묵직한 커피가 나와요.",
      ratios: { light: 11, normal: 10, rich: 8 },
      serveMl: 50, serveNote: "1잔 = 작은 컵 50ml",
      grind: "중간 분쇄 (에스프레소보다 굵게, 소금보다 조금 곱게)", grindShort: "중간 분쇄",
      temp: "뜨거운 물 90°C 내외 (하부 챔버)", tempShort: "뜨거운 물 90°C",
      time: "3~5분 (중불 → 약불)", timeShort: "3~5분",
      bloom: false, caffeineRate: 0.70,
      caution: "물을 안전밸브 위로 채우지 말고, 바스켓의 가루는 누르지(탬핑) 말고 평평하게만 채워요. 불이 세면 쓴맛과 금속 냄새가 나요.",
      steps: [
        "하부 챔버에 뜨거운 물 {water}ml를 안전밸브 아래까지만 채워요.",
        "바스켓에 원두 {beans}g을 가득 채우고 평평하게 해요 — 탬핑(눌러 담기)은 하지 않아요.",
        "조립해서 중불에 올리고 커피가 올라오기 시작하면 약불로 줄여요.",
        "지글거리는 소리가 나면 불을 끄고 바로 컵에 따라요.",
        "필요하면 뜨거운 물을 조금 더해 아메리카노처럼 마셔요."
      ],
      tips: [
        "Bialetti 안내는 찬물을 안전밸브 아래까지 채우고 3~6분 중불로 끓이라고 해요 — 뜨거운 물로 시작하면 금속 냄새가 줄어요.",
        "6잔 분량(300ml)은 6컵용 모카포트(약 300ml)에 맞춰요."
      ]
    }
  ],

  /* 빠른 프리셋 5종 */
  presets: [
    { id: "warm-handdrip", emoji: "☕", short: "따뜻한 핸드드립 1잔", label: "따뜻한 핸드드립 1잔 — 핸드드립 맞춰 250ml",
      method: "handdrip", strength: "normal", basis: "servings", servings: 1 },
    { id: "iced-flash", emoji: "🧊", short: "아이스 급랭 1잔", label: "아이스 급랭 1잔 — 200ml(뜨거운 물 60% + 얼음 40%)",
      method: "icedrip", strength: "normal", basis: "servings", servings: 1 },
    { id: "couple-server", emoji: "🫗", short: "커플 2잔 서버", label: "커플 2잔 서버 — 핸드드립 500ml",
      method: "handdrip", strength: "normal", basis: "servings", servings: 2 },
    { id: "coldbrew-1l", emoji: "🫙", short: "콜드브루 1L 병", label: "콜드브루 1L 병 — 물 1,000ml, 원두 125g",
      method: "coldbrew", strength: "normal", basis: "yield", yieldMl: 1000 },
    { id: "rich-french", emoji: "🥃", short: "진한 프렌치프레스", label: "진한 프렌치프레스 — 1잔 250ml",
      method: "frenchpress", strength: "rich", basis: "servings", servings: 1 }
  ],

  /* 빠른 입력 칩 */
  quick: {
    servings: [1, 2, 4, 6],
    beans: [10, 15, 20, 30, 50],
    yieldMl: [200, 250, 500, 1000]
  },

  /* 콜드브루 희석 가이드 (원액 : 물·우유) — calc가 1잔 원액 기준으로 계산 */
  dilution: [
    { ratio: 1, label: "1:1", desc: "진하고 묵직하게 — 카페 진하기" },
    { ratio: 2, label: "1:2", desc: "가장 무난한 기본 희석" },
    { ratio: 3, label: "1:3", desc: "연하고 가볍게 — 향을 천천히" }
  ],

  /* 모든 방식 공통 */
  commonTips: [
    "물 1ml는 약 1g이에요 — 주방 저울로 원두와 물을 함께 달면 계량컵보다 비율이 흔들리지 않아요.",
    "SCA 골든컵 기준은 커피 55g/L(±10%, 약 1:15~1:18)·물 온도 90~96°C·추출 수율 18~22%예요 — 표준 비율의 바탕이에요.",
    "원두는 마시기 직전에 갈아요 — 간 뒤 몇 분 만에 향이 날아가기 시작해요.",
    "물은 염소 냄새가 없는 깨끗한 물을 써요 — SCA는 냄새·염소 없음, pH 6~8을 권해요.",
    "원두 1g당 카페인은 약 10mg(아라비카 1.0~1.4%, 로부스타는 약 2배)이에요 — 여기에 방식별 추출 효율(드립 70%·침지 75%·콜드브루 80%)을 곱한 어림값이 카페인이에요."
  ],

  note: "비율·온도·분쇄도는 SCA 골든컵 기준과 제조사 공식 안내를 바탕으로 한 홈카페 출발점이에요. 원두 종류·로스팅·장비·물에 따라 맛이 달라지니 한 번에 한 가지만 바꿔 보세요.",
  caffeineNote: "예상 카페인은 원두 1g당 약 10mg(아라비카 기준)·방식별 추출 효율로 계산한 어림값이에요. 실제 함량은 원두 종류·로스팅·추출에 따라 달라요. 성인 하루 400mg 이하, 임산부 300mg 이하, 어린이·청소년 체중 1kg당 2.5mg 이하(식약처·FDA)를 참고하세요.",

  /* 공식 출처 — 전용 페이지 하단·근거 표에 표기 */
  sources: [
    { id: "sca-310", label: "SCA Standard 310-2021 — Home Coffee Brewers: Specifications and Test Methods", url: "https://coffeegeek.com/wp-content/uploads/2023/10/SCAGoldCupStandard.pdf" },
    { id: "sca-std", label: "SCA Coffee Standards (Revised 2018) — Golden Cup Standard", url: "https://www.dongrano.de/wp-content/uploads/2021/01/SCA-Coffee-Standards-compressed.pdf" },
    { id: "roast-pourover", label: "ROAST Coffee — Pour Over Brewing Guide", url: "https://roast.com/courses/brewing-guides/pour-over/" },
    { id: "spiritus-pourover", label: "Spiritus Coffee — Pour Over Coffee, Step by Step", url: "https://spirituscoffee.com/blogs/sip-in-the-moment/pour-over-coffee-guide" },
    { id: "partners-flash", label: "Partners Coffee — Flash Brew (Japanese Iced Coffee) Brew Guide", url: "https://help.partnerscoffee.com/en-US/flash-brew-413883" },
    { id: "counter-coldbrew", label: "Counter Culture Coffee — Guide to Cold Brew", url: "https://counterculturecoffee.com/blogs/counter-culture-coffee/guide-to-cold-brew" },
    { id: "boxwood-coldbrew", label: "Boxwood Coffee — How to Make Cold Brew at Home", url: "https://boxwoodcoffee.com/blogs/journal-blog/how-to-make-cold-brew-at-home" },
    { id: "fluxo-guides", label: "FLUXO — Coffee brewing guides: recipes, ratios and grind", url: "https://fluxocoffee.com/en/guides/" },
    { id: "aeropress-how", label: "AeroPress — How to Use AeroPress (Signature Brew)", url: "https://aeropress.com/pages/how-to-use" },
    { id: "aeropress-help", label: "AeroPress Help — Brewing (water temperature 80/85°C·16~18g)", url: "https://help.aeropress.com/en-US/articles/brewing-33631" },
    { id: "bialetti-zendesk", label: "Bialetti — How to use the Moka Express", url: "https://bialetti-cookware.zendesk.com/hc/en-us/articles/5416235346322-How-to-use-the-Moka-Express" },
    { id: "bialetti-manual", label: "Bialetti — Moka Express 사용 설명서(PDF)", url: "https://bialetti.com/media/manual/caffettiere/MOKA_EXPRESS-manual.pdf" },
    { id: "fda-caffeine", label: "FDA — Spilling the Beans: How Much Caffeine is Too Much?", url: "https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much" },
    { id: "mfds-caffeine", label: "식약처 — 우리나라 카페인 섭취 안전한 수준(2015-06-30)", url: "https://impfood.mfds.go.kr/CFBBB02F02/getCntntsDetail?cntntsSn=281601" },
    { id: "kca-coldbrew", label: "한국소비자원(2018-02-06) — 테이크아웃 원두커피 카페인 함량 조사", url: "https://www.kca.go.kr/home/sub.do?menukey=4004&mode=view&no=1002604711" },
    { id: "mayo-caffeine", label: "Mayo Clinic — Caffeine content for coffee, tea, soda and more", url: "https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/in-depth/caffeine/art-20049372" },
    { id: "pmc-caffeine", label: "Olechno et al. (2021) — Influence of Various Factors on Caffeine Content in Coffee Brews (PMC8228209)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8228209/" },
    { id: "nature-coldbrew", label: "Fuller & Rao (2017) — The Effect of Time, Roasting Temperature, and Grind Size on Caffeine … in Cold Brew Coffee (Scientific Reports)", url: "https://www.nature.com/articles/s41598-017-18247-4" }
  ]
};
