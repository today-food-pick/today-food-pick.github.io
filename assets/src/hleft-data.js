/* =========================================================
   푸드픽 — 설 연휴 남은 명절 음식 활용 레시피 데이터 (HLEFT_DATA)
   ---------------------------------------------------------
   · items: 설 연휴 뒤 냉장고에 남기 쉬운 명절 음식 16종
       전·부침 4(동태전·육전·동그랑땡·호박전) · 나물 4 · 떡 2 ·
       주찬 4(갈비찜·수육·잡채·만두) · 후식 2(약과·배)
   · recipes: 남은 음식을 재료로 다시 요리하는 레시피 30종.
       uses — 쓰는 남은 음식 id, 또는 "*jeon"처럼 갈래 전체("*" + category)
       extra — 따로 더 필요한 재료 / steps — 3줄 조리법 / tip — 한 줄 팁
       time(분) · servings · kcal(1인분 어림값)
   · presets: 빠른 선택 3종(전+떡국떡+나물 · 갈비찜+잡채+만두 · 남은 전 모음) — 누르면 items 가 바로 선택됩니다.
   · featured: 아무것도 고르지 않았을 때 먼저 보여 주는 대표 활용 레시피 6선(남은 음식 5갈래를 골고루).
   · 조리 시간·칼로리는 일반 가정 조리 기준 어림값이에요.
   · 냉장고 파먹기(leftover: 재료 27종·일반 레시피 71종)와는 다른,
     명절 음식 전용 데이터입니다.
   ========================================================= */
window.HLEFT_DATA = {
  version: "2026.12.27",
  updated: "2026-12-27",

  categories: [
    { id: "jeon", label: "전·부침", emoji: "🍳", hint: "동태전·육전·동그랑땡·호박전" },
    { id: "namul", label: "나물", emoji: "🥬", hint: "시금치·고사리·도라지·콩나물" },
    { id: "tteok", label: "떡", emoji: "🍚", hint: "떡국떡·가래떡" },
    { id: "main", label: "주찬·고기", emoji: "🍖", hint: "갈비찜·수육·잡채·만두" },
    { id: "dessert", label: "후식", emoji: "🍐", hint: "약과·배" }
  ],

  items: [
    { id: "dongtaejeon", name: "동태전", emoji: "🐟", cat: "jeon" },
    { id: "yukjeon", name: "육전", emoji: "🥩", cat: "jeon" },
    { id: "donggeurangttaeng", name: "동그랑땡", emoji: "🍳", cat: "jeon" },
    { id: "hobakjeon", name: "호박전", emoji: "🎃", cat: "jeon" },
    { id: "sigeumchi", name: "시금치나물", emoji: "🥬", cat: "namul" },
    { id: "gosari", name: "고사리나물", emoji: "🌿", cat: "namul" },
    { id: "doraji", name: "도라지나물", emoji: "🪴", cat: "namul" },
    { id: "kongnamul", name: "콩나물무침", emoji: "🌱", cat: "namul" },
    { id: "tteokguktteok", name: "떡국떡", emoji: "🍚", cat: "tteok" },
    { id: "garatteok", name: "가래떡", emoji: "🥖", cat: "tteok" },
    { id: "galbijjim", name: "갈비찜", emoji: "🍖", cat: "main" },
    { id: "suyuk", name: "수육", emoji: "🥩", cat: "main" },
    { id: "japchae", name: "잡채", emoji: "🍜", cat: "main" },
    { id: "mandu", name: "만두", emoji: "🥟", cat: "main" },
    { id: "yakgwa", name: "약과·한과", emoji: "🍘", cat: "dessert" },
    { id: "bae", name: "배", emoji: "🍐", cat: "dessert" }
  ],

  kinds: [
    { id: "all", label: "전체" },
    { id: "rice", label: "밥·덮밥" },
    { id: "soup", label: "국·찌개" },
    { id: "tteok", label: "떡·면" },
    { id: "side", label: "반찬" },
    { id: "snack", label: "간식·후식" }
  ],

  /* 빠른 선택(프리셋) 3종 — 누르면 남은 음식이 바로 골라집니다. */
  presets: [
    { id: "classic", label: "전+떡국떡+나물", items: ["dongtaejeon", "tteokguktteok", "sigeumchi"] },
    { id: "main", label: "갈비찜+잡채+만두", items: ["galbijjim", "japchae", "mandu"] },
    { id: "jeon", label: "남은 전 모음", items: ["dongtaejeon", "yukjeon", "donggeurangttaeng", "hobakjeon"] }
  ],

  /* 아무것도 고르지 않았을 때 먼저 보여 주는 대표 활용 레시피 6선 — 전·나물·떡·주찬·후식 5갈래를 골고루. */
  featured: ["hl-jeon-tteokbokki", "hl-namul-bibimbap", "hl-tteokguk", "hl-galbijjim-bokkeumbap", "hl-garae-gui", "hl-yakgwa-yogurt"],

  recipes: [
    /* ---------------- 전·부침 활용 ---------------- */
    {
      id: "hl-jeon-bokkeumbap", name: "전 채소 볶음밥", emoji: "🍚", kind: "rice", time: 12, level: "초간단", servings: "1인분", kcal: 470,
      uses: ["*jeon"], extra: ["밥 1공기", "대파 1/2대", "양파 1/4개", "간장 1작은술"],
      steps: ["남은 전과 대파·양파를 먹기 좋게 1cm 크기로 썰어요", "기름 두른 팬에 밥과 채소를 넣고 3분 볶아요", "간장·후추로 간하고 김가루를 뿌려요"],
      tip: "전 종류가 섞여도 맛있어요. 밥은 찬밥이 더 잘 볶아져요."
    },
    {
      id: "hl-jeon-tteokbokki", name: "떡볶이에 남은 전 토핑", emoji: "🌶️", kind: "tteok", time: 15, level: "보통", servings: "2인분", kcal: 620,
      uses: ["tteokguktteok", "*jeon"], extra: ["떡볶이 소스(또는 고추장 2큰술·설탕 1큰술)", "어묵 2장", "대파 1/2대", "삶은 달걀(선택)"],
      steps: ["떡을 찬물에 10분 불리고 전은 한입 크기로 썰어요", "냄비에 물 500ml와 소스, 떡·어묵을 넣고 8분 끓여요", "불을 줄이고 전과 대파를 넣어 2분 더 끓여요"],
      tip: "전을 마지막에 넣으면 부슬거리지 않고 국물을 흡수해요."
    },
    {
      id: "hl-dongtaejeon-jjigae", name: "동태전 매운 두부찌개", emoji: "🍲", kind: "soup", time: 15, level: "보통", servings: "2인분", kcal: 380,
      uses: ["dongtaejeon"], extra: ["두부 1/2모", "대파 1/2대", "고추장 1큰술", "된장 1작은술", "양파 1/4개"],
      steps: ["두부와 채소를 한입 크기로 썰어요", "냄비에 물 500ml와 고추장·된장을 풀고 두부·양파를 7분 끓여요", "동태전과 대파를 넣고 3분만 더 끓여요"],
      tip: "동태전은 마지막에 넣어야 부서지지 않아요."
    },
    {
      id: "hl-yukjeon-deopbap", name: "육전 간장 달걀덮밥", emoji: "🍳", kind: "rice", time: 10, level: "초간단", servings: "1인분", kcal: 610,
      uses: ["yukjeon"], extra: ["밥 1공기", "달걀 2개", "대파 약간", "간장 1큰술", "참기름"],
      steps: ["육전을 한입 크기로 썰고 대파를 송송 썰어요", "팬에 육전을 살짝 데우고 달걀물을 부어 반쯤 익혀요", "밥 위에 올리고 간장·참기름을 둘러요"],
      tip: "육전에 이미 간이 있어 간장은 조금만 넣으세요."
    },
    {
      id: "hl-donggeurang-curry", name: "동그랑땡 카레밥", emoji: "🍛", kind: "rice", time: 15, level: "보통", servings: "1인분", kcal: 640,
      uses: ["donggeurangttaeng"], extra: ["밥 1공기", "카레가루 1인분(2큰술)", "감자·양파·당근 조금", "물 300ml"],
      steps: ["채소와 동그랑땡을 한입 크기로 썰어요", "팬에 채소를 볶다가 물과 카레가루를 넣고 5분 끓여요", "동그랑땡을 넣고 2분 부드러워질 때까지 끓여 밥에 곁들여요"],
      tip: "동그랑땡이 카레 국물을 흡수해 속까지 따뜻해져요."
    },
    {
      id: "hl-hobakjeon-deopbap", name: "호박전 양념장 덮밥", emoji: "🍚", kind: "rice", time: 8, level: "초간단", servings: "1인분", kcal: 520,
      uses: ["hobakjeon"], extra: ["밥 1공기", "고추장 1큰술", "간장 1작은술", "참기름", "깨소금"],
      steps: ["호박전을 먹기 좋게 썰고 팬에 살짝 데워요", "고추장·간장·참기름·깨를 섞어 양념장을 만들어요", "밥 위에 호박전을 올리고 양념장을 뿌려요"],
      tip: "양념장은 밥 위에 조금씩 올려 비벼 먹으면 돼요."
    },

    /* ---------------- 나물 활용 ---------------- */
    {
      id: "hl-namul-bibimbap", name: "남은 나물 비빔밥", emoji: "🍚", kind: "rice", time: 10, level: "초간단", servings: "1인분", kcal: 520,
      uses: ["*namul"], extra: ["밥 1공기", "달걀 1개(프라이)", "고추장 1큰술", "참기름", "김가루"],
      steps: ["남은 나물을 팬에 살짝 데워요", "밥 위에 나물과 달걀 프라이를 올려요", "고추장·참기름을 넣고 비벼요"],
      tip: "나물이 차가우면 1분만 데우면 향이 살아나요."
    },
    {
      id: "hl-sigeumchi-doenjangguk", name: "시금치 된장국", emoji: "🥣", kind: "soup", time: 10, level: "초간단", servings: "2인분", kcal: 120,
      uses: ["sigeumchi"], extra: ["된장 1큰술", "두부 1/4모", "멸치·다시마 육수 500ml", "대파 약간"],
      steps: ["육수를 끓이고 된장을 풀어요", "두부와 대파를 넣고 3분 끓여요", "시금치나물을 넣고 1~2분만 데워요"],
      tip: "시금치는 오래 끓이면 물러져요. 마지막에 넣으세요."
    },
    {
      id: "hl-gosari-doenjangjjigae", name: "고사리 된장찌개", emoji: "🍲", kind: "soup", time: 15, level: "보통", servings: "2인분", kcal: 210,
      uses: ["gosari"], extra: ["된장 1.5큰술", "두부 1/2모", "애호박 1/4개", "청양고추 1개", "육수 500ml"],
      steps: ["육수에 된장을 풀고 두부·애호박을 넣어요", "고사리나물을 넣고 8분 끓여요", "청양고추를 넣고 2분 더 끓여요"],
      tip: "고사리나물은 양념이 있어 간을 보고 된장을 조절하세요."
    },
    {
      id: "hl-doraji-japchae", name: "도라지 잡채", emoji: "🍜", kind: "side", time: 20, level: "보통", servings: "2인분", kcal: 360,
      uses: ["doraji"], extra: ["당면 100g", "당근 1/4개", "양파 1/4개", "간장 2큰술", "설탕 1큰술", "참기름"],
      steps: ["당면을 15분 불려 끓는 물에 5분 삶아요", "팬에 당근·양파를 볶다가 당면·도라지나물·간장·설탕을 넣어요", "참기름을 두르고 2분 볶아요"],
      tip: "도라지나물의 쌉싸름한 맛이 잡채에 잘 어울려요."
    },
    {
      id: "hl-kongnamul-gukbap", name: "콩나물 국밥", emoji: "🍲", kind: "soup", time: 12, level: "초간단", servings: "1인분", kcal: 430,
      uses: ["kongnamul"], extra: ["밥 1공기", "멸치·다시마 육수 600ml", "달걀 1개", "청양고추", "간장"],
      steps: ["육수를 끓이고 간장·소금으로 간해요", "콩나물무침을 넣고 3분 끓여요", "밥을 말아 달걀을 풀고 청양고추를 올려요"],
      tip: "콩나물무침이 이미 간이 돼 있어 소금은 조금만 넣으세요."
    },
    {
      id: "hl-namul-omelet", name: "남은 나물 계란말이", emoji: "🍳", kind: "side", time: 10, level: "초간단", servings: "1~2인분", kcal: 280,
      uses: ["*namul"], extra: ["달걀 3개", "대파 약간", "소금 한 꼬집"],
      steps: ["남은 나물을 잘게 다져요", "달걀에 나물·대파·소금을 넣어 섞어요", "약불에서 3겹으로 말아요"],
      tip: "물기가 많은 나물은 살짝 짜서 넣으면 부치기 쉬워요."
    },
    {
      id: "hl-kongnamul-bibimguksu", name: "콩나물 비빔국수", emoji: "🍜", kind: "tteok", time: 12, level: "초간단", servings: "1인분", kcal: 490,
      uses: ["kongnamul"], extra: ["소면 1인분", "고추장 1큰술", "식초 1큰술", "설탕 1작은술", "참기름"],
      steps: ["소면을 삶아 찬물에 헹궈요", "고추장·식초·설탕·참기름을 섞어 양념장을 만들어요", "국수에 콩나물무침과 양념장을 올려 비벼요"],
      tip: "콩나물무침 국물까지 조금 넣으면 양념이 잘 배어요."
    },

    /* ---------------- 떡 활용 ---------------- */
    {
      id: "hl-tteokguk", name: "남은 떡 떡국", emoji: "🍲", kind: "soup", time: 15, level: "초간단", servings: "1인분", kcal: 480,
      uses: ["*tteok"], extra: ["사골·멸치 육수 600ml", "달걀 1개", "대파 약간", "간장 1작은술", "김가루"],
      steps: ["떡을 찬물에 10분 불려요", "육수를 끓여 간장으로 간해요", "떡을 넣고 5분 끓인 뒤 달걀·대파를 올려요"],
      tip: "떡이 이미 불었으면 끓이는 시간을 2분 줄이세요."
    },
    {
      id: "hl-garae-gui", name: "가래떡 떡꼬치 구이", emoji: "🍢", kind: "snack", time: 8, level: "초간단", servings: "1인분", kcal: 320,
      uses: ["garatteok"], extra: ["고추장 1큰술", "물엿(올리고당) 1큰술", "케첩 1작은술", "참깨"],
      steps: ["가래떡을 4cm로 썰어 꼬치나 팬에 올려요", "약불에서 겉이 노릇해질 때까지 굽어요", "고추장·물엿·케첩을 섞어 바르고 깨를 뿌려요"],
      tip: "떡이 마르면 물에 5분 담갔다 구우세요."
    },
    {
      id: "hl-tteok-pizza", name: "떡국떡 미니 떡피자", emoji: "🍕", kind: "snack", time: 12, level: "초간단", servings: "1인분", kcal: 380,
      uses: ["tteokguktteok"], extra: ["모차렐라 치즈", "토마토소스 2큰술", "페퍼로니·옥수수(선택)"],
      steps: ["떡을 5분 데쳐 납작하게 펴요", "토마토소스와 치즈를 올려요", "전자레인지 2분(또는 팬 약불 5분) 녹여요"],
      tip: "떡을 미리 데치면 치즈가 녹을 때까지 쫄깃해요."
    },
    {
      id: "hl-tteok-manduguk", name: "떡만둣국", emoji: "🥟", kind: "soup", time: 15, level: "초간단", servings: "1인분", kcal: 560,
      uses: ["*tteok", "mandu"], extra: ["사골·멸치 육수 600ml", "대파 약간", "간장 1작은술", "김가루"],
      steps: ["육수를 끓이고 떡과 만두를 넣어요", "만두가 떠오르면 3분 더 끓여요", "대파·간장·김가루로 마무리해요"],
      tip: "만두가 터지지 않게 중불에서 끓이세요."
    },
    {
      id: "hl-garae-curry", name: "가래떡 카레", emoji: "🍛", kind: "rice", time: 15, level: "보통", servings: "1인분", kcal: 590,
      uses: ["garatteok"], extra: ["카레가루", "밥 1공기", "양파·당근", "물 300ml"],
      steps: ["가래떡을 2cm로 썰고 채소를 볶아요", "물과 카레가루를 넣고 5분 끓여요", "떡을 넣고 3분 더 끓여요"],
      tip: "떡이 국물을 흡수하니 카레는 묽게 시작하세요."
    },
    {
      id: "hl-rabokki", name: "떡국떡 라볶이", emoji: "🍜", kind: "tteok", time: 15, level: "보통", servings: "2인분", kcal: 690,
      uses: ["*tteok"], extra: ["라면 1개", "떡볶이 소스", "어묵 2장", "대파 1/2대", "삶은 달걀(선택)"],
      steps: ["떡을 불리고 라면은 끓는 물에 절반만 삶아요", "냄비에 물 500ml와 떡볶이 소스를 넣고 떡·어묵을 6분 끓여요", "라면과 대파를 넣고 2분 더 끓여요"],
      tip: "라면을 먼저 반만 삶아야 면이 불지 않아요."
    },

    /* ---------------- 주찬·고기 활용 ---------------- */
    {
      id: "hl-galbijjim-bokkeumbap", name: "갈비찜 양념 볶음밥", emoji: "🍚", kind: "rice", time: 12, level: "초간단", servings: "1인분", kcal: 540,
      uses: ["galbijjim"], extra: ["밥 1공기", "대파 약간", "김가루", "참기름"],
      steps: ["갈비찜 고기를 살 발라내고 양념 국물은 남겨요", "팬에 밥과 양념 2~3큰술을 넣어 3분 볶아요", "고기·대파·김가루·참기름을 넣어 마무리해요"],
      tip: "양념이 짜니 간장은 넣지 않아도 돼요."
    },
    {
      id: "hl-galbijjim-dangmyeon", name: "갈비찜 살 당면볶이", emoji: "🍜", kind: "side", time: 20, level: "보통", servings: "2인분", kcal: 420,
      uses: ["galbijjim"], extra: ["당면 100g", "버섯 한 줌", "간장 1큰술", "설탕 1작은술"],
      steps: ["당면을 15분 불려 5분 삶아요", "갈비찜 양념과 고기, 버섯을 팬에 넣어 볶아요", "당면을 넣고 국물이 배도록 3분 볶아요"],
      tip: "양념이 남아 있으면 물 3큰술을 넣어 윤기 나게 볶아요."
    },
    {
      id: "hl-suyuk-kimchijjigae", name: "수육 김치찌개", emoji: "🍲", kind: "soup", time: 15, level: "초간단", servings: "2인분", kcal: 310,
      uses: ["suyuk"], extra: ["잘 익은 김치 1컵", "두부 1/2모", "대파 1/2대", "고춧가루 1작은술", "물 500ml"],
      steps: ["김치를 기름에 3분 볶아요", "물을 넣고 수육을 한입 크기로 썰어 넣어요", "두부·대파를 넣고 7분 끓여요"],
      tip: "수육 국물을 넣으면 맛이 더 깊어요."
    },
    {
      id: "hl-suyuk-naengchae", name: "수육 냉채 (겨자·배)", emoji: "🥗", kind: "side", time: 10, level: "초간단", servings: "1~2인분", kcal: 220,
      uses: ["suyuk"], extra: ["배 또는 오이 1/4개", "겨자 1작은술", "식초 1큰술", "설탕 1큰술", "소금"],
      steps: ["수육과 배를 가늘게 채 썰어요", "겨자·식초·설탕·소금을 섞어요", "수육과 배를 버무리고 잠시 냉장해요"],
      tip: "남은 명절 배를 곁들이면 아삭한 맛이 살아나요."
    },
    {
      id: "hl-japchae-bokkeumbap", name: "잡채 볶음밥", emoji: "🍚", kind: "rice", time: 10, level: "초간단", servings: "1인분", kcal: 520,
      uses: ["japchae"], extra: ["밥 1공기", "달걀 1개", "대파 약간", "참기름"],
      steps: ["잡채를 잘게 썰어요", "팬에 잡채와 밥을 3분 볶아요", "달걀·대파·참기름을 넣어 마무리해요"],
      tip: "잡채 양념이 있어 간은 간장 한 방울이면 충분해요."
    },
    {
      id: "hl-japchae-omelet", name: "잡채 계란말이", emoji: "🍳", kind: "side", time: 12, level: "초간단", servings: "1~2인분", kcal: 330,
      uses: ["japchae"], extra: ["달걀 3개", "대파 약간", "소금 한 꼬집"],
      steps: ["잡채를 잘게 다져요", "달걀에 잡채·대파·소금을 섞어요", "약불에서 3겹으로 말아요"],
      tip: "잡채가 이미 익어 있어 달걀만 익히면 돼요."
    },
    {
      id: "hl-mandu-guk", name: "만둣국", emoji: "🥟", kind: "soup", time: 12, level: "초간단", servings: "1인분", kcal: 420,
      uses: ["mandu"], extra: ["육수 600ml", "대파 약간", "간장 1작은술", "김가루"],
      steps: ["육수를 끓이고 간장으로 간해요", "만두를 넣고 떠오를 때까지 5분 끓여요", "대파·김가루를 올려요"],
      tip: "냉동 만두는 끓는 육수에 바로 넣어도 돼요."
    },
    {
      id: "hl-mandu-kimchijjigae", name: "만두 김치찌개", emoji: "🍲", kind: "soup", time: 15, level: "초간단", servings: "2인분", kcal: 350,
      uses: ["mandu"], extra: ["김치 1컵", "두부 1/2모", "대파 1/2대", "물 500ml"],
      steps: ["김치를 기름에 볶다가 물을 넣어요", "만두를 넣고 5분 끓여요", "두부·대파를 넣고 3분 더 끓여요"],
      tip: "만두가 터지지 않게 국물이 끓으면 중불로 줄이세요."
    },

    /* ---------------- 후식·한과 활용 ---------------- */
    {
      id: "hl-yakgwa-yogurt", name: "약과 요거트 볼", emoji: "🍨", kind: "snack", time: 5, level: "초간단", servings: "1인분", kcal: 380,
      uses: ["yakgwa"], extra: ["그릭요거트 1컵", "견과·시리얼 조금", "꿀(선택)"],
      steps: ["약과를 한입 크기로 부서요", "요거트에 약과·견과를 올려요", "꿀을 살짝 뿌려요"],
      tip: "약과가 달아 꿀은 생략해도 돼요."
    },
    {
      id: "hl-bae-suk", name: "배숙 (생강·계핏가루)", emoji: "🍵", kind: "snack", time: 20, level: "보통", servings: "2인분", kcal: 140,
      uses: ["bae"], extra: ["생강 3쪽", "계핏가루 약간", "꿀(또는 설탕) 1큰술", "물 500ml"],
      steps: ["배를 껍질째 썰고 생강은 편으로 썰어요", "물에 배·생강을 넣고 15분 끓여요", "꿀과 계핏가루를 넣어요"],
      tip: "배 껍질을 함께 끓이면 향이 좋아요."
    },
    {
      id: "hl-bae-salad", name: "배 샐러드", emoji: "🥗", kind: "snack", time: 8, level: "초간단", servings: "1~2인분", kcal: 160,
      uses: ["bae"], extra: ["사과(또는 오이)", "요거트 드레싱", "견과"],
      steps: ["배와 사과를 한입 크기로 썰어요", "요거트 드레싱에 버무려요", "견과를 뿌려요"],
      tip: "먹기 직전에 버무려야 물이 안 나와요."
    }
  ]
};
