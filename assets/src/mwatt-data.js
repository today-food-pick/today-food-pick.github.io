/* =========================================================
   오늘수저 — 전자레인지 와트(W) 시간 변환 데이터 (MWATT_DATA)
   ---------------------------------------------------------
   · 포장에 적힌 기준 출력(600~1200W)과 조리 시간(분·초)을
     내 전자레인지 고주파 출력(600~1200W)으로 환산합니다.
   · 공식: 같은 열량(J = W × 초)을 기준으로 한 비례 환산
       내 시간(초) = 기준 시간(초) × 기준 W ÷ 내 W
     결과는 5초 또는 10초 단위 반올림(기본 5초)합니다.
   · 공식은 어림값입니다. 실제 포장 표기는 출력별로 비율이 조금씩 달라요
     (예: CJ제일제당 햇반 솥반 — 포장 700W 2분·1000W 1분 30초,
      비례식 계산은 1000W에서 84초 → 5초 반올림 1분 25초).
     포장에 내 출력과 같은 줄이 있으면 그 안내가 항상 먼저입니다.
   · 안전 기준 출처:
       USDA FSIS — Cooking with Microwave Ovens(덮고 섞고 뒤집기, 뜸 3분,
         기기마다 출력·효율이 달라 조리 시간이 달라짐, 포장 지시·최소 시간부터)
       FDA — Microwave Ovens(전자레인지용 용기, 금속·호일 반사, 일부 플라스틱 용융)
       FDA — Safe Food Handling(덮기·섞기·회전·뜸 들이기, 남은 음식 165°F)
       식약처(2019-05-29 보도자료·2020-12-08 식품안전나라) — 전자레인지용 용기
         (유리·도자기·내열 종이·PP), PET·멜라민·스티로폼 부적합, 금속·호일 화재,
         밀봉 용기 구멍, 제품 표시 출력(700W·1000W)과 가열시간 준수, 꺼낼 때 화상 주의
       LG전자 사용설명서 — 랩 느슨하게·구멍, 금속·호일 불꽃, 도중 섞기·180도 회전,
         액체 가열 후 30초 후 꺼내기, 삶은 달걀 금지
   ========================================================= */
window.MWATT_DATA = {
  version: "2026.12.30",
  updated: "2026-12-30",

  limits: { minSec: 10, maxSec: 3600, minutesMax: 60, roundOptions: [5, 10] },
  defaults: { fromW: 700, toW: 1000, minutes: 2, seconds: 30, round: 5 },

  /* 출력 목록 — 포장에 가장 흔한 700W부터 편의점·업소용 1000~1200W까지 */
  wattages: [
    { w: 600, label: "600W", note: "소형·구형 가정용" },
    { w: 700, label: "700W", note: "가정용 기본 — 포장 표기에 가장 흔한 기준" },
    { w: 800, label: "800W", note: "중간 출력" },
    { w: 900, label: "900W", note: "중간 출력" },
    { w: 1000, label: "1000W", note: "인버터 가정용·편의점 매장용" },
    { w: 1100, label: "1100W", note: "고출력 가정용·업소용" },
    { w: 1200, label: "1200W", note: "대형·고출력" }
  ],

  /* 빠른 프리셋 — 편의점 도시락·즉석밥·냉동식품 포장에 흔한 700W 기준 시간 */
  groups: [
    { id: "meal", label: "도시락·밥", emoji: "🍱" },
    { id: "frozen", label: "냉동식품", emoji: "🥟" },
    { id: "reheat", label: "데우기", emoji: "☕" }
  ],
  presets: [
    { id: "lunchbox", group: "meal", emoji: "🍱", label: "편의점 도시락 700W 2분 30초", short: "도시락 2분 30초", fromW: 700, minutes: 2, seconds: 30 },
    { id: "rice", group: "meal", emoji: "🍚", label: "즉석밥 700W 2분", short: "즉석밥 2분", fromW: 700, minutes: 2, seconds: 0 },
    { id: "dumpling", group: "frozen", emoji: "🥟", label: "냉동만두 700W 3분 30초", short: "냉동만두 3분 30초", fromW: 700, minutes: 3, seconds: 30 },
    { id: "pizza", group: "frozen", emoji: "🍕", label: "냉동피자·브리또 700W 3분", short: "냉동피자 3분", fromW: 700, minutes: 3, seconds: 0 },
    { id: "reheat", group: "reheat", emoji: "☕", label: "간단 데우기 700W 1분", short: "데우기 1분", fromW: 700, minutes: 1, seconds: 0 }
  ],

  /* 반올림 옵션 라벨 */
  rounds: [
    { sec: 5, label: "5초 단위" },
    { sec: 10, label: "10초 단위" }
  ],

  /* 방향별 주의 문구 템플릿 — {fromW} {toW} {pct} {outText} {inText} */
  directionNotes: {
    down: "내 전자레인지({toW}W)가 포장 기준({fromW}W)보다 {pct}% 더 강해요 — 환산 시간의 10~20% 덜 돌린 뒤 상태를 보고 10~20초씩 추가하세요. 출력이 높으면 가장자리부터 과열될 수 있어요.",
    up: "내 전자레인지({toW}W)가 포장 기준({fromW}W)보다 {pct}% 약해요 — 시간이 길어지니 중간에 한 번 섞거나 뒤집고, 끝난 뒤 중심까지 뜨거운지 확인하세요.",
    same: "포장 기준과 내 전자레인지 출력이 같아요({toW}W) — 포장에 적힌 시간과 조리 순서를 그대로 따르면 돼요."
  },

  extraWarnings: {
    long: "환산 시간이 10분을 넘어요 — 2~3분씩 나눠 돌리고 중간에 섞어 주세요.",
    short: "결과가 30초 미만으로 짧아요 — 10~15초 단위로 끊어 확인하며 늘리세요."
  },

  /* 모든 결과에 붙는 공통 안내 */
  note: "환산 공식은 같은 열량(J = W×초)을 기준으로 한 어림값이에요. 음식 양·두께·처음 온도·기기 효율에 따라 달라지니, 포장에 내 출력과 같은 줄이 있으면 그 안내가 항상 먼저예요(USDA FSIS도 기기마다 출력·효율이 달라 시간이 달라질 수 있다고 안내해요).",

  /* 안전 체크리스트 5단계 — 토큰: {fromW} {toW} {inText} {outText} */
  checklist: [
    "용기는 ‘전자레인지용’ 표시(유리·도자기·내열 종이·PP) 확인 — 금속·알루미늄 포일·금박 접시·멜라민·PET·스티로폼은 넣지 않아요(식약처·FDA).",
    "랩이나 뚜껑은 느슨하게 덮거나 구멍·증기 배출구를 열어요 — 랩이 음식에 닿지 않게 하고 증기가 빠지게 해요(USDA·LG전자).",
    "회전판 가운데에 놓고, 시간의 절반쯤에 한 번 섞거나 뒤집어요 — 전자레인지는 고르게 데워지지 않아 차가운 부분이 생길 수 있어요(USDA).",
    "{toW}W 기준 {outText}만큼 돌린 뒤 30초~1분(고기·큰 덩어리는 3분) 뜸 들이기 — 꺼낸 뒤에도 조리가 이어져요(USDA).",
    "꺼내기 전 중심까지 뜨거운지 확인 — 남은 음식은 김이 날 정도로 충분히 뜨겁게(USDA·FDA 74°C, 식약처 75°C 이상). 꺼낼 때 화상 주의!"
  ],

  /* 공통 팁 */
  tips: [
    "포장에 700W·1000W 두 줄이 다 적혀 있으면 계산하지 말고, 내 출력과 같은 줄을 그대로 쓰세요.",
    "내 전자레인지 출력은 문 안쪽·뒷면·옆면 명판이나 설명서의 ‘정격 고주파 출력’에서 확인 — 소비전력(예: 1,100W)이 아니라 출력(예: 700W)이에요.",
    "실제 포장은 비율과 조금 달라요 — 햇반 솥반은 포장에 700W 2분·1000W 1분 30초인데, 비례식 계산은 1000W에서 84초(1분 25초)예요. 포장에 줄이 있으면 포장을 따라요(CJ제일제당).",
    "출력이 더 센 기기에서 처음 돌릴 때는 환산 시간의 80~90%로 시작해, 부족하면 10~20초씩 더하세요. 덜 익은 건 더 돌릴 수 있지만 과열된 건 되돌릴 수 없어요.",
    "출력 단계(강·중·약·해동)나 자동조리 메뉴는 최대 출력과 달라요 — 약출력·해동 모드로 돌리면 이 환산값이 맞지 않아요.",
    "껍질 있는 달걀·밤, 밀봉한 병·용기는 그대로 돌리면 터질 수 있어요 — 칼집을 내거나 뚜껑을 열어요(식약처·LG전자).",
    "액체를 데운 뒤에는 적어도 30초 지나서 꺼내요 — 갑자기 끓어 넘쳐 화상 입을 수 있어요(LG전자)."
  ],

  /* 공식 출처 — 전용 페이지 하단·복사 문구에 표기 */
  sources: [
    { id: "usda-mw", label: "USDA FSIS — Cooking with Microwave Ovens", url: "https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/cooking-microwave-ovens" },
    { id: "usda-temp", label: "USDA FSIS — Safe Minimum Internal Temperature Chart", url: "https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart" },
    { id: "fda-mw", label: "FDA — Microwave Ovens", url: "https://www.fda.gov/radiation-emitting-products/resources-you-radiation-emitting-products/microwave-ovens" },
    { id: "fda-safe", label: "FDA — Safe Food Handling (COOK)", url: "https://www.fda.gov/food/buy-store-serve-safe-food/safe-food-handling" },
    { id: "mfds-press", label: "식약처 보도자료(2019-05-29) — 전자레인지로 음식 데울 때는 전용 용기에", url: "https://www.yna.co.kr/view/RPR20190529011400353" },
    { id: "mfds-container", label: "식품안전나라 — 전자레인지 전용 식품용기, 바로 알고 사용해요!(2020-12-08)", url: "https://www.foodsafetykorea.go.kr/portal/board/boardDetail.do?bbs_no=bbs231&menu_grp=MENU_NEW01&menu_no=2694&ntctxt_no=1082132" },
    { id: "mfds-plastic", label: "식품안전나라 — 합성수지제 밀폐용기 등 주방기구 안전 사용 가이드", url: "https://www.foodsafetykorea.go.kr/portal/board/boardDetail.do?bbs_no=bbs001&menu_grp=MENU_NEW01&menu_no=3120&ntctxt_no=21750" },
    { id: "lg-manual", label: "LG전자 전자레인지 사용설명서(MWJ23PI·MWJ25PI)", url: "https://gscs-b2c.lge.com/open/downloadFile?fileId=uTblKnUavHksC4PsafxKeQ" },
    { id: "cj-faq", label: "CJ제일제당 FAQ — 햇반 솥반 조리법(700W 2분·1000W 1분 30초)", url: "https://www.cj.co.kr/kr/support/faq/2080" },
    { id: "cj-market", label: "CJ제일제당 — 햇반 100%국내산 현미밥 130g(700W 1개 1분 30초·2개 2분 30초)", url: "https://www.cjthemarket.com/the/product/product-main?prdCd=40119193" },
    { id: "samsung-spec", label: "삼성전자 MS23K3513AK 사양 — 소비전력 1,100W·고주파 출력 700W", url: "https://price.enuri.com/catalog/13215092" }
  ]
};
