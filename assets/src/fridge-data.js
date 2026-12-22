/* =========================================================
   푸드픽 — 냉장고 재료로 메뉴 찾기 ('냉장고 파먹기') 데이터
   ---------------------------------------------------------
   · MENU_DATA(273종 실사 사진)와 BRAND_DATA(브랜드·꿀조합)와
     완전히 분리된 파일입니다. 사진(photo) 필드를 쓰지 않습니다.
   · ingredients : 냉장고 재료 칩 28종 (카테고리 4개)
   · recipes     : 고른 재료로 만들 수 있는 집밥·자취요리 45종
       needs — 없으면 만들 수 없는 재료 (id)
       opt   — 있으면 더 좋은 재료 (id, 일치율 계산에서 제외)
       time  — 조리시간(분) / level — 초간단 | 보통 / kcal — 1인분 대략
       steps — 3줄 조리법
   · 재료 id는 모두 ingredients 안에 있어야 합니다 (테스트가 확인).
   ========================================================= */
window.FRIDGE_DATA = {
  version: 1,

  categories: [
    { id: "protein", label: "단백질·고기", hint: "계란·고기·가공식품" },
    { id: "veg", label: "채소·두부", hint: "냉칸 채소와 두부" },
    { id: "carb", label: "밥·면·빵", hint: "한 끼의 바탕" },
    { id: "basic", label: "냉장고 기본", hint: "양념·유제품·김치" }
  ],

  ingredients: [
    { id: "egg", label: "계란", cat: "protein" },
    { id: "spam", label: "스팸·햄", cat: "protein" },
    { id: "tuna", label: "참치캔", cat: "protein" },
    { id: "pork", label: "돼지고기", cat: "protein" },
    { id: "chicken", label: "닭고기", cat: "protein" },
    { id: "sausage", label: "소시지", cat: "protein" },
    { id: "fishcake", label: "어묵", cat: "protein" },
    { id: "dumpling", label: "만두", cat: "protein" },

    { id: "tofu", label: "두부", cat: "veg" },
    { id: "leek", label: "대파", cat: "veg" },
    { id: "onion", label: "양파", cat: "veg" },
    { id: "potato", label: "감자", cat: "veg" },
    { id: "garlic", label: "마늘", cat: "veg" },
    { id: "mushroom", label: "버섯", cat: "veg" },
    { id: "bean-sprout", label: "콩나물", cat: "veg" },
    { id: "spinach", label: "시금치", cat: "veg" },
    { id: "tomato", label: "토마토·케첩", cat: "veg" },
    { id: "carrot", label: "당근", cat: "veg" },

    { id: "rice", label: "밥·햇반", cat: "carb" },
    { id: "ramen", label: "라면", cat: "carb" },
    { id: "bread", label: "식빵", cat: "carb" },

    { id: "kimchi", label: "김치", cat: "basic" },
    { id: "cheese", label: "치즈", cat: "basic" },
    { id: "milk", label: "우유", cat: "basic" },
    { id: "gochujang", label: "고추장", cat: "basic" },
    { id: "soy", label: "간장", cat: "basic" },
    { id: "butter", label: "버터", cat: "basic" },
    { id: "gim", label: "김", cat: "basic" }
  ],

  recipes: [
    {
      id: "kimchi-fried-rice",
      name: "김치볶음밥",
      time: 15, level: "초간단", kcal: 520,
      needs: ["rice", "kimchi", "egg"],
      opt: ["leek", "gim", "cheese"],
      note: "김치·밥·계란만 있으면 15분 안에 끝나는 기본 중의 기본.",
      steps: [
        "김치를 잘게 썰어 기름 두른 팬에 2분 볶는다.",
        "밥을 넣고 김치 국물 2큰술과 함께 3분 볶는다.",
        "한쪽에 계란을 풀어 익힌 뒤 밥과 섞고 김을 뿌린다."
      ],
      tip: "김치 국물을 넣어야 간이 맞습니다. 간장은 마지막에 반 작은술만."
    },
    {
      id: "egg-fried-rice",
      name: "계란볶음밥",
      time: 12, level: "초간단", kcal: 480,
      needs: ["rice", "egg", "leek"],
      opt: ["soy", "carrot"],
      note: "대파 향만 살리면 식당 볶음밥 맛이 나는 자취 필수 메뉴.",
      steps: [
        "대파를 송송 썰어 기름에 향이 날 때까지 볶는다.",
        "계란을 풀어 넣고 반쯤 익으면 밥을 넣어 섞는다.",
        "간장 반 큰술로 간하고 30초 더 볶아 마무리한다."
      ],
      tip: "차가운 밥이면 물 1큰술을 뿌려 볶으면 뭉치지 않습니다."
    },
    {
      id: "ramen-egg",
      name: "라면 계란 한 그릇",
      time: 8, level: "초간단", kcal: 550,
      needs: ["ramen", "egg"],
      opt: ["leek", "cheese"],
      note: "물 양만 지키면 계란 반숙까지 8분에 완성.",
      steps: [
        "물 550ml를 끓여 스프와 건더기를 넣는다.",
        "면을 넣고 3분 끓인 뒤 계란을 깨 넣는다.",
        "대파를 올리고 30초만 더 끓여 불을 끈다."
      ],
      tip: "계란은 젓지 말고 그대로 두면 반숙이 됩니다."
    },
    {
      id: "budae-jjigae",
      name: "부대찌개",
      time: 25, level: "보통", kcal: 780,
      needs: ["spam", "sausage", "kimchi", "tofu", "gochujang", "ramen"],
      opt: ["leek", "mushroom"],
      note: "냉장고 가공식품을 한 냄비에 모으는 주말 저녁 메뉴.",
      steps: [
        "스팸·소시지·두부를 먹기 좋게 썰어 냄비에 담는다.",
        "김치와 고추장, 물 600ml를 넣고 10분 끓인다.",
        "라면 사리와 대파를 넣고 3분 더 끓여 마무리한다."
      ],
      tip: "재료를 미리 볶지 않아도 국물이 잘 우러납니다."
    },
    {
      id: "kimchi-jjigae",
      name: "김치찌개",
      time: 30, level: "보통", kcal: 420,
      needs: ["kimchi", "pork", "tofu"],
      opt: ["leek", "onion", "gochujang"],
      note: "김치를 먼저 볶아 신맛을 날리는 게 핵심.",
      steps: [
        "돼지고기를 한 입 크기로 썰어 냄비에 볶는다.",
        "잘 익은 김치를 넣고 5분 더 볶아 신맛을 날린다.",
        "물 500ml와 두부를 넣고 15분 끓인 뒤 대파를 뿌린다."
      ],
      tip: "김치가 덜 익었으면 설탕 반 작은술을 넣어 보세요."
    },
    {
      id: "tofu-kimchi",
      name: "두부김치",
      time: 20, level: "보통", kcal: 480,
      needs: ["tofu", "kimchi", "pork"],
      opt: ["leek", "gochujang"],
      note: "술안주로도, 반찬으로도 쓰는 두부와 김치 조합.",
      steps: [
        "두부를 1cm로 썰어 소금물에 5분 담근 뒤 물기를 뺀다.",
        "팬에 두부를 노릇하게 굽고 접시에 담는다.",
        "돼지고기와 김치를 볶아 두부 옆에 올린다."
      ],
      tip: "두부는 키친타월로 눌러 물기를 빼야 부서지지 않습니다."
    },
    {
      id: "egg-roll",
      name: "계란말이",
      time: 10, level: "초간단", kcal: 260,
      needs: ["egg", "leek", "carrot"],
      opt: ["cheese", "onion"],
      note: "도시락 반찬으로 제일 무난한 10분 메뉴.",
      steps: [
        "계란 3개를 풀고 다진 대파·당근과 소금 한 꼬집을 섞는다.",
        "약불 팬에 계란물을 얇게 부어 반쯤 익으면 접는다.",
        "남은 계란물을 붓고 3~4번 접어 한 김 식힌 뒤 썬다."
      ],
      tip: "약불에서 천천히 말아야 겉이 타지 않습니다."
    },
    {
      id: "steamed-egg",
      name: "계란찜",
      time: 12, level: "초간단", kcal: 190,
      needs: ["egg", "leek"],
      opt: ["soy"],
      note: "물 양만 맞추면 뚝배기 없이도 푸딩처럼 부드럽습니다.",
      steps: [
        "계란 3개에 물 150ml를 넣고 잘 섞어 체에 거른다.",
        "내열 그릇에 붓고 다진 대파를 올린다.",
        "약불에서 뚜껑을 덮고 8분 익힌 뒤 간장 반 작은술을 뿌린다."
      ],
      tip: "물을 계란의 절반 넣으면 푸딩처럼 부드러워집니다."
    },
    {
      id: "spam-egg-fried-rice",
      name: "스팸계란볶음밥",
      time: 12, level: "초간단", kcal: 610,
      needs: ["rice", "spam", "egg"],
      opt: ["leek", "soy"],
      note: "스팸 기름으로 볶으면 따로 간을 할 필요가 없습니다.",
      steps: [
        "스팸을 깍둑 썰어 팬에 노릇하게 굽는다.",
        "밥과 계란을 넣고 센 불에서 3분 볶는다.",
        "간장 반 큰술과 대파를 넣고 30초 더 볶는다."
      ],
      tip: "스팸이 짜기 때문에 소금은 넣지 마세요."
    },
    {
      id: "tuna-mayo-rice",
      name: "참치마요덮밥",
      time: 8, level: "초간단", kcal: 560,
      needs: ["rice", "tuna", "gim"],
      opt: ["egg"],
      note: "불을 거의 안 쓰는 날의 8분 저녁.",
      steps: [
        "따뜻한 밥을 그릇에 담고 참치캔 기름을 살짝 뺀다.",
        "참치와 마요네즈 2큰술, 후추를 섞어 밥 위에 올린다.",
        "김을 잘게 찢어 뿌리고 계란 노른자를 올린다."
      ],
      tip: "양파를 다져 넣으면 느끼함이 줄어듭니다."
    },
    {
      id: "tuna-kimchi-rice",
      name: "참치김치볶음밥",
      time: 13, level: "초간단", kcal: 540,
      needs: ["rice", "tuna", "kimchi"],
      opt: ["egg", "leek"],
      note: "참치캔 하나로 김치볶음밥을 더 든든하게.",
      steps: [
        "김치를 잘게 썰어 기름 두른 팬에 볶는다.",
        "밥과 참치를 넣고 3분 볶아 수분을 날린다.",
        "대파와 참기름 반 작은술을 넣어 마무리한다."
      ],
      tip: "참치는 기름을 빼고 넣어야 밥이 질척하지 않습니다."
    },
    {
      id: "soy-potato",
      name: "감자조림",
      time: 25, level: "보통", kcal: 230,
      needs: ["potato", "soy"],
      opt: ["leek", "garlic"],
      note: "감자와 간장만으로 밥 두 공기를 부르는 반찬.",
      steps: [
        "감자 2개를 깍둑 썰어 물에 5분 담가 전분을 뺀다.",
        "간장 3큰술, 물 200ml, 다진 마늘을 넣고 끓인다.",
        "중약불에서 국물이 반으로 줄 때까지 15분 조린다."
      ],
      tip: "감자 가장자리를 살짝 다듬으면 부서지지 않습니다."
    },
    {
      id: "potato-jeon",
      name: "감자전",
      time: 20, level: "보통", kcal: 320,
      needs: ["potato", "egg"],
      opt: ["onion"],
      note: "부침가루 없이 감자와 계란만으로 만드는 전.",
      steps: [
        "감자를 갈아 물기를 살짝 따라내고 전분은 남긴다.",
        "계란과 소금 한 꼬집, 다진 양파를 섞어 반죽한다.",
        "기름 두른 팬에 한 수저씩 올려 앞뒤로 노릇하게 굽는다."
      ],
      tip: "갈은 감자의 물을 완전히 버리면 전이 흐물흐물해집니다."
    },
    {
      id: "sausage-veg",
      name: "소시지야채볶음",
      time: 12, level: "초간단", kcal: 340,
      needs: ["sausage", "onion", "carrot", "tomato"],
      opt: ["leek", "garlic"],
      note: "아이도 어른도 반찬 없이 밥 한 그릇 비우는 조합.",
      steps: [
        "소시지에 칼집을 넣고 당근·양파를 굵게 썬다.",
        "소시지부터 2분 볶다가 채소를 넣고 3분 더 볶는다.",
        "케첩 2큰술과 다진 마늘을 넣어 버무리듯 볶는다."
      ],
      tip: "케첩을 토마토 소스로 바꾸면 훨씬 덜 달아집니다."
    },
    {
      id: "fishcake-bokkeum",
      name: "어묵볶음",
      time: 12, level: "초간단", kcal: 240,
      needs: ["fishcake", "leek", "soy"],
      opt: ["gochujang", "garlic"],
      note: "반찬이 하나 부족한 날 10분 만에 채우는 기본 반찬.",
      steps: [
        "어묵을 한 입 크기로 썰어 끓는 물에 30초 데친다.",
        "기름 두른 팬에 다진 마늘과 어묵을 넣고 볶는다.",
        "간장 2큰술, 고추장 반 작은술, 대파를 넣어 볶아낸다."
      ],
      tip: "데치면 어묵 기름과 잡내가 빠집니다."
    },
    {
      id: "fishcake-soup",
      name: "어묵국",
      time: 15, level: "초간단", kcal: 180,
      needs: ["fishcake", "leek"],
      opt: ["soy", "egg"],
      note: "국물이 필요한데 재료가 없을 때 꺼내는 카드.",
      steps: [
        "물 700ml를 끓이고 어묵을 먹기 좋게 썰어 넣는다.",
        "간장 1큰술로 간하고 5분 끓인다.",
        "대파와 후추를 넣고 한 번 더 끓여 마무리한다."
      ],
      tip: "달걀을 풀어 넣으면 국물이 부드러워집니다."
    },
    {
      id: "cheese-toast",
      name: "치즈토스트",
      time: 8, level: "초간단", kcal: 430,
      needs: ["bread", "cheese", "egg", "butter"],
      opt: ["tomato"],
      note: "길거리 토스트를 집에서 8분에.",
      steps: [
        "버터에 식빵 한 장을 한쪽만 노릇하게 굽는다.",
        "계란을 부쳐 식빵 위에 올리고 치즈를 얹는다.",
        "치즈가 살짝 녹을 때까지 덮어 두고 접어 담는다."
      ],
      tip: "식빵 굽는 팬과 계란 부치는 팬을 같이 쓰면 설거지가 줄어요."
    },
    {
      id: "ham-cheese-sandwich",
      name: "햄치즈샌드위치",
      time: 10, level: "초간단", kcal: 410,
      needs: ["bread", "spam", "cheese", "tomato"],
      opt: ["onion", "egg"],
      note: "도시락·출근길 아침용으로 가장 빠른 한 끼.",
      steps: [
        "식빵을 살짝 구워 준비한다.",
        "스팸을 노릇하게 굽고 토마토를 얇게 썬다.",
        "식빵 위에 스팸·치즈·토마토를 올려 겹쳐 자른다."
      ],
      tip: "스팸은 두께 0.5cm가 샌드위치에 제일 잘 맞습니다."
    },
    {
      id: "egg-toast",
      name: "계란토스트",
      time: 10, level: "초간단", kcal: 380,
      needs: ["bread", "egg", "butter"],
      opt: ["cheese", "tomato"],
      note: "버터 향과 계란만으로 충분한 아침.",
      steps: [
        "계란에 소금·후추 한 꼬집을 넣고 푼다.",
        "버터 두른 팬에 식빵을 굽고 계란물에 적신다.",
        "양면을 1분씩 노릇하게 굽고 케첩을 곁들인다."
      ],
      tip: "계란물에 설탕 반 작은술을 넣으면 단맛이 살아납니다."
    },
    {
      id: "kimchi-cheese-rice",
      name: "김치치즈볶음밥",
      time: 13, level: "초간단", kcal: 570,
      needs: ["rice", "kimchi", "cheese"],
      opt: ["egg", "leek"],
      note: "치즈가 매운맛을 잡아 주는 한 그릇.",
      steps: [
        "김치를 잘게 썰어 기름에 2분 볶는다.",
        "밥을 넣고 고르게 볶은 뒤 치즈를 올린다.",
        "뚜껑을 덮어 치즈가 녹으면 누룽지 부분을 긁어 섞는다."
      ],
      tip: "모차렐라보다 슬라이스 치즈가 자취용으로 편합니다."
    },
    {
      id: "ganjang-chicken",
      name: "간장닭볶음",
      time: 30, level: "보통", kcal: 420,
      needs: ["chicken", "soy", "garlic", "onion"],
      opt: ["leek", "potato"],
      note: "간장·마늘·양파만 있으면 실패가 적은 닭요리.",
      steps: [
        "닭고기를 한 입 크기로 썰어 팬에 껍질부터 굽는다.",
        "양파와 다진 마늘을 넣고 3분 볶는다.",
        "간장 3큰술, 물 100ml를 넣고 15분 졸인 뒤 대파를 뿌린다."
      ],
      tip: "닭고기는 키친타월로 물기를 빼야 냄새가 덜합니다."
    },
    {
      id: "chicken-kimchi-jjim",
      name: "닭김치찜",
      time: 35, level: "보통", kcal: 450,
      needs: ["chicken", "kimchi", "onion"],
      opt: ["leek", "gochujang"],
      note: "김치의 신맛이 닭 냄새를 잡아 주는 찜 요리.",
      steps: [
        "닭고기를 끓는 물에 3분 데쳐 물을 버린다.",
        "김치와 양파를 깔고 닭고기를 올려 물 300ml를 붓는다.",
        "중불에서 25분 찌듯 끓인 뒤 대파를 올린다."
      ],
      tip: "한 번 데치면 잡내가 확 줄어듭니다."
    },
    {
      id: "pork-bulgogi",
      name: "돼지고기 고추장불고기",
      time: 25, level: "보통", kcal: 520,
      needs: ["pork", "gochujang", "onion", "garlic"],
      opt: ["leek"],
      note: "고추장 양념 하나로 밥 두 그릇이 사라지는 메뉴.",
      steps: [
        "고추장 2큰술, 간장 1큰술, 다진 마늘로 양념을 만든다.",
        "돼지고기와 양파에 양념을 버무려 10분 둔다.",
        "센 불 팬에 넣고 8분 볶아 대파를 뿌린다."
      ],
      tip: "양념에 설탕 반 큰술을 넣으면 부드러워집니다."
    },
    {
      id: "pork-kimchi-bokkeum",
      name: "돼지김치볶음",
      time: 20, level: "보통", kcal: 460,
      needs: ["pork", "kimchi", "leek"],
      opt: ["gochujang"],
      note: "김치찌개보다 국물 없이 빠르게 먹고 싶을 때.",
      steps: [
        "돼지고기를 얇게 썰어 팬에 볶는다.",
        "잘 익은 김치와 김치 국물 2큰술을 넣고 7분 볶는다.",
        "대파와 고추장 반 작은술을 넣어 1분 더 볶는다."
      ],
      tip: "김치가 충분히 익었으면 고추장은 생략해도 됩니다."
    },
    {
      id: "pork-potato-jorim",
      name: "돼지감자조림",
      time: 30, level: "보통", kcal: 480,
      needs: ["pork", "potato", "soy", "onion"],
      opt: ["garlic"],
      note: "간장 국물에 밥 비벼 먹기 좋은 든든한 반찬.",
      steps: [
        "감자와 돼지고기를 한 입 크기로 썬다.",
        "간장 3큰술, 물 250ml, 양파를 넣고 15분 끓인다.",
        "국물이 걸쭉해지면 다진 마늘을 넣고 2분 조린다."
      ],
      tip: "국물을 조금 남겨야 밥에 비벼 먹기 좋습니다."
    },
    {
      id: "tofu-jorim",
      name: "두부조림",
      time: 18, level: "보통", kcal: 260,
      needs: ["tofu", "soy", "leek", "garlic"],
      opt: ["gochujang"],
      note: "밥 반찬이 하나 필요한 날 제일 무난한 두부 요리.",
      steps: [
        "두부를 1cm로 썰어 소금물에 5분 두고 물기를 뺀다.",
        "팬에 두부를 노릇하게 부친다.",
        "간장 2큰술, 물 3큰술, 다진 마늘, 대파를 넣고 조린다."
      ],
      tip: "전분을 얇게 묻히면 간장 양념이 잘 붙습니다."
    },
    {
      id: "tofu-buchim",
      name: "두부부침",
      time: 10, level: "초간단", kcal: 200,
      needs: ["tofu"],
      opt: ["soy", "egg"],
      note: "재료가 두부 하나뿐인 날의 최소 반찬.",
      steps: [
        "두부를 1cm로 썰어 키친타월로 물기를 뺀다.",
        "기름 두른 팬에 두부를 앞뒤로 노릇하게 굽는다.",
        "간장 1큰술에 대파를 섞어 곁들인다."
      ],
      tip: "두부에 소금을 살짝 뿌려 두면 간이 배고 덜 부서집니다."
    },
    {
      id: "bean-sprout-muchim",
      name: "콩나물무침",
      time: 10, level: "초간단", kcal: 90,
      needs: ["bean-sprout", "garlic"],
      opt: ["soy", "leek"],
      note: "10분이면 반찬 하나가 생기는 가장 저렴한 메뉴.",
      steps: [
        "콩나물을 끓는 물에 3분 삶아 찬물에 헹군다.",
        "물기를 꽉 짜고 다진 마늘·소금·참기름을 넣는다.",
        "대파를 송송 넣어 버무린다."
      ],
      tip: "삶은 콩나물은 물기를 꼭 짜야 아삭합니다."
    },
    {
      id: "bean-sprout-soup",
      name: "콩나물국",
      time: 15, level: "초간단", kcal: 110,
      needs: ["bean-sprout", "leek", "garlic"],
      opt: ["egg"],
      note: "해장할 때 가장 믿을 만한 15분 국물.",
      steps: [
        "물 700ml에 콩나물과 다진 마늘을 넣고 10분 끓인다.",
        "국간장 1큰술로 간을 맞춘다.",
        "대파와 후추를 넣고 한소끔 끓인다."
      ],
      tip: "뚜껑을 열고 끓이면 콩나물 비린내가 덜합니다."
    },
    {
      id: "spinach-muchim",
      name: "시금치무침",
      time: 10, level: "초간단", kcal: 80,
      needs: ["spinach", "garlic"],
      opt: ["soy"],
      note: "소금·마늘·참기름, 세 가지면 끝나는 나물.",
      steps: [
        "시금치를 끓는 물에 30초 데쳐 찬물에 헹군다.",
        "물기를 짜고 다진 마늘·소금·참기름을 넣는다.",
        "간장 반 작은술을 넣어 버무린다."
      ],
      tip: "데친 뒤 찬물에 바로 담가야 색이 선명합니다."
    },
    {
      id: "mushroom-bokkeum",
      name: "버섯볶음",
      time: 12, level: "초간단", kcal: 170,
      needs: ["mushroom", "onion", "soy"],
      opt: ["garlic", "butter"],
      note: "버섯 향을 버터·간장으로 받아 내는 12분 반찬.",
      steps: [
        "버섯을 손으로 찢고 양파를 얇게 썬다.",
        "버터나 기름에 버섯을 3분 볶는다.",
        "양파와 간장 1큰술, 다진 마늘을 넣고 2분 볶는다."
      ],
      tip: "버섯은 씻지 말고 키친타월로 닦아야 향이 살아납니다."
    },
    {
      id: "mushroom-jeon",
      name: "버섯전",
      time: 18, level: "보통", kcal: 250,
      needs: ["mushroom", "egg"],
      opt: ["carrot"],
      note: "버섯이 조금 남았을 때 전으로 바꾸는 방법.",
      steps: [
        "버섯을 얇게 썰어 소금·후추로 밑간한다.",
        "계란에 다진 당근을 섞어 계란물을 만든다.",
        "버섯을 계란물에 적혀 약불에서 앞뒤로 굽는다."
      ],
      tip: "버섯을 살짝 구운 뒤 계란물을 입히면 덜 흘러내립니다."
    },
    {
      id: "onion-egg-rice",
      name: "양파달걀덮밥",
      time: 15, level: "초간단", kcal: 500,
      needs: ["rice", "egg", "onion", "soy"],
      opt: ["leek"],
      note: "일본식 계란덮밥을 간장만으로 간단하게.",
      steps: [
        "양파를 채 썰어 간장 1큰술, 물 100ml에 끓인다.",
        "계란 2개를 풀어 넣고 반쯤 익을 때까지 둔다.",
        "밥 위에 얹고 대파를 뿌린다."
      ],
      tip: "계란은 두 번에 나눠 넣으면 층이 예쁘게 생깁니다."
    },
    {
      id: "tomato-egg",
      name: "토마토계란볶음",
      time: 12, level: "초간단", kcal: 280,
      needs: ["tomato", "egg", "onion"],
      opt: ["leek", "cheese"],
      note: "새콤한 반찬이 당기는 날 12분 메뉴.",
      steps: [
        "토마토를 8쪽으로 썰고 양파를 굵게 썬다.",
        "계란을 풀어 반만 익힌 뒤 따로 덜어 둔다.",
        "양파·토마토를 볶다가 계란을 되돌려 소금으로 간한다."
      ],
      tip: "케첩으로 할 때는 설탕을 넣지 마세요."
    },
    {
      id: "dumpling-soup",
      name: "만두국",
      time: 15, level: "초간단", kcal: 380,
      needs: ["dumpling", "leek", "egg"],
      opt: ["soy"],
      note: "냉동만두와 계란만으로 만드는 든든한 국.",
      steps: [
        "물 700ml를 끓이고 만두를 넣어 5분 삶는다.",
        "계란을 풀어 넣고 국간장 1큰술로 간한다.",
        "대파와 후추를 넣고 한 번 더 끓인다."
      ],
      tip: "만두가 떠오르면 대파를 넣고 불을 끄면 됩니다."
    },
    {
      id: "pan-fried-dumpling",
      name: "군만두",
      time: 12, level: "초간단", kcal: 420,
      needs: ["dumpling", "tomato"],
      opt: ["cheese"],
      note: "케첩만 있어도 소스가 되는 야식 만두.",
      steps: [
        "팬에 기름을 넉넉히 두르고 만두를 세운다.",
        "중불에서 바닥이 노릇해질 때까지 5분 굽는다.",
        "케첩과 간장을 섞어 소스를 만든다."
      ],
      tip: "물 3큰술을 넣고 뚜껑을 덮으면 속까지 익습니다."
    },
    {
      id: "dumpling-kimchi-jjim",
      name: "만두김치찜",
      time: 18, level: "초간단", kcal: 440,
      needs: ["dumpling", "kimchi"],
      opt: ["cheese", "leek"],
      note: "만두를 찌기만 해도 김치가 양념이 되어 줍니다.",
      steps: [
        "김치를 잘게 썰어 냄비 바닥에 깐다.",
        "만두를 올리고 물 150ml를 부어 10분 찐다.",
        "치즈를 올려 녹인 뒤 대파를 뿌린다."
      ],
      tip: "김치가 시면 설탕 반 작은술을 넣어 보세요."
    },
    {
      id: "ramen-bokki",
      name: "라면볶이",
      time: 12, level: "초간단", kcal: 520,
      needs: ["ramen", "gochujang", "onion"],
      opt: ["egg", "leek"],
      note: "국물 없이 매콤하게 먹고 싶은 날의 라면.",
      steps: [
        "라면을 3분 삶아 건지고 스프 반 봉지를 남긴다.",
        "팬에 양파와 고추장 1큰술, 스프 반을 볶는다.",
        "면을 넣고 1분 볶아 대파를 뿌린다."
      ],
      tip: "면을 살짝 덜 삶아야 볶을 때 퍼지지 않습니다."
    },
    {
      id: "cheese-ramen",
      name: "치즈라면",
      time: 10, level: "초간단", kcal: 620,
      needs: ["ramen", "cheese", "egg"],
      opt: ["leek"],
      note: "매운 라면을 순하게 바꾸는 가장 쉬운 방법.",
      steps: [
        "물 500ml에 라면을 넣고 3분 끓인다.",
        "계란을 넣고 1분 뒤 치즈를 올린다.",
        "불을 끄고 뚜껑을 덮어 치즈를 녹인다."
      ],
      tip: "우유 100ml를 섞으면 국물이 더 부드러워집니다."
    },
    {
      id: "soy-butter-rice",
      name: "간장버터밥",
      time: 8, level: "초간단", kcal: 450,
      needs: ["rice", "butter", "soy", "egg"],
      opt: ["gim"],
      note: "재료가 거의 없는데 든든해야 하는 날의 8분.",
      steps: [
        "따뜻한 밥에 버터 1큰술과 간장 1큰술을 넣는다.",
        "계란 프라이를 만들어 밥 위에 올린다.",
        "김을 부숴 뿌리고 노른자를 터뜨려 비빈다."
      ],
      tip: "간장은 반 큰술부터 넣고 간을 보세요."
    },
    {
      id: "french-toast",
      name: "프렌치토스트",
      time: 12, level: "초간단", kcal: 460,
      needs: ["bread", "milk", "egg", "butter"],
      opt: ["cheese", "tomato"],
      note: "우유와 계란이 있으면 카페 부럽지 않은 아침.",
      steps: [
        "계란 1개, 우유 100ml, 설탕 1큰술을 섞는다.",
        "식빵을 양면 적셔 5분 두어 속까지 배게 한다.",
        "버터 두른 약불 팬에서 양면을 노릇하게 굽는다."
      ],
      tip: "식빵이 두꺼우면 적시는 시간을 2분 더 늘리세요."
    },
    {
      id: "milk-ramen",
      name: "우유라면",
      time: 10, level: "초간단", kcal: 580,
      needs: ["ramen", "milk"],
      opt: ["cheese", "garlic"],
      note: "매운 라면이 부담스러운 날의 순한 버전.",
      steps: [
        "물 350ml에 스프를 넣고 끓인다.",
        "우유 200ml와 면을 넣고 3분 끓인다.",
        "다진 마늘 반 작은술을 넣어 매운맛을 잡는다."
      ],
      tip: "우유를 넣으면 끓어 넘치니 약불로 줄이세요."
    },
    {
      id: "spinach-egg",
      name: "시금치계란볶음",
      time: 10, level: "초간단", kcal: 190,
      needs: ["spinach", "egg"],
      opt: ["onion", "soy"],
      note: "나물과 계란을 한 번에 해결하는 반찬.",
      steps: [
        "시금치를 4cm로 썰고 양파를 얇게 썬다.",
        "계란을 풀어 반만 익힌 뒤 따로 덜어 둔다.",
        "시금치·양파를 볶다가 계란을 넣고 소금으로 간한다."
      ],
      tip: "시금치는 줄기부터 먼저 넣어야 익는 속도가 맞습니다."
    },
    {
      id: "gim-rice",
      name: "김 주먹밥",
      time: 10, level: "초간단", kcal: 340,
      needs: ["rice", "gim"],
      opt: ["tuna", "egg"],
      note: "밥과 김만 있으면 만드는 도시락·간식.",
      steps: [
        "따뜻한 밥에 소금·참기름을 넣고 섞는다.",
        "김을 잘게 부숴 밥에 섞고 참치를 넣는다.",
        "한 입 크기로 뭉쳐 김으로 감싼다."
      ],
      tip: "손에 물을 살짝 묻히면 밥이 붙지 않습니다."
    },
    {
      id: "tuna-tofu-jorim",
      name: "참치두부조림",
      time: 18, level: "초간단", kcal: 290,
      needs: ["tuna", "tofu", "soy"],
      opt: ["leek", "onion"],
      note: "고기 없이도 든든한 반찬이 되는 캔참치 활용법.",
      steps: [
        "두부를 1.5cm로 썰어 팬에 노릇하게 굽는다.",
        "참치 기름을 뺀 뒤 양파와 함께 볶는다.",
        "간장 2큰술, 물 3큰술을 넣고 5분 조린 뒤 대파를 뿌린다."
      ],
      tip: "참치 기름을 빼면 훨씬 담백해집니다."
    }
  ]
};
