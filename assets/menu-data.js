/* =========================================================
   오늘 뭐 먹지 — 메뉴 데이터
   ---------------------------------------------------------
   · 카테고리 3종: 점심 / 음료·카페 / 저녁·야식
   · 각 메뉴: 이름, 이모지, 분류(group), 태그(tags), 가격대(price),
     한 줄 추천(note), 어울리는 짝(pairing), 지도 검색어(search)
   · 가격은 2026년 서울·수도권 기준 대략적인 범위입니다.
     (배달·프랜차이즈·지역에 따라 달라질 수 있어 결과 화면에서도
      '대략'임을 함께 안내합니다.)
   ========================================================= */
window.MENU_DATA = {
  version: "2026.12.17",
  updated: "2026-12-17",
  categories: [
    /* ---------------------------------------------------------
       1. 점심 메뉴
       --------------------------------------------------------- */
    {
      id: "lunch",
      label: "점심 메뉴",
      short: "점심",
      emoji: "🍚",
      resultLabel: "오늘의 점심",
      shareLabel: "점심",
      mapLabel: "주변 맛집 찾기",
      pairingLabel: "어울리는 사이드",
      description: "한식부터 아시안까지, 37가지 점심 후보. 회의 전이든 후든 5분 안에 결정하세요.",
      filters: [
        { key: "type", label: "종류", kind: "group" },
        { key: "mood", label: "상황", kind: "tag", options: ["혼밥", "해장", "회식", "든든함", "가성비"] },
        { key: "style", label: "스타일", kind: "tag", options: ["국물", "면", "밥", "매운맛", "담백함", "가벼움"] },
        { key: "budget", label: "예산", kind: "budget", single: true, hint: "1인 기준 대략", options: [
          { value: "under10", label: "1만 원 이하", max: 10000 },
          { value: "10to20", label: "1~2만 원", min: 10000, max: 20000 },
          { value: "over20", label: "기분 낼 때", min: 20000 }
        ] }
      ],
      items: [
        { id: "kimchi-jjigae", name: "김치찌개", emoji: "🍲", group: "한식", tags: ["혼밥", "국물", "밥", "매운맛", "든든함"], price: [8000, 10000], note: "국물 한 숟갈이면 밥 두 공기가 사라진다. 점심의 기본값.", pairing: "계란말이" },
        { id: "doenjang-jjigae", name: "된장찌개", emoji: "🍲", group: "한식", tags: ["혼밥", "국물", "밥", "담백함", "가성비"], price: [7500, 9000], note: "집밥이 그리운 날, 가장 빠른 위로.", pairing: "우엉조림" },
        { id: "sundubu-jjigae", name: "순두부찌개", emoji: "🥘", group: "한식", tags: ["혼밥", "국물", "매운맛", "해장", "밥"], price: [8000, 10000], note: "보글보글 끓는 순간 이미 절반은 성공.", pairing: "계란후라이" },
        { id: "jeyuk-bokkeum", name: "제육볶음", emoji: "🍖", group: "한식", tags: ["밥", "매운맛", "든든함", "회식"], price: [9000, 11000], note: "매콤한 고기 한 점에 밥 한 숟갈, 오후가 버텨진다.", pairing: "된장국" },
        { id: "bibimbap", name: "비빔밥", emoji: "🥗", group: "한식", tags: ["밥", "혼밥", "담백함", "가성비"], price: [8000, 10000], note: "비비는 손목 운동까지 하면 건강한 점심.", pairing: "미역국" },
        { id: "bulgogi-jeongsik", name: "불고기정식", emoji: "🥩", group: "한식", tags: ["밥", "든든함", "회식", "담백함"], price: [12000, 15000], note: "달큰한 불고기 국물에 밥 말아 먹으면 그날은 좋은 날.", pairing: "잡채" },
        { id: "naengmyeon", name: "냉면", emoji: "🍜", group: "한식", tags: ["면", "담백함", "가성비"], price: [9000, 12000], note: "입안이 텁텁할 때, 시원함이 답이다.", pairing: "수육" },
        { id: "kalguksu", name: "칼국수", emoji: "🍜", group: "한식", tags: ["면", "국물", "혼밥", "가성비"], price: [8000, 9500], note: "바지락 국물에 김치 하나면 충분한 점심.", pairing: "겉절이" },
        { id: "haejangguk", name: "뼈해장국", emoji: "🍲", group: "한식", tags: ["해장", "국물", "든든함", "밥"], price: [9000, 11000], note: "어제의 나를 오늘의 내가 책임지는 메뉴.", pairing: "깍두기" },
        { id: "jajangmyeon", name: "짜장면", emoji: "🍜", group: "중식", tags: ["면", "혼밥", "가성비", "든든함"], price: [7000, 9000], note: "단무지를 먼저 먹을지 나중에 먹을지로 취향이 갈린다.", pairing: "군만두" },
        { id: "jjamppong", name: "짬뽕", emoji: "🍜", group: "중식", tags: ["면", "국물", "매운맛", "해장"], price: [8000, 10000], note: "불맛 나는 국물 한 모금에 코가 뻥.", pairing: "탕수육" },
        { id: "mapo-deopbap", name: "마파두부덮밥", emoji: "🍛", group: "중식", tags: ["밥", "매운맛", "혼밥"], price: [8000, 10000], note: "밥 위에 두부와 고기, 매콤함까지 한 그릇.", pairing: "계란탕" },
        { id: "maratang", name: "마라탕", emoji: "🌶️", group: "중식", tags: ["국물", "매운맛", "혼밥"], price: [10000, 14000], note: "재료 고르는 재미, 맵기 조절하는 책임은 본인 몫.", pairing: "꿔바로우" },
        { id: "dimsum", name: "딤섬", emoji: "🥟", group: "중식", tags: ["담백함", "회식", "가벼움"], price: [9000, 13000], note: "하나씩 집어 먹다 보면 어느새 배가 찬다.", pairing: "군만두" },
        { id: "sushi", name: "초밥", emoji: "🍣", group: "일식", tags: ["밥", "담백함", "회식"], price: [12000, 18000], note: "오늘은 나에게 생선 한 점의 사치를.", pairing: "미소국" },
        { id: "ramen", name: "라멘", emoji: "🍜", group: "일식", tags: ["면", "국물", "혼밥", "든든함"], price: [9000, 12000], note: "진한 국물과 쫄깃한 면, 후루룩 소리는 예의.", pairing: "차슈 추가" },
        { id: "donkatsu", name: "돈카츠", emoji: "🍱", group: "일식", tags: ["밥", "든든함", "혼밥"], price: [10000, 13000], note: "바삭함이 중요한 날, 소스는 찍먹이든 부먹이든.", pairing: "샐러드" },
        { id: "udon", name: "우동", emoji: "🍜", group: "일식", tags: ["면", "국물", "담백함", "가성비"], price: [7500, 9500], note: "속이 편안한 국물, 오후 회의 전에 딱.", pairing: "유부초밥" },
        { id: "gyudon", name: "규동", emoji: "🍚", group: "일식", tags: ["밥", "혼밥", "가성비", "든든함"], price: [8000, 10000], note: "달큰한 소고기와 밥, 5분이면 나오는 점심.", pairing: "반숙란" },
        { id: "sakedon", name: "사케동", emoji: "🍣", group: "일식", tags: ["밥", "담백함"], price: [13000, 17000], note: "연어가 올라간 밥 한 그릇, 오늘은 좀 특별하게.", pairing: "미소국" },
        { id: "pasta", name: "파스타", emoji: "🍝", group: "양식", tags: ["면", "담백함", "회식"], price: [12000, 16000], note: "점심에 파스타를 먹으면 오후가 조금 느긋해진다.", pairing: "자몽에이드" },
        { id: "hambak-steak", name: "함박스테이크", emoji: "🍽️", group: "양식", tags: ["든든함", "밥", "회식"], price: [12000, 15000], note: "철판 위에서 졸졸, 소스까지 밥에 비벼.", pairing: "스프" },
        { id: "sandwich", name: "샌드위치", emoji: "🥪", group: "양식", tags: ["가벼움", "담백함", "혼밥"], price: [6000, 8500], note: "빨리 먹고 빨리 돌아와야 하는 날의 정답.", pairing: "아메리카노" },
        { id: "risotto", name: "리조또", emoji: "🍚", group: "양식", tags: ["밥", "담백함", "회식"], price: [12000, 15000], note: "크림이 밥알을 감싸는 순간, 점심이 근사해진다.", pairing: "갈릭 브레드" },
        { id: "gimbap", name: "김밥", emoji: "🍙", group: "분식", tags: ["혼밥", "가성비", "가벼움", "밥"], price: [3500, 5000], note: "한 줄이면 가볍게, 두 줄이면 든든하게.", pairing: "어묵국" },
        { id: "tteokbokki", name: "떡볶이", emoji: "🌶️", group: "분식", tags: ["매운맛", "가성비", "혼밥"], price: [5000, 7000], note: "매운맛에 순대 하나 추가하면 완벽한 조합.", pairing: "순대" },
        { id: "rabokki", name: "라볶이", emoji: "🍜", group: "분식", tags: ["면", "매운맛", "가성비"], price: [5500, 7500], note: "떡과 라면을 동시에, 욕심이 만든 최고의 메뉴.", pairing: "김말이" },
        { id: "jjolmyeon", name: "쫄면", emoji: "🍜", group: "분식", tags: ["면", "매운맛", "가성비"], price: [6000, 7500], note: "새콤달콤 매콤, 씹는 맛이 일품.", pairing: "만두" },
        { id: "toast", name: "길거리 토스트", emoji: "🍞", group: "분식", tags: ["가벼움", "가성비", "혼밥"], price: [3000, 5000], note: "계란과 햄, 케첩의 삼각편대.", pairing: "우유" },
        { id: "pho", name: "쌀국수", emoji: "🍜", group: "아시안", tags: ["면", "국물", "담백함", "해장"], price: [9000, 12000], note: "향긋한 국물에 숙주 듬뿍, 속이 정리된다.", pairing: "반미" },
        { id: "padthai", name: "팟타이", emoji: "🍝", group: "아시안", tags: ["면", "담백함", "회식"], price: [10000, 13000], note: "새콤한 면에 땅콩 부숴 넣으면 여행 기분.", pairing: "타코" },
        { id: "curry", name: "카레라이스", emoji: "🍛", group: "아시안", tags: ["밥", "든든함", "혼밥"], price: [8000, 10000], note: "노란 밥 위에 카레, 단무지까지 있어야 완성.", pairing: "피클" },
        { id: "banhmi", name: "반미", emoji: "🥖", group: "아시안", tags: ["가성비", "혼밥", "가벼움"], price: [6000, 8000], note: "바게트 사이에 고기와 채소, 한 손으로 해결.", pairing: "연유 커피" },
        { id: "nasi-goreng", name: "나시고랭", emoji: "🍚", group: "아시안", tags: ["밥", "매운맛"], price: [10000, 13000], note: "볶음밥에 달걀 프라이, 노른자 터뜨리면 끝.", pairing: "사테" },
        { id: "steak-jeongsik", name: "스테이크 정식", emoji: "🥩", group: "양식", tags: ["든든함", "회식", "담백함"], price: [22000, 32000], note: "오늘만큼은 점심에도 포크와 나이프.", pairing: "구운 채소" },
        { id: "jangeo-deopbap", name: "장어덮밥", emoji: "🍱", group: "일식", tags: ["밥", "든든함", "담백함"], price: [22000, 28000], note: "기력 보충이 필요한 날의 확실한 선택.", pairing: "미소국" },
        { id: "gwangeo-hoe", name: "광어회", emoji: "🐟", group: "일식", tags: ["담백함", "회식"], price: [25000, 35000], note: "점심에 회를 뜨면 오후가 특별해진다.", pairing: "매운탕" }
      ]
    },

    /* ---------------------------------------------------------
       2. 음료·카페
       --------------------------------------------------------- */
    {
      id: "drinks",
      label: "음료·카페",
      short: "음료",
      emoji: "☕",
      resultLabel: "오늘의 음료",
      shareLabel: "음료",
      mapLabel: "주변 카페 찾기",
      pairingLabel: "어울리는 디저트",
      description: "커피부터 디카페인·스무디까지 27잔. 카페인 양과 온도까지 골라 드세요.",
      filters: [
        { key: "type", label: "종류", kind: "group" },
        { key: "temp", label: "온도", kind: "temp", options: [ { value: "ice", label: "아이스" }, { value: "hot", label: "핫" } ] },
        { key: "taste", label: "맛", kind: "tag", options: ["달달함", "깔끔함", "고소함", "상큼함"] },
        { key: "etc", label: "기타", kind: "tag", options: ["카페인프리", "저칼로리"] },
        { key: "budget", label: "예산", kind: "budget", single: true, hint: "1잔 기준 대략", options: [
          { value: "under5", label: "5천 원 이하", max: 5000 }
        ] }
      ],
      items: [
        { id: "americano", name: "아메리카노", emoji: "☕", group: "커피", tags: ["깔끔함", "저칼로리"], temp: "both", price: [2500, 4500], note: "고민될 땐 아메리카노. 실패 확률 0%.", pairing: "아몬드 크루아상" },
        { id: "cafe-latte", name: "카페라떼", emoji: "🥛", group: "라떼", tags: ["고소함", "달달함"], temp: "both", price: [3500, 5500], note: "우유의 부드러움이 커피를 감싼다.", pairing: "버터 스콘" },
        { id: "vanilla-latte", name: "바닐라라떼", emoji: "🍦", group: "라떼", tags: ["달달함", "고소함"], temp: "both", price: [4000, 6000], note: "달콤함이 필요한 오후 3시.", pairing: "치즈케이크" },
        { id: "caramel-macchiato", name: "카라멜마키아토", emoji: "🍯", group: "라떼", tags: ["달달함", "고소함"], temp: "both", price: [4500, 6000], note: "카라멜 한 줄이 기분을 바꾼다.", pairing: "솔티드 카라멜 쿠키" },
        { id: "dolce-latte", name: "돌체라떼", emoji: "🍮", group: "라떼", tags: ["달달함", "고소함"], temp: "both", price: [4500, 6500], note: "디저트를 마시는 기분.", pairing: "티라미수" },
        { id: "cold-brew", name: "콜드브루", emoji: "🧊", group: "커피", tags: ["깔끔함", "저칼로리"], temp: "ice", price: [3500, 5500], note: "천천히 내린 만큼 깔끔한 맛.", pairing: "비스코티" },
        { id: "espresso", name: "에스프레소", emoji: "☕", group: "커피", tags: ["깔끔함", "저칼로리"], temp: "hot", price: [2000, 3500], note: "한 잔에 집중력 충전.", pairing: "아몬드 한 줌" },
        { id: "flat-white", name: "플랫화이트", emoji: "🥛", group: "커피", tags: ["고소함", "깔끔함"], temp: "both", price: [4000, 5500], note: "우유 거품이 얇아 커피 맛이 또렷.", pairing: "크루아상" },
        { id: "mocha", name: "카페모카", emoji: "🍫", group: "라떼", tags: ["달달함", "고소함"], temp: "both", price: [4500, 6000], note: "초콜릿과 커피의 동맹.", pairing: "브라우니" },
        { id: "decaf-americano", name: "디카페인 아메리카노", emoji: "🌙", group: "디카페인", tags: ["깔끔함", "카페인프리", "저칼로리"], temp: "both", price: [3000, 5000], note: "늦은 오후에도 부담 없는 커피.", pairing: "오트 쿠키" },
        { id: "decaf-latte", name: "디카페인 카페라떼", emoji: "🌙", group: "디카페인", tags: ["고소함", "카페인프리"], temp: "both", price: [4000, 5500], note: "잠은 지키고 커피는 즐기고.", pairing: "마들렌" },
        { id: "rooibos", name: "루이보스티", emoji: "🫖", group: "티·에이드", tags: ["카페인프리", "깔끔함"], temp: "both", price: [3500, 5000], note: "은은한 단맛, 카페인은 없음.", pairing: "호두 파운드" },
        { id: "chamomile", name: "캐모마일", emoji: "🌼", group: "티·에이드", tags: ["카페인프리", "깔끔함"], temp: "hot", price: [3500, 5000], note: "꽃향기로 마음을 진정시키는 한 잔.", pairing: "꿀 토스트" },
        { id: "peppermint", name: "페퍼민트", emoji: "🌿", group: "티·에이드", tags: ["카페인프리", "깔끔함", "저칼로리"], temp: "both", price: [3500, 5000], note: "입안이 산뜻해지는 민트.", pairing: "레몬 쿠키" },
        { id: "earl-grey", name: "얼그레이", emoji: "🫖", group: "티·에이드", tags: ["깔끔함", "상큼함"], temp: "both", price: [3500, 5000], note: "베르가못 향이 은은하게.", pairing: "스콘" },
        { id: "grapefruit-ade", name: "자몽에이드", emoji: "🍊", group: "티·에이드", tags: ["상큼함", "달달함"], temp: "ice", price: [4500, 6000], note: "쌉싸름한 자몽이 당겨지는 날.", pairing: "레몬 타르트" },
        { id: "lemon-ade", name: "레몬에이드", emoji: "🍋", group: "티·에이드", tags: ["상큼함", "깔끔함"], temp: "ice", price: [4500, 6000], note: "신맛 하나로 리셋.", pairing: "마카롱" },
        { id: "peach-icetea", name: "복숭아 아이스티", emoji: "🍑", group: "티·에이드", tags: ["달달함", "상큼함"], temp: "ice", price: [3000, 4500], note: "국룰은 역시 복숭아.", pairing: "버터 쿠키" },
        { id: "strawberry-smoothie", name: "딸기 스무디", emoji: "🍓", group: "스무디·주스", tags: ["달달함", "상큼함"], temp: "ice", price: [5000, 6500], note: "딸기 한 컵을 마시는 기분.", pairing: "딸기 케이크" },
        { id: "mango-smoothie", name: "망고 스무디", emoji: "🥭", group: "스무디·주스", tags: ["달달함", "상큼함"], temp: "ice", price: [5000, 6500], note: "열대의 달콤함을 한 모금에.", pairing: "코코넛 쿠키" },
        { id: "green-smoothie", name: "그린 스무디", emoji: "🥬", group: "스무디·주스", tags: ["깔끔함", "저칼로리", "카페인프리"], temp: "ice", price: [5000, 6500], note: "채소를 마시는 건강한 변명.", pairing: "그래놀라바" },
        { id: "orange-juice", name: "생오렌지주스", emoji: "🍊", group: "스무디·주스", tags: ["상큼함", "카페인프리"], temp: "ice", price: [4500, 6000], note: "아침이든 오후든 비타민 충전.", pairing: "플레인 스콘" },
        { id: "kiwi-juice", name: "키위주스", emoji: "🥝", group: "스무디·주스", tags: ["상큼함", "카페인프리"], temp: "ice", price: [4500, 6000], note: "톡 쏘는 초록색 한 잔.", pairing: "요거트" },
        { id: "choco-latte", name: "초코라떼", emoji: "🍫", group: "라떼", tags: ["달달함", "고소함"], temp: "both", price: [4000, 5500], note: "아이도 어른도 좋아하는 맛.", pairing: "쿠키" },
        { id: "matcha-latte", name: "말차라떼", emoji: "🍵", group: "라떼", tags: ["고소함", "달달함"], temp: "both", price: [4500, 6000], note: "쌉싸름한 녹차와 우유의 균형.", pairing: "양갱" },
        { id: "sweet-potato-latte", name: "고구마라떼", emoji: "🍠", group: "라떼", tags: ["고소함", "달달함", "카페인프리"], temp: "both", price: [4500, 6000], note: "달콤하고 든든한 겨울 음료.", pairing: "호떡" },
        { id: "mint-choco", name: "민트초코라떼", emoji: "🌱", group: "라떼", tags: ["달달함", "고소함"], temp: "ice", price: [5000, 6500], note: "호불호는 있지만 팬은 확실한 맛.", pairing: "민트 초콜릿" }
      ]
    },

    /* ---------------------------------------------------------
       3. 저녁·야식
       --------------------------------------------------------- */
    {
      id: "dinner",
      label: "저녁·야식",
      short: "저녁",
      emoji: "🌙",
      resultLabel: "오늘의 저녁",
      shareLabel: "저녁",
      mapLabel: "주변 맛집 찾기",
      pairingLabel: "어울리는 사이드",
      description: "고기·찌개·배달·안주까지 34가지 저녁 후보. 혼술부터 회식까지.",
      filters: [
        { key: "type", label: "종류", kind: "group" },
        { key: "mood", label: "상황", kind: "tag", options: ["혼밥", "술안주", "야식", "해장", "회식", "가성비"] },
        { key: "style", label: "스타일", kind: "tag", options: ["든든함", "매운맛", "담백함", "가벼움", "국물"] },
        { key: "budget", label: "예산", kind: "budget", single: true, hint: "1인 기준 대략", options: [
          { value: "under10", label: "1만 원 이하", max: 10000 },
          { value: "10to20", label: "1~2만 원", min: 10000, max: 20000 },
          { value: "over20", label: "기분 낼 때", min: 20000 }
        ] }
      ],
      items: [
        { id: "samgyeopsal", name: "삼겹살", emoji: "🥓", group: "고기·구이", tags: ["든든함", "회식", "술안주"], price: [15000, 20000], priceNote: "1인분", note: "상추에 싸서 한 점, 오늘 하루가 정리된다.", pairing: "된장찌개" },
        { id: "beef-grill", name: "소고기구이", emoji: "🥩", group: "고기·구이", tags: ["든든함", "회식"], price: [20000, 30000], priceNote: "1인분", note: "특별한 날의 기본, 굽는 소리에 집중.", pairing: "냉면" },
        { id: "dakgalbi", name: "닭갈비", emoji: "🍗", group: "고기·구이", tags: ["매운맛", "든든함", "회식"], price: [12000, 16000], priceNote: "1인분", note: "볶아 먹고 남으면 볶음밥까지.", pairing: "치즈 추가" },
        { id: "yangkkochi", name: "양꼬치", emoji: "🍢", group: "고기·구이", tags: ["술안주", "야식", "가성비"], price: [13000, 18000], note: "쿠민 향에 맥주 한 잔, 야식의 정석.", pairing: "칭따오" },
        { id: "gopchang", name: "곱창", emoji: "🍲", group: "고기·구이", tags: ["술안주", "회식", "야식"], price: [15000, 20000], priceNote: "1인분", note: "고소한 기름에 소주가 따라온다.", pairing: "볶음밥" },
        { id: "chicken", name: "치킨", emoji: "🍗", group: "배달·야식", tags: ["야식", "든든함", "술안주", "회식"], price: [18000, 25000], priceNote: "1마리", note: "후라이드냐 양념이냐, 그것이 문제로다.", pairing: "치즈볼" },
        { id: "pizza", name: "피자", emoji: "🍕", group: "배달·야식", tags: ["야식", "든든함", "회식"], price: [18000, 25000], priceNote: "L 사이즈", note: "한 조각 더의 유혹을 이기기 어렵다.", pairing: "콜라" },
        { id: "jokbal", name: "족발", emoji: "🍖", group: "배달·야식", tags: ["야식", "술안주", "회식"], price: [20000, 28000], priceNote: "앞발", note: "쫀득한 껍질에 새우젓 한 점.", pairing: "막국수" },
        { id: "bossam", name: "보쌈", emoji: "🥬", group: "배달·야식", tags: ["술안주", "회식", "든든함"], price: [20000, 28000], priceNote: "1인분", note: "김치와 함께 싸 먹는 든든한 저녁.", pairing: "칼국수" },
        { id: "tteokbokki-night", name: "야식 떡볶이", emoji: "🌶️", group: "배달·야식", tags: ["야식", "매운맛", "가성비"], price: [8000, 12000], note: "야식의 왕, 매운맛에 순대 추가.", search: "떡볶이", pairing: "튀김" },
        { id: "maraxiangguo", name: "마라샹궈", emoji: "🌶️", group: "배달·야식", tags: ["매운맛", "야식", "술안주"], price: [15000, 22000], note: "기름에 볶은 마라, 맥주가 필요하다.", pairing: "꿔바로우" },
        { id: "kimchi-jjigae-dinner", name: "김치찌개", emoji: "🍲", group: "찌개·전골", tags: ["든든함", "해장", "국물"], price: [9000, 12000], note: "저녁에도 김치찌개는 배신하지 않는다.", pairing: "계란말이" },
        { id: "budae-jjigae", name: "부대찌개", emoji: "🍲", group: "찌개·전골", tags: ["든든함", "회식", "매운맛", "국물"], price: [12000, 16000], note: "햄과 라면 사리까지, 회식의 클래식.", pairing: "치즈 사리" },
        { id: "gamjatang", name: "감자탕", emoji: "🍲", group: "찌개·전골", tags: ["해장", "든든함", "회식", "국물"], price: [12000, 16000], priceNote: "1인분", note: "뼈를 발라 먹는 재미, 국물은 보너스.", pairing: "볶음밥" },
        { id: "sundubu-dinner", name: "순두부찌개", emoji: "🍲", group: "찌개·전골", tags: ["해장", "매운맛", "혼밥", "국물"], price: [8000, 10000], note: "혼자서도 든든한 보글보글.", pairing: "계란후라이" },
        { id: "shabu-shabu", name: "샤브샤브", emoji: "🥘", group: "찌개·전골", tags: ["담백함", "회식", "든든함"], price: [15000, 22000], priceNote: "1인분", note: "채소와 고기를 번갈아, 마무리는 죽으로.", pairing: "죽 사리" },
        { id: "nakgopsae", name: "낙곱새", emoji: "🌶️", group: "찌개·전골", tags: ["매운맛", "술안주", "든든함"], price: [14000, 18000], priceNote: "1인분", note: "낙지·곱창·새우의 삼중주.", pairing: "공기밥" },
        { id: "dubu-kimchi", name: "두부김치", emoji: "🍲", group: "혼술·안주", tags: ["술안주", "가성비", "매운맛"], price: [12000, 15000], note: "두부 위에 김치, 소주 한 잔이면 충분.", pairing: "소주" },
        { id: "odeng-tang", name: "오뎅탕", emoji: "🍢", group: "혼술·안주", tags: ["술안주", "국물", "가성비"], price: [8000, 12000], note: "따뜻한 국물에 어묵 꼬치.", pairing: "사케" },
        { id: "golbaengi", name: "골뱅이무침", emoji: "🐚", group: "혼술·안주", tags: ["술안주", "매운맛"], price: [15000, 20000], note: "새콤달콤 매콤, 소면 사리까지.", pairing: "소면" },
        { id: "gyeran-mari", name: "계란말이", emoji: "🍳", group: "혼술·안주", tags: ["술안주", "가성비", "담백함"], price: [8000, 10000], note: "술안주인데 밥반찬으로도 완벽.", pairing: "맥주" },
        { id: "meoktae", name: "먹태", emoji: "🐟", group: "혼술·안주", tags: ["술안주", "담백함"], price: [10000, 14000], note: "쫄깃한 먹태에 마요네즈 한 점.", pairing: "하이볼" },
        { id: "salad", name: "샐러드", emoji: "🥗", group: "가벼운 한 끼", tags: ["가벼움", "담백함", "혼밥"], price: [7000, 10000], note: "오늘은 가볍게, 드레싱은 따로.", pairing: "수프" },
        { id: "poke", name: "포케", emoji: "🥙", group: "가벼운 한 끼", tags: ["가벼움", "담백함", "혼밥"], price: [10000, 13000], note: "연어와 아보카도, 건강한 한 그릇.", pairing: "미소국" },
        { id: "sandwich-dinner", name: "샌드위치", emoji: "🥪", group: "가벼운 한 끼", tags: ["가벼움", "혼밥", "가성비"], price: [6000, 9000], note: "저녁은 간단히, 대신 속은 든든히.", pairing: "토마토 수프" },
        { id: "juk", name: "죽", emoji: "🥣", group: "가벼운 한 끼", tags: ["가벼움", "해장", "담백함"], price: [8000, 11000], note: "속이 아픈 날의 유일한 선택지.", pairing: "깍두기" },
        { id: "udon-dinner", name: "우동", emoji: "🍜", group: "가벼운 한 끼", tags: ["가벼움", "담백함", "혼밥"], price: [7500, 9500], note: "후루룩 한 그릇, 부담 없는 저녁.", pairing: "유부초밥" },
        { id: "pho-dinner", name: "쌀국수", emoji: "🍜", group: "이국적", tags: ["담백함", "해장", "혼밥"], price: [9000, 12000], note: "향긋한 국물로 하루를 마무리.", pairing: "반미" },
        { id: "taco", name: "타코", emoji: "🌮", group: "이국적", tags: ["술안주", "가성비", "회식"], price: [10000, 14000], note: "손으로 싸 먹는 재미, 살사는 넉넉히.", pairing: "하이네켄" },
        { id: "pasta-dinner", name: "파스타", emoji: "🍝", group: "이국적", tags: ["담백함", "회식"], price: [12000, 16000], note: "저녁 파스타엔 와인 한 잔이 어울린다.", pairing: "하우스 와인" },
        { id: "curry-dinner", name: "커리", emoji: "🍛", group: "이국적", tags: ["든든함", "매운맛", "혼밥"], price: [10000, 13000], note: "향신료가 오늘의 피로를 씻어준다.", pairing: "난" },
        { id: "padthai-dinner", name: "팟타이", emoji: "🍝", group: "이국적", tags: ["담백함", "야식"], price: [10000, 13000], note: "새콤달콤한 면, 늦은 밤에도 부담 없이.", pairing: "스프링롤" },
        { id: "burrito", name: "부리토", emoji: "🌯", group: "이국적", tags: ["든든함", "가성비", "혼밥"], price: [9000, 12000], note: "한 손에 다 들어오는 든든한 한 끼.", pairing: "나초" },
        { id: "ramen-dinner", name: "라멘", emoji: "🍜", group: "이국적", tags: ["든든함", "야식", "혼밥"], price: [9000, 12000], note: "진한 국물이 당기는 밤, 라멘 한 그릇.", pairing: "교자" }
      ]
    }
  ]
};
