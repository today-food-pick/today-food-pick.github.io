/* =========================================================
   푸드픽 — 주종별 회식·안주 궁합 데이터
   ---------------------------------------------------------
   · 기존 MENU_DATA(273종)의 메뉴를 cat + id로 참조하고,
     메뉴 데이터에 없는 안주(하몽·치즈, 도토리묵 등)만 custom으로 직접 적습니다(사진 없음).
   · alcohols : 주종 6종 (소주·맥주·와인·막걸리·하이볼/위스키·논알콜)
   · people   : 인원 3구간 (2~3명 / 4~6명 / 7명 이상) — 접시 수·기준 인원(mid)
   · moods    : 분위기 3종 (조용한 대화 / 시끌벅적 / 가성비)
   · dishes   : 안주 key → { cat, id } 또는 직접 정의 { name, emoji, price, kcal, group } + moods(어울리는 분위기)
       - moods에 적은 분위기에서만 그 안주를 고릅니다. (후보가 모자라면 전체에서 고름)
   · combos   : 주종별 대표 안주(mains)·서브 안주(subs)·해장/마무리(finishes)·함께 마실 것(drinks, 논알콜)
   · 금액은 2026년 서울·수도권 기준 대략적인 1접시 가격 범위이고, 주류·음료 값은 계산에 넣지 않습니다.
   ========================================================= */
window.ANJU_DATA = {
  version: "2026.12.20",
  updated: "2026-12-20",

  alcohols: [
    { id: "soju", label: "소주", emoji: "🍶", short: "소주",
      tagline: "매콤·기름진 안주와 찰떡",
      lead: "소주는 매콤하고 기름진 안주에 강해요. 국물 안주를 하나 곁들이면 더 좋습니다." },
    { id: "beer", label: "맥주", emoji: "🍺", short: "맥주",
      tagline: "바삭 튀김·구이와 최고",
      lead: "맥주는 튀김이나 구이처럼 바삭하고 짭짤한 안주와 잘 어울려요." },
    { id: "wine", label: "와인", emoji: "🍷", short: "와인",
      tagline: "치즈·해산물·고기와 우아하게",
      lead: "와인은 치즈·하몽 같은 담백한 안주와 해산물·스테이크에 잘 맞아요." },
    { id: "makgeolli", label: "막걸리", emoji: "🥛", short: "막걸리",
      tagline: "전·두부·수육과 든든하게",
      lead: "막걸리는 전·두부·수육처럼 담백하고 고소한 한식 안주와 잘 어울려요." },
    { id: "highball", label: "하이볼·위스키", emoji: "🥃", short: "하이볼·위스키",
      tagline: "구이·마른안주와 깔끔하게",
      lead: "하이볼·위스키는 기름진 구이와 짭짤한 마른안주에 잘 맞아요." },
    { id: "nonalcohol", label: "논알콜", emoji: "🍹", short: "논알콜",
      tagline: "안주는 그대로, 음료로 깔끔하게",
      lead: "술 없이도 안주는 그대로 즐기고, 탄산·차·스무디 같은 음료를 곁들여요." }
  ],

  people: [
    { id: "p23", label: "2~3명", short: "2~3명", mid: 3,
      mainPlates: 1, subPlates: 1, finishPlates: 3,
      plateNote: "대표 안주 1접시 · 서브 안주 1접시 · 마무리 1인 1그릇" },
    { id: "p46", label: "4~6명", short: "4~6명", mid: 5,
      mainPlates: 2, subPlates: 1, finishPlates: 5,
      plateNote: "대표 안주 2접시 · 서브 안주 1접시 · 마무리 1인 1그릇" },
    { id: "p7", label: "7명 이상", short: "7명+", mid: 8,
      mainPlates: 3, subPlates: 2, finishPlates: 8,
      plateNote: "대표 안주 3접시 · 서브 안주 2접시 · 마무리 1인 1그릇" }
  ],

  moods: [
    { id: "quiet", label: "조용한 대화", emoji: "🕯️",
      reason: "조용히 대화하며 나눠 먹기 좋은 담백한 안주 위주로 골랐어요." },
    { id: "lively", label: "시끌벅적", emoji: "🎉",
      reason: "여럿이 와글와글 나눠 먹기 좋은 넉넉한 안주로 골랐어요." },
    { id: "value", label: "가성비", emoji: "💰",
      reason: "가격 부담이 적으면서 양 있는 안주 위주로 골랐어요." }
  ],

  /* 안주 key → 메뉴 참조(cat+id) 또는 직접 정의 + 어울리는 분위기(moods) */
  dishes: {
    /* 고기·구이·찌개 (한식 안주) */
    "samgyeopsal": { cat: "dinner", id: "samgyeopsal", moods: ["lively"] },
    "daepae-samgyeopsal": { cat: "dinner", id: "daepae-samgyeopsal", moods: ["lively", "value"] },
    "gopchang": { cat: "dinner", id: "gopchang", moods: ["lively"] },
    "late-gopchang-gui": { cat: "late", id: "late-gopchang-gui", moods: ["lively"] },
    "late-makchang-gui": { cat: "late", id: "late-makchang-gui", moods: ["lively"] },
    "dubu-kimchi": { cat: "dinner", id: "dubu-kimchi", moods: ["lively", "value"] },
    "golbaengi": { cat: "dinner", id: "golbaengi", moods: ["lively", "value"] },
    "gamjatang": { cat: "dinner", id: "gamjatang", moods: ["lively"] },
    "dakbal": { cat: "dinner", id: "dakbal", moods: ["lively"] },
    "late-jokbal": { cat: "late", id: "late-jokbal", moods: ["lively"] },
    "late-odolppyeo": { cat: "late", id: "late-odolppyeo", moods: ["lively"] },
    "sausage-grill": { cat: "dinner", id: "sausage-grill", moods: ["lively", "value"] },
    "late-yukhoe": { cat: "late", id: "late-yukhoe", moods: ["quiet", "lively"] },
    "late-suyuk": { cat: "late", id: "late-suyuk", moods: ["quiet"] },
    "late-pyeonyuk": { cat: "late", id: "late-pyeonyuk", moods: ["quiet", "value"] },
    "late-jogae-gui": { cat: "late", id: "late-jogae-gui", moods: ["quiet"] },
    "yangkkochi": { cat: "dinner", id: "yangkkochi", moods: ["lively", "value"] },
    "dak-nalgae": { cat: "dinner", id: "dak-nalgae", moods: ["lively", "value"] },
    "dakgalbi": { cat: "dinner", id: "dakgalbi", moods: ["lively"] },
    "budae-jjigae": { cat: "dinner", id: "budae-jjigae", moods: ["lively"] },
    "jokbal": { cat: "dinner", id: "jokbal", moods: ["lively"] },
    "bossam": { cat: "dinner", id: "bossam", moods: ["quiet", "lively"] },
    "maraxiangguo": { cat: "dinner", id: "maraxiangguo", moods: ["lively"] },

    /* 전·두부·마른안주·사이드 */
    "haemul-pajeon": { cat: "dinner", id: "haemul-pajeon", moods: ["lively", "value"] },
    "kimchi-jeon": { cat: "dinner", id: "kimchi-jeon", moods: ["lively", "value"] },
    "modum-jeon": { cat: "dinner", id: "modum-jeon", moods: ["lively", "value"] },
    "gyeran-mari": { cat: "dinner", id: "gyeran-mari", moods: ["value", "quiet"] },
    "odeng-tang": { cat: "dinner", id: "odeng-tang", moods: ["value", "quiet"] },
    "meoktae": { cat: "dinner", id: "meoktae", moods: ["quiet", "value"] },
    "japchae": { cat: "dinner", id: "japchae", moods: ["quiet", "value"] },
    "late-golbaengi-somyeon": { cat: "late", id: "late-golbaengi-somyeon", moods: ["lively", "value"] },
    "late-nogari": { cat: "late", id: "late-nogari", moods: ["quiet", "value"] },
    "late-mareun-anju": { cat: "late", id: "late-mareun-anju", moods: ["quiet", "value"] },
    "late-jinmichae": { cat: "late", id: "late-jinmichae", moods: ["value", "lively"] },
    "late-jwipo-gui": { cat: "late", id: "late-jwipo-gui", moods: ["quiet", "value"] },
    "late-mulmandu": { cat: "late", id: "late-mulmandu", moods: ["value"] },
    "late-eomuk-tang": { cat: "late", id: "late-eomuk-tang", moods: ["value", "quiet"] },
    "late-gyeran-jjim": { cat: "late", id: "late-gyeran-jjim", moods: ["quiet", "value"] },
    "gun-mandu": { cat: "dinner", id: "gun-mandu", moods: ["value"] },
    "takoyaki": { cat: "dinner", id: "takoyaki", moods: ["value"] },
    "tteokbokki": { cat: "lunch", id: "tteokbokki", moods: ["lively", "value"] },

    /* 치킨·튀김·피자 */
    "late-fried-chicken": { cat: "late", id: "late-fried-chicken", moods: ["lively", "value"] },
    "late-sunsal-chicken": { cat: "late", id: "late-sunsal-chicken", moods: ["lively"] },
    "late-banban-chicken": { cat: "late", id: "late-banban-chicken", moods: ["lively"] },
    "yangnyeom-chicken": { cat: "dinner", id: "yangnyeom-chicken", moods: ["lively", "value"] },
    "ganjang-chicken": { cat: "dinner", id: "ganjang-chicken", moods: ["lively"] },
    "pizza": { cat: "dinner", id: "pizza", moods: ["lively"] },
    "late-fries": { cat: "late", id: "late-fries", moods: ["value", "lively"] },
    "late-cheese-ball": { cat: "late", id: "late-cheese-ball", moods: ["value"] },
    "late-modum-twigim": { cat: "late", id: "late-modum-twigim", moods: ["value"] },
    "late-chicken-tender": { cat: "late", id: "late-chicken-tender", moods: ["value", "lively"] },

    /* 양식·해산물·이국적 */
    "late-gambas": { cat: "late", id: "late-gambas", moods: ["quiet", "lively"] },
    "steak-jeongsik": { cat: "lunch", id: "steak-jeongsik", moods: ["quiet"] },
    "late-saewoo-gui": { cat: "late", id: "late-saewoo-gui", moods: ["quiet"] },
    "salmon-sashimi": { cat: "dinner", id: "salmon-sashimi", moods: ["quiet"] },
    "brunch-plate": { cat: "lunch", id: "brunch-plate", moods: ["quiet"] },
    "risotto": { cat: "lunch", id: "risotto", moods: ["quiet"] },
    "mun-eo-sukhoe": { cat: "dinner", id: "mun-eo-sukhoe", moods: ["quiet", "value"] },
    "modeum-hoe": { cat: "dinner", id: "modeum-hoe", moods: ["quiet"] },
    "pasta": { cat: "lunch", id: "pasta", moods: ["lively", "value"] },
    "tomato-pasta": { cat: "lunch", id: "tomato-pasta", moods: ["quiet"] },
    "salad": { cat: "dinner", id: "salad", moods: ["quiet", "value"] },
    "sandwich": { cat: "lunch", id: "sandwich", moods: ["quiet", "value"] },
    "burger": { cat: "lunch", id: "burger", moods: ["value", "lively"] },
    "hambak-steak": { cat: "lunch", id: "hambak-steak", moods: ["value", "lively"] },

    /* 해장·마무리 (모든 분위기에서 고름) */
    "hwangtae-guk": { cat: "late", id: "late-hwangtae-guk", moods: ["quiet", "lively", "value"] },
    "bugeotguk": { cat: "late", id: "late-bugeotguk", moods: ["quiet", "lively", "value"] },
    "altang": { cat: "late", id: "late-altang", moods: ["quiet", "lively", "value"] },
    "kongnamul-guk": { cat: "late", id: "late-kongnamul-guk", moods: ["quiet", "lively", "value"] },
    "gul-guk": { cat: "late", id: "late-gul-guk", moods: ["quiet", "lively", "value"] },
    "chueotang": { cat: "late", id: "late-chueotang", moods: ["quiet", "lively", "value"] },
    "ramyeon": { cat: "late", id: "late-ramyeon", moods: ["quiet", "lively", "value"] },
    "cheese-ramyeon": { cat: "late", id: "late-cheese-ramyeon", moods: ["quiet", "lively", "value"] },
    "cup-ramen": { cat: "dinner", id: "cup-ramen", moods: ["quiet", "lively", "value"] },
    "ramen": { cat: "lunch", id: "ramen", moods: ["quiet", "lively", "value"] },
    "ochazuke": { cat: "lunch", id: "ochazuke", moods: ["quiet", "lively", "value"] },
    "juk": { cat: "dinner", id: "juk", moods: ["quiet", "lively", "value"] },
    "udon-dinner": { cat: "dinner", id: "udon-dinner", moods: ["quiet", "lively", "value"] },
    "zaru-soba": { cat: "lunch", id: "zaru-soba", moods: ["quiet", "lively", "value"] },
    "janchi-guksu": { cat: "lunch", id: "janchi-guksu", moods: ["quiet", "lively", "value"] },
    "kalguksu": { cat: "lunch", id: "kalguksu", moods: ["quiet", "lively", "value"] },
    "kongnamul-gukbap": { cat: "lunch", id: "kongnamul-gukbap", moods: ["quiet", "lively", "value"] },
    "udon": { cat: "lunch", id: "udon", moods: ["quiet", "lively", "value"] },

    /* 메뉴 데이터에 없는 직접 정의 안주 (사진 없음) */
    "dotorimuk": { custom: true, name: "도토리묵", emoji: "🥢", group: "한식 안주",
      price: [10000, 15000], kcal: [200, 350], moods: ["quiet", "value"] },
    "gamjajeon": { custom: true, name: "감자전", emoji: "🥔", group: "한식 안주",
      price: [10000, 15000], kcal: [450, 700], moods: ["lively", "value"] },
    "ham-cheese": { custom: true, name: "하몽·치즈 플레이트", emoji: "🧀", group: "양식 안주",
      price: [18000, 28000], kcal: [450, 700], moods: ["quiet"] },
    "cheese-plate": { custom: true, name: "치즈 플레이트", emoji: "🧀", group: "양식 안주",
      price: [15000, 24000], kcal: [400, 600], moods: ["quiet", "value"] },
    "olive-nuts": { custom: true, name: "올리브·견과 한 접시", emoji: "🫒", group: "양식 안주",
      price: [8000, 12000], kcal: [250, 400], moods: ["quiet", "value"] },
    "bruschetta": { custom: true, name: "브루스케타", emoji: "🍞", group: "양식 안주",
      price: [9000, 14000], kcal: [300, 450], moods: ["lively", "value"] },
    "fruit-plate": { custom: true, name: "과일 플레이트", emoji: "🍇", group: "마무리",
      price: [10000, 16000], kcal: [120, 220], moods: ["quiet", "lively", "value"] },

    /* 논알콜 — 함께 마실 음료 (drinks 카테고리 메뉴 참조) */
    "drink-lemon-ade": { cat: "drinks", id: "lemon-ade", moods: ["quiet", "lively", "value"] },
    "drink-grapefruit-ade": { cat: "drinks", id: "grapefruit-ade", moods: ["quiet", "lively", "value"] },
    "drink-grape-ade": { cat: "drinks", id: "grape-ade", moods: ["quiet", "lively", "value"] },
    "drink-ssikhye": { cat: "drinks", id: "ssikhye", moods: ["quiet", "lively", "value"] },
    "drink-sujeonggwa": { cat: "drinks", id: "sujeonggwa", moods: ["quiet", "lively", "value"] },
    "drink-misugaru": { cat: "drinks", id: "misugaru", moods: ["quiet", "lively", "value"] },
    "drink-yuja-tea": { cat: "drinks", id: "yuja-tea", moods: ["quiet", "lively", "value"] },
    "drink-green-tea": { cat: "drinks", id: "green-tea", moods: ["quiet", "lively", "value"] },
    "drink-strawberry-latte": { cat: "drinks", id: "strawberry-latte", moods: ["quiet", "lively", "value"] },
    "drink-mango-smoothie": { cat: "drinks", id: "mango-smoothie", moods: ["quiet", "lively", "value"] }
  },

  /* 주종별 안주 후보 — 대표 안주(mains) · 서브 안주(subs) · 해장/마무리(finishes) · 논알콜만 drinks */
  combos: {
    soju: {
      mains: ["samgyeopsal", "daepae-samgyeopsal", "gopchang", "late-makchang-gui", "dubu-kimchi",
        "haemul-pajeon", "kimchi-jeon", "golbaengi", "gamjatang", "dakbal", "late-jokbal",
        "late-odolppyeo", "sausage-grill", "late-yukhoe", "late-suyuk", "late-pyeonyuk",
        "late-jogae-gui", "yangkkochi", "dak-nalgae", "odeng-tang"],
      subs: ["gyeran-mari", "odeng-tang", "kimchi-jeon", "haemul-pajeon", "late-golbaengi-somyeon",
        "meoktae", "late-nogari", "late-mareun-anju", "late-jinmichae", "late-mulmandu",
        "modum-jeon", "japchae", "late-eomuk-tang", "late-gyeran-jjim"],
      finishes: ["hwangtae-guk", "bugeotguk", "altang", "kongnamul-guk", "gul-guk", "ramyeon", "chueotang"],
      drinks: []
    },
    beer: {
      mains: ["late-fried-chicken", "late-sunsal-chicken", "late-banban-chicken", "yangnyeom-chicken",
        "ganjang-chicken", "pizza", "late-gopchang-gui", "sausage-grill", "dak-nalgae", "jokbal",
        "bossam", "maraxiangguo", "late-pyeonyuk", "late-suyuk", "late-yukhoe"],
      subs: ["late-fries", "late-cheese-ball", "late-modum-twigim", "meoktae", "late-mareun-anju",
        "takoyaki", "gun-mandu", "tteokbokki", "late-eomuk-tang", "late-chicken-tender",
        "late-nogari", "haemul-pajeon", "modum-jeon"],
      finishes: ["ramyeon", "cheese-ramyeon", "hwangtae-guk", "kongnamul-guk", "odeng-tang",
        "late-mulmandu", "cup-ramen"],
      drinks: []
    },
    wine: {
      mains: ["ham-cheese", "late-gambas", "steak-jeongsik", "late-jogae-gui", "late-saewoo-gui",
        "salmon-sashimi", "brunch-plate", "risotto", "mun-eo-sukhoe", "modeum-hoe",
        "cheese-plate", "pasta", "pizza", "sausage-grill"],
      subs: ["olive-nuts", "ham-cheese", "cheese-plate", "salad", "tomato-pasta", "sandwich",
        "late-fries", "late-gambas", "bruschetta", "fruit-plate"],
      finishes: ["ochazuke", "juk", "udon-dinner", "zaru-soba", "fruit-plate"],
      drinks: []
    },
    makgeolli: {
      mains: ["haemul-pajeon", "kimchi-jeon", "modum-jeon", "gamjajeon", "dotorimuk", "dubu-kimchi",
        "bossam", "late-suyuk", "jokbal", "japchae", "dakgalbi", "budae-jjigae", "late-pyeonyuk"],
      subs: ["gyeran-mari", "odeng-tang", "late-mulmandu", "dotorimuk", "gamjajeon", "late-jwipo-gui",
        "late-eomuk-tang", "late-gyeran-jjim", "japchae", "kimchi-jeon", "modum-jeon"],
      finishes: ["janchi-guksu", "kalguksu", "kongnamul-gukbap", "bugeotguk", "ramyeon", "udon",
        "kongnamul-guk"],
      drinks: []
    },
    highball: {
      mains: ["late-gambas", "steak-jeongsik", "late-yukhoe", "sausage-grill", "late-gopchang-gui",
        "meoktae", "late-saewoo-gui", "late-jogae-gui", "burger", "hambak-steak"],
      subs: ["late-cheese-ball", "late-mareun-anju", "late-nogari", "late-fries", "gyeran-mari",
        "ham-cheese", "olive-nuts", "late-jwipo-gui", "late-jinmichae", "bruschetta",
        "late-golbaengi-somyeon"],
      finishes: ["ochazuke", "ramen", "udon", "juk", "hwangtae-guk", "bugeotguk"],
      drinks: []
    },
    nonalcohol: {
      mains: ["late-fried-chicken", "pizza", "samgyeopsal", "daepae-samgyeopsal", "haemul-pajeon",
        "gopchang", "maraxiangguo", "yangkkochi", "bossam", "jokbal", "late-gambas",
        "steak-jeongsik", "late-yukhoe", "risotto", "burger", "hambak-steak", "late-jogae-gui"],
      subs: ["gyeran-mari", "late-fries", "late-cheese-ball", "odeng-tang", "kimchi-jeon",
        "tteokbokki", "late-mulmandu", "late-jwipo-gui", "late-mareun-anju", "takoyaki",
        "haemul-pajeon", "salad", "olive-nuts", "bruschetta"],
      finishes: ["juk", "janchi-guksu", "kalguksu", "ochazuke", "udon", "ramen"],
      drinks: ["drink-lemon-ade", "drink-grapefruit-ade", "drink-grape-ade", "drink-ssikhye",
        "drink-sujeonggwa", "drink-misugaru", "drink-yuja-tea", "drink-green-tea",
        "drink-strawberry-latte", "drink-mango-smoothie"]
    }
  }
};
