/* =========================================================
   오늘 뭐 먹지 — 카페·디저트·간식 뽑기 데이터 (CAFE_DATA)
   ---------------------------------------------------------
   · 음료는 기존 MENU_DATA의 음료·카페 64종을 그대로 씁니다.
   · 이 파일에는 디저트·간식 55종과 상황 5종·카페인 3종·예산 3종만 둡니다.
   · 음료와 간식은 기존 음료의 pairing(어울리는 디저트)과
     pairGroups(어울리는 음료 묶음)로 연결합니다. 사진은 없습니다.
   · 가격은 2026년 서울·수도권 카페·베이커리·편의점 기준의 대략 범위이고,
     kcal·sugarG 도 대략 추정값이라 참고용입니다.
   ========================================================= */
window.CAFE_DATA = {
  version: "2026.12.20",
  updated: "2026-12-20",

  /* 상황 5종: 음료·간식 후보를 고르는 기준 */
  situations: [
    { id: "sugar", label: "오후 당충전", emoji: "🍬", tip: "커피가 당기는 오후엔 달달한 디저트 한 조각으로 기분을 올리세요." },
    { id: "study", label: "야근·공부 간식", emoji: "💻", tip: "집중이 필요한 시간엔 카페인과 씹을 거리 있는 간식을 함께 챙기면 좋아요." },
    { id: "brunch", label: "브런치·빵", emoji: "🥐", tip: "빵집·베이커리 메뉴와 커피·라떼·주스를 넉넉하게 즐기는 조합입니다." },
    { id: "cold", label: "시원한 음료", emoji: "🧊", tip: "아이스로 즐길 수 있는 음료만 모았습니다. 빵·쿠키는 같은 방식으로 골라요." },
    { id: "warm", label: "따뜻한 음료", emoji: "☕", tip: "뜨겁게 즐길 수 있는 음료만 모았습니다. 차·라떼에 어울리는 간식이 함께 나와요." }
  ],

  /* 카페인 여부 3종 */
  caffeines: [
    { id: "all", label: "전체" },
    { id: "caffeine", label: "카페인" },
    { id: "decaf", label: "디카페인·논카페인" }
  ],

  /* 예산 3종 (음료 + 간식 합계 기준, 가격 범위 중간값) */
  budgets: [
    { id: "under5", label: "5천 원 이하", max: 5000 },
    { id: "under10", label: "1만 원 이하", max: 10000 },
    { id: "all", label: "전체", max: null }
  ],

  /* 디저트·간식 55종
     id, name, emoji, group, price[원], kcal[1인분], sugarG(대략 당류 g),
     tags(맛·성격), pairGroups(어울리는 음료 group), situations(상황 id) */
  snacks: [
    /* 빵·베이커리 (12) */
    { id: "croissant", name: "크루아상", emoji: "🥐", group: "빵·베이커리", price: [1500, 3000], kcal: [270, 380], sugarG: 7, tags: ["고소함"], pairGroups: ["커피", "디카페인"], situations: ["brunch", "study"], note: "겉바속촉 결이 살아 있는 기본 빵." },
    { id: "almond-croissant", name: "아몬드 크루아상", emoji: "🥐", group: "빵·베이커리", price: [2000, 3500], kcal: [320, 450], sugarG: 9, tags: ["고소함", "달달함"], pairGroups: ["커피", "디카페인"], situations: ["brunch", "study"], note: "아몬드 크림과 슬라이스 아몬드가 올라간 든든한 빵." },
    { id: "scone", name: "스콘", emoji: "🧆", group: "빵·베이커리", price: [2000, 3500], kcal: [280, 400], sugarG: 12, tags: ["고소함", "달달함"], pairGroups: ["커피", "디카페인", "티·에이드"], situations: ["brunch", "study"], note: "겉은 바삭, 속은 버터 향이 퍼지는 영국식 빵." },
    { id: "butter-scone", name: "버터 스콘", emoji: "🧈", group: "빵·베이커리", price: [2200, 3800], kcal: [300, 420], sugarG: 11, tags: ["고소함"], pairGroups: ["커피", "디카페인", "티·에이드"], situations: ["brunch"], note: "버터 풍미가 진해 라떼·밀크티와 잘 맞아요." },
    { id: "plain-scone", name: "플레인 스콘", emoji: "🥯", group: "빵·베이커리", price: [2000, 3500], kcal: [250, 350], sugarG: 7, tags: ["고소함", "깔끔함"], pairGroups: ["커피", "디카페인", "티·에이드", "스무디·주스"], situations: ["brunch"], note: "단맛을 줄여 주스·스무디와도 부담 없는 스콘." },
    { id: "bagel", name: "베이글", emoji: "🥯", group: "빵·베이커리", price: [1800, 3500], kcal: [250, 330], sugarG: 5, tags: ["고소함", "든든한"], pairGroups: ["커피", "디카페인", "스무디·주스"], situations: ["brunch", "study"], note: "쫄깃한 식감으로 아침·야근 간식에 든든해요." },
    { id: "toast", name: "토스트", emoji: "🍞", group: "빵·베이커리", price: [2000, 4000], kcal: [300, 450], sugarG: 8, tags: ["고소함", "든든한"], pairGroups: ["커피", "디카페인", "스무디·주스"], situations: ["brunch", "study"], note: "노릇하게 구운 식빵으로 간단히 배를 채워요." },
    { id: "honey-toast", name: "꿀 토스트", emoji: "🍯", group: "빵·베이커리", price: [2500, 4500], kcal: [330, 480], sugarG: 16, tags: ["달달함", "고소함"], pairGroups: ["티·에이드", "커피", "디카페인", "논커피·라떼"], situations: ["brunch", "sugar"], note: "따뜻한 토스트에 꿀 한 줄, 달콤함이 확 올라와요." },
    { id: "sandwich", name: "샌드위치", emoji: "🥪", group: "빵·베이커리", price: [3500, 6000], kcal: [350, 550], sugarG: 6, tags: ["든든한", "깔끔함"], pairGroups: ["커피", "디카페인", "스무디·주스", "티·에이드"], situations: ["brunch", "study"], note: "채소·달걀·햄이 들어간 한 끼용 샌드위치." },
    { id: "banana-bread", name: "바나나 브레드", emoji: "🍌", group: "빵·베이커리", price: [2200, 3800], kcal: [280, 400], sugarG: 18, tags: ["달달함", "고소함"], pairGroups: ["커피", "디카페인", "논커피·라떼"], situations: ["brunch", "sugar", "study"], note: "잘 익은 바나나의 달콤함이 가득한 파운드." },
    { id: "walnut-pound", name: "호두 파운드", emoji: "🌰", group: "빵·베이커리", price: [2500, 4000], kcal: [300, 420], sugarG: 17, tags: ["고소함", "달달함"], pairGroups: ["커피", "디카페인", "티·에이드"], situations: ["brunch", "sugar"], note: "호두 씹는 맛과 버터 향이 차·커피와 잘 맞아요." },
    { id: "madeleine", name: "마들렌", emoji: "🥮", group: "빵·베이커리", price: [1200, 2500], kcal: [150, 220], sugarG: 12, tags: ["달달함", "고소함"], pairGroups: ["커피", "디카페인", "티·에이드"], situations: ["brunch", "sugar", "study"], note: "한두 개 집어 먹기 좋은 작은 구움 과자." },

    /* 케이크·페이스트리 (10) */
    { id: "cheesecake", name: "치즈케이크", emoji: "🍰", group: "케이크·페이스트리", price: [4000, 6500], kcal: [350, 500], sugarG: 22, tags: ["달달함", "고소함"], pairGroups: ["커피", "디카페인", "티·에이드"], situations: ["sugar", "brunch"], note: "크리미한 치즈 풍미, 커피와 단골 조합." },
    { id: "tiramisu", name: "티라미수", emoji: "🍮", group: "케이크·페이스트리", price: [4000, 6500], kcal: [320, 480], sugarG: 24, tags: ["달달함", "고소함"], pairGroups: ["커피", "디카페인"], situations: ["sugar", "brunch"], note: "커피 시럽과 마스카포네 크림이 층층이 쌓인 디저트." },
    { id: "strawberry-cake", name: "딸기 케이크", emoji: "🍓", group: "케이크·페이스트리", price: [4500, 7000], kcal: [300, 450], sugarG: 28, tags: ["달달함", "상큼함"], pairGroups: ["커피", "디카페인", "티·에이드", "스무디·주스"], situations: ["sugar", "brunch"], note: "생크림과 딸기의 새콤달콤한 케이크." },
    { id: "tart", name: "타르트", emoji: "🥧", group: "케이크·페이스트리", price: [2500, 4500], kcal: [250, 380], sugarG: 16, tags: ["달달함", "고소함"], pairGroups: ["커피", "디카페인", "티·에이드"], situations: ["sugar", "brunch"], note: "바삭한 타르트지에 달콤한 필링이 가득." },
    { id: "lemon-tart", name: "레몬 타르트", emoji: "🍋", group: "케이크·페이스트리", price: [2800, 4800], kcal: [260, 380], sugarG: 18, tags: ["달달함", "상큼함"], pairGroups: ["커피", "디카페인", "티·에이드"], situations: ["sugar", "brunch"], note: "상큼한 레몬 커드가 입안을 산뜻하게 해요." },
    { id: "brownie", name: "브라우니", emoji: "🍫", group: "케이크·페이스트리", price: [2500, 4500], kcal: [300, 450], sugarG: 25, tags: ["달달함", "고소함"], pairGroups: ["커피", "디카페인", "논커피·라떼"], situations: ["sugar", "study"], note: "진한 초콜릿에 아메리카노 한 잔이면 충분한 당충전." },
    { id: "croffle", name: "크로플", emoji: "🧇", group: "케이크·페이스트리", price: [3000, 5000], kcal: [350, 500], sugarG: 20, tags: ["달달함", "고소함"], pairGroups: ["커피", "디카페인", "티·에이드"], situations: ["sugar", "brunch"], note: "크루아상 반죽을 와플틀에 구워 바삭하게." },
    { id: "mango-pudding", name: "망고 푸딩", emoji: "🥭", group: "케이크·페이스트리", price: [2000, 3500], kcal: [120, 200], sugarG: 16, tags: ["달달함", "상큼함"], pairGroups: ["티·에이드", "스무디·주스"], situations: ["sugar"], note: "부드럽게 넘어가는 달콤한 망고 푸딩." },
    { id: "green-grape-jelly", name: "청포도 젤리", emoji: "🍇", group: "케이크·페이스트리", price: [1500, 3000], kcal: [80, 140], sugarG: 14, tags: ["달달함", "상큼함"], pairGroups: ["티·에이드", "스무디·주스"], situations: ["sugar", "study"], note: "톡톡 씹히는 청포도 젤리로 가볍게 단맛 충전." },
    { id: "icecream", name: "아이스크림", emoji: "🍨", group: "케이크·페이스트리", price: [2000, 3500], kcal: [180, 300], sugarG: 22, tags: ["달달함", "상큼함"], pairGroups: ["커피", "디카페인", "스무디·주스", "논커피·라떼"], situations: ["sugar"], note: "차갑고 달콤한 한 컵, 아포가토처럼 즐겨도 좋아요." },

    /* 쿠키·구움과자 (12) */
    { id: "cookie", name: "쿠키", emoji: "🍪", group: "쿠키·구움과자", price: [1000, 2500], kcal: [120, 200], sugarG: 10, tags: ["달달함", "고소함"], pairGroups: ["커피", "디카페인", "논커피·라떼", "티·에이드"], situations: ["sugar", "study"], note: "무난하게 하나 곁들이기 좋은 기본 쿠키." },
    { id: "butter-cookie", name: "버터 쿠키", emoji: "🍪", group: "쿠키·구움과자", price: [1200, 2500], kcal: [130, 210], sugarG: 11, tags: ["달달함", "고소함"], pairGroups: ["커피", "디카페인", "티·에이드"], situations: ["sugar", "study"], note: "고소한 버터 향이 차·커피와 잘 어울려요." },
    { id: "almond-cookie", name: "아몬드 쿠키", emoji: "🥜", group: "쿠키·구움과자", price: [1500, 2800], kcal: [140, 220], sugarG: 9, tags: ["고소함", "달달함"], pairGroups: ["커피", "디카페인", "티·에이드"], situations: ["sugar", "study"], note: "아몬드 슬라이스가 박혀 씹는 맛이 좋아요." },
    { id: "salted-caramel-cookie", name: "솔티드 카라멜 쿠키", emoji: "🍮", group: "쿠키·구움과자", price: [1800, 3000], kcal: [160, 240], sugarG: 14, tags: ["달달함", "고소함"], pairGroups: ["커피", "디카페인", "논커피·라떼"], situations: ["sugar", "study"], note: "짭조름한 소금과 달콤한 카라멜의 밸런스." },
    { id: "oat-cookie", name: "오트 쿠키", emoji: "🌾", group: "쿠키·구움과자", price: [1200, 2500], kcal: [120, 200], sugarG: 8, tags: ["고소함", "든든한"], pairGroups: ["커피", "디카페인", "티·에이드", "논커피·라떼"], situations: ["study", "sugar"], note: "귀리로 만든 담백하고 든든한 쿠키." },
    { id: "lemon-cookie", name: "레몬 쿠키", emoji: "🍋", group: "쿠키·구움과자", price: [1200, 2500], kcal: [120, 200], sugarG: 10, tags: ["상큼함", "달달함"], pairGroups: ["커피", "디카페인", "티·에이드"], situations: ["sugar", "study"], note: "레몬 향이 상큼하게 퍼지는 쿠키." },
    { id: "ginger-cookie", name: "생강 쿠키", emoji: "🫚", group: "쿠키·구움과자", price: [1200, 2500], kcal: [120, 200], sugarG: 11, tags: ["달달함", "고소함"], pairGroups: ["티·에이드", "커피", "디카페인"], situations: ["sugar", "study"], note: "따뜻한 생강 향이 차와 잘 맞는 쿠키." },
    { id: "coconut-cookie", name: "코코넛 쿠키", emoji: "🥥", group: "쿠키·구움과자", price: [1500, 2800], kcal: [140, 220], sugarG: 12, tags: ["달달함", "고소함"], pairGroups: ["커피", "디카페인", "스무디·주스", "티·에이드"], situations: ["sugar", "study"], note: "코코넛 고소함이 진하게 퍼지는 쿠키." },
    { id: "macaron", name: "마카롱", emoji: "🍬", group: "쿠키·구움과자", price: [2000, 3500], kcal: [140, 220], sugarG: 18, tags: ["달달함", "고소함"], pairGroups: ["커피", "디카페인", "티·에이드"], situations: ["sugar"], note: "작지만 확실한 달콤함, 사진 찍기 좋은 디저트." },
    { id: "biscotti", name: "비스코티", emoji: "🥖", group: "쿠키·구움과자", price: [1200, 2500], kcal: [110, 180], sugarG: 8, tags: ["고소함", "달달함"], pairGroups: ["커피", "디카페인"], situations: ["sugar", "study"], note: "커피에 적셔 먹기 좋은 단단한 구움 과자." },
    { id: "granola-bar", name: "그래놀라바", emoji: "🌾", group: "쿠키·구움과자", price: [1500, 2800], kcal: [180, 260], sugarG: 13, tags: ["고소함", "든든한"], pairGroups: ["커피", "디카페인", "스무디·주스", "논커피·라떼"], situations: ["study", "brunch"], note: "한 봉 챙겨 두면 든든한 간식이 돼요." },
    { id: "mint-chocolate", name: "민트 초콜릿", emoji: "🌱", group: "쿠키·구움과자", price: [1500, 3000], kcal: [200, 300], sugarG: 24, tags: ["달달함", "깔끔함"], pairGroups: ["커피", "디카페인", "논커피·라떼"], situations: ["sugar", "study"], note: "시원한 민트 향이 퍼지는 초콜릿." },

    /* 전통 간식 (9) */
    { id: "yakgwa", name: "약과", emoji: "🍯", group: "전통 간식", price: [1000, 2000], kcal: [140, 220], sugarG: 14, tags: ["달달함", "고소함"], pairGroups: ["커피", "디카페인", "티·에이드", "논커피·라떼"], situations: ["sugar", "study"], note: "조청의 달콤함과 식혜·차가 잘 어울려요." },
    { id: "yanggaeng", name: "양갱", emoji: "🟤", group: "전통 간식", price: [1000, 2200], kcal: [120, 200], sugarG: 20, tags: ["달달함", "고소함"], pairGroups: ["티·에이드", "커피", "디카페인"], situations: ["sugar"], note: "팥의 단맛이 차와 만나면 딱 좋아요." },
    { id: "injeolmi", name: "인절미", emoji: "🍡", group: "전통 간식", price: [1500, 2800], kcal: [180, 260], sugarG: 10, tags: ["고소함", "달달함"], pairGroups: ["논커피·라떼", "티·에이드", "커피"], situations: ["sugar", "study"], note: "콩고물의 고소함이 라떼·차와 잘 어울려요." },
    { id: "chaltteok", name: "찰떡", emoji: "🍡", group: "전통 간식", price: [1500, 2800], kcal: [180, 260], sugarG: 12, tags: ["고소함", "달달함"], pairGroups: ["논커피·라떼", "티·에이드", "커피"], situations: ["sugar"], note: "쫀득쫀득한 찹쌀떡 한 입으로 든든하게." },
    { id: "gotgam", name: "곶감", emoji: "🟠", group: "전통 간식", price: [1200, 2200], kcal: [90, 150], sugarG: 18, tags: ["달달함", "깔끔함"], pairGroups: ["티·에이드", "커피", "디카페인"], situations: ["sugar"], note: "꾸덕한 단맛이 차와 잘 어울리는 말린 감." },
    { id: "ssal-gwaja", name: "쌀과자", emoji: "🍘", group: "전통 간식", price: [1000, 2000], kcal: [110, 180], sugarG: 4, tags: ["깔끔함", "고소함"], pairGroups: ["티·에이드", "커피", "디카페인", "논커피·라떼"], situations: ["study", "sugar"], note: "단맛이 적어 차·커피와 부담 없이 즐겨요." },
    { id: "hotteok", name: "호떡", emoji: "🥟", group: "전통 간식", price: [1500, 2800], kcal: [220, 320], sugarG: 20, tags: ["달달함", "고소함"], pairGroups: ["논커피·라떼", "티·에이드", "커피"], situations: ["sugar", "study"], note: "달콤한 흑당 소가 든 겨울 간식." },
    { id: "corn-cheese", name: "콘치즈", emoji: "🌽", group: "전통 간식", price: [2500, 4000], kcal: [250, 350], sugarG: 8, tags: ["고소함", "든든한"], pairGroups: ["논커피·라떼", "커피", "디카페인"], situations: ["study", "sugar"], note: "고소한 옥수수와 치즈로 짭짤하게 즐겨요." },
    { id: "bungeoppang", name: "붕어빵", emoji: "🐟", group: "전통 간식", price: [1000, 2200], kcal: [180, 260], sugarG: 14, tags: ["달달함", "고소함"], pairGroups: ["커피", "티·에이드", "디카페인", "논커피·라떼"], situations: ["sugar", "study"], note: "팥·슈크림 가득한 길거리 간식." },

    /* 편의점·간편 간식 (7) */
    { id: "almonds", name: "아몬드 한 줌", emoji: "🥜", group: "편의점·간편 간식", price: [1000, 2000], kcal: [130, 200], sugarG: 3, tags: ["고소함", "든든한"], pairGroups: ["커피", "디카페인", "논커피·라떼", "티·에이드"], situations: ["study"], note: "고소하고 씹는 맛이 있어 커피와 잘 맞아요." },
    { id: "nuts", name: "견과류", emoji: "🌰", group: "편의점·간편 간식", price: [1500, 2800], kcal: [140, 220], sugarG: 4, tags: ["고소함", "든든한"], pairGroups: ["커피", "디카페인", "티·에이드", "논커피·라떼"], situations: ["study"], note: "한 봉지로 든든하게 챙기는 믹스넛." },
    { id: "yogurt", name: "요거트", emoji: "🥛", group: "편의점·간편 간식", price: [1500, 3000], kcal: [100, 180], sugarG: 10, tags: ["상큼함", "깔끔함"], pairGroups: ["스무디·주스", "커피", "디카페인", "티·에이드"], situations: ["brunch", "study"], note: "상큼하고 가볍게 먹기 좋은 요거트." },
    { id: "granola", name: "그래놀라", emoji: "🥣", group: "편의점·간편 간식", price: [2000, 3500], kcal: [200, 300], sugarG: 14, tags: ["고소함", "든든한"], pairGroups: ["스무디·주스", "커피", "디카페인", "논커피·라떼"], situations: ["brunch", "study"], note: "우유·요거트에 얹거나 그대로 먹는 그래놀라." },
    { id: "donut", name: "도넛", emoji: "🍩", group: "편의점·간편 간식", price: [1500, 3000], kcal: [250, 380], sugarG: 18, tags: ["달달함", "고소함"], pairGroups: ["커피", "디카페인", "티·에이드"], situations: ["sugar", "study"], note: "달콤한 글레이즈 도넛에 커피 한 잔." },
    { id: "chocolate", name: "초콜릿", emoji: "🍫", group: "편의점·간편 간식", price: [1500, 3000], kcal: [200, 300], sugarG: 24, tags: ["달달함", "고소함"], pairGroups: ["커피", "디카페인", "논커피·라떼"], situations: ["sugar", "study"], note: "한 조각이면 당이 확 오르는 초콜릿." },
    { id: "potato-chip", name: "감자칩", emoji: "🍟", group: "편의점·간편 간식", price: [1500, 3000], kcal: [250, 380], sugarG: 3, tags: ["고소함", "깔끔함"], pairGroups: ["커피", "디카페인", "티·에이드"], situations: ["study"], note: "짭짤 바삭하게 씹는 맛이 있는 감자칩." }
  ]
};
