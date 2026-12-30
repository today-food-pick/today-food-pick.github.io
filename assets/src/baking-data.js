/* =========================================================
   오늘수저 — 베이킹 틀 크기·배합 변환기 데이터 (BAKING_DATA)
   ---------------------------------------------------------
   · 레시피에 적힌 틀(원형·정사각·직사각·파운드·머핀)에서 내가 가진 틀로
     옮길 때 면적·부피 비례 배율을 계산하고, 자주 쓰는 배합(밀가루·설탕·버터·
     계란·우유/물·베이킹파우더)을 같은 배율로 환산합니다.
   · 틀 면적·부피 계산
       원형   : π × (지름/2)² × 높이
       정사각 : 한 변² × 높이
       직사각 : 가로 × 세로 × 높이
       파운드 : 길이 × 너비 × 높이
       머핀   : 컵 1구 = 지름 7cm × 높이 3.1cm(약 119ml) × 컵 수
                (Joy of Baking: 표준 머핀컵은 지름 약 7.5cm·1/2컵 ≈ 120ml)
   · 국내 케이크 호수(미니·1~4호)의 지름·높이는 국내 베이킹몰 판매 규격
     (미니 12×4.5 · 1호 15×4.5 · 2호 18×4.5 · 3호 21×4.5 · 4호 24×4.5 cm,
      높은 틀은 높이 6.5~7cm)을 기준으로 했습니다.
   · 굽기 시간·온도 원칙: 틀이 넓고 반죽이 얕으면 빨리 익고(Joy of Baking),
     작은 틀에 반죽이 깊어지면 온도를 낮추고 시간을 늘립니다(King Arthur,
     Food Network). 틀은 1/2~2/3만 채웁니다.
   · 수치는 가정용 기준의 어림값이니 오븐·틀 재질(금속·유리·도자기)과
     반죽 상태에 맞춰 조절하세요.
   ========================================================= */
window.BAKING_DATA = {
  version: "2026.12.30",
  updated: "2026-12-30",

  limits: {
    dimMin: 6, dimMax: 45,          /* 지름·한 변·가로·세로·길이·너비 (cm) */
    heightMin: 2, heightMax: 15,    /* 틀 높이 (cm) */
    cupsMin: 1, cupsMax: 48,        /* 머핀 컵 수 */
    flourMin: 10, flourMax: 2000,
    sugarMin: 0, sugarMax: 1500,
    butterMin: 0, butterMax: 1500,
    eggNMin: 0, eggNMax: 20,
    eggGMin: 30, eggGMax: 80,       /* 계란 1개 무게 (g) */
    milkMin: 0, milkMax: 1500,
    bpMin: 0, bpMax: 60
  },

  defaults: {
    fromShape: "round", fromA: 15, fromB: 9, fromC: 4.5, fromCups: 12,
    toShape: "round", toA: 18, toB: 9, toC: 4.5, toCups: 12,
    heightMode: "volume",
    flourG: 150, sugarG: 110, butterG: 100, eggN: 2, eggG: 50, milkMl: 80, bpG: 5
  },

  shapes: [
    { id: "round", label: "원형", emoji: "🎂", short: "원형", hasB: false, hasHosu: true,
      aLabel: "지름 (cm)", cLabel: "높이 (cm)", a: 15, b: 0, c: 4.5, cups: 0,
      desc: "지름 × 높이 — 국내 호수(미니·1~4호)로도 고를 수 있어요." },
    { id: "square", label: "정사각", emoji: "🟨", short: "정사각", hasB: false, hasHosu: false,
      aLabel: "한 변 (cm)", cLabel: "높이 (cm)", a: 18, b: 0, c: 4.5, cups: 0,
      desc: "한 변 × 한 변 × 높이 — 8인치 정사각(20cm)은 9인치 원형(23cm)과 부피가 비슷해요." },
    { id: "rect", label: "직사각", emoji: "🍱", short: "직사각", hasB: true, hasHosu: false,
      aLabel: "가로 (cm)", bLabel: "세로 (cm)", cLabel: "높이 (cm)", a: 23, b: 33, c: 4.5, cups: 0,
      desc: "가로 × 세로 × 높이 — 9×13인치(23×33cm) 시트팬이 대표적이에요." },
    { id: "pound", label: "파운드", emoji: "🍞", short: "파운드", hasB: true, hasHosu: false,
      aLabel: "길이 (cm)", bLabel: "너비 (cm)", cLabel: "높이 (cm)", a: 18, b: 9, c: 6, cups: 0,
      desc: "길이 × 너비 × 높이 — 표준 파운드틀은 18×9×6cm, 미니는 12×6×5cm 정도예요." },
    { id: "muffin", label: "머핀", emoji: "🧁", short: "머핀", hasB: false, hasHosu: false,
      aLabel: "", cLabel: "", a: 0, b: 0, c: 0, cups: 12,
      desc: "표준 머핀컵 1구(지름 7cm·높이 3.1cm, 약 119ml) × 컵 수 — 보통 12구 틀을 써요." }
  ],

  /* 국내 원형 케이크 호수 — 지름(cm) × 표준 높이(cm) */
  hosu: [
    { id: "mini", label: "미니", short: "미니 12cm", d: 12, h: 4.5 },
    { id: "1", label: "1호", short: "1호 15cm", d: 15, h: 4.5 },
    { id: "2", label: "2호", short: "2호 18cm", d: 18, h: 4.5 },
    { id: "3", label: "3호", short: "3호 21cm", d: 21, h: 4.5 },
    { id: "4", label: "4호", short: "4호 24cm", d: 24, h: 4.5 }
  ],

  /* 머핀컵 1구 — 지름 7cm · 높이 3.1cm → 면적 38.5cm² · 부피 약 119ml
     (표준 머핀컵은 가득 1/2컵 ≈ 120ml, 반죽은 1/2~2/3만 채워요 — Joy of Baking) */
  muffinCup: { diameter: 7, height: 3.1, batterMl: 60 },

  /* 빠른 프리셋 5종 — 원본 틀 → 바꿀 틀 */
  presets: [
    { id: "round-1to2", emoji: "🎂", short: "1호→2호", label: "원형 1호(15cm) → 원형 2호(18cm)",
      fromShape: "round", fromA: 15, fromB: 0, fromC: 4.5, fromCups: 0,
      toShape: "round", toA: 18, toB: 0, toC: 4.5, toCups: 0, heightMode: "volume" },
    { id: "round-1to3", emoji: "🎂", short: "1호→3호", label: "원형 1호(15cm) → 원형 3호(21cm)",
      fromShape: "round", fromA: 15, fromB: 0, fromC: 4.5, fromCups: 0,
      toShape: "round", toA: 21, toB: 0, toC: 4.5, toCups: 0, heightMode: "volume" },
    { id: "round18-minipound", emoji: "🍞", short: "원형 18→미니 파운드", label: "원형 18cm → 미니 파운드(12×6×5cm)",
      fromShape: "round", fromA: 18, fromB: 0, fromC: 4.5, fromCups: 0,
      toShape: "pound", toA: 12, toB: 6, toC: 5, toCups: 0, heightMode: "volume" },
    { id: "square-18to21", emoji: "🟨", short: "정사각 18→21", label: "정사각 18cm → 정사각 21cm",
      fromShape: "square", fromA: 18, fromB: 0, fromC: 4.5, fromCups: 0,
      toShape: "square", toA: 21, toB: 0, toC: 4.5, toCups: 0, heightMode: "volume" },
    { id: "round18-muffin12", emoji: "🧁", short: "원형 18→머핀 12구", label: "원형 18cm → 머핀 12구",
      fromShape: "round", fromA: 18, fromB: 0, fromC: 4.5, fromCups: 0,
      toShape: "muffin", toA: 0, toB: 0, toC: 0, toCups: 12, heightMode: "volume" }
  ],

  /* 표준 틀 목록 — 비교표에서 '원본 틀 기준 배율'로 보여 줍니다 */
  standards: [
    { id: "mini", shape: "round", label: "원형 미니 12cm", a: 12, b: 0, c: 4.5, cups: 0 },
    { id: "1", shape: "round", label: "원형 1호 15cm", a: 15, b: 0, c: 4.5, cups: 0 },
    { id: "2", shape: "round", label: "원형 2호 18cm", a: 18, b: 0, c: 4.5, cups: 0 },
    { id: "3", shape: "round", label: "원형 3호 21cm", a: 21, b: 0, c: 4.5, cups: 0 },
    { id: "4", shape: "round", label: "원형 4호 24cm", a: 24, b: 0, c: 4.5, cups: 0 },
    { id: "sq18", shape: "square", label: "정사각 18cm", a: 18, b: 0, c: 4.5, cups: 0 },
    { id: "sq21", shape: "square", label: "정사각 21cm", a: 21, b: 0, c: 4.5, cups: 0 },
    { id: "pound", shape: "pound", label: "파운드 18×9×6cm", a: 18, b: 9, c: 6, cups: 0 },
    { id: "minipound", shape: "pound", label: "미니 파운드 12×6×5cm", a: 12, b: 6, c: 5, cups: 0 },
    { id: "muffin12", shape: "muffin", label: "머핀 12구", a: 0, b: 0, c: 0, cups: 12 }
  ],

  quick: {
    cups: [6, 12, 24],
    dims: [12, 15, 18, 21, 24]
  },

  /* 기본 배합(원본 틀 15cm 1호 기준) — 바닐라 버터 케이크 1호 분량 */
  recipeNote: "기본 배합은 원형 1호(15×4.5cm) 기준 바닐라 버터 케이크예요 — 밀가루 150g · 설탕 110g · 버터 100g · 계란 2개(100g) · 우유 80ml · 베이킹파우더 5g.",

  /* 굽기 시간·온도 원칙 (전용 페이지·계산기 팁에 함께 씁니다) */
  bakeRules: [
    { id: "shallow", title: "반죽이 얕아지면 — 빠르게", text: "틀이 넓어지거나 얇아지면 중앙까지 열이 빨리 들어가 빨리 익어요. 조리 시간을 10~15% 줄이고, 끝나기 10분 전부터 이쑤시개로 확인해요 (Joy of Baking·King Arthur)." },
    { id: "deep", title: "반죽이 깊어지면 — 낮게·길게", text: "작은 틀에 반죽이 깊어지면 겉이 먼저 타기 쉬워요. 오븐 온도를 10~15°C 낮추고 시간을 15~25% 늘려요 (Food Network는 25°F≈14°C 낮추기를 권해요)." },
    { id: "fill", title: "틀 채움 — 1/2~2/3", text: "케이크 틀은 1/2~2/3, 머핀컵은 1/2~2/3만 채워요. 넘칠 것 같으면 남는 반죽을 머핀컵·작은 램킨에 나눠 구워요 (King Arthur·Sally's Baking)." },
    { id: "check", title: "오븐 열지 말고 앞당겨 확인", text: "틀을 바꾸면 반드시 원래 시간보다 앞서 확인해요. 이쑤시개에 젖은 반죽이 안 묻거나 가장자리가 틀에서 살짝 떨어지면 다 익은 거예요." }
  ],

  tips: [
    "틀 면적은 π × (지름 ÷ 2)², 부피는 면적 × 높이로 계산했어요. 정사각·직사각 틀은 가로 × 세로예요.",
    "같은 지름이라도 높이가 다르면 부피가 달라요 — 높이 보정을 켜면 부피 비율로, 끄면 면적 비율로 계산해요.",
    "국내 원형 틀 1~4호는 보통 높이 4.5cm이고, '높은 원형틀'은 6.5~7cm예요 — 내 틀 높이를 꼭 재 보세요.",
    "8인치 정사각(20cm)과 9인치 원형(23cm)은 부피가 거의 같아 그대로 바꿔 쓸 수 있어요 (King Arthur).",
    "계란이 0.5개처럼 나오면 알을 풀어 계량해요 — 계란 1개 ≈ 50g(껍질 제외)이라 0.5개 ≈ 25g, 1.5개 ≈ 75g이에요.",
    "틀 재질이 바뀌면(금속→유리·도자기) 열전도가 달라져 굽는 시간이 조금 더 길어질 수 있어요 — 금속이 더 고르게 구워져요."
  ],

  /* 공식 출처 — 전용 페이지 본문에 링크로 표기 */
  sources: [
    { id: "sally-pan", label: "Sally's Baking Addiction — Cake Pan Sizes & Conversions (원형·정사각 틀별 반죽 부피, 1컵=240ml)", url: "https://sallysbakingaddiction.com/cake-pan-sizes/" },
    { id: "joy-pan", label: "Joy of Baking — Pan Sizes (틀 치수·부피 표, 얕으면 빨리·깊으면 길게)", url: "https://www.joyofbaking.com/PanSizes.html" },
    { id: "joy-muffin", label: "Joy of Baking — Muffin Recipes (표준 머핀컵 지름 약 7.5cm·1/2컵 ≈ 120ml, 1/2~2/3 채움)", url: "https://www.joyofbaking.com/muffins/muffinrecipes.html" },
    { id: "ka-alt", label: "King Arthur Baking — The essential alternative baking pan sizes (8인치 정사각 = 9인치 원형)", url: "https://www.kingarthurbaking.com/blog/2019/04/23/the-essential-alternative-baking-pan-sizes" },
    { id: "ka-size", label: "King Arthur Baking — Why the size of your baking pan matters so much (부피 계산·1/2~2/3 채움·작은 틀은 시간 연장)", url: "https://www.kingarthurbaking.com/blog/2025/08/18/baking-pan-size" },
    { id: "ka-guide", label: "King Arthur Baking — Your complete guide to baking pans (틀 재질·깊이)", url: "https://www.kingarthurbaking.com/blog/2023/06/05/your-complete-guide-to-baking-pans" },
    { id: "ka-reduce", label: "King Arthur Baking — How to reduce a recipe (틀 면적 기준으로 레시피 줄이기)", url: "https://www.kingarthurbaking.com/blog/2020/11/23/how-to-reduce-a-recipe" },
    { id: "fn-convert", label: "Food Network — Baking Pan Conversion Chart (1/2~2/3 채움, 작은 틀은 온도 25°F 낮추고 시간 연장)", url: "https://www.foodnetwork.com/recipes/packages/baking-guide/baking-pan-conversion-calculator" },
    { id: "cow-hosu", label: "카우2004 — 원형케익팬 미니·1~5호 (미니 11.3×4.5 · 1호 15×4.5 · 2호 18×4.5 · 3호 21×4.5 · 4호 24×4.5cm)", url: "https://www.cow2004.com/product/%EC%9B%90%ED%98%95%EC%BC%80%EC%9D%B5%ED%8C%AC-%EB%AF%B8%EB%8B%881%ED%98%B82%ED%98%B83%ED%98%B84%ED%98%B85%ED%98%B8/4700/category/39/display/1/" },
    { id: "japack-hosu", label: "중앙패키지 — 원형팬 1~4호 (1호 15×4.5 · 2호 18×4.5 · 3호 21×4.5 · 4호 24×4.5cm)", url: "https://japack.co.kr/product/%EC%9B%90%ED%98%95%ED%8C%AC-1234%ED%98%B8/633/none" },
    { id: "bnc-hosu", label: "비앤씨마켓 — 원형틀 1호 15×4.5cm·높은 원형틀 15×7cm", url: "http://www.bncmarket.com/shop/shopbrand.html?mcode=023&sort=sellcnt&type=X&xcode=092" },
    { id: "bakingsu-tall", label: "베이킹수 — 높은 케이크 원형 스텐팬 (1호 15×7 · 2호 18×7 · 3호 21×7cm)", url: "https://bakingsu.com/product/%EB%86%92%EC%9D%80-%EC%BC%80%EC%9D%B4%ED%81%AC-%EC%9B%90%ED%98%95-%EC%8A%A4%ED%85%90%ED%8C%AC%EB%B6%84%EB%A6%AC%ED%98%95/75/" },
    { id: "muffin-pan12", label: "베이킹푸드 — 머핀팬 12구(Φ60) 33.5×26×4.5cm, 각구 밑지름 6·윗지름 6.8·높이 4.5cm", url: "https://bakingfood.co.kr/goods/goods_view.php?goodsNo=1445" }
  ]
};
