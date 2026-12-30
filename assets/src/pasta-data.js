/* =========================================================
   오늘수저 — 파스타 면 계량·삶기 타이머 데이터 (PASTA_DATA)
   ---------------------------------------------------------
   · 면 종류 9종(스파게티·링귀니·페투치니·카펠리니·펜네·푸실리·리가토니·파르팔레·생면/탈리아텔레)
     × 인원수(1~6인분) × 식사 스타일 3종(보통 100g·넉넉히 125g·사이드 75g)
     × 익힘 3단계(알덴테·표준 +1분·부드럽게 +2분) × 물·소금 방식 3종(전통 1L/1%·바릴라 7g/L·원팬 1:7)으로
     건면(g)·물(ml)·소금(g·큰술)·삶기 시간·예상 삶은 무게·소스 양(g)을 계산합니다.
   · 알덴테 기준 시간은 제조사 공식 표기에서 출발했습니다(아래 sources).
       Barilla(영국) Spaghetti N°5 10분 · Penne Rigate N°73 11분 · Fusilli N°98 11분 · Capellini N°1 3분
       Barilla(미국) Linguine 9~10분 · Fettuccine 12~13분 · Rigatoni 12~13분 · Farfalle 11~12분
       De Cecco(미국·영국) Spaghetti n.12 알덴테 10·전체 12 · Linguine n.7 10·12 · Fettuccine n.6 10·11 ·
         Penne Rigate n.41 10·12 · Rigatoni n.24 12·14 · Farfalle n.93 11·13 · Fusilli n.34 9·11 ·
         Capellini n.9 2~3분
     → 이 계산기의 '알덴테'는 두 제조사 알덴테 표기의 아래쪽(빠른 쪽)을 기준으로 잡았어요.
       표준 = 알덴테 + 1분(Barilla FAQ: 더 부드럽게는 1~2분 더), 부드럽게 = 알덴테 + 2분(De Cecco 전체 시간과 맞음).
       생면/탈리아텔레는 생면 2~3분(Gustini·tagliatelle.org), 건조 달걀 탈리아텔레는 6~7분(Barilla Collezione 7분).
   · 물·소금 비율
       전통 10-100-1000 규칙: 100g에 물 1L·소금 10g(1%)  (Ricardo·Hopia & Fooladi 2019·El País)
       Barilla 공식 안내: 100g에 물 1L·소금 7g(작은술 1), 1~2분 더 끓이면 부드러움, 오일을 넣지 말 것
       절수·원팬 1:7: 100g에 물 600~700ml·소금 7~8g/L (El Comidista·El País), 원팬 조리 340g에 물 4.5컵(Martha Stewart)
   · 삶은 무게 = 건면 × 배수(긴 면 2.35~2.4 · 짧은 면 2.15~2.2 · 생면 1.4)
       (Cookingscientist·WeighSchool: 건면 2.2~2.5배, 생면 1.3~1.5배)
   · 소스 양 = 건면 × 1.0(짧은 면 1.1·생면 0.9·사이드 0.85) — 100g에 100~120g이 기본, 가볍게 70g·넉넉히 140g
       (Minnelea·Barilla 1인분 2~4oz·Mashed)
   · 수치는 가정용 기준의 어림값이라 브랜드·굵기·화력에 따라 달라집니다.
   ========================================================= */
window.PASTA_DATA = {
  version: "2026.12.30",
  updated: "2026-12-30",

  limits: { servingsMin: 1, servingsMax: 6 },
  defaults: { shape: "spaghetti", servings: 2, style: "normal", doneness: "aldente", water: "traditional" },

  saltTbspG: 15,   /* 소금 1큰술(밥숟가락) ≈ 15g · 1작은술 ≈ 5g */
  sauceLight: 0.7, /* 가볍게 버무리기 — 건면 100g당 70g */
  sauceStd: 1.0,   /* 기본 — 건면 100g당 100g */
  sauceRich: 1.4,  /* 넉넉히 — 건면 100g당 140g */

  /* 식사 스타일 — 1인당 건면(g) */
  styles: [
    { id: "normal", label: "보통 · 단품 100g", short: "보통 100g", emoji: "🍝", perPersonG: 100, desc: "성인 1인 메인 한 접시 — 이탈리아·포장 기준 1인 100g" },
    { id: "hearty", label: "넉넉히 · 든든 125g", short: "넉넉히 125g", emoji: "💪", perPersonG: 125, desc: "배고픈 어른·성장기 — 120~130g" },
    { id: "side", label: "사이드 · 작게 75g", short: "사이드 75g", emoji: "🥗", perPersonG: 75, desc: "코스·반찬·아이 — 70~80g" }
  ],

  /* 익힘 정도 — 알덴테 기준에서 더하는 분 */
  doneness: [
    { id: "aldente", label: "알덴테", short: "알덴테", emoji: "✌️", addMin: 0, desc: "포장 시간 그대로 — 중심에 살짝 힘 있는 식감" },
    { id: "standard", label: "표준", short: "표준", emoji: "👌", addMin: 1, desc: "알덴테 + 1분 — 가장 무난한 식감" },
    { id: "soft", label: "부드럽게", short: "부드럽게", emoji: "🍲", addMin: 2, desc: "알덴테 + 2분 — 아이·어르신도 편하게" }
  ],

  /* 물·소금 방식 3종 — mlPer100g: 건면 100g당 물(ml), saltGPerL: 물 1L당 소금(g) */
  waterModes: [
    { id: "traditional", label: "전통 — 100g당 물 1L · 소금 10g(1%)", short: "전통 1L·1%", emoji: "🧂", mlPer100g: 1000, saltGPerL: 10,
      desc: "이탈리아 10-100-1000 규칙 — 100g에 물 1L, 소금 10g(1%)", note: "전통 10-100-1000 규칙(소금 1%)" },
    { id: "barilla", label: "바릴라 — 100g당 물 1L · 소금 7g", short: "바릴라 7g", emoji: "📦", mlPer100g: 1000, saltGPerL: 7,
      desc: "바릴라 공식 안내 — 100g에 물 1L, 소금 7g(작은술 1)", note: "바릴라 공식 안내(소금 7g/L)" },
    { id: "onepan", label: "원팬 절약 1:7 — 100g당 물 700ml · 소금 7.5g/L", short: "원팬 1:7", emoji: "💧", mlPer100g: 700, saltGPerL: 7.5,
      desc: "물을 아끼는 절수법 — 100g에 물 600~700ml, 소금 7~8g/L", note: "절수법 600~700ml/100g·소금 7~8g/L" }
  ],

  /* 면 종류 9종
     alDenteMin: 알덴테 기준 분 · cookFactor: 삶은 무게 배수 · sauceFactor: 건면 100g당 기본 소스(g) */
  shapes: [
    { id: "spaghetti", name: "스파게티", short: "스파게티", emoji: "🍝", group: "long", groupLabel: "긴 면",
      diameterMm: 1.8, alDenteMin: 9, cookFactor: 2.35, sauceFactor: 1.0,
      maker: "바릴라 9~10분 · 데체코 알덴테 10분/전체 12분",
      best: "토마토·오일·까르보나라",
      tip: "포장 시간보다 1분 일찍 맛보고 소스에 버무리며 마무리하면 알덴테에 딱 맞아요." },
    { id: "linguine", name: "링귀니", short: "링귀니", emoji: "🍜", group: "long", groupLabel: "긴 면",
      diameterMm: 2.0, alDenteMin: 9, cookFactor: 2.35, sauceFactor: 1.0,
      maker: "바릴라 9~10분 · 데체코 알덴테 10분/전체 12분",
      best: "봉골레(조개)·페스토",
      tip: "링귀니는 납작한 긴 면이라 조개·페스토 같은 가벼운 소스와 잘 맞아요." },
    { id: "fettuccine", name: "페투치니", short: "페투치니", emoji: "🥢", group: "long", groupLabel: "긴 면",
      diameterMm: 2.5, alDenteMin: 10, cookFactor: 2.4, sauceFactor: 1.0,
      maker: "데체코 알덴테 10분/전체 11분 · 바릴라 12~13분",
      best: "알프레도 크림·미트 라구",
      tip: "페투치니는 넓고 두꺼워 크림·라구와 잘 어울려요 — 끓는 시간이 조금 더 길어요." },
    { id: "capellini", name: "카펠리니", short: "카펠리니", emoji: "🪡", group: "long", groupLabel: "긴 면",
      diameterMm: 1.0, alDenteMin: 3, cookFactor: 2.4, sauceFactor: 1.0,
      maker: "바릴라 3분 · 데체코 2~3분",
      best: "가벼운 오일·맑은 수프",
      tip: "카펠리니는 3분이면 익어요 — 불을 붙이고 눈을 떼지 말고 면이 풀리면 바로 건지세요." },
    { id: "penne", name: "펜네", short: "펜네", emoji: "🖊️", group: "short", groupLabel: "짧은 면",
      diameterMm: 11.0, alDenteMin: 10, cookFactor: 2.2, sauceFactor: 1.1,
      maker: "데체코 알덴테 10분/전체 12분 · 바릴라 11분",
      best: "아라비아따·볼로네제·오븐 파스타",
      tip: "펜네는 관 속까지 익어야 하니 알덴테 시간을 지키고 소스와 버무리며 마무리하세요." },
    { id: "fusilli", name: "푸실리", short: "푸실리", emoji: "🌀", group: "short", groupLabel: "짧은 면",
      diameterMm: 9.0, alDenteMin: 9, cookFactor: 2.2, sauceFactor: 1.1,
      maker: "데체코 알덴테 9분/전체 11분 · 바릴라 11분",
      best: "채소·리코타·토마토",
      tip: "푸실리는 나선 홈에 소스가 잘 묻어요 — 식은 뒤 샐러드로 무쳐도 좋아요." },
    { id: "rigatoni", name: "리가토니", short: "리가토니", emoji: "🔘", group: "short", groupLabel: "짧은 면",
      diameterMm: 22.0, alDenteMin: 12, cookFactor: 2.2, sauceFactor: 1.1,
      maker: "바릴라 12~13분 · 데체코 알덴테 12분/전체 14분",
      best: "미트 라구·오븐 구이",
      tip: "리가토니는 굵은 관면이라 가장 오래 익어요 — 진한 라구소스와 잘 맞아요." },
    { id: "farfalle", name: "파르팔레", short: "파르팔레", emoji: "🎀", group: "short", groupLabel: "짧은 면",
      diameterMm: 15.0, alDenteMin: 11, cookFactor: 2.15, sauceFactor: 1.1,
      maker: "바릴라 11~12분 · 데체코 알덴테 11분/전체 13분",
      best: "연어 크림·버터·샐러드",
      tip: "파르팔레는 가운데가 두꺼워 가장자리가 먼저 익어요 — 가운데에 힘이 남았을 때 건지세요." },
    { id: "fresh", name: "생면·탈리아텔레", short: "생면", emoji: "🥚", group: "fresh", groupLabel: "생면",
      diameterMm: 5.0, alDenteMin: 2, cookFactor: 1.4, sauceFactor: 0.9,
      maker: "생면 2~3분 · 건조 달걀 탈리아텔레(패키지) 6~7분",
      best: "버터·트러플·라구",
      tip: "생면은 2~3분이면 익어요 — 건조 달걀 탈리아텔레는 포장 표기(6~7분)를 따르고, 생면은 넉넉한 물(1L/100g)에서 끓이세요." }
  ],

  /* 빠른 프리셋 5종 */
  presets: [
    { id: "solo-spaghetti", emoji: "🍝", short: "스파게티 1인 알덴테", label: "스파게티 1인 알덴테 — 건면 100g · 물 1L · 소금 10g · 9분",
      shape: "spaghetti", servings: 1, style: "normal", doneness: "aldente", water: "traditional" },
    { id: "couple-oil", emoji: "🍜", short: "커플 2인 봉골레/오일", label: "커플 2인 봉골레·오일 — 링귀니 2인 · 건면 200g · 물 2L · 9분",
      shape: "linguine", servings: 2, style: "normal", doneness: "aldente", water: "traditional" },
    { id: "couple-cream", emoji: "🥢", short: "2인 크림 페투치니", label: "2인 크림 페투치니 — 건면 200g · 물 2L · 소금 14g · 10분",
      shape: "fettuccine", servings: 2, style: "normal", doneness: "aldente", water: "barilla" },
    { id: "three-penne", emoji: "🖊️", short: "3인 펜네", label: "3인 펜네 — 건면 300g · 물 3L · 소금 30g · 10분",
      shape: "penne", servings: 3, style: "normal", doneness: "aldente", water: "traditional" },
    { id: "family-four", emoji: "👨‍👩‍👧‍👦", short: "4인 가족 파스타", label: "4인 가족 파스타 — 스파게티 400g · 물 4L · 소금 40g · 9분",
      shape: "spaghetti", servings: 4, style: "normal", doneness: "aldente", water: "traditional" }
  ],

  /* 빠른 입력 칩 */
  quick: { servings: [1, 2, 3, 4, 6] },

  /* 모든 면 공통 */
  commonTips: [
    "면수(끓인 물) 한 국자(약 120ml)를 건지기 전에 남겨 두세요 — 소스에 넣으면 전분으로 소스가 부드럽게 면에 붙어요.",
    "끓는 물에 올리브유를 넣지 마세요 — Barilla는 오일이 면을 미끄럽게 만들어 소스가 붙지 않는다고 안내해요. 대신 넣자마자 1~2분 잘 저어요.",
    "삶은 면을 찬물에 헹구지 마세요 — 물기를 빼고 바로 뜨거운 소스에 버무려야 소스가 잘 배어요.",
    "소금은 물이 끓은 뒤 넣고, 면을 넣기 전에 녹이세요 — Barilla·이탈리아 10-100-1000 규칙 모두 끓는 물에 소금을 넣어요.",
    "포장에 적힌 시간보다 1~2분 먼저 맛보는 게 가장 정확해요 — 브랜드·굵기·화력에 따라 시간이 달라져요."
  ],

  note: "알덴테 시간은 Barilla·De Cecco 공식 표기를 바탕으로 한 출발점이에요. 브랜드·굵기·화력에 따라 달라지니 포장 시간과 맛보기로 조절하세요.",
  waterNote: "물·소금 비율은 전통 10-100-1000 규칙(100g당 물 1L·소금 10g), Barilla 공식 안내(7g/L), 절수법 1:7(100g당 600~700ml·소금 7~8g/L)을 비교한 값이에요.",

  /* 공식 출처 — 전용 페이지 하단·근거 표에 표기 */
  sources: [
    { id: "barilla-uk-spaghetti", label: "Barilla(영국) — Spaghetti N°5: 10분, 100g에 물 1L·소금 7g", url: "https://www.barilla.com/en-gb/products/pasta/classic-blue-box/spaghetti-no-5" },
    { id: "barilla-uk-penne", label: "Barilla(영국) — Penne Rigate N°73: 11분", url: "https://www.barilla.com/en-gb/products/pasta/classic-blue-box/penne-rigate-no-73" },
    { id: "barilla-uk-fusilli", label: "Barilla(영국) — Fusilli N°98: 11분", url: "https://www.barilla.com/en-gb/products/pasta/classic-blue-box/fusilli-no-98" },
    { id: "barilla-uk-capellini", label: "Barilla(영국) — Capellini N°1: 3분", url: "https://www.barilla.com/en-gb/products/pasta/classic-blue-box/capellini-no-1" },
    { id: "barilla-us-linguine", label: "Barilla(미국) — Linguine: 9~10분", url: "https://www.barilla.com/en-us/products/pasta/classic-blue-box/linguine" },
    { id: "barilla-us-fettuccine", label: "Barilla(미국) — Fettuccine: 12~13분", url: "https://www.barilla.com/en-us/products/pasta/classic-blue-box/fettuccine" },
    { id: "barilla-us-rigatoni", label: "Barilla(미국) — Rigatoni: 12~13분", url: "https://www.barilla.com/en-us/products/pasta/classic-blue-box/rigatoni" },
    { id: "barilla-us-farfalle", label: "Barilla(미국) — Farfalle: 11~12분", url: "https://www.barilla.com/en-us/products/pasta/classic-blue-box/farfalle" },
    { id: "barilla-faq", label: "Barilla FAQ — 물 1L/100g, 소금 7g/L, 부드럽게는 1~2분 더, 오일·헹굼 금지", url: "https://www.barilla.com/en-au/faq/other" },
    { id: "barilla-tagliatelle", label: "Barilla — Egg Tagliatelle(Collezione): 7분", url: "https://www.barilla.com/en-au/products/pasta/collezione/tagliatelle" },
    { id: "barilla-fresh-dry", label: "Barilla — Fresh Pasta vs. Dry Pasta: 생면 2분 이내, 건면 10~12분, 2~3분 전 맛보기", url: "https://www.barilla.com/en-us/help-with/pasta-kitchen-tips/dry-vs-cooked-pasta" },
    { id: "dececco-spaghetti", label: "De Cecco — Spaghetti n.12: 알덴테 10분 · 전체 12분", url: "https://www.dececco.com/us_us/product/spaghetti-n-12/" },
    { id: "dececco-linguine", label: "De Cecco — Linguine n.7: 알덴테 10분 · 전체 12분", url: "https://www.dececco.com/us_us/product/linguine-n-7/" },
    { id: "dececco-fettuccine", label: "De Cecco — Fettuccine n.6: 알덴테 10분 · 전체 11분", url: "https://www.dececco.com/us_us/product/fettuccine-n-6/" },
    { id: "dececco-penne", label: "De Cecco — Penne Rigate n.41: 알덴테 10분 · 전체 12분", url: "https://www.dececco.com/us_us/product/penne-rigate-n-41/" },
    { id: "dececco-rigatoni", label: "De Cecco — Rigatoni n.24: 알덴테 12분 · 전체 14분", url: "https://www.dececco.com/us_us/product/rigatoni-n-24/" },
    { id: "dececco-farfalle", label: "De Cecco — Farfalle n.93: 알덴테 11분 · 전체 13분", url: "https://www.dececco.com/us_us/product/farfalle-n-93/" },
    { id: "dececco-fusilli", label: "De Cecco — Fusilli n.34: 알덴테 9분 · 전체 11분", url: "https://www.dececco.com/gb_en/product/fusilli-n-34/" },
    { id: "dececco-capellini", label: "De Cecco — Capellini n.9: 2~3분", url: "https://www.dececco.com/gb_en/product/capellini-n-9/" },
    { id: "elpais-pasta", label: "El País(El Comidista) — Cómo cocer la pasta: 전통 1L·10g, 절수 600~700ml/100g·소금 7~8g/L", url: "https://elpais.com/gastronomia/el-comidista/2024-05-13/como-cocer-la-pasta-del-metodo-tradicional-a-las-ultimas-tendencias.html" },
    { id: "ricardo-salt", label: "RICARDO — Salty Tales: 이탈리아 10-100-1000 규칙(100g에 소금 10g·물 1L)", url: "https://www.ricardocuisine.com/en/articles/food-chemistry/319-salty-tales" },
    { id: "martha-onepan", label: "Martha Stewart — One-Pan Pasta: 링귀니 340g + 물 4.5컵(약 1,065ml)로 한 팬에", url: "https://www.marthastewart.com/978784/one-pan-pasta" },
    { id: "gustini-tagliatelle", label: "Gustini — 생 탈리아텔레 2~3분, 물 1L/100g", url: "https://www.gustini.co.uk/blog/favorite-italian-recipes/tagliatelle-recipe-make-tagliatelle-yourself/" },
    { id: "tagliatelle-org", label: "tagliatelle.org — How to Cook Fresh Tagliatelle: 생면 2~3분·냉장 3~4분·건조 달걀 4~8분", url: "https://tagliatelle.org/making/cooking/" },
    { id: "cookingscientist-yield", label: "Cooking Scientist — Dry to Cooked Yields: 건면 2.2~2.5배, 생면 1.3~1.5배", url: "https://cookingscientist.com/conversions/dry-to-cooked-yields" },
    { id: "minnelea-sugo", label: "Minnelea — Quanto sugo per 2 persone: 100g 면에 소스 100~150g", url: "https://minnelea.com/blogs/ricette/quanto-sugo-per-2-persone-dosi-pasta" },
    { id: "mashed-sauce", label: "Mashed — The Golden Pasta-To-Sauce Ratio Italians Swear By(Barilla 1인분 2~4oz)", url: "https://www.mashed.com/1315901/golden-pasta-sauce-ratio-italians-follow/" },
    { id: "thalimeter-pasta", label: "ThaliMeter — Pasta Calculator: 메인 100g·사이드 55g·넉넉히 125g", url: "https://thalimeter.com/pasta-calculator/" },
    { id: "atk-coldstart", label: "America's Test Kitchen — Cold-Start Pasta: 찬물 1쿼트에 건면 1파운드", url: "https://www.americastestkitchen.com/articles/7181-start-pasta-in-cold-water" }
  ]
};
