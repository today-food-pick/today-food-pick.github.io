/* =========================================================
   오늘 뭐 먹지 — 메뉴 데이터
   ---------------------------------------------------------
   · 카테고리 4종: 점심(92) / 음료·카페(64) / 저녁·야식(79) / 야식·술안주(38) = 273종
   · 각 메뉴: 이름, 이모지, 분류(group), 태그(tags), 가격대(price),
     한 줄 추천(note), 어울리는 짝(pairing), 지도 검색어(search),
     제외 재료(ex), 칼로리 범위(kcal), 식사 형태(form)
   · 태그 구성: 상황·기분(mood) + 스타일(style) / 맛(taste) / 기타(etc)
   · 가격은 2026년 서울·수도권 기준 대략적인 범위입니다.
     (배달·프랜차이즈·지역에 따라 달라질 수 있어 결과 화면에서도
      '대략'임을 함께 안내합니다.)
   · ex(제외 재료)는 '해산물 빼고' 같은 제외 칩이 그대로 읽는 값입니다.
     seafood(생선·조개·오징어·새우·게·어묵·젓갈이 주재료나 국물 중심),
     meat(소·돼지·닭·양고기, 햄·소시지·순대, 사골 육수),
     spicy(매운 거·매운맛 태그가 있는 메뉴), noodle(면·밀가루 — 면·빵·튀김옷·만두피·당면),
     dairy(우유·크림·치즈·버터·아이스크림), egg(계란·달걀이 눈에 보이는 메뉴),
     caffeine(커피·홍차·녹차 등 카페인 음료). 멸치 육수 정도는 seafood 로 보지 않습니다.
   · kcal 은 1인분(음료는 1잔) 기준 대략적인 범위로, 참고용입니다.
   · form 은 delivery(🛵 배달 추천) / dine(🍽️ 매장 식사) / home(🏠 집밥·간편) 중 하나입니다.
   · photo 는 전체 273종 모두의 실제 음식 사진 경로입니다(assets/photos/{id}.webp,
     640×420 WebP, 장당 8~58KB). 출처·라이선스는 tools/photo_sources.md 와 about.html 참고
     (Pexels License 129장 + Wikimedia Commons CC0·PD 59장 + CC BY 85장).
     결과 카드는 사진이 있는 메뉴를 사진 카드로 보여 줍니다.
   ========================================================= */
window.MENU_DATA = {
  version: "2026.12.18",
  updated: "2026-12-18",
  categories: [
    /* ---------------------------------------------------------
       1. 점심 메뉴 (92종)
       --------------------------------------------------------- */
    {
      id: "lunch",
      label: "점심 메뉴",
      short: "점심",
      emoji: "🍚",
      resultLabel: "오늘의 점심",
      shareLabel: "점심",
      mapLabel: "내 근처 식당 바로 열기",
      pairingLabel: "어울리는 사이드",
      description: "한식부터 아시안까지 92가지 점심 후보. 상황·기분 칩으로 오늘에 딱 맞게 좁히세요.",
      filters: [
        { key: "type", label: "종류", kind: "group" },
        { key: "exclude", label: "제외", kind: "exclude", options: [
          { value: "seafood", label: "해산물 빼고" },
          { value: "meat", label: "고기 빼고" },
          { value: "spicy", label: "매운 거 빼고" },
          { value: "noodle", label: "면·밀가루 빼고" },
          { value: "dairy", label: "유제품 빼고" },
          { value: "egg", label: "계란 빼고" }
        ] },
        { key: "mood", label: "상황·기분", kind: "tag", options: ["혼밥", "해장", "다이어트/가벼운", "비 오는 날", "매운 거", "든든한", "회식", "가성비"] },
        { key: "style", label: "스타일", kind: "tag", options: ["국물", "면", "밥", "매운맛", "담백함", "가벼움"] },
        { key: "budget", label: "예산", kind: "budget", single: true, hint: "1인 기준 대략", options: [
          { value: "under10", label: "1만 원 이하", max: 10000 },
          { value: "10to20", label: "1~2만 원", min: 10000, max: 20000 },
          { value: "over20", label: "기분 낼 때", min: 20000 }
        ] }
      ],
      items: [
        /* 한식 (29) */
        { id: "kimchi-jjigae", name: "김치찌개", emoji: "🍲", group: "한식", tags: ["혼밥", "해장", "매운 거", "든든한", "국물", "밥", "매운맛"], price: [8000, 10000], note: "국물 한 숟갈이면 밥 두 공기가 사라진다. 점심의 기본값.", pairing: "계란말이", ex: ["meat", "spicy"], kcal: [400, 650], form: "dine", photo: "assets/photos/kimchi-jjigae.webp" },
        { id: "doenjang-jjigae", name: "된장찌개", emoji: "🍲", group: "한식", tags: ["혼밥", "든든한", "비 오는 날", "가성비", "국물", "밥", "담백함"], price: [7500, 9000], note: "집밥이 그리운 날, 가장 빠른 위로.", pairing: "우엉조림", ex: [], kcal: [350, 550], form: "dine", photo: "assets/photos/doenjang-jjigae.webp" },
        { id: "sundubu-jjigae", name: "순두부찌개", emoji: "🥘", group: "한식", tags: ["혼밥", "해장", "매운 거", "다이어트/가벼운", "비 오는 날", "국물", "매운맛", "밥"], price: [8000, 10000], note: "보글보글 끓는 순간 이미 절반은 성공.", pairing: "계란후라이", ex: ["egg", "spicy"], kcal: [400, 650], form: "dine", photo: "assets/photos/sundubu-jjigae.webp" },
        { id: "jeyuk-bokkeum", name: "제육볶음", emoji: "🍖", group: "한식", tags: ["매운 거", "든든한", "회식", "밥", "매운맛"], price: [9000, 11000], note: "매콤한 고기 한 점에 밥 한 숟갈, 오후가 버텨진다.", pairing: "된장국", ex: ["meat", "spicy"], kcal: [600, 850], form: "dine", photo: "assets/photos/jeyuk-bokkeum.webp" },
        { id: "bibimbap", name: "비빔밥", emoji: "🥗", group: "한식", tags: ["밥", "혼밥", "담백함", "가성비", "다이어트/가벼운"], price: [8000, 10000], note: "비비는 손목 운동까지 하면 건강한 점심.", pairing: "미역국", ex: ["egg"], kcal: [550, 750], form: "dine", photo: "assets/photos/bibimbap.webp" },
        { id: "bulgogi-jeongsik", name: "불고기정식", emoji: "🥩", group: "한식", tags: ["밥", "든든한", "회식", "담백함"], price: [12000, 15000], note: "달큰한 불고기 국물에 밥 말아 먹으면 그날은 좋은 날.", pairing: "잡채", ex: ["meat"], kcal: [600, 850], form: "dine", photo: "assets/photos/bulgogi-jeongsik.webp" },
        { id: "naengmyeon", name: "냉면", emoji: "🍜", group: "한식", tags: ["면", "담백함", "가성비", "다이어트/가벼운"], price: [9000, 12000], note: "입안이 텁텁할 때, 시원함이 답이다.", pairing: "수육", ex: ["meat", "egg", "noodle"], kcal: [450, 650], form: "dine", photo: "assets/photos/naengmyeon.webp" },
        { id: "kalguksu", name: "칼국수", emoji: "🍜", group: "한식", tags: ["면", "국물", "혼밥", "가성비", "비 오는 날"], price: [8000, 9500], note: "바지락 국물에 김치 하나면 충분한 점심.", pairing: "겉절이", ex: ["seafood", "noodle"], kcal: [500, 700], form: "dine", photo: "assets/photos/kalguksu.webp" },
        { id: "haejangguk", name: "뼈해장국", emoji: "🍲", group: "한식", tags: ["해장", "국물", "든든한", "밥", "비 오는 날"], price: [9000, 11000], note: "어제의 나를 오늘의 내가 책임지는 메뉴.", pairing: "깍두기", ex: ["meat"], kcal: [600, 900], form: "dine", photo: "assets/photos/haejangguk.webp" },
        { id: "godeungeo-gui", name: "고등어구이", emoji: "🐟", group: "한식", tags: ["밥", "담백함", "든든한", "가성비"], price: [10000, 14000], note: "노릇하게 구운 껍질에 레몬 한 조각, 밥도둑.", pairing: "된장찌개", ex: ["seafood"], kcal: [400, 600], form: "dine", photo: "assets/photos/godeungeo-gui.webp" },
        { id: "galbi-tang", name: "갈비탕", emoji: "🍲", group: "한식", tags: ["국물", "든든한", "해장", "비 오는 날"], price: [12000, 16000], note: "맑은 국물에 부드러운 갈비, 기력 보충 점심.", pairing: "깍두기", ex: ["meat"], kcal: [500, 800], form: "dine", photo: "assets/photos/galbi-tang.webp" },
        { id: "seolleongtang", name: "설렁탕", emoji: "🍲", group: "한식", tags: ["국물", "든든한", "해장", "담백함", "비 오는 날"], price: [10000, 13000], note: "하얀 국물에 소면과 파, 소금 간은 내 취향대로.", pairing: "깍두기", ex: ["meat"], kcal: [450, 650], form: "dine", photo: "assets/photos/seolleongtang.webp" },
        { id: "samgyetang", name: "삼계탕", emoji: "🍗", group: "한식", tags: ["국물", "든든한", "해장"], price: [15000, 20000], note: "복날이면 생각나는 닭 한 마리, 여름 점심의 정석.", pairing: "깍두기", ex: ["meat"], kcal: [700, 1000], form: "dine", photo: "assets/photos/samgyetang.webp" },
        { id: "yukgaejang", name: "육개장", emoji: "🌶️", group: "한식", tags: ["국물", "매운 거", "해장", "든든한", "매운맛", "비 오는 날"], price: [10000, 13000], note: "얼큰한 국물로 땀 한 번 쫙 빼는 점심.", pairing: "계란말이", ex: ["meat", "spicy"], kcal: [500, 750], form: "dine", photo: "assets/photos/yukgaejang.webp" },
        { id: "kongnamul-gukbap", name: "콩나물국밥", emoji: "🍚", group: "한식", tags: ["국물", "해장", "가성비", "혼밥", "다이어트/가벼운"], price: [8000, 10000], note: "시원한 국물에 콩나물 한가득, 해장 점심의 기본.", pairing: "계란후라이", ex: [], kcal: [450, 650], form: "dine", photo: "assets/photos/kongnamul-gukbap.webp" },
        { id: "sundae-gukbap", name: "순대국밥", emoji: "🍲", group: "한식", tags: ["국물", "든든한", "해장", "혼밥"], price: [9000, 12000], note: "진한 사골 국물에 순대와 머릿고기, 든든함이 한 그릇.", pairing: "깍두기", ex: ["meat"], kcal: [600, 900], form: "dine", photo: "assets/photos/sundae-gukbap.webp" },
        { id: "dwaeji-gukbap", name: "돼지국밥", emoji: "🍲", group: "한식", tags: ["국물", "든든한", "해장", "혼밥"], price: [9000, 12000], note: "고기 듬뿍 국물에 새우젓 넣으면 맛이 완성.", pairing: "깍두기", ex: ["meat"], kcal: [550, 850], form: "dine", photo: "assets/photos/dwaeji-gukbap.webp" },
        { id: "dolsot-bibimbap", name: "돌솥비빔밥", emoji: "🍲", group: "한식", tags: ["밥", "든든한", "혼밥", "다이어트/가벼운"], price: [9000, 11000], note: "뜨거운 돌솥 아래 누룽지까지, 마지막 한 숟갈이 명물.", pairing: "된장국", ex: ["egg"], kcal: [550, 800], form: "dine", photo: "assets/photos/dolsot-bibimbap.webp" },
        { id: "ojingeo-deopbap", name: "오징어덮밥", emoji: "🍚", group: "한식", tags: ["밥", "매운 거", "혼밥", "매운맛"], price: [9000, 11000], note: "쫄깃한 오징어에 매콤한 소스, 밥 비비면 끝.", pairing: "계란국", ex: ["seafood", "spicy"], kcal: [600, 800], form: "dine", photo: "assets/photos/ojingeo-deopbap.webp" },
        { id: "nakji-deopbap", name: "낙지덮밥", emoji: "🍚", group: "한식", tags: ["밥", "매운 거", "든든한", "매운맛"], price: [10000, 13000], note: "쫄깃한 낙지에 매콤한 불맛, 밥 한 공기 뚝딱.", pairing: "계란탕", ex: ["seafood", "spicy"], kcal: [550, 800], form: "dine", photo: "assets/photos/nakji-deopbap.webp" },
        { id: "dakgalbi-deopbap", name: "닭갈비덮밥", emoji: "🍚", group: "한식", tags: ["밥", "매운 거", "든든한", "매운맛"], price: [9000, 11000], note: "매콤한 닭갈비를 밥 위에 올려 한 그릇으로.", pairing: "치즈", ex: ["meat", "spicy"], kcal: [650, 900], form: "dine", photo: "assets/photos/dakgalbi-deopbap.webp" },
        { id: "bibim-naengmyeon", name: "비빔냉면", emoji: "🍜", group: "한식", tags: ["면", "매운 거", "다이어트/가벼운", "가성비", "매운맛"], price: [9000, 12000], note: "새콤달콤 매콤한 양념에 쫄깃한 면, 시원하게.", pairing: "삶은 계란", ex: ["egg", "noodle", "spicy"], kcal: [500, 700], form: "dine", photo: "assets/photos/bibim-naengmyeon.webp" },
        { id: "janchi-guksu", name: "잔치국수", emoji: "🍜", group: "한식", tags: ["면", "국물", "가성비", "혼밥", "비 오는 날"], price: [7000, 9000], note: "멸치 육수에 고명 듬뿍, 따뜻하고 편안한 한 그릇.", pairing: "깍두기", ex: ["noodle"], kcal: [450, 650], form: "dine", photo: "assets/photos/janchi-guksu.webp" },
        { id: "bibim-guksu", name: "비빔국수", emoji: "🍜", group: "한식", tags: ["면", "매운 거", "가성비", "혼밥", "매운맛"], price: [7000, 9000], note: "고추장 양념에 열무김치까지, 새콤매콤한 점심.", pairing: "삶은 계란", ex: ["egg", "noodle", "spicy"], kcal: [500, 700], form: "dine", photo: "assets/photos/bibim-guksu.webp" },
        { id: "bossam-jeongsik", name: "보쌈정식", emoji: "🥬", group: "한식", tags: ["밥", "든든한", "회식", "담백함"], price: [12000, 16000], note: "삶은 삼겹살에 김치와 쌈, 혼자서도 부담 없는 한 상.", pairing: "칼국수", ex: ["meat"], kcal: [700, 1000], form: "dine", photo: "assets/photos/bossam-jeongsik.webp" },
        { id: "dakbokkeumtang", name: "닭볶음탕", emoji: "🍗", group: "한식", tags: ["국물", "매운 거", "든든한", "회식", "매운맛"], price: [12000, 16000], note: "매콤한 국물에 닭고기와 감자, 마지막은 볶음밥.", pairing: "계란찜", ex: ["meat", "spicy"], kcal: [600, 900], form: "dine", photo: "assets/photos/dakbokkeumtang.webp" },
        { id: "jeyuk-deopbap", name: "제육덮밥", emoji: "🍚", group: "한식", tags: ["밥", "매운 거", "혼밥", "든든한", "매운맛"], price: [9000, 11000], note: "매콤한 제육에 밥 한 그릇, 점심 고민 끝.", pairing: "된장국", ex: ["meat", "spicy"], kcal: [650, 900], form: "dine", photo: "assets/photos/jeyuk-deopbap.webp" },
        { id: "kkori-gomtang", name: "꼬리곰탕", emoji: "🍲", group: "한식", tags: ["국물", "든든한", "해장", "담백함", "비 오는 날"], price: [15000, 20000], note: "진하게 우린 사골에 부드러운 꼬리 고기, 특별한 날 점심.", pairing: "깍두기", ex: ["meat"], kcal: [500, 800], form: "dine" , photo: "assets/photos/kkori-gomtang.webp" },
        { id: "cheonggukjang", name: "청국장", emoji: "🍲", group: "한식", tags: ["국물", "든든한", "혼밥", "비 오는 날", "가성비"], price: [9000, 11000], note: "구수한 냄새에 두부와 청양고추, 밥 두 공기 각오.", pairing: "계란말이", ex: [], kcal: [400, 600], form: "dine", photo: "assets/photos/cheonggukjang.webp" },

        /* 중식 (12) */
        { id: "jajangmyeon", name: "짜장면", emoji: "🍜", group: "중식", tags: ["면", "혼밥", "가성비", "든든한"], price: [7000, 9000], note: "단무지를 먼저 먹을지 나중에 먹을지로 취향이 갈린다.", pairing: "군만두", ex: ["meat", "noodle"], kcal: [650, 900], form: "delivery", photo: "assets/photos/jajangmyeon.webp" },
        { id: "jjamppong", name: "짬뽕", emoji: "🍜", group: "중식", tags: ["면", "국물", "매운 거", "해장", "매운맛", "비 오는 날"], price: [8000, 10000], note: "불맛 나는 국물 한 모금에 코가 뻥.", pairing: "탕수육", ex: ["seafood", "noodle", "spicy"], kcal: [600, 850], form: "delivery", photo: "assets/photos/jjamppong.webp" },
        { id: "mapo-deopbap", name: "마파두부덮밥", emoji: "🍛", group: "중식", tags: ["밥", "매운 거", "혼밥", "매운맛"], price: [8000, 10000], note: "밥 위에 두부와 고기, 매콤함까지 한 그릇.", pairing: "계란탕", ex: ["meat", "spicy"], kcal: [600, 800], form: "dine" , photo: "assets/photos/mapo-deopbap.webp" },
        { id: "maratang", name: "마라탕", emoji: "🌶️", group: "중식", tags: ["국물", "매운 거", "혼밥", "매운맛", "비 오는 날"], price: [10000, 14000], note: "재료 고르는 재미, 맵기 조절하는 책임은 본인 몫.", pairing: "꿔바로우", ex: ["spicy"], kcal: [500, 900], form: "dine", photo: "assets/photos/maratang.webp" },
        { id: "dimsum", name: "딤섬", emoji: "🥟", group: "중식", tags: ["담백함", "회식", "다이어트/가벼운", "가벼움"], price: [9000, 13000], note: "하나씩 집어 먹다 보면 어느새 배가 찬다.", pairing: "군만두", ex: ["seafood", "noodle"], kcal: [500, 750], form: "dine", photo: "assets/photos/dimsum.webp" },
        { id: "tangsuyuk-deopbap", name: "탕수육덮밥", emoji: "🍛", group: "중식", tags: ["밥", "든든한", "회식"], price: [10000, 14000], note: "바삭한 탕수육에 새콤달콤 소스, 밥 위에 올려 한 그릇.", pairing: "군만두", ex: ["meat", "noodle"], kcal: [800, 1100], form: "delivery", photo: "assets/photos/tangsuyuk-deopbap.webp" },
        { id: "tatanmyeon", name: "탄탄면", emoji: "🍜", group: "중식", tags: ["면", "매운 거", "든든한", "비 오는 날", "매운맛"], price: [9000, 12000], note: "고소한 땅콩 소스에 매콤함, 진한 국물이 중독적.", pairing: "군만두", ex: ["meat", "noodle", "spicy"], kcal: [700, 950], form: "dine", photo: "assets/photos/tatanmyeon.webp" },
        { id: "yusanseul-deopbap", name: "유산슬덮밥", emoji: "🍛", group: "중식", tags: ["밥", "든든한", "회식"], price: [13000, 17000], note: "부드러운 유산슬을 밥 위에 듬뿍, 점심의 사치.", pairing: "계란탕", ex: ["seafood", "meat"], kcal: [650, 900], form: "dine", photo: "assets/photos/yusanseul-deopbap.webp" },
        { id: "haemul-bokkeumbap", name: "해물볶음밥", emoji: "🍚", group: "중식", tags: ["밥", "혼밥", "가성비", "든든한"], price: [9000, 12000], note: "새우와 홍합이 콕콕 박힌 불맛 볶음밥.", pairing: "짬뽕 국물", ex: ["seafood"], kcal: [600, 800], form: "dine", photo: "assets/photos/haemul-bokkeumbap.webp" },
        { id: "mara-bibimmyeon", name: "마라비빔면", emoji: "🍜", group: "중식", tags: ["면", "매운 거", "혼밥", "매운맛"], price: [8000, 11000], note: "기름진 마라 양념에 비벼 먹는 매콤한 면.", pairing: "꿔바로우", ex: ["noodle", "spicy"], kcal: [600, 850], form: "dine", photo: "assets/photos/mara-bibimmyeon.webp" },
        { id: "yangjangpi", name: "양장피", emoji: "🥗", group: "중식", tags: ["회식", "담백함"], price: [12000, 16000], note: "해파리와 채소, 겨자 소스가 어우러진 별미.", pairing: "유산슬", ex: ["seafood", "noodle"], kcal: [400, 650], form: "dine" , photo: "assets/photos/yangjangpi.webp" },
        { id: "wantangmyeon", name: "완탕면", emoji: "🍜", group: "중식", tags: ["면", "국물", "혼밥", "비 오는 날"], price: [8000, 10000], note: "새우 완탕이 동동 뜬 맑은 국물 면.", pairing: "군만두", ex: ["seafood", "noodle"], kcal: [500, 750], form: "dine", photo: "assets/photos/wantangmyeon.webp" },

        /* 일식 (16) */
        { id: "sushi", name: "초밥", emoji: "🍣", group: "일식", tags: ["밥", "담백함", "회식", "다이어트/가벼운"], price: [12000, 18000], note: "오늘은 나에게 생선 한 점의 사치를.", pairing: "미소국", ex: ["seafood"], kcal: [500, 750], form: "dine", photo: "assets/photos/sushi.webp" },
        { id: "ramen", name: "라멘", emoji: "🍜", group: "일식", tags: ["면", "국물", "혼밥", "든든한", "비 오는 날"], price: [9000, 12000], note: "진한 국물과 쫄깃한 면, 후루룩 소리는 예의.", pairing: "차슈 추가", ex: ["meat", "egg", "noodle"], kcal: [700, 1000], form: "dine", photo: "assets/photos/ramen.webp" },
        { id: "donkatsu", name: "돈카츠", emoji: "🍱", group: "일식", tags: ["밥", "든든한", "혼밥"], price: [10000, 13000], note: "바삭함이 중요한 날, 소스는 찍먹이든 부먹이든.", pairing: "샐러드", ex: ["meat", "noodle"], kcal: [800, 1100], form: "dine", photo: "assets/photos/donkatsu.webp" },
        { id: "udon", name: "우동", emoji: "🍜", group: "일식", tags: ["면", "국물", "담백함", "가성비", "비 오는 날"], price: [7500, 9500], note: "속이 편안한 국물, 오후 회의 전에 딱.", pairing: "유부초밥", ex: ["noodle"], kcal: [450, 650], form: "dine", photo: "assets/photos/udon.webp" },
        { id: "gyudon", name: "규동", emoji: "🍚", group: "일식", tags: ["밥", "혼밥", "가성비", "든든한"], price: [8000, 10000], note: "달큰한 소고기와 밥, 5분이면 나오는 점심.", pairing: "반숙란", ex: ["meat"], kcal: [650, 900], form: "dine", photo: "assets/photos/gyudon.webp" },
        { id: "sakedon", name: "사케동", emoji: "🍣", group: "일식", tags: ["밥", "담백함", "다이어트/가벼운"], price: [13000, 17000], note: "연어가 올라간 밥 한 그릇, 오늘은 좀 특별하게.", pairing: "미소국", ex: ["seafood"], kcal: [500, 750], form: "dine", photo: "assets/photos/sakedon.webp" },
        { id: "jangeo-deopbap", name: "장어덮밥", emoji: "🍱", group: "일식", tags: ["밥", "든든한", "담백함"], price: [22000, 28000], note: "기력 보충이 필요한 날의 확실한 선택.", pairing: "미소국", ex: ["seafood"], kcal: [600, 850], form: "dine", photo: "assets/photos/jangeo-deopbap.webp" },
        { id: "gwangeo-hoe", name: "광어회", emoji: "🐟", group: "일식", tags: ["담백함", "회식", "다이어트/가벼운"], price: [25000, 35000], note: "점심에 회를 뜨면 오후가 특별해진다.", pairing: "매운탕", ex: ["seafood"], kcal: [300, 500], form: "dine", photo: "assets/photos/gwangeo-hoe.webp" },
        { id: "tendon", name: "텐동", emoji: "🍤", group: "일식", tags: ["밥", "든든한", "혼밥"], price: [11000, 15000], note: "바삭한 튀김을 밥 위에 올리고 특제 소스 한 바퀴.", pairing: "미소국", ex: ["seafood", "noodle"], kcal: [800, 1100], form: "dine", photo: "assets/photos/tendon.webp" },
        { id: "zaru-soba", name: "소바", emoji: "🍜", group: "일식", tags: ["면", "담백함", "다이어트/가벼운", "혼밥"], price: [8000, 10000], note: "메밀 향 가득한 면을 쯔유에 찍어 후루룩.", pairing: "유부초밥", ex: ["noodle"], kcal: [450, 650], form: "dine", photo: "assets/photos/zaru-soba.webp" },
        { id: "katsu-curry", name: "카츠카레", emoji: "🍛", group: "일식", tags: ["밥", "든든한", "혼밥"], price: [10000, 13000], note: "바삭한 돈카츠와 진한 카레, 두 가지를 한 번에.", pairing: "피클", ex: ["meat", "noodle"], kcal: [900, 1200], form: "dine", photo: "assets/photos/katsu-curry.webp" },
        { id: "salmon-don", name: "연어덮밥", emoji: "🍣", group: "일식", tags: ["밥", "담백함", "다이어트/가벼운"], price: [13000, 17000], note: "연어를 가득 올린 밥, 아보카도 한 조각까지.", pairing: "미소국", ex: ["seafood"], kcal: [550, 800], form: "dine", photo: "assets/photos/salmon-don.webp" },
        { id: "oyakodon", name: "오야코동", emoji: "🍚", group: "일식", tags: ["밥", "든든한", "혼밥"], price: [9000, 11000], note: "부드러운 달걀과 닭고기, 따뜻한 국물 밥.", pairing: "미소국", ex: ["meat", "egg"], kcal: [650, 900], form: "dine", photo: "assets/photos/oyakodon.webp" },
        { id: "katsudon", name: "가츠동", emoji: "🍚", group: "일식", tags: ["밥", "든든한", "혼밥"], price: [9000, 11000], note: "달콤짭짤한 소스에 돈카츠 한 장, 든든한 한 그릇.", pairing: "미소국", ex: ["meat", "egg", "noodle"], kcal: [800, 1100], form: "dine", photo: "assets/photos/katsudon.webp" },
        { id: "tempura-udon", name: "튀김우동", emoji: "🍜", group: "일식", tags: ["면", "국물", "든든한", "비 오는 날"], price: [9000, 11000], note: "따뜻한 우동에 바삭한 튀김, 국물이 속을 녹인다.", pairing: "유부초밥", ex: ["seafood", "noodle"], kcal: [650, 900], form: "dine", photo: "assets/photos/tempura-udon.webp" },
        { id: "ochazuke", name: "오차즈케", emoji: "🍚", group: "일식", tags: ["밥", "담백함", "해장", "다이어트/가벼운"], price: [8000, 10000], note: "녹차 국물에 밥과 연어, 속이 편한 마무리 한 그릇.", pairing: "명란젓", ex: ["seafood"], kcal: [350, 550], form: "dine", photo: "assets/photos/ochazuke.webp" },

        /* 양식 (13) */
        { id: "pasta", name: "파스타", emoji: "🍝", group: "양식", tags: ["면", "담백함", "회식"], price: [12000, 16000], note: "점심에 파스타를 먹으면 오후가 조금 느긋해진다.", pairing: "자몽에이드", ex: ["noodle"], kcal: [600, 900], form: "dine", photo: "assets/photos/pasta.webp" },
        { id: "hambak-steak", name: "함박스테이크", emoji: "🍽️", group: "양식", tags: ["든든한", "밥", "회식"], price: [12000, 15000], note: "철판 위에서 졸졸, 소스까지 밥에 비벼.", pairing: "스프", ex: ["meat", "noodle"], kcal: [700, 1000], form: "dine", photo: "assets/photos/hambak-steak.webp" },
        { id: "sandwich", name: "샌드위치", emoji: "🥪", group: "양식", tags: ["가벼움", "담백함", "혼밥", "다이어트/가벼운"], price: [6000, 8500], note: "빨리 먹고 빨리 돌아와야 하는 날의 정답.", pairing: "아메리카노", ex: ["noodle", "egg"], kcal: [400, 650], form: "home", photo: "assets/photos/sandwich.webp" },
        { id: "risotto", name: "리조또", emoji: "🍚", group: "양식", tags: ["밥", "담백함", "회식"], price: [12000, 15000], note: "크림이 밥알을 감싸는 순간, 점심이 근사해진다.", pairing: "갈릭 브레드", ex: ["dairy"], kcal: [600, 850], form: "dine", photo: "assets/photos/risotto.webp" },
        { id: "steak-jeongsik", name: "스테이크 정식", emoji: "🥩", group: "양식", tags: ["든든한", "회식", "담백함"], price: [22000, 32000], note: "오늘만큼은 점심에도 포크와 나이프.", pairing: "구운 채소", ex: ["meat"], kcal: [700, 1100], form: "dine", photo: "assets/photos/steak-jeongsik.webp" },
        { id: "burger", name: "수제버거", emoji: "🍔", group: "양식", tags: ["든든한", "혼밥", "가성비"], price: [9000, 13000], note: "두툼한 패티에 치즈, 한 손으로 든든하게.", pairing: "감자튀김", ex: ["meat", "noodle", "dairy"], kcal: [700, 1000], form: "delivery", photo: "assets/photos/burger.webp" },
        { id: "cream-pasta", name: "크림파스타", emoji: "🍝", group: "양식", tags: ["면", "담백함", "든든한"], price: [12000, 16000], note: "진한 크림에 베이컨, 부드러운 면이 어우러진다.", pairing: "갈릭 브레드", ex: ["dairy", "noodle"], kcal: [700, 1000], form: "dine" , photo: "assets/photos/cream-pasta.webp" },
        { id: "tomato-pasta", name: "토마토파스타", emoji: "🍝", group: "양식", tags: ["면", "담백함", "다이어트/가벼운"], price: [11000, 15000], note: "새콤한 토마토 소스에 바질 향, 깔끔한 파스타.", pairing: "카프레제", ex: ["noodle"], kcal: [550, 800], form: "dine" , photo: "assets/photos/tomato-pasta.webp" },
        { id: "steak-deopbap", name: "스테이크덮밥", emoji: "🥩", group: "양식", tags: ["밥", "든든한", "혼밥"], price: [12000, 16000], note: "큐브 스테이크와 버터밥, 한 그릇으로 즐기는 스테이크.", pairing: "수프", ex: ["meat", "dairy"], kcal: [700, 950], form: "dine", photo: "assets/photos/steak-deopbap.webp" },
        { id: "brunch-plate", name: "브런치 플레이트", emoji: "🍳", group: "양식", tags: ["든든한", "다이어트/가벼운", "회식"], price: [13000, 18000], note: "계란과 베이컨, 샐러드까지 한 접시에 담은 브런치.", pairing: "아메리카노", ex: ["meat", "egg", "noodle"], kcal: [600, 900], form: "dine", photo: "assets/photos/brunch-plate.webp" },
        { id: "club-sandwich", name: "클럽 샌드위치", emoji: "🥪", group: "양식", tags: ["가벼움", "담백함", "든든한", "혼밥"], price: [9000, 12000], note: "닭고기와 베이컨, 채소를 켜켜이 쌓은 샌드위치.", pairing: "아메리카노", ex: ["meat", "egg", "noodle"], kcal: [600, 850], form: "home", photo: "assets/photos/club-sandwich.webp" },
        { id: "omurice", name: "오므라이스", emoji: "🍳", group: "양식", tags: ["밥", "든든한", "혼밥"], price: [9000, 12000], note: "부드러운 계란에 케첩 볶음밥, 데미글라스 소스까지.", pairing: "수프", ex: ["egg", "dairy"], kcal: [700, 950], form: "dine", photo: "assets/photos/omurice.webp" },
        { id: "pilaf", name: "필라프", emoji: "🍚", group: "양식", tags: ["밥", "담백함", "혼밥"], price: [10000, 13000], note: "향긋한 볶음밥에 새우와 채소, 이국적인 점심.", pairing: "요거트", ex: ["seafood"], kcal: [550, 800], form: "dine", photo: "assets/photos/pilaf.webp" },

        /* 분식 (10) */
        { id: "gimbap", name: "김밥", emoji: "🍙", group: "분식", tags: ["혼밥", "가성비", "가벼움", "밥", "다이어트/가벼운"], price: [3500, 5000], note: "한 줄이면 가볍게, 두 줄이면 든든하게.", pairing: "어묵국", ex: ["meat", "egg"], kcal: [400, 600], form: "home", photo: "assets/photos/gimbap.webp" },
        { id: "tteokbokki", name: "떡볶이", emoji: "🌶️", group: "분식", tags: ["매운 거", "가성비", "혼밥", "매운맛"], price: [5000, 7000], note: "매운맛에 순대 하나 추가하면 완벽한 조합.", pairing: "순대", ex: ["seafood", "spicy"], kcal: [400, 650], form: "delivery", photo: "assets/photos/tteokbokki.webp" },
        { id: "rabokki", name: "라볶이", emoji: "🍜", group: "분식", tags: ["면", "매운 거", "가성비", "매운맛"], price: [5500, 7500], note: "떡과 라면을 동시에, 욕심이 만든 최고의 메뉴.", pairing: "김말이", ex: ["seafood", "noodle", "spicy"], kcal: [600, 850], form: "delivery", photo: "assets/photos/rabokki.webp" },
        { id: "jjolmyeon", name: "쫄면", emoji: "🍜", group: "분식", tags: ["면", "매운 거", "가성비", "매운맛"], price: [6000, 7500], note: "새콤달콤 매콤, 씹는 맛이 일품.", pairing: "만두", ex: ["egg", "noodle", "spicy"], kcal: [500, 750], form: "dine", photo: "assets/photos/jjolmyeon.webp" },
        { id: "toast", name: "길거리 토스트", emoji: "🍞", group: "분식", tags: ["가벼움", "가성비", "혼밥", "다이어트/가벼운"], price: [3000, 5000], note: "계란과 햄, 케첩의 삼각편대.", pairing: "우유", ex: ["meat", "egg", "noodle"], kcal: [350, 550], form: "home", photo: "assets/photos/toast.webp" },
        { id: "sundae", name: "순대", emoji: "🍢", group: "분식", tags: ["가성비", "혼밥", "든든한"], price: [4000, 6000], note: "찰기가 살아 있는 순대, 소금과 후추 콕콕.", pairing: "떡볶이", ex: ["meat"], kcal: [400, 600], form: "home", photo: "assets/photos/sundae.webp" },
        { id: "twigim", name: "튀김 모둠", emoji: "🍤", group: "분식", tags: ["가성비", "혼밥", "든든한"], price: [4000, 7000], note: "바삭한 튀김을 한 봉지, 떡볶이 국물에 찍어 먹으면 최고.", pairing: "떡볶이", ex: ["seafood", "noodle"], kcal: [450, 700], form: "home", photo: "assets/photos/twigim.webp" },
        { id: "eomuk-guk", name: "어묵국", emoji: "🍢", group: "분식", tags: ["국물", "가성비", "혼밥", "비 오는 날"], price: [3000, 5000], note: "따끈한 국물에 어묵 두어 개, 출출할 때 딱.", pairing: "김밥", ex: ["seafood"], kcal: [200, 400], form: "home", photo: "assets/photos/eomuk-guk.webp" },
        { id: "cupbap", name: "컵밥", emoji: "🍚", group: "분식", tags: ["밥", "가성비", "혼밥", "든든한"], price: [4000, 6000], note: "컵에 담긴 볶음밥과 토핑, 빠르게 해결하는 한 끼.", pairing: "어묵국", ex: [], kcal: [450, 650], form: "home", photo: "assets/photos/cupbap.webp" },
        { id: "mandu", name: "만두", emoji: "🥟", group: "분식", tags: ["가성비", "혼밥", "든든한"], price: [5000, 7000], note: "쪄서 촉촉한 만두, 간장 소스에 찍어 한 입.", pairing: "어묵국", ex: ["meat", "noodle"], kcal: [400, 650], form: "home", photo: "assets/photos/mandu.webp" },

        /* 아시안 (12) */
        { id: "pho", name: "쌀국수", emoji: "🍜", group: "아시안", tags: ["면", "국물", "담백함", "해장", "비 오는 날"], price: [9000, 12000], note: "향긋한 국물에 숙주 듬뿍, 속이 정리된다.", pairing: "반미", ex: ["meat", "noodle"], kcal: [450, 700], form: "dine", photo: "assets/photos/pho.webp" },
        { id: "padthai", name: "팟타이", emoji: "🍝", group: "아시안", tags: ["면", "담백함", "회식"], price: [10000, 13000], note: "새콤한 면에 땅콩 부숴 넣으면 여행 기분.", pairing: "타코", ex: ["seafood", "egg", "noodle"], kcal: [600, 850], form: "dine", photo: "assets/photos/padthai.webp" },
        { id: "curry", name: "카레라이스", emoji: "🍛", group: "아시안", tags: ["밥", "든든한", "혼밥"], price: [8000, 10000], note: "노란 밥 위에 카레, 단무지까지 있어야 완성.", pairing: "피클", ex: [], kcal: [600, 850], form: "dine", photo: "assets/photos/curry.webp" },
        { id: "banhmi", name: "반미", emoji: "🥖", group: "아시안", tags: ["가성비", "혼밥", "가벼움", "다이어트/가벼운"], price: [6000, 8000], note: "바게트 사이에 고기와 채소, 한 손으로 해결.", pairing: "연유 커피", ex: ["meat", "noodle"], kcal: [450, 650], form: "home", photo: "assets/photos/banhmi.webp" },
        { id: "nasi-goreng", name: "나시고랭", emoji: "🍚", group: "아시안", tags: ["밥", "매운 거", "매운맛"], price: [10000, 13000], note: "볶음밥에 달걀 프라이, 노른자 터뜨리면 끝.", pairing: "사테", ex: ["egg", "spicy"], kcal: [600, 850], form: "dine", photo: "assets/photos/nasi-goreng.webp" },
        { id: "taco-lunch", name: "타코", emoji: "🌮", group: "아시안", tags: ["든든한", "혼밥", "회식"], price: [10000, 14000], note: "손으로 싸 먹는 재미, 살사와 라임은 넉넉히.", pairing: "나초", ex: ["meat", "noodle", "dairy"], kcal: [600, 850], form: "dine", photo: "assets/photos/taco-lunch.webp" },
        { id: "poke-lunch", name: "포케", emoji: "🥗", group: "아시안", tags: ["다이어트/가벼운", "담백함", "혼밥", "가벼움"], price: [10000, 13000], note: "연어와 아보카도, 현미밥 위에 올린 건강한 한 그릇.", pairing: "미소국", ex: ["seafood"], kcal: [450, 650], form: "dine", photo: "assets/photos/poke-lunch.webp" },
        { id: "salad-lunch", name: "샐러드", emoji: "🥗", group: "아시안", tags: ["다이어트/가벼운", "담백함", "혼밥", "가벼움"], price: [7000, 10000], note: "신선한 채소에 닭고기, 드레싱은 따로 받아 가볍게.", pairing: "수프", ex: ["meat"], kcal: [250, 450], form: "home", photo: "assets/photos/salad-lunch.webp" },
        { id: "tom-yam", name: "똠얌꿍", emoji: "🍲", group: "아시안", tags: ["국물", "매운 거", "해장", "매운맛", "비 오는 날"], price: [11000, 15000], note: "새콤매콤한 태국식 해물탕, 향신료 향이 훅 끼친다.", pairing: "공기밥", ex: ["seafood", "spicy"], kcal: [300, 500], form: "dine", photo: "assets/photos/tom-yam.webp" },
        { id: "bun-cha", name: "분짜", emoji: "🍜", group: "아시안", tags: ["면", "담백함", "회식"], price: [11000, 15000], note: "숯불 돼지고기와 쌀국수를 새콤한 소스에 적셔.", pairing: "반미", ex: ["meat", "noodle"], kcal: [600, 850], form: "dine", photo: "assets/photos/bun-cha.webp" },
        { id: "mi-goreng", name: "미고랭", emoji: "🍜", group: "아시안", tags: ["면", "매운 거", "혼밥", "매운맛"], price: [9000, 12000], note: "인도네시아식 볶음면, 달콤매콤한 소스가 중독적.", pairing: "사테", ex: ["egg", "noodle", "spicy"], kcal: [600, 850], form: "dine", photo: "assets/photos/mi-goreng.webp" },
        { id: "viet-ssam", name: "월남쌈", emoji: "🥬", group: "아시안", tags: ["다이어트/가벼운", "담백함", "회식", "가벼움"], price: [10000, 14000], note: "라이스페이퍼에 채소와 고기를 싸서 느억쯤 소스에 찍어 먹는다.", pairing: "분짜", ex: ["seafood", "meat"], kcal: [400, 650], form: "dine", photo: "assets/photos/viet-ssam.webp" }
      ]
    },

    /* ---------------------------------------------------------
       2. 음료·카페 (64종)
       --------------------------------------------------------- */
    {
      id: "drinks",
      label: "음료·카페",
      short: "음료",
      emoji: "☕",
      resultLabel: "오늘의 음료",
      shareLabel: "음료",
      mapLabel: "내 근처 카페 바로 열기",
      pairingLabel: "어울리는 디저트",
      description: "커피부터 논커피·라떼·티·에이드·스무디까지 64잔. 상황·기분 칩과 온도까지 골라 드세요.",
      filters: [
        { key: "type", label: "종류", kind: "group" },
        { key: "exclude", label: "제외", kind: "exclude", options: [
          { value: "dairy", label: "우유 빼고" },
          { value: "caffeine", label: "카페인 빼고" }
        ] },
        { key: "temp", label: "온도", kind: "temp", options: [ { value: "ice", label: "아이스" }, { value: "hot", label: "핫" } ] },
        { key: "mood", label: "상황·기분", kind: "tag", options: ["달달한", "다이어트/가벼운", "비 오는 날", "든든한"] },
        { key: "taste", label: "맛", kind: "tag", options: ["달달함", "깔끔함", "고소함", "상큼함"] },
        { key: "etc", label: "기타", kind: "tag", options: ["카페인프리", "저칼로리"] },
        { key: "budget", label: "예산", kind: "budget", single: true, hint: "1잔 기준 대략", options: [
          { value: "under5", label: "5천 원 이하", max: 5000 }
        ] }
      ],
      items: [
        /* 커피 (9) */
        { id: "americano", name: "아메리카노", emoji: "☕", group: "커피", tags: ["깔끔함", "저칼로리", "다이어트/가벼운"], temp: "both", price: [2500, 4500], note: "고민될 땐 아메리카노. 실패 확률 0%.", pairing: "아몬드 크루아상", ex: ["caffeine"], kcal: [5, 15], form: "dine", photo: "assets/photos/americano.webp" },
        { id: "cold-brew", name: "콜드브루", emoji: "🧊", group: "커피", tags: ["깔끔함", "저칼로리", "다이어트/가벼운"], temp: "ice", price: [3500, 5500], note: "천천히 내린 만큼 깔끔한 맛.", pairing: "비스코티", ex: ["caffeine"], kcal: [5, 15], form: "dine", photo: "assets/photos/cold-brew.webp" },
        { id: "espresso", name: "에스프레소", emoji: "☕", group: "커피", tags: ["깔끔함", "저칼로리", "다이어트/가벼운"], temp: "hot", price: [2000, 3500], note: "한 잔에 집중력 충전.", pairing: "아몬드 한 줌", ex: ["caffeine"], kcal: [3, 10], form: "dine", photo: "assets/photos/espresso.webp" },
        { id: "flat-white", name: "플랫화이트", emoji: "🥛", group: "커피", tags: ["고소함", "깔끔함", "든든한"], temp: "both", price: [4000, 5500], note: "우유 거품이 얇아 커피 맛이 또렷.", pairing: "크루아상", ex: ["dairy", "caffeine"], kcal: [120, 180], form: "dine", photo: "assets/photos/flat-white.webp" },
        { id: "ah-ah", name: "아아", emoji: "🧊", group: "커피", tags: ["깔끔함", "저칼로리", "다이어트/가벼운"], temp: "ice", price: [2000, 3500], note: "얼음 가득 시원한 아메리카노, 한 모금에 정신이 번쩍.", pairing: "크루아상", search: "아이스 아메리카노", ex: ["caffeine"], kcal: [5, 15], form: "dine", photo: "assets/photos/ah-ah.webp" },
        { id: "einspanner", name: "아인슈페너", emoji: "🥛", group: "커피", tags: ["달달함", "고소함", "달달한", "든든한"], temp: "ice", price: [4500, 6500], note: "진한 커피 위에 달콤한 크림 한 층, 디저트 같은 한 잔.", pairing: "브라우니", ex: ["dairy", "caffeine"], kcal: [250, 350], form: "dine", photo: "assets/photos/einspanner.webp" },
        { id: "affogato", name: "아포가토", emoji: "🍨", group: "커피", tags: ["달달함", "고소함", "달달한"], temp: "ice", price: [4500, 6500], note: "바닐라 아이스크림에 뜨거운 에스프레소 한 샷.", pairing: "비스코티", ex: ["dairy", "caffeine"], kcal: [200, 300], form: "dine", photo: "assets/photos/affogato.webp" },
        { id: "cappuccino", name: "카푸치노", emoji: "☕", group: "커피", tags: ["고소함", "깔끔함", "든든한"], temp: "hot", price: [3500, 5000], note: "풍성한 우유 거품에 시나몬 가루 한 번.", pairing: "스콘", ex: ["dairy", "caffeine"], kcal: [120, 180], form: "dine", photo: "assets/photos/cappuccino.webp" },
        { id: "long-black", name: "롱블랙", emoji: "☕", group: "커피", tags: ["깔끔함", "저칼로리", "다이어트/가벼운"], temp: "both", price: [3000, 4500], note: "진한 에스프레소에 물을 더한 깔끔한 한 잔.", pairing: "아몬드 한 줌", ex: ["caffeine"], kcal: [5, 15], form: "dine", photo: "assets/photos/long-black.webp" },

        /* 라떼 (10) */
        { id: "cafe-latte", name: "카페라떼", emoji: "🥛", group: "라떼", tags: ["고소함", "달달함", "달달한", "든든한"], temp: "both", price: [3500, 5500], note: "우유의 부드러움이 커피를 감싼다.", pairing: "버터 스콘", ex: ["dairy", "caffeine"], kcal: [150, 220], form: "dine", photo: "assets/photos/cafe-latte.webp" },
        { id: "vanilla-latte", name: "바닐라라떼", emoji: "🍦", group: "라떼", tags: ["달달함", "고소함", "달달한"], temp: "both", price: [4000, 6000], note: "달콤함이 필요한 오후 3시.", pairing: "치즈케이크", ex: ["dairy", "caffeine"], kcal: [200, 300], form: "dine", photo: "assets/photos/vanilla-latte.webp" },
        { id: "caramel-macchiato", name: "카라멜마키아토", emoji: "🍯", group: "라떼", tags: ["달달함", "고소함", "달달한"], temp: "both", price: [4500, 6000], note: "카라멜 한 줄이 기분을 바꾼다.", pairing: "솔티드 카라멜 쿠키", ex: ["dairy", "caffeine"], kcal: [250, 350], form: "dine", photo: "assets/photos/caramel-macchiato.webp" },
        { id: "dolce-latte", name: "돌체라떼", emoji: "🍮", group: "라떼", tags: ["달달함", "고소함", "달달한"], temp: "both", price: [4500, 6500], note: "디저트를 마시는 기분.", pairing: "티라미수", ex: ["dairy", "caffeine"], kcal: [250, 350], form: "dine", photo: "assets/photos/dolce-latte.webp" },
        { id: "mocha", name: "카페모카", emoji: "🍫", group: "라떼", tags: ["달달함", "고소함", "달달한"], temp: "both", price: [4500, 6000], note: "초콜릿과 커피의 동맹.", pairing: "브라우니", ex: ["dairy", "caffeine"], kcal: [250, 380], form: "dine", photo: "assets/photos/mocha.webp" },
        { id: "choco-latte", name: "초코라떼", emoji: "🍫", group: "라떼", tags: ["달달함", "고소함", "달달한", "든든한"], temp: "both", price: [4000, 5500], note: "아이도 어른도 좋아하는 맛.", pairing: "쿠키", ex: ["dairy"], kcal: [200, 300], form: "dine", photo: "assets/photos/choco-latte.webp" },
        { id: "matcha-latte", name: "말차라떼", emoji: "🍵", group: "라떼", tags: ["고소함", "달달함", "달달한", "든든한"], temp: "both", price: [4500, 6000], note: "쌉싸름한 녹차와 우유의 균형.", pairing: "양갱", ex: ["dairy", "caffeine"], kcal: [200, 300], form: "dine", photo: "assets/photos/matcha-latte.webp" },
        { id: "sweet-potato-latte", name: "고구마라떼", emoji: "🍠", group: "라떼", tags: ["고소함", "달달함", "달달한", "든든한", "카페인프리"], temp: "both", price: [4500, 6000], note: "달콤하고 든든한 겨울 음료.", pairing: "호떡", ex: ["dairy"], kcal: [250, 350], form: "dine" , photo: "assets/photos/sweet-potato-latte.webp" },
        { id: "mint-choco", name: "민트초코라떼", emoji: "🌱", group: "라떼", tags: ["달달함", "고소함", "달달한"], temp: "ice", price: [5000, 6500], note: "호불호는 있지만 팬은 확실한 맛.", pairing: "민트 초콜릿", ex: ["dairy"], kcal: [280, 400], form: "dine", photo: "assets/photos/mint-choco.webp" },
        { id: "hazelnut-latte", name: "헤이즐넛라떼", emoji: "🌰", group: "라떼", tags: ["달달함", "고소함", "달달한", "든든한"], temp: "both", price: [4500, 6000], note: "고소한 헤이즐넛 향이 커피와 우유 사이에서 퍼진다.", pairing: "아몬드 쿠키", ex: ["dairy", "caffeine"], kcal: [200, 300], form: "dine", photo: "assets/photos/hazelnut-latte.webp" },

        /* 디카페인 (4) */
        { id: "decaf-americano", name: "디카페인 아메리카노", emoji: "🌙", group: "디카페인", tags: ["깔끔함", "카페인프리", "저칼로리", "다이어트/가벼운"], temp: "both", price: [3000, 5000], note: "늦은 오후에도 부담 없는 커피.", pairing: "오트 쿠키", ex: [], kcal: [5, 15], form: "dine", photo: "assets/photos/decaf-americano.webp" },
        { id: "decaf-latte", name: "디카페인 카페라떼", emoji: "🌙", group: "디카페인", tags: ["고소함", "카페인프리", "달달한", "든든한"], temp: "both", price: [4000, 5500], note: "잠은 지키고 커피는 즐기고.", pairing: "마들렌", ex: ["dairy"], kcal: [150, 220], form: "dine", photo: "assets/photos/decaf-latte.webp" },
        { id: "decaf-cold-brew", name: "디카페인 콜드브루", emoji: "🌙", group: "디카페인", tags: ["깔끔함", "카페인프리", "저칼로리", "다이어트/가벼운"], temp: "ice", price: [3500, 5500], note: "카페인 부담 없이 시원하게 즐기는 콜드브루.", pairing: "오트 쿠키", ex: [], kcal: [5, 15], form: "dine", photo: "assets/photos/decaf-cold-brew.webp" },
        { id: "decaf-vanilla-latte", name: "디카페인 바닐라라떼", emoji: "🌙", group: "디카페인", tags: ["달달함", "고소함", "카페인프리", "달달한"], temp: "both", price: [4500, 6000], note: "달콤한 바닐라 향, 늦은 오후에도 걱정 없는 한 잔.", pairing: "마들렌", ex: ["dairy"], kcal: [200, 300], form: "dine", photo: "assets/photos/decaf-vanilla-latte.webp" },

        /* 논커피·라떼 (8) */
        { id: "misugaru", name: "미숫가루", emoji: "🥤", group: "논커피·라떼", tags: ["고소함", "달달한", "든든한", "카페인프리"], temp: "both", price: [3000, 5000], note: "곡물 가득 고소한 미숫가루, 한 잔이면 든든.", pairing: "인절미", ex: ["dairy"], kcal: [250, 350], form: "home", photo: "assets/photos/misugaru.webp" },
        { id: "black-sesame-latte", name: "흑임자라떼", emoji: "🥛", group: "논커피·라떼", tags: ["고소함", "달달한", "든든한", "카페인프리"], temp: "both", price: [4500, 6000], note: "검은깨의 고소함이 진하게 퍼지는 라떼.", pairing: "찰떡", ex: ["dairy"], kcal: [250, 350], form: "dine", photo: "assets/photos/black-sesame-latte.webp" },
        { id: "banana-latte", name: "바나나라떼", emoji: "🍌", group: "논커피·라떼", tags: ["달달함", "고소함", "달달한", "카페인프리"], temp: "both", price: [4000, 6000], note: "잘 익은 바나나를 갈아 넣은 부드러운 라떼.", pairing: "바나나 브레드", ex: ["dairy"], kcal: [220, 320], form: "dine", photo: "assets/photos/banana-latte.webp" },
        { id: "strawberry-latte", name: "딸기라떼", emoji: "🍓", group: "논커피·라떼", tags: ["달달함", "상큼함", "달달한", "카페인프리"], temp: "ice", price: [4500, 6500], note: "새콤달콤한 딸기와 우유, 봄날 같은 핑크빛 한 잔.", pairing: "딸기 케이크", ex: ["dairy"], kcal: [250, 350], form: "dine" , photo: "assets/photos/strawberry-latte.webp" },
        { id: "taro-latte", name: "타로라떼", emoji: "🥛", group: "논커피·라떼", tags: ["달달함", "고소함", "달달한", "카페인프리"], temp: "both", price: [4500, 6500], note: "보라빛 타로의 은은한 달콤함, 부드러운 우유와 어울린다.", pairing: "타르트", ex: ["dairy"], kcal: [250, 350], form: "dine" , photo: "assets/photos/taro-latte.webp" },
        { id: "corn-latte", name: "옥수수라떼", emoji: "🌽", group: "논커피·라떼", tags: ["달달함", "고소함", "달달한", "카페인프리"], temp: "both", price: [4500, 6000], note: "고소한 옥수수와 우유, 구수한 달콤함이 가득.", pairing: "콘치즈", ex: ["dairy"], kcal: [250, 350], form: "dine", photo: "assets/photos/corn-latte.webp" },
        { id: "roasted-sweet-potato-latte", name: "군고구마라떼", emoji: "🍠", group: "논커피·라떼", tags: ["고소함", "달달함", "달달한", "든든한", "카페인프리"], temp: "both", price: [4500, 6000], note: "군고구마의 진한 단맛을 그대로 담은 겨울 라떼.", pairing: "호떡", ex: ["dairy"], kcal: [250, 350], form: "dine", photo: "assets/photos/roasted-sweet-potato-latte.webp" },
        { id: "injeolmi-latte", name: "인절미라떼", emoji: "🍡", group: "논커피·라떼", tags: ["고소함", "달달한", "든든한", "카페인프리"], temp: "both", price: [4500, 6500], note: "콩고물의 고소함과 쫀득한 식감이 어우러진 라떼.", pairing: "찰떡", ex: ["dairy"], kcal: [250, 350], form: "dine", photo: "assets/photos/injeolmi-latte.webp" },

        /* 티·에이드 (20) */
        { id: "rooibos", name: "루이보스티", emoji: "🫖", group: "티·에이드", tags: ["카페인프리", "깔끔함", "다이어트/가벼운", "비 오는 날"], temp: "both", price: [3500, 5000], note: "은은한 단맛, 카페인은 없음.", pairing: "호두 파운드", ex: [], kcal: [0, 5], form: "dine", photo: "assets/photos/rooibos.webp" },
        { id: "chamomile", name: "캐모마일", emoji: "🌼", group: "티·에이드", tags: ["카페인프리", "깔끔함", "다이어트/가벼운", "비 오는 날"], temp: "hot", price: [3500, 5000], note: "꽃향기로 마음을 진정시키는 한 잔.", pairing: "꿀 토스트", ex: [], kcal: [0, 5], form: "dine", photo: "assets/photos/chamomile.webp" },
        { id: "peppermint", name: "페퍼민트", emoji: "🌿", group: "티·에이드", tags: ["카페인프리", "깔끔함", "저칼로리", "다이어트/가벼운"], temp: "both", price: [3500, 5000], note: "입안이 산뜻해지는 민트.", pairing: "레몬 쿠키", ex: [], kcal: [0, 5], form: "dine" , photo: "assets/photos/peppermint.webp" },
        { id: "earl-grey", name: "얼그레이", emoji: "🫖", group: "티·에이드", tags: ["깔끔함", "상큼함", "비 오는 날"], temp: "both", price: [3500, 5000], note: "베르가못 향이 은은하게.", pairing: "스콘", ex: ["caffeine"], kcal: [0, 5], form: "dine" , photo: "assets/photos/earl-grey.webp" },
        { id: "grapefruit-ade", name: "자몽에이드", emoji: "🍊", group: "티·에이드", tags: ["상큼함", "달달함", "달달한"], temp: "ice", price: [4500, 6000], note: "쌉싸름한 자몽이 당겨지는 날.", pairing: "레몬 타르트", ex: [], kcal: [120, 180], form: "dine", photo: "assets/photos/grapefruit-ade.webp" },
        { id: "lemon-ade", name: "레몬에이드", emoji: "🍋", group: "티·에이드", tags: ["상큼함", "깔끔함", "달달한"], temp: "ice", price: [4500, 6000], note: "신맛 하나로 리셋.", pairing: "마카롱", ex: [], kcal: [120, 180], form: "dine", photo: "assets/photos/lemon-ade.webp" },
        { id: "peach-icetea", name: "복숭아 아이스티", emoji: "🍑", group: "티·에이드", tags: ["달달함", "상큼함", "달달한"], temp: "ice", price: [3000, 4500], note: "국룰은 역시 복숭아.", pairing: "버터 쿠키", ex: ["caffeine"], kcal: [90, 150], form: "dine", photo: "assets/photos/peach-icetea.webp" },
        { id: "yuja-tea", name: "유자차", emoji: "🍯", group: "티·에이드", tags: ["상큼함", "달달함", "카페인프리", "비 오는 날", "달달한"], temp: "both", price: [3500, 5000], note: "새콤달콤한 유자청에 따뜻한 물을 가득, 목이 편해진다.", pairing: "호두 파운드", ex: [], kcal: [100, 180], form: "dine", photo: "assets/photos/yuja-tea.webp" },
        { id: "honey-ginger-tea", name: "꿀생강차", emoji: "🫚", group: "티·에이드", tags: ["든든한", "카페인프리", "비 오는 날"], temp: "hot", price: [3500, 5000], note: "매콤한 생강에 꿀 한 숟갈, 몸이 녹아드는 따뜻함.", pairing: "생강 쿠키", ex: [], kcal: [100, 180], form: "dine" , photo: "assets/photos/honey-ginger-tea.webp" },
        { id: "jujube-tea", name: "대추차", emoji: "🫖", group: "티·에이드", tags: ["달달함", "든든한", "카페인프리", "비 오는 날", "달달한"], temp: "hot", price: [3500, 5000], note: "은은하게 달콤한 대추 향, 손이 따뜻해지는 한 잔.", pairing: "견과류", ex: [], kcal: [100, 180], form: "dine" , photo: "assets/photos/jujube-tea.webp" },
        { id: "green-tea", name: "녹차", emoji: "🍵", group: "티·에이드", tags: ["깔끔함", "저칼로리", "다이어트/가벼운", "비 오는 날"], temp: "both", price: [3000, 4500], note: "쌉싸름한 녹차 한 잔, 입안이 깔끔하게 정리된다.", pairing: "양갱", ex: ["caffeine"], kcal: [0, 5], form: "dine", photo: "assets/photos/green-tea.webp" },
        { id: "genmaicha", name: "현미녹차", emoji: "🍵", group: "티·에이드", tags: ["고소함", "깔끔함", "비 오는 날"], temp: "both", price: [3500, 5000], note: "볶은 현미 향이 은은하게 퍼지는 고소한 녹차.", pairing: "쌀과자", ex: ["caffeine"], kcal: [0, 5], form: "dine", photo: "assets/photos/genmaicha.webp" },
        { id: "milk-tea", name: "로얄밀크티", emoji: "🧋", group: "티·에이드", tags: ["달달함", "달달한", "든든한"], temp: "both", price: [4500, 6000], note: "진한 홍차와 부드러운 우유, 향긋한 밀크티.", pairing: "스콘", ex: ["dairy", "caffeine"], kcal: [200, 300], form: "dine", photo: "assets/photos/milk-tea.webp" },
        { id: "bubble-tea", name: "버블티", emoji: "🧋", group: "티·에이드", tags: ["달달함", "달달한", "든든한"], temp: "ice", price: [4500, 6500], note: "쫀득한 타피오카 펄과 달콤한 밀크티의 조합.", pairing: "치즈케이크", ex: ["dairy", "caffeine"], kcal: [300, 450], form: "dine", photo: "assets/photos/bubble-tea.webp" },
        { id: "brown-sugar-bubble", name: "흑당버블티", emoji: "🧋", group: "티·에이드", tags: ["달달함", "달달한", "든든한"], temp: "ice", price: [5000, 7000], note: "흑당 시럽의 진한 단맛에 쫀득한 버블까지.", pairing: "크로플", ex: ["dairy", "caffeine"], kcal: [350, 500], form: "dine", photo: "assets/photos/brown-sugar-bubble.webp" },
        { id: "mango-ade", name: "망고에이드", emoji: "🥭", group: "티·에이드", tags: ["상큼함", "달달함", "달달한"], temp: "ice", price: [4500, 6000], note: "달콤한 망고에 탄산을 더한, 열대 과일 에이드.", pairing: "망고 푸딩", ex: [], kcal: [120, 180], form: "dine" , photo: "assets/photos/mango-ade.webp" },
        { id: "grape-ade", name: "청포도에이드", emoji: "🍇", group: "티·에이드", tags: ["상큼함", "달달함", "달달한"], temp: "ice", price: [4500, 6000], note: "청포도의 산뜻한 단맛과 톡 쏘는 탄산.", pairing: "청포도 젤리", ex: [], kcal: [120, 180], form: "dine" , photo: "assets/photos/grape-ade.webp" },
        { id: "omija-ade", name: "오미자에이드", emoji: "🍹", group: "티·에이드", tags: ["상큼함", "깔끔함", "달달한"], temp: "ice", price: [4500, 6000], note: "오미자의 다섯 가지 맛이 탄산과 만나 산뜻하게.", pairing: "약과", ex: [], kcal: [100, 150], form: "dine", photo: "assets/photos/omija-ade.webp" },
        { id: "ssikhye", name: "식혜", emoji: "🥣", group: "티·에이드", tags: ["달달한", "카페인프리", "든든한"], temp: "ice", price: [2500, 4000], note: "찬밥에 엿기름 삭혀 시원하게, 밥알이 동동.", pairing: "약과", ex: [], kcal: [120, 180], form: "home" , photo: "assets/photos/ssikhye.webp" },
        { id: "sujeonggwa", name: "수정과", emoji: "🥤", group: "티·에이드", tags: ["달달한", "카페인프리", "든든한", "비 오는 날"], temp: "ice", price: [3000, 4500], note: "계피와 생강 향이 은은한 시원한 전통 음료.", pairing: "곶감", ex: [], kcal: [100, 150], form: "home" , photo: "assets/photos/sujeonggwa.webp" },

        /* 스무디·주스 (13) */
        { id: "strawberry-smoothie", name: "딸기 스무디", emoji: "🍓", group: "스무디·주스", tags: ["달달함", "상큼함", "달달한", "든든한"], temp: "ice", price: [5000, 6500], note: "딸기 한 컵을 마시는 기분.", pairing: "딸기 케이크", ex: ["dairy"], kcal: [250, 350], form: "dine", photo: "assets/photos/strawberry-smoothie.webp" },
        { id: "mango-smoothie", name: "망고 스무디", emoji: "🥭", group: "스무디·주스", tags: ["달달함", "상큼함", "달달한", "든든한"], temp: "ice", price: [5000, 6500], note: "열대의 달콤함을 한 모금에.", pairing: "코코넛 쿠키", ex: ["dairy"], kcal: [250, 350], form: "dine", photo: "assets/photos/mango-smoothie.webp" },
        { id: "green-smoothie", name: "그린 스무디", emoji: "🥬", group: "스무디·주스", tags: ["깔끔함", "저칼로리", "카페인프리", "다이어트/가벼운"], temp: "ice", price: [5000, 6500], note: "채소를 마시는 건강한 변명.", pairing: "그래놀라바", ex: [], kcal: [120, 200], form: "dine" , photo: "assets/photos/green-smoothie.webp" },
        { id: "orange-juice", name: "생오렌지주스", emoji: "🍊", group: "스무디·주스", tags: ["상큼함", "카페인프리", "다이어트/가벼운"], temp: "ice", price: [4500, 6000], note: "아침이든 오후든 비타민 충전.", pairing: "플레인 스콘", ex: [], kcal: [110, 150], form: "dine", photo: "assets/photos/orange-juice.webp" },
        { id: "kiwi-juice", name: "키위주스", emoji: "🥝", group: "스무디·주스", tags: ["상큼함", "카페인프리", "다이어트/가벼운"], temp: "ice", price: [4500, 6000], note: "톡 쏘는 초록색 한 잔.", pairing: "요거트", ex: [], kcal: [100, 140], form: "dine" , photo: "assets/photos/kiwi-juice.webp" },
        { id: "blueberry-smoothie", name: "블루베리 요거트 스무디", emoji: "🫐", group: "스무디·주스", tags: ["달달함", "상큼함", "달달한", "든든한"], temp: "ice", price: [5000, 6500], note: "새콤한 블루베리와 요거트, 부드럽고 든든한 한 잔.", pairing: "베이글", ex: ["dairy"], kcal: [250, 350], form: "dine" , photo: "assets/photos/blueberry-smoothie.webp" },
        { id: "avo-smoothie", name: "아보카도 스무디", emoji: "🥑", group: "스무디·주스", tags: ["고소함", "다이어트/가벼운", "든든한"], temp: "ice", price: [5500, 7000], note: "부드러운 아보카도에 우유를 더해 고소하게.", pairing: "그래놀라", ex: ["dairy"], kcal: [300, 400], form: "dine" , photo: "assets/photos/avo-smoothie.webp" },
        { id: "watermelon-juice", name: "수박주스", emoji: "🍉", group: "스무디·주스", tags: ["상큼함", "다이어트/가벼운", "카페인프리"], temp: "ice", price: [4500, 6000], note: "여름 한 조각을 그대로 갈아 넣은 시원한 주스.", pairing: "샌드위치", ex: [], kcal: [90, 130], form: "dine" , photo: "assets/photos/watermelon-juice.webp" },
        { id: "grapefruit-juice", name: "자몽주스", emoji: "🍊", group: "스무디·주스", tags: ["상큼함", "다이어트/가벼운", "카페인프리"], temp: "ice", price: [4500, 6000], note: "쌉싸름한 자몽을 듬뿍 갈아 넣은 깔끔한 주스.", pairing: "그래놀라바", ex: [], kcal: [90, 130], form: "dine" , photo: "assets/photos/grapefruit-juice.webp" },
        { id: "tomato-juice", name: "토마토주스", emoji: "🍅", group: "스무디·주스", tags: ["상큼함", "다이어트/가벼운", "카페인프리"], temp: "ice", price: [4000, 5500], note: "새콤한 토마토를 갈아 아침처럼 가볍게.", pairing: "토스트", ex: [], kcal: [60, 100], form: "home" , photo: "assets/photos/tomato-juice.webp" },
        { id: "strawberry-banana", name: "스트로베리바나나주스", emoji: "🍓", group: "스무디·주스", tags: ["달달함", "달달한", "든든한", "카페인프리"], temp: "ice", price: [5000, 6500], note: "딸기와 바나나의 달콤한 만남, 속까지 든든.", pairing: "그래놀라", ex: ["dairy"], kcal: [220, 320], form: "dine", photo: "assets/photos/strawberry-banana.webp" },
        { id: "green-tea-smoothie", name: "녹차스무디", emoji: "🍵", group: "스무디·주스", tags: ["달달함", "고소함", "달달한"], temp: "ice", price: [5000, 6500], note: "쌉싸름한 녹차에 우유를 더해 달콤하게 갈아낸 스무디.", pairing: "양갱", ex: ["dairy"], kcal: [280, 380], form: "dine", photo: "assets/photos/green-tea-smoothie.webp" },
        { id: "yogurt-smoothie", name: "플레인 요거트 스무디", emoji: "🥛", group: "스무디·주스", tags: ["상큼함", "달달한", "든든한"], temp: "ice", price: [5000, 6500], note: "플레인 요거트의 상큼함을 그대로 담은 부드러운 스무디.", pairing: "그래놀라", ex: ["dairy"], kcal: [250, 350], form: "dine", photo: "assets/photos/yogurt-smoothie.webp" }
      ]
    },

    /* ---------------------------------------------------------
       3. 저녁·야식 (79종)
       --------------------------------------------------------- */
    {
      id: "dinner",
      label: "저녁·야식",
      short: "저녁",
      emoji: "🌙",
      resultLabel: "오늘의 저녁",
      shareLabel: "저녁",
      mapLabel: "내 근처 식당 바로 열기",
      pairingLabel: "어울리는 사이드",
      description: "고기·찌개·배달·안주·간편 야식까지 79가지 저녁 후보. 상황·기분 칩으로 골라 보세요.",
      filters: [
        { key: "type", label: "종류", kind: "group" },
        { key: "exclude", label: "제외", kind: "exclude", options: [
          { value: "seafood", label: "해산물 빼고" },
          { value: "meat", label: "고기 빼고" },
          { value: "spicy", label: "매운 거 빼고" },
          { value: "noodle", label: "면·밀가루 빼고" },
          { value: "dairy", label: "유제품 빼고" },
          { value: "egg", label: "계란 빼고" }
        ] },
        { key: "mood", label: "상황·기분", kind: "tag", options: ["혼밥", "해장", "다이어트/가벼운", "비 오는 날", "매운 거", "든든한", "술안주", "야식", "회식", "가성비"] },
        { key: "style", label: "스타일", kind: "tag", options: ["국물", "매운맛", "담백함", "가벼움"] },
        { key: "budget", label: "예산", kind: "budget", single: true, hint: "1인 기준 대략", options: [
          { value: "under10", label: "1만 원 이하", max: 10000 },
          { value: "10to20", label: "1~2만 원", min: 10000, max: 20000 },
          { value: "over20", label: "기분 낼 때", min: 20000 }
        ] }
      ],
      items: [
        /* 고기·구이 (12) */
        { id: "samgyeopsal", name: "삼겹살", emoji: "🥓", group: "고기·구이", tags: ["든든한", "회식", "술안주"], price: [15000, 20000], priceNote: "1인분", note: "상추에 싸서 한 점, 오늘 하루가 정리된다.", pairing: "된장찌개", ex: ["meat"], kcal: [700, 1100], form: "dine", photo: "assets/photos/samgyeopsal.webp" },
        { id: "beef-grill", name: "소고기구이", emoji: "🥩", group: "고기·구이", tags: ["든든한", "회식", "술안주"], price: [20000, 30000], priceNote: "1인분", note: "특별한 날의 기본, 굽는 소리에 집중.", pairing: "냉면", ex: ["meat"], kcal: [600, 1000], form: "dine", photo: "assets/photos/beef-grill.webp" },
        { id: "dakgalbi", name: "닭갈비", emoji: "🍗", group: "고기·구이", tags: ["매운 거", "든든한", "회식", "매운맛"], price: [12000, 16000], priceNote: "1인분", note: "볶아 먹고 남으면 볶음밥까지.", pairing: "치즈 추가", ex: ["meat", "spicy"], kcal: [700, 1000], form: "dine", photo: "assets/photos/dakgalbi.webp" },
        { id: "yangkkochi", name: "양꼬치", emoji: "🍢", group: "고기·구이", tags: ["술안주", "야식", "가성비"], price: [13000, 18000], note: "쿠민 향에 맥주 한 잔, 야식의 정석.", pairing: "칭따오", ex: ["meat"], kcal: [500, 800], form: "dine", photo: "assets/photos/yangkkochi.webp" },
        { id: "gopchang", name: "곱창", emoji: "🍲", group: "고기·구이", tags: ["술안주", "회식", "야식", "든든한"], price: [15000, 20000], priceNote: "1인분", note: "고소한 기름에 소주가 따라온다.", pairing: "볶음밥", ex: ["meat"], kcal: [700, 1100], form: "dine", photo: "assets/photos/gopchang.webp" },
        { id: "sogalbi", name: "소갈비구이", emoji: "🍖", group: "고기·구이", tags: ["든든한", "회식", "술안주"], price: [22000, 32000], priceNote: "1인분", note: "숯불 위에서 지글지글, 갈비 한 점의 특별함.", pairing: "냉면", ex: ["meat"], kcal: [700, 1100], form: "dine", photo: "assets/photos/sogalbi.webp" },
        { id: "daepae-samgyeopsal", name: "대패삼겹살", emoji: "🥓", group: "고기·구이", tags: ["든든한", "술안주", "가성비"], price: [13000, 18000], note: "얇게 썬 삼겹살은 불판에 올리자마자 익는다.", pairing: "된장찌개", ex: ["meat"], kcal: [700, 1100], form: "dine" , photo: "assets/photos/daepae-samgyeopsal.webp" },
        { id: "galbi-jjim", name: "갈비찜", emoji: "🍖", group: "고기·구이", tags: ["든든한", "회식", "비 오는 날"], price: [16000, 22000], priceNote: "1인분", note: "달큰한 양념에 부드러운 갈비, 밥 위에 국물까지.", pairing: "공기밥", ex: ["meat"], kcal: [600, 900], form: "dine", photo: "assets/photos/galbi-jjim.webp" },
        { id: "jeyuk-gui", name: "제육구이", emoji: "🍖", group: "고기·구이", tags: ["매운 거", "든든한", "술안주", "매운맛"], price: [12000, 16000], note: "불판에 구운 제육에 쌈 싸 먹으면 소주가 생각난다.", pairing: "상추쌈", ex: ["meat", "spicy"], kcal: [600, 900], form: "dine", photo: "assets/photos/jeyuk-gui.webp" },
        { id: "sausage-grill", name: "모둠소시지구이", emoji: "🌭", group: "고기·구이", tags: ["술안주", "회식", "가성비"], price: [13000, 18000], note: "다양한 소시지에 구운 김치와 함께, 술자리 단골 메뉴.", pairing: "감자튀김", ex: ["meat"], kcal: [600, 900], form: "dine", photo: "assets/photos/sausage-grill.webp" },
        { id: "yanggalbi", name: "양갈비", emoji: "🍖", group: "고기·구이", tags: ["든든한", "회식", "술안주"], price: [20000, 28000], priceNote: "1인분", note: "쿠민 향 솔솔, 손으로 집어 먹는 재미.", pairing: "칭따오", ex: ["meat"], kcal: [700, 1100], form: "dine", photo: "assets/photos/yanggalbi.webp" },
        { id: "dak-nalgae", name: "닭날개구이", emoji: "🍗", group: "고기·구이", tags: ["술안주", "야식", "가성비"], price: [12000, 16000], note: "바삭하게 구운 닭날개에 레몬 한 조각.", pairing: "감자튀김", ex: ["meat", "noodle"], kcal: [600, 900], form: "delivery", photo: "assets/photos/dak-nalgae.webp" },

        /* 찌개·전골 (13) */
        { id: "kimchi-jjigae-dinner", name: "돼지김치찌개", emoji: "🍲", group: "찌개·전골", tags: ["든든한", "해장", "국물", "매운 거", "매운맛"], price: [9000, 12000], note: "저녁에도 김치찌개는 배신하지 않는다.", pairing: "계란말이", search: "김치찌개", ex: ["meat", "spicy"], kcal: [400, 650], form: "dine" , photo: "assets/photos/kimchi-jjigae-dinner.webp" },
        { id: "budae-jjigae", name: "부대찌개", emoji: "🍲", group: "찌개·전골", tags: ["든든한", "회식", "매운 거", "국물", "매운맛"], price: [12000, 16000], note: "햄과 라면 사리까지, 회식의 클래식.", pairing: "치즈 사리", ex: ["meat", "noodle", "dairy", "spicy"], kcal: [600, 900], form: "dine", photo: "assets/photos/budae-jjigae.webp" },
        { id: "gamjatang", name: "감자탕", emoji: "🍲", group: "찌개·전골", tags: ["해장", "든든한", "회식", "국물", "비 오는 날"], price: [12000, 16000], priceNote: "1인분", note: "뼈를 발라 먹는 재미, 국물은 보너스.", pairing: "볶음밥", ex: ["meat"], kcal: [600, 900], form: "dine", photo: "assets/photos/gamjatang.webp" },
        { id: "sundubu-dinner", name: "해물순두부", emoji: "🍲", group: "찌개·전골", tags: ["해장", "매운 거", "혼밥", "국물", "매운맛", "비 오는 날"], price: [8000, 10000], note: "혼자서도 든든한 보글보글.", pairing: "계란후라이", search: "순두부찌개", ex: ["seafood", "egg", "spicy"], kcal: [450, 700], form: "dine", photo: "assets/photos/sundubu-dinner.webp" },
        { id: "shabu-shabu", name: "샤브샤브", emoji: "🥘", group: "찌개·전골", tags: ["담백함", "회식", "든든한", "국물", "비 오는 날"], price: [15000, 22000], priceNote: "1인분", note: "채소와 고기를 번갈아, 마무리는 죽으로.", pairing: "죽 사리", ex: ["meat"], kcal: [500, 800], form: "dine", photo: "assets/photos/shabu-shabu.webp" },
        { id: "nakgopsae", name: "낙곱새", emoji: "🌶️", group: "찌개·전골", tags: ["매운 거", "술안주", "든든한", "국물", "매운맛", "비 오는 날"], price: [14000, 18000], priceNote: "1인분", note: "낙지·곱창·새우의 삼중주.", pairing: "공기밥", ex: ["seafood", "meat", "spicy"], kcal: [700, 1000], form: "dine", photo: "assets/photos/nakgopsae.webp" },
        { id: "kimchi-mandu-jeongol", name: "김치만두전골", emoji: "🥘", group: "찌개·전골", tags: ["국물", "든든한", "매운 거", "회식", "비 오는 날", "매운맛"], price: [14000, 18000], note: "김치와 만두가 보글보글, 국물까지 시원하게.", pairing: "공기밥", ex: ["noodle", "meat", "spicy"], kcal: [600, 900], form: "dine", photo: "assets/photos/kimchi-mandu-jeongol.webp" },
        { id: "gopchang-jeongol", name: "곱창전골", emoji: "🥘", group: "찌개·전골", tags: ["국물", "든든한", "술안주", "회식", "비 오는 날"], price: [18000, 25000], note: "곱창과 채소를 얼큰한 국물에 끓여 마무리는 볶음밥.", pairing: "볶음밥", ex: ["meat"], kcal: [700, 1000], form: "dine", photo: "assets/photos/gopchang-jeongol.webp" },
        { id: "haemul-tang", name: "해물탕", emoji: "🦐", group: "찌개·전골", tags: ["국물", "매운 거", "해장", "회식", "매운맛", "비 오는 날"], price: [20000, 28000], note: "새우와 조개를 가득 넣은 얼큰한 해물탕.", pairing: "라면 사리", ex: ["seafood", "spicy"], kcal: [400, 700], form: "dine", photo: "assets/photos/haemul-tang.webp" },
        { id: "al-jjigae", name: "알찌개", emoji: "🥘", group: "찌개·전골", tags: ["국물", "매운 거", "해장", "혼밥", "비 오는 날", "매운맛"], price: [10000, 14000], note: "알이 톡톡 터지는 얼큰한 찌개, 밥 한 그릇 뚝딱.", pairing: "계란말이", ex: ["seafood", "spicy"], kcal: [400, 700], form: "dine", photo: "assets/photos/al-jjigae.webp" },
        { id: "dongtae-jjigae", name: "동태찌개", emoji: "🍲", group: "찌개·전골", tags: ["국물", "해장", "매운 거", "매운맛", "비 오는 날"], price: [10000, 14000], note: "맑게 끓인 동태 국물에 무와 미나리까지.", pairing: "공기밥", ex: ["seafood", "spicy"], kcal: [350, 600], form: "dine", photo: "assets/photos/dongtae-jjigae.webp" },
        { id: "kkongchi-kimchi-jjigae", name: "꽁치김치찌개", emoji: "🍲", group: "찌개·전골", tags: ["국물", "매운 거", "혼밥", "비 오는 날", "매운맛"], price: [9000, 12000], note: "꽁치 한 토막 넣은 칼칼한 김치찌개.", pairing: "계란후라이", ex: ["seafood", "spicy"], kcal: [400, 650], form: "dine", photo: "assets/photos/kkongchi-kimchi-jjigae.webp" },
        { id: "mandu-guk", name: "만두국", emoji: "🥟", group: "찌개·전골", tags: ["국물", "든든한", "비 오는 날", "혼밥"], price: [8000, 11000], note: "둥근 만두가 듬뿍 들어간 따뜻한 국물.", pairing: "김치", ex: ["noodle", "meat", "egg"], kcal: [450, 700], form: "home", photo: "assets/photos/mandu-guk.webp" },

        /* 배달·야식 (10) */
        { id: "chicken", name: "치킨", emoji: "🍗", group: "배달·야식", tags: ["야식", "든든한", "술안주", "회식"], price: [18000, 25000], priceNote: "1마리", note: "후라이드냐 양념이냐, 그것이 문제로다.", pairing: "치즈볼", ex: ["meat", "noodle"], kcal: [900, 1400], form: "delivery", photo: "assets/photos/chicken.webp" },
        { id: "pizza", name: "피자", emoji: "🍕", group: "배달·야식", tags: ["야식", "든든한", "회식"], price: [18000, 25000], priceNote: "L 사이즈", note: "한 조각 더의 유혹을 이기기 어렵다.", pairing: "콜라", ex: ["meat", "noodle", "dairy"], kcal: [900, 1400], form: "delivery", photo: "assets/photos/pizza.webp" },
        { id: "jokbal", name: "족발", emoji: "🍖", group: "배달·야식", tags: ["야식", "술안주", "회식"], price: [20000, 28000], priceNote: "앞발", note: "쫀득한 껍질에 새우젓 한 점.", pairing: "막국수", ex: ["meat"], kcal: [800, 1200], form: "delivery", photo: "assets/photos/jokbal.webp" },
        { id: "bossam", name: "보쌈", emoji: "🥬", group: "배달·야식", tags: ["술안주", "회식", "든든한"], price: [20000, 28000], priceNote: "1인분", note: "김치와 함께 싸 먹는 든든한 저녁.", pairing: "칼국수", ex: ["meat"], kcal: [700, 1000], form: "delivery", photo: "assets/photos/bossam.webp" },
        { id: "tteokbokki-night", name: "야식 떡볶이", emoji: "🌶️", group: "배달·야식", tags: ["야식", "매운 거", "가성비", "매운맛"], price: [8000, 12000], note: "야식의 왕, 매운맛에 순대 추가.", search: "떡볶이", pairing: "튀김", ex: ["seafood", "spicy"], kcal: [500, 800], form: "delivery" , photo: "assets/photos/tteokbokki-night.webp" },
        { id: "maraxiangguo", name: "마라샹궈", emoji: "🌶️", group: "배달·야식", tags: ["매운 거", "야식", "술안주", "매운맛"], price: [15000, 22000], note: "기름에 볶은 마라, 맥주가 필요하다.", pairing: "꿔바로우", ex: ["spicy"], kcal: [700, 1100], form: "delivery", photo: "assets/photos/maraxiangguo.webp" },
        { id: "yangnyeom-chicken", name: "양념치킨", emoji: "🍗", group: "배달·야식", tags: ["야식", "든든한", "술안주", "매운 거", "매운맛"], price: [18000, 25000], priceNote: "1마리", note: "매콤달콤한 양념에 윤기 흐르는 치킨, 맥주가 당긴다.", pairing: "치즈볼", ex: ["meat", "noodle", "spicy"], kcal: [900, 1400], form: "delivery", photo: "assets/photos/yangnyeom-chicken.webp" },
        { id: "ganjang-chicken", name: "간장치킨", emoji: "🍗", group: "배달·야식", tags: ["야식", "든든한", "술안주"], price: [18000, 25000], priceNote: "1마리", note: "짭짤달콤한 간장 소스에 바삭한 치킨.", pairing: "감자튀김", ex: ["meat", "noodle"], kcal: [900, 1400], form: "delivery", photo: "assets/photos/ganjang-chicken.webp" },
        { id: "dakbal", name: "닭발", emoji: "🌶️", group: "배달·야식", tags: ["야식", "매운 거", "술안주", "매운맛"], price: [14000, 18000], note: "맵고 쫄깃한 닭발, 한 입 베어 물면 멈추기 어렵다.", pairing: "주먹밥", ex: ["meat", "spicy"], kcal: [600, 900], form: "delivery" , photo: "assets/photos/dakbal.webp" },
        { id: "jjimdak", name: "찜닭", emoji: "🍗", group: "배달·야식", tags: ["든든한", "회식", "야식"], price: [16000, 22000], note: "간장 양념에 닭과 당면, 채소까지 듬뿍.", pairing: "공기밥", ex: ["meat", "noodle"], kcal: [700, 1000], form: "delivery", photo: "assets/photos/jjimdak.webp" },

        /* 혼술·안주 (9) */
        { id: "dubu-kimchi", name: "두부김치", emoji: "🍲", group: "혼술·안주", tags: ["술안주", "가성비", "매운맛", "매운 거"], price: [12000, 15000], note: "두부 위에 김치, 소주 한 잔이면 충분.", pairing: "소주", ex: ["meat", "spicy"], kcal: [400, 650], form: "dine", photo: "assets/photos/dubu-kimchi.webp" },
        { id: "odeng-tang", name: "오뎅탕", emoji: "🍢", group: "혼술·안주", tags: ["술안주", "국물", "가성비", "비 오는 날"], price: [8000, 12000], note: "따뜻한 국물에 어묵 꼬치.", pairing: "사케", ex: ["seafood"], kcal: [200, 400], form: "dine" , photo: "assets/photos/odeng-tang.webp" },
        { id: "golbaengi", name: "골뱅이무침", emoji: "🐚", group: "혼술·안주", tags: ["술안주", "매운 거", "매운맛"], price: [15000, 20000], note: "새콤달콤 매콤, 소면 사리까지.", pairing: "소면", ex: ["seafood", "noodle", "spicy"], kcal: [400, 650], form: "dine" , photo: "assets/photos/golbaengi.webp" },
        { id: "gyeran-mari", name: "계란말이", emoji: "🍳", group: "혼술·안주", tags: ["술안주", "가성비", "담백함"], price: [8000, 10000], note: "술안주인데 밥반찬으로도 완벽.", pairing: "맥주", ex: ["egg"], kcal: [300, 500], form: "home", photo: "assets/photos/gyeran-mari.webp" },
        { id: "meoktae", name: "먹태", emoji: "🐟", group: "혼술·안주", tags: ["술안주", "담백함"], price: [10000, 14000], note: "쫄깃한 먹태에 마요네즈 한 점.", pairing: "하이볼", ex: ["seafood"], kcal: [300, 500], form: "home", photo: "assets/photos/meoktae.webp" },
        { id: "japchae", name: "잡채", emoji: "🍝", group: "혼술·안주", tags: ["술안주", "회식", "담백함"], price: [12000, 16000], note: "당면과 채소, 고기를 볶아낸 잔치 단골 메뉴.", pairing: "맥주", ex: ["meat", "noodle"], kcal: [400, 650], form: "home", photo: "assets/photos/japchae.webp" },
        { id: "haemul-pajeon", name: "해물파전", emoji: "🥞", group: "혼술·안주", tags: ["술안주", "비 오는 날", "가성비"], price: [14000, 18000], note: "바삭한 파전에 해물 가득, 비 오는 날엔 막걸리 한 잔.", pairing: "막걸리", ex: ["seafood", "noodle"], kcal: [500, 800], form: "dine", photo: "assets/photos/haemul-pajeon.webp" },
        { id: "kimchi-jeon", name: "김치전", emoji: "🥞", group: "혼술·안주", tags: ["술안주", "비 오는 날", "매운 거", "매운맛"], price: [10000, 14000], note: "겉바속촉 김치전, 김치의 새콤함이 살아 있다.", pairing: "막걸리", ex: ["noodle", "spicy"], kcal: [450, 700], form: "dine", photo: "assets/photos/kimchi-jeon.webp" },
        { id: "modum-jeon", name: "모둠전", emoji: "🥞", group: "혼술·안주", tags: ["술안주", "비 오는 날", "회식"], price: [14000, 18000], note: "동그랑땡부터 새우전까지, 골라 먹는 재미.", pairing: "동동주", ex: ["seafood", "meat", "noodle"], kcal: [500, 800], form: "dine" , photo: "assets/photos/modum-jeon.webp" },

        /* 가벼운 한 끼 (7) */
        { id: "salad", name: "시저 샐러드", emoji: "🥗", group: "가벼운 한 끼", tags: ["가벼움", "담백함", "혼밥", "다이어트/가벼운"], price: [7000, 10000], note: "오늘은 가볍게, 드레싱은 따로.", pairing: "수프", search: "샐러드", ex: ["meat", "dairy"], kcal: [250, 450], form: "home", photo: "assets/photos/salad.webp" },
        { id: "poke", name: "연어포케", emoji: "🥙", group: "가벼운 한 끼", tags: ["가벼움", "담백함", "혼밥", "다이어트/가벼운"], price: [10000, 13000], note: "연어와 아보카도, 건강한 한 그릇.", pairing: "미소국", search: "포케", ex: ["seafood"], kcal: [450, 650], form: "home", photo: "assets/photos/poke.webp" },
        { id: "sandwich-dinner", name: "멜팅 샌드위치", emoji: "🥪", group: "가벼운 한 끼", tags: ["가벼움", "혼밥", "가성비", "다이어트/가벼운"], price: [6000, 9000], note: "저녁은 간단히, 대신 속은 든든히.", pairing: "토마토 수프", search: "샌드위치", ex: ["noodle", "dairy"], kcal: [500, 750], form: "home" , photo: "assets/photos/sandwich-dinner.webp" },
        { id: "juk", name: "전복죽", emoji: "🥣", group: "가벼운 한 끼", tags: ["가벼움", "해장", "담백함", "다이어트/가벼운"], price: [8000, 11000], note: "속이 아픈 날의 유일한 선택지.", pairing: "깍두기", search: "죽", ex: ["seafood", "egg"], kcal: [300, 500], form: "home", photo: "assets/photos/juk.webp" },
        { id: "udon-dinner", name: "가케우동", emoji: "🍜", group: "가벼운 한 끼", tags: ["가벼움", "담백함", "혼밥", "비 오는 날"], price: [7500, 9500], note: "후루룩 한 그릇, 부담 없는 저녁.", pairing: "유부초밥", search: "우동", ex: ["noodle"], kcal: [400, 600], form: "dine", photo: "assets/photos/udon-dinner.webp" },
        { id: "tofu-salad", name: "두부 샐러드", emoji: "🥗", group: "가벼운 한 끼", tags: ["다이어트/가벼운", "가벼움", "담백함", "혼밥"], price: [8000, 11000], note: "부드러운 두부와 채소, 들깨 드레싱으로 가뿐하게.", pairing: "미소국", ex: [], kcal: [250, 450], form: "home" , photo: "assets/photos/tofu-salad.webp" },
        { id: "chicken-breast-salad", name: "닭가슴살 샐러드", emoji: "🥗", group: "가벼운 한 끼", tags: ["다이어트/가벼운", "가벼움", "담백함", "혼밥"], price: [9000, 12000], note: "촉촉한 닭가슴살과 채소 한 그릇, 다이어트 저녁.", pairing: "토마토주스", ex: ["meat"], kcal: [300, 500], form: "home" , photo: "assets/photos/chicken-breast-salad.webp" },

        /* 이국적 (7) */
        { id: "pho-dinner", name: "소고기 쌀국수", emoji: "🍜", group: "이국적", tags: ["담백함", "해장", "혼밥", "국물", "비 오는 날", "다이어트/가벼운"], price: [9000, 12000], note: "향긋한 국물로 하루를 마무리.", pairing: "반미", search: "쌀국수", ex: ["noodle", "meat"], kcal: [450, 700], form: "dine", photo: "assets/photos/pho-dinner.webp" },
        { id: "taco", name: "비프 타코", emoji: "🌮", group: "이국적", tags: ["술안주", "가성비", "회식"], price: [10000, 14000], note: "손으로 싸 먹는 재미, 살사는 넉넉히.", pairing: "하이네켄", search: "타코", ex: ["meat", "noodle", "dairy"], kcal: [600, 850], form: "dine", photo: "assets/photos/taco.webp" },
        { id: "pasta-dinner", name: "알리오올리오", emoji: "🍝", group: "이국적", tags: ["담백함", "회식"], price: [12000, 16000], note: "마늘과 올리브오일, 페페론치노의 깔끔한 파스타.", pairing: "하우스 와인", search: "파스타", ex: ["noodle"], kcal: [550, 850], form: "dine" , photo: "assets/photos/pasta-dinner.webp" },
        { id: "curry-dinner", name: "버터치킨커리", emoji: "🍛", group: "이국적", tags: ["든든한", "매운 거", "혼밥", "매운맛"], price: [10000, 13000], note: "향신료가 오늘의 피로를 씻어준다.", pairing: "난", search: "커리", ex: ["meat", "dairy", "spicy"], kcal: [700, 1000], form: "dine" , photo: "assets/photos/curry-dinner.webp" },
        { id: "padthai-dinner", name: "새우 팟타이", emoji: "🍝", group: "이국적", tags: ["담백함", "야식", "회식"], price: [10000, 13000], note: "새콤달콤한 면, 늦은 밤에도 부담 없이.", pairing: "스프링롤", search: "팟타이", ex: ["seafood", "egg"], kcal: [600, 850], form: "delivery", photo: "assets/photos/padthai-dinner.webp" },
        { id: "burrito", name: "부리토", emoji: "🌯", group: "이국적", tags: ["든든한", "가성비", "혼밥"], price: [9000, 12000], note: "한 손에 다 들어오는 든든한 한 끼.", pairing: "나초", ex: ["meat", "noodle", "dairy"], kcal: [700, 1000], form: "delivery" , photo: "assets/photos/burrito.webp" },
        { id: "ramen-dinner", name: "돈코츠라멘", emoji: "🍜", group: "이국적", tags: ["든든한", "야식", "혼밥", "국물", "비 오는 날"], price: [9000, 12000], note: "진한 국물이 당기는 밤, 라멘 한 그릇.", pairing: "교자", search: "라멘", ex: ["noodle", "meat", "egg"], kcal: [700, 1000], form: "dine", photo: "assets/photos/ramen-dinner.webp" },

        /* 분식·야식 (9) */
        { id: "chapssal-sundae", name: "찹쌀순대", emoji: "🍢", group: "분식·야식", tags: ["야식", "가성비", "혼밥"], price: [5000, 8000], note: "쫄깃한 찹쌀순대에 소금 간, 야식으로 딱.", pairing: "떡볶이", ex: ["meat"], kcal: [400, 650], form: "home", photo: "assets/photos/chapssal-sundae.webp" },
        { id: "twigim-night", name: "튀김", emoji: "🍤", group: "분식·야식", tags: ["야식", "가성비", "혼밥"], price: [5000, 8000], note: "야끼소바부터 고구마까지, 골라 먹는 튀김 한 봉지.", pairing: "떡볶이", ex: ["seafood", "noodle"], kcal: [450, 700], form: "home", photo: "assets/photos/twigim-night.webp" },
        { id: "cheese-rabokki", name: "치즈라볶이", emoji: "🍜", group: "분식·야식", tags: ["야식", "매운 거", "가성비", "매운맛"], price: [7000, 10000], note: "떡과 라면에 치즈를 듬뿍 얹은 야식.", pairing: "튀김", ex: ["seafood", "dairy", "noodle", "spicy"], kcal: [700, 1000], form: "delivery", photo: "assets/photos/cheese-rabokki.webp" },
        { id: "eomuk-kkochi", name: "어묵 꼬치", emoji: "🍢", group: "분식·야식", tags: ["야식", "가성비", "혼밥", "국물"], price: [3000, 6000], note: "뜨끈한 국물에 어묵 꼬치, 길거리 야식의 기본.", pairing: "떡볶이", ex: ["seafood"], kcal: [150, 350], form: "home", photo: "assets/photos/eomuk-kkochi.webp" },
        { id: "gun-mandu", name: "군만두", emoji: "🥟", group: "분식·야식", tags: ["야식", "가성비", "든든한"], price: [5000, 8000], note: "바삭하게 구운 군만두, 떡볶이 국물에 찍어.", pairing: "떡볶이", ex: ["noodle", "meat"], kcal: [450, 700], form: "home", photo: "assets/photos/gun-mandu.webp" },
        { id: "tteok-kkochi", name: "떡꼬치", emoji: "🍡", group: "분식·야식", tags: ["야식", "가성비", "혼밥"], price: [3000, 5000], note: "달콤매콤한 양념을 발라 구운 떡꼬치.", pairing: "어묵 꼬치", ex: [], kcal: [250, 450], form: "home", photo: "assets/photos/tteok-kkochi.webp" },
        { id: "hotdog", name: "핫도그", emoji: "🌭", group: "분식·야식", tags: ["야식", "가성비", "혼밥"], price: [4000, 6000], note: "케첩과 머스터드를 뿌린 바삭한 핫도그.", pairing: "콜라", ex: ["meat", "noodle"], kcal: [400, 650], form: "home", photo: "assets/photos/hotdog.webp" },
        { id: "cup-tteokbokki", name: "컵떡볶이", emoji: "🥡", group: "분식·야식", tags: ["야식", "매운 거", "가성비", "혼밥", "매운맛"], price: [4000, 6000], note: "컵 하나로 즐기는 매콤한 떡볶이.", pairing: "김밥", ex: ["seafood", "spicy"], kcal: [400, 650], form: "home", photo: "assets/photos/cup-tteokbokki.webp" },
        { id: "dak-kkochi", name: "닭꼬치", emoji: "🍢", group: "분식·야식", tags: ["야식", "가성비", "술안주"], price: [4000, 7000], note: "숯불 향 가득한 닭꼬치, 간장이든 매운 양념이든.", pairing: "맥주", ex: ["meat"], kcal: [150, 350], form: "home", photo: "assets/photos/dak-kkochi.webp" },

        /* 회·초밥 (6) */
        { id: "salmon-sashimi", name: "연어회", emoji: "🍣", group: "회·초밥", tags: ["회식", "술안주", "담백함"], price: [20000, 28000], note: "쫄깃한 연어를 두툼하게 썰어 와사비와 함께.", pairing: "사케", ex: ["seafood"], kcal: [300, 500], form: "dine", photo: "assets/photos/salmon-sashimi.webp" },
        { id: "tuna-sashimi", name: "참치회", emoji: "🍣", group: "회·초밥", tags: ["회식", "든든한", "담백함"], price: [25000, 35000], note: "부드러운 참치 뱃살, 특별한 저녁의 주인공.", pairing: "사케", ex: ["seafood"], kcal: [300, 500], form: "dine", photo: "assets/photos/tuna-sashimi.webp" },
        { id: "modeum-hoe", name: "모둠회", emoji: "🐟", group: "회·초밥", tags: ["회식", "술안주", "담백함"], price: [25000, 35000], note: "광어부터 우럭까지, 골라 먹는 재미가 있는 모둠회.", pairing: "매운탕", ex: ["seafood"], kcal: [300, 500], form: "dine" , photo: "assets/photos/modeum-hoe.webp" },
        { id: "sushi-platter", name: "초밥 모둠", emoji: "🍣", group: "회·초밥", tags: ["회식", "담백함", "든든한", "술안주"], price: [15000, 22000], note: "다양한 초밥을 한 판에, 회식에도 혼자서도 든든.", pairing: "미소국", search: "초밥", ex: ["seafood"], kcal: [600, 900], form: "dine", photo: "assets/photos/sushi-platter.webp" },
        { id: "sasimi", name: "사시미", emoji: "🐟", group: "회·초밥", tags: ["회식", "술안주", "담백함"], price: [20000, 28000], note: "두툼하게 썬 생선회, 간장과 와사비로 담백하게.", pairing: "사케", ex: ["seafood"], kcal: [300, 550], form: "dine", photo: "assets/photos/sasimi.webp" },
        { id: "mun-eo-sukhoe", name: "문어숙회", emoji: "🐙", group: "회·초밥", tags: ["술안주", "담백함", "회식"], price: [15000, 20000], note: "쫄깃한 문어숙회에 초장 한 점, 술안주로 제격.", pairing: "소주", ex: ["seafood"], kcal: [200, 400], form: "dine", photo: "assets/photos/mun-eo-sukhoe.webp" },

        /* 간편 야식 (6) */
        { id: "cup-ramen", name: "컵라면", emoji: "🍜", group: "간편 야식", tags: ["야식", "가성비", "혼밥", "매운 거", "매운맛", "국물"], price: [1500, 3000], note: "뜨거운 물만 부으면 완성, 야식의 최강자.", pairing: "삼각김밥", ex: ["spicy"], kcal: [400, 550], form: "home", photo: "assets/photos/cup-ramen.webp" },
        { id: "convenience-lunchbox", name: "편의점 도시락", emoji: "🍱", group: "간편 야식", tags: ["야식", "가성비", "혼밥", "든든한"], price: [4000, 6000], note: "편의점에서 골라 먹는 든든한 한 끼.", pairing: "컵라면", ex: ["meat", "egg"], kcal: [600, 850], form: "home" , photo: "assets/photos/convenience-lunchbox.webp" },
        { id: "triangle-gimbap", name: "삼각김밥", emoji: "🍙", group: "간편 야식", tags: ["야식", "가성비", "혼밥"], price: [1200, 2500], note: "한입에 쏙, 여러 개 골라 먹는 재미.", pairing: "컵라면", ex: ["seafood"], kcal: [200, 350], form: "home", photo: "assets/photos/triangle-gimbap.webp" },
        { id: "frozen-mandu", name: "냉동만두", emoji: "🥟", group: "간편 야식", tags: ["야식", "가성비", "혼밥", "든든한"], price: [4000, 7000], note: "전자레인지에 쪄도, 프라이팬에 구워도 맛있는 만두.", pairing: "컵라면", ex: ["noodle", "meat"], kcal: [400, 650], form: "home", photo: "assets/photos/frozen-mandu.webp" },
        { id: "takoyaki", name: "타코야끼", emoji: "🐙", group: "간편 야식", tags: ["야식", "가성비", "혼밥"], price: [5000, 8000], note: "반죽에 문어 한 조각, 가쓰오부시가 춤춘다.", pairing: "콜라", ex: ["seafood", "noodle"], kcal: [400, 650], form: "home", photo: "assets/photos/takoyaki.webp" },
        { id: "pyeonuijeom-set", name: "편의점 조합", emoji: "🏪", group: "간편 야식", tags: ["야식", "가성비", "혼밥", "든든한"], price: [4000, 7000], note: "삼각김밥에 컵라면, 우유까지 더한 편의점 꿀조합.", pairing: "바나나우유", ex: ["seafood", "noodle", "dairy"], kcal: [700, 1000], form: "home", photo: "assets/photos/pyeonuijeom-set.webp" }
      ]
    },

    /* ---------------------------------------------------------
       4. 야식·술안주 (38종)
       --------------------------------------------------------- */
    {
      id: "late",
      label: "야식·술안주",
      short: "야식",
      emoji: "🍢",
      resultLabel: "오늘의 야식·안주",
      shareLabel: "야식·안주",
      mapLabel: "내 근처 야식·안주집 바로 열기",
      pairingLabel: "어울리는 사이드",
      pairingTitle: "야식에 곁들일 한 잔",
      placeWord: "야식집",
      description: "치킨·곱창·족발부터 감바스·골뱅이소면·파전까지 38가지 야식·술안주. 술 한잔 곁들이는 밤에 딱 맞게 골라 보세요.",
      filters: [
        { key: "type", label: "종류", kind: "group" },
        { key: "exclude", label: "제외", kind: "exclude", options: [
          { value: "seafood", label: "해산물 빼고" },
          { value: "meat", label: "고기 빼고" },
          { value: "spicy", label: "매운 거 빼고" },
          { value: "noodle", label: "면·밀가루 빼고" },
          { value: "dairy", label: "유제품 빼고" },
          { value: "egg", label: "계란 빼고" }
        ] },
        { key: "mood", label: "상황·기분", kind: "tag", options: ["야식", "술안주", "혼술", "혼밥", "회식", "매운 거", "해장", "든든한", "가성비", "비 오는 날", "다이어트/가벼운"] },
        { key: "style", label: "스타일", kind: "tag", options: ["국물", "튀김", "매운맛", "담백함"] },
        { key: "budget", label: "예산", kind: "budget", single: true, hint: "1인 기준 대략", options: [
          { value: "under10", label: "1만 원 이하", max: 10000 },
          { value: "10to20", label: "1~2만 원", min: 10000, max: 20000 },
          { value: "over20", label: "기분 낼 때", min: 20000 }
        ] }
      ],
      items: [
        /* 치킨·튀김 (7) */
        { id: "late-fried-chicken", name: "후라이드 치킨", emoji: "🍗", group: "치킨·튀김", tags: ["야식", "술안주", "회식", "든든한", "튀김"], price: [18000, 24000], priceNote: "1마리", note: "바삭한 껍질에 소금 간, 첫 잔이 가장 맛있는 순간.", pairing: "치즈볼", ex: ["meat", "noodle"], kcal: [900, 1400], form: "delivery", photo: "assets/photos/late-fried-chicken.webp" },
        { id: "late-sunsal-chicken", name: "순살 치킨", emoji: "🍗", group: "치킨·튀김", tags: ["야식", "술안주", "혼밥", "든든한", "튀김"], price: [19000, 25000], priceNote: "1마리", note: "뼈 발라내는 시간이 아까운 밤엔 순살로.", pairing: "감자튀김", ex: ["meat", "noodle"], kcal: [900, 1400], form: "delivery", photo: "assets/photos/late-sunsal-chicken.webp" },
        { id: "late-banban-chicken", name: "반반 치킨", emoji: "🍗", group: "치킨·튀김", tags: ["야식", "술안주", "회식", "든든한", "튀김"], price: [20000, 27000], priceNote: "1마리", note: "후라이드냐 양념이냐, 고민을 반으로 나누는 방법.", pairing: "치즈볼", ex: ["meat", "noodle"], kcal: [900, 1400], form: "delivery", photo: "assets/photos/late-banban-chicken.webp" },
        { id: "late-cheese-ball", name: "치즈볼", emoji: "🧀", group: "치킨·튀김", tags: ["야식", "술안주", "가성비", "혼밥", "튀김"], price: [3000, 5000], note: "치킨보다 먼저 사라지는 사이드의 배신.", pairing: "치킨무", ex: ["dairy", "noodle"], kcal: [300, 500], form: "delivery", photo: "assets/photos/late-cheese-ball.webp" },
        { id: "late-fries", name: "감자튀김", emoji: "🍟", group: "치킨·튀김", tags: ["야식", "가성비", "혼밥", "튀김"], price: [4000, 7000], note: "케첩이냐 마요냐, 그 갈림길에서 밤이 시작된다.", pairing: "콜라", ex: [], kcal: [300, 500], form: "delivery", photo: "assets/photos/late-fries.webp" },
        { id: "late-modum-twigim", name: "모둠튀김", emoji: "🍤", group: "치킨·튀김", tags: ["야식", "가성비", "혼밥", "튀김"], price: [6000, 9000], note: "오징어·고구마·김말이를 한 봉지에, 골라 먹는 재미.", pairing: "떡볶이", ex: ["seafood", "noodle"], kcal: [450, 700], form: "delivery", photo: "assets/photos/late-modum-twigim.webp" },
        { id: "late-chicken-tender", name: "치킨텐더", emoji: "🍗", group: "치킨·튀김", tags: ["야식", "술안주", "혼밥", "가성비", "튀김"], price: [9000, 13000], note: "한 조각씩 집어 먹기 좋은 크기, 소스는 두 종류로.", pairing: "감자튀김", ex: ["meat", "noodle"], kcal: [600, 900], form: "delivery" , photo: "assets/photos/late-chicken-tender.webp" },

        /* 고기·구이 (8) */
        { id: "late-gopchang-gui", name: "곱창구이", emoji: "🍲", group: "고기·구이", tags: ["술안주", "야식", "회식", "든든한", "매운맛"], price: [15000, 20000], priceNote: "1인분", note: "고소한 기름에 소주 한 잔, 마무리는 볶음밥.", pairing: "볶음밥", ex: ["meat", "spicy"], kcal: [700, 1100], form: "dine", photo: "assets/photos/late-gopchang-gui.webp" },
        { id: "late-makchang-gui", name: "막창구이", emoji: "🍖", group: "고기·구이", tags: ["술안주", "야식", "회식", "든든한"], price: [14000, 19000], priceNote: "1인분", note: "쫄깃한 막창은 초장에 찍어 한 점, 또 한 점.", pairing: "된장찌개", ex: ["meat"], kcal: [700, 1100], form: "dine" , photo: "assets/photos/late-makchang-gui.webp" },
        { id: "late-bonefree-dakbal", name: "무뼈닭발", emoji: "🌶️", group: "고기·구이", tags: ["야식", "술안주", "매운 거", "매운맛"], price: [14000, 18000], note: "뼈 없다고 방심하면 매운맛에 눈물 난다.", pairing: "주먹밥", ex: ["meat", "spicy"], kcal: [600, 900], form: "delivery", photo: "assets/photos/late-bonefree-dakbal.webp" },
        { id: "late-odolppyeo", name: "오돌뼈", emoji: "🍢", group: "고기·구이", tags: ["술안주", "야식", "매운 거", "매운맛", "혼밥"], price: [13000, 17000], note: "씹는 맛이 끝없는 오돌뼈, 맥주가 자동으로 따라온다.", pairing: "주먹밥", ex: ["meat", "spicy"], kcal: [500, 800], form: "delivery", photo: "assets/photos/late-odolppyeo.webp" },
        { id: "late-jokbal", name: "불족발", emoji: "🍖", group: "고기·구이", tags: ["야식", "술안주", "회식", "매운 거", "매운맛"], price: [20000, 27000], priceNote: "앞발", note: "쫀득한 껍질에 매콤한 양념, 막국수 사리는 필수.", pairing: "막국수", ex: ["meat", "spicy"], kcal: [800, 1200], form: "delivery", photo: "assets/photos/late-jokbal.webp" },
        { id: "late-yukhoe", name: "육회", emoji: "🥩", group: "고기·구이", tags: ["술안주", "회식", "담백함", "다이어트/가벼운"], price: [18000, 25000], note: "노른자 터뜨려 비벼 먹는 신선한 육회 한 접시.", pairing: "배", ex: ["meat", "egg"], kcal: [300, 500], form: "dine", photo: "assets/photos/late-yukhoe.webp" },
        { id: "late-suyuk", name: "수육", emoji: "🥩", group: "고기·구이", tags: ["술안주", "든든한", "담백함", "회식"], price: [16000, 22000], priceNote: "1인분", note: "보쌈과 달리 뼈째 삶아낸 진한 고기, 새우젓 한 점.", pairing: "김치", ex: ["meat"], kcal: [600, 900], form: "dine" , photo: "assets/photos/late-suyuk.webp" },
        { id: "late-pyeonyuk", name: "편육", emoji: "🥓", group: "고기·구이", tags: ["술안주", "담백함", "가성비", "혼밥"], price: [14000, 18000], note: "얇게 썬 편육에 겨자 소스, 소주 안주로 깔끔.", pairing: "젓갈", ex: ["meat"], kcal: [400, 650], form: "dine", photo: "assets/photos/late-pyeonyuk.webp" },

        /* 해물·안주 (11) */
        { id: "late-gambas", name: "감바스 알 아히요", emoji: "🍤", group: "해물·안주", tags: ["술안주", "회식", "담백함", "야식"], price: [15000, 20000], note: "올리브오일과 마늘에 새우가 잠긴, 빵 찍어 먹는 밤.", pairing: "바게트", ex: ["seafood"], kcal: [500, 800], form: "dine", photo: "assets/photos/late-gambas.webp" },
        { id: "late-golbaengi-somyeon", name: "골뱅이소면", emoji: "🐚", group: "해물·안주", tags: ["술안주", "매운 거", "매운맛", "혼밥"], price: [13000, 18000], note: "새콤달콤 매콤한 무침에 소면 사리까지, 국룰 조합.", pairing: "막걸리", ex: ["seafood", "noodle", "spicy"], kcal: [400, 650], form: "dine" , photo: "assets/photos/late-golbaengi-somyeon.webp" },
        { id: "late-eomuk-tang", name: "어묵탕", emoji: "🍢", group: "해물·안주", tags: ["술안주", "국물", "비 오는 날", "가성비"], price: [9000, 13000], note: "무와 다시마 국물에 어묵 꼬치, 국물이 먼저 없어진다.", pairing: "막걸리", ex: ["seafood"], kcal: [200, 400], form: "dine", photo: "assets/photos/late-eomuk-tang.webp" },
        { id: "late-jwipo-gui", name: "쥐포구이", emoji: "🐟", group: "해물·안주", tags: ["술안주", "혼술", "가성비", "혼밥", "담백함"], price: [8000, 12000], note: "불 위에 살짝 구운 쥐포, 마요네즈 한 점이면 충분.", pairing: "하이볼", ex: ["seafood"], kcal: [200, 400], form: "home", photo: "assets/photos/late-jwipo-gui.webp" },
        { id: "late-jinmichae", name: "진미채볶음", emoji: "🌶️", group: "해물·안주", tags: ["술안주", "가성비", "매운 거", "매운맛"], price: [8000, 11000], note: "고추장에 버무린 진미채, 젓가락이 멈추지 않는다.", pairing: "소주", ex: ["seafood", "spicy"], kcal: [300, 500], form: "home", photo: "assets/photos/late-jinmichae.webp" },
        { id: "late-nogari", name: "노가리", emoji: "🐟", group: "해물·안주", tags: ["술안주", "혼술", "담백함", "가성비", "혼밥"], price: [9000, 13000], note: "딱딱할수록 맛있는 노가리, 툭툭 부숴 먹는 재미.", pairing: "하이볼", ex: ["seafood"], kcal: [250, 450], form: "home", photo: "assets/photos/late-nogari.webp" },
        { id: "late-jogae-gui", name: "조개구이", emoji: "🐚", group: "해물·안주", tags: ["술안주", "회식", "든든한", "비 오는 날"], price: [18000, 26000], priceNote: "1인분", note: "불판 위에서 입을 벌리는 조개, 국물이 진짜다.", pairing: "라면 사리", ex: ["seafood"], kcal: [500, 800], form: "dine", photo: "assets/photos/late-jogae-gui.webp" },
        { id: "late-saewoo-gui", name: "새우구이", emoji: "🦐", group: "해물·안주", tags: ["술안주", "담백함", "회식", "다이어트/가벼운"], price: [15000, 20000], note: "소금만 뿌려 구운 새우, 껍질째 씹어도 고소.", pairing: "사케", ex: ["seafood"], kcal: [200, 400], form: "dine" , photo: "assets/photos/late-saewoo-gui.webp" },
        { id: "late-mareun-anju", name: "마른안주 모둠", emoji: "🥜", group: "해물·안주", tags: ["술안주", "혼술", "가성비", "혼밥", "담백함"], price: [12000, 16000], note: "쥐포·오징어·땅콩을 한 접시에, 술이 길어지는 조합.", pairing: "하이볼", ex: ["seafood"], kcal: [400, 650], form: "home", photo: "assets/photos/late-mareun-anju.webp" },
        { id: "late-pajeon", name: "파전", emoji: "🥞", group: "해물·안주", tags: ["술안주", "비 오는 날", "가성비", "담백함"], price: [10000, 14000], note: "비 오는 밤엔 파전에 막걸리, 이 조합은 반박 불가.", pairing: "막걸리", ex: ["noodle"], kcal: [450, 700], form: "dine", photo: "assets/photos/late-pajeon.webp" },
        { id: "late-gyeran-jjim", name: "계란찜", emoji: "🍳", group: "해물·안주", tags: ["술안주", "혼술", "국물", "담백함", "가성비"], price: [7000, 9000], note: "뚝배기 부풀어 오른 계란찜, 술자리 사이 따뜻한 쉼표.", pairing: "공깃밥", ex: ["egg"], kcal: [200, 400], form: "home", photo: "assets/photos/late-gyeran-jjim.webp" },

        /* 국물·탕 (6) */
        { id: "late-hwangtae-guk", name: "황태해장국", emoji: "🍲", group: "국물·탕", tags: ["해장", "국물", "든든한", "비 오는 날"], price: [10000, 13000], note: "시원한 황태 국물에 콩나물, 다음 날 아침까지 생각나는 맛.", pairing: "공깃밥", ex: ["seafood"], kcal: [300, 500], form: "dine", photo: "assets/photos/late-hwangtae-guk.webp" },
        { id: "late-bugeotguk", name: "북엇국", emoji: "🍲", group: "국물·탕", tags: ["해장", "국물", "담백함", "혼밥"], price: [9000, 12000], note: "맑고 담백한 북엇국, 늦은 밤 속을 달래는 한 그릇.", pairing: "계란말이", ex: ["seafood"], kcal: [300, 500], form: "dine", photo: "assets/photos/late-bugeotguk.webp" },
        { id: "late-altang", name: "알탕", emoji: "🥘", group: "국물·탕", tags: ["해장", "국물", "매운 거", "매운맛", "든든한"], price: [12000, 16000], note: "알이 톡톡 터지는 얼큰한 탕, 라면 사리 넣으면 완벽.", pairing: "라면 사리", ex: ["seafood", "spicy"], kcal: [400, 650], form: "dine", photo: "assets/photos/late-altang.webp" },
        { id: "late-chueotang", name: "추어탕", emoji: "🍲", group: "국물·탕", tags: ["해장", "국물", "든든한", "비 오는 날"], price: [10000, 14000], note: "구수한 미꾸라지 국물, 들깨가루 듬뿍 넣어 한 그릇.", pairing: "깍두기", ex: ["seafood"], kcal: [400, 650], form: "dine", photo: "assets/photos/late-chueotang.webp" },
        { id: "late-kongnamul-guk", name: "콩나물해장국", emoji: "🍲", group: "국물·탕", tags: ["해장", "국물", "가성비", "혼밥", "비 오는 날"], price: [8000, 10000], note: "얼큰한 콩나물 국물에 밥 말아 후루룩, 해장의 기본.", pairing: "계란후라이", ex: [], kcal: [300, 500], form: "dine", photo: "assets/photos/late-kongnamul-guk.webp" },
        { id: "late-gul-guk", name: "굴해장국", emoji: "🦪", group: "국물·탕", tags: ["해장", "국물", "든든한", "비 오는 날"], price: [10000, 13000], note: "겨울 밤엔 굴 넣은 뚝배기 하나, 국물까지 다 마신다.", pairing: "공깃밥", ex: ["seafood"], kcal: [350, 550], form: "dine" , photo: "assets/photos/late-gul-guk.webp" },

        /* 분식·라면 (6) */
        { id: "late-ramyeon", name: "라면", emoji: "🍜", group: "분식·라면", tags: ["야식", "가성비", "혼밥", "매운 거", "국물", "매운맛"], price: [4000, 6000], note: "물 550ml에 4분 30초, 밤 열두 시의 국룰.", pairing: "삶은 계란", ex: ["spicy"], kcal: [500, 700], form: "home", photo: "assets/photos/late-ramyeon.webp" },
        { id: "late-cheese-ramyeon", name: "치즈라면", emoji: "🍜", group: "분식·라면", tags: ["야식", "가성비", "혼밥", "국물", "든든한"], price: [5000, 7000], note: "라면 위에 치즈 한 장, 매운맛이 부드러워진다.", pairing: "김치", ex: ["dairy"], kcal: [550, 750], form: "home", photo: "assets/photos/late-cheese-ramyeon.webp" },
        { id: "late-rose-tteokbokki", name: "로제떡볶이", emoji: "🌶️", group: "분식·라면", tags: ["야식", "매운 거", "매운맛", "회식"], price: [9000, 13000], note: "크림과 고추장 사이, 요즘 야식의 최전선.", pairing: "감자튀김", ex: ["dairy", "spicy"], kcal: [700, 1000], form: "delivery" , photo: "assets/photos/late-rose-tteokbokki.webp" },
        { id: "late-mulmandu", name: "물만두", emoji: "🥟", group: "분식·라면", tags: ["야식", "가성비", "혼밥", "담백함"], price: [5000, 8000], note: "탱글한 만두를 국물에 동동, 부담 없는 야식.", pairing: "김치", ex: ["noodle", "meat"], kcal: [400, 650], form: "home", photo: "assets/photos/late-mulmandu.webp" },
        { id: "late-sundae-bokkeum", name: "순대볶음", emoji: "🍢", group: "분식·라면", tags: ["야식", "술안주", "매운 거", "매운맛", "든든한"], price: [11000, 15000], note: "순대와 채소를 매콤하게 볶아, 사리까지 볶아 먹는 밤.", pairing: "공깃밥", ex: ["meat", "spicy"], kcal: [600, 900], form: "delivery" , photo: "assets/photos/late-sundae-bokkeum.webp" },
        { id: "late-yaki-udon", name: "야끼우동", emoji: "🍜", group: "분식·라면", tags: ["야식", "가성비", "혼밥", "담백함"], price: [8000, 11000], note: "진한 소스에 볶아낸 우동, 가쓰오부시가 춤춘다.", pairing: "군만두", ex: ["noodle"], kcal: [500, 750], form: "home", photo: "assets/photos/late-yaki-udon.webp" }
      ]
    }
  ]
};
