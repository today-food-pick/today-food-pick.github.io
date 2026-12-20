/* =========================================================
   푸드픽 — 냉장고 파먹기 (재료 조합 추천) 데이터
   ---------------------------------------------------------
   · FRIDGE_DATA(냉장고 재료 28종·레시피 45종)와는 별도 파일입니다.
     사진(photo) 필드를 쓰지 않고, 기존 273종 사진 시스템과 분리되어 있어요.
   · ingredients : 흔한 냉장고 재료 27종 (묶음 4개)
   · kinds       : 요리 종류 5개 (전체 · 밥·볶음 · 국·찌개 · 면 · 반찬·간식)
   · filters     : 부족한 재료 기준 4개 (전체 · 바로 가능 · 1개만 더 · 1~2개만 더)
   · recipes     : 고른 재료로 만들 수 있는 집밥·자취 레시피 71종
       needs — 없으면 만들 수 없는 재료 (id)
       opt   — 있으면 더 좋은 재료 (일치율 계산에서 제외)
       time  — 조리시간(분) / level — 초간단 | 보통
       kcal  — 1인분 대략 / steps — 3줄 조리법 / tip — 한 줄 팁
   · 재료 id는 모두 ingredients 안에 있어야 합니다 (테스트가 확인).
   ========================================================= */
window.LEFTOVER_DATA = {
  version: 1,
  updated: "2026-12-21",

  categories: [
    { id: "protein", label: "달걀·두부·가공", hint: "달걀·두부·햄·베이컨·참치" },
    { id: "veg", label: "채소", hint: "대파·양파·버섯·감자·당근" },
    { id: "carb", label: "밥·면·빵", hint: "밥·국수·라면·식빵" },
    { id: "basic", label: "김치·유제품·양념", hint: "김치·우유·치즈·된장·간장" }
  ],

  ingredients: [
    { id: "egg", label: "달걀", cat: "protein" },
    { id: "tofu", label: "두부", cat: "protein" },
    { id: "spam", label: "스팸·햄", cat: "protein" },
    { id: "tuna", label: "참치 캔", cat: "protein" },
    { id: "bacon", label: "베이컨", cat: "protein" },
    { id: "sausage", label: "소시지", cat: "protein" },
    { id: "fishcake", label: "어묵", cat: "protein" },

    { id: "leek", label: "대파", cat: "veg" },
    { id: "onion", label: "양파", cat: "veg" },
    { id: "mushroom", label: "버섯", cat: "veg" },
    { id: "potato", label: "감자", cat: "veg" },
    { id: "carrot", label: "당근", cat: "veg" },
    { id: "garlic", label: "마늘", cat: "veg" },
    { id: "bean-sprout", label: "콩나물", cat: "veg" },
    { id: "tomato", label: "토마토·케첩", cat: "veg" },

    { id: "rice", label: "밥·햇반", cat: "carb" },
    { id: "noodle", label: "국수·소면", cat: "carb" },
    { id: "ramen", label: "라면", cat: "carb" },
    { id: "bread", label: "식빵", cat: "carb" },

    { id: "kimchi", label: "김치", cat: "basic" },
    { id: "milk", label: "우유", cat: "basic" },
    { id: "cheese", label: "치즈", cat: "basic" },
    { id: "butter", label: "버터", cat: "basic" },
    { id: "gochujang", label: "고추장", cat: "basic" },
    { id: "doenjang", label: "된장", cat: "basic" },
    { id: "soy", label: "간장", cat: "basic" },
    { id: "gim", label: "김", cat: "basic" }
  ],

  kinds: [
    { id: "all", label: "전체" },
    { id: "rice", label: "밥·볶음" },
    { id: "soup", label: "국·찌개" },
    { id: "noodle", label: "면" },
    { id: "side", label: "반찬·간식" }
  ],

  filters: [
    { id: "all", label: "전체" },
    { id: "ready", label: "바로 가능" },
    { id: "one", label: "1개만 더" },
    { id: "two", label: "1~2개만 더" }
  ],

  recipes: [
    /* ---------- 밥·볶음 ---------- */
    {
      id: "lf-kimchi-fried-rice", name: "김치볶음밥", kind: "rice", time: 15, level: "초간단", kcal: 520,
      needs: ["rice", "kimchi", "egg"], opt: ["leek", "gim", "cheese"],
      note: "밥·김치·달걀만 있으면 15분에 끝나는 기본 볶음밥.",
      steps: ["김치를 잘게 썰어 기름 두른 팬에 2분 볶는다.", "밥을 넣고 김치 국물 2큰술과 함께 3분 볶는다.", "달걀을 풀어 넣어 익힌 뒤 김을 뿌린다."],
      tip: "김치 국물을 넣으면 간이 따로 필요 없습니다."
    },
    {
      id: "lf-egg-fried-rice", name: "달걀볶음밥", kind: "rice", time: 12, level: "초간단", kcal: 480,
      needs: ["rice", "egg", "leek"], opt: ["soy", "carrot"],
      note: "대파 향만 살리면 식당 볶음밥 맛이 나요.",
      steps: ["대파를 송송 썰어 기름에 향이 날 때까지 볶는다.", "달걀을 풀어 넣고 반쯤 익으면 밥을 넣어 섞는다.", "간장 반 큰술로 간하고 30초 더 볶는다."],
      tip: "차가운 밥이면 물 1큰술을 뿌리면 뭉치지 않습니다."
    },
    {
      id: "lf-spam-egg-rice", name: "스팸 달걀덮밥", kind: "rice", time: 12, level: "초간단", kcal: 610,
      needs: ["rice", "spam", "egg"], opt: ["gim", "soy"],
      note: "스팸을 구워 달걀과 함께 올리면 든든한 한 그릇.",
      steps: ["스팸을 도톰하게 썰어 마른 팬에 노릇하게 굽는다.", "달걀을 스크램블처럼 반쯤 익힌다.", "밥 위에 스팸과 달걀을 올리고 간장을 한 방울 두른다."],
      tip: "스팸은 기름 없이 구워야 짜지 않고 담백합니다."
    },
    {
      id: "lf-tuna-kimchi-rice", name: "참치 김치 덮밥", kind: "rice", time: 10, level: "초간단", kcal: 540,
      needs: ["rice", "tuna", "kimchi"], opt: ["egg", "gim"],
      note: "참치 캔 하나로 김치와 함께 비벼 먹는 간단 덮밥.",
      steps: ["김치를 잘게 썰어 기름에 1분 볶는다.", "참치 기름을 빼고 넣어 1분 더 볶는다.", "밥 위에 올리고 김을 부숴 뿌린다."],
      tip: "참치 기름을 빼면 잡내가 적고 담백합니다."
    },
    {
      id: "lf-bacon-egg-rice", name: "베이컨 달걀볶음밥", kind: "rice", time: 15, level: "초간단", kcal: 600,
      needs: ["rice", "bacon", "egg"], opt: ["onion", "leek"],
      note: "베이컨 기름으로 밥을 볶아 고소한 볶음밥.",
      steps: ["베이컨을 잘게 썰어 바삭하게 굽는다.", "양파와 밥을 넣어 3분 볶는다.", "달걀을 풀어 넣고 한 번 더 뒤집어 마무리한다."],
      tip: "베이컨에서 기름이 나오니 식용유는 반 큰술만 쓰세요."
    },
    {
      id: "lf-bacon-kimchi-rice", name: "베이컨 김치볶음밥", kind: "rice", time: 15, level: "초간단", kcal: 580,
      needs: ["rice", "bacon", "kimchi"], opt: ["egg", "onion"],
      note: "김치볶음밥에 베이컨을 더해 든든하게.",
      steps: ["베이컨과 김치를 함께 넣고 3분 볶는다.", "밥을 넣어 골고루 섞으며 볶는다.", "달걀을 넣어 익힌 뒤 그릇에 담는다."],
      tip: "베이컨은 김치와 같이 볶아야 기름이 김치에 배어 맛있습니다."
    },
    {
      id: "lf-tofu-soy-rice", name: "두부간장밥", kind: "rice", time: 12, level: "초간단", kcal: 430,
      needs: ["rice", "tofu", "soy"], opt: ["leek", "egg", "gim"],
      note: "부슬부슬 으깬 두부에 간장을 더해 비벼 먹는 밥.",
      steps: ["두부 반 모를 물기를 짜고 으깬다.", "기름 두른 팬에 두부를 3분 볶는다.", "밥과 간장 1큰술을 넣고 비비듯 볶는다."],
      tip: "두부 물기를 꼭 짜야 밥이 질어지지 않습니다."
    },
    {
      id: "lf-tomato-egg-rice", name: "토마토 달걀덮밥", kind: "rice", time: 15, level: "초간단", kcal: 510,
      needs: ["rice", "tomato", "egg"], opt: ["onion", "cheese"],
      note: "토마토의 새콤함과 부드러운 달걀을 얹은 덮밥.",
      steps: ["토마토를 한입 크기로 썰어 기름에 윤기가 돌 때까지 볶는다.", "달걀을 풀어 넣고 반쯤 익으면 양파를 더한다.", "밥 위에 올리고 케첩을 조금 뿌린다."],
      tip: "달걀은 마지막에 넣어야 부드러운 식감이 살아 있습니다."
    },
    {
      id: "lf-mushroom-butter-rice", name: "버섯 버터밥", kind: "rice", time: 15, level: "초간단", kcal: 490,
      needs: ["rice", "mushroom", "butter"], opt: ["soy", "garlic"],
      note: "버섯을 버터에 구워 밥에 올리는 간단 버터밥.",
      steps: ["버섯을 얇게 썰어 마른 팬에 수분을 날린다.", "버터와 다진 마늘을 넣고 노릇하게 굽는다.", "따뜻한 밥에 간장 반 큰술과 함께 올린다."],
      tip: "버섯은 먼저 마른 팬에 구워야 물이 나지 않습니다."
    },
    {
      id: "lf-potato-egg-rice", name: "감자 달걀볶음밥", kind: "rice", time: 20, level: "보통", kcal: 560,
      needs: ["rice", "potato", "egg"], opt: ["onion", "carrot"],
      note: "채 썬 감자를 함께 볶아 포만감이 큰 볶음밥.",
      steps: ["감자를 가늘게 채 썰어 기름에 5분 볶는다.", "양파와 밥을 넣고 3분 더 볶는다.", "달걀을 풀어 넣고 간장으로 간해 마무리한다."],
      tip: "감자는 채 썰면 잘 익고 식감이 살아 있습니다."
    },
    {
      id: "lf-tuna-egg-rice", name: "참치 달걀볶음밥", kind: "rice", time: 12, level: "초간단", kcal: 540,
      needs: ["rice", "tuna", "egg"], opt: ["leek", "carrot"],
      note: "참치 캔과 달걀만으로 간단하게 만드는 볶음밥.",
      steps: ["참치 기름을 빼고 팬에 볶는다.", "밥을 넣어 2분 볶고 달걀을 풀어 넣는다.", "대파를 넣고 30초 볶아 마무리한다."],
      tip: "참치가 짜니 간장은 마지막에 맛을 보고 넣으세요."
    },
    {
      id: "lf-spam-kimchi-rice", name: "스팸 김치볶음밥", kind: "rice", time: 15, level: "초간단", kcal: 600,
      needs: ["rice", "spam", "kimchi"], opt: ["egg", "leek"],
      note: "스팸과 김치의 짭짤한 조합으로 만드는 자취 필수 메뉴.",
      steps: ["스팸을 잘게 썰어 팬에 굽는다.", "김치와 밥을 넣어 3분 볶는다.", "달걀을 넣어 익힌 뒤 대파를 뿌린다."],
      tip: "스팸을 먼저 구워야 기름이 배어 고소합니다."
    },
    {
      id: "lf-omurice", name: "오므라이스", kind: "rice", time: 20, level: "보통", kcal: 610,
      needs: ["rice", "egg", "onion", "tomato"], opt: ["cheese", "butter"],
      note: "토마토 케첩으로 볶은 밥을 달걀로 감싼 한 접시.",
      steps: ["양파와 밥을 볶다가 케첩 2큰술로 간한다.", "풀어 둔 달걀을 팬에 반익혀 밥을 올리고 접는다.", "그릇에 담아 케첩을 뿌린다."],
      tip: "달걀은 약불에서 반 정도 익었을 때 접어야 부드럽습니다."
    },
    {
      id: "lf-gim-egg-rice", name: "김 간장계란밥", kind: "rice", time: 8, level: "초간단", kcal: 460,
      needs: ["rice", "egg", "soy", "gim"], opt: ["butter"],
      note: "달걀프라이와 김, 간장만 얹으면 끝나는 초간단 한 그릇.",
      steps: ["팬에 달걀프라이를 만든다.", "따뜻한 밥에 간장 1큰술과 버터 조금을 섞는다.", "달걀과 부순 김을 올린다."],
      tip: "간장은 밥에 미리 비벼야 짜지 않고 골고루 배어요."
    },
    {
      id: "lf-mushroom-kimchi-rice", name: "버섯 김치볶음밥", kind: "rice", time: 15, level: "초간단", kcal: 500,
      needs: ["rice", "mushroom", "kimchi"], opt: ["egg", "leek"],
      note: "버섯을 더해 식감이 살아 있는 김치볶음밥.",
      steps: ["버섯을 얇게 썰어 기름에 볶는다.", "김치와 밥을 넣어 3분 볶는다.", "간장 반 큰술로 간하고 마무리한다."],
      tip: "버섯은 수분이 날아갈 때까지 먼저 볶아 주세요."
    },
    {
      id: "lf-cheese-kimchi-rice", name: "치즈 김치볶음밥", kind: "rice", time: 15, level: "초간단", kcal: 590,
      needs: ["rice", "kimchi", "cheese"], opt: ["egg", "leek"],
      note: "치즈를 녹여 매운맛을 부드럽게 만든 볶음밥.",
      steps: ["김치를 잘게 썰어 기름에 볶는다.", "밥을 넣어 3분 볶는다.", "치즈를 올려 뚜껑을 덮고 1분 녹인다."],
      tip: "체다보다 모차렐라 치즈가 잘 늘어납니다."
    },
    {
      id: "lf-beansprout-bibimbap", name: "콩나물 비빔밥", kind: "rice", time: 15, level: "초간단", kcal: 480,
      needs: ["rice", "bean-sprout", "egg", "gochujang"], opt: ["leek", "gim"],
      note: "콩나물과 고추장만 있으면 비빔밥 한 그릇.",
      steps: ["콩나물을 3분 삶아 물기를 뺀다.", "달걀프라이를 만든다.", "밥 위에 콩나물·달걀을 올리고 고추장 1큰술로 비빈다."],
      tip: "콩나물 삶은 물은 국물로 한 모금 마셔도 좋아요."
    },
    {
      id: "lf-sausage-fried-rice", name: "소시지 야채볶음밥", kind: "rice", time: 18, level: "초간단", kcal: 570,
      needs: ["rice", "sausage", "onion", "carrot"], opt: ["egg", "tomato"],
      note: "소시지와 당근·양파를 다져 볶는 아이들도 좋아하는 볶음밥.",
      steps: ["소시지·양파·당근을 잘게 썰어 4분 볶는다.", "밥을 넣어 3분 더 볶는다.", "케첩 1큰술 또는 간장으로 간한다."],
      tip: "소시지는 칼집을 내어 구우면 더 고소합니다."
    },
    {
      id: "lf-fishcake-fried-rice", name: "어묵 볶음밥", kind: "rice", time: 15, level: "초간단", kcal: 520,
      needs: ["rice", "fishcake", "leek", "soy"], opt: ["egg"],
      note: "어묵을 잘게 썰어 넣은 담백한 볶음밥.",
      steps: ["어묵과 대파를 잘게 썰어 팬에 볶는다.", "밥을 넣어 3분 볶는다.", "간장 1큰술로 간하고 마무리한다."],
      tip: "어묵은 오래 볶으면 딱딱해지니 마지막에 넣어도 좋습니다."
    },

    /* ---------- 국·찌개 ---------- */
    {
      id: "lf-kimchi-jjigae", name: "김치찌개", kind: "soup", time: 25, level: "보통", kcal: 420,
      needs: ["kimchi", "tofu", "leek"], opt: ["gochujang", "spam", "onion"],
      note: "김치·두부·대파만 있으면 냄비 하나로 끝나는 찌개.",
      steps: ["김치를 잘게 썰어 냄비에 기름과 함께 볶는다.", "물 500ml를 넣고 10분 끓인다.", "두부와 대파를 넣고 5분 더 끓인다."],
      tip: "김치를 먼저 볶아야 국물이 깊게 우러납니다."
    },
    {
      id: "lf-tuna-kimchi-jjigae", name: "참치 김치찌개", kind: "soup", time: 20, level: "초간단", kcal: 380,
      needs: ["kimchi", "tuna", "tofu"], opt: ["leek", "gochujang"],
      note: "참치 캔을 넣어 고기 없이도 감칠맛 나는 김치찌개.",
      steps: ["김치와 고추장 반 큰술을 넣고 볶는다.", "물 500ml와 참치를 넣고 10분 끓인다.", "두부와 대파를 넣고 5분 더 끓인다."],
      tip: "참치는 마지막 국물에 넣어야 부서지지 않습니다."
    },
    {
      id: "lf-doenjang-jjigae", name: "된장찌개", kind: "soup", time: 20, level: "보통", kcal: 360,
      needs: ["doenjang", "tofu", "leek", "onion"], opt: ["potato", "mushroom"],
      note: "된장과 두부·대파·양파로 만드는 기본 집밥 찌개.",
      steps: ["물 550ml에 된장 1.5큰술을 풀어 끓인다.", "두부·양파·버섯을 넣고 7분 끓인다.", "대파를 넣고 2분 더 끓인다."],
      tip: "된장은 체에 걸러 풀면 잘 녹고 바닥이 타지 않습니다."
    },
    {
      id: "lf-egg-soup", name: "달걀국", kind: "soup", time: 10, level: "초간단", kcal: 180,
      needs: ["egg", "leek"], opt: ["soy", "gim"],
      note: "달걀과 대파만 있으면 10분에 되는 맑은 국.",
      steps: ["물 500ml를 끓여 간장 1큰술로 간한다.", "대파를 넣고 달걀을 풀어 천천히 두른다.", "한 번 끓어오르면 불을 끈다."],
      tip: "달걀을 넣고는 너무 저으면 국물이 탁해집니다."
    },
    {
      id: "lf-beansprout-soup", name: "콩나물국", kind: "soup", time: 15, level: "초간단", kcal: 150,
      needs: ["bean-sprout", "leek"], opt: ["egg", "gim", "garlic"],
      note: "콩나물과 대파로 끓이는 해장에 좋은 맑은 국.",
      steps: ["콩나물을 씻어 물 600ml와 함께 끓인다.", "10분 끓인 뒤 대파와 다진 마늘을 넣는다.", "소금으로 간하고 달걀을 풀어도 좋다."],
      tip: "콩나물 냄새가 나면 끓는 물에 한 번 데쳐 쓰세요."
    },
    {
      id: "lf-fishcake-soup", name: "어묵국", kind: "soup", time: 12, level: "초간단", kcal: 220,
      needs: ["fishcake", "leek"], opt: ["soy", "egg"],
      note: "어묵과 대파로 후루룩 끓이는 간단 국.",
      steps: ["어묵을 꼬치나 먹기 좋은 크기로 썬다.", "물 600ml에 어묵을 넣고 5분 끓인다.", "간장·소금으로 간하고 대파를 뿌린다."],
      tip: "어묵을 오래 끓이면 짜지고 부드러워집니다."
    },
    {
      id: "lf-potato-soup", name: "감자국", kind: "soup", time: 20, level: "초간단", kcal: 200,
      needs: ["potato", "leek"], opt: ["soy", "onion"],
      note: "감자를 부드럽게 삶아 끓인 담백한 국.",
      steps: ["감자를 깍둑썰기 하고 물 600ml에 넣어 끓인다.", "10분 끓인 뒤 양파와 대파를 넣는다.", "간장·소금으로 간해 마무리한다."],
      tip: "감자는 전분을 한 번 씻어야 국물이 맑습니다."
    },
    {
      id: "lf-budae-jjigae", name: "부대찌개", kind: "soup", time: 25, level: "보통", kcal: 760,
      needs: ["spam", "sausage", "kimchi", "tofu", "gochujang"], opt: ["ramen", "leek", "cheese"],
      note: "스팸·소시지·김치를 한 냄비에 모으는 든든한 찌개.",
      steps: ["스팸·소시지·두부를 먹기 좋게 썰어 냄비에 담는다.", "김치와 고추장, 물 600ml를 넣고 10분 끓인다.", "라면 사리와 대파를 넣고 3분 더 끓인다."],
      tip: "라면 사리는 불을 끄기 직전에 넣어야 불지 않습니다."
    },
    {
      id: "lf-mushroom-soup", name: "버섯 맑은국", kind: "soup", time: 15, level: "초간단", kcal: 140,
      needs: ["mushroom", "leek", "soy"], opt: ["egg", "garlic"],
      note: "버섯 향을 그대로 담은 맑고 가벼운 국.",
      steps: ["버섯을 얇게 썰어 물 600ml에 넣고 끓인다.", "간장 1큰술과 다진 마늘을 넣고 5분 끓인다.", "대파를 넣고 한 번 더 끓인다."],
      tip: "버섯은 찢어 넣으면 양념이 더 잘 배어요."
    },
    {
      id: "lf-tuna-doenjang-guk", name: "참치 된장국", kind: "soup", time: 15, level: "초간단", kcal: 230,
      needs: ["tuna", "doenjang", "leek"], opt: ["tofu", "mushroom"],
      note: "참치 캔으로 감칠맛을 더한 된장국.",
      steps: ["물 550ml에 된장 1큰술을 풀어 끓인다.", "참치 기름을 빼고 넣어 5분 끓인다.", "두부와 대파를 넣고 3분 더 끓인다."],
      tip: "참치를 넣으면 다시마 없이도 국물이 시원합니다."
    },
    {
      id: "lf-tofu-mushroom-soup", name: "두부 버섯국", kind: "soup", time: 15, level: "초간단", kcal: 190,
      needs: ["tofu", "mushroom", "leek"], opt: ["soy", "egg"],
      note: "두부와 버섯을 함께 끓인 담백한 국.",
      steps: ["버섯을 얇게 썰어 물 600ml에 끓인다.", "두부를 깍둑썰기 해 넣고 5분 끓인다.", "간장·소금으로 간하고 대파를 뿌린다."],
      tip: "두부는 소금물에 헹구면 부서지지 않습니다."
    },
    {
      id: "lf-kimchi-beansprout-soup", name: "김치 콩나물국", kind: "soup", time: 15, level: "초간단", kcal: 170,
      needs: ["kimchi", "bean-sprout", "leek"], opt: ["egg"],
      note: "김치의 칼칼함과 콩나물의 시원함을 더한 국.",
      steps: ["김치를 잘게 썰어 팬에 1분 볶는다.", "물 600ml와 콩나물을 넣고 8분 끓인다.", "대파를 넣고 한 번 더 끓여 마무리한다."],
      tip: "김치를 볶으면 국물이 더 칼칼해집니다."
    },
    {
      id: "lf-spam-doenjang-soup", name: "스팸 된장찌개", kind: "soup", time: 20, level: "초간단", kcal: 390,
      needs: ["spam", "doenjang", "tofu", "leek"], opt: ["onion", "potato"],
      note: "스팸을 넣어 든든하게 끓인 된장찌개.",
      steps: ["스팸과 양파를 썰어 냄비에 1분 볶는다.", "물 550ml와 된장 1.5큰술을 풀어 넣고 끓인다.", "두부와 대파를 넣고 5분 더 끓인다."],
      tip: "스팸이 짜니 된장은 평소보다 조금 적게 넣으세요."
    },
    {
      id: "lf-tomato-egg-soup", name: "토마토 달걀국", kind: "soup", time: 12, level: "초간단", kcal: 190,
      needs: ["tomato", "egg", "leek"], opt: ["onion"],
      note: "새콤한 토마토 국물에 달걀을 풀어 넣은 가벼운 국.",
      steps: ["토마토를 썰어 기름에 2분 볶는다.", "물 500ml를 넣고 끓어오르면 달걀을 푼다.", "대파를 넣고 간장으로 간한다."],
      tip: "토마토가 잘 으깨지도록 약불에서 천천히 볶아 주세요."
    },
    {
      id: "lf-potato-milk-soup", name: "감자 우유스프", kind: "soup", time: 25, level: "보통", kcal: 340,
      needs: ["potato", "milk", "onion"], opt: ["butter", "bread"],
      note: "감자를 우유와 함께 끓여 부드러운 수프.",
      steps: ["감자와 양파를 썰어 버터에 3분 볶는다.", "물 300ml를 넣고 감자가 부드러워질 때까지 끓인다.", "우유를 넣고 으깨거나 믹서로 갈아 마무리한다."],
      tip: "우유는 불을 줄인 뒤 넣어야 냄새가 나지 않습니다."
    },
    {
      id: "lf-tofu-egg-soup", name: "두부 달걀국", kind: "soup", time: 12, level: "초간단", kcal: 210,
      needs: ["tofu", "egg", "leek"], opt: ["soy"],
      note: "두부와 달걀을 넣은 어른·아이 모두 좋아하는 맑은 국.",
      steps: ["물 600ml를 끓여 두부를 넣는다.", "간장으로 간하고 달걀을 풀어 넣는다.", "대파를 뿌려 마무리한다."],
      tip: "달걀은 한쪽 방향으로만 저어야 모양이 살아 있습니다."
    },
    {
      id: "lf-fishcake-gochujang-soup", name: "어묵 고추장국", kind: "soup", time: 15, level: "초간단", kcal: 240,
      needs: ["fishcake", "gochujang", "leek", "onion"], opt: ["tofu"],
      note: "고추장으로 얼큰하게 끓인 어묵국.",
      steps: ["물 600ml에 고추장 반 큰술을 풀어 끓인다.", "어묵·양파·두부를 넣고 6분 끓인다.", "대파를 넣고 한 번 더 끓인다."],
      tip: "고추장은 체에 받쳐 풀면 국물이 깔끔합니다."
    },

    /* ---------- 면 ---------- */
    {
      id: "lf-ramen-egg", name: "라면 달걀 한 그릇", kind: "noodle", time: 8, level: "초간단", kcal: 550,
      needs: ["ramen", "egg"], opt: ["leek", "cheese"],
      note: "물 양만 지키면 달걀 반숙까지 8분에 완성.",
      steps: ["물 550ml를 끓여 스프를 넣는다.", "면을 넣고 3분 끓인 뒤 달걀을 깨 넣는다.", "대파를 올리고 30초만 더 끓인다."],
      tip: "달걀은 젓지 말고 그대로 두면 반숙이 됩니다."
    },
    {
      id: "lf-spam-ramen", name: "스팸 라면", kind: "noodle", time: 10, level: "초간단", kcal: 610,
      needs: ["ramen", "spam"], opt: ["egg", "leek"],
      note: "구운 스팸을 올려 든든하게 먹는 라면.",
      steps: ["스팸을 도톰하게 썰어 마른 팬에 굽는다.", "라면을 평소보다 물을 조금 적게 넣어 끓인다.", "그릇에 담고 스팸과 대파를 올린다."],
      tip: "물을 100ml 적게 넣으면 국물이 진해집니다."
    },
    {
      id: "lf-cheese-ramen", name: "치즈 라면", kind: "noodle", time: 10, level: "초간단", kcal: 600,
      needs: ["ramen", "cheese", "egg"], opt: ["leek"],
      note: "치즈를 녹여 매운맛을 부드럽게 만든 라면.",
      steps: ["라면을 끓이고 달걀을 깨 넣는다.", "불을 끄기 직전 치즈를 올린다.", "치즈가 녹으면 대파를 뿌려 마무리한다."],
      tip: "치즈는 불을 끈 뒤 올려야 냄비 바닥에 붙지 않습니다."
    },
    {
      id: "lf-milk-ramen", name: "우유 라면", kind: "noodle", time: 10, level: "초간단", kcal: 620,
      needs: ["ramen", "milk"], opt: ["cheese", "egg"],
      note: "우유를 넣어 부드럽고 고소한 라면.",
      steps: ["물 350ml로 라면을 끓인다.", "스프를 넣고 우유 200ml를 더한다.", "끓어오르기 직전 불을 끈다."],
      tip: "우유를 넣으면 잘 넘치니 불을 줄이고 끓이세요."
    },
    {
      id: "lf-kimchi-ramen", name: "김치 라면", kind: "noodle", time: 10, level: "초간단", kcal: 560,
      needs: ["ramen", "kimchi"], opt: ["egg", "leek"],
      note: "김치를 넣어 칼칼하게 끓인 라면.",
      steps: ["김치를 잘게 썰어 냄비에 1분 볶는다.", "물 550ml를 넣고 끓어오르면 면을 넣는다.", "달걀과 대파를 넣고 30초 더 끓인다."],
      tip: "김치 국물을 2큰술 넣으면 국물 맛이 더 칼칼해요."
    },
    {
      id: "lf-kimchi-bibim-guksu", name: "김치 비빔국수", kind: "noodle", time: 15, level: "초간단", kcal: 470,
      needs: ["noodle", "kimchi", "gochujang"], opt: ["egg", "tuna", "leek"],
      note: "김치와 고추장 양념으로 비벼 먹는 새콤달콤 국수.",
      steps: ["국수를 4분 삶아 찬물에 헹군다.", "김치를 잘게 썰어 고추장·식초·설탕과 섞는다.", "국수에 양념을 올리고 비빈다."],
      tip: "국수는 삶은 뒤 찬물에 치대어야 탱글해집니다."
    },
    {
      id: "lf-tuna-bibim-guksu", name: "참치 비빔국수", kind: "noodle", time: 15, level: "초간단", kcal: 500,
      needs: ["noodle", "tuna", "gochujang"], opt: ["leek", "egg"],
      note: "참치 캔을 올려 고소하게 먹는 비빔국수.",
      steps: ["국수를 삶아 찬물에 헹군다.", "고추장·식초·다진 마늘·참기름으로 양념을 만든다.", "국수에 양념과 참치를 올린다."],
      tip: "참치 기름은 빼고 올려야 양념이 묽어지지 않습니다."
    },
    {
      id: "lf-egg-noodle-soup", name: "달걀 국수", kind: "noodle", time: 15, level: "초간단", kcal: 410,
      needs: ["noodle", "egg", "soy"], opt: ["leek", "gim"],
      note: "간장 국물에 달걀을 풀어 넣은 따뜻한 국수.",
      steps: ["물 600ml에 간장 1큰술로 국물을 만든다.", "국수를 넣고 4분 끓인다.", "달걀을 풀어 넣고 대파를 뿌린다."],
      tip: "달걀은 면이 다 익은 뒤 넣어야 부드럽습니다."
    },
    {
      id: "lf-fishcake-noodle", name: "어묵 국수", kind: "noodle", time: 15, level: "초간단", kcal: 430,
      needs: ["noodle", "fishcake", "soy"], opt: ["leek", "egg"],
      note: "어묵과 간장 국물로 만드는 따뜻한 국수.",
      steps: ["물 600ml에 간장 1큰술과 어묵을 넣고 끓인다.", "국수를 넣어 4분 삶는다.", "대파를 뿌리고 그릇에 담는다."],
      tip: "어묵 국물에 무를 한 조각 넣으면 더 시원합니다."
    },
    {
      id: "lf-kimchi-noodle-soup", name: "김치 국수", kind: "noodle", time: 15, level: "초간단", kcal: 410,
      needs: ["noodle", "kimchi", "leek"], opt: ["egg", "gochujang"],
      note: "김치를 넣어 칼칼하게 끓인 따뜻한 국수.",
      steps: ["김치를 잘게 썰어 기름에 볶는다.", "물 600ml를 넣고 끓어오르면 국수를 넣는다.", "대파를 뿌려 마무리한다."],
      tip: "김치를 볶은 뒤 끓여야 감칠맛이 납니다."
    },
    {
      id: "lf-beansprout-noodle", name: "콩나물 국수", kind: "noodle", time: 15, level: "초간단", kcal: 380,
      needs: ["noodle", "bean-sprout", "soy"], opt: ["leek", "egg", "gochujang"],
      note: "시원한 콩나물 국물에 국수를 말아 먹는 한 그릇.",
      steps: ["콩나물을 물 600ml에 넣고 5분 끓인다.", "간장으로 간하고 국수를 넣어 4분 삶는다.", "대파를 뿌려 마무리한다."],
      tip: "콩나물은 뚜껑을 덮지 말고 끓여야 비린내가 덜 납니다."
    },
    {
      id: "lf-bacon-ramen", name: "베이컨 볶음라면", kind: "noodle", time: 12, level: "초간단", kcal: 590,
      needs: ["ramen", "bacon", "onion"], opt: ["egg", "cheese"],
      note: "베이컨과 양파를 볶아 만드는 볶음라면.",
      steps: ["라면을 3분 삶아 건진다.", "베이컨과 양파를 기름에 볶는다.", "라면과 스프 반 봉지를 넣고 1분 볶는다."],
      tip: "스프는 반 봉지만 넣어야 짜지 않습니다."
    },
    {
      id: "lf-tomato-egg-noodle", name: "토마토 달걀 국수", kind: "noodle", time: 18, level: "초간단", kcal: 430,
      needs: ["noodle", "tomato", "egg"], opt: ["leek", "onion"],
      note: "새콤한 토마토 국물에 달걀과 국수를 넣은 국수.",
      steps: ["토마토를 썰어 기름에 2분 볶는다.", "물 600ml를 넣고 국수를 4분 삶는다.", "달걀을 풀어 넣고 대파를 뿌린다."],
      tip: "토마토 껍질이 신경 쓰이면 데쳐서 벗겨 주세요."
    },
    {
      id: "lf-doenjang-noodle", name: "된장 국수", kind: "noodle", time: 18, level: "초간단", kcal: 420,
      needs: ["noodle", "doenjang", "leek"], opt: ["potato", "egg", "mushroom"],
      note: "구수한 된장 국물에 국수를 말아 먹는 별미.",
      steps: ["물 600ml에 된장 1.5큰술을 풀어 끓인다.", "감자와 버섯을 넣고 5분 끓인다.", "국수를 넣어 4분 삶고 대파를 뿌린다."],
      tip: "된장은 반드시 체에 걸러 풀어 주세요."
    },
    {
      id: "lf-mushroom-noodle", name: "버섯 국수", kind: "noodle", time: 15, level: "초간단", kcal: 390,
      needs: ["noodle", "mushroom", "soy"], opt: ["leek", "egg"],
      note: "버섯 향이 고소한 맑은 국수.",
      steps: ["버섯을 얇게 썰어 물 600ml에 3분 끓인다.", "간장 1큰술로 간하고 국수를 넣어 삶는다.", "대파를 뿌려 마무리한다."],
      tip: "버섯은 결대로 찢어야 식감이 살아 있습니다."
    },

    /* ---------- 반찬·간식 ---------- */
    {
      id: "lf-egg-roll", name: "계란말이", kind: "side", time: 12, level: "초간단", kcal: 260,
      needs: ["egg", "leek"], opt: ["carrot", "cheese", "onion"],
      note: "달걀과 대파만 있으면 도시락 반찬으로 딱.",
      steps: ["달걀 3개에 잘게 썬 대파와 소금을 넣고 푼다.", "약불로 달군 팬에 달걀물을 얇게 부친다.", "한쪽부터 말아가며 모양을 잡는다."],
      tip: "팬을 살짝 기울여 달걀물을 얇게 펴면 예쁘게 말립니다."
    },
    {
      id: "lf-steamed-egg", name: "계란찜", kind: "side", time: 12, level: "초간단", kcal: 170,
      needs: ["egg", "leek"], opt: ["soy", "butter"],
      note: "달걀을 뽀얗게 부풀린 부드러운 계란찜.",
      steps: ["달걀 2개에 물 100ml와 소금을 넣어 푼다.", "체에 걸러 냄비에 붓고 약불에 저어가며 익힌다.", "대파를 뿌리고 뚜껑을 덮어 2분 뜸 들인다."],
      tip: "체에 한 번 걸러야 기포가 없어 매끈합니다."
    },
    {
      id: "lf-spam-egg-stir", name: "스팸 달걀볶음", kind: "side", time: 10, level: "초간단", kcal: 320,
      needs: ["spam", "egg"], opt: ["leek", "cheese"],
      note: "스팸과 달걀만으로 만드는 반찬.",
      steps: ["스팸을 깍둑썰기 해 팬에 굽는다.", "달걀을 풀어 넣고 스크램블처럼 섞는다.", "대파를 넣고 한 번 더 볶는다."],
      tip: "스팸에서 기름이 나오니 식용유는 조금만 쓰세요."
    },
    {
      id: "lf-bacon-egg-stir", name: "베이컨 달걀볶음", kind: "side", time: 10, level: "초간단", kcal: 300,
      needs: ["bacon", "egg"], opt: ["onion", "leek"],
      note: "바삭한 베이컨과 부드러운 달걀의 아침 반찬.",
      steps: ["베이컨을 잘게 썰어 바삭하게 굽는다.", "달걀을 풀어 넣고 반쯤 익으면 양파를 더한다.", "소금·후추로 간해 마무리한다."],
      tip: "달걀은 반숙일 때 불을 꺼야 부드럽습니다."
    },
    {
      id: "lf-bacon-mushroom", name: "베이컨 버섯볶음", kind: "side", time: 12, level: "초간단", kcal: 240,
      needs: ["bacon", "mushroom"], opt: ["onion", "butter"],
      note: "베이컨 기름에 버섯을 볶아 풍미를 살린 반찬.",
      steps: ["베이컨을 썰어 바삭하게 굽는다.", "버섯과 양파를 넣어 3분 볶는다.", "소금·후추로 간하고 접시에 담는다."],
      tip: "버섯은 수분이 날아갈 때까지 센 불로 볶으세요."
    },
    {
      id: "lf-tofu-jorim", name: "두부조림", kind: "side", time: 18, level: "초간단", kcal: 250,
      needs: ["tofu", "soy", "leek"], opt: ["garlic", "gochujang"],
      note: "두부를 간장 양념에 조린 밥도둑 반찬.",
      steps: ["두부를 1.5cm로 썰어 팬에 노릇하게 굽는다.", "간장 2큰술·물 3큰술·다진 마늘을 섞어 붓는다.", "국물이 졸면 대파를 뿌린다."],
      tip: "두부는 소금물에 헹군 뒤 구우면 부서지지 않습니다."
    },
    {
      id: "lf-tofu-buchim", name: "두부부침", kind: "side", time: 10, level: "초간단", kcal: 210,
      needs: ["tofu", "soy"], opt: ["egg", "leek"],
      note: "두부를 노릇하게 부쳐 간장에 찍어 먹는 초간단 반찬.",
      steps: ["두부를 도톰하게 썰어 물기를 뺀다.", "달걀물을 묻혀 약불에서 앞뒤로 굽는다.", "간장에 찍어 먹는다."],
      tip: "두부 물기를 마른 행주로 꼭 눌러야 기름이 튀지 않습니다."
    },
    {
      id: "lf-tofu-egg-buchim", name: "두부 달걀부침", kind: "side", time: 12, level: "초간단", kcal: 270,
      needs: ["tofu", "egg"], opt: ["soy", "leek"],
      note: "두부에 달걀옷을 입혀 노릇하게 부친 반찬.",
      steps: ["두부를 1cm로 썰어 소금을 살짝 뿌린다.", "달걀을 풀어 두부에 묻힌다.", "약불에서 앞뒤로 노릇하게 굽는다."],
      tip: "달걀은 한 번에 풀지 말고 달걀옷이 떨어지면 새로 부으세요."
    },
    {
      id: "lf-potato-stir", name: "감자채볶음", kind: "side", time: 15, level: "초간단", kcal: 220,
      needs: ["potato", "carrot", "onion"], opt: ["leek", "garlic"],
      note: "감자·당근·양파를 채 썰어 볶은 기본 반찬.",
      steps: ["감자와 당근을 가늘게 채 썰어 물에 헹군다.", "기름 두른 팬에 5분 볶는다.", "양파와 소금을 넣고 2분 더 볶아 마무리한다."],
      tip: "감자는 채 썬 뒤 물에 담가 전분을 빼면 아삭합니다."
    },
    {
      id: "lf-potato-butter", name: "감자 버터구이", kind: "side", time: 20, level: "초간단", kcal: 280,
      needs: ["potato", "butter"], opt: ["garlic", "cheese"],
      note: "버터에 노릇하게 구운 감자 간식.",
      steps: ["감자를 한입 크기로 썰어 전자레인지에 3분 돌린다.", "버터 두른 팬에 감자를 넣고 굽는다.", "소금을 살짝 뿌려 낸다."],
      tip: "감자를 먼저 익혀 구우면 속까지 잘 익습니다."
    },
    {
      id: "lf-fishcake-bokkeum", name: "어묵볶음", kind: "side", time: 12, level: "초간단", kcal: 230,
      needs: ["fishcake", "gochujang", "onion"], opt: ["leek", "soy"],
      note: "고추장 양념에 어묵과 양파를 볶은 반찬.",
      steps: ["어묵을 먹기 좋게 썰어 뜨거운 물에 30초 데친다.", "고추장·간장·물엿을 섞어 양념을 만든다.", "어묵과 양파를 볶다가 양념을 넣어 2분 더 볶는다."],
      tip: "어묵을 데쳐야 기름이 빠지고 짠맛이 줄어듭니다."
    },
    {
      id: "lf-tomato-egg-stir", name: "토마토 달걀볶음", kind: "side", time: 12, level: "초간단", kcal: 250,
      needs: ["tomato", "egg", "onion"], opt: ["leek", "cheese"],
      note: "새콤한 토마토와 달걀을 볶은 중국식 반찬.",
      steps: ["달걀을 풀어 반쯤 익혀 접시에 덜어 둔다.", "토마토와 양파를 기름에 2분 볶는다.", "달걀을 다시 넣고 소금·설탕 한 꼬집으로 간한다."],
      tip: "달걀을 먼저 빼둬야 부드러운 식감이 유지됩니다."
    },
    {
      id: "lf-beansprout-muchim", name: "콩나물무침", kind: "side", time: 10, level: "초간단", kcal: 110,
      needs: ["bean-sprout", "leek", "soy"], opt: ["garlic"],
      note: "콩나물을 간장 양념에 무친 가벼운 반찬.",
      steps: ["콩나물을 3분 삶아 찬물에 헹군다.", "간장 1큰술·다진 마늘·참기름을 섞는다.", "콩나물과 대파를 넣고 버무린다."],
      tip: "콩나물 삶은 뒤 찬물에 헹구면 아삭하게 유지됩니다."
    },
    {
      id: "lf-mushroom-veg-stir", name: "버섯 야채볶음", kind: "side", time: 12, level: "초간단", kcal: 170,
      needs: ["mushroom", "onion", "carrot"], opt: ["soy", "garlic"],
      note: "버섯과 당근·양파를 함께 볶은 담백한 반찬.",
      steps: ["버섯·양파·당근을 얇게 썬다.", "기름 두른 팬에 버섯을 먼저 2분 볶는다.", "채소를 더 넣고 간장으로 간한다."],
      tip: "버섯은 먼저 볶아야 물이 생기지 않습니다."
    },
    {
      id: "lf-garlic-mushroom-rice", name: "갈릭 버섯버터밥", kind: "side", time: 15, level: "초간단", kcal: 450,
      needs: ["rice", "mushroom", "butter", "garlic"], opt: ["soy", "leek"],
      note: "마늘과 버섯을 버터에 볶아 밥에 올리는 한 그릇.",
      steps: ["다진 마늘을 버터에 향이 날 때까지 볶는다.", "버섯을 넣고 노릇하게 굽는다.", "따뜻한 밥에 간장 반 큰술과 함께 비빈다."],
      tip: "마늘은 약불에서 볶아야 타지 않고 단맛이 납니다."
    },
    {
      id: "lf-french-toast", name: "프렌치토스트", kind: "side", time: 12, level: "초간단", kcal: 420,
      needs: ["bread", "egg", "milk"], opt: ["butter", "cheese"],
      note: "식빵을 달걀우유물에 적셔 구운 간식.",
      steps: ["달걀 1개와 우유 100ml를 섞는다.", "식빵을 담가 앞뒤로 적신다.", "버터 두른 팬에 노릇하게 굽는다."],
      tip: "식빵이 눅눅하면 살짝 말린 뒤 적시면 촉촉합니다."
    },
    {
      id: "lf-cheese-toast", name: "치즈토스트", kind: "side", time: 8, level: "초간단", kcal: 360,
      needs: ["bread", "cheese"], opt: ["butter", "egg", "tomato"],
      note: "식빵에 치즈를 올려 바삭하게 구운 초간단 간식.",
      steps: ["식빵에 치즈를 올린다.", "프라이팬에 뚜껑을 덮고 약불에서 3분 굽는다.", "뒤집어 1분 더 구워 마무리한다."],
      tip: "토스터기를 쓰면 뚜껑 없이도 더 바삭합니다."
    },
    {
      id: "lf-spam-cheese-sandwich", name: "스팸 치즈샌드위치", kind: "side", time: 10, level: "초간단", kcal: 490,
      needs: ["bread", "spam", "cheese"], opt: ["tomato", "egg"],
      note: "구운 스팸과 치즈를 식빵에 넣은 샌드위치.",
      steps: ["스팸을 구워 키친타월로 기름을 뺀다.", "식빵을 구운 뒤 치즈·스팸을 올린다.", "다른 식빵으로 덮어 반으로 자른다."],
      tip: "스팸 기름을 빼야 식빵이 눅눅해지지 않습니다."
    },
    {
      id: "lf-kimchi-cheese-toast", name: "김치 치즈토스트", kind: "side", time: 10, level: "초간단", kcal: 400,
      needs: ["bread", "kimchi", "cheese"], opt: ["egg", "butter"],
      note: "잘게 볶은 김치와 치즈를 식빵에 올린 별미 토스트.",
      steps: ["김치를 잘게 썰어 기름에 1분 볶는다.", "식빵에 김치와 치즈를 올린다.", "약불에서 뚜껑을 덮고 3분 구운 뒤 뒤집는다."],
      tip: "김치 국물을 조금만 졸여 넣어야 빵이 눅눅하지 않습니다."
    },
    {
      id: "lf-tuna-toast", name: "참치 토스트", kind: "side", time: 10, level: "초간단", kcal: 430,
      needs: ["bread", "tuna", "egg"], opt: ["cheese", "onion"],
      note: "참치와 달걀을 섞어 올린 식빵 토스트.",
      steps: ["참치 기름을 빼고 양파와 섞는다.", "식빵에 참치를 올리고 달걀을 풀어 부친다.", "뒤집어 1분 더 구워 마무리한다."],
      tip: "참치에 후추를 살짝 뿌리면 잡내가 줄어듭니다."
    }
  ]
};
