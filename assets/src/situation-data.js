/* =========================================================
   오늘 뭐 먹지 — 상황별 추천 설정 데이터
   ---------------------------------------------------------
   MENU_DATA(273종)의 메뉴 id를 '상황'별로 묶어 두는 파일입니다.
   사진·가격·칼로리·태그는 복제하지 않고 MENU_DATA의 메뉴를 그대로 씁니다.

   · groups: 화면에서 상황 칩을 묶어 보여 줄 줄 (야식 / 해장 / 날씨·상황)
   · situations: 상황 7종
       - late-light  : 가벼운 야식
       - late-heavy  : 헤비 야식
       - hangover-spicy : 얼큰 국물 해장
       - hangover-mild  : 담백 해장
       - rain        : 비 오는 날 (전·국물·칼국수)
       - cold        : 한파·추운 날 (찌개·전골·라멘)
       - solo        : 혼밥·간편식
     lead      : 상황을 설명하는 첫 문장 (추천 이유의 앞부분)
     fallback  : 메뉴 태그 중에 reasonTags가 없을 때 붙는 한 줄
     reasonTags: 추천 이유의 뒷문장으로 쓸 태그 우선순위
                 (picker-core.js의 SIT_TAG_REASONS 문장과 짝을 이룹니다)
     tip       : 결과 카드에 함께 보여 줄 한 줄 팁
     ids       : 이 상황에 넣은 MENU_DATA 메뉴 id (중복 없이)
   ========================================================= */
window.SITUATION_DATA = {
  version: 1,
  updated: "2026-12-19",

  groups: [
    { id: "late", label: "야식", situations: ["late-light", "late-heavy"] },
    { id: "hangover", label: "해장", situations: ["hangover-spicy", "hangover-mild"] },
    { id: "daily", label: "날씨·상황", situations: ["rain", "cold", "solo"] }
  ],

  situations: [
    {
      id: "late-light",
      group: "late",
      groupLabel: "야식",
      label: "가벼운 야식",
      short: "가벼운 야식",
      emoji: "🌙",
      kicker: "야식 · 가볍게",
      desc: "늦은 밤에도 속 부담 적은 한 끼",
      lead: "늦은 밤엔 배를 덜 채우는 쪽이 다음 날이 편합니다.",
      fallback: "가볍게 한 그릇 하기 좋은 야식이에요.",
      tip: "먹고 바로 눕지 말고 1~2시간은 앉아서 쉬는 편이 낫습니다.",
      reasonTags: ["담백함", "가벼움", "다이어트/가벼운", "국물", "가성비"],
      ids: [
        "juk", "ochazuke", "udon-dinner", "late-yaki-udon", "zaru-soba",
        "pho-dinner", "sandwich-dinner", "sandwich", "late-mulmandu",
        "eomuk-kkochi", "late-gyeran-jjim", "late-jwipo-gui", "late-nogari",
        "triangle-gimbap", "odeng-tang"
      ]
    },
    {
      id: "late-heavy",
      group: "late",
      groupLabel: "야식",
      label: "헤비 야식",
      short: "헤비 야식",
      emoji: "🍗",
      kicker: "야식 · 헤비하게",
      desc: "기름지고 매콤한 게 땡기는 밤",
      lead: "기름지고 매콤한 게 땡기는 밤, 제대로 먹고 자야겠다 싶을 때.",
      fallback: "양이 넉넉해서 늦은 밤 든든하게 먹기 좋아요.",
      tip: "1인분 양이 많은 메뉴가 많으니 반만 먹고 남은 건 바로 냉장 보관하세요.",
      reasonTags: ["튀김", "매운맛", "든든한", "야식", "술안주"],
      ids: [
        "chicken", "yangnyeom-chicken", "ganjang-chicken", "pizza", "jokbal",
        "bossam", "jjimdak", "dakbal", "maraxiangguo", "tteokbokki-night",
        "late-fried-chicken", "late-banban-chicken", "late-sunsal-chicken",
        "late-jokbal", "late-gopchang-gui", "late-makchang-gui",
        "late-bonefree-dakbal", "late-sundae-bokkeum", "late-rose-tteokbokki",
        "gopchang-jeongol", "samgyeopsal", "gopchang"
      ]
    },
    {
      id: "hangover-spicy",
      group: "hangover",
      groupLabel: "해장",
      label: "얼큰 국물",
      short: "얼큰 국물",
      emoji: "🌶️",
      kicker: "해장 · 얼큰 국물",
      desc: "땀 한 번 나는 얼큰한 국물 해장",
      lead: "술자리 다음 날엔 땀 한 번 나는 얼큰한 국물이 빠릅니다.",
      fallback: "얼큰한 국물이 속을 풀어 줘요.",
      tip: "위가 비어 있으면 국물부터 천천히. 속이 쓰리면 얼큰한 대신 담백 해장으로 바꾸세요.",
      reasonTags: ["매운맛", "매운 거", "국물", "해장", "든든한"],
      ids: [
        "yukgaejang", "jjamppong", "kimchi-jjigae", "kimchi-jjigae-dinner",
        "budae-jjigae", "sundubu-jjigae", "sundubu-dinner", "al-jjigae",
        "haemul-tang", "dongtae-jjigae", "kkongchi-kimchi-jjigae", "late-altang",
        "gamjatang", "nakgopsae", "maratang", "haejangguk"
      ]
    },
    {
      id: "hangover-mild",
      group: "hangover",
      groupLabel: "해장",
      label: "담백 해장",
      short: "담백 해장",
      emoji: "🍚",
      kicker: "해장 · 담백하게",
      desc: "맑고 담백한 국물로 속 달래기",
      lead: "속이 쓰리고 부대끼는 날엔 맑고 담백한 국물이 오래 갑니다.",
      fallback: "담백해서 해장으로 부담이 적어요.",
      tip: "설렁탕·국밥은 밥을 말아 국물과 같이 천천히, 간은 평소보다 싱겁게 드세요.",
      reasonTags: ["담백함", "국물", "해장", "가성비"],
      ids: [
        "seolleongtang", "galbi-tang", "kkori-gomtang", "late-bugeotguk",
        "late-hwangtae-guk", "late-kongnamul-guk", "late-gul-guk",
        "kongnamul-gukbap", "dwaeji-gukbap", "late-chueotang", "pho",
        "pho-dinner", "ochazuke", "juk"
      ]
    },
    {
      id: "rain",
      group: "daily",
      groupLabel: "날씨·상황",
      label: "비 오는 날",
      short: "비 오는 날",
      emoji: "☔",
      kicker: "비 오는 날",
      desc: "부침개·국물·칼국수 생각나는 날",
      lead: "비 오는 날엔 바삭한 전에 따뜻한 국물 한 숟갈이 생각납니다.",
      fallback: "비 오는 날 생각나는 메뉴예요.",
      tip: "전은 배달보다 매장이 바삭합니다. 집이라면 에어프라이어로 한 번 더 데우세요.",
      reasonTags: ["튀김", "국물", "면", "든든한", "가성비", "술안주", "비 오는 날"],
      ids: [
        "haemul-pajeon", "kimchi-jeon", "modum-jeon", "late-pajeon",
        "kalguksu", "janchi-guksu", "udon", "udon-dinner", "ramen",
        "jjamppong", "tempura-udon", "mandu-guk", "eomuk-guk", "odeng-tang",
        "late-eomuk-tang", "yukgaejang", "sundubu-jjigae", "sundubu-dinner",
        "doenjang-jjigae", "gamjatang", "kimchi-mandu-jeongol", "haejangguk",
        "galbi-tang", "seolleongtang", "kkongchi-kimchi-jjigae",
        "dongtae-jjigae", "al-jjigae", "pho"
      ]
    },
    {
      id: "cold",
      group: "daily",
      groupLabel: "날씨·상황",
      label: "한파·추운 날",
      short: "한파·추운 날",
      emoji: "🥶",
      kicker: "한파 · 추운 날",
      desc: "찌개·전골·라멘으로 몸 녹이기",
      lead: "바람 불고 손끝 시린 날엔 끓는 냄비 앞에 앉아야 합니다.",
      fallback: "뜨끈하게 데워 먹기 좋은 메뉴예요.",
      tip: "전골·찌개는 남은 국물에 밥이나 라면 사리를 넣으면 다음 날 한 끼가 됩니다.",
      reasonTags: ["매운맛", "면", "국물", "든든한"],
      ids: [
        "kimchi-jjigae", "kimchi-jjigae-dinner", "doenjang-jjigae",
        "sundubu-jjigae", "sundubu-dinner", "budae-jjigae", "gamjatang",
        "nakgopsae", "kimchi-mandu-jeongol", "gopchang-jeongol",
        "shabu-shabu", "haemul-tang", "al-jjigae", "dongtae-jjigae",
        "dakbokkeumtang", "mandu-guk", "galbi-tang", "seolleongtang",
        "yukgaejang", "kkori-gomtang", "ramen", "ramen-dinner",
        "tempura-udon", "pho", "jjamppong", "maratang", "tatanmyeon"
      ]
    },
    {
      id: "solo",
      group: "daily",
      groupLabel: "날씨·상황",
      label: "혼밥·간편식",
      short: "혼밥·간편식",
      emoji: "🍱",
      kicker: "혼밥 · 간편식",
      desc: "혼자서 후딱, 설거지도 최소로",
      lead: "혼자서 후딱, 설거지도 최소로 끝내고 싶은 날.",
      fallback: "혼자 먹기 편한 구성이에요.",
      tip: "편의점 조합은 탄수·단백질·채소를 하나씩 넣으면 훨씬 든든해집니다.",
      reasonTags: ["가성비", "가벼움", "밥", "면", "혼밥"],
      ids: [
        "gimbap", "cupbap", "toast", "triangle-gimbap", "convenience-lunchbox",
        "pyeonuijeom-set", "cup-ramen", "frozen-mandu", "late-mulmandu",
        "late-yaki-udon", "sandwich", "banhmi", "jajangmyeon", "gyudon",
        "curry", "omurice", "bibimbap", "kimchi-jjigae", "doenjang-jjigae",
        "kongnamul-gukbap", "dwaeji-gukbap", "janchi-guksu", "bibim-guksu",
        "pho", "udon", "donkatsu", "katsudon", "oyakodon", "ochazuke", "juk"
      ]
    }
  ]
};
