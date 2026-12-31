/* =========================================================
   오늘 뭐 먹지 — 화면 동작
   ---------------------------------------------------------
   · 선택 로직은 picker-core.js, 데이터는 menu-data.js
   · 이 파일은 DOM 렌더링·이벤트·localStorage만 담당합니다.
   ========================================================= */
(function () {
  "use strict";

  var Core = window.MenuPickerCore;
  var DATA = window.MENU_DATA;

  /* ---------- 데이터 지연 로드 ----------
     assets/data-manifest.js (FOODPICK_DATA_MANIFEST)가 파일별 버전·전역 이름과
     모드별로 필요한 데이터를 알려 줍니다. 첫 화면(홈)은 modes.menu(메뉴 273종·영양·장보기·코스)만
     정적으로 싣고, 나머지 모드의 데이터는 그 모드를 처음 열 때 <script> 로 불러옵니다.
     전용 페이지(20종)는 menu-data.js + 그 모드의 데이터만 정적으로 싣습니다. */
  var MANIFEST = (typeof window !== "undefined" && window.FOODPICK_DATA_MANIFEST) || { versions: {}, globals: {}, modes: {} };
  var pendingScripts = {};      /* 데이터 파일명 → 로드 완료를 기다리는 콜백 목록 */

  function modeDataFiles(mode) {
    var out = ["menu-data.js"];
    var extra = (MANIFEST.modes || {})[mode] || [];
    for (var i = 0; i < extra.length; i++) if (out.indexOf(extra[i]) === -1) out.push(extra[i]);
    return out;
  }

  function dataLoaded(file) {
    var g = (MANIFEST.globals || {})[file];
    if (!g) return true;
    return typeof window !== "undefined" && !!window[g];
  }

  function modeDataReady(mode) {
    var files = modeDataFiles(mode);
    for (var i = 0; i < files.length; i++) if (!dataLoaded(files[i])) return false;
    return true;
  }

  function dataFileUrl(file) {
    var v = (MANIFEST.versions || {})[file];
    return "assets/" + file + (v ? "?v=" + v : "");
  }

  /* 필요한 데이터 파일을 <script> 로 붙입니다. 이미 다 있으면 즉시 cb(true) (동기). */
  function ensureData(files, cb) {
    var missing = [];
    for (var i = 0; i < files.length; i++) {
      if (!dataLoaded(files[i]) && missing.indexOf(files[i]) === -1) missing.push(files[i]);
    }
    if (!missing.length) { if (cb) cb(true); return true; }
    var left = missing.length, failed = false;
    for (var j = 0; j < missing.length; j++) {
      (function (file) {
        loadDataScript(file, function (ok) {
          if (!ok) failed = true;
          left -= 1;
          if (left === 0 && cb) cb(!failed);
        });
      })(missing[j]);
    }
    return false;
  }

  function loadDataScript(file, done) {
    if (typeof document === "undefined" || !document.createElement) { done(false); return; }
    var queue = pendingScripts[file];
    if (queue) { queue.push(done); return; }
    queue = pendingScripts[file] = [done];
    var s = document.createElement("script");
    var finish = function (ok) {
      var q = pendingScripts[file] || [];
      delete pendingScripts[file];
      for (var i = 0; i < q.length; i++) { try { q[i](ok); } catch (e) { /* 무시 */ } }
    };
    s.onload = function () { finish(true); };
    s.onerror = function () { finish(false); };
    s.async = true;
    s.src = dataFileUrl(file);
    (document.head || document.documentElement || document.body || { appendChild: function () {} }).appendChild(s);
  }

  /* 지연 데이터가 막 도착했을 때 그 모드의 저장값(loadX)을 다시 읽어 옵니다. */
  function restoreModeState(mode) {
    if (mode === "diet") { loadDiet(); syncDietInputs(); }
    else if (mode === "expiry") loadExpiry();
    else if (mode === "splitbill") dpLoad();
    else if (mode === "foodguide") fgLoad();
    else if (mode === "holidaykcal") hkLoad();
    else if (mode === "reheat") rhLoad();
    else if (mode === "giftset") gsLoad();
    else if (mode === "sober") drLoad();
    else if (mode === "charye") cyLoad();
    else if (mode === "hleft") hlLoad();
    else if (mode === "soup") soupLoad();
    else if (mode === "ramen") ramenLoad();
    else if (mode === "seasoning") seasoningLoad();
    else if (mode === "airfryer") afLoad();
    else if (mode === "unitprice") upLoad();
    else if (mode === "rice") rcLoad();
    else if (mode === "broth") brLoad();
    else if (mode === "defrost") dfLoad();
    else if (mode === "mwatt") mwLoad();
    else if (mode === "coffeebrew") cbLoad();
    else if (mode === "pasta") paLoad();
    else if (mode === "pickle") pkLoad();
    else if (mode === "bakingpan") bpLoad();
  }
  var SITE_URL = "https://today-food-pick.github.io/";
  /* 전용 페이지가 있는 최신 모드 9종의 결과 공유·복사 문구 끝 링크는 홈이 아니라 자기 전용 페이지로 보냅니다. */
  var MODE_PAGE_URL = {
    seasonal: SITE_URL + "seasonal.html",
    alcohol: SITE_URL + "alcohol.html",
    splitbill: SITE_URL + "splitbill.html",
    unitconv: SITE_URL + "unitconv.html",
    timer: SITE_URL + "timer.html",
    seollal: SITE_URL + "seollal.html",
    meatcut: SITE_URL + "meatcut.html",
    waste: SITE_URL + "waste.html",
    protein: SITE_URL + "protein.html",
    holidaykcal: SITE_URL + "holiday-kcal.html",
    reheat: SITE_URL + "reheat.html",
    giftset: SITE_URL + "giftset.html",
    sober: SITE_URL + "sober.html",
    charye: SITE_URL + "charye.html",
    hleft: SITE_URL + "holiday-leftover.html",
    soup: SITE_URL + "soup-pot.html",
    ramen: SITE_URL + "ramen-lab.html",
    seasoning: SITE_URL + "seasoning-ratio.html",
    airfryer: SITE_URL + "airfryer-guide.html",
    unitprice: SITE_URL + "unit-price.html",
    rice: SITE_URL + "rice-ratio.html",
    broth: SITE_URL + "broth-ratio.html",
    defrost: SITE_URL + "defrost-guide.html",
    mwatt: SITE_URL + "microwave-watt.html",
    coffeebrew: SITE_URL + "coffee-brew.html",
    pasta: SITE_URL + "pasta-guide.html",
    pickle: SITE_URL + "pickle-brine.html",
    bakingpan: SITE_URL + "baking-pan.html"
  };
  var LS_HISTORY = "menuPicker.history.v1";
  var LS_PREFS = "menuPicker.prefs.v1";
  var LS_FAVORITES = "menuPicker.favorites.v1";
  var LS_VOTE_CHOICE = "menuPicker.voteChoice.v1";
  var LS_DIET = "menuPicker.diet.v1";
  var LS_SHOPPING = "menuPicker.shopping.v1";
  var LS_SAVINGS = "menuPicker.savings.v1";
  var LS_MEALS = "menuPicker.meals.v1";
  var LS_EXPIRY = "menuPicker.expiry.v1";
  var LS_MONTHBUDGET = "menuPicker.monthbudget.v1";
  var LS_SEASONAL = "menuPicker.seasonal.v1";
  var LS_SPLIT = "menuPicker.splitbill.v1";
  var LS_FOODGUIDE = "menuPicker.foodguide.v1";
  var LS_UNITCONV = "menuPicker.unitconv.v1";
  var LS_SEOLLAL = "menuPicker.seollal.v1";
  var LS_MEATCUT = "menuPicker.meatcut.v1";
  var LS_WASTE = "menuPicker.waste.v1";
  var LS_PROTEIN = "menuPicker.protein.v1";
  var LS_HOLIDAYKCAL = "menuPicker.holidaykcal.v1";
  var LS_REHEAT = "menuPicker.reheat.v1";
  var LS_GIFTSET = "menuPicker.giftset.v1";
  var LS_SOBER = "menuPicker.sober.v1";
  var LS_CHARYE = "menuPicker.charye.v1";
  var LS_HLEFT = "menuPicker.hleft.v1";
  var LS_SOUP = "menuPicker.soup.v1";
  var LS_RAMEN = "menuPicker.ramen.v1";
  var LS_SEASONING = "menuPicker.seasoning.v1";
  var LS_AIRFRYER = "menuPicker.airfryer.v1";
  var LS_UNITPRICE = "menuPicker.unitprice.v1";
  var LS_RICE = "menuPicker.rice.v1";
  var LS_BROTH = "menuPicker.broth.v1";
  var LS_DEFROST = "menuPicker.defrost.v1";
  var LS_MWATT = "menuPicker.mwatt.v1";
  var LS_COFFEEBREW = "menuPicker.coffeebrew.v1";
  var LS_PASTA = "menuPicker.pasta.v1";
  var LS_PICKLE = "menuPicker.pickle.v1";
  var LS_BAKINGP = "menuPicker.bakingPan.v1";
  var LS_RECENT_TOOLS = "menuPicker.recentTools.v1";   /* 최근 쓴 도구(모드) id — 가장 최근이 앞, 최대 5 */
  var LS_RESUME = "menuPicker.resume.v1";                /* 도구별 마지막 상태(?s= 링크용) — 최근 도구만, 최대 5 */
  var LS_FAV_TOOLS = "menuPicker.favTools.v1";           /* 즐겨찾기한 도구(모드) id — 최대 12 */
  var RECENT_TOOLS_MAX = 5;
  var FAV_TOOLS_MAX = 12;
  var SS_LF_HANDOFF = "menuPicker.lfHandoff.v1";
  var MAX_HISTORY = 12;
  var MAX_FAVORITES = 60;
  var photoCache = {};      /* 사진 경로 → 로드된 Image (결과 카드 PNG 저장시 재사용) */

  function preloadPhoto(item) {
    if (!item || !item.photo) return null;
    var cached = photoCache[item.photo];
    if (cached) return cached;
    if (!window.Image) return null;
    var img = new window.Image();
    img.decoding = "async";
    img.src = item.photo;
    photoCache[item.photo] = img;
    return img;
  }

  function loadedPhoto(item) {
    var img = item && item.photo ? photoCache[item.photo] : null;
    if (!img || img.complete === false) return null;
    if (!(img.width || img.naturalWidth)) return null;
    return img;
  }

  var state = {
    categoryId: "lunch",
    filters: {},            /* { lunch: { type: ["한식"], budget: ["under10"] } } */
    excludeRecent: true,
    recentWindow: "3d",     /* 최근 먹은 메뉴 빼기: 3d | 7d | 5n */
    favOnly: false,         /* 내 즐겨찾기만 돌리기 */
    dietFilters: {},        /* { lowSugar, lowSodium, noSeafood, noDairyNoodle, noSpicy, noCaffeine } */
    mode: "random",
    history: [],
    favorites: [],
    panelTab: "favorites",
    favClearArmed: false,
    favClearTimer: null,
    pool: [],
    lastResult: null,
    lastResultCategory: null,
    confirmedKey: null,
    rolling: false,
    rollToken: 0,
    tournament: null,
    cupActive: false,
    weekPlan: null,
    weekText: "",
    ladderOpen: false,
    ladderSize: 4,
    ladderPeople: ["1번", "2번", "3번", "4번", "5번", "6번"],
    ladderMenus: [],
    ladderPlan: null,
    ladderRevealed: [],
    ladderPlaying: null,
    ladderNote: "",
    ladderText: "",
    rouletteOpen: false,
    rouletteSize: 4,
    roulettePeople: ["나", "동료1", "동료2", "동료3", "동료4", "동료5", "동료6", "동료7"],
    rouletteKind: "meal",
    rouletteRotation: 0,
    rouletteWinner: null,
    rouletteSpinning: false,
    rouletteSpinData: null,
    rouletteSpinTimer: null,
    rouletteText: "",
    settleOpen: false,
    settleTotal: "48000",
    settlePeople: 4,
    settleMode: "split",
    settleResult: null,
    settleText: "",
    appMode: "menu",       /* menu | brand | fridge | diet | weekly | nutrition */
    recentTools: [],       /* 최근 쓴 도구(모드) id — 가장 최근이 앞, 최대 5 */
    resume: {},            /* 이어하기: { 모드: { s: ?s= 코드, h: 상태 요약, t: 시각 } } */
    favTools: [],          /* 즐겨찾기한 도구(모드) id — 최대 12 */
    modeLoadPending: "",    /* 지연 데이터를 불러오는 중인 모드 */
    weekly: { days: 5, meal: "lunch", budget: "normal", style: "balanced" },
    weeklyPlan: null,
    weeklyText: "",
    nutQuery: "",
    nutSource: "all",
    nutKcal: "all",
    nutProtein: 0,
    nutSort: "default",
    nutPage: 1,
    sit: { id: "late-light", budget: "all" },
    sitPick: null,
    sitText: "",
    sitRolling: false,
    sitToken: 0,
    val: { min: 15000, minInput: "15000", group: "all", mode: "delivery" },
    valPickId: null,
    valText: "",
    valShowAll: false,
    shopMenus: [],          /* 장보기 담은 메뉴 [{id, name, emoji, category}] */
    shopCustom: [],         /* 직접 추가한 재료 이름 */
    shopOwned: [],          /* 보유 체크한 재료 id (직접 추가는 custom:이름) */
    sav: { deliveryFreq: 4, deliveryCost: 15000, deliverySwap: 3, coffeeFreq: 5, coffeeCost: 4500, coffeeCut: 3, homeMealCost: 4000 },
    meals: [],              /* 식사 기록 [{ id, category, name, emoji, date, at }] */
    mealMonth: null,        /* 달력에 보여 줄 달 { year, month(1~12) } */
    mealSelDate: "",        /* 선택한 날짜 "YYYY-MM-DD" */
    mealAddDate: "",        /* 직접 기록 추가 날짜 "YYYY-MM-DD" */
    anjuAlcohol: "soju",    /* 회식·안주: 주종 */
    anjuPeople: "p46",      /* 회식·안주: 인원 구간 */
    anjuMood: "lively",     /* 회식·안주: 분위기 */
    anjuResult: null,
    anjuText: "",
    cafeSit: "sugar",       /* 카페·간식: 상황 */
    cafeCaffeine: "all",    /* 카페·간식: 카페인 여부 */
    cafeBudget: "all",      /* 카페·간식: 예산 */
    cafeResult: null,
    cafeText: "",
    cafeNutri: false,       /* 칼로리·당류 참고 펼침 */
    dv: { foodPrice: 15000, deliveryTip: 3000, extraMenu: 0, deliveryCoupon: 0, pickupType: "amount", pickupValue: 0, pickupTime: 20, pickupFare: 0, people: 1 },
    dvText: "",
    cvsBrand: "all",        /* 편의점 조합: 브랜드 (all | gs25 | cu | seven | emart24) */
    cvsPurpose: "meal",     /* 편의점 조합: 목적 (meal | value | protein | night | sweet) */
    cvsBudget: "all",       /* 편의점 조합: 예산 (under5 | under7 | under10 | all) */
    cvsResult: null,
    cvsText: "",
    pa: { food: "chicken", big: 2, normal: 2, small: 0, mode: "meal", price: 23000, budget: 30000 }, /* 모임 주문 */
    paText: "",
    hm: { menu: "kimchi-jjigae", customName: "", people: 2, out: 20000, grocery: 8400, minutes: 40, hourly: 10700 }, /* 집밥 vs 외식 (2027 최저시급) */
    hmText: "",
    sf: { situation: "lunch", restr: [] }, /* 안심 외식: 식사 상황·동행인 제한 조건 */
    sfResult: null,
    sfText: "",
    mp: { theme: "highprotein", period: "d3", people: 1 }, /* 도시락·밀프렙: 테마·기간(3·5일)·인원 */
    mpText: "",
    cf: { group: "adult", picks: {} }, /* 카페인·당류: 기준·오늘 마신·먹은 항목 수량 */
    wo: { menu: "chicken-half", customKcal: "", weight: "65" }, /* 운동 환산: 메뉴·직접 kcal·체중 */
    woText: "",
    sb: { mode: "level", level: "lv1", mood: "quick", budget: "all" }, /* 혼밥 추천: 레벨/기분·예산 */
    sbResult: null,
    sbText: "",
    lf: { selected: [], filter: "all", kind: "all", showAll: false }, /* 냉장고 파먹기: 고른 재료·부족 재료 필터·종류 */
    lfResult: null,
    lfText: "",
    ng: { situation: "late-light", place: "all", budget: "all" }, /* 야식·해장: 상황·장소·예산 */
    ngResult: null,
    ngText: "",
    sp: { menuId: "kimchi-jjigae" }, /* 혈당·나트륨 스파이크 체크: 고른 메뉴 */
    spText: "",
    of: { days: 20, type: "eatout", avg: 13000, prep: 2, budget: "10000" }, /* 직장인 점심 비교: 출근일수·유형·평균값·지참 횟수·예산 */
    ofPick: null,
    ofText: "",
    wp: { meal: "both", style: "balanced", budget: 120000 }, /* 7일 식단 플래너: 식사 형태·스타일·주간 예산 */
    wpPlan: null,
    wpText: "",
    cp: { foodPrice: 15000, tip: 3000, pickupType: "amount", pickupValue: 2000, coupons: [ /* 배달 쿠폰 역산기 */
      { type: "amount", value: 3000, max: 0, minOrder: 15000 },
      { type: "percent", value: 10, max: 5000, minOrder: 18000 },
      { type: "amount", value: 5000, max: 0, minOrder: 20000 }
    ] },
    cpText: "",
    exItems: [],            /* 소비기한 관리: [{id, bought, storage}] */
    exText: "",
    exCustom: { name: "", storage: "fridge", days: "7" }, /* 직접 추가 입력 */
    exBackupText: "",
    exClearArmed: false,
    mb: { budget: 450000, spent: 180000, day: "" }, /* 월 식비 페이스: day "" = 오늘 */
    mbRecs: null,
    mbText: "",
    mbExclude: [],          /* 다른 메뉴 보기에서 제외할 메뉴 id */
    se: { month: "" },      /* 제철 식재료: month "" = 이번 달 */
    seText: "",
    al: { sex: "male", weight: 70, hours: 0, drinks: {} }, /* 술 깨는 시간: 성별·체중·경과 시간·음료 잔 수 */
    alText: "",
    dp: Core.splitDefaultState(), /* 회식·술자리 정산: 인원·이름·술 마심·참석 차수·차수별 금액 */
    dpText: "",
    fg: { tab: "subs", cat: "all", query: "" }, /* 재료 대체·보관 사전: 탭·분류·검색어 */
    fgText: "",
    uc: Core.unitconvNormalize(null), /* 요리 계량 변환: 양·단위·재료·기준/만들 인분 */
    ucText: "",
    tm: Core.timerDefaults(),         /* 조리 타이머: 그룹·프리셋·익힘 정도·열원 */
    tmText: "",
    tmRun: { status: "idle", endAt: 0, remaining: 0, total: 0, timerId: null }, /* 타이머 실행 상태 */
    sl: Core.seollalNormalize(null), /* 설 명절 상차림: 인원·차릴 음식 */
    slText: "",
    mc: Core.meatcutNormalize(null), /* 고기·회 부위 가이드: 구분·검색어·인원 */
    mcText: "",
    ws: Core.wasteNormalize(null),   /* 분리배출 가이드: 갈래·검색어 */
    wsText: "",
    pt: Core.proteinNormalize(null), /* 단백질 가성비: 체중·목표·식품 갈래 */
    ptText: "",
    hk: Core.hkNormalize(null),      /* 설 명절 음식 칼로리: 체중·갈래·담은 음식 */
    hkText: "",
    rh: Core.rhNormalize(null),      /* 재가열 시간: 기기·상태·갈래·음식 */
    rhText: "",
    gs: Core.gsNormalize(null),      /* 설 선물세트 실속 비교: 예산·세트 3종 */
    gsText: "",
    dr: Core.drNormalize(null),      /* 한 달 금주·절주 절약: 성별·주종·횟수·잔·술값·목표 */
    drText: "",
    cy: Core.cyNormalize(null),      /* 설 차례상 진설: 차림·인원·준비물 체크 */
    cyText: "",
    hl: Core.hlNormalize(null),      /* 설 연휴 남은 명절 음식: 고른 남은 음식·뽑은 레시피·갈래 */
    hlText: "",
    su: Core.soupNormalize(null),    /* 겨울 국물·전골: 인원·맵기·육수·직접 고른 메뉴·장본 체크 */
    suText: "",
    ra: Core.ramenNormalize(null),   /* 라면 꿀조합: 라면 종류·스프 양·국물 섭취·토핑 체크 */
    raText: "",
    sg: Core.seasoningNormalize(null),  /* 한식 양념 비율: 요리·인원·간·단위·체크 */
    sgText: "",
    af: Core.airfryerNormalize(null),  /* 에어프라이어: 음식·인원·두께·기기·온도·시간 */
    afText: "",
    up: Core.unitpriceNormalize(null),  /* 마트 단가 비교: 단위·상품 4칸(가격·용량·묶음·쿠폰) */
    upText: "",
    rc: Core.riceNormalize(null),    /* 쌀·밥물 계량: 곡물·인분·도구·불림 */
    rcText: "",
    br: Core.brothNormalize(null),   /* 육수 비율: 육수·인분·진하기 */
    brText: "",
    df: Core.defrostNormalize(null), /* 냉동 해동 가이드: 식재료·중량·방법 */
    dfText: "",
    mw: Core.mwattNormalize(null),   /* 전자레인지 와트 변환: 기준 출력·내 출력·분·초·반올림 */
    mwText: "",
    cb: Core.cbNormalize(null),      /* 커피 원두·물 비율: 추출 방식·진하기·입력 기준·잔 수·원두 g·완성량 ml */
    cbText: "",
    ps: Core.paNormalize(null),      /* 파스타 면 계량·삶기: 면·인원·스타일·익힘·물·소금 방식 */
    paText: "",
    paRun: { status: "idle", endAt: 0, remaining: 0, total: 0, timerId: null },   /* 삶기 타이머 상태 */
    pk: Core.pkNormalize(null),      /* 피클·장아찌·소금물: 탭·비율·물·산도·재료 무게·염도·소금 */
    pkText: "",
    bp: Core.bpNormalize(null),      /* 베이킹 틀 변환: 원본 틀·바꿀 틀 모양과 치수·높이 보정·기본 배합 */
    bpText: "",
    diet: {
      sex: "female", age: "30", height: "165", weight: "60",
      activity: "light", goal: "lose", filter: "all", pickId: null
    },
    brandGroup: "chicken", /* chicken | pizza | cvs | all */
    brandResult: null,
    fridgeSelected: [],    /* 고른 냉장고 재료 id (고른 순서) */
    fridgePick: null,      /* 가능한 메뉴 중 뽑힌 레시피 (FRIDGE_DATA) */
    fridgeShowAll: false,
    clearArmed: false,
    clearTimer: null,
    toastTimer: null,
    voteItems: null,
    voteCategory: null,
    voteText: "",
    courseOpen: false,
    courseSituation: "work",
    courseBudget: "30to50",
    coursePeople: 4,
    courseResult: null,
    courseText: "",
    voteLinkOpen: false,
    votePicks: [],
    voteUrl: "",
    voteLinkText: "",
    voteEntry: null,
    voteChoiceText: "",
    pendingBackup: null,  /* 공유 링크(?backup=)로 받은 식사 기록·장보기 목록: { type, data } */
    compare: [],          /* 비교함: 저장한 결과 스냅샷(foodpick_saved_results_v1, 최대 20건) */
    comparePicked: null,  /* 비교표에 나란히 볼 항목 id(최대 3개). null이면 최근 것부터 자동 선택 */
    finder: { open: false, query: "", group: "all" }  /* 도구 빠른 검색·필터(접힌 상태가 기본) */
  };

  /* ---------- 작은 도우미 ---------- */
  function $(id) { return document.getElementById(id); }
  function txt(el, v) { if (el) el.textContent = v; }
  function html(el, v) { if (el) el.innerHTML = v; }
  function show(el, on) { if (el) el.hidden = !on; }
  function toggleClass(el, name, on) {
    if (el && el.classList) el.classList.toggle(name, !!on);
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function hasTimeout() { return typeof window.setTimeout === "function"; }
  /* 21차 접근성: prefers-reduced-motion: reduce 이면 부드러운 스크롤 대신 바로 이동합니다. */
  function motionOK() {
    try { return !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return true; }
  }
  function scrollToEl(el, block) {
    if (!el || !el.scrollIntoView) return;
    try { el.scrollIntoView({ behavior: motionOK() ? "smooth" : "auto", block: block || "center" }); } catch (e) { /* 무시 */ }
  }

  function lsGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function lsSet(key, value) {
    try { window.localStorage.setItem(key, value); return true; } catch (e) { return false; }
  }

  function category() { return Core.categoryById(state.categoryId) || DATA.categories[0]; }

  function filtersOf(catId) {
    if (!state.filters[catId]) state.filters[catId] = {};
    return state.filters[catId];
  }

  function filterDef(cat, key) {
    var groups = cat.filters || [];
    for (var i = 0; i < groups.length; i++) if (groups[i].key === key) return groups[i];
    return null;
  }

  /* ---------- 원클릭 테마 ---------- */
  /* 한 번 누르면 그 조건만 걸고 바로 한 가지를 뽑아 줍니다. */
  var THEMES = [
    { key: "haejang", group: "mood", value: "해장" },
    { key: "light", group: "mood", value: "다이어트/가벼운" },
    { key: "spicy", group: "mood", value: "매운 거" },
    { key: "rainy", group: "mood", value: "비 오는 날" },
    { key: "cheap", group: "budget", value: "under10" }
  ];

  function themeByKey(key) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].key === key) return THEMES[i];
    return null;
  }

  function themeSupported(cat, theme) {
    var def = filterDef(cat, theme.group);
    if (!def || !def.options) return false;
    for (var i = 0; i < def.options.length; i++) {
      var opt = def.options[i];
      var val = (typeof opt === "string") ? opt : opt.value;
      if (val === theme.value) return true;
    }
    return false;
  }

  function resolveThemeCategory(theme) {
    if (themeSupported(category(), theme)) return category();
    var cats = DATA.categories || [];
    for (var i = 0; i < cats.length; i++) if (themeSupported(cats[i], theme)) return cats[i];
    return null;
  }

  /* ---------- 저장 ---------- */
  function loadHistory() {
    var raw = lsGet(LS_HISTORY);
    if (!raw) return [];
    try {
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (h) {
        return h && h.id && h.category && h.at && Core.itemById(h.category, h.id);
      }).slice(0, MAX_HISTORY);
    } catch (e) { return []; }
  }

  function saveHistory() {
    lsSet(LS_HISTORY, JSON.stringify(state.history));
  }

  /* 찜은 [{ id, name, emoji, category, at }] 로 저장합니다. 지금 데이터에 없는 메뉴는 버립니다. */
  function loadFavorites() {
    var raw = lsGet(LS_FAVORITES);
    if (!raw) return [];
    try {
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      var seen = {};
      return arr.filter(function (f) {
        if (!f || !f.id || !f.category) return false;
        if (!Core.itemById(f.category, f.id)) return false;
        var key = f.category + ":" + f.id;
        if (seen[key]) return false;
        seen[key] = 1;
        return true;
      }).slice(0, MAX_FAVORITES);
    } catch (e) { return []; }
  }

  function saveFavorites() {
    lsSet(LS_FAVORITES, JSON.stringify(state.favorites));
  }

  /* ---------- 최근 쓴 도구 · 즐겨찾기(도구) ----------
     로그인 없이 이 브라우저(localStorage)에만 저장합니다. 도구 = 화면 모드 id.
     · 최근: 홈에서 모드를 바꿀 때, 메뉴 뽑기 결과가 나올 때, 전용 페이지를 열 때 기록(최대 6).
     · 즐겨찾기: 모드 탭 줄(홈)·전용 페이지 맨 위의 ☆ 버튼으로 켜고 끔(최대 8).
     · 홈 히어로의 1줄 스트립은 기록이 있을 때만 그려서 첫 방문자는 높이 0입니다. */
  function loadToolList(key, max) {
    var raw = lsGet(key);
    if (!raw) return [];
    try {
      var arr = JSON.parse(raw);
      return Core.toolListClean(arr, max).filter(function (m) {
        return Object.prototype.hasOwnProperty.call(APP_PANE_IDS, m);
      });
    } catch (e) { return []; }
  }

  function loadRecentTools() { return loadToolList(LS_RECENT_TOOLS, RECENT_TOOLS_MAX); }
  function loadFavTools() { return loadToolList(LS_FAV_TOOLS, FAV_TOOLS_MAX); }

  function saveRecentTools() { lsSet(LS_RECENT_TOOLS, JSON.stringify(state.recentTools)); }
  function saveFavTools() { lsSet(LS_FAV_TOOLS, JSON.stringify(state.favTools)); }

  function isFavTool(mode) {
    return (state.favTools || []).indexOf(mode) > -1;
  }

  /* 도구 이름 — 홈 모드 탭 버튼(또는 빠른 칩)의 글자를 그대로 씁니다. */
  function modeLabel(mode) {
    var btn = $("app-switch-" + mode);
    var t = btn && btn.textContent ? String(btn.textContent).replace(/\s+/g, " ").trim() : "";
    if (!t) {
      var qid = mode === "shopping" ? "quick-shop" : (mode === "saving" ? "quick-save" : "quick-" + mode);
      var q = $(qid);
      t = q && q.textContent ? String(q.textContent).replace(/\s+/g, " ").trim() : "";
    }
    return t || mode;
  }

  function recordToolUse(mode) {
    if (!mode || !Object.prototype.hasOwnProperty.call(APP_PANE_IDS, mode)) return false;
    var prev = state.recentTools || [];
    var next = Core.recentToolPush(prev, mode, RECENT_TOOLS_MAX);
    if (next.join("|") === prev.join("|")) {
      /* 이미 맨 앞이어도 그 도구의 마지막 상태는 새로 담아 둡니다. */
      if (snapshotResume(mode)) renderRecentBar();
      return false;
    }
    state.recentTools = next;
    saveRecentTools();
    snapshotResume(mode);
    renderRecentBar();
    return true;
  }

  /* ---------- 이어하기(마지막 상태 링크) — 24차 ----------
     · 최근 쓴 도구마다 마지막 입력 상태를 shareStateEncode(?s=) 로 담아 menuPicker.resume.v1 에 둡니다.
     · 홈 스트립의 '이어하기' 칩은 index.html?app=<모드>&s=<상태> 링크로 그 상태를 그대로 복원합니다.
     · 소비기한·냉장고 재료·냉장고 파먹기·장보기·식사 기록처럼 개인 목록이 담기는 도구는
       URL에 목록을 싣지 않습니다(개인 목록은 안전하게) — 평소처럼 도구만 엽니다. */
  var RESUME_MAX_CHARS = 1400;
  var RESUME_NO_STATE = { fridge: 1, leftover: 1, expiry: 1, shopping: 1, meals: 1 };

  function loadResume(allowed) {
    var raw = lsGet(LS_RESUME);
    if (!raw) return {};
    try { return Core.resumeMapClean(JSON.parse(raw), allowed || null, RECENT_TOOLS_MAX); } catch (e) { return {}; }
  }
  function saveResume() { lsSet(LS_RESUME, JSON.stringify(state.resume || {})); }

  function shortWon(n) {
    n = Math.round(Number(n) || 0);
    if (n >= 10000) return (Math.round(n / 1000) / 10) + "만원";
    return Core.comma(n) + "원";
  }

  /* 마지막 상태를 한눈에 — 이어하기 칩에 곁들이는 짧은 요약 */
  function resumeSummary(mode) {
    try {
      var n;
      if (mode === "menu") {
        var c = Core.categoryById(state.categoryId);
        n = 0;
        var f = state.filters[state.categoryId] || {};
        Object.keys(f).forEach(function (k) { var v = f[k]; n += Array.isArray(v) ? v.length : (v ? 1 : 0); });
        return (c ? c.short : "메뉴") + (n ? " · 조건 " + n : "");
      }
      if (mode === "brand") { var bg = state.brandGroup !== "all" ? Core.brandGroupById(state.brandGroup) : null; return bg ? bg.label : ""; }
      if (mode === "diet") { var dc = Core.dietCalc(state.diet); return dc && dc.ok !== false ? ((dc.goalLabel || "") + " " + Core.comma(dc.targetKcal) + "kcal") : ""; }
      if (mode === "weekly") return state.weekly.days === 7 ? "7일 식단" : "5일 식단";
      if (mode === "nutrition") return state.nutQuery ? "‘" + String(state.nutQuery).slice(0, 10) + "’" : "";
      if (mode === "situation") return state.sitPick ? state.sitPick.name : "";
      if (mode === "value") return "최소 " + shortWon(state.val.min);
      if (mode === "saving") return "월 " + shortWon(Core.savingsCalc(state.sav).monthlySaved) + " 절약";
      if (mode === "delivery") { var dvc = Core.deliveryCalc(state.dv); return dvc.cheaper === "pickup" ? "포장이 저렴" : (dvc.cheaper === "delivery" ? "배달이 저렴" : ""); }
      if (mode === "cvs") return ({ meal: "든든한 한 끼", value: "가성비 5천원", protein: "단백질", night: "야식·해장", sweet: "달달한 간식" })[state.cvsPurpose] || "";
      if (mode === "party") return Core.partyCalc(state.pa).people + "명 모임";
      if (mode === "homevs") { var hvc = Core.homeCalc(state.hm); return hvc.cheaper === "home" ? "집밥이 저렴" : (hvc.cheaper === "out" ? "외식이 저렴" : ""); }
      if (mode === "mealprep") { var mpc = Core.mealprepCalc(state.mp); return (mpc.themeName ? mpc.themeName.split(" ")[0] : "") + " · " + mpc.periodLabel; }
      if (mode === "caffeine") return "카페인 " + Core.caffeineCalc(state.cf).totalCaffeine + "mg";
      if (mode === "solo") return state.sbResult ? state.sbResult.name : "";
      if (mode === "night") return state.ngResult ? state.ngResult.name : "";
      if (mode === "spike") { var spc = Core.spikeCheck(state.sp.menuId); return spc ? spc.name : ""; }
      if (mode === "office") return "예산 " + shortWon(state.of.budget);
      if (mode === "weekplan") return "주 " + shortWon(state.wp.budget);
      if (mode === "coupon") { var cpc = Core.couponCalc(state.cp); return cpc.bestSaving > 0 ? "최대 " + shortWon(cpc.bestSaving) + " 할인" : ""; }
      if (mode === "monthbudget") return "월 " + shortWon(state.mb.budget);
      if (mode === "seasonal") { var mm = state.se && state.se.month ? parseInt(state.se.month, 10) : (new Date()).getMonth() + 1; return (mm || 0) + "월 제철"; }
      if (mode === "alcohol") {
        var d = (state.al && state.al.drinks) || {};
        var ids = Object.keys(d).filter(function (id) { return (d[id] || 0) > 0; });
        if (!ids.length) return "";
        var dr = Core.alcoholDrinkById(ids[0]);
        return (dr ? dr.name.replace(/\s*\d+.*$/, "") : "") + " " + Core.alcoholCalc(state.al).totalCount + "잔";
      }
      if (mode === "splitbill") return Core.splitbillCalc(state.dp).people + "명 정산";
      if (mode === "foodguide") return state.fg.query ? "‘" + String(state.fg.query).slice(0, 10) + "’" : (state.fg.tab === "storage" ? "보관·손질" : "대체 재료");
      if (mode === "seollal") return state.sl.people + "명 상차림";
      if (mode === "protein") { var ptc = Core.proteinCalc(state.pt); return "목표 " + Core.comma(ptc.target) + "g"; }
      if (mode === "holidaykcal") return Core.comma(Core.hkCalc(state.hk).kcal) + "kcal";
      if (mode === "reheat") { var rhc = Core.rhCalc(state.rh); return rhc && rhc.food && rhc.food.name ? rhc.food.name : ""; }
      if (mode === "giftset") return "예산 " + shortWon(Core.gsCalc(state.gs).budget);
      if (mode === "sober") { var drc = Core.drCalc(state.dr); return drc.drinkLabel + " " + drc.perSession + drc.drinkUnit; }
      if (mode === "charye") { var cyc = Core.cyCalc(state.cy); return cyc.styleShort + " · " + cyc.people + "명"; }
      if (mode === "hleft") { var hlc = Core.hlCalc(state.hl); return hlc.selectedCount ? "남은 음식 " + hlc.selectedCount + "종" : ""; }
      if (mode === "soup") { var spc = Core.soupCalc(state.su); return spc.menu ? spc.menu.name + " · " + spc.people + "인분" : ""; }
      if (mode === "ramen") { var rmc = Core.ramenCalc(state.ra); return rmc.isEmpty ? "" : rmc.baseName + " · " + Core.comma(rmc.totalKcal) + "kcal"; }
      if (mode === "seasoning") { var sgc = Core.seasoningCalc(state.sg); return sgc.isEmpty ? "" : sgc.dishName + " · " + sgc.people + "인분 · " + sgc.tasteLabel; }
      if (mode === "airfryer") { var afc = Core.airfryerCalc(state.af); return afc.isEmpty ? "" : afc.foodName + " · " + afc.servings + "인분 · " + afc.afTemp + "°C " + afc.afMin + "분"; }
      if (mode === "unitprice") { var upc = Core.unitpriceCalc(state.up); return upc.best ? upc.perName + "당 " + Core.comma(Math.round(upc.best.unitPrice)) + "원 · " + upc.best.name : ""; }
      if (mode === "rice") { var rcc = Core.riceCalc(state.rc); return rcc.isEmpty ? "" : rcc.grainEmoji + " " + rcc.grainName + " · " + rcc.servings + "인분 · 물 " + Core.comma(rcc.waterMl) + "ml"; }
      if (mode === "broth") { var brc = Core.brothCalc(state.br); return brc.isEmpty ? "" : brc.brothEmoji + " " + brc.brothName + " · " + brc.servings + "인분 · 물 " + Core.comma(brc.waterMl) + "ml"; }
      if (mode === "defrost") { var dfc = Core.defrostCalc(state.df); return dfc.isEmpty ? "" : dfc.foodEmoji + " " + dfc.foodName + " · " + dfc.weightText + " · " + dfc.timeText; }
      if (mode === "mwatt") { var mwc = Core.mwattCalc(state.mw); return mwc.isEmpty ? "" : mwc.fromLabel + " " + mwc.inText + " → " + mwc.toLabel + " " + mwc.outText; }
      if (mode === "coffeebrew") { var cbc = Core.cbCalc(state.cb); return cbc.isEmpty ? "" : cbc.methodEmoji + " " + cbc.methodShort + " · 원두 " + cbc.beansText + " · 물 " + cbc.waterText; }
      if (mode === "pasta") { var pac = Core.paCalc(state.ps); return pac.isEmpty ? "" : pac.shapeEmoji + " " + pac.shapeShort + " · " + pac.servings + "인분 · 건면 " + pac.dryText + " · " + pac.cookText; }
      if (mode === "pickle") { var pkc = Core.pkCalc(state.pk); return pkc.isEmpty ? "" : pkc.kicker + " · " + pkc.mainLine; }
      if (mode === "bakingpan") { var bpc = Core.bpCalc(state.bp); return bpc.isEmpty ? "" : bpc.kicker + " · " + bpc.mainLine; }
      return "";
    } catch (e) { return ""; }
  }

  /* 지금 모드의 마지막 상태를 ?s= 코드로 만듭니다(개인 목록 모드·너무 긴 상태는 빈 문자열). */
  function resumeStateCode(mode) {
    if (!mode || RESUME_NO_STATE[mode]) return "";
    var keys = SHARE_STATE_KEYS[mode];
    if (!keys) return "";
    var v = {};
    keys.forEach(function (k) { if (state[k] !== undefined) v[k] = state[k]; });
    var code = Core.shareStateEncode({ m: mode, v: v });
    if (!code || code.length > RESUME_MAX_CHARS) return "";
    return code;
  }

  /* 최근 기록에 있는 도구만 저장합니다 — 첫 방문·기록 지우기 뒤에는 아무것도 남기지 않습니다. */
  function snapshotResume(mode) {
    mode = mode || state.appMode;
    if (!mode || !Object.prototype.hasOwnProperty.call(APP_PANE_IDS, mode)) return false;
    if ((state.recentTools || []).indexOf(mode) === -1) return false;
    var code = resumeStateCode(mode);
    if (!code) return false;
    var h = String(resumeSummary(mode) || "").slice(0, 18);
    var prev = state.resume && state.resume[mode];
    if (prev && prev.s === code && prev.h === h) return false;
    var t = (typeof Date !== "undefined" && Date.now) ? Date.now() : 0;
    state.resume = Core.resumeEntry(state.resume || {}, mode, code, h, state.recentTools || [], RECENT_TOOLS_MAX, t);
    saveResume();
    return true;
  }

  /* 입력·클릭 뒤 마지막 상태 갱신 — 바뀌었으면 홈 스트립의 이어하기 칩도 다시 그립니다. */
  function syncResumeAfterAction() {
    var changed = snapshotResume(state.appMode);
    if (changed && $("recent-bar-row")) renderRecentBar();
    return changed;
  }

  function removeRecentTool(mode) {
    var m = validAppMode(mode);
    state.recentTools = (state.recentTools || []).filter(function (x) { return x !== m; });
    if (state.resume && Object.prototype.hasOwnProperty.call(state.resume, m)) {
      var next = {};
      Object.keys(state.resume).forEach(function (k) { if (k !== m) next[k] = state.resume[k]; });
      state.resume = next;
    }
    saveRecentTools();
    saveResume();
    renderRecentBar();
    toast("최근 기록에서 뺐어요");
    return true;
  }

  function clearRecentTools() {
    state.recentTools = [];
    state.resume = {};
    saveRecentTools();
    saveResume();
    renderRecentBar();
    toast("최근·이어하기 기록을 지웠어요");
    return true;
  }

  function toggleToolFav(mode) {
    var m = validAppMode(mode || state.appMode);
    var res = Core.toggleFavTool(state.favTools || [], m, FAV_TOOLS_MAX);
    state.favTools = res.list;
    saveFavTools();
    syncToolStar();
    renderRecentBar();
    toast(res.on ? "★ 즐겨찾기에 담았어요. 홈 맨 위에서 바로 열 수 있어요" : "즐겨찾기에서 뺐어요");
    return res.on;
  }

  /* 스트립의 ★ 칩 옆 ✕ — 그 도구를 즐겨찾기에서 바로 뺍니다. */
  function removeToolFav(mode) {
    var m = validAppMode(mode);
    if (!isFavTool(m)) return false;
    state.favTools = Core.removeFavTool(state.favTools || [], m);
    saveFavTools();
    syncToolStar();
    renderRecentBar();
    toast("즐겨찾기에서 뺐어요");
    return true;
  }

  /* 현재 모드의 ☆(즐겨찾기) 버튼 상태 — 홈 모드 탭 줄·전용 페이지 맨 위 공통 */
  function syncToolStar() {
    var btn = $("tool-star");
    if (!btn) return;
    var on = isFavTool(state.appMode);
    var icon = $("tool-star-icon");
    if (icon) icon.textContent = on ? "★" : "☆";
    toggleClass(btn, "is-on", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.setAttribute("aria-label", on ? "이 도구를 즐겨찾기에서 빼기" : "이 도구를 즐겨찾기에 추가");
    btn.setAttribute("title", on ? "즐겨찾기에서 빼기" : "자주 쓰는 도구로 즐겨찾기에 추가");
  }

  function recentToolChipMarkup(mode, showRemove) {
    var chip = '<button type="button" class="recent-chip" data-act="quick-mode" data-app="' + esc(mode) + '">' +
      esc(modeLabel(mode)) + "</button>";
    if (!showRemove) return chip;
    return '<span class="recent-chip-wrap">' + chip +
      '<button type="button" class="recent-chip__x" data-act="tool-fav-remove" data-app="' + esc(mode) + '" aria-label="' + esc(modeLabel(mode) + " 즐겨찾기에서 빼기") + '" title="즐겨찾기에서 빼기">✕</button></span>';
  }

  /* 최근 칩 — 마지막 상태(?s=)가 있으면 그 상태를 복원하는 이어하기 링크, 없으면 도구만 여는 버튼.
     오른쪽 ✕(tool-recent-remove)는 그 도구를 최근 기록에서 뺍니다. */
  function recentChipMarkup(mode) {
    var label = modeLabel(mode);
    var rec = state.resume && state.resume[mode];
    var inner;
    if (rec && rec.s) {
      var href = Core.resumeLink(mode, rec.s);
      var full = label + (rec.h ? " · " + rec.h : "");
      inner = '<a class="recent-chip recent-chip--resume" href="' + esc(href) + '" data-app="' + esc(mode) + '" data-resume="' + esc(mode) + '" aria-label="' + esc(full + " 이어하기") + '" title="' + esc("마지막 상태로 이어하기 · " + full) + '"><span class="recent-chip__go" aria-hidden="true">↻</span>' + esc(label) + (rec.h ? '<span class="recent-chip__h">' + esc(rec.h) + '</span>' : '') + "</a>";
    } else {
      inner = '<button type="button" class="recent-chip" data-act="quick-mode" data-app="' + esc(mode) + '">' + esc(label) + "</button>";
    }
    return '<span class="recent-chip-wrap recent-chip-wrap--plain">' + inner +
      '<button type="button" class="recent-chip__rm" data-act="tool-recent-remove" data-app="' + esc(mode) + '" aria-label="' + esc(label + " 최근 기록에서 빼기") + '" title="최근 기록에서 빼기">✕</button></span>';
  }

  /* 홈 히어로의 1줄 스트립 — 기록이 하나도 없으면 통째로 숨겨 높이 0을 유지합니다.
     ★ 즐겨찾기 묶음을 앞에 두고(모바일에서 스크롤 없이 바로 보이게) 이어서 최근·이어하기 묶음.
     즐겨찾기한 도구는 '즐겨찾기' 묶음에만 한 번 보입니다(중복 없음).
     최근 칩은 마지막 상태로 이어서 열 수 있고, 개별 ✕ 또는 끝의 '기록 지우기'로 지웁니다. */
  function renderRecentBar() {
    var bar = $("recent-bar");
    var row = $("recent-bar-row");
    var favs = (state.favTools || []).slice();
    var recents = (state.recentTools || []).filter(function (m) { return favs.indexOf(m) === -1; });
    var has = !!(favs.length || recents.length);
    /* 스트립이 보일 때만 body에 표시 — 모바일에서 히어로 여백을 그만큼 줄여 뽑기 버튼을 첫 화면에 유지합니다. */
    if (typeof document !== "undefined" && document.body && document.body.classList) {
      toggleClass(document.body, "has-recent-bar", has);
    }
    if (!bar || !row) return;
    if (!has) {
      html(row, "");
      show(bar, false);
      syncAllScrollFades();
      return;
    }
    var parts = [];
    if (favs.length) {
      parts.push('<span class="recent-bar__label recent-bar__label--fav"><span aria-hidden="true">★</span> 즐겨찾기</span>' +
        favs.map(function (m) { return recentToolChipMarkup(m, true); }).join(""));
    }
    if (recents.length) {
      if (parts.length) parts.push('<span class="recent-bar__sep" aria-hidden="true"></span>');
      parts.push('<span class="recent-bar__label">최근 · 이어하기</span>' + recents.map(recentChipMarkup).join("") +
        '<button type="button" class="recent-chip recent-chip--clear" data-act="recent-clear" aria-label="최근 도구와 이어하기 기록 모두 지우기">기록 지우기</button>');
    }
    html(row, parts.join(""));
    show(bar, true);
    syncAllScrollFades();
  }

  function loadPrefs() {
    var raw = lsGet(LS_PREFS);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  }

  function savePrefs() {
    lsSet(LS_PREFS, JSON.stringify({
      categoryId: state.categoryId,
      excludeRecent: state.excludeRecent,
      recentWindow: state.recentWindow,
      favOnly: state.favOnly,
      dietFilters: state.dietFilters,
      mode: state.mode,
      filters: state.filters
    }));
  }

  function sanitizeFilters(cat, raw) {
    var out = {};
    if (!raw || typeof raw !== "object") return out;
    (cat.filters || []).forEach(function (def) {
      var values = raw[def.key];
      if (!Array.isArray(values)) return;
      var allowed = Core.filterOptionList(cat, def.key).map(function (o) { return o.value; });
      var kept = values.filter(function (v) { return allowed.indexOf(v) > -1; });
      if (def.single) kept = kept.slice(0, 1);
      if (kept.length) out[def.key] = kept;
    });
    return out;
  }

  /* ---------- 후보 ---------- */
  function recentExcludeIds() {
    if (!state.excludeRecent) return [];
    return Core.recentWindowIds(state.history, new Date(), state.recentWindow);
  }

  function recentWindowLabel() {
    var opts = Core.RECENT_WINDOW_OPTIONS || [];
    for (var i = 0; i < opts.length; i++) if (opts[i].value === state.recentWindow) return opts[i].label;
    return "최근 3일";
  }

  function currentPool() {
    var cat = category();
    var pool = Core.filterPool(cat.items, cat, filtersOf(cat.id), recentExcludeIds(), state.dietFilters);
    if (state.favOnly) pool = Core.favoritesOnlyPool(pool, state.favorites, cat.id);
    return pool;
  }

  /* ---------- 렌더: 탭 ---------- */
  function renderTabs() {
    DATA.categories.forEach(function (cat) {
      var tab = $("tab-" + cat.id);
      var active = cat.id === state.categoryId;
      if (tab) {
        tab.setAttribute("aria-selected", active ? "true" : "false");
        tab.setAttribute("tabindex", active ? "0" : "-1");
        toggleClass(tab, "is-active", active);
      }
      var badge = $("count-" + cat.id);
      if (badge) badge.textContent = String(cat.items.length);
    });
    var panel = $("category-panel");
    if (panel) panel.setAttribute("aria-labelledby", "tab-" + state.categoryId);
    txt($("category-desc"), category().description);
  }

  /* ---------- 렌더: 필터 ---------- */
  function chipMarkup(cat, def, opt, active, count, forceEnable) {
    var disabled = count === 0 && !active && !forceEnable;
    return '<button type="button" class="chip' + (def.kind === "exclude" ? " chip--exclude" : "") +
      (active ? " is-active" : "") + (count === 0 ? " is-empty" : "") + '"' +
      ' data-act="filter" data-group="' + esc(def.key) + '" data-value="' + esc(opt.value) + '"' +
      ' aria-pressed="' + (active ? "true" : "false") + '"' +
      (disabled ? " disabled" : "") + ">" +
      esc(opt.label) + '<span class="chip__n" aria-hidden="true">' + count + "</span></button>";
  }

  function renderFilters() {
    var cat = category();
    var items = cat.items;
    var filters = filtersOf(cat.id);
    var exclude = recentExcludeIds();
    var out = [];

    (cat.filters || []).forEach(function (def) {
      var options = Core.filterOptionList(cat, def.key);
      var counts = Core.optionCounts(items, cat, filters, def.key, exclude);
      var activeValues = filters[def.key] || [];
      var chips = [];

      if (def.kind === "budget") {
        var base = items.filter(function (it) {
          return exclude.indexOf(it.id) === -1 && Core.matchesFilters(it, cat, filters, def.key);
        });
        var allActive = activeValues.length === 0;
        chips.push(chipMarkup(cat, def, { value: "", label: "전체" }, allActive, base.length, true));
      }

      options.forEach(function (opt) {
        var active = activeValues.indexOf(opt.value) > -1;
        chips.push(chipMarkup(cat, def, opt, active, counts[opt.value] || 0));
      });

      out.push(
        '<div class="fgroup">' +
          '<div class="fgroup__label"><span>' + esc(def.label) + "</span>" +
          (def.hint ? "<small>" + esc(def.hint) + "</small>" : "") + "</div>" +
          '<div class="chips">' + chips.join("") + "</div>" +
        "</div>"
      );
    });

    html($("filter-groups"), out.join(""));
  }

  /* ---------- 렌더: 후보 수 ---------- */
  function renderPool() {
    var pool = currentPool();
    state.pool = pool;
    var active = Core.activeFilterCount(filtersOf(state.categoryId));
    var dietN = Core.activeDietCount(state.dietFilters);
    var label = "후보 " + pool.length + "개";
    if (active) label += " · 조건 " + active + "개";
    if (dietN) label += " · 식단 " + dietN + "개";
    if (state.favOnly) label += " · 찜만";
    txt($("pool-count"), label);
    var note = $("random-note");
    if (note) {
      if (pool.length) {
        note.innerHTML = "조건에 맞는 후보 <b>" + pool.length + "개</b>에서 같은 확률로 뽑아요.";
      } else if (state.favOnly) {
        note.innerHTML = "❤️ 내 즐겨찾기만 돌리기가 켜져 있는데 이 카테고리에 찜한 메뉴가 <b>없어요</b>. 결과 카드의 하트로 찜을 담거나 다른 카테고리에서 눌러 보세요.";
      } else {
        note.innerHTML = "조건에 맞는 후보가 <b>0개</b>예요. 필터를 하나 풀어 주세요.";
      }
    }
    var favToggle = $("fav-only");
    if (favToggle) favToggle.checked = !!state.favOnly;
    renderDietFilterBar();
    return pool;
  }

  /* ---------- 렌더: 식단·알레르기 필터 바 (공용) ---------- */
  function renderDietFilterBar() {
    var bar = $("diet-filter-bar");
    if (!bar) return;
    var chips = $("diet-filter-chips");
    if (chips) {
      chips.innerHTML = Core.dietFilterList().map(function (f) {
        var on = !!state.dietFilters[f.key];
        return '<button type="button" class="dfilter-chip' + (on ? " is-active" : "") + '"' +
          ' data-act="dfilter" data-key="' + esc(f.key) + '" aria-pressed="' + (on ? "true" : "false") + '"' +
          ' title="' + esc(f.note) + '">' +
          '<span class="dfilter-chip__emoji" aria-hidden="true">' + f.emoji + "</span> " + esc(f.label) +
          "</button>";
      }).join("");
    }
    if (state.appMode === "menu" && $("pool-count")) {
      /* 후보 수는 renderPool 이 먼저 갱신합니다 */
    }
    var n = Core.activeDietCount(state.dietFilters);
    var msg;
    if (!n) {
      /* 필터를 켜기 전에는 안내를 비워 둡니다(빈 문단은 CSS로 숨김). */
      msg = "";
    } else if (state.appMode === "nutrition") {
      msg = "식단 필터 " + n + "개 적용 중 — 칼로리 사전 결과에 바로 반영돼요.";
    } else if (state.appMode === "situation") {
      msg = "식단 필터 " + n + "개 적용 중 — 상황별 추천 후보에 바로 반영돼요.";
    } else if (state.appMode === "weekly") {
      msg = "식단 필터 " + n + "개 적용 중 — 주간 식단 후보에 바로 반영돼요.";
    } else if (state.appMode === "menu") {
      msg = "식단 필터 " + n + "개 적용 중 · 현재 " + category().label + " 후보 " + currentPool().length + "개";
    } else {
      msg = "식단 필터 " + n + "개 적용 중";
    }
    txt($("diet-filter-note"), msg);
  }

  function setDietRule(key) {
    if (!Core.dietFilterByKey(key)) return;
    if (state.dietFilters[key]) delete state.dietFilters[key];
    else state.dietFilters[key] = true;
    state.cupActive = false;
    state.tournament = null;
    state.weeklyPlan = null;
    state.weeklyText = "";
    clearResult();
    clearVote();
    clearWeek();
    clearLadder();
    renderAll();
    savePrefs();
    var f = Core.dietFilterByKey(key);
    toast((state.dietFilters[key] ? f.label + " 켬 · " : f.label + " 끔 · ") + "현재 후보 " + currentPool().length + "개");
  }

  function resetDietFilters() {
    if (!Core.activeDietCount(state.dietFilters)) return;
    state.dietFilters = {};
    state.cupActive = false;
    state.tournament = null;
    state.weeklyPlan = null;
    state.weeklyText = "";
    clearResult();
    clearVote();
    clearWeek();
    clearLadder();
    renderAll();
    savePrefs();
    toast("식단·알레르기 필터를 초기화했어요");
  }

  function setFavOnly(on) {
    state.favOnly = !!on;
    state.cupActive = false;
    state.tournament = null;
    clearResult();
    clearVote();
    clearWeek();
    clearLadder();
    renderAll();
    savePrefs();
    if (state.favOnly) {
      var n = currentPool().length;
      toast(n ? "❤️ 내 즐겨찾기 " + n + "개만 후보로 돌려요" : "이 카테고리에는 찜한 메뉴가 없어요. 하트로 찜을 담아 보세요");
    } else {
      toast("내 즐겨찾기만 돌리기를 껐어요");
    }
  }

  function setRecentWindow(value) {
    var ok = false;
    (Core.RECENT_WINDOW_OPTIONS || []).forEach(function (o) { if (o.value === value) ok = true; });
    if (!ok) return;
    state.recentWindow = value;
    state.weeklyPlan = null;
    state.weeklyText = "";
    clearVote();
    clearWeek();
    clearLadder();
    renderAll();
    savePrefs();
    toast("최근 먹은 메뉴 빼기: " + recentWindowLabel());
  }

  /* ---------- 렌더: 랜덤 스테이지 ---------- */
  function renderRandomIdle() {
    if (state.rolling) return;
    if (state.lastResult) return; /* 결과가 있으면 슬롯에 결과가 남아 있음 */
    var pool = state.pool;
    if (!pool.length) {
      txt($("roll-emoji"), "🥲");
      txt($("roll-name"), "후보가 없어요");
      txt($("roll-hint"), "필터를 하나 풀거나 초기화해 주세요");
    } else {
      txt($("roll-emoji"), "🍽️");
      txt($("roll-name"), "무엇을 먹을까요?");
      txt($("roll-hint"), "아래 버튼을 누르면 후보 중 하나가 뽑혀요");
    }
    var btn = $("draw-btn");
    if (btn) {
      btn.disabled = pool.length === 0;
      btn.innerHTML = '뽑기 시작';
    }
  }

  function renderRoller(item) {
    txt($("roll-emoji"), item.emoji);
    txt($("roll-name"), item.name);
  }

  function land(item) {
    state.rolling = false;
    toggleClass($("slot"), "is-rolling", false);
    var btn = $("draw-btn");
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '다시 뽑기';
    }
    renderRoller(item);
    txt($("roll-hint"), "마음에 들면 결과 카드에서 결정하세요");
    showResult(item);
  }

  function cancelRoll() {
    state.rollToken += 1;
    state.rolling = false;
    toggleClass($("slot"), "is-rolling", false);
    var btn = $("draw-btn");
    if (btn) btn.disabled = false;
  }

  function startRandom() {
    if (state.rolling) return;
    var pool = currentPool();
    if (!pool.length) {
      renderPool();
      renderRandomIdle();
      toast("조건에 맞는 메뉴가 없어요. 필터를 풀어 주세요");
      return;
    }
    var result = Core.pickRandom(pool, Math.random);
    state.rollToken += 1;
    state.rolling = true;
    state.lastResult = null;
    state.lastResultCategory = null;
    state.confirmedKey = null;
    clearResult();
    toggleClass($("slot"), "is-rolling", true);
    var btn = $("draw-btn");
    if (btn) btn.disabled = true;
    txt($("roll-hint"), "두구두구…");

    var frames = 16;
    var i = 0;
    var token = state.rollToken;
    function tick() {
      if (token !== state.rollToken) return;
      if (i < frames) {
        renderRoller(pool[Math.floor(Math.random() * pool.length)]);
        i += 1;
        if (hasTimeout()) window.setTimeout(tick, 45 + Math.pow(i / frames, 2) * 170);
        else land(result);
      } else {
        land(result);
      }
    }
    tick();
  }

  /* ---------- 렌더: 결과 카드 ---------- */
  function dietBadgesMarkup(badges, cls) {
    if (!badges || !badges.length) return "";
    return '<span class="diet-badges' + (cls ? " " + cls : "") + '">' + badges.map(function (b) {
      return '<span class="diet-badge diet-badge--' + esc(b.key) + '" title="' + esc(b.detail) + '">' +
        (b.emoji ? '<span aria-hidden="true">' + b.emoji + "</span> " : "") + esc(b.label) +
        ' <small>' + esc(b.detail) + "</small></span>";
    }).join("") + "</span>";
  }

  function pairingMarkup(cat, item) {
    var pair = Core.drinkPairing(cat, item);
    if (!pair) return "";
    var title = cat.pairingTitle || "오늘의 음료·디저트 페어링";
    var pairBadges = Core.pairingBadges(pair.name);
    return '<div class="result-pairing">' +
      '<p class="result-pairing__label">' + esc(title) + '</p>' +
      '<p class="result-pairing__text">이 메뉴엔 <b class="result-pairing__pick"><span aria-hidden="true">' + pair.emoji + "</span> " + esc(pair.name) + "</b> 추천!</p>" +
      (pairBadges.length ? '<p class="result-pairing__badges">' + dietBadgesMarkup(pairBadges) + "</p>" : "") +
      '<p class="result-pairing__reason">' + esc(pair.reason) + "</p>" +
    "</div>";
  }

  function resultMarkup(cat, item, confirmed) {
    var urls = Core.mapUrls(cat, item);
    var coupang = Core.coupangSearchUrl(item);
    var tags = (item.tags || []).slice(0, 3).join(" · ");
    var tasteLabel = cat.id === "drinks" ? "이런 맛이에요" : "이런 날 좋아요";
    var kcal = Core.kcalLabel(item);
    var form = Core.formLabel(item);
    var ingr = Core.ingredientsLine(item);
    var fav = Core.isFavorite(state.favorites, cat.id, item.id);
    var badges = Core.dietBadgesForItem(item, { includeSodium: false });
    var flag = Core.dietFlagFor("menu", item.id);
    var photo = item.photo
      ? '<figure class="result-card__photo"><img src="' + esc(item.photo) + '" alt="' + esc(item.name) + ' 실제 음식 사진" width="640" height="420" loading="eager" decoding="async"></figure>'
      : "";
    return '' +
      '<article class="result-card' + (item.photo ? " result-card--photo" : "") + '" data-item="' + esc(item.id) + '">' +
        photo +
        '<div class="result-card__top">' +
          '<div class="result-card__emoji" aria-hidden="true">' + item.emoji + "</div>" +
          '<div class="result-card__title">' +
            '<p class="result-card__kicker">' + esc(cat.resultLabel) + "</p>" +
            "<h3>" + esc(item.name) + "</h3>" +
            '<p class="result-card__meta"><span class="pill">' + esc(item.group) + "</span>" +
              (kcal ? '<span class="pill pill--kcal">' + esc(kcal) + "</span>" : "") +
              (form ? '<span class="pill pill--form">' + esc(form) + "</span>" : "") +
              "<span>" + esc(Core.priceLabel(item)) + "</span></p>" +
          "</div>" +
        "</div>" +
        '<p class="result-card__note">“' + esc(item.note) + "”</p>" +
        (badges.length ? '<p class="result-card__badges">' + dietBadgesMarkup(badges) + "</p>" : "") +
        '<dl class="result-facts">' +
          "<div><dt>" + esc(cat.pairingLabel) + "</dt><dd>" + esc(item.pairing) + "</dd></div>" +
          "<div><dt>칼로리(대략)</dt><dd>" + esc(kcal || "-") + " <small>참고용</small></dd></div>" +
          "<div><dt>식사 형태</dt><dd>" + esc(form || "-") + "</dd></div>" +
          (ingr ? "<div><dt>들어간 재료</dt><dd>" + esc(ingr) + "</dd></div>" : "") +
          (flag && (flag.sugarG > 0 || flag.caffeineMg > 0 || flag.sodiumMg > 0)
            ? "<div><dt>당류·카페인·나트륨(대략)</dt><dd>당류 " + esc(flag.sugarG) + "g · 카페인 " + esc(flag.caffeineMg) + "mg · 나트륨 " + esc(flag.sodiumMg) + "mg <small>추정</small></dd></div>"
            : "") +
          "<div><dt>" + tasteLabel + "</dt><dd>" + esc(tags) + "</dd></div>" +
        "</dl>" +
        pairingMarkup(cat, item) +
        '<div class="result-card__maps">' +
          '<p class="result-card__maplabel">📍 ' + esc(cat.mapLabel) + "</p>" +
          '<div class="result-card__mapbtns">' +
            '<a class="btn btn--map btn--naver" href="' + esc(urls.naver) + '" target="_blank" rel="noopener noreferrer">네이버 지도 근처 검색</a>' +
            '<a class="btn btn--map btn--kakao" href="' + esc(urls.kakao) + '" target="_blank" rel="noopener noreferrer">카카오맵 근처 검색</a>' +
          "</div>" +
          '<p class="result-card__mapnote">한 번 누르면 내 위치 기준으로 근처 ' + esc(cat.placeWord || (cat.id === "drinks" ? "카페" : "식당")) + "을 바로 찾아줘요.</p>" +
          '<a class="btn btn--coupang" data-coupang="1" href="' + esc(coupang) + '" target="_blank" rel="noopener sponsored nofollow">' +
            '집에서 밀키트·재료 보기</a>' +
          '<p class="result-card__coupangnote">집에서 해먹고 싶은 날, 쿠팡에서 재료를 찾아보세요.</p>' +
        "</div>" +
        '<div class="result-card__actions">' +
          '<button type="button" class="btn btn--fav' + (fav ? " is-on" : "") + '" data-act="fav-toggle" data-cat="' + esc(cat.id) + '" data-id="' + esc(item.id) + '"' +
            ' aria-pressed="' + (fav ? "true" : "false") + '">' + (fav ? "❤️ 찜한 메뉴" : "❤️ 즐겨찾기") + "</button>" +
          (confirmed
            ? '<span class="saved-badge">✓ 기록에 저장됨</span>'
            : '<button type="button" class="btn btn--primary" data-act="confirm">이걸로 결정!</button>') +
          '<button type="button" class="btn btn--ate" data-act="ate" title="오늘 먹은 메뉴로 최근 이력에 기록">🍚 오늘 먹음</button>' +
          '<button type="button" class="btn btn--ghost" data-act="shop-add-result" title="이 메뉴의 핵심 식재료를 장보기 체크리스트에 담기">🛒 장보기 담기</button>' +
          '<button type="button" class="btn btn--ghost" data-act="draw">다시 뽑기</button>' +
          '<button type="button" class="btn btn--card" data-act="save-card">결과 카드 저장</button>' +
          '<button type="button" class="btn btn--ghost btn--share" data-act="share">단톡방 공유하기</button>' +
          '<button type="button" class="btn btn--ghost btn--shareimg" data-act="share-image" data-share-mode="pick" title="결과를 1080×1080 이미지 카드(PNG)로 저장">이미지 저장</button>' +
          '<button type="button" class="btn btn--ghost btn--compare" data-act="compare-save" title="이 결과를 비교함에 저장해 다른 결과와 나란히 비교">저장·비교</button>' +
          '<button type="button" class="btn btn--ghost btn--print" data-print-report="1" title="현재 결과를 A4 인쇄·PDF 리포트로 저장">인쇄·PDF</button>' +
          '<button type="button" class="btn btn--ghost btn--qr" data-qr-share="1" title="QR 코드와 링크로 이 결과 공유">QR · 공유</button>' +
        "</div>" +
        (confirmed
          ? '<p class="result-card__savednote">최근 기록에 저장했어요. ‘최근 먹은 메뉴 빼기’가 켜져 있으면 ' + esc(recentWindowLabel()) + " 동안 뽑기에서 빠져요.</p>"
          : '<p class="result-card__savednote">‘🍚 오늘 먹음’을 누르면 오늘 먹은 메뉴로 최근 이력에 기록돼요.</p>') +
      "</article>";
  }

  function showResult(item, opts) {
    opts = opts || {};
    var cat = opts.category || category();
    var confirmed = opts.confirmed ||
      (state.confirmedKey === cat.id + ":" + item.id);
    state.lastResult = item;
    state.lastResultCategory = cat.id;
    preloadPhoto(item);
    html($("result-slot"), resultMarkup(cat, item, confirmed));
    renderRoller(item);
    var drawBtn = $("draw-btn");
    if (drawBtn) {
      drawBtn.disabled = false;
      drawBtn.innerHTML = '다시 뽑기';
    }
    toggleClass($("result-slot"), "is-shown", true);
    syncCoupangReco();
    recordToolUse("menu");
    if (opts.scroll && $("result-slot") && $("result-slot").scrollIntoView) {
      try { scrollToEl($("result-slot"), "center"); } catch (e) { /* 무시 */ }
    }
  }

  function clearResult() {
    html($("result-slot"), "");
    toggleClass($("result-slot"), "is-shown", false);
    state.lastResult = null;
    state.lastResultCategory = null;
    state.confirmedKey = null;
    syncCoupangReco();
  }

  /* ---------- 렌더: 월드컵 ---------- */
  function renderCupPlan() {
    var pool = state.pool;
    var plan = Core.tournamentPlan(pool.length);
    var planEl = $("cup-plan");
    var startBtn = $("cup-start");
    if (pool.length === 0) {
      txt(planEl, "조건에 맞는 후보가 없어요. 필터를 하나 풀어 주세요.");
      if (startBtn) startBtn.disabled = true;
      return;
    }
    txt(planEl, plan.notice);
    if (startBtn) startBtn.disabled = false;
  }

  function renderCupPlay() {
    var t = state.tournament;
    if (!t) return;
    var pair = Core.currentPair(t);
    var prog = Core.progress(t);

    if (t.champion) {
      html($("cup-vs"),
        '<div class="cup-champ">' +
          '<p class="cup-champ__label">🏆 우승</p>' +
          "<p class=\"cup-champ__name\">" + t.champion.emoji + " " + esc(t.champion.name) + "</p>" +
          '<p class="cup-champ__sub">결과 카드에서 바로 결정하거나, 지도에서 찾아보세요.</p>' +
          '<button type="button" class="btn btn--ghost btn--sm" data-act="cup-restart">🔄 월드컵 다시 하기</button>' +
        "</div>"
      );
      txt($("cup-round"), "우승");
      txt($("cup-progress"), t.size + "개 중 1위");
      var fill = $("cup-bar-fill");
      if (fill && fill.style) fill.style.width = "100%";
      show($("cup-undo"), false);
      return;
    }

    var a = pair.a, b = pair.b;
    html($("cup-vs"),
      '<button type="button" class="cup-card" data-act="cup-pick" data-side="0">' +
        '<span class="cup-card__emoji" aria-hidden="true">' + a.emoji + "</span>" +
        '<span class="cup-card__name">' + esc(a.name) + "</span>" +
        '<span class="cup-card__meta">' + esc(a.group) + " · " + esc(Core.priceLabel(a)) + " · " + esc(Core.kcalLabel(a)) + "</span>" +
        '<span class="cup-card__form">' + esc(Core.formLabel(a)) + "</span>" +
        '<span class="cup-card__pick">이걸로</span>' +
      "</button>" +
      '<span class="cup-vs-label" aria-hidden="true">VS</span>' +
      '<button type="button" class="cup-card" data-act="cup-pick" data-side="1">' +
        '<span class="cup-card__emoji" aria-hidden="true">' + b.emoji + "</span>" +
        '<span class="cup-card__name">' + esc(b.name) + "</span>" +
        '<span class="cup-card__meta">' + esc(b.group) + " · " + esc(Core.priceLabel(b)) + " · " + esc(Core.kcalLabel(b)) + "</span>" +
        '<span class="cup-card__form">' + esc(Core.formLabel(b)) + "</span>" +
        '<span class="cup-card__pick">이걸로</span>' +
      "</button>" +
      '<p class="cup-hint">마음에 드는 쪽을 탭하세요</p>'
    );
    txt($("cup-round"), prog.roundLabel);
    txt($("cup-progress"), prog.match + " / " + prog.total + " 경기");
    var bar = $("cup-bar-fill");
    if (bar && bar.style) {
      var done = t.size > 1 ? (t.picks.length / (t.size - 1)) * 100 : 100;
      bar.style.width = Math.min(100, Math.round(done)) + "%";
    }
    show($("cup-undo"), t.picks.length > 0);
  }

  function renderCup() {
    var intro = $("cup-intro");
    var play = $("cup-play");
    if (!state.cupActive) {
      show(intro, true);
      show(play, false);
      renderCupPlan();
      return;
    }
    show(intro, false);
    show(play, true);
    renderCupPlay();
  }

  function startCup() {
    var pool = currentPool();
    if (!pool.length) { toast("조건에 맞는 메뉴가 없어요. 필터를 풀어 주세요"); return; }
    recordToolUse("menu");
    state.tournament = Core.createTournament(pool, Math.random);
    state.cupActive = true;
    clearResult();
    renderCup();
    if (state.tournament.champion) {
      showResult(state.tournament.champion);
      toast("후보가 하나뿐이라 바로 우승이에요");
    }
  }

  function chooseSide(side) {
    if (!state.cupActive || !state.tournament || state.tournament.champion) return;
    Core.choose(state.tournament, side);
    var champ = state.tournament.champion;
    renderCup();
    if (champ) {
      showResult(champ, { scroll: true });
      toast("🏆 " + champ.name + " 우승!");
    }
  }

  function undoChoice() {
    if (!state.tournament) return;
    if (Core.undo(state.tournament)) {
      if (!state.tournament.champion) clearResult();
      renderCup();
    }
  }

  function quitCup() {
    cancelRoll();
    state.cupActive = false;
    state.tournament = null;
    clearResult();
    renderCup();
  }

  /* ---------- 렌더: 찜·기록 패널 ---------- */
  function favBtn(catId, item, cls) {
    if (!item || !item.id) return "";
    var on = Core.isFavorite(state.favorites, catId, item.id);
    return '<button type="button" class="fav-btn' + (cls ? " " + cls : "") + (on ? " is-on" : "") + '"' +
      ' data-act="fav-toggle" data-cat="' + esc(catId) + '" data-id="' + esc(item.id) + '"' +
      ' aria-pressed="' + (on ? "true" : "false") + '"' +
      ' aria-label="' + esc(item.name) + (on ? " 찜에서 빼기" : " 즐겨찾기에 담기") + '"' +
      ' title="' + (on ? "찜에서 빼기" : "즐겨찾기") + '">' + (on ? "❤️" : "🤍") + "</button>";
  }

  function renderPanel() {
    var favOn = state.panelTab !== "history";
    show($("panel-fav"), favOn);
    show($("panel-history"), !favOn);
    ["panel-tab-fav", "panel-tab-history"].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      var isFav = id === "panel-tab-fav";
      el.setAttribute("aria-selected", isFav === favOn ? "true" : "false");
      toggleClass(el, "is-active", isFav === favOn);
    });
  }

  function renderFavorites() {
    var list = $("fav-list");
    var empty = $("fav-empty");
    txt($("fav-count"), String(state.favorites.length));
    txt($("history-count"), String(state.history.length));
    if (!list) return;
    if (!state.favorites.length) {
      html(list, "");
      show(empty, true);
      return;
    }
    show(empty, false);
    html(list, state.favorites.map(function (f) {
      var cat = Core.categoryById(f.category);
      var item = Core.itemById(f.category, f.id);
      var label = cat ? cat.short : f.category;
      var meta = item ? Core.metaLine(item) : label;
      var badge = item ? Core.formLabel(item) : "";
      return '<li class="fav-item">' +
        '<button type="button" class="fav-item__body" data-act="fav-open" data-cat="' + esc(f.category) + '" data-id="' + esc(f.id) + '">' +
          '<span class="fav-item__emoji" aria-hidden="true">' + esc(item ? item.emoji : "🍽️") + "</span>" +
          '<span class="fav-item__text"><b>' + esc(f.name) + "</b>" +
            "<small>" + esc(meta) + (badge ? " · " + esc(badge) : "") + "</small></span>" +
        "</button>" +
        favBtn(f.category, item || { id: f.id, name: f.name }) +
      "</li>";
    }).join(""));
  }

  function setPanelTab(tab) {
    state.panelTab = tab === "history" ? "history" : "favorites";
    renderPanel();
  }

  function openSavedItem(catId, itemId) {
    var item = Core.itemById(catId, itemId);
    var cat = Core.categoryById(catId);
    if (!item || !cat) return;
    if (catId !== state.categoryId) setCategory(catId, { keepResult: true });
    state.confirmedKey = Core.isFavorite(state.favorites, catId, itemId) ? null : state.confirmedKey;
    if (state.history.some(function (h) { return h.id === itemId && h.category === catId; })) {
      state.confirmedKey = catId + ":" + itemId;
    }
    showResult(item, { category: cat, confirmed: state.confirmedKey === catId + ":" + itemId, scroll: true });
    updateUrl(itemId);
  }

  function toggleFav(catId, itemId) {
    var found = Core.findItemAnywhere(itemId);
    if (!found) return;
    var id = found.category.id;
    var wasOn = Core.isFavorite(state.favorites, id, itemId);
    state.favorites = Core.toggleFavorite(state.favorites, found.item, id, new Date().toISOString(), MAX_FAVORITES);
    saveFavorites();
    renderFavorites();
    renderHistory();
    renderWeek();
    renderVote();
    renderWeekly();
    renderNutrition();
    renderSituation();
    renderPool();
    if (state.lastResult) {
      showResult(state.lastResult, {
        category: Core.categoryById(state.lastResultCategory) || category(),
        confirmed: state.confirmedKey === state.lastResultCategory + ":" + state.lastResult.id
      });
    }
    toast(wasOn ? "찜에서 뺐어요" : "❤️ " + found.item.name + " 찜했어요");
  }

  function removeFav(catId, itemId) {
    var before = state.favorites.length;
    state.favorites = Core.removeFavorite(state.favorites, catId, itemId);
    if (state.favorites.length === before) return;
    saveFavorites();
    renderFavorites();
    renderHistory();
    renderWeek();
    renderVote();
    renderWeekly();
    renderNutrition();
    renderSituation();
    renderPool();
    if (state.lastResult) {
      showResult(state.lastResult, {
        category: Core.categoryById(state.lastResultCategory) || category(),
        confirmed: state.confirmedKey === state.lastResultCategory + ":" + state.lastResult.id
      });
    }
    toast("찜에서 뺐어요");
  }

  function clearFavorites() {
    var btn = $("fav-clear");
    if (!state.favorites.length) {
      toast("찜한 메뉴가 없어요");
      return;
    }
    if (!state.favClearArmed) {
      state.favClearArmed = true;
      if (btn) btn.textContent = "정말 비울까요?";
      if (hasTimeout()) {
        window.clearTimeout(state.favClearTimer);
        state.favClearTimer = window.setTimeout(function () {
          state.favClearArmed = false;
          if (btn) btn.textContent = "찜 비우기";
        }, 4000);
      }
      return;
    }
    state.favorites = [];
    state.favClearArmed = false;
    if (hasTimeout()) window.clearTimeout(state.favClearTimer);
    if (btn) btn.textContent = "찜 비우기";
    saveFavorites();
    renderFavorites();
    renderHistory();
    renderWeek();
    renderVote();
    renderWeekly();
    renderNutrition();
    renderSituation();
    renderPool();
    if (state.lastResult) {
      showResult(state.lastResult, {
        category: Core.categoryById(state.lastResultCategory) || category(),
        confirmed: state.confirmedKey === state.lastResultCategory + ":" + state.lastResult.id
      });
    }
    toast("찜을 비웠어요");
  }

  /* 찜한 메뉴 중 하나를 뽑아 결과 카드로 보여 줍니다. */
  function drawFromFavorites() {
    if (!state.favorites.length) {
      toast("찜한 메뉴가 없어요. 결과 카드의 ❤️를 눌러 담아 보세요");
      return;
    }
    var entry = Core.pickRandom(state.favorites, Math.random);
    var found = entry && Core.findItemAnywhere(entry.id);
    if (!found || found.category.id !== entry.category) {
      toast("찜한 메뉴 정보를 찾지 못했어요");
      return;
    }
    if (found.category.id !== state.categoryId) {
      state.categoryId = found.category.id;
      state.cupActive = false;
      state.tournament = null;
      savePrefs();
    }
    state.mode = "random";
    renderAll();
    state.confirmedKey = null;
    showResult(found.item, { category: found.category, scroll: true });
    updateUrl(found.item.id);
    toast("찜한 메뉴에서 " + found.item.name + " 뽑았어요 ❤️");
  }

  /* ---------- 렌더: 기록 ---------- */
  function renderHistory() {
    var list = $("history-list");
    var empty = $("history-empty");
    if (!list) return;
    if (!state.history.length) {
      html(list, "");
      show(empty, true);
      return;
    }
    show(empty, false);
    var now = new Date();
    html(list, state.history.map(function (h) {
      var cat = Core.categoryById(h.category);
      var label = cat ? cat.short : h.category;
      return '<li class="history__item">' +
        '<button type="button" class="history__btn" data-act="history-item" data-cat="' + esc(h.category) + '" data-id="' + esc(h.id) + '">' +
          '<span class="history__emoji" aria-hidden="true">' + esc(h.emoji || "🍽️") + "</span>" +
          '<span class="history__text"><b>' + esc(h.name) + "</b>" +
            '<span class="history__meta">' + esc(label) + " · " + esc(Core.historyLabel(h.at, now)) + "</span></span>" +
          '<span class="history__go" aria-hidden="true">→</span>' +
        "</button>" + favBtn(h.category, Core.itemById(h.category, h.id) || { id: h.id, name: h.name }, "fav-btn--row") +
        "</li>";
    }).join(""));
    if (state.clearArmed) {
      txt($("history-clear"), "정말 지울까요?");
    }
  }

  function clearHistory() {
    var btn = $("history-clear");
    if (!state.clearArmed) {
      state.clearArmed = true;
      if (btn) btn.textContent = "정말 지울까요?";
      if (hasTimeout()) {
        window.clearTimeout(state.clearTimer);
        state.clearTimer = window.setTimeout(function () {
          state.clearArmed = false;
          if (btn) btn.textContent = "기록 지우기";
          renderHistory();
        }, 4000);
      }
      return;
    }
    state.history = [];
    state.clearArmed = false;
    state.confirmedKey = null;
    if (hasTimeout()) window.clearTimeout(state.clearTimer);
    if (btn) btn.textContent = "기록 지우기";
    saveHistory();
    renderHistory();
    renderFavorites();
    renderFilters();
    renderPool();
    renderRandomIdle();
    renderCupPlan();
    if (state.lastResult) {
      var cat = Core.categoryById(state.lastResultCategory) || category();
      showResult(state.lastResult, { category: cat, confirmed: false });
    }
    clearVote();
    clearWeek();
    clearLadder();
    toast("기록을 지웠어요");
  }

  /* ---------- 확인 / 공유 ---------- */
  function confirmPick() {
    if (!state.lastResult) return;
    var cat = Core.categoryById(state.lastResultCategory) || category();
    var item = state.lastResult;
    state.history = Core.addHistory(state.history, item, cat.id, new Date().toISOString(), MAX_HISTORY);
    state.confirmedKey = cat.id + ":" + item.id;
    saveHistory();
    renderHistory();
    renderFavorites();
    showResult(item, { confirmed: true });
    renderFilters();
    renderPool();
    renderRandomIdle();
    renderCupPlan();
    clearVote();
    clearWeek();
    clearLadder();
    updateUrl(item.id);
    toast(item.name + "으로 정했습니다. 기록에 남겨 뒀어요.");
  }

  /* 오늘 먹음: 뽑은 메뉴를 오늘 먹은 것으로 최근 이력에 기록합니다. */
  function recordEaten() {
    if (!state.lastResult) return;
    var cat = Core.categoryById(state.lastResultCategory) || category();
    var item = state.lastResult;
    state.history = Core.addHistory(state.history, item, cat.id, new Date().toISOString(), MAX_HISTORY, "eaten");
    state.meals = Core.mealAdd(state.meals, item, cat.id, new Date().toISOString());
    state.confirmedKey = cat.id + ":" + item.id;
    saveHistory();
    saveMeals();
    renderHistory();
    renderFavorites();
    clearVote();
    clearWeek();
    clearLadder();
    renderAll();
    showResult(item, { category: cat, confirmed: true });
    updateUrl(item.id);
    toast("🍚 " + item.name + " 오늘 먹음으로 기록했어요" + (state.excludeRecent ? " · " + recentWindowLabel() + " 동안 뽑기에서 빠져요" : ""));
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand && document.execCommand("copy");
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) { return false; }
  }

  function copyToClipboard(text, okMsg, failMsg) {
    function done(ok) { toast(ok ? okMsg : failMsg); }
    if (window.navigator && navigator.clipboard && navigator.clipboard.writeText) {
      try {
        var p = navigator.clipboard.writeText(text);
        if (p && typeof p.then === "function") {
          p.then(function () { done(true); }, function () { done(fallbackCopy(text)); });
          return;
        }
        done(true);
        return;
      } catch (e) { /* 아래 fallback */ }
    }
    done(fallbackCopy(text));
  }

  function shareResult() {
    if (!state.lastResult) return;
    var cat = Core.categoryById(state.lastResultCategory) || category();
    var text = Core.shareText(cat, state.lastResult, SITE_URL);
    copyToClipboard(text,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 결과 카드를 길게 눌러 복사해 주세요");
  }

  /* ---------- 단톡방 투표: 후보 3종 한 번에 뽑아 원클릭 복사 ---------- */
  function voteCopyMessages() {
    return [
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요"
    ];
  }

  function renderVote() {
    var slot = $("vote-slot");
    if (!slot) return;
    var items = state.voteItems || [];
    if (!items.length) {
      html(slot, "");
      show(slot, false);
      return;
    }
    var cat = Core.categoryById(state.voteCategory) || category();
    var rows = items.map(function (it, i) {
      return '<li class="vote-item">' +
        '<span class="vote-item__num" aria-hidden="true">' + (i + 1) + "</span>" +
        '<span class="vote-item__emoji" aria-hidden="true">' + it.emoji + "</span>" +
        '<span class="vote-item__body"><b>' + esc(it.name) + "</b>" +
          "<small>" + esc(it.group) + " · " + esc(Core.priceLabel(it)) + " · " + esc(Core.kcalLabel(it)) + "</small>" +
          "<small class=\"vote-item__form\">" + esc(Core.formLabel(it)) + "</small></span>" +
        favBtn(state.voteCategory, it, "fav-btn--row") +
        "</li>";
    }).join("");
    html(slot,
      '<section class="vote-card" aria-label="단톡방 투표 후보">' +
        '<div class="vote-card__head">' +
          '<p class="vote-card__kicker">오늘 ' + esc(cat.shareLabel) + " 후보 " + items.length + "종</p>" +
          '<button type="button" class="linkbtn" data-act="vote-close">닫기</button>' +
        "</div>" +
        '<ol class="vote-list">' + rows + "</ol>" +
        '<pre class="vote-card__preview" aria-label="복사된 문구">' + esc(state.voteText) + "</pre>" +
        '<div class="vote-card__actions">' +
          '<button type="button" class="btn btn--primary btn--sm" data-act="vote-copy">문구 다시 복사</button>' +
          '<button type="button" class="btn btn--ghost btn--sm" data-act="vote">다시 뽑기</button>' +
        "</div>" +
      "</section>"
    );
    show(slot, true);
  }

  function clearVote() {
    if (!state.voteItems && !state.voteText && !state.voteCategory) return;
    state.voteItems = null;
    state.voteCategory = null;
    state.voteText = "";
    renderVote();
  }

  function drawVote() {
    var pool = currentPool();
    if (!pool.length) {
      renderPool();
      toast("조건에 맞는 메뉴가 없어요. 필터를 풀어 주세요");
      return;
    }
    var cat = category();
    var items = Core.voteCandidates(pool, 3, Math.random);
    state.voteItems = items;
    state.voteCategory = cat.id;
    state.voteText = Core.voteText(cat, items, SITE_URL);
    renderVote();
    var msgs = voteCopyMessages();
    copyToClipboard(state.voteText, msgs[0], msgs[1]);
  }

  function copyVote() {
    if (!state.voteText) return;
    var msgs = voteCopyMessages();
    copyToClipboard(state.voteText, msgs[0], msgs[1]);
  }

  /* ---------- 모임·회식 2차·3차 풀코스 뽑기 ----------
     COURSE_DATA의 상황·예산·인원 규칙으로 기존 MENU_DATA 메뉴를 골라
     1차 식사 → 2차 술집·안주/카페 → 3차 카페·디저트/해장을 한 번에 묶습니다. */
  function courseSituationChipsMarkup() {
    return Core.courseSituations().map(function (s) {
      var on = s.id === state.courseSituation;
      return '<button type="button" class="course-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="course-situation" data-situation="' + esc(s.id) + '"' +
        ' aria-pressed="' + (on ? "true" : "false") + '">' + esc(s.label) + "</button>";
    }).join("");
  }

  function courseBudgetChipsMarkup() {
    return Core.courseBudgets().map(function (b) {
      var on = b.id === state.courseBudget;
      return '<button type="button" class="course-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="course-budget" data-budget="' + esc(b.id) + '"' +
        ' aria-pressed="' + (on ? "true" : "false") + '">' + esc(b.label) + "</button>";
    }).join("");
  }

  function coursePeopleChipsMarkup() {
    var now = Core.coursePeopleCount(state.coursePeople);
    return Core.coursePeopleOptions().map(function (n) {
      var on = n === now;
      return '<button type="button" class="course-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="course-people" data-people="' + n + '"' +
        ' aria-pressed="' + (on ? "true" : "false") + '">' + n + "명</button>";
    }).join("");
  }

  function courseStepMarkup(modifier, label, row, extra, type, people) {
    var it = row.item;
    var price = Core.courseStepPriceLabel(row, type, people);
    return '<li class="course-step' + (modifier ? " " + modifier : "") + '">' +
      '<span class="course-step__label">' + esc(label) + "</span>" +
      '<span class="course-step__emoji" aria-hidden="true">' + esc(it.emoji || "🍽️") + "</span>" +
      '<span class="course-step__body"><b>' + esc(it.name) + "</b>" +
        "<small>" + esc(extra) + " · " + esc(it.group) + " · " + esc(price) + "</small></span>" +
      "</li>";
  }

  function courseResultMarkup(course) {
    if (!course) return "";
    var n = Core.coursePeopleCount(course.people);
    return '<article class="course-result" aria-live="polite">' +
      '<p class="course-result__kicker">' + esc(course.situationLabel) + " · " + esc(course.peopleLabel) +
        " · " + esc(course.budgetLabel) + "</p>" +
      '<ol class="course-steps">' +
        courseStepMarkup("", "1차", course.first, "1차 식사", null, n) +
        courseStepMarkup("course-step--second", "2차", course.second, course.secondTypeLabel,
          { share: course.secondShared }, n) +
        courseStepMarkup("course-step--third", "3차", course.third, course.thirdTypeLabel, null, n) +
      "</ol>" +
      '<p class="course-total"><span>예상 1인 총액 <b>약 ' + esc(Core.courseTotalLabel(course)) + "</b></span>" +
        '<span class="course-total__group">' + n + "명 총액 <b>약 " + esc(Core.courseGroupTotalLabel(course)) + "</b></span></p>" +
      '<p class="course-reason">' + esc(course.reason) + "</p>" +
      (course.relaxed && course.note ? '<p class="course-card__note">' + esc(course.note) + "</p>" : "") +
      (course.secondShareNote ? '<p class="course-card__note">' + esc(course.secondShareNote) + "</p>" : "") +
      (course.secondTypeNote ? '<p class="course-card__note">' + esc(course.secondTypeNote) + "</p>" : "") +
      (course.thirdTypeNote ? '<p class="course-card__note">' + esc(course.thirdTypeNote) + "</p>" : "") +
      '<p class="course-card__note">예상 금액은 기존 메뉴 273종의 가격 범위를 더한 대략값이에요. 예산대는 1인 평균 가격(2차 공유 안주는 2명 1접시 기준)으로 맞췄습니다.</p>' +
      '<pre class="course-card__preview" aria-label="복사할 문구">' + esc(state.courseText) + "</pre>" +
      '<div class="course-card__actions">' +
        '<button type="button" class="btn btn--primary btn--sm" data-act="course-copy">📋 단톡방 일정표 복사</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="course-draw">다시 뽑기</button>' +
      "</div>" +
    "</article>";
  }

  function renderCourse() {
    var slot = $("course-slot");
    if (!slot) return;
    if (!state.courseOpen) {
      html(slot, "");
      show(slot, false);
      return;
    }
    var sit = Core.courseSituationById(state.courseSituation) || Core.courseSituations()[0];
    html(slot,
      '<section class="course-card" aria-label="모임·회식 2차·3차 풀코스">' +
        '<div class="course-card__head">' +
          '<p class="course-card__kicker">모임·회식 2차·3차 풀코스</p>' +
          '<button type="button" class="linkbtn" data-act="course-close">닫기</button>' +
        "</div>" +
        (sit ? '<p class="course-card__lead">' + esc(sit.label) + " — " + esc(sit.lead) + "</p>" : "") +
        '<p class="course-group__label">상황</p>' +
        '<div class="course-chips" role="group" aria-label="상황">' + courseSituationChipsMarkup() + "</div>" +
        '<p class="course-group__label">1인 예산대</p>' +
        '<div class="course-chips" role="group" aria-label="예산대">' + courseBudgetChipsMarkup() + "</div>" +
        '<p class="course-group__label">인원</p>' +
        '<div class="course-chips" role="group" aria-label="인원">' + coursePeopleChipsMarkup() + "</div>" +
        '<p class="course-card__hint">상황·예산대·인원을 고르고 ‘풀코스 뽑기’를 누르면 1차 식사 → 2차 술집·안주/카페 → 3차 카페·디저트·해장까지 한 번에 정해 드려요.</p>' +
        (state.courseResult ? "" : '<button type="button" class="btn btn--primary" data-act="course-draw">풀코스 뽑기</button>') +
        (state.courseResult ? courseResultMarkup(state.courseResult) : "") +
      "</section>"
    );
    show(slot, true);
  }

  function openCourse() {
    state.courseOpen = true;
    renderCourse();
    if ($("course-slot") && $("course-slot").scrollIntoView) {
      try { scrollToEl($("course-slot"), "nearest"); } catch (e) { /* 무시 */ }
    }
  }

  function clearCourse() {
    if (!state.courseOpen && !state.courseResult) return;
    state.courseOpen = false;
    state.courseResult = null;
    state.courseText = "";
    renderCourse();
  }

  function setCourseSituation(id) {
    if (!Core.courseSituationById(id) || id === state.courseSituation) return;
    state.courseSituation = id;
    state.courseResult = null;
    state.courseText = "";
    renderCourse();
  }

  function setCourseBudget(id) {
    if (!Core.courseBudgetById(id) || id === state.courseBudget) return;
    state.courseBudget = id;
    state.courseResult = null;
    state.courseText = "";
    renderCourse();
  }

  function setCoursePeople(people) {
    var n = Core.coursePeopleCount(people);
    if (Core.coursePeopleOptions().indexOf(n) === -1 || n === state.coursePeople) return;
    state.coursePeople = n;
    state.courseResult = null;
    state.courseText = "";
    renderCourse();
  }

  function drawCourse() {
    state.courseOpen = true;
    var course = Core.coursePick(state.courseSituation, state.courseBudget, state.coursePeople, Math.random);
    if (!course) {
      renderCourse();
      toast("조건에 맞는 코스가 없어요. 상황이나 예산대를 바꿔 보세요");
      return null;
    }
    state.courseResult = course;
    state.courseText = Core.courseText(course, SITE_URL);
    renderCourse();
    toast(course.situationLabel + " 풀코스로 " + course.first.item.name + " + " + course.second.item.name +
      " + " + course.third.item.name + " 뽑았어요");
    return course;
  }

  function copyCourse() {
    if (!state.courseText) return;
    copyToClipboard(state.courseText,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  /* ---------- 단톡방 투표 링크 만들기 ----------
     후보 2~4개를 URL의 ?vote= 쿼리에 담아 공유합니다.
     링크를 연 사람은 상단 투표 카드에서 하나를 골라 '내 선택 문구'를 복사합니다. */
  function votePickListMarkup() {
    var picks = state.votePicks || [];
    if (!picks.length) {
      return '<li class="vote-pick-empty">아직 담은 후보가 없어요. 아래에서 메뉴를 고르거나 랜덤 3종을 채워 보세요.</li>';
    }
    return picks.map(function (p, i) {
      var it = Core.itemById(p.category, p.id);
      if (!it) return "";
      var cat = Core.categoryById(p.category);
      return '<li class="vote-pick-item">' +
        '<span class="vote-item__num" aria-hidden="true">' + (i + 1) + "</span>" +
        '<span class="vote-item__emoji" aria-hidden="true">' + esc(it.emoji || "🍽️") + "</span>" +
        '<span class="vote-item__body"><b>' + esc(it.name) + "</b>" +
          "<small>" + esc(cat ? cat.shareLabel : p.category) + " · " + esc(it.group) + " · " + esc(Core.priceLabel(it)) + "</small></span>" +
        '<button type="button" class="vote-pick-item__remove" data-act="vote-pick-remove" data-index="' + i + '"' +
          ' aria-label="' + esc((i + 1) + "번 " + it.name + " 후보 빼기") + '">×</button>' +
      "</li>";
    }).join("");
  }

  function voteSelectOptionsMarkup() {
    return '<option value="">메뉴 직접 고르기</option>' + Core.categories().map(function (cat) {
      var opts = (cat.items || []).map(function (it) {
        return '<option value="' + esc(cat.id + "." + it.id) + '">' + esc(it.name + " (" + it.group + ")") + "</option>";
      }).join("");
      return '<optgroup label="' + esc(cat.label + " " + (cat.items || []).length + "종") + '">' + opts + "</optgroup>";
    }).join("");
  }

  function voteLinkResultMarkup() {
    if (!state.voteUrl) return "";
    var payload = Core.voteEncode(state.votePicks);
    var href = "?vote=" + payload;
    return '<div class="vote-link-result__url">' +
        '<p class="vote-link-result__label">공유 URL</p>' +
        '<p class="vote-link-result__link">' + esc(state.voteUrl) + "</p>" +
      "</div>" +
      '<pre class="vote-link-card__preview" aria-label="후보 목록과 링크 문구">' + esc(state.voteLinkText) + "</pre>" +
      '<div class="vote-link-card__actions">' +
        '<button type="button" class="btn btn--primary btn--sm" data-act="vote-url-copy">투표 링크 복사</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="vote-link-text-copy">후보 목록+링크 복사</button>' +
        '<a class="btn btn--ghost btn--sm" href="' + esc(href) + '" target="_blank" rel="noopener">참여 화면 미리 보기</a>' +
      "</div>";
  }

  function voteLinkNoteText() {
    var n = (state.votePicks || []).length;
    if (n < 2) return "후보 " + n + "/" + Core.VOTE_MAX + " · 후보 2개 이상 담으면 링크를 만들 수 있어요.";
    if (state.voteUrl) return "후보 " + n + "/" + Core.VOTE_MAX + " · 링크를 만들었어요. 단톡방에 붙여넣으면 끝.";
    return "후보 " + n + "/" + Core.VOTE_MAX + " · ‘투표 링크 만들기’를 누르면 링크가 복사돼요.";
  }

  function renderVoteLink() {
    var slot = $("vote-link-slot");
    if (!slot) return;
    show(slot, state.voteLinkOpen);
    if (!state.voteLinkOpen) return;
    var list = $("vote-pick-list");
    if (list) html(list, votePickListMarkup());
    txt($("vote-pick-count"), "후보 " + (state.votePicks || []).length + " / " + Core.VOTE_MAX);
    var sel = $("vote-add-select");
    if (sel && !sel._filled) {
      html(sel, voteSelectOptionsMarkup());
      sel._filled = true;
    }
    txt($("vote-link-note"), voteLinkNoteText());
    var makeBtn = $("vote-link-make");
    if (makeBtn) {
      var tooFew = (state.votePicks || []).length < Core.VOTE_MIN;
      makeBtn.disabled = tooFew;
      toggleClass(makeBtn, "is-muted", tooFew);
    }
    var result = $("vote-link-result");
    if (result) html(result, voteLinkResultMarkup());
  }

  function resetVoteLinkResult() {
    state.voteUrl = "";
    state.voteLinkText = "";
  }

  function openVoteLink() {
    state.voteLinkOpen = true;
    renderVoteLink();
    if ($("vote-link-slot") && $("vote-link-slot").scrollIntoView) {
      try { scrollToEl($("vote-link-slot"), "nearest"); } catch (e) { /* 무시 */ }
    }
  }

  function clearVoteLink() {
    if (!state.voteLinkOpen) return;
    state.voteLinkOpen = false;
    renderVoteLink();
  }

  function addVotePick(catId, itemId) {
    var found = Core.voteCleanPicks([{ category: catId, id: itemId }]);
    if (!found.length) {
      toast("메뉴를 찾지 못했어요");
      return false;
    }
    var key = catId + "." + itemId;
    var exists = (state.votePicks || []).some(function (p) { return p.category + "." + p.id === key; });
    if (exists) {
      toast("이미 담은 후보예요");
      return false;
    }
    if ((state.votePicks || []).length >= Core.VOTE_MAX) {
      toast("후보는 " + Core.VOTE_MAX + "개까지 담을 수 있어요. 하나를 빼고 다시 담아 주세요");
      return false;
    }
    state.votePicks = (state.votePicks || []).concat(found);
    resetVoteLinkResult();
    renderVoteLink();
    toast("후보 " + state.votePicks.length + "/" + Core.VOTE_MAX + " · " + Core.itemById(catId, itemId).name + " 담았어요");
    return true;
  }

  function addVotePickFromSelect() {
    var sel = $("vote-add-select");
    var raw = sel ? String(sel.value || "") : "";
    var dot = raw.indexOf(".");
    if (dot <= 0) {
      toast("담을 메뉴를 먼저 골라 주세요");
      return;
    }
    addVotePick(raw.slice(0, dot), raw.slice(dot + 1));
  }

  function removeVotePick(index) {
    var i = parseInt(index, 10);
    if (isNaN(i) || i < 0 || i >= (state.votePicks || []).length) return;
    state.votePicks.splice(i, 1);
    resetVoteLinkResult();
    renderVoteLink();
  }

  function fillRandomVotePicks() {
    var pool = currentPool();
    if (pool.length < Core.VOTE_MIN) {
      renderPool();
      toast("지금 조건에 맞는 후보가 " + Core.VOTE_MIN + "개보다 적어요. 필터를 풀거나 직접 골라 주세요");
      return;
    }
    var cat = category();
    var items = Core.voteCandidates(pool, 3, Math.random);
    state.votePicks = items.map(function (it) { return { category: cat.id, id: it.id }; });
    resetVoteLinkResult();
    renderVoteLink();
    toast("지금 조건에서 후보 " + state.votePicks.length + "개를 담았어요");
  }

  function clearVotePicks() {
    if (!(state.votePicks || []).length) return;
    state.votePicks = [];
    resetVoteLinkResult();
    renderVoteLink();
  }

  function makeVoteLink() {
    var clean = Core.voteCleanPicks(state.votePicks || []).slice(0, Core.VOTE_MAX);
    if (clean.length < Core.VOTE_MIN) {
      toast("후보를 2개 이상 담아 주세요");
      renderVoteLink();
      return "";
    }
    state.votePicks = clean;
    state.voteUrl = Core.voteUrl(clean, SITE_URL);
    state.voteLinkText = Core.voteLinkText(clean, state.voteUrl);
    renderVoteLink();
    copyToClipboard(state.voteUrl,
      "투표 링크를 복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 링크를 길게 눌러 복사해 주세요");
    return state.voteUrl;
  }

  function copyVoteUrl() {
    if (!state.voteUrl) return;
    copyToClipboard(state.voteUrl,
      "투표 링크를 복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 링크를 길게 눌러 복사해 주세요");
  }

  function copyVoteLinkText() {
    if (!state.voteLinkText) return;
    copyToClipboard(state.voteLinkText,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  /* ---------- ?vote= 링크로 들어왔을 때: 상단 단톡방 투표 카드 ---------- */
  function voteEntryUrl(picks) {
    return Core.voteUrl(picks, SITE_URL);
  }

  function renderVoteEntry() {
    var box = $("vote-entry");
    if (!box) return;
    var entry = state.voteEntry;
    if (!entry || !entry.picks || !entry.picks.length) {
      html(box, "");
      show(box, false);
      return;
    }
    var chosen = entry.chosen;
    var rows = entry.picks.map(function (p, i) {
      var it = Core.itemById(p.category, p.id);
      if (!it) return "";
      var on = chosen === i;
      return '<button type="button" class="vote-choice' + (on ? " is-chosen" : "") + '"' +
        ' data-act="vote-pick" data-index="' + i + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        '<span class="vote-choice__num" aria-hidden="true">' + (i + 1) + "</span>" +
        '<span class="vote-choice__emoji" aria-hidden="true">' + esc(it.emoji || "🍽️") + "</span>" +
        '<span class="vote-choice__body"><b>' + esc(it.name) + "</b>" +
          "<small>" + esc(it.group) + " · " + esc(Core.priceLabel(it)) + "</small></span>" +
        '<span class="vote-choice__check" aria-hidden="true">' + (on ? "선택" : "") + "</span>" +
      "</button>";
    }).join("");
    var chosenItem = chosen >= 0 && chosen < entry.picks.length
      ? Core.itemById(entry.picks[chosen].category, entry.picks[chosen].id) : null;
    var status = chosenItem
      ? "내 선택: " + (chosen + 1) + "번 " + chosenItem.name + " — ‘내 선택 문구 복사’로 단톡방에 알려 주세요."
      : "아직 고르지 않았어요. 아래 후보 중 하나를 눌러 주세요.";
    html(box,
      '<div class="vote-entry__card">' +
        '<div class="vote-entry__head">' +
          '<p class="vote-entry__kicker">단톡방 투표 · ' + esc(Core.votePollLabel(entry.picks)) + "</p>" +
          '<button type="button" class="linkbtn" data-act="vote-entry-close">닫기</button>' +
        "</div>" +
        '<h2 class="vote-entry__title">하나만 골라 주세요</h2>' +
        '<p class="vote-entry__lead">누르면 이 기기에 바로 저장돼요. 고른 뒤 ‘내 선택 문구 복사’로 단톡방에 붙여넣으면 끝.</p>' +
        '<div class="vote-choices" role="group" aria-label="투표 후보">' + rows + "</div>" +
        '<p class="vote-entry__status" role="status">' + esc(status) + "</p>" +
        '<div class="vote-entry__actions">' +
          '<button type="button" class="btn btn--primary btn--sm" data-act="vote-choice-copy"' + (chosenItem ? "" : " disabled") + ">내 선택 문구 복사</button>" +
        "</div>" +
        (state.voteChoiceText && chosenItem
          ? '<pre class="vote-entry__preview" aria-label="복사할 문구">' + esc(state.voteChoiceText) + "</pre>"
          : "") +
        '<p class="vote-entry__note">선택은 이 기기의 브라우저에만 저장되고 서버로 보내지 않아요.</p>' +
      "</div>"
    );
    show(box, true);
  }

  function loadVoteChoice(payload) {
    try {
      var raw = lsGet(LS_VOTE_CHOICE);
      if (!raw) return -1;
      var obj = JSON.parse(raw);
      if (obj && obj.payload === payload && typeof obj.index === "number") return obj.index;
    } catch (e) { /* 무시 */ }
    return -1;
  }

  function saveVoteChoice(payload, index) {
    lsSet(LS_VOTE_CHOICE, JSON.stringify({ payload: payload, index: index, at: new Date().toISOString() }));
  }

  function chooseVote(index) {
    var entry = state.voteEntry;
    if (!entry || !entry.picks) return;
    var i = parseInt(index, 10);
    if (isNaN(i) || i < 0 || i >= entry.picks.length) return;
    entry.chosen = i;
    state.voteChoiceText = Core.voteChoiceText(entry.picks[i], i, voteEntryUrl(entry.picks));
    saveVoteChoice(entry.payload, i);
    renderVoteEntry();
    var it = Core.itemById(entry.picks[i].category, entry.picks[i].id);
    toast((i + 1) + "번 " + (it ? it.name : "") + " 선택을 저장했어요. ‘내 선택 문구 복사’로 단톡방에 알려 주세요");
  }

  function copyVoteChoice() {
    var entry = state.voteEntry;
    if (!entry || !entry.picks || entry.chosen < 0 || entry.chosen >= entry.picks.length) {
      toast("먼저 후보 중 하나를 골라 주세요");
      return;
    }
    state.voteChoiceText = Core.voteChoiceText(entry.picks[entry.chosen], entry.chosen, voteEntryUrl(entry.picks));
    copyToClipboard(state.voteChoiceText,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  function closeVoteEntry() {
    if (!state.voteEntry) return;
    state.voteEntry = null;
    state.voteChoiceText = "";
    renderVoteEntry();
  }

  /* ---------- 월~금 5일 점심 식단 뽑기 ----------
     점심 탭에서만 보입니다. 지금 점심 필터·어제 먹은 메뉴 제외 조건을 그대로 쓰고,
     월·화·수·목·금 다섯 날을 겹치지 않게 한 번에 뽑습니다. */
  function weekPool() {
    var cat = Core.categoryById("lunch");
    var pool = Core.filterPool(cat.items, cat, filtersOf("lunch"), recentExcludeIds(), state.dietFilters);
    if (state.favOnly) pool = Core.favoritesOnlyPool(pool, state.favorites, "lunch");
    return pool;
  }

  function renderWeek() {
    var isLunch = state.categoryId === "lunch";
    show($("week-bar"), isLunch);
    var slot = $("week-slot");
    if (!slot) return;
    if (!isLunch || !state.weekPlan) {
      html(slot, "");
      show(slot, false);
      return;
    }
    var plan = state.weekPlan;
    var rows = plan.days.map(function (d, i) {
      if (!d.item) {
        return '<li class="week-row week-row--empty">' +
          '<span class="week-row__day" aria-hidden="true">' + esc(d.day) + "</span>" +
          '<span class="week-row__body"><b>후보가 없어요</b><small>필터를 조금 풀아 주세요</small></span>' +
        "</li>";
      }
      return '<li class="week-row">' +
        '<span class="week-row__day" aria-hidden="true">' + esc(d.day) + "</span>" +
        '<span class="week-row__date">' + esc(d.monthDay) + "</span>" +
        '<span class="week-row__emoji" aria-hidden="true">' + d.item.emoji + "</span>" +
        '<span class="week-row__body"><b>' + esc(d.item.name) + "</b>" +
          "<small>" + esc(d.item.group) + " · " + esc(Core.priceLabel(d.item)) + " · " + esc(Core.kcalLabel(d.item)) + "</small>" +
          "<small class=\"week-row__form\">" + esc(Core.formLabel(d.item)) + "</small></span>" +
        favBtn("lunch", d.item, "fav-btn--row") +
        '<button type="button" class="week-row__again" data-act="week-redraw" data-index="' + i + '"' +
          ' aria-label="' + esc(d.day) + '요일 메뉴 다시 뽑기" title="다시 뽑기">다시</button>' +
      "</li>";
    }).join("");
    html(slot,
      '<section class="week-card" aria-label="' + esc(plan.label) + ' 점심 식단">' +
        '<div class="week-card__head">' +
          '<p class="week-card__kicker">📅 ' + esc(plan.label) + ' 점심 추천</p>' +
          '<span class="week-card__range">' + esc(plan.range) + "</span>" +
          '<button type="button" class="linkbtn" data-act="week-close">닫기</button>' +
        "</div>" +
        '<ol class="week-list">' + rows + "</ol>" +
        (plan.shortfall
          ? '<p class="week-card__note">조건에 맞는 후보가 ' + plan.count + '개라 ' + plan.count +
            '일만 채웠어요. 필터를 하나 풀면 5일을 모두 채울 수 있어요.</p>'
          : "") +
        '<pre class="week-card__preview" aria-label="복사할 문구">' + esc(state.weekText) + "</pre>" +
        '<div class="week-card__actions">' +
          '<button type="button" class="btn btn--primary btn--sm" data-act="week-copy">📋 단톡방/메모장 복사</button>' +
          '<button type="button" class="btn btn--ghost btn--sm" data-act="week">전체 다시 뽑기</button>' +
        "</div>" +
      "</section>"
    );
    show(slot, true);
  }

  function clearWeek() {
    if (!state.weekPlan && !state.weekText) return;
    state.weekPlan = null;
    state.weekText = "";
    renderWeek();
  }

  function drawWeek() {
    var cat = Core.categoryById("lunch");
    var pool = weekPool();
    if (!pool.length) {
      renderPool();
      toast("조건에 맞는 점심 후보가 없어요. 필터를 풀어 주세요");
      return;
    }
    state.weekPlan = Core.weekPlan(pool, new Date(), Math.random);
    state.weekText = Core.weekPlanText(cat, state.weekPlan, SITE_URL);
    renderWeek();
    if (state.weekPlan.shortfall) {
      toast("후보가 " + pool.length + "개라 " + state.weekPlan.count + "일만 채웠어요");
    } else {
      toast("월~금 점심 5일치를 한 번에 뽑았습니다");
    }
  }

  function redrawWeek(index) {
    if (!state.weekPlan || isNaN(index)) return;
    var cat = Core.categoryById("lunch");
    var pool = weekPool();
    if (!pool.length) {
      toast("조건에 맞는 점심 후보가 없어요. 필터를 풀어 주세요");
      return;
    }
    state.weekPlan = Core.redrawWeekDay(state.weekPlan, index, pool, Math.random);
    state.weekText = Core.weekPlanText(cat, state.weekPlan, SITE_URL);
    renderWeek();
    var day = state.weekPlan.days[index] && state.weekPlan.days[index].day;
    var item = state.weekPlan.days[index] && state.weekPlan.days[index].item;
    toast((day || "") + "요일은 " + (item ? item.name + roParticle(item.name) : "후보 없음") + " 바꿨어요");
  }

  /* 받침에 따라 '으로/로' 조사 선택: 찌개 → 찌개로, 김밥 → 김밥으로 */
  function roParticle(name) {
    var s = String(name || "");
    if (!s) return "";
    var code = s.charCodeAt(s.length - 1);
    if (code < 0xAC00 || code > 0xD7A3) return "으로";
    return (code - 0xAC00) % 28 === 0 ? "로" : "으로";
  }

  function copyWeek() {
    if (!state.weekText) return;
    copyToClipboard(state.weekText,
      "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 위 문구를 길게 눌러 선택해 주세요");
  }

  /* ---------- 주간 식단 (월~금 5일 / 월~일 7일 · 점심·저녁) 자동 짜기 ----------
     기존 273종 데이터를 그대로 쓰는 새 모드입니다. 조건(기간·끼니·예산·스타일)을 고르면
     겹치지 않게 한 주를 짜고, 요일 하나만 '다시' 돌리거나 카톡·텍스트로 한 번에 복사합니다. */
  var WEEKLY_STYLE_VALUES = ["balanced", "diet", "soup", "noodle"];
  var NUT_PAGE = 24;

  function weeklyStateOpts() {
    return {
      days: state.weekly.days, meal: state.weekly.meal,
      budget: state.weekly.budget, style: state.weekly.style,
      diet: state.dietFilters, excludeIds: recentExcludeIds()
    };
  }

  function weeklyChipsMarkup(act, list, current) {
    return list.map(function (o) {
      var on = String(current) === String(o.value);
      return '<button type="button" class="weekly-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="' + act + '" data-value="' + esc(o.value) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        esc(o.label) + "</button>";
    }).join("");
  }

  function weeklySummaryMarkup(plan) {
    if (!plan || !plan.count) return "";
    return '<div class="weekly-metrics">' +
      '<div class="weekly-metric">' +
        '<span class="weekly-metric__label">1주 예상 식비</span>' +
        '<p class="weekly-metric__value">' + esc(Core.comma(plan.totalMin)) + "~" + esc(Core.comma(plan.totalMax)) + "<small>원</small></p>" +
        '<span class="weekly-metric__hint">평균 ' + esc(Core.comma(plan.totalMid)) + "원</span>" +
      "</div>" +
      '<div class="weekly-metric">' +
        '<span class="weekly-metric__label">한 끼 평균 칼로리</span>' +
        '<p class="weekly-metric__value">' + esc(Core.comma(plan.avgKcal)) + "<small>kcal</small></p>" +
        '<span class="weekly-metric__hint">' + esc(plan.mealLabel || "") + " 기준</span>" +
      "</div>" +
      '<div class="weekly-metric">' +
        '<span class="weekly-metric__label">한 끼 평균 단백질</span>' +
        '<p class="weekly-metric__value">' + esc(plan.avgProtein) + "<small>g</small></p>" +
        '<span class="weekly-metric__hint">대략 추정값</span>' +
      "</div>" +
    "</div>";
  }

  function weeklyDayMarkup(d, i) {
    if (!d.item) {
      return '<li class="weekly-day weekly-day--empty">' +
        '<span class="weekly-day__tag"><b>' + esc(d.day) + "</b><small>" + esc(d.monthDay) + "</small></span>" +
        '<div class="weekly-day__body"><b>후보가 없어요</b><small>조건을 조금 풀어 주세요</small></div>' +
      "</li>";
    }
    var it = d.item;
    var n = Core.nutritionForMenu(it.id);
    var found = Core.findItemAnywhere(it.id);
    var itCat = found ? found.category.id : "lunch";
    var wBadges = Core.dietBadgesForItem(it, { includeSodium: false });
    var photo = it.photo
      ? '<img class="weekly-day__photo" src="' + esc(it.photo) + '" alt="" width="76" height="54" loading="lazy" decoding="async">'
      : '<span class="weekly-day__photo weekly-day__photo--none" aria-hidden="true">' + esc(it.emoji || "🍽️") + "</span>";
    return '<li class="weekly-day" data-id="' + esc(it.id) + '">' +
      '<span class="weekly-day__tag"><b>' + esc(d.day) + "</b><small>" + esc(d.monthDay) + "</small></span>" +
      photo +
      '<div class="weekly-day__body">' +
        "<b>" + esc(it.name) + "</b>" +
        "<small>" + esc(it.group) + " · " + esc(Core.priceLabel(it)) + " · " + esc(Core.kcalLabel(it)) + "</small>" +
        (n ? '<small class="weekly-day__macro">단백질 ' + n[0] + "g · 탄수 " + n[1] + "g</small>" : "") +
        (wBadges.length ? '<span class="weekly-day__badges">' + dietBadgesMarkup(wBadges) + "</span>" : "") +
      "</div>" +
      '<span class="weekly-day__side">' +
        favBtn(itCat, it, "fav-btn--row") +
        '<button type="button" class="weekly-day__again" data-act="weekly-redraw" data-index="' + i + '"' +
          ' aria-label="' + esc(d.day) + '요일 메뉴 다시 짜기" title="이 날만 다시 짜기">다시</button>' +
      "</span>" +
    "</li>";
  }

  function renderWeekly() {
    if ($("weekly-days")) html($("weekly-days"), weeklyChipsMarkup("weekly-days", Core.WEEKLY_DAY_OPTIONS, state.weekly.days));
    if ($("weekly-meal")) html($("weekly-meal"), weeklyChipsMarkup("weekly-meal", Core.WEEKLY_MEAL_OPTIONS, state.weekly.meal));
    if ($("weekly-budget")) html($("weekly-budget"), weeklyChipsMarkup("weekly-budget", Core.WEEKLY_BUDGET_OPTIONS, state.weekly.budget));
    if ($("weekly-style")) html($("weekly-style"), weeklyChipsMarkup("weekly-style", Core.WEEKLY_STYLE_OPTIONS, state.weekly.style));
    var slot = $("weekly-slot");
    if (!slot) return;
    var plan = state.weeklyPlan;
    if (!plan) {
      html(slot, "");
      show(slot, false);
      return;
    }
    var rows = plan.days.map(weeklyDayMarkup).join("");
    html(slot,
      '<section class="weekly-card" aria-label="' + esc(plan.label) + " " + esc(plan.mealLabel) + ' 식단">' +
        '<div class="weekly-card__head">' +
          '<p class="weekly-card__kicker">📅 ' + esc(plan.label) + " " + esc(plan.mealLabel) + " 식단</p>" +
          '<span class="weekly-card__range">' + esc(plan.range) + "</span>" +
          '<button type="button" class="linkbtn" data-act="weekly-close">닫기</button>' +
        "</div>" +
        weeklySummaryMarkup(plan) +
        '<p class="weekly-card__cond">' + esc(plan.budgetLabel || "") + " · " + esc(plan.styleLabel || "") + " · 겹치지 않게 " + esc(plan.dayCount) + "일</p>" +
        '<ol class="weekly-list">' + rows + "</ol>" +
        (plan.shortfall
          ? '<p class="weekly-card__note">조건에 맞는 후보가 적어 ' + plan.count + "일만 채웠어요. 조건을 조금 풀어 보세요.</p>"
          : "") +
        '<pre class="weekly-card__preview" id="weekly-preview" aria-label="복사할 문구">' + esc(state.weeklyText) + "</pre>" +
        '<div class="weekly-card__actions">' +
          '<button type="button" class="btn btn--primary btn--sm" data-act="weekly-copy">카톡·텍스트 복사</button>' +
          '<button type="button" class="btn btn--ghost btn--sm" data-act="shop-add-weekly">🛒 장보기 체크리스트</button>' +
          '<button type="button" class="btn btn--ghost btn--sm" data-act="weekly-draw">전체 다시 짜기</button>' +
        "</div>" +
      "</section>"
    );
    show(slot, true);
  }

  function setWeeklyOption(field, value) {
    if (field === "days") {
      state.weekly.days = parseInt(value, 10) === 7 ? 7 : 5;
    } else if (field === "meal") {
      state.weekly.meal = value === "dinner" ? "dinner" : "lunch";
    } else if (field === "budget") {
      state.weekly.budget = value === "under10" ? "under10" : "normal";
    } else if (field === "style") {
      state.weekly.style = WEEKLY_STYLE_VALUES.indexOf(value) > -1 ? value : "balanced";
    } else return;
    if (state.weeklyPlan) drawWeekly(); else renderWeekly();
  }

  function drawWeekly() {
    var plan = Core.weeklyPlan(weeklyStateOpts(), new Date(), Math.random);
    state.weeklyPlan = plan;
    state.weeklyText = Core.weeklyPlanText(plan, SITE_URL);
    renderWeekly();
    if (!plan.count) {
      toast("조건에 맞는 메뉴가 없어요. 조건을 바꿔 보세요");
    } else if (plan.shortfall) {
      toast("후보가 적어 " + plan.count + "일만 채웠어요");
    } else {
      toast(plan.mealLabel + " " + plan.dayCount + "일 식단을 짰습니다");
    }
    return plan;
  }

  function redrawWeekly(index) {
    if (!state.weeklyPlan || isNaN(index)) return;
    state.weeklyPlan = Core.redrawWeeklyDay(state.weeklyPlan, index, weeklyStateOpts(), Math.random);
    state.weeklyText = Core.weeklyPlanText(state.weeklyPlan, SITE_URL);
    renderWeekly();
    var day = state.weeklyPlan.days[index] && state.weeklyPlan.days[index].day;
    var item = state.weeklyPlan.days[index] && state.weeklyPlan.days[index].item;
    toast((day || "") + "요일은 " + (item ? item.name + roParticle(item.name) : "후보 없음") + " 바꿨어요");
  }

  function copyWeekly() {
    if (!state.weeklyText) return;
    copyToClipboard(state.weeklyText,
      "복사했어요. 카톡이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 위 문구를 길게 눌러 선택해 주세요");
  }

  function clearWeekly() {
    if (!state.weeklyPlan && !state.weeklyText) return;
    state.weeklyPlan = null;
    state.weeklyText = "";
    renderWeekly();
  }

  /* ---------- 상황별 추천 (야식·해장·비 오는 날·한파·혼밥) ----------
     상황 칩과 예산대를 고르고 1-tap으로 뽑으면 추천 이유·칼로리·예산대를
     보여 줍니다. 다시 추천/후보 칩을 누르면 바로 다른 메뉴로 바뀝니다. */
  function sitCurrent() {
    return Core.situationById(state.sit.id) || Core.situationList()[0] || null;
  }

  function sitBudgetLabelOf(value) {
    var found = "";
    Core.SIT_BUDGETS.forEach(function (o) { if (o.value === value) found = o.label; });
    return found;
  }

  function sitChipsMarkup() {
    return Core.situationGroups().map(function (g) {
      var chips = (g.situations || []).map(function (s) {
        var on = s.id === state.sit.id;
        return '<button type="button" class="sit-chip' + (on ? " is-active" : "") + '"' +
          ' data-act="sit-option" data-value="' + esc(s.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
          (s.emoji ? '<span class="sit-chip__emoji" aria-hidden="true">' + s.emoji + "</span>" : "") + esc(s.label) + "</button>";
      }).join("");
      return '<div class="sit-row">' +
        '<span class="sit-row__label">' + esc(g.label) + "</span>" +
        '<div class="sit-chips" role="group" aria-label="' + esc(g.label) + ' 상황">' + chips + "</div>" +
      "</div>";
    }).join("");
  }

  function sitBudgetMarkup() {
    return Core.SIT_BUDGETS.map(function (o) {
      var on = o.value === state.sit.budget;
      return '<button type="button" class="sit-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="sit-budget" data-value="' + esc(o.value) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(o.label) + "</button>";
    }).join("");
  }

  function sitPoolOpts() {
    return { diet: state.dietFilters, excludeIds: recentExcludeIds() };
  }

  function sitPoolNow() {
    var sit = sitCurrent();
    if (!sit) return [];
    return Core.situationPool(sit.id, state.sit.budget, sitPoolOpts());
  }

  function sitNoteText() {
    var sit = sitCurrent();
    if (!sit) return "";
    var pool = sitPoolNow();
    var budgetPart = state.sit.budget === "all" ? "" : " · " + sitBudgetLabelOf(state.sit.budget);
    var dietN = Core.activeDietCount(state.dietFilters);
    return (sit.desc ? sit.desc + " · " : "") + "후보 " + pool.length + "가지" + budgetPart +
      (dietN ? " · 식단 " + dietN : "") + (state.excludeRecent ? " · 최근 " + recentWindowLabel() + " 제외" : "");
  }

  function sitCandidateChipsMarkup() {
    var pool = sitPoolNow();
    return pool.map(function (it) {
      var on = state.sitPick && state.sitPick.id === it.id;
      return '<button type="button" class="sit-cand' + (on ? " is-active" : "") + '"' +
        ' data-act="sit-pick" data-id="' + esc(it.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        esc(it.name) + "</button>";
    }).join("");
  }

  function sitCardMarkup(item) {
    var sit = sitCurrent();
    if (!sit || !item) return "";
    var reason = Core.situationReason(item, sit.id);
    var budget = Core.situationBudgetLabel(item);
    var pool = sitPoolNow();
    var sitFound = Core.findItemAnywhere(item.id);
    var sitCatId = sitFound ? sitFound.category.id : "lunch";
    var sitBadges = Core.dietBadgesForItem(item, { includeSodium: false });
    var photo = item.photo
      ? '<img class="sit-card__photo" src="' + esc(item.photo) + '" alt="' + esc(item.name) + ' 사진" width="640" height="420" loading="eager" decoding="async">'
      : '<span class="sit-card__photo sit-card__photo--none" aria-hidden="true">' + esc(item.emoji || "🍽️") + "</span>";
    return '<article class="sit-card" data-id="' + esc(item.id) + '">' +
      '<div class="sit-card__head">' +
        '<p class="sit-card__kicker">' + esc(sit.kicker || sit.label) + " 추천</p>" +
        '<span class="sit-pill">' + esc(sit.label) + "</span>" +
        '<button type="button" class="linkbtn" data-act="sit-close">닫기</button>' +
      "</div>" +
      photo +
      '<div class="sit-card__title">' +
        '<span class="sit-card__emoji" aria-hidden="true">' + esc(item.emoji || "🍽️") + "</span>" +
        '<h4 class="sit-card__name">' + esc(item.name) + "</h4>" +
        '<p class="sit-card__meta">' + esc(item.group) + " · " + esc(Core.priceLabel(item)) + " · " + esc(Core.kcalLabel(item)) + "</p>" +
        (sitBadges.length ? '<p class="sit-card__badges">' + dietBadgesMarkup(sitBadges) + "</p>" : "") +
      "</div>" +
      '<dl class="sit-facts">' +
        '<div class="sit-fact sit-fact--reason"><dt>추천 이유</dt><dd>' + esc(reason) + "</dd></div>" +
        '<div class="sit-fact"><dt>칼로리</dt><dd>' + esc(Core.kcalLabel(item) || "-") + "</dd><small>1인분 기준 · 대략</small></div>" +
        '<div class="sit-fact"><dt>예산대</dt><dd>' + esc(budget || "-") + "</dd><small>" + esc(Core.priceLabel(item)) + "</small></div>" +
      "</dl>" +
      (sit.tip ? '<p class="sit-card__tip"><b>팁</b> ' + esc(sit.tip) + "</p>" : "") +
      '<pre class="sit-card__preview" id="sit-preview" aria-label="복사할 문구">' + esc(state.sitText) + "</pre>" +
      '<div class="sit-card__actions">' +
        '<button type="button" class="btn btn--primary btn--sm" data-act="sit-again">다시 추천</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="sit-copy">단톡방에 공유</button>' +
        favBtn(sitCatId, item, "fav-btn--row") +
      "</div>" +
      '<div class="sit-candidates">' +
        '<p class="sit-candidates__title">이 상황 후보 ' + pool.length + "가지</p>" +
        '<div class="sit-candidates__list">' + sitCandidateChipsMarkup() + "</div>" +
      "</div>" +
    "</article>";
  }

  function renderSituation() {
    if (!modeDataReady("situation")) return;
    if ($("sit-groups")) html($("sit-groups"), sitChipsMarkup());
    if ($("sit-budget")) html($("sit-budget"), sitBudgetMarkup());
    txt($("sit-note"), sitNoteText());
    var slot = $("sit-slot");
    if (!slot) return;
    var sit = sitCurrent();
    if (!sit) return;
    var pool = sitPoolNow();
    if (!pool.length) {
      state.sitPick = null;
      state.sitText = "";
      var emptyMsg = Core.activeDietCount(state.dietFilters)
        ? "이 상황·예산대에 식단 필터를 더하니 맞는 후보가 없어요. 식단 필터나 예산대를 하나 풀어 보세요."
        : "이 상황·예산대에 맞는 후보가 없어요. 예산대를 ‘전체’로 바꿔 보세요.";
      html(slot, '<p class="sit-empty">' + esc(emptyMsg) + "</p>");
      show(slot, true);
      renderDietFilterBar();
      return;
    }
    if (!state.sitPick || !pool.some(function (it) { return it.id === state.sitPick.id; })) {
      state.sitPick = null;
      state.sitText = "";
      html(slot, "");
      show(slot, false);
      return;
    }
    html(slot, sitCardMarkup(state.sitPick));
    show(slot, true);
    renderDietFilterBar();
  }

  function setSitOption(id) {
    if (!Core.situationById(id) || state.sit.id === id) return;
    state.sit.id = id;
    state.sitPick = null;
    state.sitText = "";
    renderSituation();
  }

  function setSitBudget(value) {
    var ok = Core.SIT_BUDGETS.some(function (o) { return o.value === value; });
    if (!ok || state.sit.budget === value) return;
    state.sit.budget = value;
    renderSituation();
  }

  function landSituation(item) {
    state.sitRolling = false;
    var btn = $("sit-draw-btn");
    if (btn) btn.disabled = false;
    state.sitPick = item;
    state.sitText = Core.situationShareText(item, state.sit.id, SITE_URL);
    renderSituation();
    var sit = sitCurrent();
    toast((sit ? sit.label + " 추천: " : "추천: ") + (item ? item.name : ""));
    syncCoupangReco();
    return item;
  }

  function drawSituation() {
    var sit = sitCurrent();
    if (!sit) return null;
    var pool = sitPoolNow();
    if (!pool.length) {
      renderSituation();
      toast(Core.activeDietCount(state.dietFilters)
        ? "이 상황·예산대·식단 필터에 맞는 후보가 없어요. 필터를 하나 풀어 보세요"
        : "이 상황·예산대에 맞는 후보가 없어요. 예산대를 ‘전체’로 바꿔 보세요");
      return null;
    }
    var prevId = state.sitPick ? state.sitPick.id : null;
    var item = Core.situationPick(sit.id, state.sit.budget, prevId, Math.random, sitPoolOpts());
    if (!item) return null;
    if (hasTimeout()) {
      state.sitToken += 1;
      state.sitRolling = true;
      var btn = $("sit-draw-btn");
      if (btn) btn.disabled = true;
      var token = state.sitToken;
      var frames = 8;
      var i = 0;
      function tick() {
        if (token !== state.sitToken) return;
        var slot = $("sit-slot");
        if (i < frames) {
          var roll = pool[Math.floor(Math.random() * pool.length)];
          if (slot) {
            html(slot, '<div class="sit-rolling" role="status"><span aria-hidden="true">' + esc(roll.emoji || "🍽️") + "</span> " + esc(roll.name) + "…</div>");
            show(slot, true);
          }
          i += 1;
          window.setTimeout(tick, 35 + Math.pow(i / frames, 2) * 125);
        } else {
          landSituation(item);
        }
      }
      tick();
      return item;
    }
    landSituation(item);
    return item;
  }

  function pickSituationById(id) {
    var pool = sitPoolNow();
    var found = null;
    pool.forEach(function (it) { if (it.id === id) found = it; });
    if (!found) return null;
    return landSituation(found);
  }

  function copySituation() {
    if (!state.sitPick || !state.sitText) {
      toast("먼저 상황에 맞게 뽑아 주세요");
      return;
    }
    copyToClipboard(state.sitText,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  function clearSituation() {
    if (!state.sitPick && !state.sitText) return;
    state.sitPick = null;
    state.sitText = "";
    renderSituation();
  }

  /* ---------- 1인분 가성비 배달·포장 조합기 ----------
     최소주문금액(12,000~18,000원 + 직접 입력)과 종류·주문 방식을 고르면
     VALUE_DATA 조합 32가지를 계산해 '최소금액 충족/딱 맞음/조금 더 담기'로
     정렬하고, 한 조합을 골라 구성·총액·칼로리·다음 날 남은 음식 팁을 보여 줍니다. */
  var VAL_PAGE = 6;

  function valOptsNow() {
    return { min: state.val.min, group: state.val.group, mode: state.val.mode };
  }

  function valRowsNow() {
    return Core.valueRows(valOptsNow());
  }

  function valChipsMarkup(act, list, current) {
    return list.map(function (o) {
      var on = String(current) === String(o.value);
      return '<button type="button" class="val-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="' + act + '" data-value="' + esc(o.value) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        esc(o.label) + "</button>";
    }).join("");
  }

  function valItemMarkup(row) {
    var c = row.combo;
    var pickup = row.mode === "pickup";
    var pill = pickup
      ? '<span class="val-pill val-pill--pickup">🥡 ' + esc(row.pickup.label) + "</span>"
      : '<span class="val-pill val-pill--' + esc(row.fit.status) + '">' + esc(row.fit.label) + "</span>";
    var meta = pickup
      ? ("배달 " + Core.comma(row.min) + "원 기준 총 예상 " + Core.comma(row.totals.mid) + "원 · " + row.kcalLabel)
      : (Core.comma(row.totals.min) + "~" + Core.comma(row.totals.max) + "원 · " + row.fit.sub + " · " + row.kcalLabel);
    var on = state.valPickId === row.id;
    return '<li class="val-item' + (on ? " is-active" : "") + '" data-id="' + esc(row.id) + '">' +
      '<button type="button" class="val-item__btn" data-act="val-open" data-id="' + esc(row.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        '<span class="val-item__top"><span class="val-badge">' + esc(Core.valueGroupLabel(c.group)) + "</span>" + pill + "</span>" +
        '<b class="val-item__name">' + esc(c.name) + "</b>" +
        '<span class="val-item__meta">' + esc(meta) + "</span>" +
      "</button>" +
    "</li>";
  }

  function valCardMarkup(row) {
    var c = row.combo;
    var pickup = row.mode === "pickup";
    var parts = (c.parts || []).map(function (p) {
      return '<li class="val-part"><span class="val-part__role">' + esc(p.role) + "</span>" +
        '<span class="val-part__name">' + esc(p.name) + "</span>" +
        '<span class="val-part__price">' + Core.comma(p.price[0]) + "~" + Core.comma(p.price[1]) + "원</span></li>";
    }).join("");
    var verdict = pickup
      ? '<div class="val-verdict val-verdict--pickup"><b>🥡 포장이면 ' + esc(row.pickup.label) + "</b><span>" + esc(row.pickup.sub) + "</span></div>"
      : '<div class="val-verdict val-verdict--' + esc(row.fit.status) + '"><b>🛵 최소주문 ' + Core.comma(row.min) + "원 기준 · " + esc(row.fit.label) + "</b><span>" + esc(row.fit.sub) + "</span></div>";
    return '<article class="val-card" data-id="' + esc(row.id) + '">' +
      '<div class="val-card__head">' +
        '<p class="val-card__kicker">🍽️ 1인분 가성비 조합</p>' +
        '<span class="val-badge">' + esc(Core.valueGroupLabel(c.group)) + "</span>" +
        '<button type="button" class="linkbtn" data-act="val-close">닫기</button>' +
      "</div>" +
      '<h4 class="val-card__name">' + esc(c.name) + "</h4>" +
      verdict +
      '<ul class="val-parts">' + parts + "</ul>" +
      '<dl class="val-facts">' +
        '<div><dt>총 예상</dt><dd>' + Core.comma(row.totals.min) + "~" + Core.comma(row.totals.max) + "원</dd><small>평균 " + Core.comma(row.totals.mid) + "원</small></div>" +
        '<div><dt>칼로리</dt><dd>' + esc(row.kcalLabel || "-") + "</dd><small>1인분 기준 · 대략</small></div>" +
        '<div><dt>' + (pickup ? "포장 메인만" : "배달 최소주문") + "</dt><dd>" + (pickup ? esc(row.pickup.label.replace("메인만 ", "")) : Core.comma(row.min) + "원") + "</dd><small>" + esc(pickup ? "최소주문금액 없음" : row.fit.sub) + "</small></div>" +
      "</dl>" +
      '<p class="val-card__why">' + esc(c.why || "") + "</p>" +
      (c.leftover ? '<div class="val-tip val-tip--leftover"><b>다음 날 남은 음식 활용 팁</b><p>' + esc(c.leftover) + "</p></div>" : "") +
      (c.pickup ? '<div class="val-tip val-tip--pickup"><b>포장 팁</b><p>' + esc(c.pickup) + "</p></div>" : "") +
      '<pre class="val-card__preview" id="val-preview" aria-label="복사할 문구">' + esc(state.valText) + "</pre>" +
      '<div class="val-card__actions">' +
        '<button type="button" class="btn btn--primary btn--sm" data-act="val-draw">최소금액에 맞게 다시 뽑기</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="val-copy">단톡방에 공유</button>' +
      "</div>" +
    "</article>";
  }

  function renderValue() {
    if (!modeDataReady("value")) return;
    if ($("val-min")) html($("val-min"), valChipsMarkup("val-min", Core.valueMinOptions(), state.val.min));
    if ($("val-group")) {
      html($("val-group"), valChipsMarkup("val-group", Core.valueGroups().map(function (g) {
        return { value: g.id, label: g.label };
      }), state.val.group));
    }
    if ($("val-mode")) html($("val-mode"), valChipsMarkup("val-mode", Core.valueModes(), state.val.mode));
    var input = $("val-min-input");
    if (input && (typeof document === "undefined" || document.activeElement !== input) &&
        String(input.value) !== String(state.val.minInput)) {
      input.value = state.val.minInput;
    }
    var hint = $("val-min-hint");
    var valid = Core.valueMinValid(state.val.minInput);
    if (hint) {
      hint.textContent = valid ? "8,000~40,000원 사이" : "8,000~40,000원 사이로 입력해 주세요";
      toggleClass(hint, "is-error", !valid);
    }
    var res = valRowsNow();
    var sum = Core.valueSummary(res);
    var cnt = $("val-count");
    if (cnt) {
      if (state.val.mode === "pickup") {
        cnt.textContent = "포장은 최소주문금액이 없어요. 메인만 담으면 더 저렴 — 메인 가격이 낮은 순으로 " + res.rows.length + "가지";
      } else {
        cnt.textContent = Core.comma(state.val.min) + "원 기준 · 최소금액을 채우는 조합 " + sum.eligible + "가지 / 전체 " + sum.total + "가지 (딱 맞음 " + sum.exact + ")";
      }
    }
    var list = $("val-list");
    if (list) {
      var shown = state.valShowAll ? res.rows : res.rows.slice(0, VAL_PAGE);
      html(list, res.rows.length
        ? shown.map(valItemMarkup).join("")
        : '<li class="val-empty">이 조건에 맞는 조합이 없어요. 금액을 낮추거나 종류를 ‘전체’로 바꿔 보세요.</li>');
    }
    var more = $("val-more");
    if (more) {
      var rest = res.rows.length - Math.min(VAL_PAGE, res.rows.length);
      show(more, rest > 0);
      more.textContent = state.valShowAll ? "접기" : ("더 보기 (" + rest + "가지 남음)");
      more.setAttribute("aria-expanded", state.valShowAll ? "true" : "false");
    }
    var slot = $("val-slot");
    if (!slot) return;
    if (!state.valPickId) {
      html(slot, "");
      show(slot, false);
      return;
    }
    var row = null;
    res.rows.forEach(function (r) { if (r.id === state.valPickId) row = r; });
    if (!row) {
      state.valPickId = null;
      state.valText = "";
      html(slot, "");
      show(slot, false);
      return;
    }
    state.valText = Core.valueComboText(row, SITE_URL);
    html(slot, valCardMarkup(row));
    show(slot, true);
  }

  function setValOption(field, value) {
    if (field === "min") {
      var n = Core.valueParseMin(value);
      if (n == null) return;
      state.val.min = n;
      state.val.minInput = String(n);
    } else if (field === "group") {
      var okGroup = Core.valueGroups().some(function (g) { return g.id === value; });
      if (!okGroup) return;
      state.val.group = value;
    } else if (field === "mode") {
      var okMode = Core.valueModes().some(function (m) { return m.value === value; });
      if (!okMode) return;
      state.val.mode = value;
    } else return;
    renderValue();
  }

  function setValMinInput(raw) {
    state.val.minInput = String(raw == null ? "" : raw).replace(/[^0-9]/g, "").slice(0, 6);
    if (Core.valueMinValid(state.val.minInput)) {
      state.val.min = Core.valueParseMin(state.val.minInput);
    }
    renderValue();
  }

  function drawValue() {
    var res = valRowsNow();
    if (!res.eligible.length) {
      renderValue();
      toast("조건에 맞는 조합이 없어요. 금액을 낮추거나 종류를 ‘전체’로 바꿔 보세요");
      return null;
    }
    var row = Core.valuePick(valOptsNow(), state.valPickId, Math.random);
    if (!row) return null;
    state.valPickId = row.id;
    state.valText = Core.valueComboText(row, SITE_URL);
    renderValue();
    toast(row.combo.name + " · " + row.fit.label);
    return row;
  }

  function openValueCombo(id) {
    var res = valRowsNow();
    var row = null;
    res.rows.forEach(function (r) { if (r.id === id) row = r; });
    if (!row) return null;
    state.valPickId = row.id;
    state.valText = Core.valueComboText(row, SITE_URL);
    renderValue();
    return row;
  }

  function copyValue() {
    if (!state.valPickId || !state.valText) {
      toast("먼저 조합을 뽑거나 목록에서 하나 골라 주세요");
      return;
    }
    copyToClipboard(state.valText,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  function closeValueCard() {
    if (!state.valPickId && !state.valText) return;
    state.valPickId = null;
    state.valText = "";
    renderValue();
  }

  function toggleValueMore() {
    state.valShowAll = !state.valShowAll;
    renderValue();
  }

  /* ---------- 음식 칼로리·단백질·탄수화물 사전/검색 ----------
     273종 메뉴 + 다이어트·고단백 35종 + 브랜드·편의점 38종을 한 목록에서
     음식명·카테고리·칼로리 범위로 바로 거르고 고단백 순 등으로 정렬합니다. */
  function nutChipsMarkup(act, list, current) {
    return list.map(function (o) {
      var on = String(current) === String(o.value);
      return '<button type="button" class="nut-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="' + act + '" data-value="' + esc(o.value) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        esc(o.label) + "</button>";
    }).join("");
  }

  function nutritionRowMarkup(e) {
    var thumb = e.photo
      ? '<img class="nut-item__thumb" src="' + esc(e.photo) + '" alt="" width="56" height="42" loading="lazy" decoding="async">'
      : '<span class="nut-item__thumb nut-item__thumb--none" aria-hidden="true">' + esc(e.emoji) + "</span>";
    var badges = Core.dietBadges(e.source, e.id, { includeSodium: true });
    var isMenu = ["lunch", "drinks", "dinner", "late"].indexOf(e.source) > -1;
    var menuItem = isMenu ? Core.itemById(e.source, e.id) : null;
    return '<li class="nut-item" data-uid="' + esc(e.uid) + '" data-source="' + esc(e.source) + '">' +
      thumb +
      '<div class="nut-item__main">' +
        '<div class="nut-item__top">' +
          '<span class="nut-item__name">' + esc(e.name) + "</span>" +
          '<span class="nut-badge nut-badge--' + esc(e.source) + '">' + esc(e.sourceLabel) + "</span>" +
          (menuItem ? favBtn(e.source, menuItem, "fav-btn--row nut-item__fav") : "") +
        "</div>" +
        '<p class="nut-item__meta">' + esc(e.kcalLabel) + (e.group ? " · " + esc(e.group) : "") + (e.priceLabel ? " · " + esc(e.priceLabel) : "") + "</p>" +
        '<p class="nut-item__macros">' +
          '<span class="nut-macro nut-macro--p">단백질 <b>' + esc(e.protein) + "g</b></span>" +
          '<span class="nut-macro nut-macro--c">탄수 <b>' + esc(e.carb) + "g</b></span>" +
          '<span class="nut-macro nut-macro--f">지방 <b>' + esc(e.fat) + "g</b></span>" +
          '<span class="nut-item__unit">' + esc(e.unit) + " 기준" + (e.estimated ? " · 추정" : "") + "</span>" +
        "</p>" +
        (badges.length ? '<p class="nut-item__badges">' + dietBadgesMarkup(badges) + "</p>" : "") +
      "</div>" +
    "</li>";
  }

  function nutritionOptsNow() {
    return {
      query: state.nutQuery, source: state.nutSource, kcalRange: state.nutKcal,
      proteinMin: state.nutProtein, sort: state.nutSort, diet: state.dietFilters
    };
  }

  function nutritionResultsNow() {
    return Core.nutritionSearch(nutritionOptsNow());
  }

  function renderNutrition() {
    if (!modeDataReady("nutrition")) return;
    if ($("nut-source")) html($("nut-source"), nutChipsMarkup("nut-source", Core.NUT_SOURCES, state.nutSource));
    if ($("nut-kcal")) html($("nut-kcal"), nutChipsMarkup("nut-kcal", Core.NUT_KCAL_RANGES, state.nutKcal));
    if ($("nut-protein")) html($("nut-protein"), nutChipsMarkup("nut-protein", Core.NUT_PROTEIN_OPTIONS, state.nutProtein));
    if ($("nut-sort")) html($("nut-sort"), nutChipsMarkup("nut-sort", Core.NUT_SORTS, state.nutSort));
    var input = $("nut-query");
    if (input && (typeof document === "undefined" || document.activeElement !== input) && input.value !== state.nutQuery) {
      input.value = state.nutQuery;
    }
    var list = nutritionResultsNow();
    var total = Core.nutritionEntries().length;
    var q = String(state.nutQuery || "").trim();
    var dietN = Core.activeDietCount(state.dietFilters);
    var filtering = !!(q || state.nutSource !== "all" || state.nutKcal !== "all" || Number(state.nutProtein) || dietN);
    txt($("nut-count"), (filtering ? ("검색 결과 " + list.length + "가지 / 전체 " + total + "가지") : ("전체 " + total + "가지")) +
      (dietN ? " · 식단 필터 " + dietN + "개" : ""));
    if (state.nutPage < 1) state.nutPage = 1;
    var shown = list.slice(0, state.nutPage * NUT_PAGE);
    if ($("nut-list")) {
      html($("nut-list"), shown.length
        ? shown.map(nutritionRowMarkup).join("")
        : '<li class="nut-empty">검색 결과가 없어요. 다른 음식명이나 조건으로 찾아보세요.</li>');
    }
    var more = $("nut-more");
    if (more) {
      show(more, list.length > shown.length);
      more.textContent = "더 보기 (" + (list.length - shown.length) + "가지 남음)";
    }
    var nutText = Core.nutritionText(list, { query: state.nutQuery }, SITE_URL);
    var nutPrev = $("nut-preview");
    if (nutPrev) { html(nutPrev, nutText ? esc(nutText) : ""); show(nutPrev, !!nutText); }
    var nutCopyBtn = $("nut-copy");
    if (nutCopyBtn) nutCopyBtn.disabled = !nutText;
    renderDietFilterBar();
  }

  function copyNutrition() {
    var list = nutritionResultsNow();
    var text = Core.nutritionText(list, { query: state.nutQuery }, SITE_URL);
    if (!text) { toast("복사할 검색 결과가 없어요. 검색어나 조건을 바꿔 보세요"); return; }
    copyToClipboard(text,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  function setNutFilter(field, value) {
    if (field === "source") {
      var okSource = Core.NUT_SOURCES.some(function (o) { return o.value === value; });
      if (!okSource) return;
      state.nutSource = value;
    } else if (field === "kcal") {
      var okKcal = Core.NUT_KCAL_RANGES.some(function (o) { return o.value === value; });
      if (!okKcal) return;
      state.nutKcal = value;
    } else if (field === "protein") {
      state.nutProtein = parseInt(value, 10) || 0;
    } else if (field === "sort") {
      var okSort = Core.NUT_SORTS.some(function (o) { return o.value === value; });
      if (!okSort) return;
      state.nutSort = value;
    } else return;
    state.nutPage = 1;
    renderNutrition();
  }

  function resetNutrition() {
    state.nutQuery = "";
    state.nutSource = "all";
    state.nutKcal = "all";
    state.nutProtein = 0;
    state.nutSort = "default";
    state.nutPage = 1;
    var input = $("nut-query");
    if (input) input.value = "";
    renderNutrition();
  }

  function moreNutrition() {
    state.nutPage += 1;
    renderNutrition();
  }

  /* ---------- 🪜 점심 메뉴 사다리타기 ----------
     지금 고른 조건의 후보로 도착 메뉴를 채우고, 2~6칸 사다리를 놓습니다.
     출발 칸을 누르면 그 줄만 발판을 타고 내려가고, ‘전체 결과 보기’로 한 번에 봅니다. */
  function r1(v) { return Math.round(v * 10) / 10; }

  function ladderResultsNow() {
    return state.ladderPlan ? Core.ladderResults(state.ladderPlan) : [];
  }

  function ladderRevealedCount() {
    var n = state.ladderPlan ? state.ladderPlan.size : 0;
    var count = 0;
    for (var i = 0; i < n; i++) if (state.ladderRevealed[i]) count += 1;
    return count;
  }

  function ladderAllRevealed() {
    return !!state.ladderPlan && ladderRevealedCount() === state.ladderPlan.size;
  }

  function ladderTextNow() {
    if (!state.ladderPlan) {
      state.ladderText = "";
      return "";
    }
    state.ladderText = Core.ladderText(
      category(),
      state.ladderPeople.slice(0, state.ladderPlan.size),
      state.ladderMenus,
      ladderResultsNow(),
      SITE_URL
    );
    return state.ladderText;
  }

  function ladderPerson(index) {
    var i = parseInt(index, 10);
    return state.ladderPeople[i] || ((i + 1) + "번");
  }

  /* 사다리를 새로 놓습니다. 후보가 칸 수보다 적으면 칸 수를 후보에 맞춥니다. */
  function buildLadder(size) {
    var pool = currentPool();
    if (pool.length < Core.LADDER_MIN) {
      renderPool();
      toast("사다리타기는 조건에 맞는 메뉴가 2개 이상 있어야 탈 수 있어요");
      return false;
    }
    var want = Core.ladderCount(size);
    var note = "";
    if (pool.length < want) {
      want = pool.length;
      note = "지금 조건의 후보가 " + pool.length + "개라 " + want + "칸으로 맞췄어요.";
    }
    state.ladderSize = want;
    state.ladderNote = note;
    state.ladderMenus = Core.fillLadderMenus(pool, want, Math.random);
    state.ladderPlan = Core.createLadder(want, null, Math.random);
    state.ladderRevealed = [];
    state.ladderPlaying = null;
    state.ladderOpen = true;
    ladderTextNow();
    renderLadder();
    return true;
  }

  function drawLadder() {
    if (!buildLadder(state.ladderSize)) return;
    toast("🪜 " + state.ladderSize + "칸 사다리를 놓았어요. 위 칸을 눌러 내려가 보세요");
  }

  function setLadderSize(size) {
    var want = Core.ladderCount(size);
    if (!buildLadder(want)) return;
    toast(state.ladderSize + "칸으로 사다리를 다시 놓았어요");
  }

  function refreshLadderMenus() {
    if (!state.ladderPlan) { drawLadder(); return; }
    if (!buildLadder(state.ladderSize)) return;
    toast("🔄 도착 메뉴를 다시 채웠어요");
  }

  function playLadder(index) {
    if (!state.ladderPlan) return;
    var i = parseInt(index, 10);
    if (isNaN(i) || i < 0 || i >= state.ladderPlan.size) return;
    state.ladderRevealed[i] = true;
    state.ladderPlaying = i;
    renderLadder();
    var end = Core.ladderTrace(state.ladderPlan, i).end;
    var menu = state.ladderMenus[end];
    toast(ladderPerson(i) + " → " + (Core.ladderMenuLabel(menu) || "메뉴 없음"));
  }

  function showAllLadder() {
    if (!state.ladderPlan) return;
    state.ladderRevealed = [];
    for (var i = 0; i < state.ladderPlan.size; i++) state.ladderRevealed[i] = true;
    state.ladderPlaying = null;
    renderLadder();
    toast("✨ 사다리 결과를 모두 펼쳤어요");
  }

  function copyLadder() {
    if (!state.ladderPlan) return;
    var text = ladderTextNow();
    var i;
    for (i = 0; i < state.ladderPlan.size; i++) state.ladderRevealed[i] = true;
    state.ladderPlaying = null;
    renderLadder();
    copyToClipboard(text,
      "복사 완료! 단톡방에 붙여넣기만 하면 돼요 🪜",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  function clearLadder() {
    if (!state.ladderOpen && !state.ladderPlan) return;
    state.ladderOpen = false;
    state.ladderPlan = null;
    state.ladderMenus = [];
    state.ladderRevealed = [];
    state.ladderPlaying = null;
    state.ladderNote = "";
    state.ladderText = "";
    renderLadder();
  }

  function setLadderPerson(index, value) {
    var i = parseInt(index, 10);
    if (isNaN(i) || i < 0 || i >= state.ladderPeople.length) return;
    var v = String(value == null ? "" : value).replace(/\s+/g, " ").trim().slice(0, 8);
    state.ladderPeople[i] = v || ((i + 1) + "번");
    ladderTextNow();
    renderLadder();
  }

  function setLadderMenu(index, value) {
    var i = parseInt(index, 10);
    if (isNaN(i) || i < 0 || i >= state.ladderMenus.length) return;
    var cur = state.ladderMenus[i] || {};
    var v = String(value == null ? "" : value).replace(/\s+/g, " ").trim().slice(0, 14);
    state.ladderMenus[i] = {
      id: cur.id || null,
      name: v || cur.name || "",
      emoji: cur.emoji || "🍽️"
    };
    ladderTextNow();
    renderLadder();
  }

  function ladderSvgMarkup(plan) {
    var geo = Core.ladderGeometry(plan);
    var n = plan.size;
    var results = Core.ladderResults(plan);
    var hitEnd = {};
    for (var k = 0; k < n; k++) {
      if (state.ladderRevealed[k]) hitEnd[results[k]] = 1;
    }
    var maxChars = n >= 6 ? 4 : (n >= 5 ? 5 : 6);
    var out = [];
    var i;
    out.push('<svg class="ladder-svg" viewBox="0 0 ' + geo.width + " " + geo.height + '"' +
      ' role="group" aria-label="' + esc(n + "칸 사다리") + '" preserveAspectRatio="xMidYMid meet">');

    for (i = 0; i < n; i++) {
      out.push('<line class="ladder-rail" x1="' + geo.colX[i] + '" y1="' + geo.railTop +
        '" x2="' + geo.colX[i] + '" y2="' + geo.railBottom + '"/>');
    }
    geo.rungs.forEach(function (rung) {
      out.push('<line class="ladder-rung" x1="' + rung.x1 + '" y1="' + rung.y + '" x2="' + rung.x2 +
        '" y2="' + rung.y + '"/>');
    });
    for (i = 0; i < n; i++) {
      if (!state.ladderRevealed[i]) continue;
      out.push('<path class="ladder-trace ladder-trace--c' + (i % 6) +
        (state.ladderPlaying === i ? " is-playing" : "") + '" d="' + Core.ladderTracePath(plan, geo, i) +
        '" pathLength="1"/>');
    }
    for (i = 0; i < n; i++) {
      var x = geo.colX[i];
      out.push('<g class="ladder-start' + (state.ladderRevealed[i] ? " is-done" : "") + '"' +
        ' data-act="ladder-start" data-index="' + i + '" role="button" tabindex="0"' +
        ' aria-label="' + esc(ladderPerson(i) + " 칸에서 사다리 타기") + '">' +
        '<rect x="' + r1(x - geo.boxW / 2) + '" y="' + geo.topBoxY + '" width="' + geo.boxW +
          '" height="' + geo.topBoxH + '" rx="13"/>' +
        '<text class="ladder-start__name" x="' + x + '" y="' + r1(geo.topBoxY + geo.topBoxH / 2 + 4) + '">' +
          esc(Core.shortenText(ladderPerson(i), maxChars)) + "</text></g>");
    }
    for (i = 0; i < n; i++) {
      var menu = state.ladderMenus[i] || { emoji: "🍽️", name: "" };
      var cx = geo.colX[i];
      out.push('<g class="ladder-end' + (hitEnd[i] ? " is-hit" : "") + '">' +
        '<rect x="' + r1(cx - geo.boxW / 2) + '" y="' + geo.endBoxY + '" width="' + geo.boxW +
          '" height="' + geo.endBoxH + '" rx="14"/>' +
        '<text class="ladder-end__emoji" x="' + cx + '" y="' + r1(geo.endBoxY + 15) + '">' + esc(menu.emoji) + "</text>" +
        '<text class="ladder-end__name" x="' + cx + '" y="' + r1(geo.endBoxY + 27) + '">' +
          esc(Core.shortenText(menu.name, maxChars)) + "</text></g>");
    }
    out.push("</svg>");
    return out.join("");
  }

  function renderLadder() {
    var label = $("ladder-btn-label");
    if (label) txt(label, (category().shareLabel || "점심") + " 메뉴 사다리타기");
    var slot = $("ladder-slot");
    if (!slot) return;
    if (!state.ladderOpen || !state.ladderPlan) {
      html(slot, "");
      show(slot, false);
      return;
    }
    var plan = state.ladderPlan;
    ladderTextNow();
    var sizeChips = Core.ladderSizeOptions().map(function (size) {
      var on = size === plan.size;
      return '<button type="button" class="ladder-size' + (on ? " is-active" : "") + '"' +
        ' data-act="ladder-size" data-size="' + size + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        size + "명</button>";
    }).join("");
    var rows = [];
    for (var i = 0; i < plan.size; i++) {
      var menu = state.ladderMenus[i] || { emoji: "🍽️", name: "" };
      rows.push('<li class="ladder-field">' +
        '<span class="ladder-field__num" aria-hidden="true">' + (i + 1) + "</span>" +
        '<input type="text" class="ladder-input" data-act="ladder-person" data-index="' + i + '"' +
          ' value="' + esc(ladderPerson(i)) + '" maxlength="8" aria-label="' + esc((i + 1) + "번 출발 칸 이름") + '">' +
        '<span class="ladder-field__arrow" aria-hidden="true">→</span>' +
        '<span class="ladder-field__emoji" aria-hidden="true">' + esc(menu.emoji) + "</span>" +
        '<input type="text" class="ladder-input ladder-input--menu" data-act="ladder-menu" data-index="' + i + '"' +
          ' value="' + esc(menu.name) + '" maxlength="14" aria-label="' + esc((i + 1) + "번 도착 메뉴 이름") + '">' +
        "</li>");
    }
    html(slot,
      '<section class="ladder-card" aria-label="' + esc((category().shareLabel || "점심") + " 메뉴 사다리타기") + '">' +
        '<div class="ladder-card__head">' +
          '<p class="ladder-card__kicker">' + esc(category().shareLabel || "점심") + ' 메뉴 사다리타기</p>' +
          '<button type="button" class="linkbtn" data-act="ladder-close">닫기</button>' +
        "</div>" +
        '<div class="ladder-sizes" role="group" aria-label="사다리 인원">' + sizeChips + "</div>" +
        '<p class="ladder-card__hint">위 칸을 누르면 그 줄이 발판을 타고 내려갑니다. 결과는 전체 결과 보기로 한 번에 볼 수 있어요.</p>' +
        ladderSvgMarkup(plan) +
        '<ul class="ladder-fields">' + rows.join("") + "</ul>" +
        (state.ladderNote ? '<p class="ladder-card__note">' + esc(state.ladderNote) + "</p>" : "") +
        (ladderAllRevealed()
          ? '<pre class="ladder-card__preview" aria-label="복사할 문구">' + esc(state.ladderText) + "</pre>"
          : "") +
        '<div class="ladder-card__actions">' +
          '<button type="button" class="btn btn--ghost btn--sm" data-act="ladder-show-all">전체 결과 보기</button>' +
          '<button type="button" class="btn btn--primary btn--sm" data-act="ladder-copy">📋 단톡방 복사</button>' +
          '<button type="button" class="btn btn--ghost btn--sm" data-act="ladder-menus">메뉴 다시 채우기</button>' +
        "</div>" +
      "</section>");
    show(slot, true);
  }

  /* ---------- 🎡 밥값·커피 내기 복불복 룰렛 ----------
     참여자 이름을 파이 조각으로 나눈 진짜 원판을 돌려서 한 명을 뽑습니다.
     돌리기는 ‘돌리기 → 3.6초 회전 → 당선자 확정’ 두 단계로 나뉘어 있어
     테스트에서도 시간을 기다리지 않고 결과를 확인할 수 있습니다. */
  function roulettePeopleNow() {
    return state.roulettePeople.slice(0, state.rouletteSize);
  }

  function rouletteKindInfo() {
    return Core.rouletteKind(state.rouletteKind);
  }

  function rouletteTextNow() {
    state.rouletteText = Core.rouletteText(
      state.rouletteKind,
      roulettePeopleNow(),
      state.rouletteWinner,
      SITE_URL
    );
    return state.rouletteText;
  }

  function drawRoulette() {
    state.rouletteOpen = true;
    state.rouletteWinner = null;
    state.rouletteSpinning = false;
    state.rouletteRotation = 0;
    rouletteTextNow();
    renderRoulette();
    toast("🎡 " + state.rouletteSize + "명 원판을 준비했어요. 돌려 보세요!");
  }

  function setRouletteSize(size) {
    var n = Core.rouletteCount(size);
    state.rouletteSize = n;
    state.rouletteWinner = null;
    state.rouletteSpinning = false;
    state.rouletteRotation = 0;
    rouletteTextNow();
    renderRoulette();
    toast(n + "명으로 맞췄어요");
  }

  function setRouletteKind(kind) {
    var info = Core.rouletteKind(kind);
    state.rouletteKind = info.key;
    rouletteTextNow();
    renderRoulette();
    toast(info.emoji + " " + info.label);
  }

  function setRoulettePerson(index, value) {
    var i = parseInt(index, 10);
    if (isNaN(i) || i < 0 || i >= state.roulettePeople.length) return;
    var v = String(value == null ? "" : value).replace(/\s+/g, " ").trim().slice(0, 10);
    state.roulettePeople[i] = v || (i === 0 ? "나" : "동료" + i);
    rouletteTextNow();
    renderRoulette();
    if (state.settleOpen) {
      refreshSettleResult();
      renderSettleResultBox();
    }
  }

  /* 원판을 돌립니다. 당선자는 미리 정해지고, 그 조각이 포인터 아래 멈추도록 회전합니다. */
  function spinRoulette() {
    if (state.rouletteSpinning) return null;
    if (!state.rouletteOpen) drawRoulette();
    var spin = Core.rouletteSpin(state.rouletteSize, Math.random, state.rouletteRotation);
    state.rouletteSpinData = spin;
    state.rouletteWinner = null;
    state.rouletteSpinning = true;
    rouletteTextNow();
    renderRoulette();

    var target = spin.rotation;
    function turn() {
      var slot = $("roulette-slot");
      if (slot && slot.style && typeof slot.style.setProperty === "function") {
        slot.style.setProperty("--roulette-rotation", target + "deg");
      }
    }
    if (window.requestAnimationFrame) {
      try { window.requestAnimationFrame(turn); } catch (e) { turn(); }
    } else if (hasTimeout()) {
      window.setTimeout(turn, 30);
    } else {
      turn();
    }

    if (hasTimeout()) {
      window.clearTimeout(state.rouletteSpinTimer);
      state.rouletteSpinTimer = window.setTimeout(finishRoulette, 3650);
    } else {
      finishRoulette();
    }
    return spin;
  }

  function finishRoulette() {
    if (!state.rouletteSpinData) return;
    if (hasTimeout()) window.clearTimeout(state.rouletteSpinTimer);
    state.rouletteSpinning = false;
    state.rouletteRotation = state.rouletteSpinData.rotation;
    state.rouletteWinner = Core.rouletteWinner(state.rouletteRotation, state.rouletteSize);
    rouletteTextNow();
    renderRoulette();
    var name = roulettePeopleNow()[state.rouletteWinner] || "";
    var info = rouletteKindInfo();
    toast(name + " 당첨! " + info.short + " 부탁해요");
  }

  function copyRoulette() {
    if (state.rouletteWinner == null) {
      toast("먼저 원판을 돌려 주세요");
      return;
    }
    var text = rouletteTextNow();
    copyToClipboard(text,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  function clearRoulette() {
    if (!state.rouletteOpen) return;
    state.rouletteOpen = false;
    state.rouletteSpinning = false;
    if (hasTimeout()) window.clearTimeout(state.rouletteSpinTimer);
    renderRoulette();
  }

  function rouletteWheelMarkup() {
    var n = state.rouletteSize;
    var people = roulettePeopleNow();
    var colors = Core.rouletteColors();
    var cx = Core.ROULETTE_CX;
    var cy = Core.ROULETTE_CY;
    var r = Core.ROULETTE_R;
    var maxChars = n >= 7 ? 3 : (n >= 5 ? 4 : 6);
    var out = [];
    out.push('<g class="roulette-wheel">');
    for (var i = 0; i < n; i++) {
      var label = Core.rouletteLabel(i, n, cx, cy, r);
      out.push('<path class="roulette-slice' + (state.rouletteWinner === i ? " is-winner" : "") +
        '" d="' + Core.rouletteSlicePath(i, n, cx, cy, r) + '" fill="' + colors[i % colors.length] + '"/>');
      out.push('<text class="roulette-name" x="' + label.x + '" y="' + label.y + '" dy="3"' +
        ' transform="rotate(' + label.angle + " " + label.x + " " + label.y + ')">' +
        esc(Core.shortenText(people[i] || "", maxChars)) + "</text>");
    }
    out.push("</g>");
    out.push('<circle class="roulette-hub" cx="' + cx + '" cy="' + cy + '" r="13"/>');
    return out.join("");
  }

  function renderRoulette() {
    var slot = $("roulette-slot");
    if (!slot) return;
    if (!state.rouletteOpen) {
      html(slot, "");
      show(slot, false);
      return;
    }
    var info = rouletteKindInfo();
    var people = roulettePeopleNow();
    var winnerName = state.rouletteWinner == null ? "" : (people[state.rouletteWinner] || "");

    var kindChips = Core.rouletteKindList().map(function (k) {
      var on = k.key === state.rouletteKind;
      return '<button type="button" class="roulette-kind' + (on ? " is-active" : "") + '"' +
        ' data-act="roulette-kind" data-kind="' + esc(k.key) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        '<span>' + esc(k.label) + "</span></button>";
    }).join("");

    var sizeChips = Core.rouletteSizeOptions().map(function (size) {
      var on = size === state.rouletteSize;
      return '<button type="button" class="ladder-size' + (on ? " is-active" : "") + '"' +
        ' data-act="roulette-size" data-size="' + size + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        size + "명</button>";
    }).join("");

    var rows = people.map(function (name, i) {
      return '<li class="ladder-field">' +
        '<span class="ladder-field__num" aria-hidden="true">' + (i + 1) + "</span>" +
        '<input type="text" class="ladder-input" data-act="roulette-person" data-index="' + i + '"' +
          ' value="' + esc(name) + '" maxlength="10" aria-label="' + esc((i + 1) + "번 참여자 이름") + '">' +
        "</li>";
    }).join("");

    var winnerBlock;
    if (state.rouletteSpinning) {
      winnerBlock = '<p class="roulette-winner__waiting">원판이 도는 중…</p>';
    } else if (winnerName) {
      winnerBlock = '<div class="roulette-winner" role="status">' +
        '<p class="roulette-winner__kicker">' + info.emoji + " " + esc(info.label) + "</p>" +
        '<p class="roulette-winner__name">🎉 ' + esc(winnerName) + "</p>" +
        '<p class="roulette-winner__sub">' + esc(Core.rouletteResultLine(info, winnerName)) + "</p></div>";
    } else {
      winnerBlock = '<p class="roulette-winner__waiting">돌리기를 누르면 한 명이 걸립니다</p>';
    }

    html(slot,
      '<section class="roulette-card" aria-label="' + esc(info.label + " 복불복 룰렛") + '">' +
        '<div class="ladder-card__head">' +
          '<p class="roulette-card__kicker">밥값·커피 내기 복불복</p>' +
          '<button type="button" class="linkbtn" data-act="roulette-close">닫기</button>' +
        "</div>" +
        '<div class="roulette-kinds" role="group" aria-label="내기 종류">' + kindChips + "</div>" +
        '<div class="ladder-sizes" role="group" aria-label="참여자 수">' + sizeChips + "</div>" +
        '<div class="roulette-stage">' +
          '<svg class="roulette-svg" viewBox="0 0 200 216" role="img" aria-label="' +
            esc(people.join(", ") + " 중 한 명을 뽑는 원판") + '">' +
            '<circle class="roulette-rim" cx="' + Core.ROULETTE_CX + '" cy="' + Core.ROULETTE_CY + '" r="98"/>' +
            rouletteWheelMarkup() +
            '<polygon class="roulette-pointer" points="100,1 92,25 108,25"/>' +
          "</svg>" +
          winnerBlock +
          '<button type="button" class="btn btn--primary btn--sm roulette-spin" data-act="roulette-spin"' +
            (state.rouletteSpinning ? " disabled" : "") + '>' +
            (state.rouletteSpinning ? "도는 중…" : "원판 돌리기") + "</button>" +
        "</div>" +
        '<ul class="ladder-fields roulette-fields">' + rows + "</ul>" +
        (winnerName
          ? '<pre class="ladder-card__preview" aria-label="복사할 문구">' + esc(state.rouletteText) + "</pre>"
          : "") +
        '<div class="ladder-card__actions">' +
          '<button type="button" class="btn btn--primary btn--sm" data-act="roulette-copy">📋 단톡방 결과 복사</button>' +
          '<button type="button" class="btn btn--ghost btn--sm" data-act="roulette-spin">다시 돌리기</button>' +
        "</div>" +
      "</section>");
    show(slot, true);
    if (slot.style && typeof slot.style.setProperty === "function") {
      slot.style.setProperty("--roulette-rotation", state.rouletteRotation + "deg");
    }
  }

  /* ---------- 🧾 밥값·커피 내기 & 정산 도우미 ----------
     총 결제 금액과 인원(2~8명)을 넣고 1인 N빵·몰빵 1명 뽑기·사다리 당첨자·
     랜덤 1등·꼴찌 반반 중 하나를 고르면 정산 금액을 계산하고
     단톡방 정산 안내 문구를 복사합니다. 참여자 이름은 복불복 룰렛
     (state.roulettePeople)과 함께 쓰고, 몰빵은 룰렛 엔진, 사다리 당첨은
     사다리 엔진을 그대로 씁니다. */
  function settleNamesNow() {
    return state.roulettePeople.slice(0, state.settlePeople);
  }

  function settleTextNow() {
    if (!state.settleResult) { state.settleText = ""; return ""; }
    state.settleText = Core.settleText(state.settleResult, SITE_URL);
    return state.settleText;
  }

  function computeSettle() {
    var res = Core.settlePick(state.settleMode, state.settleTotal, settleNamesNow(), Math.random);
    state.settleResult = res;
    settleTextNow();
    return res;
  }

  function refreshSettleResult() {
    if (!state.settleResult) return null;
    state.settleResult = Core.settleUpdate(state.settleResult, state.settleTotal, settleNamesNow());
    settleTextNow();
    return state.settleResult;
  }

  function settleModeChipsMarkup() {
    return Core.settleModeList().map(function (m) {
      var on = m.id === state.settleMode;
      return '<button type="button" class="settle-mode' + (on ? " is-active" : "") + '"' +
        ' data-act="settle-mode" data-mode="' + esc(m.id) + '"' +
        ' aria-pressed="' + (on ? "true" : "false") + '">' +
        '<span aria-hidden="true">' + esc(m.emoji) + "</span> " + esc(m.label) + "</button>";
    }).join("");
  }

  function settlePeopleChipsMarkup() {
    var now = Core.settlePeopleCount(state.settlePeople);
    return Core.settlePeopleOptions().map(function (n) {
      var on = n === now;
      return '<button type="button" class="settle-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="settle-people" data-people="' + n + '"' +
        ' aria-pressed="' + (on ? "true" : "false") + '">' + n + "명</button>";
    }).join("");
  }

  function settleLadderMarkup(res) {
    var plan = res.ladder;
    var geo = Core.ladderGeometry(plan);
    var n = plan.size;
    var maxChars = n >= 6 ? 4 : (n >= 5 ? 5 : 6);
    var out = [];
    var i;
    out.push('<svg class="settle-ladder" viewBox="0 0 ' + geo.width + " " + geo.height + '" role="img" aria-label="' +
      esc("사다리 당첨 " + res.winnerName) + '" preserveAspectRatio="xMidYMid meet">');
    for (i = 0; i < n; i++) {
      out.push('<line class="ladder-rail" x1="' + geo.colX[i] + '" y1="' + geo.railTop +
        '" x2="' + geo.colX[i] + '" y2="' + geo.railBottom + '"/>');
    }
    geo.rungs.forEach(function (rung) {
      out.push('<line class="ladder-rung" x1="' + rung.x1 + '" y1="' + rung.y + '" x2="' + rung.x2 +
        '" y2="' + rung.y + '"/>');
    });
    out.push('<path class="ladder-trace ladder-trace--c0" d="' + Core.ladderTracePath(plan, geo, res.winnerIndex) +
      '" pathLength="1"/>');
    for (i = 0; i < n; i++) {
      var x = geo.colX[i];
      out.push('<g class="ladder-start' + (i === res.winnerIndex ? " is-done" : "") + '">' +
        '<rect x="' + r1(x - geo.boxW / 2) + '" y="' + geo.topBoxY + '" width="' + geo.boxW +
          '" height="' + geo.topBoxH + '" rx="13"/>' +
        '<text class="ladder-start__name" x="' + x + '" y="' + r1(geo.topBoxY + geo.topBoxH / 2 + 4) + '">' +
          esc(Core.shortenText(res.names[i] || "", maxChars)) + "</text></g>");
    }
    for (i = 0; i < n; i++) {
      var cx = geo.colX[i];
      var isPrize = i === res.prizeIndex;
      out.push('<g class="ladder-end' + (isPrize ? " is-hit" : "") + '">' +
        '<rect x="' + r1(cx - geo.boxW / 2) + '" y="' + geo.endBoxY + '" width="' + geo.boxW +
          '" height="' + geo.endBoxH + '" rx="14"/>' +
        '<text class="ladder-end__name" x="' + cx + '" y="' + r1(geo.endBoxY + 20) + '">' +
          (isPrize ? "당첨" : "꽝") + "</text></g>");
    }
    out.push("</svg>");
    return out.join("");
  }

  function settleResultMarkup(res) {
    if (!res) return '<p class="settle-empty">총 결제 금액을 숫자로 넣으면 정산 금액이 바로 계산돼요.</p>';
    var rows = res.amounts.map(function (a) {
      return '<li class="settle-row' + (a.amount > 0 ? " is-payer" : "") + '">' +
        '<span class="settle-row__name">' + esc(a.name) +
          (a.role ? ' <small class="settle-row__role">' + esc(a.role) + "</small>" : "") + "</span>" +
        '<b class="settle-row__amount">' + esc(Core.settleAmountLabel(a.amount)) + "</b></li>";
    }).join("");
    var ladderHtml = (res.mode === "ladder" && res.ladder) ? settleLadderMarkup(res) : "";
    return '<div class="settle-result__head" role="status">' +
        '<p class="settle-result__kicker">' + esc(res.modeEmoji + " " + res.modeLabel) + " · 총 " +
          esc(Core.settleAmountLabel(res.total)) + " · " + res.people + "명</p>" +
        '<p class="settle-result__headline">' + esc(Core.settleHeadline(res)) + "</p>" +
      "</div>" +
      ladderHtml +
      '<ul class="settle-rows">' + rows + "</ul>" +
      '<pre class="settle-preview" aria-label="복사할 정산 안내">' + esc(state.settleText) + "</pre>" +
      '<div class="settle-actions">' +
        '<button type="button" class="btn btn--primary btn--sm" data-act="settle-copy">📋 정산 안내 복사</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="settle-draw">' +
          (res.mode === "split" ? "다시 계산" : "다시 뽑기") + "</button>" +
      "</div>";
  }

  function renderSettleResultBox() {
    var box = $("settle-result-box");
    if (!box) return;
    html(box, settleResultMarkup(state.settleResult));
  }

  function renderSettle() {
    var slot = $("settle-slot");
    if (!slot) return;
    if (!state.settleOpen) {
      html(slot, "");
      show(slot, false);
      return;
    }
    var mode = Core.settleMode(state.settleMode);
    var n = Core.settlePeopleCount(state.settlePeople);
    var names = state.roulettePeople.slice(0, n);
    var rows = names.map(function (name, i) {
      return '<li class="ladder-field">' +
        '<span class="ladder-field__num" aria-hidden="true">' + (i + 1) + "</span>" +
        '<input type="text" class="ladder-input" data-act="settle-person" data-index="' + i + '"' +
          ' value="' + esc(name) + '" maxlength="10" aria-label="' + esc((i + 1) + "번 참여자 이름") + '">' +
        "</li>";
    }).join("");
    html(slot,
      '<section class="settle-card" aria-label="밥값·커피 정산 도우미">' +
        '<div class="settle-card__head">' +
          '<p class="settle-card__kicker">밥값·커피 내기 &amp; 정산 도우미</p>' +
          '<button type="button" class="linkbtn" data-act="settle-close">닫기</button>' +
        "</div>" +
        '<p class="settle-card__lead">총 결제 금액과 인원을 넣고 정산 방식을 고르면 각자 낼 금액과 단톡방 안내 문구를 바로 만들어 드려요.</p>' +
        '<label class="settle-total__label" for="settle-total">총 결제 금액</label>' +
        '<div class="settle-total">' +
          '<input type="text" inputmode="numeric" class="settle-total__input" id="settle-total" data-act="settle-total"' +
            ' value="' + esc(state.settleTotal) + '" maxlength="12" placeholder="예: 48,000" aria-label="총 결제 금액">' +
          '<span class="settle-total__unit">원</span>' +
        "</div>" +
        '<p class="course-group__label">인원</p>' +
        '<div class="settle-chips" role="group" aria-label="인원">' + settlePeopleChipsMarkup() + "</div>" +
        '<p class="course-group__label">정산 방식</p>' +
        '<div class="settle-modes" role="group" aria-label="정산 방식">' + settleModeChipsMarkup() + "</div>" +
        '<p class="settle-card__hint">' + esc(mode.emoji + " " + mode.label + " — " + mode.hint) + "</p>" +
        '<p class="course-group__label">참여자 이름 <small>(복불복 룰렛과 함께 써요)</small></p>' +
        '<ul class="ladder-fields settle-fields">' + rows + "</ul>" +
        '<div class="settle-result" id="settle-result-box">' + settleResultMarkup(state.settleResult) + "</div>" +
      "</section>"
    );
    show(slot, true);
    renderSettleResultBox();
  }

  function openSettle() {
    state.settleOpen = true;
    if (!state.settleResult) computeSettle();
    renderSettle();
    if ($("settle-slot") && $("settle-slot").scrollIntoView) {
      try { scrollToEl($("settle-slot"), "nearest"); } catch (e) { /* 무시 */ }
    }
  }

  function clearSettle() {
    if (!state.settleOpen) return;
    state.settleOpen = false;
    renderSettle();
  }

  function drawSettle() {
    state.settleOpen = true;
    var res = computeSettle();
    if (!res) {
      renderSettle();
      toast("총 결제 금액을 숫자로 먼저 넣어 주세요");
      return null;
    }
    renderSettle();
    toast(Core.settleHeadline(res));
    return res;
  }

  function setSettleTotal(value) {
    state.settleTotal = String(value == null ? "" : value).slice(0, 12);
    if (!state.settleOpen) return;
    if (Core.settleParseAmount(state.settleTotal)) {
      /* 금액을 지우다가 다시 입력해 결과가 비워졌으면 새로 계산합니다. */
      if (state.settleResult) refreshSettleResult();
      else computeSettle();
    } else {
      state.settleResult = null;
      state.settleText = "";
    }
    renderSettleResultBox();
  }

  function setSettlePeople(people) {
    var n = Core.settlePeopleCount(people);
    if (Core.settlePeopleOptions().indexOf(n) === -1 || n === state.settlePeople) return;
    state.settlePeople = n;
    if (!state.settleOpen) return;
    var res = computeSettle();
    renderSettle();
    if (res) toast(n + "명 기준으로 정산했어요 · " + Core.settleHeadline(res));
  }

  function setSettleMode(modeId) {
    var info = Core.settleMode(modeId);
    if (info.id === state.settleMode && state.settleResult) return;
    state.settleMode = info.id;
    if (!state.settleOpen) return;
    var res = computeSettle();
    if (res) {
      renderSettle();
      toast(info.emoji + " " + info.label + " · " + Core.settleHeadline(res));
    } else {
      renderSettle();
    }
  }

  function setSettlePerson(index, value) {
    var i = parseInt(index, 10);
    if (isNaN(i) || i < 0 || i >= state.roulettePeople.length) return;
    var v = String(value == null ? "" : value).replace(/\s+/g, " ").trim().slice(0, 10);
    state.roulettePeople[i] = v || (i === 0 ? "나" : "동료" + i);
    rouletteTextNow();
    if (state.rouletteOpen) renderRoulette();
    if (state.settleOpen) {
      refreshSettleResult();
      renderSettleResultBox();
    }
  }

  function copySettle() {
    if (!state.settleResult) {
      toast("총 결제 금액을 숫자로 먼저 넣어 주세요");
      return;
    }
    var text = settleTextNow();
    copyToClipboard(text,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  /* ---------- 집밥 장보기 체크리스트 (shopping 모드) ----------
     메뉴 뽑기 결과·주간 식단표에서 담은 메뉴와 직접 추가한 재료를 합쳐
     핵심 재료 체크리스트를 만듭니다. 보유 체크·담은 메뉴는 localStorage에 저장. */
  function loadShopping() {
    var raw = lsGet(LS_SHOPPING);
    if (!raw) return;
    try {
      var saved = JSON.parse(raw);
      if (!saved || typeof saved !== "object") return;
      state.shopMenus = Core.shoppingNormalizeMenus(saved.menus);
      state.shopCustom = Core.shoppingCleanCustom(saved.custom);
      var owned = [];
      (Array.isArray(saved.owned) ? saved.owned : []).forEach(function (id) {
        var s = String(id == null ? "" : id);
        if (s && owned.indexOf(s) === -1 && owned.length < 200) owned.push(s);
      });
      state.shopOwned = owned;
    } catch (e) { /* 저장값이 깨졌으면 빈 목록으로 */ }
  }

  function saveShopping() {
    lsSet(LS_SHOPPING, JSON.stringify({
      menus: state.shopMenus.map(function (m) {
        return { id: m.id, name: m.name, emoji: m.emoji, category: m.category };
      }),
      custom: state.shopCustom,
      owned: state.shopOwned
    }));
  }

  function shopEntriesNow() {
    return Core.shoppingList(state.shopMenus, state.shopCustom);
  }

  function shopMenuChipMarkup(m) {
    return '<span class="shop-menu-chip">' +
      '<span class="shop-menu-chip__name">' + esc((m.emoji ? m.emoji + " " : "") + m.name) + "</span>" +
      '<button type="button" class="shop-menu-chip__remove" data-act="shop-remove-menu" data-id="' + esc(m.id) + '"' +
        ' aria-label="' + esc(m.name + " 장보기에서 빼기") + '">×</button>' +
    "</span>";
  }

  function shopMenuOptionsMarkup() {
    var out = [];
    DATA.categories.forEach(function (cat) {
      out.push('<optgroup label="' + esc(cat.label) + '">');
      (cat.items || []).forEach(function (it) {
        out.push('<option value="' + esc(cat.id + ":" + it.id) + '">' + esc(it.name) + "</option>");
      });
      out.push("</optgroup>");
    });
    return out.join("");
  }

  function shopListMarkup(entries) {
    var out = [], lastGroup = null;
    entries.forEach(function (e) {
      if (e.group !== lastGroup) {
        lastGroup = e.group;
        out.push('<li class="shop-group" role="presentation"><span class="shop-group__label">' + esc(e.groupLabel) + "</span></li>");
      }
      var owned = state.shopOwned.indexOf(e.id) > -1;
      out.push('<li class="shop-item' + (owned ? " is-owned" : "") + '" data-id="' + esc(e.id) + '">' +
        '<div class="shop-item__main">' +
          '<label class="shop-item__check">' +
            '<input type="checkbox" class="shop-item__box" data-act="shop-check" data-id="' + esc(e.id) + '"' + (owned ? " checked" : "") + '>' +
            '<span class="shop-item__label">' + esc(e.label) + "</span>" +
          "</label>" +
          (e.menus.length
            ? '<span class="shop-item__menus">' + (e.count > 1 ? '<b class="shop-item__count">' + e.count + "개 메뉴</b> " : "") + esc(e.menus.join(" · ")) + "</span>"
            : '<span class="shop-item__menus">직접 추가한 재료</span>') +
        "</div>" +
        '<div class="shop-item__side">' +
          '<a class="shop-item__coupang" data-coupang="1" href="' + esc(Core.shoppingCoupangUrl(e.label)) + '" target="_blank" rel="noopener sponsored nofollow">쿠팡 검색</a>' +
          (e.custom
            ? '<button type="button" class="shop-item__remove" data-act="shop-remove-custom" data-label="' + esc(e.label) + '" aria-label="' + esc(e.label + " 삭제") + '">×</button>'
            : "") +
        "</div>" +
      "</li>");
    });
    return out.join("");
  }

  function renderShopping() {
    var entries = shopEntriesNow();
    if ($("shop-menus")) {
      if (state.shopMenus.length) html($("shop-menus"), state.shopMenus.map(shopMenuChipMarkup).join(""));
      else html($("shop-menus"), '<p class="shop-menus__empty">아직 담은 메뉴가 없어요.</p>');
    }
    var sel = $("shop-menu-pick");
    if (sel) {
      var keep = sel.value;
      html(sel, shopMenuOptionsMarkup());
      if (keep) sel.value = keep;
    }
    var ownedN = 0;
    entries.forEach(function (e) { if (state.shopOwned.indexOf(e.id) > -1) ownedN++; });
    if ($("shop-list")) html($("shop-list"), entries.length ? shopListMarkup(entries) : "");
    show($("shop-empty"), !entries.length);
    txt($("shop-count"), "담은 메뉴 " + state.shopMenus.length + "개 · 재료 " + entries.length + "가지" + (ownedN ? " · 보유 " + ownedN + "가지" : ""));
    var text = entries.length ? Core.shoppingText(entries, state.shopOwned, SITE_URL) : "";
    var prev = $("shop-preview");
    if (prev) {
      html(prev, text ? esc(text) : "");
      show(prev, !!text);
    }
    show($("shop-add-result"), !!(state.lastResult && state.lastResultCategory));
    show($("shop-add-weekly"), !!(state.weeklyPlan && state.weeklyPlan.count));
    show($("shop-add-weekplan"), !!(state.wpPlan && state.wpPlan.count));
    var copyBtn = $("shop-copy-btn");
    if (copyBtn) copyBtn.disabled = !entries.length;
    var resetBtn = $("shop-reset-owned");
    if (resetBtn) resetBtn.disabled = !ownedN;
    renderBackupBanner("shopping");
  }

  function shopMenuAdd(item, categoryId) {
    if (!item || !item.id) return false;
    for (var i = 0; i < state.shopMenus.length; i++) {
      if (state.shopMenus[i].id === item.id) return false;
    }
    var catId = categoryId;
    if (!catId) {
      var found = Core.findItemAnywhere(item.id);
      catId = found ? found.category.id : "";
    }
    state.shopMenus.push({ id: item.id, name: item.name || item.id, emoji: item.emoji || "", category: catId || "" });
    return true;
  }

  function addShopMenu(item, categoryId) {
    var added = shopMenuAdd(item, categoryId);
    if (added) { saveShopping(); renderShopping(); }
    return added;
  }

  function addShopResult() {
    if (!state.lastResult) { toast("먼저 메뉴를 뽑아 주세요"); return false; }
    var added = shopMenuAdd(state.lastResult, state.lastResultCategory);
    saveShopping();
    renderShopping();
    if (added) toast(state.lastResult.name + " · 장보기 목록에 담았어요");
    else toast("이미 장보기 목록에 있는 메뉴예요");
    return added;
  }

  function addShopWeekly() {
    if (!state.weeklyPlan || !state.weeklyPlan.count) { toast("먼저 주간 식단을 짜 주세요"); return 0; }
    var n = 0;
    state.weeklyPlan.days.forEach(function (d) {
      if (!d.item) return;
      var found = Core.findItemAnywhere(d.item.id);
      if (shopMenuAdd(d.item, found ? found.category.id : "")) n++;
    });
    saveShopping();
    if (state.appMode !== "shopping") setAppMode("shopping"); else renderShopping();
    toast(n ? "주간 식단 메뉴 " + n + "개를 장보기 목록에 담았어요" : "이미 장보기 목록에 있는 메뉴예요");
    return n;
  }

  function addShopFromSelect() {
    var sel = $("shop-menu-pick");
    var val = sel ? String(sel.value || "") : "";
    var idx = val.indexOf(":");
    if (idx < 1) { toast("담을 메뉴를 골라 주세요"); return false; }
    var catId = val.slice(0, idx), itemId = val.slice(idx + 1);
    var item = Core.itemById(catId, itemId);
    if (!item) { toast("메뉴를 찾을 수 없어요"); return false; }
    var added = shopMenuAdd(item, catId);
    saveShopping();
    renderShopping();
    toast(added ? item.name + " · 장보기 목록에 담았어요" : "이미 장보기 목록에 있는 메뉴예요");
    return added;
  }

  function removeShopMenu(id) {
    if (!id) return;
    var before = state.shopMenus.length;
    state.shopMenus = state.shopMenus.filter(function (m) { return m.id !== id; });
    if (state.shopMenus.length === before) return;
    saveShopping();
    renderShopping();
    toast("메뉴를 장보기 목록에서 뺐어요");
  }

  function setShopOwned(id, on) {
    if (!id) return;
    var idx = state.shopOwned.indexOf(id);
    if (on && idx === -1) state.shopOwned.push(id);
    else if (!on && idx > -1) state.shopOwned.splice(idx, 1);
    else return;
    saveShopping();
    renderShopping();
  }

  function resetShopOwned() {
    if (!state.shopOwned.length) return;
    state.shopOwned = [];
    saveShopping();
    renderShopping();
    toast("보유 체크를 모두 풀었어요");
  }

  function addShopCustom() {
    var input = $("shop-custom-input");
    var label = Core.shoppingNormalizeCustom(input ? input.value : "");
    if (!label) { toast("추가할 재료 이름을 적어 주세요"); return false; }
    var exists = state.shopCustom.indexOf(label) > -1;
    if (!exists) {
      var entries = shopEntriesNow();
      for (var i = 0; i < entries.length; i++) if (entries[i].label === label) exists = true;
    }
    if (exists) { toast("이미 장보기 목록에 있는 재료예요"); return false; }
    state.shopCustom.push(label);
    saveShopping();
    if (input) input.value = "";
    renderShopping();
    toast(label + " · 장보기 목록에 추가했어요");
    return true;
  }

  function removeShopCustom(label) {
    var target = String(label == null ? "" : label);
    var before = state.shopCustom.length;
    state.shopCustom = state.shopCustom.filter(function (c) { return c !== target; });
    var ownedId = "custom:" + target;
    state.shopOwned = state.shopOwned.filter(function (id) { return id !== ownedId; });
    if (state.shopCustom.length === before) return;
    saveShopping();
    renderShopping();
    toast(target + " · 직접 추가한 재료를 뺐어요");
  }

  function clearShop() {
    if (!state.shopMenus.length && !state.shopCustom.length && !state.shopOwned.length) return;
    state.shopMenus = [];
    state.shopCustom = [];
    state.shopOwned = [];
    saveShopping();
    renderShopping();
    toast("장보기 목록을 비웠어요");
  }

  function copyShop() {
    var entries = shopEntriesNow();
    if (!entries.length) { toast("먼저 장볼 메뉴나 재료를 담아 주세요"); return; }
    var text = Core.shoppingText(entries, state.shopOwned, SITE_URL);
    copyToClipboard(text,
      "복사했어요. 카톡·메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 목록을 길게 눌러 복사해 주세요");
  }

  /* ---------- 월 식비 절약 시뮬레이터 (saving 모드) ---------- */
  function loadSavings() {
    var raw = lsGet(LS_SAVINGS);
    if (!raw) return;
    try {
      var saved = JSON.parse(raw);
      if (saved && typeof saved === "object") state.sav = Core.savingsNormalize(saved);
    } catch (e) { /* 기본값 유지 */ }
  }

  function saveSavings() {
    lsSet(LS_SAVINGS, JSON.stringify(state.sav));
  }

  function savingsNow() {
    return Core.savingsCalc(state.sav);
  }

  function savMetricMarkup(label, value, unit, hint, cls) {
    return '<div class="sav-metric' + (cls ? " " + cls : "") + '">' +
      '<span class="sav-metric__label">' + esc(label) + "</span>" +
      '<p class="sav-metric__value">' + esc(Core.comma(value)) + "<small>" + esc(unit) + "</small></p>" +
      '<span class="sav-metric__hint">' + esc(hint) + "</span>" +
    "</div>";
  }

  function savSummaryMarkup(calc) {
    var o = calc.input;
    var deliveryHint = o.deliverySwap
      ? "주 " + o.deliverySwap + "회 × " + Core.comma(calc.deliveryPerSwap) + "원"
      : "배달·외식 바꿀 횟수 0회";
    var coffeeHint = o.coffeeCut
      ? "주 " + o.coffeeCut + "회 × " + Core.comma(o.coffeeCost) + "원"
      : "커피·간식 줄일 횟수 0회";
    var breakdown = '<ul class="sav-breakdown">' +
      '<li class="sav-break-row"><span>배달·외식 → 집밥</span><b>월 ' + esc(Core.comma(calc.deliveryMonthly)) + "원</b><small>" + esc(deliveryHint) + "</small></li>" +
      '<li class="sav-break-row"><span>커피·간식 줄이기</span><b>월 ' + esc(Core.comma(calc.coffeeMonthly)) + "원</b><small>" + esc(coffeeHint) + "</small></li>" +
      '<li class="sav-break-row sav-break-row--now"><span>지금 월 식비 약 ' + esc(Core.comma(calc.currentMonthly)) + "원</span><b>바꾸면 월 약 " + esc(Core.comma(calc.afterMonthly)) + "원</b><small>" + (calc.savedRatio ? "약 " + Math.round(calc.savedRatio * 100) + "% 절약" : "바꿀 횟수를 올려 보세요") + "</small></li>" +
      "</ul>";
    return '<div class="sav-metrics">' +
      savMetricMarkup("월 절약액", calc.monthlySaved, "원", "1개월 ≈ 4.35주 기준", "sav-metric--main") +
      savMetricMarkup("연 절약액", calc.yearlySaved, "원", "52주 기준", "") +
      savMetricMarkup("1주 절약액", calc.weeklySaved, "원", "바꾼 횟수 반영", "") +
      "</div>" + breakdown +
      (o.deliverySwap && calc.deliveryPerSwap === 0
        ? '<p class="sav-warn">배달·외식 1회 비용이 집밥 1끼 재료비보다 낮아요. 비용을 조정해 보세요.</p>'
        : "");
  }

  function savItemsMarkup(calc) {
    if (!calc.monthlySaved) {
      return '<p class="sav-empty">바꿀 횟수를 1회 이상 올리면 이 돈으로 살 수 있는 것과 다음 목표를 보여 드려요.</p>';
    }
    var affordable = Core.savingsAffordable(calc.yearlySaved);
    var next = Core.savingsNextItem(calc.yearlySaved);
    var out = ['<p class="sav-items__title">연 ' + esc(Core.comma(calc.yearlySaved)) + "원이 모이면 살 수 있어요</p>"];
    if (affordable.length) {
      out.push('<ul class="sav-item-list">' + affordable.slice(0, 4).map(function (it) {
        return '<li class="sav-item"><span class="sav-item__name">' + esc(it.emoji + " " + it.label) + "</span>" +
          '<b class="sav-item__count">' + esc(Core.comma(it.count)) + "개·번</b>" +
          '<span class="sav-item__price">' + esc(Core.comma(it.price)) + "원</span></li>";
      }).join("") + "</ul>");
    } else {
      out.push('<p class="sav-empty">연 절약액이 아직 첫 목표(치킨 한 마리 ' + esc(Core.comma(Core.SAVINGS_ITEMS[0].price)) + "원)보다 적어요. 바꿀 횟수를 조금 더 올려 보세요.</p>");
    }
    if (next) {
      var pct = Math.round(next.progress * 100);
      out.push('<div class="sav-next">' +
        '<p class="sav-next__text"><b>다음 목표 ' + esc(next.emoji + " " + next.label) + "</b><span>" + esc(Core.comma(next.remain)) + "원 남았어요 (" + pct + "%)</span></p>" +
        '<div class="sav-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-label="다음 목표까지 ' + pct + '%"><span class="sav-bar__fill" style="width:' + pct + '%"></span></div>' +
      "</div>");
    }
    return out.join("");
  }

  function renderSavings() {
    var inPairs = [
      ["save-delivery-freq", state.sav.deliveryFreq],
      ["save-delivery-cost", state.sav.deliveryCost],
      ["save-delivery-swap", state.sav.deliverySwap],
      ["save-home-cost", state.sav.homeMealCost],
      ["save-coffee-freq", state.sav.coffeeFreq],
      ["save-coffee-cost", state.sav.coffeeCost],
      ["save-coffee-cut", state.sav.coffeeCut]
    ];
    inPairs.forEach(function (p) {
      var el = $(p[0]);
      if (!el) return;
      var focused = typeof document !== "undefined" && document.activeElement === el;
      if (!focused && String(el.value) !== String(p[1])) el.value = p[1];
    });
    var swapEl = $("save-delivery-swap");
    if (swapEl) swapEl.setAttribute("max", String(state.sav.deliveryFreq));
    var cutEl = $("save-coffee-cut");
    if (cutEl) cutEl.setAttribute("max", String(state.sav.coffeeFreq));
    txt($("save-delivery-freq-out"), "주 " + state.sav.deliveryFreq + "회");
    txt($("save-delivery-swap-out"), "주 " + state.sav.deliverySwap + "회");
    txt($("save-coffee-freq-out"), "주 " + state.sav.coffeeFreq + "회");
    txt($("save-coffee-cut-out"), "주 " + state.sav.coffeeCut + "회");
    [
      ["save-delivery-freq", state.sav.deliveryFreq, 14],
      ["save-delivery-swap", state.sav.deliverySwap, state.sav.deliveryFreq],
      ["save-coffee-freq", state.sav.coffeeFreq, 21],
      ["save-coffee-cut", state.sav.coffeeCut, state.sav.coffeeFreq]
    ].forEach(function (s) {
      var el = $(s[0]);
      if (!el || !el.style || typeof el.style.setProperty !== "function") return;
      var pct = s[2] > 0 ? Math.round((s[1] / s[2]) * 100) : 0;
      el.style.setProperty("--pct", pct + "%");
    });
    var calc = savingsNow();
    if ($("sav-summary")) html($("sav-summary"), savSummaryMarkup(calc));
    if ($("sav-items")) html($("sav-items"), savItemsMarkup(calc));
    var savText = Core.savingText(calc, SITE_URL);
    var savPrev = $("sav-preview");
    if (savPrev) { html(savPrev, savText ? esc(savText) : ""); show(savPrev, !!savText); }
    return calc;
  }

  function copySavings() {
    var text = Core.savingText(savingsNow(), SITE_URL);
    if (!text) { toast("먼저 절약 조건을 입력해 주세요"); return; }
    copyToClipboard(text,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  function setSavField(field, raw) {
    if (!Core.SAVINGS_LIMITS || !Core.SAVINGS_LIMITS[field]) return;
    var digits = String(raw == null ? "" : raw).replace(/[^0-9]/g, "");
    if (digits === "" && field.indexOf("Cost") > -1) return; /* 금액 칸을 지우는 동안에는 이전 값 유지 */
    state.sav = Core.savingsClampField(field, digits, state.sav);
    saveSavings();
    renderSavings();
  }

  function goFromSavings(mode) {
    if (mode !== "weekly" && mode !== "value") return;
    setAppMode(mode);
    revealAppSwitch();
    toast(mode === "weekly" ? "주간 식단표 짜기로 이동했어요" : "1인분 가성비 조합으로 이동했어요");
  }

  /* ---------- 내 식사 달력 & 단골 메뉴 통계 (meals 모드) ----------
     ‘오늘 먹음’과 직접 기록을 menuPicker.meals.v1 에 모아 월간 달력·
     최근 7일/30일 TOP 5·음식 종류 비율·평균 칼로리/예상 식비로 보여 줍니다. */
  function loadMeals() {
    var raw = lsGet(LS_MEALS);
    if (raw != null) {
      try { state.meals = Core.mealNormalize(JSON.parse(raw)); } catch (e) { state.meals = []; }
      return;
    }
    /* 이 기능 이전에 ‘오늘 먹음’으로 남긴 기록(source: eaten)이 있으면 달력으로 옮겨 옵니다. */
    var migrated = (state.history || []).filter(function (h) { return h && h.source === "eaten"; })
      .map(function (h) {
        var at = new Date(h.at);
        return { id: h.id, category: h.category, date: isNaN(at.getTime()) ? "" : Core.mealDateKey(at), at: h.at };
      });
    state.meals = Core.mealNormalize(migrated);
    if (state.meals.length) saveMeals();
  }

  function saveMeals() {
    lsSet(LS_MEALS, JSON.stringify(state.meals));
  }

  function mealMonthInit() {
    var now = new Date();
    if (!state.mealMonth) state.mealMonth = { year: now.getFullYear(), month: now.getMonth() + 1 };
    if (!state.mealSelDate) state.mealSelDate = Core.mealDateKey(now);
    if (!state.mealAddDate) state.mealAddDate = state.mealSelDate;
  }

  var MEAL_WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

  function mealDateLabel(dateKey) {
    var parts = String(dateKey || "").split("-");
    if (parts.length !== 3) return dateKey || "";
    var y = parseInt(parts[0], 10), m = parseInt(parts[1], 10), d = parseInt(parts[2], 10);
    var date = new Date(y, m - 1, d);
    var wd = isNaN(date.getTime()) ? "" : " (" + MEAL_WEEKDAYS[date.getDay()] + ")";
    return m + "월 " + d + "일" + wd;
  }

  function mealMenuOptionsMarkup() {
    return '<option value="">메뉴 고르기</option>' + Core.categories().map(function (cat) {
      var opts = (cat.items || []).map(function (it) {
        return '<option value="' + esc(cat.id + "." + it.id) + '">' + esc(it.name + " (" + it.group + ")") + "</option>";
      }).join("");
      return '<optgroup label="' + esc(cat.label + " " + (cat.items || []).length + "종") + '">' + opts + "</optgroup>";
    }).join("");
  }

  function mealMetricMarkup(label, value, hint) {
    return '<div class="meal-metric"><span class="meal-metric__label">' + esc(label) + "</span>" +
      '<b class="meal-metric__value">' + esc(value) + "</b>" +
      '<small class="meal-metric__hint">' + esc(hint) + "</small></div>";
  }

  function mealTopMarkup(rows, emptyText) {
    if (!rows.length) return '<li class="meal-rank meal-rank--empty">' + esc(emptyText) + "</li>";
    return rows.map(function (r, i) {
      return '<li class="meal-rank"><span class="meal-rank__no" aria-hidden="true">' + (i + 1) + "</span>" +
        '<span class="meal-rank__emoji" aria-hidden="true">' + esc(r.emoji || "🍽️") + "</span>" +
        '<span class="meal-rank__name">' + esc(r.name) + "</span>" +
        '<span class="meal-rank__count">' + r.count + "회</span></li>";
    }).join("");
  }

  function renderMeals() {
    if (!$("meals-pane")) return;
    mealMonthInit();
    var now = new Date();
    var todayKey = Core.mealDateKey(now);
    var y = state.mealMonth.year, m = state.mealMonth.month;
    var prefix = y + "-" + (m < 10 ? "0" : "") + m;
    var monthCount = 0;
    state.meals.forEach(function (e) { if (e.date.slice(0, 7) === prefix) monthCount += 1; });
    txt($("meal-month-label"), y + "년 " + m + "월");
    txt($("meal-count"), "이 달 " + monthCount + "끼 · 전체 " + state.meals.length + "끼 기록");

    var cells = Core.mealMonthGrid(state.meals, y, m);
    html($("meal-grid"), cells.map(function (cell) {
      if (!cell) return '<span class="meal-cell meal-cell--blank" aria-hidden="true"></span>';
      var cls = "meal-cell";
      if (cell.date === todayKey) cls += " is-today";
      if (cell.date === state.mealSelDate) cls += " is-selected";
      if (cell.entries.length) cls += " has-meals";
      var shown = cell.entries.slice(0, 3);
      var badges = shown.map(function (e) {
        return '<span class="meal-badge"><span class="meal-badge__emoji" aria-hidden="true">' + esc(e.emoji || "🍽️") +
          '</span><span class="meal-badge__name">' + esc(e.name) + "</span></span>";
      }).join("");
      if (cell.entries.length > shown.length) {
        badges += '<span class="meal-more">+' + (cell.entries.length - shown.length) + "</span>";
      }
      var label = mealDateLabel(cell.date) + (cell.entries.length
        ? " · " + cell.entries.map(function (e) { return e.name; }).join(", ")
        : " · 기록 없음");
      return '<button type="button" class="' + cls + '" data-act="meal-day" data-date="' + esc(cell.date) + '"' +
        ' aria-pressed="' + (cell.date === state.mealSelDate ? "true" : "false") + '"' +
        ' aria-label="' + esc(label) + '">' +
        '<span class="meal-cell__day">' + cell.day + "</span>" +
        '<span class="meal-cell__badges">' + badges + "</span></button>";
    }).join(""));

    var sel = state.mealSelDate;
    var dayEntries = Core.mealEntriesOnDate(state.meals, sel);
    html($("meal-daybox"),
      '<div class="meal-daybox__head">' +
        '<p class="meal-daybox__title">' + esc(mealDateLabel(sel)) + " 기록 <span>" + dayEntries.length + "끼</span></p>" +
        (sel !== todayKey ? '<button type="button" class="linkbtn" data-act="meal-today">오늘로</button>' : "") +
      "</div>" +
      (dayEntries.length
        ? '<ul class="meal-daylist">' + dayEntries.map(function (e) {
            var item = Core.itemById(e.category, e.id);
            return '<li class="meal-dayitem"><span class="meal-dayitem__emoji" aria-hidden="true">' + esc(e.emoji || "🍽️") + "</span>" +
              '<span class="meal-dayitem__text"><b>' + esc(e.name) + "</b>" +
                "<small>" + esc(item ? Core.metaLine(item) : "") + "</small></span>" +
              '<button type="button" class="meal-dayitem__remove" data-act="meal-remove" data-key="' + esc(Core.mealKey(e)) + '"' +
                ' aria-label="' + esc(e.name + " 기록 삭제") + '">×</button></li>';
          }).join("") + "</ul>"
        : '<p class="meal-dayempty">이 날은 기록이 없어요. 아래에서 메뉴를 골라 추가하거나, 메뉴 뽑기에서 ‘🍚 오늘 먹음’을 눌러 보세요.</p>'));

    var dateInput = $("meal-add-date");
    if (dateInput) dateInput.value = state.mealAddDate;
    var selEl = $("meal-add-select");
    if (selEl && !selEl._filled) {
      html(selEl, mealMenuOptionsMarkup());
      selEl._filled = true;
    }

    html($("meal-top-7"), mealTopMarkup(Core.mealTop(state.meals, now, 7, 5), "최근 7일 기록이 없어요."));
    html($("meal-top-30"), mealTopMarkup(Core.mealTop(state.meals, now, 30, 5), "최근 30일 기록이 없어요."));

    var kinds = Core.mealKindCounts(state.meals);
    var kindTotal = kinds.reduce(function (s, k) { return s + k.count; }, 0);
    if (!kindTotal) {
      html($("meal-kinds"), '<p class="meal-empty">기록이 쌓이면 한식·중식·일식·양식·분식·야식 비율이 막대로 보여요.</p>');
    } else {
      html($("meal-kinds"), kinds.map(function (k) {
        return '<div class="meal-kind' + (k.count ? "" : " is-zero") + '">' +
          '<span class="meal-kind__label">' + esc(k.emoji + " " + k.label) + "</span>" +
          '<span class="meal-kind__bar"><i style="width:' + k.pct + '%"></i></span>' +
          '<span class="meal-kind__val">' + k.count + "끼 · " + k.pct + "%</span></div>";
      }).join(""));
    }

    var st = Core.mealStats(state.meals, now);
    html($("meal-stats"),
      mealMetricMarkup("최근 30일 기록", st.total30 + "끼", st.days30 + "일 기록") +
      mealMetricMarkup("1끼 평균 칼로리", Core.comma(st.avgKcal) + "kcal", "최근 30일 · 음료 포함") +
      mealMetricMarkup("1끼 평균 예상 식비", Core.comma(st.avgCost) + "원", "최근 30일 · 가격 중간값") +
      mealMetricMarkup("이번 달 예상 식비", Core.comma(st.monthCost) + "원", st.monthCount + "끼 기록 기준"));
    var mealText = Core.mealsText(state.meals, now, SITE_URL);
    var mealPrev = $("meal-preview");
    if (mealPrev) { html(mealPrev, mealText ? esc(mealText) : ""); show(mealPrev, !!mealText); }
    var mealCopyBtn = $("meal-copy");
    if (mealCopyBtn) mealCopyBtn.disabled = !mealText;
    renderBackupBanner("meals");
  }

  function copyMeals() {
    var text = Core.mealsText(state.meals, new Date(), SITE_URL);
    if (!text) {
      toast("복사할 식사 기록이 없어요. ‘🍚 오늘 먹음’이나 직접 기록으로 먼저 남겨 주세요");
      return;
    }
    copyToClipboard(text,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  /* ---------- 기록 백업 · 기기 옮기기 · 공유 링크 (내 식사 기록 · 장보기 체크리스트) ----------
     식사 기록과 장보기 목록을 JSON 파일로 내보내고/불러오며, ?app=meals&backup=… 공유 링크로
     다른 기기나 카톡에 옮깁니다. 불러오기는 기존 기록에 합치고, 공유 링크는 ‘불러오기’를 누를 때만 반영합니다. */
  function backupStampNow() {
    var d = new Date();
    return d.getFullYear() + (d.getMonth() < 9 ? "0" : "") + (d.getMonth() + 1) + (d.getDate() < 10 ? "0" : "") + d.getDate();
  }

  function downloadTextFile(filename, text, mime) {
    try {
      var url = window.URL || window.webkitURL;
      if (typeof Blob === "function" && url && typeof url.createObjectURL === "function") {
        var blob = new Blob([text], { type: mime || "application/json" });
        var href = url.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = href;
        a.download = filename;
        a.rel = "noopener";
        if (document.body && document.body.appendChild) document.body.appendChild(a);
        if (typeof a.click === "function") a.click();
        if (document.body && document.body.removeChild) document.body.removeChild(a);
        if (typeof window.setTimeout === "function") {
          window.setTimeout(function () { try { url.revokeObjectURL(href); } catch (e) { /* 무시 */ } }, 1500);
        }
        return true;
      }
    } catch (e) { /* 아래 복사 대체 경로 */ }
    return false;
  }

  function backupEmpty(kind) {
    if (kind === "meals") return !state.meals.length;
    return !state.shopMenus.length && !state.shopCustom.length && !state.shopOwned.length;
  }

  function backupDataNow(kind) {
    if (kind === "meals") return state.meals;
    return { menus: state.shopMenus, custom: state.shopCustom, owned: state.shopOwned };
  }

  function exportBackupJson(kind) {
    var isMeals = kind === "meals";
    if (backupEmpty(kind)) {
      toast(isMeals ? "내보낼 식사 기록이 없어요. ‘🍚 오늘 먹음’이나 직접 기록으로 먼저 남겨 주세요"
        : "내보낼 장보기 목록이 없어요. 먼저 메뉴나 재료를 담아 주세요");
      return "";
    }
    var json = isMeals ? Core.mealsBackupJson(state.meals, new Date().toISOString())
      : Core.shoppingBackupJson(backupDataNow("shopping"), new Date().toISOString());
    var name = (isMeals ? "foodpick-meals-" : "foodpick-shopping-") + backupStampNow() + ".json";
    if (downloadTextFile(name, json, "application/json")) {
      toast(isMeals ? "식사 기록 " + state.meals.length + "끼를 JSON 파일로 내보냈어요"
        : "장보기 목록 " + (state.shopMenus.length + state.shopCustom.length) + "개를 JSON 파일로 내보냈어요");
    } else {
      copyToClipboard(json, "파일 저장 대신 JSON을 복사했어요. 메모장에 붙여넣어 보관하세요",
        "파일에 저장하지 못했어요. 이 브라우저에서 다시 시도해 주세요");
    }
    return json;
  }

  function shareBackupLink(kind, useShare) {
    var isMeals = kind === "meals";
    if (backupEmpty(kind)) {
      toast(isMeals ? "공유할 식사 기록이 없어요. 먼저 기록을 남겨 주세요" : "공유할 장보기 목록이 없어요. 먼저 메뉴나 재료를 담아 주세요");
      return "";
    }
    var url = Core.backupUrl(kind, backupDataNow(kind), SITE_URL);
    if (!url) {
      toast("기록이 너무 많아 링크 하나에 담기 어려워요. JSON 내보내기를 써 주세요");
      return "";
    }
    var prev = $(isMeals ? "meal-link-preview" : "shop-link-preview");
    if (prev) { html(prev, esc(url)); show(prev, true); }
    if (useShare) {
      var nav = window.navigator;
      if (nav && typeof nav.share === "function") {
        try {
          var p = nav.share({
            title: isMeals ? "오늘수저 내 식사 기록" : "오늘수저 장보기 체크리스트",
            text: isMeals ? "오늘수저 식사 기록을 보냈어요. 링크를 열고 ‘불러오기’를 누르면 내 식사 달력에 합쳐져요."
              : "오늘수저 장보기 체크리스트를 보냈어요. 링크를 열고 ‘불러오기’를 누르면 장보기 목록에 합쳐져요.",
            url: url
          });
          if (p && typeof p.then === "function") p.then(function () {}, function () { /* 취소 */ });
          return url;
        } catch (e) { /* 아래 복사로 대체 */ }
      }
      copyToClipboard(url, "공유 기능이 없는 브라우저라 링크를 복사했어요. 카톡에 붙여넣어 보내세요",
        "자동 복사가 안 됐어요. 아래 링크를 길게 눌러 복사해 주세요");
      return url;
    }
    copyToClipboard(url, "공유 링크를 복사했어요. 받는 사람이 열고 ‘불러오기’를 누르면 기록이 합쳐져요",
      "자동 복사가 안 됐어요. 아래 링크를 길게 눌러 복사해 주세요");
    return url;
  }

  function renderBackupBanner(kind) {
    var isMeals = kind === "meals";
    var box = $(isMeals ? "meal-share-banner" : "shop-share-banner");
    var text = $(isMeals ? "meal-share-text" : "shop-share-text");
    var pending = state.pendingBackup;
    var on = !!(pending && pending.type === kind);
    if (box) show(box, on);
    if (text) txt(text, on ? Core.backupSummary(kind, pending.data) + " — 불러오면 지금 기록에 합쳐져요." : "");
  }

  function clearBackupQuery() {
    try {
      if (window.location && typeof history !== "undefined" && history.replaceState) {
        var q = Core.parseQuery(location.search || "");
        if (q.backup) {
          var params = [];
          Object.keys(q).forEach(function (k) {
            if (k === "backup") return;
            params.push(encodeURIComponent(k) + "=" + encodeURIComponent(q[k]));
          });
          var url = (location.pathname || "/") + (params.length ? "?" + params.join("&") : "") + (location.hash || "");
          history.replaceState(null, "", url);
        }
      }
    } catch (e) { /* 주소 정리 실패는 무시 */ }
  }

  /* ?app=meals&backup=… 링크로 들어오면 자동으로 합치지 않고 ‘불러오기’ 안내만 띄웁니다. */
  function applyBackupQuery(initialApp) {
    var q = Core.parseQuery(window.location ? location.search : "");
    if (!q.backup) return "";
    var parsed = Core.backupDecode(q.backup);
    if (!parsed) return "";
    state.pendingBackup = { type: parsed.type, data: parsed.data };
    if (!initialApp) state.appMode = validAppMode(parsed.type);
    return parsed.type;
  }

  function applyMealsBackup(data) {
    var res = Core.mealsBackupImport(state.meals, data);
    state.meals = res.meals;
    saveMeals();
    renderMeals();
    return res;
  }

  function applyShoppingBackup(data) {
    var res = Core.shoppingBackupImport({ menus: state.shopMenus, custom: state.shopCustom, owned: state.shopOwned }, data);
    state.shopMenus = res.menus;
    state.shopCustom = res.custom;
    state.shopOwned = res.owned;
    saveShopping();
    renderShopping();
    return res;
  }

  function backupImportToast(type, res) {
    if (type === "meals") {
      if (res.added) toast("식사 기록 " + res.added + "끼를 불러왔어요" + (res.skipped ? " · 이미 있던 " + res.skipped + "끼는 건너뜀" : ""));
      else toast("이미 있는 식사 기록이에요 (" + res.skipped + "끼)");
      return;
    }
    var added = res.addedMenus + res.addedCustom;
    var skipped = res.skippedMenus + res.skippedCustom;
    if (added) toast("장보기 메뉴 " + res.addedMenus + "개 · 재료 " + res.addedCustom + "가지를 불러왔어요" + (skipped ? " · 이미 있던 " + skipped + "개는 건너뜀" : ""));
    else toast("이미 장보기 목록에 있는 항목이에요 (" + skipped + "개)");
  }

  /* 파일 선택으로 받은 JSON — 종류(meals/shopping)를 보고 알맞은 탭에 합칩니다. */
  function importBackupText(raw) {
    var parsed = Core.backupParse(raw);
    if (!parsed) {
      toast("불러올 수 없는 내용이에요. 오늘수저에서 내보낸 JSON 파일인지 확인해 주세요");
      return null;
    }
    if (parsed.type === "meals") {
      var res = applyMealsBackup(parsed.data);
      if (state.appMode !== "meals") setAppMode("meals"); else renderMeals();
      backupImportToast("meals", res);
      return res;
    }
    var res2 = applyShoppingBackup(parsed.data);
    if (state.appMode !== "shopping") setAppMode("shopping"); else renderShopping();
    backupImportToast("shopping", res2);
    return res2;
  }

  function confirmBackupImport(kind) {
    var pending = state.pendingBackup;
    if (!pending || (kind && pending.type !== kind)) return null;
    state.pendingBackup = null;
    clearBackupQuery();
    if (pending.type === "meals") {
      var res = applyMealsBackup(pending.data);
      state.appMode = validAppMode("meals");
      renderAppMode();
      renderMeals();
      backupImportToast("meals", res);
      return res;
    }
    var res2 = applyShoppingBackup(pending.data);
    state.appMode = validAppMode("shopping");
    renderAppMode();
    renderShopping();
    backupImportToast("shopping", res2);
    return res2;
  }

  function cancelBackupImport(kind) {
    var pending = state.pendingBackup;
    if (!pending || (kind && pending.type !== kind)) return;
    state.pendingBackup = null;
    clearBackupQuery();
    renderMeals();
    renderShopping();
    toast("공유받은 기록 불러오기를 취소했어요");
  }

  function openBackupPicker(inputId) {
    var input = $(inputId);
    if (input && typeof input.click === "function") input.click();
  }

  function readBackupFile(input) {
    if (!input || !input.files || !input.files.length) return;
    var file = input.files[0];
    if (!file) return;
    if (typeof FileReader !== "function") {
      toast("이 브라우저에서는 파일 불러오기를 쓸 수 없어요");
      input.value = "";
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      try { importBackupText(String(reader.result || "")); } catch (e) { /* 무시 */ }
      input.value = "";
    };
    reader.onerror = function () { toast("파일을 읽지 못했어요. 다시 시도해 주세요"); input.value = ""; };
    reader.readAsText(file);
  }

  function setMealMonth(delta) {
    mealMonthInit();
    var d = new Date(state.mealMonth.year, state.mealMonth.month - 1 + delta, 1);
    state.mealMonth = { year: d.getFullYear(), month: d.getMonth() + 1 };
    renderMeals();
  }

  function mealGoToday() {
    var now = new Date();
    state.mealMonth = { year: now.getFullYear(), month: now.getMonth() + 1 };
    state.mealSelDate = Core.mealDateKey(now);
    state.mealAddDate = state.mealSelDate;
    renderMeals();
    toast("오늘(" + mealDateLabel(state.mealSelDate) + ")로 이동했어요");
  }

  function selectMealDay(dateKey) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateKey || ""))) return;
    state.mealSelDate = dateKey;
    state.mealAddDate = dateKey;
    renderMeals();
  }

  function setMealAddDate(raw) {
    var v = String(raw || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) { renderMeals(); return; }
    state.mealAddDate = v;
    state.mealSelDate = v;
    state.mealMonth = { year: parseInt(v.slice(0, 4), 10), month: parseInt(v.slice(5, 7), 10) };
    renderMeals();
  }

  function addMealRecord() {
    var sel = $("meal-add-select");
    var raw = sel ? String(sel.value || "") : "";
    var dot = raw.indexOf(".");
    if (dot <= 0) {
      toast("기록할 메뉴를 먼저 골라 주세요");
      return null;
    }
    var catId = raw.slice(0, dot), itemId = raw.slice(dot + 1);
    var item = Core.itemById(catId, itemId);
    if (!item) {
      toast("메뉴를 찾지 못했어요");
      return null;
    }
    var date = state.mealAddDate || state.mealSelDate || Core.mealDateKey(new Date());
    var exists = state.meals.some(function (e) { return e.date === date && e.category === catId && e.id === itemId; });
    if (exists) {
      toast("그 날 이미 기록된 메뉴예요 · " + item.name);
      return null;
    }
    var at = new Date(parseInt(date.slice(0, 4), 10), parseInt(date.slice(5, 7), 10) - 1,
      parseInt(date.slice(8, 10), 10), 12, 0, 0).toISOString();
    state.meals = Core.mealAdd(state.meals, item, catId, at);
    saveMeals();
    state.mealSelDate = date;
    state.mealMonth = { year: parseInt(date.slice(0, 4), 10), month: parseInt(date.slice(5, 7), 10) };
    renderMeals();
    if (sel) sel.value = "";
    toast("🗓️ " + mealDateLabel(date) + "에 " + item.name + " 기록을 추가했어요");
    return item;
  }

  function removeMealRecord(key) {
    if (!key) return;
    var before = state.meals.length;
    state.meals = Core.mealRemove(state.meals, key);
    if (state.meals.length === before) return;
    saveMeals();
    renderMeals();
    toast("식사 기록에서 뺐어요");
  }

  /* ---------- 주종별 회식·안주 궁합 (anju 모드) ----------
     ANJU_DATA(주종 6종·인원 3구간·분위기 3종)로 대표 안주 + 서브 안주 +
     해장/마무리(+ 논알콜은 함께 마실 것) 조합을 추천하고,
     다시 추천·투표 링크·N빵 정산·카톡 복사로 바로 이어 줍니다. */
  function anjuChipsMarkup(act, list, current) {
    return list.map(function (o) {
      var on = o.id === current;
      return '<button type="button" class="anju-chip' + (on ? " is-active" : "") + '" data-act="' + act +
        '" data-value="' + esc(o.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        (o.emoji ? '<span aria-hidden="true">' + esc(o.emoji) + "</span> " : "") + esc(o.label) + "</button>";
    }).join("");
  }

  function anjuSideMarkup(tag, d, cls) {
    return '<li class="anju-side' + (cls ? " " + cls : "") + '">' +
      '<span class="anju-side__tag">' + esc(tag) + "</span>" +
      '<span class="anju-side__emoji" aria-hidden="true">' + esc(d.emoji || "🍽️") + "</span>" +
      '<span class="anju-side__body"><b>' + esc(d.name) + "</b>" +
        "<small>" + esc([d.group, Core.priceLabel(d), Core.kcalLabel(d)].filter(Boolean).join(" · ")) + "</small></span></li>";
  }

  function anjuResultMarkup(combo) {
    if (!combo) return "";
    var p = combo.people;
    return '<article class="anju-result" aria-live="polite">' +
      '<p class="anju-result__kicker">' + esc(combo.alcohol.emoji + " " + combo.alcohol.label + " · " + p.label + " · " + combo.mood.emoji + " " + combo.mood.label) + "</p>" +
      '<div class="anju-main"><span class="anju-main__emoji" aria-hidden="true">' + esc(combo.main.emoji || "🍽️") + "</span>" +
        '<div class="anju-main__body"><span class="anju-main__tag">대표 안주 · ' + combo.plates.main + "접시</span>" +
          "<b>" + esc(combo.main.name) + "</b>" +
          "<small>" + esc([combo.main.group, Core.priceLabel(combo.main), Core.kcalLabel(combo.main)].filter(Boolean).join(" · ")) + "</small></div></div>" +
      '<ul class="anju-sides">' +
        anjuSideMarkup("서브 안주 · " + combo.plates.sub + "접시", combo.sub, "") +
        anjuSideMarkup("해장·마무리 · " + combo.plates.finish + "인분", combo.finish, "") +
        (combo.drink ? anjuSideMarkup("함께 마실 것 · 1잔", combo.drink, "anju-side--drink") : "") +
      "</ul>" +
      '<p class="anju-total"><span>1인 약 <b>' + esc(Core.comma(combo.price.perPerson)) + "원</b></span>" +
        '<span class="anju-total__group">' + p.mid + "명 총 약 <b>" + esc(Core.comma(combo.price.total)) + "원</b></span>" +
        '<small>주류·음료 값 제외 · ' + esc(p.plateNote) + "</small></p>" +
      '<p class="anju-reason">' + esc(combo.reason) + "</p>" +
      '<pre class="anju-preview" aria-label="복사할 문구">' + esc(state.anjuText) + "</pre>" +
      '<div class="anju-actions">' +
        '<button type="button" class="btn btn--primary btn--sm" data-act="anju-copy">📋 카톡 복사</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="anju-again">🔄 다시 추천</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="anju-vote">🗳️ 투표 링크 만들기</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="anju-settle">🧾 N빵 정산</button>' +
      "</div></article>";
  }

  function renderAnju() {
    if (!modeDataReady("anju")) return;
    if (!$("anju-pane")) return;
    html($("anju-alcohol"), anjuChipsMarkup("anju-alcohol", Core.anjuAlcohols(), state.anjuAlcohol));
    html($("anju-people"), anjuChipsMarkup("anju-people", Core.anjuPeople(), state.anjuPeople));
    html($("anju-mood"), anjuChipsMarkup("anju-mood", Core.anjuMoods(), state.anjuMood));
    var slot = $("anju-slot");
    if (!slot) return;
    if (!state.anjuResult) {
      html(slot, "");
      show(slot, false);
      return;
    }
    html(slot, anjuResultMarkup(state.anjuResult));
    show(slot, true);
  }

  function setAnjuOption(field, value) {
    if (field === "alcohol") {
      if (!Core.anjuAlcohol(value)) return;
      state.anjuAlcohol = value;
    } else if (field === "people") {
      if (!Core.anjuPeopleById(value)) return;
      state.anjuPeople = value;
    } else if (field === "mood") {
      if (!Core.anjuMood(value)) return;
      state.anjuMood = value;
    } else return;
    state.anjuResult = null;
    state.anjuText = "";
    renderAnju();
  }

  function drawAnju(avoidKey) {
    var combo = Core.anjuPick(state.anjuAlcohol, state.anjuPeople, state.anjuMood, Math.random, avoidKey || null);
    if (!combo) {
      renderAnju();
      toast("조건에 맞는 안주 조합을 찾지 못했어요. 다른 주종·분위기를 골라 보세요");
      return null;
    }
    state.anjuResult = combo;
    state.anjuText = Core.anjuText(combo, SITE_URL);
    renderAnju();
    toast(combo.alcohol.label + " · " + combo.main.name + " + " + combo.sub.name + " + " + combo.finish.name + " 조합을 추천했어요");
    return combo;
  }

  function drawAnjuAgain() {
    var prevKey = state.anjuResult ? state.anjuResult.key : null;
    return drawAnju(prevKey);
  }

  function copyAnju() {
    if (!state.anjuText) {
      toast("먼저 안주 궁합을 추천받아 주세요");
      return;
    }
    copyToClipboard(state.anjuText,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  function anjuToVote() {
    if (!state.anjuResult) return "";
    var picks = Core.anjuVotePicks(state.anjuResult);
    if (picks.length < Core.VOTE_MIN) {
      toast("투표 후보로 쓸 수 있는 메뉴가 부족해요. ‘다시 추천’을 눌러 보세요");
      return "";
    }
    state.votePicks = picks;
    state.voteLinkOpen = true;
    resetVoteLinkResult();
    setAppMode("menu");
    var url = makeVoteLink();
    if (url) {
      toast("안주 후보 " + picks.length + "개로 투표 링크를 복사했어요. 단톡방에 붙여넣으면 끝.");
      jumpToSection("vote-link-slot");
    }
    return url;
  }

  function anjuToSettle() {
    if (!state.anjuResult) return null;
    var combo = state.anjuResult;
    var total = combo.price.total;
    var people = Core.settlePeopleCount(combo.people.mid);
    state.settleTotal = String(total);
    state.settlePeople = people;
    state.settleMode = "split";
    state.settleResult = null;
    state.settleText = "";
    state.settleOpen = true;
    setAppMode("menu");
    var res = computeSettle();
    renderSettle();
    jumpToSection("settle-slot");
    if (res) toast("예상 " + Core.comma(total) + "원 · " + people + "명 1인 N빵으로 정산 도우미를 채웠어요");
    return res;
  }

  /* ---------- 오늘의 카페·디저트·간식 뽑기 (cafe 모드) ----------
     음료·카페 64종과 CAFE_DATA 간식 50종을 상황·카페인·예산으로 걸러
     음료 + 간식 조합을 뽑고, 칼로리·당류 참고와 장보기·식사 기록으로 잇습니다. */
  function cafeOptsNow() {
    return { situation: state.cafeSit, caffeine: state.cafeCaffeine, budget: state.cafeBudget };
  }

  function cafeChipsMarkup(act, list, current) {
    return list.map(function (o) {
      var on = o.id === current;
      return '<button type="button" class="cafe-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="' + act + '" data-value="' + esc(o.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        (o.emoji ? '<span aria-hidden="true">' + esc(o.emoji) + "</span> " : "") + esc(o.label) + "</button>";
    }).join("");
  }

  function cafeResultMarkup(combo) {
    if (!combo) return "";
    var d = combo.drink, s = combo.snack;
    var sit = Core.cafeSituation(combo.situationId);
    var photo = d.photo
      ? '<img class="cafe-drink__photo" src="' + esc(d.photo) + '" alt="" width="96" height="72" loading="lazy" decoding="async">'
      : "";
    var badges = Core.cafeBadges(combo);
    var tempLabel = d.temp === "ice" ? "아이스" : (d.temp === "hot" ? "핫" : "아이스/핫");
    var nutri = state.cafeNutri
      ? '<div class="cafe-nutri">' +
          '<p class="cafe-nutri__title">🔍 칼로리·당류 참고</p>' +
          '<ul class="cafe-nutri__list">' +
            '<li><span>음료</span><b>' + esc(Core.kcalLabel(d)) + '</b><small>' + esc(Core.priceLabel(d)) + '</small></li>' +
            '<li><span>간식</span><b>약 ' + esc(s.kcal[0] + "~" + s.kcal[1]) + 'kcal</b><small>' + esc(Core.comma(s.price[0]) + "~" + Core.comma(s.price[1]) + "원 · 당류 약 " + s.sugarG + "g") + '</small></li>' +
            '<li class="cafe-nutri__sum"><span>합계</span><b>약 ' + esc(combo.kcal.min + "~" + combo.kcal.max) + 'kcal</b><small>당류 약 ' + esc(combo.sugarG) + 'g' + (combo.caffeineMg ? " · 카페인 약 " + esc(combo.caffeineMg) + "mg" : " · 카페인 없음") + '</small></li>' +
          '</ul>' +
          (badges.length ? '<p class="cafe-nutri__badges">' + dietBadgesMarkup(badges) + '</p>' : "") +
          '<p class="cafe-nutri__note">음료 kcal·카페인·당류는 영양 사전의 대략 추정치에 간식 추정값을 더한 참고값이에요.</p>' +
        '</div>'
      : '<p class="cafe-nutri-line">' + (badges.length ? dietBadgesMarkup(badges) + " " : "") +
          '합계 약 ' + esc(Core.comma(combo.kcal.min) + "~" + Core.comma(combo.kcal.max)) + 'kcal · 당류 약 ' + esc(combo.sugarG) + 'g' +
          (combo.caffeineMg ? ' · 카페인 약 ' + esc(combo.caffeineMg) + 'mg' : ' · 카페인 없음') + '</p>';
    return '<article class="cafe-result" aria-live="polite">' +
      '<p class="cafe-result__kicker">' + esc((sit ? sit.emoji + " " + sit.label : "카페·간식") + " · " + tempLabel) + '</p>' +
      '<div class="cafe-drink">' + photo +
        '<div class="cafe-drink__body"><span class="cafe-drink__tag">음료 · ' + esc(d.group) + '</span>' +
          '<b>' + esc(d.name) + '</b>' +
          '<small>' + esc([Core.priceLabel(d), Core.kcalLabel(d)].filter(Boolean).join(" · ")) + '</small></div></div>' +
      '<div class="cafe-snack">' +
        '<span class="cafe-snack__emoji" aria-hidden="true">' + esc(s.emoji || "🍪") + '</span>' +
        '<div class="cafe-snack__body"><span class="cafe-snack__tag">간식 · ' + esc(s.group) + (combo.primary ? " · 기본 페어링" : "") + '</span>' +
          '<b>' + esc(s.name) + '</b>' +
          '<small>' + esc(Core.comma(s.price[0]) + "~" + Core.comma(s.price[1]) + "원 · 약 " + s.kcal[0] + "~" + s.kcal[1] + "kcal · 당류 약 " + s.sugarG + "g") + '</small>' +
          '<small class="cafe-snack__note">' + esc(s.note || "") + '</small></div></div>' +
      '<p class="cafe-total"><span>합계 약 <b>' + esc(Core.comma(combo.price.min)) + "~" + esc(Core.comma(combo.price.max)) + "원</b></span>" +
        '<span class="cafe-total__mid">평균 ' + esc(Core.comma(combo.price.mid)) + "원</span>" +
        '<small>음료 1잔 + 간식 1개 기준 · 대략</small></p>' +
      '<p class="cafe-reason">' + esc(Core.cafeReason(combo, combo.situationId)) + '</p>' +
      nutri +
      '<pre class="cafe-preview" aria-label="복사할 문구">' + esc(state.cafeText) + '</pre>' +
      '<div class="cafe-actions">' +
        '<button type="button" class="btn btn--primary btn--sm" data-act="cafe-again">🔄 다시 뽑기</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="cafe-copy">📋 카톡 복사</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="cafe-nutri" aria-expanded="' + (state.cafeNutri ? "true" : "false") + '">🔍 칼로리·당류 참고</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="cafe-shop">🛒 장보기 담기</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="cafe-meal">🍚 오늘 먹음</button>' +
      '</div></article>';
  }

  function renderCafe() {
    if (!modeDataReady("cafe")) return;
    if (!$("cafe-pane")) return;
    html($("cafe-sit"), cafeChipsMarkup("cafe-sit", Core.cafeSituations(), state.cafeSit));
    html($("cafe-caffeine"), cafeChipsMarkup("cafe-caffeine", Core.cafeCaffeines(), state.cafeCaffeine));
    html($("cafe-budget"), cafeChipsMarkup("cafe-budget", Core.cafeBudgets(), state.cafeBudget));
    var pool = Core.cafePool(cafeOptsNow());
    var count = $("cafe-count");
    if (count) {
      var sit = Core.cafeSituation(state.cafeSit);
      count.textContent = pool.length
        ? (sit ? sit.label + " · " : "") + "지금 조건에 맞는 음료+간식 조합 " + pool.length + "가지"
        : "이 조건에 맞는 조합이 없어요. 예산을 넓히거나 카페인을 ‘전체’로 바꿔 보세요.";
      toggleClass(count, "is-error", !pool.length);
    }
    var slot = $("cafe-slot");
    if (!slot) return;
    if (!state.cafeResult) {
      html(slot, "");
      show(slot, false);
      return;
    }
    html(slot, cafeResultMarkup(state.cafeResult));
    show(slot, true);
  }

  function setCafeOption(field, value) {
    if (field === "sit") {
      if (!Core.cafeSituation(value)) return;
      state.cafeSit = value;
    } else if (field === "caffeine") {
      if (!Core.cafeCaffeine(value)) return;
      state.cafeCaffeine = value;
    } else if (field === "budget") {
      if (!Core.cafeBudget(value)) return;
      state.cafeBudget = value;
    } else return;
    state.cafeResult = null;
    state.cafeText = "";
    state.cafeNutri = false;
    renderCafe();
  }

  function drawCafe(avoidKey) {
    var combo = Core.cafePick(cafeOptsNow(), Math.random, avoidKey || null);
    if (!combo) {
      renderCafe();
      toast("조건에 맞는 카페·간식 조합을 찾지 못했어요. 예산을 넓혀 보세요");
      return null;
    }
    state.cafeResult = combo;
    state.cafeText = Core.cafeText(combo, SITE_URL);
    renderCafe();
    toast(combo.drink.name + " + " + combo.snack.name + " 조합을 뽑았어요");
    return combo;
  }

  function drawCafeAgain() {
    var prevKey = state.cafeResult ? state.cafeResult.key : null;
    return drawCafe(prevKey);
  }

  function copyCafe() {
    if (!state.cafeText) {
      toast("먼저 카페·간식 조합을 뽑아 주세요");
      return;
    }
    copyToClipboard(state.cafeText,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  function toggleCafeNutri() {
    if (!state.cafeResult) return;
    state.cafeNutri = !state.cafeNutri;
    renderCafe();
  }

  function cafeToShop() {
    if (!state.cafeResult) return false;
    var item = Core.itemById("drinks", state.cafeResult.drink.id);
    if (!item) return false;
    var added = shopMenuAdd(item, "drinks");
    saveShopping();
    renderShopping();
    setAppMode("shopping");
    revealAppSwitch();
    toast(added ? item.name + " · 장보기 목록에 담았어요" : "이미 장보기 목록에 있는 음료예요");
    return added;
  }

  function cafeToMeal() {
    if (!state.cafeResult) return false;
    var item = Core.itemById("drinks", state.cafeResult.drink.id);
    if (!item) return false;
    state.meals = Core.mealAdd(state.meals, item, "drinks", new Date().toISOString());
    saveMeals();
    renderMeals();
    setAppMode("meals");
    revealAppSwitch();
    toast("🍚 " + item.name + " 오늘 먹음으로 식사 기록에 남겼어요");
    return true;
  }

  /* ---------- 배달 vs 포장·매장 실결제 비교기 (delivery 모드) ----------
     state.dv 의 입력값을 Core.deliveryCalc가 계산해 결과 카드를 그립니다. */
  function dvNow() {
    return Core.deliveryCalc(state.dv);
  }

  function dvMetricMarkup(label, value, unit, hint, cls) {
    return '<div class="dv-metric' + (cls ? " " + cls : "") + '">' +
      '<span class="dv-metric__label">' + esc(label) + '</span>' +
      '<p class="dv-metric__value">' + esc(value) + '<small>' + esc(unit) + '</small></p>' +
      '<span class="dv-metric__hint">' + esc(hint) + '</span>' +
    '</div>';
  }

  function dvSummaryMarkup(calc) {
    var i = calc.input;
    var winnerLabel = calc.cheaper === "pickup" ? "🥡 포장이 저렴"
      : (calc.cheaper === "delivery" ? "🛵 배달이 저렴" : "🛵 배달 = 🥡 포장");
    var savingName = calc.cheaper === "pickup" ? "포장" : (calc.cheaper === "delivery" ? "배달" : "차이");
    var diffHint = calc.same ? "두 방식의 최종 결제액이 같아요"
      : "배달 " + Core.comma(calc.delivery.total) + "원 − 포장 " + Core.comma(calc.pickup.total) + "원" +
        (i.people > 1 ? " · 1인당 " + Core.comma(calc.perPerson.diff) + "원 차이" : "");
    return '<div class="dv-verdict dv-verdict--' + esc(calc.cheaper) + '">' +
        '<b>' + winnerLabel + (calc.same ? "" : " · " + Core.comma(calc.absDiff) + "원 차이") + '</b>' +
        '<span>' + esc(diffHint) + '</span>' +
      '</div>' +
      '<div class="dv-metrics">' +
        dvMetricMarkup("🛵 배달 최종 결제액", Core.comma(calc.delivery.total), "원",
          "음식 " + Core.comma(i.foodPrice) + (i.extraMenu ? " + 추가 " + Core.comma(i.extraMenu) : "") +
          " + 팁 " + Core.comma(i.deliveryTip) + (calc.delivery.discount ? " − 쿠폰 " + Core.comma(calc.delivery.discount) : ""), "dv-metric--delivery") +
        dvMetricMarkup("🥡 포장 최종 결제액", Core.comma(calc.pickup.total), "원",
          "음식 " + Core.comma(i.foodPrice) + (calc.pickup.discount ? " − 할인 " + Core.comma(calc.pickup.discount) : "") +
          (i.pickupFare ? " + 교통비 " + Core.comma(i.pickupFare) : ""), "dv-metric--pickup") +
        dvMetricMarkup("1인당 단가", Core.comma(calc.perPerson.delivery) + " / " + Core.comma(calc.perPerson.pickup), "원",
          "배달 / 포장 · " + i.people + "명 기준", "") +
        dvMetricMarkup("월 절약액", Core.comma(calc.monthlySaving), "원",
          "주 2회 · 월 8회 기준" + (calc.same ? "" : " · " + savingName + " 선택 시"), "dv-metric--main") +
        dvMetricMarkup("연 절약액", Core.comma(calc.yearlySaving), "원", "월 8회 × 12개월(연 96회) 기준", "") +
        dvMetricMarkup("포장 이동 시간", String(calc.yearlyHours), "시간/년",
          "왕복 " + i.pickupTime + "분 → 월 " + calc.monthlyMinutes + "분" +
          (calc.hourlySaving ? " · 시간당 약 " + Core.comma(calc.hourlySaving) + "원 절약" : ""), "") +
      '</div>' +
      '<ul class="dv-breakdown">' +
        '<li class="dv-break-row"><span>🛵 배달</span><b>' + Core.comma(calc.delivery.total) + '원</b><small>음식 ' + Core.comma(i.foodPrice) + '원' +
          (i.extraMenu ? ' + 최소주문 추가 ' + Core.comma(i.extraMenu) + '원' : '') + ' + 배달팁 ' + Core.comma(i.deliveryTip) + '원' +
          (calc.delivery.discount ? ' − 쿠폰 ' + Core.comma(calc.delivery.discount) + '원' : '') + '</small></li>' +
        '<li class="dv-break-row"><span>🥡 포장</span><b>' + Core.comma(calc.pickup.total) + '원</b><small>음식 ' + Core.comma(i.foodPrice) + '원 − 포장 할인 ' + Core.comma(calc.pickup.discount) + '원' +
          (i.pickupFare ? ' + 교통비 ' + Core.comma(i.pickupFare) + '원' : '') + '</small></li>' +
      '</ul>';
  }

  function renderDelivery() {
    if (!$("delivery-pane")) return null;
    if ($("dv-pickup-type")) {
      html($("dv-pickup-type"), Core.DELIVERY_TYPES.map(function (t) {
        var on = t.id === state.dv.pickupType;
        return '<button type="button" class="dv-chip' + (on ? " is-active" : "") + '"' +
          ' data-act="dv-type" data-value="' + esc(t.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(t.label) + "</button>";
      }).join(""));
    }
    [
      ["dv-food", "foodPrice"], ["dv-tip", "deliveryTip"], ["dv-extra", "extraMenu"], ["dv-coupon", "deliveryCoupon"],
      ["dv-pickup-value", "pickupValue"], ["dv-time", "pickupTime"], ["dv-fare", "pickupFare"], ["dv-people", "people"]
    ].forEach(function (p) {
      var el = $(p[0]);
      if (!el) return;
      var focused = typeof document !== "undefined" && document.activeElement === el;
      if (!focused && String(el.value) !== String(state.dv[p[1]])) el.value = state.dv[p[1]];
    });
    var isPct = state.dv.pickupType === "percent";
    txt($("dv-pickup-unit"), isPct ? "%" : "원");
    var valEl = $("dv-pickup-value");
    if (valEl) valEl.setAttribute("max", isPct ? "100" : "200000");
    txt($("dv-pickup-hint"), isPct ? "음식 가격의 몇 %를 깎아 주는지 (0~100%)" : "매장 포장 주문 시 깎아 주는 금액");
    var calc = dvNow();
    if ($("dv-summary")) html($("dv-summary"), dvSummaryMarkup(calc));
    state.dvText = Core.deliveryText(calc, SITE_URL);
    var prev = $("dv-preview");
    if (prev) { prev.textContent = state.dvText; show(prev, true); }
    return calc;
  }

  function setDvField(field, raw, el) {
    if (!Core.DELIVERY_LIMITS || !Core.DELIVERY_LIMITS[field]) return false;
    var next = Core.deliveryClampField(field, raw, state.dv);
    var changed = false;
    Object.keys(next).forEach(function (k) { if (next[k] !== state.dv[k]) changed = true; });
    if (!changed) {
      /* 값이 그대로면 칩·입력칸을 다시 그리지 않습니다. (누르던 칩이 바뀌어 클릭이 끊기는 일 방지) */
      if (el && String(el.value) !== String(state.dv[field]) &&
          (typeof document === "undefined" || document.activeElement !== el)) {
        el.value = state.dv[field];
      }
      return false;
    }
    state.dv = next;
    renderDelivery();
    return true;
  }

  function setDvType(type) {
    if (!Core.deliveryType(type)) return;
    var next = {};
    Object.keys(state.dv).forEach(function (k) { next[k] = state.dv[k]; });
    next.pickupType = type;
    state.dv = Core.deliveryNormalize(next);
    renderDelivery();
  }

  function copyDelivery() {
    var text = state.dvText || Core.deliveryText(dvNow(), SITE_URL);
    copyToClipboard(text,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  function dvGo(mode) {
    if (mode === "value") {
      setAppMode("value");
      revealAppSwitch();
      toast("1인분 가성비 조합으로 이동했어요");
    } else if (mode === "saving") {
      var calc = dvNow();
      state.sav = Core.savingsClampField("deliveryFreq", "2", state.sav);
      state.sav = Core.savingsClampField("deliveryCost", String(calc.perPerson.delivery), state.sav);
      if (state.sav.deliverySwap > state.sav.deliveryFreq) state.sav.deliverySwap = state.sav.deliveryFreq;
      saveSavings();
      setAppMode("saving");
      revealAppSwitch();
      toast("식비 절약에 주 2회 · 1회 " + Core.comma(state.sav.deliveryCost) + "원을 채웠어요");
    }
  }

  /* ---------- 오늘의 편의점 꿀조합 · 1만 원 한 끼 조합기 (cvs 모드) ----------
     CVS_DATA의 브랜드 5 · 목적 5 · 예산 4로 조합 60가지를 걸러 뽑고,
     다시 뽑기 · 카톡 복사 · 장보기 담기 · 오늘 먹음(대표 메뉴로 식사 기록)으로 잇습니다. */
  function cvsOptsNow() {
    return { brand: state.cvsBrand, purpose: state.cvsPurpose, budget: state.cvsBudget };
  }

  function cvsChipsMarkup(act, list, current) {
    return list.map(function (o) {
      var on = o.id === current;
      return '<button type="button" class="cvs-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="' + act + '" data-value="' + esc(o.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        (o.emoji ? '<span aria-hidden="true">' + esc(o.emoji) + "</span> " : "") + esc(o.label) + "</button>";
    }).join("");
  }

  function cvsResultMarkup(combo) {
    if (!combo) return "";
    var left = Math.max(0, 10000 - combo.price);
    var parts = combo.lines.map(function (l) {
      return '<li class="cvs-part">' +
        '<span class="cvs-part__emoji" aria-hidden="true">' + esc(l.item.emoji || "🏪") + '</span>' +
        '<span class="cvs-part__name">' + esc(l.item.name) + '<small>' + esc(l.item.group) + '</small></span>' +
        '<b class="cvs-part__qty">×' + l.qty + '</b>' +
        '<span class="cvs-part__price">' + esc(Core.comma(l.price)) + '원</span></li>';
    }).join("");
    return '<article class="cvs-result" aria-live="polite">' +
      '<p class="cvs-result__kicker">🏪 ' + esc(Core.cvsBrandName(combo.brand)) + ' · ' + esc(Core.cvsPurposeLine(combo, state.cvsPurpose)) + '</p>' +
      '<h3 class="cvs-result__name">' + esc(combo.name) + '</h3>' +
      '<ul class="cvs-parts">' + parts + '</ul>' +
      '<p class="cvs-total"><span>예상 총액 <b>' + esc(Core.comma(combo.price)) + '원</b></span>' +
        '<span class="cvs-total__mid">약 ' + esc(Core.comma(combo.kcal)) + 'kcal · 단백질 약 ' + esc(combo.protein) + 'g</span>' +
        '<small>' + (left > 0 ? '1만 원까지 ' + esc(Core.comma(left)) + '원 남아요' : '1만 원 한 끼로 딱 좋아요') + ' · 가격·영양은 대략값</small></p>' +
      '<p class="cvs-tip"><b>💡 조합 팁</b> ' + esc(combo.tip) + '</p>' +
      '<pre class="cvs-preview" aria-label="복사할 문구">' + esc(state.cvsText) + '</pre>' +
      '<div class="cvs-actions">' +
        '<button type="button" class="btn btn--primary btn--sm" data-act="cvs-again">🔄 다시 뽑기</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="cvs-copy">📋 카톡 복사</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="cvs-shop">🛒 장보기 담기</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="cvs-meal">🍚 오늘 먹음</button>' +
      '</div></article>';
  }

  function renderCvs() {
    if (!modeDataReady("cvs")) return;
    if (!$("cvs-pane")) return;
    html($("cvs-brand"), cvsChipsMarkup("cvs-brand", Core.cvsBrands(), state.cvsBrand));
    html($("cvs-purpose"), cvsChipsMarkup("cvs-purpose", Core.cvsPurposes(), state.cvsPurpose));
    html($("cvs-budget"), cvsChipsMarkup("cvs-budget", Core.cvsBudgets(), state.cvsBudget));
    var pool = Core.cvsPool(cvsOptsNow());
    var count = $("cvs-count");
    if (count) {
      var pur = Core.cvsPurpose(state.cvsPurpose);
      count.textContent = pool.length
        ? (pur ? pur.label + " · " : "") + "지금 조건에 맞는 편의점 조합 " + pool.length + "가지"
        : "이 조건에 맞는 조합이 없어요. 예산을 넓히거나 브랜드를 ‘전체’로 바꿔 보세요.";
      toggleClass(count, "is-error", !pool.length);
    }
    var slot = $("cvs-slot");
    if (!slot) return;
    if (!state.cvsResult) {
      html(slot, "");
      show(slot, false);
      return;
    }
    html(slot, cvsResultMarkup(state.cvsResult));
    show(slot, true);
  }

  function setCvsOption(field, value) {
    if (field === "brand") {
      if (!Core.cvsBrand(value)) return;
      state.cvsBrand = value;
    } else if (field === "purpose") {
      if (!Core.cvsPurpose(value)) return;
      state.cvsPurpose = value;
    } else if (field === "budget") {
      if (!Core.cvsBudget(value)) return;
      state.cvsBudget = value;
    } else return;
    state.cvsResult = null;
    state.cvsText = "";
    renderCvs();
  }

  function drawCvs(avoidKey) {
    var combo = Core.cvsPick(cvsOptsNow(), Math.random, avoidKey || null);
    if (!combo) {
      renderCvs();
      toast("조건에 맞는 편의점 조합을 찾지 못했어요. 예산을 넓혀 보세요");
      return null;
    }
    state.cvsResult = combo;
    state.cvsText = Core.cvsText(combo, SITE_URL, state.cvsPurpose);
    renderCvs();
    toast(combo.lines[0].item.name + " … " + Core.comma(combo.price) + "원 조합을 뽑았어요");
    return combo;
  }

  function drawCvsAgain() {
    var prevKey = state.cvsResult ? state.cvsResult.key : null;
    return drawCvs(prevKey);
  }

  function copyCvs() {
    if (!state.cvsText) {
      toast("먼저 편의점 조합을 뽑아 주세요");
      return;
    }
    copyToClipboard(state.cvsText,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  /* 장보기: 조합 구성 메뉴를 ‘직접 추가’ 재료로 담습니다 (이미 있는 이름은 건너뜀). */
  function cvsToShop() {
    if (!state.cvsResult) return false;
    var added = 0;
    state.cvsResult.lines.forEach(function (l) {
      var label = Core.shoppingNormalizeCustom(l.item.name);
      if (!label) return;
      var exists = state.shopCustom.indexOf(label) > -1;
      if (!exists) {
        var entries = shopEntriesNow();
        for (var i = 0; i < entries.length; i++) if (entries[i].label === label) exists = true;
      }
      if (exists) return;
      state.shopCustom.push(label);
      added += 1;
    });
    if (!added) {
      toast("이미 장보기 목록에 있는 조합이에요");
      return false;
    }
    saveShopping();
    renderShopping();
    setAppMode("shopping");
    revealAppSwitch();
    toast(state.cvsResult.lines[0].item.name + " 등 " + added + "개를 장보기 목록에 담았어요");
    return true;
  }

  /* 오늘 먹음: 조합의 대표 메뉴(도시락·김밥·라면 등)를 식사 기록에 남깁니다. */
  function cvsMealTarget(combo) {
    if (!combo) return null;
    for (var i = 0; i < combo.lines.length; i++) {
      var m = combo.lines[i].item.meal;
      if (!m) continue;
      var parts = String(m).split("/");
      var item = Core.itemById(parts[0], parts[1]);
      if (item) return { item: item, category: parts[0] };
    }
    var fallback = Core.itemById("dinner", "pyeonuijeom-set");
    return fallback ? { item: fallback, category: "dinner" } : null;
  }

  function cvsToMeal() {
    if (!state.cvsResult) return false;
    var target = cvsMealTarget(state.cvsResult);
    if (!target) return false;
    state.meals = Core.mealAdd(state.meals, target.item, target.category, new Date().toISOString());
    saveMeals();
    renderMeals();
    setAppMode("meals");
    revealAppSwitch();
    toast("🍚 " + target.item.name + "(으)로 오늘 먹음을 식사 기록에 남겼어요");
    return true;
  }

  /* ---------- 모임·홈파티 적정 주문량 계산기 (party 모드) ----------
     state.pa(음식·인원·방식·단가·예산)를 Core.partyCalc가 바로 계산해
     주문 수량·총액·1인당 분담금·팁을 그리고, 단톡방 공유 문구와 정산 도우미로 잇습니다. */
  function partyNow() {
    return Core.partyCalc(state.pa);
  }

  function partyChipsMarkup(act, list, current) {
    return list.map(function (o) {
      var on = o.id === current;
      return '<button type="button" class="party-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="' + act + '" data-value="' + esc(o.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        (o.emoji ? '<span aria-hidden="true">' + esc(o.emoji) + "</span> " : "") + esc(o.label) + "</button>";
    }).join("");
  }

  function partySummaryMarkup(calc) {
    if (!calc) return "";
    var won = function (n) { return Core.comma(n) + "원"; };
    var qtyLabel = function (q) { return Math.abs(q - Math.round(q)) < 0.001 ? String(Math.round(q)) : q.toFixed(1); };
    var food = calc.food;
    var breakdown = calc.lines.map(function (l) {
      var per = l.unitPrice !== null && l.unitPrice > 0
        ? (l.qty !== 1 ? qtyLabel(l.qty) + " × " + won(l.unitPrice) : won(l.unitPrice))
        : "";
      return '<li class="party-break-row"><span>' + esc(l.label) + '</span><b>' + esc(won(l.amount)) + '</b><small>' + esc(per) + '</small></li>';
    }).join("");
    var budgetCard;
    if (calc.budget > 0) {
      budgetCard = '<div class="party-metric' + (calc.overBudget ? " party-metric--over" : "") + '">' +
        '<span class="party-metric__label">1인당 예산 대비</span>' +
        '<p class="party-metric__value">' + (calc.budgetDiff >= 0 ? "여유 " : "초과 ") + esc(won(Math.abs(calc.budgetDiff))) + '</p>' +
        '<span class="party-metric__hint">1인당 ' + esc(won(calc.budget)) + ' × ' + calc.people + '명 = 총 ' + esc(won(calc.budgetTotal)) + ' 중 ' +
          (calc.budgetLeft >= 0 ? esc(won(calc.budgetLeft)) + ' 남음' : esc(won(-calc.budgetLeft)) + ' 부족') + '</span></div>';
    } else {
      budgetCard = '<div class="party-metric"><span class="party-metric__label">1인당 예산 대비</span>' +
        '<p class="party-metric__value">예산 미입력</p><span class="party-metric__hint">1인당 예상 예산을 넣으면 여유·초과를 알려 드려요</span></div>';
    }
    return '<div class="party-verdict">' +
        '<span class="party-verdict__kicker">' + esc(food.emoji + " " + food.label + " · " + calc.people + "명 · " + calc.mode.label) + '</span>' +
        '<b class="party-verdict__headline">' + esc(calc.headline) + '</b>' +
        '<span class="party-verdict__sub">총 ' + esc(won(calc.total)) + ' · 1인당 ' + esc(won(calc.perPerson)) + '</span>' +
      '</div>' +
      '<div class="party-metrics">' +
        '<div class="party-metric party-metric--main"><span class="party-metric__label">총 예상 주문 금액</span>' +
          '<p class="party-metric__value">' + esc(won(calc.total)) + '</p>' +
          '<span class="party-metric__hint">' + esc(calc.lines.map(function (l) { return l.label + " " + Core.comma(l.amount) + "원"; }).join(" + ")) + '</span></div>' +
        '<div class="party-metric party-metric--share"><span class="party-metric__label">1인당 분담금 (더치페이)</span>' +
          '<p class="party-metric__value">' + esc(won(calc.perPerson)) + '<small> / ' + calc.people + '명</small></p>' +
          '<span class="party-metric__hint">총액을 ' + calc.people + '명이 똑같이 나눈 금액이에요</span></div>' +
        budgetCard +
        '<div class="party-metric"><span class="party-metric__label">식사 환산 인원</span>' +
          '<p class="party-metric__value">' + esc(qtyLabel(calc.units)) + '명</p>' +
          '<span class="party-metric__hint">잘 먹는 ' + calc.input.big + '×1.3 + 보통 ' + calc.input.normal + '×1.0 + 소식가·어린이 ' + calc.input.small + '×0.6</span></div>' +
      '</div>' +
      '<ul class="party-breakdown">' + breakdown + '</ul>' +
      '<div class="party-tips">' +
        '<p class="party-tip party-tip--tight"><span aria-hidden="true">😌</span> ' + esc(calc.tips.tight) + '</p>' +
        '<p class="party-tip party-tip--extra"><span aria-hidden="true">🍽️</span> ' + esc(calc.tips.extra) + '</p>' +
      '</div>' +
      '<p class="party-note">계산 기준: ' + esc(calc.note) + ' ' + esc(calc.modeTip) + '</p>';
  }

  function renderParty() {
    if (!$("party-pane")) return null;
    html($("party-food"), partyChipsMarkup("party-food", Core.partyFoods(), state.pa.food));
    html($("party-mode"), partyChipsMarkup("party-mode", Core.partyModes(), state.pa.mode));
    [
      ["party-big", "big"], ["party-normal", "normal"], ["party-small", "small"],
      ["party-price", "price"], ["party-budget", "budget"]
    ].forEach(function (p) {
      var el = $(p[0]);
      if (!el) return;
      var focused = typeof document !== "undefined" && document.activeElement === el;
      if (!focused && String(el.value) !== String(state.pa[p[1]])) el.value = state.pa[p[1]];
    });
    var food = Core.partyFood(state.pa.food);
    txt($("party-price-label"), food ? food.primary + " " + food.unit + " 단가" : "대표 메뉴 단가");
    txt($("party-price-hint"), food ? "기본 " + Core.comma(food.price) + "원 · " + food.sideHint + " " + Core.comma(food.sidePrice) + "원 별도" : "");
    var calc = partyNow();
    if ($("party-summary")) html($("party-summary"), partySummaryMarkup(calc));
    state.paText = Core.partyText(calc, SITE_URL);
    var prev = $("party-preview");
    if (prev) { prev.textContent = state.paText; show(prev, true); }
    return calc;
  }

  function setPartyField(field, raw, el) {
    if (!Core.PARTY_LIMITS || !Core.PARTY_LIMITS[field]) return false;
    var next = Core.partyClampField(field, raw, state.pa);
    var changed = false;
    Object.keys(next).forEach(function (k) { if (next[k] !== state.pa[k]) changed = true; });
    if (!changed) {
      if (el && String(el.value) !== String(state.pa[field]) &&
          (typeof document === "undefined" || document.activeElement !== el)) {
        el.value = state.pa[field];
      }
      return false;
    }
    state.pa = next;
    renderParty();
    return true;
  }

  function setPartyFood(id) {
    var food = Core.partyFood(id);
    if (!food || state.pa.food === id) return;
    var next = { food: id, big: state.pa.big, normal: state.pa.normal, small: state.pa.small,
      mode: state.pa.mode, price: food.price, budget: state.pa.budget };
    state.pa = Core.partyNormalize(next);
    renderParty();
  }

  function setPartyMode(mode) {
    if (!Core.partyMode(mode)) return;
    state.pa.mode = mode;
    state.pa = Core.partyNormalize(state.pa);
    renderParty();
  }

  function copyParty() {
    var text = state.paText || Core.partyText(partyNow(), SITE_URL);
    copyToClipboard(text,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  function partyToSettle() {
    var calc = partyNow();
    if (!calc) return null;
    /* 전용 페이지(party.html)에는 정산 도우미가 없으니 총액·인원을 들고 메인 앱 정산 도우미로 보냅니다. */
    if (isStandalonePage() && !$("settle-slot")) {
      if (typeof window !== "undefined" && window.location) {
        window.location.href = "index.html?settle=" + encodeURIComponent(String(calc.total)) +
          "&people=" + encodeURIComponent(String(calc.people)) + "#settle-bar";
      }
      return calc;
    }
    var capped = calc.people > Core.SETTLE_MAX;
    state.settleTotal = String(calc.total);
    state.settlePeople = Core.settlePeopleCount(calc.people);
    state.settleMode = "split";
    state.settleResult = null;
    state.settleText = "";
    state.settleOpen = true;
    setAppMode("menu");
    var res = computeSettle();
    renderSettle();
    jumpToSection("settle-slot");
    if (res) {
      toast(capped
        ? "정산 도우미에 총 " + Core.comma(calc.total) + "원을 채웠어요 (정산은 최대 " + Core.SETTLE_MAX + "명)"
        : (calc.people < 2
          ? "정산 도우미에 총 " + Core.comma(calc.total) + "원을 채웠어요 (2명 이상일 때 나눠 낼 수 있어요)"
          : "총 " + Core.comma(calc.total) + "원 · " + state.settlePeople + "명 1인 N빵으로 정산 도우미를 채웠어요"));
    }
    return res;
  }

  /* ---------- 집밥 vs 외식·배달 비용·시간 손익 비교기 (homevs 모드) ----------
     state.hm(메뉴·인원·외식 총액·재료비·시간·시급)을 Core.homeCalc가 바로 계산해
     순수 금액 차이·시간 가치·체감 손익 판정·월 8회 절약액을 그리고,
     카톡 복사·장보기 담기·식비 절약 시뮬레이터로 잇습니다. */
  function hmNow() {
    return Core.homeCalc(state.hm);
  }

  function hmChipsMarkup(act, list, current) {
    var out = list.map(function (o) {
      var on = o.id === current;
      return '<button type="button" class="hm-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="' + act + '" data-value="' + esc(o.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        (o.emoji ? '<span aria-hidden="true">' + esc(o.emoji) + "</span> " : "") + esc(o.name) + "</button>";
    });
    var customOn = current === "custom";
    out.push('<button type="button" class="hm-chip' + (customOn ? " is-active" : "") + '"' +
      ' data-act="' + act + '" data-value="custom" aria-pressed="' + (customOn ? "true" : "false") + '">✏️ 직접 입력</button>');
    return out.join("");
  }

  function hmSummaryMarkup(calc) {
    if (!calc) return "";
    var won = function (n) { return Core.comma(n) + "원"; };
    var i = calc.input;
    var diffLine;
    if (calc.pureDiff > 0) diffLine = "집밥이 " + won(calc.pureDiff) + " 저렴" + (i.people > 1 ? " (1인 " + won(calc.perPerson.diff) + ")" : "");
    else if (calc.pureDiff < 0) diffLine = "외식이 " + won(calc.absDiff) + " 저렴" + (i.people > 1 ? " (1인 " + won(calc.perPerson.diff) + ")" : "");
    else diffLine = "집밥과 외식이 같아요";
    var feelSign = calc.feel > 0 ? "+" : (calc.feel < 0 ? "−" : "");
    var feelStr = feelSign + won(Math.abs(calc.feel));
    var savingHint;
    if (calc.monthlySaving > 0) {
      savingHint = "연 " + won(calc.yearlySaving) + " · " + (calc.monthlyFeel > 0
        ? "시간 가치 반영 시 월 +" + won(calc.monthlyFeel)
        : "시간 가치 반영 시 월 " + (calc.monthlyFeel < 0 ? "−" : "") + won(Math.abs(calc.monthlyFeel)));
    } else {
      savingHint = "집밥 재료비가 외식보다 비싸면 절약액은 0원이에요";
    }
    return '<div class="hm-verdict hm-verdict--' + esc(calc.verdict) + '">' +
        '<span class="hm-verdict__kicker">' + esc(calc.emoji + " " + calc.name + " · " + i.people + "명") + '</span>' +
        '<b class="hm-verdict__headline">' + esc(calc.headline) + '</b>' +
        '<span class="hm-verdict__sub">체감 손익 ' + esc(feelStr) + ' · ' + esc(diffLine) + '</span>' +
      '</div>' +
      '<div class="hm-metrics">' +
        '<div class="hm-metric hm-metric--main"><span class="hm-metric__label">순수 금액 차이</span>' +
          '<p class="hm-metric__value">' + esc(diffLine) + '</p>' +
          '<span class="hm-metric__hint">외식·배달 ' + esc(won(i.out)) + ' − 집밥 재료비 ' + esc(won(i.grocery)) + '</span></div>' +
        '<div class="hm-metric"><span class="hm-metric__label">시간 가치</span>' +
          '<p class="hm-metric__value">' + esc(won(calc.timeValue)) + '</p>' +
          '<span class="hm-metric__hint">조리·설거지 ' + i.minutes + '분 × 시급 ' + esc(won(i.hourly)) + '</span></div>' +
        '<div class="hm-metric hm-metric--feel"><span class="hm-metric__label">체감 손익 (시간 가치 반영)</span>' +
          '<p class="hm-metric__value">' + esc(feelStr) + '</p>' +
          '<span class="hm-metric__hint">' + (calc.feel > 0 ? "시간을 돈으로 쳐도 집밥이 이득이에요" : "아끼는 시간이 더 가치 있어요") + '</span></div>' +
        '<div class="hm-metric hm-metric--saving"><span class="hm-metric__label">주 2회(월 8회) 집밥 전환</span>' +
          '<p class="hm-metric__value">월 ' + esc(won(calc.monthlySaving)) + '</p>' +
          '<span class="hm-metric__hint">' + esc(savingHint) + '</span></div>' +
      '</div>' +
      '<p class="hm-note">외식·배달 예상 <b>' + esc(won(i.out)) + '</b>, 집밥 재료비 <b>' + esc(won(i.grocery)) + '</b>, ' +
        '조리·설거지 <b>' + i.minutes + '분</b>을 시급 <b>' + esc(won(i.hourly)) + '</b> 기준으로 환산했어요. ' +
        '체감 손익 = 순수 금액 차이 − 시간 가치.</p>';
  }

  function renderHomevs() {
    if (!modeDataReady("homevs")) return;
    if (!$("homevs-pane")) return null;
    html($("hm-menu"), hmChipsMarkup("hm-menu", Core.homeMenus(), state.hm.menu));
    var isCustom = state.hm.menu === "custom";
    show($("hm-custom-wrap"), isCustom);
    [["hm-custom", "customName"], ["hm-people", "people"], ["hm-out", "out"],
     ["hm-grocery", "grocery"], ["hm-minutes", "minutes"], ["hm-hourly", "hourly"]].forEach(function (p) {
      var el = $(p[0]);
      if (!el) return;
      var focused = typeof document !== "undefined" && document.activeElement === el;
      if (!focused && String(el.value) !== String(state.hm[p[1]])) el.value = state.hm[p[1]];
    });
    var calc = hmNow();
    if ($("hm-summary")) html($("hm-summary"), hmSummaryMarkup(calc));
    state.hmText = Core.homeText(calc, SITE_URL);
    var prev = $("hm-preview");
    if (prev) prev.textContent = state.hmText;
    return calc;
  }

  function setHmMenu(id) {
    if (id !== "custom" && !Core.homeMenu(id)) return false;
    var people = state.hm.people;
    var keepName = state.hm.customName || "";
    if (id === "custom") {
      state.hm = Core.homeNormalize({ menu: "custom", customName: keepName, people: people,
        out: state.hm.out, grocery: state.hm.grocery, minutes: state.hm.minutes, hourly: state.hm.hourly });
      renderHomevs();
      return true;
    }
    var preset = Core.homeMenu(id);
    state.hm = Core.homeNormalize({ menu: id, customName: keepName, people: people,
      out: preset.out * people, grocery: preset.grocery * people, minutes: preset.minutes, hourly: state.hm.hourly });
    renderHomevs();
    toast(preset.name + " 기본값을 채웠어요 · " + Core.comma(preset.out * people) + "원 / " + Core.comma(preset.grocery * people) + "원 / " + preset.minutes + "분");
    return true;
  }

  function setHmField(field, raw, el) {
    if (!Core.HOME_LIMITS || !Core.HOME_LIMITS[field]) return false;
    var next = Core.homeClampField(field, raw, state.hm);
    var changed = false;
    Object.keys(next).forEach(function (k) { if (next[k] !== state.hm[k]) changed = true; });
    if (!changed) {
      if (el && String(el.value) !== String(state.hm[field]) &&
          (typeof document === "undefined" || document.activeElement !== el)) {
        el.value = state.hm[field];
      }
      return false;
    }
    state.hm = next;
    renderHomevs();
    return true;
  }

  function setHmCustomName(raw) {
    var name = Core.homeNormalize({ menu: "custom", customName: raw, people: state.hm.people,
      out: state.hm.out, grocery: state.hm.grocery, minutes: state.hm.minutes, hourly: state.hm.hourly }).customName;
    if (name === state.hm.customName) return false;
    state.hm.customName = name;
    renderHomevs();
    return true;
  }

  function copyHm() {
    var text = state.hmText || Core.homeText(hmNow(), SITE_URL);
    copyToClipboard(text,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  /* 장보기: 프리셋은 기존 메뉴의 핵심 재료로 합산하고, 직접 입력 메뉴는 ‘직접 추가’ 재료로 담습니다. */
  function hmToShop() {
    var calc = hmNow();
    if (calc.input.menu !== "custom") {
      var preset = Core.homeMenu(calc.input.menu);
      var found = preset && Core.findItemAnywhere(preset.shop.id);
      if (found) {
        var added = shopMenuAdd(found.item, found.category.id);
        if (!added) { toast("이미 장보기 목록에 있는 메뉴예요"); return false; }
        saveShopping();
        renderShopping();
        setAppMode("shopping");
        revealAppSwitch();
        toast(found.item.name + " 재료를 장보기 목록에 담았어요");
        return true;
      }
    }
    var label = Core.shoppingNormalizeCustom(calc.name);
    if (!label) { toast("장보기 목록에 담을 메뉴 이름을 먼저 입력해 주세요"); return false; }
    var exists = state.shopCustom.indexOf(label) > -1;
    if (!exists) {
      var entries = shopEntriesNow();
      for (var i = 0; i < entries.length; i++) if (entries[i].label === label) exists = true;
    }
    if (exists) { toast("이미 장보기 목록에 있어요"); return false; }
    state.shopCustom.push(label);
    saveShopping();
    renderShopping();
    setAppMode("shopping");
    revealAppSwitch();
    toast(label + " 재료를 장보기 목록에 담았어요");
    return true;
  }

  /* 식비 절약 시뮬레이터: 주 2회 전환, 1회 비용·집밥 1끼 재료비를 1인 기준으로 채웁니다. */
  function hmToSaving() {
    var calc = hmNow();
    var perOut = Math.round(calc.input.out / calc.input.people);
    var perHome = Math.round(calc.input.grocery / calc.input.people);
    state.sav = Core.savingsClampField("deliveryFreq", "2", state.sav);
    state.sav = Core.savingsClampField("deliverySwap", "2", state.sav);
    state.sav = Core.savingsClampField("deliveryCost", String(perOut), state.sav);
    state.sav = Core.savingsClampField("homeMealCost", String(perHome), state.sav);
    saveSavings();
    setAppMode("saving");
    revealAppSwitch();
    toast("식비 절약에 주 2회 · 1회 " + Core.comma(state.sav.deliveryCost) + "원을 채웠어요");
    return state.sav;
  }

  /* ---------- 알레르기·식성 맞춤 안심 외식 추천 (safe 모드) ----------
     SAFE_DATA의 제한 조건 8종(다중 선택)·식사 상황 4종으로 안전 메뉴를 뽑고
     주문 팁·확인 사항·단톡방 공유 문구까지 보여 줍니다. */
  function sfOptsNow() {
    return { situation: state.sf.situation, restr: state.sf.restr.slice() };
  }

  function sfRestrMarkup(list, current) {
    return list.map(function (o) {
      var on = current.indexOf(o.id) > -1;
      return '<button type="button" class="sf-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="sf-restr" data-value="' + esc(o.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        '<span aria-hidden="true">' + esc(o.emoji) + "</span> " + esc(o.label) + "</button>";
    }).join("");
  }

  function sfSitMarkup(list, current) {
    return list.map(function (o) {
      var on = o.id === current;
      return '<button type="button" class="sf-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="sf-sit" data-value="' + esc(o.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        '<span aria-hidden="true">' + esc(o.emoji) + "</span> " + esc(o.label) + "</button>";
    }).join("");
  }

  function sfContainsLabel(id) {
    var map = { dairy: "우유·유제품", crustacean: "갑각류", nut: "견과류", gluten: "밀가루·글루텐",
      pork: "돼지고기", seafood: "해산물", spicy: "매운맛", meat: "고기" };
    return map[id] || id;
  }

  function sfResultMarkup(dish) {
    if (!dish) return "";
    var o = Core.safeNormalize(sfOptsNow());
    var sit = Core.safeSituation(o.situation);
    var labels = o.restr.map(function (id) { var r = Core.safeRestriction(id); return r ? r.label : ""; }).filter(Boolean);
    var badgeItems = labels.length
      ? labels.map(function (label) { return '<li class="sf-safe__item">✓ ' + esc(label) + "</li>"; }).join("")
      : '<li class="sf-safe__item">제한 조건 없음 · 전체 메뉴에서 뽑았어요</li>';
    var checkItems = o.restr.map(function (id) {
      var r = Core.safeRestriction(id);
      return r ? '<li class="sf-check__item"><b>' + esc(r.short) + '</b> ' + esc(r.check) + "</li>" : "";
    }).join("");
    var contains = (dish.contains || []).map(sfContainsLabel);
    return '<article class="sf-result" aria-live="polite">' +
      '<p class="sf-result__kicker">' + esc((sit ? sit.emoji + " " + sit.label : "") + " · " + dish.place) + '</p>' +
      '<h3 class="sf-result__name"><span aria-hidden="true">' + esc(dish.emoji) + "</span> " + esc(dish.name) + '</h3>' +
      '<ul class="sf-safe" aria-label="통과한 제한 조건">' + badgeItems + '</ul>' +
      '<p class="sf-tip"><b>🍽️ 주문 팁</b> ' + esc(dish.tip) + '</p>' +
      (contains.length
        ? '<p class="sf-contains">들어 있는 것: ' + esc(contains.join(" · ")) + " — 선택한 제한 조건과는 겹치지 않아요.</p>"
        : '<p class="sf-contains">고른 제한 조건에 걸리는 재료가 없어요.</p>') +
      (checkItems ? '<div class="sf-check"><p class="sf-check__title">주문 전 꼭 확인하세요</p><ul class="sf-check__list">' + checkItems + "</ul></div>" : "") +
      '<pre class="sf-preview" aria-label="복사할 문구">' + esc(state.sfText) + '</pre>' +
      '<div class="sf-actions">' +
        '<button type="button" class="btn btn--primary btn--sm" data-act="sf-again">🔄 다른 안전 메뉴 뽑기</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="sf-copy">📋 단톡방 공유 복사</button>' +
      '</div></article>';
  }

  function renderSafe() {
    if (!modeDataReady("safe")) return;
    if (!$("safe-pane")) return null;
    html($("sf-restr"), sfRestrMarkup(Core.safeRestrictions(), state.sf.restr));
    html($("sf-sit"), sfSitMarkup(Core.safeSituations(), state.sf.situation));
    var pool = Core.safePool(sfOptsNow());
    var sit = Core.safeSituation(state.sf.situation);
    var count = $("sf-count");
    if (count) {
      var picked = state.sf.restr.length;
      count.textContent = pool.length
        ? (sit ? sit.label + " · " : "") + (picked ? "제한 " + picked + "개 모두 통과하는 안전 메뉴 " : "전체 안전 메뉴 ") + pool.length + "가지"
        : "이 조건을 모두 만족하는 메뉴가 없어요. 제한 조건을 조금 줄여 보세요.";
      toggleClass(count, "is-error", !pool.length);
    }
    var slot = $("sf-slot");
    if (!slot) return;
    if (!state.sfResult) {
      html(slot, "");
      show(slot, false);
      return;
    }
    html(slot, sfResultMarkup(state.sfResult));
    show(slot, true);
  }

  function setSfSituation(id) {
    if (!Core.safeSituation(id)) return;
    state.sf.situation = id;
    state.sfResult = null;
    state.sfText = "";
    renderSafe();
  }

  function toggleSfRestr(id) {
    if (!Core.safeRestriction(id)) return;
    var list = state.sf.restr.slice();
    var idx = list.indexOf(id);
    if (idx > -1) list.splice(idx, 1); else list.push(id);
    state.sf.restr = Core.safeNormalize({ situation: state.sf.situation, restr: list }).restr;
    state.sfResult = null;
    state.sfText = "";
    renderSafe();
  }

  function drawSafe(avoidId) {
    var opts = sfOptsNow();
    var dish = Core.safePick(opts, Math.random, avoidId || null);
    if (!dish) {
      renderSafe();
      toast("조건에 맞는 안전 메뉴를 찾지 못했어요. 제한 조건을 줄여 보세요");
      return null;
    }
    state.sfResult = dish;
    state.sfText = Core.safeText(dish, opts, SITE_URL);
    renderSafe();
    toast(dish.name + " 추천! 주문 팁을 확인하세요");
    return dish;
  }

  function drawSafeAgain() {
    var prevId = state.sfResult ? state.sfResult.id : null;
    return drawSafe(prevId);
  }

  function copySafe() {
    if (!state.sfText) {
      toast("먼저 안전 외식 메뉴를 뽑아 주세요");
      return;
    }
    copyToClipboard(state.sfText,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  /* ---------- 도시락·밀프렙 3·5일 치 1끼 단가 & 장보기 계산기 (mealprep 모드) ----------
     state.mp(테마·기간·인원)를 Core.mealprepCalc가 바로 계산해 식단 구성·총 재료비·
     1끼당 단가·외식(1만 원) 대비 절약액·보관 팁을 그리고, 카톡 복사·장보기 담기로 잇습니다. */
  function mpNow() {
    return Core.mealprepCalc(state.mp);
  }

  function mpThemeChipsMarkup(list, current) {
    return list.map(function (t) {
      var on = t.id === current;
      return '<button type="button" class="mp-chip mp-chip--theme' + (on ? " is-active" : "") + '"' +
        ' data-act="mp-theme" data-value="' + esc(t.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        '<span aria-hidden="true">' + esc(t.emoji) + "</span> " + esc(t.name) + "</button>";
    }).join("");
  }

  function mpPeriodChipsMarkup(list, current) {
    return list.map(function (p) {
      var on = p.id === current;
      return '<button type="button" class="mp-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="mp-period" data-value="' + esc(p.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        esc(p.label) + "</button>";
    }).join("");
  }

  function mpPeopleChipsMarkup(lim, current) {
    var out = [];
    for (var n = lim.min; n <= lim.max; n++) {
      var on = n === current;
      out.push('<button type="button" class="mp-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="mp-people" data-value="' + n + '" aria-pressed="' + (on ? "true" : "false") + '">' + n + "인</button>");
    }
    return out.join("");
  }

  function mpSummaryMarkup(calc) {
    if (!calc) return "";
    var won = function (n) { return Core.comma(n) + "원"; };
    var i = calc.input;
    var planItems = calc.meals.map(function (m, idx) {
      return '<li class="mp-day">' +
        '<span class="mp-day__no">' + (idx + 1) + "일 차</span>" +
        '<span class="mp-day__emoji" aria-hidden="true">' + esc(m.emoji || "🍱") + "</span>" +
        '<div class="mp-day__body">' +
          '<b class="mp-day__name">' + esc(m.name) + "</b>" +
          '<small class="mp-day__parts">' + esc((m.parts || []).join(" · ")) + "</small>" +
        "</div></li>";
    }).join("");
    var shopItems = calc.shopping.map(function (s) {
      return '<li class="mp-shopitem">' + esc(s) + "</li>";
    }).join("");
    var tipItems = calc.tips.map(function (t) {
      return '<li class="mp-tip">' + esc(t) + "</li>";
    }).join("");
    return '<div class="mp-verdict">' +
        '<span class="mp-verdict__kicker">' + esc(calc.emoji + " " + calc.themeName + " · " + calc.periodLabel + " · " + i.people + "인") + "</span>" +
        '<b class="mp-verdict__headline">' + esc(calc.periodLabel + " 장보기 약 " + won(calc.total) + " · 1끼당 " + won(calc.perMeal)) + "</b>" +
        '<span class="mp-verdict__sub">' + esc(calc.tagline) + "</span>" +
      "</div>" +
      '<div class="mp-metrics">' +
        '<div class="mp-metric mp-metric--main"><span class="mp-metric__label">총 예상 장보기 재료비</span>' +
          '<p class="mp-metric__value">' + esc(won(calc.total)) + "</p>" +
          '<span class="mp-metric__hint">' + calc.days + "일 × " + i.people + "인 = " + calc.mealCount + "끼 · 1끼 " + esc(won(calc.perMeal)) + " 기준</span></div>" +
        '<div class="mp-metric"><span class="mp-metric__label">1끼당 단가 (1인)</span>' +
          '<p class="mp-metric__value">' + esc(won(calc.perMeal)) + "</p>" +
          '<span class="mp-metric__hint">' + i.people + "인이면 1끼 " + esc(won(calc.perMealAll)) + "</span></div>" +
        '<div class="mp-metric mp-metric--saving"><span class="mp-metric__label">외식(1만 원) 대비 절약</span>' +
          '<p class="mp-metric__value">' + esc(won(calc.saving)) + "</p>" +
          '<span class="mp-metric__hint">외식 ' + calc.mealCount + "끼 " + esc(won(calc.eatOutTotal)) + " → 절약률 " + calc.savingRate + "%</span></div>" +
      "</div>" +
      '<p class="mp-note">' + esc(calc.periodLabel + " 식단 구성 — 장보기 한 번으로 " + calc.days + "일 치를 준비해요.") + "</p>" +
      '<ol class="mp-plan" aria-label="' + esc(calc.periodLabel + " 식단 구성") + '">' + planItems + "</ol>" +
      '<div class="mp-shoplist">' +
        '<p class="mp-shoplist__title">🛒 장보기 재료 <small>5일 치 1인 기준 수량 · 3일 치는 남는 재료를 냉동 보관, 2인은 2배</small></p>' +
        '<ul class="mp-shopitems">' + shopItems + "</ul>" +
      "</div>" +
      '<div class="mp-tips">' +
        '<p class="mp-tips__title">🧊 보관·냉동 팁</p>' +
        '<ul class="mp-tiplist">' + tipItems + "</ul>" +
      "</div>";
  }

  function renderMealprep() {
    if (!modeDataReady("mealprep")) return;
    if (!$("mealprep-pane")) return null;
    var lim = Core.mealprepPeopleLimit();
    html($("mp-theme"), mpThemeChipsMarkup(Core.mealprepThemes(), state.mp.theme));
    html($("mp-period"), mpPeriodChipsMarkup(Core.mealprepPeriods(), state.mp.period));
    html($("mp-people"), mpPeopleChipsMarkup(lim, state.mp.people));
    var calc = mpNow();
    if ($("mp-summary")) html($("mp-summary"), mpSummaryMarkup(calc));
    state.mpText = Core.mealprepText(calc, SITE_URL);
    var prev = $("mp-preview");
    if (prev) prev.textContent = state.mpText;
    return calc;
  }

  function setMpOption(field, value) {
    if (field === "theme" && !Core.mealprepTheme(value)) return false;
    if (field === "period" && !Core.mealprepPeriod(value)) return false;
    if (field !== "theme" && field !== "period" && field !== "people") return false;
    var next = { theme: state.mp.theme, period: state.mp.period, people: state.mp.people };
    next[field] = value;
    var norm = Core.mealprepNormalize(next);
    var changed = norm.theme !== state.mp.theme || norm.period !== state.mp.period || norm.people !== state.mp.people;
    state.mp = norm;
    renderMealprep();
    return changed;
  }

  function copyMp() {
    var text = state.mpText || Core.mealprepText(mpNow(), SITE_URL);
    copyToClipboard(text,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  /* 장보기: 테마의 재료 목록을 직접 추가 재료로 한 번에 담고, 이미 있는 재료는 건너뜁니다. */
  function mpToShop() {
    var calc = mpNow();
    var added = 0;
    calc.shopping.forEach(function (raw) {
      var label = Core.shoppingNormalizeCustom(raw);
      if (!label) return;
      var exists = state.shopCustom.indexOf(label) > -1;
      if (!exists) {
        var entries = shopEntriesNow();
        for (var i = 0; i < entries.length; i++) if (entries[i].label === label) exists = true;
      }
      if (exists) return;
      state.shopCustom.push(label);
      added += 1;
    });
    if (!added) {
      toast("이미 장보기 목록에 있는 재료예요");
      return false;
    }
    saveShopping();
    renderShopping();
    setAppMode("shopping");
    revealAppSwitch();
    toast(calc.shortName + " 재료 " + added + "가지를 장보기 목록에 담았어요");
    return true;
  }

  /* ---------- 오늘 카페인·당류 권장량 체크 & 저당 대체 음료 추천 (caffeine 모드) ----------
     state.cf(성인/임산부·청소년 기준, 대표 메뉴 20종 수량)를 Core.caffeineCalc가
     총 카페인(mg)·총 당류(g), 상한 대비 퍼센트 게이지, 주의 경고,
     남은 하루에 마셔도 괜찮은 저카페인·저당 대체 음료 추천으로 그립니다. */
  function cfNow() {
    return Core.caffeineCalc(state.cf);
  }

  function cfGroupMarkup(list, current) {
    return list.map(function (g) {
      var on = g.id === current;
      return '<button type="button" class="cf-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="cf-group" data-value="' + esc(g.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        '<span aria-hidden="true">' + esc(g.emoji) + "</span> " + esc(g.label) + "</button>";
    }).join("");
  }

  function cfItemsMarkup(list, picks) {
    return list.map(function (it) {
      var qty = picks[it.id] || 0;
      return '<button type="button" class="cf-item' + (qty ? " is-active" : "") + '"' +
        ' data-act="cf-add" data-id="' + esc(it.id) + '" aria-pressed="' + (qty ? "true" : "false") + '"' +
        ' aria-label="' + esc(it.name + " " + it.unit + " · 카페인 " + it.caffeineMg + "mg · 당류 " + it.sugarG + "g" + (qty ? " · " + qty + "개 담음" : "")) + '">' +
        '<span class="cf-item__emoji" aria-hidden="true">' + esc(it.emoji) + "</span>" +
        '<span class="cf-item__body"><b class="cf-item__name">' + esc(it.name) + "</b>" +
        '<small class="cf-item__nut">카페인 ' + it.caffeineMg + "mg · 당류 " + it.sugarG + "g</small></span>" +
        (qty ? '<span class="cf-item__qty">×' + qty + "</span>" : "") +
      "</button>";
    }).join("");
  }

  function cfPickedMarkup(calc) {
    if (!calc.lines.length) {
      return '<p class="cf-picked__empty">아직 담은 항목이 없어요. 위에서 오늘 마신·먹은 것을 누르면 1개씩 추가되고, 같은 것을 또 누르면 수량이 늘어나요.</p>';
    }
    var rows = calc.lines.map(function (l) {
      return '<li class="cf-picked__row">' +
        '<span class="cf-picked__emoji" aria-hidden="true">' + esc(l.emoji) + "</span>" +
        '<div class="cf-picked__body"><b class="cf-picked__name">' + esc(l.name) + " <em>×" + l.qty + "</em></b>" +
          '<small class="cf-picked__nut">카페인 ' + Core.comma(l.caffeineMg) + "mg · 당류 " + Core.comma(l.sugarG) + "g</small></div>" +
        '<span class="cf-picked__btns">' +
          '<button type="button" class="cf-step" data-act="cf-dec" data-id="' + esc(l.id) + '" aria-label="' + esc(l.name + " 하나 빼기") + '">−</button>' +
          '<button type="button" class="cf-step" data-act="cf-add" data-id="' + esc(l.id) + '" aria-label="' + esc(l.name + " 하나 더하기") + '">+</button>' +
        "</span></li>";
    }).join("");
    return '<ul class="cf-picked__list" aria-label="오늘 담은 항목">' + rows + "</ul>";
  }

  function cfGaugeMarkup(kind, calc) {
    if (kind === "caffeine") {
      return '<div class="cf-gauge cf-gauge--' + esc(calc.levels.caffeine) + '">' +
        '<div class="cf-gauge__head"><span class="cf-gauge__label">☕ 카페인</span>' +
          '<b class="cf-gauge__value">' + Core.comma(calc.totalCaffeine) + "<span>mg</span></b></div>" +
        '<div class="cf-gauge__bar" role="progressbar" aria-label="카페인 하루 상한 대비" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + calc.bar.caffeine + '" style="--cf-pct:' + calc.bar.caffeine + '%"><span></span></div>' +
        '<p class="cf-gauge__meta">' + esc(calc.group.label + " 상한 " + calc.limits.caffeine + "mg의 ") + "<b>" + calc.pct.caffeine + "%</b>" +
          esc(" · 남은 여유 " + Core.comma(calc.remaining.caffeine) + "mg") + "</p>" +
      "</div>";
    }
    return '<div class="cf-gauge cf-gauge--' + esc(calc.levels.sugar) + '">' +
      '<div class="cf-gauge__head"><span class="cf-gauge__label">🍬 당류</span>' +
        '<b class="cf-gauge__value">' + Core.comma(calc.totalSugar) + "<span>g</span></b></div>" +
      '<div class="cf-gauge__bar" role="progressbar" aria-label="당류 하루 상한 대비" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + calc.bar.sugar + '" style="--cf-pct:' + calc.bar.sugar + '%"><span></span></div>' +
      '<p class="cf-gauge__meta">' + esc("WHO 상한 " + calc.limits.sugar + "g의 ") + "<b>" + calc.pct.sugar + "%</b>" +
        esc(" · 권고 " + calc.limits.sugarIdeal + "g의 ") + "<b>" + calc.pct.sugarIdeal + "%</b>" +
        esc(" · 남은 여유 " + Core.comma(calc.remaining.sugar) + "g") + "</p>" +
    "</div>";
  }

  function cfSummaryMarkup(calc) {
    if (!calc) return "";
    var warnItems = calc.warnings.map(function (w) {
      return '<li class="cf-warning cf-warning--' + esc(w.level) + '">' + (w.level === "over" ? "⚠️ " : "• ") + esc(w.text) + "</li>";
    }).join("");
    var st = (calc.levels.caffeine === "over" || calc.levels.sugar === "over") ? "over" : (calc.warnings.length ? "caution" : "ok");
    return '<div class="cf-gauges">' + cfGaugeMarkup("caffeine", calc) + cfGaugeMarkup("sugar", calc) + "</div>" +
      (warnItems ? '<ul class="cf-warnings" aria-label="주의 경고">' + warnItems + "</ul>" : "") +
      '<p class="cf-status cf-status--' + st + '">' + esc(calc.statusText) + "</p>" +
      '<p class="cf-basis">기준: ' + esc(calc.group.note) + "</p>";
  }

  function cfRecsMarkup(calc) {
    if (!calc) return "";
    return calc.recs.map(function (r) {
      return '<li class="cf-rec">' +
        '<span class="cf-rec__emoji" aria-hidden="true">' + esc(r.emoji) + "</span>" +
        '<div class="cf-rec__body"><b class="cf-rec__name">' + esc(r.name) + "</b>" +
          '<small class="cf-rec__nut">카페인 ' + r.caffeineMg + "mg · 당류 " + r.sugarG + "g · " + esc(r.unit) + "</small>" +
          '<p class="cf-rec__note">' + esc(r.note) + "</p>" +
          '<p class="cf-rec__why">' + esc(r.why) + "</p></div></li>";
    }).join("");
  }

  function renderCaffeine() {
    if (!modeDataReady("caffeine")) return;
    if (!$("caffeine-pane")) return null;
    html($("cf-group"), cfGroupMarkup(Core.caffeineGroups(), state.cf.group));
    html($("cf-items"), cfItemsMarkup(Core.caffeineItems(), state.cf.picks));
    var calc = cfNow();
    if ($("cf-group-note")) txt($("cf-group-note"), calc.group.note);
    if ($("cf-picked")) html($("cf-picked"), cfPickedMarkup(calc));
    if ($("cf-summary")) html($("cf-summary"), cfSummaryMarkup(calc));
    if ($("cf-recs-head")) txt($("cf-recs-head"), calc.recHeadline);
    if ($("cf-recs")) html($("cf-recs"), cfRecsMarkup(calc));
    var cfText = Core.caffeineText(calc, SITE_URL);
    state.cfText = cfText;
    var cfPrev = $("cf-preview");
    if (cfPrev) { html(cfPrev, cfText ? esc(cfText) : ""); show(cfPrev, !!cfText); }
    return calc;
  }

  function copyCaffeine() {
    var text = state.cfText || Core.caffeineText(cfNow(), SITE_URL);
    if (!text) { toast("복사할 카페인·당류 기록이 없어요"); return; }
    copyToClipboard(text,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  function setCfGroup(id) {
    if (!Core.caffeineGroup(id)) return false;
    state.cf = Core.caffeineNormalize({ group: id, picks: state.cf.picks });
    renderCaffeine();
    return true;
  }

  function addCaffeine(id) {
    if (!Core.caffeineItem(id)) return false;
    var picks = {};
    Object.keys(state.cf.picks).forEach(function (k) { picks[k] = state.cf.picks[k]; });
    var cur = picks[id] || 0;
    if (cur >= Core.CAFFEINE_MAX_QTY) {
      toast("한 항목은 최대 " + Core.CAFFEINE_MAX_QTY + "개까지 담을 수 있어요");
      return false;
    }
    picks[id] = cur + 1;
    state.cf = Core.caffeineNormalize({ group: state.cf.group, picks: picks });
    renderCaffeine();
    return true;
  }

  function removeCaffeine(id) {
    var picks = {};
    Object.keys(state.cf.picks).forEach(function (k) { picks[k] = state.cf.picks[k]; });
    var cur = picks[id] || 0;
    if (!cur) return false;
    if (cur <= 1) delete picks[id]; else picks[id] = cur - 1;
    state.cf = Core.caffeineNormalize({ group: state.cf.group, picks: picks });
    renderCaffeine();
    return true;
  }

  function resetCaffeine() {
    state.cf = Core.caffeineNormalize({ group: "adult", picks: {} });
    renderCaffeine();
    toast("오늘 카페인·당류 기록을 비웠어요");
    return state.cf;
  }

  /* ---------- 야식·간식 칼로리 소모 운동시간 계산기 (workout 모드) ----------
     state.wo(프리셋 메뉴·직접 입력 kcal·체중)를 Core.workoutCalc가
     표준 MET 공식으로 운동별 소요 시간과 한 줄 현실 팩트로 그립니다. */
  function woNow() {
    return Core.workoutCalc(state.wo);
  }

  function woMenuMarkup(list, calc) {
    return list.map(function (m) {
      var on = !calc.useCustom && calc.menu && m.id === calc.menu.id;
      return '<button type="button" class="wo-item' + (on ? " is-active" : "") + '"' +
        ' data-act="wo-menu" data-value="' + esc(m.id) + '" aria-pressed="' + (on ? "true" : "false") + '"' +
        ' aria-label="' + esc(m.name + " " + m.serving + " · 약 " + m.kcal + "kcal" + (on ? " · 선택됨" : "")) + '">' +
        '<span class="wo-item__emoji" aria-hidden="true">' + esc(m.emoji) + '</span>' +
        '<span class="wo-item__body"><b class="wo-item__name">' + esc(m.name) + '</b>' +
        '<small class="wo-item__kcal">' + esc(Core.comma(m.kcal)) + 'kcal</small></span>' +
        '</button>';
    }).join("");
  }

  function woResultMarkup(calc) {
    if (!calc) return "";
    var rows = calc.items.map(function (it) {
      return '<li class="wo-row">' +
        '<span class="wo-row__emoji" aria-hidden="true">' + esc(it.emoji) + '</span>' +
        '<div class="wo-row__body">' +
          '<b class="wo-row__name">' + esc(it.name) + '</b>' +
          '<small class="wo-row__note">' + esc(it.note) + ' · ' + esc(it.met) + ' MET · 분당 ' + esc(it.kcalPerMin) + 'kcal</small>' +
          '<span class="wo-row__bar" aria-hidden="true"><span style="--wo-pct:' + it.barPct + '%"></span></span>' +
        '</div>' +
        '<b class="wo-row__time">' + esc(it.label) + '</b>' +
      '</li>';
    }).join("");
    var sub = calc.useCustom
      ? "직접 입력한 칼로리"
      : esc(calc.menu.serving + (calc.menu.note ? " · " + calc.menu.note : ""));
    return '<article class="wo-result" aria-live="polite">' +
      '<p class="wo-result__kicker">' + (calc.useCustom ? "✏️ 직접 입력" : esc("🍽️ " + calc.menu.name)) + ' · ' + esc(calc.weight) + 'kg 기준</p>' +
      '<p class="wo-result__kcal"><b>' + esc(Core.comma(calc.kcal)) + 'kcal</b><span>' + sub + '</span></p>' +
      '<ul class="wo-rows" aria-label="운동별 소모 시간">' + rows + '</ul>' +
      '<p class="wo-fact" role="status">🔥 ' + esc(calc.fact) + '</p>' +
      '<p class="wo-formula">표준 MET 공식: kcal = MET × 3.5 × 체중(kg) / 200 × 분</p>' +
      '<pre class="wo-preview" aria-label="복사할 문구">' + esc(state.woText) + '</pre>' +
      '<div class="wo-actions">' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="wo-copy">📋 카톡 복사</button>' +
      '</div></article>';
  }

  function renderWorkout() {
    if (!modeDataReady("workout")) return;
    if (!$("workout-pane")) return null;
    var calc = woNow();
    html($("wo-items"), woMenuMarkup(Core.workoutMenus(), calc));
    var wInput = $("wo-weight");
    if (wInput && wInput.value !== String(state.wo.weight)) wInput.value = String(state.wo.weight);
    var cInput = $("wo-custom");
    if (cInput && cInput.value !== String(state.wo.customKcal)) cInput.value = String(state.wo.customKcal);
    if ($("wo-weight-note")) {
      txt($("wo-weight-note"), "기본 " + Core.WORKOUT_DEFAULT_WEIGHT + "kg · " + Core.WORKOUT_WEIGHT_MIN + "~" + Core.WORKOUT_WEIGHT_MAX + "kg 사이로 계산해요");
    }
    state.woText = Core.workoutText(calc, SITE_URL);
    if ($("wo-summary")) html($("wo-summary"), woResultMarkup(calc));
    return calc;
  }

  function setWoMenu(id) {
    if (!Core.workoutMenu(id)) return false;
    state.wo.menu = id;
    state.wo.customKcal = "";
    renderWorkout();
    return true;
  }

  function setWoField(field, raw) {
    var next = raw == null ? "" : String(raw);
    if (field === "weight") {
      if (state.wo.weight === next) return false;   /* blur 시 change 이벤트로 같은 값이 다시 와도 다시 그리지 않음 */
      state.wo.weight = next;
    } else if (field === "customKcal") {
      if (state.wo.customKcal === next) return false;
      state.wo.customKcal = next;
    } else return false;
    renderWorkout();
    return true;
  }

  function copyWo() {
    if (!state.woText) {
      toast("먼저 메뉴를 고르거나 칼로리를 입력해 주세요");
      return;
    }
    copyToClipboard(state.woText,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  /* ---------- 혼밥 난이도별 메뉴·식당 추천 (solo 모드) ----------
     state.sb(레벨/기분·예산)를 Core.soloPool·soloPick이 걸러 하나를 뽑고,
     다시 뽑기 · 카톡 복사 · 오늘 먹음(식사 기록)으로 잇습니다. */
  function soloOptsNow() {
    return { mode: state.sb.mode, level: state.sb.level, mood: state.sb.mood, budget: state.sb.budget };
  }

  function sbChipsMarkup(act, list, current, onAll) {
    return list.map(function (o) {
      var on = !!onAll && o.id === current;
      return '<button type="button" class="sb-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="' + act + '" data-value="' + esc(o.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        (o.emoji ? '<span aria-hidden="true">' + esc(o.emoji) + '</span> ' : "") + esc(o.label) + "</button>";
    }).join("");
  }

  function soloResultMarkup(dish) {
    if (!dish) return "";
    return '<article class="sb-result" aria-live="polite">' +
      '<p class="sb-result__kicker">🍚 ' + esc(Core.soloDishLevelLabel(dish)) + ' · ' + esc(dish.category) + '</p>' +
      '<div class="sb-head">' +
        '<span class="sb-head__emoji" aria-hidden="true">' + esc(dish.emoji) + '</span>' +
        '<div class="sb-head__body"><h3 class="sb-head__name">' + esc(dish.name) + '</h3>' +
          '<p class="sb-head__meta">약 ' + esc(Core.comma(dish.price)) + '원 · 1인 기준 · 혼밥 난이도 ' + esc(Core.soloDishLevelLabel(dish)) + '</p></div>' +
      '</div>' +
      '<dl class="sb-facts">' +
        '<div><dt>식당 유형</dt><dd>' + esc(dish.restaurant) + '</dd></div>' +
        '<div><dt>1인석</dt><dd>' + esc(dish.seat) + '</dd></div>' +
        '<div><dt>주문 방식</dt><dd>' + esc(dish.order) + '</dd></div>' +
        '<div><dt>눈치 안 보는 시간대</dt><dd>' + esc(dish.time) + '</dd></div>' +
      '</dl>' +
      '<p class="sb-tip"><b>🥢 혼밥 팁</b> ' + esc(dish.tip) + '</p>' +
      '<p class="sb-why">' + esc(dish.why) + '</p>' +
      '<pre class="sb-preview" aria-label="복사할 문구">' + esc(state.sbText) + '</pre>' +
      '<div class="sb-actions">' +
        '<button type="button" class="btn btn--primary btn--sm" data-act="sb-again">🔄 다시 뽑기</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="sb-copy">📋 카톡 복사</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="sb-meal">🍚 오늘 먹음</button>' +
      '</div></article>';
  }

  function renderSolo() {
    if (!modeDataReady("solo")) return;
    if (!$("solo-pane")) return;
    html($("sb-level"), sbChipsMarkup("sb-level", Core.soloLevels(), state.sb.level, state.sb.mode === "level"));
    html($("sb-mood"), sbChipsMarkup("sb-mood", Core.soloMoods(), state.sb.mood, state.sb.mode === "mood"));
    html($("sb-budget"), sbChipsMarkup("sb-budget", Core.soloBudgets(), state.sb.budget, true));
    var opts = soloOptsNow();
    var pool = Core.soloPool(opts);
    var count = $("sb-count");
    if (count) {
      count.textContent = pool.length
        ? Core.soloFilterLabel(opts) + " · 지금 조건에 맞는 혼밥 메뉴 " + pool.length + "가지"
        : "이 조건에 맞는 혼밥 메뉴가 없어요. 예산을 ‘전체’로 넓히거나 다른 레벨·기분을 골라 보세요.";
      toggleClass(count, "is-error", !pool.length);
    }
    var cur = state.sb.mode === "level" ? (Core.soloLevel(state.sb.level) || {}).note : (Core.soloMood(state.sb.mood) || {}).desc;
    if ($("sb-note")) txt($("sb-note"), cur || "");
    var slot = $("sb-slot");
    if (!slot) return;
    if (!state.sbResult) {
      html(slot, "");
      show(slot, false);
      return;
    }
    html(slot, soloResultMarkup(state.sbResult));
    show(slot, true);
  }

  function resetSoloPick() {
    state.sbResult = null;
    state.sbText = "";
  }

  function setSoloLevel(id) {
    if (!Core.soloLevel(id)) return false;
    state.sb.mode = "level";
    state.sb.level = id;
    resetSoloPick();
    renderSolo();
    return true;
  }

  function setSoloMood(id) {
    if (!Core.soloMood(id)) return false;
    state.sb.mode = "mood";
    state.sb.mood = id;
    resetSoloPick();
    renderSolo();
    return true;
  }

  function setSoloBudget(id) {
    if (!Core.soloBudget(id)) return false;
    state.sb.budget = id;
    resetSoloPick();
    renderSolo();
    return true;
  }

  function drawSolo(avoidId) {
    var dish = Core.soloPick(soloOptsNow(), Math.random, avoidId || null);
    if (!dish) {
      renderSolo();
      toast("조건에 맞는 혼밥 메뉴를 찾지 못했어요. 예산을 넓혀 보세요");
      return null;
    }
    state.sbResult = dish;
    state.sbText = Core.soloText(dish, soloOptsNow(), SITE_URL);
    renderSolo();
    toast(dish.name + " · " + dish.restaurant + " 추천을 뽑았어요");
    return dish;
  }

  function drawSoloAgain() {
    var prevId = state.sbResult ? state.sbResult.id : null;
    return drawSolo(prevId);
  }

  function copySolo() {
    if (!state.sbText) {
      toast("먼저 혼밥 메뉴를 뽑아 주세요");
      return;
    }
    copyToClipboard(state.sbText,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  /* 오늘 먹음: 추천 메뉴와 연결된 기존 메뉴(MENU_DATA)를 식사 기록 달력에 남깁니다. */
  function soloToMeal() {
    if (!state.sbResult) return false;
    var parts = String(state.sbResult.meal || "").split("/");
    var item = parts.length === 2 ? Core.itemById(parts[0], parts[1]) : null;
    if (!item) return false;
    state.meals = Core.mealAdd(state.meals, item, parts[0], new Date().toISOString());
    saveMeals();
    renderMeals();
    setAppMode("meals");
    revealAppSwitch();
    toast("🍚 " + item.name + "(으)로 오늘 먹음을 식사 기록에 남겼어요");
    return true;
  }

  /* ---------- 냉장고 파먹기 · 재료 조합 추천 (leftover 모드) ----------
     LEFTOVER_DATA(흔한 재료 27종·레시피 71종)를 씁니다. 고른 재료를
     state.lf에 기억해 두고, 매칭률 순으로 레시피를 보여 주면서
     부족한 재료는 앞의 1~2개만 짧게 표시합니다. */
  var LEFTOVER_PAGE = 8;

  function leftoverOptsNow() {
    return { filter: state.lf.filter, kind: state.lf.kind };
  }

  function leftoverGroupMarkup() {
    return Core.leftoverGroups().map(function (g) {
      var chips = g.items.map(function (it) {
        var on = state.lf.selected.indexOf(it.id) > -1;
        return '<button type="button" class="lf-chip' + (on ? " is-on" : "") + '"' +
          ' data-act="lf-ing" data-ing="' + esc(it.id) + '"' +
          ' aria-pressed="' + (on ? "true" : "false") + '">' + esc(it.label) + "</button>";
      }).join("");
      return '<div class="lf-group" data-cat="' + esc(g.id) + '">' +
        '<p class="lf-group__label">' + esc(g.label) +
          (g.hint ? '<small>' + esc(g.hint) + '</small>' : "") + '</p>' +
        '<div class="lf-chips">' + chips + "</div>" +
      "</div>";
    }).join("");
  }

  function lfChoicesMarkup(act, list, current) {
    return list.map(function (o) {
      var on = o.id === current;
      return '<button type="button" class="lf-filter-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="' + act + '" data-value="' + esc(o.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        esc(o.label) + "</button>";
    }).join("");
  }

  function lfTagList(ids, emptyText) {
    if (!ids || !ids.length) return '<span class="lf-tag is-empty">' + esc(emptyText) + "</span>";
    return ids.map(function (id) {
      return '<span class="lf-tag">' + esc(Core.leftoverIngredientLabel(id)) + "</span>";
    }).join("");
  }

  function lfMissingTags(m) {
    if (!m.missing.length) return '<span class="lf-tag lf-tag--ready">없음 — 바로 가능</span>';
    var tags = m.missingTop.map(function (id) {
      return '<span class="lf-tag lf-tag--missing">' + esc(Core.leftoverIngredientLabel(id)) + "</span>";
    }).join("");
    if (m.missingMore) tags += '<span class="lf-tag is-empty">외 ' + m.missingMore + "개</span>";
    return tags;
  }

  function lfStepsMarkup(recipe) {
    var steps = (recipe && recipe.steps) || [];
    return '<ol class="lf-steps">' + steps.map(function (s) {
      return "<li>" + esc(s) + "</li>";
    }).join("") + "</ol>";
  }

  function lfGapClass(gap) {
    if (gap === 0) return "is-ready";
    if (gap === 1) return "is-one";
    if (gap === 2) return "is-two";
    return "is-far";
  }

  function lfGapShort(gap) {
    if (gap === 0) return "바로 가능";
    if (gap === 1) return "1개만 더";
    if (gap === 2) return "2개만 더";
    return gap + "개 부족";
  }

  function leftoverCardMarkup(row) {
    var r = row.recipe;
    var m = row.match;
    var gap = m.missing.length;
    return '<article class="lf-card ' + lfGapClass(gap) + '" data-recipe="' + esc(r.id) + '">' +
      '<div class="lf-card__head">' +
        '<div class="lf-card__title">' +
          '<h4 class="lf-card__name">' + esc(r.name) +
            '<span class="lf-card__kind">' + esc(Core.leftoverKindLabel(r.kind)) + "</span></h4>" +
          '<p class="lf-card__note">' + esc(r.note || "") + "</p>" +
        "</div>" +
        '<span class="lf-rate">' + m.rate + "<small>%</small></span>" +
      "</div>" +
      '<div class="lf-bar" aria-hidden="true"><span style="width:' + m.rate + '%"></span></div>' +
      '<p class="lf-card__meta">' +
        '<span class="pill">' + esc(Core.leftoverTimeLabel(r)) + "</span>" +
        '<span class="pill">' + esc(r.level || "") + "</span>" +
        '<span class="pill pill--kcal">' + esc(Core.leftoverKcalLabel(r)) + "</span>" +
        '<span class="lf-card__count">재료 ' + m.matched.length + "/" + m.needCount + "</span>" +
        '<span class="lf-gap ' + lfGapClass(gap) + '">' + esc(lfGapShort(gap)) + "</span>" +
      "</p>" +
      '<dl class="lf-facts">' +
        "<div><dt>있는 재료</dt><dd>" + lfTagList(m.matched, "없음") + "</dd></div>" +
        "<div><dt>부족한 재료</dt><dd>" + lfMissingTags(m) + "</dd></div>" +
      "</dl>" +
      '<p class="lf-missing-line">' + esc(Core.leftoverMissingLine(r, state.lf.selected)) + "</p>" +
      lfStepsMarkup(r) +
      (r.tip ? '<p class="lf-card__tip">' + esc(r.tip) + "</p>" : "") +
      '<div class="lf-card__actions">' +
        '<button type="button" class="btn btn--ghost btn--share" data-act="lf-copy" data-id="' + esc(r.id) + '">부족 재료·레시피 복사</button>' +
      "</div>" +
    "</article>";
  }

  function leftoverPickMarkup(recipe) {
    if (!recipe) return "";
    var m = Core.leftoverMatch(recipe, state.lf.selected);
    var gap = m.missing.length;
    var head = gap === 0
      ? "지금 재료로 바로 만들 수 있어요"
      : "매칭률 " + m.rate + "% · " + Core.leftoverGapLabel(gap);
    return '<article class="lf-pick">' +
      '<p class="lf-pick__kicker">냉장고 파먹기 · ' + esc(Core.leftoverKindLabel(recipe.kind)) + " · " + esc(head) + "</p>" +
      '<h3 class="lf-pick__name">' + esc(recipe.name) + "</h3>" +
      '<p class="lf-pick__meta">' + esc(Core.leftoverTimeLabel(recipe)) + " · " + esc(recipe.level || "") +
        " · 재료 " + m.matched.length + "/" + m.needCount + " (" + m.rate + "%)" +
        " · " + esc(Core.leftoverKcalLabel(recipe)) + "</p>" +
      '<p class="lf-pick__missing">' + esc(Core.leftoverMissingLine(recipe, state.lf.selected)) + "</p>" +
      lfStepsMarkup(recipe) +
      (recipe.tip ? '<p class="lf-pick__tip">' + esc(recipe.tip) + "</p>" : "") +
      '<div class="lf-card__actions">' +
        '<button type="button" class="btn btn--ghost btn--share" data-act="lf-copy" data-id="' + esc(recipe.id) + '">단톡방·메모로 복사</button>' +
        '<button type="button" class="btn btn--primary" data-act="lf-again">다른 메뉴 뽑기</button>' +
      "</div>" +
    "</article>";
  }

  function leftoverSummaryText() {
    var n = state.lf.selected.length;
    if (!n) return "재료를 하나 이상 고르면 지금 해 먹을 수 있는 레시피부터 순서대로 나옵니다.";
    var c = Core.leftoverCounts(state.lf.selected);
    if (!c.all) return "고른 재료로 만들 수 있는 레시피가 아직 없어요. 재료를 더 골라 보세요.";
    return "재료 " + n + "개 기준 · 바로 가능 " + c.ready + " · 1개만 더 " + c.one +
      " · 1~2개만 더 " + c.two + " (전체 " + c.all + "가지)";
  }

  function renderLeftover() {
    if (!modeDataReady("leftover")) return;
    if (!$("leftover-pane")) return;
    var groups = $("lf-ingredients");
    if (groups) html(groups, leftoverGroupMarkup());
    txt($("lf-count"), "고른 재료 " + state.lf.selected.length + "개");
    var clearBtn = $("lf-reset");
    if (clearBtn) show(clearBtn, state.lf.selected.length > 0);
    var filterBox = $("lf-filter");
    if (filterBox) html(filterBox, lfChoicesMarkup("lf-filter", Core.leftoverFilters(), state.lf.filter));
    var kindBox = $("lf-kind");
    if (kindBox) html(kindBox, lfChoicesMarkup("lf-kind", Core.leftoverKinds(), state.lf.kind));

    var rows = Core.leftoverRank(state.lf.selected, leftoverOptsNow());
    var summary = $("lf-summary");
    if (summary) {
      summary.textContent = leftoverSummaryText();
      toggleClass(summary, "is-error", state.lf.selected.length > 0 && rows.length === 0);
    }
    var shown = state.lf.showAll ? rows : rows.slice(0, LEFTOVER_PAGE);
    var results = $("lf-results");
    if (results) {
      html(results, shown.length
        ? shown.map(leftoverCardMarkup).join("")
        : '<p class="lf-empty">' + (state.lf.selected.length
          ? "이 조건에 맞는 레시피가 없어요. 부족 재료 필터를 ‘전체’로 넓히거나 재료를 더 골라 보세요."
          : "고른 재료로 만들 수 있는 레시피가 여기에 모입니다. 재료를 하나 골라 보세요.") + "</p>");
    }
    var titleN = $("lf-results-n");
    if (titleN) txt(titleN, rows.length ? rows.length + "가지" : "");
    var more = $("lf-more");
    if (more) {
      show(more, rows.length > LEFTOVER_PAGE);
      more.textContent = state.lf.showAll ? "접기" : "나머지 " + (rows.length - LEFTOVER_PAGE) + "개 더 보기";
      more.setAttribute("aria-expanded", state.lf.showAll ? "true" : "false");
    }
    var drawBtn = $("lf-draw-btn");
    if (drawBtn) {
      toggleClass(drawBtn, "is-muted", rows.length === 0);
      drawBtn.textContent = rows.length
        ? "조건에 맞는 " + rows.length + "가지 중 하나 뽑기"
        : "추천 메뉴 하나 뽑기";
    }
    var slot = $("lf-slot");
    if (slot) {
      html(slot, state.lfResult ? leftoverPickMarkup(state.lfResult) : "");
      show(slot, !!state.lfResult);
    }
  }

  function resetLeftoverPick() {
    state.lfResult = null;
    state.lfText = "";
  }

  function toggleLeftoverIngredient(id) {
    if (!Core.leftoverIngredientById(id)) return false;
    var i = state.lf.selected.indexOf(id);
    if (i > -1) state.lf.selected.splice(i, 1);
    else state.lf.selected.push(id);
    resetLeftoverPick();
    state.lf.showAll = false;
    renderLeftover();
    return true;
  }

  function resetLeftover() {
    state.lf.selected = [];
    state.lf.filter = "all";
    state.lf.kind = "all";
    state.lf.showAll = false;
    resetLeftoverPick();
    renderLeftover();
  }

  function setLeftoverFilter(id) {
    if (!Core.leftoverFilterById(id)) return false;
    state.lf.filter = id;
    state.lf.showAll = false;
    resetLeftoverPick();
    renderLeftover();
    return true;
  }

  function setLeftoverKind(id) {
    if (!Core.leftoverKindById(id)) return false;
    state.lf.kind = id;
    state.lf.showAll = false;
    resetLeftoverPick();
    renderLeftover();
    return true;
  }

  function toggleLeftoverMore() {
    state.lf.showAll = !state.lf.showAll;
    renderLeftover();
  }

  function drawLeftover(avoidId) {
    var recipe = Core.leftoverPick(state.lf.selected, leftoverOptsNow(), Math.random, avoidId || null);
    if (!recipe) {
      renderLeftover();
      toast("조건에 맞는 레시피가 없어요. 재료를 더 고르거나 필터를 넓혀 보세요");
      return null;
    }
    state.lfResult = recipe;
    state.lfText = Core.leftoverShareText(recipe, state.lf.selected, SITE_URL);
    renderLeftover();
    toast(recipe.name + " 추천을 뽑았어요");
    return recipe;
  }

  function drawLeftoverAgain() {
    var prevId = state.lfResult ? state.lfResult.id : null;
    return drawLeftover(prevId);
  }

  function copyLeftover(id) {
    var recipe = id ? Core.leftoverRecipeById(id) : state.lfResult;
    if (!recipe) {
      toast("먼저 레시피를 골라 주세요");
      return;
    }
    var text = Core.leftoverShareText(recipe, state.lf.selected, SITE_URL);
    copyToClipboard(text,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  /* ---------- 야식·해장 전용 추천 (night 모드) ----------
     NIGHT_DATA의 상황 5종·장소 3종·예산 3종으로 하나를 뽑고
     다시 뽑기 · 카톡 복사 · 오늘 먹음(식사 기록)으로 잇습니다. */
  function nightOptsNow() {
    return { situation: state.ng.situation, place: state.ng.place, budget: state.ng.budget };
  }

  function nightGroupsMarkup() {
    return Core.nightGroupsView().map(function (g) {
      var chips = g.situations.map(function (s) {
        var on = s.id === state.ng.situation;
        return '<button type="button" class="ng-sit-chip' + (on ? " is-active" : "") + '"' +
          ' data-act="ng-sit" data-value="' + esc(s.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
          (s.emoji ? '<span aria-hidden="true">' + esc(s.emoji) + '</span> ' : "") + esc(s.label) + "</button>";
      }).join("");
      return '<div class="ng-group"><p class="ng-group__label">' + esc(g.label) + '</p>' +
        '<div class="ng-chips">' + chips + "</div></div>";
    }).join("");
  }

  function ngChipsMarkup(act, list, current) {
    return list.map(function (o) {
      var on = o.id === current;
      return '<button type="button" class="ng-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="' + act + '" data-value="' + esc(o.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        (o.emoji ? '<span aria-hidden="true">' + esc(o.emoji) + '</span> ' : "") + esc(o.label) + "</button>";
    }).join("");
  }

  function nightResultMarkup(item) {
    if (!item) return "";
    var sit = Core.nightSituationById(item.situation) || {};
    return '<article class="ng-result" aria-live="polite">' +
      '<p class="ng-result__kicker">' + esc(sit.kicker || "야식·해장") + '</p>' +
      '<div class="ng-head">' +
        '<span class="ng-head__emoji" aria-hidden="true">' + esc(item.emoji) + '</span>' +
        '<div class="ng-head__body"><h3 class="ng-head__name">' + esc(item.name) + '</h3>' +
          '<p class="ng-head__meta">' + esc(Core.nightPlaceLabel(item.place)) + ' · 약 ' + esc(Core.comma(item.price)) +
            '원 · 약 ' + esc(Core.comma(item.kcal)) + 'kcal</p></div>' +
      '</div>' +
      '<dl class="ng-facts">' +
        '<div><dt>상황</dt><dd>' + esc(sit.label || "") + '</dd></div>' +
        '<div><dt>어디서</dt><dd>' + esc(Core.nightPlaceLabel(item.place)) + '</dd></div>' +
        '<div><dt>가격</dt><dd>약 ' + esc(Core.comma(item.price)) + '원 (1인분)</dd></div>' +
        '<div><dt>칼로리</dt><dd>약 ' + esc(Core.comma(item.kcal)) + 'kcal</dd></div>' +
      '</dl>' +
      '<p class="ng-why">' + esc(item.why || "") + '</p>' +
      '<p class="ng-tip"><b>한 줄 팁</b> ' + esc(item.tip || "") + '</p>' +
      '<pre class="ng-preview" aria-label="복사할 문구">' + esc(state.ngText) + '</pre>' +
      '<div class="ng-actions">' +
        '<button type="button" class="btn btn--primary btn--sm" data-act="ng-again">🔄 다시 뽑기</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="ng-copy">📋 카톡 복사</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="ng-meal">🍚 오늘 먹음</button>' +
      '</div></article>';
  }

  function renderNight() {
    if (!modeDataReady("night")) return;
    if (!$("night-pane")) return;
    var groups = $("ng-groups");
    if (groups) html(groups, nightGroupsMarkup());
    var placeBox = $("ng-place");
    if (placeBox) html(placeBox, ngChipsMarkup("ng-place", Core.nightPlaces(), state.ng.place));
    var budgetBox = $("ng-budget");
    if (budgetBox) html(budgetBox, ngChipsMarkup("ng-budget", Core.nightBudgets(), state.ng.budget));
    var opts = nightOptsNow();
    var pool = Core.nightPool(opts);
    var count = $("ng-count");
    if (count) {
      count.textContent = pool.length
        ? Core.nightFilterLabel(opts) + " · 지금 조건에 맞는 메뉴 " + pool.length + "가지"
        : "이 조건에 맞는 메뉴가 없어요. 예산을 넓히거나 다른 상황·장소를 골라 보세요.";
      toggleClass(count, "is-error", !pool.length);
    }
    var sit = Core.nightSituationById(state.ng.situation) || {};
    if ($("ng-hint")) txt($("ng-hint"), (sit.lead || "") + (sit.tip ? " " + sit.tip : ""));
    var slot = $("ng-slot");
    if (!slot) return;
    if (!state.ngResult) {
      html(slot, "");
      show(slot, false);
      return;
    }
    html(slot, nightResultMarkup(state.ngResult));
    show(slot, true);
  }

  function resetNightPick() {
    state.ngResult = null;
    state.ngText = "";
  }

  function setNightSituation(id) {
    if (!Core.nightSituationById(id)) return false;
    state.ng.situation = id;
    resetNightPick();
    renderNight();
    return true;
  }

  function setNightPlace(id) {
    if (!Core.nightPlaceById(id)) return false;
    state.ng.place = id;
    resetNightPick();
    renderNight();
    return true;
  }

  function setNightBudget(id) {
    if (!Core.nightBudgetById(id)) return false;
    state.ng.budget = id;
    resetNightPick();
    renderNight();
    return true;
  }

  function drawNight(avoidId) {
    var item = Core.nightPick(nightOptsNow(), Math.random, avoidId || null);
    if (!item) {
      renderNight();
      toast("조건에 맞는 메뉴를 찾지 못했어요. 예산을 넓혀 보세요");
      return null;
    }
    state.ngResult = item;
    state.ngText = Core.nightText(item, nightOptsNow(), SITE_URL);
    renderNight();
    toast(item.name + " · " + Core.nightPlaceLabel(item.place) + " 추천을 뽑았어요");
    return item;
  }

  function drawNightAgain() {
    var prevId = state.ngResult ? state.ngResult.id : null;
    return drawNight(prevId);
  }

  function copyNight() {
    if (!state.ngText) {
      toast("먼저 야식·해장 메뉴를 뽑아 주세요");
      return;
    }
    copyToClipboard(state.ngText,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
  }

  /* 오늘 먹음: 추천 메뉴와 연결된 기존 메뉴(MENU_DATA)를 식사 기록 달력에 남깁니다. */
  function nightToMeal() {
    if (!state.ngResult) return false;
    var parts = String(state.ngResult.meal || "").split("/");
    var item = parts.length === 2 ? Core.itemById(parts[0], parts[1]) : null;
    if (!item) return false;
    state.meals = Core.mealAdd(state.meals, item, parts[0], new Date().toISOString());
    saveMeals();
    renderMeals();
    setAppMode("meals");
    revealAppSwitch();
    toast("🍚 " + item.name + "(으)로 오늘 먹음을 식사 기록에 남겼어요");
    return true;
  }

  /* ---------- 혈당·나트륨 스파이크 체크 · 저당·저염 대체 추천 (spike 모드) ----------
     MENU_DATA 273종 + NUTRITION_DATA를 쓰는 Core.spikeCheck가 탄수·당류·나트륨을
     초록·노랑·빨강으로 판정하고, 같은 카테고리의 저당·저염 대체 메뉴 3개와
     식사 순서·팁을 돌려줍니다. */
  function spikeMenuOptionsMarkup() {
    return Core.spikeMenuGroups().map(function (g) {
      var opts = g.items.map(function (it) {
        return '<option value="' + esc(it.id) + '"' + (it.id === state.sp.menuId ? " selected" : "") + '>' +
          esc(it.name + " · " + it.group) + "</option>";
      }).join("");
      return '<optgroup label="' + esc(g.label + " " + g.count + "종") + '">' + opts + "</optgroup>";
    }).join("");
  }

  function spSummaryMarkup(check) {
    if (!check) return "";
    var factors = check.factors.map(function (f) {
      return '<div class="sp-factor sp-factor--' + esc(f.level) + '">' +
        '<div class="sp-factor__head"><span class="sp-factor__label">' + esc(f.label) + "</span>" +
        '<b class="sp-factor__value">' + esc(Core.comma(f.value)) + "<small>" + esc(f.unit) + "</small></b></div>" +
        '<div class="sp-factor__bar" role="progressbar" aria-label="' + esc(f.label + " 기준 대비") + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + f.barPct + '"><span style="width:' + f.barPct + '%"></span></div>' +
        '<p class="sp-factor__meta">' + esc(f.emoji + " " + f.levelLabel) + " · " + esc(f.meta) + "</p></div>";
    }).join("");
    var order = check.order.map(function (t, i) {
      return '<li class="sp-order__step"><span class="sp-order__no">' + (i + 1) + "</span>" + esc(t) + "</li>";
    }).join("");
    var tips = check.tips.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
    return '<div class="sp-verdict sp-verdict--' + esc(check.level) + '">' +
        '<span class="sp-verdict__emoji" aria-hidden="true">' + esc(check.emoji) + "</span>" +
        '<div class="sp-verdict__body"><p class="sp-verdict__kicker">혈당·나트륨 스파이크 위험도</p>' +
          '<b class="sp-verdict__headline">' + esc(check.headline) + "</b>" +
          '<p class="sp-verdict__meta">' + esc(check.emoji + " " + check.name + " · " + check.categoryShort + " · " + check.group + " · 약 " + Core.comma(check.kcal) + "kcal · 단백질 " + check.protein + "g") + "</p></div>" +
      "</div>" +
      '<div class="sp-factors" aria-label="기준별 위험도">' + factors + "</div>" +
      '<div class="sp-order-wrap"><p class="sp-order__title">이 순서로 드세요</p><ol class="sp-order">' + order + "</ol></div>" +
      '<div class="sp-tips-wrap"><p class="sp-tips__title">함께 챙기면 좋은 팁</p><ul class="sp-tips">' + tips + "</ul></div>";
  }

  function spAltsMarkup(check) {
    if (!check) return "";
    if (!check.alternatives.length) {
      return '<li class="sp-alt sp-alt--none">지금 메뉴는 탄수·당류·나트륨 모두 초록 구간이에요. 대체 메뉴 없이 그대로 드셔도 괜찮아요.</li>';
    }
    return check.alternatives.map(function (a) {
      return '<li class="sp-alt sp-alt--' + esc(a.level) + '">' +
        '<div class="sp-alt__head">' +
          '<span class="sp-alt__emoji" aria-hidden="true">' + esc(a.emoji) + "</span>" +
          '<div class="sp-alt__body"><b class="sp-alt__name">' + esc(a.name) + "</b>" +
            '<small class="sp-alt__meta">' + esc(a.group + " · 약 " + Core.comma(a.kcal) + "kcal · 단백질 " + a.protein + "g") + "</small></div>" +
          '<span class="sp-alt__badge">' + esc(a.emoji + " " + a.levelLabel) + "</span>" +
        "</div>" +
        '<p class="sp-alt__nums">탄수 ' + a.carb + "g · 당류 " + a.sugarG + "g · 나트륨 " + esc(Core.comma(a.sodiumMg)) + "mg</p>" +
        '<p class="sp-alt__why">' + esc(a.reasonLine || "더 낮은 단계") + "</p>" +
        '<button type="button" class="btn btn--ghost btn--sm sp-alt__btn" data-act="sp-alt" data-id="' + esc(a.id) + '">이 메뉴로 보기</button>' +
      "</li>";
    }).join("");
  }

  function renderSpike() {
    if (!$("spike-pane")) return null;
    var sel = $("sp-menu");
    if (sel) {
      if (!sel._filled) { html(sel, spikeMenuOptionsMarkup()); sel._filled = true; }
      if (String(sel.value) !== String(state.sp.menuId)) sel.value = state.sp.menuId;
    }
    var check = Core.spikeCheck(state.sp.menuId);
    state.spText = check ? Core.spikeText(check, SITE_URL) : "";
    if ($("sp-summary")) html($("sp-summary"), spSummaryMarkup(check));
    if ($("sp-alts")) html($("sp-alts"), spAltsMarkup(check));
    var prev = $("sp-preview");
    if (prev) { html(prev, state.spText ? esc(state.spText) : ""); show(prev, !!state.spText); }
    var copyBtn = $("sp-copy");
    if (copyBtn) copyBtn.disabled = !state.spText;
    return check;
  }

  function setSpMenu(id) {
    if (!Core.spikeCheck(id)) return false;
    state.sp.menuId = id;
    renderSpike();
    syncCoupangReco();
    return true;
  }

  function copySpike() {
    var text = state.spText || Core.spikeText(Core.spikeCheck(state.sp.menuId), SITE_URL);
    if (!text) { toast("먼저 체크할 메뉴를 골라 주세요"); return false; }
    copyToClipboard(text,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 직장인 가성비 점심 & 도시락 구독 비교기 (office 모드) ----------
     월 출근일수·현재 1끼 평균 점심값·도시락 지참 횟수를 넣으면 Core.officeCalc가
     ① 외식 위주 ② 편의점·도시락 구독 혼합 ③ 도시락·밀프렙 지참의 월·연간 식비와
     절약액을 계산하고, 예산에 맞는 가성비 점심 메뉴를 뽑아 줍니다. */
  function officeNow() {
    return Core.officeCalc(state.of);
  }

  function ofChipsMarkup(act, list, current, fmt) {
    return list.map(function (o) {
      var on = String(o.id) === String(current);
      return '<button type="button" class="of-chip' + (on ? " is-active" : "") + '" data-act="' + act + '" data-value="' + esc(o.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        esc(fmt(o)) + "</button>";
    }).join("");
  }

  function ofSummaryMarkup(calc) {
    if (!calc) return "";
    var cards = calc.scenarios.map(function (s) {
      var isBest = calc.bestDiff > 0 && s.id === calc.bestId;
      var diff;
      if (s.id === "eatout") diff = "지금 기준";
      else if (s.monthlyDiff > 0) diff = "월 " + Core.comma(s.monthlyDiff) + "원 절약 (" + s.savedPct + "%) · 연 " + Core.comma(s.yearlyDiff) + "원 절약";
      else if (s.monthlyDiff < 0) diff = "월 " + Core.comma(-s.monthlyDiff) + "원 더 듦";
      else diff = "차이 없음";
      return '<article class="of-card of-card--' + esc(s.id) + (isBest ? " is-best" : "") + '">' +
        '<div class="of-card__head"><span class="of-card__no">' + esc(s.no) + "</span>" +
          '<h4 class="of-card__label">' + esc(s.emoji + " " + s.label) + "</h4>" +
          (isBest ? '<span class="of-card__best">가장 많이 절약</span>' : "") + "</div>" +
        '<p class="of-card__desc">' + esc(s.detail) + "</p>" +
        '<dl class="of-card__facts">' +
          "<div><dt>1끼</dt><dd>약 " + esc(Core.comma(s.perMeal)) + "원</dd></div>" +
          "<div><dt>월 식비</dt><dd>" + esc(Core.comma(s.monthly)) + "원</dd></div>" +
          "<div><dt>연 식비</dt><dd>" + esc(Core.comma(s.yearly)) + "원</dd></div>" +
        "</dl>" +
        '<p class="of-card__diff">' + esc(diff) + "</p>" +
      "</article>";
    }).join("");
    return '<div class="of-verdict">' +
        '<p class="of-verdict__kicker">손익 요약</p>' +
        '<b class="of-verdict__headline">' + esc(calc.headline) + "</b>" +
        (calc.bestDiff > 0
          ? '<p class="of-verdict__meta">현재 ① 외식 위주 월 ' + esc(Core.comma(calc.baseMonthly)) + "원 대비 · 최저시급(" + esc(Core.comma(Core.OFFICE_ASSUME.hourly)) + "원) 기준 연 약 " + calc.hoursYearly + "시간어치</p>"
          : '<p class="of-verdict__meta">① 외식 위주 월 ' + esc(Core.comma(calc.baseMonthly)) + "원 · 다른 방식이 더 비싸면 지금 방식을 유지하세요</p>") +
      "</div>" +
      '<div class="of-cards">' + cards + "</div>";
  }

  function ofMenusMarkup(rows, picked) {
    if (!rows.length) return '<li class="of-menu of-menu--empty">이 예산에 맞는 점심 메뉴가 없어요. 예산을 넓혀 보세요.</li>';
    return rows.map(function (r, i) {
      var on = picked && picked.id === r.id;
      return '<li class="of-menu' + (on ? " is-picked" : "") + '">' +
        '<span class="of-menu__rank" aria-hidden="true">' + (i + 1) + "</span>" +
        '<div class="of-menu__body"><b class="of-menu__name">' + esc(r.emoji + " " + r.name) + "</b>" +
          '<small class="of-menu__meta">' + esc(r.group + " · " + r.priceLabel + " · 약 " + Core.comma(r.kcal) + "kcal · 단백질 " + r.protein + "g · 1,000원당 " + r.kcalPer1000 + "kcal") + "</small></div>" +
      "</li>";
    }).join("");
  }

  function ofPickMarkup(pick, budgetLabel) {
    if (!pick) return "";
    return '<article class="of-pick">' +
      '<p class="of-pick__kicker">오늘의 가성비 점심 · 예산 ' + esc(budgetLabel) + "</p>" +
      '<h4 class="of-pick__name">' + esc(pick.emoji + " " + pick.name) + "</h4>" +
      '<p class="of-pick__meta">' + esc(pick.group + " · " + pick.priceLabel + " · 약 " + Core.comma(pick.kcal) + "kcal · 단백질 " + pick.protein + "g · 1,000원당 " + pick.kcalPer1000 + "kcal") + "</p>" +
      '<p class="of-pick__why">1,000원당 칼로리와 단백질을 함께 본 가성비 점수 ' + pick.valueScore + "점으로 상위권이에요.</p>" +
      '<div class="of-pick__actions"><button type="button" class="btn btn--ghost btn--sm" data-act="of-again">🔄 다른 메뉴 뽑기</button></div>' +
    "</article>";
  }

  function renderOffice() {
    if (!$("office-pane")) return null;
    html($("of-type"), ofChipsMarkup("of-type", Core.OFFICE_TYPES, state.of.type, function (o) { return o.emoji + " " + o.label; }));
    html($("of-prep"), ofChipsMarkup("of-prep", Core.OFFICE_PREPS, state.of.prep, function (o) { return o.label; }));
    html($("of-budget"), ofChipsMarkup("of-budget", Core.OFFICE_BUDGETS, state.of.budget, function (o) { return o.label; }));
    [["of-days", "days"], ["of-avg", "avg"]].forEach(function (p) {
      var el = $(p[0]);
      if (!el) return;
      var focused = typeof document !== "undefined" && document.activeElement === el;
      if (!focused && String(el.value) !== String(state.of[p[1]])) el.value = state.of[p[1]];
    });
    var calc = officeNow();
    var rows = Core.officeValueMenus(state.of.budget, 5);
    if (state.ofPick && !Core.officeValuePool(state.of.budget).some(function (r) { return r.id === state.ofPick.id; })) state.ofPick = null;
    if ($("of-summary")) html($("of-summary"), ofSummaryMarkup(calc));
    if ($("of-assume")) txt($("of-assume"), Core.officeAssumptionsText());
    if ($("of-menus")) html($("of-menus"), ofMenusMarkup(rows, state.ofPick));
    if ($("of-slot")) {
      html($("of-slot"), state.ofPick ? ofPickMarkup(state.ofPick, calc.budget.label) : "");
      show($("of-slot"), !!state.ofPick);
    }
    state.ofText = Core.officeText(calc, state.ofPick, SITE_URL);
    var prev = $("of-preview");
    if (prev) { html(prev, state.ofText ? esc(state.ofText) : ""); show(prev, !!state.ofText); }
    return calc;
  }

  function setOfType(id) {
    var t = Core.officeTypeById(id);
    if (!t) return false;
    state.of.type = id;
    state.of.avg = t.avg;
    renderOffice();
    syncCoupangReco();
    toast(t.emoji + " " + t.label + " 기준 기본 점심값 " + Core.comma(t.avg) + "원을 채웠어요");
    return true;
  }

  function setOfPrep(v) {
    var p = Core.officePrepById(v);
    if (!p) return false;
    state.of.prep = p.id;
    renderOffice();
    return true;
  }

  function setOfBudget(id) {
    var b = Core.officeBudgetById(id);
    if (!b) return false;
    state.of.budget = b.id;
    state.ofPick = null;
    renderOffice();
    return true;
  }

  function setOfField(field, raw) {
    if (!Core.OFFICE_LIMITS || !Core.OFFICE_LIMITS[field]) return false;
    var digits = String(raw == null ? "" : raw).replace(/[^0-9]/g, "");
    if (digits === "") return false; /* 지우는 동안에는 이전 값 유지 */
    var next = Core.officeClampField(field, digits, state.of);
    if (next[field] === state.of[field]) return false;
    state.of = next;
    renderOffice();
    return true;
  }

  function drawOfficeValue(avoidId) {
    var pick = Core.officePickValue(state.of.budget, Math.random, avoidId || null);
    if (!pick) { toast("예산에 맞는 점심 메뉴가 없어요. 예산을 넓혀 보세요"); return null; }
    state.ofPick = pick;
    renderOffice();
    toast(pick.name + " — 오늘의 가성비 점심으로 뽑았어요");
    return pick;
  }

  function drawOfficeValueAgain() {
    return drawOfficeValue(state.ofPick ? state.ofPick.id : null);
  }

  function copyOffice() {
    var text = state.ofText || Core.officeText(officeNow(), state.ofPick, SITE_URL);
    if (!text) { toast("복사할 비교 결과가 없어요"); return false; }
    copyToClipboard(text,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 주간 7일 식단 · 장보기 자동 플래너 (weekplan 모드) ----------
     식사 형태(점심만 / 점심+저녁)·선호 스타일·주간 예산을 받아 Core.weekplanPlan이
     월~일 7일 치 식단을 겹치지 않게 짭니다. 요일 하나만 다시 짜거나, 카톡 요약을
     복사하고, 담은 메뉴의 재료를 장보기 체크리스트에 한 번에 담습니다. */
  function wpChipsMarkup(act, list, current, fmt) {
    return list.map(function (o) {
      var val = o.id != null ? o.id : o.value;
      var on = String(current) === String(val);
      return '<button type="button" class="wp-chip' + (on ? " is-active" : "") + '" data-act="' + act + '" data-value="' + esc(val) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        esc(fmt(o)) + "</button>";
    }).join("");
  }

  function wpMealRowMarkup(label, it) {
    if (!it) {
      return '<div class="wp-meal wp-meal--empty"><span class="wp-meal__tag">' + esc(label) + '</span><div class="wp-meal__body"><b>후보가 없어요</b></div></div>';
    }
    var n = Core.nutritionForMenu(it.id);
    var found = Core.findItemAnywhere(it.id);
    var itCat = found ? found.category.id : "lunch";
    var photo = it.photo
      ? '<img class="wp-meal__photo" src="' + esc(it.photo) + '" alt="" width="64" height="46" loading="lazy" decoding="async">'
      : '<span class="wp-meal__photo wp-meal__photo--none" aria-hidden="true">' + esc(it.emoji || "🍽️") + "</span>";
    return '<div class="wp-meal" data-id="' + esc(it.id) + '">' +
      '<span class="wp-meal__tag">' + esc(label) + "</span>" + photo +
      '<div class="wp-meal__body"><b>' + esc(it.name) + "</b>" +
        "<small>" + esc(it.group) + " · " + esc(Core.priceLabel(it)) + " · " + esc(Core.kcalLabel(it)) + "</small>" +
        (n ? '<small class="wp-meal__macro">단백질 ' + n[0] + "g · 탄수 " + n[1] + "g</small>" : "") +
      "</div>" +
      '<span class="wp-meal__side">' + favBtn(itCat, it, "fav-btn--row") + "</span>" +
    "</div>";
  }

  function wpDayMarkup(d, i, meal) {
    var has = d.items && d.items.length;
    var body = meal === "both"
      ? wpMealRowMarkup("점심", d.lunch) + wpMealRowMarkup("저녁", d.dinner)
      : wpMealRowMarkup("점심", d.lunch);
    return '<li class="wp-day' + (has ? "" : " wp-day--empty") + '">' +
      '<div class="wp-day__head">' +
        '<span class="wp-day__tag"><b>' + esc(d.day) + "</b><small>" + esc(d.monthDay) + "</small></span>" +
        '<button type="button" class="wp-day__again" data-act="wp-redraw" data-index="' + i + '" aria-label="' + esc(d.day) + '요일 식단 다시 짜기" title="이 날만 다시 짜기">다시</button>' +
      "</div>" +
      '<div class="wp-day__meals">' + body + "</div>" +
    "</li>";
  }

  function wpMetricsMarkup(plan) {
    var budgetCls = plan.withinBudget ? " wp-metric--ok" : " wp-metric--over";
    var leftText = plan.budgetLeft >= 0 ? Core.comma(plan.budgetLeft) + "원 남음" : Core.comma(-plan.budgetLeft) + "원 초과";
    return '<div class="wp-metrics">' +
      '<div class="wp-metric wp-metric--main">' +
        '<span class="wp-metric__label">1주 예상 식비</span>' +
        '<p class="wp-metric__value">' + esc(Core.comma(plan.totalMin)) + "~" + esc(Core.comma(plan.totalMax)) + "<small>원</small></p>" +
        '<span class="wp-metric__hint">평균 ' + esc(Core.comma(plan.totalMid)) + "원</span>" +
      "</div>" +
      '<div class="wp-metric' + budgetCls + '">' +
        '<span class="wp-metric__label">주간 예산</span>' +
        '<p class="wp-metric__value">' + esc(Core.comma(plan.budget)) + "<small>원</small></p>" +
        '<span class="wp-metric__hint">' + esc(leftText) + "</span>" +
      "</div>" +
      '<div class="wp-metric">' +
        '<span class="wp-metric__label">한 끼 평균 칼로리</span>' +
        '<p class="wp-metric__value">' + esc(Core.comma(plan.avgKcal)) + "<small>kcal</small></p>" +
        '<span class="wp-metric__hint">' + (plan.meal === "both" ? "하루 약 " + esc(Core.comma(plan.dayAvgKcal)) + "kcal · " : "") + "단백질 " + plan.avgProtein + "g</span>" +
      "</div>" +
    "</div>";
  }

  function renderWeekplan() {
    if (!$("weekplan-pane")) return null;
    if ($("wp-meal")) html($("wp-meal"), wpChipsMarkup("wp-meal", Core.WEEKPLAN_MEALS, state.wp.meal, function (o) { return o.label; }));
    if ($("wp-style")) html($("wp-style"), wpChipsMarkup("wp-style", Core.WEEKPLAN_STYLES, state.wp.style, function (o) { return o.emoji + " " + o.label; }));
    if ($("wp-budget")) html($("wp-budget"), wpChipsMarkup("wp-budget", Core.WEEKPLAN_BUDGETS, state.wp.budget, function (o) { return o.label; }));
    var input = $("wp-budget-input");
    if (input) {
      var focused = typeof document !== "undefined" && document.activeElement === input;
      if (!focused && String(input.value) !== String(state.wp.budget)) input.value = state.wp.budget;
    }
    var hint = $("wp-hint");
    if (hint) {
      var st = Core.weekplanStyleById(state.wp.style);
      txt(hint, (st ? st.desc + ". " : "") + "예산은 가격 범위 중간값 기준으로, 예산 안에서 스타일에 맞는 메뉴를 골라 겹치지 않게 채워요.");
    }
    var slot = $("wp-slot");
    if (!slot) return null;
    var plan = state.wpPlan;
    if (!plan) { html(slot, ""); show(slot, false); return null; }
    if (!state.wpText) state.wpText = Core.weekplanText(plan, SITE_URL);
    var rows = plan.days.map(function (d, i) { return wpDayMarkup(d, i, plan.meal); }).join("");
    var budgetNote = plan.withinBudget
      ? '<p class="wp-card__budget wp-card__budget--ok">주간 예산 ' + esc(Core.comma(plan.budget)) + "원 안에서 짰어요 · " + esc(Core.comma(plan.budgetLeft)) + "원 남음</p>"
      : '<p class="wp-card__budget wp-card__budget--over">예산 ' + esc(Core.comma(plan.budget)) + "원보다 평균 " + esc(Core.comma(Math.abs(plan.budgetLeft))) + "원 많아요. 예산을 올리거나 스타일을 바꿔 보세요.</p>";
    html(slot,
      '<section class="wp-card" aria-label="' + esc(plan.label) + " 7일 " + esc(plan.mealLabel) + ' 식단">' +
        '<div class="wp-card__head">' +
          '<p class="wp-card__kicker">📅 ' + esc(plan.label) + " 7일 식단 · " + esc(plan.mealLabel) + "</p>" +
          '<span class="wp-card__range">' + esc(plan.range) + "</span>" +
          '<button type="button" class="linkbtn" data-act="wp-close">닫기</button>' +
        "</div>" +
        wpMetricsMarkup(plan) +
        '<p class="wp-card__cond">' + esc(plan.styleLabel) + " · " + esc(plan.mealLabel) + " · 겹치지 않게 7일</p>" +
        budgetNote +
        '<ol class="wp-days">' + rows + "</ol>" +
        (plan.shortfall ? '<p class="wp-card__note">조건에 맞는 후보가 적어 ' + plan.count + "끼만 채웠어요. 예산이나 스타일을 조금 풀어 보세요.</p>" : "") +
        '<pre class="wp-card__preview" id="wp-preview" aria-label="복사할 문구">' + esc(state.wpText) + "</pre>" +
        '<div class="wp-card__actions">' +
          '<button type="button" class="btn btn--primary btn--sm" data-act="wp-copy">📋 카톡 요약 복사</button>' +
          '<button type="button" class="btn btn--ghost btn--sm" data-act="wp-shop">🛒 장보기 체크리스트에 담기</button>' +
          '<button type="button" class="btn btn--ghost btn--sm" data-act="wp-draw">전체 다시 짜기</button>' +
        "</div>" +
      "</section>"
    );
    show(slot, true);
    return plan;
  }

  function setWpOption(field, value) {
    if (field === "meal") {
      if (!Core.weekplanMealById(value)) return false;
      state.wp.meal = value;
    } else if (field === "style") {
      if (!Core.weekplanStyleById(value)) return false;
      state.wp.style = value;
    } else if (field === "budget") {
      var n = parseInt(value, 10);
      if (!isFinite(n)) return false;
      state.wp.budget = Math.min(Core.WEEKPLAN_BUDGET_LIMITS.max, Math.max(Core.WEEKPLAN_BUDGET_LIMITS.min, n));
    } else return false;
    if (state.wpPlan) drawWeekplan(); else renderWeekplan();
    return true;
  }

  function setWpBudget(raw) {
    var next = Core.weekplanClampField("budget", raw, state.wp);
    if (next.budget === state.wp.budget) return false;
    state.wp.budget = next.budget;
    if (state.wpPlan) drawWeekplan(); else renderWeekplan();
    return true;
  }

  function drawWeekplan() {
    var plan = Core.weekplanPlan({
      meal: state.wp.meal, style: state.wp.style, budget: state.wp.budget,
      excludeIds: recentExcludeIds()
    }, new Date(), Math.random);
    state.wpPlan = plan;
    state.wpText = Core.weekplanText(plan, SITE_URL);
    renderWeekplan();
    syncCoupangReco();
    if (!plan.count) {
      toast("조건에 맞는 메뉴가 없어요. 예산이나 스타일을 바꿔 보세요");
    } else if (plan.shortfall) {
      toast("후보가 적어 " + plan.count + "끼만 채웠어요");
    } else if (!plan.withinBudget) {
      toast("예산 안에 들어오는 조합이 없어 가장 저렴하게 짰어요 · 평균 " + Core.comma(plan.totalMid) + "원");
    } else {
      toast("7일 " + plan.mealLabel + " 식단을 짰어요 · 평균 " + Core.comma(plan.totalMid) + "원");
    }
    return plan;
  }

  function redrawWeekplan(index) {
    if (!state.wpPlan || isNaN(index)) return;
    state.wpPlan = Core.weekplanRedrawDay(state.wpPlan, index, {
      meal: state.wp.meal, style: state.wp.style, budget: state.wp.budget,
      excludeIds: recentExcludeIds()
    }, Math.random);
    state.wpText = Core.weekplanText(state.wpPlan, SITE_URL);
    renderWeekplan();
    syncCoupangReco();
    var day = state.wpPlan.days[index];
    if (!day) return;
    var names = (day.items || []).map(function (it) { return it.name; });
    toast(day.day + "요일은 " + (names.length ? names.join(" · ") + " " + roParticle(names[names.length - 1]) : "후보 없음") + " 바꿨어요");
  }

  function clearWeekplan() {
    if (!state.wpPlan && !state.wpText) return;
    state.wpPlan = null;
    state.wpText = "";
    renderWeekplan();
    syncCoupangReco();
  }

  function copyWeekplan() {
    var text = state.wpText || (state.wpPlan ? Core.weekplanText(state.wpPlan, SITE_URL) : "");
    if (!text) { toast("먼저 7일 식단을 짜 주세요"); return false; }
    copyToClipboard(text,
      "복사했어요. 카톡이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 선택해 주세요");
    return true;
  }

  function addShopWeekplan() {
    if (!state.wpPlan || !state.wpPlan.count) { toast("먼저 7일 식단을 짜 주세요"); return 0; }
    var n = 0;
    state.wpPlan.days.forEach(function (d) {
      (d.items || []).forEach(function (it) {
        var found = Core.findItemAnywhere(it.id);
        if (shopMenuAdd(it, found ? found.category.id : "")) n++;
      });
    });
    saveShopping();
    if (state.appMode !== "shopping") setAppMode("shopping"); else renderShopping();
    var total = shopEntriesNow().length;
    toast(n
      ? "7일 식단 메뉴 " + n + "개를 장보기 목록에 담았어요 · 재료 " + total + "가지"
      : "이미 장보기 목록에 있는 메뉴예요");
    return n;
  }

  /* ---------- 배달앱 쿠폰 · 배달팁 실결제 역산기 (coupon 모드) ----------
     음식 가격·배달팁·포장 할인과 쿠폰 최대 4장(정액 / 정률·최대 한도 / 최소주문)을
     받아 Core.couponCalc가 실결제 금액·할인율 순으로 후보를 줄 세웁니다. */
  function couponNow() {
    return Core.couponCalc(state.cp);
  }

  function cpPickupChipsMarkup() {
    return Core.COUPON_TYPES.map(function (t) {
      var on = state.cp.pickupType === t.id;
      return '<button type="button" class="cp-chip' + (on ? " is-active" : "") + '" data-act="cp-pickup-type" data-value="' + esc(t.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(t.label) + "</button>";
    }).join("");
  }

  function cpCouponRowMarkup(c, i) {
    var isPct = c.type === "percent";
    var typeBtns = Core.COUPON_TYPES.map(function (t) {
      var on = c.type === t.id;
      return '<button type="button" class="cp-chip cp-chip--sm' + (on ? " is-active" : "") + '" data-act="cp-coupon-type" data-index="' + i + '" data-value="' + esc(t.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(t.label) + "</button>";
    }).join("");
    return '<div class="cp-coupon" data-index="' + i + '">' +
      '<div class="cp-coupon__head">' +
        '<b class="cp-coupon__no">쿠폰 ' + (i + 1) + "</b>" +
        '<div class="cp-coupon__types" role="group" aria-label="쿠폰 ' + (i + 1) + ' 할인 방식">' + typeBtns + "</div>" +
        '<button type="button" class="cp-coupon__remove" data-act="cp-remove" data-index="' + i + '" aria-label="쿠폰 ' + (i + 1) + ' 빼기">×</button>' +
      "</div>" +
      '<div class="cp-coupon__grid">' +
        '<label class="cp-coupon__field"><span>할인 ' + (isPct ? "(%)" : "(원)") + '</span>' +
          '<input class="cp-input cp-input--sm" id="cp-c' + i + '-value" type="number" inputmode="numeric" min="0" max="' + (isPct ? 100 : 100000) + '" step="' + (isPct ? 1 : 500) + '" value="' + esc(c.value) + '" data-act="cp-coupon-input" data-index="' + i + '" data-field="value" aria-label="쿠폰 ' + (i + 1) + ' 할인"></label>' +
        (isPct
          ? '<label class="cp-coupon__field"><span>최대 한도 (원)</span>' +
            '<input class="cp-input cp-input--sm" id="cp-c' + i + '-max" type="number" inputmode="numeric" min="0" max="100000" step="500" value="' + esc(c.max) + '" data-act="cp-coupon-input" data-index="' + i + '" data-field="max" aria-label="쿠폰 ' + (i + 1) + ' 최대 할인 한도"></label>'
          : "") +
        '<label class="cp-coupon__field"><span>최소 주문 (원)</span>' +
          '<input class="cp-input cp-input--sm" id="cp-c' + i + '-min" type="number" inputmode="numeric" min="0" max="500000" step="1000" value="' + esc(c.minOrder) + '" data-act="cp-coupon-input" data-index="' + i + '" data-field="minOrder" aria-label="쿠폰 ' + (i + 1) + ' 최소 주문금액"></label>' +
      "</div>" +
      '<p class="cp-coupon__meta" id="cp-c' + i + '-meta">' + esc(Core.couponLabel(c)) + "</p>" +
    "</div>";
  }

  function cpSyncCouponInputs() {
    state.cp.coupons.forEach(function (c, i) {
      var map = { value: c.value, max: c.max, min: c.minOrder };
      Object.keys(map).forEach(function (field) {
        var el = $("cp-c" + i + "-" + (field === "minOrder" ? "min" : field));
        if (!el) return;
        var focused = typeof document !== "undefined" && document.activeElement === el;
        if (!focused && String(el.value) !== String(map[field])) el.value = map[field];
      });
    });
  }

  function cpSummaryMarkup(calc) {
    if (!calc) return "";
    var best = calc.best;
    var bestLine = '<div class="cp-verdict">' +
      '<p class="cp-verdict__kicker">가장 싸게 먹는 방법</p>' +
      '<b class="cp-verdict__headline">' + esc(best.label + " · " + Core.comma(best.total) + "원") + "</b>" +
      '<p class="cp-verdict__meta">' + esc("배달 기본 " + Core.comma(calc.reference) + "원 대비 " + Core.comma(calc.bestSaving) + "원 절약" + (best.discountRate > 0 ? " (" + best.discountRate + "% 할인)" : "")) + "</p>" +
    "</div>";
    var rows = calc.options.map(function (o) {
      var rateText = o.discountRate > 0 ? o.discountRate + "% 할인" : (o.discountRate < 0 ? Math.abs(o.discountRate) + "% 더 듦" : "배달 기본과 같음");
      var kindLabel = o.kind === "pickup" ? "포장" : (o.fill ? "최소주문 채우기" : "배달");
      return '<li class="cp-opt-row' + (o.isBest ? " is-best" : "") + " cp-opt-row--" + esc(o.kind) + '">' +
        '<div class="cp-opt-row__head">' +
          '<span class="cp-opt-row__rank" aria-hidden="true">' + o.rank + "</span>" +
          '<div class="cp-opt-row__title"><b>' + esc(o.label) + "</b>" +
            (o.isBest ? '<span class="cp-opt-row__best">최적</span>' : "") +
            "<small>" + esc(kindLabel) + "</small></div>" +
          '<div class="cp-opt-row__pay"><b>' + esc(Core.comma(o.total)) + "원</b><small>" + esc(rateText) + "</small></div>" +
        "</div>" +
        '<p class="cp-opt-row__note">' + esc(o.note) + "</p>" +
      "</li>";
    }).join("");
    return bestLine + '<ol class="cp-opt-list">' + rows + "</ol>";
  }

  function renderCoupon() {
    if (!$("coupon-pane")) return null;
    var ptEl = $("cp-pickup-type");
    if (ptEl && (!ptEl._built || ptEl._type !== state.cp.pickupType)) {
      html(ptEl, cpPickupChipsMarkup());
      ptEl._built = true;
      ptEl._type = state.cp.pickupType;
    }
    [["cp-food", "foodPrice"], ["cp-tip", "tip"], ["cp-pickup-value", "pickupValue"]].forEach(function (p) {
      var el = $(p[0]);
      if (!el) return;
      var focused = typeof document !== "undefined" && document.activeElement === el;
      if (!focused && String(el.value) !== String(state.cp[p[1]])) el.value = state.cp[p[1]];
    });
    var isPct = state.cp.pickupType === "percent";
    txt($("cp-pickup-unit"), isPct ? "%" : "원");
    var pvEl = $("cp-pickup-value");
    if (pvEl) pvEl.setAttribute("max", isPct ? "100" : "200000");
    txt($("cp-pickup-hint"), isPct
      ? "매장에서 포장해 갈 때 음식값의 몇 %를 깎아 주는지 (0~100%)"
      : "매장에서 포장해 갈 때 깎아 주는 금액이에요. 포장은 배달팁이 0원이에요.");
    var wrap = $("cp-coupons");
    if (wrap) {
      var key = state.cp.coupons.map(function (c) { return c.type; }).join(",") + "|" + state.cp.coupons.length;
      if (wrap._key !== key || !wrap.innerHTML) {
        html(wrap, state.cp.coupons.length
          ? state.cp.coupons.map(cpCouponRowMarkup).join("")
          : '<p class="cp-coupons__empty">쿠폰이 없어요. ‘+ 쿠폰 추가’ 버튼으로 배달앱 쿠폰을 넣어 보세요.</p>');
        wrap._key = key;
      }
      cpSyncCouponInputs();
    }
    txt($("cp-coupons-count"), state.cp.coupons.length + "장");
    state.cp.coupons.forEach(function (c, i) { txt($("cp-c" + i + "-meta"), Core.couponLabel(c)); });
    var addBtn = $("cp-add-btn");
    if (addBtn) addBtn.disabled = state.cp.coupons.length >= Core.COUPON_MAX_COUPONS;
    var calc = couponNow();
    if ($("cp-summary")) html($("cp-summary"), cpSummaryMarkup(calc));
    state.cpText = Core.couponText(calc, SITE_URL);
    var prev = $("cp-preview");
    if (prev) { html(prev, state.cpText ? esc(state.cpText) : ""); show(prev, !!state.cpText); }
    return calc;
  }

  function setCpField(field, raw) {
    var next = Core.couponClampField(field, raw, state.cp);
    if (next.foodPrice === state.cp.foodPrice && next.tip === state.cp.tip &&
        next.pickupType === state.cp.pickupType && next.pickupValue === state.cp.pickupValue) {
      return false;
    }
    state.cp = next;
    renderCoupon();
    return true;
  }

  function setCpPickupType(type) {
    if (!Core.COUPON_TYPES.some(function (t) { return t.id === type; })) return false;
    if (state.cp.pickupType === type) return false;
    var next = {};
    Object.keys(state.cp).forEach(function (k) { next[k] = state.cp[k]; });
    next.pickupType = type;
    next.pickupValue = type === "percent" ? 10 : 2000;
    state.cp = Core.couponNormalize(next);
    renderCoupon();
    return true;
  }

  function setCpCouponField(index, field, raw) {
    var i = parseInt(index, 10);
    if (isNaN(i) || i < 0 || i >= state.cp.coupons.length) return false;
    state.cp = Core.couponClampCouponField(i, field, raw, state.cp);
    renderCoupon();
    return true;
  }

  function setCpCouponType(index, type) {
    var i = parseInt(index, 10);
    if (isNaN(i) || i < 0 || i >= state.cp.coupons.length) return false;
    if (type !== "amount" && type !== "percent") return false;
    var c = state.cp.coupons[i];
    if (c.type === type) return false;
    if (type === "percent") {
      c.type = "percent";
      c.value = c.value > 100 ? 10 : c.value;
      c.max = c.max || 5000;
    } else {
      c.type = "amount";
      c.value = c.value <= 100 ? 3000 : c.value;
      c.max = 0;
    }
    state.cp = Core.couponNormalize(state.cp);
    renderCoupon();
    return true;
  }

  function addCpCoupon() {
    if (state.cp.coupons.length >= Core.COUPON_MAX_COUPONS) {
      toast("쿠폰은 최대 " + Core.COUPON_MAX_COUPONS + "장까지 비교할 수 있어요");
      return false;
    }
    state.cp.coupons.push({ type: "amount", value: 3000, max: 0, minOrder: 15000 });
    state.cp = Core.couponNormalize(state.cp);
    renderCoupon();
    toast("쿠폰 " + state.cp.coupons.length + "를 추가했어요");
    return true;
  }

  function removeCpCoupon(index) {
    var i = parseInt(index, 10);
    if (isNaN(i) || i < 0 || i >= state.cp.coupons.length) return false;
    state.cp.coupons.splice(i, 1);
    state.cp = Core.couponNormalize(state.cp);
    renderCoupon();
    toast("쿠폰 " + (i + 1) + "을 뺐어요");
    return true;
  }

  function copyCoupon() {
    var text = state.cpText || Core.couponText(couponNow(), SITE_URL);
    if (!text) { toast("복사할 비교 결과가 없어요"); return false; }
    copyToClipboard(text,
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 냉장고 소비기한 · 장보기 주기 알림기 (expiry 모드) ----------
     자주 사는 재료 30종(EXPIRY_DATA)을 눌러 등록하고, 구매일·보관 방법을 바꾸면
     Core.expiryCalc가 권장 소비기한(D-day)·남은 일수 상태(초록/노랑/빨강)·다음
     장보기 D-day를 다시 계산합니다. 목록은 menuPicker.expiry.v1 에 저장하고,
     곧 만료되는 재료로 냉장고 파먹기 레시피를 매칭해 바로 되는 메뉴를 보여 줍니다. */
  function loadExpiry() {
    var raw = lsGet(LS_EXPIRY);
    if (raw != null) {
      try { state.exItems = Core.expiryNormalize(JSON.parse(raw), new Date()); } catch (e) { state.exItems = []; }
      return;
    }
    state.exItems = [];
  }

  function saveExpiry() {
    lsSet(LS_EXPIRY, JSON.stringify(state.exItems));
  }

  function expiryNow() {
    var calc = Core.expiryCalc(state.exItems, new Date());
    var recs = Core.expiryRecs(calc);
    return { calc: calc, recs: recs };
  }

  function expiryChipsMarkup(tracked) {
    return Core.expiryCategoriesView().map(function (g) {
      var chips = g.items.map(function (it) {
        var on = !!tracked[it.id];
        return '<button type="button" class="ex-chip' + (on ? " is-on" : "") + '" data-act="ex-add-preset" data-id="' + esc(it.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
          '<span class="ex-chip__emoji" aria-hidden="true">' + esc(it.emoji || "🥫") + "</span>" + esc(it.label) +
          (on ? '<span class="ex-chip__on" aria-hidden="true">✓</span>' : "") + "</button>";
      }).join("");
      return '<div class="ex-group"><p class="ex-group__label">' + esc(g.emoji ? g.emoji + " " : "") + esc(g.label) + '</p><div class="ex-chips">' + chips + "</div></div>";
    }).join("");
  }

  function exCustomStorageMarkup() {
    return Core.expiryStorages().map(function (s) {
      var on = state.exCustom.storage === s.id;
      return '<button type="button" class="ex-chip ex-chip--sm' + (on ? " is-on" : "") + '" data-act="ex-custom-storage" data-value="' + esc(s.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        esc((s.emoji ? s.emoji + " " : "") + s.label) + "</button>";
    }).join("");
  }

  function expiryStorageChipsMarkup(r) {
    return Core.expiryStorages().map(function (s) {
      var days = r.days ? r.days[s.id] : null;
      var on = r.storage === s.id;
      var ok = days != null;
      return '<button type="button" class="ex-chip ex-chip--sm ex-store' + (on ? " is-on" : "") + '" data-act="ex-storage" data-id="' + esc(r.id) + '" data-value="' + esc(s.id) + '" aria-pressed="' + (on ? "true" : "false") + '"' + (ok ? "" : " disabled") + '>' +
        esc(s.label) + (ok ? " " + days + "일" : "") + "</button>";
    }).join("");
  }

  function expiryRowMarkup(r) {
    var isCustom = !!r.custom;
    var controls = isCustom
      ? '<span class="ex-item__custom-store">' + esc(r.storageLabel + " " + r.storageDays + "일 · 직접 추가") + "</span>"
      : '<div class="ex-chips" role="group" aria-label="' + esc(r.label) + ' 보관 방법">' + expiryStorageChipsMarkup(r) + "</div>";
    return '<li class="ex-item ex-item--' + esc(r.status) + '" data-id="' + esc(r.id) + '">' +
      '<div class="ex-item__head">' +
        '<span class="ex-item__emoji" aria-hidden="true">' + esc(r.emoji || "🥫") + "</span>" +
        '<div class="ex-item__title">' +
          '<b>' + esc(r.label) + (isCustom ? '<span class="ex-item__badge">직접 추가</span>' : "") + "</b>" +
          "<small>" + esc(r.useByLabel + "까지 · " + r.storageLabel + " " + r.storageDays + "일") + "</small>" +
          '<small class="ex-item__shop">다음 장보기 ' + esc(r.shopLabel) + (r.shopDue ? " · 장보기 시기" : "") + "</small>" +
        "</div>" +
        '<span class="ex-day ex-day--' + esc(r.status) + '"><b>' + esc(r.ddayLabel) + "</b><small>" + esc(r.statusLabel) + "</small></span>" +
        '<button type="button" class="ex-item__remove" data-act="ex-remove" data-id="' + esc(r.id) + '" aria-label="' + esc(r.label) + ' 빼기">×</button>' +
      "</div>" +
      '<div class="ex-item__controls">' +
        '<label class="ex-item__date"><span>구매일</span>' +
          '<input class="ex-date" type="date" value="' + esc(r.bought) + '" data-act="ex-bought" data-id="' + esc(r.id) + '" aria-label="' + esc(r.label) + ' 구매일"></label>' +
        controls +
      "</div>" +
      (r.tip ? '<p class="ex-item__tip">' + esc(r.tip) + "</p>" : "") +
    "</li>";
  }

  function expiryAlertMarkup(calc) {
    if (!calc.rows.length) return "";
    var parts = [];
    if (calc.expiring.length) {
      parts.push('<p class="ex-alert__line ex-alert__line--urgent">⚠ 먼저 먹을 재료: ' + calc.expiring.map(function (r) {
        return esc(r.label + "(" + r.ddayLabel + ")");
      }).join(", ") + "</p>");
    }
    if (calc.shopping.length) {
      parts.push('<p class="ex-alert__line ex-alert__line--shop">🛒 장보기 시기: ' + calc.shopping.map(function (r) {
        return esc(r.label + "(" + r.shopLabel + ")");
      }).join(", ") + "</p>");
    }
    if (!parts.length) {
      var next = null;
      calc.rows.forEach(function (r) { if (r.nextShopDday > 1 && (!next || r.nextShopDday < next.nextShopDday)) next = r; });
      parts.push('<p class="ex-alert__line ex-alert__line--ok">곧 만료되는 재료가 없어요.' + (next ? " 다음 장보기는 " + esc(next.label + " " + next.shopLabel) + "부터예요." : "") + "</p>");
    }
    return parts.join("");
  }

  function expiryRecosMarkup(recs, calc) {
    if (!calc.rows.length) {
      return '<p class="ex-empty ex-empty--reco">재료를 등록하면 지금 있는 재료로 바로 만들 수 있는 메뉴가 여기에 모여요.</p>';
    }
    if (!recs.selectedIds.length) {
      return '<p class="ex-empty ex-empty--reco">등록한 재료 중 냉장고 파먹기 레시피와 연결되는 재료가 없어요. 우유·달걀·두부·김치·식빵·치즈처럼 레시피에 쓰이는 재료를 추가해 보세요.</p>';
    }
    if (!recs.ready.length && !recs.almost.length) {
      return '<p class="ex-empty ex-empty--reco">지금 재료만으로는 바로 되는 메뉴가 없어요. 재료를 몇 가지 더 추가해 보세요.</p>';
    }
    var htmlOut = "";
    recs.ready.slice(0, 4).forEach(function (row) {
      var r = row.recipe;
      var used = row.used.map(function (u) {
        return '<span class="ex-tag ex-tag--' + esc(u.status) + '">' + esc((u.emoji ? u.emoji + " " : "") + u.label + " " + u.ddayLabel) + "</span>";
      }).join("");
      var steps = (r.steps || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("");
      htmlOut += '<article class="ex-reco ex-reco--ready" data-recipe="' + esc(r.id) + '">' +
        '<div class="ex-reco__head"><h4 class="ex-reco__name">' + esc(r.name) + '<span class="ex-reco__badge">바로 가능</span></h4>' +
          '<span class="ex-reco__meta">' + esc(Core.leftoverTimeLabel(r) + " · " + Core.leftoverKcalLabel(r)) + "</span></div>" +
        '<p class="ex-reco__note">' + esc(r.note || "") + "</p>" +
        '<div class="ex-reco__used"><span>쓸 재료</span>' + used + "</div>" +
        '<ol class="ex-reco__steps">' + steps + "</ol>" +
        (r.tip ? '<p class="ex-reco__tip">' + esc(r.tip) + "</p>" : "") +
        '<div class="ex-reco__actions"><button type="button" class="btn btn--ghost btn--sm" data-act="ex-recipe-copy" data-id="' + esc(r.id) + '">조리법 복사</button></div>' +
      "</article>";
    });
    if (recs.almost.length) {
      htmlOut += '<p class="ex-reco__almost-title">1개만 더 있으면 되는 메뉴</p>';
      recs.almost.slice(0, 2).forEach(function (row) {
        var r = row.recipe;
        htmlOut += '<article class="ex-reco ex-reco--almost" data-recipe="' + esc(r.id) + '">' +
          '<div class="ex-reco__head"><h4 class="ex-reco__name">' + esc(r.name) + '<span class="ex-reco__badge ex-reco__badge--almost">1개만 더</span></h4>' +
            '<span class="ex-reco__meta">' + esc(Core.leftoverTimeLabel(r) + " · " + Core.leftoverKcalLabel(r)) + "</span></div>" +
          '<p class="ex-reco__note">' + esc(Core.leftoverMissingLine(r, recs.selectedIds)) + "</p>" +
        "</article>";
      });
    }
    return htmlOut;
  }

  function renderExpiry() {
    if (!modeDataReady("expiry")) return;
    if (!$("expiry-pane")) return null;
    var now = new Date();
    var calc = Core.expiryCalc(state.exItems, now);
    var recs = Core.expiryRecs(calc);
    var tracked = {};
    calc.rows.forEach(function (r) { tracked[r.id] = 1; });
    if ($("ex-quick")) html($("ex-quick"), expiryChipsMarkup(tracked));
    if ($("ex-custom-storage")) html($("ex-custom-storage"), exCustomStorageMarkup());
    var nameInput = $("ex-custom-name");
    if (nameInput && document.activeElement !== nameInput && nameInput.value !== state.exCustom.name) nameInput.value = state.exCustom.name;
    var daysInput = $("ex-custom-days");
    if (daysInput && document.activeElement !== daysInput && String(daysInput.value) !== String(state.exCustom.days)) daysInput.value = state.exCustom.days;
    txt($("ex-count"), calc.rows.length + "개");
    if ($("ex-alert")) html($("ex-alert"), expiryAlertMarkup(calc));
    if ($("ex-list")) html($("ex-list"), calc.rows.map(expiryRowMarkup).join(""));
    show($("ex-empty"), calc.rows.length === 0);
    var summary = $("ex-reco-summary");
    if (summary) {
      summary.textContent = !calc.rows.length
        ? "재료를 등록하면 여기에 바로 되는 메뉴가 모여요."
        : "등록 재료 " + calc.rows.length + "개(레시피 연동 " + recs.selectedIds.length + "개) 기준 · 바로 가능 " + recs.readyCount + " · 1개만 더 " + recs.almostCount;
    }
    if ($("ex-recos")) html($("ex-recos"), expiryRecosMarkup(recs, calc));
    var clearBtn = $("ex-clear-btn");
    if (clearBtn) {
      clearBtn.textContent = state.exClearArmed ? "한 번 더 누르면 비워요" : "목록 비우기";
      clearBtn.disabled = calc.rows.length === 0;
    }
    state.exText = Core.expiryText(calc, recs, SITE_URL);
    var prev = $("ex-preview");
    if (prev) { html(prev, esc(state.exText)); show(prev, calc.rows.length > 0); }
    syncCoupangReco();
    return calc;
  }

  function addExpiryPreset(id) {
    var preset = Core.expiryItemById(id);
    if (!preset) return false;
    var cur = Core.expiryCalc(state.exItems, new Date());
    if (cur.rows.some(function (r) { return r.id === id; })) {
      toast(preset.label + "은(는) 이미 목록에 있어요. 아래에서 구매일·보관 방법을 바꿔 보세요");
      return false;
    }
    state.exClearArmed = false;
    state.exItems = Core.expiryAddItem(state.exItems, { id: id }, new Date());
    saveExpiry();
    renderExpiry();
    var row = Core.expiryCalc(state.exItems, new Date()).rows.filter(function (r) { return r.id === id; })[0];
    toast(preset.label + "을(를) 오늘 산 걸로 등록했어요" + (row ? " · " + row.ddayLabel + " (" + row.useByLabel + "까지)" : ""));
    return true;
  }

  function removeExpiryItem(id) {
    var before = state.exItems.length;
    state.exClearArmed = false;
    state.exItems = Core.expiryRemoveItem(state.exItems, id, new Date());
    if (state.exItems.length === before) return false;
    saveExpiry();
    renderExpiry();
    toast("재료를 뺐어요");
    return true;
  }

  function setExpiryStorage(id, storage) {
    if (!Core.expiryStorageById(storage)) return false;
    state.exClearArmed = false;
    state.exItems = Core.expirySetStorage(state.exItems, id, storage, new Date());
    saveExpiry();
    renderExpiry();
    var row = Core.expiryCalc(state.exItems, new Date()).rows.filter(function (r) { return r.id === id; })[0];
    if (row) toast(row.label + " · " + row.storageLabel + " " + row.storageDays + "일 → " + row.ddayLabel + " (" + row.useByLabel + "까지)");
    return true;
  }

  function setExpiryBought(id, ymd) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(ymd || ""))) { renderExpiry(); return false; }
    state.exClearArmed = false;
    state.exItems = Core.expirySetBought(state.exItems, id, ymd, new Date());
    saveExpiry();
    renderExpiry();
    return true;
  }

  function setExCustomField(field, value) {
    if (field === "name") state.exCustom.name = String(value == null ? "" : value).slice(0, 20);
    else if (field === "storage") { if (!Core.expiryStorageById(value)) return false; state.exCustom.storage = value; }
    else if (field === "days") state.exCustom.days = String(value == null ? "" : value).replace(/[^0-9]/g, "").slice(0, 3);
    else return false;
    renderExpiry();
    return true;
  }

  function addExpiryCustom() {
    var name = String(state.exCustom.name || "").trim();
    if (!name) { toast("직접 추가할 재료 이름을 적어 주세요"); return false; }
    var days = parseInt(state.exCustom.days, 10);
    if (!isFinite(days) || days < 1 || days > 365) { toast("권장 일수는 1~365 사이로 적어 주세요"); return false; }
    var st = state.exCustom.storage;
    state.exClearArmed = false;
    state.exItems = Core.expiryAddItem(state.exItems, { name: name, storage: st, days: days }, new Date());
    saveExpiry();
    state.exCustom.name = "";
    state.exCustom.days = "7";
    renderExpiry();
    var row = Core.expiryCalc(state.exItems, new Date()).rows.filter(function (r) { return r.custom && r.label === name; })[0];
    toast(name + " 추가했어요" + (row ? " · " + row.storageLabel + " " + row.storageDays + "일 · " + row.ddayLabel : ""));
    return true;
  }

  function clearExpiry() {
    if (!state.exItems.length) return false;
    if (!state.exClearArmed) {
      state.exClearArmed = true;
      renderExpiry();
      toast("한 번 더 누르면 등록한 재료를 모두 비워요");
      return false;
    }
    state.exClearArmed = false;
    state.exItems = [];
    saveExpiry();
    renderExpiry();
    toast("소비기한 목록을 비웠어요");
    return true;
  }

  function copyExpiry() {
    var text = state.exText || Core.expiryText(Core.expiryCalc(state.exItems, new Date()), null, SITE_URL);
    if (!state.exItems.length) { toast("복사할 재료가 없어요. 먼저 재료를 등록해 주세요"); return false; }
    copyToClipboard(text,
      "복사했어요. 카톡이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 선택해 주세요");
    return true;
  }

  function copyExpiryBackup() {
    if (!state.exItems.length) { toast("백업할 재료가 없어요. 먼저 재료를 등록해 주세요"); return ""; }
    var json = Core.expiryBackupJson(state.exItems, new Date().toISOString());
    copyToClipboard(json,
      "백업 JSON을 복사했어요. 메모장에 붙여넣어 보관하거나 ‘백업 붙여넣어 불러오기’에 붙여넣으세요",
      "자동 복사가 안 됐어요. 다시 한 번 눌러 주세요");
    return json;
  }

  function importExpiryBackup(rawText) {
    var raw = rawText != null ? rawText : ($("ex-backup-text") ? $("ex-backup-text").value : "");
    var parsed = Core.expiryBackupParse(raw);
    if (!parsed) { toast("불러올 수 없는 내용이에요. 오늘수저에서 복사한 백업 JSON인지 확인해 주세요"); return null; }
    var res = Core.expiryBackupImport(state.exItems, parsed, new Date());
    state.exItems = res.items;
    state.exClearArmed = false;
    saveExpiry();
    state.exBackupText = "";
    if ($("ex-backup-text")) $("ex-backup-text").value = "";
    renderExpiry();
    toast(res.added ? "재료 " + res.added + "개를 불러왔어요" + (res.skipped ? " · 이미 있던 " + res.skipped + "개는 건너뜀" : "") : "이미 목록에 있는 재료예요 (" + res.skipped + "개)");
    return res;
  }

  function copyExpiryRecipe(id) {
    var recipe = Core.leftoverRecipeById(id);
    if (!recipe) return false;
    var calc = Core.expiryCalc(state.exItems, new Date());
    var text = Core.leftoverShareText(recipe, calc.inventoryLeftoverIds, SITE_URL);
    copyToClipboard(text,
      "조리법을 복사했어요. 카톡이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 다시 한 번 눌러 주세요");
    return true;
  }

  /* 전용 페이지(expiry.html)에서 냉장고 파먹기로 넘길 때 페이지를 이동해도
     고른 재료가 남도록 sessionStorage에 잠깐 맡겼다가 메인 앱이 한 번만 꺼내 씁니다. */
  function stashLeftoverHandoff(ids) {
    try {
      if (typeof sessionStorage === "undefined" || !sessionStorage) return;
      sessionStorage.setItem(SS_LF_HANDOFF, JSON.stringify(ids || []));
    } catch (e) { /* 저장소를 막아 둔 브라우저는 무시 */ }
  }

  function takeLeftoverHandoff() {
    try {
      if (typeof sessionStorage === "undefined" || !sessionStorage) return null;
      var raw = sessionStorage.getItem(SS_LF_HANDOFF);
      if (!raw) return null;
      sessionStorage.removeItem(SS_LF_HANDOFF);
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : null;
    } catch (e) { return null; }
  }

  function openLeftoverFromExpiry() {
    var calc = Core.expiryCalc(state.exItems, new Date());
    var ids = calc.inventoryLeftoverIds || [];
    if (!ids.length) { toast("냉장고 파먹기로 넘길 재료가 없어요. 소비기한이 지나지 않은 재료를 먼저 등록해 주세요"); return false; }
    state.lf.selected = ids.slice();
    state.lf.filter = "all";
    state.lf.kind = "all";
    state.lf.showAll = false;
    state.lfResult = null;
    state.lfText = "";
    if (isStandalonePage() && !$("leftover-pane")) stashLeftoverHandoff(ids);
    setAppMode("leftover");
    revealAppSwitch();
    toast("재료 " + ids.length + "개를 냉장고 파먹기에 옮겼어요");
    return true;
  }

  /* ---------- 1인 가구 월 식비 예산 캘린더 · 페이스 체크 (monthbudget 모드) ----------
     월 목표·며칠째·오늘까지 쓴 식비(또는 meals 기록 합산)로 Core.monthBudgetCalc가
     일평균·월말 예상·하루 권장 한도를 계산하고, Core.monthBudgetMenuRecs가 한도 안의
     점심·야식 메뉴를 추천합니다. 목표·쓴 식비·며칠째는 menuPicker.monthbudget.v1 에 저장합니다. */
  function mbOptsNow() {
    return { budget: state.mb.budget, spent: state.mb.spent, day: state.mb.day };
  }

  function mbCalcNow(now) {
    return Core.monthBudgetCalc(mbOptsNow(), now || new Date());
  }

  function loadMonthBudget() {
    var raw = lsGet(LS_MONTHBUDGET);
    if (raw == null) return;
    try {
      var o = JSON.parse(raw);
      if (!o || typeof o !== "object") return;
      var n = Core.monthBudgetNormalize(o, new Date());
      state.mb.budget = n.budget;
      state.mb.spent = n.spent;
      state.mb.day = (o.day === "" || o.day == null) ? "" : n.day;
    } catch (e) { /* 저장값이 깨졌으면 기본값 유지 */ }
  }

  function saveMonthBudget() {
    lsSet(LS_MONTHBUDGET, JSON.stringify({ budget: state.mb.budget, spent: state.mb.spent, day: state.mb.day }));
  }

  function mbChipsMarkup() {
    return Core.MONTHBUDGET_BUDGETS.map(function (o) {
      var on = String(state.mb.budget) === String(o.value);
      return '<button type="button" class="mb-chip' + (on ? " is-active" : "") + '" data-act="mb-budget" data-value="' + esc(o.value) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(o.label) + "</button>";
    }).join("");
  }

  function mbShortMoney(n) {
    if (!n) return "";
    if (n >= 10000) {
      var v = Math.round(n / 1000) / 10;
      return (v % 1 === 0 ? String(v) : v.toFixed(1)) + "만";
    }
    return Core.comma(n);
  }

  function mbSummaryMarkup(calc) {
    var headline, sub;
    if (calc.status === "over") {
      headline = "이미 예산보다 " + Core.comma(calc.spent - calc.budget) + "원 더 썼어요";
      sub = "남은 예산이 없어요 · 남은 " + calc.remainingDays + "일은 지출을 줄여 보세요";
    } else if (calc.diff >= 0) {
      headline = "이 페이스면 월말 " + Core.comma(calc.projected) + "원 · 예산보다 " + Core.comma(calc.diff) + "원 여유";
      sub = "일평균 " + Core.comma(calc.dailyAvg) + "원 · 남은 " + calc.remainingDays + "일 하루 권장 한도 " + Core.comma(calc.dailyLimit) + "원";
    } else {
      headline = "이 페이스면 월말 " + Core.comma(calc.projected) + "원 · 예산보다 " + Core.comma(-calc.diff) + "원 초과";
      sub = "일평균 " + Core.comma(calc.dailyAvg) + "원 · 남은 " + calc.remainingDays + "일 하루 한도 " + Core.comma(calc.dailyLimit) + "원";
    }
    var diffHint = calc.diff >= 0 ? "예산보다 " + Core.comma(calc.diff) + "원 여유" : "예산보다 " + Core.comma(-calc.diff) + "원 초과";
    var paceMeta = calc.paceDiff > 0
      ? "오늘까지 적정선(" + Core.comma(calc.fairShare) + "원)보다 " + Core.comma(calc.paceDiff) + "원 더 썼어요"
      : "오늘까지 적정선(" + Core.comma(calc.fairShare) + "원)보다 " + Core.comma(-calc.paceDiff) + "원 덜 썼어요";
    var fillPct = Math.max(0, Math.min(100, calc.pctSpent));
    var fairPct = Math.max(0, Math.min(100, calc.fairPct));
    return '<div class="mb-verdict mb-verdict--' + esc(calc.status) + '">' +
        '<div class="mb-verdict__head"><span class="mb-verdict__badge">' + esc(calc.statusLabel) + '</span>' +
          '<span class="mb-verdict__kicker">' + esc(calc.monthLabel + " · " + calc.day + "일째") + '</span></div>' +
        '<b class="mb-verdict__headline">' + esc(headline) + '</b>' +
        '<p class="mb-verdict__meta">' + esc(sub) + '</p>' +
      '</div>' +
      '<div class="mb-metrics">' +
        '<div class="mb-metric"><span class="mb-metric__label">월 식비 목표</span><p class="mb-metric__value">' + esc(Core.comma(calc.budget)) + '<small>원</small></p><span class="mb-metric__hint">이번 달 ' + calc.daysInMonth + '일</span></div>' +
        '<div class="mb-metric"><span class="mb-metric__label">오늘까지 쓴 식비</span><p class="mb-metric__value">' + esc(Core.comma(calc.spent)) + '<small>원</small></p><span class="mb-metric__hint">일평균 ' + esc(Core.comma(calc.dailyAvg)) + '원</span></div>' +
        '<div class="mb-metric ' + (calc.diff >= 0 ? 'mb-metric--ok' : 'mb-metric--over') + '"><span class="mb-metric__label">월말 예상 총식비</span><p class="mb-metric__value">' + esc(Core.comma(calc.projected)) + '<small>원</small></p><span class="mb-metric__hint">' + esc(diffHint) + '</span></div>' +
        '<div class="mb-metric"><span class="mb-metric__label">남은 ' + calc.remainingDays + '일 하루 한도</span><p class="mb-metric__value">' + esc(Core.comma(calc.dailyLimit)) + '<small>원</small></p><span class="mb-metric__hint">남은 예산 ' + esc(Core.comma(Math.max(0, calc.remainingBudget))) + '원</span></div>' +
      '</div>' +
      '<div class="mb-gauge">' +
        '<div class="mb-gauge__bar" aria-hidden="true"><span class="mb-gauge__fill mb-gauge__fill--' + esc(calc.status) + '" style="width:' + fillPct + '%"></span><span class="mb-gauge__mark" style="left:' + fairPct + '%"></span></div>' +
        '<p class="mb-gauge__meta">' + esc(paceMeta) + ' · 목표의 ' + calc.pctSpent + '% 사용</p>' +
      '</div>';
  }

  function mbCalendarMarkup(calc, byDay) {
    var heads = ["일", "월", "화", "수", "목", "금", "토"].map(function (w) {
      return '<span class="mb-cal__dow" role="columnheader">' + w + "</span>";
    }).join("");
    var cells = Core.monthBudgetCalendar(calc, byDay).map(function (c) {
      if (!c) return '<span class="mb-day mb-day--blank" aria-hidden="true"></span>';
      var label = c.day + "일" + (c.type === "today" ? " (오늘)" : "") + (c.spend ? " · 약 " + Core.comma(c.spend) + "원" : "");
      return '<span class="mb-day mb-day--' + c.type + '" role="gridcell" aria-label="' + esc(label) + '"><b>' + c.day + "</b>" +
        (c.spend ? '<small class="mb-day__spend">' + esc(mbShortMoney(c.spend)) + "</small>" : "") + "</span>";
    }).join("");
    return '<div class="mb-cal__row mb-cal__row--head" role="row">' + heads + "</div>" +
      '<div class="mb-cal__grid" role="row">' + cells + "</div>";
  }

  function mbRecosMarkup(recs) {
    if (!recs || !recs.rows.length) {
      return '<p class="mb-empty">남은 예산이 없어 지금은 추천할 메뉴가 없어요. 다음 달에는 목표를 새로 잡아 보세요.</p>';
    }
    return recs.rows.map(function (r) {
      var it = r.item;
      var photo = it.photo
        ? '<img class="mb-reco__photo" src="' + esc(it.photo) + '" alt="" width="72" height="52" loading="lazy" decoding="async">'
        : '<span class="mb-reco__photo mb-reco__photo--none" aria-hidden="true">' + esc(it.emoji || "🍽️") + "</span>";
      var note = r.within
        ? "가격 상한까지 한도 안 (기준 " + Core.comma(recs.band) + "원)"
        : "평균 " + Core.comma(Math.round(r.mid)) + "원 · 기준 " + Core.comma(recs.band) + "원 안";
      return '<article class="mb-reco" data-item="' + esc(it.id) + '">' + photo +
        '<div class="mb-reco__body"><div class="mb-reco__top"><h4>' + esc(it.name) + "</h4>" + favBtn(r.category.id, it, "fav-btn--row") + "</div>" +
        '<p class="mb-reco__meta">' + esc(it.group) + " · " + esc(Core.priceLabel(it)) + " · " + esc(Core.kcalLabel(it)) + "</p>" +
        '<p class="mb-reco__fit">' + esc(note) + "</p></div></article>";
    }).join("");
  }

  function renderMonthBudget() {
    if (!$("monthbudget-pane")) return null;
    var now = new Date();
    var calc = mbCalcNow(now);
    var meals = Core.monthBudgetFromMeals(state.meals, now);
    var recs = Core.monthBudgetMenuRecs(calc, { excludeIds: state.mbExclude });
    state.mbRecs = recs;
    if ($("mb-budget")) html($("mb-budget"), mbChipsMarkup());
    var syncInput = function (id, val) {
      var el = $(id);
      if (!el) return;
      if (document.activeElement === el) return;
      if (String(el.value) !== String(val)) el.value = val;
    };
    syncInput("mb-budget-input", state.mb.budget);
    syncInput("mb-spent-input", state.mb.spent);
    syncInput("mb-day-input", state.mb.day === "" ? calc.day : state.mb.day);
    if ($("mb-summary")) html($("mb-summary"), mbSummaryMarkup(calc));
    txt($("mb-cal-title"), calc.monthLabel + " 식비 캘린더");
    if ($("mb-cal")) html($("mb-cal"), mbCalendarMarkup(calc, meals.byDay));
    var note = $("mb-recos-note");
    if (note) {
      if (!calc.dailyLimit) note.textContent = "남은 예산이 없어 지금은 추천할 한도가 없어요.";
      else if (recs.scope === "fallback") note.textContent = "하루 한도 " + Core.comma(calc.dailyLimit) + "원으로는 빠듯해서 가장 저렴한 메뉴를 보여드려요.";
      else if (recs.scope === "meal") note.textContent = "하루 한도 " + Core.comma(calc.dailyLimit) + "원 · 한 끼 약 " + Core.comma(recs.mealCap) + "원 이하 메뉴 " + recs.poolCount + "가지 중에서 골랐어요.";
      else note.textContent = "하루 한도 " + Core.comma(calc.dailyLimit) + "원 안에 드는 메뉴 " + recs.poolCount + "가지 중에서 골랐어요.";
    }
    if ($("mb-recos")) html($("mb-recos"), calc.dailyLimit > 0 ? mbRecosMarkup(recs) : mbRecosMarkup(null));
    var moreBtn = $("mb-more-btn");
    if (moreBtn) moreBtn.disabled = !calc.dailyLimit || recs.poolCount <= recs.count;
    var mealsNote = $("mb-meals-note");
    if (mealsNote) {
      mealsNote.textContent = meals.count
        ? "이번 달 식사 기록 " + meals.count + "끼 · 메뉴 가격 중간값 기준 약 " + Core.comma(meals.total) + "원 (캘린더 날짜별 금액에 반영)"
        : "이번 달 식사 기록이 없어요. 식사 달력에서 ‘오늘 먹음’을 남기면 여기서 합산할 수 있어요.";
    }
    state.mbText = Core.monthBudgetText(calc, recs, SITE_URL);
    var prev = $("mb-preview");
    if (prev) { html(prev, esc(state.mbText)); show(prev, true); }
    syncCoupangReco();
    return calc;
  }

  function setMbBudgetChip(value) {
    var n = parseInt(value, 10);
    if (!isFinite(n)) return false;
    if (n < Core.MONTHBUDGET_LIMITS.budget.min) n = Core.MONTHBUDGET_LIMITS.budget.min;
    if (n > Core.MONTHBUDGET_LIMITS.budget.max) n = Core.MONTHBUDGET_LIMITS.budget.max;
    if (state.mb.budget === n) return false;
    state.mb.budget = n;
    state.mbExclude = [];
    saveMonthBudget();
    renderMonthBudget();
    return true;
  }

  function setMbField(field, raw) {
    var now = new Date();
    var cur = Core.monthBudgetNormalize(mbOptsNow(), now);
    if (field === "day" && String(raw == null ? "" : raw).trim() === "") {
      var changed = !(state.mb.day === "" || state.mb.day == null || state.mb.day === cur.day);
      state.mb.day = "";
      if (changed) { state.mbExclude = []; saveMonthBudget(); renderMonthBudget(); }
      return true;
    }
    if (field !== "budget" && field !== "spent" && field !== "day") return false;
    var next = Core.monthBudgetClampField(field, raw, mbOptsNow(), now);
    if (field === "budget") {
      if (next.budget === cur.budget) return false;
      state.mb.budget = next.budget;
    } else if (field === "spent") {
      if (next.spent === cur.spent) return false;
      state.mb.spent = next.spent;
    } else {
      if (next.day === cur.day && !cur.dayAuto) return false;
      state.mb.day = next.day;
    }
    state.mbExclude = [];
    saveMonthBudget();
    renderMonthBudget();
    return true;
  }

  function mbFromMeals() {
    var meals = Core.monthBudgetFromMeals(state.meals, new Date());
    if (!meals.count) {
      toast("이번 달 식사 기록이 없어요. 식사 달력에서 ‘오늘 먹음’을 먼저 남겨 주세요");
      return false;
    }
    state.mb.spent = meals.total;
    state.mbExclude = [];
    saveMonthBudget();
    renderMonthBudget();
    toast("이번 달 식사 기록 " + meals.count + "끼를 약 " + Core.comma(meals.total) + "원으로 합산했어요");
    return true;
  }

  function copyMonthBudget() {
    var text = state.mbText || Core.monthBudgetText(mbCalcNow(), state.mbRecs, SITE_URL);
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text,
      "복사했어요. 카톡이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  function moreMonthBudget() {
    var calc = mbCalcNow(new Date());
    if (!calc.dailyLimit) { toast("남은 한도가 없어 다른 메뉴를 추천할 수 없어요"); return false; }
    var cur = Core.monthBudgetMenuRecs(calc, { excludeIds: state.mbExclude });
    var curIds = cur.rows.map(function (r) { return r.item.id; });
    var next = state.mbExclude.concat(curIds);
    var probe = Core.monthBudgetMenuRecs(calc, { excludeIds: next });
    var wrapped = probe.rows.some(function (r) { return next.indexOf(r.item.id) > -1; });
    if (!probe.rows.length || wrapped) {
      state.mbExclude = curIds;
      renderMonthBudget();
      toast("더 보여드릴 메뉴가 없어 처음 추천으로 돌아왔어요");
      return false;
    }
    state.mbExclude = next;
    renderMonthBudget();
    toast("다른 메뉴 " + probe.rows.length + "가지를 보여드려요");
    return true;
  }

  /* ---------- 제철 식재료 · 오늘의 제철 메뉴 (seasonal 모드) ----------
     월 칩(1~12월)을 고르면 SEASONAL_DATA에서 그 달의 수산물·채소·과일·
     대표 제철 메뉴·장보기/보관 팁을 보여 줍니다. 고른 달은 menuPicker.seasonal.v1에 저장합니다. */
  function seNow(now) {
    return Core.seasonalMonth(state.se.month, now || new Date());
  }
  function seInfo(now) {
    var base = now || new Date();
    return Core.seasonalMonth(Core.seasonalNormalizeMonth(state.se.month, base), base);
  }
  function loadSeasonal() {
    var raw = lsGet(LS_SEASONAL);
    if (raw == null) return;
    try {
      var o = JSON.parse(raw);
      if (!o || typeof o !== "object") return;
      var m = parseInt(o.month, 10);
      if (isFinite(m) && m >= 1 && m <= 12) state.se.month = m;
    } catch (e) { /* 저장값이 깨졌으면 이번 달 유지 */ }
  }
  function saveSeasonal() {
    lsSet(LS_SEASONAL, JSON.stringify({ month: state.se.month }));
  }
  function seMonthChipsMarkup(cur) {
    return Core.seasonalMonths().map(function (m) {
      var on = m.month === cur;
      var s = Core.seasonalSeasonById(m.season);
      return '<button type="button" class="se-month se-month--' + esc(m.season) + (on ? " is-active" : "") + '"' +
        ' data-act="se-month" data-value="' + m.month + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        '<span class="se-month__num">' + m.month + '월</span>' +
        '<span class="se-month__dot" aria-hidden="true">' + (s ? esc(s.emoji) : "") + '</span></button>';
    }).join("");
  }
  function seGroupMarkup(cls, emoji, label, items) {
    var rows = (items || []).map(function (it) {
      return '<li class="se-item"><b class="se-item__name">' + esc(it.name) + '</b><span class="se-item__note">' + esc(it.note) + '</span></li>';
    }).join("");
    return '<section class="se-group se-group--' + cls + '" aria-label="' + esc(label) + '">' +
      '<h4 class="se-group__title"><span aria-hidden="true">' + emoji + '</span> ' + esc(label) +
      '<small class="se-group__n">' + (items || []).length + '가지</small></h4>' +
      '<ul class="se-items">' + rows + '</ul></section>';
  }
  function seBodyMarkup(info) {
    if (!info) return "";
    var s = Core.seasonalSeasonById(info.season) || { label: "", emoji: "" };
    return '<div class="se-head se-head--' + esc(info.season) + '">' +
        '<span class="se-head__badge">' + esc((s.emoji || "") + " " + s.label + " 제철") + '</span>' +
        '<b class="se-head__title">' + esc(info.month + "월 · " + info.headline) + '</b>' +
      '</div>' +
      '<div class="se-groups">' +
        seGroupMarkup("sea", "🐟", "수산물", info.seafood) +
        seGroupMarkup("veg", "🥬", "채소", info.veg) +
        seGroupMarkup("fruit", "🍓", "과일", info.fruit) +
        seGroupMarkup("dish", "🍽️", "제철 메뉴", info.dishes) +
      '</div>' +
      '<div class="se-tips">' +
        '<div class="se-tip"><span class="se-tip__k">🛒 장보기 포인트</span><p>' + esc(info.shoppingTip) + '</p></div>' +
        '<div class="se-tip"><span class="se-tip__k">🧊 보관 팁</span><p>' + esc(info.storageTip) + '</p></div>' +
      '</div>';
  }
  function renderSeasonal() {
    if (!modeDataReady("seasonal")) return;
    if (!$("seasonal-pane")) return null;
    var info = seInfo(new Date());
    if ($("se-months")) html($("se-months"), seMonthChipsMarkup(info ? info.month : seNow()));
    if ($("se-body")) html($("se-body"), seBodyMarkup(info));
    state.seText = Core.seasonalText(info, MODE_PAGE_URL.seasonal);
    var prev = $("se-preview");
    if (prev) { html(prev, esc(state.seText)); show(prev, true); }
    syncCoupangReco();
    return info;
  }
  function setSeMonth(month) {
    var m = parseInt(month, 10);
    if (!isFinite(m) || m < 1 || m > 12) return false;
    if (state.se.month === m) return false;
    state.se.month = m;
    saveSeasonal();
    renderSeasonal();
    return true;
  }
  function copySeasonal() {
    var text = state.seText || Core.seasonalText(seInfo(new Date()), MODE_PAGE_URL.seasonal);
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }
  function seToShop() {
    var info = seInfo(new Date());
    if (!info) return false;
    var added = 0;
    [].concat(info.seafood || [], info.veg || [], info.fruit || []).forEach(function (it) {
      var label = Core.shoppingNormalizeCustom(it.name);
      if (!label) return;
      var exists = state.shopCustom.indexOf(label) > -1;
      if (!exists) {
        var entries = shopEntriesNow();
        for (var i = 0; i < entries.length; i++) if (entries[i].label === label) exists = true;
      }
      if (exists) return;
      state.shopCustom.push(label);
      added += 1;
    });
    if (!added) { toast("이달 제철 재료가 이미 장보기 목록에 있어요"); return false; }
    saveShopping();
    renderShopping();
    setAppMode("shopping");
    revealAppSwitch();
    toast(info.label + " 제철 재료 " + added + "가지를 장보기 목록에 담았어요");
    return true;
  }

  /* ---------- 술 깨는 시간 · 혈중알코올농도 계산 (alcohol 모드) ----------
     성별·체중·경과 시간·마신 술 잔 수를 Core.alcoholCalc(Widmark 어림값)로 계산해
     예상 혈중알코올농도·0.00%까지 남은 시간·면허 기준까지 남은 시간·알코올 칼로리를 보여 줍니다. */
  function alNow() {
    return Core.alcoholCalc({ sex: state.al.sex, weight: state.al.weight, hours: state.al.hours, drinks: state.al.drinks });
  }
  function alSexChipsMarkup() {
    return (Core.alcoholData().sexes || []).map(function (s) {
      var on = state.al.sex === s.id;
      return '<button type="button" class="al-chip' + (on ? " is-active" : "") + '" data-act="al-sex" data-value="' + esc(s.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        '<span aria-hidden="true">' + esc(s.emoji) + '</span> ' + esc(s.label) + '</button>';
    }).join("");
  }
  function alHourChipsMarkup() {
    var chips = Core.alcoholData().hourChips || [0, 1, 2, 3, 5, 8];
    return chips.map(function (h) {
      var on = Number(state.al.hours) === h;
      return '<button type="button" class="al-chip' + (on ? " is-active" : "") + '" data-act="al-hours" data-value="' + h + '" aria-pressed="' + (on ? "true" : "false") + '">' + (h === 0 ? "지금 막" : h + "시간") + '</button>';
    }).join("");
  }
  function alDrinksMarkup(calc) {
    return Core.alcoholDrinks().map(function (d) {
      var c = state.al.drinks[d.id] || 0;
      var row = null;
      for (var i = 0; i < (calc.drinks || []).length; i++) if (calc.drinks[i].id === d.id) row = calc.drinks[i];
      return '<div class="al-drink' + (c ? " is-on" : "") + '" data-drink="' + esc(d.id) + '">' +
        '<span class="al-drink__emoji" aria-hidden="true">' + esc(d.emoji) + '</span>' +
        '<span class="al-drink__body"><b class="al-drink__name">' + esc(d.name) + '</b>' +
          '<small class="al-drink__note">' + esc(d.note) + (row ? " · " + esc(row.grams.toFixed(1)) + "g · " + esc(Core.comma(Math.round(row.kcal))) + "kcal" : "") + '</small></span>' +
        '<span class="al-drink__ctrl">' +
          '<button type="button" class="al-step" data-act="al-drink-minus" data-id="' + esc(d.id) + '" aria-label="' + esc(d.name) + ' 한 잔 빼기"' + (c ? "" : " disabled") + '>−</button>' +
          '<b class="al-drink__count" aria-live="polite">' + c + '</b>' +
          '<button type="button" class="al-step" data-act="al-drink-plus" data-id="' + esc(d.id) + '" aria-label="' + esc(d.name) + ' 한 잔 더하기">+</button>' +
        '</span></div>';
    }).join("");
  }
  function alSummaryMarkup(calc) {
    var tone = calc.tone || "ok";
    var headline, sub;
    if (calc.status === "none") {
      headline = "아직 마신 술이 없어요";
      sub = "아래에서 마신 술을 눌러 잔 수를 올리면 예상 혈중알코올농도와 깨는 시간을 계산해요.";
    } else if (calc.status === "under") {
      headline = "0.03% 미만이지만 운전은 안 돼요";
      sub = "예상 0.00%까지 약 " + calc.timeToZeroText + " · 술을 마셨다면 계산과 상관없이 운전하지 마세요.";
    } else if (calc.status === "stop") {
      headline = "면허 정지 기준을 넘었어요";
      sub = "0.03% 아래까지 약 " + calc.timeToStopText + " · 0.00%까지 약 " + calc.timeToZeroText;
    } else {
      headline = "면허 취소 기준을 넘었어요";
      sub = "0.08% 아래까지 약 " + calc.timeToRevokeText + " · 0.00%까지 약 " + calc.timeToZeroText;
    }
    var gmax = Core.alcoholData().gaugeMax || 0.15;
    var stopPct = Math.min(100, Math.round((0.03 / gmax) * 1000) / 10);
    var revokePct = Math.min(100, Math.round((0.08 / gmax) * 1000) / 10);
    return '<div class="al-verdict al-verdict--' + esc(tone) + '">' +
        '<span class="al-verdict__kicker">' + esc(calc.sexLabel + " " + calc.weight + "kg · 마신 지 " + calc.hours + "시간") + '</span>' +
        '<b class="al-verdict__bac">' + esc(calc.bac.toFixed(3)) + '<small>%</small></b>' +
        '<span class="al-verdict__badge">' + esc(calc.statusLabel) + '</span>' +
        '<b class="al-verdict__headline">' + esc(headline) + '</b>' +
        '<p class="al-verdict__sub">' + esc(sub) + '</p>' +
      '</div>' +
      '<div class="al-gauge" aria-hidden="true">' +
        '<div class="al-gauge__bar"><span class="al-gauge__fill al-gauge__fill--' + esc(tone) + '" style="width:' + calc.gaugePct + '%"></span>' +
          '<span class="al-gauge__mark" style="left:' + stopPct + '%"><small>0.03</small></span>' +
          '<span class="al-gauge__mark" style="left:' + revokePct + '%"><small>0.08</small></span></div>' +
        '<p class="al-gauge__meta">예상 혈중알코올농도 막대 (0~0.15%) · 0.03% 면허 정지 · 0.08% 면허 취소 기준</p>' +
      '</div>' +
      '<div class="al-metrics">' +
        '<div class="al-metric"><span class="al-metric__label">0.00%까지</span><p class="al-metric__value">' + esc(calc.status === "none" ? "0분" : calc.timeToZeroText) + '</p><span class="al-metric__hint">시간당 0.015%p씩 분해된다고 본 어림값</span></div>' +
        '<div class="al-metric"><span class="al-metric__label">0.03% 아래까지</span><p class="al-metric__value">' + esc(calc.bacRaw > 0.03 ? calc.timeToStopText : "이미 아래") + '</p><span class="al-metric__hint">면허 정지 기준 0.03%</span></div>' +
        '<div class="al-metric"><span class="al-metric__label">섭취 알코올</span><p class="al-metric__value">' + esc(calc.grams) + '<small>g</small></p><span class="al-metric__hint">소주 ' + esc(calc.sojuShots) + '잔 분량</span></div>' +
        '<div class="al-metric"><span class="al-metric__label">알코올 칼로리</span><p class="al-metric__value">' + esc(Core.comma(calc.kcal)) + '<small>kcal</small></p><span class="al-metric__hint">알코올 1g = 7kcal 기준</span></div>' +
      '</div>';
  }
  function alTipsMarkup() {
    var tips = Core.alcoholData().tips || [];
    return tips.map(function (t) {
      return '<li class="al-tip"><span class="al-tip__emoji" aria-hidden="true">' + esc(t.emoji) + '</span><span><b>' + esc(t.title) + '</b> ' + esc(t.text) + '</span></li>';
    }).join("");
  }
  function renderAlcohol() {
    if (!modeDataReady("alcohol")) return;
    if (!$("alcohol-pane")) return null;
    var calc = alNow();
    if ($("al-sex")) html($("al-sex"), alSexChipsMarkup());
    if ($("al-hours")) html($("al-hours"), alHourChipsMarkup());
    var wEl = $("al-weight");
    if (wEl && String(wEl.value) !== String(state.al.weight)) {
      if (typeof document === "undefined" || document.activeElement !== wEl) wEl.value = state.al.weight;
    }
    if ($("al-drinks")) html($("al-drinks"), alDrinksMarkup(calc));
    txt($("al-total"), calc.totalCount + "잔 · " + calc.grams + "g");
    if ($("al-summary")) html($("al-summary"), alSummaryMarkup(calc));
    if ($("al-tips")) html($("al-tips"), alTipsMarkup());
    state.alText = Core.alcoholText(calc, MODE_PAGE_URL.alcohol);
    var prev = $("al-preview");
    if (prev) { html(prev, esc(state.alText)); show(prev, true); }
    syncCoupangReco();
    return calc;
  }
  function setAlSex(sex) {
    sex = sex === "female" ? "female" : "male";
    if (state.al.sex === sex) return false;
    state.al.sex = sex;
    renderAlcohol();
    return true;
  }
  function setAlHours(raw) {
    var h = Core.alcoholClampField("hours", raw, state.al).hours;
    if (state.al.hours === h) return false;
    state.al.hours = h;
    renderAlcohol();
    return true;
  }
  function setAlWeight(raw) {
    var w = Core.alcoholClampField("weight", raw, state.al).weight;
    if (state.al.weight === w) return false;
    state.al.weight = w;
    renderAlcohol();
    return true;
  }
  function changeAlDrink(id, delta) {
    if (!Core.alcoholDrinkById(id)) return false;
    var cur = state.al.drinks[id] || 0;
    var next = cur + (delta > 0 ? 1 : -1);
    var max = Core.alcoholLimits().count.max;
    if (next < 0) next = 0;
    if (next > max) next = max;
    if (next === cur) return false;
    if (next === 0) delete state.al.drinks[id]; else state.al.drinks[id] = next;
    renderAlcohol();
    return true;
  }
  function resetAlcohol() {
    state.al = { sex: "male", weight: 70, hours: 0, drinks: {} };
    renderAlcohol();
    toast("음주 기록을 비웠어요");
    return true;
  }
  function copyAlcohol() {
    var text = state.alText || Core.alcoholText(alNow(), MODE_PAGE_URL.alcohol);
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }
  function alToAnju() { setAppMode("anju"); revealAppSwitch(); return true; }
  function alToNight() { setAppMode("night"); revealAppSwitch(); return true; }

  /* ---------- 회식·술자리 차등 정산 (splitbill 모드) ----------
     1·2·3차 금액과 사람별 '술 마심'·'참석한 차수'를 state.dp에 두고
     Core.splitbillCalc로 차등 정산한 결과를 보여 줍니다. */
  function dpNow() { return Core.splitbillCalc(state.dp); }
  function dpSave() { lsSet(LS_SPLIT, JSON.stringify(state.dp)); }
  /* state.dp를 계산·저장하기 좋은 모양으로 정리합니다(금액은 숫자 문자만). */
  function dpStateClean() {
    var n = Core.splitNormalize(state.dp);
    state.dp = {
      people: n.people, names: n.names, drink: n.drink, attend: n.attend,
      rounds: n.rounds.map(function (r) {
        return { on: r.on, food: r.food ? String(r.food) : "", drink: r.drink ? String(r.drink) : "" };
      })
    };
    return state.dp;
  }
  function dpLoad() {
    var raw = lsGet(LS_SPLIT);
    if (raw == null) return;
    try {
      var o = JSON.parse(raw);
      if (!o || typeof o !== "object") return;
      var n = Core.splitNormalize(o);
      state.dp = {
        people: n.people, names: n.names, drink: n.drink, attend: n.attend,
        rounds: n.rounds.map(function (r) {
          return { on: r.on, food: r.food ? String(r.food) : "", drink: r.drink ? String(r.drink) : "" };
        })
      };
    } catch (e) { /* 저장값이 깨졌으면 기본 예시 유지 */ }
  }
  function dpPeopleMarkup(calc) {
    return calc.rows.map(function (p) {
      var att = [0, 1, 2].map(function (r) {
        var on = !!p.attend[r];
        return '<button type="button" class="dp-att-chip' + (on ? " is-on" : "") + '" data-act="dp-attend" data-person="' + p.index + '" data-round="' + r + '" aria-pressed="' + (on ? "true" : "false") + '">' + (r + 1) + '차</button>';
      }).join("");
      var nameVal = state.dp.names[p.index] || "";
      return '<div class="dp-person' + (p.drink ? " is-drinker" : " is-nondrink") + '" data-person="' + p.index + '">' +
        '<span class="dp-person__no" aria-hidden="true">' + (p.index + 1) + '</span>' +
        '<input class="dp-name" id="dp-name-' + p.index + '" type="text" maxlength="10" placeholder="' + (p.index + 1) + '번" value="' + esc(nameVal) + '" data-act="dp-name" data-person="' + p.index + '" aria-label="' + (p.index + 1) + '번 이름">' +
        '<button type="button" class="dp-drink-chip' + (p.drink ? " is-on" : "") + '" data-act="dp-drink" data-person="' + p.index + '" aria-pressed="' + (p.drink ? "true" : "false") + '">' + (p.drink ? "🍺 술 마심" : "🥤 안 마심") + '</button>' +
        '<div class="dp-attend" role="group" aria-label="' + esc(p.label) + ' 참석 차수">' + att + '</div>' +
      '</div>';
    }).join("");
  }
  function dpPresetChips(list, rd) {
    return list.map(function (it) {
      var add = it.per === "person" ? it.price * Math.max(1, rd.attendeeCount) : it.price;
      var price = it.per === "person" ? Core.comma(it.price) + "원 ×" + Math.max(1, rd.attendeeCount) + "명" : Core.comma(it.price) + "원";
      var title = (it.per === "person" ? "참석 " + Math.max(1, rd.attendeeCount) + "명 기준 " : "") + Core.comma(add) + "원이 더해져요";
      return '<button type="button" class="dp-preset" data-act="dp-preset" data-id="' + esc(it.id) + '" title="' + esc(title) + '">' +
        '<span class="dp-preset__emoji" aria-hidden="true">' + esc(it.emoji || "") + '</span>' + esc(it.name) +
        ' <small>' + esc(price) + '</small></button>';
    }).join("");
  }
  function dpRoundsMarkup(calc) {
    return calc.rounds.map(function (rd) {
      var raw = state.dp.rounds[rd.index] || { on: rd.on, food: "", drink: "" };
      var foodVal = raw.food == null ? "" : String(raw.food);
      var drinkVal = raw.drink == null ? "" : String(raw.drink);
      var all = Core.splitPresets(rd.id);
      var foods = all.filter(function (x) { return x.kind === "food"; });
      var drinks = all.filter(function (x) { return x.kind === "drink"; });
      var note = rd.on && rd.note ? '<p class="dp-round__note">' + esc(rd.note) + '</p>' : "";
      var presets = rd.on ? (
        '<div class="dp-presets">' +
          '<p class="dp-presets__label">빠른 금액 — 누르면 더해져요</p>' +
          '<div class="dp-presets__group" role="group" aria-label="' + esc(rd.label) + ' 음식·안주 빠른 금액">' + dpPresetChips(foods, rd) + '</div>' +
          (drinks.length ? '<div class="dp-presets__group" role="group" aria-label="' + esc(rd.label) + ' 술·주류 빠른 금액">' + dpPresetChips(drinks, rd) + '</div>' : "") +
        '</div>') : "";
      return '<section class="dp-round' + (rd.on ? "" : " is-off") + '" aria-labelledby="dp-round-title-' + rd.index + '">' +
        '<div class="dp-round__head">' +
          '<label class="dp-round__toggle" for="dp-round-on-' + rd.index + '">' +
            '<input type="checkbox" id="dp-round-on-' + rd.index + '" data-act="dp-round-on" data-round="' + rd.index + '"' + (rd.on ? " checked" : "") + '>' +
            '<span class="dp-round__emoji" aria-hidden="true">' + esc(rd.emoji || "") + '</span>' +
            '<b id="dp-round-title-' + rd.index + '">' + esc(rd.title) + '</b>' +
          '</label>' +
          '<span class="dp-round__total" id="dp-round-total-' + rd.index + '">' + Core.comma(rd.total) + '원</span>' +
        '</div>' +
        (rd.on ? '<div class="dp-round__fields">' +
          '<label class="dp-field" for="dp-round-' + rd.index + '-food"><span class="dp-field__label">🍽️ 음식·안주 <small>(원)</small></span>' +
            '<input class="dp-input" id="dp-round-' + rd.index + '-food" type="number" inputmode="numeric" min="0" max="9999999" step="1000" placeholder="0" value="' + esc(foodVal) + '" data-act="dp-amount" data-round="' + rd.index + '" data-kind="food" aria-label="' + esc(rd.label) + ' 음식·안주 금액"></label>' +
          '<label class="dp-field" for="dp-round-' + rd.index + '-drink"><span class="dp-field__label">🍺 술·주류 <small>(원)</small></span>' +
            '<input class="dp-input" id="dp-round-' + rd.index + '-drink" type="number" inputmode="numeric" min="0" max="9999999" step="1000" placeholder="0" value="' + esc(drinkVal) + '" data-act="dp-amount" data-round="' + rd.index + '" data-kind="drink" aria-label="' + esc(rd.label) + ' 술·주류 금액"></label>' +
        '</div>' : "") +
        note + presets +
      '</section>';
    }).join("");
  }
  function dpSummaryMarkup(calc) {
    if (!calc.total) {
      return '<div class="dp-empty"><b>아직 차수 금액이 없어요</b><p>위에서 참석 차수를 체크하고 1·2·3차 금액을 넣으면 각자 낼 금액을 바로 계산해요.</p></div>';
    }
    var roundLines = calc.rounds.filter(function (rd) { return rd.on; }).map(function (rd) {
      var detail = [];
      if (rd.attendeeCount) {
        detail.push("참석 " + rd.attendeeCount + "명 · 음식 1인 " + Core.comma(Math.round(rd.foodPer)) + "원");
        if (rd.drink > 0) {
          detail.push(rd.drinkerCount > 0
            ? "술 " + rd.drinkerCount + "명 · 1인 " + Core.comma(Math.round(rd.drinkPer)) + "원"
            : "술 마신 사람 없음 → 참석자끼리 1인 " + Core.comma(Math.round(rd.drinkPer)) + "원");
        }
      }
      return '<li class="dp-rline' + (rd.unfilled ? " is-warn" : "") + '"><b>' + esc(rd.label + " " + Core.comma(rd.total) + "원") + '</b><span>' + esc(detail.join(" · ")) + '</span>' +
        (rd.unfilled ? '<em>참석자가 없어 나뉘지 않았어요</em>' : "") + '</li>';
    }).join("");
    var rows = calc.rows.map(function (p) {
      var tags = (p.drink ? '<em class="dp-tag dp-tag--drink">🍺 술</em>' : '<em class="dp-tag">🥤 안 마심</em>') +
        (p.attendRounds.length ? '<em class="dp-tag">' + p.attendRounds.join("·") + '차 참석</em>' : '<em class="dp-tag">참석 없음</em>') +
        (p.late ? '<em class="dp-tag dp-tag--late">늦게 합류</em>' : "") +
        (p.earlyLeave ? '<em class="dp-tag dp-tag--early">먼저 이탈</em>' : "");
      var bd = p.breakdown.length ? p.breakdown.map(function (b) {
        return b.label + " " + Core.comma(b.total) + "원";
      }).join(" · ") : "참석한 차수 없음";
      return '<li class="dp-row' + (p.drink ? "" : " dp-row--nondrink") + '">' +
        '<div class="dp-row__who"><b class="dp-row__name">' + esc(p.label) + '</b><span class="dp-row__tags">' + tags + '</span></div>' +
        '<span class="dp-row__bd">' + esc(bd) + '</span>' +
        '<b class="dp-row__amt">' + Core.comma(p.amount) + '<small>원</small></b>' +
      '</li>';
    }).join("");
    var compare = calc.hasNonDrinker
      ? '<div class="dp-compare">' +
          '<div class="dp-compare__cell"><span>술 마신 ' + calc.drinkerCount + '명 평균</span><b>' + Core.comma(calc.avgDrinker) + '<small>원</small></b></div>' +
          '<div class="dp-compare__cell"><span>안 마신 ' + calc.nonDrinkerCount + '명 평균</span><b>' + Core.comma(calc.avgNonDrinker) + '<small>원</small></b></div>' +
          '<div class="dp-compare__cell dp-compare__cell--diff"><span>1인 차이</span><b>' + Core.comma(Math.abs(calc.diff)) + '<small>원</small></b></div>' +
        '</div>'
      : "";
    var flags = [];
    if (calc.hasLate) flags.push("늦게 온 사람");
    if (calc.hasEarlyLeave) flags.push("먼저 간 사람");
    var unalloc = calc.unallocatedTotal > 0
      ? '<p class="dp-warn">⚠️ 참석자가 없는 차수의 ' + Core.comma(calc.unallocatedTotal) + '원은 아직 나뉘지 않았어요. 참석 차수를 확인해 주세요.</p>'
      : "";
    return '<div class="dp-verdict">' +
        '<span class="dp-verdict__kicker">' + calc.people + '명 · ' + calc.activeRounds.length + '차 · ' + (flags.length ? flags.join("·") + " 자동 반영" : "차수 참석 자동 반영") + '</span>' +
        '<b class="dp-verdict__total">' + Core.comma(calc.total) + '<small>원</small></b>' +
        '<span class="dp-verdict__sub">1인 평균 ' + Core.comma(calc.perHead) + '원 · 음식 ' + Core.comma(calc.foodTotal) + '원 · 술 ' + Core.comma(calc.drinkTotal) + '원</span>' +
      '</div>' +
      '<ul class="dp-rlines" aria-label="차수별 나누기">' + roundLines + '</ul>' +
      compare +
      '<ol class="dp-rows" aria-label="사람별 낼 금액">' + rows + '</ol>' + unalloc;
  }
  function renderDpResult(calc) {
    calc = calc || dpNow();
    if ($("dp-summary")) html($("dp-summary"), dpSummaryMarkup(calc));
    calc.rounds.forEach(function (rd) {
      var el = $("dp-round-total-" + rd.index);
      if (el) txt(el, Core.comma(rd.total) + "원");
    });
    state.dpText = Core.splitbillText(calc, MODE_PAGE_URL.splitbill);
    var prev = $("dp-preview");
    if (prev) { html(prev, esc(state.dpText)); show(prev, true); }
    syncCoupangReco();
    return calc;
  }
  function renderSplitbill() {
    if (!modeDataReady("splitbill")) return;
    if (!$("splitbill-pane")) return null;
    dpStateClean();
    var calc = dpNow();
    if ($("dp-people-count")) txt($("dp-people-count"), calc.people + "명");
    if ($("dp-people")) html($("dp-people"), dpPeopleMarkup(calc));
    if ($("dp-rounds")) html($("dp-rounds"), dpRoundsMarkup(calc));
    renderDpResult(calc);
    return calc;
  }
  function setDpPeople(delta) {
    var o = dpStateClean();
    var cur = o.people;
    var next = Core.splitPeopleCount(cur + (delta > 0 ? 1 : -1));
    if (next === cur) return false;
    if (next > cur) {
      while (o.names.length < next) {
        o.names.push("");
        o.drink.push(true);
        o.attend.push([true, true, true]);
      }
    } else {
      o.names.length = next; o.drink.length = next; o.attend.length = next;
    }
    o.people = next;
    dpSave(); renderSplitbill();
    return true;
  }
  function setDpDrink(i) {
    var o = dpStateClean(), idx = parseInt(i, 10);
    if (!(idx >= 0 && idx < o.people)) return false;
    o.drink[idx] = !o.drink[idx];
    dpSave(); renderSplitbill();
    return true;
  }
  function setDpAttend(i, r) {
    var o = dpStateClean(), idx = parseInt(i, 10), ri = parseInt(r, 10);
    if (!(idx >= 0 && idx < o.people) || !(ri >= 0 && ri < 3)) return false;
    o.attend[idx][ri] = !o.attend[idx][ri];
    dpSave(); renderSplitbill();
    return true;
  }
  function setDpRoundOn(r) {
    var o = dpStateClean(), ri = parseInt(r, 10);
    if (!(ri >= 0 && ri < 3)) return false;
    o.rounds[ri].on = !o.rounds[ri].on;
    dpSave(); renderSplitbill();
    return true;
  }
  function setDpName(i, raw) {
    var idx = parseInt(i, 10), max = Core.splitLimits().nameMax || 10;
    if (!state.dp || !state.dp.names || !(idx >= 0 && idx < state.dp.names.length)) return false;
    state.dp.names[idx] = String(raw == null ? "" : raw).slice(0, max);
    dpSave(); renderDpResult(dpNow());
    return true;
  }
  function setDpAmount(r, kind, raw) {
    var ri = parseInt(r, 10);
    if (!(ri >= 0 && ri < 3) || (kind !== "food" && kind !== "drink")) return false;
    var digits = String(raw == null ? "" : raw).replace(/[^\d]/g, "").replace(/^0+(?=\d)/, "");
    var max = Core.splitLimits().amountMax || 9999999;
    if (digits.length > 7) digits = digits.slice(0, 7);
    if (parseInt(digits || "0", 10) > max) digits = String(max);
    var cur = state.dp.rounds[ri][kind] || "";
    if (String(cur) === digits) return false;
    state.dp.rounds[ri][kind] = digits;
    dpSave();
    renderDpResult(dpNow());
    return true;
  }
  function addDpPreset(id) {
    var it = Core.splitPresetById(id);
    if (!it) return false;
    var o = dpStateClean();
    var r = it.round - 1;
    if (!(r >= 0 && r < 3)) return false;
    o.rounds[r].on = true;
    var cnt = 0;
    for (var i = 0; i < o.people; i++) if (o.attend[i][r]) cnt += 1;
    if (cnt < 1) cnt = 1;
    var add = it.per === "person" ? it.price * cnt : it.price;
    var max = Core.splitLimits().amountMax || 9999999;
    var next = Core.splitAmountValue(o.rounds[r][it.kind]) + add;
    if (next > max) next = max;
    o.rounds[r][it.kind] = String(next);
    dpSave(); renderSplitbill();
    return true;
  }
  function resetSplitbill() {
    state.dp = Core.splitDefaultState();
    dpSave(); renderSplitbill();
    toast("정산 예시로 되돌렸어요");
    return true;
  }
  function copySplitbill() {
    var text = state.dpText || Core.splitbillText(dpNow(), MODE_PAGE_URL.splitbill);
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 식재료 대체재 · 보관·손질 사전 (foodguide 모드) ----------
     state.fg의 탭(대체재/보관)·분류·검색어로 FOODGUIDE_DATA를 걸러
     카드 목록과 복사 문구를 보여 줍니다. */
  function fgCatsFor(tab) { return tab === "storage" ? Core.foodguideStoCats() : Core.foodguideSubCats(); }
  function fgSave() { lsSet(LS_FOODGUIDE, JSON.stringify({ tab: state.fg.tab, cat: state.fg.cat })); }
  function fgLoad() {
    var raw = lsGet(LS_FOODGUIDE);
    if (raw == null) return;
    try {
      var o = JSON.parse(raw);
      if (o && (o.tab === "subs" || o.tab === "storage")) state.fg.tab = o.tab;
      if (o && typeof o.cat === "string") state.fg.cat = o.cat;
      var ok = state.fg.cat === "all" || fgCatsFor(state.fg.tab).some(function (c) { return c.id === state.fg.cat; });
      if (!ok) state.fg.cat = "all";
    } catch (e) { /* 저장값이 깨졌으면 기본값 유지 */ }
  }
  /* 검색어·분류를 정리합니다. (탭 자동 전환은 검색어를 바꿀 때만 fgAutoTab에서) */
  function fgSyncTab() {
    state.fg.query = Core.foodguideNormalizeQuery(state.fg.query);
    var ok = state.fg.cat === "all" || fgCatsFor(state.fg.tab).some(function (c) { return c.id === state.fg.cat; });
    if (!ok) state.fg.cat = "all";
  }
  /* 검색어를 넣었을 때 활성 탭에 결과가 없고 다른 탭에 있으면 그 탭으로 넘어갑니다. */
  function fgAutoTab() {
    var q = Core.foodguideNormalizeQuery(state.fg.query);
    if (!q) return;
    var both = Core.foodguideFilter({ tab: "subs", cat: "all", query: q });
    if (state.fg.tab === "subs" && both.subs.length === 0 && both.storage.length > 0) { state.fg.tab = "storage"; state.fg.cat = "all"; }
    else if (state.fg.tab === "storage" && both.storage.length === 0 && both.subs.length > 0) { state.fg.tab = "subs"; state.fg.cat = "all"; }
  }
  function fgTabsMarkup(res) {
    return [
      { id: "subs", emoji: "🔄", label: "없는 재료 대체", n: res.query ? res.subsMatched : res.subsTotal },
      { id: "storage", emoji: "🧊", label: "보관·손질법", n: res.query ? res.storageMatched : res.storageTotal }
    ].map(function (t) {
      var on = res.tab === t.id;
      return '<button type="button" class="fg-tab' + (on ? " is-active" : "") + '" data-act="fg-tab" data-value="' + t.id + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        '<span aria-hidden="true">' + t.emoji + '</span> ' + t.label + ' <span class="fg-tab__n">' + t.n + '</span></button>';
    }).join("");
  }
  function fgPopularMarkup() {
    var q = state.fg.query;
    return Core.foodguidePopular().map(function (w) {
      var on = q === Core.foodguideNormalizeQuery(w);
      return '<button type="button" class="fg-pop' + (on ? " is-active" : "") + '" data-act="fg-key" data-value="' + esc(w) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(w) + '</button>';
    }).join("");
  }
  function fgCatsMarkup(tab, query) {
    var cats = fgCatsFor(tab);
    var all = Core.foodguideFilter({ tab: tab, cat: "all", query: query });
    var list = tab === "storage" ? all.storage : all.subs;
    var counts = {};
    list.forEach(function (it) { counts[it.cat] = (counts[it.cat] || 0) + 1; });
    var out = '<button type="button" class="fg-cat' + (state.fg.cat === "all" ? " is-active" : "") + '" data-act="fg-cat" data-value="all" aria-pressed="' + (state.fg.cat === "all" ? "true" : "false") + '">전체 <span class="fg-cat__n">' + list.length + '</span></button>';
    out += cats.map(function (c) {
      var on = state.fg.cat === c.id;
      return '<button type="button" class="fg-cat' + (on ? " is-active" : "") + '" data-act="fg-cat" data-value="' + esc(c.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(c.emoji) + ' ' + esc(c.label) + ' <span class="fg-cat__n">' + (counts[c.id] || 0) + '</span></button>';
    }).join("");
    return out;
  }
  function fgSubCard(s) {
    var cat = Core.foodguideSubCats().filter(function (c) { return c.id === s.cat; })[0] || null;
    var subs = (s.subs || []).map(function (o, k) {
      return '<li class="fg-sub"><span class="fg-sub__rank" aria-hidden="true">' + (k + 1) + '</span>' +
        '<div class="fg-sub__body"><b class="fg-sub__name">' + esc(o.name) + '</b>' +
        '<span class="fg-sub__ratio">' + esc(o.ratio) + '</span>' +
        '<p class="fg-sub__note">' + esc(o.note) + '</p></div></li>';
    }).join("");
    return '<article class="fg-card fg-card--sub" data-id="' + esc(s.id) + '">' +
      '<header class="fg-card__head"><span class="fg-card__emoji" aria-hidden="true">' + esc(s.emoji || "🍽️") + '</span>' +
        '<h4 class="fg-card__name">' + esc(s.name) + '</h4>' +
        (cat ? '<span class="fg-card__cat">' + esc(cat.label) + '</span>' : "") + '</header>' +
      '<p class="fg-card__for">' + esc(s.for) + '</p>' +
      '<ol class="fg-subs" aria-label="' + esc(s.name) + ' 대체 재료">' + subs + '</ol>' +
      (s.tip ? '<p class="fg-card__tip"><span aria-hidden="true">💡</span> ' + esc(s.tip) + '</p>' : "") +
    '</article>';
  }
  function fgStoCard(st) {
    var cat = Core.foodguideStoCats().filter(function (c) { return c.id === st.cat; })[0] || null;
    var ways = '<div class="fg-way"><dt><span aria-hidden="true">🧊</span> 냉장</dt><dd>' + esc(st.fridge) + '</dd></div>' +
      '<div class="fg-way"><dt><span aria-hidden="true">❄️</span> 냉동</dt><dd>' + esc(st.freeze) + '</dd></div>' +
      (st.room ? '<div class="fg-way"><dt><span aria-hidden="true">🌤️</span> 실온</dt><dd>' + esc(st.room) + '</dd></div>' : "");
    var tips = (st.tips || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("");
    return '<article class="fg-card fg-card--sto" data-id="' + esc(st.id) + '">' +
      '<header class="fg-card__head"><span class="fg-card__emoji" aria-hidden="true">' + esc(st.emoji || "🥬") + '</span>' +
        '<h4 class="fg-card__name">' + esc(st.name) + '</h4>' +
        (cat ? '<span class="fg-card__cat">' + esc(cat.label) + '</span>' : "") + '</header>' +
      '<dl class="fg-ways">' + ways + '</dl>' +
      (tips ? '<ul class="fg-tips" aria-label="손질·보관 팁">' + tips + '</ul>' : "") +
    '</article>';
  }
  function renderFoodguide() {
    if (!modeDataReady("foodguide")) return;
    if (!$("foodguide-pane")) return null;
    fgSyncTab();
    var res = Core.foodguideFilter(state.fg);
    var items = res.tab === "storage" ? res.storage : res.subs;
    if ($("fg-tabs")) html($("fg-tabs"), fgTabsMarkup(res));
    if ($("fg-popular")) html($("fg-popular"), fgPopularMarkup());
    if ($("fg-cats")) html($("fg-cats"), fgCatsMarkup(res.tab, res.query));
    var qEl = $("fg-query");
    if (qEl && String(qEl.value) !== state.fg.query && (typeof document === "undefined" || document.activeElement !== qEl)) qEl.value = state.fg.query;
    var countLabel = res.query
      ? "‘" + res.query + "’ 검색 결과 " + items.length + "가지 (대체 " + res.subsMatched + " · 보관 " + res.storageMatched + ")"
      : "대체재 " + res.subsTotal + "종 · 보관·손질 " + res.storageTotal + "종";
    if ($("fg-count")) txt($("fg-count"), countLabel);
    if ($("fg-results")) {
      if (items.length) html($("fg-results"), items.map(res.tab === "storage" ? fgStoCard : fgSubCard).join(""));
      else html($("fg-results"), '<div class="fg-empty"><b>‘' + esc(res.query || "이 분류") + '’에 맞는 결과가 없어요.</b><p>인기 검색어를 눌러 보거나 짧게 검색해 보세요. 예: 미림, 굴소스, 대파, 냉동</p></div>');
    }
    state.fgText = Core.foodguideText({ tab: res.tab, query: res.query, items: items }, SITE_URL);
    var prev = $("fg-preview");
    if (prev) { html(prev, esc(state.fgText)); show(prev, true); }
    syncCoupangReco();
    return res;
  }
  function setFgTab(tab) {
    tab = tab === "storage" ? "storage" : "subs";
    if (state.fg.tab === tab) return false;
    state.fg.tab = tab;
    state.fg.cat = "all";
    fgSave(); renderFoodguide();
    return true;
  }
  function setFgCat(cat) {
    cat = cat || "all";
    var ok = cat === "all" || fgCatsFor(state.fg.tab).some(function (c) { return c.id === cat; });
    if (!ok) cat = "all";
    if (state.fg.cat === cat) return false;
    state.fg.cat = cat;
    fgSave(); renderFoodguide();
    return true;
  }
  function setFgQuery(q) {
    state.fg.query = String(q == null ? "" : q);
    state.fg.cat = "all";
    state.fg.query = Core.foodguideNormalizeQuery(state.fg.query);
    fgAutoTab();
    renderFoodguide();
    return true;
  }
  function setFgKey(word) {
    state.fg.query = Core.foodguideNormalizeQuery(word);
    state.fg.cat = "all";
    var qEl = $("fg-query");
    if (qEl) qEl.value = state.fg.query;
    fgAutoTab();
    renderFoodguide();
    return true;
  }
  function clearFgQuery() {
    state.fg.query = "";
    state.fg.cat = "all";
    var qEl = $("fg-query");
    if (qEl) qEl.value = "";
    renderFoodguide();
    return true;
  }
  function copyFoodguide() {
    var text = state.fgText || "";
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "대체·보관 내용을 복사했어요. 메모·단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 요리 계량 단위 변환 (unitconv 모드) ----------
     밥숟가락·큰술·작은술·종이컵·컵·ml·L·g·kg·oz 를 재료 밀도로 서로 바꾸고
     기준 인분 → 만들 인분만큼 자동으로 배수합니다. 입력은 menuPicker.unitconv.v1 에 저장. */
  function ucLoad() {
    var raw = lsGet(LS_UNITCONV);
    if (raw != null) {
      try { state.uc = Core.unitconvNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.uc = Core.unitconvNormalize(null);
  }

  function ucSave() { lsSet(LS_UNITCONV, JSON.stringify(state.uc)); }

  function ucNow() { return Core.unitconvCalc(state.uc); }

  function ucUnitsMarkup() {
    return Core.unitconvUnits().map(function (u) {
      var on = state.uc.unit === u.id;
      return '<button type="button" class="uc-chip' + (on ? " is-active" : "") + '" data-act="uc-unit" data-value="' + esc(u.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(u.note) + '">' + esc(u.label) + "</button>";
    }).join("");
  }

  function ucIngsMarkup() {
    return Core.unitconvIngredients().map(function (g) {
      var on = state.uc.ingredient === g.id;
      return '<button type="button" class="uc-chip uc-chip--ing' + (on ? " is-active" : "") + '" data-act="uc-ing" data-value="' + esc(g.id) + '" aria-pressed="' + (on ? "true" : "false") + '"><span aria-hidden="true">' + esc(g.emoji) + "</span>" + esc(g.name) + "</button>";
    }).join("");
  }

  function ucSummaryMarkup(calc) {
    if (!calc) return "";
    var ing = calc.ingredient;
    var rows = calc.rows.map(function (r) {
      return '<li class="uc-row"><span class="uc-row__label">' + esc(r.label) + '</span><b class="uc-row__val">' + esc(r.text) + "</b></li>";
    }).join("");
    return '<div class="uc-verdict">' +
      '<p class="uc-verdict__kicker">' + esc(ing.emoji + " " + ing.name + " · " + Core.unitconvFmt(calc.from) + "인분 → " + Core.unitconvFmt(calc.to) + "인분 · " + calc.factorText) + "</p>" +
      '<b class="uc-verdict__main">' + esc(Core.unitconvFmt(calc.amount) + calc.unit.label + " → " + Core.unitconvFmt(calc.scaled) + calc.unit.label) + "</b>" +
      '<p class="uc-verdict__sub">' + esc(Core.unitconvFmt(calc.scaled) + calc.unit.label + " = " + Core.unitconvFmt(calc.ml) + "ml · " + Core.unitconvFmt(calc.g) + "g(" + ing.name + ")") + "</p>" +
      "</div>" +
      '<ul class="uc-rows" aria-label="단위별 변환">' + rows + "</ul>";
  }

  function renderUnitconv() {
    if (!$("unitconv-pane")) return null;
    var uWrap = $("uc-units");
    if (uWrap && (!uWrap._built || uWrap._unit !== state.uc.unit)) { html(uWrap, ucUnitsMarkup()); uWrap._built = true; uWrap._unit = state.uc.unit; }
    var gWrap = $("uc-ings");
    if (gWrap && (!gWrap._built || gWrap._ing !== state.uc.ingredient)) { html(gWrap, ucIngsMarkup()); gWrap._built = true; gWrap._ing = state.uc.ingredient; }
    [["uc-amount", "amount"], ["uc-from", "fromServings"], ["uc-to", "toServings"]].forEach(function (p) {
      var el = $(p[0]);
      if (!el) return;
      var focused = typeof document !== "undefined" && document.activeElement === el;
      if (!focused && String(el.value) !== String(state.uc[p[1]])) el.value = state.uc[p[1]];
    });
    var calc = ucNow();
    txt($("uc-factor"), calc.factorText);
    txt($("uc-hint"), "1" + calc.unit.label + " = " + Core.unitconvFmt(calc.baseMl) + "ml · " + calc.ingredient.name + " " + Core.unitconvFmt(calc.baseG) + "g 기준이에요. 기준 인분과 만들 인분이 같으면 1배예요.");
    if ($("uc-summary")) html($("uc-summary"), ucSummaryMarkup(calc));
    state.ucText = Core.unitconvText(calc, MODE_PAGE_URL.unitconv);
    var prev = $("uc-preview");
    if (prev) { html(prev, state.ucText ? esc(state.ucText) : ""); show(prev, !!state.ucText); }
    return calc;
  }

  function setUcField(field, raw) {
    if (field !== "amount" && field !== "fromServings" && field !== "toServings") return false;
    var s = String(raw == null ? "" : raw).replace(",", ".").trim();
    if (s === "" || !isFinite(parseFloat(s))) return false; /* 지우는 동안에는 이전 값 유지 */
    var next = {};
    Object.keys(state.uc).forEach(function (k) { next[k] = state.uc[k]; });
    next[field] = s;
    next = Core.unitconvNormalize(next);
    if (next[field] === state.uc[field]) { renderUnitconv(); return false; }
    state.uc = next;
    ucSave();
    renderUnitconv();
    return true;
  }

  function setUcUnit(id) {
    if (!Core.unitconvUnitById(id) || state.uc.unit === id) return false;
    state.uc = Core.unitconvNormalize({ amount: state.uc.amount, unit: id, ingredient: state.uc.ingredient, fromServings: state.uc.fromServings, toServings: state.uc.toServings });
    ucSave(); renderUnitconv(); return true;
  }

  function setUcIngredient(id) {
    if (!Core.unitconvIngredientById(id) || state.uc.ingredient === id) return false;
    state.uc = Core.unitconvNormalize({ amount: state.uc.amount, unit: state.uc.unit, ingredient: id, fromServings: state.uc.fromServings, toServings: state.uc.toServings });
    ucSave(); renderUnitconv(); return true;
  }

  function copyUnitconv() {
    var text = state.ucText || Core.unitconvText(ucNow(), MODE_PAGE_URL.unitconv);
    if (!text) { toast("복사할 변환 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 라면·파스타·계란 조리 타이머 (timer 모드) ----------
     프리셋·익힘 정도·열원(가스/인덕션)으로 조리 시간을 정하고 카운트다운합니다.
     끝나면 Web Audio 알림음(3번)·진동·토스트로 알려 줍니다. */
  function tmCalc() { return Core.timerDuration(state.tm); }

  function tmNowLeft() {
    var run = state.tmRun;
    if (run.status === "running") return Math.max(0, Math.ceil((run.endAt - Date.now()) / 1000));
    if (run.status === "paused") return Math.max(0, Math.ceil(run.remaining));
    if (run.status === "done") return 0;
    return tmCalc().cookSec;
  }

  function tmGroupsMarkup() {
    return Core.timerGroups().map(function (g) {
      var on = state.tm.group === g.id;
      return '<button type="button" class="tm-chip tm-group' + (on ? " is-active" : "") + '" data-act="tm-group" data-value="' + esc(g.id) + '" aria-pressed="' + (on ? "true" : "false") + '"><span aria-hidden="true">' + esc(g.emoji) + "</span>" + esc(g.label) + "</button>";
    }).join("");
  }

  function tmPresetsMarkup() {
    return Core.timerPresets(state.tm.group).map(function (p) {
      var on = state.tm.presetId === p.id;
      return '<button type="button" class="tm-chip tm-preset' + (on ? " is-active" : "") + '" data-act="tm-preset" data-value="' + esc(p.id) + '" aria-pressed="' + (on ? "true" : "false") + '"><b>' + esc(p.name) + '</b><small>' + esc(p.note) + "</small></button>";
    }).join("");
  }

  function tmDonenessMarkup() {
    return Core.timerDoneness(state.tm.group).map(function (d) {
      var on = state.tm.doneness === d.id;
      var add = d.add > 0 ? " +" + d.add + "초" : (d.add < 0 ? " " + d.add + "초" : "");
      return '<button type="button" class="tm-chip' + (on ? " is-active" : "") + '" data-act="tm-doneness" data-value="' + esc(d.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(d.label) + esc(add) + "</button>";
    }).join("");
  }

  function tmHeatMarkup() {
    return Core.timerHeats().map(function (h) {
      var on = state.tm.heat === h.id;
      return '<button type="button" class="tm-chip' + (on ? " is-active" : "") + '" data-act="tm-heat" data-value="' + esc(h.id) + '" aria-pressed="' + (on ? "true" : "false") + '"><span aria-hidden="true">' + esc(h.emoji) + "</span>" + esc(h.label) + "</button>";
    }).join("");
  }

  function renderTimer() {
    if (!$("timer-pane")) return null;
    var calc = tmCalc();
    var run = state.tmRun;
    if ($("tm-groups")) html($("tm-groups"), tmGroupsMarkup());
    if ($("tm-presets")) html($("tm-presets"), tmPresetsMarkup());
    var dnWrap = $("tm-doneness-wrap");
    if (dnWrap) {
      var hasDn = Core.timerDoneness(state.tm.group).length > 0;
      show(dnWrap, hasDn);
      if (hasDn && $("tm-doneness")) html($("tm-doneness"), tmDonenessMarkup());
    }
    if ($("tm-heat")) html($("tm-heat"), tmHeatMarkup());
    txt($("tm-hint"), calc.preset.name + (calc.doneness ? " · " + calc.doneness.label : "") + " · 조리 " + Core.timerFormat(calc.cookSec) + " · 물 끓이기 " + calc.heat.label + " 약 " + Core.timerFormat(calc.boilSec) + "(" + calc.heat.note + ") → 완성까지 약 " + Core.timerFormat(calc.totalSec));
    txt($("tm-clock-name"), calc.group.emoji + " " + calc.group.label + " · " + calc.title);
    var total = calc.cookSec;
    var left = (run.status === "idle") ? total : tmNowLeft();
    txt($("tm-clock-time"), Core.timerFormat(left));
    var pct = total ? Math.max(0, Math.min(100, Math.round((1 - left / total) * 100))) : 0;
    if (run.status === "idle") pct = 0;
    if (run.status === "done") pct = 100;
    var fill = $("tm-bar-fill");
    if (fill && fill.style) fill.style.width = pct + "%";
    var bar = $("tm-bar");
    if (bar && bar.setAttribute) bar.setAttribute("aria-valuenow", String(pct));
    var statusText = run.status === "running" ? "⏳ 남은 시간 " + Core.timerFormat(left)
      : run.status === "paused" ? "⏸ 일시정지 · 남은 시간 " + Core.timerFormat(left)
      : run.status === "done" ? "🔔 시간이 다 됐어요! 건지고 찬물에 헹구거나 그릇에 담으세요."
      : "▶ 시작을 누르면 " + Core.timerFormat(total) + " 카운트다운이 시작돼요";
    txt($("tm-clock-meta"), statusText);
    var startBtn = $("tm-start");
    if (startBtn) {
      startBtn.textContent = run.status === "running" ? "▶ 진행 중" : (run.status === "paused" ? "▶ 계속" : "▶ 시작");
      startBtn.disabled = run.status === "running";
    }
    var pauseBtn = $("tm-pause");
    if (pauseBtn) pauseBtn.disabled = run.status !== "running";
    state.tmText = Core.timerText(calc, MODE_PAGE_URL.timer);
    var prev = $("tm-preview");
    if (prev) { html(prev, state.tmText ? esc(state.tmText) : ""); show(prev, !!state.tmText); }
    return calc;
  }

  function tmStop() {
    if (state.tmRun.timerId != null && typeof window !== "undefined" && typeof window.clearInterval === "function") {
      try { window.clearInterval(state.tmRun.timerId); } catch (e) { /* 무시 */ }
    }
    state.tmRun.timerId = null;
  }

  function tmReset() {
    tmStop();
    state.tmRun = { status: "idle", endAt: 0, remaining: 0, total: 0, timerId: null };
    renderTimer();
    return true;
  }

  function tmSetGroup(group) {
    if (!Core.timerGroupById(group) || state.tm.group === group) return false;
    state.tm = Core.timerNormalize({ group: group, presetId: "", doneness: "", heat: state.tm.heat });
    tmStop();
    state.tmRun = { status: "idle", endAt: 0, remaining: 0, total: 0, timerId: null };
    renderTimer();
    syncCoupangReco();
    return true;
  }

  function tmSetPreset(id) {
    var next = Core.timerNormalize({ group: state.tm.group, presetId: id, doneness: state.tm.doneness, heat: state.tm.heat });
    if (next.presetId === state.tm.presetId) return false;
    state.tm = next;
    tmStop();
    state.tmRun = { status: "idle", endAt: 0, remaining: 0, total: 0, timerId: null };
    renderTimer();
    return true;
  }

  function tmSetDoneness(id) {
    var next = Core.timerNormalize({ group: state.tm.group, presetId: state.tm.presetId, doneness: id, heat: state.tm.heat });
    if (next.doneness === state.tm.doneness) return false;
    state.tm = next;
    tmStop();
    state.tmRun = { status: "idle", endAt: 0, remaining: 0, total: 0, timerId: null };
    renderTimer();
    return true;
  }

  function tmSetHeat(id) {
    if (!Core.timerHeatById(id) || state.tm.heat === id) return false;
    state.tm = Core.timerNormalize({ group: state.tm.group, presetId: state.tm.presetId, doneness: state.tm.doneness, heat: id });
    renderTimer();
    return true;
  }

  function tmStart() {
    var run = state.tmRun, calc = tmCalc();
    if (run.status === "running") return false;
    if (run.status === "idle" || run.status === "done") {
      run.total = calc.cookSec;
      run.remaining = calc.cookSec;
    }
    run.endAt = Date.now() + Math.max(0, run.remaining) * 1000;
    run.status = "running";
    tmStop();
    if (typeof window !== "undefined" && typeof window.setInterval === "function") {
      state.tmRun.timerId = window.setInterval(tmTick, 250);
    }
    renderTimer();
    return true;
  }

  function tmPause() {
    var run = state.tmRun;
    if (run.status !== "running") return false;
    run.remaining = Math.max(0, Math.ceil((run.endAt - Date.now()) / 1000));
    run.status = "paused";
    tmStop();
    renderTimer();
    return true;
  }

  function tmTick() {
    var run = state.tmRun;
    if (run.status !== "running") return;
    var left = Math.max(0, Math.ceil((run.endAt - Date.now()) / 1000));
    if (left <= 0) {
      run.remaining = 0;
      run.status = "done";
      tmStop();
      tmBeep(3);
      toast("🔔 시간이 다 됐어요! " + tmCalc().preset.name + " 완료");
      renderTimer();
      return;
    }
    renderTimer();
  }

  /* Web Audio 알림음 — 짧은 비프(880Hz/660Hz 교대) n번. 브라우저가 막으면 false. */
  function tmBeep(times) {
    var n = times || 3;
    if (typeof window !== "undefined" && window.navigator && typeof window.navigator.vibrate === "function") {
      try { window.navigator.vibrate([200, 120, 200]); } catch (e) { /* 무시 */ }
    }
    var AC = (typeof window !== "undefined") ? (window.AudioContext || window.webkitAudioContext) : null;
    if (!AC) return false;
    try {
      var ctx = new AC();
      var start = ctx.currentTime || 0;
      for (var i = 0; i < n; i++) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        var t0 = start + i * 0.38;
        osc.type = "sine";
        osc.frequency.value = i % 2 === 0 ? 880 : 660;
        if (osc.frequency.setValueAtTime) osc.frequency.setValueAtTime(osc.frequency.value, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(0.35, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.26);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.3);
      }
      var closeLater = function () { try { if (ctx.close) ctx.close(); } catch (e) { /* 무시 */ } };
      if (typeof window.setTimeout === "function") window.setTimeout(closeLater, Math.max(800, n * 380 + 500));
      return true;
    } catch (e) { return false; }
  }

  function testTmBeep() {
    var okBeep = tmBeep(2);
    toast(okBeep ? "🔔 알림음 준비 완료! 타이머가 끝나면 3번 울려요" : "이 환경에서는 알림음을 낼 수 없어요. 화면·진동으로 알려 드릴게요");
    return okBeep;
  }

  function copyTimer() {
    var text = state.tmText || Core.timerText(tmCalc(), MODE_PAGE_URL.timer);
    if (!text) { toast("복사할 타이머 정보가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 설 명절 상차림 장보기·예산 (seollal 모드) ----------
     인원과 차릴 명절 음식을 고르면 재료 필요량 → 판·봉지 단위 구매 수량 → 예상 예산과
     장보기 목록, 남은 음식 활용 팁을 계산합니다. 입력은 menuPicker.seollal.v1 에 저장. */
  function slLoad() {
    var raw = lsGet(LS_SEOLLAL);
    if (raw != null) {
      try { state.sl = Core.seollalNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.sl = Core.seollalNormalize(null);
  }

  function slSave() { lsSet(LS_SEOLLAL, JSON.stringify(state.sl)); }

  function slNow() { return Core.seollalCalc(state.sl); }

  function slPresetsMarkup() {
    var active = Core.seollalPresetOf(state.sl.selected);
    return Core.seollalPresets().map(function (p) {
      var on = active === p.id;
      return '<button type="button" class="sl-chip' + (on ? " is-active" : "") + '" data-act="sl-preset" data-value="' + esc(p.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(p.label) + "</button>";
    }).join("");
  }

  function slDishesMarkup() {
    return Core.seollalDishes().map(function (d) {
      var on = state.sl.selected.indexOf(d.id) > -1;
      return '<button type="button" class="sl-chip sl-chip--dish' + (on ? " is-active" : "") + '" data-act="sl-dish" data-value="' + esc(d.id) + '" aria-pressed="' + (on ? "true" : "false") + '"><span aria-hidden="true">' + esc(d.emoji) + "</span>" + esc(d.name) + "</button>";
    }).join("");
  }

  function slSummaryMarkup(calc) {
    if (!calc) return "";
    return '<div class="sl-verdict">' +
      '<p class="sl-verdict__kicker">' + esc(calc.people + "명 · " + calc.dishes.length + "가지 상차림") + "</p>" +
      '<b class="sl-verdict__main">' + esc("약 " + Core.comma(calc.total) + "원") + "</b>" +
      '<p class="sl-verdict__sub">' + esc("1인당 약 " + Core.comma(calc.perPerson) + "원 · 장보기 " + calc.shopping.length + "품목") + "</p>" +
      "</div>";
  }

  function slListMarkup(calc) {
    if (!calc.shopping.length) return '<p class="sl-empty">차릴 음식을 하나 이상 누르면 장보기 목록이 나와요.</p>';
    return '<ul class="sl-rows" aria-label="장보기 목록">' + calc.shopping.map(function (r) {
      return '<li class="sl-row"><span class="sl-row__name">' + esc(r.name) + "</span>" +
        '<span class="sl-row__need">' + esc(r.needText) + "</span>" +
        '<span class="sl-row__pack">' + esc(r.packText) + "</span>" +
        '<b class="sl-row__cost">' + esc(Core.comma(r.cost) + "원") + "</b></li>";
    }).join("") + "</ul>";
  }

  function slTipsMarkup(calc) {
    if (!calc.tips.length) return "";
    return '<h4 class="sl-tips__title">남은 음식 활용</h4><ul class="sl-tips-list">' + calc.tips.map(function (t) {
      return '<li class="sl-tip"><b>' + esc(t.emoji + " " + t.name) + "</b> " + esc(t.tip) + "</li>";
    }).join("") + "</ul>";
  }

  function renderSeollal() {
    if (!$("seollal-pane")) return null;
    if ($("sl-presets")) html($("sl-presets"), slPresetsMarkup());
    if ($("sl-dishes")) html($("sl-dishes"), slDishesMarkup());
    var pEl = $("sl-people");
    if (pEl) {
      var pf = typeof document !== "undefined" && document.activeElement === pEl;
      if (!pf && String(pEl.value) !== String(state.sl.people)) pEl.value = String(state.sl.people);
    }
    var calc = slNow();
    txt($("sl-people-note"), calc.people + "명 기준");
    txt($("sl-hint"), calc.dishes.length
      ? (calc.dishes.length + "가지 · 장보기 " + calc.shopping.length + "품목 · 예상 약 " + Core.comma(calc.total) + "원")
      : "차릴 음식을 하나 이상 골라 주세요.");
    if ($("sl-summary")) html($("sl-summary"), slSummaryMarkup(calc));
    if ($("sl-list")) html($("sl-list"), slListMarkup(calc));
    if ($("sl-tips")) html($("sl-tips"), slTipsMarkup(calc));
    state.slText = Core.seollalText(calc, MODE_PAGE_URL.seollal);
    var prev = $("sl-preview");
    if (prev) { html(prev, state.slText ? esc(state.slText) : ""); show(prev, !!state.slText); }
    syncCoupangReco();
    return calc;
  }

  function setSlPeople(raw) {
    var next = Core.seollalNormalize({ people: raw, selected: state.sl.selected });
    if (next.people === state.sl.people) return false;
    state.sl = next;
    slSave();
    renderSeollal();
    return true;
  }

  function stepSlPeople(delta) { return setSlPeople(state.sl.people + delta); }

  function setSlPreset(id) {
    var p = Core.seollalPresetById(id);
    if (!p) return false;
    state.sl = Core.seollalNormalize({ people: state.sl.people, selected: p.dishes.slice() });
    slSave(); renderSeollal(); return true;
  }

  function toggleSlDish(id) {
    if (!Core.seollalDishById(id)) return false;
    var sel = (state.sl.selected || []).slice();
    var i = sel.indexOf(id);
    if (i > -1) sel.splice(i, 1); else sel.push(id);
    state.sl = Core.seollalNormalize({ people: state.sl.people, selected: sel });
    slSave(); renderSeollal(); return true;
  }

  function resetSeollal() {
    state.sl = Core.seollalNormalize(null);
    slSave(); renderSeollal(); return true;
  }

  function copySeollal() {
    var text = state.slText || Core.seollalText(slNow(), MODE_PAGE_URL.seollal);
    if (!text) { toast("복사할 장보기 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 고기·회 부위별 구이·손질 가이드 (meatcut 모드) ----------
     소·돼지·닭·회 부위 25종을 검색·구분 탭으로 찾고,
     인원에 맞춘 총 필요량을 함께 계산합니다. 입력은 menuPicker.meatcut.v1 에 저장. */
  function mcLoad() {
    var raw = lsGet(LS_MEATCUT);
    if (raw != null) {
      try { state.mc = Core.meatcutNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.mc = Core.meatcutNormalize(null);
  }

  function mcSave() { lsSet(LS_MEATCUT, JSON.stringify(state.mc)); }

  function mcNow() { return Core.meatcutFilter(state.mc); }

  function mcTabsMarkup() {
    return Core.meatcutGroups().map(function (g) {
      var on = state.mc.group === g.id;
      return '<button type="button" class="mc-chip' + (on ? " is-active" : "") + '" data-act="mc-group" data-value="' + esc(g.id) + '" aria-pressed="' + (on ? "true" : "false") + '"><span aria-hidden="true">' + esc(g.emoji) + "</span>" + esc(g.label) + "</button>";
    }).join("");
  }

  function mcPopularMarkup() {
    var q = state.mc.query;
    return Core.meatcutPopular().map(function (w) {
      var on = q === w;
      return '<button type="button" class="mc-pop' + (on ? " is-active" : "") + '" data-act="mc-key" data-value="' + esc(w) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(w) + "</button>";
    }).join("");
  }

  function mcCardMarkup(cut) {
    var g = Core.meatcutGroupById(cut.group);
    var total = Core.meatcutTotalGrams(cut, state.mc.people);
    return '<article class="mc-card">' +
      '<div class="mc-card__head">' +
        '<p class="mc-card__kicker">' + esc(cut.emoji + " " + (g ? g.label : "")) + "</p>" +
        '<h4 class="mc-card__title">' + esc(cut.name) + "</h4>" +
        '<p class="mc-card__meta">' + esc("1인분 " + cut.perPerson + "g → " + state.mc.people + "명 약 " + Core.meatcutGramText(total)) + "</p>" +
      "</div>" +
      '<dl class="mc-card__facts">' +
        "<div><dt>부위</dt><dd>" + esc(cut.part) + "</dd></div>" +
        "<div><dt>맛·식감</dt><dd>" + esc(cut.taste) + "</dd></div>" +
        "<div><dt>굽기·손질</dt><dd>" + esc(cut.cook) + "</dd></div>" +
        "<div><dt>고르는 법</dt><dd>" + esc(cut.pick) + "</dd></div>" +
        "<div><dt>활용</dt><dd>" + esc(cut.uses.join(" · ")) + "</dd></div>" +
      "</dl>" +
    "</article>";
  }

  function renderMeatcut() {
    if (!$("meatcut-pane")) return null;
    if ($("mc-tabs")) html($("mc-tabs"), mcTabsMarkup());
    if ($("mc-popular")) html($("mc-popular"), mcPopularMarkup());
    var qEl = $("mc-query");
    if (qEl) {
      var qf = typeof document !== "undefined" && document.activeElement === qEl;
      if (!qf && String(qEl.value) !== String(state.mc.query)) qEl.value = state.mc.query;
    }
    var pEl = $("mc-people");
    if (pEl) {
      var pf = typeof document !== "undefined" && document.activeElement === pEl;
      if (!pf && String(pEl.value) !== String(state.mc.people)) pEl.value = String(state.mc.people);
    }
    var res = mcNow();
    var gLabel = state.mc.group === "all" ? "전체" : Core.meatcutGroupLabel(state.mc.group);
    txt($("mc-count"), res.query
      ? ('"' + res.query + '" 검색 ' + res.items.length + "가지 · " + state.mc.people + "명 기준")
      : (gLabel + " " + res.items.length + "가지 · " + state.mc.people + "명 기준"));
    txt($("mc-people-note"), state.mc.people + "명 기준으로 필요량을 계산해요");
    if ($("mc-results")) {
      html($("mc-results"), res.items.length
        ? res.items.map(mcCardMarkup).join("")
        : '<p class="mc-empty">검색 결과가 없어요. 부위 이름(삼겹살·목살·안심·연어 등)으로 다시 검색해 보세요.</p>');
    }
    state.mcText = Core.meatcutText(res, MODE_PAGE_URL.meatcut);
    var prev = $("mc-preview");
    if (prev) { html(prev, state.mcText ? esc(state.mcText) : ""); show(prev, !!state.mcText); }
    syncCoupangReco();
    return res;
  }

  function setMcGroup(id) {
    if (!Core.meatcutGroupById(id) || state.mc.group === id) return false;
    state.mc = Core.meatcutNormalize({ group: id, query: state.mc.query, people: state.mc.people });
    mcSave(); renderMeatcut(); syncCoupangReco(); return true;
  }

  function setMcQuery(q) {
    var nq = Core.meatcutNormalizeQuery(q);
    if (state.mc.query === nq) return false;
    state.mc = Core.meatcutNormalize({ group: state.mc.group, query: nq, people: state.mc.people });
    mcSave(); renderMeatcut(); return true;
  }

  function setMcKey(word) {
    state.mc = Core.meatcutNormalize({ group: "all", query: Core.meatcutNormalizeQuery(word), people: state.mc.people });
    var qEl = $("mc-query");
    if (qEl) qEl.value = state.mc.query;
    mcSave(); renderMeatcut(); return true;
  }

  function clearMcQuery() {
    state.mc = Core.meatcutNormalize({ group: state.mc.group, query: "", people: state.mc.people });
    var qEl = $("mc-query");
    if (qEl) qEl.value = "";
    mcSave(); renderMeatcut(); return true;
  }

  function setMcPeople(raw) {
    var next = Core.meatcutNormalize({ group: state.mc.group, query: state.mc.query, people: raw });
    if (next.people === state.mc.people) return false;
    state.mc = next;
    mcSave(); renderMeatcut(); return true;
  }

  function stepMcPeople(delta) { return setMcPeople(state.mc.people + delta); }

  function copyMeatcut() {
    var text = state.mcText || Core.meatcutText(mcNow(), MODE_PAGE_URL.meatcut);
    if (!text) { toast("복사할 부위 정보가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 음식물·배달 용기 분리배출 가이드 (waste 모드) ----------
     WASTE_DATA의 항목을 검색·갈래 탭으로 찾고, 어디에 어떻게 버리는지 보여 줍니다.
     입력은 menuPicker.waste.v1 에 저장. */
  function wsLoad() {
    var raw = lsGet(LS_WASTE);
    if (raw != null) {
      try { state.ws = Core.wasteNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.ws = Core.wasteNormalize(null);
  }

  function wsSave() { lsSet(LS_WASTE, JSON.stringify(state.ws)); }

  function wsNow() { return Core.wasteFilter(state.ws); }

  function wsTabsMarkup() {
    var total = Core.wasteItems().length;
    var counts = Core.wasteFilter({ group: "all", query: "" }).counts || {};
    return Core.wasteGroups().map(function (g) {
      var on = state.ws.group === g.id;
      var n = g.id === "all" ? total : (counts[g.id] || 0);
      return '<button type="button" class="ws-chip' + (on ? " is-active" : "") + '" data-act="ws-group" data-value="' + esc(g.id) + '" aria-pressed="' + (on ? "true" : "false") + '"><span aria-hidden="true">' + esc(g.emoji) + "</span>" + esc(g.label) + '<span class="ws-chip__n">' + n + "</span></button>";
    }).join("");
  }

  function wsPopularMarkup() {
    var q = state.ws.query;
    return Core.wastePopular().map(function (w) {
      var on = q === w;
      return '<button type="button" class="ws-pop' + (on ? " is-active" : "") + '" data-act="ws-key" data-value="' + esc(w) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(w) + "</button>";
    }).join("");
  }

  function wsLegendMarkup() {
    return Core.wasteDestinations().map(function (d) {
      return '<li class="ws-legend__item"><b class="ws-dest ws-dest--' + esc(d.id) + '"><span aria-hidden="true">' + esc(d.emoji) + "</span>" + esc(d.label) + '</b><span class="ws-legend__hint">' + esc(d.hint) + "</span></li>";
    }).join("");
  }

  function wsCardMarkup(item) {
    var g = Core.wasteGroupById(item.group), d = Core.wasteDestinationById(item.dest);
    return '<article class="ws-card ws-card--' + esc(item.dest) + '">' +
      '<div class="ws-card__head">' +
        '<p class="ws-card__kicker">' + esc(g ? g.emoji + " " + g.label : "") + "</p>" +
        '<h4 class="ws-card__title">' + esc(item.emoji + " " + item.name) + "</h4>" +
        '<span class="ws-dest ws-dest--' + esc(item.dest) + '"><span aria-hidden="true">' + esc(d ? d.emoji : "") + "</span>" + esc(d ? d.label : "") + "</span>" +
      "</div>" +
      '<dl class="ws-card__facts">' +
        "<div><dt>버리는 법</dt><dd>" + esc(item.how) + "</dd></div>" +
        (item.why ? "<div><dt>이유·팁</dt><dd>" + esc(item.why) + "</dd></div>" : "") +
      "</dl>" +
    "</article>";
  }

  function renderWaste() {
    if (!modeDataReady("waste")) return;
    if (!$("waste-pane")) return null;
    if ($("ws-tabs")) html($("ws-tabs"), wsTabsMarkup());
    if ($("ws-popular")) html($("ws-popular"), wsPopularMarkup());
    if ($("ws-legend")) html($("ws-legend"), wsLegendMarkup());
    var qEl = $("ws-query");
    if (qEl) {
      var qf = typeof document !== "undefined" && document.activeElement === qEl;
      if (!qf && String(qEl.value) !== String(state.ws.query)) qEl.value = state.ws.query;
    }
    var res = wsNow();
    var gLabel = state.ws.group === "all" ? "전체" : Core.wasteGroupLabel(state.ws.group);
    txt($("ws-count"), res.query
      ? ('"' + res.query + '" 검색 ' + res.items.length + "가지")
      : (gLabel + " " + res.items.length + "가지"));
    if ($("ws-results")) {
      html($("ws-results"), res.items.length
        ? res.items.map(wsCardMarkup).join("")
        : '<p class="ws-empty">검색 결과가 없어요. 물건 이름(치킨 박스·닭뼈·계란 껍질·폐식용유 등)으로 다시 검색해 보세요.</p>');
    }
    state.wsText = Core.wasteText(res, MODE_PAGE_URL.waste);
    var prev = $("ws-preview");
    if (prev) { html(prev, state.wsText ? esc(state.wsText) : ""); show(prev, !!state.wsText); }
    syncCoupangReco();
    return res;
  }

  function setWsGroup(id) {
    if (!Core.wasteGroupById(id) || state.ws.group === id) return false;
    state.ws = Core.wasteNormalize({ group: id, query: state.ws.query });
    wsSave(); renderWaste(); syncCoupangReco(); return true;
  }

  function setWsQuery(q) {
    var nq = Core.wasteNormalizeQuery(q);
    if (state.ws.query === nq) return false;
    state.ws = Core.wasteNormalize({ group: state.ws.group, query: nq });
    wsSave(); renderWaste(); return true;
  }

  function setWsKey(word) {
    state.ws = Core.wasteNormalize({ group: "all", query: Core.wasteNormalizeQuery(word) });
    var qEl = $("ws-query");
    if (qEl) qEl.value = state.ws.query;
    wsSave(); renderWaste(); return true;
  }

  function clearWsQuery() {
    state.ws = Core.wasteNormalize({ group: state.ws.group, query: "" });
    var qEl = $("ws-query");
    if (qEl) qEl.value = "";
    wsSave(); renderWaste(); return true;
  }

  function resetWaste() {
    state.ws = Core.wasteNormalize(null);
    var qEl = $("ws-query");
    if (qEl) qEl.value = "";
    wsSave(); renderWaste(); return true;
  }

  function copyWaste() {
    var text = state.wsText || Core.wasteText(wsNow(), MODE_PAGE_URL.waste);
    if (!text) { toast("복사할 분리배출 정보가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 단백질 1g당 가성비 계산기 (protein 모드) ----------
     PROTEIN_DATA의 고단백 식품 30종을 단백질 1g당 가격이 싼 순으로 비교하고,
     체중·목표로 하루 목표 단백질과 채우는 비용을 계산합니다.
     입력은 menuPicker.protein.v1 에 저장. */
  function ptLoad() {
    var raw = lsGet(LS_PROTEIN);
    if (raw != null) {
      try { state.pt = Core.proteinNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.pt = Core.proteinNormalize(null);
  }

  function ptSave() { lsSet(LS_PROTEIN, JSON.stringify(state.pt)); }

  function ptNow() { return Core.proteinCalc(state.pt); }

  function ptGoalsMarkup() {
    return Core.proteinGoals().map(function (g) {
      var on = state.pt.goal === g.id;
      return '<button type="button" class="pt-chip' + (on ? " is-active" : "") + '" data-act="pt-goal" data-value="' + esc(g.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(g.label) + '<span class="pt-chip__per">' + esc(g.perKg + "g/kg") + "</span></button>";
    }).join("");
  }

  function ptTabsMarkup() {
    var foods = Core.proteinFoods();
    return Core.proteinGroups().map(function (g) {
      var on = state.pt.group === g.id;
      var n = g.id === "all" ? foods.length : foods.filter(function (f) { return f.group === g.id; }).length;
      return '<button type="button" class="pt-chip' + (on ? " is-active" : "") + '" data-act="pt-group" data-value="' + esc(g.id) + '" aria-pressed="' + (on ? "true" : "false") + '"><span aria-hidden="true">' + esc(g.emoji) + "</span>" + esc(g.label) + '<span class="pt-chip__n">' + n + "</span></button>";
    }).join("");
  }

  function ptSummaryMarkup(calc) {
    if (!calc) return "";
    var top = '<div class="pt-verdict">' +
      '<p class="pt-verdict__kicker">하루 목표 단백질</p>' +
      '<b class="pt-verdict__main">' + esc(calc.target + "g") + "</b>" +
      '<p class="pt-verdict__sub">' + esc(calc.weight + "kg × " + calc.perKg + "g/kg · " + calc.goalLabel + (calc.goalNote ? " · " + calc.goalNote : "")) + "</p>" +
      "</div>";
    if (!calc.best) return top;
    var b = calc.best;
    var best = '<div class="pt-best">' +
      '<p class="pt-best__kicker">' + esc(calc.groupLabel + " 가성비 1위") + "</p>" +
      '<p class="pt-best__title">' + esc(b.emoji + " " + b.name + " — 단백질 1g당 " + b.costPerG + "원") + "</p>" +
      '<p class="pt-best__sub">' + esc("1,000원당 단백질 " + b.per1000 + "g · 하루 목표 " + calc.target + "g을 이 음식만으로 채우면 " + b.fillAmountText + (b.fillUnitsText ? "(" + b.fillUnitsText + ")" : "") + " · 약 " + Core.comma(b.fillCost) + "원") + "</p>" +
      "</div>";
    return top + best;
  }

  function ptCardMarkup(row, calc) {
    return '<article class="pt-card' + (row.rank === 1 ? " pt-card--best" : "") + '">' +
      '<div class="pt-card__rank" aria-hidden="true">' + esc(row.rank + "위") + "</div>" +
      '<div class="pt-card__body">' +
        '<p class="pt-card__kicker">' + esc(row.groupLabel) + "</p>" +
        '<h4 class="pt-card__title">' + esc(row.emoji + " " + row.name) + "</h4>" +
        '<p class="pt-card__cost">단백질 1g당 <b>' + esc(row.costPerG + "원") + '</b> <span class="pt-card__p10">' + esc("10g당 " + Core.comma(row.costPer10g) + "원") + "</span></p>" +
        '<p class="pt-card__meta">' + esc(row.packLabel + " " + Core.comma(row.price) + "원 · 단백질 " + row.proteinPer100 + "g/100g · " + row.kcalPer100 + "kcal/100g") + "</p>" +
        '<p class="pt-card__sub">' + esc("1,000원당 단백질 " + row.per1000 + "g · 하루 목표 " + calc.target + "g → " + row.fillAmountText + (row.fillUnitsText ? "(" + row.fillUnitsText + ")" : "") + " · 약 " + Core.comma(row.fillCost) + "원") + "</p>" +
        (row.note ? '<p class="pt-card__note">' + esc(row.note) + "</p>" : "") +
      "</div>" +
    "</article>";
  }

  function renderProtein() {
    if (!modeDataReady("protein")) return;
    if (!$("protein-pane")) return null;
    if ($("pt-goals")) html($("pt-goals"), ptGoalsMarkup());
    if ($("pt-tabs")) html($("pt-tabs"), ptTabsMarkup());
    var wEl = $("pt-weight");
    if (wEl) {
      var wf = typeof document !== "undefined" && document.activeElement === wEl;
      if (!wf && String(wEl.value) !== String(state.pt.weight)) wEl.value = String(state.pt.weight);
    }
    var calc = ptNow();
    txt($("pt-weight-note"), calc.weight + "kg 기준");
    txt($("pt-count"), calc.groupLabel + " " + calc.matched + "가지 · 단백질 1g당 가격이 싼 순");
    txt($("pt-hint"), calc.best
      ? ("하루 " + calc.target + "g · 가성비 1위 " + calc.best.name + " 단백질 1g당 " + calc.best.costPerG + "원")
      : ("하루 " + calc.target + "g"));
    if ($("pt-summary")) html($("pt-summary"), ptSummaryMarkup(calc));
    if ($("pt-list")) {
      html($("pt-list"), calc.items.length
        ? calc.items.map(function (r) { return ptCardMarkup(r, calc); }).join("")
        : '<p class="pt-empty">이 갈래에 해당하는 식품이 없어요. 다른 갈래를 골라 보세요.</p>');
    }
    state.ptText = Core.proteinText(calc, MODE_PAGE_URL.protein);
    var prev = $("pt-preview");
    if (prev) { html(prev, state.ptText ? esc(state.ptText) : ""); show(prev, !!state.ptText); }
    syncCoupangReco();
    return calc;
  }

  function setPtWeight(raw) {
    var next = Core.proteinNormalize({ weight: raw, goal: state.pt.goal, group: state.pt.group });
    if (next.weight === state.pt.weight) return false;
    state.pt = next;
    ptSave(); renderProtein(); return true;
  }

  function stepPtWeight(delta) { return setPtWeight(state.pt.weight + delta); }

  function setPtGoal(id) {
    if (!Core.proteinGoalById(id) || state.pt.goal === id) return false;
    state.pt = Core.proteinNormalize({ weight: state.pt.weight, goal: id, group: state.pt.group });
    ptSave(); renderProtein(); return true;
  }

  function setPtGroup(id) {
    if (!Core.proteinGroupById(id) || state.pt.group === id) return false;
    state.pt = Core.proteinNormalize({ weight: state.pt.weight, goal: state.pt.goal, group: id });
    ptSave(); renderProtein(); syncCoupangReco(); return true;
  }

  function resetProtein() {
    state.pt = Core.proteinNormalize(null);
    ptSave(); renderProtein(); return true;
  }

  function copyProtein() {
    var text = state.ptText || Core.proteinText(ptNow(), MODE_PAGE_URL.protein);
    if (!text) { toast("복사할 단백질 가성비 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 설 명절 음식 칼로리·나트륨·운동 환산기 (holidaykcal 모드) ----------
     HOLIDAYKCAL_DATA의 설 명절 음식 28종을 1인분씩 담아 총 칼로리·나트륨·당류와
     MET 운동 환산 시간을 계산합니다. 입력은 menuPicker.holidaykcal.v1 에 저장. */
  function hkLoad() {
    var raw = lsGet(LS_HOLIDAYKCAL);
    if (raw != null) {
      try { state.hk = Core.hkNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.hk = Core.hkNormalize(null);
  }

  function hkSave() { lsSet(LS_HOLIDAYKCAL, JSON.stringify(state.hk)); }

  function hkNow() { return Core.hkCalc(state.hk); }

  function hkPresetsMarkup() {
    return Core.hkPresets().map(function (p) {
      var on = state.hk.preset === p.id;
      return '<button type="button" class="hk-chip' + (on ? " is-active" : "") + '" data-act="hk-preset" data-value="' + esc(p.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(p.label) + "</button>";
    }).join("");
  }

  function hkTabsMarkup() {
    var foods = Core.hkFoods();
    return Core.hkGroups().map(function (g) {
      var on = state.hk.group === g.id;
      var n = g.id === "all" ? foods.length : foods.filter(function (f) { return f.group === g.id; }).length;
      return '<button type="button" class="hk-chip' + (on ? " is-active" : "") + '" data-act="hk-group" data-value="' + esc(g.id) + '" aria-pressed="' + (on ? "true" : "false") + '"><span aria-hidden="true">' + esc(g.emoji) + "</span>" + esc(g.label) + '<span class="hk-chip__n">' + n + "</span></button>";
    }).join("");
  }

  function hkPickedMarkup(calc) {
    if (!calc.selected.length) return "";
    return '<span class="hk-picked__label">담은 음식 ' + calc.items + '가지</span>' + calc.selected.map(function (it) {
      return '<button type="button" class="hk-picked__chip" data-act="hk-remove" data-value="' + esc(it.id) + '" aria-label="' + esc(it.name + " 빼기") + '">' + esc(it.emoji + " " + it.name + " ×" + it.count) + '<span class="hk-picked__x" aria-hidden="true">✕</span></button>';
    }).join("");
  }

  function hkSummaryMarkup(calc) {
    var lv = calc.level === "over" ? "over" : (calc.level === "caution" ? "caution" : "ok");
    var msg = calc.level === "over" ? "하루 기준을 넘었어요" : (calc.level === "caution" ? "하루 기준의 절반을 넘었어요" : "아직 여유가 있어요");
    return '<div class="hk-verdict hk-verdict--' + lv + '">' +
      '<p class="hk-verdict__kicker">' + esc(calc.presetLabel + (calc.presetNote ? " · " + calc.presetNote : "")) + "</p>" +
      '<p class="hk-verdict__main"><b>' + esc(Core.comma(calc.kcal)) + '</b>kcal</p>' +
      '<p class="hk-verdict__metrics">' +
        '<span class="hk-metric"><span class="hk-metric__label">나트륨</span><b>' + esc(Core.comma(calc.sodium)) + 'mg</b><span class="hk-metric__pct">하루 ' + calc.daily.sodium + 'mg의 ' + calc.sodiumPct + '%</span></span>' +
        '<span class="hk-metric"><span class="hk-metric__label">당류</span><b>' + esc(calc.sugar) + 'g</b><span class="hk-metric__pct">하루 ' + calc.daily.sugar + 'g의 ' + calc.sugarPct + '%</span></span>' +
        '<span class="hk-metric"><span class="hk-metric__label">열량</span><b>' + calc.kcalPct + '%</b><span class="hk-metric__pct">하루 ' + Core.comma(calc.daily.kcal) + 'kcal 기준</span></span>' +
      "</p>" +
      '<p class="hk-verdict__msg">' + esc(msg + " · " + calc.weight + "kg 기준") + "</p>" +
      "</div>";
  }

  function hkExerciseMarkup(calc) {
    if (!calc || !calc.items) return "";
    var lead = calc.exercises.length ? "이만큼 태우려면 " + calc.exercises[0].emoji + " " + calc.exercises[0].name + " " + calc.exercises[0].timeText : "";
    return '<p class="hk-ex__lead">' + esc(lead) + "</p>" +
      '<div class="hk-ex__grid">' + calc.exercises.map(function (ex) {
        return '<div class="hk-ex"><span class="hk-ex__emoji" aria-hidden="true">' + esc(ex.emoji) + '</span><span class="hk-ex__name">' + esc(ex.name) + '</span><b class="hk-ex__time">' + esc(ex.timeText) + "</b></div>";
      }).join("") + "</div>";
  }

  function hkCardMarkup(row) {
    var n = row.count;
    return '<article class="hk-card' + (n > 0 ? " is-on" : "") + '">' +
      '<div class="hk-card__head">' +
        '<p class="hk-card__kicker">' + esc(row.groupLabel) + "</p>" +
        '<h4 class="hk-card__title">' + esc(row.emoji + " " + row.name) + "</h4>" +
        '<span class="hk-card__serving">' + esc(row.serving) + "</span>" +
      "</div>" +
      '<p class="hk-card__nums"><b>' + esc(row.kcal) + 'kcal</b> · 나트륨 ' + esc(Core.comma(row.sodium)) + "mg · 당류 " + esc(row.sugar) + "g</p>" +
      '<div class="hk-card__ctrl" role="group" aria-label="' + esc(row.name + " 인분 수") + '">' +
        '<button type="button" class="hk-step" data-act="hk-minus" data-value="' + esc(row.id) + '" aria-label="' + esc(row.name + " 1인분 빼기") + '"' + (n > 0 ? "" : " disabled") + ">−</button>" +
        '<span class="hk-card__count">' + (n > 0 ? esc(n + "인분 · " + Core.comma(row.kcalSum) + "kcal") : "0인분") + "</span>" +
        '<button type="button" class="hk-step" data-act="hk-plus" data-value="' + esc(row.id) + '" aria-label="' + esc(row.name + " 1인분 더하기") + '"' + (n >= 3 ? " disabled" : "") + ">+</button>" +
      "</div>" +
      (row.note ? '<p class="hk-card__note">' + esc(row.note) + "</p>" : "") +
    "</article>";
  }

  function renderHolidayKcal() {
    if (!modeDataReady("holidaykcal")) return;
    if (!$("holidaykcal-pane")) return null;
    if ($("hk-presets")) html($("hk-presets"), hkPresetsMarkup());
    if ($("hk-tabs")) html($("hk-tabs"), hkTabsMarkup());
    var wEl = $("hk-weight");
    if (wEl) {
      var wf = typeof document !== "undefined" && document.activeElement === wEl;
      if (!wf && String(wEl.value) !== String(state.hk.weight)) wEl.value = String(state.hk.weight);
    }
    var calc = hkNow();
    txt($("hk-weight-note"), calc.weight + "kg 기준");
    txt($("hk-count"), calc.groupLabel + " " + calc.matched + "종 · 1인분씩 담아 계산");
    txt($("hk-hint"), calc.items
      ? ("담은 " + calc.items + "가지 · " + Core.comma(calc.kcal) + "kcal · 나트륨 " + calc.sodiumPct + "% · " + (calc.exercises[0] ? calc.exercises[0].name + " " + calc.exercises[0].timeText : ""))
      : "음식 카드의 +를 눌러 1인분씩 담아 보세요");
    if ($("hk-summary")) html($("hk-summary"), hkSummaryMarkup(calc));
    if ($("hk-exercise")) html($("hk-exercise"), hkExerciseMarkup(calc));
    if ($("hk-picked")) html($("hk-picked"), hkPickedMarkup(calc));
    if ($("hk-list")) {
      html($("hk-list"), calc.rows.length
        ? calc.rows.map(hkCardMarkup).join("")
        : '<p class="hk-empty">이 갈래에 음식이 없어요.</p>');
    }
    state.hkText = Core.hkText(calc, MODE_PAGE_URL.holidaykcal);
    var prev = $("hk-preview");
    if (prev) { html(prev, state.hkText ? esc(state.hkText) : ""); show(prev, !!state.hkText); }
    syncCoupangReco();
    return calc;
  }

  function setHkWeight(raw) {
    var next = Core.hkNormalize({ weight: raw, group: state.hk.group, counts: state.hk.counts });
    if (next.weight === state.hk.weight) return false;
    state.hk = next;
    hkSave(); renderHolidayKcal(); return true;
  }

  function stepHkWeight(delta) { return setHkWeight(state.hk.weight + delta); }

  function setHkGroup(id) {
    if (!Core.hkGroupById(id) || state.hk.group === id) return false;
    state.hk = Core.hkNormalize({ weight: state.hk.weight, group: id, counts: state.hk.counts });
    hkSave(); renderHolidayKcal(); syncCoupangReco(); return true;
  }

  function setHkPreset(id) {
    if (!Core.hkPresetById(id)) return false;
    state.hk = Core.hkNormalize({ weight: state.hk.weight, group: state.hk.group, preset: id });
    hkSave(); renderHolidayKcal(); return true;
  }

  function stepHkFood(id, delta) {
    if (!Core.hkFoodById(id)) return false;
    var counts = {};
    Object.keys(state.hk.counts || {}).forEach(function (k) { counts[k] = state.hk.counts[k]; });
    var n = (counts[id] || 0) + delta;
    if (n <= 0) delete counts[id];
    else if (n > 3) n = 3;
    if (n > 0 && n <= 3) counts[id] = n;
    state.hk = Core.hkNormalize({ weight: state.hk.weight, group: state.hk.group, counts: counts });
    hkSave(); renderHolidayKcal(); return true;
  }

  function removeHkFood(id) {
    if (!state.hk.counts || !state.hk.counts[id]) return false;
    var counts = {};
    Object.keys(state.hk.counts).forEach(function (k) { if (k !== id) counts[k] = state.hk.counts[k]; });
    state.hk = Core.hkNormalize({ weight: state.hk.weight, group: state.hk.group, counts: counts });
    hkSave(); renderHolidayKcal(); return true;
  }

  function resetHolidayKcal() {
    state.hk = Core.hkNormalize(null);
    hkSave(); renderHolidayKcal(); return true;
  }

  function copyHolidayKcal() {
    var text = state.hkText || Core.hkText(hkNow(), MODE_PAGE_URL.holidaykcal);
    if (!text) { toast("복사할 칼로리 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 전자레인지·에어프라이어 재가열 시간 계산기 (reheat 모드) ----------
     REHEAT_DATA의 남은 음식 24종을 기기·보관 상태에 맞춰 데우는 시간을 계산합니다.
     입력은 menuPicker.reheat.v1 에 저장. */
  function rhLoad() {
    var raw = lsGet(LS_REHEAT);
    if (raw != null) {
      try { state.rh = Core.rhNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.rh = Core.rhNormalize(null);
  }

  function rhSave() { lsSet(LS_REHEAT, JSON.stringify(state.rh)); }

  function rhNow() { return Core.rhCalc(state.rh); }

  function rhAppliancesMarkup() {
    return Core.rhAppliances().map(function (a) {
      var on = state.rh.appliance === a.id;
      return '<button type="button" class="rh-chip' + (on ? " is-active" : "") + '" data-act="rh-app" data-value="' + esc(a.id) + '" aria-pressed="' + (on ? "true" : "false") + '"><span aria-hidden="true">' + esc(a.emoji) + "</span>" + esc(a.label) + "</button>";
    }).join("");
  }

  function rhStatesMarkup() {
    return Core.rhStates().map(function (s) {
      var on = state.rh.state === s.id;
      return '<button type="button" class="rh-chip' + (on ? " is-active" : "") + '" data-act="rh-state" data-value="' + esc(s.id) + '" aria-pressed="' + (on ? "true" : "false") + '"><span aria-hidden="true">' + esc(s.emoji) + "</span>" + esc(s.label) + "</button>";
    }).join("");
  }

  function rhTabsMarkup() {
    var foods = Core.rhFoods();
    return Core.rhGroups().map(function (g) {
      var on = state.rh.group === g.id;
      var n = g.id === "all" ? foods.length : foods.filter(function (f) { return f.group === g.id; }).length;
      return '<button type="button" class="rh-chip' + (on ? " is-active" : "") + '" data-act="rh-group" data-value="' + esc(g.id) + '" aria-pressed="' + (on ? "true" : "false") + '"><span aria-hidden="true">' + esc(g.emoji) + "</span>" + esc(g.label) + '<span class="rh-chip__n">' + n + "</span></button>";
    }).join("");
  }

  function rhVerdictMarkup(res) {
    if (!res) return "";
    var main = res.available ? res.timeText : "다른 기기로";
    return '<div class="rh-verdict' + (res.available ? "" : " rh-verdict--off") + '">' +
      '<p class="rh-verdict__kicker">' + esc(res.food.emoji + " " + res.food.name + " · " + res.stateEmoji + " " + res.stateLabel + " · " + res.applianceLabel) + "</p>" +
      '<p class="rh-verdict__main"><b>' + esc(main) + "</b></p>" +
      '<p class="rh-verdict__sub">' + esc(res.available ? (res.food.serving + " · " + res.headline) : (res.headline + " — " + res.detail)) + "</p>" +
      (res.food.tip ? '<p class="rh-verdict__tip">💡 ' + esc(res.food.tip) + "</p>" : "") +
      (res.altText ? '<p class="rh-verdict__alt">다른 기기: ' + esc(res.altText) + "</p>" : "") +
      "</div>";
  }

  function rhCardMarkup(food) {
    var res = Core.rhCalc({ appliance: state.rh.appliance, state: state.rh.state, food: food.id, group: state.rh.group });
    var on = state.rh.food === food.id;
    var t = res && res.available ? (res.kind === "mw" ? res.timeText : (res.temp ? res.temp + "℃ " + res.timeText : res.timeText)) : "맞지 않아요";
    return '<button type="button" class="rh-card' + (on ? " is-active" : "") + (res && res.available ? "" : " rh-card--off") + '" data-act="rh-food" data-value="' + esc(food.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
      '<span class="rh-card__kicker">' + esc(Core.rhGroupLabel(food.group)) + "</span>" +
      '<span class="rh-card__title">' + esc(food.emoji + " " + food.name) + "</span>" +
      '<span class="rh-card__serving">' + esc(food.serving) + "</span>" +
      '<span class="rh-card__time">' + esc(t) + "</span>" +
    "</button>";
  }

  function renderReheat() {
    if (!modeDataReady("reheat")) return;
    if (!$("reheat-pane")) return null;
    if ($("rh-appliances")) html($("rh-appliances"), rhAppliancesMarkup());
    if ($("rh-states")) html($("rh-states"), rhStatesMarkup());
    if ($("rh-tabs")) html($("rh-tabs"), rhTabsMarkup());
    var res = rhNow();
    var foods = Core.rhFoods().filter(function (f) { return state.rh.group === "all" || f.group === state.rh.group; });
    txt($("rh-count"), (state.rh.group === "all" ? "전체" : Core.rhGroupLabel(state.rh.group)) + " " + foods.length + "종 · " + Core.rhApplianceLabel(state.rh.appliance) + " · " + Core.rhStateLabel(state.rh.state));
    txt($("rh-hint"), res ? (res.food.emoji + " " + res.food.name + " → " + (res.available ? res.timeText : "다른 기기로")) : "");
    if ($("rh-verdict")) html($("rh-verdict"), rhVerdictMarkup(res));
    if ($("rh-list")) html($("rh-list"), foods.map(rhCardMarkup).join(""));
    if ($("rh-notes")) html($("rh-notes"), Core.rhNotes().map(function (n) { return "<li>" + esc(n) + "</li>"; }).join(""));
    state.rhText = Core.rhText(res, MODE_PAGE_URL.reheat);
    var prev = $("rh-preview");
    if (prev) { html(prev, state.rhText ? esc(state.rhText) : ""); show(prev, !!state.rhText); }
    syncCoupangReco();
    return res;
  }

  function setRhAppliance(id) {
    if (!Core.rhApplianceById(id) || state.rh.appliance === id) return false;
    state.rh = Core.rhNormalize({ appliance: id, state: state.rh.state, group: state.rh.group, food: state.rh.food });
    rhSave(); renderReheat(); return true;
  }

  function setRhState(id) {
    if (!Core.rhStateById(id) || state.rh.state === id) return false;
    state.rh = Core.rhNormalize({ appliance: state.rh.appliance, state: id, group: state.rh.group, food: state.rh.food });
    rhSave(); renderReheat(); return true;
  }

  function setRhGroup(id) {
    if (!Core.rhGroupById(id) || state.rh.group === id) return false;
    state.rh = Core.rhNormalize({ appliance: state.rh.appliance, state: state.rh.state, group: id, food: state.rh.food });
    rhSave(); renderReheat(); syncCoupangReco(); return true;
  }

  function setRhFood(id) {
    if (!Core.rhFoodById(id) || state.rh.food === id) return false;
    state.rh = Core.rhNormalize({ appliance: state.rh.appliance, state: state.rh.state, group: state.rh.group, food: id });
    rhSave(); renderReheat(); return true;
  }

  function resetReheat() {
    state.rh = Core.rhNormalize(null);
    rhSave(); renderReheat(); return true;
  }

  function copyReheat() {
    var text = state.rhText || Core.rhText(rhNow(), MODE_PAGE_URL.reheat);
    if (!text) { toast("복사할 재가열 정보가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 브랜드 · 편의점 꿀조합 모드 ----------
     MENU_DATA(273종)와 분리된 BRAND_DATA를 씁니다. 메뉴 뽑기 상태는
     그대로 두고 화면만 전환해서, 돌아오면 보던 결과가 남아 있습니다. */
  function renderAppMode() {
    var isMenu = state.appMode === "menu";
    var isBrand = state.appMode === "brand";
    var isFridge = state.appMode === "fridge";
    var isDiet = state.appMode === "diet";
    var isWeekly = state.appMode === "weekly";
    var isNutrition = state.appMode === "nutrition";
    var isSituation = state.appMode === "situation";
    var isValue = state.appMode === "value";
    var isShop = state.appMode === "shopping";
    var isSav = state.appMode === "saving";
    var isMeals = state.appMode === "meals";
    var isAnju = state.appMode === "anju";
    var isCafe = state.appMode === "cafe";
    var isDelivery = state.appMode === "delivery";
    var isCvs = state.appMode === "cvs";
    var isParty = state.appMode === "party";
    var isHomevs = state.appMode === "homevs";
    var isSafe = state.appMode === "safe";
    var isMealprep = state.appMode === "mealprep";
    var isCaffeine = state.appMode === "caffeine";
    var isWorkout = state.appMode === "workout";
    var isSolo = state.appMode === "solo";
    var isLeftover = state.appMode === "leftover";
    var isNight = state.appMode === "night";
    var isSpike = state.appMode === "spike";
    var isOffice = state.appMode === "office";
    var isWeekplan = state.appMode === "weekplan";
    var isCoupon = state.appMode === "coupon";
    var isExpiry = state.appMode === "expiry";
    var isMonthbudget = state.appMode === "monthbudget";
    var isSeasonal = state.appMode === "seasonal";
    var isAlcohol = state.appMode === "alcohol";
    var isSplitbill = state.appMode === "splitbill";
    var isFoodguide = state.appMode === "foodguide";
    var isUnitconv = state.appMode === "unitconv";
    var isTimer = state.appMode === "timer";
    var isSeollal = state.appMode === "seollal";
    var isMeatcut = state.appMode === "meatcut";
    var isWaste = state.appMode === "waste";
    var isProtein = state.appMode === "protein";
    var isHolidaykcal = state.appMode === "holidaykcal";
    var isReheat = state.appMode === "reheat";
    var isGiftset = state.appMode === "giftset";
    var isSober = state.appMode === "sober";
    var isCharye = state.appMode === "charye";
    var isHleft = state.appMode === "hleft";
    var isSoup = state.appMode === "soup";
    var isRamen = state.appMode === "ramen";
    var isSeasoning = state.appMode === "seasoning";
    var isAirfryer = state.appMode === "airfryer";
    var isUnitprice = state.appMode === "unitprice";
    var isRice = state.appMode === "rice";
    var isBroth = state.appMode === "broth";
    var isDefrost = state.appMode === "defrost";
    var isMwatt = state.appMode === "mwatt";
    var isCoffeebrew = state.appMode === "coffeebrew";
    var isPasta = state.appMode === "pasta";
    var isPickle = state.appMode === "pickle";
    var isBakingpan = state.appMode === "bakingpan";
    show($("menu-pane"), isMenu);
    show($("brand-pane"), isBrand);
    show($("fridge-pane"), isFridge);
    show($("diet-pane"), isDiet);
    show($("weekly-pane"), isWeekly);
    show($("nutrition-pane"), isNutrition);
    show($("situation-pane"), isSituation);
    show($("value-pane"), isValue);
    show($("shopping-pane"), isShop);
    show($("savings-pane"), isSav);
    show($("meals-pane"), isMeals);
    show($("anju-pane"), isAnju);
    show($("cafe-pane"), isCafe);
    show($("delivery-pane"), isDelivery);
    show($("cvs-pane"), isCvs);
    show($("party-pane"), isParty);
    show($("homevs-pane"), isHomevs);
    show($("safe-pane"), isSafe);
    show($("mealprep-pane"), isMealprep);
    show($("caffeine-pane"), isCaffeine);
    show($("workout-pane"), isWorkout);
    show($("solo-pane"), isSolo);
    show($("leftover-pane"), isLeftover);
    show($("night-pane"), isNight);
    show($("spike-pane"), isSpike);
    show($("office-pane"), isOffice);
    show($("weekplan-pane"), isWeekplan);
    show($("coupon-pane"), isCoupon);
    show($("expiry-pane"), isExpiry);
    show($("monthbudget-pane"), isMonthbudget);
    show($("seasonal-pane"), isSeasonal);
    show($("alcohol-pane"), isAlcohol);
    show($("splitbill-pane"), isSplitbill);
    show($("foodguide-pane"), isFoodguide);
    show($("unitconv-pane"), isUnitconv);
    show($("timer-pane"), isTimer);
    show($("seollal-pane"), isSeollal);
    show($("meatcut-pane"), isMeatcut);
    show($("waste-pane"), isWaste);
    show($("protein-pane"), isProtein);
    show($("holidaykcal-pane"), isHolidaykcal);
    show($("reheat-pane"), isReheat);
    show($("giftset-pane"), isGiftset);
    show($("sober-pane"), isSober);
    show($("charye-pane"), isCharye);
    show($("hleft-pane"), isHleft);
    show($("soup-pane"), isSoup);
    show($("ramen-pane"), isRamen);
    show($("seasoning-pane"), isSeasoning);
    show($("airfryer-pane"), isAirfryer);
    show($("unitprice-pane"), isUnitprice);
    show($("rice-pane"), isRice);
    show($("broth-pane"), isBroth);
    show($("defrost-pane"), isDefrost);
    show($("mwatt-pane"), isMwatt);
    show($("coffeebrew-pane"), isCoffeebrew);
    show($("pasta-pane"), isPasta);
    show($("pickle-pane"), isPickle);
    show($("bakingpan-pane"), isBakingpan);
    /* 식단·알레르기 필터 바는 후보를 뽑는 4개 모드에서만 보입니다 */
    show($("diet-filter-bar"), isMenu || isWeekly || isNutrition || isSituation);
    var btns = [
      { el: $("app-switch-menu"), on: isMenu },
      { el: $("app-switch-brand"), on: isBrand },
      { el: $("app-switch-fridge"), on: isFridge },
      { el: $("app-switch-diet"), on: isDiet },
      { el: $("app-switch-weekly"), on: isWeekly },
      { el: $("app-switch-nutrition"), on: isNutrition },
      { el: $("app-switch-situation"), on: isSituation },
      { el: $("app-switch-value"), on: isValue },
      { el: $("app-switch-shop"), on: isShop },
      { el: $("app-switch-save"), on: isSav },
      { el: $("app-switch-meals"), on: isMeals },
      { el: $("app-switch-anju"), on: isAnju },
      { el: $("app-switch-cafe"), on: isCafe },
      { el: $("app-switch-delivery"), on: isDelivery },
      { el: $("app-switch-cvs"), on: isCvs },
      { el: $("app-switch-party"), on: isParty },
      { el: $("app-switch-homevs"), on: isHomevs },
      { el: $("app-switch-safe"), on: isSafe },
      { el: $("app-switch-mealprep"), on: isMealprep },
      { el: $("app-switch-caffeine"), on: isCaffeine },
      { el: $("app-switch-workout"), on: isWorkout },
      { el: $("app-switch-solo"), on: isSolo },
      { el: $("app-switch-leftover"), on: isLeftover },
      { el: $("app-switch-night"), on: isNight },
      { el: $("app-switch-spike"), on: isSpike },
      { el: $("app-switch-office"), on: isOffice },
      { el: $("app-switch-weekplan"), on: isWeekplan },
      { el: $("app-switch-coupon"), on: isCoupon },
      { el: $("app-switch-expiry"), on: isExpiry },
      { el: $("app-switch-monthbudget"), on: isMonthbudget },
      { el: $("app-switch-seasonal"), on: isSeasonal },
      { el: $("app-switch-alcohol"), on: isAlcohol },
      { el: $("app-switch-splitbill"), on: isSplitbill },
      { el: $("app-switch-foodguide"), on: isFoodguide },
      { el: $("app-switch-unitconv"), on: isUnitconv },
      { el: $("app-switch-timer"), on: isTimer },
      { el: $("app-switch-seollal"), on: isSeollal },
      { el: $("app-switch-meatcut"), on: isMeatcut },
      { el: $("app-switch-waste"), on: isWaste },
      { el: $("app-switch-protein"), on: isProtein },
      { el: $("app-switch-holidaykcal"), on: isHolidaykcal },
      { el: $("app-switch-reheat"), on: isReheat },
      { el: $("app-switch-giftset"), on: isGiftset },
      { el: $("app-switch-sober"), on: isSober },
      { el: $("app-switch-charye"), on: isCharye },
      { el: $("app-switch-hleft"), on: isHleft },
      { el: $("app-switch-soup"), on: isSoup },
      { el: $("app-switch-ramen"), on: isRamen },
      { el: $("app-switch-seasoning"), on: isSeasoning },
      { el: $("app-switch-airfryer"), on: isAirfryer },
      { el: $("app-switch-unitprice"), on: isUnitprice },
      { el: $("app-switch-rice"), on: isRice },
      { el: $("app-switch-broth"), on: isBroth },
      { el: $("app-switch-defrost"), on: isDefrost },
      { el: $("app-switch-mwatt"), on: isMwatt },
      { el: $("app-switch-coffeebrew"), on: isCoffeebrew },
      { el: $("app-switch-pasta"), on: isPasta },
      { el: $("app-switch-pickle"), on: isPickle },
      { el: $("app-switch-bakingpan"), on: isBakingpan },
      { el: $("quick-menu"), on: isMenu },
      { el: $("quick-brand"), on: isBrand },
      { el: $("quick-fridge"), on: isFridge },
      { el: $("quick-diet"), on: isDiet },
      { el: $("quick-weekly"), on: isWeekly },
      { el: $("quick-nutrition"), on: isNutrition },
      { el: $("quick-situation"), on: isSituation },
      { el: $("quick-value"), on: isValue },
      { el: $("quick-shop"), on: isShop },
      { el: $("quick-save"), on: isSav },
      { el: $("quick-meals"), on: isMeals },
      { el: $("quick-anju"), on: isAnju },
      { el: $("quick-cafe"), on: isCafe },
      { el: $("quick-delivery"), on: isDelivery },
      { el: $("quick-cvs"), on: isCvs },
      { el: $("quick-party"), on: isParty },
      { el: $("quick-homevs"), on: isHomevs },
      { el: $("quick-safe"), on: isSafe },
      { el: $("quick-mealprep"), on: isMealprep },
      { el: $("quick-caffeine"), on: isCaffeine },
      { el: $("quick-workout"), on: isWorkout },
      { el: $("quick-solo"), on: isSolo },
      { el: $("quick-leftover"), on: isLeftover },
      { el: $("quick-night"), on: isNight },
      { el: $("quick-spike"), on: isSpike },
      { el: $("quick-office"), on: isOffice },
      { el: $("quick-weekplan"), on: isWeekplan },
      { el: $("quick-coupon"), on: isCoupon },
      { el: $("quick-expiry"), on: isExpiry },
      { el: $("quick-monthbudget"), on: isMonthbudget },
      { el: $("quick-seasonal"), on: isSeasonal },
      { el: $("quick-alcohol"), on: isAlcohol },
      { el: $("quick-splitbill"), on: isSplitbill },
      { el: $("quick-foodguide"), on: isFoodguide },
      { el: $("quick-unitconv"), on: isUnitconv },
      { el: $("quick-timer"), on: isTimer },
      { el: $("quick-seollal"), on: isSeollal },
      { el: $("quick-meatcut"), on: isMeatcut },
      { el: $("quick-waste"), on: isWaste },
      { el: $("quick-protein"), on: isProtein },
      { el: $("quick-holidaykcal"), on: isHolidaykcal },
      { el: $("quick-reheat"), on: isReheat },
      { el: $("quick-giftset"), on: isGiftset },
      { el: $("quick-sober"), on: isSober },
      { el: $("quick-charye"), on: isCharye },
      { el: $("quick-hleft"), on: isHleft },
      { el: $("quick-soup"), on: isSoup },
      { el: $("quick-ramen"), on: isRamen },
      { el: $("quick-seasoning"), on: isSeasoning },
      { el: $("quick-airfryer"), on: isAirfryer },
      { el: $("quick-unitprice"), on: isUnitprice },
      { el: $("quick-rice"), on: isRice },
      { el: $("quick-broth"), on: isBroth },
      { el: $("quick-defrost"), on: isDefrost },
      { el: $("quick-mwatt"), on: isMwatt },
      { el: $("quick-coffeebrew"), on: isCoffeebrew },
      { el: $("quick-pasta"), on: isPasta },
      { el: $("quick-pickle"), on: isPickle },
      { el: $("quick-bakingpan"), on: isBakingpan }
    ];
    btns.forEach(function (b) {
      if (!b.el) return;
      b.el.setAttribute("aria-selected", b.on ? "true" : "false");
      if (b.el.getAttribute("data-act") === "quick-mode") {
        b.el.setAttribute("aria-pressed", b.on ? "true" : "false");
      }
      toggleClass(b.el, "is-active", b.on);
    });
    syncAppSwitchMore();
    renderDietFilterBar();
    syncCoupangReco();
    syncToolStar();
    positionCompareBox();
  }

  /* ---------- 모드 탭: 핵심 3탭 + '전체 모드' 펼치기 ----------
     처음에는 핵심 3탭만 보이고, 나머지 56개는 '전체 모드 59개' 버튼으로 펼칩니다.
     다른 경로(빠른 칩·딥링크·결과 카드 버튼)로 숨은 모드를 켜면 버튼에 그 모드 이름을 보여 줍니다. */
  function syncAppSwitchMore() {
    var box = $("app-switch");
    var more = $("app-switch-more");
    if (!box || !more) return;
    var open = !!(box.classList && box.classList.contains("is-open"));
    var active = $("app-switch-" + state.appMode);
    var activeExtra = !!(active && active.classList && active.classList.contains("app-switch__btn--extra"));
    toggleClass(more, "is-open", open);
    toggleClass(more, "is-active-mode", activeExtra && !open);
    more.setAttribute("aria-expanded", open ? "true" : "false");
    var label = $("app-switch-more-label");
    if (label) {
      if (open) label.textContent = "모드 접기";
      else if (activeExtra) label.textContent = String(active.textContent || "").trim() + " · 전체 모드";
      else label.textContent = "전체 모드 59개";
    }
  }

  /* '전체 모드'로 모드 탭을 펼치거나 접습니다. */
  function toggleAppSwitchMore() {
    var box = $("app-switch");
    if (!box || !box.classList) return;
    toggleClass(box, "is-open", !box.classList.contains("is-open"));
    renderAppMode();
  }

  /* ---------- 2026-12-31 첫 화면 다이어트: 허브 더보기 토글 + 가로 스크롤 끝 페이드 ---------- */
  function toggleSeasonHub() {
    var box = $("season-hub");
    var btn = $("season-hub-toggle");
    var extra = $("season-hub-extra");
    if (!box || !btn || !extra) return;
    var open = btn.getAttribute("aria-expanded") !== "true";
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    extra.hidden = !open;
    toggleClass(box, "is-open", open);
    toggleClass(btn, "is-open", open);
    var label = $("season-hub-toggle-label");
    if (label) label.textContent = open ? "접기" : "더보기";
    syncAllScrollFades();
  }

  /* 가로 스크롤 행이 실제로 넘칠 때만 좌/우 끝 페이드 마스크(.fade-x)를 켭니다. */
  function syncScrollFadeRow(row) {
    if (!row || !row.classList) return;
    var max = (row.scrollWidth || 0) - (row.clientWidth || 0);
    toggleClass(row, "is-fade-left", max > 1 && (row.scrollLeft || 0) > 6);
    toggleClass(row, "is-fade-right", max > 1 && (row.scrollLeft || 0) < max - 1);
  }

  function syncAllScrollFades() {
    if (typeof document === "undefined" || !document.querySelectorAll) return;
    var rows = document.querySelectorAll(".fade-x");
    for (var i = 0; i < rows.length; i++) syncScrollFadeRow(rows[i]);
  }

  function initScrollFades() {
    /* 테스트용 최소 DOM 스텁에는 querySelectorAll이 없어 건너뜁니다. */
    if (typeof document === "undefined" || !document.querySelectorAll) return;
    var rows = document.querySelectorAll(".fade-x");
    for (var i = 0; i < rows.length; i++) {
      (function (row) {
        if (row.addEventListener) row.addEventListener("scroll", function () { syncScrollFadeRow(row); }, { passive: true });
      })(rows[i]);
    }
    syncAllScrollFades();
    if (typeof window !== "undefined" && window.addEventListener) {
      window.addEventListener("resize", syncAllScrollFades);
      window.addEventListener("load", syncAllScrollFades);
    }
    if (hasTimeout()) window.setTimeout(syncAllScrollFades, 500);
  }

  /* 첫 화면 빠른 바로가기에서 섹션으로 부드럽게 이동 */
  function jumpToSection(id) {
    var target = id ? $(id) : null;
    if (!target || typeof target.scrollIntoView !== "function") return;
    try { scrollToEl(target, "center"); } catch (e) { /* 무시 */ }
  }

  /* 빠른 바로가기로 모드를 바꿨을 때, 뽑기 화면이 화면 밖이면 그쪽으로 시선을 보내 준다 */
  function revealAppSwitch() {
    var el = $("app-switch");
    if (!el || typeof el.getBoundingClientRect !== "function") return;
    var rect = el.getBoundingClientRect();
    var vh = (typeof window !== "undefined" && window.innerHeight) || 0;
    if (!vh) return;
    if (rect.top < 0 || rect.bottom > vh) jumpToSection("app-switch");
  }

  /* 모드별 패널 id — 검색용 전용 페이지(party.html 등)는 자기 모드 패널 하나만 담고 함께 동작합니다. */
  var APP_PANE_IDS = {
    menu: "menu-pane", brand: "brand-pane", fridge: "fridge-pane", diet: "diet-pane",
    weekly: "weekly-pane", nutrition: "nutrition-pane", situation: "situation-pane",
    value: "value-pane", shopping: "shopping-pane", saving: "savings-pane",
    meals: "meals-pane", anju: "anju-pane", cafe: "cafe-pane", delivery: "delivery-pane",
    cvs: "cvs-pane", party: "party-pane", homevs: "homevs-pane", safe: "safe-pane",
    mealprep: "mealprep-pane", caffeine: "caffeine-pane", workout: "workout-pane", solo: "solo-pane",
    leftover: "leftover-pane", night: "night-pane", spike: "spike-pane", office: "office-pane",
    weekplan: "weekplan-pane", coupon: "coupon-pane", expiry: "expiry-pane", monthbudget: "monthbudget-pane",
    seasonal: "seasonal-pane", alcohol: "alcohol-pane",
    splitbill: "splitbill-pane", foodguide: "foodguide-pane",
    unitconv: "unitconv-pane", timer: "timer-pane",
    seollal: "seollal-pane", meatcut: "meatcut-pane",
    waste: "waste-pane", protein: "protein-pane",
    holidaykcal: "holidaykcal-pane", reheat: "reheat-pane",
    giftset: "giftset-pane", sober: "sober-pane",
    charye: "charye-pane", hleft: "hleft-pane", soup: "soup-pane", ramen: "ramen-pane", seasoning: "seasoning-pane",
    airfryer: "airfryer-pane",
    unitprice: "unitprice-pane",
    rice: "rice-pane",
    broth: "broth-pane",
    defrost: "defrost-pane",
    mwatt: "mwatt-pane",
    coffeebrew: "coffeebrew-pane",
    pasta: "pasta-pane",
    pickle: "pickle-pane",
    bakingpan: "bakingpan-pane"
  };

  function validAppMode(mode) {
    return (mode && Object.prototype.hasOwnProperty.call(APP_PANE_IDS, mode)) ? mode : "menu";
  }

  /* ---------- 모드별 맞춤 쿠팡 추천 (결과 카드 바로 아래) ----------
     결과가 나온 모드에서만 그 패널 안의 #creco-<mode> 상자를 채워 보여 줍니다.
     첫 화면은 가리지 않고, 추천 검색어(쿠팡 검색 URL)와 사이트 하단과 같은
     다이나믹 배너(위젯 1068092 · AF5533407 · 모드별 subId)를 함께 둡니다. */
  var COUPANG_RECO_VISIBLE = {
    menu: function () { return !!state.lastResult; },
    brand: function () { return !!state.brandResult; },
    fridge: function () { return !!state.fridgePick || (state.fridgeSelected || []).length > 0; },
    diet: function () { return !!state.diet.pickId; },
    weekly: function () { return !!state.weeklyPlan; },
    nutrition: function () { return true; },
    situation: function () { return !!state.sitPick; },
    value: function () { return !!state.valPickId; },
    shopping: function () { return (state.shopMenus || []).length > 0 || (state.shopCustom || []).length > 0; },
    saving: function () { return true; },
    meals: function () { return (state.meals || []).length > 0; },
    anju: function () { return !!state.anjuResult; },
    cafe: function () { return !!state.cafeResult; },
    delivery: function () { return true; },
    cvs: function () { return !!state.cvsResult; },
    party: function () { return true; },
    homevs: function () { return true; },
    safe: function () { return !!state.sfResult; },
    mealprep: function () { return true; },
    caffeine: function () { return true; },
    workout: function () { return true; },
    solo: function () { return !!state.sbResult; },
    leftover: function () { return !!state.lfResult || (state.lf.selected || []).length > 0; },
    night: function () { return !!state.ngResult; },
    spike: function () { return true; },
    office: function () { return true; },
    weekplan: function () { return !!state.wpPlan; },
    coupon: function () { return true; },
    expiry: function () { return (state.exItems || []).length > 0; },
    monthbudget: function () { return true; },
    seasonal: function () { return true; },
    alcohol: function () { return true; },
    splitbill: function () { return true; },
    foodguide: function () { return true; },
    unitconv: function () { return true; },
    timer: function () { return true; },
    seollal: function () { return true; },
    meatcut: function () { return true; },
    waste: function () { return true; },
    protein: function () { return true; },
    holidaykcal: function () { return true; },
    reheat: function () { return true; },
    giftset: function () { return true; },
    sober: function () { return true; },
    charye: function () { return true; },
    hleft: function () { return true; },
    soup: function () { return true; },
    ramen: function () { return true; },
    seasoning: function () { return true; },
    airfryer: function () { return true; },
    unitprice: function () { return true; },
    rice: function () { return true; },
    broth: function () { return true; },
    defrost: function () { return true; },
    mwatt: function () { return true; },
    coffeebrew: function () { return true; },
    pasta: function () { return true; },
    pickle: function () { return true; },
    bakingpan: function () { return true; }
  };

  /* 술 깨는 시간 — 마신 술 종류에 맞춰 쿠팡 추천을 바꿉니다(비어 있으면 기본 추천). */
  function alcoholRecoVariant() {
    var d = (state.al && state.al.drinks) || {};
    var has = function (ids) { return ids.some(function (id) { return (d[id] || 0) > 0; }); };
    if (has(["beer-glass", "beer-can", "beer-bottle"])) return "beer";
    if (has(["soju-shot", "soju-bottle", "makgeolli-bowl", "makgeolli-bottle", "cheongha-glass"])) return "soju";
    if (has(["wine-glass", "champagne-glass", "highball", "whisky-shot"])) return "wine";
    return "";
  }

  /* 결과값 기반 쿠팡 추천 맥락 (24차) — variant(갈래·상황) + tier(결과 구간) + vars(문구 채우기).
     · menu: 뽑은 메뉴 이름·스타일(국물·면·밥·매운맛·가벼움·커피·티·주스)
     · giftset: 선물 갈래 + 예산대 / holidaykcal: 칼로리 구간 / alcohol: 잔 수 구간 / sober: 주종 + 목표
     · diet·protein: 식단 목표 / party·splitbill·seollal: 인원 구간 / caffeine·spike: 기준 초과 여부
     · reheat: 기기 / cvs: 목적 / homevs·delivery: 더 싼 쪽 / value·weekplan·office·saving·monthbudget: 금액 구간 */
  function coupangRecoContext(mode) {
    try {
      if (mode === "menu") {
        var catId = state.lastResultCategory || state.categoryId;
        var item = state.lastResult && (state.lastResultCategory || state.categoryId) === catId ? state.lastResult : null;
        var dish = item ? String(item.name || "") : "";
        var tags = (item && item.tags) || [];
        var tier = "";
        if (dish) {
          if (catId === "drinks") {
            var grp = item.group || "";
            tier = (grp === "커피" || grp === "라떼" || grp === "디카페인") ? "coffee" : (grp === "티·에이드" ? "tea" : (grp === "스무디·주스" ? "juice" : ""));
          } else {
            var hasTag = function (t) { return tags.indexOf(t) > -1; };
            if (hasTag("면")) tier = "noodle";
            else if (hasTag("국물")) tier = "soup";
            else if (hasTag("밥")) tier = "rice";
            else if (hasTag("매운맛") || hasTag("매운 거")) tier = "spicy";
            else if (hasTag("가벼움") || hasTag("다이어트/가벼운") || hasTag("저칼로리")) tier = "light";
            else tier = "pick";
          }
        }
        return { category: catId, tier: tier, dish: dish };
      }
      if (mode === "brand") {
        var g = "";
        if (state.brandResult) g = state.brandResult.kind === "combo" ? "cvs" : (state.brandResult.group || "");
        if (!g && state.brandGroup && state.brandGroup !== "all") g = state.brandGroup;
        return { group: g };
      }
      if (mode === "diet") {
        var dm = state.diet.pickId ? Core.dietMealById(state.diet.pickId) : null;
        return { group: state.diet.goal, tier: state.diet.goal, dish: dm ? dm.name : "" };
      }
      if (mode === "situation") return { situation: state.sit && state.sit.id };
      if (mode === "value") {
        var vmin = Number(state.val.min) || 0;
        return { tier: vmin <= 15000 ? "m15" : (vmin <= 20000 ? "m20" : "m25") };
      }
      if (mode === "saving") {
        var ms = Core.savingsCalc(state.sav).monthlySaved || 0;
        return { tier: ms >= 100000 ? "sbig" : (ms >= 30000 ? "s10" : "s3"), vars: { save: Core.comma(ms) } };
      }
      if (mode === "delivery") {
        var dvc = Core.deliveryCalc(state.dv);
        return { tier: dvc.cheaper === "pickup" ? "pickup" : (dvc.cheaper === "delivery" ? "delivery" : "") };
      }
      if (mode === "cvs") return { tier: state.cvsPurpose };
      if (mode === "party") {
        var pc = Core.partyCalc(state.pa);
        var pn = pc.people || 0;
        return { tier: pn <= 3 ? "p3" : (pn <= 5 ? "p5" : "p6"), vars: { people: pn } };
      }
      if (mode === "homevs") {
        var hvc = Core.homeCalc(state.hm);
        return { tier: hvc.cheaper === "home" ? "home" : (hvc.cheaper === "out" ? "out" : "") };
      }
      if (mode === "mealprep") return { tier: state.mp.period === "d5" ? "d5" : "d3", vars: { people: state.mp.people } };
      if (mode === "caffeine") {
        var cfc = Core.caffeineCalc(state.cf);
        var pct = cfc.pct && cfc.pct.caffeine ? cfc.pct.caffeine : 0;
        return { tier: pct >= 100 ? "over" : (pct >= 50 ? "half" : "ok"), vars: { caffeine: cfc.totalCaffeine } };
      }
      if (mode === "spike") { var spc = Core.spikeCheck(state.sp.menuId); return { tier: spc && spc.level ? spc.level : "" }; }
      if (mode === "office") return { tier: "b" + String(state.of.budget == null ? "" : state.of.budget).replace(/[^0-9]/g, "") };
      if (mode === "weekplan") return { tier: ({ "50000": "w50", "80000": "w80", "120000": "w120", "150000": "w150" })[String(state.wp.budget)] || "" };
      if (mode === "monthbudget") { var mbc = Core.monthBudgetCalc(state.mb, new Date()); return { tier: mbc.withinBudget ? "ok" : "over" }; }
      if (mode === "alcohol") {
        var n = Core.alcoholCalc(state.al).totalCount || 0;
        return { situation: alcoholRecoVariant(), tier: n <= 0 ? "" : (n <= 2 ? "few" : (n <= 5 ? "mid" : "many")) };
      }
      if (mode === "splitbill") {
        var pn2 = Core.splitbillCalc(state.dp).people || 0;
        return { tier: pn2 <= 3 ? "p3" : (pn2 <= 5 ? "p5" : "p6") };
      }
      if (mode === "seollal") {
        var slp = state.sl.people || 0;
        return { tier: slp <= 4 ? "p4" : (slp <= 6 ? "p6" : "p7") };
      }
      if (mode === "protein") {
        var ptc = Core.proteinCalc(state.pt);
        return { group: state.pt.group !== "all" ? state.pt.group : "", tier: state.pt.goal, vars: { goal: Math.round(ptc.target) + "g" } };
      }
      if (mode === "holidaykcal") {
        var hc = Core.hkCalc(state.hk);
        var k = hc.kcal || 0;
        return { group: state.hk.group !== "all" ? state.hk.group : "", tier: k < 1200 ? "light" : (k < 2000 ? "mid" : "heavy"), vars: { kcal: Core.comma(k) } };
      }
      if (mode === "reheat") {
        var ap = state.rh.appliance || "";
        return { group: state.rh.group !== "all" ? state.rh.group : "", tier: ap === "airfryer" ? "airfryer" : (ap === "pan" ? "pan" : (ap ? "mw" : "")) };
      }
      if (mode === "giftset") {
        var gc = Core.gsCalc(state.gs);
        var b = gc.budget || 0;
        var catWords = { beef: "한우", seafood: "굴비·수산", fruit: "과일", nut: "견과", canned: "김·통조림" };
        var cat = gc.best ? gc.best.cat : "";
        return { group: cat, tier: b <= 50000 ? "under5" : (b <= 100000 ? "5to10" : (b <= 200000 ? "10to20" : "over20")), vars: { budget: Core.comma(b) + "원", cat: catWords[cat] || "" } };
      }
      if (mode === "sober") return { group: state.dr && state.dr.drink ? state.dr.drink : "", tier: state.dr && state.dr.goal ? state.dr.goal : "" };
      if (mode === "charye") {
        var cyc2 = Core.cyCalc(state.cy);
        return { group: cyc2.styleId, tier: cyc2.people <= 4 ? "p4" : (cyc2.people <= 6 ? "p6" : "p7"), vars: { people: cyc2.people } };
      }
      if (mode === "hleft") {
        var hlc2 = Core.hlCalc(state.hl);
        var hlSel = hlc2.selected || [];
        var hlGrp = hlSel.length ? hlSel[0].cat : "";
        return { group: hlGrp, tier: hlc2.readyCount >= 3 ? "many" : (hlc2.readyCount >= 1 ? "some" : "none") };
      }
      if (mode === "soup") {
        var spc2 = Core.soupCalc(state.su);
        var spn = spc2.people || 0;
        return { group: spc2.brothId, tier: spn <= 2 ? "p2" : (spn <= 4 ? "p4" : "p6"), dish: spc2.menu ? spc2.menu.name : "",
          vars: { dish: spc2.menu ? spc2.menu.name : "", people: spn } };
      }
      if (mode === "ramen") {
        var rmc2 = Core.ramenCalc(state.ra);
        var rmb = Core.ramenBaseById(state.ra.base) || {};
        var rmvars = { dish: rmc2.comboLabel || "", kcal: Core.comma(rmc2.totalKcal), sodium: Core.comma(rmc2.totalSodium), pct: rmc2.dailyPct };
        Object.keys(rmvars).forEach(function (k) { rmvars[k] = String(rmvars[k]).slice(0, 24); });
        return { group: rmb.family || "mild", tier: rmc2.sodiumLevel || "mid", vars: rmvars };
      }
      if (mode === "seasoning") {
        var sgc2 = Core.seasoningCalc(state.sg);
        var sgd = Core.seasoningDishById(state.sg.dish) || {};
        var sgvars = { dish: sgc2.dishName || "", people: sgc2.people, taste: sgc2.tasteLabel };
        Object.keys(sgvars).forEach(function (k) { sgvars[k] = String(sgvars[k]).slice(0, 24); });
        return { group: sgd.family || "stirfry", tier: state.sg.taste || "basic", vars: sgvars };
      }
      if (mode === "airfryer") {
        var afc2 = Core.airfryerCalc(state.af);
        var afd = Core.airfryerFoodById(state.af.food) || {};
        var afvars = { food: afc2.foodName || "", temp: afc2.afTemp, minutes: afc2.afMin, people: afc2.servings };
        Object.keys(afvars).forEach(function (k) { afvars[k] = String(afvars[k]).slice(0, 24); });
        return { group: afd.group || "frozen", tier: afc2.servings <= 1 ? "s1" : (afc2.servings <= 2 ? "s2" : "smany"), vars: afvars };
      }
      if (mode === "unitprice") return { group: state.up && state.up.unit ? state.up.unit : "" };
      if (mode === "rice") { var rcg = Core.riceGrainById(state.rc && state.rc.grain); return { group: rcg ? rcg.group : "" }; }
      if (mode === "broth") { var brg = Core.brothById(state.br && state.br.broth); return { group: brg ? brg.group : "" }; }
      if (mode === "defrost") { var dfg = Core.defrostFoodById(state.df && state.df.food); return { group: dfg ? dfg.group : "", tier: state.df && state.df.method }; }
      if (mode === "mwatt") { var mwc2 = Core.mwattCalc(state.mw); return { group: mwc2.groupId || "", tier: mwc2.direction || "" }; }
      if (mode === "coffeebrew") { var cbc2 = Core.cbCalc(state.cb); return { group: cbc2.methodId || "", tier: cbc2.strengthId || "" }; }
      if (mode === "pasta") { var pac2 = Core.paCalc(state.ps); return { group: pac2.shapeGroup || "", tier: pac2.donenessId || "" }; }
      if (mode === "pickle") { var pkc2 = Core.pkCalc(state.pk); return { group: pkc2.coupangGroup || "", tier: pkc2.coupangTier || "" }; }
      if (mode === "bakingpan") { var bpc2 = Core.bpCalc(state.bp); return { group: bpc2.coupangGroup || "", tier: bpc2.coupangTier || "" }; }
      if (mode === "foodguide") return { group: state.fg && state.fg.tab === "storage" ? "storage" : "" };
      if (mode === "timer") return { group: state.tm && state.tm.group };
      if (mode === "meatcut") return { group: state.mc && state.mc.group !== "all" ? state.mc.group : "" };
      if (mode === "waste") return { group: state.ws && state.ws.group !== "all" ? state.ws.group : "" };
      if (mode === "seasonal") return { situation: Core.seasonalSeasonOf(state.se.month) };
      if (mode === "night") return { situation: state.ng && state.ng.situation };
    } catch (e) { /* 계산이 안 되면 기본 추천으로 */ }
    return {};
  }

  function coupangRecoMarkup(rec) {
    if (!rec) return "";
    var chips = (rec.items || []).map(function (it) {
      return '<li><a class="creco__chip" data-coupang="1" href="' + esc(it.url) + '" target="_blank" rel="noopener sponsored nofollow">' +
        esc(it.label) + '<span class="creco__chip-arrow" aria-hidden="true">↗</span></a></li>';
    }).join("");
    return '<section class="creco__box" aria-label="' + esc(rec.title) + '">' +
      '<div class="creco__head">' +
        '<p class="creco__kicker">' + esc(rec.kicker) + '</p>' +
        '<p class="creco__title">' + esc(rec.title) + '</p>' +
      '</div>' +
      '<p class="creco__lead">' + esc(rec.lead) + '</p>' +
      '<ul class="creco__chips">' + chips + '</ul>' +
      '<div class="coupang-banner creco__banner">' +
        '<iframe class="coupang-banner__frame" src="' + esc(rec.bannerSrc) + '" width="680" height="140" frameborder="0" scrolling="no" referrerpolicy="unsafe-url" loading="lazy" title="쿠팡 추천 상품 배너"></iframe>' +
      '</div>' +
      '<p class="creco__disclosure">' + esc(rec.disclosure) + '</p>' +
      '<p class="creco__note">검색어를 누르면 쿠팡 검색 결과로 열려요. 가격·배송은 쿠팡에서 확인하세요.</p>' +
    '</section>';
  }

  /* 배너 iframe(680×140)을 상자 너비에 맞춰 줄입니다 (index.html 하단 배너와 같은 방식) */
  function fitCoupangRecoBanners(el) {
    if (!el || typeof el.querySelectorAll !== "function") return;
    var boxes = el.querySelectorAll(".creco__banner");
    for (var i = 0; i < boxes.length; i++) {
      var box = boxes[i];
      var frame = box && box.querySelector ? box.querySelector("iframe") : null;
      if (!frame || !box.clientWidth) continue;
      var s = Math.min(1, box.clientWidth / 680);
      frame.style.transform = "scale(" + s + ")";
      box.style.height = Math.ceil(140 * s) + "px";
    }
  }

  function syncCoupangReco() {
    var mode = state.appMode;
    Object.keys(APP_PANE_IDS).forEach(function (m) {
      if (m === mode) return;
      var other = $("creco-" + m);
      if (other && !other.hidden) show(other, false);
    });
    var el = $("creco-" + mode);
    if (!el) return null;
    var visible = COUPANG_RECO_VISIBLE[mode] ? !!COUPANG_RECO_VISIBLE[mode]() : false;
    if (!visible) {
      if (el.innerHTML) html(el, "");
      el._recoKey = "";
      show(el, false);
      return null;
    }
    var rec = Core.coupangReco(mode, coupangRecoContext(mode));
    if (!rec) { show(el, false); return null; }
    var key = Core.coupangRecoKey(rec);
    if (el._recoKey !== key || !el.innerHTML) {
      html(el, coupangRecoMarkup(rec));
      el._recoKey = key;
      show(el, true);
      fitCoupangRecoBanners(el);
    } else {
      show(el, true);
    }
    return rec;
  }

  /* 전용 페이지인지: <body data-initial-app="party"> 처럼 첫 화면 모드를 지정한 페이지 */
  function isStandalonePage() {
    return !!(document.body && document.body.getAttribute && document.body.getAttribute("data-initial-app"));
  }

  /* 전용 페이지에 없는 모드로 넘어가야 하면(예: 모임 주문 → 정산 도우미) 메인 앱의 그 모드로 보냅니다. */
  function leaveStandalone(mode) {
    if (typeof window === "undefined" || !window.location) return false;
    window.location.href = mode === "menu" ? "index.html" : "index.html?app=" + encodeURIComponent(mode);
    return true;
  }

  function setAppMode(mode) {
    var next = validAppMode(mode);
    if (isStandalonePage() && !$(APP_PANE_IDS[next])) {
      leaveStandalone(next);
      return;
    }
    if (!modeDataReady(next)) {
      /* 지연 데이터가 필요한 모드: 탭을 누른 순간 데이터부터 불러온 뒤 전환합니다. */
      state.modeLoadPending = next;
      ensureData(modeDataFiles(next), function (ok) {
        if (state.modeLoadPending !== next) return;
        state.modeLoadPending = "";
        if (!ok) {
          toast("모드를 불러오지 못했어요. 잠시 후 다시 시도해 주세요");
          return;
        }
        restoreModeState(next);
        applyAppMode(next);
      });
      return;
    }
    applyAppMode(next);
  }

  /* setAppMode 본체 — 데이터가 준비된 상태에서 실제로 패널을 바꿉니다. */
  function applyAppMode(next) {
    state.modeLoadPending = "";
    state.appMode = next;
    recordToolUse(next);
    renderAppMode();
    if (state.appMode === "brand") {
      renderBrand();
      if (state.brandResult && $("brand-result") && $("brand-result").scrollIntoView) {
        try { scrollToEl($("brand-result"), "center"); } catch (e) { /* 무시 */ }
      }
    } else if (state.appMode === "fridge") {
      renderFridge();
    } else if (state.appMode === "diet") {
      renderDiet();
    } else if (state.appMode === "weekly") {
      renderWeekly();
    } else if (state.appMode === "nutrition") {
      renderNutrition();
    } else if (state.appMode === "situation") {
      renderSituation();
    } else if (state.appMode === "value") {
      renderValue();
    } else if (state.appMode === "shopping") {
      renderShopping();
    } else if (state.appMode === "saving") {
      renderSavings();
    } else if (state.appMode === "meals") {
      renderMeals();
    } else if (state.appMode === "anju") {
      renderAnju();
    } else if (state.appMode === "cafe") {
      renderCafe();
    } else if (state.appMode === "delivery") {
      renderDelivery();
    } else if (state.appMode === "cvs") {
      renderCvs();
    } else if (state.appMode === "party") {
      renderParty();
    } else if (state.appMode === "homevs") {
      renderHomevs();
    } else if (state.appMode === "safe") {
      renderSafe();
    } else if (state.appMode === "mealprep") {
      renderMealprep();
    } else if (state.appMode === "caffeine") {
      renderCaffeine();
    } else if (state.appMode === "workout") {
      renderWorkout();
    } else if (state.appMode === "solo") {
      renderSolo();
    } else if (state.appMode === "leftover") {
      renderLeftover();
    } else if (state.appMode === "night") {
      renderNight();
    } else if (state.appMode === "spike") {
      renderSpike();
    } else if (state.appMode === "office") {
      renderOffice();
    } else if (state.appMode === "weekplan") {
      renderWeekplan();
    } else if (state.appMode === "coupon") {
      renderCoupon();
    } else if (state.appMode === "expiry") {
      renderExpiry();
    } else if (state.appMode === "monthbudget") {
      renderMonthBudget();
    } else if (state.appMode === "seasonal") {
      renderSeasonal();
    } else if (state.appMode === "alcohol") {
      renderAlcohol();
    } else if (state.appMode === "splitbill") {
      renderSplitbill();
    } else if (state.appMode === "foodguide") {
      renderFoodguide();
    } else if (state.appMode === "unitconv") {
      renderUnitconv();
    } else if (state.appMode === "timer") {
      renderTimer();
    } else if (state.appMode === "seollal") {
      renderSeollal();
    } else if (state.appMode === "meatcut") {
      renderMeatcut();
    } else if (state.appMode === "waste") {
      renderWaste();
    } else if (state.appMode === "protein") {
      renderProtein();
    } else if (state.appMode === "holidaykcal") {
      renderHolidayKcal();
    } else if (state.appMode === "reheat") {
      renderReheat();
    } else if (state.appMode === "giftset") {
      renderGiftset();
    } else if (state.appMode === "sober") {
      renderSober();
    } else if (state.appMode === "charye") {
      renderCharye();
    } else if (state.appMode === "hleft") {
      renderHleft();
    } else if (state.appMode === "soup") {
      renderSoup();
    } else if (state.appMode === "ramen") {
      renderRamen();
    } else if (state.appMode === "seasoning") {
      renderSeasoning();
    } else if (state.appMode === "airfryer") {
      renderAirfryer();
    } else if (state.appMode === "unitprice") {
      renderUnitprice();
    } else if (state.appMode === "rice") {
      renderRice();
    } else if (state.appMode === "broth") {
      renderBroth();
    } else if (state.appMode === "defrost") {
      renderDefrost();
    } else if (state.appMode === "mwatt") {
      renderMwatt();
    } else if (state.appMode === "coffeebrew") {
      renderCoffeebrew();
    } else if (state.appMode === "pasta") {
      renderPasta();
    } else if (state.appMode === "pickle") {
      renderPickle();
    } else if (state.appMode === "bakingpan") {
      renderBakingpan();
    }
  }

  function setBrandGroup(groupId) {
    if (groupId !== "all" && !Core.brandGroupById(groupId)) return;
    state.brandGroup = groupId;
    state.brandResult = null;
    renderBrand();
  }

  function brandGroupList() {
    var list = Core.brandGroups().map(function (g) {
      return { id: g.id, label: g.label, count: (g.items || []).length };
    });
    list.push({ id: "all", label: "전체", count: Core.brandAllItems().length });
    return list;
  }

  function brandTabsMarkup() {
    return brandGroupList().map(function (g) {
      var on = g.id === state.brandGroup;
      return '<button type="button" class="brand-tab' + (on ? " is-active" : "") + '"' +
        ' data-act="brand-group" data-group="' + esc(g.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        esc(g.label) + '<span class="brand-tab__n">' + g.count + "</span></button>";
    }).join("");
  }

  function brandNoteText() {
    var count = Core.brandItems(state.brandGroup).length;
    return "지금 " + count + "가지 중 하나를 뽑습니다. 금액은 2026년 수도권 기준 대략값이라 매장·할인에 따라 달라집니다.";
  }

  function brandFactsMarkup(item) {
    var isCombo = item.kind === "combo";
    var lines = Core.brandFeatureLines(item);
    var list = lines.length
      ? "<ul class=\"brand-facts\">" + lines.map(function (l) {
          return "<li>" + esc(l) + "</li>";
        }).join("") + "</ul>"
      : "";
    return '<dl class="result-facts brand-card__facts">' +
      "<div><dt>예상 금액</dt><dd>" + esc(isCombo ? Core.brandPriceRange(item) : Core.brandPriceLabel(item)) + "</dd></div>" +
      "<div><dt>칼로리(대략)</dt><dd>" + esc(Core.brandKcalLabel(item) || "-") + " <small>" + esc(isCombo ? "조합 전체" : (item.unit || "1개") + " 기준") + "</small></dd></div>" +
      "<div><dt>" + esc(isCombo ? "구성" : "특징") + "</dt><dd>" + list + "</dd></div>" +
      (item.tip ? "<div><dt>" + esc(isCombo ? "조리 팁" : "주문 팁") + "</dt><dd>" + esc(item.tip) + "</dd></div>" : "") +
      "<div><dt>종류</dt><dd>" + esc(Core.brandGroupLabel(item)) + (item.tags && item.tags.length ? " · " + esc(item.tags.join(" · ")) : "") + "</dd></div>" +
    "</dl>";
  }

  function brandCardMarkup(item) {
    if (!item) return "";
    var isCombo = item.kind === "combo";
    var title = isCombo ? item.name : item.brand + " " + item.name;
    var mapUrl = !isCombo
      ? "https://map.naver.com/p/search/" + encodeURIComponent(item.brand + " 매장")
      : "https://map.naver.com/p/search/" + encodeURIComponent(item.store === "공통" ? "편의점" : item.store);
    return '<article class="result-card brand-card" data-item="' + esc(item.id) + '">' +
      '<div class="brand-card__head">' +
        '<p class="result-card__kicker">' + esc(Core.brandKicker(item)) + "</p>" +
        '<h3 class="brand-card__title">' + esc(title) + "</h3>" +
        '<p class="result-card__meta">' +
          '<span class="pill">' + esc(Core.brandGroupLabel(item)) + "</span>" +
          '<span class="pill pill--kcal">' + esc(Core.brandKcalLabel(item)) + "</span>" +
          "<span>" + esc(Core.brandPriceLabel(item)) + "</span>" +
        "</p>" +
      "</div>" +
      '<p class="result-card__note">“' + esc(item.note) + "”</p>" +
      brandFactsMarkup(item) +
      '<div class="brand-card__links">' +
        '<a class="btn btn--map btn--naver" href="' + esc(mapUrl) + '" target="_blank" rel="noopener noreferrer">' +
          (isCombo ? "근처 " + esc(item.store === "공통" ? "편의점" : item.store) + " 찾기" : "근처 매장 찾기") + "</a>" +
      "</div>" +
      '<div class="result-card__actions">' +
        '<button type="button" class="btn btn--ghost btn--share" data-act="brand-share">단톡방에 공유</button>' +
        '<button type="button" class="btn btn--primary" data-act="brand-draw">다시 뽑기</button>' +
      "</div>" +
      '<p class="brand-card__foot">금액·칼로리는 대략값입니다. 브랜드명은 메뉴 설명을 위해서만 쓰고, 제휴 관계는 없습니다.</p>' +
    "</article>";
  }

  function renderBrand() {
    if (!modeDataReady("brand")) return;
    var tabs = $("brand-tabs");
    if (tabs) html(tabs, brandTabsMarkup());
    txt($("brand-note"), brandNoteText());
    var item = state.brandResult;
    txt($("brand-slot-kicker"), item ? Core.brandKicker(item) : "오늘의 한 끼");
    txt($("brand-slot-name"), item ? (item.kind === "combo" ? item.name : item.brand + " " + item.name) : "무엇을 뽑을까요?");
    txt($("brand-slot-hint"), item ? Core.brandPriceLabel(item) : "종류를 고르고 뽑기를 누르면 하나가 나옵니다");
    toggleClass($("brand-slot"), "is-filled", !!item);
    html($("brand-result"), item ? brandCardMarkup(item) : "");
  }

  function drawBrand() {
    var item = Core.brandPick(state.brandGroup, Math.random);
    if (!item) {
      toast("뽑을 항목이 없어요. 종류를 다시 골라 주세요");
      return null;
    }
    state.brandResult = item;
    renderBrand();
    toggleClass($("brand-result"), "is-shown", true);
    return item;
  }

  function copyBrand() {
    if (!state.brandResult) return;
    copyToClipboard(Core.brandShareText(state.brandResult, SITE_URL),
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 카드를 길게 눌러 주세요");
  }

  /* ---------- 냉장고 재료로 메뉴 찾기 ('냉장고 파먹기') 모드 ----------
     MENU_DATA(273종)·BRAND_DATA와 분리된 FRIDGE_DATA를 씁니다.
     고른 재료는 localStorage에 저장하지 않고, 모드를 오갈 때만 기억합니다. */
  var FRIDGE_PAGE = 8;

  function fridgeGroupMarkup() {
    return Core.fridgeGroups().map(function (g) {
      var chips = g.items.map(function (it) {
        var on = state.fridgeSelected.indexOf(it.id) > -1;
        return '<button type="button" class="fridge-chip' + (on ? " is-on" : "") + '"' +
          ' data-act="fridge-ing" data-ing="' + esc(it.id) + '"' +
          ' aria-pressed="' + (on ? "true" : "false") + '">' + esc(it.label) + "</button>";
      }).join("");
      return '<div class="fridge-group" data-cat="' + esc(g.id) + '">' +
        '<p class="fridge-group__label">' + esc(g.label) +
          '<small>' + g.items.length + '</small></p>' +
        '<div class="fridge-chips">' + chips + "</div>" +
      "</div>";
    }).join("");
  }

  function fridgeTagList(ids, emptyText) {
    if (!ids || !ids.length) return '<span class="fridge-tag is-empty">' + esc(emptyText) + "</span>";
    return ids.map(function (id) {
      return '<span class="fridge-tag">' + esc(Core.fridgeIngredientLabel(id)) + "</span>";
    }).join("");
  }

  function fridgeStepsMarkup(recipe) {
    var steps = (recipe && recipe.steps) || [];
    return '<ol class="fridge-steps">' + steps.map(function (s) {
      return "<li>" + esc(s) + "</li>";
    }).join("") + "</ol>";
  }

  function fridgeCardMarkup(row) {
    var r = row.recipe;
    var m = row.match;
    var extra = m.extra.length
      ? '<div><dt>있으면 좋은 재료</dt><dd>' + fridgeTagList(m.extra, "") + "</dd></div>"
      : "";
    return '<article class="fridge-card' + (m.missing.length === 0 ? " is-ready" : "") + '"' +
        ' data-recipe="' + esc(r.id) + '">' +
      '<div class="fridge-card__head">' +
        '<div class="fridge-card__title">' +
          '<h4 class="fridge-card__name">' + esc(r.name) + "</h4>" +
          '<p class="fridge-card__note">' + esc(r.note || "") + "</p>" +
        "</div>" +
        '<span class="fridge-rate">' + m.rate + "<small>%</small></span>" +
      "</div>" +
      '<div class="fridge-bar" aria-hidden="true"><span style="width:' + m.rate + '%"></span></div>' +
      '<p class="fridge-card__meta">' +
        '<span class="pill">' + esc(Core.fridgeTimeLabel(r)) + "</span>" +
        '<span class="pill">' + esc(r.level || "") + "</span>" +
        '<span class="pill pill--kcal">' + esc(Core.fridgeKcalLabel(r)) + "</span>" +
        '<span class="fridge-card__count">재료 ' + m.matched.length + "/" + m.needCount + "</span>" +
      "</p>" +
      '<dl class="fridge-facts">' +
        "<div><dt>일치하는 재료</dt><dd>" + fridgeTagList(m.matched, "없음") + "</dd></div>" +
        "<div><dt>부족한 재료</dt><dd>" + fridgeTagList(m.missing, "없음") + "</dd></div>" +
        extra +
      "</dl>" +
      fridgeStepsMarkup(r) +
      '<div class="fridge-card__actions">' +
        '<button type="button" class="btn btn--ghost btn--share" data-act="fridge-copy" data-id="' + esc(r.id) + '">' +
          "부족 재료·레시피 복사</button>" +
        (m.missing.length === 0 ? '<span class="fridge-ready">바로 만들 수 있어요</span>' : "") +
      "</div>" +
    "</article>";
  }

  function fridgePickMarkup(recipe) {
    if (!recipe) return "";
    var m = Core.fridgeMatch(recipe, state.fridgeSelected);
    var head = m.missing.length === 0
      ? "지금 재료로 바로 만들 수 있어요"
      : "부족한 재료 " + m.missing.length + "개만 더 있으면 돼요";
    return '<article class="fridge-pick">' +
      '<p class="fridge-pick__kicker">' + esc(head) + "</p>" +
      '<h3 class="fridge-pick__name">' + esc(recipe.name) + "</h3>" +
      '<p class="fridge-pick__meta">' + esc(Core.fridgeTimeLabel(recipe)) + " · " + esc(recipe.level || "") +
        " · 재료 " + m.matched.length + "/" + m.needCount + " (" + m.rate + "%)" +
        " · " + esc(Core.fridgeKcalLabel(recipe)) + "</p>" +
      '<p class="fridge-pick__missing">부족한 재료: ' + esc(m.missing.length ? Core.fridgeIngredientLabels(m.missing).join(", ") : "없음") + "</p>" +
      fridgeStepsMarkup(recipe) +
      (recipe.tip ? '<p class="fridge-pick__tip">' + esc(recipe.tip) + "</p>" : "") +
      '<div class="fridge-card__actions">' +
        '<button type="button" class="btn btn--ghost btn--share" data-act="fridge-copy" data-id="' + esc(recipe.id) + '">단톡방·메모로 복사</button>' +
        '<button type="button" class="btn btn--primary" data-act="fridge-draw">다른 메뉴 뽑기</button>' +
      "</div>" +
    "</article>";
  }

  function fridgeNoteText(possibleCount) {
    if (!state.fridgeSelected.length) {
      return "냉장고에 있는 재료를 눈에 보이는 대로 누르면, 지금 만들 수 있는 메뉴부터 순서대로 나옵니다.";
    }
    if (possibleCount) {
      return "지금 재료로 바로 만들 수 있는 메뉴 " + possibleCount + "가지. 일치율이 높은 순서대로 보여 드려요.";
    }
    return "바로 만들 수 있는 메뉴는 아직 없어요. 부족한 재료가 적은 메뉴부터 보여 드리니, 하나만 더 고르면 바로 가능해집니다.";
  }

  function renderFridge() {
    if (!modeDataReady("fridge")) return;
    if (typeof window.FRIDGE_DATA === "undefined") return;
    var groups = $("fridge-ingredients");
    if (groups) html(groups, fridgeGroupMarkup());

    var selectedCount = state.fridgeSelected.length;
    txt($("fridge-count"), "고른 재료 " + selectedCount + "개");
    var clearBtn = $("fridge-reset");
    if (clearBtn) show(clearBtn, selectedCount > 0);

    var possible = Core.fridgePossible(state.fridgeSelected);
    txt($("fridge-note"), fridgeNoteText(possible.length));
    var drawBtn = $("fridge-draw-btn");
    if (drawBtn) {
      var label = possible.length
        ? "가능한 메뉴 " + possible.length + "가지 중 하나 뽑기"
        : "가능한 메뉴 중 하나 뽑기";
      drawBtn.textContent = label;
      toggleClass(drawBtn, "is-muted", possible.length === 0);
    }

    var slot = $("fridge-slot");
    if (slot) {
      html(slot, state.fridgePick ? fridgePickMarkup(state.fridgePick) : "");
      show(slot, !!state.fridgePick);
      toggleClass(slot, "is-shown", !!state.fridgePick);
    }

    var rank = Core.fridgeRank(state.fridgeSelected);
    var shown = state.fridgeShowAll ? rank : rank.slice(0, FRIDGE_PAGE);
    var results = $("fridge-results");
    if (results) {
      html(results, shown.length
        ? shown.map(fridgeCardMarkup).join("")
        : '<p class="fridge-empty">고른 재료로 만들 수 있는 메뉴가 여기에 모입니다. 재료를 하나 골라 보세요.</p>');
    }
    var titleN = $("fridge-results-n");
    if (titleN) txt(titleN, rank.length ? rank.length + "가지" : "");
    var more = $("fridge-more");
    if (more) {
      show(more, rank.length > FRIDGE_PAGE);
      more.textContent = state.fridgeShowAll
        ? "접기"
        : "나머지 " + (rank.length - FRIDGE_PAGE) + "개 더 보기";
      more.setAttribute("aria-expanded", state.fridgeShowAll ? "true" : "false");
    }
  }

  function toggleFridgeIngredient(id) {
    var before = state.fridgeSelected.length;
    state.fridgeSelected = Core.toggleFridgeIngredient(state.fridgeSelected, id);
    if (state.fridgeSelected.length === before) return;
    renderFridge();
  }

  function resetFridge() {
    state.fridgeSelected = [];
    state.fridgePick = null;
    state.fridgeShowAll = false;
    renderFridge();
  }

  function drawFridge() {
    var possible = Core.fridgePossible(state.fridgeSelected);
    if (!possible.length) {
      toast(state.fridgeSelected.length
        ? "지금 재료로 바로 만들 수 있는 메뉴가 없어요. 같은 메뉴의 부족한 재료를 보면 하나만 더 고르면 됩니다"
        : "재료를 먼저 골라 주세요");
      return null;
    }
    var recipe = Core.fridgePick(state.fridgeSelected, Math.random);
    if (!recipe) return null;
    state.fridgePick = recipe;
    renderFridge();
    if ($("fridge-slot") && $("fridge-slot").scrollIntoView) {
      try { scrollToEl($("fridge-slot"), "center"); } catch (e) { /* 무시 */ }
    }
    return recipe;
  }

  function copyFridge(id) {
    var recipe = id ? Core.fridgeRecipeById(id) : state.fridgePick;
    if (!recipe) return;
    copyToClipboard(Core.fridgeShareText(recipe, state.fridgeSelected, SITE_URL),
      "복사했어요. 단톡방에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 카드를 길게 눌러 주세요");
  }

  function toggleFridgeMore() {
    state.fridgeShowAll = !state.fridgeShowAll;
    renderFridge();
  }

  /* ---------- 다이어트·고단백 한 끼와 하루 칼로리 계산 ----------
     MENU_DATA(273종)와 분리된 DIET_DATA만 씁니다. 입력값은 이 브라우저
     localStorage에만 저장하고, 계산은 입력할 때마다 화면에서 바로 합니다. */
  function loadDiet() {
    var raw = lsGet(LS_DIET);
    if (!raw) return;
    try {
      var saved = JSON.parse(raw);
      if (!saved || typeof saved !== "object") return;
      ["age", "height", "weight"].forEach(function (k) {
        if (saved[k] != null && String(saved[k]).length) state.diet[k] = String(saved[k]);
      });
      if (saved.sex === "male" || saved.sex === "female") state.diet.sex = saved.sex;
      if (Core.dietActivityById(saved.activity)) state.diet.activity = saved.activity;
      if (Core.dietGoalById(saved.goal)) state.diet.goal = saved.goal;
      if (Core.dietFilterById(saved.filter)) state.diet.filter = saved.filter;
    } catch (e) { /* 저장값이 깨졌으면 기본값으로 */ }
  }

  function saveDiet() {
    lsSet(LS_DIET, JSON.stringify({
      sex: state.diet.sex, age: state.diet.age, height: state.diet.height,
      weight: state.diet.weight, activity: state.diet.activity,
      goal: state.diet.goal, filter: state.diet.filter
    }));
  }

  function dietMetricMarkup(label, value, unit, hint) {
    return '<div class="diet-metric">' +
      '<span class="diet-metric__label">' + esc(label) + "</span>" +
      '<p class="diet-metric__value">' + esc(value) + (unit ? '<small>' + esc(unit) + "</small>" : "") + "</p>" +
      (hint ? '<span class="diet-metric__hint">' + esc(hint) + "</span>" : "") +
    "</div>";
  }

  function dietSummaryMarkup(calc) {
    if (!calc || !calc.ok) {
      return '<p class="diet-error" id="diet-summary-error">' + esc((calc && calc.error) || "값을 확인해 주세요") + "</p>";
    }
    return '<div class="diet-metrics">' +
      dietMetricMarkup("기초대사량", Core.comma(calc.bmr), "kcal", "가만히 있어도 쓰는 양") +
      dietMetricMarkup("하루 소비 칼로리", Core.comma(calc.tdee), "kcal", "활동량 포함(TDEE)") +
      dietMetricMarkup("목표 섭취", Core.comma(calc.targetKcal), "kcal", calc.goalLabel + (calc.floored ? " · 하한 적용" : "")) +
      dietMetricMarkup("하루 단백질", String(calc.proteinG), "g", "체중 1kg당 " + calc.proteinPerKg + "g") +
      dietMetricMarkup("한 끼 기준", Core.comma(calc.perMealKcal), "kcal", "단백질 " + calc.perMealProtein + "g") +
      dietMetricMarkup("BMI", String(calc.bmi), "", calc.bmiLabel) +
    "</div>";
  }

  function dietGoalMarkup() {    return Core.dietGoals().map(function (g) {
      var on = g.id === state.diet.goal;
      return '<button type="button" class="diet-chip' + (on ? " is-active" : "") + '"' +
        ' data-act="diet-goal" data-goal="' + esc(g.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        esc(g.short) + "</button>";
    }).join("");
  }

  function dietFilterMarkup() {
    var counts = Core.dietFilterCounts();
    return Core.dietFilters().map(function (f) {
      var on = f.id === state.diet.filter;
      return '<button type="button" class="diet-filter__btn' + (on ? " is-active" : "") + '"' +
        ' data-act="diet-filter" data-filter="' + esc(f.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        esc(f.short) + '<span class="diet-filter__n">' + (counts[f.id] || 0) + "</span></button>";
    }).join("");
  }

  function dietItemMarkup(meal) {
    return '<li class="diet-item" data-meal="' + esc(meal.id) + '">' +
      '<div class="diet-item__top">' +
        '<span class="diet-kind diet-kind--' + esc(meal.kind) + '">' + esc(Core.dietKindLabel(meal)) + "</span>" +
        '<strong class="diet-item__name">' + esc(meal.name) + "</strong>" +
      "</div>" +
      '<p class="diet-item__macros">' +
        '<span class="diet-macro diet-macro--kcal">' + esc(Core.dietKcalLabel(meal)) + "</span>" +
        '<span class="diet-macro diet-macro--protein">단백질 ' + meal.protein + "g</span>" +
        "<span>탄수 " + meal.carb + "g</span><span>지방 " + meal.fat + "g</span>" +
      "</p>" +
      '<p class="diet-item__tip">' + esc(meal.tip) + "</p>" +
      '<p class="diet-item__foot"><span>' + esc(Core.dietPriceLabel(meal)) + "</span>" +
        "<span>100kcal당 단백질 " + Core.dietDensity(meal) + "g</span></p>" +
    "</li>";
  }

  function dietPickMarkup(meal) {
    if (!meal) return "";
    return '<article class="diet-pick__card">' +
      '<p class="diet-pick__kicker">오늘의 한 끼</p>' +
      '<h4 class="diet-pick__title">' + esc(meal.name) + "</h4>" +
      '<p class="diet-pick__figures"><strong>' + esc(Core.dietKcalLabel(meal)) + "</strong>" +
        "<span>단백질 " + meal.protein + "g</span><span>탄수 " + meal.carb + "g</span><span>지방 " + meal.fat + "g</span>" +
        "<span>" + esc(Core.dietPriceLabel(meal)) + "</span></p>" +
      '<p class="diet-pick__tip">' + esc(meal.tip) + "</p>" +
      '<p class="diet-pick__meta">' + esc(Core.dietKindLabel(meal)) + " · 지금 필터 " +
        esc((Core.dietFilterById(state.diet.filter) || {}).short || "전체") + "</p>" +
    "</article>";
  }

  function dietActivityOptionsMarkup() {
    return Core.dietActivities().map(function (a) {
      return '<option value="' + esc(a.id) + '">' + esc(a.label) + " (" + esc(a.hint) + ")</option>";
    }).join("");
  }

  function renderDiet() {
    if (!modeDataReady("diet")) return;
    if (typeof window.DIET_DATA === "undefined") return;
    var calc = Core.dietCalc(state.diet);
    var activity = $("diet-activity");
    if (activity) {
      if (activity.getAttribute("data-filled") !== "1") {
        html(activity, dietActivityOptionsMarkup());
        activity.setAttribute("data-filled", "1");
      }
      activity.value = state.diet.activity;
    }
    html($("diet-summary"), dietSummaryMarkup(calc));
    txt($("diet-calc-note"), calc && calc.ok ? calc.note : "");
    html($("diet-goal"), dietGoalMarkup());
    html($("diet-filter"), dietFilterMarkup());

    var rows = Core.dietMealsFor(state.diet.filter);
    txt($("diet-meals-note"), "지금 조건 " + rows.length + "가지 · " + Core.dietFilterNote(state.diet.filter));
    html($("diet-list"), rows.map(dietItemMarkup).join(""));

    var activeFilter = state.diet.filter;
    var meal = state.diet.pickId ? Core.dietMealById(state.diet.pickId) : null;
    if (meal && !Core.dietMatchesFilter(meal, activeFilter)) meal = null;
    show($("diet-pick"), !!meal);
    if (meal) html($("diet-pick"), dietPickMarkup(meal));
    else html($("diet-pick"), "");
    txt($("diet-draw-btn"), meal ? "다시 뽑기" : "오늘의 식단 메뉴 뽑기");

    var sexBtns = [$("diet-sex-female"), $("diet-sex-male")];
    ["female", "male"].forEach(function (sex, i) {
      var el = sexBtns[i];
      if (!el) return;
      var on = state.diet.sex === sex;
      el.setAttribute("aria-pressed", on ? "true" : "false");
      toggleClass(el, "is-active", on);
    });
  }

  function setDietSex(sex) {
    if (sex !== "male" && sex !== "female") return;
    state.diet.sex = sex;
    saveDiet();
    renderDiet();
  }

  function setDietField(field, value) {
    if (["age", "height", "weight"].indexOf(field) === -1) return;
    var next = String(value == null ? "" : value).trim();
    if (next === state.diet[field]) return;
    state.diet[field] = next;
    saveDiet();
    renderDiet();
  }

  function setDietActivity(id) {
    if (!Core.dietActivityById(id)) return;
    state.diet.activity = id;
    saveDiet();
    renderDiet();
  }

  function setDietGoal(id) {
    if (!Core.dietGoalById(id)) return;
    state.diet.goal = id;
    saveDiet();
    renderDiet();
  }

  function setDietFilter(id) {
    if (!Core.dietFilterById(id)) return;
    if (state.diet.filter === id) return;
    state.diet.filter = id;
    state.diet.pickId = null;
    saveDiet();
    renderDiet();
  }

  function drawDiet() {
    var meal = Core.dietPick(state.diet.filter, Math.random);
    if (!meal) {
      toast("이 조건에 맞는 메뉴가 없어요. 필터를 바꿔 보세요");
      return null;
    }
    state.diet.pickId = meal.id;
    renderDiet();
    var card = $("diet-pick");
    if (card && card.scrollIntoView) {
      try { scrollToEl(card, "nearest"); } catch (e) { /* 무시 */ }
    }
    return meal;
  }

  function dietDateLabel() {
    var now = new Date();
    var days = ["일", "월", "화", "수", "목", "금", "토"];
    return now.getFullYear() + "-" + (now.getMonth() + 1) + "-" + now.getDate() + " " + days[now.getDay()] + "요일";
  }

  function copyDiet() {
    var rows = Core.dietMealsFor(state.diet.filter);
    var meal = state.diet.pickId ? Core.dietMealById(state.diet.pickId) : rows[0];
    if (!meal) {
      toast("복사할 식단이 없어요. 필터를 바꿔 보세요");
      return;
    }
    var calc = Core.dietCalc(state.diet);
    copyToClipboard(Core.dietShareText(meal, calc, SITE_URL, dietDateLabel()),
      "복사했어요. 단톡방·메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 목록을 길게 눌러 주세요");
  }

  /* ---------- 결과 카드 이미지 (canvas) ----------
     외부 라이브러리 없이 브라우저 canvas로 1080×1350 PNG를 그립니다.
     글꼴은 Pretendard → Apple SD Gothic Neo → Noto Sans KR 순으로 떨어집니다.
     렌더링은 paintResultCard(ctx, data, w, h) 순수 함수라 테스트에서
     가짜 ctx로 그린 글자를 확인할 수 있습니다. */
  var CARD_W = 1080;
  var CARD_H = 1350;
  var CARD_FONT = 'Pretendard, "Pretendard Variable", "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", system-ui, sans-serif';
  var CARD_FILE = "foodpick-result.png";

  function cardFont(weight, size) { return weight + " " + Math.round(size) + "px " + CARD_FONT; }

  function approxTextWidth(text, size) {
    var s = String(text == null ? "" : text), w = 0;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c === 32) w += 0.34;
      else if (c < 128) w += 0.56;
      else w += 1.0;
    }
    return w * size;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function drawCardText(ctx, text, x, y, opts) {
    opts = opts || {};
    if (ctx.font !== undefined) ctx.font = cardFont(opts.weight || 700, opts.size || 40);
    ctx.fillStyle = opts.color || "#3b282c";
    ctx.textAlign = opts.align || "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(text == null ? "" : text), x, y);
  }

  function paintResultCard(ctx, data, w, h) {
    var d = data || Core.resultCardData(null, {});
    var W = w || CARD_W;
    var H = h || CARD_H;
    var cx = W / 2;

    /* 바탕: 크림 → 블러시 세로 그라데이션 */
    if (typeof ctx.createLinearGradient === "function") {
      var grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#fff2f6");
      grad.addColorStop(0.55, "#fffaf4");
      grad.addColorStop(1, "#ffeef5");
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = "#fff6f8";
    }
    ctx.fillRect(0, 0, W, H);

    /* 모서리 파스텔 원 */
    [[W * 0.06, H * 0.05, 120, "rgba(216,204,248,.45)"],
     [W * 0.95, H * 0.09, 90, "rgba(168,230,207,.5)"],
     [W * 0.04, H * 0.93, 100, "rgba(255,224,130,.45)"],
     [W * 0.96, H * 0.9, 130, "rgba(255,198,211,.45)"]].forEach(function (b) {
      ctx.beginPath();
      ctx.arc(b[0], b[1], b[2], 0, Math.PI * 2);
      ctx.fillStyle = b[3];
      ctx.fill();
    });

    /* 흰 카드 패널 */
    var pad = Math.round(W * 0.052);
    var px = pad, py = pad, pw = W - pad * 2, ph = H - pad * 2;
    if (typeof ctx.save === "function") ctx.save();
    if (ctx.shadowColor !== undefined) {
      ctx.shadowColor = "rgba(214,120,150,.22)";
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 12;
    }
    roundRectPath(ctx, px, py, pw, ph, 64);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    if (ctx.shadowColor !== undefined) {
      ctx.shadowColor = "rgba(0,0,0,0)";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
    }
    roundRectPath(ctx, px + 12, py + 12, pw - 24, ph - 24, 54);
    ctx.strokeStyle = "#ffe0e8";
    ctx.lineWidth = 3;
    if (typeof ctx.stroke === "function") ctx.stroke();
    if (typeof ctx.restore === "function") ctx.restore();

    /* 상단 배지: 🍓 오늘 뭐 먹지? */
    var badgeText = "🍓 " + d.badge;
    var badgeSize = Math.round(W * 0.036);
    var bw = approxTextWidth(badgeText, badgeSize) + badgeSize * 1.6;
    var bh = Math.round(badgeSize * 1.9);
    roundRectPath(ctx, cx - bw / 2, py + 56, bw, bh, bh / 2);
    ctx.fillStyle = "#ffe9ee";
    ctx.fill();
    drawCardText(ctx, badgeText, cx, py + 56 + bh / 2, { size: badgeSize, weight: 800, color: "#c3385a" });

    /* 메뉴 사진이 있으면 라벨을 살짝 올리고, 사진은 라벨 아래에 둡니다 */
    var photoImg = d.photoImg;
    var drawPhoto = photoImg && typeof ctx.drawImage === "function" && typeof ctx.clip === "function" &&
      (photoImg.naturalWidth || photoImg.width);

    /* 카테고리 라벨 */
    drawCardText(ctx, d.kicker, cx, py + (drawPhoto ? 182 : 196), { size: Math.round(W * 0.034), weight: 700, color: "#7e6369" });

    /* 메뉴 사진(있으면 둥근 모서리) 또는 이모지 */
    if (drawPhoto) {
      var ph2 = 252;
      var pw2 = Math.round(ph2 * 640 / 420);
      var pxx = Math.round(cx - pw2 / 2);
      var pyy = py + 212;
      if (typeof ctx.save === "function") ctx.save();
      roundRectPath(ctx, pxx, pyy, pw2, ph2, 28);
      ctx.clip();
      ctx.drawImage(photoImg, pxx, pyy, pw2, ph2);
      if (typeof ctx.restore === "function") ctx.restore();
      roundRectPath(ctx, pxx, pyy, pw2, ph2, 28);
      ctx.strokeStyle = "#ffe0e8";
      ctx.lineWidth = 3;
      if (typeof ctx.stroke === "function") ctx.stroke();
    } else {
      drawCardText(ctx, d.emoji, cx, py + 360, { size: Math.round(W * 0.176), weight: 400, color: "#3b282c" });
    }

    /* 메뉴 이름 (길면 폭에 맞게 줄임) */
    var nameSize = Math.round(W * 0.096);
    var maxNameW = pw - 120;
    if (approxTextWidth(d.name, nameSize) > maxNameW) {
      nameSize = Math.max(48, Math.floor((maxNameW / Math.max(1, d.name.length)) * 0.96));
    }
    drawCardText(ctx, d.name, cx, py + 548, { size: nameSize, weight: 900, color: "#3b282c" });

    /* 분류 · 가격대 알약 */
    if (d.meta) {
      var metaSize = Math.round(W * 0.033);
      var metaW = approxTextWidth(d.meta, metaSize) + metaSize * 1.7;
      var metaH = Math.round(metaSize * 1.9);
      roundRectPath(ctx, cx - metaW / 2, py + 626, metaW, metaH, metaH / 2);
      ctx.fillStyle = "#e7faf2";
      ctx.fill();
      drawCardText(ctx, d.meta, cx, py + 626 + metaH / 2, { size: metaSize, weight: 800, color: "#1f6b52" });
    }

    /* 식사 형태 · 들어간 재료 한 줄 (칼로리와 함께 고를 때 바로 판단되도록) */
    if (d.badges) {
      drawCardText(ctx, d.badges, cx, py + 706, { size: Math.round(W * 0.030), weight: 700, color: "#7e6369" });
    }

    /* 점선 구분 */
    var dotY = py + 762;
    ctx.fillStyle = "#ffc6d3";
    for (var dx = -120; dx <= 120; dx += 24) {
      ctx.beginPath();
      ctx.arc(cx + dx, dotY, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    /* 한 줄 추천 문구 */
    var noteSize = Math.round(W * 0.039);
    var noteChars = Math.max(10, Math.floor((pw - 230) / (noteSize * 0.98)));
    var lines = Core.wrapTextLines(d.note, noteChars).slice(0, 3);
    lines.forEach(function (line, i) {
      drawCardText(ctx, line, cx, py + 842 + i * Math.round(noteSize * 1.5), { size: noteSize, weight: 700, color: "#584146" });
    });

    /* 오늘의 음료·디저트 페어링 한 줄 */
    var footShift = lines.length >= 3 ? 30 : 0;
    if (d.pairingText) {
      drawCardText(ctx, d.pairingText, cx, py + 1020 + footShift, { size: Math.round(W * 0.032), weight: 800, color: "#c3385a" });
    }

    /* 꼬리: 사이트 주소 + 슬로건 (추천 문구가 3줄이면 살짝 내림) */
    var footSize = Math.round(W * 0.041);
    drawCardText(ctx, d.footer, cx, py + 1075 + footShift, { size: footSize, weight: 900, color: "#d9365e" });
    drawCardText(ctx, d.tagline, cx, py + 1140 + footShift, { size: Math.round(W * 0.029), weight: 600, color: "#7e6369" });
    drawCardText(ctx, "무료 · 회원가입 없이 · 3초 결정", cx, py + 1198 + footShift, { size: Math.round(W * 0.026), weight: 600, color: "#b0929a" });

    return { width: W, height: H, lines: lines };
  }

  function resultCardCanvas(data) {
    if (!document.createElement) return null;
    var canvas = document.createElement("canvas");
    canvas.width = CARD_W;
    canvas.height = CARD_H;
    var ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) return null;
    try {
      paintResultCard(ctx, data, CARD_W, CARD_H);
    } catch (e) { return null; }
    return canvas;
  }

  function downloadBlob(blob, name) {
    try {
      var hasUrl = window.URL && typeof window.URL.createObjectURL === "function";
      var url = hasUrl ? window.URL.createObjectURL(blob) : "";
      if (!url) return false;
      var a = document.createElement("a");
      a.href = url;
      a.download = name || CARD_FILE;
      a.rel = "noopener";
      a.target = "_blank";   /* download 속성을 무시하는 브라우저에서도 현재 화면을 잃지 않도록 */
      document.body.appendChild(a);
      if (typeof a.click === "function") a.click();
      document.body.removeChild(a);
      if (hasTimeout()) window.setTimeout(function () {
        try { window.URL.revokeObjectURL(url); } catch (e) { /* 무시 */ }
      }, 4000);
      return true;
    } catch (e) { return false; }
  }

  function saveResultCard() {
    if (!state.lastResult) return false;
    var cat = Core.categoryById(state.lastResultCategory) || category();
    var item = state.lastResult;
    var data = Core.resultCardData(cat, item);
    data.photoImg = loadedPhoto(item);
    var canvas = resultCardCanvas(data);
    if (!canvas) {
      toast("이 브라우저에서는 이미지 저장이 안 됩니다. 화면을 캡처해 주세요");
      return false;
    }
    var nav = window.navigator || {};

    function shareOrDownload(blob) {
      /* iPhone Safari: 파일 공유 시트 → ‘이미지 저장’으로 사진첩에 들어갑니다. */
      try {
        if (blob && nav.canShare && typeof nav.share === "function" && typeof window.File === "function") {
          var file = new window.File([blob], CARD_FILE, { type: "image/png" });
          if (nav.canShare({ files: [file] })) {
            var p = nav.share({
              files: [file],
              title: "오늘 뭐 먹지? " + item.name,
              text: Core.shareText(cat, item, SITE_URL)
            });
            if (p && typeof p.then === "function") {
              p.then(function () {
                toast("공유 화면에서 ‘이미지 저장’을 누르면 사진첩에 저장됩니다");
              }, function () {
                if (downloadBlob(blob, CARD_FILE)) toast("결과 카드를 저장했어요");
              });
            }
            return true;
          }
        }
      } catch (e) { /* 아래 다운로드로 */ }
      if (downloadBlob(blob, CARD_FILE)) {
        toast("결과 카드를 저장했어요 " + CARD_FILE);
        return true;
      }
      toast("이미지 저장이 막혀 있어요. 결과 카드를 길게 눌러 저장해 주세요");
      return false;
    }

    if (typeof canvas.toBlob === "function") {
      var pending = true;
      try {
        canvas.toBlob(function (blob) {
          pending = false;
          if (blob) shareOrDownload(blob);
          else toast("이미지를 만들지 못했어요. 다시 한 번 눌러 주세요");
        }, "image/png");
        return pending;
      } catch (e) { /* toDataURL로 */ }
    }
    try {
      var dataUrl = canvas.toDataURL && canvas.toDataURL("image/png");
      if (dataUrl) {
        var a = document.createElement("a");
        a.href = dataUrl;
        a.download = CARD_FILE;
        document.body.appendChild(a);
        if (typeof a.click === "function") a.click();
        document.body.removeChild(a);
        toast("결과 카드를 저장했어요 " + CARD_FILE);
        return true;
      }
    } catch (e) { /* 아래 안내 */ }
    toast("이 브라우저에서는 이미지 저장이 안 됩니다. 화면을 캡처해 주세요");
    return false;
  }

  /* ---------- 결과 공유 이미지 카드 (1080×1080 PNG, assets/share-card.js) ----------
     홈 뽑기 결과와 전용 페이지 패널의 ‘이미지 저장’ 버튼이 부릅니다.
     서버 전송·외부 이미지 없이 캔버스 도형·글자만 그리고, 지원하면 Web Share, 아니면 download. */
  function shareImageSpec(mode, previewId) {
    var S = (typeof window !== "undefined" && window.FoodPickShareCard) || null;
    if (!S) return null;
    if (mode === "pick") {
      if (!state.lastResult) return null;
      var cat = Core.categoryById(state.lastResultCategory) || category();
      return S.specPick(cat, state.lastResult);
    }
    if (mode === "holidaykcal") return S.specHolidayKcal(hkNow());
    if (mode === "reheat") return S.specReheat(rhNow());
    if (mode === "splitbill") return S.specSplitbill(dpNow());
    if (mode === "seollal") return S.specSeollal(slNow());
    if (previewId) {
      var prev = $(previewId);
      var text = prev ? (prev.textContent || "") : "";
      if (!text) return null;
      return S.specFromText(text, S.pageUrlForMode(mode));
    }
    return null;
  }

  function saveShareImage(mode, previewId) {
    var S = (typeof window !== "undefined" && window.FoodPickShareCard) || null;
    if (!S) { toast("이미지 저장 기능을 불러오지 못했어요. 새로고침해 주세요"); return false; }
    var spec = null;
    try { spec = shareImageSpec(mode, previewId); } catch (e) { spec = null; }
    if (!spec) { toast("저장할 결과가 아직 없어요"); return false; }
    var canvas = S.render(spec);
    if (!canvas) { toast("이 브라우저에서는 이미지 저장이 안 됩니다. 화면을 캡처해 주세요"); return false; }
    S.save(canvas, spec, function (kind) {
      if (kind === "share") toast("공유 화면에서 ‘이미지 저장’을 누르면 사진첩에 저장됩니다");
      else if (kind === "download") toast("이미지 카드를 저장했어요 " + spec.file);
      else toast("이미지 저장이 막혀 있어요. 다시 한 번 눌러 주세요");
    });
    return true;
  }

  /* ---------- 토스트 ---------- */
  function toast(message) {
    var el = $("toast");
    if (!el) return;
    el.textContent = message;
    toggleClass(el, "is-show", true);
    if (hasTimeout()) {
      window.clearTimeout(state.toastTimer);
      state.toastTimer = window.setTimeout(function () {
        toggleClass(el, "is-show", false);
      }, 2800);
    }
  }

  /* ---------- URL ---------- */
  function updateUrl(menuId) {
    if (!window.history || !history.replaceState || !window.location) return;
    try {
      var params = [];
      if (state.voteEntry) params.push("vote=" + state.voteEntry.payload);
      if (state.categoryId !== "lunch") params.push("tab=" + encodeURIComponent(state.categoryId));
      if (menuId) params.push("menu=" + encodeURIComponent(menuId));
      var url = location.pathname + (params.length ? "?" + params.join("&") : "") + location.hash;
      history.replaceState(null, "", url);
    } catch (e) { /* file:// 등에서는 무시 */ }
  }

  /* ---------- 상태 변경 ---------- */
  function setCategory(id, opts) {
    opts = opts || {};
    if (!Core.categoryById(id)) return;
    cancelRoll();
    state.categoryId = id;
    setClearArmedReset();
    if (!state.filters[id]) state.filters[id] = {};
    state.cupActive = false;
    state.tournament = null;
    if (!opts.keepResult) clearResult();
    clearVote();
    clearWeek();
    clearLadder();
    renderAll();
    updateUrl(null);
    savePrefs();
  }

  function setFilter(group, value) {
    var cat = category();
    var def = filterDef(cat, group);
    if (!def) return;
    cancelRoll();
    var filters = filtersOf(cat.id);
    var cur = filters[group] || [];
    var arr;
    if (def.single) {
      if (!value) arr = [];
      else arr = (cur.length === 1 && cur[0] === value) ? [] : [value];
    } else {
      arr = cur.slice();
      var idx = arr.indexOf(value);
      if (idx > -1) arr.splice(idx, 1);
      else arr.push(value);
    }
    if (arr.length) filters[group] = arr;
    else delete filters[group];

    state.cupActive = false;
    state.tournament = null;
    clearResult();
    clearVote();
    clearWeek();
    clearLadder();
    renderAll();
    updateUrl(null);
    savePrefs();
  }

  function resetFilters() {
    cancelRoll();
    state.filters[state.categoryId] = {};
    state.cupActive = false;
    state.tournament = null;
    clearResult();
    clearVote();
    clearWeek();
    clearLadder();
    renderAll();
    updateUrl(null);
    savePrefs();
    toast("필터를 초기화했어요");
  }

  function setMode(mode) {
    cancelRoll();
    state.mode = mode === "cup" ? "cup" : "random";
    if (state.mode === "random") {
      state.cupActive = false;
      state.tournament = null;
    }
    renderAll();
    savePrefs();
  }

  function setExcludeRecent(on) {
    state.excludeRecent = !!on;
    state.weeklyPlan = null;
    state.weeklyText = "";
    clearVote();
    clearWeek();
    clearLadder();
    renderAll();
    savePrefs();
  }

  function setClearArmedReset() {
    state.clearArmed = false;
    var btn = $("history-clear");
    if (btn) btn.textContent = "기록 지우기";
  }

  /* ---------- 전체 렌더 ---------- */
  function renderMode() {
    var randomBtn = $("mode-random");
    var cupBtn = $("mode-cup");
    var isRandom = state.mode === "random";
    if (randomBtn) {
      randomBtn.setAttribute("aria-pressed", isRandom ? "true" : "false");
      toggleClass(randomBtn, "is-active", isRandom);
    }
    if (cupBtn) {
      cupBtn.setAttribute("aria-pressed", isRandom ? "false" : "true");
      toggleClass(cupBtn, "is-active", !isRandom);
    }
    show($("stage-random"), isRandom);
    show($("stage-cup"), !isRandom);
  }

  function renderAll() {
    renderTabs();
    renderThemeChips();
    renderFilters();
    renderPool();
    renderMode();
    renderAppMode();
    renderBrand();
    renderFridge();
    renderFavorites();
    renderPanel();
    renderHistory();
    renderWeek();
    renderWeekly();
    renderNutrition();
    renderSituation();
    renderValue();
    renderShopping();
    renderSavings();
    renderMeals();
    renderAnju();
    renderCafe();
    renderDelivery();
    renderCvs();
    renderParty();
    renderHomevs();
    renderSafe();
    renderMealprep();
    renderCaffeine();
    renderWorkout();
    renderSolo();
    renderLeftover();
    renderNight();
    renderSpike();
    renderOffice();
    renderWeekplan();
    renderCoupon();
    renderExpiry();
    renderMonthBudget();
    renderSeasonal();
    renderAlcohol();
    renderSplitbill();
    renderFoodguide();
    renderUnitconv();
    renderTimer();
    renderSeollal();
    renderMeatcut();
    renderWaste();
    renderProtein();
    renderHolidayKcal();
    renderReheat();
    renderGiftset();
    renderSober();
    renderCharye();
    renderHleft();
    renderSoup();
    renderRamen();
    renderSeasoning();
    renderAirfryer();
    renderUnitprice();
    renderRice();
    renderBroth();
    renderDefrost();
    renderMwatt();
    renderRecentBar();
    renderCoffeebrew();
    renderPasta();
    renderPickle();
    renderBakingpan();
    renderLadder();
    renderRoulette();
    renderCourse();
    renderVoteLink();
    renderVoteEntry();
    renderDiet();
    var toggle = $("exclude-recent");
    if (toggle) toggle.checked = state.excludeRecent;
    var favToggle = $("fav-only");
    if (favToggle) favToggle.checked = !!state.favOnly;
    var rw = $("recent-window");
    if (rw) rw.value = state.recentWindow;
    renderDietFilterBar();
    if (state.mode === "random") renderRandomIdle();
    renderCup();
  }

  /* ---------- 렌더: 원클릭 테마 칩 ---------- */
  function renderThemeChips() {
    if (typeof document === "undefined" || !document.querySelectorAll) return;
    var chips = document.querySelectorAll(".theme-chip");
    if (!chips || !chips.length) return;
    var filters = filtersOf(state.categoryId);
    for (var i = 0; i < chips.length; i++) {
      var theme = themeByKey(chips[i].getAttribute("data-theme"));
      var on = false;
      if (theme) {
        var cur = filters[theme.group] || [];
        on = cur.indexOf(theme.value) > -1;
      }
      chips[i].setAttribute("aria-pressed", on ? "true" : "false");
      toggleClass(chips[i], "is-active", on);
    }
  }

  function applyTheme(key) {
    var theme = themeByKey(key);
    if (!theme) return;
    var cat = resolveThemeCategory(theme);
    if (!cat) return;
    cancelRoll();
    state.categoryId = cat.id;
    state.filters[cat.id] = {};
    state.filters[cat.id][theme.group] = [theme.value];
    state.cupActive = false;
    state.tournament = null;
    state.mode = "random";
    clearResult();
    clearVote();
    clearWeek();
    clearLadder();
    setClearArmedReset();
    renderAll();
    updateUrl(null);
    savePrefs();
    var label = theme.value === "under10" ? "만원 이하" : theme.value;
    toast(label + " 테마로 후보 " + currentPool().length + "개에서 뽑습니다");
    startRandom();
  }


  /* ---------- 설 선물세트 실속(100g당) 비교 계산기 (giftset 모드) ----------
     GIFTSET_DATA의 실데이터 26종으로 갈래 중간값을 계산하고, 사용자가 넣은
     3세트의 100g당·1만원당 g·1개당·예산 세트 수를 비교합니다.
     입력은 menuPicker.giftset.v1 에 저장. */
  var GS_SLOT_LABELS = ["A", "B", "C"];
  function gsLoad() {
    var raw = lsGet(LS_GIFTSET);
    if (raw != null) {
      try { state.gs = Core.gsNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.gs = Core.gsNormalize(null);
  }
  function gsSave() { lsSet(LS_GIFTSET, JSON.stringify(state.gs)); }
  function gsNow() { return Core.gsCalc(state.gs); }
  function gsPresetsMarkup() {
    return Core.gsPresets().map(function (p) {
      var on = state.gs.preset === p.id;
      return '<button type="button" class="gs-chip' + (on ? " is-active" : "") + '" data-act="gs-preset" data-value="' + esc(p.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(p.label) + "</button>";
    }).join("");
  }
  function gsSummaryMarkup(calc) {
    if (!calc.best) {
      return '<div class="gs-verdict gs-verdict--empty"><p class="gs-verdict__kicker">비교할 세트가 없어요</p>' +
        '<p class="gs-verdict__msg">아래 ‘세트 정보 고치기’에서 가격과 내용량(g)을 넣어 주세요.</p></div>';
    }
    var b = calc.best;
    var msg = [];
    if (calc.second) msg.push("2위(" + calc.second.label + ")보다 100g당 " + calc.gapPct + "% 저렴");
    if (calc.worst && calc.worst !== b) msg.push("가장 비싼 세트(세트 " + calc.worst.label + ")는 1위의 " + calc.worstRatio + "배");
    msg.push("예산 " + Core.comma(calc.budget) + "원이면 " + calc.affordable + "세트(" + Core.comma(calc.affordableCost) + "원) · 잔액 " + Core.comma(calc.affordableLeft) + "원");
    return '<div class="gs-verdict">' +
      '<p class="gs-verdict__kicker">100g당 가장 실속 · ' + esc(calc.presetLabel) + '</p>' +
      '<p class="gs-verdict__main"><span class="gs-verdict__badge">세트 ' + esc(b.label) + '</span>' + esc(b.name) + '</p>' +
      '<p class="gs-verdict__sub">100g당 <b>' + Core.comma(Math.round(b.per100)) + '원</b> · 실결제 ' + Core.comma(b.total) + '원 · ' + Core.comma(b.grams) + 'g</p>' +
      '<p class="gs-verdict__msg">' + esc(msg.join(" · ")) + '</p>' +
    '</div>';
  }
  function gsCardMarkup(row) {
    var valid = row.valid;
    var hero = valid ? '<p class="gs-card__hero"><span>100g당</span> <b>' + Core.comma(Math.round(row.per100)) + '원</b></p>' : "";
    var metrics = valid
      ? '<p class="gs-card__metrics"><span>실결제 <b>' + Core.comma(row.total) + '원</b>' + (row.ship > 0 ? " (배송비 " + Core.comma(row.ship) + "원 포함)" : "") + '</span>' +
        '<span>1만원당 <b>' + Core.comma(Math.round(row.per10k)) + 'g</b></span>' +
        (row.perCount != null ? '<span>1개당 <b>' + Core.comma(Math.round(row.perCount)) + '원</b></span>' : "") + '</p>'
      : '<p class="gs-card__metrics"><span>가격과 내용량(g)을 넣으면 계산돼요</span></p>';
    var note = "";
    if (valid) {
      var parts = [];
      if (row.vsCat != null) parts.push("갈래(" + row.catLabel + ") 중간값 " + Core.comma(Math.round(row.median)) + "원 대비 " + (row.vsCat > 0 ? "+" : "") + row.vsCat + "%");
      parts.push("예산 " + Core.comma(state.gs.budget) + "원으로 " + row.canBuy + "세트");
      note = '<p class="gs-card__note">' + esc(parts.join(" · ")) + '</p>';
    }
    return '<article class="gs-card' + (row.rank === 1 ? " gs-card--best" : "") + (valid ? "" : " gs-card--off") + '" data-slot="' + row.index + '">' +
      '<div class="gs-card__head"><span class="gs-card__badge">세트 ' + esc(row.label) + '</span>' +
        '<span class="gs-card__rank">' + (valid ? row.rank + "위" : "입력 필요") + '</span></div>' +
      '<p class="gs-card__name">' + esc(row.name) + '</p>' +
      '<p class="gs-card__cat">' + esc(row.catLabel) + ' · ' + Core.comma(row.grams) + 'g · ' + Core.comma(row.price) + '원</p>' +
      hero + metrics + note +
    '</article>';
  }
  function gsEditorMarkup() {
    var groups = Core.gsGroups();
    var slots = state.gs.slots.map(function (slot, i) {
      var opts = groups.map(function (g) {
        return '<option value="' + esc(g.id) + '"' + (slot.cat === g.id ? " selected" : "") + '>' + esc(g.emoji + " " + g.label) + '</option>';
      }).join("");
      var L = GS_SLOT_LABELS[i];
      return '<div class="gs-slot" data-slot="' + i + '">' +
        '<div class="gs-slot__head"><span class="gs-slot__badge">세트 ' + L + '</span>' +
          '<input class="gs-slot__name" id="gs-name-' + i + '" type="text" maxlength="28" value="' + esc(slot.name) + '" data-act="gs-name" data-slot="' + i + '" aria-label="세트 ' + L + ' 이름" enterkeyhint="done"></div>' +
        '<div class="gs-slot__fields">' +
          '<label class="gs-field"><span>갈래</span><select class="gs-field__select" id="gs-cat-' + i + '" data-act="gs-cat" data-slot="' + i + '" aria-label="세트 ' + L + ' 갈래">' + opts + '</select></label>' +
          '<label class="gs-field"><span>가격</span><span class="gs-field__box"><input id="gs-price-' + i + '" type="number" inputmode="numeric" min="0" step="100" value="' + slot.price + '" data-act="gs-price" data-slot="' + i + '" aria-label="세트 ' + L + ' 가격(원)"><span>원</span></span></label>' +
          '<label class="gs-field"><span>내용량</span><span class="gs-field__box"><input id="gs-grams-' + i + '" type="number" inputmode="numeric" min="0" step="10" value="' + slot.grams + '" data-act="gs-grams" data-slot="' + i + '" aria-label="세트 ' + L + ' 내용량(g)"><span>g</span></span></label>' +
          '<label class="gs-field"><span>배송비</span><span class="gs-field__box"><input id="gs-ship-' + i + '" type="number" inputmode="numeric" min="0" step="500" value="' + slot.ship + '" data-act="gs-ship" data-slot="' + i + '" aria-label="세트 ' + L + ' 배송비(원)"><span>원</span></span></label>' +
          '<label class="gs-field"><span>개수(선택)</span><span class="gs-field__box"><input id="gs-count-' + i + '" type="number" inputmode="numeric" min="0" step="1" value="' + slot.count + '" data-act="gs-count" data-slot="' + i + '" aria-label="세트 ' + L + ' 개수"><span>개</span></span></label>' +
        '</div></div>';
    }).join("");
    return '<h4 class="gs-editor__title">세트 정보 고치기 <small>가격·내용량(g)·배송비를 바꾸면 바로 다시 계산해요</small></h4>' +
      '<div class="gs-editor__grid">' + slots + '</div>';
  }
  function renderGiftset() {
    if (!modeDataReady("giftset")) return;
    if (typeof window.GIFTSET_DATA === "undefined") return;
    if (!$("giftset-pane")) return null;
    if ($("gs-presets")) html($("gs-presets"), gsPresetsMarkup());
    var bEl = $("gs-budget");
    if (bEl && document.activeElement !== bEl && String(bEl.value) !== String(state.gs.budget)) bEl.value = String(state.gs.budget);
    var calc = gsNow();
    txt($("gs-budget-note"), "예산 " + Core.comma(calc.budget) + "원");
    txt($("gs-count"), "세트 3종 중 " + calc.validCount + "종 비교 · " + calc.presetLabel);
    txt($("gs-hint"), calc.best
      ? ("1위 " + calc.best.name + " · 100g당 " + Core.comma(Math.round(calc.best.per100)) + "원 · 예산 " + Core.comma(calc.budget) + "원이면 " + calc.affordable + "세트")
      : "가격과 내용량(g)을 넣으면 100g당 가격을 계산해요");
    if ($("gs-summary")) html($("gs-summary"), gsSummaryMarkup(calc));
    if ($("gs-list")) {
      var ordered = calc.ranked.concat(calc.rows.filter(function (r) { return !r.valid; }));
      html($("gs-list"), ordered.map(gsCardMarkup).join(""));
    }
    var ed = $("gs-editor");
    if (ed) {
      var a = document.activeElement;
      var inEditor = !!(a && ed.contains && ed.contains(a) && a.getAttribute && a.getAttribute("data-act") && a.getAttribute("data-act").indexOf("gs-") === 0);
      if (!inEditor && ed.getAttribute("data-rendered") !== "1") { html(ed, gsEditorMarkup()); ed.setAttribute("data-rendered", "1"); }
      else if (!inEditor && ed.innerHTML.indexOf("gs-slot") === -1) { html(ed, gsEditorMarkup()); }
    }
    state.gsText = Core.gsText(calc, MODE_PAGE_URL.giftset);
    var prev = $("gs-preview");
    if (prev) { html(prev, state.gsText ? esc(state.gsText) : ""); show(prev, !!state.gsText); }
    syncCoupangReco();
    return calc;
  }
  function setGsBudget(raw) {
    var n = Math.round(Number(String(raw == null ? "" : raw).replace(/[^0-9.-]/g, "")));
    if (!isFinite(n) || n < 0) n = 0;
    if (n > 10000000) n = 10000000;
    if (n === state.gs.budget) return false;
    state.gs = Core.gsNormalize({ budget: n, slots: state.gs.slots });
    gsSave(); renderGiftset(); return true;
  }
  function stepGsBudget(delta) { return setGsBudget(state.gs.budget + delta); }
  function setGsPreset(id) {
    var p = Core.gsPresetById(id);
    if (!p) return false;
    state.gs = Core.gsNormalize({ budget: state.gs.budget, slots: p.slots });
    gsSave(); renderGiftset(); syncCoupangReco(); return true;
  }
  function gsEditSlot(idx, key, raw) {
    idx = parseInt(idx, 10);
    if (!(idx >= 0 && idx < 3) || !state.gs.slots[idx]) return false;
    var slots = state.gs.slots.map(function (s, i) {
      return i === idx ? { name: s.name, cat: s.cat, price: s.price, grams: s.grams, ship: s.ship, count: s.count } : s;
    });
    if (key === "name") slots[idx].name = raw;
    else if (key === "cat") slots[idx].cat = raw;
    else {
      var n = Math.round(Number(String(raw == null ? "" : raw).replace(/[^0-9.-]/g, "")));
      slots[idx][key] = isFinite(n) ? n : 0;
    }
    state.gs = Core.gsNormalize({ budget: state.gs.budget, slots: slots });
    gsSave(); renderGiftset(); return true;
  }
  function resetGiftset() {
    state.gs = Core.gsNormalize(null);
    gsSave(); renderGiftset(); return true;
  }
  function copyGiftset() {
    var text = state.gsText || Core.gsText(gsNow(), MODE_PAGE_URL.giftset);
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 한 달 금주·절주 절약 계산기 (sober 모드) ----------
     SOBER_DATA의 주종 7종·성별 기준으로 한 달/1년 절약 술값·표준잔·칼로리를
     계산하고 고위험 음주 기준에 해당하는지 알려 줍니다.
     입력은 menuPicker.sober.v1 에 저장. */
  function drLoad() {
    var raw = lsGet(LS_SOBER);
    if (raw != null) {
      try { state.dr = Core.drNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.dr = Core.drNormalize(null);
  }
  function drSave() { lsSet(LS_SOBER, JSON.stringify(state.dr)); }
  function drNow() { return Core.drCalc(state.dr); }
  function drSexesMarkup() {
    return Core.drSexes().map(function (s) {
      var on = state.dr.sex === s.id;
      return '<button type="button" class="dr-chip' + (on ? " is-active" : "") + '" data-act="dr-sex" data-value="' + esc(s.id) + '" aria-pressed="' + (on ? "true" : "false") + '"><span aria-hidden="true">' + esc(s.emoji) + "</span>" + esc(s.label) + "</button>";
    }).join("");
  }
  function drDrinksMarkup() {
    return Core.drDrinks().map(function (d) {
      var on = state.dr.drink === d.id;
      return '<button type="button" class="dr-chip' + (on ? " is-active" : "") + '" data-act="dr-drink" data-value="' + esc(d.id) + '" aria-pressed="' + (on ? "true" : "false") + '"><span aria-hidden="true">' + esc(d.emoji) + "</span>" + esc(d.name) + "</button>";
    }).join("");
  }
  function drGoalsMarkup() {
    return Core.drGoals().map(function (g) {
      var on = state.dr.goal === g.id;
      return '<button type="button" class="dr-chip' + (on ? " is-active" : "") + '" data-act="dr-goal" data-value="' + esc(g.id) + '" aria-pressed="' + (on ? "true" : "false") + '"><span aria-hidden="true">' + esc(g.emoji) + "</span>" + esc(g.label) + "</button>";
    }).join("");
  }
  function drPriceChipsMarkup() {
    var chips = (Core.drData().priceChips || []);
    return chips.map(function (v) {
      var on = state.dr.pricePerSession === v;
      return '<button type="button" class="dr-chip dr-chip--sm' + (on ? " is-active" : "") + '" data-act="dr-price-preset" data-value="' + esc(v) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(v / 10000) + "만원</button>";
    }).join("");
  }
  function drSummaryMarkup(calc) {
    if (calc.reducedWeek <= 0) {
      return '<div class="dr-verdict dr-verdict--ok"><p class="dr-verdict__kicker">' + esc(calc.sexLabel + " · " + calc.drinkLabel + " 주 " + calc.perWeek + "회 → " + calc.goalLabel) + '</p>' +
        '<p class="dr-verdict__main">이미 목표만큼 줄였어요</p>' +
        '<p class="dr-verdict__sub">다른 목표를 골라 보거나 주 횟수를 늘려 지금 모습을 넣어 보세요.</p></div>';
    }
    return '<div class="dr-verdict">' +
      '<p class="dr-verdict__kicker">' + esc(calc.sexLabel + " · " + calc.drinkLabel + " 1회 " + calc.perSession + calc.drinkUnit + " × 주 " + calc.perWeek + "회 → " + calc.goalLabel) + '</p>' +
      '<p class="dr-verdict__main">한 달 <b>' + Core.comma(calc.monthSave) + '원</b> 절약</p>' +
      '<p class="dr-verdict__sub">1년 ' + Core.comma(calc.yearSave) + '원 · 한 달 술자리 ' + calc.sessionsSaved + '번 덜 마시기</p>' +
      '<div class="dr-metrics">' +
        '<span class="dr-metric"><span class="dr-metric__label">한 달 절약</span><b>' + Core.comma(calc.monthSave) + '원</b><span class="dr-metric__sub">지금 한 달 ' + Core.comma(calc.monthNowCost) + '원</span></span>' +
        '<span class="dr-metric"><span class="dr-metric__label">1년 절약</span><b>' + Core.comma(calc.yearSave) + '원</b><span class="dr-metric__sub">주 ' + calc.reducedWeek + '회 × 52주</span></span>' +
        '<span class="dr-metric"><span class="dr-metric__label">덜 마시는 양</span><b>' + Core.comma(calc.monthGlassesSaved) + calc.drinkUnit + '</b><span class="dr-metric__sub">알코올 ' + Core.comma(calc.monthAlcoholSaved) + 'g</span></span>' +
        '<span class="dr-metric"><span class="dr-metric__label">한 달 칼로리</span><b>' + Core.comma(calc.monthKcalSaved) + 'kcal</b><span class="dr-metric__sub">쌀밥 ' + calc.riceBowls + '공기 · 약 ' + calc.kgSaved + 'kg</span></span>' +
      '</div>' +
      '<p class="dr-verdict__msg">' + esc("1잔 기준: " + calc.drinkNote + " → 알코올 " + calc.perGlassG + "g · " + calc.perGlassKcal + "kcal") + '</p>' +
    '</div>';
  }
  function drRiskMarkup(calc) {
    var out = "";
    var maleRef = Core.drSexById("male") || { highDrinks: 7, highBeerCans: 5 };
    var femaleRef = Core.drSexById("female") || { highDrinks: 5, highBeerCans: 3 };
    if (calc.riskyNow) {
      out += '<div class="dr-risk__box dr-risk__box--danger"><p class="dr-risk__title"><span aria-hidden="true">⚠️</span> 지금 패턴은 고위험 음주 기준에 해당해요</p>' +
        '<p class="dr-risk__text">' + esc("1회 " + calc.highDrinks + calc.drinkUnit + " 이상(맥주 " + calc.highBeerCans + "캔)을 주 2회 이상 마시는 경우가 보건복지부·질병관리청의 고위험 음주 기준이에요. 지금은 주 " + calc.perWeek + "회 · 1회 " + calc.perSession + calc.drinkUnit + "이에요.") + '</p></div>';
    } else {
      out += '<div class="dr-risk__box dr-risk__box--ok"><p class="dr-risk__title"><span aria-hidden="true">✓</span> 고위험 음주 기준에는 해당하지 않아요</p>' +
        '<p class="dr-risk__text">' + esc("고위험 음주 기준은 1회 남성 " + maleRef.highDrinks + "잔(맥주 " + maleRef.highBeerCans + "캔)·여성 " + femaleRef.highDrinks + "잔(맥주 " + femaleRef.highBeerCans + "캔) 이상을 주 2회 이상 마시는 경우예요. 다만 WHO는 건강을 위해 안전한 음주량은 없다고 권고해요.") + '</p></div>';
    }
    if (calc.riskyGoal) {
      out += '<p class="dr-risk__note">' + esc("목표(" + calc.goalLabel + ")를 지켜도 1회 " + calc.perSession + calc.drinkUnit + "은 기준(" + calc.highDrinks + calc.drinkUnit + ") 이상이에요 — 1회 잔 수부터 줄여 보세요.") + '</p>';
    }
    return out;
  }
  function drScenariosMarkup(calc) {
    return calc.scenarios.map(function (s) {
      var on = state.dr.goal === s.id;
      return '<div class="dr-scn' + (on ? " is-active" : "") + '">' +
        '<p class="dr-scn__label">' + esc(s.emoji + " " + s.label) + '</p>' +
        '<p class="dr-scn__save">한 달 <b>' + Core.comma(s.monthSave) + '원</b></p>' +
        '<p class="dr-scn__sub">1년 ' + Core.comma(s.yearSave) + '원 · ' + Core.comma(s.glasses) + calc.drinkUnit + ' · ' + Core.comma(s.kcal) + 'kcal</p>' +
      '</div>';
    }).join("");
  }
  function drTipsMarkup(calc) {
    return calc.tips.map(function (t) {
      return '<li class="dr-tip"><span class="dr-tip__emoji" aria-hidden="true">' + esc(t.emoji) + '</span><span class="dr-tip__body"><b>' + esc(t.title) + '</b> ' + esc(t.text) + '</span></li>';
    }).join("");
  }
  function renderSober() {
    if (!modeDataReady("sober")) return;
    if (typeof window.SOBER_DATA === "undefined") return;
    if (!$("sober-pane")) return null;
    if ($("dr-sexes")) html($("dr-sexes"), drSexesMarkup());
    if ($("dr-drinks")) html($("dr-drinks"), drDrinksMarkup());
    if ($("dr-goals")) html($("dr-goals"), drGoalsMarkup());
    if ($("dr-price-chips")) html($("dr-price-chips"), drPriceChipsMarkup());
    var fields = [["dr-week", state.dr.perWeek], ["dr-session", state.dr.perSession], ["dr-price", state.dr.pricePerSession]];
    fields.forEach(function (f) {
      var el = $(f[0]);
      if (el && document.activeElement !== el && String(el.value) !== String(f[1])) el.value = String(f[1]);
    });
    var calc = drNow();
    txt($("dr-session-unit"), calc.drinkUnit);
    txt($("dr-count"), "고위험 음주 기준: 남 " + (Core.drSexById("male") || { highDrinks: 7 }).highDrinks + "잔 · 여 " + (Core.drSexById("female") || { highDrinks: 5 }).highDrinks + "잔(1회) / 주 2회 이상");
    txt($("dr-hint"), calc.drinkNote + " = 알코올 " + calc.perGlassG + "g · " + calc.perGlassKcal + "kcal · 지금 한 달 알코올 " + Core.comma(calc.monthAlcoholNow) + "g · " + Core.comma(calc.monthKcalNow) + "kcal");
    if ($("dr-summary")) html($("dr-summary"), drSummaryMarkup(calc));
    if ($("dr-risk")) html($("dr-risk"), drRiskMarkup(calc));
    if ($("dr-scenarios")) html($("dr-scenarios"), drScenariosMarkup(calc));
    if ($("dr-tips")) html($("dr-tips"), drTipsMarkup(calc));
    state.drText = Core.drText(calc, MODE_PAGE_URL.sober);
    var prev = $("dr-preview");
    if (prev) { html(prev, state.drText ? esc(state.drText) : ""); show(prev, !!state.drText); }
    syncCoupangReco();
    return calc;
  }
  function drInt(raw, min, max) {
    var n = Math.round(Number(String(raw == null ? "" : raw).replace(/[^0-9.-]/g, "")));
    if (!isFinite(n)) n = min;
    if (n < min) n = min;
    if (n > max) n = max;
    return n;
  }
  function drSet(field, raw) {
    var next = { sex: state.dr.sex, drink: state.dr.drink, perWeek: state.dr.perWeek, perSession: state.dr.perSession, pricePerSession: state.dr.pricePerSession, goal: state.dr.goal };
    if (field === "sex") { if (!Core.drSexById(raw)) return false; next.sex = raw; }
    else if (field === "drink") { if (!Core.drDrinkById(raw)) return false; next.drink = raw; }
    else if (field === "goal") { if (!Core.drGoalById(raw)) return false; next.goal = raw; }
    else if (field === "perWeek") next.perWeek = drInt(raw, 0, 7);
    else if (field === "perSession") next.perSession = drInt(raw, 1, 20);
    else if (field === "pricePerSession") next.pricePerSession = drInt(raw, 0, 2000000);
    else return false;
    state.dr = Core.drNormalize(next);
    drSave(); renderSober(); return true;
  }
  function stepDr(field, delta) {
    if (field === "perWeek") return drSet("perWeek", state.dr.perWeek + delta);
    if (field === "perSession") return drSet("perSession", state.dr.perSession + delta);
    return false;
  }
  function resetSober() {
    state.dr = Core.drNormalize(null);
    drSave(); renderSober(); return true;
  }
  function copySober() {
    var text = state.drText || Core.drText(drNow(), MODE_PAGE_URL.sober);
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 2027 설 차례상 진설·배치 가이드 (charye 모드) ----------
     CHARYE_DATA의 차림 3가지(전통 5열·간소 3열·불교식)로 차례상 배치도와
     준비물 체크리스트를 그리고, 가족 수만큼 떡국 그릇·수저를 계산합니다.
     입력·체크는 menuPicker.charye.v1 에 저장. */
  function cyLoad() {
    var raw = lsGet(LS_CHARYE);
    if (raw != null) {
      try { state.cy = Core.cyNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.cy = Core.cyNormalize(null);
  }
  function cySave() { lsSet(LS_CHARYE, JSON.stringify(state.cy)); }
  function cyNow() { return Core.cyCalc(state.cy); }
  function cyStylesMarkup() {
    return Core.cyStyles().map(function (s) {
      var on = state.cy.style === s.id;
      return '<button type="button" class="cy-chip' + (on ? " is-active" : "") + '" data-act="cy-style" data-value="' + esc(s.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc((s.emoji ? s.emoji + " " : "") + s.label) + "</button>";
    }).join("");
  }
  function cyBoardMarkup(calc) {
    var rows = calc.rows.map(function (r) {
      var cells = r.items.map(function (it) {
        var on = !!calc.state.check[it.id];
        return '<li class="cy-dish' + (on ? " is-checked" : "") + (it.type === "dish" ? "" : " cy-dish--sub") + '">' +
          '<button type="button" class="cy-dish__btn" data-act="cy-check" data-id="' + esc(it.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(it.note) + '">' +
            '<span class="cy-dish__emoji" aria-hidden="true">' + esc(it.emoji) + '</span>' +
            '<span class="cy-dish__name">' + esc(it.name) + '</span>' +
            '<span class="cy-dish__tick" aria-hidden="true">' + (on ? "✓" : "") + '</span>' +
          "</button></li>";
      }).join("");
      return '<div class="cy-row"><div class="cy-row__head"><span class="cy-row__label">' + esc(r.row) + '</span><span class="cy-row__hint">' + esc(r.hint) + '</span></div><ul class="cy-row__items">' + cells + "</ul></div>";
    }).join("");
    return '<div class="cy-board__top" aria-hidden="true"><span>신위 (조상님 자리)</span></div>' + rows +
      '<div class="cy-board__bottom" aria-hidden="true"><span>제주 자리</span></div>';
  }
  function cySummaryMarkup(calc) {
    return '<div class="cy-verdict">' +
      '<p class="cy-verdict__kicker">' + esc(calc.styleEmoji + " " + calc.styleLabel + " · 가족 " + calc.people + "명") + '</p>' +
      '<p class="cy-verdict__main">차례 음식 <b>' + calc.dishCount + '가지</b> · 준비물 <b>' + calc.checkedCount + "/" + calc.totalCount + '</b> 준비</p>' +
      '<p class="cy-verdict__sub">' + esc(calc.styleDesc) + ' <span class="nowrap">· 떡국 ' + esc(String(calc.bowls)) + '그릇 · 수저 ' + esc(String(calc.spoons)) + '벌</span></p>' +
      '</div>';
  }
  function cyChecklistMarkup(calc) {
    return calc.checklist.map(function (c) {
      return '<li class="cy-check' + (c.checked ? " is-on" : "") + '"><button type="button" class="cy-check__btn" data-act="cy-check" data-id="' + esc(c.id) + '" aria-pressed="' + (c.checked ? "true" : "false") + '">' +
        '<span class="cy-check__box" aria-hidden="true">' + (c.checked ? "✓" : "") + '</span>' +
        '<span class="cy-check__body"><b>' + esc(c.emoji + " " + c.name) + '</b><small>' + esc(c.note) + '</small></span>' +
        '</button></li>';
    }).join("");
  }
  function cyRulesMarkup(calc) {
    return calc.rules.map(function (r) {
      return '<div class="cy-rule"><p class="cy-rule__title">' + esc(r.title) + ' <small>' + esc(r.hanja || "") + '</small></p><p class="cy-rule__text">' + esc(r.text) + '</p></div>';
    }).join("");
  }
  function cyPlanMarkup(calc) {
    return calc.plan.map(function (p) {
      return '<div class="cy-plan__item"><span class="cy-plan__when">' + esc(p.when) + '</span><span class="cy-plan__text">' + esc(p.text) + '</span></div>';
    }).join("");
  }
  function renderCharye() {
    if (!modeDataReady("charye")) return;
    if (typeof window.CHARYE_DATA === "undefined") return;
    if (!$("charye-pane")) return null;
    if ($("cy-styles")) html($("cy-styles"), cyStylesMarkup());
    var pEl = $("cy-people");
    if (pEl && document.activeElement !== pEl && String(pEl.value) !== String(state.cy.people)) pEl.value = String(state.cy.people);
    var calc = cyNow();
    if ($("cy-people-note")) html($("cy-people-note"), '<span class="nowrap">떡국 ' + esc(String(calc.bowls)) + '그릇 · 수저 ' + esc(String(calc.spoons)) + '벌</span>');
    txt($("cy-count"), calc.styleLabel + " 배치도 · 차례 음식 " + calc.dishCount + "가지 · 준비물 " + calc.totalCount + "개");
    txt($("cy-hint"), calc.styleNote || calc.styleDesc);
    if ($("cy-summary")) html($("cy-summary"), cySummaryMarkup(calc));
    if ($("cy-board")) html($("cy-board"), cyBoardMarkup(calc));
    if ($("cy-checklist")) html($("cy-checklist"), cyChecklistMarkup(calc));
    if ($("cy-rules")) html($("cy-rules"), cyRulesMarkup(calc));
    if ($("cy-plan")) html($("cy-plan"), cyPlanMarkup(calc));
    state.cyText = Core.cyText(calc, MODE_PAGE_URL.charye);
    var prev = $("cy-preview");
    if (prev) { html(prev, state.cyText ? esc(state.cyText) : ""); show(prev, !!state.cyText); }
    syncCoupangReco();
    return calc;
  }
  function setCyStyle(id) {
    if (!Core.cyStyleById(id)) return false;
    if (state.cy.style === id) return false;
    state.cy = Core.cyNormalize({ style: id, people: state.cy.people, check: state.cy.check });
    cySave(); renderCharye(); syncCoupangReco(); return true;
  }
  function setCyPeople(raw) {
    var n = Math.round(Number(String(raw == null ? "" : raw).replace(/[^0-9.-]/g, "")));
    if (!isFinite(n) || n < 1) n = 1;
    if (n > 30) n = 30;
    if (n === state.cy.people) return false;
    state.cy = Core.cyNormalize({ style: state.cy.style, people: n, check: state.cy.check });
    cySave(); renderCharye(); syncCoupangReco(); return true;
  }
  function stepCyPeople(d) { return setCyPeople(state.cy.people + d); }
  function toggleCyCheck(id) {
    if (!Core.cyItemById(id)) return false;
    var check = {};
    Object.keys(state.cy.check || {}).forEach(function (k) { if (state.cy.check[k]) check[k] = true; });
    if (check[id]) delete check[id]; else check[id] = true;
    state.cy = Core.cyNormalize({ style: state.cy.style, people: state.cy.people, check: check });
    cySave(); renderCharye(); return true;
  }
  function resetCharye() {
    state.cy = Core.cyNormalize(null); cySave(); renderCharye(); syncCoupangReco(); return true;
  }
  function copyCharye() {
    var text = state.cyText || Core.cyText(cyNow(), MODE_PAGE_URL.charye);
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 설 연휴 남은 명절 음식 활용 레시피 (hleft 모드) ----------
     HLEFT_DATA의 남은 음식 16종을 체크하면 레시피 30종을 매칭률 순으로
     보여 주고, ‘뽑기’로 바로 되는 요리 하나를 골라 줍니다.
     입력·뽑은 레시피는 menuPicker.hleft.v1 에 저장. */
  function hlLoad() {
    var raw = lsGet(LS_HLEFT);
    if (raw != null) {
      try { state.hl = Core.hlNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.hl = Core.hlNormalize(null);
  }
  function hlSave() { lsSet(LS_HLEFT, JSON.stringify(state.hl)); }
  function hlNow() { return Core.hlCalc(state.hl); }
  function hlItemsMarkup() {
    return Core.hlCategories().map(function (cat) {
      var items = Core.hlItems().filter(function (it) { return it.cat === cat.id; });
      var chips = items.map(function (it) {
        var on = state.hl.selected.indexOf(it.id) > -1;
        return '<button type="button" class="hl-chip' + (on ? " is-on" : "") + '" data-act="hl-item" data-id="' + esc(it.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' +
          '<span aria-hidden="true">' + esc(it.emoji) + '</span> ' + esc(it.name) + '</button>';
      }).join("");
      return '<div class="hl-group"><p class="hl-group__label">' + esc(cat.emoji + " " + cat.label) + '<small>' + esc(cat.hint || "") + '</small></p><div class="hl-chips">' + chips + '</div></div>';
    }).join("");
  }
  /* 빠른 선택 3칩(전+떡국떡+나물 · 갈비찜+잡채+만두 · 남은 전 모음) — 누르면 남은 음식이 바로 골라집니다. */
  function hlPresetsMarkup(calc) {
    var ps = (calc && calc.presets) || [];
    if (!ps.length) return "";
    return ps.map(function (p) {
      return '<button type="button" class="hl-preset' + (p.active ? " is-active" : "") + '" data-act="hl-preset" data-id="' + esc(p.id) + '" aria-pressed="' + (p.active ? "true" : "false") + '" aria-label="' + esc("빠른 선택: " + p.label + " " + p.count + "종 고르기") + '" title="' + esc(p.label + " " + p.count + "종을 한 번에 고르기") + '">' + esc(p.label) + '<span class="hl-preset__n" aria-hidden="true">' + p.count + '</span></button>';
    }).join("");
  }
  function hlUsesShort(r) {
    return (r.groups || []).map(function (g) { return g.isCat ? (g.label + " 중 1종") : g.label; }).join(" · ");
  }
  /* 아무것도 고르지 않은 빈 화면 — 대표 활용 레시피 6선을 먼저 보여 주고, 카드를 누르면 쓰는 재료를 골라 줍니다. */
  function hlFeaturedMarkup(calc) {
    var feats = (calc && calc.featured) || [];
    if (!feats.length) return "";
    return '<div class="hl-featured">' +
      '<p class="hl-featured__title">대표 활용 레시피 ' + feats.length + '선</p>' +
      '<p class="hl-featured__cue">남은 음식을 고르기 전에 어떤 요리가 나오는지 먼저 보세요. 카드를 누르면 쓰는 재료를 바로 골라 드려요.</p>' +
      '<div class="hl-featured__grid">' + feats.map(function (r) {
        return '<button type="button" class="hl-feat" data-act="hl-feat" data-id="' + esc(r.id) + '" aria-label="' + esc(r.name + " — " + r.kindLabel + " · " + r.time + "분 · 쓰는 남은 음식: " + hlUsesShort(r) + ". 누르면 쓰는 재료를 고르고 이 레시피를 보여 줘요") + '">' +
          '<span class="hl-feat__emoji" aria-hidden="true">' + esc(r.emoji) + '</span>' +
          '<span class="hl-feat__body">' +
            '<span class="hl-feat__name">' + esc(r.name) + '</span>' +
            '<span class="hl-feat__meta">' + esc(r.kindLabel + " · " + r.time + "분 · " + r.servings + " · " + Core.comma(r.kcal) + "kcal") + '</span>' +
            '<span class="hl-feat__uses">쓰는 남은 음식: ' + esc(hlUsesShort(r)) + '</span>' +
          '</span>' +
          '<span class="hl-feat__go" aria-hidden="true">›</span>' +
        '</button>';
      }).join("") + '</div></div>';
  }
  function hlKindsMarkup(calc) {
    return (calc.kindCounts || []).map(function (k) {
      var on = state.hl.kind === k.id;
      return '<button type="button" class="hl-kind' + (on ? " is-active" : "") + '" data-act="hl-kind" data-value="' + esc(k.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(k.label) + '<span class="hl-kind__n">' + k.count + '</span></button>';
    }).join("");
  }
  function hlUsesTags(r) {
    return r.groups.map(function (g) {
      if (g.matched) {
        return '<span class="hl-tag hl-tag--ok">' + esc(g.isCat ? (g.label + " · " + g.hitNames.join("·")) : g.label) + '</span>';
      }
      return '<span class="hl-tag hl-tag--miss">' + esc(g.isCat ? (g.label + " 중 1종") : g.label) + '</span>';
    }).join("");
  }
  function hlStepsMarkup(r) {
    return '<ol class="hl-steps">' + r.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>";
  }
  function hlCardMarkup(r) {
    var badge = r.missing === 0 ? "바로 가능" : (r.missing === 1 ? "1개만 더" : r.missing + "개만 더");
    return '<article class="hl-card' + (r.ready ? " hl-card--ready" : "") + '" data-recipe="' + esc(r.id) + '">' +
      '<div class="hl-card__head"><h4 class="hl-card__name">' + esc(r.emoji + " " + r.name) + ' <span class="hl-card__kind">' + esc(r.kindLabel) + '</span></h4>' +
      '<span class="hl-badge' + (r.ready ? " is-ready" : "") + '">' + esc(badge) + '</span></div>' +
      '<p class="hl-card__meta"><span class="pill">' + r.time + '분</span><span class="pill">' + esc(r.level) + '</span><span class="pill">' + esc(r.servings) + '</span><span class="pill pill--kcal">' + Core.comma(r.kcal) + 'kcal</span></p>' +
      '<dl class="hl-facts"><div><dt>쓰는 남은 음식</dt><dd>' + hlUsesTags(r) + '</dd></div>' +
      (r.extra.length ? '<div><dt>더 필요한 것</dt><dd><span class="hl-extra">' + esc(r.extra.join(" · ")) + '</span></dd></div>' : "") + '</dl>' +
      hlStepsMarkup(r) +
      (r.tip ? '<p class="hl-card__tip">' + esc(r.tip) + '</p>' : "") +
      '</article>';
  }
  function hlPickMarkup(p) {
    if (!p) return "";
    return '<article class="hl-pickcard">' +
      '<p class="hl-pickcard__kicker">오늘의 추천 · ' + esc(p.kindLabel) + ' · ' + esc(p.ready ? "지금 바로 가능" : p.missing + "개만 더") + '</p>' +
      '<h3 class="hl-pickcard__name">' + esc(p.emoji + " " + p.name) + '</h3>' +
      '<p class="hl-pickcard__meta">' + p.time + '분 · ' + esc(p.servings) + ' · ' + Core.comma(p.kcal) + 'kcal · ' + esc(p.level) + '</p>' +
      '<dl class="hl-facts"><div><dt>쓰는 남은 음식</dt><dd>' + hlUsesTags(p) + '</dd></div>' +
      (p.extra.length ? '<div><dt>더 필요한 것</dt><dd><span class="hl-extra">' + esc(p.extra.join(" · ")) + '</span></dd></div>' : "") + '</dl>' +
      hlStepsMarkup(p) +
      (p.tip ? '<p class="hl-card__tip">' + esc(p.tip) + '</p>' : "") +
      '<div class="hl-pickcard__actions"><button type="button" class="btn btn--ghost btn--sm" data-act="hl-draw">다른 요리 뽑기</button></div>' +
      '</article>';
  }
  function renderHleft() {
    if (!modeDataReady("hleft")) return;
    if (typeof window.HLEFT_DATA === "undefined") return;
    if (!$("hleft-pane")) return null;
    if ($("hl-items")) html($("hl-items"), hlItemsMarkup());
    var calc = Core.hlCalc(state.hl);
    var hasSel = calc.selectedCount > 0;
    if ($("hl-presets")) html($("hl-presets"), hlPresetsMarkup(calc));
    txt($("hl-count"), hasSel ? ("남은 음식 " + calc.selectedCount + "종 · 바로 가능 " + calc.readyCount + " · 1개만 더 " + calc.almostCount) : "남은 음식으로 뭐 해 먹을까요?");
    txt($("hl-hint"), hasSel
      ? (calc.readyCount ? ("바로 되는 요리 " + calc.readyCount + "가지 — " + calc.ready.slice(0, 3).map(function (r) { return r.name; }).join(", ")) : "1개만 더 있으면 되는 요리부터 보여 드려요.")
      : "위 빠른 선택을 누르거나 남은 음식을 골라 보세요. 여러 개 골라도 돼요.");
    var sum = $("hl-summary");
    if (sum) {
      sum.textContent = hasSel
        ? ("남은 음식 " + calc.selectedCount + "종 기준 · 바로 가능 " + calc.readyCount + " · 1개만 더 " + calc.almostCount + " (되는 레시피 " + calc.candidateCount + "가지 / 전체 " + calc.totalRecipes + "가지)")
        : ("남은 음식을 고르면 전체 " + calc.totalRecipes + "가지 레시피를 매칭률 순으로 보여 드려요");
    }
    if ($("hl-kinds")) {
      html($("hl-kinds"), hlKindsMarkup(calc));
      show($("hl-kinds"), hasSel);
    }
    var list = $("hl-list");
    if (list) {
      if (!hasSel) {
        html(list, hlFeaturedMarkup(calc));
      } else if (!calc.shown.length) {
        html(list, '<p class="hl-empty">이 갈래에는 되는 레시피가 없어요. 갈래를 ‘전체’로 바꿔 보세요.</p>');
      } else {
        html(list, calc.shown.map(hlCardMarkup).join(""));
      }
    }
    if ($("hl-pick")) html($("hl-pick"), hlPickMarkup(calc.picked));
    var drawBtn = $("hl-draw");
    if (drawBtn) {
      drawBtn.textContent = calc.readyCount ? ("🎲 바로 되는 " + calc.readyCount + "가지 중 하나 뽑기") : (calc.candidateCount ? ("🎲 되는 요리 " + calc.candidateCount + "가지 중 하나 뽑기") : "🎲 오늘 뭐 만들지 뽑기");
    }
    state.hlText = Core.hlText(calc, MODE_PAGE_URL.hleft);
    var prev = $("hl-preview");
    if (prev) { html(prev, state.hlText ? esc(state.hlText) : ""); show(prev, !!state.hlText); }
    syncCoupangReco();
    return calc;
  }
  function hlPreset(id) {
    var p = Core.hlPresetById(id);
    if (!p) return false;
    state.hl = Core.hlApplyPreset(id, state.hl.kind);
    hlSave(); renderHleft();
    var c = Core.hlCalc(state.hl);
    toast("‘" + p.label + "’ " + c.selectedCount + "종을 골랐어요 — 바로 되는 요리 " + c.readyCount + "가지");
    return true;
  }
  function hlFeat(id) {
    var rs = Core.hlRecipes();
    var rec = null;
    for (var i = 0; i < rs.length; i++) if (rs[i].id === id) { rec = rs[i]; break; }
    if (!rec) return false;
    var items = Core.hlRecipeItems(rec);
    if (!items.length) return false;
    state.hl = Core.hlNormalize({ selected: items, pick: rec.id, kind: state.hl.kind });
    hlSave(); renderHleft();
    toast("‘" + rec.name + "’ 쓰는 남은 음식 " + items.length + "종을 골랐어요");
    return true;
  }
  function hlToggleItem(id) {
    if (!Core.hlItemById(id)) return false;
    var i = state.hl.selected.indexOf(id);
    if (i > -1) state.hl.selected.splice(i, 1); else state.hl.selected.push(id);
    state.hl = Core.hlNormalize({ selected: state.hl.selected, pick: null, kind: state.hl.kind });
    hlSave(); renderHleft(); syncCoupangReco(); return true;
  }
  function setHlKind(kind) {
    if (!Core.hlKindById(kind)) return false;
    state.hl = Core.hlNormalize({ selected: state.hl.selected, pick: state.hl.pick, kind: kind });
    hlSave(); renderHleft(); return true;
  }
  function hlDraw(avoidId) {
    var calc = Core.hlCalc(state.hl);
    var pool = calc.ready.length ? calc.ready : calc.candidates;
    var presetLabel = "";
    if (!pool.length) {
      /* 아무것도 고르지 않은 첫 방문 — 빠른 선택 중 하나를 골라 바로 추천까지 뽑아 줍니다. */
      var ps = Core.hlPresets();
      if (!ps.length) { toast("남은 음식을 먼저 고르면 레시피를 뽑아 드려요"); return false; }
      var pr = ps[Math.floor(Math.random() * ps.length)];
      state.hl = Core.hlApplyPreset(pr.id, state.hl.kind);
      presetLabel = pr.label;
      calc = Core.hlCalc(state.hl);
      pool = calc.ready.length ? calc.ready : calc.candidates;
      if (!pool.length) { toast("남은 음식을 먼저 고르면 레시피를 뽑아 드려요"); return false; }
    }
    var idx = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && pool[idx].id === avoidId) idx = (idx + 1) % pool.length;
    state.hl = Core.hlNormalize({ selected: state.hl.selected, pick: pool[idx].id, kind: state.hl.kind });
    hlSave(); renderHleft();
    toast(presetLabel ? ("‘" + presetLabel + "’ 골라서 " + pool[idx].name + " 추천을 뽑았어요") : (pool[idx].name + " 추천을 뽑았어요"));
    return true;
  }
  function resetHleft() {
    state.hl = Core.hlNormalize(null); hlSave(); renderHleft(); syncCoupangReco(); return true;
  }
  function copyHleft() {
    var text = state.hlText || Core.hlText(Core.hlCalc(state.hl), MODE_PAGE_URL.hleft);
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 겨울 국물·전골 인원별 추천·준비 계산기 (soup 모드) ----------
     SOUP_DATA의 육수 4종 × 맵기 3단계 × 인원(1~12명)으로 국물·전골 20종 중
     어울리는 메뉴와 1인분 기준 재료 양 → 인원 총량·장보기 목록을 보여 줍니다.
     입력·장본 체크는 menuPicker.soup.v1 에 저장. */
  function soupLoad() {
    var raw = lsGet(LS_SOUP);
    if (raw != null) {
      try { state.su = Core.soupNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.su = Core.soupNormalize(null);
  }
  function soupSave() { lsSet(LS_SOUP, JSON.stringify(state.su)); }
  function soupNow() { return Core.soupCalc(state.su); }
  function soupPresetsMarkup(calc) {
    return (calc.presets || []).map(function (p) {
      return '<button type="button" class="so-preset' + (p.active ? " is-active" : "") + '" data-act="so-preset" data-id="' + esc(p.id) + '" aria-pressed="' + (p.active ? "true" : "false") + '" title="' + esc(p.label + " 조건으로 바로 바꾸기") + '">' + esc(p.label) + '</button>';
    }).join("");
  }
  function soupSpicesMarkup(calc) {
    return Core.soupSpices().map(function (s) {
      var on = calc.spiceId === s.id;
      return '<button type="button" class="so-chip' + (on ? " is-active" : "") + '" data-act="so-spice" data-value="' + esc(s.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(s.desc) + '"><span aria-hidden="true">' + esc(s.emoji) + '</span> ' + esc(s.label) + '</button>';
    }).join("");
  }
  function soupBrothsMarkup(calc) {
    return Core.soupBroths().map(function (b) {
      var on = calc.brothId === b.id;
      return '<button type="button" class="so-chip' + (on ? " is-active" : "") + '" data-act="so-broth" data-value="' + esc(b.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(b.desc) + '"><span aria-hidden="true">' + esc(b.emoji) + '</span> ' + esc(b.label) + '</button>';
    }).join("");
  }
  function soupSummaryMarkup(calc) {
    return '<div class="so-verdict">' +
      '<p class="so-verdict__kicker">' + esc(calc.menu.emoji + " " + calc.menu.kind + " · " + calc.spiceLabel + " · " + calc.brothLabel) + '</p>' +
      '<p class="so-verdict__main">' + esc(calc.menu.name) + ' <b>' + calc.people + '인분</b></p>' +
      '<p class="so-verdict__sub"><span class="nowrap">국물 약 ' + esc(calc.soupText) + '</span> · <span class="nowrap">조리 약 ' + calc.time + '분</span> · <span class="nowrap">1인당 약 ' + Core.comma(calc.kcalPer) + 'kcal</span> <span class="nowrap">(총 ' + Core.comma(calc.totalKcal) + 'kcal)</span></p>' +
      '</div>';
  }
  function soupPickMarkup(calc) {
    var m = calc.menu;
    return '<article class="so-pickcard">' +
      '<p class="so-pickcard__kicker">' + esc(calc.picked ? "직접 고른 메뉴" : "오늘의 추천") + ' · ' + esc(m.kind) + '</p>' +
      '<h3 class="so-pickcard__name">' + esc(m.emoji + " " + m.name) + ' <span class="so-pickcard__spice">' + esc(m.spiceEmoji + " " + m.spiceLabel) + '</span></h3>' +
      '<p class="so-pickcard__meta"><span class="pill">' + esc(m.kind) + '</span><span class="pill">' + calc.people + '인분</span><span class="pill">' + calc.time + '분</span><span class="pill">국물 ' + esc(calc.soupText) + '</span><span class="pill pill--kcal">1인 ' + Core.comma(m.kcal) + 'kcal</span></p>' +
      '<p class="so-pickcard__why">' + esc(calc.reason) + '</p>' +
      (calc.spiceNote ? '<p class="so-pickcard__note">' + esc(calc.spiceNote) + '</p>' : "") +
      '<ol class="so-steps">' + m.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + '</ol>' +
      (m.tip ? '<p class="so-pickcard__tip">💡 ' + esc(m.tip) + '</p>' : "") +
      '</article>';
  }
  function soupAltsMarkup(calc) {
    if (!calc.alts || !calc.alts.length) return "";
    return '<p class="so-alts__title">같은 육수 다른 후보 ' + calc.alts.length + '가지 <small>누르면 그 메뉴로 바꿔 계산해요</small></p>' +
      '<div class="so-alts__row">' + calc.alts.map(function (a) {
        return '<button type="button" class="so-alt" data-act="so-pick" data-id="' + esc(a.id) + '" title="' + esc(a.name + " · " + a.spiceLabel + " · " + a.rel) + '">' +
          '<span class="so-alt__emoji" aria-hidden="true">' + esc(a.emoji) + '</span>' +
          '<span class="so-alt__body"><b>' + esc(a.name) + '</b><small>' + esc(a.spiceLabel + " · " + a.time + "분 · " + a.rel) + '</small></span>' +
        '</button>';
      }).join("") + '</div>';
  }
  function soupShopMarkup(calc) {
    return calc.items.map(function (it) {
      return '<li class="so-item' + (it.checked ? " is-on" : "") + '">' +
        '<button type="button" class="so-item__btn" data-act="so-check" data-name="' + esc(it.name) + '" aria-pressed="' + (it.checked ? "true" : "false") + '">' +
          '<span class="so-item__box" aria-hidden="true">' + (it.checked ? "✓" : "") + '</span>' +
          '<span class="so-item__body"><b>' + esc(it.name) + (it.isStock ? ' <span class="so-item__tag">육수</span>' : "") + '</b>' +
          '<small>1인분 ' + esc(it.perText) + ' → ' + calc.people + '인분 ' + esc(it.totalText) + '</small></span>' +
        '</button></li>';
    }).join("");
  }
  function renderSoup() {
    if (!modeDataReady("soup")) return;
    if (typeof window.SOUP_DATA === "undefined") return;
    if (!$("soup-pane")) return null;
    var calc = soupNow();
    if (!calc.menu) return null;
    if ($("so-presets")) html($("so-presets"), soupPresetsMarkup(calc));
    if ($("so-spices")) html($("so-spices"), soupSpicesMarkup(calc));
    if ($("so-broths")) html($("so-broths"), soupBrothsMarkup(calc));
    var pEl = $("so-people");
    if (pEl && document.activeElement !== pEl && String(pEl.value) !== String(state.su.people)) pEl.value = String(state.su.people);
    txt($("so-people-note"), "1인분 × " + calc.people + " = " + calc.people + "인분 · 국물 약 " + calc.soupText);
    txt($("so-count"), calc.menu.name + " · " + calc.people + "인분 · 재료 " + calc.totalCount + "가지");
    txt($("so-hint"), calc.picked
      ? "직접 고른 메뉴예요. 다른 후보를 누르거나 ‘다른 메뉴 뽑기’로 바꿔 볼 수 있어요."
      : "같은 육수 메뉴 " + calc.menuCount + "종 중 맵기가 가장 가까운 순서로 추천해요. 국물·전골은 모두 " + calc.totalMenus + "종이에요.");
    if ($("so-summary")) html($("so-summary"), soupSummaryMarkup(calc));
    if ($("so-pick")) html($("so-pick"), soupPickMarkup(calc));
    if ($("so-alts")) html($("so-alts"), soupAltsMarkup(calc));
    if ($("so-shop")) html($("so-shop"), soupShopMarkup(calc));
    txt($("so-shop-count"), "장보기 " + calc.items.length + "가지(체크 " + calc.checkedCount + "/" + calc.totalCount + ") · 1인분 기준 양 → " + calc.people + "인분 총량");
    var drawBtn = $("so-draw");
    if (drawBtn) drawBtn.textContent = "🎲 같은 육수 다른 메뉴 뽑기 (" + calc.menuCount + "종)";
    state.suText = Core.soupText(calc, MODE_PAGE_URL.soup);
    var prev = $("so-preview");
    if (prev) { html(prev, state.suText ? esc(state.suText) : ""); show(prev, !!state.suText); }
    syncCoupangReco();
    return calc;
  }
  function soupSetPreset(id) {
    var p = Core.soupPresetById(id);
    if (!p) return false;
    state.su = Core.soupNormalize({ people: p.people, spice: p.spice, broth: p.broth, pick: null, check: state.su.check });
    soupSave(); renderSoup(); syncCoupangReco();
    var c = soupNow();
    toast("‘" + p.label + "’ 조건으로 바꿨어요 — " + c.menu.name + " " + c.people + "인분");
    return true;
  }
  function soupSetSpice(id) {
    if (!Core.soupSpiceById(id)) return false;
    if (state.su.spice === id && !state.su.pick) return false;
    state.su = Core.soupNormalize({ people: state.su.people, spice: id, broth: state.su.broth, pick: null, check: state.su.check });
    soupSave(); renderSoup(); syncCoupangReco(); return true;
  }
  function soupSetBroth(id) {
    if (!Core.soupBrothById(id)) return false;
    if (state.su.broth === id && !state.su.pick) return false;
    state.su = Core.soupNormalize({ people: state.su.people, spice: state.su.spice, broth: id, pick: null, check: state.su.check });
    soupSave(); renderSoup(); syncCoupangReco(); return true;
  }
  function soupSetPeople(raw) {
    var n = Math.round(Number(String(raw == null ? "" : raw).replace(/[^0-9.-]/g, "")));
    if (!isFinite(n) || n < 1) n = 1;
    if (n > 12) n = 12;
    if (n === state.su.people) return false;
    state.su = Core.soupNormalize({ people: n, spice: state.su.spice, broth: state.su.broth, pick: state.su.pick, check: state.su.check });
    soupSave(); renderSoup(); syncCoupangReco(); return true;
  }
  function soupStepPeople(d) { return soupSetPeople(state.su.people + d); }
  function soupPickMenu(id) {
    var m = Core.soupMenuById(id);
    if (!m) return false;
    if ((m.broths || []).indexOf(state.su.broth) === -1) return false;
    if (state.su.pick === id) return false;
    state.su = Core.soupNormalize({ people: state.su.people, spice: state.su.spice, broth: state.su.broth, pick: id, check: state.su.check });
    soupSave(); renderSoup(); syncCoupangReco(); return true;
  }
  function soupDraw() {
    var calc = soupNow();
    var pool = Core.soupMenus().filter(function (m) { return (m.broths || []).indexOf(calc.brothId) > -1 && m.id !== calc.menuId; });
    if (!pool.length) { toast("같은 육수에 다른 메뉴가 없어요"); return false; }
    var pick = pool[Math.floor(Math.random() * pool.length)];
    state.su = Core.soupNormalize({ people: state.su.people, spice: state.su.spice, broth: state.su.broth, pick: pick.id, check: state.su.check });
    soupSave(); renderSoup(); syncCoupangReco();
    toast("‘" + pick.name + "’ " + state.su.people + "인분으로 바꿨어요");
    return true;
  }
  function soupToggleCheck(name) {
    if (!name) return false;
    var items = soupNow().items || [];
    var exists = false;
    for (var i = 0; i < items.length; i++) if (items[i].name === name) { exists = true; break; }
    if (!exists) return false;
    var check = {};
    Object.keys(state.su.check || {}).forEach(function (k) { if (state.su.check[k]) check[k] = true; });
    if (check[name]) delete check[name]; else check[name] = true;
    state.su = Core.soupNormalize({ people: state.su.people, spice: state.su.spice, broth: state.su.broth, pick: state.su.pick, check: check });
    soupSave(); renderSoup(); return true;
  }
  function soupReset() {
    state.su = Core.soupNormalize(null); soupSave(); renderSoup(); syncCoupangReco(); return true;
  }
  function soupCopy() {
    var text = state.suText || Core.soupText(soupNow(), MODE_PAGE_URL.soup);
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 라면 꿀조합·토핑·칼로리·나트륨 계산기 (ramen 모드) ----------
     RAMEN_DATA의 라면 8종 × 스프 양 3단계 × 국물 섭취 3단계 × 토핑 14종으로
     한 그릇의 칼로리·나트륨을 나눠 보여 주고, 조리 순서 팁을 붙입니다.
     입력은 menuPicker.ramen.v1 에 저장. */
  function ramenLoad() {
    var raw = lsGet(LS_RAMEN);
    if (raw != null) {
      try { state.ra = Core.ramenNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.ra = Core.ramenNormalize(null);
  }
  function ramenSave() { lsSet(LS_RAMEN, JSON.stringify(state.ra)); }
  function ramenNow() { return Core.ramenCalc(state.ra); }
  function ramenPresetsMarkup(calc) {
    return (calc.presets || []).map(function (p) {
      return '<button type="button" class="rm-preset' + (p.active ? " is-active" : "") + '" data-act="rm-preset" data-id="' + esc(p.id) + '" aria-pressed="' + (p.active ? "true" : "false") + '" title="' + esc(p.label + " 조건으로 바로 바꾸기") + '">' + esc(p.short || p.label) + '</button>';
    }).join("");
  }
  function ramenBasesMarkup(calc) {
    return Core.ramenBases().map(function (b) {
      var on = calc.baseId === b.id;
      return '<button type="button" class="rm-chip' + (on ? " is-active" : "") + '" data-act="rm-base" data-value="' + esc(b.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(b.desc + " · " + Core.comma(b.kcal) + "kcal · 나트륨 " + Core.comma(b.sodium) + "mg") + '"><span aria-hidden="true">' + esc(b.emoji) + '</span> ' + esc(b.name) + '</button>';
    }).join("");
  }
  function ramenPowdersMarkup(calc) {
    return Core.ramenPowders().map(function (p) {
      var on = calc.powderId === p.id;
      return '<button type="button" class="rm-chip' + (on ? " is-active" : "") + '" data-act="rm-powder" data-value="' + esc(p.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(p.desc) + '">' + esc(p.label) + ' <small>' + p.percent + '%</small></button>';
    }).join("");
  }
  function ramenIntakesMarkup(calc) {
    return Core.ramenIntakes().map(function (it) {
      var on = calc.intakeId === it.id;
      return '<button type="button" class="rm-chip' + (on ? " is-active" : "") + '" data-act="rm-intake" data-value="' + esc(it.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(it.desc) + '"><span aria-hidden="true">' + esc(it.emoji) + '</span> ' + esc(it.label) + '</button>';
    }).join("");
  }
  function ramenTopsMarkup(calc) {
    return Core.ramenToppings().map(function (t) {
      var on = !!(state.ra.tops && state.ra.tops[t.id]);
      return '<button type="button" class="rm-chip rm-chip--top' + (on ? " is-active" : "") + '" data-act="rm-top" data-value="' + esc(t.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(t.amount + " · " + Core.comma(t.kcal) + "kcal · 나트륨 " + Core.comma(t.sodium) + "mg") + '"><span aria-hidden="true">' + esc(t.emoji) + '</span> ' + esc(t.name) + ' <small>' + Core.comma(t.kcal) + 'kcal</small></button>';
    }).join("");
  }
  function ramenSummaryMarkup(calc) {
    return '<div class="rm-verdict">' +
      '<p class="rm-verdict__kicker">' + esc(calc.sodiumLevelEmoji + " 나트륨 " + calc.sodiumLevelLabel + " · 하루 기준치의 " + calc.dailyPct + "%") + '</p>' +
      '<p class="rm-verdict__main">' + esc(calc.baseEmoji + " " + calc.baseName) + (calc.topCount ? ' <small>+ ' + esc(calc.topList.map(function (t) { return t.name; }).join("·")) + '</small>' : '') + '</p>' +
      '<p class="rm-verdict__nums"><b>' + Core.comma(calc.totalKcal) + 'kcal</b><span aria-hidden="true"> · </span><b>나트륨 ' + Core.comma(calc.totalSodium) + 'mg</b></p>' +
      '<p class="rm-verdict__sub"><span class="nowrap">' + esc(calc.powderLabel) + '</span> · <span class="nowrap">' + esc(calc.baseSoup ? calc.intakeLabel : "국물 없는 라면") + '</span>' + (calc.sodiumSaved > 0 ? ' · <span class="nowrap">스프·국물 조절 −' + Core.comma(calc.sodiumSaved) + 'mg</span>' : '') + '</p>' +
      '</div>';
  }
  function ramenGaugeMarkup(calc) {
    var w = Math.max(2, Math.min(100, calc.dailyPct));
    return '<div class="rm-gauge__head"><span>하루 나트륨 기준치의 <b>' + calc.dailyPct + '%</b></span><small>식품 표시 기준 하루 2,000mg</small></div>' +
      '<div class="rm-bar" role="img" aria-label="나트륨 ' + Core.comma(calc.totalSodium) + 'mg, 하루 2,000mg 기준 ' + calc.dailyPct + '%"><span class="rm-bar__fill rm-bar__fill--' + esc(calc.sodiumLevel) + '" style="width:' + w + '%"></span></div>' +
      (calc.intakeNote ? '<p class="rm-note">' + esc(calc.intakeNote) + '</p>' : '');
  }
  function ramenItemsMarkup(calc) {
    return calc.items.map(function (it) {
      if (it.kind === "base") {
        return '<li class="rm-item rm-item--base">' +
          '<span class="rm-item__emoji" aria-hidden="true">' + esc(it.emoji) + '</span>' +
          '<span class="rm-item__body"><b>' + esc(it.name) + ' <small>' + esc(it.amount) + '</small></b>' +
          '<small>' + esc(calc.powderLabel + " · " + (calc.baseSoup ? calc.intakeLabel : "국물 없음")) + ' 기준' + (it.sodium !== it.sodiumFull ? ' (전체 ' + Core.comma(it.sodiumFull) + 'mg → ' + Core.comma(it.sodium) + 'mg)' : '') + '</small></span>' +
          '<span class="rm-item__vals"><b>' + Core.comma(it.kcal) + 'kcal</b><small>' + Core.comma(it.sodium) + 'mg</small></span>' +
          '</li>';
      }
      return '<li class="rm-item">' +
        '<span class="rm-item__emoji" aria-hidden="true">' + esc(it.emoji) + '</span>' +
        '<span class="rm-item__body"><b>' + esc(it.name) + ' <small>' + esc(it.amount) + '</small></b></span>' +
        '<span class="rm-item__vals"><b>' + Core.comma(it.kcal) + 'kcal</b><small>' + Core.comma(it.sodium) + 'mg</small></span>' +
        '</li>';
    }).join("");
  }
  function ramenTipsMarkup(calc) {
    var all = (calc.tips || []).concat(calc.generalTips || []);
    return all.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("");
  }
  function renderRamen() {
    if (!modeDataReady("ramen")) return;
    if (typeof window.RAMEN_DATA === "undefined") return;
    if (!$("ramen-pane")) return null;
    var calc = ramenNow();
    if (calc.isEmpty) return null;
    if ($("rm-presets")) html($("rm-presets"), ramenPresetsMarkup(calc));
    if ($("rm-bases")) html($("rm-bases"), ramenBasesMarkup(calc));
    if ($("rm-powders")) html($("rm-powders"), ramenPowdersMarkup(calc));
    if ($("rm-intakes")) html($("rm-intakes"), ramenIntakesMarkup(calc));
    if ($("rm-tops")) html($("rm-tops"), ramenTopsMarkup(calc));
    txt($("rm-base-note"), calc.baseKcal ? Core.comma(calc.baseKcal) + "kcal · 나트륨 " + Core.comma(calc.baseSodiumFull) + "mg(1개 기준 어림값)" : "");
    txt($("rm-tops-count"), "고른 토핑 " + calc.topCount + "가지(전체 " + Core.ramenToppings().length + "가지)");
    txt($("rm-count"), calc.baseName + (calc.topCount ? " + " + calc.topList.map(function (t) { return t.name; }).join("·") : " 그대로") + " · " + Core.comma(calc.totalKcal) + "kcal");
    txt($("rm-hint"), calc.presetId
      ? "빠른 선택 ‘" + (Core.ramenPresetById(calc.presetId) || {}).short + "’ 조건이에요. 칩을 눌러 라면·스프 양·국물 섭취·토핑을 바꿔 볼 수 있어요."
      : "라면 나트륨에는 스프 양과 국물 섭취량을 곱하고, 토핑의 칼로리·나트륨은 그대로 더했어요. 짜장·비빔면은 국물이 없어 국물 배율을 쓰지 않아요.");
    if ($("rm-summary")) html($("rm-summary"), ramenSummaryMarkup(calc));
    if ($("rm-gauge")) html($("rm-gauge"), ramenGaugeMarkup(calc));
    if ($("rm-items")) html($("rm-items"), ramenItemsMarkup(calc));
    if ($("rm-tips")) html($("rm-tips"), ramenTipsMarkup(calc));
    var drawBtn = $("rm-draw");
    if (drawBtn) drawBtn.textContent = "🎲 다른 꿀조합 뽑기 (" + Core.ramenPresets().length + "종)";
    state.raText = Core.ramenText(calc, MODE_PAGE_URL.ramen);
    var prev = $("rm-preview");
    if (prev) { html(prev, state.raText ? esc(state.raText) : ""); show(prev, !!state.raText); }
    syncCoupangReco();
    return calc;
  }
  function ramenSetPreset(id) {
    var p = Core.ramenPresetById(id);
    if (!p) return false;
    state.ra = Core.ramenNormalize({ base: p.base, powder: p.powder, intake: p.intake, tops: Core.ramenApplyPreset(id).tops });
    ramenSave(); renderRamen(); syncCoupangReco();
    var c = ramenNow();
    toast("‘" + (p.short || p.label) + "’ 조합으로 바꿨어요 — " + Core.comma(c.totalKcal) + "kcal · 나트륨 " + Core.comma(c.totalSodium) + "mg");
    return true;
  }
  function ramenSetBase(id) {
    if (!Core.ramenBaseById(id)) return false;
    if (state.ra.base === id) return false;
    state.ra = Core.ramenNormalize({ base: id, powder: state.ra.powder, intake: state.ra.intake, tops: state.ra.tops });
    ramenSave(); renderRamen(); syncCoupangReco(); return true;
  }
  function ramenSetPowder(id) {
    if (!Core.ramenPowderById(id)) return false;
    if (state.ra.powder === id) return false;
    state.ra = Core.ramenNormalize({ base: state.ra.base, powder: id, intake: state.ra.intake, tops: state.ra.tops });
    ramenSave(); renderRamen(); syncCoupangReco(); return true;
  }
  function ramenSetIntake(id) {
    if (!Core.ramenIntakeById(id)) return false;
    if (state.ra.intake === id) return false;
    state.ra = Core.ramenNormalize({ base: state.ra.base, powder: state.ra.powder, intake: id, tops: state.ra.tops });
    ramenSave(); renderRamen(); syncCoupangReco(); return true;
  }
  function ramenToggleTop(id) {
    var t = Core.ramenToppingById(id);
    if (!t) return false;
    var tops = {};
    Object.keys(state.ra.tops || {}).forEach(function (k) { if (state.ra.tops[k]) tops[k] = true; });
    if (tops[id]) delete tops[id]; else tops[id] = true;
    state.ra = Core.ramenNormalize({ base: state.ra.base, powder: state.ra.powder, intake: state.ra.intake, tops: tops });
    ramenSave(); renderRamen(); syncCoupangReco(); return true;
  }
  function ramenDraw() {
    var presets = Core.ramenPresets();
    if (!presets.length) return false;
    var cur = ramenNow().presetId;
    var pool = presets.filter(function (p) { return p.id !== cur; });
    var pick = pool[Math.floor(Math.random() * pool.length)] || presets[0];
    return ramenSetPreset(pick.id);
  }
  function ramenReset() {
    state.ra = Core.ramenNormalize(null); ramenSave(); renderRamen(); syncCoupangReco(); return true;
  }
  function ramenCopy() {
    var text = state.raText || Core.ramenText(ramenNow(), MODE_PAGE_URL.ramen);
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 한식 양념 비율·만능장 인원별 계량 계산기 (seasoning 모드) ----------
     SEASONING_DATA의 요리 18종 × 인원 1~10명 × 간 맞춤 3(덜 짜게·기본·칼칼하게)
     × 단위(큰술 15ml / ml·g)로 양념 비율과 계량을 계산합니다.
     입력·체크는 menuPicker.seasoning.v1 에 저장. */
  function seasoningLoad() {
    var raw = lsGet(LS_SEASONING);
    if (raw != null) {
      try { state.sg = Core.seasoningNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.sg = Core.seasoningNormalize(null);
  }
  function seasoningSave() { lsSet(LS_SEASONING, JSON.stringify(state.sg)); }
  function seasoningNow() { return Core.seasoningCalc(state.sg); }
  function seasoningPresetsMarkup(calc) {
    return (calc.presets || []).map(function (p) {
      return '<button type="button" class="sg-preset' + (p.active ? " is-active" : "") + '" data-act="sg-preset" data-id="' + esc(p.id) + '" aria-pressed="' + (p.active ? "true" : "false") + '" title="' + esc(p.label + " 조건으로 바로 바꾸기") + '">' + esc(p.short || p.label) + '</button>';
    }).join("");
  }
  function seasoningDishesMarkup(calc) {
    return Core.seasoningDishes().map(function (d) {
      var on = calc.dishId === d.id;
      return '<button type="button" class="sg-chip' + (on ? " is-active" : "") + '" data-act="sg-dish" data-value="' + esc(d.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(d.desc + " · " + d.time + "분") + '"><span aria-hidden="true">' + esc(d.emoji) + '</span> ' + esc(d.name) + ' <small>' + esc(d.basePeople + "인분") + '</small></button>';
    }).join("");
  }
  function seasoningTastesMarkup(calc) {
    return Core.seasoningTastes().map(function (t) {
      var on = calc.tasteId === t.id;
      return '<button type="button" class="sg-chip' + (on ? " is-active" : "") + '" data-act="sg-taste" data-value="' + esc(t.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(t.desc) + '"><span aria-hidden="true">' + esc(t.emoji) + '</span> ' + esc(t.label) + '</button>';
    }).join("");
  }
  function seasoningUnitsMarkup(calc) {
    return Core.seasoningUnits().map(function (u) {
      var on = calc.unit === u.id;
      return '<button type="button" class="sg-chip' + (on ? " is-active" : "") + '" data-act="sg-unit" data-value="' + esc(u.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(u.label) + '</button>';
    }).join("");
  }
  function seasoningSummaryMarkup(calc) {
    return '<div class="sg-verdict">' +
      '<p class="sg-verdict__kicker">' + esc(calc.dishEmoji + " " + calc.dishKind + " · " + calc.tasteEmoji + " " + calc.tasteLabel + " · " + calc.unitLabel) + '</p>' +
      '<p class="sg-verdict__main">' + esc(calc.dishEmoji + " " + calc.dishName) + ' <b>' + calc.people + '인분</b></p>' +
      '<p class="sg-verdict__sub"><span class="nowrap">' + esc(calc.scaleNote) + '</span> · <span class="nowrap">조리 약 ' + calc.dishTime + '분</span> · <span class="nowrap">' + esc(calc.dishLevel) + '</span></p>' +
      (calc.tasteActive ? '<p class="sg-verdict__taste">' + esc(calc.tasteDesc) + '</p>' : '') +
      '</div>';
  }
  function seasoningRatioMarkup(calc) {
    if (!calc.ratioItems || !calc.ratioItems.length) return "";
    return '<div class="sg-ratio__head"><span>양념 비율 <small>' + calc.people + '인분 · ' + esc(calc.tasteLabel) + '</small></span><small>기본 ' + calc.basePeople + '인분 ' + esc(calc.ratioBaseText) + '</small></div>' +
      '<p class="sg-ratio__now">' + esc(calc.ratioNowText) + '</p>';
  }
  function seasoningItemsMarkup(list, calc) {
    return (list || []).map(function (it) {
      var badge = it.adjusted ? '<span class="sg-item__badge">' + (it.mult < 1 ? "−" + Math.round((1 - it.mult) * 100) + "%" : "+" + Math.round((it.mult - 1) * 100) + "%") + '</span>' : "";
      var sub = it.altText ? "= " + it.altText : calc.basePeople + "인분 기준 " + Core.seasoningFormat(it.baseAmount, it.unitType, calc.unit);
      return '<li class="sg-item' + (it.checked ? " is-on" : "") + '">' +
        '<button type="button" class="sg-item__btn" data-act="sg-check" data-key="' + esc(it.ckey) + '" aria-pressed="' + (it.checked ? "true" : "false") + '">' +
          '<span class="sg-item__box" aria-hidden="true">' + (it.checked ? "✓" : "") + '</span>' +
          '<span class="sg-item__body"><b>' + esc(it.name) + badge + '</b><small>' + esc(sub) + '</small></span>' +
          '<span class="sg-item__vals"><b>' + esc(it.text) + '</b></span>' +
        '</button></li>';
    }).join("");
  }
  function seasoningStepsMarkup(calc) {
    return (calc.steps || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("");
  }
  function seasoningTipsMarkup(calc) {
    var all = [];
    if (calc.tip) all.push(calc.tip);
    if (calc.tasteTip) all.push(calc.tasteTip);
    (calc.generalTips || []).forEach(function (t) { all.push(t); });
    return all.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("");
  }
  function renderSeasoning() {
    if (!modeDataReady("seasoning")) return;
    if (typeof window.SEASONING_DATA === "undefined") return;
    if (!$("seasoning-pane")) return null;
    var calc = seasoningNow();
    if (calc.isEmpty) return null;
    if ($("sg-presets")) html($("sg-presets"), seasoningPresetsMarkup(calc));
    if ($("sg-dishes")) html($("sg-dishes"), seasoningDishesMarkup(calc));
    if ($("sg-tastes")) html($("sg-tastes"), seasoningTastesMarkup(calc));
    if ($("sg-units")) html($("sg-units"), seasoningUnitsMarkup(calc));
    var pEl = $("sg-people");
    if (pEl && document.activeElement !== pEl && String(pEl.value) !== String(state.sg.people)) pEl.value = String(state.sg.people);
    txt($("sg-people-note"), calc.scaleNote + " · " + calc.people + "인분");
    txt($("sg-dish-note"), calc.dishEmoji + " " + calc.dishName + " · " + calc.dishKind + " · 약 " + calc.dishTime + "분 · " + calc.dishLevel);
    txt($("sg-count"), calc.dishName + " " + calc.people + "인분 · " + calc.tasteLabel);
    txt($("sg-hint"), calc.presetId
      ? "빠른 선택 ‘" + (Core.seasoningPresetById(calc.presetId) || {}).short + "’ 조건이에요. 요리·인원·간·단위를 바꿔 볼 수 있어요."
      : "큰술은 밥숟가락 기준 15ml예요. 요리를 바꾸면 그 요리의 기본 비율(" + calc.basePeople + "인분)로 계산해요.");
    if ($("sg-summary")) html($("sg-summary"), seasoningSummaryMarkup(calc));
    if ($("sg-ratio")) html($("sg-ratio"), seasoningRatioMarkup(calc));
    if ($("sg-sauce")) html($("sg-sauce"), seasoningItemsMarkup(calc.sauceItems, calc));
    if ($("sg-main")) html($("sg-main"), seasoningItemsMarkup(calc.mainItems, calc));
    txt($("sg-sauce-note"), "양념 " + calc.sauceCount + "가지 · " + calc.people + "인분 기준 · 누르면 체크");
    txt($("sg-main-note"), "재료 " + calc.mainCount + "가지 · 누르면 체크 (" + calc.checkedCount + "/" + calc.totalCount + ")");
    if ($("sg-steps")) html($("sg-steps"), seasoningStepsMarkup(calc));
    if ($("sg-tips")) html($("sg-tips"), seasoningTipsMarkup(calc));
    var drawBtn = $("sg-draw");
    if (drawBtn) drawBtn.textContent = "🎲 다른 요리 뽑기 (" + Core.seasoningDishes().length + "종)";
    state.sgText = Core.seasoningText(calc, MODE_PAGE_URL.seasoning);
    var prev = $("sg-preview");
    if (prev) { html(prev, state.sgText ? esc(state.sgText) : ""); show(prev, !!state.sgText); }
    syncCoupangReco();
    return calc;
  }
  function seasoningSetPreset(id) {
    var p = Core.seasoningPresetById(id);
    if (!p) return false;
    state.sg = Core.seasoningNormalize({ dish: p.dish, people: p.people, taste: p.taste, unit: state.sg.unit, check: state.sg.check });
    seasoningSave(); renderSeasoning(); syncCoupangReco();
    var c = seasoningNow();
    toast("‘" + (p.short || p.label) + "’ 조건으로 바꿨어요 — " + c.ratioNowText);
    return true;
  }
  function seasoningSetDish(id) {
    if (!Core.seasoningDishById(id)) return false;
    if (state.sg.dish === id) return false;
    state.sg = Core.seasoningNormalize({ dish: id, people: state.sg.people, taste: state.sg.taste, unit: state.sg.unit, check: state.sg.check });
    seasoningSave(); renderSeasoning(); syncCoupangReco(); return true;
  }
  function seasoningSetTaste(id) {
    if (!Core.seasoningTasteById(id)) return false;
    if (state.sg.taste === id) return false;
    state.sg = Core.seasoningNormalize({ dish: state.sg.dish, people: state.sg.people, taste: id, unit: state.sg.unit, check: state.sg.check });
    seasoningSave(); renderSeasoning(); syncCoupangReco(); return true;
  }
  function seasoningSetUnit(id) {
    if (id !== "spoon" && id !== "metric") return false;
    if (state.sg.unit === id) return false;
    state.sg = Core.seasoningNormalize({ dish: state.sg.dish, people: state.sg.people, taste: state.sg.taste, unit: id, check: state.sg.check });
    seasoningSave(); renderSeasoning(); return true;
  }
  function seasoningSetPeople(raw) {
    var n = Math.round(Number(String(raw == null ? "" : raw).replace(/[^0-9.-]/g, "")));
    if (!isFinite(n) || n < 1) n = 1;
    if (n > 10) n = 10;
    if (n === state.sg.people) return false;
    state.sg = Core.seasoningNormalize({ dish: state.sg.dish, people: n, taste: state.sg.taste, unit: state.sg.unit, check: state.sg.check });
    seasoningSave(); renderSeasoning(); syncCoupangReco(); return true;
  }
  function seasoningStepPeople(d) { return seasoningSetPeople(state.sg.people + d); }
  function seasoningToggleCheck(ckey) {
    if (!ckey) return false;
    var calc = seasoningNow();
    var exists = false;
    for (var i = 0; i < (calc.items || []).length; i++) if (calc.items[i].ckey === ckey) { exists = true; break; }
    if (!exists) return false;
    var check = {};
    Object.keys(state.sg.check || {}).forEach(function (k) { if (state.sg.check[k]) check[k] = true; });
    if (check[ckey]) delete check[ckey]; else check[ckey] = true;
    state.sg = Core.seasoningNormalize({ dish: state.sg.dish, people: state.sg.people, taste: state.sg.taste, unit: state.sg.unit, check: check });
    seasoningSave(); renderSeasoning(); return true;
  }
  function seasoningDraw() {
    var dishes = Core.seasoningDishes();
    if (!dishes.length) return false;
    var pool = dishes.filter(function (d) { return d.id !== state.sg.dish; });
    var pick = pool[Math.floor(Math.random() * pool.length)] || dishes[0];
    state.sg = Core.seasoningNormalize({ dish: pick.id, people: state.sg.people, taste: state.sg.taste, unit: state.sg.unit, check: state.sg.check });
    seasoningSave(); renderSeasoning(); syncCoupangReco();
    toast("‘" + pick.name + "’ " + state.sg.people + "인분으로 바꿨어요");
    return true;
  }
  function seasoningReset() {
    state.sg = Core.seasoningNormalize(null); seasoningSave(); renderSeasoning(); syncCoupangReco(); return true;
  }
  function seasoningCopy() {
    var text = state.sgText || Core.seasoningText(seasoningNow(), MODE_PAGE_URL.seasoning);
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 에어프라이어 온도·시간 변환기 (airfryer 모드) ----------
     AIRFRYER_DATA의 생·냉동 음식 24종 × 인원 1~4명 × 두께 3단계로
     에어프라이어 권장 온도·시간·예열·뒤집기·첫 확인 시점을 계산하고,
     오븐·컨벡션·전자레인지·프라이팬 레시피는 변환 공식으로 환산합니다.
     입력은 menuPicker.airfryer.v1 에 저장. */
  function afLoad() {
    var raw = lsGet(LS_AIRFRYER);
    if (raw != null) {
      try { state.af = Core.airfryerNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.af = Core.airfryerNormalize(null);
  }
  function afSave() { lsSet(LS_AIRFRYER, JSON.stringify(state.af)); }
  function afNow() { return Core.airfryerCalc(state.af); }
  function afCustomNow() { return Core.airfryerCustomCalc(state.af); }
  function afPresetsMarkup(calc) {
    return (calc.presets || []).map(function (p) {
      return '<button type="button" class="af-preset' + (p.active ? " is-active" : "") + '" data-act="af-preset" data-id="' + esc(p.id) + '" aria-pressed="' + (p.active ? "true" : "false") + '" title="' + esc(p.label + " 조건으로 바로 바꾸기") + '">' + esc(p.short || p.label) + '</button>';
    }).join("");
  }
  function afGroupsMarkup() {
    return Core.airfryerGroups().map(function (g) {
      var on = state.af.group === g.id;
      return '<button type="button" class="af-chip' + (on ? " is-active" : "") + '" data-act="af-group" data-value="' + esc(g.id) + '" aria-pressed="' + (on ? "true" : "false") + '"><span aria-hidden="true">' + esc(g.emoji) + '</span> ' + esc(g.label) + '</button>';
    }).join("");
  }
  function afFoodsMarkup(calc) {
    var group = state.af.group || "all";
    return Core.airfryerFoods().filter(function (f) { return group === "all" || f.group === group; }).map(function (f) {
      var on = calc.foodId === f.id;
      return '<button type="button" class="af-chip' + (on ? " is-active" : "") + '" data-act="af-food" data-value="' + esc(f.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(f.servingText) + '"><span aria-hidden="true">' + esc(f.emoji) + '</span> ' + esc(f.name) + '</button>';
    }).join("");
  }
  function afThicknessesMarkup(calc) {
    return Core.airfryerThicknesses().map(function (t) {
      var on = calc.thicknessId === t.id;
      return '<button type="button" class="af-chip' + (on ? " is-active" : "") + '" data-act="af-thickness" data-value="' + esc(t.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(t.desc) + '">' + esc(t.label) + '</button>';
    }).join("");
  }
  function afDevicesMarkup() {
    return Core.airfryerDevices().map(function (d) {
      var on = state.af.device === d.id;
      return '<button type="button" class="af-chip' + (on ? " is-active" : "") + '" data-act="af-device" data-value="' + esc(d.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(d.rule) + '"><span aria-hidden="true">' + esc(d.emoji) + '</span> ' + esc(d.label) + '</button>';
    }).join("");
  }
  function afSummaryMarkup(calc) {
    return '<div class="af-verdict">' +
      '<p class="af-verdict__kicker">' + esc(calc.groupEmoji + " " + calc.groupLabel + " · " + calc.servingText) + '</p>' +
      '<p class="af-verdict__main">' + esc(calc.foodEmoji + " " + calc.foodName) + ' <b>' + calc.servings + '인분</b></p>' +
      '<p class="af-temp">' + calc.afTemp + '°C <span aria-hidden="true">·</span> ' + calc.afMin + '분</p>' +
      '<p class="af-verdict__sub"><span class="nowrap">기준 ' + esc(calc.baseLabel) + '</span> → <span class="nowrap">' + esc(calc.baseRule) + '</span></p>' +
      '<p class="af-verdict__sub"><span class="nowrap">보정: ' + esc(calc.adjustNote) + '</span></p>' +
      '</div>';
  }
  function afFactsMarkup(calc) {
    var turnLabel = calc.turn === "없음" ? "뒤집기" : calc.turn;
    var turnText = calc.turn === "없음" ? "뒤집기 없이 그대로" : calc.turnMin + "분 시점";
    return '<li><span class="af-fact__k">🔥 예열</span><b>' + calc.afTemp + '°C ' + calc.preheatMin + '분</b></li>' +
      '<li><span class="af-fact__k">🔄 ' + esc(turnLabel) + '</span><b>' + esc(turnText) + '</b></li>' +
      '<li><span class="af-fact__k">👀 첫 확인</span><b>' + calc.checkMin + '분 시점</b></li>' +
      '<li><span class="af-fact__k">⚖️ 보정</span><b>' + esc(calc.adjustNote) + '</b></li>';
  }
  function afStepsMarkup(calc) {
    return (calc.adjustSteps || []).map(function (s) {
      return '<li>' + esc(s.label) + ' — <b>' + s.min + '분</b></li>';
    }).join("");
  }
  function afTipsMarkup(calc) {
    var all = [];
    if (calc.tip) all.push(calc.tip);
    if (calc.batchNote) all.push(calc.batchNote);
    (calc.generalTips || []).forEach(function (t) { all.push(t); });
    return all.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("");
  }
  function afCustomMarkup(c) {
    return '<p class="af-conv-out__head">' + esc(c.deviceEmoji + " " + c.srcLabel + " → 에어프라이어") + '</p>' +
      '<p class="af-conv-out__main">' + c.afTemp + '°C <span aria-hidden="true">·</span> ' + c.afMin + '분</p>' +
      '<p class="af-conv-out__sub">' + esc(c.ruleShort) + ' · 예열 ' + c.preheatMin + '분 · 뒤집기 ' + c.turnMin + '분 시점 · 첫 확인 ' + c.checkMin + '분 시점</p>' +
      '<p class="af-conv-out__desc">' + esc(c.deviceDesc) + '</p>';
  }
  function renderAirfryer() {
    if (!modeDataReady("airfryer")) return;
    if (typeof window.AIRFRYER_DATA === "undefined") return;
    if (!$("airfryer-pane")) return null;
    var calc = afNow();
    if (calc.isEmpty) return null;
    var custom = afCustomNow();
    if ($("af-presets")) html($("af-presets"), afPresetsMarkup(calc));
    if ($("af-groups")) html($("af-groups"), afGroupsMarkup());
    if ($("af-foods")) html($("af-foods"), afFoodsMarkup(calc));
    if ($("af-thicknesses")) html($("af-thicknesses"), afThicknessesMarkup(calc));
    if ($("af-devices")) html($("af-devices"), afDevicesMarkup());
    var sEl = $("af-servings");
    if (sEl && document.activeElement !== sEl && String(sEl.value) !== String(state.af.servings)) sEl.value = String(state.af.servings);
    var tEl = $("af-temp");
    if (tEl && document.activeElement !== tEl && String(tEl.value) !== String(state.af.temp)) tEl.value = String(state.af.temp);
    var mEl = $("af-time");
    if (mEl && document.activeElement !== mEl && String(mEl.value) !== String(state.af.time)) mEl.value = String(state.af.time);
    show($("af-thickness-row"), !!calc.thickSupported);
    show($("af-temp-field"), !!custom.hasTemp);
    txt($("af-food-note"), calc.foodEmoji + " " + calc.foodName + " · " + calc.servingText);
    txt($("af-serving-note"), calc.servings + "인분 · " + calc.adjustNote);
    txt($("af-count"), calc.foodName + " " + calc.servings + "인분 · " + calc.afTemp + "°C " + calc.afMin + "분");
    txt($("af-hint"), calc.presetId
      ? "빠른 선택 ‘" + (Core.airfryerPresetById(calc.presetId) || {}).short + "’ 조건이에요. 인분·두께를 바꿔 볼 수 있어요."
      : "기준 " + calc.baseLabel + "을 공식(" + calc.baseRule + ")대로 환산한 참고값이에요.");
    if ($("af-summary")) html($("af-summary"), afSummaryMarkup(calc));
    if ($("af-facts")) html($("af-facts"), afFactsMarkup(calc));
    if ($("af-steps")) html($("af-steps"), afStepsMarkup(calc));
    if ($("af-tips")) html($("af-tips"), afTipsMarkup(calc));
    if ($("af-conv-out")) html($("af-conv-out"), afCustomMarkup(custom));
    var drawBtn = $("af-draw");
    if (drawBtn) drawBtn.textContent = "🎲 다른 음식 뽑기 (" + Core.airfryerFoods().length + "종)";
    state.afText = Core.airfryerText(calc, MODE_PAGE_URL.airfryer, custom);
    var prev = $("af-preview");
    if (prev) { html(prev, state.afText ? esc(state.afText) : ""); show(prev, !!state.afText); }
    syncCoupangReco();
    return calc;
  }
  function afSetPreset(id) {
    var p = Core.airfryerPresetById(id);
    if (!p) return false;
    var f = Core.airfryerFoodById(p.food);
    state.af = Core.airfryerNormalize({ food: p.food, group: f ? f.group : "all", servings: p.servings, thickness: p.thickness, device: state.af.device, temp: state.af.temp, time: state.af.time });
    afSave(); renderAirfryer(); syncCoupangReco();
    var c = afNow();
    toast("‘" + (p.short || p.label) + "’ 조건으로 바꿨어요 — " + c.afTemp + "°C " + c.afMin + "분");
    return true;
  }
  function afSetGroup(id) {
    if (!Core.airfryerGroupById(id)) return false;
    var patchFood = state.af.food;
    var food = Core.airfryerFoodById(state.af.food);
    if (id !== "all" && (!food || food.group !== id)) {
      var first = null;
      Core.airfryerFoods().forEach(function (f) { if (!first && f.group === id) first = f; });
      if (first) patchFood = first.id;
    }
    state.af = Core.airfryerNormalize({ food: patchFood, group: id, servings: state.af.servings, thickness: state.af.thickness, device: state.af.device, temp: state.af.temp, time: state.af.time });
    afSave(); renderAirfryer(); syncCoupangReco(); return true;
  }
  function afSetFood(id) {
    if (!Core.airfryerFoodById(id)) return false;
    if (state.af.food === id) return false;
    state.af = Core.airfryerNormalize({ food: id, group: state.af.group, servings: state.af.servings, thickness: state.af.thickness, device: state.af.device, temp: state.af.temp, time: state.af.time });
    afSave(); renderAirfryer(); syncCoupangReco(); return true;
  }
  function afSetThickness(id) {
    if (!Core.airfryerThicknessById(id)) return false;
    if (state.af.thickness === id) return false;
    state.af = Core.airfryerNormalize({ food: state.af.food, group: state.af.group, servings: state.af.servings, thickness: id, device: state.af.device, temp: state.af.temp, time: state.af.time });
    afSave(); renderAirfryer(); syncCoupangReco(); return true;
  }
  function afSetServings(raw) {
    var n = Math.round(Number(String(raw == null ? "" : raw).replace(/[^0-9.-]/g, "")));
    if (!isFinite(n) || n < 1) n = 1;
    if (n > 4) n = 4;
    if (n === state.af.servings) return false;
    state.af = Core.airfryerNormalize({ food: state.af.food, group: state.af.group, servings: n, thickness: state.af.thickness, device: state.af.device, temp: state.af.temp, time: state.af.time });
    afSave(); renderAirfryer(); syncCoupangReco(); return true;
  }
  function afStepServings(d) { return afSetServings(state.af.servings + d); }
  function afSetDevice(id) {
    if (!Core.airfryerDeviceById(id)) return false;
    if (state.af.device === id) return false;
    state.af = Core.airfryerNormalize({ food: state.af.food, group: state.af.group, servings: state.af.servings, thickness: state.af.thickness, device: id, temp: state.af.temp, time: state.af.time });
    afSave(); renderAirfryer(); return true;
  }
  function afSetTemp(raw) {
    var n = Math.round(Number(String(raw == null ? "" : raw).replace(/[^0-9.-]/g, "")));
    if (!isFinite(n) || n < 80) n = 80;
    if (n > 280) n = 280;
    if (n === state.af.temp) return false;
    state.af = Core.airfryerNormalize({ food: state.af.food, group: state.af.group, servings: state.af.servings, thickness: state.af.thickness, device: state.af.device, temp: n, time: state.af.time });
    afSave(); renderAirfryer(); return true;
  }
  function afSetTime(raw) {
    var n = Math.round(Number(String(raw == null ? "" : raw).replace(/[^0-9.-]/g, "")));
    if (!isFinite(n) || n < 1) n = 1;
    if (n > 180) n = 180;
    if (n === state.af.time) return false;
    state.af = Core.airfryerNormalize({ food: state.af.food, group: state.af.group, servings: state.af.servings, thickness: state.af.thickness, device: state.af.device, temp: state.af.temp, time: n });
    afSave(); renderAirfryer(); return true;
  }
  function afDraw() {
    var foods = Core.airfryerFoods();
    if (!foods.length) return false;
    var pool = foods.filter(function (f) { return f.id !== state.af.food; });
    var pick = pool[Math.floor(Math.random() * pool.length)] || foods[0];
    state.af = Core.airfryerNormalize({ food: pick.id, group: pick.group, servings: state.af.servings, thickness: state.af.thickness, device: state.af.device, temp: state.af.temp, time: state.af.time });
    afSave(); renderAirfryer(); syncCoupangReco();
    toast("‘" + pick.name + "’ " + state.af.servings + "인분으로 바꿨어요");
    return true;
  }
  function afReset() {
    state.af = Core.airfryerNormalize(null); afSave(); renderAirfryer(); syncCoupangReco(); return true;
  }
  function afCopy() {
    var text = state.afText || Core.airfryerText(afNow(), MODE_PAGE_URL.airfryer, afCustomNow());
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 마트 100g당·1개당 가성비 단가 비교기 (unitprice 모드) ----------
     UNITPRICE_DATA의 단위 3종(g·ml·개)으로 상품 최대 4개의 실결제액·총량·실단가·
     최저가·절약액·최저가 대비 차이를 계산합니다.
     상품마다 가격·용량·묶음 수량·쿠폰 할인을 넣고, 입력은 menuPicker.unitprice.v1 에 저장. */
  var UP_SLOT_LABELS = ["A", "B", "C", "D"];
  function upLoad() {
    var raw = lsGet(LS_UNITPRICE);
    if (raw != null) {
      try { state.up = Core.unitpriceNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.up = Core.unitpriceNormalize(null);
  }
  function upSave() { lsSet(LS_UNITPRICE, JSON.stringify(state.up)); }
  function upNow() { return Core.unitpriceCalc(state.up); }
  function upUnit() {
    return Core.unitpriceUnitById(state.up.unit) || { id: "g", label: "무게", emoji: "⚖️", amountUnit: "g", perName: "100g", desc: "" };
  }
  function upPresetsMarkup(calc) {
    return Core.unitpricePresets().map(function (p) {
      var on = calc.preset === p.id;
      return '<button type="button" class="up-preset' + (on ? " is-active" : "") + '" data-act="up-preset" data-id="' + esc(p.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(p.label + " 예시로 채우기") + '">' + esc(p.label) + '</button>';
    }).join("");
  }
  function upUnitsMarkup() {
    return Core.unitpriceUnits().map(function (u) {
      var on = state.up.unit === u.id;
      return '<button type="button" class="up-chip' + (on ? " is-active" : "") + '" data-act="up-unit" data-value="' + esc(u.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(u.desc) + '"><span aria-hidden="true">' + esc(u.emoji) + '</span> ' + esc(u.label) + " (" + esc(u.perName) + '당)</button>';
    }).join("");
  }
  function upEditorMarkup() {
    var unit = upUnit();
    var au = unit.amountUnit || "g";
    var slots = state.up.slots.map(function (slot, i) {
      var L = UP_SLOT_LABELS[i];
      var name = slot.name || "";
      return '<div class="up-slot" data-slot="' + i + '">' +
        '<div class="up-slot__head"><span class="up-slot__badge">상품 ' + L + '</span>' +
          '<input class="up-slot__name" id="up-name-' + i + '" type="text" maxlength="24" value="' + esc(name) + '" placeholder="상품 이름 (선택)" data-act="up-name" data-slot="' + i + '" aria-label="상품 ' + L + ' 이름" enterkeyhint="done"></div>' +
        '<div class="up-slot__fields">' +
          '<label class="up-field"><span>가격</span><span class="up-field__box"><input id="up-price-' + i + '" type="number" inputmode="numeric" min="0" step="100" value="' + slot.price + '" data-act="up-price" data-slot="' + i + '" aria-label="상품 ' + L + ' 가격(원)" enterkeyhint="done"><span>원</span></span></label>' +
          '<label class="up-field"><span>용량</span><span class="up-field__box"><input id="up-amount-' + i + '" type="number" inputmode="numeric" min="0" step="1" value="' + slot.amount + '" data-act="up-amount" data-slot="' + i + '" aria-label="상품 ' + L + ' 용량(' + esc(au) + ')" enterkeyhint="done"><span>' + esc(au) + '</span></span></label>' +
          '<label class="up-field"><span>묶음 수량</span><span class="up-field__box"><input id="up-bundle-' + i + '" type="number" inputmode="numeric" min="1" step="1" value="' + slot.bundle + '" data-act="up-bundle" data-slot="' + i + '" aria-label="상품 ' + L + ' 묶음 수량" enterkeyhint="done"><span>개</span></span></label>' +
          '<label class="up-field"><span>쿠폰·할인</span><span class="up-field__box"><input id="up-discount-' + i + '" type="number" inputmode="numeric" min="0" step="100" value="' + slot.discount + '" data-act="up-discount" data-slot="' + i + '" aria-label="상품 ' + L + ' 쿠폰 할인(원)" enterkeyhint="done"><span>원</span></span></label>' +
        '</div></div>';
    }).join("");
    return '<h4 class="up-editor__title">상품 정보 넣기 <small>가격·용량·묶음 수량·쿠폰을 바꾸면 바로 다시 계산해요 · 빈 칸은 계산에서 빠져요</small></h4>' +
      '<div class="up-editor__grid">' + slots + '</div>';
  }
  function upSummaryMarkup(calc) {
    if (!calc.best) {
      return '<div class="up-verdict up-verdict--empty"><p class="up-verdict__kicker">비교할 상품이 없어요</p>' +
        '<p class="up-verdict__msg">아래 ‘상품 정보 넣기’에서 가격과 용량을 넣어 주세요.</p></div>';
    }
    var b = calc.best;
    var msg = [];
    if (calc.second) msg.push("2위(상품 " + calc.second.label + ")보다 " + calc.perName + "당 " + Core.comma(Math.round(calc.gapWon)) + "원(" + calc.gapPct + "%) 저렴");
    if (calc.worst && calc.worst !== b) msg.push("최고가 대비 " + calc.refLabel + " 기준 " + Core.comma(calc.saveRef) + "원 차이");
    return '<div class="up-verdict">' +
      '<p class="up-verdict__kicker">' + esc(calc.perName + " 최저가 · " + calc.presetLabel) + '</p>' +
      '<p class="up-verdict__main"><span class="up-verdict__badge">상품 ' + esc(b.label) + '</span>' + esc(b.name) + '</p>' +
      '<p class="up-price">' + Core.comma(Math.round(b.unitPrice)) + '원 <span>/ ' + esc(calc.perName) + '</span></p>' +
      '<p class="up-verdict__sub"><span class="nowrap">실결제 ' + Core.comma(b.pay) + '원</span> · <span class="nowrap">총 ' + Core.comma(b.totalAmount) + esc(calc.amountUnit) + '</span>' + (b.discountApplied > 0 ? ' · <span class="nowrap">쿠폰 ' + Core.comma(b.discountApplied) + '원 반영</span>' : '') + '</p>' +
      '<p class="up-verdict__msg">' + esc(msg.join(" · ")) + '</p>' +
    '</div>';
  }
  function upCardMarkup(row, calc) {
    var valid = row.valid;
    var hero = valid ? '<p class="up-card__hero"><span>' + esc(calc.perName) + '당</span> <b>' + Core.comma(Math.round(row.unitPrice)) + '원</b></p>' : "";
    var metrics = valid
      ? '<p class="up-card__metrics"><span>실결제 <b>' + Core.comma(row.pay) + '원</b>' + (row.discountApplied > 0 ? " (정가 " + Core.comma(row.price) + "원 · 쿠폰 " + Core.comma(row.discountApplied) + "원 −" + row.discountPct + "%)" : "") + '</span>' +
        '<span>총 <b>' + Core.comma(row.totalAmount) + esc(calc.amountUnit) + '</b> (' + Core.comma(row.amount) + esc(calc.amountUnit) + ' × ' + row.bundle + ')</span></p>'
      : '<p class="up-card__metrics"><span>가격과 용량을 넣으면 계산돼요</span></p>';
    var note = "";
    if (valid) {
      note = row.rank === 1
        ? '<p class="up-card__note">최저가 · 1위</p>'
        : '<p class="up-card__note">최저가 대비 +' + Core.comma(Math.round(row.diffWon)) + '원 (+' + row.diffPct + '%)' + (calc.worst && row.index === calc.worst.index ? ' · 가장 비쌈' : '') + '</p>';
    }
    return '<article class="up-card' + (row.rank === 1 ? " up-card--best" : "") + (valid ? "" : " up-card--off") + '" data-slot="' + row.index + '">' +
      '<div class="up-card__head"><span class="up-card__badge">상품 ' + esc(row.label) + '</span>' +
        '<span class="up-card__rank">' + (valid ? row.rank + "위" : "입력 필요") + '</span></div>' +
      '<p class="up-card__name">' + esc(row.name) + '</p>' +
      hero + metrics + note +
    '</article>';
  }
  function upSaveMarkup(calc) {
    if (calc.validCount < 2) {
      return '<p class="up-save__empty">상품을 2개 이상 넣으면 최저가와 절약액을 비교해 드려요.</p>';
    }
    var b = calc.best, w = calc.worst;
    return '<h4 class="up-subtitle" id="up-save-title">절약 효과 <small>상품 ' + esc(b.label) + ' vs 상품 ' + esc(w.label) + '</small></h4>' +
      '<div class="up-save__grid">' +
        '<div class="up-save__cell"><span class="up-save__k">' + esc(calc.perName) + '당 차이</span><b>+' + Core.comma(Math.round(calc.spreadWon)) + '원</b><span class="up-save__sub">+' + calc.spreadPct + '% · 최고가는 최저가의 ' + calc.worstRatio + '배</span></div>' +
        '<div class="up-save__cell"><span class="up-save__k">' + esc(calc.refLabel) + ' 살 때</span><b>' + Core.comma(calc.saveRef) + '원 절약</b><span class="up-save__sub">최저가 상품으로 살 경우</span></div>' +
        '<div class="up-save__cell"><span class="up-save__k">쿠폰 할인 합계</span><b>' + Core.comma(calc.totalDiscount) + '원</b><span class="up-save__sub">정가 ' + Core.comma(calc.totalPrice) + '원 → 실결제 ' + Core.comma(calc.totalPay) + '원' + (calc.totalDiscount > 0 ? ' (' + calc.totalDiscountPct + '%↓)' : '') + '</span></div>' +
      '</div>';
  }
  function renderUnitprice() {
    if (!modeDataReady("unitprice")) return;
    if (typeof window.UNITPRICE_DATA === "undefined") return;
    if (!$("unitprice-pane")) return null;
    var calc = upNow();
    /* 칩은 한 번 만들고 활성 상태만 바꿔요 — 입력 칸을 고치다 바로 칩을 눌러도(blur→change 재렌더) 클릭이 끊기지 않게 */
    var pbox = $("up-presets");
    if (pbox) {
      var pList = Core.unitpricePresets();
      if (!pbox.querySelectorAll || pbox.querySelectorAll('[data-act="up-preset"]').length !== pList.length) html(pbox, upPresetsMarkup(calc));
      var pbtns = pbox.querySelectorAll ? pbox.querySelectorAll('[data-act="up-preset"]') : [];
      for (var pi = 0; pi < pbtns.length; pi++) {
        var pon = pbtns[pi].getAttribute("data-id") === calc.preset;
        pbtns[pi].classList.toggle("is-active", pon);
        pbtns[pi].setAttribute("aria-pressed", pon ? "true" : "false");
      }
    }
    var ubox = $("up-units");
    if (ubox) {
      var uList = Core.unitpriceUnits();
      if (!ubox.querySelectorAll || ubox.querySelectorAll('[data-act="up-unit"]').length !== uList.length) html(ubox, upUnitsMarkup());
      var ubtns = ubox.querySelectorAll ? ubox.querySelectorAll('[data-act="up-unit"]') : [];
      for (var ui = 0; ui < ubtns.length; ui++) {
        var uon = ubtns[ui].getAttribute("data-value") === state.up.unit;
        ubtns[ui].classList.toggle("is-active", uon);
        ubtns[ui].setAttribute("aria-pressed", uon ? "true" : "false");
      }
    }
    var ed = $("up-editor");
    if (ed) {
      var a = document.activeElement;
      var inEditor = !!(a && ed.contains && ed.contains(a) && a.getAttribute && String(a.getAttribute("data-act") || "").indexOf("up-") === 0);
      var sig = JSON.stringify([state.up.unit, state.up.slots]);
      if (!inEditor && ed.getAttribute("data-sig") !== sig) { html(ed, upEditorMarkup()); ed.setAttribute("data-sig", sig); }
    }
    txt($("up-count"), "상품 4개 중 " + calc.validCount + "개 비교 · " + calc.perName + " 기준 · " + calc.presetLabel);
    txt($("up-hint"), calc.best
      ? ("1위 상품 " + calc.best.label + " " + calc.best.name + " · " + calc.perName + "당 " + Core.comma(Math.round(calc.best.unitPrice)) + "원" + (calc.spreadWon > 0 ? " · " + calc.refLabel + " 기준 " + Core.comma(calc.saveRef) + "원 절약" : ""))
      : "가격과 용량을 넣으면 실단가를 계산해요");
    if ($("up-summary")) html($("up-summary"), upSummaryMarkup(calc));
    if ($("up-list")) {
      var ordered = calc.ranked.concat(calc.rows.filter(function (r) { return !r.valid; }));
      html($("up-list"), ordered.map(function (r) { return upCardMarkup(r, calc); }).join(""));
    }
    if ($("up-save")) html($("up-save"), upSaveMarkup(calc));
    state.upText = Core.unitpriceText(calc, MODE_PAGE_URL.unitprice);
    var prev = $("up-preview");
    if (prev) { html(prev, state.upText ? esc(state.upText) : ""); show(prev, !!state.upText); }
    syncCoupangReco();
    return calc;
  }
  function upSetPreset(id) {
    var p = Core.unitpricePresetById(id);
    if (!p) return false;
    state.up = Core.unitpriceApplyPreset(id) || Core.unitpriceNormalize({ unit: p.unit, slots: p.slots });
    upSave(); renderUnitprice(); syncCoupangReco();
    var c = upNow();
    toast("‘" + p.label + "’ 예시로 채웠어요" + (c.best ? " — " + c.perName + "당 " + Core.comma(Math.round(c.best.unitPrice)) + "원" : ""));
    return true;
  }
  function upSetUnit(id) {
    if (!Core.unitpriceUnitById(id)) return false;
    if (state.up.unit === id) return false;
    state.up = Core.unitpriceNormalize({ unit: id, slots: state.up.slots });
    upSave(); renderUnitprice(); syncCoupangReco(); return true;
  }
  function upEditSlot(idx, key, raw) {
    idx = parseInt(idx, 10);
    if (!(idx >= 0 && idx < 4) || !state.up.slots[idx]) return false;
    var slots = state.up.slots.map(function (s, i) {
      return i === idx ? { name: s.name, price: s.price, amount: s.amount, bundle: s.bundle, discount: s.discount } : s;
    });
    if (key === "name") slots[idx].name = raw;
    else {
      var n = Math.round(Number(String(raw == null ? "" : raw).replace(/[^0-9.-]/g, "")));
      slots[idx][key] = isFinite(n) ? n : (key === "bundle" ? 1 : 0);
    }
    state.up = Core.unitpriceNormalize({ unit: state.up.unit, slots: slots });
    upSave(); renderUnitprice(); return true;
  }
  function upSyncField(el) {
    if (!el || !el.getAttribute) return;
    var act = el.getAttribute("data-act");
    if (!act || act.indexOf("up-") !== 0 || act === "up-name") return;
    var slot = parseInt(el.getAttribute("data-slot"), 10);
    var key = act.slice(3);
    if (!(slot >= 0 && slot < 4) || !state.up.slots[slot]) return;
    if (String(el.value) !== String(state.up.slots[slot][key])) el.value = String(state.up.slots[slot][key]);
  }
  function upReset() {
    state.up = Core.unitpriceNormalize(null); upSave(); renderUnitprice(); syncCoupangReco(); return true;
  }
  function upCopy() {
    var text = state.upText || Core.unitpriceText(upNow(), MODE_PAGE_URL.unitprice);
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 쌀·잡곡 밥물 비율 & 인분 계량기 (rice 모드) ----------
     RICE_DATA의 곡물 12종 × 인분 1~10 × 도구 4종 × 불림 여부로
     쌀(쌀컵 180ml·종이컵·g)·물(ml)·불림 시간·취사/뜸 시간·완성 밥 중량을 계산합니다.
     입력은 menuPicker.rice.v1 에 저장. */
  var rcGroupFilter = "all";
  function rcLoad() {
    var raw = lsGet(LS_RICE);
    if (raw != null) {
      try { state.rc = Core.riceNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.rc = Core.riceNormalize(null);
  }
  function rcSave() { lsSet(LS_RICE, JSON.stringify(state.rc)); }
  function rcNow() { return Core.riceCalc(state.rc); }
  function rcPresetsMarkup(calc) {
    return (calc.presets || []).map(function (p) {
      return '<button type="button" class="rc-preset' + (p.active ? " is-active" : "") + '" data-act="rc-preset" data-id="' + esc(p.id) + '" aria-pressed="' + (p.active ? "true" : "false") + '" title="' + esc(p.label + " 조건으로 바로 바꾸기") + '">' + esc(p.short || p.label) + '</button>';
    }).join("");
  }
  function rcGroupsMarkup() {
    var all = '<button type="button" class="rc-chip' + (rcGroupFilter === "all" ? " is-active" : "") + '" data-act="rc-group" data-value="all" aria-pressed="' + (rcGroupFilter === "all" ? "true" : "false") + '">전체</button>';
    return all + Core.riceGroups().map(function (g) {
      var on = rcGroupFilter === g.id;
      return '<button type="button" class="rc-chip' + (on ? " is-active" : "") + '" data-act="rc-group" data-value="' + esc(g.id) + '" aria-pressed="' + (on ? "true" : "false") + '"><span aria-hidden="true">' + esc(g.emoji) + '</span> ' + esc(g.label) + '</button>';
    }).join("");
  }
  function rcGrainsMarkup(calc) {
    var list = Core.riceGrains().filter(function (g) {
      return rcGroupFilter === "all" || g.group === rcGroupFilter || g.id === calc.grainId;
    });
    return list.map(function (g) {
      var on = calc.grainId === g.id;
      return '<button type="button" class="rc-chip rc-chip--grain' + (on ? " is-active" : "") + '" data-act="rc-grain" data-value="' + esc(g.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(g.desc) + '"><span aria-hidden="true">' + esc(g.emoji) + '</span> ' + esc(g.name) + '</button>';
    }).join("");
  }
  function rcToolsMarkup(calc) {
    return Core.riceTools().map(function (t) {
      var on = calc.toolId === t.id;
      return '<button type="button" class="rc-chip' + (on ? " is-active" : "") + '" data-act="rc-tool" data-value="' + esc(t.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(t.desc) + '"><span aria-hidden="true">' + esc(t.emoji) + '</span> ' + esc(t.short || t.name) + '</button>';
    }).join("");
  }
  function rcSoaksMarkup(calc) {
    var g = Core.riceGrainById(calc.grainId) || {};
    var label = g.soakLabel || g.soakText || "불림";
    var off = !calc.soaked;
    return '<button type="button" class="rc-chip' + (off ? " is-active" : "") + '" data-act="rc-soak" data-value="0" aria-pressed="' + (off ? "true" : "false") + '">불림 안 함</button>' +
      '<button type="button" class="rc-chip' + (off ? "" : " is-active") + '" data-act="rc-soak" data-value="1" aria-pressed="' + (off ? "false" : "true") + '" title="불린 쌀은 물을 10% 줄여요"><span aria-hidden="true">💧</span> 불림 함 <small>' + esc(label) + '</small></button>';
  }
  function rcSummaryMarkup(calc) {
    var kicker = calc.grainEmoji + " " + calc.grainName + " · " + calc.toolName + " · " + (calc.soaked ? "불림" : "불림 안 함");
    var caution = calc.needSoakCaution
      ? '<p class="rc-caution">⚠ ' + esc(calc.grainName) + '는 불림 ' + esc(calc.grainSoakText) + (calc.soakNeed >= 2 ? '이 필수예요' : '을 권장해요') + ' — 불리지 않아 취사 ' + calc.hardBonus + '분이 더해졌어요.</p>'
      : "";
    return '<div class="rc-verdict">' +
      '<p class="rc-verdict__kicker">' + esc(kicker) + '</p>' +
      '<p class="rc-verdict__main">' + esc(calc.grainEmoji + " " + calc.grainName) + ' <b>' + calc.servings + '인분</b></p>' +
      '<p class="rc-water-big">물 ' + Core.comma(calc.waterMl) + 'ml <span>· 쌀 ' + calc.servings + '쌀컵(' + Core.comma(calc.riceMl) + 'ml)</span></p>' +
      '<p class="rc-verdict__sub"><span class="nowrap">쌀 ' + Core.comma(calc.riceG) + 'g</span> · <span class="nowrap">완성 밥 약 ' + Core.comma(calc.cookedG) + 'g</span> · <span class="nowrap">밥 ' + calc.bowls + '공기</span></p>' +
      '<p class="rc-verdict__sub"><span class="nowrap">취사 ' + calc.cookMin + '분 + 뜸 ' + calc.steamMin + '분</span> · <span class="nowrap">총 약 ' + calc.totalMin + '분</span> · <span class="nowrap">물 ' + esc(calc.effRatioText) + '배</span></p>' +
      caution +
      '</div>';
  }
  function rcFactsMarkup(calc) {
    var soakVal = calc.soaked ? (calc.grainSoakText + " 불림") : (calc.soakNeed >= 1 ? (calc.grainSoakText + (calc.soakNeed >= 2 ? " · 필수" : " · 권장")) : "불림 불필요");
    var soakSub = calc.soaked ? "불린 쌀은 물 −10% 반영" : "불리면 물 −10%로 줄여요";
    var cookSub = "총 약 " + calc.totalMin + "분" + (calc.batchNote ? " · 나눠 돌리기 " + calc.batches + "번" : " · " + calc.toolShort);
    return '<ul class="rc-fact-list">' +
      '<li class="rc-fact"><span class="rc-fact__k">🍚 쌀</span><b class="rc-fact__v">' + calc.servings + '쌀컵 · ' + Core.comma(calc.riceG) + 'g</b><span class="rc-fact__s">종이컵 ' + calc.servings + '컵(180ml 기준) · 1인분=1쌀컵</span></li>' +
      '<li class="rc-fact"><span class="rc-fact__k">💧 물</span><b class="rc-fact__v">' + Core.comma(calc.waterMl) + 'ml</b><span class="rc-fact__s">1컵당 ' + calc.waterPerCup + 'ml · ' + esc(calc.effRatioText) + '배 · ' + esc(calc.waterGuide) + '</span></li>' +
      '<li class="rc-fact"><span class="rc-fact__k">⏳ 불림</span><b class="rc-fact__v">' + esc(soakVal) + '</b><span class="rc-fact__s">' + esc(soakSub) + '</span></li>' +
      '<li class="rc-fact"><span class="rc-fact__k">🔥 취사·뜸</span><b class="rc-fact__v">' + calc.cookMin + '분 + 뜸 ' + calc.steamMin + '분</b><span class="rc-fact__s">' + esc(cookSub) + '</span></li>' +
      '</ul>';
  }
  function rcWaterMarkup(calc) {
    return '<div class="rc-guide__head">💧 물 계량 참고 <small>' + esc(calc.toolName + " · " + calc.waterGuide) + '</small></div>' +
      '<p class="rc-guide__ratio">쌀 ' + calc.servings + '컵(' + Core.comma(calc.riceMl) + 'ml) : 물 <b>' + Core.comma(calc.waterMl) + 'ml</b> = 1 : ' + esc(calc.effRatioText) + '</p>' +
      '<p class="rc-guide__note">' + esc(calc.waterHint) + '</p>' +
      (calc.batchNote ? '<p class="rc-guide__note">' + esc(calc.batchNote) + '</p>' : '') +
      (calc.soakSave > 0 ? '<p class="rc-guide__note">불린 쌀이라 취사 시간을 ' + calc.soakSave + '분 줄였어요.</p>' : '') +
      (calc.hardBonus > 0 ? '<p class="rc-guide__note">불리지 않아 취사 시간에 ' + calc.hardBonus + '분을 더했어요.</p>' : '');
  }
  function rcStepsMarkup(calc) {
    return '<h4 class="rc-subtitle">조리 순서 <small>' + calc.steps.length + '단계 · ' + esc(calc.toolName) + '</small></h4>' +
      '<ol class="rc-step-list">' + (calc.steps || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") + '</ol>';
  }
  function rcTipsMarkup(calc) {
    return '<h4 class="rc-subtitle">팁 <small>' + esc(calc.grainName) + '</small></h4>' +
      '<ul class="rc-tip-list">' + (calc.tips || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>';
  }
  function renderRice() {
    if (!modeDataReady("rice")) return;
    if (typeof window.RICE_DATA === "undefined") return;
    if (!$("rice-pane")) return null;
    var calc = rcNow();
    if (calc.isEmpty) return null;
    if ($("rc-presets")) html($("rc-presets"), rcPresetsMarkup(calc));
    if ($("rc-groups")) html($("rc-groups"), rcGroupsMarkup());
    if ($("rc-grains")) html($("rc-grains"), rcGrainsMarkup(calc));
    if ($("rc-tools")) html($("rc-tools"), rcToolsMarkup(calc));
    if ($("rc-soaks")) html($("rc-soaks"), rcSoaksMarkup(calc));
    var pEl = $("rc-servings");
    if (pEl && document.activeElement !== pEl && String(pEl.value) !== String(state.rc.servings)) pEl.value = String(state.rc.servings);
    txt($("rc-grain-note"), calc.grainEmoji + " " + calc.grainName + " · " + calc.grainDesc);
    txt($("rc-serv-note"), "1인분 = 쌀 1쌀컵(180ml·약 150g) · 지금 " + calc.servings + "인분 = " + calc.servings + "쌀컵(" + Core.comma(calc.riceMl) + "ml) · " + Core.comma(calc.riceG) + "g");
    txt($("rc-count"), calc.grainName + " " + calc.servings + "인분 · " + calc.toolName + " · " + (calc.soaked ? "불림" : "불림 안 함"));
    txt($("rc-hint"), calc.presetId
      ? "빠른 선택 ‘" + calc.presetLabel + "’ 조건이에요. 곡물·인분·도구·불림을 바꾸면 바로 다시 계산해요."
      : "물 배율 = " + calc.grainName + " " + calc.baseRatioText + (calc.toolDelta ? " " + calc.toolDeltaText : "") + " (" + calc.toolShort + ")" + (calc.soaked ? " × 0.9(불림 −10%)" : "") + " = " + calc.effRatioText + "배 · 물 " + Core.comma(calc.waterMl) + "ml");
    if ($("rc-summary")) html($("rc-summary"), rcSummaryMarkup(calc));
    if ($("rc-facts")) html($("rc-facts"), rcFactsMarkup(calc));
    if ($("rc-water")) html($("rc-water"), rcWaterMarkup(calc));
    if ($("rc-steps")) html($("rc-steps"), rcStepsMarkup(calc));
    if ($("rc-tips")) html($("rc-tips"), rcTipsMarkup(calc));
    state.rcText = Core.riceText(calc, MODE_PAGE_URL.rice);
    var prev = $("rc-preview");
    if (prev) { html(prev, state.rcText ? esc(state.rcText) : ""); show(prev, !!state.rcText); }
    syncCoupangReco();
    return calc;
  }
  function rcSetPreset(id) {
    var p = Core.ricePresetById(id);
    if (!p) return false;
    state.rc = Core.riceApplyPreset(id);
    rcGroupFilter = "all";
    rcSave(); renderRice(); syncCoupangReco();
    var c = rcNow();
    toast("‘" + (p.short || p.label) + "’ 조건으로 바꿨어요 — 물 " + Core.comma(c.waterMl) + "ml · " + c.cookMin + "분 + 뜸 " + c.steamMin + "분");
    return true;
  }
  function rcSetGroup(id) {
    if (id !== "all" && !Core.riceGroupById(id)) return false;
    if (rcGroupFilter === id) return false;
    rcGroupFilter = id; renderRice(); return true;
  }
  function rcSetGrain(id) {
    if (!Core.riceGrainById(id)) return false;
    if (state.rc.grain === id) return false;
    state.rc = Core.riceNormalize({ grain: id, servings: state.rc.servings, tool: state.rc.tool, soaked: state.rc.soaked });
    rcSave(); renderRice(); syncCoupangReco(); return true;
  }
  function rcSetTool(id) {
    if (!Core.riceToolById(id)) return false;
    if (state.rc.tool === id) return false;
    state.rc = Core.riceNormalize({ grain: state.rc.grain, servings: state.rc.servings, tool: id, soaked: state.rc.soaked });
    rcSave(); renderRice(); syncCoupangReco(); return true;
  }
  function rcSetSoaked(on) {
    var v = (on === true || on === "1" || on === 1 || on === "true");
    if (state.rc.soaked === v) return false;
    state.rc = Core.riceNormalize({ grain: state.rc.grain, servings: state.rc.servings, tool: state.rc.tool, soaked: v });
    rcSave(); renderRice(); syncCoupangReco(); return true;
  }
  function rcSetServings(raw) {
    var n = Math.round(Number(String(raw == null ? "" : raw).replace(/[^0-9.-]/g, "")));
    if (!isFinite(n) || n < 1) n = 1;
    if (n > 10) n = 10;
    if (n === state.rc.servings) {
      var el = $("rc-servings");
      if (el && String(el.value) !== String(n)) el.value = String(n);
      return false;
    }
    state.rc = Core.riceNormalize({ grain: state.rc.grain, servings: n, tool: state.rc.tool, soaked: state.rc.soaked });
    rcSave(); renderRice(); syncCoupangReco(); return true;
  }
  function rcStepServings(d) { return rcSetServings(state.rc.servings + Number(d || 0)); }
  function rcReset() {
    state.rc = Core.riceNormalize(null); rcGroupFilter = "all"; rcSave(); renderRice(); syncCoupangReco(); return true;
  }
  function rcCopy() {
    var text = state.rcText || Core.riceText(rcNow(), MODE_PAGE_URL.rice);
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 국·찌개 육수 황금 비율 & 인분 계산기 (broth 모드) ----------
     BROTH_DATA의 기본 육수 12종 × 인분 1~10 × 진하기 3단계로
     물(ml)·핵심 재료(멸치 마리·다시마·무·대파 등)·우리는 시간·불 세기·보관 팁을 계산합니다.
     입력은 menuPicker.broth.v1 에 저장. */
  var brGroupFilter = "all";
  function brLoad() {
    var raw = lsGet(LS_BROTH);
    if (raw != null) {
      try { state.br = Core.brothNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.br = Core.brothNormalize(null);
  }
  function brSave() { lsSet(LS_BROTH, JSON.stringify(state.br)); }
  function brNow() { return Core.brothCalc(state.br); }
  function brPresetsMarkup(calc) {
    return (calc.presets || []).map(function (p) {
      return '<button type="button" class="br-preset' + (p.active ? " is-active" : "") + '" data-act="br-preset" data-id="' + esc(p.id) + '" aria-pressed="' + (p.active ? "true" : "false") + '" title="' + esc(p.label + " 조건으로 바로 바꾸기") + '">' + esc(p.short || p.label) + '</button>';
    }).join("");
  }
  function brGroupsMarkup() {
    var all = '<button type="button" class="br-chip' + (brGroupFilter === "all" ? " is-active" : "") + '" data-act="br-group" data-value="all" aria-pressed="' + (brGroupFilter === "all" ? "true" : "false") + '">전체</button>';
    return all + Core.brothGroups().map(function (g) {
      var on = brGroupFilter === g.id;
      return '<button type="button" class="br-chip' + (on ? " is-active" : "") + '" data-act="br-group" data-value="' + esc(g.id) + '" aria-pressed="' + (on ? "true" : "false") + '"><span aria-hidden="true">' + esc(g.emoji) + '</span> ' + esc(g.label) + '</button>';
    }).join("");
  }
  function brBrothsMarkup(calc) {
    var list = Core.brothList().filter(function (b) {
      return brGroupFilter === "all" || b.group === brGroupFilter || b.id === calc.brothId;
    });
    return list.map(function (b) {
      var on = calc.brothId === b.id;
      return '<button type="button" class="br-chip br-chip--broth' + (on ? " is-active" : "") + '" data-act="br-broth" data-value="' + esc(b.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(b.desc) + '"><span aria-hidden="true">' + esc(b.emoji) + '</span> ' + esc(b.name) + '</button>';
    }).join("");
  }
  function brStrengthsMarkup(calc) {
    return Core.brothStrengths().map(function (s) {
      var on = calc.strengthId === s.id;
      return '<button type="button" class="br-chip' + (on ? " is-active" : "") + '" data-act="br-strength" data-value="' + esc(s.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(s.desc) + '"><span aria-hidden="true">' + esc(s.emoji) + '</span> ' + esc(s.short || s.label) + '</button>';
    }).join("");
  }
  function brSummaryMarkup(calc) {
    var kicker = calc.brothEmoji + " " + calc.brothName + " · " + calc.servings + "인분 · " + calc.strengthLabel;
    return '<div class="br-verdict">' +
      '<p class="br-verdict__kicker">' + esc(kicker) + '</p>' +
      '<p class="br-verdict__main">' + esc(calc.brothEmoji + " " + calc.brothName) + ' <b>' + calc.servings + '인분</b></p>' +
      '<p class="br-water-big">물 ' + Core.comma(calc.waterMl) + 'ml <span>· ' + esc(calc.coreSummary) + '</span></p>' +
      '<p class="br-verdict__sub"><span class="nowrap">우리는 ' + esc(calc.simmerText) + ' + 불 끈 뒤 ' + esc(calc.restText) + '</span> · <span class="nowrap">약 ' + esc(calc.totalText) + '</span></p>' +
      '<p class="br-verdict__sub"><span class="nowrap">불 세기 ' + esc(calc.heat) + '</span> · <span class="nowrap">' + esc(calc.strengthLabel + " (재료 " + calc.factorText + ")") + '</span></p>' +
      '</div>';
  }
  function brFactsMarkup(calc) {
    var first = calc.items[0] || { short: "", amountText: "" };
    var restTxt = calc.items.slice(1).map(function (it) { return it.short + " " + it.amountText; }).join(" · ");
    return '<ul class="br-fact-list">' +
      '<li class="br-fact"><span class="br-fact__k">💧 물</span><b class="br-fact__v">' + Core.comma(calc.waterMl) + 'ml</b><span class="br-fact__s">1인분 ' + calc.waterPer + 'ml × ' + calc.servings + '인분</span></li>' +
      '<li class="br-fact"><span class="br-fact__k">🧺 핵심 재료</span><b class="br-fact__v">' + esc(first.short + " " + first.amountText) + '</b><span class="br-fact__s">' + esc(restTxt || "재료 1종") + '</span></li>' +
      '<li class="br-fact"><span class="br-fact__k">🔥 우리는 시간</span><b class="br-fact__v">' + esc(calc.simmerText) + ' + 불 끈 뒤 ' + esc(calc.restText) + '</b><span class="br-fact__s">총 약 ' + esc(calc.totalText) + ' · ' + esc(calc.heatShort) + '</span></li>' +
      '<li class="br-fact"><span class="br-fact__k">🧊 보관</span><b class="br-fact__v">' + esc(calc.storage) + '</b><span class="br-fact__s">' + esc(calc.storageTip) + '</span></li>' +
      '</ul>';
  }
  function brIngMarkup(calc) {
    var rows = calc.items.map(function (it) {
      return '<li class="br-ing-item"><span class="br-ing-item__name">' + esc(it.name) + '</span>' +
        '<b class="br-ing-item__amt">' + esc(it.amountText) + '</b>' +
        (it.note ? '<span class="br-ing-item__note">' + esc(it.note) + '</span>' : '') + '</li>';
    }).join("");
    return '<div class="br-ing__head">🧺 재료 목록 <small>' + calc.servings + '인분 · ' + esc(calc.strengthLabel) + ' (재료 ' + esc(calc.factorText) + ' · 시간 ' + esc(calc.timePctText) + ')</small></div>' +
      '<ul class="br-ing-list">' + rows +
      '<li class="br-ing-item br-ing-item--water"><span class="br-ing-item__name">💧 물</span><b class="br-ing-item__amt">' + Core.comma(calc.waterMl) + 'ml</b><span class="br-ing-item__note">1인분 ' + calc.waterPer + 'ml × ' + calc.servings + '인분</span></li>' +
      '</ul>' +
      (calc.uses.length ? '<p class="br-ing__uses">잘 어울리는 요리: ' + esc(calc.uses.join(" · ")) + '</p>' : "");
  }
  function brStepsMarkup(calc) {
    return '<h4 class="br-subtitle">우리는 순서 <small>' + calc.steps.length + '단계 · ' + esc(calc.heat) + '</small></h4>' +
      '<ol class="br-step-list">' + (calc.steps || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") + '</ol>';
  }
  function brTipsMarkup(calc) {
    return '<h4 class="br-subtitle">팁 <small>' + esc(calc.brothName) + '</small></h4>' +
      '<ul class="br-tip-list">' + (calc.tips || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>';
  }
  function renderBroth() {
    if (!modeDataReady("broth")) return;
    if (typeof window.BROTH_DATA === "undefined") return;
    if (!$("broth-pane")) return null;
    var calc = brNow();
    if (calc.isEmpty) return null;
    if ($("br-presets")) html($("br-presets"), brPresetsMarkup(calc));
    if ($("br-groups")) html($("br-groups"), brGroupsMarkup());
    if ($("br-broths")) html($("br-broths"), brBrothsMarkup(calc));
    if ($("br-strengths")) html($("br-strengths"), brStrengthsMarkup(calc));
    var pEl = $("br-servings");
    if (pEl && document.activeElement !== pEl && String(pEl.value) !== String(state.br.servings)) pEl.value = String(state.br.servings);
    txt($("br-broth-note"), calc.brothEmoji + " " + calc.brothName + " · " + calc.brothDesc);
    txt($("br-serv-note"), "1인분 = 국물 " + calc.waterPer + "ml · 지금 " + calc.servings + "인분 = " + Core.comma(calc.waterMl) + "ml");
    txt($("br-count"), calc.brothName + " " + calc.servings + "인분 · " + calc.strengthLabel);
    txt($("br-hint"), calc.presetId
      ? "빠른 선택 ‘" + calc.presetLabel + "’ 조건이에요. 육수·인분·진하기를 바꾸면 바로 다시 계산해요."
      : "재료 = 1인분 보통 기준 × " + calc.servings + "인분 × " + calc.factorText + "(" + calc.strengthLabel + ") · 우리는 시간 = " + calc.baseSimmer + "분 × (1 " + calc.timePctText + ") = " + calc.simmerMin + "분 + 불 끈 뒤 " + calc.restMin + "분");
    if ($("br-summary")) html($("br-summary"), brSummaryMarkup(calc));
    if ($("br-facts")) html($("br-facts"), brFactsMarkup(calc));
    if ($("br-ing")) html($("br-ing"), brIngMarkup(calc));
    if ($("br-steps")) html($("br-steps"), brStepsMarkup(calc));
    if ($("br-tips")) html($("br-tips"), brTipsMarkup(calc));
    state.brText = Core.brothText(calc, MODE_PAGE_URL.broth);
    var prev = $("br-preview");
    if (prev) { html(prev, state.brText ? esc(state.brText) : ""); show(prev, !!state.brText); }
    syncCoupangReco();
    return calc;
  }
  function brSetPreset(id) {
    var p = Core.brothPresetById(id);
    if (!p) return false;
    state.br = Core.brothApplyPreset(id);
    brGroupFilter = "all";
    brSave(); renderBroth(); syncCoupangReco();
    var c = brNow();
    toast("‘" + (p.short || p.label) + "’ 조건으로 바꿨어요 — 물 " + Core.comma(c.waterMl) + "ml · 우리는 " + c.simmerText + " + 불 끈 뒤 " + c.restText);
    return true;
  }
  function brSetGroup(id) {
    if (id !== "all" && !Core.brothGroupById(id)) return false;
    if (brGroupFilter === id) return false;
    brGroupFilter = id; renderBroth(); return true;
  }
  function brSetBroth(id) {
    if (!Core.brothById(id)) return false;
    if (state.br.broth === id) return false;
    state.br = Core.brothNormalize({ broth: id, servings: state.br.servings, strength: state.br.strength });
    brSave(); renderBroth(); syncCoupangReco(); return true;
  }
  function brSetStrength(id) {
    if (!Core.brothStrengthById(id)) return false;
    if (state.br.strength === id) return false;
    state.br = Core.brothNormalize({ broth: state.br.broth, servings: state.br.servings, strength: id });
    brSave(); renderBroth(); syncCoupangReco(); return true;
  }
  function brSetServings(raw) {
    var n = Math.round(Number(String(raw == null ? "" : raw).replace(/[^0-9.-]/g, "")));
    if (!isFinite(n) || n < 1) n = 1;
    if (n > 10) n = 10;
    if (n === state.br.servings) {
      var el = $("br-servings");
      if (el && String(el.value) !== String(n)) el.value = String(n);
      return false;
    }
    state.br = Core.brothNormalize({ broth: state.br.broth, servings: n, strength: state.br.strength });
    brSave(); renderBroth(); syncCoupangReco(); return true;
  }
  function brStepServings(d) { return brSetServings(state.br.servings + Number(d || 0)); }
  function brReset() {
    state.br = Core.brothNormalize(null); brGroupFilter = "all"; brSave(); renderBroth(); syncCoupangReco(); return true;
  }
  function brCopy() {
    var text = state.brText || Core.brothText(brNow(), MODE_PAGE_URL.broth);
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 냉동 해동 가이드 (defrost 모드) ----------
     DEFROST_DATA의 식재료 12종 × 중량 100~2,000g × 해동 방법 3종(냉장·찬물·전자레인지)으로
     예상 해동 시간(범위)·안전 체크리스트·재냉동 주의·바로 조리 팁을 계산합니다.
     입력은 menuPicker.defrost.v1 에 저장. */
  var dfGroupFilter = "all";
  var DF_WEIGHT_QUICK = [300, 500, 1000, 2000];
  function dfLoad() {
    var raw = lsGet(LS_DEFROST);
    if (raw != null) {
      try { state.df = Core.defrostNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.df = Core.defrostNormalize(null);
  }
  function dfSave() { lsSet(LS_DEFROST, JSON.stringify(state.df)); }
  function dfNow() { return Core.defrostCalc(state.df); }
  function dfPresetsMarkup(calc) {
    return (calc.presets || []).map(function (p) {
      return '<button type="button" class="df-preset' + (p.active ? " is-active" : "") + '" data-act="df-preset" data-id="' + esc(p.id) + '" aria-pressed="' + (p.active ? "true" : "false") + '" title="' + esc(p.label + " 조건으로 바로 바꾸기") + '">' + esc(p.short || p.label) + '</button>';
    }).join("");
  }
  function dfGroupsMarkup() {
    var all = '<button type="button" class="df-chip' + (dfGroupFilter === "all" ? " is-active" : "") + '" data-act="df-group" data-value="all" aria-pressed="' + (dfGroupFilter === "all" ? "true" : "false") + '">전체</button>';
    return all + Core.defrostGroups().map(function (g) {
      var on = dfGroupFilter === g.id;
      return '<button type="button" class="df-chip' + (on ? " is-active" : "") + '" data-act="df-group" data-value="' + esc(g.id) + '" aria-pressed="' + (on ? "true" : "false") + '"><span aria-hidden="true">' + esc(g.emoji) + '</span> ' + esc(g.label) + '</button>';
    }).join("");
  }
  function dfFoodsMarkup(calc) {
    var list = Core.defrostFoods().filter(function (f) {
      return dfGroupFilter === "all" || f.group === dfGroupFilter || f.id === calc.foodId;
    });
    return list.map(function (f) {
      var on = calc.foodId === f.id;
      return '<button type="button" class="df-chip df-chip--food' + (on ? " is-active" : "") + '" data-act="df-food" data-value="' + esc(f.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(f.desc) + '"><span aria-hidden="true">' + esc(f.emoji) + '</span> ' + esc(f.name) + '</button>';
    }).join("");
  }
  function dfMethodsMarkup(calc) {
    return Core.defrostMethods().map(function (m) {
      var on = calc.methodId === m.id;
      return '<button type="button" class="df-chip df-chip--method' + (on ? " is-active" : "") + '" data-act="df-method" data-value="' + esc(m.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(m.desc) + '"><span aria-hidden="true">' + esc(m.emoji) + '</span> ' + esc(m.short || m.label) + '</button>';
    }).join("");
  }
  function dfWeightQuickMarkup(calc) {
    return DF_WEIGHT_QUICK.map(function (g) {
      var on = calc.weight === g;
      return '<button type="button" class="df-chip df-chip--weight' + (on ? " is-active" : "") + '" data-act="df-weight-quick" data-value="' + g + '" aria-pressed="' + (on ? "true" : "false") + '">' + Core.defrostWeightText(g) + '</button>';
    }).join("");
  }
  function dfSummaryMarkup(calc) {
    var kicker = calc.foodEmoji + " " + calc.foodName + " · " + calc.weightText + " · " + calc.methodLabel;
    return '<div class="df-verdict">' +
      '<p class="df-verdict__kicker">' + esc(kicker) + '</p>' +
      '<p class="df-verdict__main">' + esc(calc.methodEmoji + " " + calc.methodLabel) + ' <b>' + esc(calc.weightText) + '</b></p>' +
      '<p class="df-time-big">' + esc(calc.timeText) + '</p>' +
      '<p class="df-verdict__sub">' + esc(calc.methodWhere) + ' · ' + esc(calc.methodDesc) + '</p>' +
      '<p class="df-verdict__sub">해동 후 냉장 ' + esc(calc.afterThaw) + ' 안에 조리 · ' + esc(calc.refreezeShort) + '</p>' +
      (calc.caution ? '<p class="df-caution">⚠ ' + esc(calc.caution) + '</p>' : '') +
      '</div>';
  }
  function dfFactsMarkup(calc) {
    return '<ul class="df-fact-list">' +
      '<li class="df-fact"><span class="df-fact__k">⏱ 예상 해동 시간</span><b class="df-fact__v">' + esc(calc.timeText) + '</b><span class="df-fact__s">' + esc(calc.methodWhere) + ' · ' + esc(calc.methodBasis) + '</span></li>' +
      '<li class="df-fact"><span class="df-fact__k">🍳 조리 기준</span><b class="df-fact__v">' + esc(calc.cookTemp) + '</b><span class="df-fact__s">해동 후 냉장 ' + esc(calc.afterThaw) + ' 안에 조리</span></li>' +
      '<li class="df-fact"><span class="df-fact__k">♻ 재냉동</span><b class="df-fact__v">' + esc(calc.methodId === "fridge" ? "냉장 해동 직후만 가능(권장 안 함)" : "조리 후에만 가능") + '</b><span class="df-fact__s">' + esc(calc.refreeze) + '</span></li>' +
      '<li class="df-fact"><span class="df-fact__k">🌡 위험 온도대</span><b class="df-fact__v">5~60°C</b><span class="df-fact__s">실온 2시간 넘게 두지 않기(32°C 이상이면 1시간)</span></li>' +
      '</ul>';
  }
  function dfCheckMarkup(calc) {
    return '<h4 class="df-subtitle">안전 체크리스트 <small>' + calc.checklist.length + '단계 · ' + esc(calc.methodLabel) + '</small></h4>' +
      '<ol class="df-check-list">' + (calc.checklist || []).map(function (c) { return '<li>' + esc(c) + '</li>'; }).join("") + '</ol>';
  }
  function dfWarnMarkup(calc) {
    return '<h4 class="df-subtitle">주의사항 <small>' + esc(calc.foodName) + ' · ' + esc(calc.methodShort) + '</small></h4>' +
      '<ul class="df-warn-list">' + (calc.warnings || []).map(function (w) { return '<li>' + esc(w) + '</li>'; }).join("") + '</ul>';
  }
  function dfTipsMarkup(calc) {
    return '<h4 class="df-subtitle">바로 조리 팁 <small>' + esc(calc.foodName) + '</small></h4>' +
      '<ul class="df-tip-list">' + (calc.tips || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>';
  }
  function renderDefrost() {
    if (!modeDataReady("defrost")) return;
    if (typeof window.DEFROST_DATA === "undefined") return;
    if (!$("defrost-pane")) return null;
    var calc = dfNow();
    if (calc.isEmpty) return null;
    if ($("df-presets")) html($("df-presets"), dfPresetsMarkup(calc));
    if ($("df-groups")) html($("df-groups"), dfGroupsMarkup());
    if ($("df-foods")) html($("df-foods"), dfFoodsMarkup(calc));
    if ($("df-methods")) html($("df-methods"), dfMethodsMarkup(calc));
    if ($("df-weight-quick")) html($("df-weight-quick"), dfWeightQuickMarkup(calc));
    var wEl = $("df-weight");
    if (wEl && document.activeElement !== wEl && String(wEl.value) !== String(state.df.weight)) wEl.value = String(state.df.weight);
    txt($("df-food-note"), calc.foodEmoji + " " + calc.foodName + " · " + calc.foodDesc);
    txt($("df-weight-note"), "예상 해동 시간은 " + calc.methodLabel + " 기준 " + calc.timeText + " · 100g~2,000g(50g 단위)");
    txt($("df-count"), calc.comboLabel + " — " + calc.timeText);
    txt($("df-hint"), calc.presetId
      ? "빠른 선택 ‘" + calc.presetLabel + "’ 조건이에요. 식재료·중량·방법을 바꾸면 바로 다시 계산해요."
      : "시간은 " + calc.methodBasis + " 기준으로 중량에 맞춰 계산해요. 제품 포장의 해동 안내가 있으면 그 방법을 먼저 따라요.");
    if ($("df-summary")) html($("df-summary"), dfSummaryMarkup(calc));
    if ($("df-facts")) html($("df-facts"), dfFactsMarkup(calc));
    if ($("df-check")) html($("df-check"), dfCheckMarkup(calc));
    if ($("df-warn")) html($("df-warn"), dfWarnMarkup(calc));
    if ($("df-tips")) html($("df-tips"), dfTipsMarkup(calc));
    state.dfText = Core.defrostText(calc, MODE_PAGE_URL.defrost);
    var prev = $("df-preview");
    if (prev) { html(prev, state.dfText ? esc(state.dfText) : ""); show(prev, !!state.dfText); }
    syncCoupangReco();
    return calc;
  }
  function dfSetPreset(id) {
    var p = Core.defrostPresetById(id);
    if (!p) return false;
    state.df = Core.defrostApplyPreset(id);
    dfGroupFilter = "all";
    dfSave(); renderDefrost(); syncCoupangReco();
    var c = dfNow();
    toast("‘" + (p.short || p.label) + "’ 조건으로 바꿨어요 — " + c.timeText);
    return true;
  }
  function dfSetGroup(id) {
    if (id !== "all" && !Core.defrostGroupById(id)) return false;
    if (dfGroupFilter === id) return false;
    dfGroupFilter = id; renderDefrost(); return true;
  }
  function dfSetFood(id) {
    if (!Core.defrostFoodById(id)) return false;
    if (state.df.food === id) return false;
    state.df = Core.defrostNormalize({ food: id, weight: state.df.weight, method: state.df.method });
    dfSave(); renderDefrost(); syncCoupangReco(); return true;
  }
  function dfSetMethod(id) {
    if (!Core.defrostMethodById(id)) return false;
    if (state.df.method === id) return false;
    state.df = Core.defrostNormalize({ food: state.df.food, weight: state.df.weight, method: id });
    dfSave(); renderDefrost(); syncCoupangReco(); return true;
  }
  function dfSetWeight(raw) {
    var lim = Core.defrostLimits();
    var stripped = String(raw == null ? "" : raw).replace(/[^0-9.-]/g, "");
    var n = (stripped === "" || stripped === "-") ? NaN : Number(stripped);
    if (!isFinite(n)) {
      var elBad = $("df-weight");
      if (elBad) elBad.value = String(state.df.weight);
      return false;
    }
    var w = Math.round(n / lim.step) * lim.step;
    if (w < lim.min) w = lim.min;
    if (w > lim.max) w = lim.max;
    if (w === state.df.weight) {
      var elSame = $("df-weight");
      if (elSame && String(elSame.value) !== String(w)) elSame.value = String(w);
      return false;
    }
    state.df = Core.defrostNormalize({ food: state.df.food, weight: w, method: state.df.method });
    dfSave(); renderDefrost(); syncCoupangReco(); return true;
  }
  function dfStepWeight(d) { return dfSetWeight(state.df.weight + Number(d || 0) * Core.defrostLimits().step); }
  function dfReset() {
    state.df = Core.defrostNormalize(null); dfGroupFilter = "all"; dfSave(); renderDefrost(); syncCoupangReco(); return true;
  }
  function dfCopy() {
    var text = state.dfText || Core.defrostText(dfNow(), MODE_PAGE_URL.defrost);
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 전자레인지 와트 변환 (mwatt 모드 · 36차) ----------
     MWATT_DATA의 출력 7종(600~1200W) × 분·초 × 반올림(5초·10초)으로
     포장에 적힌 기준 출력 시간을 내 전자레인지 출력으로 환산합니다.
     입력은 menuPicker.mwatt.v1 에 저장. */
  var MW_TIME_QUICK = [60, 120, 150, 180, 300];
  function mwLoad() {
    var raw = lsGet(LS_MWATT);
    if (raw != null) {
      try { state.mw = Core.mwattNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.mw = Core.mwattNormalize(null);
  }
  function mwSave() { lsSet(LS_MWATT, JSON.stringify(state.mw)); }
  function mwNow() { return Core.mwattCalc(state.mw); }
  function mwPresetsMarkup(calc) {
    return (calc.presets || []).map(function (p) {
      return '<button type="button" class="mw-preset' + (p.active ? " is-active" : "") + '" data-act="mw-preset" data-id="' + esc(p.id) + '" aria-pressed="' + (p.active ? "true" : "false") + '" title="' + esc(p.label + " 조건으로 바로 바꾸기") + '">' + esc(p.short || p.label) + '</button>';
    }).join("");
  }
  function mwWattageMarkup(calc, which) {
    var cur = which === "from" ? calc.fromW : calc.toW;
    return Core.mwattWattages().map(function (x) {
      var on = Number(x.w) === cur;
      return '<button type="button" class="mw-chip mw-chip--w' + (on ? " is-active" : "") + '" data-act="mw-' + which + '" data-value="' + esc(String(x.w)) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(x.note || x.label) + '">' + esc(x.label) + '</button>';
    }).join("");
  }
  function mwRoundMarkup(calc) {
    return Core.mwattRounds().map(function (r) {
      var on = Number(r.sec) === calc.round;
      return '<button type="button" class="mw-chip mw-chip--round' + (on ? " is-active" : "") + '" data-act="mw-round" data-value="' + esc(String(r.sec)) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(r.label || (r.sec + "초 단위")) + '</button>';
    }).join("");
  }
  function mwTimeQuickMarkup(calc) {
    return MW_TIME_QUICK.map(function (s) {
      var on = calc.inSec === s;
      return '<button type="button" class="mw-chip mw-chip--time' + (on ? " is-active" : "") + '" data-act="mw-time-quick" data-value="' + s + '" aria-pressed="' + (on ? "true" : "false") + '">' + Core.mwattDurText(s) + '</button>';
    }).join("");
  }
  function mwSummaryMarkup(calc) {
    var kicker = calc.presetId ? ("🍱 " + calc.presetLabel + " · 포장 기준 " + calc.fromLabel) : ("📦 포장 기준 " + calc.fromLabel + " " + calc.inText);
    return '<div class="mw-verdict">' +
      '<p class="mw-verdict__kicker">' + esc(kicker) + '</p>' +
      '<p class="mw-verdict__main">내 전자레인지 <b>' + esc(calc.toLabel) + '</b> 기준</p>' +
      '<p class="mw-time-big">' + esc(calc.outText) + '</p>' +
      '<p class="mw-verdict__sub">' + esc(calc.fromLabel + " " + calc.inText + " → " + calc.toLabel + " " + calc.outText + " · " + calc.deltaText) + '</p>' +
      '<p class="mw-verdict__sub">' + esc("시간 배율 " + calc.multText + " (출력 " + calc.ratioPct + "%) · " + calc.roundLabel + " 반올림 · 정확히 " + calc.exactSec + "초") + '</p>' +
      (calc.caution ? '<p class="mw-caution">⚠ ' + esc(calc.caution) + '</p>' : '') +
      '</div>';
  }
  function mwFactsMarkup(calc) {
    return '<ul class="mw-fact-list">' +
      '<li class="mw-fact"><span class="mw-fact__k">📦 포장 기준</span><b class="mw-fact__v">' + esc(calc.fromLabel + " " + calc.inText) + '</b><span class="mw-fact__s">' + esc(calc.fromNote) + '</span></li>' +
      '<li class="mw-fact"><span class="mw-fact__k">⏱ 환산 시간</span><b class="mw-fact__v">' + esc(calc.toLabel + " " + calc.outText) + '</b><span class="mw-fact__s">' + esc(calc.roundLabel + " 반올림 · 정확히 " + calc.exactSec + "초") + '</span></li>' +
      '<li class="mw-fact"><span class="mw-fact__k">🔁 시간 배율</span><b class="mw-fact__v">' + esc(calc.multText + " · 출력 " + calc.ratioPct + "%") + '</b><span class="mw-fact__s">' + esc(calc.deltaText) + '</span></li>' +
      '<li class="mw-fact"><span class="mw-fact__k">🍽 같은 열량</span><b class="mw-fact__v">' + esc(calc.energyKjText) + '</b><span class="mw-fact__s">' + esc(calc.fromW + "W × " + calc.inSec + "초 = " + calc.energyText) + '</span></li>' +
      '</ul>';
  }
  function mwCheckMarkup(calc) {
    return '<h4 class="mw-subtitle">안전 체크리스트 <small>' + calc.checklist.length + '단계 · ' + esc(calc.toLabel) + ' 기준</small></h4>' +
      '<ol class="mw-check-list">' + (calc.checklist || []).map(function (c) { return '<li>' + esc(c) + '</li>'; }).join("") + '</ol>';
  }
  function mwWarnMarkup(calc) {
    return '<h4 class="mw-subtitle">주의사항 <small>' + esc(calc.fromLabel + " → " + calc.toLabel) + '</small></h4>' +
      '<ul class="mw-warn-list">' + (calc.warnings || []).map(function (w) { return '<li>' + esc(w) + '</li>'; }).join("") + '</ul>';
  }
  function mwTipsMarkup(calc) {
    return '<h4 class="mw-subtitle">와트 변환 팁 <small>전자레인지 공통</small></h4>' +
      '<ul class="mw-tip-list">' + (calc.tips || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>';
  }
  function renderMwatt() {
    if (!modeDataReady("mwatt")) return;
    if (typeof window.MWATT_DATA === "undefined") return;
    if (!$("mwatt-pane")) return null;
    var calc = mwNow();
    if (calc.isEmpty) return null;
    if ($("mw-presets")) html($("mw-presets"), mwPresetsMarkup(calc));
    if ($("mw-froms")) html($("mw-froms"), mwWattageMarkup(calc, "from"));
    if ($("mw-tos")) html($("mw-tos"), mwWattageMarkup(calc, "to"));
    if ($("mw-rounds")) html($("mw-rounds"), mwRoundMarkup(calc));
    if ($("mw-time-quick")) html($("mw-time-quick"), mwTimeQuickMarkup(calc));
    var minEl = $("mw-minutes"), secEl = $("mw-seconds");
    if (minEl && document.activeElement !== minEl && String(minEl.value) !== String(state.mw.minutes)) minEl.value = String(state.mw.minutes);
    if (secEl && document.activeElement !== secEl && String(secEl.value) !== String(state.mw.seconds)) secEl.value = String(state.mw.seconds);
    txt($("mw-from-note"), calc.fromLabel + " · " + calc.fromNote + " — 포장에 적힌 기준 출력을 고르세요.");
    txt($("mw-to-note"), calc.toLabel + " · " + calc.toNote + " — 내 전자레인지 명판의 ‘정격 고주파 출력’을 고르세요. 소비전력이 아니에요.");
    txt($("mw-count"), calc.comboLabel + " — " + calc.deltaText);
    txt($("mw-hint"), calc.presetId
      ? "빠른 선택 ‘" + calc.presetLabel + "’ 조건이에요. 기준 출력·내 출력·시간을 바꾸면 바로 다시 계산해요."
      : "내 시간 = 기준 시간 × 기준 W ÷ 내 W (같은 열량 J = W×초) · " + calc.roundLabel + " 반올림. 포장에 내 출력과 같은 줄이 있으면 그 안내가 먼저예요.");
    if ($("mw-summary")) html($("mw-summary"), mwSummaryMarkup(calc));
    if ($("mw-facts")) html($("mw-facts"), mwFactsMarkup(calc));
    if ($("mw-check")) html($("mw-check"), mwCheckMarkup(calc));
    if ($("mw-warn")) html($("mw-warn"), mwWarnMarkup(calc));
    if ($("mw-tips")) html($("mw-tips"), mwTipsMarkup(calc));
    state.mwText = Core.mwattText(calc, MODE_PAGE_URL.mwatt);
    var prev = $("mw-preview");
    if (prev) { html(prev, state.mwText ? esc(state.mwText) : ""); show(prev, !!state.mwText); }
    syncCoupangReco();
    return calc;
  }
  function mwSetPreset(id) {
    var p = Core.mwattPresetById(id);
    if (!p) return false;
    state.mw = Core.mwattApplyPreset(id, { toW: state.mw.toW, round: state.mw.round });
    mwSave(); renderMwatt(); syncCoupangReco();
    var c = mwNow();
    toast("‘" + (p.short || p.label) + "’ 조건으로 바꿨어요 — " + c.toLabel + " " + c.outText);
    return true;
  }
  function mwSetFrom(w) {
    if (!Core.mwattWattageByW(Number(w))) return false;
    if (state.mw.fromW === Number(w)) return false;
    state.mw = Core.mwattNormalize({ fromW: Number(w), toW: state.mw.toW, minutes: state.mw.minutes, seconds: state.mw.seconds, round: state.mw.round });
    mwSave(); renderMwatt(); syncCoupangReco(); return true;
  }
  function mwSetTo(w) {
    if (!Core.mwattWattageByW(Number(w))) return false;
    if (state.mw.toW === Number(w)) return false;
    state.mw = Core.mwattNormalize({ fromW: state.mw.fromW, toW: Number(w), minutes: state.mw.minutes, seconds: state.mw.seconds, round: state.mw.round });
    mwSave(); renderMwatt(); syncCoupangReco(); return true;
  }
  function mwSetRound(sec) {
    var lim = Core.mwattLimits();
    if (lim.roundOptions.indexOf(Number(sec)) === -1) return false;
    if (state.mw.round === Number(sec)) return false;
    state.mw = Core.mwattNormalize({ fromW: state.mw.fromW, toW: state.mw.toW, minutes: state.mw.minutes, seconds: state.mw.seconds, round: Number(sec) });
    mwSave(); renderMwatt(); syncCoupangReco(); return true;
  }
  function mwSetPart(part, raw) {
    var lim = Core.mwattLimits();
    var stripped = String(raw == null ? "" : raw).replace(/[^0-9-]/g, "");
    var n = (stripped === "" || stripped === "-") ? NaN : Number(stripped);
    if (!isFinite(n)) {
      var el = $(part === "minutes" ? "mw-minutes" : "mw-seconds");
      if (el) el.value = String(state.mw[part]);
      return false;
    }
    n = Math.round(n);
    if (part === "minutes") { if (n < 0) n = 0; if (n > lim.minutesMax) n = lim.minutesMax; }
    else { if (n < 0) n = 0; if (n > 59) n = 59; }
    var next = Core.mwattNormalize({
      fromW: state.mw.fromW, toW: state.mw.toW, round: state.mw.round,
      minutes: part === "minutes" ? n : state.mw.minutes,
      seconds: part === "seconds" ? n : state.mw.seconds
    });
    if (next.minutes === state.mw.minutes && next.seconds === state.mw.seconds) {
      var elSame = $(part === "minutes" ? "mw-minutes" : "mw-seconds");
      if (elSame && String(elSame.value) !== String(next[part])) elSame.value = String(next[part]);
      return false;
    }
    state.mw = next;
    mwSave(); renderMwatt(); syncCoupangReco(); return true;
  }
  function mwSetMinutes(raw) { return mwSetPart("minutes", raw); }
  function mwSetSeconds(raw) { return mwSetPart("seconds", raw); }
  function mwSetTimeQuick(sec) {
    var s = Math.max(0, Math.round(Number(sec) || 0));
    state.mw = Core.mwattNormalize({ fromW: state.mw.fromW, toW: state.mw.toW, minutes: Math.floor(s / 60), seconds: s % 60, round: state.mw.round });
    mwSave(); renderMwatt(); syncCoupangReco(); return true;
  }
  function mwReset() {
    state.mw = Core.mwattNormalize(null); mwSave(); renderMwatt(); syncCoupangReco(); return true;
  }
  function mwCopy() {
    var text = state.mwText || Core.mwattText(mwNow(), MODE_PAGE_URL.mwatt);
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 홈카페 원두·물 비율 (coffeebrew 모드 · 37차) ----------
     COFFEEBREW_DATA의 추출 방식 6종 × 진하기 3종 × 입력 기준 3종(잔 수·원두 g·완성량 ml)으로
     원두(g)·물(ml)·얼음(g)·분쇄도·물 온도·시간·블루밍·카페인을 계산합니다.
     입력은 menuPicker.coffeebrew.v1 에 저장. */
  function cbLoad() {
    var raw = lsGet(LS_COFFEEBREW);
    if (raw != null) {
      try { state.cb = Core.cbNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.cb = Core.cbNormalize(null);
  }
  function cbSave() { lsSet(LS_COFFEEBREW, JSON.stringify(state.cb)); }
  function cbNow() { return Core.cbCalc(state.cb); }
  function cbPresetsMarkup(calc) {
    return (calc.presets || []).map(function (p) {
      return '<button type="button" class="cb-preset' + (p.active ? " is-active" : "") + '" data-act="cb-preset" data-id="' + esc(p.id) + '" aria-pressed="' + (p.active ? "true" : "false") + '" title="' + esc(p.label + " 조건으로 바로 바꾸기") + '">' + esc((p.emoji ? p.emoji + " " : "") + (p.short || p.label)) + '</button>';
    }).join("");
  }
  function cbMethodsMarkup(calc) {
    return Core.cbMethods().map(function (m) {
      var on = calc.methodId === m.id;
      return '<button type="button" class="cb-chip cb-chip--method' + (on ? " is-active" : "") + '" data-act="cb-method" data-value="' + esc(m.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(m.desc) + '"><span aria-hidden="true">' + esc(m.emoji || "") + '</span> ' + esc(m.short || m.name) + '</button>';
    }).join("");
  }
  function cbStrengthsMarkup(calc) {
    return Core.cbStrengths().map(function (s) {
      var on = calc.strengthId === s.id;
      return '<button type="button" class="cb-chip' + (on ? " is-active" : "") + '" data-act="cb-strength" data-value="' + esc(s.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(s.desc) + '"><span aria-hidden="true">' + esc(s.emoji || "") + '</span> ' + esc(s.short || s.label) + '</button>';
    }).join("");
  }
  function cbBasesMarkup(calc) {
    return Core.cbBases().map(function (b) {
      var on = calc.basis === b.id;
      return '<button type="button" class="cb-chip cb-chip--basis' + (on ? " is-active" : "") + '" data-act="cb-basis" data-value="' + esc(b.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(b.short || b.label) + '</button>';
    }).join("");
  }
  function cbQuickMarkup(kind, calc) {
    var q = Core.cbQuick()[kind] || [];
    return q.map(function (v) {
      var on = kind === "servings" ? calc.state.servings === v : (kind === "beans" ? calc.state.beans === v : calc.state.yieldMl === v);
      var label = kind === "servings" ? (v + "잔") : (kind === "beans" ? v + "g" : Core.comma(v) + "ml");
      var act = kind === "servings" ? "cb-servings-quick" : (kind === "beans" ? "cb-beans-quick" : "cb-yield-quick");
      return '<button type="button" class="cb-chip cb-chip--quick' + (on ? " is-active" : "") + '" data-act="' + act + '" data-value="' + v + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(label) + '</button>';
    }).join("");
  }
  function cbSummaryMarkup(calc) {
    var kicker = calc.methodEmoji + " " + calc.methodShort + " · " + calc.strengthLabel + " " + calc.ratioText + " · " + calc.servingsText;
    var mainLine = calc.isIced
      ? "원두 " + calc.beansText + " · 뜨거운 물 " + calc.hotText + " + 얼음 " + calc.iceText
      : "원두 " + calc.beansText + " · 물 " + calc.waterText;
    var sub2 = calc.isIced
      ? "물 총량 " + calc.waterText + " (" + calc.ratioText + ")"
      : "물 " + calc.waterText + " (" + calc.ratioText + ") · 원두 1g당 물 " + calc.ratio + "ml";
    return '<div class="cb-verdict">' +
      '<p class="cb-verdict__kicker">' + esc(kicker) + '</p>' +
      '<p class="cb-main-big">' + esc(mainLine) + '</p>' +
      '<p class="cb-verdict__sub">' + esc(sub2) + '</p>' +
      '<p class="cb-verdict__sub">' + esc(calc.grindShort + " · " + calc.tempShort + " · " + calc.timeShort) + '</p>' +
      (calc.bloom ? '<p class="cb-verdict__sub">' + esc("블루밍 " + calc.bloomText + " (원두×2, 30~45초) → 남은 물 " + calc.restText) + '</p>' : '') +
      '</div>';
  }
  function cbFactsMarkup(calc) {
    var waterSub = calc.isIced
      ? "뜨거운 물 " + calc.hotText + " + 얼음 " + calc.iceText + " · " + calc.ratioText
      : calc.ratioText + " · 원두 1g당 물 " + calc.ratio + "ml";
    var timeSub = calc.bloom ? ("블루밍 " + calc.bloomText + " + 남은 물 " + calc.restText) : (calc.isColdbrew ? "냉장 4°C · 최대 24시간" : "1잔 기준");
    return '<ul class="cb-fact-list">' +
      '<li class="cb-fact"><span class="cb-fact__k">☕ 원두</span><b class="cb-fact__v">' + esc(calc.beansText) + '</b><span class="cb-fact__s">' + esc(calc.serveNote) + '</span></li>' +
      '<li class="cb-fact"><span class="cb-fact__k">💧 물' + (calc.isIced ? "·얼음" : "") + '</span><b class="cb-fact__v">' + esc(calc.waterText) + '</b><span class="cb-fact__s">' + esc(waterSub) + '</span></li>' +
      '<li class="cb-fact"><span class="cb-fact__k">⚙ 분쇄도·물 온도</span><b class="cb-fact__v">' + esc(calc.grindShort) + '</b><span class="cb-fact__s">' + esc(calc.temp) + '</span></li>' +
      '<li class="cb-fact"><span class="cb-fact__k">⏱ 추출 시간</span><b class="cb-fact__v">' + esc(calc.timeShort) + '</b><span class="cb-fact__s">' + esc(timeSub) + '</span></li>' +
      '</ul>';
  }
  function cbStepsMarkup(calc) {
    var title = calc.methodShort + (calc.isColdbrew ? " 우리는 순서" : (calc.methodId === "mokapot" ? " 추출 순서" : (calc.methodId === "frenchpress" || calc.methodId === "aeropress" ? " 추출 순서" : " 붓기 순서")));
    return '<h4 class="cb-subtitle">' + esc(title) + ' <small>' + calc.steps.length + '단계 · ' + esc(calc.timeShort) + '</small></h4>' +
      '<ol class="cb-step-list">' + (calc.steps || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") + '</ol>';
  }
  function cbDilutionMarkup(calc) {
    if (!calc.dilution || !calc.dilution.length) return "";
    var rows = calc.dilution.map(function (d) {
      return '<li class="cb-dil-item"><b class="cb-dil-item__ratio">' + esc(d.ratio) + '</b>' +
        '<span class="cb-dil-item__amt">원액 ' + calc.serveMl + 'ml + 물·우유 ' + Core.comma(d.otherMl) + 'ml = ' + Core.comma(d.totalMl) + 'ml</span>' +
        '<span class="cb-dil-item__note">' + esc(d.desc) + '</span></li>';
    }).join("");
    return '<h4 class="cb-subtitle">콜드브루 희석 가이드 <small>1잔 원액 ' + calc.serveMl + 'ml 기준 · 원액 : 물·우유</small></h4>' +
      '<ul class="cb-dil-list">' + rows + '</ul>';
  }
  function cbWarnMarkup(calc) {
    if (!calc.warnings || !calc.warnings.length) return "";
    return '<h4 class="cb-subtitle">주의 <small>' + esc(calc.methodShort + " · " + calc.strengthLabel) + '</small></h4>' +
      '<ul class="cb-warn-list">' + calc.warnings.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join("") + '</ul>';
  }
  function cbTipsMarkup(calc) {
    return '<h4 class="cb-subtitle">팁 <small>' + esc(calc.methodShort) + ' + 공통</small></h4>' +
      '<ul class="cb-tip-list">' + (calc.tips || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>';
  }
  function renderCoffeebrew() {
    if (!modeDataReady("coffeebrew")) return;
    if (typeof window.COFFEEBREW_DATA === "undefined") return;
    if (!$("coffeebrew-pane")) return null;
    var calc = cbNow();
    if (calc.isEmpty) return null;
    if ($("cb-presets")) html($("cb-presets"), cbPresetsMarkup(calc));
    if ($("cb-methods")) html($("cb-methods"), cbMethodsMarkup(calc));
    if ($("cb-strengths")) html($("cb-strengths"), cbStrengthsMarkup(calc));
    if ($("cb-bases")) html($("cb-bases"), cbBasesMarkup(calc));
    if ($("cb-servings-quick")) html($("cb-servings-quick"), cbQuickMarkup("servings", calc));
    if ($("cb-beans-quick")) html($("cb-beans-quick"), cbQuickMarkup("beans", calc));
    if ($("cb-yield-quick")) html($("cb-yield-quick"), cbQuickMarkup("yieldMl", calc));
    show($("cb-amount-servings"), calc.basis === "servings");
    show($("cb-amount-beans"), calc.basis === "beans");
    show($("cb-amount-yield"), calc.basis === "yield");
    var sEl = $("cb-servings"), bEl = $("cb-beans"), yEl = $("cb-yield");
    if (sEl && document.activeElement !== sEl && String(sEl.value) !== String(calc.state.servings)) sEl.value = String(calc.state.servings);
    if (bEl && document.activeElement !== bEl && String(bEl.value) !== String(calc.state.beans)) bEl.value = String(calc.state.beans);
    if (yEl && document.activeElement !== yEl && String(yEl.value) !== String(calc.state.yieldMl)) yEl.value = String(calc.state.yieldMl);
    txt($("cb-method-note"), calc.methodEmoji + " " + calc.methodName + " · " + calc.methodDesc);
    txt($("cb-serv-note"), calc.serveNote + " · 지금 " + calc.servingsText + " (완성 " + calc.waterText + ")");
    txt($("cb-beans-note"), "원두 " + calc.beansText + " → 물 " + calc.waterText + " (" + calc.ratioText + ") · 5~200g, 0.5g 단위");
    txt($("cb-yield-note"), "완성량 " + calc.waterText + " → 원두 " + calc.beansText + " (" + calc.ratioText + ") · 50~3,000ml, 5ml 단위");
    txt($("cb-count"), calc.comboLabel);
    txt($("cb-hint"), calc.presetId
      ? "빠른 선택 ‘" + calc.presetShort + "’ 조건이에요. 방식·진하기·기준을 바꾸면 바로 다시 계산해요."
      : "원두 " + calc.beansText + " = 물 " + calc.waterText + " ÷ " + calc.ratioText + " · 원두는 0.5g, 물은 5ml 단위로 반올림해요.");
    if ($("cb-summary")) html($("cb-summary"), cbSummaryMarkup(calc));
    if ($("cb-facts")) html($("cb-facts"), cbFactsMarkup(calc));
    txt($("cb-caffeine-main"), "예상 카페인 " + calc.caffeineText + " — 성인 하루 400mg의 " + calc.caffeinePct + "% (" + (calc.isColdbrew ? "원액 " : "") + "100ml당 " + calc.caffeinePer100 + "mg) · 원두 기준 " + Math.round(calc.caffeineMg / calc.beansG) + "mg/g");
    if ($("cb-steps")) html($("cb-steps"), cbStepsMarkup(calc));
    if ($("cb-dilution")) { html($("cb-dilution"), cbDilutionMarkup(calc)); show($("cb-dilution"), calc.dilution.length > 0); }
    if ($("cb-warn")) { html($("cb-warn"), cbWarnMarkup(calc)); show($("cb-warn"), (calc.warnings || []).length > 0); }
    if ($("cb-tips")) html($("cb-tips"), cbTipsMarkup(calc));
    state.cbText = Core.cbText(calc, MODE_PAGE_URL.coffeebrew);
    var prev = $("cb-preview");
    if (prev) { html(prev, state.cbText ? esc(state.cbText) : ""); show(prev, !!state.cbText); }
    syncCoupangReco();
    return calc;
  }
  function cbSetPreset(id) {
    var p = Core.cbPresetById(id);
    if (!p) return false;
    state.cb = Core.cbApplyPreset(id);
    cbSave(); renderCoffeebrew(); syncCoupangReco();
    var c = cbNow();
    toast("‘" + (p.short || p.label) + "’ 조건으로 바꿨어요 — 원두 " + c.beansText + " · 물 " + c.waterText + (c.isIced ? " (뜨거운 물 " + c.hotMl + "ml + 얼음 " + c.iceG + "g)" : ""));
    return true;
  }
  function cbSetMethod(id) {
    if (!Core.cbMethodById(id)) return false;
    if (state.cb.method === id) return false;
    state.cb = Core.cbNormalize({ method: id, strength: state.cb.strength, basis: state.cb.basis, servings: state.cb.servings, beans: state.cb.beans, yieldMl: state.cb.yieldMl });
    cbSave(); renderCoffeebrew(); syncCoupangReco(); return true;
  }
  function cbSetStrength(id) {
    if (!Core.cbStrengthById(id)) return false;
    if (state.cb.strength === id) return false;
    state.cb = Core.cbNormalize({ method: state.cb.method, strength: id, basis: state.cb.basis, servings: state.cb.servings, beans: state.cb.beans, yieldMl: state.cb.yieldMl });
    cbSave(); renderCoffeebrew(); syncCoupangReco(); return true;
  }
  function cbSetBasis(id) {
    var bases = Core.cbBases();
    var ok = false;
    for (var i = 0; i < bases.length; i++) if (bases[i].id === id) ok = true;
    if (!ok) return false;
    if (state.cb.basis === id) return false;
    state.cb = Core.cbNormalize({ method: state.cb.method, strength: state.cb.strength, basis: id, servings: state.cb.servings, beans: state.cb.beans, yieldMl: state.cb.yieldMl });
    cbSave(); renderCoffeebrew(); syncCoupangReco(); return true;
  }
  function cbSetServings(raw) {
    var n = Math.round(Number(String(raw == null ? "" : raw).replace(/[^0-9.-]/g, "")));
    if (!isFinite(n)) return false;
    var lim = Core.cbLimits();
    if (n < lim.servingsMin) n = lim.servingsMin;
    if (n > lim.servingsMax) n = lim.servingsMax;
    if (n === state.cb.servings) {
      var el = $("cb-servings");
      if (el && String(el.value) !== String(n)) el.value = String(n);
      return false;
    }
    state.cb = Core.cbNormalize({ method: state.cb.method, strength: state.cb.strength, basis: state.cb.basis, servings: n, beans: state.cb.beans, yieldMl: state.cb.yieldMl });
    cbSave(); renderCoffeebrew(); syncCoupangReco(); return true;
  }
  function cbStepServings(d) { return cbSetServings(state.cb.servings + Number(d || 0)); }
  function cbSetBeans(raw) {
    var str = String(raw == null ? "" : raw).replace(/[^0-9.-]/g, "");
    if (str === "" || str === "-" || str === ".") return false;
    var n = Number(str);
    if (!isFinite(n)) return false;
    var lim = Core.cbLimits();
    n = Math.round(n * 2) / 2;
    if (n < lim.beansMin) n = lim.beansMin;
    if (n > lim.beansMax) n = lim.beansMax;
    if (n === state.cb.beans) {
      var el = $("cb-beans");
      if (el && String(el.value) !== String(n)) el.value = String(n);
      return false;
    }
    state.cb = Core.cbNormalize({ method: state.cb.method, strength: state.cb.strength, basis: state.cb.basis, servings: state.cb.servings, beans: n, yieldMl: state.cb.yieldMl });
    cbSave(); renderCoffeebrew(); syncCoupangReco(); return true;
  }
  function cbStepBeans(d) { return cbSetBeans(state.cb.beans + Number(d || 0)); }
  function cbSetYield(raw) {
    var str = String(raw == null ? "" : raw).replace(/[^0-9.-]/g, "");
    if (str === "" || str === "-" || str === ".") return false;
    var n = Number(str);
    if (!isFinite(n)) return false;
    var lim = Core.cbLimits();
    n = Math.round(n / 5) * 5;
    if (n < lim.yieldMin) n = lim.yieldMin;
    if (n > lim.yieldMax) n = lim.yieldMax;
    if (n === state.cb.yieldMl) {
      var el = $("cb-yield");
      if (el && String(el.value) !== String(n)) el.value = String(n);
      return false;
    }
    state.cb = Core.cbNormalize({ method: state.cb.method, strength: state.cb.strength, basis: state.cb.basis, servings: state.cb.servings, beans: state.cb.beans, yieldMl: n });
    cbSave(); renderCoffeebrew(); syncCoupangReco(); return true;
  }
  function cbStepYield(d) { return cbSetYield(state.cb.yieldMl + Number(d || 0)); }
  function cbReset() {
    state.cb = Core.cbNormalize(null); cbSave(); renderCoffeebrew(); syncCoupangReco(); return true;
  }
  function cbCopy() {
    var text = state.cbText || Core.cbText(cbNow(), MODE_PAGE_URL.coffeebrew);
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 파스타 면 계량·삶기 타이머 (pasta 모드 · 38차) ----------
     PASTA_DATA의 면 9종 × 인원(1~6) × 스타일(보통 100g·넉넉히 125g·사이드 75g) × 익힘 3종 × 물·소금 3종으로
     건면(g)·물(ml)·소금(g·큰술)·삶기 시간·예상 삶은 무게·소스 양(g)을 계산하고
     실시간 카운트다운 타이머(시작·일시정지·초기화)를 돌립니다.
     입력은 menuPicker.pasta.v1 에 저장. */
  function paLoad() {
    var raw = lsGet(LS_PASTA);
    if (raw != null) {
      try { state.ps = Core.paNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.ps = Core.paNormalize(null);
  }
  function paSave() { lsSet(LS_PASTA, JSON.stringify(state.ps)); }
  function paNow() { return Core.paCalc(state.ps); }
  function paIdleRun() { return { status: "idle", endAt: 0, remaining: 0, total: 0, timerId: null }; }
  function paStopTimer() {
    var run = state.psRun;
    if (run && run.timerId != null && typeof window !== "undefined" && typeof window.clearInterval === "function") {
      try { window.clearInterval(run.timerId); } catch (e) { /* 무시 */ }
    }
    if (run) run.timerId = null;
  }
  function paResetTimer() { paStopTimer(); state.psRun = paIdleRun(); }
  function paNowLeft(calc) {
    var run = state.psRun || paIdleRun();
    if (run.status === "running") return Math.max(0, Math.ceil((run.endAt - Date.now()) / 1000));
    if (run.status === "paused") return Math.max(0, Math.ceil(run.remaining));
    if (run.status === "done") return 0;
    return calc.cookSec;
  }
  function paPresetsMarkup(calc) {
    return (calc.presets || []).map(function (p) {
      return '<button type="button" class="pc-preset' + (p.active ? " is-active" : "") + '" data-act="pa-preset" data-id="' + esc(p.id) + '" aria-pressed="' + (p.active ? "true" : "false") + '" title="' + esc(p.label + " 조건으로 바로 바꾸기") + '">' + esc((p.emoji ? p.emoji + " " : "") + (p.short || p.label)) + '</button>';
    }).join("");
  }
  function paShapesMarkup(calc) {
    return Core.paShapes().map(function (s) {
      var on = calc.shapeId === s.id;
      return '<button type="button" class="pc-chip pc-chip--shape' + (on ? " is-active" : "") + '" data-act="pa-shape" data-value="' + esc(s.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(s.best + " · " + s.maker) + '"><span aria-hidden="true">' + esc(s.emoji || "") + '</span> ' + esc(s.short || s.name) + '</button>';
    }).join("");
  }
  function paStylesMarkup(calc) {
    return Core.paStyles().map(function (x) {
      var on = calc.styleId === x.id;
      return '<button type="button" class="pc-chip' + (on ? " is-active" : "") + '" data-act="pa-style" data-value="' + esc(x.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(x.desc) + '"><span aria-hidden="true">' + esc(x.emoji || "") + '</span> ' + esc(x.short || x.label) + '</button>';
    }).join("");
  }
  function paDonenessMarkup(calc) {
    return Core.paDonenesses().map(function (x) {
      var on = calc.donenessId === x.id;
      var add = x.addMin > 0 ? " +" + x.addMin + "분" : "";
      return '<button type="button" class="pc-chip' + (on ? " is-active" : "") + '" data-act="pa-doneness" data-value="' + esc(x.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(x.desc) + '"><span aria-hidden="true">' + esc(x.emoji || "") + '</span> ' + esc((x.short || x.label) + add) + '</button>';
    }).join("");
  }
  function paWaterMarkup(calc) {
    return Core.paWaterModes().map(function (x) {
      var on = calc.waterId === x.id;
      return '<button type="button" class="pc-chip pc-chip--water' + (on ? " is-active" : "") + '" data-act="pa-water" data-value="' + esc(x.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(x.desc) + '"><span aria-hidden="true">' + esc(x.emoji || "") + '</span> ' + esc(x.short || x.label) + '</button>';
    }).join("");
  }
  function paQuickMarkup(kind, calc) {
    var q = Core.paQuick()[kind] || [];
    return q.map(function (v) {
      var on = calc.state.servings === v;
      return '<button type="button" class="pc-chip pc-chip--quick' + (on ? " is-active" : "") + '" data-act="pa-servings-quick" data-value="' + v + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(v + "인분") + '</button>';
    }).join("");
  }
  function paSummaryMarkup(calc) {
    var kicker = calc.shapeEmoji + " " + calc.shapeShort + " · " + calc.styleShort + " · " + calc.donenessLabel;
    var mainLine = "건면 " + calc.dryText + " · 물 " + calc.waterText + " · 소금 " + calc.saltText;
    return '<div class="pc-verdict">' +
      '<p class="pc-verdict__kicker">' + esc(kicker) + '</p>' +
      '<p class="pc-main-big">' + esc(mainLine) + '</p>' +
      '<p class="pc-verdict__sub">' + esc("1인 " + Core.comma(calc.perPersonG) + "g × " + calc.servings + "인분 = " + calc.dryText + " · " + calc.waterShort + " · 소금 " + calc.saltTbspText + "(" + calc.saltTspText + ")") + '</p>' +
      '<p class="pc-verdict__sub">' + esc("⏱ " + calc.donenessLabel + " " + calc.cookText + " · 삶은 무게 약 " + calc.cookedText + " · 소스 " + calc.sauceStdText) + '</p>' +
      '</div>';
  }
  function paFactsMarkup(calc) {
    var cookSub = "알덴테 " + calc.alDenteMin + "분" + (calc.addMin ? " + " + calc.addMin + "분" : "") + " · " + calc.shapeMaker;
    return '<ul class="pc-fact-list">' +
      '<li class="pc-fact"><span class="pc-fact__k">🍝 건면</span><b class="pc-fact__v">' + esc(calc.dryText) + '</b><span class="pc-fact__s">' + esc("1인 " + Core.comma(calc.perPersonG) + "g × " + calc.servings + "인분") + '</span></li>' +
      '<li class="pc-fact"><span class="pc-fact__k">💧 물</span><b class="pc-fact__v">' + esc(calc.waterText) + '</b><span class="pc-fact__s">' + esc(calc.waterShort + " · " + calc.potText) + '</span></li>' +
      '<li class="pc-fact"><span class="pc-fact__k">🧂 소금</span><b class="pc-fact__v">' + esc(calc.saltText) + '</b><span class="pc-fact__s">' + esc(calc.saltTbspText + " · " + calc.saltTspText) + '</span></li>' +
      '<li class="pc-fact"><span class="pc-fact__k">⏱ 삶기 시간</span><b class="pc-fact__v">' + esc(calc.cookText) + '</b><span class="pc-fact__s">' + esc(cookSub) + '</span></li>' +
      '<li class="pc-fact"><span class="pc-fact__k">⚖️ 삶은 무게</span><b class="pc-fact__v">' + esc("약 " + calc.cookedText) + '</b><span class="pc-fact__s">' + esc("물을 먹어 불어난 무게 어림값") + '</span></li>' +
      '<li class="pc-fact"><span class="pc-fact__k">🥫 소스</span><b class="pc-fact__v">' + esc(calc.sauceStdText) + '</b><span class="pc-fact__s">' + esc("가볍게 " + calc.sauceLightText + " · 넉넉히 " + calc.sauceRichText) + '</span></li>' +
      '</ul>';
  }
  function paCompareMarkup(calc) {
    var rows = (calc.compare || []).map(function (c) {
      return '<li class="pc-cmp-item' + (c.active ? " is-active" : "") + '"><span class="pc-cmp-item__k">' + esc((c.emoji ? c.emoji + " " : "") + c.short) + '</span>' +
        '<span class="pc-cmp-item__amt">물 ' + esc(c.waterText) + ' · 소금 ' + esc(c.saltText) + '</span>' +
        '<span class="pc-cmp-item__note">' + esc(c.note) + '</span></li>';
    }).join("");
    return '<h4 class="pc-subtitle">물·소금 방식 비교 <small>건면 ' + esc(calc.dryText) + ' 기준 · 지금 고른 방식 강조</small></h4>' +
      '<ul class="pc-cmp-list">' + rows + '</ul>';
  }
  function paStepsMarkup(calc) {
    return '<h4 class="pc-subtitle">' + esc(calc.shapeShort + " 삶기 순서") + ' <small>' + calc.steps.length + '단계 · ' + esc(calc.cookText) + '</small></h4>' +
      '<ol class="pc-step-list">' + (calc.steps || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") + '</ol>';
  }
  function paWarnMarkup(calc) {
    if (!calc.warnings || !calc.warnings.length) return "";
    return '<h4 class="pc-subtitle">주의 <small>' + esc(calc.shapeShort + " · " + calc.donenessLabel) + '</small></h4>' +
      '<ul class="pc-warn-list">' + calc.warnings.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join("") + '</ul>';
  }
  function paTipsMarkup(calc) {
    return '<h4 class="pc-subtitle">팁 <small>' + esc(calc.shapeShort) + ' + 공통</small></h4>' +
      '<ul class="pc-tip-list">' + (calc.tips || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>';
  }
  function paRenderTimer(calc) {
    if (!calc) calc = paNow();
    if (calc.isEmpty) return;
    var run = state.psRun || paIdleRun();
    var total = calc.cookSec;
    var left = paNowLeft(calc);
    txt($("pa-timer-time"), Core.paCookText(left));
    txt($("pa-timer-name"), calc.shapeEmoji + " " + calc.timerLabel + " · " + calc.donenessLabel);
    var pct = total ? Math.max(0, Math.min(100, Math.round((1 - left / total) * 100))) : 0;
    if (run.status === "idle") pct = 0;
    if (run.status === "done") pct = 100;
    var fillEl = $("pa-timer-bar-fill");
    if (fillEl && fillEl.style) fillEl.style.width = pct + "%";
    var bar = $("pa-timer-bar");
    if (bar && bar.setAttribute) bar.setAttribute("aria-valuenow", String(pct));
    var statusText = run.status === "running" ? "⏳ 남은 시간 " + Core.paCookText(left)
      : run.status === "paused" ? "⏸ 일시정지 · 남은 시간 " + Core.paCookText(left)
      : run.status === "done" ? "🔔 시간이 다 됐어요! 면수 한 국자 남기고 건지세요."
      : "▶ 시작을 누르면 " + Core.paCookText(total) + " 카운트다운이 시작돼요";
    txt($("pa-timer-meta"), statusText);
    var startBtn = $("pa-timer-start");
    if (startBtn) {
      startBtn.textContent = run.status === "running" ? "▶ 진행 중" : (run.status === "paused" ? "▶ 계속" : "▶ 시작");
      startBtn.disabled = run.status === "running";
    }
    var pauseBtn = $("pa-timer-pause");
    if (pauseBtn) pauseBtn.disabled = run.status !== "running";
  }
  function renderPasta() {
    if (!modeDataReady("pasta")) return;
    if (typeof window.PASTA_DATA === "undefined") return;
    if (!$("pasta-pane")) return null;
    var calc = paNow();
    if (calc.isEmpty) return null;
    if ($("pa-presets")) html($("pa-presets"), paPresetsMarkup(calc));
    if ($("pa-shapes")) html($("pa-shapes"), paShapesMarkup(calc));
    if ($("pa-styles")) html($("pa-styles"), paStylesMarkup(calc));
    if ($("pa-doneness")) html($("pa-doneness"), paDonenessMarkup(calc));
    if ($("pa-waters")) html($("pa-waters"), paWaterMarkup(calc));
    if ($("pa-servings-quick")) html($("pa-servings-quick"), paQuickMarkup("servings", calc));
    var sEl = $("pa-servings");
    if (sEl && document.activeElement !== sEl && String(sEl.value) !== String(calc.state.servings)) sEl.value = String(calc.state.servings);
    txt($("pa-shape-note"), calc.shapeEmoji + " " + calc.shapeName + " · " + calc.shapeMaker + " · 잘 어울리는 소스: " + calc.shapeBest);
    txt($("pa-water-note"), calc.waterEmoji + " " + calc.waterLabel + " · " + calc.waterDesc);
    txt($("pa-count"), calc.comboLabel);
    txt($("pa-hint"), calc.presetId
      ? "빠른 선택 ‘" + calc.presetShort + "’ 조건이에요. 면·인원·스타일·익힘·물 방식을 바꾸면 바로 다시 계산해요."
      : "건면 " + calc.dryText + " = 1인 " + Core.comma(calc.perPersonG) + "g × " + calc.servings + "인분 · 물 " + calc.waterText + " = 건면 × " + Math.round(calc.waterMl / calc.dryG * 100) / 100 + "ml · 소금 " + calc.saltText);
    if ($("pa-summary")) html($("pa-summary"), paSummaryMarkup(calc));
    if ($("pa-facts")) html($("pa-facts"), paFactsMarkup(calc));
    if ($("pa-water-compare")) html($("pa-water-compare"), paCompareMarkup(calc));
    if ($("pa-steps")) html($("pa-steps"), paStepsMarkup(calc));
    if ($("pa-warn")) { html($("pa-warn"), paWarnMarkup(calc)); show($("pa-warn"), (calc.warnings || []).length > 0); }
    if ($("pa-tips")) html($("pa-tips"), paTipsMarkup(calc));
    state.psText = Core.paText(calc, MODE_PAGE_URL.pasta);
    var prev = $("pa-preview");
    if (prev) { html(prev, state.psText ? esc(state.psText) : ""); show(prev, !!state.psText); }
    paRenderTimer(calc);
    syncCoupangReco();
    return calc;
  }
  function paAfterChange() {
    paResetTimer();
    paSave(); renderPasta(); syncCoupangReco();
  }
  function paSetPreset(id) {
    var p = Core.paPresetById(id);
    if (!p) return false;
    state.ps = Core.paApplyPreset(id);
    paAfterChange();
    var c = paNow();
    toast("‘" + (p.short || p.label) + "’ 조건으로 바꿨어요 — 건면 " + c.dryText + " · 물 " + c.waterText + " · 소금 " + c.saltText + " · " + c.cookText);
    return true;
  }
  function paSetShape(id) {
    if (!Core.paShapeById(id)) return false;
    if (state.ps.shape === id) return false;
    state.ps = Core.paNormalize({ shape: id, servings: state.ps.servings, style: state.ps.style, doneness: state.ps.doneness, water: state.ps.water });
    paAfterChange(); return true;
  }
  function paSetStyle(id) {
    if (!Core.paStyleById(id)) return false;
    if (state.ps.style === id) return false;
    state.ps = Core.paNormalize({ shape: state.ps.shape, servings: state.ps.servings, style: id, doneness: state.ps.doneness, water: state.ps.water });
    paAfterChange(); return true;
  }
  function paSetDoneness(id) {
    if (!Core.paDonenessById(id)) return false;
    if (state.ps.doneness === id) return false;
    state.ps = Core.paNormalize({ shape: state.ps.shape, servings: state.ps.servings, style: state.ps.style, doneness: id, water: state.ps.water });
    paAfterChange(); return true;
  }
  function paSetWater(id) {
    if (!Core.paWaterModeById(id)) return false;
    if (state.ps.water === id) return false;
    state.ps = Core.paNormalize({ shape: state.ps.shape, servings: state.ps.servings, style: state.ps.style, doneness: state.ps.doneness, water: id });
    paAfterChange(); return true;
  }
  function paSetServings(raw) {
    var n = Math.round(Number(String(raw == null ? "" : raw).replace(/[^0-9.-]/g, "")));
    if (!isFinite(n) || String(raw == null ? "" : raw).trim() === "") return false;
    var lim = Core.paLimits();
    if (n < lim.servingsMin) n = lim.servingsMin;
    if (n > lim.servingsMax) n = lim.servingsMax;
    if (n === state.ps.servings) {
      var el = $("pa-servings");
      if (el && String(el.value) !== String(n)) el.value = String(n);
      return false;
    }
    state.ps = Core.paNormalize({ shape: state.ps.shape, servings: n, style: state.ps.style, doneness: state.ps.doneness, water: state.ps.water });
    paAfterChange(); return true;
  }
  function paStepServings(d) { return paSetServings(state.ps.servings + Number(d || 0)); }
  function paReset() {
    state.ps = Core.paNormalize(null);
    paAfterChange(); return true;
  }
  function paCopy() {
    var text = state.psText || Core.paText(paNow(), MODE_PAGE_URL.pasta);
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }
  function paTimerStart() {
    var run = state.psRun || paIdleRun();
    if (run.status === "running") return false;
    var calc = paNow();
    if (calc.isEmpty) return false;
    if (run.status === "idle" || run.status === "done") {
      run.total = calc.cookSec;
      run.remaining = calc.cookSec;
    }
    run.endAt = Date.now() + Math.max(0, run.remaining) * 1000;
    run.status = "running";
    paStopTimer();
    state.psRun = run;
    if (typeof window !== "undefined" && typeof window.setInterval === "function") {
      state.psRun.timerId = window.setInterval(paTimerTick, 250);
    }
    renderPasta();
    return true;
  }
  function paTimerPause() {
    var run = state.psRun;
    if (!run || run.status !== "running") return false;
    run.remaining = Math.max(0, Math.ceil((run.endAt - Date.now()) / 1000));
    run.status = "paused";
    paStopTimer();
    renderPasta();
    return true;
  }
  function paTimerReset() {
    paResetTimer();
    renderPasta();
    return true;
  }
  function paTimerTick() {
    var run = state.psRun;
    if (!run || run.status !== "running") return;
    var left = Math.max(0, Math.ceil((run.endAt - Date.now()) / 1000));
    if (left <= 0) {
      run.remaining = 0;
      run.status = "done";
      paStopTimer();
      var calc = paNow();
      tmBeep(3);
      toast("🔔 " + calc.timerLabel + " 끝! 면수 한 국자 남기고 건지세요");
      renderPasta();
      return;
    }
    paRenderTimer(paNow());
  }

  /* ---------- 피클·장아찌·소금물 염도 (pickle 모드 · 39차) ----------
     PICKLE_DATA의 탭 3종(피클 단촛물·간장 장아찌·소금물 염도)을 한 패널에서 오갑니다.
     입력은 menuPicker.pickle.v1 에 저장. */
  function pkLoad() {
    var raw = lsGet(LS_PICKLE);
    if (raw != null) {
      try { state.pk = Core.pkNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.pk = Core.pkNormalize(null);
  }
  function pkSave() { lsSet(LS_PICKLE, JSON.stringify(state.pk)); }
  function pkNow() { return Core.pkCalc(state.pk); }
  function pkPresetsMarkup(calc) {
    return (calc.presets || []).map(function (p) {
      return '<button type="button" class="pc-preset' + (p.active ? " is-active" : "") + '" data-act="pk-preset" data-id="' + esc(p.id) + '" aria-pressed="' + (p.active ? "true" : "false") + '" title="' + esc(p.label + " 조건으로 바로 바꾸기") + '">' + esc((p.emoji ? p.emoji + " " : "") + (p.short || p.label)) + '</button>';
    }).join("");
  }
  function pkTabsMarkup(calc) {
    return Core.pkTabs().map(function (t) {
      var on = calc.tab === t.id;
      return '<button type="button" class="pk-tab' + (on ? " is-active" : "") + '" id="pk-tab-btn-' + esc(t.id) + '" role="tab" data-act="pk-tab" data-value="' + esc(t.id) + '" aria-selected="' + (on ? "true" : "false") + '" aria-controls="pk-panel-' + esc(t.id) + '"><span aria-hidden="true">' + esc(t.emoji || "") + '</span> ' + esc(t.label) + '</button>';
    }).join("");
  }
  function pkPickleRatiosMarkup(calc) {
    return Core.pkPickleRatios().map(function (r) {
      var on = calc.tab === "pickle" && calc.ratioId === r.id;
      return '<button type="button" class="pc-chip pc-chip--shape' + (on ? " is-active" : "") + (r.safe === false ? " pk-chip--caution" : "") + '" data-act="pk-pratio" data-value="' + esc(r.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(r.desc + " · " + r.best) + '"><span aria-hidden="true">' + esc(r.emoji || "") + '</span> ' + esc(r.short || r.name) + (r.safe === false ? " ⚠" : "") + '</button>';
    }).join("");
  }
  function pkAcidsMarkup(calc) {
    return Core.pkAcids().map(function (a) {
      var on = calc.tab === "pickle" && Number(calc.acidPct) === Number(a.pct);
      return '<button type="button" class="pc-chip' + (on ? " is-active" : "") + '" data-act="pk-pacid" data-value="' + esc(a.pct) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(a.desc) + '"><span aria-hidden="true">' + esc(a.emoji || "") + '</span> ' + esc(a.short || a.label) + '</button>';
    }).join("");
  }
  function pkJangRatiosMarkup(calc) {
    return Core.pkJangRatios().map(function (r) {
      var on = calc.tab === "jang" && calc.ratioId === r.id;
      return '<button type="button" class="pc-chip pc-chip--shape' + (on ? " is-active" : "") + '" data-act="pk-jratio" data-value="' + esc(r.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(r.desc + " · " + r.best) + '"><span aria-hidden="true">' + esc(r.emoji || "") + '</span> ' + esc(r.short || r.name) + '</button>';
    }).join("");
  }
  function pkQuickChips(kind, values, active, unit) {
    return (values || []).map(function (v) {
      var on = Number(active) === Number(v);
      return '<button type="button" class="pc-chip pc-chip--quick' + (on ? " is-active" : "") + '" data-act="pk-quick" data-kind="' + esc(kind) + '" data-value="' + esc(v) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(Core.pkNumStr(v) + unit) + '</button>';
    }).join("");
  }
  function pkBrineModesMarkup(calc) {
    var rev = !!(calc.tab === "brine" && calc.reverse);
    return '<button type="button" class="pc-chip' + (!rev ? " is-active" : "") + '" data-act="pk-bmode" data-value="fwd" aria-pressed="' + (!rev ? "true" : "false") + '">염도 % → 소금 양</button>' +
      '<button type="button" class="pc-chip' + (rev ? " is-active" : "") + '" data-act="pk-bmode" data-value="rev" aria-pressed="' + (rev ? "true" : "false") + '">소금 g → 염도 % 역산</button>';
  }
  function pkSalinityChips(calc) {
    return (Core.pkQuick().bSalinity || []).map(function (v) {
      var on = calc.tab === "brine" && !calc.reverse && Number(calc.state.bSalinity) === Number(v);
      return '<button type="button" class="pc-chip pc-chip--quick' + (on ? " is-active" : "") + '" data-act="pk-quick" data-kind="bSalinity" data-value="' + esc(v) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(Core.pkNumStr(v) + "%") + '</button>';
    }).join("");
  }
  function pkSummaryMarkup(calc) {
    var subs = (calc.subLines || []).map(function (s) { return '<p class="pc-verdict__sub">' + esc(s) + '</p>'; }).join("");
    return '<div class="pc-verdict">' +
      '<p class="pc-verdict__kicker">' + esc(calc.kicker) + '</p>' +
      '<p class="pc-main-big">' + esc(calc.mainLine) + '</p>' + subs + '</div>';
  }
  function pkFactsMarkup(calc) {
    return '<ul class="pc-fact-list">' + (calc.facts || []).map(function (f) {
      return '<li class="pc-fact"><span class="pc-fact__k">' + esc(f.k) + '</span><b class="pc-fact__v">' + esc(f.v) + '</b><span class="pc-fact__s">' + esc(f.s) + '</span></li>';
    }).join("") + '</ul>';
  }
  function pkCompareMarkup(calc) {
    var rows = (calc.compare || []).map(function (c) {
      return '<li class="pc-cmp-item' + (c.active ? " is-active" : "") + '"><span class="pc-cmp-item__k">' + esc(c.k) + '</span>' +
        '<span class="pc-cmp-item__amt">' + esc(c.amt) + '</span>' +
        '<span class="pc-cmp-item__note">' + esc(c.note) + '</span></li>';
    }).join("");
    return '<h4 class="pc-subtitle">' + esc(calc.compareTitle || "비교") + ' <small>' + esc(calc.compareSub || "") + '</small></h4>' +
      '<ul class="pc-cmp-list">' + rows + '</ul>';
  }
  function pkStepsMarkup(calc) {
    return '<h4 class="pc-subtitle">' + esc(calc.stepsTitle || "순서") + ' <small>' + esc(calc.stepsSub || (calc.steps.length + "단계")) + '</small></h4>' +
      '<ol class="pc-step-list">' + (calc.steps || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") + '</ol>';
  }
  function pkWarnMarkup(calc) {
    if (!calc.warnings || !calc.warnings.length) return "";
    return '<h4 class="pc-subtitle">주의 <small>' + esc(calc.tabLabel) + '</small></h4>' +
      '<ul class="pc-warn-list">' + calc.warnings.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join("") + '</ul>';
  }
  function pkTipsMarkup(calc) {
    return '<h4 class="pc-subtitle">팁 <small>' + esc(calc.tipsSub || "") + '</small></h4>' +
      '<ul class="pc-tip-list">' + (calc.tips || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>';
  }
  function pkSyncInput(id, value) {
    var el = $(id);
    if (el && document.activeElement !== el && String(el.value) !== String(value)) el.value = String(value);
  }
  function renderPickle() {
    if (!modeDataReady("pickle")) return;
    if (typeof window.PICKLE_DATA === "undefined") return;
    if (!$("pickle-pane")) return null;
    var calc = pkNow();
    if (calc.isEmpty) return null;
    var st = calc.state;
    if ($("pk-presets")) html($("pk-presets"), pkPresetsMarkup(calc));
    if ($("pk-tabs")) html($("pk-tabs"), pkTabsMarkup(calc));
    show($("pk-panel-pickle"), calc.tab === "pickle");
    show($("pk-panel-jang"), calc.tab === "jang");
    show($("pk-panel-brine"), calc.tab === "brine");
    if ($("pk-pratios")) html($("pk-pratios"), pkPickleRatiosMarkup(calc));
    if ($("pk-pacids")) html($("pk-pacids"), pkAcidsMarkup(calc));
    if ($("pk-pwater-quick")) html($("pk-pwater-quick"), pkQuickChips("pWater", Core.pkQuick().pWater, st.pWater, "ml"));
    if ($("pk-jratios")) html($("pk-jratios"), pkJangRatiosMarkup(calc));
    if ($("pk-jweight-quick")) html($("pk-jweight-quick"), pkQuickChips("jWeight", Core.pkQuick().jWeight, st.jWeight, "g"));
    if ($("pk-bmodes")) html($("pk-bmodes"), pkBrineModesMarkup(calc));
    if ($("pk-bsalinity")) html($("pk-bsalinity"), pkSalinityChips(calc));
    if ($("pk-bwater-quick")) html($("pk-bwater-quick"), pkQuickChips("bWater", Core.pkQuick().bWater, st.bWater, "ml"));
    show($("pk-bsalinity-wrap"), !st.bReverse);
    show($("pk-bsalt-wrap"), !!st.bReverse);
    pkSyncInput("pk-pwater", st.pWater);
    pkSyncInput("pk-jweight", st.jWeight);
    pkSyncInput("pk-bwater", st.bWater);
    pkSyncInput("pk-bsalt", st.bSalt);
    /* 탭별 안내 문구 */
    if (calc.tab === "pickle") {
      var pr = Core.pkPickleRatioById(st.pRatio) || {};
      var ac = Core.pkAcidByPct(st.pAcid) || {};
      txt($("pk-pratio-note"), (pr.emoji ? pr.emoji + " " : "") + (pr.name || "") + " — " + (pr.desc || "") + " · 잘 맞는 재료: " + (pr.best || ""));
      txt($("pk-pacid-note"), ac.note || "");
      txt($("pk-phint"), calc.presetId
        ? "빠른 선택 ‘" + calc.presetShort + "’ 조건이에요. 비율·물 양·식초 산도를 바꾸면 바로 다시 계산해요."
        : "절임물 " + Core.pkNumStr(calc.totalLiquidMl) + "ml · " + (calc.safe ? "식초 ≥ 물 안전 비율" : "식초 < 물 — 냉장 전용(2주 내)") + " · 5% 식초 " + Core.pkNumStr(calc.vinegar5Ml) + "ml 기준");
      txt($("pk-brine-note"), "");
    } else if (calc.tab === "jang") {
      var jr = Core.pkJangRatioById(st.jRatio) || {};
      txt($("pk-jratio-note"), (jr.emoji ? jr.emoji + " " : "") + (jr.name || "") + " — " + (jr.desc || "") + " · 잘 맞는 재료: " + (jr.best || ""));
      txt($("pk-jhint"), calc.presetId
        ? "빠른 선택 ‘" + calc.presetShort + "’ 조건이에요. 비율·재료 무게를 바꾸면 바로 다시 계산해요."
        : "재료 " + Core.pkNumStr(calc.jWeight) + "g → 절임장 약 " + Core.pkNumStr(calc.brineTotalMl) + "ml (재료 무게의 0.8배) · 간장 비중 " + calc.soyPct + "%");
    } else {
      txt($("pk-brine-note"), calc.reverse
        ? "소금 무게(g)와 물 양(ml)을 넣으면 염도 %를 역산해요 — 염도 = 소금 ÷ 물 × 100(물 대비)."
        : "목표 염도(%) × 물 양(ml) → 소금 g. 염도 = 소금 ÷ 물 × 100(물 대비)이고, 염도계 기준(용액 전체)은 " + Core.pkNumStr(calc.pSolPct) + "%예요.");
      txt($("pk-bhint"), "용도 구간: " + (calc.rangeLabels && calc.rangeLabels.length ? calc.rangeLabels.join(" · ") : "해당 구간 없음") + " · " + calc.timeText);
    }
    txt($("pk-count"), calc.comboLabel);
    if ($("pk-summary")) html($("pk-summary"), pkSummaryMarkup(calc));
    if ($("pk-facts")) html($("pk-facts"), pkFactsMarkup(calc));
    if ($("pk-compare")) html($("pk-compare"), pkCompareMarkup(calc));
    if ($("pk-steps")) html($("pk-steps"), pkStepsMarkup(calc));
    if ($("pk-warn")) { html($("pk-warn"), pkWarnMarkup(calc)); show($("pk-warn"), (calc.warnings || []).length > 0); }
    if ($("pk-tips")) html($("pk-tips"), pkTipsMarkup(calc));
    state.pkText = Core.pkText(calc, MODE_PAGE_URL.pickle);
    var prev = $("pk-preview");
    if (prev) { html(prev, state.pkText ? esc(state.pkText) : ""); show(prev, !!state.pkText); }
    syncCoupangReco();
    return calc;
  }
  function pkAfterChange() { pkSave(); renderPickle(); syncCoupangReco(); }
  function pkWith(patch) {
    var next = Core.pkNormalize({
      tab: patch.tab != null ? patch.tab : state.pk.tab,
      pRatio: patch.pRatio != null ? patch.pRatio : state.pk.pRatio,
      pWater: patch.pWater != null ? patch.pWater : state.pk.pWater,
      pAcid: patch.pAcid != null ? patch.pAcid : state.pk.pAcid,
      jRatio: patch.jRatio != null ? patch.jRatio : state.pk.jRatio,
      jWeight: patch.jWeight != null ? patch.jWeight : state.pk.jWeight,
      bReverse: patch.bReverse != null ? patch.bReverse : state.pk.bReverse,
      bSalinity: patch.bSalinity != null ? patch.bSalinity : state.pk.bSalinity,
      bWater: patch.bWater != null ? patch.bWater : state.pk.bWater,
      bSalt: patch.bSalt != null ? patch.bSalt : state.pk.bSalt
    });
    var changed = false;
    Object.keys(next).forEach(function (k) { if (next[k] !== state.pk[k]) changed = true; });
    if (!changed) return false;
    state.pk = next;
    pkAfterChange();
    return true;
  }
  function pkSetTab(id) {
    if (!Core.pkTabById(id) || state.pk.tab === id) return false;
    return pkWith({ tab: id });
  }
  function pkSetPreset(id) {
    var p = Core.pkPresetById(id);
    if (!p) return false;
    if (Core.pkPresetOf(state.pk) === id) return false;
    state.pk = Core.pkApplyPreset(id);
    pkAfterChange();
    var c = pkNow();
    toast("‘" + (p.short || p.label) + "’ 조건으로 바꿨어요 — " + c.mainLine);
    return true;
  }
  function pkSetPRatio(id) { if (!Core.pkPickleRatioById(id) || state.pk.pRatio === id) return false; return pkWith({ pRatio: id }); }
  function pkSetPAcid(v) { if (!Core.pkAcidByPct(v)) return false; return pkWith({ pAcid: Number(v) }); }
  function pkSetJRatio(id) { if (!Core.pkJangRatioById(id) || state.pk.jRatio === id) return false; return pkWith({ jRatio: id }); }
  function pkSetPWater(raw) {
    var str = String(raw == null ? "" : raw).trim();
    if (str === "") return false;
    var n = Math.round(Number(str.replace(/[^0-9.-]/g, "")));
    if (!isFinite(n)) return false;
    var lim = Core.pkLimits();
    if (n < lim.pWaterMin) n = lim.pWaterMin;
    if (n > lim.pWaterMax) n = lim.pWaterMax;
    return pkWith({ pWater: n });
  }
  function pkSetJWeight(raw) {
    var str = String(raw == null ? "" : raw).trim();
    if (str === "") return false;
    var n = Math.round(Number(str.replace(/[^0-9.-]/g, "")));
    if (!isFinite(n)) return false;
    var lim = Core.pkLimits();
    if (n < lim.jWeightMin) n = lim.jWeightMin;
    if (n > lim.jWeightMax) n = lim.jWeightMax;
    return pkWith({ jWeight: n });
  }
  function pkSetBWater(raw) {
    var str = String(raw == null ? "" : raw).trim();
    if (str === "") return false;
    var n = Math.round(Number(str.replace(/[^0-9.-]/g, "")));
    if (!isFinite(n)) return false;
    var lim = Core.pkLimits();
    if (n < lim.bWaterMin) n = lim.bWaterMin;
    if (n > lim.bWaterMax) n = lim.bWaterMax;
    return pkWith({ bWater: n });
  }
  function pkSetBSalinity(raw) {
    var str = String(raw == null ? "" : raw).trim();
    if (str === "") return false;
    var n = Number(str.replace(/[^0-9.-]/g, ""));
    if (!isFinite(n)) return false;
    n = Math.round(n * 10) / 10;
    var lim = Core.pkLimits();
    if (n < lim.bSalinityMin) n = lim.bSalinityMin;
    if (n > lim.bSalinityMax) n = lim.bSalinityMax;
    return pkWith({ bSalinity: n });
  }
  function pkSetBSalt(raw) {
    var str = String(raw == null ? "" : raw).trim();
    if (str === "") return false;
    var n = Number(str.replace(/[^0-9.-]/g, ""));
    if (!isFinite(n)) return false;
    n = Math.round(n * 10) / 10;
    var lim = Core.pkLimits();
    if (n < lim.bSaltMin) n = lim.bSaltMin;
    if (n > lim.bSaltMax) n = lim.bSaltMax;
    return pkWith({ bSalt: n });
  }
  function pkStepPWater(d) { return pkSetPWater(state.pk.pWater + Number(d || 0)); }
  function pkStepJWeight(d) { return pkSetJWeight(state.pk.jWeight + Number(d || 0)); }
  function pkStepBWater(d) { return pkSetBWater(state.pk.bWater + Number(d || 0)); }
  function pkStepBSalt(d) { return pkSetBSalt(Math.round((state.pk.bSalt + Number(d || 0)) * 10) / 10); }
  function pkSetBReverse(rev) {
    rev = !!rev;
    if (!!state.pk.bReverse === rev) return false;
    var patch = { bReverse: rev };
    if (rev) {
      var c = pkNow();
      patch.bSalt = Math.max(0.5, Math.round((c.saltG || 50) * 10) / 10);
    }
    return pkWith(patch);
  }
  function pkQuickSet(kind, value) {
    if (kind === "pWater") return pkSetPWater(value);
    if (kind === "jWeight") return pkSetJWeight(value);
    if (kind === "bSalinity") return pkSetBSalinity(value);
    if (kind === "bWater") return pkSetBWater(value);
    return false;
  }
  function pkReset() {
    state.pk = Core.pkNormalize(null);
    pkAfterChange(); return true;
  }
  function pkCopy() {
    var text = state.pkText || Core.pkText(pkNow(), MODE_PAGE_URL.pickle);
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 베이킹 틀 크기·배합 변환 (bakingpan 모드 · 40차) ----------
     원본 틀 → 바꿀 틀(원형·정사각·직사각·파운드·머핀)의 면적·부피 배율과
     기본 배합 6종을 같은 배율로 환산합니다. 입력은 menuPicker.bakingPan.v1 에 저장. */
  var BP_FIELDS = ["fromA", "fromB", "fromC", "fromCups", "toA", "toB", "toC", "toCups", "flourG", "sugarG", "butterG", "eggN", "eggG", "milkMl", "bpG"];
  function bpLoad() {
    var raw = lsGet(LS_BAKINGP);
    if (raw != null) {
      try { state.bp = Core.bpNormalize(JSON.parse(raw)); return; } catch (e) { /* 무시 */ }
    }
    state.bp = Core.bpNormalize(null);
  }
  function bpSave() { lsSet(LS_BAKINGP, JSON.stringify(state.bp)); }
  function bpNow() { return Core.bpCalc(state.bp); }
  function bpPresetsMarkup(calc) {
    return (calc.presets || []).map(function (p) {
      return '<button type="button" class="pc-preset' + (p.active ? " is-active" : "") + '" data-act="bp-preset" data-id="' + esc(p.id) + '" aria-pressed="' + (p.active ? "true" : "false") + '" title="' + esc(p.label + " 조건으로 바로 바꾸기") + '">' + esc((p.emoji ? p.emoji + " " : "") + (p.short || p.label)) + '</button>';
    }).join("");
  }
  function bpShapeChips(side) {
    var cur = state.bp[side + "Shape"];
    return Core.bpShapes().map(function (sh) {
      var on = cur === sh.id;
      return '<button type="button" class="pc-chip pc-chip--shape' + (on ? " is-active" : "") + '" data-act="bp-shape" data-side="' + esc(side) + '" data-value="' + esc(sh.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(sh.desc || sh.label) + '"><span aria-hidden="true">' + esc(sh.emoji || "") + '</span> ' + esc(sh.label) + '</button>';
    }).join("");
  }
  function bpHosuChips(side) {
    if (state.bp[side + "Shape"] !== "round") return "";
    var a = state.bp[side + "A"], c = state.bp[side + "C"];
    return Core.bpHosu().map(function (h) {
      var on = Math.abs(Number(h.d) - Number(a)) < 0.01 && Math.abs(Number(h.h) - Number(c)) < 0.01;
      return '<button type="button" class="pc-chip pc-chip--quick' + (on ? " is-active" : "") + '" data-act="bp-hosu" data-side="' + esc(side) + '" data-value="' + esc(h.id) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + esc(h.label + " · " + h.d + "cm × " + h.h + "cm") + '">' + esc(h.label + " " + h.d + "cm") + '</button>';
    }).join("");
  }
  function bpCupsQuick(side) {
    return (Core.bpQuick().cups || []).map(function (v) {
      var on = Number(state.bp[side + "Cups"]) === Number(v);
      return '<button type="button" class="pc-chip pc-chip--quick' + (on ? " is-active" : "") + '" data-act="bp-quick" data-field="' + esc(side + "Cups") + '" data-value="' + esc(v) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(v) + '구</button>';
    }).join("");
  }
  function bpHeightModesMarkup() {
    var vol = state.bp.heightMode !== "area";
    return '<button type="button" class="pc-chip' + (vol ? " is-active" : "") + '" data-act="bp-hmode" data-value="volume" aria-pressed="' + (vol ? "true" : "false") + '" title="면적 × 높이로 부피를 비교해요">부피 기준 (높이 보정)</button>' +
      '<button type="button" class="pc-chip' + (!vol ? " is-active" : "") + '" data-act="bp-hmode" data-value="area" aria-pressed="' + (!vol ? "true" : "false") + '" title="높이를 같은 것으로 보고 면적만 비교해요">면적 기준 (같은 높이)</button>';
  }
  function bpSummaryMarkup(calc) {
    var subs = (calc.subLines || []).map(function (s) { return '<p class="pc-verdict__sub">' + esc(s) + '</p>'; }).join("");
    return '<div class="pc-verdict">' +
      '<p class="pc-verdict__kicker">' + esc(calc.kicker) + '</p>' +
      '<p class="pc-main-big">' + esc(calc.mainLine) + '</p>' + subs + '</div>';
  }
  function bpFactsMarkup(calc) {
    return '<ul class="pc-fact-list">' + (calc.facts || []).map(function (f) {
      return '<li class="pc-fact"><span class="pc-fact__k">' + esc(f.k) + '</span><b class="pc-fact__v">' + esc(f.v) + '</b><span class="pc-fact__s">' + esc(f.s) + '</span></li>';
    }).join("") + '</ul>';
  }
  function bpCompareMarkup(calc) {
    var rows = (calc.compare || []).map(function (c) {
      return '<li class="pc-cmp-item' + (c.active ? " is-active" : "") + '"><span class="pc-cmp-item__k">' + esc(c.k) + '</span>' +
        '<span class="pc-cmp-item__amt">' + esc(c.amt) + '</span>' +
        '<span class="pc-cmp-item__note">' + esc(c.note) + '</span></li>';
    }).join("");
    return '<h4 class="pc-subtitle">' + esc(calc.compareTitle || "비교") + ' <small>' + esc(calc.compareSub || "") + '</small></h4>' +
      '<ul class="pc-cmp-list">' + rows + '</ul>';
  }
  function bpStepsMarkup(calc) {
    return '<h4 class="pc-subtitle">' + esc(calc.stepsTitle || "순서") + ' <small>' + esc(calc.stepsSub || (calc.steps.length + "단계")) + '</small></h4>' +
      '<ol class="pc-step-list">' + (calc.steps || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") + '</ol>';
  }
  function bpWarnMarkup(calc) {
    if (!calc.warnings || !calc.warnings.length) return "";
    return '<h4 class="pc-subtitle">주의 <small>' + esc(calc.fromLabel + " → " + calc.toLabel) + '</small></h4>' +
      '<ul class="pc-warn-list">' + calc.warnings.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join("") + '</ul>';
  }
  function bpTipsMarkup(calc) {
    return '<h4 class="pc-subtitle">팁 <small>' + esc(calc.tipsSub || "") + '</small></h4>' +
      '<ul class="pc-tip-list">' + (calc.tips || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>';
  }
  function bpSyncInput(id, value) {
    var el = $(id);
    if (el && document.activeElement !== el && String(el.value) !== String(value)) el.value = String(value);
  }
  function renderBakingpan() {
    if (!modeDataReady("bakingpan")) return;
    if (typeof window.BAKING_DATA === "undefined") return;
    if (!$("bakingpan-pane")) return null;
    var calc = bpNow();
    if (calc.isEmpty) return null;
    var st = calc.state;
    var fsh = Core.bpShapeById(st.fromShape) || {}, tsh = Core.bpShapeById(st.toShape) || {};
    if ($("bp-presets")) html($("bp-presets"), bpPresetsMarkup(calc));
    if ($("bp-from-shapes")) html($("bp-from-shapes"), bpShapeChips("from"));
    if ($("bp-to-shapes")) html($("bp-to-shapes"), bpShapeChips("to"));
    if ($("bp-from-hosu")) html($("bp-from-hosu"), bpHosuChips("from"));
    if ($("bp-to-hosu")) html($("bp-to-hosu"), bpHosuChips("to"));
    if ($("bp-from-cups-quick")) html($("bp-from-cups-quick"), bpCupsQuick("from"));
    if ($("bp-to-cups-quick")) html($("bp-to-cups-quick"), bpCupsQuick("to"));
    if ($("bp-hmodes")) html($("bp-hmodes"), bpHeightModesMarkup());
    ["from", "to"].forEach(function (side) {
      var sh = side === "from" ? fsh : tsh;
      var isMuf = st[side + "Shape"] === "muffin";
      show($("bp-" + side + "-a-wrap"), !isMuf);
      show($("bp-" + side + "-hosu-wrap"), st[side + "Shape"] === "round");
      show($("bp-" + side + "-b-wrap"), !!sh.hasB);
      show($("bp-" + side + "-c-wrap"), !isMuf);
      show($("bp-" + side + "-cups-wrap"), isMuf);
    });
    if ($("bp-from-a-label")) txt($("bp-from-a-label"), fsh.aLabel || "");
    if ($("bp-from-b-label")) txt($("bp-from-b-label"), fsh.bLabel || "");
    if ($("bp-from-c-label")) txt($("bp-from-c-label"), fsh.cLabel || "");
    if ($("bp-to-a-label")) txt($("bp-to-a-label"), tsh.aLabel || "");
    if ($("bp-to-b-label")) txt($("bp-to-b-label"), tsh.bLabel || "");
    if ($("bp-to-c-label")) txt($("bp-to-c-label"), tsh.cLabel || "");
    bpSyncInput("bp-from-a", st.fromA);
    bpSyncInput("bp-from-b", st.fromB);
    bpSyncInput("bp-from-c", st.fromC);
    bpSyncInput("bp-from-cups", st.fromCups);
    bpSyncInput("bp-to-a", st.toA);
    bpSyncInput("bp-to-b", st.toB);
    bpSyncInput("bp-to-c", st.toC);
    bpSyncInput("bp-to-cups", st.toCups);
    bpSyncInput("bp-flour", st.flourG);
    bpSyncInput("bp-sugar", st.sugarG);
    bpSyncInput("bp-butter", st.butterG);
    bpSyncInput("bp-eggn", st.eggN);
    bpSyncInput("bp-eggg", st.eggG);
    bpSyncInput("bp-milk", st.milkMl);
    bpSyncInput("bp-bp", st.bpG);
    if ($("bp-from-pan-label")) txt($("bp-from-pan-label"), calc.fromLabel);
    if ($("bp-to-pan-label")) txt($("bp-to-pan-label"), calc.toLabel);
    if ($("bp-from-hint")) txt($("bp-from-hint"), "면적 " + Core.bpNumStr(calc.fromArea) + "cm² · 부피 " + Core.bpNumStr(calc.fromVol) + "ml · 높이 " + Core.bpNumStr(calc.fromHeight) + "cm");
    if ($("bp-to-hint")) txt($("bp-to-hint"), "면적 " + Core.bpNumStr(calc.toArea) + "cm² · 부피 " + Core.bpNumStr(calc.toVol) + "ml · 높이 " + Core.bpNumStr(calc.toHeight) + "cm");
    if ($("bp-hint")) txt($("bp-hint"), calc.presetId
      ? "빠른 선택 ‘" + calc.presetShort + "’ 조건이에요. 틀 모양·치수·높이 보정을 바꾸면 바로 다시 계산해요."
      : "배율 ×" + Core.bpNumStr(calc.factor) + " · " + (st.heightMode === "area" ? "면적 기준" : "부피 기준(높이 보정)") + " · " + calc.advice);
    txt($("bp-count"), calc.comboLabel);
    if ($("bp-summary")) html($("bp-summary"), bpSummaryMarkup(calc));
    if ($("bp-facts")) html($("bp-facts"), bpFactsMarkup(calc));
    if ($("bp-compare")) html($("bp-compare"), bpCompareMarkup(calc));
    if ($("bp-steps")) html($("bp-steps"), bpStepsMarkup(calc));
    if ($("bp-warn")) { html($("bp-warn"), bpWarnMarkup(calc)); show($("bp-warn"), (calc.warnings || []).length > 0); }
    if ($("bp-tips")) html($("bp-tips"), bpTipsMarkup(calc));
    state.bpText = Core.bpText(calc, MODE_PAGE_URL.bakingpan);
    var prev = $("bp-preview");
    if (prev) { html(prev, state.bpText ? esc(state.bpText) : ""); show(prev, !!state.bpText); }
    syncCoupangReco();
    return calc;
  }
  function bpAfterChange() { bpSave(); renderBakingpan(); syncCoupangReco(); }
  function bpWith(patch) {
    var src = state.bp, next = {};
    Object.keys(src).forEach(function (k) { next[k] = src[k]; });
    Object.keys(patch || {}).forEach(function (k) { if (patch[k] != null) next[k] = patch[k]; });
    next = Core.bpNormalize(next);
    var changed = false;
    Object.keys(next).forEach(function (k) { if (next[k] !== state.bp[k]) changed = true; });
    if (!changed) return false;
    state.bp = next;
    bpAfterChange();
    return true;
  }
  function bpSetPreset(id) {
    var p = Core.bpPresetById(id);
    if (!p) return false;
    if (Core.bpPresetOf(state.bp) === id) return false;
    state.bp = Core.bpApplyPreset(id);
    bpAfterChange();
    var c = bpNow();
    toast("‘" + (p.short || p.label) + "’ 조건으로 바꿨어요 — " + c.mainLine);
    return true;
  }
  function bpSetShape(side, shapeId) {
    if (side !== "from" && side !== "to") return false;
    var sh = Core.bpShapeById(shapeId);
    if (!sh || state.bp[side + "Shape"] === shapeId) return false;
    var patch = {};
    patch[side + "Shape"] = shapeId;
    patch[side + "A"] = sh.a;
    patch[side + "B"] = sh.b;
    patch[side + "C"] = sh.c;
    patch[side + "Cups"] = sh.cups;
    return bpWith(patch);
  }
  function bpSetHosu(side, id) {
    if (side !== "from" && side !== "to") return false;
    var h = Core.bpHosuById(id);
    if (!h) return false;
    var patch = {};
    patch[side + "Shape"] = "round";
    patch[side + "A"] = h.d;
    patch[side + "B"] = 0;
    patch[side + "C"] = h.h;
    patch[side + "Cups"] = 0;
    return bpWith(patch);
  }
  function bpSetHeightMode(mode) {
    mode = mode === "area" ? "area" : "volume";
    if (state.bp.heightMode === mode) return false;
    return bpWith({ heightMode: mode });
  }
  function bpSetField(field, raw) {
    if (BP_FIELDS.indexOf(field) === -1) return false;
    var str = String(raw == null ? "" : raw).trim();
    if (str === "") return false;
    var n = Number(str.replace(/[^0-9.-]/g, ""));
    if (!isFinite(n)) return false;
    var patch = {};
    patch[field] = n;
    return bpWith(patch);
  }
  function bpStep(field, delta) {
    if (BP_FIELDS.indexOf(field) === -1) return false;
    return bpSetField(field, Math.round((Number(state.bp[field]) + Number(delta || 0)) * 100) / 100);
  }
  function bpReset() {
    state.bp = Core.bpNormalize(null);
    bpAfterChange(); return true;
  }
  function bpCopy() {
    var text = state.bpText || Core.bpText(bpNow(), MODE_PAGE_URL.bakingpan);
    if (!text) { toast("복사할 결과가 없어요"); return false; }
    copyToClipboard(text, "복사했어요. 단톡방이나 메모장에 붙여넣으면 끝.",
      "자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요");
    return true;
  }

  /* ---------- 공유 링크(?s=)로 입력값 복원 (22차) ----------
     · 모드별 ‘의미 있는 입력’ 상태 키를 JSON→base64url로 담아 QR·링크에 붙입니다.
     · 새 브라우저에서 그 URL을 열면 같은 조건으로 다시 계산됩니다.
     · 뽑기 결과(랜덤)는 복원하지 않고 조건만 복원합니다(단순 랜덤 모드). */
  var SHARE_STATE_KEYS = {
    menu: ["categoryId", "filters", "excludeRecent", "recentWindow", "favOnly", "mode", "dietFilters"],
    brand: ["brandGroup"], fridge: ["fridgeSelected"], diet: ["diet"], weekly: ["weekly"],
    nutrition: ["nutQuery", "nutSource", "nutKcal", "nutProtein", "nutSort"], situation: ["sit"], value: ["val"],
    saving: ["sav"], anju: ["anjuAlcohol", "anjuPeople", "anjuMood"],
    cafe: ["cafeSit", "cafeCaffeine", "cafeBudget"], delivery: ["dv"],
    cvs: ["cvsBrand", "cvsPurpose", "cvsBudget"], party: ["pa"], homevs: ["hm"], safe: ["sf"],
    mealprep: ["mp"], caffeine: ["cf"], workout: ["wo"], solo: ["sb"], leftover: ["lf"], night: ["ng"],
    spike: ["sp"], office: ["of"], weekplan: ["wp"], coupon: ["cp"],
    expiry: ["exItems", "exCustom"], monthbudget: ["mb", "mbExclude"], seasonal: ["se"], alcohol: ["al"],
    splitbill: ["dp"], foodguide: ["fg"], unitconv: ["uc"], timer: ["tm"], seollal: ["sl"], meatcut: ["mc"],
    waste: ["ws"], protein: ["pt"], holidaykcal: ["hk"], reheat: ["rh"], giftset: ["gs"], sober: ["dr"],
    charye: ["cy"], hleft: ["hl"], soup: ["su"], ramen: ["ra"], seasoning: ["sg"], airfryer: ["af"], unitprice: ["up"], rice: ["rc"], broth: ["br"], defrost: ["df"], mwatt: ["mw"], coffeebrew: ["cb"], pasta: ["ps"], pickle: ["pk"], bakingpan: ["bp"]
  };
  function shareCloneValue(v, depth) {
    depth = depth || 0;
    if (v === null || v === undefined) return null;
    if (typeof v === "string") return v.length > 400 ? v.slice(0, 400) : v;
    if (typeof v === "number") return isFinite(v) ? v : 0;
    if (typeof v === "boolean") return v;
    if (typeof v !== "object") return undefined;
    if (depth > 5) return undefined;
    if (Array.isArray(v)) {
      if (v.length > 300) return undefined;
      var arr = [];
      for (var i = 0; i < v.length; i++) {
        var c = shareCloneValue(v[i], depth + 1);
        if (c !== undefined) arr.push(c);
      }
      return arr;
    }
    var keys = Object.keys(v), out = {};
    if (keys.length > 200) return undefined;
    for (var k = 0; k < keys.length; k++) {
      var key = keys[k];
      if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
      var cv = shareCloneValue(v[key], depth + 1);
      if (cv !== undefined) out[key] = cv;
    }
    return out;
  }
  function shareMergeValue(base, incoming) {
    var inc = shareCloneValue(incoming, 0);
    if (inc === undefined) return base;
    if (base && typeof base === "object" && !Array.isArray(base) && inc && typeof inc === "object" && !Array.isArray(inc)) {
      var out = {};
      Object.keys(base).forEach(function (k) { out[k] = base[k]; });
      Object.keys(inc).forEach(function (k) {
        if (base[k] && typeof base[k] === "object" && !Array.isArray(base[k]) && inc[k] && typeof inc[k] === "object" && !Array.isArray(inc[k])) out[k] = shareMergeValue(base[k], inc[k]);
        else out[k] = inc[k];
      });
      return out;
    }
    return inc;
  }
  function sharePayload() {
    var keys = SHARE_STATE_KEYS[state.appMode];
    if (!keys) return null;
    var v = {};
    keys.forEach(function (k) { if (state[k] !== undefined) v[k] = state[k]; });
    return { m: state.appMode, v: v };
  }
  /* qr-share.js가 공유 URL에 붙일 ?s= 값 (없으면 "") */
  function shareQuery() {
    var payload = sharePayload();
    if (!payload) return "";
    return Core.shareStateEncode(payload);
  }
  /* 공유 링크(?s=) 상태가 적용됐는지 — 적용되면 ?menu= 딥링크 기본값이 덮어쓰지 않게 합니다. */
  var shareStateApplied = false;
  /* URL의 ?s= 를 읽어 그 모드의 상태에 반영하고 저장합니다. */
  function applyShareQuery(mode) {
    if (!window.location) return false;
    var q = Core.parseQuery(location.search || "");
    if (!q.s) return false;
    var payload = Core.shareStateDecode(q.s);
    if (!payload || typeof payload !== "object") return false;
    var target = payload.m && SHARE_STATE_KEYS[payload.m] ? payload.m : mode;
    if (target !== mode) return false;
    var keys = SHARE_STATE_KEYS[target] || [];
    var vals = payload.v && typeof payload.v === "object" ? payload.v : {};
    keys.forEach(function (k) {
      if (!Object.prototype.hasOwnProperty.call(vals, k)) return;
      state[k] = shareMergeValue(state[k], vals[k]);
    });
    if (SHARE_POST[target]) SHARE_POST[target]();
    shareStateApplied = true;
    return true;
  }
  var SHARE_POST = {
    menu: function () {
      if (!Core.categoryById(state.categoryId)) state.categoryId = "lunch";
      DATA.categories.forEach(function (c) { state.filters[c.id] = sanitizeFilters(c, state.filters[c.id]); });
      state.dietFilters = Core.normalizeDietFilters(state.dietFilters);
      if (state.mode !== "cup") state.mode = "random";
      savePrefs();
    },
    saving: function () { state.sav = Core.savingsNormalize(state.sav); saveSavings(); },
    expiry: function () { state.exItems = Core.expiryNormalize(state.exItems, new Date()); saveExpiry(); },
    monthbudget: function () {
      var n = Core.monthBudgetNormalize(state.mb, new Date());
      state.mb.budget = n.budget; state.mb.spent = n.spent;
      state.mb.day = (state.mb.day === "" || state.mb.day == null) ? "" : n.day;
      saveMonthBudget();
    },
    seasonal: function () {
      var m = parseInt(state.se.month, 10);
      state.se.month = (isFinite(m) && m >= 1 && m <= 12) ? m : "";
      saveSeasonal();
    },
    splitbill: function () { dpStateClean(); dpSave(); },
    foodguide: function () {
      if (state.fg.tab !== "subs" && state.fg.tab !== "storage") state.fg.tab = "subs";
      var ok = state.fg.cat === "all" || fgCatsFor(state.fg.tab).some(function (c) { return c.id === state.fg.cat; });
      if (!ok) state.fg.cat = "all";
      state.fg.query = Core.foodguideNormalizeQuery(state.fg.query);
      fgSave();
    },
    unitconv: function () { state.uc = Core.unitconvNormalize(state.uc); ucSave(); },
    seollal: function () { state.sl = Core.seollalNormalize(state.sl); slSave(); },
    meatcut: function () { state.mc = Core.meatcutNormalize(state.mc); mcSave(); },
    waste: function () { state.ws = Core.wasteNormalize(state.ws); wsSave(); },
    protein: function () { state.pt = Core.proteinNormalize(state.pt); ptSave(); },
    holidaykcal: function () { state.hk = Core.hkNormalize(state.hk); hkSave(); },
    reheat: function () { state.rh = Core.rhNormalize(state.rh); rhSave(); },
    giftset: function () { state.gs = Core.gsNormalize(state.gs); gsSave(); },
    sober: function () { state.dr = Core.drNormalize(state.dr); drSave(); },
    charye: function () { state.cy = Core.cyNormalize(state.cy); cySave(); },
    hleft: function () { state.hl = Core.hlNormalize(state.hl); hlSave(); },
    soup: function () { state.su = Core.soupNormalize(state.su); soupSave(); },
    ramen: function () { state.ra = Core.ramenNormalize(state.ra); ramenSave(); },
    seasoning: function () { state.sg = Core.seasoningNormalize(state.sg); seasoningSave(); },
    airfryer: function () { state.af = Core.airfryerNormalize(state.af); afSave(); },
    unitprice: function () { state.up = Core.unitpriceNormalize(state.up); upSave(); },
    rice: function () { state.rc = Core.riceNormalize(state.rc); rcSave(); },
    broth: function () { state.br = Core.brothNormalize(state.br); brSave(); },
    defrost: function () { state.df = Core.defrostNormalize(state.df); dfSave(); },
    mwatt: function () { state.mw = Core.mwattNormalize(state.mw); mwSave(); },
    coffeebrew: function () { state.cb = Core.cbNormalize(state.cb); cbSave(); },
    pasta: function () { state.ps = Core.paNormalize(state.ps); paSave(); },
    pickle: function () { state.pk = Core.pkNormalize(state.pk); pkSave(); },
    bakingpan: function () { state.bp = Core.bpNormalize(state.bp); bpSave(); }
  };

  /* ---------- 비교함 (저장한 결과 최대 20건 · 최대 3개 나란히 비교) ----------
     assets/compare-box.js(FoodPickCompare)가 저장·목록·비교표·HTML을 담당하고,
     여기서는 현재 모드의 결과를 스냅샷으로 만들어 저장하고 화면에 붙입니다.
     · 저장 결과(localStorage foodpick_saved_results_v1)는 서버로 보내지 않습니다.
     · 비교함은 저장된 항목이 있을 때만 DOM에 보입니다(빈 상태 높이 0). */
  var compareBoxEl = null;
  var COMPARE_PREVIEW = {
    delivery: { preview: "dv-preview" }, party: { preview: "party-preview" }, homevs: { preview: "hm-preview" },
    mealprep: { preview: "mp-preview" }, caffeine: { preview: "cf-preview" }, spike: { preview: "sp-preview" },
    office: { preview: "of-preview" }, coupon: { preview: "cp-preview" }, expiry: { preview: "ex-preview" },
    monthbudget: { preview: "mb-preview" }, seasonal: { preview: "se-preview" }, alcohol: { preview: "al-preview" },
    foodguide: { preview: "fg-preview" }, unitconv: { preview: "uc-preview" }, timer: { preview: "tm-preview" },
    meatcut: { preview: "mc-preview" }, waste: { preview: "ws-preview" }, protein: { preview: "pt-preview" },
    giftset: { preview: "gs-preview" }, sober: { preview: "dr-preview" },
    charye: { preview: "cy-preview" }, hleft: { preview: "hl-preview" },
    soup: { preview: "so-preview" },
    ramen: { preview: "rm-preview" },
    seasoning: { preview: "se-preview" },
    airfryer: { preview: "af-preview" },
    unitprice: { preview: "up-preview" },
    rice: { preview: "rc-preview" },
    broth: { preview: "br-preview" },
    defrost: { preview: "df-preview" },
    mwatt: { preview: "mw-preview" },
    coffeebrew: { preview: "cb-preview" },
    pasta: { preview: "pa-preview" },
    pickle: { preview: "pk-preview" },
    bakingpan: { preview: "bp-preview" }
  };

  function compareApi() {
    return (typeof window !== "undefined" && window.FoodPickCompare) || null;
  }

  function compareInit() {
    var C = compareApi();
    state.compare = C ? C.load() : [];
    state.comparePicked = null;
  }

  function comparePickedNow() {
    var C = compareApi();
    if (!C) return [];
    var ids = (state.compare || []).map(function (x) { return x.id; });
    if (!state.comparePicked) return ids.slice(0, C.MAX_COMPARE);
    return ids.filter(function (id) { return state.comparePicked.indexOf(id) > -1; }).slice(0, C.MAX_COMPARE);
  }

  function ensureCompareBox() {
    if (compareBoxEl) return compareBoxEl;
    if (typeof document === "undefined" || typeof document.createElement !== "function") return null;
    var box = document.createElement("section");
    box.id = "compare-box";
    box.className = "compare-box";
    box.setAttribute("aria-label", "비교함");
    box.hidden = true;
    compareBoxEl = box;
    return box;
  }

  /* 비교함을 지금 보고 있는 패널 바로 아래로 옮깁니다(홈 뽑기는 결과 카드 아래, 다른 모드는 그 패널 아래). */
  function positionCompareBox() {
    var box = compareBoxEl;
    if (!box || box.hidden) return;
    var anchor = state.appMode === "menu" ? ($("result-slot") || $("menu-pane")) : $(APP_PANE_IDS[state.appMode]);
    if (anchor && anchor.parentNode && typeof anchor.parentNode.insertBefore === "function") {
      if (anchor.nextSibling !== box) anchor.parentNode.insertBefore(box, anchor.nextSibling);
      return;
    }
    if (!box.parentNode && typeof document !== "undefined" && document.body && document.body.appendChild) {
      document.body.appendChild(box);
    }
  }

  function renderCompareBox() {
    var C = compareApi();
    var box = ensureCompareBox();
    if (!C || !box) return;
    if (!state.compare || !state.compare.length) {
      box.hidden = true;
      box.innerHTML = "";
      return;
    }
    box.innerHTML = C.renderBox(state.compare, comparePickedNow());
    box.hidden = false;
  }

  /* 지금 모드의 결과를 비교함 저장 항목으로 */
  function compareItemForCurrent() {
    var C = compareApi();
    if (!C) return null;
    var mode = state.appMode;
    if (mode === "menu") {
      if (!state.lastResult) return null;
      return C.fromPick(Core.categoryById(state.lastResultCategory) || category(), state.lastResult);
    }
    if (mode === "holidaykcal") return C.fromHolidayKcal(hkNow());
    if (mode === "reheat") return C.fromReheat(rhNow());
    if (mode === "splitbill") return C.fromSplitbill(dpNow());
    if (mode === "seollal") return C.fromSeollal(slNow());
    var cfg = COMPARE_PREVIEW[mode];
    if (!cfg) return null;
    var spec = null;
    try { spec = shareImageSpec(mode, cfg.preview); } catch (e) { spec = null; }
    if (!spec) return null;
    return C.fromSpec(spec, { mode: mode, page: C.MODE_PAGES[mode] || "" });
  }

  function compareSaveCurrent() {
    var C = compareApi();
    if (!C) { toast("비교함 기능을 불러오지 못했어요. 새로고침해 주세요"); return false; }
    var item = compareItemForCurrent();
    if (!item) {
      toast(state.appMode === "menu" ? "먼저 메뉴를 뽑은 뒤 저장해 주세요" : "저장할 결과가 아직 없어요");
      return false;
    }
    var res = C.addItem(state.compare, item);
    if (res.duplicate) { toast("이미 비교함에 담긴 결과예요"); return false; }
    if (!res.added) { toast("저장할 결과를 만들지 못했어요"); return false; }
    state.compare = res.list;
    state.comparePicked = null;
    C.save(undefined, state.compare);
    renderCompareBox();
    positionCompareBox();
    var box = compareBoxEl;
    if (box && typeof box.scrollIntoView === "function") {
      try { scrollToEl(box, "nearest"); } catch (e) { /* 무시 */ }
    }
    toast("비교함에 저장했어요 (" + state.compare.length + "/" + C.MAX_ITEMS + ")" +
      (state.compare.length < 2 ? " · 하나 더 저장하면 나란히 비교해요" : ""));
    return true;
  }

  function compareTogglePick(id) {
    var C = compareApi();
    if (!C || !id) return false;
    if (!state.compare.some(function (x) { return x.id === id; })) return false;
    var cur = comparePickedNow().slice();
    var out = C.pickToggle(cur, id);
    if (out.limited) {
      toast("나란히 비교는 최대 " + C.MAX_COMPARE + "개까지 골라요");
      state.comparePicked = cur;
      renderCompareBox();
      return false;
    }
    state.comparePicked = out.list;
    renderCompareBox();
    return out.on;
  }

  function compareRemoveItem(id) {
    var C = compareApi();
    if (!C || !id) return false;
    var before = (state.compare || []).length;
    state.compare = C.removeItem(state.compare, id);
    if (state.compare.length === before) return false;
    if (state.comparePicked) {
      state.comparePicked = state.comparePicked.filter(function (x) { return x !== id; });
    }
    C.save(undefined, state.compare);
    renderCompareBox();
    positionCompareBox();
    return true;
  }

  function compareClearAll() {
    var C = compareApi();
    state.compare = [];
    state.comparePicked = null;
    if (C) C.save(undefined, []);
    renderCompareBox();
    toast("비교함을 비웠어요");
    return true;
  }

  /* ---------- 도구 빠른 검색·필터 (42모드 + 전용 페이지 28종) ----------
     홈 ‘뽑기 시작’ 아래의 접이식 ‘모드 찾기’ 패널. 목록·검색은 picker-core.js의
     toolSearch(부분일치·초성·키워드 동의어)가 담당하고 여기서는 화면만 그립니다. */
  function finderChipsMarkup() {
    if (!Core.toolGroups) return "";
    var cur = state.finder.group;
    return Core.toolGroups().map(function (g) {
      var on = g.id === cur;
      return '<button type="button" class="finder__chip' + (on ? " is-active" : "") + '" data-act="finder-group" data-group="' + esc(g.id) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(g.label) + "</button>";
    }).join("");
  }

  function finderListMarkup(list) {
    if (!list.length) {
      return '<li class="finder__empty" id="finder-empty">검색 결과 0건 — 다른 검색어나 갈래로 찾아보세요.</li>';
    }
    return list.map(function (e) {
      if (e.kind === "page") {
        return '<li class="finder__item finder__item--page">' +
          '<a class="finder__link" href="' + esc(e.ref) + '" data-act="finder-page">' +
            '<span class="finder__name">' + esc(e.title) + "</span>" +
            '<span class="finder__badge finder__badge--page">전용 페이지</span>' +
            '<span class="finder__desc">' + esc(e.desc) + "</span>" +
          "</a></li>";
      }
      return '<li class="finder__item">' +
        '<button type="button" class="finder__link" data-act="finder-go" data-app="' + esc(e.ref) + '">' +
          '<span class="finder__name">' + esc(e.title) + "</span>" +
          '<span class="finder__badge">도구</span>' +
          '<span class="finder__desc">' + esc(e.desc) + "</span>" +
        "</button></li>";
    }).join("");
  }

  function finderResults() {
    if (typeof Core.toolSearch !== "function") return [];
    return Core.toolSearch(state.finder.query, state.finder.group);
  }

  function renderFinder() {
    var box = $("tool-finder");
    if (!box) return;
    var f = state.finder;
    toggleClass(box, "is-open", !!f.open);
    var toggle = $("finder-toggle");
    if (toggle) {
      toggle.setAttribute("aria-expanded", f.open ? "true" : "false");
      toggle.textContent = f.open ? "접기 ▴" : "모드 찾기 ▾";
    }
    show($("finder-body"), !!f.open);
    if (!f.open) return;
    if ($("finder-chips")) html($("finder-chips"), finderChipsMarkup());
    var list = finderResults();
    var q = String(f.query == null ? "" : f.query).trim();
    var label = (typeof Core.toolGroupLabel === "function") ? Core.toolGroupLabel(f.group) : "전체";
    var countEl = $("finder-count");
    if (countEl) countEl.textContent = (q ? "‘" + q + "’ " : "") + (f.group !== "all" ? label + " " : "") + list.length + "건";
    if ($("finder-list")) html($("finder-list"), finderListMarkup(list));
  }

  function finderToggle() {
    state.finder.open = !state.finder.open;
    renderFinder();
    if (state.finder.open) {
      var q = $("finder-q");
      if (q && typeof q.focus === "function") { try { q.focus(); } catch (e) { /* 무시 */ } }
    }
    return state.finder.open;
  }

  function finderSetQuery(value) {
    state.finder.query = value == null ? "" : String(value);
    renderFinder();
  }

  function finderSetGroup(groupId) {
    state.finder.group = groupId || "all";
    renderFinder();
  }

  function finderClear() {
    state.finder.query = "";
    var q = $("finder-q");
    if (q) q.value = "";
    renderFinder();
  }

  function finderGo(mode) {
    var m = validAppMode(mode);
    state.finder.open = false;
    renderFinder();
    setAppMode(m);
    revealAppSwitch();
    return true;
  }

  /* ---------- 이벤트 ---------- */
  function closestAction(el) {
    while (el) {
      if (el.getAttribute && el.getAttribute("data-act")) return el;
      el = el.parentNode;
    }
    return null;
  }

  function onDocumentClick(event) {
    var el = closestAction(event.target);
    if (!el) return;
    var act = el.getAttribute("data-act");

    if (act === "cat") {
      setCategory(el.getAttribute("data-cat"));
    } else if (act === "app-mode") {
      setAppMode(el.getAttribute("data-app"));
      /* 펼쳐 둔 '전체 모드'에서 숨은 모드를 골랐으면 탭을 다시 접어 도구를 바로 보여 줍니다. */
      if (el.classList && el.classList.contains("app-switch__btn--extra")) {
        var switchBox = $("app-switch");
        if (switchBox && switchBox.classList && switchBox.classList.contains("is-open")) {
          toggleClass(switchBox, "is-open", false);
          renderAppMode();
        }
      }
    } else if (act === "app-more") {
      toggleAppSwitchMore();
    } else if (act === "hub-toggle") {
      toggleSeasonHub();
    } else if (act === "quick-mode") {
      setAppMode(el.getAttribute("data-app"));
      revealAppSwitch();
    } else if (act === "tool-fav-toggle") {
      toggleToolFav(state.appMode);
    } else if (act === "quick-jump") {
      if (state.appMode !== "menu") setAppMode("menu");
      jumpToSection(el.getAttribute("data-target"));
    } else if (act === "sav-copy") {
      copySavings();
    } else if (act === "meal-copy") {
      copyMeals();
    } else if (act === "meal-export") {
      exportBackupJson("meals");
    } else if (act === "meal-import") {
      openBackupPicker("meal-import-file");
    } else if (act === "meal-link") {
      shareBackupLink("meals", false);
    } else if (act === "meal-share") {
      shareBackupLink("meals", true);
    } else if (act === "meal-share-apply") {
      confirmBackupImport("meals");
    } else if (act === "meal-share-cancel") {
      cancelBackupImport("meals");
    } else if (act === "shop-export") {
      exportBackupJson("shopping");
    } else if (act === "shop-import") {
      openBackupPicker("shop-import-file");
    } else if (act === "shop-link") {
      shareBackupLink("shopping", false);
    } else if (act === "shop-share") {
      shareBackupLink("shopping", true);
    } else if (act === "shop-share-apply") {
      confirmBackupImport("shopping");
    } else if (act === "shop-share-cancel") {
      cancelBackupImport("shopping");
    } else if (act === "nut-copy") {
      copyNutrition();
    } else if (act === "cf-copy") {
      copyCaffeine();
    } else if (act === "diet-sex") {
      setDietSex(el.getAttribute("data-sex"));
    } else if (act === "diet-goal") {
      setDietGoal(el.getAttribute("data-goal"));
    } else if (act === "diet-filter") {
      setDietFilter(el.getAttribute("data-filter"));
    } else if (act === "diet-draw") {
      drawDiet();
    } else if (act === "diet-copy") {
      copyDiet();
    } else if (act === "brand-group") {
      setBrandGroup(el.getAttribute("data-group"));
    } else if (act === "brand-draw") {
      drawBrand();
    } else if (act === "brand-share") {
      copyBrand();
    } else if (act === "fridge-ing") {
      toggleFridgeIngredient(el.getAttribute("data-ing"));
    } else if (act === "fridge-reset") {
      resetFridge();
    } else if (act === "fridge-draw") {
      drawFridge();
    } else if (act === "fridge-copy") {
      copyFridge(el.getAttribute("data-id"));
    } else if (act === "fridge-more") {
      toggleFridgeMore();
    } else if (act === "lf-ing") {
      toggleLeftoverIngredient(el.getAttribute("data-ing"));
    } else if (act === "lf-reset") {
      resetLeftover();
    } else if (act === "lf-filter") {
      setLeftoverFilter(el.getAttribute("data-value"));
    } else if (act === "lf-kind") {
      setLeftoverKind(el.getAttribute("data-value"));
    } else if (act === "lf-more") {
      toggleLeftoverMore();
    } else if (act === "lf-draw") {
      drawLeftover(null);
    } else if (act === "lf-again") {
      drawLeftoverAgain();
    } else if (act === "lf-copy") {
      copyLeftover(el.getAttribute("data-id"));
    } else if (act === "filter") {
      setFilter(el.getAttribute("data-group"), el.getAttribute("data-value") || "");
    } else if (act === "theme") {
      applyTheme(el.getAttribute("data-theme"));
    } else if (act === "reset") {
      resetFilters();
    } else if (act === "mode") {
      setMode(el.getAttribute("data-mode"));
    } else if (act === "draw") {
      startRandom();
    } else if (act === "confirm") {
      confirmPick();
    } else if (act === "ate") {
      recordEaten();
    } else if (act === "dfilter") {
      setDietRule(el.getAttribute("data-key"));
    } else if (act === "dfilter-reset") {
      resetDietFilters();
    } else if (act === "share") {
      shareResult();
    } else if (act === "vote") {
      drawVote();
    } else if (act === "vote-copy") {
      copyVote();
    } else if (act === "vote-close") {
      clearVote();
    } else if (act === "course") {
      openCourse();
    } else if (act === "course-close") {
      clearCourse();
    } else if (act === "course-situation") {
      setCourseSituation(el.getAttribute("data-situation"));
    } else if (act === "course-budget") {
      setCourseBudget(el.getAttribute("data-budget"));
    } else if (act === "course-people") {
      setCoursePeople(parseInt(el.getAttribute("data-people"), 10));
    } else if (act === "course-draw") {
      drawCourse();
    } else if (act === "course-copy") {
      copyCourse();
    } else if (act === "vote-link") {
      openVoteLink();
    } else if (act === "vote-link-close") {
      clearVoteLink();
    } else if (act === "vote-pick-add") {
      addVotePickFromSelect();
    } else if (act === "vote-pick-remove") {
      removeVotePick(el.getAttribute("data-index"));
    } else if (act === "vote-pick-random") {
      fillRandomVotePicks();
    } else if (act === "vote-pick-clear") {
      clearVotePicks();
    } else if (act === "vote-link-make") {
      makeVoteLink();
    } else if (act === "vote-url-copy") {
      copyVoteUrl();
    } else if (act === "vote-link-text-copy") {
      copyVoteLinkText();
    } else if (act === "vote-pick") {
      chooseVote(el.getAttribute("data-index"));
    } else if (act === "vote-choice-copy") {
      copyVoteChoice();
    } else if (act === "vote-entry-close") {
      closeVoteEntry();
    } else if (act === "week") {
      drawWeek();
    } else if (act === "week-redraw") {
      redrawWeek(parseInt(el.getAttribute("data-index"), 10));
    } else if (act === "week-copy") {
      copyWeek();
    } else if (act === "week-close") {
      clearWeek();
    } else if (act === "weekly-draw") {
      drawWeekly();
    } else if (act === "weekly-copy") {
      copyWeekly();
    } else if (act === "weekly-close") {
      clearWeekly();
    } else if (act === "weekly-redraw") {
      redrawWeekly(parseInt(el.getAttribute("data-index"), 10));
    } else if (act.indexOf("weekly-") === 0) {
      setWeeklyOption(act.slice(7), el.getAttribute("data-value"));
    } else if (act === "nut-source" || act === "nut-kcal" || act === "nut-protein" || act === "nut-sort") {
      setNutFilter(act.slice(4), el.getAttribute("data-value"));
    } else if (act === "nut-more") {
      moreNutrition();
    } else if (act === "nut-reset") {
      resetNutrition();
    } else if (act === "sit-option") {
      setSitOption(el.getAttribute("data-value"));
    } else if (act === "sit-budget") {
      setSitBudget(el.getAttribute("data-value"));
    } else if (act === "sit-draw" || act === "sit-again") {
      drawSituation();
    } else if (act === "sit-pick") {
      pickSituationById(el.getAttribute("data-id"));
    } else if (act === "sit-copy") {
      copySituation();
    } else if (act === "sit-close") {
      clearSituation();
    } else if (act === "val-min" || act === "val-group" || act === "val-mode") {
      setValOption(act.slice(4), el.getAttribute("data-value"));
    } else if (act === "val-draw") {
      drawValue();
    } else if (act === "val-open") {
      openValueCombo(el.getAttribute("data-id"));
    } else if (act === "val-more") {
      toggleValueMore();
    } else if (act === "val-copy") {
      copyValue();
    } else if (act === "val-close") {
      closeValueCard();
    } else if (act === "shop-add-result") {
      addShopResult();
    } else if (act === "shop-add-weekly") {
      addShopWeekly();
    } else if (act === "shop-add-menu") {
      addShopFromSelect();
    } else if (act === "shop-remove-menu") {
      removeShopMenu(el.getAttribute("data-id"));
    } else if (act === "shop-remove-custom") {
      removeShopCustom(el.getAttribute("data-label"));
    } else if (act === "shop-add-custom") {
      addShopCustom();
    } else if (act === "shop-copy") {
      copyShop();
    } else if (act === "shop-clear") {
      clearShop();
    } else if (act === "shop-reset-owned") {
      resetShopOwned();
    } else if (act === "save-go-weekly") {
      goFromSavings("weekly");
    } else if (act === "save-go-value") {
      goFromSavings("value");
    } else if (act === "meal-prev") {
      setMealMonth(-1);
    } else if (act === "meal-next") {
      setMealMonth(1);
    } else if (act === "meal-today") {
      mealGoToday();
    } else if (act === "meal-day") {
      selectMealDay(el.getAttribute("data-date"));
    } else if (act === "meal-add") {
      addMealRecord();
    } else if (act === "meal-remove") {
      removeMealRecord(el.getAttribute("data-key"));
    } else if (act === "anju-alcohol" || act === "anju-people" || act === "anju-mood") {
      setAnjuOption(act.slice(5), el.getAttribute("data-value"));
    } else if (act === "anju-draw") {
      drawAnju(null);
    } else if (act === "anju-again") {
      drawAnjuAgain();
    } else if (act === "anju-copy") {
      copyAnju();
    } else if (act === "anju-vote") {
      anjuToVote();
    } else if (act === "anju-settle") {
      anjuToSettle();
    } else if (act === "cafe-sit" || act === "cafe-caffeine" || act === "cafe-budget") {
      setCafeOption(act.slice(5), el.getAttribute("data-value"));
    } else if (act === "cafe-draw") {
      drawCafe(null);
    } else if (act === "cafe-again") {
      drawCafeAgain();
    } else if (act === "cafe-copy") {
      copyCafe();
    } else if (act === "cafe-nutri") {
      toggleCafeNutri();
    } else if (act === "cafe-shop") {
      cafeToShop();
    } else if (act === "cafe-meal") {
      cafeToMeal();
    } else if (act === "dv-type") {
      setDvType(el.getAttribute("data-value"));
    } else if (act === "dv-copy") {
      copyDelivery();
    } else if (act === "dv-go-value") {
      dvGo("value");
    } else if (act === "dv-go-saving") {
      dvGo("saving");
    } else if (act === "cvs-brand" || act === "cvs-purpose" || act === "cvs-budget") {
      setCvsOption(act.slice(4), el.getAttribute("data-value"));
    } else if (act === "cvs-draw") {
      drawCvs(null);
    } else if (act === "cvs-again") {
      drawCvsAgain();
    } else if (act === "cvs-copy") {
      copyCvs();
    } else if (act === "cvs-shop") {
      cvsToShop();
    } else if (act === "cvs-meal") {
      cvsToMeal();
    } else if (act === "party-food") {
      setPartyFood(el.getAttribute("data-value"));
    } else if (act === "party-mode") {
      setPartyMode(el.getAttribute("data-value"));
    } else if (act === "party-copy") {
      copyParty();
    } else if (act === "party-settle") {
      partyToSettle();
    } else if (act === "hm-menu") {
      setHmMenu(el.getAttribute("data-value"));
    } else if (act === "hm-copy") {
      copyHm();
    } else if (act === "hm-shop") {
      hmToShop();
    } else if (act === "hm-saving") {
      hmToSaving();
    } else if (act === "sf-restr") {
      toggleSfRestr(el.getAttribute("data-value"));
    } else if (act === "sf-sit") {
      setSfSituation(el.getAttribute("data-value"));
    } else if (act === "sf-draw") {
      drawSafe(null);
    } else if (act === "sf-again") {
      drawSafeAgain();
    } else if (act === "sf-copy") {
      copySafe();
    } else if (act === "mp-theme" || act === "mp-period" || act === "mp-people") {
      setMpOption(act.slice(3), el.getAttribute("data-value"));
    } else if (act === "mp-copy") {
      copyMp();
    } else if (act === "mp-shop") {
      mpToShop();
    } else if (act === "cf-group") {
      setCfGroup(el.getAttribute("data-value"));
    } else if (act === "cf-add") {
      addCaffeine(el.getAttribute("data-id"));
    } else if (act === "cf-dec") {
      removeCaffeine(el.getAttribute("data-id"));
    } else if (act === "cf-reset") {
      resetCaffeine();
    } else if (act === "wo-menu") {
      setWoMenu(el.getAttribute("data-value"));
    } else if (act === "wo-copy") {
      copyWo();
    } else if (act === "sb-level") {
      setSoloLevel(el.getAttribute("data-value"));
    } else if (act === "sb-mood") {
      setSoloMood(el.getAttribute("data-value"));
    } else if (act === "sb-budget") {
      setSoloBudget(el.getAttribute("data-value"));
    } else if (act === "sb-draw") {
      drawSolo(null);
    } else if (act === "sb-again") {
      drawSoloAgain();
    } else if (act === "sb-copy") {
      copySolo();
    } else if (act === "sb-meal") {
      soloToMeal();
    } else if (act === "ng-sit") {
      setNightSituation(el.getAttribute("data-value"));
    } else if (act === "ng-place") {
      setNightPlace(el.getAttribute("data-value"));
    } else if (act === "ng-budget") {
      setNightBudget(el.getAttribute("data-value"));
    } else if (act === "ng-draw") {
      drawNight(null);
    } else if (act === "ng-again") {
      drawNightAgain();
    } else if (act === "ng-copy") {
      copyNight();
    } else if (act === "ng-meal") {
      nightToMeal();
    } else if (act === "sp-alt") {
      setSpMenu(el.getAttribute("data-id"));
    } else if (act === "sp-copy") {
      copySpike();
    } else if (act === "of-type") {
      setOfType(el.getAttribute("data-value"));
    } else if (act === "of-prep") {
      setOfPrep(parseInt(el.getAttribute("data-value"), 10));
    } else if (act === "of-budget") {
      setOfBudget(el.getAttribute("data-value"));
    } else if (act === "of-draw") {
      drawOfficeValue(null);
    } else if (act === "of-again") {
      drawOfficeValueAgain();
    } else if (act === "of-copy") {
      copyOffice();
    } else if (act === "wp-meal" || act === "wp-style" || act === "wp-budget") {
      setWpOption(act.slice(3), el.getAttribute("data-value"));
    } else if (act === "wp-draw") {
      drawWeekplan();
    } else if (act === "wp-redraw") {
      redrawWeekplan(parseInt(el.getAttribute("data-index"), 10));
    } else if (act === "wp-copy") {
      copyWeekplan();
    } else if (act === "wp-close") {
      clearWeekplan();
    } else if (act === "wp-shop" || act === "shop-add-weekplan") {
      addShopWeekplan();
    } else if (act === "cp-pickup-type") {
      setCpPickupType(el.getAttribute("data-value"));
    } else if (act === "cp-coupon-type") {
      setCpCouponType(el.getAttribute("data-index"), el.getAttribute("data-value"));
    } else if (act === "cp-add") {
      addCpCoupon();
    } else if (act === "cp-remove") {
      removeCpCoupon(el.getAttribute("data-index"));
    } else if (act === "cp-copy") {
      copyCoupon();
    } else if (act === "ex-add-preset") {
      addExpiryPreset(el.getAttribute("data-id"));
    } else if (act === "ex-remove") {
      removeExpiryItem(el.getAttribute("data-id"));
    } else if (act === "ex-storage") {
      setExpiryStorage(el.getAttribute("data-id"), el.getAttribute("data-value"));
    } else if (act === "ex-custom-storage") {
      setExCustomField("storage", el.getAttribute("data-value"));
    } else if (act === "ex-custom-add") {
      addExpiryCustom();
    } else if (act === "ex-copy") {
      copyExpiry();
    } else if (act === "ex-backup") {
      copyExpiryBackup();
    } else if (act === "ex-import") {
      importExpiryBackup();
    } else if (act === "ex-clear") {
      clearExpiry();
    } else if (act === "ex-recipe-copy") {
      copyExpiryRecipe(el.getAttribute("data-id"));
    } else if (act === "ex-to-leftover") {
      openLeftoverFromExpiry();
    } else if (act === "mb-budget") {
      setMbBudgetChip(el.getAttribute("data-value"));
    } else if (act === "mb-from-meals") {
      mbFromMeals();
    } else if (act === "mb-calc") {
      renderMonthBudget();
      toast("이번 달 페이스와 한도 안 메뉴를 다시 계산했어요");
    } else if (act === "mb-more") {
      moreMonthBudget();
    } else if (act === "mb-copy") {
      copyMonthBudget();
    } else if (act === "se-month") {
      setSeMonth(el.getAttribute("data-value"));
    } else if (act === "se-copy") {
      copySeasonal();
    } else if (act === "se-shop") {
      seToShop();
    } else if (act === "al-sex") {
      setAlSex(el.getAttribute("data-value"));
    } else if (act === "al-hours") {
      setAlHours(el.getAttribute("data-value"));
    } else if (act === "al-drink-plus") {
      changeAlDrink(el.getAttribute("data-id"), 1);
    } else if (act === "al-drink-minus") {
      changeAlDrink(el.getAttribute("data-id"), -1);
    } else if (act === "al-reset") {
      resetAlcohol();
    } else if (act === "al-copy") {
      copyAlcohol();
    } else if (act === "al-to-anju") {
      alToAnju();
    } else if (act === "al-to-night") {
      alToNight();
    } else if (act === "dp-people-minus") {
      setDpPeople(-1);
    } else if (act === "dp-people-plus") {
      setDpPeople(1);
    } else if (act === "dp-drink") {
      setDpDrink(el.getAttribute("data-person"));
    } else if (act === "dp-attend") {
      setDpAttend(el.getAttribute("data-person"), el.getAttribute("data-round"));
    } else if (act === "dp-round-on") {
      setDpRoundOn(el.getAttribute("data-round"));
    } else if (act === "dp-preset") {
      addDpPreset(el.getAttribute("data-id"));
    } else if (act === "dp-copy") {
      copySplitbill();
    } else if (act === "dp-reset") {
      resetSplitbill();
    } else if (act === "fg-tab") {
      setFgTab(el.getAttribute("data-value"));
    } else if (act === "fg-cat") {
      setFgCat(el.getAttribute("data-value"));
    } else if (act === "fg-key") {
      setFgKey(el.getAttribute("data-value"));
    } else if (act === "fg-clear") {
      clearFgQuery();
    } else if (act === "fg-copy") {
      copyFoodguide();
    } else if (act === "uc-unit") {
      setUcUnit(el.getAttribute("data-value"));
    } else if (act === "uc-ing") {
      setUcIngredient(el.getAttribute("data-value"));
    } else if (act === "uc-copy") {
      copyUnitconv();
    } else if (act === "tm-group") {
      tmSetGroup(el.getAttribute("data-value"));
    } else if (act === "tm-preset") {
      tmSetPreset(el.getAttribute("data-value"));
    } else if (act === "tm-doneness") {
      tmSetDoneness(el.getAttribute("data-value"));
    } else if (act === "tm-heat") {
      tmSetHeat(el.getAttribute("data-value"));
    } else if (act === "tm-start") {
      tmStart();
    } else if (act === "tm-pause") {
      tmPause();
    } else if (act === "tm-reset") {
      tmReset();
    } else if (act === "tm-beep") {
      testTmBeep();
    } else if (act === "tm-copy") {
      copyTimer();
    } else if (act === "sl-people-minus") {
      stepSlPeople(-1);
    } else if (act === "sl-people-plus") {
      stepSlPeople(1);
    } else if (act === "sl-preset") {
      setSlPreset(el.getAttribute("data-value"));
    } else if (act === "sl-dish") {
      toggleSlDish(el.getAttribute("data-value"));
    } else if (act === "sl-reset") {
      resetSeollal();
    } else if (act === "sl-copy") {
      copySeollal();
    } else if (act === "mc-group") {
      setMcGroup(el.getAttribute("data-value"));
    } else if (act === "mc-key") {
      setMcKey(el.getAttribute("data-value"));
    } else if (act === "mc-clear") {
      clearMcQuery();
    } else if (act === "mc-people-minus") {
      stepMcPeople(-1);
    } else if (act === "mc-people-plus") {
      stepMcPeople(1);
    } else if (act === "mc-copy") {
      copyMeatcut();
    } else if (act === "ws-group") {
      setWsGroup(el.getAttribute("data-value"));
    } else if (act === "ws-key") {
      setWsKey(el.getAttribute("data-value"));
    } else if (act === "ws-clear") {
      clearWsQuery();
    } else if (act === "ws-reset") {
      resetWaste();
    } else if (act === "ws-copy") {
      copyWaste();
    } else if (act === "pt-goal") {
      setPtGoal(el.getAttribute("data-value"));
    } else if (act === "pt-group") {
      setPtGroup(el.getAttribute("data-value"));
    } else if (act === "pt-weight-minus") {
      stepPtWeight(-1);
    } else if (act === "pt-weight-plus") {
      stepPtWeight(1);
    } else if (act === "pt-reset") {
      resetProtein();
    } else if (act === "pt-copy") {
      copyProtein();
    } else if (act === "tool-fav-remove") {
      removeToolFav(el.getAttribute("data-app"));
    } else if (act === "tool-recent-remove") {
      removeRecentTool(el.getAttribute("data-app"));
    } else if (act === "recent-clear") {
      clearRecentTools();
    } else if (act === "hk-group") {
      setHkGroup(el.getAttribute("data-value"));
    } else if (act === "hk-preset") {
      setHkPreset(el.getAttribute("data-value"));
    } else if (act === "hk-weight-minus") {
      stepHkWeight(-1);
    } else if (act === "hk-weight-plus") {
      stepHkWeight(1);
    } else if (act === "hk-plus") {
      stepHkFood(el.getAttribute("data-value"), 1);
    } else if (act === "hk-minus") {
      stepHkFood(el.getAttribute("data-value"), -1);
    } else if (act === "hk-remove") {
      removeHkFood(el.getAttribute("data-value"));
    } else if (act === "hk-reset") {
      resetHolidayKcal();
    } else if (act === "hk-copy") {
      copyHolidayKcal();
    } else if (act === "rh-app") {
      setRhAppliance(el.getAttribute("data-value"));
    } else if (act === "rh-state") {
      setRhState(el.getAttribute("data-value"));
    } else if (act === "rh-group") {
      setRhGroup(el.getAttribute("data-value"));
    } else if (act === "rh-food") {
      setRhFood(el.getAttribute("data-value"));
    } else if (act === "rh-reset") {
      resetReheat();
    } else if (act === "rh-copy") {
      copyReheat();
    } else if (act === "gs-budget-minus") {
      stepGsBudget(-10000);
    } else if (act === "gs-budget-plus") {
      stepGsBudget(10000);
    } else if (act === "gs-preset") {
      setGsPreset(el.getAttribute("data-value"));
    } else if (act === "gs-reset") {
      resetGiftset();
    } else if (act === "gs-copy") {
      copyGiftset();
    } else if (act === "dr-sex") {
      drSet("sex", el.getAttribute("data-value"));
    } else if (act === "dr-drink") {
      drSet("drink", el.getAttribute("data-value"));
    } else if (act === "dr-goal") {
      drSet("goal", el.getAttribute("data-value"));
    } else if (act === "dr-week-minus") {
      stepDr("perWeek", -1);
    } else if (act === "dr-week-plus") {
      stepDr("perWeek", 1);
    } else if (act === "dr-session-minus") {
      stepDr("perSession", -1);
    } else if (act === "dr-session-plus") {
      stepDr("perSession", 1);
    } else if (act === "dr-price-preset") {
      drSet("pricePerSession", el.getAttribute("data-value"));
    } else if (act === "dr-reset") {
      resetSober();
    } else if (act === "dr-copy") {
      copySober();
    } else if (act === "cy-style") {
      setCyStyle(el.getAttribute("data-value"));
    } else if (act === "cy-people-minus") {
      stepCyPeople(-1);
    } else if (act === "cy-people-plus") {
      stepCyPeople(1);
    } else if (act === "cy-check") {
      toggleCyCheck(el.getAttribute("data-id"));
    } else if (act === "cy-reset") {
      resetCharye();
    } else if (act === "cy-copy") {
      copyCharye();
    } else if (act === "hl-item") {
      hlToggleItem(el.getAttribute("data-id"));
    } else if (act === "hl-preset") {
      hlPreset(el.getAttribute("data-id"));
    } else if (act === "hl-feat") {
      hlFeat(el.getAttribute("data-id"));
    } else if (act === "hl-kind") {
      setHlKind(el.getAttribute("data-value"));
    } else if (act === "hl-draw") {
      hlDraw(state.hl.pick);
    } else if (act === "hl-reset") {
      resetHleft();
    } else if (act === "hl-copy") {
      copyHleft();
    } else if (act === "so-preset") {
      soupSetPreset(el.getAttribute("data-id"));
    } else if (act === "so-spice") {
      soupSetSpice(el.getAttribute("data-value"));
    } else if (act === "so-broth") {
      soupSetBroth(el.getAttribute("data-value"));
    } else if (act === "so-people-minus") {
      soupStepPeople(-1);
    } else if (act === "so-people-plus") {
      soupStepPeople(1);
    } else if (act === "so-pick") {
      soupPickMenu(el.getAttribute("data-id"));
    } else if (act === "so-draw") {
      soupDraw();
    } else if (act === "so-check") {
      soupToggleCheck(el.getAttribute("data-name"));
    } else if (act === "so-reset") {
      soupReset();
    } else if (act === "so-copy") {
      soupCopy();
    } else if (act === "rm-preset") {
      ramenSetPreset(el.getAttribute("data-id"));
    } else if (act === "rm-base") {
      ramenSetBase(el.getAttribute("data-value"));
    } else if (act === "rm-powder") {
      ramenSetPowder(el.getAttribute("data-value"));
    } else if (act === "rm-intake") {
      ramenSetIntake(el.getAttribute("data-value"));
    } else if (act === "rm-top") {
      ramenToggleTop(el.getAttribute("data-value"));
    } else if (act === "rm-draw") {
      ramenDraw();
    } else if (act === "rm-reset") {
      ramenReset();
    } else if (act === "rm-copy") {
      ramenCopy();
    } else if (act === "sg-preset") {
      seasoningSetPreset(el.getAttribute("data-id"));
    } else if (act === "sg-dish") {
      seasoningSetDish(el.getAttribute("data-value"));
    } else if (act === "sg-taste") {
      seasoningSetTaste(el.getAttribute("data-value"));
    } else if (act === "sg-unit") {
      seasoningSetUnit(el.getAttribute("data-value"));
    } else if (act === "sg-people-minus") {
      seasoningStepPeople(-1);
    } else if (act === "sg-people-plus") {
      seasoningStepPeople(1);
    } else if (act === "sg-check") {
      seasoningToggleCheck(el.getAttribute("data-key"));
    } else if (act === "sg-draw") {
      seasoningDraw();
    } else if (act === "sg-reset") {
      seasoningReset();
    } else if (act === "sg-copy") {
      seasoningCopy();
    } else if (act === "af-preset") {
      afSetPreset(el.getAttribute("data-id"));
    } else if (act === "af-group") {
      afSetGroup(el.getAttribute("data-value"));
    } else if (act === "af-food") {
      afSetFood(el.getAttribute("data-value"));
    } else if (act === "af-thickness") {
      afSetThickness(el.getAttribute("data-value"));
    } else if (act === "af-servings-minus") {
      afStepServings(-1);
    } else if (act === "af-servings-plus") {
      afStepServings(1);
    } else if (act === "af-device") {
      afSetDevice(el.getAttribute("data-value"));
    } else if (act === "af-draw") {
      afDraw();
    } else if (act === "af-reset") {
      afReset();
    } else if (act === "af-copy") {
      afCopy();
    } else if (act === "up-preset") {
      upSetPreset(el.getAttribute("data-id"));
    } else if (act === "up-unit") {
      upSetUnit(el.getAttribute("data-value"));
    } else if (act === "up-reset") {
      upReset();
    } else if (act === "up-copy") {
      upCopy();
    } else if (act === "rc-preset") {
      rcSetPreset(el.getAttribute("data-id"));
    } else if (act === "rc-group") {
      rcSetGroup(el.getAttribute("data-value"));
    } else if (act === "rc-grain") {
      rcSetGrain(el.getAttribute("data-value"));
    } else if (act === "rc-tool") {
      rcSetTool(el.getAttribute("data-value"));
    } else if (act === "rc-soak") {
      rcSetSoaked(el.getAttribute("data-value"));
    } else if (act === "rc-servings-step") {
      rcStepServings(el.getAttribute("data-delta"));
    } else if (act === "rc-reset") {
      rcReset();
    } else if (act === "rc-copy") {
      rcCopy();
    } else if (act === "br-preset") {
      brSetPreset(el.getAttribute("data-id"));
    } else if (act === "br-group") {
      brSetGroup(el.getAttribute("data-value"));
    } else if (act === "br-broth") {
      brSetBroth(el.getAttribute("data-value"));
    } else if (act === "br-strength") {
      brSetStrength(el.getAttribute("data-value"));
    } else if (act === "br-servings-step") {
      brStepServings(el.getAttribute("data-delta"));
    } else if (act === "br-reset") {
      brReset();
    } else if (act === "br-copy") {
      brCopy();
    } else if (act === "df-preset") {
      dfSetPreset(el.getAttribute("data-id"));
    } else if (act === "df-group") {
      dfSetGroup(el.getAttribute("data-value"));
    } else if (act === "df-food") {
      dfSetFood(el.getAttribute("data-value"));
    } else if (act === "df-method") {
      dfSetMethod(el.getAttribute("data-value"));
    } else if (act === "df-weight-step") {
      dfStepWeight(el.getAttribute("data-delta"));
    } else if (act === "df-weight-quick") {
      dfSetWeight(el.getAttribute("data-value"));
    } else if (act === "df-reset") {
      dfReset();
    } else if (act === "df-copy") {
      dfCopy();
    } else if (act === "mw-preset") {
      mwSetPreset(el.getAttribute("data-id"));
    } else if (act === "mw-from") {
      mwSetFrom(el.getAttribute("data-value"));
    } else if (act === "mw-to") {
      mwSetTo(el.getAttribute("data-value"));
    } else if (act === "mw-round") {
      mwSetRound(el.getAttribute("data-value"));
    } else if (act === "mw-time-quick") {
      mwSetTimeQuick(el.getAttribute("data-value"));
    } else if (act === "mw-reset") {
      mwReset();
    } else if (act === "mw-copy") {
      mwCopy();
    } else if (act === "cb-preset") {
      cbSetPreset(el.getAttribute("data-id"));
    } else if (act === "cb-method") {
      cbSetMethod(el.getAttribute("data-value"));
    } else if (act === "cb-strength") {
      cbSetStrength(el.getAttribute("data-value"));
    } else if (act === "cb-basis") {
      cbSetBasis(el.getAttribute("data-value"));
    } else if (act === "cb-servings-step") {
      cbStepServings(el.getAttribute("data-delta"));
    } else if (act === "cb-beans-step") {
      cbStepBeans(el.getAttribute("data-delta"));
    } else if (act === "cb-yield-step") {
      cbStepYield(el.getAttribute("data-delta"));
    } else if (act === "cb-servings-quick") {
      cbSetServings(el.getAttribute("data-value"));
    } else if (act === "cb-beans-quick") {
      cbSetBeans(el.getAttribute("data-value"));
    } else if (act === "cb-yield-quick") {
      cbSetYield(el.getAttribute("data-value"));
    } else if (act === "cb-reset") {
      cbReset();
    } else if (act === "cb-copy") {
      cbCopy();
    } else if (act === "pa-preset") {
      paSetPreset(el.getAttribute("data-id"));
    } else if (act === "pa-shape") {
      paSetShape(el.getAttribute("data-value"));
    } else if (act === "pa-style") {
      paSetStyle(el.getAttribute("data-value"));
    } else if (act === "pa-doneness") {
      paSetDoneness(el.getAttribute("data-value"));
    } else if (act === "pa-water") {
      paSetWater(el.getAttribute("data-value"));
    } else if (act === "pa-servings-step") {
      paStepServings(el.getAttribute("data-delta"));
    } else if (act === "pa-servings-quick") {
      paSetServings(el.getAttribute("data-value"));
    } else if (act === "pa-timer-start") {
      paTimerStart();
    } else if (act === "pa-timer-pause") {
      paTimerPause();
    } else if (act === "pa-timer-reset") {
      paTimerReset();
    } else if (act === "pa-reset") {
      paReset();
    } else if (act === "pa-copy") {
      paCopy();
    } else if (act === "pk-preset") {
      pkSetPreset(el.getAttribute("data-id"));
    } else if (act === "pk-tab") {
      pkSetTab(el.getAttribute("data-value"));
    } else if (act === "pk-pratio") {
      pkSetPRatio(el.getAttribute("data-value"));
    } else if (act === "pk-pacid") {
      pkSetPAcid(el.getAttribute("data-value"));
    } else if (act === "pk-jratio") {
      pkSetJRatio(el.getAttribute("data-value"));
    } else if (act === "pk-bmode") {
      pkSetBReverse(el.getAttribute("data-value") === "rev");
    } else if (act === "pk-quick") {
      pkQuickSet(el.getAttribute("data-kind"), el.getAttribute("data-value"));
    } else if (act === "pk-pwater-step") {
      pkStepPWater(el.getAttribute("data-delta"));
    } else if (act === "pk-jweight-step") {
      pkStepJWeight(el.getAttribute("data-delta"));
    } else if (act === "pk-bwater-step") {
      pkStepBWater(el.getAttribute("data-delta"));
    } else if (act === "pk-bsalt-step") {
      pkStepBSalt(el.getAttribute("data-delta"));
    } else if (act === "pk-reset") {
      pkReset();
    } else if (act === "pk-copy") {
      pkCopy();
    } else if (act === "bp-preset") {
      bpSetPreset(el.getAttribute("data-id"));
    } else if (act === "bp-shape") {
      bpSetShape(el.getAttribute("data-side"), el.getAttribute("data-value"));
    } else if (act === "bp-hosu") {
      bpSetHosu(el.getAttribute("data-side"), el.getAttribute("data-value"));
    } else if (act === "bp-hmode") {
      bpSetHeightMode(el.getAttribute("data-value"));
    } else if (act === "bp-quick") {
      bpSetField(el.getAttribute("data-field"), el.getAttribute("data-value"));
    } else if (act === "bp-step") {
      bpStep(el.getAttribute("data-field"), el.getAttribute("data-delta"));
    } else if (act === "bp-reset") {
      bpReset();
    } else if (act === "bp-copy") {
      bpCopy();
    } else if (act === "ladder") {
      drawLadder();
    } else if (act === "ladder-size") {
      setLadderSize(parseInt(el.getAttribute("data-size"), 10));
    } else if (act === "ladder-start") {
      playLadder(parseInt(el.getAttribute("data-index"), 10));
    } else if (act === "ladder-show-all") {
      showAllLadder();
    } else if (act === "ladder-copy") {
      copyLadder();
    } else if (act === "ladder-menus") {
      refreshLadderMenus();
    } else if (act === "ladder-close") {
      clearLadder();
    } else if (act === "roulette") {
      drawRoulette();
    } else if (act === "roulette-size") {
      setRouletteSize(parseInt(el.getAttribute("data-size"), 10));
    } else if (act === "roulette-kind") {
      setRouletteKind(el.getAttribute("data-kind"));
    } else if (act === "roulette-spin") {
      spinRoulette();
    } else if (act === "roulette-copy") {
      copyRoulette();
    } else if (act === "roulette-close") {
      clearRoulette();
    } else if (act === "settle") {
      openSettle();
    } else if (act === "settle-close") {
      clearSettle();
    } else if (act === "settle-mode") {
      setSettleMode(el.getAttribute("data-mode"));
    } else if (act === "settle-people") {
      setSettlePeople(parseInt(el.getAttribute("data-people"), 10));
    } else if (act === "settle-draw") {
      drawSettle();
    } else if (act === "settle-copy") {
      copySettle();
    } else if (act === "compare-save") {
      compareSaveCurrent();
    } else if (act === "compare-remove") {
      compareRemoveItem(el.getAttribute("data-id"));
    } else if (act === "compare-clear") {
      compareClearAll();
    } else if (act === "compare-pick") {
      compareTogglePick(el.getAttribute("data-id"));
    } else if (act === "finder-toggle") {
      finderToggle();
    } else if (act === "finder-clear") {
      finderClear();
    } else if (act === "finder-group") {
      finderSetGroup(el.getAttribute("data-group"));
    } else if (act === "finder-go") {
      finderGo(el.getAttribute("data-app"));
    } else if (act === "save-card") {
      saveResultCard();
    } else if (act === "share-image") {
      saveShareImage(el.getAttribute("data-share-mode") || "", el.getAttribute("data-share-preview") || "");
    } else if (act === "cup-start") {
      startCup();
    } else if (act === "cup-pick") {
      chooseSide(parseInt(el.getAttribute("data-side"), 10) === 1 ? 1 : 0);
    } else if (act === "cup-undo") {
      undoChoice();
    } else if (act === "cup-quit") {
      quitCup();
    } else if (act === "cup-restart") {
      startCup();
    } else if (act === "history-clear") {
      clearHistory();
    } else if (act === "fav-toggle") {
      toggleFav(el.getAttribute("data-cat") || state.categoryId, el.getAttribute("data-id"));
    } else if (act === "fav-remove") {
      removeFav(el.getAttribute("data-cat"), el.getAttribute("data-id"));
    } else if (act === "fav-open") {
      openSavedItem(el.getAttribute("data-cat"), el.getAttribute("data-id"));
    } else if (act === "fav-draw") {
      drawFromFavorites();
    } else if (act === "fav-clear") {
      clearFavorites();
    } else if (act === "panel-tab") {
      setPanelTab(el.getAttribute("data-tab"));
    } else if (act === "history-item") {
      var catId = el.getAttribute("data-cat");
      var itemId = el.getAttribute("data-id");
      var item = Core.itemById(catId, itemId);
      var cat = Core.categoryById(catId);
      if (!item || !cat) return;
      if (catId !== state.categoryId) setCategory(catId, { keepResult: true });
      state.confirmedKey = catId + ":" + itemId;
      showResult(item, { category: cat, confirmed: true, scroll: true });
      updateUrl(itemId);
    }
    syncCoupangReco();
    syncResumeAfterAction();
  }

  /* 출발 칸 이름·도착 메뉴를 직접 고쳤을 때 (칸을 벗어나면 적용) */
  function onDocumentChange(event) {
    var el = closestAction(event && event.target);
    if (!el) return;
    var act = el.getAttribute("data-act");
    if (act === "ladder-person") setLadderPerson(el.getAttribute("data-index"), el.value);
    else if (act === "ladder-menu") setLadderMenu(el.getAttribute("data-index"), el.value);
    else if (act === "roulette-person") setRoulettePerson(el.getAttribute("data-index"), el.value);
    else if (act === "settle-person") setSettlePerson(el.getAttribute("data-index"), el.value);
    else if (act === "diet-input") setDietField(el.getAttribute("data-field"), el.value);
    else if (act === "diet-activity") setDietActivity(el.value);
    else if (act === "nut-query") {
      state.nutQuery = el.value || "";
      state.nutPage = 1;
      renderNutrition();
    }
    else if (act === "val-min-input") setValMinInput(el.value);
    else if (act === "shop-check") setShopOwned(el.getAttribute("data-id"), el.checked);
    else if (act === "save-input") setSavField(el.getAttribute("data-field"), el.value);
    else if (act === "dv-input") setDvField(el.getAttribute("data-field"), el.value, el);
    else if (act === "party-input") setPartyField(el.getAttribute("data-field"), el.value, el);
    else if (act === "hm-input") setHmField(el.getAttribute("data-field"), el.value, el);
    else if (act === "hm-custom") setHmCustomName(el.value);
    else if (act === "meal-add-date") setMealAddDate(el.value);
    else if (act === "meal-import-file" || act === "shop-import-file") readBackupFile(el);
    else if (act === "wo-input") setWoField(el.getAttribute("data-field"), el.value);
    else if (act === "sp-menu") setSpMenu(el.value);
    else if (act === "of-input") setOfField(el.getAttribute("data-field"), el.value);
    else if (act === "wp-input") { if (!setWpBudget(el.value)) el.value = state.wp.budget; }
    else if (act === "cp-input") { if (!setCpField(el.getAttribute("data-field"), el.value)) el.value = state.cp[el.getAttribute("data-field")]; }
    else if (act === "cp-coupon-input") setCpCouponField(el.getAttribute("data-index"), el.getAttribute("data-field"), el.value);
    else if (act === "ex-bought") setExpiryBought(el.getAttribute("data-id"), el.value);
    else if (act === "ex-custom-input") setExCustomField(el.getAttribute("data-field"), el.value);
    else if (act === "ex-backup-input") state.exBackupText = el.value;
    else if (act === "mb-input") { if (!setMbField(el.getAttribute("data-field"), el.value)) renderMonthBudget(); }
    else if (act === "al-weight") { if (!setAlWeight(el.value)) renderAlcohol(); }
    else if (act === "dp-amount") {
      setDpAmount(el.getAttribute("data-round"), el.getAttribute("data-kind"), el.value);
      var dpR = parseInt(el.getAttribute("data-round"), 10);
      var dpK = el.getAttribute("data-kind");
      if (dpR >= 0 && dpR < 3 && state.dp.rounds[dpR]) el.value = state.dp.rounds[dpR][dpK] || "";
    }
    else if (act === "dp-name") { el.value = String(state.dp.names[parseInt(el.getAttribute("data-person"), 10)] || ""); }
    else if (act === "uc-amount" || act === "uc-from" || act === "uc-to") {
      var ucf = act === "uc-amount" ? "amount" : (act === "uc-from" ? "fromServings" : "toServings");
      if (!setUcField(ucf, el.value)) el.value = state.uc[ucf];
    }
    else if (act === "sl-people") { if (!setSlPeople(el.value)) el.value = state.sl.people; }
    else if (act === "mc-people") { if (!setMcPeople(el.value)) el.value = state.mc.people; }
    else if (act === "ws-query") setWsQuery(el.value);
    else if (act === "pt-weight") { if (!setPtWeight(el.value)) el.value = state.pt.weight; }
    else if (act === "hk-weight") { if (!setHkWeight(el.value)) el.value = state.hk.weight; }
    else if (act === "gs-cat") gsEditSlot(el.getAttribute("data-slot"), "cat", el.value);
    else if (act === "gs-budget") { if (!setGsBudget(el.value)) el.value = state.gs.budget; }
    else if (act === "dr-week") { if (!drSet("perWeek", el.value)) el.value = state.dr.perWeek; }
    else if (act === "dr-session") { if (!drSet("perSession", el.value)) el.value = state.dr.perSession; }
    else if (act === "dr-price") { if (!drSet("pricePerSession", el.value)) el.value = state.dr.pricePerSession; }
    else if (act === "cy-people") { if (!setCyPeople(el.value)) el.value = state.cy.people; }
    else if (act === "so-people") { if (!soupSetPeople(el.value)) el.value = state.su.people; }
    else if (act === "sg-people") { if (!seasoningSetPeople(el.value)) el.value = state.sg.people; }
    else if (act === "af-servings") { if (!afSetServings(el.value)) el.value = state.af.servings; }
    else if (act === "af-temp") { if (!afSetTemp(el.value)) el.value = state.af.temp; }
    else if (act === "af-time") { if (!afSetTime(el.value)) el.value = state.af.time; }
    else if (act === "up-name") upEditSlot(el.getAttribute("data-slot"), "name", el.value);
    else if (act === "up-price" || act === "up-amount" || act === "up-bundle" || act === "up-discount") {
      upEditSlot(el.getAttribute("data-slot"), act.slice(3), el.value);
      upSyncField(el);
    } else if (act === "rc-servings") { if (!rcSetServings(el.value)) el.value = state.rc.servings; }
    else if (act === "br-servings") { if (!brSetServings(el.value)) el.value = state.br.servings; }
    else if (act === "df-weight") { if (!dfSetWeight(el.value)) el.value = state.df.weight; }
    else if (act === "mw-minutes") { if (!mwSetMinutes(el.value)) el.value = state.mw.minutes; }
    else if (act === "mw-seconds") { if (!mwSetSeconds(el.value)) el.value = state.mw.seconds; }
    else if (act === "cb-servings") { if (!cbSetServings(el.value)) el.value = state.cb.servings; }
    else if (act === "cb-beans") { if (!cbSetBeans(el.value)) el.value = state.cb.beans; }
    else if (act === "cb-yield") { if (!cbSetYield(el.value)) el.value = state.cb.yieldMl; }
    else if (act === "pa-servings") { if (!paSetServings(el.value)) el.value = state.ps.servings; }
    else if (act === "pk-pwater") { if (!pkSetPWater(el.value)) el.value = state.pk.pWater; }
    else if (act === "pk-jweight") { if (!pkSetJWeight(el.value)) el.value = state.pk.jWeight; }
    else if (act === "pk-bwater") { if (!pkSetBWater(el.value)) el.value = state.pk.bWater; }
    else if (act === "pk-bsalt") { if (!pkSetBSalt(el.value)) el.value = state.pk.bSalt; }
    else if (act === "bp-input") { if (!bpSetField(el.getAttribute("data-field"), el.value)) el.value = state.bp[el.getAttribute("data-field")]; }
    syncCoupangReco();
    syncResumeAfterAction();
  }

  /* 숫자를 입력하는 동안에도 계산 결과가 바로 바뀌도록 */
  function onDocumentInput(event) {
    if (!event || !event.target) return;
    var el = closestAction(event.target);
    if (!el) return;
    var act = el.getAttribute("data-act");
    if (act === "diet-input") setDietField(el.getAttribute("data-field"), event.target.value);
    else if (act === "diet-activity") setDietActivity(event.target.value);
    else if (act === "settle-total") setSettleTotal(event.target.value);
    else if (act === "nut-query") {
      state.nutQuery = event.target.value || "";
      state.nutPage = 1;
      renderNutrition();
    }
    else if (act === "val-min-input") setValMinInput(event.target.value);
    else if (act === "save-input") setSavField(event.target.getAttribute("data-field"), event.target.value);
    else if (act === "dv-input") setDvField(event.target.getAttribute("data-field"), event.target.value, event.target);
    else if (act === "party-input") setPartyField(event.target.getAttribute("data-field"), event.target.value, event.target);
    else if (act === "hm-input") setHmField(event.target.getAttribute("data-field"), event.target.value, event.target);
    else if (act === "hm-custom") setHmCustomName(event.target.value);
    else if (act === "wo-input") setWoField(event.target.getAttribute("data-field"), event.target.value);
    else if (act === "of-input") setOfField(event.target.getAttribute("data-field"), event.target.value);
    else if (act === "wp-input") setWpBudget(event.target.value);
    else if (act === "cp-input") setCpField(event.target.getAttribute("data-field"), event.target.value);
    else if (act === "cp-coupon-input") setCpCouponField(event.target.getAttribute("data-index"), event.target.getAttribute("data-field"), event.target.value);
    else if (act === "ex-custom-input") setExCustomField(event.target.getAttribute("data-field"), event.target.value);
    else if (act === "ex-bought") setExpiryBought(event.target.getAttribute("data-id"), event.target.value);
    else if (act === "ex-backup-input") state.exBackupText = event.target.value;
    else if (act === "mb-input") setMbField(event.target.getAttribute("data-field"), event.target.value);
    else if (act === "al-weight") setAlWeight(event.target.value);
    else if (act === "fg-query") setFgQuery(event.target.value);
    else if (act === "uc-amount") setUcField("amount", event.target.value);
    else if (act === "uc-from") setUcField("fromServings", event.target.value);
    else if (act === "uc-to") setUcField("toServings", event.target.value);
    else if (act === "sl-people") setSlPeople(event.target.value);
    else if (act === "mc-query") setMcQuery(event.target.value);
    else if (act === "mc-people") setMcPeople(event.target.value);
    else if (act === "ws-query") setWsQuery(event.target.value);
    else if (act === "pt-weight") setPtWeight(event.target.value);
    else if (act === "hk-weight") setHkWeight(event.target.value);
    else if (act === "gs-budget") setGsBudget(event.target.value);
    else if (act === "gs-name") gsEditSlot(event.target.getAttribute("data-slot"), "name", event.target.value);
    else if (act === "gs-price") gsEditSlot(event.target.getAttribute("data-slot"), "price", event.target.value);
    else if (act === "gs-grams") gsEditSlot(event.target.getAttribute("data-slot"), "grams", event.target.value);
    else if (act === "gs-ship") gsEditSlot(event.target.getAttribute("data-slot"), "ship", event.target.value);
    else if (act === "gs-count") gsEditSlot(event.target.getAttribute("data-slot"), "count", event.target.value);
    else if (act === "dr-week") drSet("perWeek", event.target.value);
    else if (act === "dr-session") drSet("perSession", event.target.value);
    else if (act === "dr-price") drSet("pricePerSession", event.target.value);
    else if (act === "cy-people") setCyPeople(event.target.value);
    else if (act === "so-people") soupSetPeople(event.target.value);
    else if (act === "sg-people") seasoningSetPeople(event.target.value);
    else if (act === "af-servings") afSetServings(event.target.value);
    else if (act === "af-temp") afSetTemp(event.target.value);
    else if (act === "af-time") afSetTime(event.target.value);
    else if (act === "up-name") upEditSlot(event.target.getAttribute("data-slot"), "name", event.target.value);
    else if (act === "up-price" || act === "up-amount" || act === "up-bundle" || act === "up-discount") upEditSlot(event.target.getAttribute("data-slot"), act.slice(3), event.target.value);
    else if (act === "rc-servings") rcSetServings(event.target.value);
    else if (act === "br-servings") brSetServings(event.target.value);
    else if (act === "df-weight") dfSetWeight(event.target.value);
    else if (act === "mw-minutes") mwSetMinutes(event.target.value);
    else if (act === "mw-seconds") mwSetSeconds(event.target.value);
    else if (act === "cb-servings") cbSetServings(event.target.value);
    else if (act === "cb-beans") cbSetBeans(event.target.value);
    else if (act === "cb-yield") cbSetYield(event.target.value);
    else if (act === "pa-servings") paSetServings(event.target.value);
    else if (act === "pk-pwater") pkSetPWater(event.target.value);
    else if (act === "pk-jweight") pkSetJWeight(event.target.value);
    else if (act === "pk-bwater") pkSetBWater(event.target.value);
    else if (act === "pk-bsalt") pkSetBSalt(event.target.value);
    else if (act === "bp-input") bpSetField(event.target.getAttribute("data-field"), event.target.value);
    else if (act === "dp-amount") {
      setDpAmount(el.getAttribute("data-round"), el.getAttribute("data-kind"), event.target.value);
    }
    else if (act === "dp-name") setDpName(el.getAttribute("data-person"), event.target.value);
    else if (act === "finder-q") finderSetQuery(event.target.value);
    syncCoupangReco();
    syncResumeAfterAction();
  }

  /* 사다리 출발 칸은 Enter·스페이스로도 태울 수 있게 */
  function onDocumentKeydown(event) {
    if (!event) return;
    var key = event.key;
    if (key !== "Enter" && key !== " " && key !== "Spacebar") return;
    var el = closestAction(event.target);
    if (!el) return;
    if (el.getAttribute("data-act") === "shop-custom-input") {
      if (key === "Enter") {
        if (event.preventDefault) event.preventDefault();
        addShopCustom();
      }
      return;
    }
    if (el.getAttribute("data-act") === "ex-custom-input") {
      if (key === "Enter") {
        if (event.preventDefault) event.preventDefault();
        addExpiryCustom();
      }
      return;
    }
    if (el.getAttribute("data-act") !== "ladder-start") return;
    if (event.preventDefault) event.preventDefault();
    playLadder(el.getAttribute("data-index"));
  }

  function onTabsKeydown(event) {
    var keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (keys.indexOf(event.key) === -1) return;
    var ids = DATA.categories.map(function (c) { return c.id; });
    var idx = ids.indexOf(state.categoryId);
    if (event.key === "ArrowLeft") idx = (idx - 1 + ids.length) % ids.length;
    else if (event.key === "ArrowRight") idx = (idx + 1) % ids.length;
    else if (event.key === "Home") idx = 0;
    else if (event.key === "End") idx = ids.length - 1;
    if (event.preventDefault) event.preventDefault();
    setCategory(ids[idx]);
    var tab = $("tab-" + ids[idx]);
    if (tab && tab.focus) tab.focus();
  }

  /* ---------- 시작 ---------- */
  function applyQuery() {
    var q = Core.parseQuery(window.location ? location.search : "");
    var found = null;
    if (q.menu) found = Core.findItemAnywhere(q.menu);
    if (found) {
      state.categoryId = found.category.id;
    } else if (q.tab && Core.categoryById(q.tab)) {
      state.categoryId = q.tab;
    }
    return found;
  }

  /* 첫 화면 모드: <body data-initial-app="party"> → ?app=party 또는 ?mode=party */
  function applyAppQuery() {
    var mode = "";
    if (document.body && document.body.getAttribute) {
      mode = document.body.getAttribute("data-initial-app") || "";
    }
    if (!mode && window.location) {
      var q = Core.parseQuery(location.search || "");
      mode = q.app || q.mode || "";
    }
    if (mode && Object.prototype.hasOwnProperty.call(APP_PANE_IDS, mode)) {
      state.appMode = validAppMode(mode);
      return state.appMode;
    }
    return "";
  }

  /* ?settle=50000&people=4 — 모임 주문 계산기의 ‘N빵 정산 도우미로’가 넘겨주는 값 */
  function applySettleQuery() {
    var q = Core.parseQuery(window.location ? location.search : "");
    if (!q.settle) return false;
    var total = parseInt(String(q.settle).replace(/[^0-9]/g, ""), 10);
    if (!isFinite(total) || total <= 0) return false;
    var people = parseInt(String(q.people == null ? "" : q.people).replace(/[^0-9]/g, ""), 10);
    if (!isFinite(people) || people < 1) people = 2;
    if (people > Core.SETTLE_MAX) people = Core.SETTLE_MAX;
    state.settleTotal = String(total);
    state.settlePeople = Core.settlePeopleCount(people);
    state.settleMode = "split";
    state.settleResult = null;
    state.settleText = "";
    state.settleOpen = true;
    return true;
  }

  /* ?vote=... 링크로 들어오면 후보를 풀어 상단 투표 카드를 띄웁니다. */
  function applyVoteQuery() {
    var q = Core.parseQuery(window.location ? location.search : "");
    if (!q.vote) return false;
    var picks = Core.voteDecode(q.vote);
    if (picks.length < Core.VOTE_MIN) return false;
    var payload = Core.voteEncode(picks);
    var chosen = loadVoteChoice(payload);
    if (chosen < 0 || chosen >= picks.length) chosen = -1;
    state.voteEntry = { payload: payload, picks: picks, chosen: chosen };
    var firstCat = Core.categoryById(picks[0].category);
    if (firstCat) state.categoryId = firstCat.id;
    state.voteChoiceText = chosen >= 0
      ? Core.voteChoiceText(picks[chosen], chosen, voteEntryUrl(picks))
      : "";
    return true;
  }

  function init() {
    var prefs = loadPrefs();
    if (prefs) {
      if (prefs.categoryId && Core.categoryById(prefs.categoryId)) state.categoryId = prefs.categoryId;
      if (typeof prefs.excludeRecent === "boolean") state.excludeRecent = prefs.excludeRecent;
      if (prefs.recentWindow && Core.RECENT_WINDOW_OPTIONS.some(function (o) { return o.value === prefs.recentWindow; })) {
        state.recentWindow = prefs.recentWindow;
      }
      if (typeof prefs.favOnly === "boolean") state.favOnly = prefs.favOnly;
      state.dietFilters = Core.normalizeDietFilters(prefs.dietFilters);
      if (prefs.mode === "cup") state.mode = "cup";
      DATA.categories.forEach(function (c) {
        state.filters[c.id] = sanitizeFilters(c, prefs.filters && prefs.filters[c.id]);
      });
    }
    state.history = loadHistory();
    state.favorites = loadFavorites();
    state.recentTools = loadRecentTools();
    state.resume = loadResume(state.recentTools);
    state.favTools = loadFavTools();
    loadDiet();
    loadShopping();
    loadSavings();
    loadMeals();
    loadExpiry();
    loadMonthBudget();
    loadSeasonal();
    dpLoad();
    fgLoad();
    ucLoad();
    slLoad();
    mcLoad();
    wsLoad();
    ptLoad();
    hkLoad();
    rhLoad();
    gsLoad();
    drLoad();
    cyLoad();
    hlLoad();
    soupLoad();
    ramenLoad();
    seasoningLoad();
    afLoad();
    compareInit();
    syncDietInputs();

    var initialApp = applyAppQuery();

    if (document.addEventListener) {
      document.addEventListener("click", onDocumentClick);
      document.addEventListener("change", onDocumentChange);
      document.addEventListener("input", onDocumentInput);
      document.addEventListener("keydown", onDocumentKeydown);
    }
    if (typeof window.addEventListener === "function") {
      window.addEventListener("resize", function () {
        fitCoupangRecoBanners($("creco-" + state.appMode));
      });
    }
    initScrollFades();
    var tabs = $("category-tabs");
    if (tabs && tabs.addEventListener) tabs.addEventListener("keydown", onTabsKeydown);
    var toggle = $("exclude-recent");
    if (toggle && toggle.addEventListener) {
      toggle.addEventListener("change", function () { setExcludeRecent(toggle.checked); });
    }
    var favToggle = $("fav-only");
    if (favToggle && favToggle.addEventListener) {
      favToggle.addEventListener("change", function () { setFavOnly(favToggle.checked); });
    }
    var rwSel = $("recent-window");
    if (rwSel && rwSel.addEventListener) {
      rwSel.addEventListener("change", function () { setRecentWindow(rwSel.value); });
    }
    if (rwSel) rwSel.value = state.recentWindow;

    /* 첫 화면 모드의 데이터가 지연 대상이면(예: index.html?app=cafe) 데이터부터 불러온 뒤 그립니다. */
    var initialFiles = modeDataFiles(state.appMode);
    if (initialApp === "leftover") {
      var lfFiles = modeDataFiles("leftover");
      for (var lfi = 0; lfi < lfFiles.length; lfi++) {
        if (initialFiles.indexOf(lfFiles[lfi]) === -1) initialFiles.push(lfFiles[lfi]);
      }
    }
    ensureData(initialFiles, function (loadedOk) {
      if (!loadedOk) {
        state.appMode = "menu";
        toast("화면을 불러오지 못했어요. 새로고침해 주세요");
      } else {
        applyShareQuery(state.appMode);
        restoreModeState(state.appMode);
      }
      finishInit(initialApp);
    });
  }

  function syncDietInputs() {
    ["age", "height", "weight"].forEach(function (k) {
      var input = $("diet-" + k);
      if (input) input.value = state.diet[k];
    });
    if ($("diet-activity")) $("diet-activity").value = state.diet.activity;
  }

  /* 첫 렌더 전에 <main>을 잠시 감추는 장치(html.app-boot)를 풉니다.
     <head> 인라인 스크립트가 붙인 클래스를, 첫 렌더(finishInit)와 웹폰트 준비가 끝난 뒤에 떼어
     빈 결과 영역이 먼저 보였다가 내용이 채워지며 화면이 밀리는 레이아웃 점프(CLS)를 막습니다.
     안전장치: 인라인 스크립트의 3.5초 타임아웃(JS 오류 시에도 다시 보임). */
  function revealBoot() {
    var done = false, fontsOk = false, loadOk = false, queued = false;
    function reveal() {
      if (done) return;
      done = true;
      try {
        if (window.__appBootTimer && window.clearTimeout) window.clearTimeout(window.__appBootTimer);
        var root = document.documentElement;
        if (root && typeof root.className === "string") {
          root.className = root.className.replace(/\bapp-boot\b/g, "").replace(/^\s+|\s+$/g, "");
        }
      } catch (e) { /* 무시 */ }
    }
    function afterPaint() {
      if (queued) return;
      queued = true;
      if (window.requestAnimationFrame) {
        window.requestAnimationFrame(function () { window.requestAnimationFrame(reveal); });
      } else if (hasTimeout()) {
        window.setTimeout(reveal, 0);
      } else {
        reveal();
      }
    }
    function tryReveal() { if (fontsOk && loadOk) afterPaint(); }
    try {
      if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === "function") {
        document.fonts.ready.then(function () { fontsOk = true; tryReveal(); }, function () { fontsOk = true; tryReveal(); });
      } else {
        fontsOk = true;
      }
    } catch (e) { fontsOk = true; }
    if (typeof document !== "undefined" && document.readyState === "complete") {
      loadOk = true;
    } else if (typeof window.addEventListener === "function") {
      window.addEventListener("load", function () { loadOk = true; tryReveal(); });
    } else {
      loadOk = true;
    }
    tryReveal();
  }

  /* init 뒷부분 — 첫 화면 모드 데이터가 준비된 뒤 한 번만 실행합니다. */
  function finishInit(initialApp) {
    if (initialApp === "leftover") {
      var lfHandoff = takeLeftoverHandoff();
      if (lfHandoff && lfHandoff.length) {
        var lfValid = {};
        Core.leftoverIngredients().forEach(function (it) { lfValid[it.id] = 1; });
        state.lf.selected = lfHandoff.filter(function (id) { return lfValid[id]; });
      }
    }
    var backupActive = applyBackupQuery(initialApp);
    var settleActive = initialApp ? false : applySettleQuery();
    var voteActive = applyVoteQuery();
    var deepItem = (voteActive || initialApp) ? null : applyQuery();

    renderCompareBox();
    renderFinder();
    renderAll();
    positionCompareBox();

    /* 전용 페이지·?app= 딥링크로 들어오면 그 도구를 '최근 쓴 도구'로 기록합니다. */
    if (initialApp && state.appMode === initialApp) recordToolUse(initialApp);

    if (backupActive) {
      toast("공유받은 " + (backupActive === "meals" ? "식사 기록" : "장보기 목록") + "이 있어요. ‘불러오기’를 누르면 지금 기록에 합쳐져요");
    }

    if (settleActive) {
      var settleRes = computeSettle();
      renderSettle();
      if ($("settle-slot") && $("settle-slot").scrollIntoView) {
        try { scrollToEl($("settle-slot"), "nearest"); } catch (e) { /* 무시 */ }
      }
      if (settleRes) {
        toast("총 " + Core.comma(state.settleTotal) + "원 · " + state.settlePeople + "명 1인 N빵으로 정산 도우미를 채웠어요");
      }
    }

    if (deepItem) {
      /* 공유 링크(?s=)로 들어온 경우에는 복원한 입력값(모드·필터)을 딥링크 기본값이 덮어쓰지 않습니다. */
      if (!shareStateApplied) {
        state.categoryId = deepItem.category.id;
        state.mode = "random";
        state.confirmedKey = null;
      }
      renderAll();
      showResult(deepItem.item, { category: deepItem.category, scroll: true });
    }
    revealBoot();
  }

  window.MenuPickerApp = {
    init: init,
    ensureData: ensureData,
    modeDataReady: modeDataReady,
    modeDataFiles: modeDataFiles,
    restoreModeState: restoreModeState,
    state: state,
    setCategory: setCategory,
    setAppMode: setAppMode,
    setBrandGroup: setBrandGroup,
    drawBrand: drawBrand,
    copyBrand: copyBrand,
    brandCardMarkup: brandCardMarkup,
    toggleFridgeIngredient: toggleFridgeIngredient,
    resetFridge: resetFridge,
    drawFridge: drawFridge,
    copyFridge: copyFridge,
    toggleFridgeMore: toggleFridgeMore,
    renderFridge: renderFridge,
    FRIDGE_PAGE: FRIDGE_PAGE,
    renderDiet: renderDiet,
    setDietSex: setDietSex,
    setDietField: setDietField,
    setDietActivity: setDietActivity,
    setDietGoal: setDietGoal,
    setDietFilter: setDietFilter,
    drawDiet: drawDiet,
    copyDiet: copyDiet,
    dietSummaryMarkup: dietSummaryMarkup,
    dietPickMarkup: dietPickMarkup,
    setFilter: setFilter,
    resetFilters: resetFilters,
    setMode: setMode,
    setExcludeRecent: setExcludeRecent,
    setRecentWindow: setRecentWindow,
    setFavOnly: setFavOnly,
    setDietRule: setDietRule,
    resetDietFilters: resetDietFilters,
    renderDietFilterBar: renderDietFilterBar,
    dietBadgesMarkup: dietBadgesMarkup,
    recentExcludeIds: recentExcludeIds,
    recordEaten: recordEaten,
    importBackupText: importBackupText,
    confirmBackupImport: confirmBackupImport,
    cancelBackupImport: cancelBackupImport,
    exportBackupJson: exportBackupJson,
    shareBackupLink: shareBackupLink,
    sitPoolNow: sitPoolNow,
    currentPool: currentPool,
    startRandom: startRandom,
    confirmPick: confirmPick,
    shareResult: shareResult,
    drawVote: drawVote,
    copyVote: copyVote,
    clearVote: clearVote,
    openCourse: openCourse,
    clearCourse: clearCourse,
    setCourseSituation: setCourseSituation,
    setCourseBudget: setCourseBudget,
    setCoursePeople: setCoursePeople,
    drawCourse: drawCourse,
    copyCourse: copyCourse,
    courseResultMarkup: courseResultMarkup,
    openVoteLink: openVoteLink,
    clearVoteLink: clearVoteLink,
    addVotePick: addVotePick,
    addVotePickFromSelect: addVotePickFromSelect,
    removeVotePick: removeVotePick,
    fillRandomVotePicks: fillRandomVotePicks,
    clearVotePicks: clearVotePicks,
    makeVoteLink: makeVoteLink,
    copyVoteUrl: copyVoteUrl,
    copyVoteLinkText: copyVoteLinkText,
    renderVoteLink: renderVoteLink,
    renderVoteEntry: renderVoteEntry,
    chooseVote: chooseVote,
    copyVoteChoice: copyVoteChoice,
    closeVoteEntry: closeVoteEntry,
    drawFromFavorites: drawFromFavorites,
    toggleFav: toggleFav,
    removeFav: removeFav,
    clearFavorites: clearFavorites,
    setPanelTab: setPanelTab,
    openSavedItem: openSavedItem,
    loadFavorites: loadFavorites,
    MAX_FAVORITES: MAX_FAVORITES,
    loadRecentTools: loadRecentTools,
    loadFavTools: loadFavTools,
    recordToolUse: recordToolUse,
    toggleToolFav: toggleToolFav,
    syncToolStar: syncToolStar,
    renderRecentBar: renderRecentBar,
    RECENT_TOOLS_MAX: RECENT_TOOLS_MAX,
    FAV_TOOLS_MAX: FAV_TOOLS_MAX,
    drawWeek: drawWeek,
    redrawWeek: redrawWeek,
    copyWeek: copyWeek,
    clearWeek: clearWeek,
    weekPool: weekPool,
    renderWeekly: renderWeekly,
    drawWeekly: drawWeekly,
    redrawWeekly: redrawWeekly,
    copyWeekly: copyWeekly,
    clearWeekly: clearWeekly,
    setWeeklyOption: setWeeklyOption,
    weeklySummaryMarkup: weeklySummaryMarkup,
    weeklyDayMarkup: weeklyDayMarkup,
    renderNutrition: renderNutrition,
    nutritionResultsNow: nutritionResultsNow,
    nutritionRowMarkup: nutritionRowMarkup,
    setNutFilter: setNutFilter,
    resetNutrition: resetNutrition,
    moreNutrition: moreNutrition,
    NUT_PAGE: NUT_PAGE,
    renderSituation: renderSituation,
    setSitOption: setSitOption,
    setSitBudget: setSitBudget,
    drawSituation: drawSituation,
    pickSituationById: pickSituationById,
    copySituation: copySituation,
    clearSituation: clearSituation,
    sitCardMarkup: sitCardMarkup,
    sitChipsMarkup: sitChipsMarkup,
    renderValue: renderValue,
    valRowsNow: valRowsNow,
    valItemMarkup: valItemMarkup,
    valCardMarkup: valCardMarkup,
    setValOption: setValOption,
    setValMinInput: setValMinInput,
    drawValue: drawValue,
    openValueCombo: openValueCombo,
    copyValue: copyValue,
    closeValueCard: closeValueCard,
    toggleValueMore: toggleValueMore,
    VAL_PAGE: VAL_PAGE,
    renderShopping: renderShopping,
    shopEntriesNow: shopEntriesNow,
    addShopMenu: addShopMenu,
    addShopResult: addShopResult,
    addShopWeekly: addShopWeekly,
    addShopFromSelect: addShopFromSelect,
    removeShopMenu: removeShopMenu,
    setShopOwned: setShopOwned,
    resetShopOwned: resetShopOwned,
    addShopCustom: addShopCustom,
    removeShopCustom: removeShopCustom,
    clearShop: clearShop,
    copyShop: copyShop,
    shopListMarkup: shopListMarkup,
    renderSavings: renderSavings,
    copySavings: copySavings,
    copyMeals: copyMeals,
    copyNutrition: copyNutrition,
    copyCaffeine: copyCaffeine,
    coupangRecoMarkup: coupangRecoMarkup,
    syncCoupangReco: syncCoupangReco,
    savingsNow: savingsNow,
    setSavField: setSavField,
    savSummaryMarkup: savSummaryMarkup,
    savItemsMarkup: savItemsMarkup,
    renderMeals: renderMeals,
    setMealMonth: setMealMonth,
    mealGoToday: mealGoToday,
    selectMealDay: selectMealDay,
    setMealAddDate: setMealAddDate,
    addMealRecord: addMealRecord,
    removeMealRecord: removeMealRecord,
    renderAnju: renderAnju,
    setAnjuOption: setAnjuOption,
    drawAnju: drawAnju,
    drawAnjuAgain: drawAnjuAgain,
    copyAnju: copyAnju,
    anjuToVote: anjuToVote,
    anjuToSettle: anjuToSettle,
    anjuResultMarkup: anjuResultMarkup,
    renderCafe: renderCafe,
    cafeOptsNow: cafeOptsNow,
    cafeChipsMarkup: cafeChipsMarkup,
    cafeResultMarkup: cafeResultMarkup,
    setCafeOption: setCafeOption,
    drawCafe: drawCafe,
    drawCafeAgain: drawCafeAgain,
    copyCafe: copyCafe,
    toggleCafeNutri: toggleCafeNutri,
    cafeToShop: cafeToShop,
    cafeToMeal: cafeToMeal,
    renderDelivery: renderDelivery,
    dvNow: dvNow,
    dvSummaryMarkup: dvSummaryMarkup,
    setDvField: setDvField,
    setDvType: setDvType,
    copyDelivery: copyDelivery,
    dvGo: dvGo,
    renderCvs: renderCvs,
    cvsOptsNow: cvsOptsNow,
    cvsChipsMarkup: cvsChipsMarkup,
    cvsResultMarkup: cvsResultMarkup,
    setCvsOption: setCvsOption,
    drawCvs: drawCvs,
    drawCvsAgain: drawCvsAgain,
    copyCvs: copyCvs,
    cvsToShop: cvsToShop,
    cvsToMeal: cvsToMeal,
    cvsMealTarget: cvsMealTarget,
    renderParty: renderParty,
    partyNow: partyNow,
    partyChipsMarkup: partyChipsMarkup,
    partySummaryMarkup: partySummaryMarkup,
    setPartyField: setPartyField,
    setPartyFood: setPartyFood,
    setPartyMode: setPartyMode,
    copyParty: copyParty,
    partyToSettle: partyToSettle,
    renderHomevs: renderHomevs,
    hmNow: hmNow,
    hmChipsMarkup: hmChipsMarkup,
    hmSummaryMarkup: hmSummaryMarkup,
    setHmMenu: setHmMenu,
    setHmField: setHmField,
    setHmCustomName: setHmCustomName,
    copyHm: copyHm,
    hmToShop: hmToShop,
    hmToSaving: hmToSaving,
    renderSafe: renderSafe,
    sfOptsNow: sfOptsNow,
    sfRestrMarkup: sfRestrMarkup,
    sfSitMarkup: sfSitMarkup,
    sfResultMarkup: sfResultMarkup,
    setSfSituation: setSfSituation,
    toggleSfRestr: toggleSfRestr,
    drawSafe: drawSafe,
    drawSafeAgain: drawSafeAgain,
    copySafe: copySafe,
    renderMealprep: renderMealprep,
    mpNow: mpNow,
    mpThemeChipsMarkup: mpThemeChipsMarkup,
    mpPeriodChipsMarkup: mpPeriodChipsMarkup,
    mpPeopleChipsMarkup: mpPeopleChipsMarkup,
    mpSummaryMarkup: mpSummaryMarkup,
    setMpOption: setMpOption,
    copyMp: copyMp,
    mpToShop: mpToShop,
    renderCaffeine: renderCaffeine,
    cfNow: cfNow,
    cfGroupMarkup: cfGroupMarkup,
    cfItemsMarkup: cfItemsMarkup,
    cfPickedMarkup: cfPickedMarkup,
    cfSummaryMarkup: cfSummaryMarkup,
    cfRecsMarkup: cfRecsMarkup,
    setCfGroup: setCfGroup,
    addCaffeine: addCaffeine,
    removeCaffeine: removeCaffeine,
    resetCaffeine: resetCaffeine,
    renderWorkout: renderWorkout,
    woNow: woNow,
    woMenuMarkup: woMenuMarkup,
    woResultMarkup: woResultMarkup,
    setWoMenu: setWoMenu,
    setWoField: setWoField,
    copyWo: copyWo,
    renderSolo: renderSolo,
    soloOptsNow: soloOptsNow,
    sbChipsMarkup: sbChipsMarkup,
    soloResultMarkup: soloResultMarkup,
    setSoloLevel: setSoloLevel,
    setSoloMood: setSoloMood,
    setSoloBudget: setSoloBudget,
    drawSolo: drawSolo,
    drawSoloAgain: drawSoloAgain,
    copySolo: copySolo,
    soloToMeal: soloToMeal,
    renderLeftover: renderLeftover,
    leftoverOptsNow: leftoverOptsNow,
    leftoverGroupMarkup: leftoverGroupMarkup,
    leftoverCardMarkup: leftoverCardMarkup,
    leftoverPickMarkup: leftoverPickMarkup,
    leftoverSummaryText: leftoverSummaryText,
    toggleLeftoverIngredient: toggleLeftoverIngredient,
    resetLeftover: resetLeftover,
    setLeftoverFilter: setLeftoverFilter,
    setLeftoverKind: setLeftoverKind,
    toggleLeftoverMore: toggleLeftoverMore,
    drawLeftover: drawLeftover,
    drawLeftoverAgain: drawLeftoverAgain,
    copyLeftover: copyLeftover,
    renderNight: renderNight,
    nightOptsNow: nightOptsNow,
    nightGroupsMarkup: nightGroupsMarkup,
    nightResultMarkup: nightResultMarkup,
    setNightSituation: setNightSituation,
    setNightPlace: setNightPlace,
    setNightBudget: setNightBudget,
    drawNight: drawNight,
    drawNightAgain: drawNightAgain,
    copyNight: copyNight,
    nightToMeal: nightToMeal,
    renderSpike: renderSpike,
    setSpMenu: setSpMenu,
    spikeMenuOptionsMarkup: spikeMenuOptionsMarkup,
    spSummaryMarkup: spSummaryMarkup,
    spAltsMarkup: spAltsMarkup,
    copySpike: copySpike,
    renderOffice: renderOffice,
    officeNow: officeNow,
    ofChipsMarkup: ofChipsMarkup,
    ofSummaryMarkup: ofSummaryMarkup,
    ofMenusMarkup: ofMenusMarkup,
    ofPickMarkup: ofPickMarkup,
    setOfType: setOfType,
    setOfPrep: setOfPrep,
    setOfBudget: setOfBudget,
    setOfField: setOfField,
    drawOfficeValue: drawOfficeValue,
    drawOfficeValueAgain: drawOfficeValueAgain,
    copyOffice: copyOffice,
    renderWeekplan: renderWeekplan,
    setWpOption: setWpOption,
    setWpBudget: setWpBudget,
    drawWeekplan: drawWeekplan,
    redrawWeekplan: redrawWeekplan,
    clearWeekplan: clearWeekplan,
    copyWeekplan: copyWeekplan,
    addShopWeekplan: addShopWeekplan,
    wpDayMarkup: wpDayMarkup,
    wpMetricsMarkup: wpMetricsMarkup,
    renderCoupon: renderCoupon,
    couponNow: couponNow,
    cpPickupChipsMarkup: cpPickupChipsMarkup,
    cpCouponRowMarkup: cpCouponRowMarkup,
    cpSummaryMarkup: cpSummaryMarkup,
    setCpField: setCpField,
    setCpPickupType: setCpPickupType,
    setCpCouponField: setCpCouponField,
    setCpCouponType: setCpCouponType,
    addCpCoupon: addCpCoupon,
    removeCpCoupon: removeCpCoupon,
    copyCoupon: copyCoupon,
    loadExpiry: loadExpiry,
    expiryNow: expiryNow,
    expiryChipsMarkup: expiryChipsMarkup,
    expiryRowMarkup: expiryRowMarkup,
    expiryAlertMarkup: expiryAlertMarkup,
    expiryRecosMarkup: expiryRecosMarkup,
    renderExpiry: renderExpiry,
    addExpiryPreset: addExpiryPreset,
    removeExpiryItem: removeExpiryItem,
    setExpiryStorage: setExpiryStorage,
    setExpiryBought: setExpiryBought,
    setExCustomField: setExCustomField,
    addExpiryCustom: addExpiryCustom,
    clearExpiry: clearExpiry,
    copyExpiry: copyExpiry,
    copyExpiryBackup: copyExpiryBackup,
    importExpiryBackup: importExpiryBackup,
    copyExpiryRecipe: copyExpiryRecipe,
    openLeftoverFromExpiry: openLeftoverFromExpiry,
    mbOptsNow: mbOptsNow,
    mbCalcNow: mbCalcNow,
    loadMonthBudget: loadMonthBudget,
    mbChipsMarkup: mbChipsMarkup,
    mbSummaryMarkup: mbSummaryMarkup,
    mbCalendarMarkup: mbCalendarMarkup,
    mbRecosMarkup: mbRecosMarkup,
    renderMonthBudget: renderMonthBudget,
    setMbBudgetChip: setMbBudgetChip,
    setMbField: setMbField,
    mbFromMeals: mbFromMeals,
    copyMonthBudget: copyMonthBudget,
    moreMonthBudget: moreMonthBudget,
    seNow: seNow,
    seInfo: seInfo,
    loadSeasonal: loadSeasonal,
    seMonthChipsMarkup: seMonthChipsMarkup,
    seBodyMarkup: seBodyMarkup,
    renderSeasonal: renderSeasonal,
    setSeMonth: setSeMonth,
    copySeasonal: copySeasonal,
    seToShop: seToShop,
    alNow: alNow,
    alSexChipsMarkup: alSexChipsMarkup,
    alHourChipsMarkup: alHourChipsMarkup,
    alDrinksMarkup: alDrinksMarkup,
    alSummaryMarkup: alSummaryMarkup,
    alTipsMarkup: alTipsMarkup,
    renderAlcohol: renderAlcohol,
    setAlSex: setAlSex,
    setAlHours: setAlHours,
    setAlWeight: setAlWeight,
    changeAlDrink: changeAlDrink,
    resetAlcohol: resetAlcohol,
    copyAlcohol: copyAlcohol,
    alToAnju: alToAnju,
    alToNight: alToNight,
    dpNow: dpNow,
    dpStateClean: dpStateClean,
    dpPeopleMarkup: dpPeopleMarkup,
    dpRoundsMarkup: dpRoundsMarkup,
    dpSummaryMarkup: dpSummaryMarkup,
    renderDpResult: renderDpResult,
    renderSplitbill: renderSplitbill,
    setDpPeople: setDpPeople,
    setDpDrink: setDpDrink,
    setDpAttend: setDpAttend,
    setDpRoundOn: setDpRoundOn,
    setDpName: setDpName,
    setDpAmount: setDpAmount,
    addDpPreset: addDpPreset,
    resetSplitbill: resetSplitbill,
    copySplitbill: copySplitbill,
    fgCatsFor: fgCatsFor,
    fgAutoTab: fgAutoTab,
    fgTabsMarkup: fgTabsMarkup,
    fgPopularMarkup: fgPopularMarkup,
    fgCatsMarkup: fgCatsMarkup,
    fgSubCard: fgSubCard,
    fgStoCard: fgStoCard,
    renderFoodguide: renderFoodguide,
    setFgTab: setFgTab,
    setFgCat: setFgCat,
    setFgQuery: setFgQuery,
    setFgKey: setFgKey,
    clearFgQuery: clearFgQuery,
    copyFoodguide: copyFoodguide,
    ucNow: ucNow,
    ucUnitsMarkup: ucUnitsMarkup,
    ucIngsMarkup: ucIngsMarkup,
    ucSummaryMarkup: ucSummaryMarkup,
    renderUnitconv: renderUnitconv,
    setUcField: setUcField,
    setUcUnit: setUcUnit,
    setUcIngredient: setUcIngredient,
    copyUnitconv: copyUnitconv,
    tmCalc: tmCalc,
    tmNowLeft: tmNowLeft,
    tmGroupsMarkup: tmGroupsMarkup,
    tmPresetsMarkup: tmPresetsMarkup,
    tmDonenessMarkup: tmDonenessMarkup,
    tmHeatMarkup: tmHeatMarkup,
    renderTimer: renderTimer,
    tmSetGroup: tmSetGroup,
    tmSetPreset: tmSetPreset,
    tmSetDoneness: tmSetDoneness,
    tmSetHeat: tmSetHeat,
    tmStart: tmStart,
    tmPause: tmPause,
    tmReset: tmReset,
    tmTick: tmTick,
    tmBeep: tmBeep,
    testTmBeep: testTmBeep,
    copyTimer: copyTimer,
    slNow: slNow,
    slPresetsMarkup: slPresetsMarkup,
    slDishesMarkup: slDishesMarkup,
    slSummaryMarkup: slSummaryMarkup,
    slListMarkup: slListMarkup,
    slTipsMarkup: slTipsMarkup,
    renderSeollal: renderSeollal,
    setSlPeople: setSlPeople,
    stepSlPeople: stepSlPeople,
    setSlPreset: setSlPreset,
    toggleSlDish: toggleSlDish,
    resetSeollal: resetSeollal,
    copySeollal: copySeollal,
    mcNow: mcNow,
    mcTabsMarkup: mcTabsMarkup,
    mcPopularMarkup: mcPopularMarkup,
    mcCardMarkup: mcCardMarkup,
    renderMeatcut: renderMeatcut,
    setMcGroup: setMcGroup,
    setMcQuery: setMcQuery,
    setMcKey: setMcKey,
    clearMcQuery: clearMcQuery,
    setMcPeople: setMcPeople,
    stepMcPeople: stepMcPeople,
    copyMeatcut: copyMeatcut,
    wsNow: wsNow,
    wsTabsMarkup: wsTabsMarkup,
    wsPopularMarkup: wsPopularMarkup,
    wsLegendMarkup: wsLegendMarkup,
    wsCardMarkup: wsCardMarkup,
    renderWaste: renderWaste,
    setWsGroup: setWsGroup,
    setWsQuery: setWsQuery,
    setWsKey: setWsKey,
    clearWsQuery: clearWsQuery,
    resetWaste: resetWaste,
    copyWaste: copyWaste,
    ptNow: ptNow,
    ptGoalsMarkup: ptGoalsMarkup,
    ptTabsMarkup: ptTabsMarkup,
    ptSummaryMarkup: ptSummaryMarkup,
    ptCardMarkup: ptCardMarkup,
    renderProtein: renderProtein,
    setPtWeight: setPtWeight,
    stepPtWeight: stepPtWeight,
    setPtGoal: setPtGoal,
    setPtGroup: setPtGroup,
    resetProtein: resetProtein,
    copyProtein: copyProtein,
    hkNow: hkNow,
    hkPresetsMarkup: hkPresetsMarkup,
    hkTabsMarkup: hkTabsMarkup,
    hkPickedMarkup: hkPickedMarkup,
    hkSummaryMarkup: hkSummaryMarkup,
    hkExerciseMarkup: hkExerciseMarkup,
    hkCardMarkup: hkCardMarkup,
    renderHolidayKcal: renderHolidayKcal,
    setHkWeight: setHkWeight,
    stepHkWeight: stepHkWeight,
    setHkGroup: setHkGroup,
    setHkPreset: setHkPreset,
    stepHkFood: stepHkFood,
    removeHkFood: removeHkFood,
    resetHolidayKcal: resetHolidayKcal,
    copyHolidayKcal: copyHolidayKcal,
    rhNow: rhNow,
    rhAppliancesMarkup: rhAppliancesMarkup,
    rhStatesMarkup: rhStatesMarkup,
    rhTabsMarkup: rhTabsMarkup,
    rhVerdictMarkup: rhVerdictMarkup,
    rhCardMarkup: rhCardMarkup,
    renderReheat: renderReheat,
    gsNow: gsNow,
    gsPresetsMarkup: gsPresetsMarkup,
    gsSummaryMarkup: gsSummaryMarkup,
    gsCardMarkup: gsCardMarkup,
    gsEditorMarkup: gsEditorMarkup,
    renderGiftset: renderGiftset,
    setGsBudget: setGsBudget,
    stepGsBudget: stepGsBudget,
    setGsPreset: setGsPreset,
    gsEditSlot: gsEditSlot,
    resetGiftset: resetGiftset,
    copyGiftset: copyGiftset,
    drNow: drNow,
    drSexesMarkup: drSexesMarkup,
    drDrinksMarkup: drDrinksMarkup,
    drGoalsMarkup: drGoalsMarkup,
    drPriceChipsMarkup: drPriceChipsMarkup,
    drSummaryMarkup: drSummaryMarkup,
    drRiskMarkup: drRiskMarkup,
    drScenariosMarkup: drScenariosMarkup,
    drTipsMarkup: drTipsMarkup,
    renderSober: renderSober,
    drSet: drSet,
    stepDr: stepDr,
    resetSober: resetSober,
    copySober: copySober,
    soupNow: soupNow,
    soupPresetsMarkup: soupPresetsMarkup,
    soupSpicesMarkup: soupSpicesMarkup,
    soupBrothsMarkup: soupBrothsMarkup,
    soupSummaryMarkup: soupSummaryMarkup,
    soupPickMarkup: soupPickMarkup,
    soupAltsMarkup: soupAltsMarkup,
    soupShopMarkup: soupShopMarkup,
    renderSoup: renderSoup,
    soupSetPreset: soupSetPreset,
    soupSetSpice: soupSetSpice,
    soupSetBroth: soupSetBroth,
    soupSetPeople: soupSetPeople,
    soupStepPeople: soupStepPeople,
    soupPickMenu: soupPickMenu,
    soupDraw: soupDraw,
    soupToggleCheck: soupToggleCheck,
    soupReset: soupReset,
    soupCopy: soupCopy,
    ramenNow: ramenNow,
    ramenPresetsMarkup: ramenPresetsMarkup,
    ramenBasesMarkup: ramenBasesMarkup,
    ramenPowdersMarkup: ramenPowdersMarkup,
    ramenIntakesMarkup: ramenIntakesMarkup,
    ramenTopsMarkup: ramenTopsMarkup,
    ramenSummaryMarkup: ramenSummaryMarkup,
    ramenGaugeMarkup: ramenGaugeMarkup,
    ramenItemsMarkup: ramenItemsMarkup,
    ramenTipsMarkup: ramenTipsMarkup,
    renderRamen: renderRamen,
    ramenSetPreset: ramenSetPreset,
    ramenSetBase: ramenSetBase,
    ramenSetPowder: ramenSetPowder,
    ramenSetIntake: ramenSetIntake,
    ramenToggleTop: ramenToggleTop,
    ramenDraw: ramenDraw,
    ramenReset: ramenReset,
    ramenCopy: ramenCopy,
    seasoningNow: seasoningNow,
    seasoningPresetsMarkup: seasoningPresetsMarkup,
    seasoningDishesMarkup: seasoningDishesMarkup,
    seasoningTastesMarkup: seasoningTastesMarkup,
    seasoningUnitsMarkup: seasoningUnitsMarkup,
    seasoningSummaryMarkup: seasoningSummaryMarkup,
    seasoningRatioMarkup: seasoningRatioMarkup,
    seasoningItemsMarkup: seasoningItemsMarkup,
    seasoningStepsMarkup: seasoningStepsMarkup,
    seasoningTipsMarkup: seasoningTipsMarkup,
    renderSeasoning: renderSeasoning,
    seasoningSetPreset: seasoningSetPreset,
    seasoningSetDish: seasoningSetDish,
    seasoningSetTaste: seasoningSetTaste,
    seasoningSetUnit: seasoningSetUnit,
    seasoningSetPeople: seasoningSetPeople,
    seasoningStepPeople: seasoningStepPeople,
    seasoningToggleCheck: seasoningToggleCheck,
    seasoningDraw: seasoningDraw,
    seasoningReset: seasoningReset,
    seasoningCopy: seasoningCopy,
    afNow: afNow,
    afCustomNow: afCustomNow,
    afPresetsMarkup: afPresetsMarkup,
    afGroupsMarkup: afGroupsMarkup,
    afFoodsMarkup: afFoodsMarkup,
    afThicknessesMarkup: afThicknessesMarkup,
    afDevicesMarkup: afDevicesMarkup,
    afSummaryMarkup: afSummaryMarkup,
    afFactsMarkup: afFactsMarkup,
    afStepsMarkup: afStepsMarkup,
    afTipsMarkup: afTipsMarkup,
    afCustomMarkup: afCustomMarkup,
    renderAirfryer: renderAirfryer,
    afSetPreset: afSetPreset,
    afSetGroup: afSetGroup,
    afSetFood: afSetFood,
    afSetThickness: afSetThickness,
    afSetServings: afSetServings,
    afStepServings: afStepServings,
    afSetDevice: afSetDevice,
    afSetTemp: afSetTemp,
    afSetTime: afSetTime,
    afDraw: afDraw,
    afReset: afReset,
    afCopy: afCopy,
    upPresetsMarkup: upPresetsMarkup,
    upUnitsMarkup: upUnitsMarkup,
    upEditorMarkup: upEditorMarkup,
    upSummaryMarkup: upSummaryMarkup,
    upCardMarkup: upCardMarkup,
    upSaveMarkup: upSaveMarkup,
    renderUnitprice: renderUnitprice,
    upSetPreset: upSetPreset,
    upSetUnit: upSetUnit,
    upEditSlot: upEditSlot,
    upReset: upReset,
    upCopy: upCopy,
    rcPresetsMarkup: rcPresetsMarkup,
    rcGroupsMarkup: rcGroupsMarkup,
    rcGrainsMarkup: rcGrainsMarkup,
    rcToolsMarkup: rcToolsMarkup,
    rcSoaksMarkup: rcSoaksMarkup,
    rcSummaryMarkup: rcSummaryMarkup,
    rcFactsMarkup: rcFactsMarkup,
    rcWaterMarkup: rcWaterMarkup,
    rcStepsMarkup: rcStepsMarkup,
    rcTipsMarkup: rcTipsMarkup,
    renderRice: renderRice,
    rcSetPreset: rcSetPreset,
    rcSetGroup: rcSetGroup,
    rcSetGrain: rcSetGrain,
    rcSetTool: rcSetTool,
    rcSetSoaked: rcSetSoaked,
    rcSetServings: rcSetServings,
    rcStepServings: rcStepServings,
    rcReset: rcReset,
    rcCopy: rcCopy,
    brPresetsMarkup: brPresetsMarkup,
    brGroupsMarkup: brGroupsMarkup,
    brBrothsMarkup: brBrothsMarkup,
    brStrengthsMarkup: brStrengthsMarkup,
    brSummaryMarkup: brSummaryMarkup,
    brFactsMarkup: brFactsMarkup,
    brIngMarkup: brIngMarkup,
    brStepsMarkup: brStepsMarkup,
    brTipsMarkup: brTipsMarkup,
    renderBroth: renderBroth,
    brSetPreset: brSetPreset,
    brSetGroup: brSetGroup,
    brSetBroth: brSetBroth,
    brSetStrength: brSetStrength,
    brSetServings: brSetServings,
    brStepServings: brStepServings,
    brReset: brReset,
    brCopy: brCopy,
    dfPresetsMarkup: dfPresetsMarkup,
    dfGroupsMarkup: dfGroupsMarkup,
    dfFoodsMarkup: dfFoodsMarkup,
    dfMethodsMarkup: dfMethodsMarkup,
    dfWeightQuickMarkup: dfWeightQuickMarkup,
    dfSummaryMarkup: dfSummaryMarkup,
    dfFactsMarkup: dfFactsMarkup,
    dfCheckMarkup: dfCheckMarkup,
    dfWarnMarkup: dfWarnMarkup,
    dfTipsMarkup: dfTipsMarkup,
    renderDefrost: renderDefrost,
    dfSetPreset: dfSetPreset,
    dfSetGroup: dfSetGroup,
    dfSetFood: dfSetFood,
    dfSetMethod: dfSetMethod,
    dfSetWeight: dfSetWeight,
    dfStepWeight: dfStepWeight,
    dfReset: dfReset,
    dfCopy: dfCopy,
    mwPresetsMarkup: mwPresetsMarkup,
    mwWattageMarkup: mwWattageMarkup,
    mwRoundMarkup: mwRoundMarkup,
    mwTimeQuickMarkup: mwTimeQuickMarkup,
    mwSummaryMarkup: mwSummaryMarkup,
    mwFactsMarkup: mwFactsMarkup,
    mwCheckMarkup: mwCheckMarkup,
    mwWarnMarkup: mwWarnMarkup,
    mwTipsMarkup: mwTipsMarkup,
    renderMwatt: renderMwatt,
    mwSetPreset: mwSetPreset,
    mwSetFrom: mwSetFrom,
    mwSetTo: mwSetTo,
    mwSetRound: mwSetRound,
    mwSetMinutes: mwSetMinutes,
    mwSetSeconds: mwSetSeconds,
    mwSetTimeQuick: mwSetTimeQuick,
    mwReset: mwReset,
    mwCopy: mwCopy,
    cbPresetsMarkup: cbPresetsMarkup,
    cbMethodsMarkup: cbMethodsMarkup,
    cbStrengthsMarkup: cbStrengthsMarkup,
    cbBasesMarkup: cbBasesMarkup,
    cbQuickMarkup: cbQuickMarkup,
    cbSummaryMarkup: cbSummaryMarkup,
    cbFactsMarkup: cbFactsMarkup,
    cbStepsMarkup: cbStepsMarkup,
    cbDilutionMarkup: cbDilutionMarkup,
    cbWarnMarkup: cbWarnMarkup,
    cbTipsMarkup: cbTipsMarkup,
    renderCoffeebrew: renderCoffeebrew,
    cbSetPreset: cbSetPreset,
    cbSetMethod: cbSetMethod,
    cbSetStrength: cbSetStrength,
    cbSetBasis: cbSetBasis,
    cbSetServings: cbSetServings,
    cbStepServings: cbStepServings,
    cbSetBeans: cbSetBeans,
    cbStepBeans: cbStepBeans,
    cbSetYield: cbSetYield,
    cbStepYield: cbStepYield,
    cbReset: cbReset,
    cbCopy: cbCopy,
    paPresetsMarkup: paPresetsMarkup,
    paShapesMarkup: paShapesMarkup,
    paStylesMarkup: paStylesMarkup,
    paDonenessMarkup: paDonenessMarkup,
    paWaterMarkup: paWaterMarkup,
    paQuickMarkup: paQuickMarkup,
    paSummaryMarkup: paSummaryMarkup,
    paFactsMarkup: paFactsMarkup,
    paCompareMarkup: paCompareMarkup,
    paStepsMarkup: paStepsMarkup,
    paWarnMarkup: paWarnMarkup,
    paTipsMarkup: paTipsMarkup,
    renderPasta: renderPasta,
    paSetPreset: paSetPreset,
    paSetShape: paSetShape,
    paSetStyle: paSetStyle,
    paSetDoneness: paSetDoneness,
    paSetWater: paSetWater,
    paSetServings: paSetServings,
    paStepServings: paStepServings,
    paReset: paReset,
    paCopy: paCopy,
    paTimerStart: paTimerStart,
    paTimerPause: paTimerPause,
    paTimerReset: paTimerReset,
    paTimerTick: paTimerTick,
    shareQuery: shareQuery,
    applyShareQuery: applyShareQuery,
    SHARE_STATE_KEYS: SHARE_STATE_KEYS,
    setRhAppliance: setRhAppliance,
    setRhState: setRhState,
    setRhGroup: setRhGroup,
    setRhFood: setRhFood,
    resetReheat: resetReheat,
    copyReheat: copyReheat,
    removeToolFav: removeToolFav,
    removeRecentTool: removeRecentTool,
    clearRecentTools: clearRecentTools,
    snapshotResume: snapshotResume,
    resumeSummary: resumeSummary,
    recentChipMarkup: recentChipMarkup,
    drawLadder: drawLadder,
    setLadderSize: setLadderSize,
    playLadder: playLadder,
    showAllLadder: showAllLadder,
    copyLadder: copyLadder,
    clearLadder: clearLadder,
    refreshLadderMenus: refreshLadderMenus,
    setLadderPerson: setLadderPerson,
    setLadderMenu: setLadderMenu,
    ladderSvgMarkup: ladderSvgMarkup,
    drawRoulette: drawRoulette,
    setRouletteSize: setRouletteSize,
    setRouletteKind: setRouletteKind,
    setRoulettePerson: setRoulettePerson,
    spinRoulette: spinRoulette,
    finishRoulette: finishRoulette,
    copyRoulette: copyRoulette,
    clearRoulette: clearRoulette,
    openSettle: openSettle,
    clearSettle: clearSettle,
    setSettleTotal: setSettleTotal,
    setSettlePeople: setSettlePeople,
    setSettleMode: setSettleMode,
    setSettlePerson: setSettlePerson,
    drawSettle: drawSettle,
    copySettle: copySettle,
    renderSettle: renderSettle,
    settleResultMarkup: settleResultMarkup,
    compareInit: compareInit,
    compareItemForCurrent: compareItemForCurrent,
    compareSaveCurrent: compareSaveCurrent,
    compareTogglePick: compareTogglePick,
    compareRemoveItem: compareRemoveItem,
    compareClearAll: compareClearAll,
    comparePickedNow: comparePickedNow,
    renderCompareBox: renderCompareBox,
    positionCompareBox: positionCompareBox,
    compareBoxEl: function () { return compareBoxEl; },
    finderToggle: finderToggle,
    finderSetQuery: finderSetQuery,
    finderSetGroup: finderSetGroup,
    finderClear: finderClear,
    finderGo: finderGo,
    finderResults: finderResults,
    renderFinder: renderFinder,
    saveResultCard: saveResultCard,
    resultCardCanvas: resultCardCanvas,
    shareImageSpec: shareImageSpec,
    saveShareImage: saveShareImage,
    paintResultCard: paintResultCard,
    CARD_FILE: CARD_FILE,
    startCup: startCup,
    chooseSide: chooseSide,
    undoChoice: undoChoice,
    quitCup: quitCup,
    clearHistory: clearHistory,
    render: renderAll,
    showResult: showResult,
    siteUrl: SITE_URL
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
