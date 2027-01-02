/* =========================================================
   오늘수저 — 오늘 뭐 먹지·식비 절약 1분 진단기 (MEALCHECK_DATA · MealCheck)
   ---------------------------------------------------------
   · meal-check.html 전용 스크립트입니다. 다른 앱 모드와 독립적으로 동작해요.
   · 입력: 인원(1인·2인·3~4인) · 한 끼 예산(1인 기준, 원) · 보유 조리도구
           (에어프라이어·전자레인지·가스·인덕션·무조리) · 상황(초스피드·다이어트·단백질·집밥·냉털)
           + 원클릭 프리셋 6종. 입력은 브라우저(localStorage menuPicker.mealCheck.v1)에만 저장합니다.
   · 출력: 조건에 맞는 추천 메뉴·조합 3가지, 1인 원가와 선택 인원 총원가,
           외식 기준가 대비 절약액(한 끼·월 30끼·연 365끼 — 하루 1끼 기준), 관련 오늘수저 도구 링크.
   · 사진: 추천 3가지마다 assets/photos/{photo}.webp 실제 음식 사진(사이트 보유 273장 재사용, 외부 요청 0)을
          16:10 카드(.mc-reco__media · width/height 명시로 CLS 0 · onerror 시 SVG 플레이스홀더)로 보여 주고,
          첫 화면에는 지금 조건의 추천 3가지를 작은 사진 카드(#mc-peek)로 미리 보여 줍니다.
   · 공유 링크: ?p=1인|2인|p4&b=예산&t=도구,도구&s=상황 — 주소만 복사해도 같은 조건이 복원됩니다.

   데이터 기준 (모두 2026년 서울·수도권 대략값 · 원 단위 반올림)
   · 집밥 14종 원가·외식가·시간: HOME_DATA(집밥 vs 외식 비교기)의 grocery(1인 재료비)·out(외식·배달)·minutes.
     kcal·단백질: MENU_DATA kcal 범위 중간값 · NUTRITION_DATA(단백질 g, 탄수 g, 지방 g).
   · 편의점 조합: CVS_DATA.items 가격·kcal·단백질 합산(2026 수도권 대략값), 조합 구성은 CVS_DATA.combos와 동일
     (참치마요 김밥+어묵 · 닭가슴살 스테이크+삶은 계란 · 삼각김밥 2개+김치 컵라면 · 닭가슴살 샐러드+삶은 계란+생수 ·
     닭가슴살 스테이크+그릭요거트+제로콜라 · 햄치즈 샌드위치+바나나맛 우유 · 편의점 도시락(김치제육)+김치 컵라면).
     도시락 조리 시간: MWATT_DATA 프리셋(편의점 도시락 700W 2분 30초).
   · 에어프라이어: AIRFRYER_DATA·picker-core.airfryerCalc 기준 1인분 보통 두께 온도·시간
     (냉동 군만두 190°C 8분 · 닭가슴살 180°C 16분 · 닭다리살 180°C 24분 · 연어 180°C 10분 · 두부 190°C 10분 · 고구마 200°C 28분).
     재료 단가: PROTEIN_DATA(닭가슴살 1kg 10,900원 → 150g 1,635원 · 닭다리살 1kg 8,900원 → 200g 1,780원 ·
     연어 200g 9,900원 → 100g 4,950원 · 두부 1모 300g 3,400원 → 반 모 1,700원 · 계란 1개 230원),
     CVS_DATA(군고구마 2,000원 · 냉동만두 5개 2,800원 · 김치 컵라면 1,400원).
   · 냉털 레시피 6종: LEFTOVER_DATA.recipes의 time·kcal. 원가는 밥 1공기 330원 · 김치 100g 500원 ·
     계란 1개 230원(PROTEIN_DATA) · 참치캔 2,800원(PROTEIN_DATA) · 두부 반 모 1,700원 ·
     토마토 2개 2,000원 · 버섯 150g 1,500원 · 버터 15g 400원 · 양념·기름 150~250원의 대략 단가 합산.
   · 밀프렙 3종: MEALPREP_DATA 테마 costPerMeal(고단백 3,600원 · 저탄수 4,300원 · 가성비 한식 2,400원/끼).
   · 외식 기준가: 같은 메뉴의 HOME_DATA out이 있으면 그 값, 없으면 외식 1끼 평균 10,000원
     (오늘수저 식비 절약 시뮬레이터·밀프렙 계산기와 같은 기본값, MEALPREP_DATA.eatOutPrice).
   ========================================================= */
window.MEALCHECK_DATA = {
  version: "2027.01.02",
  updated: "2027-01-02",

  outAvg: 10000,
  outNote: "외식 1끼 평균 10,000원 — 오늘수저 식비 절약 시뮬레이터·밀프렙 계산기와 같은 기본값",
  monthMeals: 30,   /* 하루 1끼씩 한 달 30끼 기준 */
  yearMeals: 365,

  budget: { min: 1000, max: 50000, step: 500, def: 5000 },

  people: [
    { id: "p1", label: "1인", n: 1, note: "" },
    { id: "p2", label: "2인", n: 2, note: "" },
    { id: "p4", label: "3~4인", n: 3, note: "3~4인은 3인 기준으로 계산해요. 4인이면 예산·원가를 4/3배로 보세요." }
  ],

  tools: [
    { id: "airfryer", label: "에어프라이어", note: "굽기 — 냉동식품·고기·채소" },
    { id: "microwave", label: "전자레인지", note: "데우기·간단 조리" },
    { id: "stove", label: "가스·인덕션", note: "팬·냄비 조리" },
    { id: "none", label: "무조리", note: "도구 없이 바로 — 편의점·샐러드" }
  ],

  situations: [
    { id: "speed", label: "초스피드", note: "15분 안에 끝" },
    { id: "protein", label: "다이어트·단백질", note: "단백질 위주로" },
    { id: "home", label: "집밥", note: "제대로 한 끼" },
    { id: "leftover", label: "냉털", note: "남은 재료로" }
  ],

  /* 원클릭 프리셋 6종 — 누르면 인원·예산·도구·상황이 한 번에 채워집니다. */
  presets: [
    { id: "solo-5k-speed", label: "자취 5천원 초스피드", people: "p1", budget: 5000, tools: ["microwave", "airfryer"], situation: "speed" },
    { id: "afterwork-airfryer", label: "퇴근 후 에어프라이어", people: "p1", budget: 8000, tools: ["airfryer"], situation: "home" },
    { id: "two-10k-home", label: "2인 만원 집밥", people: "p2", budget: 5000, tools: ["stove", "microwave"], situation: "home" },
    { id: "diet-protein", label: "다이어트 단백질", people: "p1", budget: 8000, tools: ["airfryer", "microwave", "stove"], situation: "protein" },
    { id: "nocook-cvs", label: "무조리 편의점", people: "p1", budget: 6000, tools: ["none"], situation: "speed" },
    { id: "weekend-leftover", label: "주말 냉털", people: "p2", budget: 6000, tools: ["stove", "microwave", "airfryer"], situation: "leftover" }
  ],

  /* 추천 메뉴 35종
     sit: 상황 태그 · tools: 필요한 조리도구(none=무조리) · min: 조리·데우기 분
     cost: 1인 재료 원가(원) · out: 같은 메뉴 외식·배달 1인 기준(원, outOwn=true면 HOME_DATA 실측)
     kcal · protein: 1인분 대략값(null이면 표시하지 않음)
     photo: assets/photos/{photo} 실제 음식 사진 파일명(640×420 WebP, 사이트 보유 273장 재사용 · 외부 이미지 0)
       · 같은 메뉴 사진이 있으면 그 사진 그대로(김치찌개·된장찌개·제육볶음·파스타·카레라이스·비빔밥·삼겹살·떡볶이·
         부대찌개·오므라이스·스테이크덮밥·닭가슴살 샐러드·우동).
       · 조합·변형 메뉴는 주 재료에 가장 가까운 실제 메뉴 사진으로 대표 매핑(예: 편의점 도시락 → convenience-lunchbox,
         참치마요 김밥 → gimbap, 냉동 군만두 → gun-mandu, 두부간장밥 → mapo-deopbap, 버섯 버터밥 → risotto).
       · 사진 파일이 없거나 로드에 실패하면 화면은 SVG 접시 플레이스홀더로 대체합니다. */
  meals: [
    /* ---------- 집밥 (HOME_DATA 14종) ---------- */
    { id: "kimchi-jjigae", name: "김치찌개", emoji: "🍲", photo: "kimchi-jjigae.webp", sit: ["home", "leftover"], tools: ["stove"], min: 40, cost: 4200, out: 10000, outOwn: true, kcal: 525, protein: 32,
      desc: "잘 익은 김치와 돼지고기·두부를 넣고 끓이는 국물 한 냄비. 밥 두 공기가 사라져요.", tip: "김치 국물을 한 국자 넣으면 간이 따로 필요 없어요.", link: "broth-ratio.html" },
    { id: "doenjang-jjigae", name: "된장찌개", emoji: "🍲", photo: "doenjang-jjigae.webp", sit: ["home"], tools: ["stove"], min: 35, cost: 3500, out: 9000, outOwn: true, kcal: 450, protein: 20,
      desc: "된장·두부·애호박만 있으면 35분에 끓는 집밥 기본 찌개.", tip: "된장은 국물 500ml에 크게 한 숟갈이 기준이에요.", link: "broth-ratio.html" },
    { id: "jeyuk-bokkeum", name: "제육볶음", emoji: "🍖", photo: "jeyuk-bokkeum.webp", sit: ["home"], tools: ["stove"], min: 45, cost: 5200, out: 11000, outOwn: true, kcal: 725, protein: 32,
      desc: "고추장 양념에 돼지고기·양파를 볶아 밥 위에 올리는 든든한 한 끼.", tip: "고춧가루 2 : 간장 2 : 설탕 1 비율이면 양념이 실패하지 않아요.", link: "seasoning-ratio.html" },
    { id: "pasta", name: "파스타", emoji: "🍝", photo: "pasta.webp", sit: ["home"], tools: ["stove"], min: 30, cost: 5800, out: 15000, outOwn: true, kcal: 750, protein: 22,
      desc: "마트 파스타면과 소스로 30분에 끝내는 집 파스타 — 같은 메뉴 외식은 15,000원.", tip: "면 삶는 물 1L에 소금 10g, 삶는 시간은 포장 시간보다 1분 짧게요.", link: "pasta-guide.html" },
    { id: "curry", name: "카레라이스", emoji: "🍛", photo: "curry.webp", sit: ["home", "leftover"], tools: ["stove"], min: 35, cost: 3800, out: 10000, outOwn: true, kcal: 725, protein: 18,
      desc: "카레 가루 한 봉지로 3~4끼를 해결하는 가성비 집밥. 남은 밥에도 잘 어울려요.", tip: "감자·당근은 작게 썰수록 빨리 익어요.", link: "rice-ratio.html" },
    { id: "bibimbap", name: "비빔밥", emoji: "🥗", photo: "bibimbap.webp", sit: ["home", "leftover"], tools: ["stove"], min: 30, cost: 4200, out: 10000, outOwn: true, kcal: 650, protein: 22,
      desc: "남은 나물·고기·달걀을 밥에 올리고 비비면 냉장고 정리도 되는 한 그릇.", tip: "고추장 1큰술에 참기름 1작은술이 기본 양념이에요.", link: "leftover.html" },
    { id: "samgyeopsal", name: "삼겹살", emoji: "🥓", photo: "samgyeopsal.webp", sit: ["home"], tools: ["stove", "airfryer"], min: 35, cost: 9000, out: 18000, outOwn: true, kcal: 900, protein: 42,
      desc: "팬에 구워도, 에어프라이어 180°C 20분으로 구워도 되는 고기 한 끼.", tip: "에어프라이어에선 소금·후추를 뿌리고 중간에 한 번만 뒤집어요.", link: "airfryer-guide.html" },
    { id: "salad", name: "샐러드", emoji: "🥗", photo: "salad.webp", sit: ["home", "speed", "protein"], tools: ["none"], min: 15, cost: 5000, out: 9500, outOwn: true, kcal: 350, protein: 20,
      desc: "씻어서 담으면 끝 — 칼 없이도 15분이면 되는 가벼운 한 끼.", tip: "닭가슴살·삶은 계란·두부 중 하나만 더하면 단백질이 채워져요.", link: "protein.html" },
    { id: "tteokbokki", name: "떡볶이", emoji: "🌶️", photo: "tteokbokki.webp", sit: ["home"], tools: ["stove"], min: 25, cost: 3200, out: 7000, outOwn: true, kcal: 525, protein: 11,
      desc: "떡·어묵·양념으로 25분 — 분식집 7,000원을 3,200원에.", tip: "물 400ml에 고추장 2큰술·고춧가루 1큰술·설탕 1큰술이 기본 비율이에요.", link: "seasoning-ratio.html" },
    { id: "budae-jjigae", name: "부대찌개", emoji: "🍲", photo: "budae-jjigae.webp", sit: ["home", "leftover"], tools: ["stove"], min: 45, cost: 6200, out: 14000, outOwn: true, kcal: 750, protein: 32,
      desc: "남은 햄·소시지·김치를 한 냄비에 넣고 끓이는 냉장고 정리 찌개.", tip: "라면 사리를 넣으면 한 냄비로 두 끼가 돼요.", link: "broth-ratio.html" },
    { id: "omurice", name: "오므라이스", emoji: "🍳", photo: "omurice.webp", sit: ["home", "leftover"], tools: ["stove"], min: 30, cost: 3500, out: 11000, outOwn: true, kcal: 825, protein: 24,
      desc: "남은 밥을 케첩에 볶아 달걀로 감싸는 30분 한 그릇.", tip: "달걀은 약불에서 반쯤 익었을 때 밥을 올려야 부서지지 않아요.", link: "leftover.html" },
    { id: "steak-deopbap", name: "스테이크덮밥", emoji: "🥩", photo: "steak-deopbap.webp", sit: ["home", "protein"], tools: ["stove"], min: 40, cost: 7500, out: 15000, outOwn: true, kcal: 825, protein: 43,
      desc: "고기 한 근이면 2~3끼 — 밥 위에 올리면 단백질 43g의 든든한 한 끼.", tip: "고기는 굽고 나서 3~5분 쉬었다가 썰어야 육즙이 빠지지 않아요.", link: "protein.html" },
    { id: "chicken-breast-salad", name: "닭가슴살 샐러드", emoji: "🥗", photo: "chicken-breast-salad.webp", sit: ["protein", "speed"], tools: ["none"], min: 20, cost: 6000, out: 11000, outOwn: true, kcal: 400, protein: 38,
      desc: "닭가슴살과 채소를 한 그릇에 — 단백질 38g에 400kcal.", tip: "닭가슴살은 삶거나 에어프라이어 180°C 16분이면 촉촉해요.", link: "airfryer-guide.html" },
    { id: "udon", name: "우동", emoji: "🍜", photo: "udon.webp", sit: ["home"], tools: ["stove"], min: 25, cost: 3600, out: 9500, outOwn: true, kcal: 550, protein: 14,
      desc: "냉동·건면 우동에 국물을 부으면 25분 — 외식 9,500원을 3,600원에.", tip: "국물은 육수 1 : 간장 1 : 맛술 1 비율이 기본이에요.", link: "broth-ratio.html" },

    /* ---------- 편의점·전자레인지 (CVS_DATA 가격·kcal·단백질 합산) ---------- */
    { id: "cvs-gimbap-eomuk", name: "참치마요 김밥 + 어묵 2꼬치", emoji: "🍙", photo: "gimbap.webp", sit: ["speed"], tools: ["none"], min: 2, cost: 4800, out: 10000, outOwn: false, kcal: 600, protein: 22,
      desc: "편의점에서 집어 나오면 끝 — 참치마요 김밥과 어묵 2꼬치로 5천 원 이하.", tip: "어묵 국물은 컵에 담아 오면 밥알이 부드러워져요.", link: "cvs.html" },
    { id: "cvs-chicken-egg", name: "닭가슴살 스테이크 + 삶은 계란", emoji: "🍗", photo: "chicken-breast-salad.webp", sit: ["speed", "protein"], tools: ["none"], min: 2, cost: 4700, out: 10000, outOwn: false, kcal: 210, protein: 31,
      desc: "닭가슴살 스테이크와 삶은 계란 — 4,700원에 단백질 31g.", tip: "전자레인지에 30초만 데우면 따뜻하게 먹을 수 있어요.", link: "protein.html" },
    { id: "cvs-tri-ramen-kimchi", name: "삼각김밥 2개 + 김치 컵라면", emoji: "🍙", photo: "triangle-gimbap.webp", sit: ["speed"], tools: ["microwave"], min: 3, cost: 4100, out: 10000, outOwn: false, kcal: 850, protein: 22,
      desc: "참치마요·불고기 삼각김밥 2개와 김치 컵라면 — 4,100원으로 배를 든든히.", tip: "컵라면 물은 선 안쪽까지, 3분 두는 동안 김밥을 먼저 먹으면 불지 않아요.", link: "cvs.html" },
    { id: "cvs-salad-egg", name: "닭가슴살 샐러드 + 삶은 계란 + 생수", emoji: "🥗", photo: "chicken-breast-salad.webp", sit: ["speed", "protein"], tools: ["none"], min: 1, cost: 6600, out: 10000, outOwn: false, kcal: 390, protein: 36,
      desc: "닭가슴살 샐러드에 삶은 계란 — 무조리로 단백질 36g.", tip: "드레싱은 반만 넣으면 칼로리를 절반으로 줄일 수 있어요.", link: "protein.html" },
    { id: "cvs-protein-set", name: "닭가슴살 스테이크 + 그릭요거트 + 제로콜라", emoji: "🍗", photo: "yogurt-smoothie.webp", sit: ["protein"], tools: ["none"], min: 1, cost: 7900, out: 10000, outOwn: false, kcal: 300, protein: 37,
      desc: "닭가슴살 스테이크·그릭요거트·제로콜라 — 7,900원에 단백질 37g.", tip: "운동 직후엔 단백질 음료보다 이 조합이 배도 덜 비워요.", link: "protein.html" },
    { id: "cvs-sandwich-milk", name: "햄치즈 샌드위치 + 바나나맛 우유", emoji: "🥪", photo: "sandwich.webp", sit: ["speed"], tools: ["none"], min: 2, cost: 4900, out: 10000, outOwn: false, kcal: 550, protein: 21,
      desc: "햄치즈 샌드위치와 바나나맛 우유 — 4,900원으로 가볍게 한 끼.", tip: "샌드위치는 바로 먹을 때가 가장 부드러워요.", link: "cvs.html" },
    { id: "mw-dosirak-ramen", name: "편의점 도시락(김치제육) + 김치 컵라면", emoji: "🍱", photo: "convenience-lunchbox.webp", sit: ["speed"], tools: ["microwave"], min: 6, cost: 6400, out: 10000, outOwn: false, kcal: 1110, protein: 35,
      desc: "편의점 도시락에 김치 컵라면 — 도시락 700W 2분 30초, 라면 3분.", tip: "도시락은 포장된 채로 데우지 말고 뚜껑을 살짝 열어요.", link: "microwave-watt.html" },

    /* ---------- 에어프라이어 (AIRFRYER_DATA 시간 · PROTEIN_DATA/CVS_DATA 단가) ---------- */
    { id: "af-gunmandu-ramen", name: "냉동 군만두 + 김치 컵라면", emoji: "🥟", photo: "gun-mandu.webp", sit: ["speed"], tools: ["airfryer"], min: 10, cost: 4200, out: 10000, outOwn: false, kcal: 730, protein: 19,
      desc: "냉동 군만두 190°C 8분에 김치 컵라면 3분 — 10분에 끝나는 분식 한 상.", tip: "만두는 겹치지 않게 펼쳐 담고, 70% 시점에 먼저 확인해요.", link: "airfryer-guide.html" },
    { id: "af-chicken-breast-goguma", name: "에어프라이어 닭가슴살 + 군고구마", emoji: "🍗", photo: "chicken-breast-salad.webp", sit: ["protein", "home"], tools: ["airfryer"], min: 28, cost: 3635, out: 10000, outOwn: false, kcal: 365, protein: 36,
      desc: "닭가슴살 180°C 16분과 군고구마 200°C 28분 — 단백질 36g의 헬스 한 끼.", tip: "고구마를 12분쯤 먼저 넣고 닭가슴살을 뒤에 넣으면 함께 끝나요.", link: "airfryer-guide.html" },
    { id: "af-chicken-leg-egg", name: "닭다리살 구이 + 삶은 계란", emoji: "🍗", photo: "dak-nalgae.webp", sit: ["protein", "home"], tools: ["airfryer"], min: 24, cost: 2010, out: 10000, outOwn: false, kcal: 392, protein: 41,
      desc: "닭다리살 구이 180°C 24분에 삶은 계란 — 단백질 41g에 392kcal.", tip: "껍질 쪽을 위로 시작해 절반 시점에 뒤집으면 노릇하게 구워져요.", link: "airfryer-guide.html" },
    { id: "af-salmon", name: "연어 에어프라이어 구이", emoji: "🐟", photo: "salmon-don.webp", sit: ["protein"], tools: ["airfryer"], min: 10, cost: 4950, out: 10000, outOwn: false, kcal: 200, protein: 20,
      desc: "연어 토막 100g을 180°C 10분 — 단백질 20g에 200kcal로 가볍게.", tip: "키친타월로 물기를 닦고 소금·후추만 뿌리면 비린내가 적어요.", link: "airfryer-guide.html" },
    { id: "af-tofu", name: "두부 에어프라이어 구이", emoji: "🍢", photo: "tofu-salad.webp", sit: ["protein", "home"], tools: ["airfryer"], min: 10, cost: 1700, out: 10000, outOwn: false, kcal: 135, protein: 14,
      desc: "두부 반 모를 190°C 10분 — 단백질 14g, 135kcal로 가벼운 한 끼.", tip: "물기를 꼭 짜고 기름을 살짝 발라야 겉이 바삭해져요.", link: "protein.html" },

    /* ---------- 냉털 (LEFTOVER_DATA 레시피 6종 · time·kcal) ---------- */
    { id: "lf-kimchi-fried-rice", name: "김치볶음밥", emoji: "🍚", photo: "haemul-bokkeumbap.webp", sit: ["leftover", "speed"], tools: ["stove"], min: 15, cost: 1300, out: 10000, outOwn: false, kcal: 520, protein: null,
      desc: "남은 밥과 김치, 달걀 하나면 15분에 끝나는 기본 볶음밥.", tip: "김치 국물 2큰술을 넣으면 간이 따로 필요 없어요.", link: "leftover.html" },
    { id: "lf-egg-fried-rice", name: "달걀볶음밥", emoji: "🍚", photo: "nasi-goreng.webp", sit: ["leftover", "speed"], tools: ["stove"], min: 12, cost: 1350, out: 10000, outOwn: false, kcal: 480, protein: null,
      desc: "남은 밥과 달걀 2개, 대파로 12분 — 가장 빠른 냉털 볶음밥.", tip: "차가운 밥이면 물 1큰술을 뿌리면 뭉치지 않아요.", link: "leftover.html" },
    { id: "lf-tuna-kimchi-rice", name: "참치 김치 덮밥", emoji: "🍚", photo: "cupbap.webp", sit: ["leftover", "speed"], tools: ["stove"], min: 10, cost: 3800, out: 10000, outOwn: false, kcal: 540, protein: null,
      desc: "참치 캔 하나와 남은 김치로 10분 — 팬 하나면 끝나요.", tip: "참치 기름을 빼면 잡내가 적고 담백해요.", link: "leftover.html" },
    { id: "lf-tofu-soy-rice", name: "두부간장밥", emoji: "🍚", photo: "mapo-deopbap.webp", sit: ["leftover", "speed"], tools: ["stove"], min: 12, cost: 2200, out: 10000, outOwn: false, kcal: 430, protein: null,
      desc: "남은 두부 반 모와 간장으로 12분 — 2,200원으로 끝나는 냉털 밥.", tip: "두부는 물기를 꼭 짜야 밥이 질어지지 않아요.", link: "leftover.html" },
    { id: "lf-tomato-egg-rice", name: "토마토 달걀덮밥", emoji: "🍚", photo: "oyakodon.webp", sit: ["leftover", "speed"], tools: ["stove"], min: 15, cost: 2900, out: 10000, outOwn: false, kcal: 510, protein: null,
      desc: "남은 토마토와 달걀 2개로 15분 — 새콤한 토마토 달걀덮밥.", tip: "달걀은 마지막에 넣어야 부드러워요.", link: "leftover.html" },
    { id: "lf-mushroom-butter-rice", name: "버섯 버터밥", emoji: "🍚", photo: "risotto.webp", sit: ["leftover"], tools: ["stove"], min: 15, cost: 2400, out: 10000, outOwn: false, kcal: 490, protein: null,
      desc: "남은 버섯과 버터로 15분 — 볶아 올리면 끝나는 버터밥.", tip: "버섯은 마른 팬에 먼저 수분을 날려야 물이 안 생겨요.", link: "leftover.html" },

    /* ---------- 밀프렙 (MEALPREP_DATA 테마 costPerMeal/끼) ---------- */
    { id: "mp-highprotein", name: "밀프렙 닭가슴살 간장덮밥", emoji: "🍱", photo: "chicken-breast-salad.webp", sit: ["protein", "home"], tools: ["microwave"], min: 3, cost: 3600, out: 10000, outOwn: false, kcal: null, protein: null,
      desc: "닭가슴살·현미밥·채소를 5일 치로 미리 만들어 두고 꺼내 먹는 도시락 — 1끼 3,600원.", tip: "한 번에 5일 치를 만들어 3일 안에 먹고 남은 건 냉동해요.", link: "mealprep.html" },
    { id: "mp-lowcarb", name: "밀프렙 저탄수 닭가슴살 시저 샐러드", emoji: "🥗", photo: "chicken-breast-salad.webp", sit: ["protein", "home"], tools: ["none"], min: 1, cost: 4300, out: 10000, outOwn: false, kcal: null, protein: null,
      desc: "미리 만들어 둔 저탄수 도시락 — 1끼 4,300원, 데우지 않아도 돼요.", tip: "드레싱은 먹기 직전에 따로 담아야 채소가 아삭해요.", link: "mealprep.html" },
    { id: "mp-budget", name: "밀프렙 가성비 한식 두부 김치찌개 도시락", emoji: "🍱", photo: "convenience-lunchbox.webp", sit: ["home"], tools: ["microwave"], min: 3, cost: 2400, out: 10000, outOwn: false, kcal: null, protein: null,
      desc: "두부 김치찌개·계란말이 도시락 등 가성비 한식 반찬 — 1끼 2,400원.", tip: "반찬은 국물과 건더기를 나눠 담으면 밥이 불지 않아요.", link: "mealprep.html" }
  ],

  /* 결과 아래 ‘이어서 쓰는 도구’ 후보 — 모두 오늘수저에 실제로 있는 페이지 (사진 경로는 photo 파일명만 저장 → 화면에서 photoBase + 파일명) */
  photoBase: "assets/photos/",
  links: {
    "unit-price.html": { title: "마트 100g당·1개당 단가 비교기", desc: "같은 재료도 단가를 비교하면 1끼 원가가 더 내려가요." },
    "monthbudget.html": { title: "월 식비 페이스·예산 소진율 계산기", desc: "이 진단의 절약액을 월 식비 목표에 넣고 남은 날 한도를 확인해요." },
    "homevs.html": { title: "집밥 vs 외식·배달 비용·시간 비교기", desc: "재료비·조리 시간을 시급으로 환산해 바꿀 가치가 있는지 따져요." },
    "airfryer-guide.html": { title: "에어프라이어 온도·시간 변환기", desc: "냉동식품·고기 24종의 온도와 시간을 인분·두께에 맞춰 계산해요." },
    "microwave-watt.html": { title: "전자레인지 와트(W) 시간 변환기", desc: "700W 기준 시간을 내 전자레인지 출력에 맞춰 바꿔요." },
    "rice-ratio.html": { title: "쌀·잡곡 밥물 비율·인분 계산기", desc: "밥 1공기 양과 물 비율을 맞추면 밥 짓는 시간도 줄어요." },
    "broth-ratio.html": { title: "국·찌개 육수 비율 계산기", desc: "멸치·다시마 육수와 국물 양을 인분에 맞춰 계산해요." },
    "seasoning-ratio.html": { title: "한식 양념 비율·계량 계산기", desc: "볶음·찌개 양념을 큰술·ml로 바로 맞춰요." },
    "pasta-guide.html": { title: "파스타 면 계량·삶기 타이머", desc: "건면 g·물·소금과 알덴테 시간을 인원에 맞춰 계산해요." },
    "leftover.html": { title: "냉장고 파먹기 레시피 추천", desc: "남은 재료를 체크하면 지금 해 먹을 수 있는 요리를 매칭률 순으로 보여줘요." },
    "expiry.html": { title: "냉장고 소비기한 관리", desc: "먼저 먹을 재료의 D-day를 챙겨 버리는 재료를 줄여요." },
    "protein.html": { title: "단백질 1g당 가성비 계산기", desc: "고단백 30종의 단백질 1g당 가격과 하루 목표 비용을 비교해요." },
    "cvs.html": { title: "편의점 꿀조합 · 1만 원 한 끼 조합기", desc: "브랜드·목적·예산으로 편의점 조합 60가지 중 하나를 뽑아요." },
    "mealprep.html": { title: "3·5일 치 밀프렙 1끼 단가 계산기", desc: "먹을 날짜와 테마로 도시락 식단·장보기 목록·1끼 단가를 정리해요." },
    "weekplan.html": { title: "주간 7일 식단 플래너", desc: "예산과 스타일만 고르면 7일 식단과 주간 식비를 정리해요." }
  }
};

/* =========================================================
   계산 로직 (MealCheck) — DOM 없이도 돌아가는 순수 함수
   ========================================================= */
(function (global) {
  "use strict";

  var MCD = global.MEALCHECK_DATA || {};
  var SIT_LABEL = { speed: "초스피드", protein: "다이어트·단백질", home: "집밥", leftover: "냉털" };
  var TOOL_LABEL = { airfryer: "에어프라이어", microwave: "전자레인지", stove: "가스·인덕션", none: "무조리" };
  var PEOPLE_IDS = ["p1", "p2", "p4"];
  var TOOL_IDS = ["airfryer", "microwave", "stove", "none"];
  var SIT_IDS = ["speed", "protein", "home", "leftover"];

  function comma(n) {
    var v = Math.round(Number(n) || 0);
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  function won(n) { return comma(n) + "원"; }
  function meals() { return MCD.meals || []; }
  function mealById(id) {
    var xs = meals();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function peopleById(id) {
    var xs = MCD.people || [];
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return xs[0];
  }
  function presetById(id) {
    var xs = MCD.presets || [];
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function budgetLimits() {
    var b = MCD.budget || {};
    return { min: Number(b.min) || 1000, max: Number(b.max) || 50000, step: Number(b.step) || 500, def: Number(b.def) || 5000 };
  }

  function clampBudget(v, fb) {
    var lim = budgetLimits();
    var n = Number(String(v == null ? "" : v).replace(/[^0-9]/g, ""));
    if (!isFinite(n) || n <= 0) n = fb == null ? lim.def : fb;
    if (n < lim.min) n = lim.min;
    if (n > lim.max) n = lim.max;
    return Math.round(n / 100) * 100;
  }

  function presetState(id) {
    var p = presetById(id) || (MCD.presets || [])[0];
    if (!p) return normalize(null);
    return normalize({ people: p.people, budget: p.budget, tools: p.tools.slice(), situation: p.situation });
  }

  function normalize(raw) {
    var s = raw || {};
    var people = PEOPLE_IDS.indexOf(s.people) > -1 ? s.people : (MCD.presets && MCD.presets[0] ? MCD.presets[0].people : "p1");
    var budget = clampBudget(s.budget == null ? (MCD.presets && MCD.presets[0] ? MCD.presets[0].budget : null) : s.budget, null);
    var tools = [];
    if (Object.prototype.toString.call(s.tools) === "[object Array]") {
      s.tools.forEach(function (t) { if (TOOL_IDS.indexOf(t) > -1 && tools.indexOf(t) === -1) tools.push(t); });
    } else if (typeof s.tools === "string") {
      s.tools.split(",").forEach(function (t) {
        t = t.replace(/^\s+|\s+$/g, "");
        if (TOOL_IDS.indexOf(t) > -1 && tools.indexOf(t) === -1) tools.push(t);
      });
    }
    /* 무조리는 단독 선택 — 다른 도구와 함께 고르면 다른 도구를 우선합니다. */
    if (tools.indexOf("none") > -1 && tools.length > 1) tools = tools.filter(function (t) { return t !== "none"; });
    if (!tools.length) tools = ["none"];
    var situation = SIT_IDS.indexOf(s.situation) > -1 ? s.situation : (MCD.presets && MCD.presets[0] ? MCD.presets[0].situation : "speed");
    return { people: people, budget: budget, tools: tools, situation: situation };
  }

  /* 상태와 같은 프리셋 id (없으면 "") */
  function presetOf(state) {
    var st = normalize(state);
    var ps = MCD.presets || [];
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i];
      if (p.people === st.people && Number(p.budget) === Number(st.budget) && p.situation === st.situation &&
          p.tools.slice().sort().join(",") === st.tools.slice().sort().join(",")) return p.id;
    }
    return "";
  }

  function toolOk(meal, tools) {
    var mt = meal.tools || [];
    if (mt.indexOf("none") > -1) return true;       /* 무조리 메뉴는 어떤 도구 조건에서도 가능 */
    if (tools.length === 1 && tools[0] === "none") return false;
    for (var i = 0; i < tools.length; i++) if (mt.indexOf(tools[i]) > -1) return true;
    return false;
  }

  /* 상황·도구에 맞는 후보 — 예산 안(in) 먼저, 예산 밖(over)은 뒤로 */
  function candidates(state) {
    var st = normalize(state);
    var list = meals().filter(function (m) {
      return (m.sit || []).indexOf(st.situation) > -1 && toolOk(m, st.tools);
    });
    var inB = list.filter(function (m) { return m.cost <= st.budget; });
    var over = list.filter(function (m) { return m.cost > st.budget; });
    return { inBudget: sortFor(inB, st.situation), overBudget: sortFor(over, st.situation) };
  }

  function sortFor(list, situation) {
    var arr = list.slice();
    arr.sort(function (a, b) {
      if (situation === "speed") {
        if (a.min !== b.min) return a.min - b.min;
        if (a.cost !== b.cost) return a.cost - b.cost;
      } else if (situation === "protein") {
        var pa = a.protein == null ? -1 : a.protein, pb = b.protein == null ? -1 : b.protein;
        if (pa !== pb) return pb - pa;
        if (a.cost !== b.cost) return a.cost - b.cost;
      } else {
        if (a.cost !== b.cost) return a.cost - b.cost;
        if (a.min !== b.min) return a.min - b.min;
      }
      return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0);
    });
    return arr;
  }

  function sortLabel(situation) {
    if (situation === "speed") return "빠른 순 → 원가 낮은 순";
    if (situation === "protein") return "단백질 많은 순 → 원가 낮은 순";
    return "원가 낮은 순 → 빠른 순";
  }

  /* 관련 오늘수저 도구 4개 — 추천 메뉴의 링크 → 상황 → 도구 순으로 고르고 겹치면 하나만 */
  function links(result) {
    var st = result.state;
    var out = [];
    function add(slug) {
      if (!slug || out.indexOf(slug) > -1) return;
      if (!(MCD.links || {})[slug]) return;
      out.push(slug);
    }
    var top = result.rows && result.rows[0];
    if (top && top.link) add(top.link);
    if (st.situation === "speed") add("cvs.html");
    if (st.situation === "protein") add("protein.html");
    if (st.situation === "home") add("homevs.html");
    if (st.situation === "leftover") add("leftover.html");
    if (st.tools.indexOf("airfryer") > -1) add("airfryer-guide.html");
    if (st.tools.indexOf("microwave") > -1) add("microwave-watt.html");
    if (st.tools.indexOf("stove") > -1) add("rice-ratio.html");
    add("monthbudget.html");
    add("unit-price.html");
    return out.slice(0, 4);
  }

  function recommend(raw) {
    var st = normalize(raw);
    var cand = candidates(st);
    var all = cand.inBudget.concat(cand.overBudget);
    var people = peopleById(st.people);
    var n = Number(people.n) || 1;
    var rows = all.slice(0, 3);
    var top = rows[0] || null;
    var res = {
      state: st, people: people, n: n,
      eligibleCount: all.length, inBudgetCount: cand.inBudget.length,
      rows: rows, top: top,
      sortLabel: sortLabel(st.situation),
      budgetTotal: st.budget * n,
      outAvg: Number(MCD.outAvg) || 10000,
      monthMeals: Number(MCD.monthMeals) || 30,
      yearMeals: Number(MCD.yearMeals) || 365
    };
    if (top) {
      var out = Number(top.out) || res.outAvg;
      var save = Math.max(0, out - top.cost);
      res.out = out;
      res.outOwn = !!top.outOwn;
      res.costTotal = top.cost * n;
      res.over = Math.max(0, top.cost - st.budget);
      res.overTotal = Math.max(0, top.cost * n - st.budget * n);
      res.savePerMeal = save;
      res.saveTotal = save * n;
      res.month = save * res.monthMeals;
      res.year = save * res.yearMeals;
      res.monthTotal = res.month * n;
      res.yearTotal = res.year * n;
    }
    res.links = links(res);
    return res;
  }

  /* 공유 주소의 쿼리 — ?p=p1&b=5000&t=microwave,airfryer&s=speed (값은 고정 토큰이라 쉼표를 그대로 둡니다) */
  function query(state) {
    var st = normalize(state);
    return "?p=" + st.people + "&b=" + st.budget + "&t=" + st.tools.join(",") + "&s=" + st.situation;
  }

  /* 주소 쿼리 → 상태 (없거나 깨진 값은 null/기본값으로) */
  function parseQuery(search) {
    var q = String(search || "");
    var i = q.indexOf("?");
    if (i > -1) q = q.slice(i + 1);
    var h = q.indexOf("#");
    if (h > -1) q = q.slice(0, h);
    if (!q) return null;
    var parts = q.split("&");
    var raw = {};
    var any = false;
    parts.forEach(function (kv) {
      var eq = kv.indexOf("=");
      if (eq < 1) return;
      var k = kv.slice(0, eq), v = kv.slice(eq + 1);
      try { v = decodeURIComponent(v.replace(/\+/g, " ")); } catch (e) { /* 그대로 */ }
      if (k === "p") { raw.people = v; any = true; }
      if (k === "b") { raw.budget = v; any = true; }
      if (k === "t") { raw.tools = v; any = true; }
      if (k === "s") { raw.situation = v; any = true; }
    });
    if (!any) return null;
    var hasPeople = raw.people && PEOPLE_IDS.indexOf(raw.people) > -1;
    var hasSit = raw.situation && SIT_IDS.indexOf(raw.situation) > -1;
    var st = normalize({ people: hasPeople ? raw.people : undefined, budget: raw.budget, tools: raw.tools, situation: hasSit ? raw.situation : undefined });
    return st;
  }

  /* 복사용 텍스트 */
  function text(result, url) {
    if (!result || !result.top) return "";
    var st = result.state, t = result.top, lines = [];
    lines.push("🍚 오늘수저 1분 진단 — " + SIT_LABEL[st.situation] + " · " + result.people.label + " · 한 끼 예산 " + won(st.budget));
    lines.push("• 추천: " + t.name + " — 1인 원가 " + won(t.cost) + " · " + t.min + "분 · " + toolNames(t.tools));
    lines.push("• " + result.people.label + " 총원가 " + won(result.costTotal) + " (1인 " + won(t.cost) + " × " + result.n + ")");
    lines.push("• 외식 기준 " + won(result.out) + " → 한 끼 " + won(result.savePerMeal) + " 절약 · 한 달(" + result.monthMeals + "끼) " + won(result.month) + " · 1년(" + result.yearMeals + "끼) " + won(result.year) + " (1인)");
    if (result.n > 1) lines.push("• " + result.people.label + " 합계 절약 — 한 달 " + won(result.monthTotal) + " · 1년 " + won(result.yearTotal));
    if (t.protein != null || t.kcal != null) {
      lines.push("• 영양(1인분 대략): " + (t.kcal != null ? t.kcal + "kcal" : "") + (t.kcal != null && t.protein != null ? " · " : "") + (t.protein != null ? "단백질 " + t.protein + "g" : ""));
    }
    if (result.rows.length > 1) lines.push("• 다른 추천: " + result.rows.slice(1).map(function (m) { return m.name + "(" + won(m.cost) + ")"; }).join(" · "));
    if (result.links.length) lines.push("• 이어서: " + result.links.map(function (s) { return (MCD.links[s] || {}).title; }).join(" / "));
    lines.push("👉 " + (url || "https://today-food-pick.github.io/meal-check.html"));
    return lines.join("\n");
  }

  function toolNames(ids) {
    return (ids || []).map(function (id) { return TOOL_LABEL[id] || id; }).join("·");
  }

  var api = {
    comma: comma, won: won, mealById: mealById, peopleById: peopleById, presetById: presetById,
    budgetLimits: budgetLimits, clampBudget: clampBudget, presetState: presetState, normalize: normalize,
    presetOf: presetOf, toolOk: toolOk, candidates: candidates, sortLabel: sortLabel, links: links,
    recommend: recommend, query: query, parseQuery: parseQuery, text: text, toolNames: toolNames,
    SIT_LABEL: SIT_LABEL, TOOL_LABEL: TOOL_LABEL
  };
  global.MealCheck = api;

  /* =========================================================
     화면 연결 — meal-check.html (#mc-form / #mc-result) 이 있을 때만
     ========================================================= */
  if (typeof document === "undefined" || !document.getElementById || !document.getElementById("mc-form")) return;

  var LS_KEY = "menuPicker.mealCheck.v1";
  var state = presetState((MCD.presets || [])[0] ? MCD.presets[0].id : null);
  var result = null;
  var toastTimer = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function html(el, s) { if (el) el.innerHTML = s; }
  function txt(el, s) { if (el) el.textContent = s; }
  function lsGet(k) { try { return window.localStorage ? window.localStorage.getItem(k) : null; } catch (e) { return null; } }
  function lsSet(k, v) { try { if (window.localStorage) window.localStorage.setItem(k, v); } catch (e) { /* 무시 */ } }
  function toast(msg) {
    var el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.className = "toast is-show";
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.className = "toast"; }, 2800);
  }

  function presetsMarkup() {
    var cur = presetOf(state);
    return (MCD.presets || []).map(function (p) {
      var on = p.id === cur;
      return '<button type="button" class="pc-preset' + (on ? " is-active" : "") + '" data-mc-act="preset" data-id="' + esc(p.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(p.label + " 조건으로 바로 바꾸기") + '">' + esc(p.label) + "</button>";
    }).join("");
  }
  function peopleMarkup() {
    return (MCD.people || []).map(function (p) {
      var on = state.people === p.id;
      return '<button type="button" class="pc-chip' + (on ? " is-active" : "") + '" data-mc-act="people" data-value="' + esc(p.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(p.label) + "</button>";
    }).join("");
  }
  function toolsMarkup() {
    return (MCD.tools || []).map(function (t) {
      var on = state.tools.indexOf(t.id) > -1;
      return '<button type="button" class="pc-chip' + (on ? " is-active" : "") + '" data-mc-act="tool" data-value="' + esc(t.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(t.label + " — " + t.note) + '">' + esc(t.label) + "</button>";
    }).join("");
  }
  function situationMarkup() {
    return (MCD.situations || []).map(function (s) {
      var on = state.situation === s.id;
      return '<button type="button" class="pc-chip' + (on ? " is-active" : "") + '" data-mc-act="situation" data-value="' + esc(s.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(s.label + " — " + s.note) + '">' + esc(s.label) + "</button>";
    }).join("");
  }

  function fact(k, v, s) {
    return '<li class="pc-fact"><span class="pc-fact__k">' + esc(k) + '</span><span class="pc-fact__v">' + esc(v) + '</span><span class="pc-fact__s">' + esc(s) + "</span></li>";
  }

  /* 음식 사진 플레이스홀더 — 사진이 없거나 로드(onerror)에 실패하면 깨진 아이콘 대신 접시·커트러리 SVG를 보여 줍니다. */
  var PH_SVG = '<svg viewBox="0 0 64 64" width="48" height="48" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="21" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="32" cy="32" r="12" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M8 17v14a5 5 0 0 0 10 0V17M13 17v11M56 17c-4 2-7 6-7 11 0 4 2 7 7 7v12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function photoSrc(m) {
    if (!m || !m.photo) return "";
    return (MCD.photoBase || "assets/photos/") + m.photo;
  }

  /* 추천 카드 사진 — 640×420(16:10과 거의 같은 32:21) 원본을 16/10 상자에 cover로 채워 CLS 0 */
  function mediaMarkup(m, i, badge) {
    var src = photoSrc(m);
    var img = src
      ? '<img class="mc-reco__photo" src="' + esc(src) + '" alt="' + esc(m.name) + ' 음식 사진" width="640" height="420" loading="' + (i === 0 ? "eager" : "lazy") + '" decoding="async" onerror="this.remove()">'
      : "";
    return '<figure class="mc-reco__media' + (src ? "" : " is-fallback") + '">' +
      '<span class="mc-ph" aria-hidden="true">' + PH_SVG + "</span>" + img + (badge || "") + "</figure>";
  }

  /* 첫 화면 콤팩트 미리보기 — 지금 조건의 추천 3가지를 작은 사진 카드로 (누르면 결과로 이동) */
  function peekName(m) {
    /* 조합 메뉴는 첫 메뉴만 · 괄호 설명은 빼서 작은 카드에서도 이름이 잘리지 않게 */
    return String((m && m.name) || "").split(" + ")[0].replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "") || String((m && m.name) || "");
  }
  function peekMarkup(r) {
    if (!r || !r.rows || !r.rows.length) return "";
    var st = r.state;
    return '<p class="mc-peek__title"><b>오늘의 추천 ' + r.rows.length + '가지</b><span>' + esc(SIT_LABEL[st.situation] + " · " + r.people.label + " · 예산 " + won(st.budget)) + '</span><a class="mc-peek__go" href="#mc-result">결과 보기 ↓</a></p>' +
      '<div class="mc-peek__row">' + r.rows.map(function (m, i) {
        var src = photoSrc(m);
        var img = src
          ? '<img src="' + esc(src) + '" alt="" width="160" height="100" loading="eager" decoding="async" onerror="this.remove()">'
          : "";
        return '<a class="mc-peek__card' + (i === 0 ? " mc-peek__card--top" : "") + '" href="#mc-result" data-meal="' + esc(m.id) + '" title="' + esc(m.name + " — 결과로 이동") + '" aria-label="' + esc((i + 1) + " " + m.name + " — 결과로 이동") + '">' +
          '<span class="mc-peek__thumb' + (src ? "" : " is-fallback") + '"><span class="mc-ph" aria-hidden="true">' + PH_SVG + "</span>" + img + "</span>" +
          '<span class="mc-peek__name"><i>' + (i + 1) + "</i>" + esc(peekName(m)) + "</span>" +
          '<span class="mc-peek__meta">' + won(m.cost) + " · " + m.min + "분</span>" +
          "</a>";
      }).join("") + "</div>";
  }

  function recoMarkup(m, i, r) {
    var tags = [];
    tags.push("<span class=\"mc-tag\">" + esc(toolNames(m.tools)) + "</span>");
    tags.push("<span class=\"mc-tag\">" + m.min + "분</span>");
    if (m.kcal != null) tags.push("<span class=\"mc-tag\">" + m.kcal + "kcal</span>");
    if (m.protein != null) tags.push("<span class=\"mc-tag mc-tag--protein\">단백질 " + m.protein + "g</span>");
    if (m.cost > r.state.budget) tags.push("<span class=\"mc-tag mc-tag--over\">예산 +" + comma(m.cost - r.state.budget) + "원</span>");
    var out = Number(m.out) || r.outAvg;
    var save = Math.max(0, out - m.cost);
    var badge = save > 0 ? '<span class="mc-reco__badge">한 끼 ' + won(save) + " 절약</span>" : "";
    var why = i === 0
      ? "이 조건에서 가장 먼저 고른 메뉴예요 (" + esc(r.sortLabel) + ")."
      : (m.cost <= r.state.budget ? "예산 안에서 " + esc(r.sortLabel) + " 다음 순서예요." : "예산을 넘지만 조건에 맞는 메뉴예요.");
    return '<article class="mc-reco' + (i === 0 ? " mc-reco--top" : "") + '" data-meal="' + esc(m.id) + '">' +
      mediaMarkup(m, i, badge) +
      '<div class="mc-reco__body">' +
      '<div class="mc-reco__head"><span class="mc-reco__rank">' + (i === 0 ? "추천 1" : "대안 " + (i + 1)) + '</span><h4 class="mc-reco__name"><span aria-hidden="true">' + esc(m.emoji || "🍽️") + "</span> " + esc(m.name) + "</h4></div>" +
      '<p class="mc-reco__desc">' + esc(m.desc) + "</p>" +
      '<div class="mc-reco__tags">' + tags.join("") + "</div>" +
      '<p class="mc-reco__cost"><b>' + won(m.cost) + "</b><span>1인 원가 · 외식 " + won(out) + " 대비 " + won(save) + " 절약</span></p>" +
      '<p class="mc-reco__why">' + why + "</p>" +
      '<p class="mc-reco__tip"><b>팁</b> ' + esc(m.tip) + "</p>" +
      "</div></article>";
  }

  function render() {
    state = normalize(state);
    result = recommend(state);
    var st = result.state;

    /* 입력 UI 상태 */
    html($("mc-presets"), presetsMarkup());
    html($("mc-people"), peopleMarkup());
    html($("mc-tools"), toolsMarkup());
    html($("mc-situation"), situationMarkup());
    var bi = $("mc-budget");
    if (bi && document.activeElement !== bi && String(bi.value) !== String(st.budget)) bi.value = st.budget;
    var pin = $("mc-people-note");
    if (pin) txt(pin, peopleById(st.people).note || "");

    /* 결과 */
    var r = result;
    if (!r.top) {
      html($("mc-verdict"), '<p class="pc-verdict__kicker">조건에 맞는 메뉴가 없어요</p><p class="pc-main-big">조리도구나 상황을 바꿔 보세요</p>');
      html($("mc-facts"), ""); html($("mc-recos"), ""); html($("mc-budget-line"), ""); html($("mc-save"), ""); html($("mc-links"), "");
      html($("mc-peek"), "");
      txt($("mc-count"), "추천 메뉴 0가지");
      return;
    }
    html($("mc-peek"), peekMarkup(r));
    var t = r.top;
    var budgetWord = r.over > 0 ? "예산보다 1인 " + won(r.over) + " 초과" : (r.inBudgetCount + "가지가 예산 안");
    html($("mc-verdict"),
      '<p class="pc-verdict__kicker">' + esc(SIT_LABEL[st.situation] + " · " + r.people.label + " · 한 끼 예산 " + won(st.budget)) + "</p>" +
      '<p class="pc-main-big">' + esc(t.name) + " — 1인 " + won(t.cost) + " · " + t.min + "분</p>" +
      '<p class="pc-verdict__sub">' + esc(won(r.out) + "짜리 한 끼를 " + won(t.cost) + "에 — 한 끼 " + won(r.savePerMeal) + ", 한 달 " + won(r.month) + ", 1년 " + won(r.year) + " 절약(1인 기준).") + "</p>");

    html($("mc-facts"), '<ul class="pc-fact-list">' +
      fact("1인 원가", won(t.cost), "재료·조합 가격 기준") +
      fact(r.people.label + " 총원가", won(r.costTotal), "1인 " + won(t.cost) + " × " + r.n) +
      fact("한 끼 절약", won(r.savePerMeal), "외식 " + won(r.out) + " 대비") +
      fact("월 절약", won(r.month), r.monthMeals + "끼 기준 · 1인") +
      "</ul>");

    html($("mc-budget-line"),
      '<p class="mc-budget ' + (r.over > 0 ? "mc-budget--over" : "mc-budget--ok") + '">' +
      (r.over > 0
        ? "<b>예산을 넘었어요</b> — 1인 한 끼 예산 " + won(st.budget) + "보다 " + won(r.over) + " 비싼 메뉴예요" + (r.n > 1 ? " (" + r.people.label + " " + won(r.overTotal) + " 초과)" : "") + ". 대안의 더 저렴한 메뉴를 보거나 예산을 올려 보세요."
        : "<b>예산 안에 들어와요</b> — 1인 한 끼 예산 " + won(st.budget) + "의 " + Math.round((t.cost / st.budget) * 100) + "% (" + r.inBudgetCount + "가지 후보 중 선택).") +
      "</p>");

    html($("mc-recos"), r.rows.map(function (m, i) { return recoMarkup(m, i, r); }).join(""));
    txt($("mc-count"), "조건에 맞는 추천 " + r.rows.length + "가지 · 후보 " + r.eligibleCount + "가지 중 (예산 안 " + r.inBudgetCount + "가지) · 정렬: " + r.sortLabel);

    html($("mc-save"),
      '<h4 class="pc-subtitle">외식과 비교하면 — ' + esc(r.people.label) + " 기준 <small>하루 1끼를 이 메뉴로 바꾼다고 가정</small></h4>" +
      '<ul class="mc-save-list">' +
      '<li><span>한 끼</span><b>' + won(r.savePerMeal) + (r.n > 1 ? " × " + r.n + " = " + won(r.saveTotal) : "") + "</b></li>" +
      '<li><span>한 달 (' + r.monthMeals + "끼)</span><b>1인 " + won(r.month) + (r.n > 1 ? " · " + r.people.label + " " + won(r.monthTotal) : "") + "</b></li>" +
      '<li><span>1년 (' + r.yearMeals + "끼)</span><b>1인 " + won(r.year) + (r.n > 1 ? " · " + r.people.label + " " + won(r.yearTotal) : "") + "</b></li>" +
      "</ul>" +
      '<p class="pc-hint">외식 기준가는 ' + (r.outOwn ? "같은 메뉴의 외식·배달 가격(오늘수저 집밥 vs 외식 비교기 데이터)" : "외식 1끼 평균 " + won(r.outAvg) + "(오늘수저 기본값)") + "이고, 원가는 재료·조합 가격이라 장보기 단위·행사·지역에 따라 달라져요.</p>");

    html($("mc-links"), r.links.map(function (slug) {
      var L = (MCD.links || {})[slug] || {};
      return '<li><a href="' + esc(slug) + '">' + esc(L.title || slug) + "</a><span>" + esc(L.desc || "") + "</span></li>";
    }).join(""));

    state.text = text(r, "https://today-food-pick.github.io/meal-check.html");
    var prev = $("mc-preview");
    if (prev) { prev.textContent = state.text; }
    save();
  }

  function save() {
    lsSet(LS_KEY, JSON.stringify({ people: state.people, budget: state.budget, tools: state.tools, situation: state.situation }));
  }

  function applyPreset(id) {
    state = presetState(id);
    render();
  }

  function setPeople(id) {
    if (PEOPLE_IDS.indexOf(id) === -1) return;
    state.people = id; render();
  }

  function setSituation(id) {
    if (SIT_IDS.indexOf(id) === -1) return;
    state.situation = id; render();
  }

  function toggleTool(id) {
    if (TOOL_IDS.indexOf(id) === -1) return;
    if (id === "none") { state.tools = ["none"]; render(); return; }
    var cur = state.tools.filter(function (t) { return t !== "none"; });
    var i = cur.indexOf(id);
    if (i > -1) cur.splice(i, 1); else cur.push(id);
    state.tools = cur.length ? cur : ["none"];
    render();
  }

  function setBudget(raw) {
    state.budget = clampBudget(raw, state.budget);
    render();
  }

  function stepBudget(delta) {
    var lim = budgetLimits();
    state.budget = clampBudget(state.budget + delta, state.budget);
    if (state.budget < lim.min) state.budget = lim.min;
    if (state.budget > lim.max) state.budget = lim.max;
    render();
  }

  function shareUrl() {
    var base = (window.location && window.location.href ? window.location.href : "https://today-food-pick.github.io/meal-check.html").split("#")[0].split("?")[0];
    return base + query(state);
  }

  function copyText(str, okMsg) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = str; ta.setAttribute("readonly", "readonly");
      ta.style.position = "fixed"; ta.style.left = "-9999px";
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      toast(ok ? okMsg : "복사할 수 없어요 — 결과 문구를 길게 눌러 복사해 주세요");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(str).then(function () { toast(okMsg); }, fallback);
    } else fallback();
  }

  function copyShare() {
    var url = shareUrl();
    copyText(url, "공유 링크를 복사했어요 — 열면 같은 조건으로 진단해요");
    try { if (window.history && window.history.replaceState) window.history.replaceState(null, "", query(state)); } catch (e) { /* 무시 */ }
  }

  function reset() {
    try { if (window.localStorage) window.localStorage.removeItem(LS_KEY); } catch (e) { /* 무시 */ }
    state = presetState((MCD.presets || [])[0] ? MCD.presets[0].id : null);
    render();
    toast("처음 조건으로 돌아왔어요");
  }

  function handleClick(ev) {
    var el = ev.target;
    while (el && el !== document && !(el.getAttribute && (el.getAttribute("data-mc-act") || el.id))) el = el.parentNode;
    if (!el || el === document) return;
    var act = el.getAttribute ? el.getAttribute("data-mc-act") : "";
    if (act === "preset") { applyPreset(el.getAttribute("data-id")); return; }
    if (act === "people") { setPeople(el.getAttribute("data-value")); return; }
    if (act === "tool") { toggleTool(el.getAttribute("data-value")); return; }
    if (act === "situation") { setSituation(el.getAttribute("data-value")); return; }
    if (act === "budget-step") { stepBudget(Number(el.getAttribute("data-delta")) || 0); return; }
    if (act === "budget-chip") { setBudget(el.getAttribute("data-value")); return; }
    if (el.id === "mc-copy") { copyText(text(result, "https://today-food-pick.github.io/meal-check.html"), "진단 결과를 복사했어요"); return; }
    if (el.id === "mc-share") { copyShare(); return; }
    if (el.id === "mc-reset") { reset(); return; }
  }

  function init() {
    var form = $("mc-form");
    if (!form) return;
    var fromUrl = null;
    try { fromUrl = parseQuery(window.location.search || ""); } catch (e) { fromUrl = null; }
    if (fromUrl) {
      state = fromUrl;
    } else {
      var raw = lsGet(LS_KEY);
      if (raw) {
        try {
          var o = JSON.parse(raw);
          if (o && typeof o === "object") state = normalize(o);
        } catch (e) { /* 무시 */ }
      }
    }
    form.addEventListener("click", handleClick);
    var bi = $("mc-budget");
    if (bi) {
      bi.addEventListener("change", function () { setBudget(bi.value); });
      bi.addEventListener("input", function () {
        var digits = String(bi.value || "").replace(/[^0-9]/g, "");
        if (digits !== bi.value) bi.value = digits;
      });
    }
    var rc = $("mc-result");
    if (rc) rc.addEventListener("click", handleClick);
    render();
    /* 공유 링크로 들어왔으면 결과로 바로 안내 */
    if (fromUrl && window.location.hash !== "#mc-result") {
      var jump = $("mc-jump-result");
      if (jump) jump.textContent = "결과 먼저 보기 ↓";
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(typeof globalThis !== "undefined" ? globalThis : this);
