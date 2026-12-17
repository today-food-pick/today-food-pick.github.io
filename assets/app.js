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
  var MAX_HISTORY = 12;

  var state = {
    categoryId: "lunch",
    filters: {},            /* { lunch: { type: ["한식"], budget: ["under10"] } } */
    excludeRecent: true,
    mode: "random",
    history: [],
    pool: [],
    lastResult: null,
    lastResultCategory: null,
    confirmedKey: null,
    rolling: false,
    rollToken: 0,
    tournament: null,
    cupActive: false,
    clearArmed: false,
    clearTimer: null,
    toastTimer: null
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
    return '<button type="button" class="chip' + (active ? " is-active" : "") + (count === 0 ? " is-empty" : "") + '"' +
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
  function resultMarkup(cat, item, confirmed) {
    var urls = Core.mapUrls(cat, item);
    var tags = (item.tags || []).slice(0, 3).join(" · ");
    var tasteLabel = cat.id === "drinks" ? "이런 맛이에요" : "이런 날 좋아요";
    return '' +
      '<article class="result-card" data-item="' + esc(item.id) + '">' +
        '<div class="result-card__top">' +
          '<div class="result-card__emoji" aria-hidden="true">' + item.emoji + "</div>" +
          '<div class="result-card__title">' +
            '<p class="result-card__kicker">' + esc(cat.resultLabel) + "</p>" +
            "<h3>" + esc(item.name) + "</h3>" +
            '<p class="result-card__meta"><span class="pill">' + esc(item.group) + "</span>" +
              "<span>" + esc(Core.priceLabel(item)) + "</span></p>" +
          "</div>" +
        "</div>" +
        '<p class="result-card__note">“' + esc(item.note) + "”</p>" +
        '<dl class="result-facts">' +
          "<div><dt>" + esc(cat.pairingLabel) + "</dt><dd>" + esc(item.pairing) + "</dd></div>" +
          "<div><dt>" + tasteLabel + "</dt><dd>" + esc(tags) + "</dd></div>" +
        "</dl>" +
        '<div class="result-card__maps">' +
          '<p class="result-card__maplabel">📍 ' + esc(cat.mapLabel) + "</p>" +
          '<div class="result-card__mapbtns">' +
            '<a class="btn btn--map btn--naver" href="' + esc(urls.naver) + '" target="_blank" rel="noopener noreferrer">네이버 지도</a>' +
            '<a class="btn btn--map btn--kakao" href="' + esc(urls.kakao) + '" target="_blank" rel="noopener noreferrer">카카오맵</a>' +
          "</div>" +
        "</div>" +
        '<div class="result-card__actions">' +
          (confirmed
            ? '<span class="saved-badge">✓ 기록에 저장됨</span>'
            : '<button type="button" class="btn btn--primary" data-act="confirm">✅ 이걸로 결정!</button>') +
          '<button type="button" class="btn btn--ghost" data-act="draw">🎰 다시 뽑기</button>' +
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
        '<span class="cup-card__meta">' + esc(a.group) + " · " + esc(Core.priceLabel(a)) + "</span>" +
        '<span class="cup-card__pick">이걸로</span>' +
      "</button>" +
      '<span class="cup-vs-label" aria-hidden="true">VS</span>' +
      '<button type="button" class="cup-card" data-act="cup-pick" data-side="1">' +
        '<span class="cup-card__emoji" aria-hidden="true">' + b.emoji + "</span>" +
        '<span class="cup-card__name">' + esc(b.name) + "</span>" +
        '<span class="cup-card__meta">' + esc(b.group) + " · " + esc(Core.priceLabel(b)) + "</span>" +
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
        "</button></li>";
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
    renderFilters();
    renderPool();
    renderRandomIdle();
    renderCupPlan();
    if (state.lastResult) {
      var cat = Core.categoryById(state.lastResultCategory) || category();
      showResult(state.lastResult, { category: cat, confirmed: false });
    }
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
    showResult(item, { confirmed: true });
    renderFilters();
    renderPool();
    renderRandomIdle();
    renderCupPlan();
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

  function shareResult() {
    if (!state.lastResult) return;
    var cat = Core.categoryById(state.lastResultCategory) || category();
    var text = Core.shareText(cat, state.lastResult, SITE_URL);
    function done(ok) {
      toast(ok
        ? "복사 완료! 단톡방에 붙여넣기만 하면 돼요 💬"
        : "자동 복사가 안 됐어요. 결과 카드를 길게 눌러 복사해 주세요");
    }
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
    renderHistory();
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
    } else if (q.tab === "drinks" || q.tab === "dinner" || q.tab === "lunch") {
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
