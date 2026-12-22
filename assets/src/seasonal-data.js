/* =========================================================
   푸드픽 — 제철 식재료 · 오늘의 제철 메뉴 데이터 (SEASONAL_DATA)
   ---------------------------------------------------------
   · 12개월(1~12월)마다 계절(seasons 4종: 봄·여름·가을·겨울)과
     수산물(seafood)·채소(veg)·과일(fruit)·대표 제철 메뉴(dishes),
     장보기 포인트(shoppingTip)·보관 팁(storageTip)을 담았습니다.
   · 제철 시기는 남해·동해·서해 산지와 햇살·노지 기준의 대략적인
     '맛있을 때'이고, 해마다 날씨·수온에 따라 조금씩 달라집니다.
   · 가격·영양 정보가 아니라 장보기 참고용 목록이며, 특정 상품을
     보증하지 않습니다.
   ========================================================= */
window.SEASONAL_DATA = {
  version: "2026.12.22",
  updated: "2026-12-22",

  /* 계절 4종 — 색 띠와 쿠팡 추천 상황 키로 씁니다 */
  seasons: {
    spring: { id: "spring", label: "봄", emoji: "🌱", months: [3, 4, 5] },
    summer: { id: "summer", label: "여름", emoji: "☀️", months: [6, 7, 8] },
    autumn: { id: "autumn", label: "가을", emoji: "🍂", months: [9, 10, 11] },
    winter: { id: "winter", label: "겨울", emoji: "❄️", months: [12, 1, 2] }
  },

  months: [
    {
      month: 1, label: "1월", season: "winter",
      headline: "과메기·굴·대구가 제맛인 한겨울",
      seafood: [
        { name: "과메기", note: "포항 구룡포 · 11~1월" },
        { name: "굴", note: "11~2월, 겨울이 가장 통통" },
        { name: "대구", note: "12~2월, 맑은 대구탕" },
        { name: "방어", note: "11~2월, 기름 오른 회" },
        { name: "꼬막", note: "11~3월, 벌교 참꼬막" }
      ],
      veg: [
        { name: "시금치", note: "겨울 시금치, 단맛이 돌아요" },
        { name: "배추", note: "겨울 배추, 속이 꽉 차요" },
        { name: "무", note: "겨울 무는 단단하고 달아요" },
        { name: "대파", note: "국물·전골에 좋아요" },
        { name: "브로콜리", note: "송이가 단단한 것" }
      ],
      fruit: [
        { name: "딸기", note: "12~3월, 설향·킹스베리" },
        { name: "한라봉", note: "12~3월, 껍질이 얇은 것" },
        { name: "귤", note: "12~1월, 제주 노지 귤" },
        { name: "사과", note: "저장 사과, 겨울 내내" }
      ],
      dishes: [
        { name: "굴국밥", note: "얼큰한 국물에 굴 듬뿍" },
        { name: "과메기쌈", note: "미역·쪽파·마늘에 초장" },
        { name: "대구탕", note: "살이 흰 대구로 맑게" },
        { name: "방어회", note: "겨울 방어는 회로 제격" },
        { name: "떡국", note: "설 전후로 먹는 겨울 메뉴" }
      ],
      shoppingTip: "딸기는 꼭지가 마르지 않고 향이 진한 것, 굴은 껍데기를 닫고 있는 것으로 고르세요.",
      storageTip: "딸기는 씻지 말고 냉장 1~2일 안에, 과메기는 먹을 만큼씩 냉동 보관하세요."
    },
    {
      month: 2, label: "2월", season: "winter",
      headline: "매생이·냉이·봄동, 봄이 먼저 오는 2월",
      seafood: [
        { name: "도미", note: "겨울~초봄, 참돔 회" },
        { name: "꼬막", note: "11~3월, 삶아서 초장에" },
        { name: "매생이", note: "11~3월, 겨울 국물" },
        { name: "대구", note: "12~2월, 아직 제철" },
        { name: "바지락", note: "국·칼국수에 좋아요" }
      ],
      veg: [
        { name: "냉이", note: "2~4월, 향이 진한 봄나물" },
        { name: "달래", note: "2~4월, 매콤한 봄나물" },
        { name: "봄동", note: "2~4월, 겉절이·쌈" },
        { name: "시금치", note: "2월까지 제맛" },
        { name: "양배추", note: "겨울 양배추는 단맛" }
      ],
      fruit: [
        { name: "딸기", note: "2월이 한창" },
        { name: "한라봉", note: "12~3월" },
        { name: "천혜향", note: "2~4월, 껍질이 잘 벗겨져요" },
        { name: "사과", note: "저장 사과" }
      ],
      dishes: [
        { name: "매생이굴국", note: "매생이와 굴로 뽀얗게" },
        { name: "냉이된장국", note: "향긋한 봄맛 국물" },
        { name: "달래장", note: "밥·고기와 함께" },
        { name: "봄동겉절이", note: "새콤달콤 겉절이" },
        { name: "꼬막무침", note: "삶은 꼬막에 초장" }
      ],
      shoppingTip: "냉이·달래는 잎이 연하고 뿌리가 선명한 것, 꼬막은 껍데기가 깨지지 않은 것으로 고르세요.",
      storageTip: "매생이는 물기를 빼고 냉동, 냉이는 젖은 키친타월에 싸 냉장 2~3일 안에 드세요."
    },
    {
      month: 3, label: "3월", season: "spring",
      headline: "도다리·쑥·주꾸미, 봄 제철이 시작돼요",
      seafood: [
        { name: "꼬막", note: "3월까지 제맛" },
        { name: "주꾸미", note: "3~5월, 쭈꾸미" },
        { name: "도다리", note: "3~5월, 남도 쑥국" },
        { name: "바지락", note: "3~5월, 봄 바지락" },
        { name: "멍게", note: "3~5월, 봄 멍게" }
      ],
      veg: [
        { name: "냉이", note: "3월이 한창" },
        { name: "달래", note: "3월이 한창" },
        { name: "쑥", note: "3~4월, 향과 쓴맛" },
        { name: "취나물", note: "3~5월, 봄나물" },
        { name: "미나리", note: "3~4월, 향이 진해요" }
      ],
      fruit: [
        { name: "딸기", note: "3월이 한창" },
        { name: "한라봉", note: "3월 끝물" }
      ],
      dishes: [
        { name: "꼬막비빔밥", note: "초장에 비벼 먹는 한 그릇" },
        { name: "주꾸미볶음", note: "매콤하게 볶아요" },
        { name: "도다리쑥국", note: "남도 봄 국물" },
        { name: "쑥국", note: "된장 베이스에 쑥" },
        { name: "냉이된장국", note: "3월 냉이로" }
      ],
      shoppingTip: "3월 도다리와 쑥으로 도다리쑥국을 끓여 보세요. 주꾸미는 다리가 통통한 것으로 고르세요.",
      storageTip: "나물은 씻지 말고 젖은 키친타월에 싸서 냉장 2~3일 안에 쓰세요."
    },
    {
      month: 4, label: "4월", season: "spring",
      headline: "멍게·도다리·취나물, 향긋한 4월",
      seafood: [
        { name: "도다리", note: "4월이 제맛" },
        { name: "주꾸미", note: "4~5월" },
        { name: "멍게", note: "4~5월, 알이 꽉" },
        { name: "키조개", note: "봄 키조개" },
        { name: "도미", note: "봄 도미" }
      ],
      veg: [
        { name: "쑥", note: "4월까지" },
        { name: "취나물", note: "4~5월" },
        { name: "곤드레", note: "4~5월, 밥에 넣어요" },
        { name: "아스파라거스", note: "4~5월, 봄 아스파라거스" },
        { name: "완두콩", note: "4~6월" }
      ],
      fruit: [
        { name: "딸기", note: "4월 끝물" },
        { name: "참외", note: "하우스 참외" }
      ],
      dishes: [
        { name: "도다리회", note: "쫄깃한 봄 회" },
        { name: "멍게비빔밥", note: "향긋한 멍게 한 그릇" },
        { name: "주꾸미볶음", note: "봄 주꾸미로" },
        { name: "취나물볶음", note: "들기름에 볶아요" },
        { name: "완두콩밥", note: "알알이 톡톡" }
      ],
      shoppingTip: "멍게는 물이 맑고 탱탱한 것, 취나물은 줄기가 연한 봄나물을 고르세요.",
      storageTip: "멍게는 소금물에 살짝 헹궈 냉장 1~2일 안에, 조개류는 하루 이틀 안에 드세요."
    },
    {
      month: 5, label: "5월", season: "spring",
      headline: "햇감자·매실·참외, 초여름 문턱 5월",
      seafood: [
        { name: "멍게", note: "5월까지" },
        { name: "주꾸미", note: "5월 끝물" },
        { name: "낙지", note: "5~6월" },
        { name: "키조개", note: "봄 끝물" },
        { name: "오징어", note: "봄 오징어" }
      ],
      veg: [
        { name: "취나물", note: "5월까지" },
        { name: "곤드레", note: "5월이 한창" },
        { name: "아스파라거스", note: "5월까지" },
        { name: "완두콩", note: "5~6월" },
        { name: "햇감자", note: "5~6월, 햇감자" }
      ],
      fruit: [
        { name: "참외", note: "5~6월, 성주 참외" },
        { name: "매실", note: "5~6월, 초록빛" },
        { name: "딸기", note: "5월 끝물" }
      ],
      dishes: [
        { name: "낙지볶음", note: "매콤한 한 접시" },
        { name: "멍게비빔밥", note: "봄 끝의 별미" },
        { name: "햇감자조림", note: "알이 작은 햇감자로" },
        { name: "매실청", note: "한 해 두고 마실 매실" },
        { name: "참외샐러드", note: "아삭달콤 후식" }
      ],
      shoppingTip: "햇감자는 껍질에 흙이 살짝 묻고 단단한 것, 매실은 초록빛이 선명한 것으로 고르세요.",
      storageTip: "매실은 씻어 물기를 빼고 설탕에 재우고, 햇감자는 신문지에 싸 어둡고 서늘한 곳에 두세요."
    },
    {
      month: 6, label: "6월", season: "summer",
      headline: "민어·열무·매실, 장마 전 6월",
      seafood: [
        { name: "민어", note: "6~8월, 여름 민어" },
        { name: "낙지", note: "6월까지" },
        { name: "오징어", note: "초여름 오징어" },
        { name: "키조개", note: "6월 끝물" },
        { name: "갑오징어", note: "6~7월" }
      ],
      veg: [
        { name: "햇양파", note: "6월, 햇양파" },
        { name: "햇마늘", note: "6월, 알이 단단한 것" },
        { name: "오이", note: "여름 오이" },
        { name: "애호박", note: "초여름 애호박" },
        { name: "열무", note: "6~8월, 열무" }
      ],
      fruit: [
        { name: "참외", note: "6월이 한창" },
        { name: "매실", note: "6월이 한창" },
        { name: "체리", note: "6월, 꼭지가 붙은 것" },
        { name: "수박", note: "초여름 하우스 수박" }
      ],
      dishes: [
        { name: "민어회", note: "여름에 기름 오른 민어" },
        { name: "열무국수", note: "시원한 국물국수" },
        { name: "오이소박이", note: "6월 오이로 담가요" },
        { name: "비빔국수", note: "새콤매콤 한 그릇" },
        { name: "매실장아찌", note: "밥반찬으로 좋아요" }
      ],
      shoppingTip: "민어는 배가 노란빛이 도는 여름 제철 생선, 열무는 잎이 진하고 줄기가 단단한 것을 고르세요.",
      storageTip: "채소는 키친타월에 싸 냉장칸에, 자른 수박은 랩을 씌워 하루 안에 드세요."
    },
    {
      month: 7, label: "7월", season: "summer",
      headline: "삼계탕·장어·수박, 복날이 있는 7월",
      seafood: [
        { name: "민어", note: "7~8월이 제맛" },
        { name: "병어", note: "6~9월, 구이·조림" },
        { name: "장어", note: "7~8월, 복날 보양" },
        { name: "갑오징어", note: "7월까지" },
        { name: "낙지", note: "여름 낙지" }
      ],
      veg: [
        { name: "오이", note: "수분 보충에 좋아요" },
        { name: "애호박", note: "7월이 한창" },
        { name: "토마토", note: "여름 토마토" },
        { name: "가지", note: "7~8월 가지" },
        { name: "옥수수", note: "7~8월, 알이 꽉 찬 것" }
      ],
      fruit: [
        { name: "수박", note: "7월이 한창" },
        { name: "참외", note: "7월까지" },
        { name: "복숭아", note: "7~8월, 향이 진한 것" },
        { name: "블루베리", note: "7~8월" },
        { name: "자두", note: "7월" }
      ],
      dishes: [
        { name: "삼계탕", note: "초복에 닭 한 마리" },
        { name: "장어구이", note: "복날 보양 메뉴" },
        { name: "민어탕", note: "맑게 끓인 여름 탕" },
        { name: "열무국수", note: "더위에 한 그릇" },
        { name: "냉면", note: "여름 점심 단골" }
      ],
      shoppingTip: "초복 전후로 삼계탕 닭과 장어가 잘 나가요. 수박은 꼭지가 마르고 소리가 맑은 것을 고르세요.",
      storageTip: "복숭아는 실온 1~2일 뒤 냉장, 자른 수박은 랩으로 덮어 하루 안에 드세요."
    },
    {
      month: 8, label: "8월", season: "summer",
      headline: "포도·전복·삼계탕, 더위 끝자락 8월",
      seafood: [
        { name: "장어", note: "8월까지 보양" },
        { name: "병어", note: "8월이 제맛" },
        { name: "전복", note: "8~9월, 활전복" },
        { name: "갑오징어", note: "초가을까지" },
        { name: "민어", note: "8월 끝물" }
      ],
      veg: [
        { name: "토마토", note: "8월이 한창" },
        { name: "오이", note: "8월까지" },
        { name: "가지", note: "8월이 한창" },
        { name: "풋고추", note: "8월, 고추" },
        { name: "아욱", note: "여름 아욱국" }
      ],
      fruit: [
        { name: "포도", note: "8~9월, 알이 꽉 찬 것" },
        { name: "복숭아", note: "8월까지" },
        { name: "무화과", note: "8~10월" },
        { name: "수박", note: "8월 끝물" }
      ],
      dishes: [
        { name: "삼계탕", note: "말복까지 보양" },
        { name: "장어구이", note: "여름 끝 보양" },
        { name: "전복죽", note: "전복으로 속 달래기" },
        { name: "가지볶음", note: "밥반찬으로 좋아요" },
        { name: "토마토냉파스타", note: "더운 날 한 접시" }
      ],
      shoppingTip: "말복까지 삼계탕·장어, 포도는 알이 꽉 차고 풋내가 없는 것을 고르세요.",
      storageTip: "포도는 씻지 말고 냉장, 무화과는 냉장 2~3일 안에 드세요."
    },
    {
      month: 9, label: "9월", season: "autumn",
      headline: "전어·갈치·버섯, 가을이 오는 9월",
      seafood: [
        { name: "전어", note: "9~11월, 가을 전어" },
        { name: "갈치", note: "9~11월, 은빛이 선명한 것" },
        { name: "고등어", note: "가을 고등어" },
        { name: "꽃게", note: "9~10월, 살 오른 게" },
        { name: "오징어", note: "9~12월" }
      ],
      veg: [
        { name: "연근", note: "9~11월, 아삭한 것" },
        { name: "고구마", note: "9~11월, 햇고구마" },
        { name: "버섯", note: "가을 버섯" },
        { name: "토란", note: "9~10월, 국에 넣어요" },
        { name: "시금치", note: "가을 시금치" }
      ],
      fruit: [
        { name: "포도", note: "9월이 한창" },
        { name: "사과", note: "9~11월, 햇사과" },
        { name: "배", note: "9~10월, 햇배" },
        { name: "무화과", note: "9월까지" },
        { name: "대추", note: "9~10월" }
      ],
      dishes: [
        { name: "전어구이", note: "가을 전어는 굽거나 회로" },
        { name: "갈치조림", note: "고등어보다 담백" },
        { name: "고등어구이", note: "가을 고등어로" },
        { name: "꽃게탕", note: "9월 꽃게로 시원하게" },
        { name: "버섯전골", note: "가을 버섯 모둠" }
      ],
      shoppingTip: "전어는 가을 한 철, 꽃게는 배 부분이 단단한 수게가 살이 많아요.",
      storageTip: "버섯은 키친타월에 싸 냉장, 고구마는 신문지에 싸 서늘한 곳에 두세요."
    },
    {
      month: 10, label: "10월", season: "autumn",
      headline: "대하·암꽃게·단감, 가을 진짜 제맛 10월",
      seafood: [
        { name: "전어", note: "10월이 제맛" },
        { name: "갈치", note: "10월까지" },
        { name: "고등어", note: "10월이 한창" },
        { name: "꽃게", note: "10~11월, 알 찬 암게" },
        { name: "대하", note: "9~11월, 소금구이" }
      ],
      veg: [
        { name: "배추", note: "가을 배추" },
        { name: "무", note: "김장 무" },
        { name: "고구마", note: "10월이 한창" },
        { name: "연근", note: "10월까지" },
        { name: "버섯", note: "가을 버섯" }
      ],
      fruit: [
        { name: "사과", note: "10월이 한창" },
        { name: "배", note: "10월이 한창" },
        { name: "단감", note: "10~11월, 단단한 것" },
        { name: "대추", note: "10월까지" },
        { name: "석류", note: "9~10월, 알이 꽉 찬 것" }
      ],
      dishes: [
        { name: "간장게장", note: "알 찬 암꽃게로" },
        { name: "대하소금구이", note: "대하를 통째로 구워요" },
        { name: "갈치조림", note: "10월 갈치로" },
        { name: "전어구이", note: "전어 끝물" },
        { name: "단감샐러드", note: "아삭한 가을 후식" }
      ],
      shoppingTip: "10~11월 암꽃게는 알이 꽉 차 있어요. 배추·무는 김장 전에 미리 사 두면 좋아요.",
      storageTip: "대하는 살아 있는 채로 냉장, 단감은 사과와 떨어뜨려 보관하세요."
    },
    {
      month: 11, label: "11월", season: "autumn",
      headline: "김장·굴·과메기, 겨울 준비 11월",
      seafood: [
        { name: "굴", note: "11~2월, 겨울 굴" },
        { name: "과메기", note: "11~1월, 구룡포" },
        { name: "방어", note: "11~2월, 살 오른 방어" },
        { name: "고등어", note: "11월까지" },
        { name: "홍합", note: "11~3월" }
      ],
      veg: [
        { name: "배추", note: "김장 배추" },
        { name: "무", note: "김장 무" },
        { name: "갓", note: "10~11월, 갓김치" },
        { name: "쪽파", note: "김장·국물에" },
        { name: "시금치", note: "11월 시금치" }
      ],
      fruit: [
        { name: "귤", note: "11~1월, 제주 귤" },
        { name: "단감", note: "11월까지" },
        { name: "사과", note: "저장 사과" },
        { name: "배", note: "저장 배" },
        { name: "한라봉", note: "11월 말부터" }
      ],
      dishes: [
        { name: "굴전", note: "굴을 듬뿍 부쳐요" },
        { name: "굴국밥", note: "시원한 굴 국물" },
        { name: "김장김치", note: "11월 김장철" },
        { name: "방어회", note: "겨울 방어 시작" },
        { name: "과메기쌈", note: "과메기 시작" }
      ],
      shoppingTip: "김장철 배추·무는 속이 꽉 찬 것으로, 굴은 껍데기를 닫고 있는 것으로 고르세요.",
      storageTip: "굴은 0~5℃ 냉장 1~2일, 김장김치는 서늘한 곳에서 익힌 뒤 냉장하세요."
    },
    {
      month: 12, label: "12월", season: "winter",
      headline: "딸기·굴·방어, 크리스마스 달 12월",
      seafood: [
        { name: "굴", note: "12월이 가장 통통" },
        { name: "과메기", note: "12월이 제맛" },
        { name: "방어", note: "12월 방어는 기름이 올라요" },
        { name: "대구", note: "12~2월" },
        { name: "꼬막", note: "12월까지 제맛" }
      ],
      veg: [
        { name: "배추", note: "겨울 배추" },
        { name: "무", note: "겨울 무는 달아요" },
        { name: "시금치", note: "12월 시금치" },
        { name: "양배추", note: "겨울 양배추" },
        { name: "대파", note: "국물·전골에" }
      ],
      fruit: [
        { name: "딸기", note: "12~3월, 첫 출하" },
        { name: "귤", note: "12월이 한창" },
        { name: "한라봉", note: "12월부터" },
        { name: "사과", note: "저장 사과" },
        { name: "배", note: "저장 배" }
      ],
      dishes: [
        { name: "굴국밥", note: "얼큰한 국물에 굴" },
        { name: "과메기쌈", note: "연말 술자리 안주" },
        { name: "대구탕", note: "겨울 대구로 맑게" },
        { name: "방어회", note: "겨울 방어는 회로" },
        { name: "시금치나물", note: "데쳐서 참기름·깨" }
      ],
      shoppingTip: "연말엔 딸기와 굴, 겨울 방어는 기름이 올라 회로 좋아요.",
      storageTip: "딸기는 씻지 말고 냉장 1~2일, 굴은 흐르는 물에 살살 씻어 바로 드세요."
    }
  ]
};
