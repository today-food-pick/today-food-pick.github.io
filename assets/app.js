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
  var SITE_URL = "https://today-food-pick.github.io/";
  var LS_HISTORY = "menuPicker.history.v1";
  var LS_PREFS = "menuPicker.prefs.v1";
  var LS_FAVORITES = "menuPicker.favorites.v1";
  var MAX_HISTORY = 12;
  var MAX_FAVORITES = 60;

  var state = {
    categoryId: "lunch",
    filters: {},            /* { lunch: { type: ["한식"], budget: ["under10"] } } */
    excludeRecent: true,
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
    clearArmed: false,
    clearTimer: null,
    toastTimer: null,
    voteItems: null,
    voteCategory: null,
    voteText: ""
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

  function loadPrefs() {
    var raw = lsGet(LS_PREFS);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  }

  function savePrefs() {
    lsSet(LS_PREFS, JSON.stringify({
      categoryId: state.categoryId,
      excludeRecent: state.excludeRecent,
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
    return Core.recentIds(state.history, new Date());
  }

  function currentPool() {
    var cat = category();
    return Core.filterPool(cat.items, cat, filtersOf(cat.id), recentExcludeIds());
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
    var label = "후보 " + pool.length + "개";
    if (active) label += " · 조건 " + active + "개";
    txt($("pool-count"), label);
    var note = $("random-note");
    if (note) {
      note.innerHTML = pool.length
        ? "조건에 맞는 후보 <b>" + pool.length + "개</b>에서 같은 확률로 뽑아요."
        : "조건에 맞는 후보가 <b>0개</b>예요. 필터를 하나 풀어 주세요.";
    }
    return pool;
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
      btn.innerHTML = '<span class="btn__emoji" aria-hidden="true">🎰</span> 뽑기 시작';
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
      btn.innerHTML = '<span class="btn__emoji" aria-hidden="true">🎰</span> 다시 뽑기';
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
  function pairingMarkup(cat, item) {
    var pair = Core.drinkPairing(cat, item);
    if (!pair) return "";
    var title = cat.pairingTitle || "오늘의 음료·디저트 페어링";
    return '<div class="result-pairing">' +
      '<p class="result-pairing__label">' + esc(title) + '</p>' +
      '<p class="result-pairing__text">이 메뉴엔 <b class="result-pairing__pick"><span aria-hidden="true">' + pair.emoji + "</span> " + esc(pair.name) + "</b> 추천!</p>" +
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
    return '' +
      '<article class="result-card" data-item="' + esc(item.id) + '">' +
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
        '<dl class="result-facts">' +
          "<div><dt>" + esc(cat.pairingLabel) + "</dt><dd>" + esc(item.pairing) + "</dd></div>" +
          "<div><dt>칼로리(대략)</dt><dd>" + esc(kcal || "-") + " <small>참고용</small></dd></div>" +
          "<div><dt>식사 형태</dt><dd>" + esc(form || "-") + "</dd></div>" +
          (ingr ? "<div><dt>들어간 재료</dt><dd>" + esc(ingr) + "</dd></div>" : "") +
          "<div><dt>" + tasteLabel + "</dt><dd>" + esc(tags) + "</dd></div>" +
        "</dl>" +
        pairingMarkup(cat, item) +
        '<div class="result-card__maps">' +
          '<p class="result-card__maplabel">📍 ' + esc(cat.mapLabel) + "</p>" +
          '<div class="result-card__mapbtns">' +
            '<a class="btn btn--map btn--naver" href="' + esc(urls.naver) + '" target="_blank" rel="noopener noreferrer">🧭 네이버 지도 근처 검색</a>' +
            '<a class="btn btn--map btn--kakao" href="' + esc(urls.kakao) + '" target="_blank" rel="noopener noreferrer">🧭 카카오맵 근처 검색</a>' +
          "</div>" +
          '<p class="result-card__mapnote">한 번 누르면 내 위치 기준으로 근처 ' + esc(cat.placeWord || (cat.id === "drinks" ? "카페" : "식당")) + "을 바로 찾아줘요.</p>" +
          '<a class="btn btn--coupang" data-coupang="1" href="' + esc(coupang) + '" target="_blank" rel="noopener noreferrer sponsored">' +
            '<span class="btn__emoji" aria-hidden="true">🛒</span> 집에서 밀키트·재료 보기</a>' +
          '<p class="result-card__coupangnote">집에서 해먹고 싶은 날, 쿠팡에서 재료를 찾아보세요.</p>' +
        "</div>" +
        '<div class="result-card__actions">' +
          '<button type="button" class="btn btn--fav' + (fav ? " is-on" : "") + '" data-act="fav-toggle" data-cat="' + esc(cat.id) + '" data-id="' + esc(item.id) + '"' +
            ' aria-pressed="' + (fav ? "true" : "false") + '">' + (fav ? "❤️ 찜한 메뉴" : "❤️ 즐겨찾기") + "</button>" +
          (confirmed
            ? '<span class="saved-badge">✓ 기록에 저장됨</span>'
            : '<button type="button" class="btn btn--primary" data-act="confirm">✅ 이걸로 결정!</button>') +
          '<button type="button" class="btn btn--ghost" data-act="draw">🎰 다시 뽑기</button>' +
          '<button type="button" class="btn btn--card" data-act="save-card">📸 결과 카드 저장</button>' +
          '<button type="button" class="btn btn--ghost btn--share" data-act="share">💬 단톡방 공유하기</button>' +
        "</div>" +
        (confirmed ? '<p class="result-card__savednote">최근 결정 기록에 저장했어요. 기록 지우기는 아래에서.</p>' : "") +
      "</article>";
  }

  function showResult(item, opts) {
    opts = opts || {};
    var cat = opts.category || category();
    var confirmed = opts.confirmed ||
      (state.confirmedKey === cat.id + ":" + item.id);
    state.lastResult = item;
    state.lastResultCategory = cat.id;
    html($("result-slot"), resultMarkup(cat, item, confirmed));
    renderRoller(item);
    var drawBtn = $("draw-btn");
    if (drawBtn) {
      drawBtn.disabled = false;
      drawBtn.innerHTML = '<span class="btn__emoji" aria-hidden="true">🎰</span> 다시 뽑기';
    }
    toggleClass($("result-slot"), "is-shown", true);
    if (opts.scroll && $("result-slot") && $("result-slot").scrollIntoView) {
      try { $("result-slot").scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) { /* 무시 */ }
    }
  }

  function clearResult() {
    html($("result-slot"), "");
    toggleClass($("result-slot"), "is-shown", false);
    state.lastResult = null;
    state.lastResultCategory = null;
    state.confirmedKey = null;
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
    updateUrl(item.id);
    toast("저장 완료! 오늘은 " + item.name + " 🍴");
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
      "복사 완료! 단톡방에 붙여넣기만 하면 돼요 💬",
      "자동 복사가 안 됐어요. 결과 카드를 길게 눌러 복사해 주세요");
  }

  /* ---------- 단톡방 투표: 후보 3종 한 번에 뽑아 원클릭 복사 ---------- */
  function voteCopyMessages() {
    return [
      "복사 완료! 단톡방에 붙여넣기만 하면 돼요 🗳️",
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
          '<p class="vote-card__kicker">🗳️ 오늘 ' + esc(cat.shareLabel) + " 후보 " + items.length + "종</p>" +
          '<button type="button" class="linkbtn" data-act="vote-close">닫기</button>' +
        "</div>" +
        '<ol class="vote-list">' + rows + "</ol>" +
        '<pre class="vote-card__preview" aria-label="복사된 문구">' + esc(state.voteText) + "</pre>" +
        '<div class="vote-card__actions">' +
          '<button type="button" class="btn btn--primary btn--sm" data-act="vote-copy">📋 문구 다시 복사</button>' +
          '<button type="button" class="btn btn--ghost btn--sm" data-act="vote">🎲 다시 뽑기</button>' +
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

  /* ---------- 월~금 5일 점심 식단 뽑기 ----------
     점심 탭에서만 보입니다. 지금 점심 필터·어제 먹은 메뉴 제외 조건을 그대로 쓰고,
     월·화·수·목·금 다섯 날을 겹치지 않게 한 번에 뽑습니다. */
  function weekPool() {
    var cat = Core.categoryById("lunch");
    return Core.filterPool(cat.items, cat, filtersOf("lunch"), recentExcludeIds());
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
          ' aria-label="' + esc(d.day) + '요일 메뉴 다시 뽑기" title="다시 뽑기">🔄</button>' +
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
          '<button type="button" class="btn btn--ghost btn--sm" data-act="week">🔄 전체 다시 뽑기</button>' +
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
      toast("월~금 점심 5일치를 한 번에 뽑았어요 📅");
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
    toast((day || "") + "요일은 " + (item ? item.name : "후보 없음") + "으로 바꿨어요");
  }

  function copyWeek() {
    if (!state.weekText) return;
    copyToClipboard(state.weekText,
      "복사 완료! 단톡방이나 메모장에 붙여넣기만 하면 돼요 📅",
      "자동 복사가 안 됐어요. 위 문구를 길게 눌러 선택해 주세요");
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

    /* 카테고리 라벨 */
    drawCardText(ctx, d.kicker, cx, py + 196, { size: Math.round(W * 0.034), weight: 700, color: "#7e6369" });

    /* 메뉴 이모지 */
    drawCardText(ctx, d.emoji, cx, py + 360, { size: Math.round(W * 0.176), weight: 400, color: "#3b282c" });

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
    var canvas = resultCardCanvas(data);
    if (!canvas) {
      toast("이 브라우저에서는 이미지 저장이 안 돼요. 화면을 캡처해 주세요 📷");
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
                toast("공유 화면에서 ‘이미지 저장’을 누르면 사진첩에 저장돼요 📸");
              }, function () {
                if (downloadBlob(blob, CARD_FILE)) toast("결과 카드를 저장했어요 📸");
              });
            }
            return true;
          }
        }
      } catch (e) { /* 아래 다운로드로 */ }
      if (downloadBlob(blob, CARD_FILE)) {
        toast("결과 카드를 저장했어요 📸 " + CARD_FILE);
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
        toast("결과 카드를 저장했어요 📸 " + CARD_FILE);
        return true;
      }
    } catch (e) { /* 아래 안내 */ }
    toast("이 브라우저에서는 이미지 저장이 안 돼요. 화면을 캡처해 주세요 📷");
    return false;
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
    clearVote();
    clearWeek();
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
    renderFilters();
    renderPool();
    renderMode();
    renderFavorites();
    renderPanel();
    renderHistory();
    renderWeek();
    var toggle = $("exclude-recent");
    if (toggle) toggle.checked = state.excludeRecent;
    if (state.mode === "random") renderRandomIdle();
    renderCup();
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
    } else if (act === "filter") {
      setFilter(el.getAttribute("data-group"), el.getAttribute("data-value") || "");
    } else if (act === "reset") {
      resetFilters();
    } else if (act === "mode") {
      setMode(el.getAttribute("data-mode"));
    } else if (act === "draw") {
      startRandom();
    } else if (act === "confirm") {
      confirmPick();
    } else if (act === "share") {
      shareResult();
    } else if (act === "vote") {
      drawVote();
    } else if (act === "vote-copy") {
      copyVote();
    } else if (act === "vote-close") {
      clearVote();
    } else if (act === "week") {
      drawWeek();
    } else if (act === "week-redraw") {
      redrawWeek(parseInt(el.getAttribute("data-index"), 10));
    } else if (act === "week-copy") {
      copyWeek();
    } else if (act === "week-close") {
      clearWeek();
    } else if (act === "save-card") {
      saveResultCard();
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

  function init() {
    var prefs = loadPrefs();
    if (prefs) {
      if (prefs.categoryId && Core.categoryById(prefs.categoryId)) state.categoryId = prefs.categoryId;
      if (typeof prefs.excludeRecent === "boolean") state.excludeRecent = prefs.excludeRecent;
      if (prefs.mode === "cup") state.mode = "cup";
      DATA.categories.forEach(function (c) {
        state.filters[c.id] = sanitizeFilters(c, prefs.filters && prefs.filters[c.id]);
      });
    }
    state.history = loadHistory();
    state.favorites = loadFavorites();

    var deepItem = applyQuery();

    if (document.addEventListener) {
      document.addEventListener("click", onDocumentClick);
    }
    var tabs = $("category-tabs");
    if (tabs && tabs.addEventListener) tabs.addEventListener("keydown", onTabsKeydown);
    var toggle = $("exclude-recent");
    if (toggle && toggle.addEventListener) {
      toggle.addEventListener("change", function () { setExcludeRecent(toggle.checked); });
    }

    renderAll();

    if (deepItem) {
      state.categoryId = deepItem.category.id;
      state.mode = "random";
      state.confirmedKey = null;
      renderAll();
      showResult(deepItem.item, { category: deepItem.category, scroll: true });
    }
  }

  window.MenuPickerApp = {
    init: init,
    state: state,
    setCategory: setCategory,
    setFilter: setFilter,
    resetFilters: resetFilters,
    setMode: setMode,
    setExcludeRecent: setExcludeRecent,
    currentPool: currentPool,
    startRandom: startRandom,
    confirmPick: confirmPick,
    shareResult: shareResult,
    drawVote: drawVote,
    copyVote: copyVote,
    clearVote: clearVote,
    drawFromFavorites: drawFromFavorites,
    toggleFav: toggleFav,
    removeFav: removeFav,
    clearFavorites: clearFavorites,
    setPanelTab: setPanelTab,
    openSavedItem: openSavedItem,
    loadFavorites: loadFavorites,
    MAX_FAVORITES: MAX_FAVORITES,
    drawWeek: drawWeek,
    redrawWeek: redrawWeek,
    copyWeek: copyWeek,
    clearWeek: clearWeek,
    weekPool: weekPool,
    saveResultCard: saveResultCard,
    resultCardCanvas: resultCardCanvas,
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
