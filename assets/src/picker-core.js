/* =========================================================
   오늘 뭐 먹지 — 선택 로직 (UI와 분리된 순수 함수)
   ---------------------------------------------------------
   app.js 는 이 모듈만 호출하고, 테스트(tests/picker.test.js)는
   브라우저 없이 같은 함수를 직접 검증합니다.
   ========================================================= */
(function (global) {
  "use strict";

  var DAY = 24 * 60 * 60 * 1000;
  var CARD_FOOTER = "today-food-pick.github.io";

  /* ---------- 기본 조회 ---------- */
  function categories() {
    return (global.MENU_DATA && global.MENU_DATA.categories) || [];
  }

  function categoryById(id) {
    var list = categories();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function itemsOf(categoryId) {
    var cat = categoryById(categoryId);
    return cat ? cat.items || [] : [];
  }

  function itemById(categoryId, itemId) {
    var items = itemsOf(categoryId);
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === itemId) return items[i];
    }
    return null;
  }

  function findItemAnywhere(itemId) {
    var list = categories();
    for (var i = 0; i < list.length; i++) {
      var found = itemById(list[i].id, itemId);
      if (found) return { category: list[i], item: found };
    }
    return null;
  }

  /* ---------- 가격 ---------- */
  function comma(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function priceLabel(item) {
    if (!item || !item.price || item.price.length < 2) return "";
    var min = comma(item.price[0]);
    var max = comma(item.price[1]);
    var head = item.priceNote ? item.priceNote + " " : "";
    if (item.price[0] === item.price[1]) return head + min + "원";
    return head + min + "~" + max + "원";
  }

  /* ---------- 필터 ----------
     filters: { type: ["한식"], mood: ["혼밥"], ... }
     - 같은 그룹 안의 값은 OR, 그룹끼리는 AND
     - type 그룹은 item.group, temp 그룹은 item.temp, 나머지는 item.tags
  ---------------------------------- */
  function groupValues(category, key) {
    var groups = category.filters || [];
    for (var i = 0; i < groups.length; i++) {
      if (groups[i].key === key) return groups[i];
    }
    return null;
  }

  function matchesOption(item, category, key, value) {
    var def = groupValues(category, key);
    var kind = def ? def.kind : "tag";
    if (kind === "group") return item.group === value;
    if (kind === "temp") {
      return item.temp === "both" || item.temp === value;
    }
    if (kind === "exclude") {
      /* 제외 칩: 그 재료가 들어간 메뉴면 탈락 */
      return (item.ex || []).indexOf(value) === -1;
    }
    if (kind === "budget") {
      var opt = null;
      (def.options || []).forEach(function (o) { if (o.value === value) opt = o; });
      if (!opt || !item.price) return false;
      var mid = (item.price[0] + item.price[1]) / 2;
      if (opt.min != null && mid <= opt.min) return false;
      if (opt.max != null && mid > opt.max) return false;
      return true;
    }
    if (def && def.options && def.options.length && def.options.indexOf(value) === -1) {
      return false;
    }
    return (item.tags || []).indexOf(value) > -1;
  }

  function matchesFilters(item, category, filters, skipKey) {
    filters = filters || {};
    var keys = Object.keys(filters);
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      if (key === skipKey) continue;
      var values = filters[key];
      if (!values || !values.length) continue;
      var def = groupValues(category, key);
      if (def && def.kind === "exclude") {
        /* 제외 칩은 AND: 고른 재료가 하나라도 들어 있으면 탈락 */
        for (var k = 0; k < values.length; k++) {
          if (!matchesOption(item, category, key, values[k])) return false;
        }
        continue;
      }
      var hit = false;
      for (var j = 0; j < values.length; j++) {
        if (matchesOption(item, category, key, values[j])) { hit = true; break; }
      }
      if (!hit) return false;
    }
    return true;
  }

  function filterPool(items, category, filters, excludeIds, dietFilters) {
    var ex = excludeIds || [];
    var out = [];
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      if (ex.indexOf(item.id) > -1) continue;
      if (!matchesFilters(item, category, filters)) continue;
      if (!passesDietItem(item, dietFilters)) continue;
      out.push(item);
    }
    return out;
  }

  /* 그룹별 옵션 값 목록 (데이터에서 순서대로, 중복 없이) */
  function optionValues(category, key) {
    var def = groupValues(category, key);
    if (!def) return [];
    if (def.kind === "group") {
      var seen = {}, out = [];
      (category.items || []).forEach(function (it) {
        if (!seen[it.group]) { seen[it.group] = 1; out.push(it.group); }
      });
      return out;
    }
    if (def.kind === "temp") {
      if (def.options && def.options.length) {
        return def.options.map(function (o) { return o.value; });
      }
      return ["ice", "hot"];
    }
    if (def.kind === "exclude" || def.kind === "budget") {
      return (def.options || []).map(function (o) { return o.value; });
    }
    /* 태그형 그룹: 필터 정의에 옵션이 있으면 그 옵션 중 실제로 쓰이는 것만 */
    if (def.options && def.options.length) {
      var usedTag = {};
      (category.items || []).forEach(function (it) {
        (it.tags || []).forEach(function (t) { usedTag[t] = 1; });
      });
      return def.options.filter(function (v) { return usedTag[v]; });
    }
    /* 옵션 정의가 없으면 데이터에 등장하는 순서대로 */
    var seenTag = {}, tags = [];
    (category.items || []).forEach(function (it) {
      (it.tags || []).forEach(function (t) {
        if (matchesOption(it, category, key, t) && !seenTag[t]) {
          seenTag[t] = 1; tags.push(t);
        }
      });
    });
    return tags;
  }

  /* 칩으로 그릴 옵션 목록: [{value, label}] */
  function filterOptionList(category, key) {
    var def = groupValues(category, key);
    if (!def) return [];
    if (def.kind === "budget" || def.kind === "temp" || def.kind === "exclude") {
      if (def.options && def.options.length) {
        return def.options.map(function (o) {
          return { value: o.value, label: o.label };
        });
      }
      return optionValues(category, key).map(function (v) {
        return { value: v, label: v === "ice" ? "아이스" : v === "hot" ? "핫" : v };
      });
    }
    return optionValues(category, key).map(function (v) {
      return { value: v, label: v };
    });
  }

  /* 각 칩에 표시할 "이 칩을 고르면 몇 개" (다른 줄 조건은 반영)
     제외 칩은 한 줄이 AND로 묶이므로 이미 고른 제외 조건까지 반영한 개수를 보여 줍니다. */
  function optionCounts(items, category, filters, key, excludeIds) {
    var ex = excludeIds || [];
    var def = groupValues(category, key);
    var sameKeySkip = (def && def.kind === "exclude") ? null : key;
    var base = items.filter(function (it) {
      return ex.indexOf(it.id) === -1 && matchesFilters(it, category, filters, sameKeySkip);
    });
    var counts = {};
    filterOptionList(category, key).forEach(function (opt) {
      counts[opt.value] = base.filter(function (it) {
        return matchesOption(it, category, key, opt.value);
      }).length;
    });
    return counts;
  }

  function activeFilterCount(filters) {
    var n = 0;
    Object.keys(filters || {}).forEach(function (k) {
      n += (filters[k] || []).length;
    });
    return n;
  }

  /* ---------- 칼로리 · 식사 형태 · 들어간 재료 ----------
     칼로리는 1인분(음료는 1잔) 기준 대략적인 범위로 참고용입니다. */
  var FORMS = {
    delivery: { key: "delivery", emoji: "🛵", label: "배달 추천", short: "배달" },
    dine: { key: "dine", emoji: "🍽️", label: "매장 식사", short: "매장" },
    home: { key: "home", emoji: "🏠", label: "집밥·간편", short: "집밥" }
  };

  var EXCLUDE_META = {
    seafood: { emoji: "🐟", label: "해산물" },
    meat: { emoji: "🥩", label: "고기" },
    spicy: { emoji: "🌶️", label: "매운맛" },
    noodle: { emoji: "🍜", label: "면·밀가루" },
    dairy: { emoji: "🥛", label: "유제품" },
    egg: { emoji: "🥚", label: "계란" },
    caffeine: { emoji: "☕", label: "카페인" }
  };

  function kcalLabel(item) {
    if (!item || !item.kcal || item.kcal.length < 2) return "";
    if (item.kcal[0] === item.kcal[1]) return "약 " + comma(item.kcal[0]) + "kcal";
    return "약 " + comma(item.kcal[0]) + "~" + comma(item.kcal[1]) + "kcal";
  }

  function formInfo(item) {
    return (item && FORMS[item.form]) || null;
  }

  function formLabel(item) {
    var f = formInfo(item);
    return f ? f.emoji + " " + f.label : "";
  }

  /* 그 메뉴에 들어간(제외 칩이 반응하는) 재료 목록 */
  function ingredients(item) {
    var list = (item && item.ex) || [];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var meta = EXCLUDE_META[list[i]];
      if (meta) out.push(meta);
    }
    return out;
  }

  function ingredientsLine(item) {
    return ingredients(item).map(function (m) { return m.emoji + " " + m.label; }).join(" · ");
  }

  /* 목록 한 줄에 쓰는 요약: "한식 · 8,000~10,000원 · 약 400~650kcal" */
  function metaLine(item) {
    var parts = [];
    if (item && item.group) parts.push(item.group);
    var price = priceLabel(item);
    if (price) parts.push(price);
    var kcal = kcalLabel(item);
    if (kcal) parts.push(kcal);
    return parts.join(" · ");
  }

  /* ---------- 무작위 ---------- */
  function pickRandom(pool, rng) {
    if (!pool || !pool.length) return null;
    var r = (rng || Math.random)();
    if (r < 0) r = 0;
    if (r >= 1) r = 0.999999999;
    return pool[Math.floor(r * pool.length)];
  }

  function shuffle(list, rng) {
    var arr = list.slice();
    var rand = rng || Math.random;
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function sample(list, n, rng) {
    return shuffle(list, rng).slice(0, n);
  }

  /* ---------- 토너먼트 ---------- */
  function roundLabel(size) {
    if (size >= 16) return "16강";
    if (size === 8) return "8강";
    if (size === 4) return "4강";
    if (size === 2) return "결승";
    return size + "강";
  }

  function tournamentPlan(n) {
    if (n >= 16) {
      return {
        size: 16,
        label: "16강",
        sampled: n > 16,
        notice: n > 16
          ? "후보 " + n + "개 중 무작위로 16개만 16강에 올라갑니다."
          : "후보 16개로 16강을 진행합니다."
      };
    }
    if (n >= 8) {
      return {
        size: 8,
        label: "8강",
        sampled: n > 8,
        notice: n > 8
          ? "후보 " + n + "개라 무작위로 8개만 8강에 올라갑니다."
          : "후보 8개로 8강을 진행합니다."
      };
    }
    if (n >= 4) {
      return {
        size: 4,
        label: "4강",
        sampled: n > 4,
        notice: n > 4
          ? "후보 " + n + "개라 무작위로 4개만 4강에 올라갑니다."
          : "후보 4개로 4강을 진행합니다."
      };
    }
    if (n >= 2) {
      return {
        size: 2,
        label: "결승",
        sampled: n > 2,
        notice: n > 2
          ? "후보 " + n + "개라 무작위로 2개만 결승에 올라갑니다."
          : "후보 2개, 바로 결승입니다."
      };
    }
    if (n === 1) {
      return {
        size: 1,
        label: "우승",
        sampled: false,
        notice: "후보가 1개뿐이라 바로 우승입니다."
      };
    }
    return { size: 0, label: "", sampled: false, notice: "조건에 맞는 후보가 없습니다." };
  }

  function createTournament(pool, rng) {
    var plan = tournamentPlan(pool ? pool.length : 0);
    var state = {
      size: plan.size,
      label: plan.label,
      notice: plan.notice,
      sampled: plan.sampled,
      entrants: [],
      current: [],
      round: 0,
      match: 0,
      picks: [],
      snapshots: [],
      champion: null
    };
    if (!plan.size) return state;
    if (plan.size === 1) {
      state.entrants = pool.slice(0, 1);
      state.current = state.entrants.slice();
      state.champion = state.current[0];
      return state;
    }
    state.entrants = sample(pool, plan.size, rng);
    state.current = state.entrants.slice();
    return state;
  }

  function currentPair(t) {
    if (!t || t.champion || !t.current.length) return null;
    return { a: t.current[t.match * 2], b: t.current[t.match * 2 + 1] };
  }

  function progress(t) {
    var total = t.current.length / 2;
    return {
      roundLabel: roundLabel(t.current.length),
      match: t.match + 1,
      total: total,
      remaining: t.current.length
    };
  }

  function snapshot(t) {
    t.snapshots.push(JSON.stringify({
      current: t.current.map(function (x) { return x.id; }),
      round: t.round,
      match: t.match,
      picks: t.picks
    }));
  }

  function choose(t, side) {
    if (!t || t.champion) return { done: true, champion: t ? t.champion : null };
    var pair = currentPair(t);
    if (!pair) return { done: true, champion: t.champion };
    var winner = side === 1 ? pair.b : pair.a;
    snapshot(t);
    t.picks.push({
      round: t.round,
      match: t.match,
      a: pair.a.id,
      b: pair.b.id,
      winner: winner.id
    });
    t.match += 1;

    if (t.match * 2 >= t.current.length) {
      /* 이번 라운드 종료 → 승자 모아 다음 라운드 */
      var winners = t.current.filter(function (item, idx) {
        var matchIdx = Math.floor(idx / 2);
        var pick = null;
        for (var i = t.picks.length - 1; i >= 0; i--) {
          if (t.picks[i].round === t.round && t.picks[i].match === matchIdx) {
            pick = t.picks[i]; break;
          }
        }
        if (!pick) return false;
        return pick.winner === item.id;
      });
      if (winners.length === 1) {
        t.champion = winners[0];
        t.current = winners;
      } else {
        t.current = winners;
        t.round += 1;
        t.match = 0;
      }
    }
    return { done: !!t.champion, champion: t.champion };
  }

  function undo(t) {
    if (!t || !t.snapshots.length) return false;
    var prev = JSON.parse(t.snapshots.pop());
    var lookup = {};
    t.entrants.forEach(function (it) { lookup[it.id] = it; });
    t.current = prev.current.map(function (id) { return lookup[id]; }).filter(function (x) { return !!x; });
    t.round = prev.round;
    t.match = prev.match;
    t.picks = prev.picks;
    t.champion = null;
    return true;
  }

  /* ---------- 최근 기록 / 어제 뽑은 메뉴 ---------- */
  function dayStart(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  }

  function toDate(value) {
    if (value instanceof Date) return value;
    var d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }

  /* 어제 또는 오늘 뽑은 항목인지 (자정 기준) */
  function isRecent(entry, now) {
    if (!entry || !entry.at) return false;
    var at = toDate(entry.at), base = toDate(now) || new Date();
    if (!at) return false;
    return at.getTime() >= dayStart(base) - DAY;
  }

  function recentIds(history, now) {
    var ids = [];
    (history || []).forEach(function (entry) {
      if (isRecent(entry, now) && ids.indexOf(entry.id) === -1) ids.push(entry.id);
    });
    return ids;
  }

  function addHistory(history, item, categoryId, nowIso, max, source) {
    var limit = max || 12;
    var entry = {
      id: item.id,
      name: item.name,
      emoji: item.emoji,
      category: categoryId,
      at: nowIso || new Date().toISOString()
    };
    if (source) entry.source = source;
    var rest = (history || []).filter(function (h) {
      return !(h.id === entry.id && h.category === entry.category);
    });
    return [entry].concat(rest).slice(0, limit);
  }

  /* ---------- 최근 먹은 메뉴 빼기 (최근 3일 / 7일 / 최근 5회) ----------
     history 는 최신이 앞에 오는 [{ id, at, ... }] 목록입니다.
     '3d' → 오늘·어제·그제(자정 기준 3일), '7d' → 오늘 포함 7일,
     '5n' → 최근 기록 5개(중복 메뉴는 하나로). */
  var RECENT_WINDOW_OPTIONS = [
    { value: "3d", label: "최근 3일" },
    { value: "7d", label: "최근 7일" },
    { value: "5n", label: "최근 5회" }
  ];

  function recentWindowIds(history, now, mode) {
    history = history || [];
    var m = mode || "3d";
    var out = [];
    if (m === "5n") {
      for (var i = 0; i < history.length && out.length < 5; i++) {
        var e = history[i];
        if (e && e.id && out.indexOf(e.id) === -1) out.push(e.id);
      }
      return out;
    }
    var days = m === "7d" ? 7 : 3;
    var base = toDate(now) || new Date();
    var cutoff = dayStart(base) - (days - 1) * DAY;
    history.forEach(function (entry) {
      if (!entry || !entry.id || !entry.at) return;
      var at = toDate(entry.at);
      if (!at) return;
      if (at.getTime() >= cutoff && out.indexOf(entry.id) === -1) out.push(entry.id);
    });
    return out;
  }

  /* ---------- 식단 제한·알레르기 필터 & 당류·나트륨·카페인 뱃지 ----------
     NUTRITION_DATA.flags(273종 메뉴 + 브랜드·편의점 38종 + 다이어트 35종)의
     대략 추정치를 씁니다. 실제 조리법·제품·매장에 따라 다를 수 있습니다. */
  var DIET_FILTERS = [
    { key: "lowSugar", emoji: "🍬", label: "저당·담백", short: "저당·담백",
      note: "당류가 낮고 지방이 적은 담백한 메뉴만 (매운맛 제외)" },
    { key: "lowSodium", emoji: "🧂", label: "저염", short: "저염",
      note: "나트륨이 높은 국물·면·분식·가공육 메뉴를 뺍니다" },
    { key: "noSeafood", emoji: "🐟", label: "해산물 제외", short: "해산물",
      note: "생선·조개·오징어·새우·게·어묵 등 해산물이 든 메뉴를 뺍니다" },
    { key: "noDairyNoodle", emoji: "🥛", label: "유제품·면류 제외", short: "유제품·면류",
      note: "우유·치즈·크림이나 면·밀가루가 든 메뉴를 뺍니다" },
    { key: "noSpicy", emoji: "🌶️", label: "매운 음식 제외", short: "매운 음식",
      note: "매운맛 태그가 있는 메뉴를 뺍니다" },
    { key: "noCaffeine", emoji: "☕", label: "카페인 제외", short: "카페인",
      note: "커피·홍차·녹차 등 카페인이 있는 음료를 뺍니다" }
  ];

  function dietFilterList() { return DIET_FILTERS; }

  function dietFilterByKey(key) {
    for (var i = 0; i < DIET_FILTERS.length; i++) {
      if (DIET_FILTERS[i].key === key) return DIET_FILTERS[i];
    }
    return null;
  }

  function normalizeDietFilters(filters) {
    var out = {};
    if (!filters || typeof filters !== "object") return out;
    DIET_FILTERS.forEach(function (f) { if (filters[f.key]) out[f.key] = true; });
    return out;
  }

  function activeDietCount(filters) {
    var n = 0;
    DIET_FILTERS.forEach(function (f) { if (filters && filters[f.key]) n++; });
    return n;
  }

  function dietFlagFor(source, id) {
    var flags = nutritionData().flags || {};
    if (source === "diet") return (flags.diet || {})[id] || null;
    if (source === "brand" || source === "cvs") return (flags.brand || {})[id] || null;
    return (flags.items || {})[id] || null;
  }

  function passesDietFlags(flag, ex, filters) {
    if (!filters) return true;
    var exList = ex || (flag && flag.ex) || [];
    if (filters.noSeafood && exList.indexOf("seafood") > -1) return false;
    if (filters.noDairyNoodle && (exList.indexOf("dairy") > -1 || exList.indexOf("noodle") > -1)) return false;
    if (filters.noSpicy && exList.indexOf("spicy") > -1) return false;
    if (filters.noCaffeine && (exList.indexOf("caffeine") > -1 || (flag && flag.caffeine && flag.caffeine !== "none"))) return false;
    if (filters.lowSugar && flag && flag.light === false) return false;
    if (filters.lowSodium && flag && flag.sodium === "high") return false;
    return true;
  }

  function passesDietItem(item, filters) {
    if (!item) return true;
    return passesDietFlags(dietFlagFor("menu", item.id), item.ex, filters);
  }

  function passesDietBrand(item, filters) {
    if (!item) return true;
    var fl = dietFlagFor("brand", item.id);
    return passesDietFlags(fl, fl ? fl.ex : [], filters);
  }

  function passesDietMeal(meal, filters) {
    if (!meal) return true;
    var fl = dietFlagFor("diet", meal.id);
    return passesDietFlags(fl, fl ? fl.ex : [], filters);
  }

  function passesDietEntry(entry, filters) {
    if (!entry) return true;
    var source = entry.source;
    if (source === "diet") return passesDietMeal(entry, filters);
    if (source === "brand" || source === "cvs") return passesDietFlags(dietFlagFor("brand", entry.id), entry.ex, filters);
    return passesDietItem(entry, filters);
  }

  function dietBadgesFor(flag, opts) {
    opts = opts || {};
    var out = [];
    if (!flag) return out;
    if (flag.sugar === "high") {
      out.push({ key: "sugar", emoji: "🍬", label: "당류 주의", detail: "당류 약 " + flag.sugarG + "g" });
    }
    if (flag.caffeine === "high") {
      out.push({ key: "caffeine", emoji: "☕", label: "카페인 주의", detail: "카페인 약 " + flag.caffeineMg + "mg" });
    } else if (flag.caffeine === "mid") {
      out.push({ key: "caffeine-mid", emoji: "☕", label: "카페인 함유", detail: "카페인 약 " + flag.caffeineMg + "mg" });
    }
    if (opts.includeSodium && flag.sodium === "high") {
      out.push({ key: "sodium", emoji: "🧂", label: "나트륨 높음", detail: "나트륨 약 " + comma(flag.sodiumMg) + "mg" });
    }
    return out;
  }

  function dietBadges(source, id, opts) {
    return dietBadgesFor(dietFlagFor(source, id), opts);
  }

  function dietBadgesForItem(item, opts) {
    return item ? dietBadges("menu", item.id, opts) : [];
  }

  /* 페어링 추천(음료·디저트)은 규칙 문구라 메뉴 id가 없어 이름으로 대략 판정합니다. */
  var PAIRING_DIET = {
    "레몬에이드": { sugar: "high", sugarG: 36 },
    "자몽에이드": { sugar: "high", sugarG: 36 },
    "유자차": { sugar: "high", sugarG: 33 },
    "복숭아 아이스티": { sugar: "high", sugarG: 28, caffeine: "mid", caffeineMg: 15 },
    "바닐라 아이스크림": { sugar: "high", sugarG: 30 },
    "바닐라 푸딩": { sugar: "high", sugarG: 28 },
    "티라미수": { sugar: "high", sugarG: 25, caffeine: "mid", caffeineMg: 30 },
    "요거트 스무디": { sugar: "high", sugarG: 38 },
    "콜라": { sugar: "high", sugarG: 35 },
    "사이다": { sugar: "high", sugarG: 33 },
    "하이볼": { sugar: "mid", sugarG: 12 },
    "아이스 아메리카노": { caffeine: "high", caffeineMg: 150 },
    "녹차": { caffeine: "mid", caffeineMg: 30 }
  };

  function pairingBadges(name) {
    return dietBadgesFor(PAIRING_DIET[name] || null, { includeSodium: false });
  }

  function favoritesOnlyPool(items, favorites, categoryId) {
    return (items || []).filter(function (it) {
      return isFavorite(favorites, categoryId, it.id);
    });
  }

  function pad2(n) { return (n < 10 ? "0" : "") + n; }

  function historyLabel(at, now) {
    var d = toDate(at), base = toDate(now) || new Date();
    if (!d) return "";
    var time = pad2(d.getHours()) + ":" + pad2(d.getMinutes());
    var diffDays = Math.round((dayStart(base) - dayStart(d)) / DAY);
    if (diffDays === 0) return "오늘 " + time;
    if (diffDays === 1) return "어제 " + time;
    return (d.getMonth() + 1) + "월 " + d.getDate() + "일";
  }

  /* ---------- 공유 / 지도 ---------- */
  /* 내 근처 검색: 메뉴 검색어에 '맛집'(음료는 '카페')을 붙여
     지도 앱이 현재 위치 기준 주변 결과를 보여 주도록 합니다. */
  function mapSearchQuery(category, item) {
    var base = (item && (item.search || item.name)) || "";
    var suffix = category && category.id === "drinks" ? " 카페" : " 맛집";
    return base + suffix;
  }

  function mapUrls(category, item) {
    var q = encodeURIComponent(mapSearchQuery(category, item));
    return {
      naver: "https://map.naver.com/p/search/" + q,
      kakao: "https://map.kakao.com/link/search/" + q
    };
  }

  /* 쿠팡 검색 링크: 파트너스 단축링크를 지어내지 않고, 누구나 쓰는 검색 URL을 씁니다.
     (수수료가 붙는 공식 링크는 사이트 하단 다이나믹 배너 쪽에서만 사용합니다.) */
  function coupangSearchUrl(item) {
    var q = (item && (item.coupangQuery || item.search || item.name)) || "";
    return "https://www.coupang.com/np/search?q=" + encodeURIComponent(q);
  }

  /* ---------- 오늘의 음료·디저트 페어링 ----------
     점심·저녁 메뉴의 분류·태그를 보고 잘 어울리는 음료나 디저트 한 가지를 고릅니다.
     같은 메뉴에는 항상 같은 추천이 나오도록 메뉴 id 해시로 후보를 정합니다. */
  function hasTag(item, tag) {
    return !!(item && item.tags && item.tags.indexOf(tag) > -1);
  }

  function hashString(str) {
    var s = String(str == null ? "" : str), h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return h;
  }

  var PAIRING_RULES = [
    {
      key: "spicy",
      test: function (cat, it) { return hasTag(it, "매운 거") || hasTag(it, "매운맛"); },
      picks: [
        { emoji: "🥛", name: "시원한 우유", reason: "매운맛을 부드럽게 달래 줘요." },
        { emoji: "🍑", name: "복숭아 아이스티", reason: "달콤하고 시원해서 매운맛을 한 번에 잠재워요." },
        { emoji: "🍨", name: "바닐라 아이스크림", reason: "차가운 단맛이 매운 뒤끝을 정리해 줘요." }
      ]
    },
    {
      key: "sushi",
      test: function (cat, it) { return (cat && cat.id === "dinner" && it.group === "회·초밥") || String(it.name || "").indexOf("초밥") > -1 || String(it.name || "").indexOf("사시미") > -1; },
      picks: [
        { emoji: "🍵", name: "녹차", reason: "생선의 담백함을 깔끔하게 정리해 줘요." },
        { emoji: "🍋", name: "레몬에이드", reason: "상큼한 탄산이 회의 고소함과 잘 어울려요." },
        { emoji: "🍊", name: "자몽에이드", reason: "쌉싸름한 자몽이 생선회의 풍미를 살려 줘요." }
      ]
    },
    {
      key: "meat",
      test: function (cat, it) { return it.group === "고기·구이"; },
      picks: [
        { emoji: "🍋", name: "레몬에이드", reason: "기름진 고기 뒤 산뜻하게 입가심하기 좋아요." },
        { emoji: "🍑", name: "복숭아 아이스티", reason: "달콤한 아이스티가 고기 기름과 잘 어울려요." },
        { emoji: "🥤", name: "콜라", reason: "고기에는 시원한 콜라 한 잔이 빠질 수 없죠." }
      ]
    },
    {
      key: "night",
      test: function (cat, it) {
        var g = it.group || "";
        return g === "배달·야식" || g === "분식·야식" || g === "간편 야식" || g === "혼술·안주" ||
          hasTag(it, "야식") || hasTag(it, "술안주");
      },
      picks: [
        { emoji: "🥤", name: "콜라", reason: "바삭하고 짭짤한 야식엔 시원한 콜라가 국룰이에요." },
        { emoji: "🍋", name: "레몬에이드", reason: "기름진 야식 뒤엔 산뜻한 레몬에이드로 입가심해요." },
        { emoji: "🍨", name: "바닐라 아이스크림", reason: "매콤한 야식 뒤 달콤한 마무리로 딱이에요." }
      ]
    },
    {
      key: "soup",
      test: function (cat, it) { return hasTag(it, "국물"); },
      picks: [
        { emoji: "🍊", name: "유자차", reason: "따뜻한 국물 뒤 향긋한 유자차 한 잔이 어울려요." },
        { emoji: "🍵", name: "녹차", reason: "국물의 감칠맛을 깔끔하게 정리해 줘요." },
        { emoji: "🍋", name: "레몬에이드", reason: "뜨끈한 국물 뒤 산뜻한 레몬에이드로 리셋!" }
      ]
    },
    {
      key: "light",
      test: function (cat, it) {
        return hasTag(it, "가벼움") || hasTag(it, "다이어트/가벼운") || it.group === "가벼운 한 끼";
      },
      picks: [
        { emoji: "🍓", name: "요거트 스무디", reason: "가벼운 한 끼엔 상큼하고 든든한 요거트 스무디가 좋아요." },
        { emoji: "🍵", name: "녹차", reason: "담백한 메뉴엔 향긋한 녹차 한 잔이 잘 어울려요." },
        { emoji: "🍋", name: "레몬에이드", reason: "가볍게 먹은 날엔 산뜻한 레몬에이드로 마무리해요." }
      ]
    },
    {
      key: "western",
      test: function (cat, it) { return it.group === "양식" || it.group === "이국적" || hasTag(it, "면"); },
      picks: [
        { emoji: "🍋", name: "레몬에이드", reason: "느끼한 양식 뒤엔 산뜻한 레몬에이드가 딱이에요." },
        { emoji: "🍰", name: "티라미수", reason: "식사 뒤 달콤한 디저트 한 조각이 빠지면 아쉽죠." },
        { emoji: "🍊", name: "자몽에이드", reason: "상큼한 자몽에이드가 양식의 풍미를 살려 줘요." }
      ]
    },
    {
      key: "rice",
      test: function (cat, it) { return hasTag(it, "밥"); },
      picks: [
        { emoji: "🧋", name: "아이스 아메리카노", reason: "든든한 한 끼 뒤 식후 커피로 딱이에요." },
        { emoji: "🍮", name: "바닐라 푸딩", reason: "밥을 먹고도 달콤한 게 땡길 때 좋아요." },
        { emoji: "🍋", name: "레몬에이드", reason: "어떤 메뉴와도 잘 어울리는 상큼한 한 잔이에요." }
      ]
    },
    {
      key: "default",
      test: function () { return true; },
      picks: [
        { emoji: "🧋", name: "아이스 아메리카노", reason: "든든한 한 끼 뒤 식후 커피로 딱이에요." },
        { emoji: "🍋", name: "레몬에이드", reason: "어떤 메뉴와도 잘 어울리는 상큼한 한 잔이에요." },
        { emoji: "🍮", name: "바닐라 푸딩", reason: "식사 뒤 달콤한 디저트로 마무리해요." }
      ]
    }
  ];

  /* 야식·술안주 메뉴에 어울리는 한 잔(안주 페어링).
     같은 메뉴에는 항상 같은 추천이 나오도록 메뉴 id 해시로 후보를 정합니다. */
  var LATE_PAIRING_RULES = [
    {
      key: "late-fried",
      test: function (cat, it) { return hasTag(it, "튀김") || it.group === "치킨·튀김"; },
      picks: [
        { emoji: "🥤", name: "제로콜라", reason: "바삭한 튀김엔 탄산, 칼로리가 신경 쓰이는 밤에 딱이에요." },
        { emoji: "🥃", name: "하이볼", reason: "기름진 치킨엔 레몬 향 도는 하이볼 한 잔이 잘 어울려요." },
        { emoji: "🍋", name: "사이다", reason: "짭짤한 튀김 뒤엔 청량한 사이다로 입가심해요." }
      ]
    },
    {
      key: "late-spicy",
      test: function (cat, it) { return hasTag(it, "매운맛") || hasTag(it, "매운 거"); },
      picks: [
        { emoji: "🥤", name: "제로콜라", reason: "매운맛엔 얼음 가득한 제로콜라가 가장 빠른 해결책이에요." },
        { emoji: "🍊", name: "유자차", reason: "따뜻한 유자차가 매운 속을 부드럽게 달래 줘요." },
        { emoji: "🥛", name: "우유", reason: "매운맛을 가장 확실하게 잠재우는 건 역시 우유예요." }
      ]
    },
    {
      key: "late-soup",
      test: function (cat, it) { return hasTag(it, "국물"); },
      picks: [
        { emoji: "🍊", name: "유자차", reason: "뜨끈한 국물 뒤 향긋한 유자차 한 잔이 잘 어울려요." },
        { emoji: "🍵", name: "보리차", reason: "국물의 감칠맛을 깔끔하게 정리해 줘요." },
        { emoji: "🥤", name: "제로콜라", reason: "얼큰한 국물엔 시원한 탄산 한 모금이 필요해요." }
      ]
    },
    {
      key: "late-seafood",
      test: function (cat, it) { return it.group === "해물·안주"; },
      picks: [
        { emoji: "🥃", name: "하이볼", reason: "해물 안주엔 레몬 향 도는 하이볼이 잘 어울려요." },
        { emoji: "🍶", name: "사케", reason: "담백한 해물엔 깔끔한 사케 한 잔이 딱이에요." },
        { emoji: "🧊", name: "토닉워터", reason: "쌉싸름한 토닉이 해물의 비린 맛을 잡아 줘요." }
      ]
    },
    {
      key: "late-meat",
      test: function (cat, it) { return it.group === "고기·구이"; },
      picks: [
        { emoji: "🥃", name: "하이볼", reason: "기름진 고기엔 탄산이 살아 있는 하이볼이 잘 맞아요." },
        { emoji: "🍺", name: "생맥주", reason: "구이 안주엔 시원한 생맥주 한 잔, 설명이 필요 없죠." },
        { emoji: "🍊", name: "유자차", reason: "고기 뒤엔 향긋한 유자차로 입안을 정리해요." }
      ]
    },
    {
      key: "late-default",
      test: function () { return true; },
      picks: [
        { emoji: "🥤", name: "제로콜라", reason: "야식엔 시원한 탄산 한 잔이면 충분해요." },
        { emoji: "🍊", name: "유자차", reason: "따뜻한 유자차가 늦은 밤 속을 편하게 해 줘요." },
        { emoji: "🧊", name: "토닉워터", reason: "안주 맛을 해치지 않는 깔끔한 한 잔이에요." }
      ]
    }
  ];

  /* 점심·저녁 메뉴에 어울리는 음료·디저트 1가지. 음료 카테고리는 null */
  function drinkPairing(category, item) {
    if (!item) return null;
    var catId = category && category.id;
    var rules = null;
    if (catId === "late") rules = LATE_PAIRING_RULES;
    else if (catId === "lunch" || catId === "dinner") rules = PAIRING_RULES;
    if (!rules) return null;
    var rule = null;
    for (var i = 0; i < rules.length; i++) {
      if (rules[i].test(category, item)) { rule = rules[i]; break; }
    }
    if (!rule) rule = rules[rules.length - 1];
    var pick = rule.picks[hashString(catId + ":" + String(item.id || item.name || "")) % rule.picks.length];
    return { emoji: pick.emoji, name: pick.name, reason: pick.reason, rule: rule.key };
  }

  /* 결과 카드·공유 문구에 쓰는 한 줄: "이 메뉴엔 🧋 아이스 아메리카노 추천!" */
  function pairingSentence(category, item) {
    var p = drinkPairing(category, item);
    return p ? "이 메뉴엔 " + p.emoji + " " + p.name + " 추천!" : "";
  }

  /* ---------- 단톡방 투표: 후보 3종 ---------- */
  /* 후보 목록에서 겹치지 않는 n개(기본 3개)를 무작위로 뽑습니다. */
  function voteCandidates(pool, n, rng) {
    var list = pool || [];
    var want = typeof n === "number" ? n : 3;
    var count = Math.min(want, list.length);
    if (count <= 0) return [];
    return sample(list, count, rng);
  }

  /* 단톡방에 붙여넣을 투표 문구 */
  function voteText(category, items, url) {
    var cat = category || {};
    var list = (items || []).slice(0, 3);
    var nums = [];
    for (var i = 0; i < list.length; i++) nums.push(i + 1);
    var lines = [
      "🗳️ 오늘 " + (cat.shareLabel || "메뉴") + " 후보 " + nums.join("/") + " 뭐 먹을래?",
      ""
    ];
    list.forEach(function (it, idx) {
      lines.push((idx + 1) + ". " + (it.emoji ? it.emoji + " " : "") + it.name +
        (it.group ? " (" + it.group + " · " + priceLabel(it) + ")" : ""));
    });
    lines.push("");
    lines.push("마음에 드는 번호 골라줘!");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 월~금 5일 점심 식단 뽑기 ----------
     지금 고른 조건의 후보에서 월·화·수·목·금 5일치를 겹치지 않게 한 번에 뽑습니다.
     하루씩 다시 뽑을 때도 다른 요일과 겹치지 않게 합니다. */
  var WEEK_DAYS = ["월", "화", "수", "목", "금"];

  /* 이번 주 월요일 00:00. 토·일이면 이미 지난 주라 다음 주 월요일을 돌려줍니다. */
  function weekStart(now) {
    var d = toDate(now) || new Date();
    var base = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var dow = base.getDay(); /* 0=일, 6=토 */
    var diff = dow === 0 ? 1 : (dow === 6 ? 2 : 1 - dow);
    if (diff) base.setDate(base.getDate() + diff);
    return base;
  }

  function weekDates(now) {
    var start = weekStart(now);
    var out = [];
    for (var i = 0; i < WEEK_DAYS.length; i++) {
      var d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      out.push({ label: WEEK_DAYS[i], date: d, monthDay: (d.getMonth() + 1) + "/" + d.getDate() });
    }
    return out;
  }

  /* 이번 주인지 다음 주인지 */
  function weekLabel(now) {
    var d = toDate(now) || new Date();
    var dow = d.getDay();
    var monday = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    monday.setDate(monday.getDate() - ((dow + 6) % 7));
    return weekStart(d).getTime() === monday.getTime() ? "이번 주" : "다음 주";
  }

  function weekPlanSummary(plan) {
    var days = plan.days || [];
    var filled = days.filter(function (d) { return !!d.item; }).length;
    plan.count = filled;
    plan.needed = days.length;
    plan.shortfall = days.length - filled;
    return plan;
  }

  /* pool에서 5일치를 겹치지 않게 뽑습니다. 후보가 모자라면 채운 만큼만. */
  function weekPlan(pool, now, rng) {
    var dates = weekDates(now);
    var picks = sample(pool || [], dates.length, rng);
    var days = dates.map(function (d, i) {
      return { day: d.label, monthDay: d.monthDay, item: picks[i] || null };
    });
    return weekPlanSummary({
      label: weekLabel(now),
      range: dates[0].monthDay + "~" + dates[dates.length - 1].monthDay,
      days: days,
      redrawn: -1
    });
  }

  /* 한 요일만 다시 뽑기: 다른 요일 메뉴와 겹치지 않게, 가능하면 이전과 다른 메뉴로 */
  function redrawWeekDay(plan, index, pool, rng) {
    if (!plan || !plan.days || index < 0 || index >= plan.days.length) return plan;
    var used = {};
    plan.days.forEach(function (d, i) {
      if (i !== index && d.item) used[d.item.id] = 1;
    });
    var current = plan.days[index].item;
    var fresh = (pool || []).filter(function (it) {
      return !used[it.id] && (!current || it.id !== current.id);
    });
    var next = fresh.length ? pickRandom(fresh, rng) : current;
    var days = plan.days.map(function (d, i) {
      return i === index ? { day: d.day, monthDay: d.monthDay, item: next } : d;
    });
    return weekPlanSummary({
      label: plan.label,
      range: plan.range,
      days: days,
      redrawn: index,
      changed: !!(next && (!current || next.id !== current.id))
    });
  }

  function weekPlanText(category, plan, url) {
    var cat = category || {};
    var p = plan || { days: [] };
    var lines = ["📅 " + (p.label || "이번 주") + " 점심 추천" + (p.range ? " (" + p.range + ")" : "")];
    (p.days || []).forEach(function (d) {
      if (!d.item) { lines.push(d.day + ": (후보 부족)"); return; }
      lines.push(d.day + ": " + (d.item.emoji ? d.item.emoji + " " : "") + d.item.name +
        " (" + d.item.group + " · " + priceLabel(d.item) + ")");
    });
    if (p.shortfall) lines.push("※ 조건에 맞는 후보가 적어 " + p.count + "일만 채웠어요.");
    lines.push("");
    lines.push("이번 주 " + (cat.shareLabel || "점심") + "은 이걸로 정해졌다!");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 주간 식단 (월~금 5일 / 월~일 7일 · 점심·저녁) 자동 짜기 ----------
     기존 273종 데이터(사진·가격·칼로리·태그)를 그대로 쓰고, 조건(끼니·예산·스타일)에
     맞는 후보에서 겹치지 않게 한 주를 짭니다. 요일 하나만 다시 짜거나 전체를 다시
     짤 수 있고, 1주 예상 식비와 한 끼 평균 칼로리·단백질을 함께 계산합니다.
     기존 '월~금 5일 점심 뽑기'(weekPlan)와는 별도의 함수입니다. */
  var WEEK_DAYS_7 = ["월", "화", "수", "목", "금", "토", "일"];
  var WEEKLY_DAY_OPTIONS = [
    { value: 5, label: "월~금 5일" },
    { value: 7, label: "월~일 7일" }
  ];
  var WEEKLY_MEAL_OPTIONS = [
    { value: "lunch", label: "점심" },
    { value: "dinner", label: "저녁" }
  ];
  var WEEKLY_BUDGET_OPTIONS = [
    { value: "under10", label: "만원 이하 위주" },
    { value: "normal", label: "보통" }
  ];
  var WEEKLY_STYLE_OPTIONS = [
    { value: "balanced", label: "골고루" },
    { value: "diet", label: "다이어트·고단백" },
    { value: "soup", label: "해장·국물" },
    { value: "noodle", label: "면·빵 최소" }
  ];
  var WEEKLY_UNDER_CAP = 10000;
  var WEEKLY_SOFT_CAP = 13000;

  function priceMid(item) {
    if (!item || !item.price || item.price.length < 2) return 0;
    return (item.price[0] + item.price[1]) / 2;
  }

  function weeklyOptionLabel(list, value) {
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].value) === String(value)) return list[i].label;
    }
    return "";
  }

  /* 이번 주(토·일이면 다음 주) 월요일부터 dayCount일(5 또는 7) */
  function weeklyDates(now, dayCount) {
    var n = dayCount === 7 ? 7 : 5;
    var start = weekStart(now);
    var out = [];
    for (var i = 0; i < n; i++) {
      var d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      out.push({ label: WEEK_DAYS_7[i], date: d, monthDay: (d.getMonth() + 1) + "/" + d.getDate() });
    }
    return out;
  }

  /* 스타일 조건: 골고루(전체) / 다이어트·고단백 / 해장·국물 / 면·빵 최소 */
  function weeklyStyleMatch(item, style) {
    var tags = (item && item.tags) || [];
    var ex = (item && item.ex) || [];
    if (style === "diet") {
      return tags.indexOf("다이어트/가벼운") > -1 || tags.indexOf("가벼움") > -1 || item.group === "가벼운 한 끼";
    }
    if (style === "soup") return tags.indexOf("국물") > -1 || tags.indexOf("해장") > -1;
    if (style === "noodle") return ex.indexOf("noodle") === -1 && tags.indexOf("면") === -1;
    return true;
  }

  /* 조건에 맞는 한 주 후보. 점심은 점심 92종, 저녁은 저녁 79종 + 점심 92종에서 고릅니다.
     '만원 이하 위주'는 중간 가격 1만 원 이하만 쓰고, 7일을 채우지 못하면 1만 3천 원
     이하까지 넓혀 '위주'를 지킵니다. */
  function weeklyPool(opts) {
    opts = opts || {};
    var meal = opts.meal === "dinner" ? "dinner" : "lunch";
    var style = opts.style || "balanced";
    var budget = opts.budget === "under10" ? "under10" : "normal";
    var ids = meal === "dinner" ? ["dinner", "lunch"] : ["lunch"];
    var all = [];
    var seen = {};
    ids.forEach(function (cid) {
      itemsOf(cid).forEach(function (it) {
        if (seen[it.id]) return;
        seen[it.id] = 1;
        all.push(it);
      });
    });
    var pool = all.filter(function (it) { return weeklyStyleMatch(it, style); });
    var exIds = opts.excludeIds || [];
    if (exIds.length) {
      pool = pool.filter(function (it) { return exIds.indexOf(it.id) === -1; });
    }
    if (opts.diet) {
      pool = pool.filter(function (it) { return passesDietItem(it, opts.diet); });
    }
    if (budget !== "under10") return pool;
    var cheap = pool.filter(function (it) { return priceMid(it) <= WEEKLY_UNDER_CAP; });
    if (cheap.length >= 7) return cheap;
    var soft = pool.filter(function (it) { return priceMid(it) <= WEEKLY_SOFT_CAP; });
    return soft.length >= 7 ? soft : pool;
  }

  /* 겹치지 않게 n개 고르되, 가능하면 음식 그룹(group)도 하루씩 다르게 */
  function weeklySelect(pool, n, rng) {
    var shuffled = shuffle(pool || [], rng);
    var picked = [];
    var used = {};
    var usedGroup = {};
    for (var i = 0; i < shuffled.length && picked.length < n; i++) {
      var it = shuffled[i];
      if (used[it.id] || usedGroup[it.group]) continue;
      picked.push(it);
      used[it.id] = 1;
      usedGroup[it.group] = 1;
    }
    for (var j = 0; j < shuffled.length && picked.length < n; j++) {
      var it2 = shuffled[j];
      if (used[it2.id]) continue;
      picked.push(it2);
      used[it2.id] = 1;
    }
    return picked;
  }

  /* 주간 식단 요약: 채운 일수, 1주 예상 식비(최소~최대·평균), 한 끼 평균 칼로리·단백질 */
  function weeklySummary(plan) {
    var days = plan.days || [];
    var filled = 0, totalMin = 0, totalMax = 0, kcalSum = 0, protSum = 0, protN = 0;
    days.forEach(function (d) {
      if (!d.item) return;
      filled++;
      if (d.item.price && d.item.price.length >= 2) {
        totalMin += d.item.price[0];
        totalMax += d.item.price[1];
      }
      if (d.item.kcal && d.item.kcal.length >= 2) {
        kcalSum += (d.item.kcal[0] + d.item.kcal[1]) / 2;
      }
      var n = nutritionForMenu(d.item.id);
      if (n) { protSum += n[0]; protN++; }
    });
    plan.count = filled;
    plan.needed = days.length;
    plan.shortfall = days.length - filled;
    plan.totalMin = Math.round(totalMin);
    plan.totalMax = Math.round(totalMax);
    plan.totalMid = Math.round((totalMin + totalMax) / 2);
    plan.avgKcal = filled ? Math.round(kcalSum / filled / 10) * 10 : 0;
    plan.avgProtein = protN ? Math.round(protSum / protN) : 0;
    return plan;
  }

  function weeklyPlan(opts, now, rng) {
    opts = opts || {};
    var dayCount = opts.days === 7 ? 7 : 5;
    var meal = opts.meal === "dinner" ? "dinner" : "lunch";
    var style = opts.style || "balanced";
    var budget = opts.budget === "under10" ? "under10" : "normal";
    var dates = weeklyDates(now, dayCount);
    var pool = weeklyPool({ meal: meal, style: style, budget: budget, diet: opts.diet, excludeIds: opts.excludeIds });
    var picks = weeklySelect(pool, dates.length, rng);
    var days = dates.map(function (d, i) {
      return { day: d.label, monthDay: d.monthDay, item: picks[i] || null };
    });
    return weeklySummary({
      label: weekLabel(now),
      range: dates[0].monthDay + "~" + dates[dates.length - 1].monthDay,
      days: days,
      meal: meal,
      mealLabel: weeklyOptionLabel(WEEKLY_MEAL_OPTIONS, meal),
      dayCount: dayCount,
      budget: budget,
      budgetLabel: weeklyOptionLabel(WEEKLY_BUDGET_OPTIONS, budget),
      style: style,
      styleLabel: weeklyOptionLabel(WEEKLY_STYLE_OPTIONS, style),
      redrawn: -1
    });
  }

  /* 한 요일만 다시 짜기: 다른 요일과 겹치지 않게, 가능하면 다른 그룹·이전과 다른 메뉴로 */
  function redrawWeeklyDay(plan, index, opts, rng) {
    if (!plan || !plan.days || index < 0 || index >= plan.days.length) return plan;
    var o = opts || { meal: plan.meal, budget: plan.budget, style: plan.style };
    var pool = weeklyPool({
      meal: o.meal || plan.meal, budget: o.budget || plan.budget, style: o.style || plan.style,
      diet: o.diet, excludeIds: o.excludeIds
    });
    var used = {}, usedGroup = {};
    plan.days.forEach(function (d, i) {
      if (i !== index && d.item) { used[d.item.id] = 1; usedGroup[d.item.group] = 1; }
    });
    var current = plan.days[index].item;
    var fresh = (pool || []).filter(function (it) {
      return !used[it.id] && (!current || it.id !== current.id);
    });
    var preferred = fresh.filter(function (it) { return !usedGroup[it.group]; });
    var candidates = preferred.length ? preferred : fresh;
    var next = candidates.length ? pickRandom(candidates, rng) : current;
    var days = plan.days.map(function (d, i) {
      return i === index ? { day: d.day, monthDay: d.monthDay, item: next } : d;
    });
    return weeklySummary({
      label: plan.label,
      range: plan.range,
      days: days,
      meal: plan.meal,
      mealLabel: plan.mealLabel,
      dayCount: plan.dayCount,
      budget: plan.budget,
      budgetLabel: plan.budgetLabel,
      style: plan.style,
      styleLabel: plan.styleLabel,
      redrawn: index,
      changed: !!(next && (!current || next.id !== current.id))
    });
  }

  /* 카톡·텍스트로 한 번에 붙여넣을 문구 */
  function weeklyPlanText(plan, url) {
    var p = plan || { days: [] };
    var lines = ["📅 " + (p.label || "이번 주") + " " + (p.mealLabel || "점심") + " 식단" +
      (p.range ? " (" + p.range + ")" : "")];
    (p.days || []).forEach(function (d) {
      if (!d.item) { lines.push(d.day + ": (후보 부족)"); return; }
      lines.push(d.day + ": " + (d.item.emoji ? d.item.emoji + " " : "") + d.item.name +
        " (" + d.item.group + " · " + priceLabel(d.item) + " · " + kcalLabel(d.item) + ")");
    });
    if (p.shortfall) lines.push("※ 조건에 맞는 후보가 적어 " + p.count + "일만 채웠어요.");
    if (p.count) {
      lines.push("");
      lines.push("1주 예상 식비: 약 " + comma(p.totalMin) + "~" + comma(p.totalMax) +
        "원 (평균 " + comma(p.totalMid) + "원)");
      lines.push("한 끼 평균 칼로리: 약 " + comma(p.avgKcal) + "kcal" +
        (p.avgProtein ? " · 단백질 " + p.avgProtein + "g" : ""));
    }
    lines.push("");
    lines.push("이번 주 " + (p.mealLabel || "점심") + "은 이걸로 정해졌다!");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 음식 칼로리·단백질·탄수화물 사전/검색 ----------
     273종 메뉴(MENU_DATA + NUTRITION_DATA 추정 영양값), 다이어트·고단백 35종(DIET_DATA),
     브랜드·편의점 38종(BRAND_DATA + NUTRITION_DATA)을 한 목록으로 묶어 이름·카테고리·
     칼로리 범위·단백질 기준으로 바로 거르고 정렬합니다. */
  var NUT_SOURCES = [
    { value: "all", label: "전체" },
    { value: "lunch", label: "점심" },
    { value: "drinks", label: "음료" },
    { value: "dinner", label: "저녁" },
    { value: "late", label: "야식·안주" },
    { value: "diet", label: "다이어트·고단백" },
    { value: "brand", label: "브랜드" },
    { value: "cvs", label: "편의점" }
  ];
  /* 칼로리 범위는 kcal 중간값 기준. lo 는 초과(>), hi 는 이하(<=). null 은 제한 없음. */
  var NUT_KCAL_RANGES = [
    { value: "all", label: "전체", lo: null, hi: null },
    { value: "under300", label: "300 이하", lo: null, hi: 300 },
    { value: "300to600", label: "300~600", lo: 300, hi: 600 },
    { value: "600to900", label: "600~900", lo: 600, hi: 900 },
    { value: "over900", label: "900 이상", lo: 900, hi: null }
  ];
  var NUT_PROTEIN_OPTIONS = [
    { value: 0, label: "전체" },
    { value: 20, label: "20g 이상" },
    { value: 30, label: "30g 이상" }
  ];
  var NUT_SORTS = [
    { value: "default", label: "기본 순" },
    { value: "kcal-asc", label: "칼로리 낮은 순" },
    { value: "kcal-desc", label: "칼로리 높은 순" },
    { value: "protein-desc", label: "고단백 순" },
    { value: "carb-asc", label: "탄수 낮은 순" }
  ];

  function nutritionData() {
    return global.NUTRITION_DATA || { items: {}, brand: {} };
  }

  function nutritionForMenu(itemId) {
    var row = nutritionData().items && nutritionData().items[itemId];
    return row && row.length >= 3 ? row : null;
  }

  function nutritionForBrand(itemId) {
    var row = nutritionData().brand && nutritionData().brand[itemId];
    return row && row.length >= 3 ? row : null;
  }

  function nutritionKcalRange(value) {
    for (var i = 0; i < NUT_KCAL_RANGES.length; i++) {
      if (NUT_KCAL_RANGES[i].value === value) return NUT_KCAL_RANGES[i];
    }
    return NUT_KCAL_RANGES[0];
  }

  var _nutritionCache = null;

  function nutritionEntries() {
    if (_nutritionCache) return _nutritionCache;
    var out = [];
    categories().forEach(function (cat) {
      (cat.items || []).forEach(function (it) {
        var n = nutritionForMenu(it.id) || [0, 0, 0];
        var kcal = it.kcal || [0, 0];
        out.push({
          uid: "menu:" + cat.id + ":" + it.id,
          id: it.id,
          source: cat.id,
          sourceLabel: cat.short || cat.label || "",
          kind: "menu",
          name: it.name,
          emoji: it.emoji || "🍽️",
          group: it.group || "",
          categoryId: cat.id,
          kcalMin: kcal[0],
          kcalMax: kcal[1],
          kcal: Math.round((kcal[0] + kcal[1]) / 2),
          kcalLabel: kcalLabel(it),
          protein: n[0],
          carb: n[1],
          fat: n[2],
          priceLabel: priceLabel(it),
          unit: cat.id === "drinks" ? "1잔" : "1인분",
          tags: it.tags || [],
          ex: it.ex || [],
          flag: dietFlagFor("menu", it.id),
          note: it.note || "",
          photo: it.photo || "",
          estimated: true
        });
      });
    });
    dietMeals().forEach(function (m) {
      var kindLabel = dietKindLabel(m) || "";
      out.push({
        uid: "diet:" + m.id,
        id: m.id,
        source: "diet",
        sourceLabel: "다이어트·고단백",
        kind: "diet",
        name: m.name,
        emoji: "🥗",
        group: kindLabel,
        categoryId: "diet",
        kcalMin: m.kcal,
        kcalMax: m.kcal,
        kcal: m.kcal,
        kcalLabel: comma(m.kcal) + "kcal",
        protein: m.protein,
        carb: m.carb,
        fat: m.fat,
        priceLabel: "약 " + comma(m.price) + "원",
        unit: "1인분",
        tags: ["다이어트", "고단백", kindLabel],
        ex: (dietFlagFor("diet", m.id) || {}).ex || [],
        flag: dietFlagFor("diet", m.id),
        note: m.tip || "",
        photo: "",
        estimated: false
      });
    });
    brandAllItems().forEach(function (it) {
      var isCombo = it.kind === "combo";
      var n = nutritionForBrand(it.id) || [0, 0, 0];
      var kcal = it.kcal || [0, 0];
      var groupLabel = isCombo ? "편의점" : (brandGroupById(it.group) ? brandGroupById(it.group).label : "브랜드");
      out.push({
        uid: (isCombo ? "cvs:" : "brand:") + it.id,
        id: it.id,
        source: isCombo ? "cvs" : "brand",
        sourceLabel: isCombo ? "편의점" : groupLabel,
        kind: isCombo ? "combo" : "brand",
        name: isCombo ? it.name : ((it.brand ? it.brand + " " : "") + it.name),
        emoji: isCombo ? "🏪" : (it.group === "chicken" ? "🍗" : "🍕"),
        group: isCombo ? ("편의점 " + (it.store || "")) : groupLabel,
        categoryId: isCombo ? "cvs" : "brand",
        kcalMin: kcal[0],
        kcalMax: kcal[1],
        kcal: Math.round((kcal[0] + kcal[1]) / 2),
        kcalLabel: brandKcalLabel(it),
        protein: n[0],
        carb: n[1],
        fat: n[2],
        priceLabel: brandPriceLabel(it),
        unit: it.unit || (isCombo ? "1세트" : "1개"),
        tags: it.tags || [],
        ex: (dietFlagFor("brand", it.id) || {}).ex || [],
        flag: dietFlagFor("brand", it.id),
        brand: it.brand || "",
        store: it.store || "",
        parts: it.parts || [],
        note: it.note || "",
        photo: "",
        estimated: true
      });
    });
    _nutritionCache = out;
    return out;
  }

  function nutritionHaystack(e) {
    return [
      e.name, e.group, e.sourceLabel,
      (e.tags || []).join(" "), e.brand || "", e.store || "", (e.parts || []).join(" ")
    ].join(" ").toLowerCase();
  }

  function nutritionCountsBySource() {
    var counts = { all: 0 };
    nutritionEntries().forEach(function (e) {
      counts.all++;
      counts[e.source] = (counts[e.source] || 0) + 1;
    });
    return counts;
  }

  /* opts: { query, source, kcalRange, proteinMin, sort } → 걸러 정렬한 항목 배열 */
  function nutritionSearch(opts) {
    opts = opts || {};
    var q = String(opts.query == null ? "" : opts.query).trim().toLowerCase();
    var tokens = q ? q.split(/\s+/) : [];
    var source = opts.source || "all";
    var validSource = false;
    for (var s = 0; s < NUT_SOURCES.length; s++) if (NUT_SOURCES[s].value === source) validSource = true;
    if (!validSource) source = "all";
    var range = nutritionKcalRange(opts.kcalRange || "all");
    var proteinMin = Number(opts.proteinMin) || 0;
    var sort = opts.sort || "default";
    var validSort = false;
    for (var v = 0; v < NUT_SORTS.length; v++) if (NUT_SORTS[v].value === sort) validSort = true;
    if (!validSort) sort = "default";
    var rows = [];
    nutritionEntries().forEach(function (e, idx) {
      if (source !== "all" && e.source !== source) return;
      if (!passesDietEntry(e, opts.diet)) return;
      if (range.lo != null && !(e.kcal > range.lo)) return;
      if (range.hi != null && !(e.kcal <= range.hi)) return;
      if (proteinMin && e.protein < proteinMin) return;
      var score = 0;
      if (tokens.length) {
        var hay = e._hay || (e._hay = nutritionHaystack(e));
        for (var t = 0; t < tokens.length; t++) {
          if (hay.indexOf(tokens[t]) === -1) return;
        }
        var name = String(e.name || "").toLowerCase();
        tokens.forEach(function (tk) {
          if (name === tk) score += 100;
          else if (name.indexOf(tk) === 0) score += 60;
          else if (name.indexOf(tk) > -1) score += 30;
          else score += 10;
        });
      }
      rows.push({ e: e, idx: idx, score: score });
    });
    rows.sort(function (a, b) {
      var ea = a.e, eb = b.e;
      if (sort === "kcal-asc") return (ea.kcal - eb.kcal) || (a.idx - b.idx);
      if (sort === "kcal-desc") return (eb.kcal - ea.kcal) || (a.idx - b.idx);
      if (sort === "protein-desc") return (eb.protein - ea.protein) || (ea.kcal - eb.kcal) || (a.idx - b.idx);
      if (sort === "carb-asc") return (ea.carb - eb.carb) || (eb.protein - ea.protein) || (a.idx - b.idx);
      if (tokens.length) return (b.score - a.score) || (a.idx - b.idx);
      return a.idx - b.idx;
    });
    return rows.map(function (r) { return r.e; });
  }

  function nutritionMacroLine(e) {
    if (!e) return "";
    return "단백질 " + e.protein + "g · 탄수 " + e.carb + "g · 지방 " + e.fat + "g";
  }

  /* ---------- 🪜 사다리타기 ----------
     출발 칸(2~6명)에서 도착 메뉴까지 가로 발판을 타고 내려가는 사다리를 만듭니다.
     한 줄에 이웃한 발판이 겹치지 않게 만들기 때문에 선이 합쳐지지 않고,
     어떤 경우에도 출발 칸과 도착 메뉴가 일대일로 짝지어집니다.
     그리기 좌표까지 여기서 계산해 두어 화면(app.js)과 테스트가 같은 값을 씁니다. */
  var LADDER_MIN = 2;
  var LADDER_MAX = 6;
  var LADDER_DEFAULT_SIZE = 4;
  var LADDER_LEVELS = 8;
  var LADDER_VIEW_WIDTH = 360;
  var LADDER_ROW_H = 22;
  var LADDER_RAIL_TOP = 30;
  var LADDER_TOP_BOX_Y = 2;
  var LADDER_TOP_BOX_H = 26;
  var LADDER_END_BOX_H = 32;

  function ladderSizeOptions() {
    var out = [];
    for (var n = LADDER_MIN; n <= LADDER_MAX; n++) out.push(n);
    return out;
  }

  /* 인원(칸 수)을 2~6 사이로 맞춥니다. */
  function ladderCount(n) {
    var v = parseInt(n, 10);
    if (isNaN(v)) v = LADDER_DEFAULT_SIZE;
    if (v < LADDER_MIN) v = LADDER_MIN;
    if (v > LADDER_MAX) v = LADDER_MAX;
    return v;
  }

  /* 정산 도우미의 사다리 내기처럼 8명까지 칸이 필요할 때 쓰는 넓은 범위(2~8) */
  function ladderPlanSize(n) {
    var v = parseInt(n, 10);
    if (isNaN(v)) v = LADDER_DEFAULT_SIZE;
    if (v < LADDER_MIN) v = LADDER_MIN;
    if (v > 8) v = 8;
    return v;
  }

  /* 기본 출발 칸 이름: 1번, 2번 … */
  function ladderDefaultNames(n) {
    var size = ladderCount(n);
    var out = [];
    for (var i = 0; i < size; i++) out.push((i + 1) + "번");
    return out;
  }

  function round1(v) { return Math.round(v * 10) / 10; }

  /* 발판 생성: 같은 높이에서 이웃한 발판이 겹치지 않도록 한 칸 걸러 놓습니다. */
  function createLadder(size, opts, rng) {
    opts = opts || {};
    var n = opts.wide ? ladderPlanSize(size) : ladderCount(size);
    var levels = Math.max(1, parseInt(opts.levels, 10) || LADDER_LEVELS);
    var density = typeof opts.density === "number" ? opts.density : 0.55;
    var rand = rng || Math.random;
    var rungs = [];
    for (var l = 0; l < levels; l++) {
      var skip = false;
      for (var c = 0; c < n - 1; c++) {
        if (skip) { skip = false; continue; }
        if (rand() < density) {
          rungs.push({ level: l, col: c });
          skip = true;
        }
      }
    }
    if (!rungs.length) {
      /* 발판이 하나도 없으면 사다리가 아니라서 한 개는 꼭 넣습니다. */
      var lv = Math.min(levels - 1, Math.floor(rand() * levels));
      var cl = Math.min(n - 2, Math.floor(rand() * (n - 1)));
      rungs.push({ level: lv, col: cl });
    }
    return { size: n, levels: levels, rungs: rungs };
  }

  function ladderRungSet(plan) {
    var set = {};
    ((plan && plan.rungs) || []).forEach(function (r) {
      set[r.level + ":" + r.col] = 1;
    });
    return set;
  }

  /* 한 출발 칸이 타고 내려가는 길: 어떤 높이에서 어느 칸으로 건너가는지. */
  function ladderTrace(plan, start) {
    var size = plan ? plan.size : 0;
    if (!size) return { start: 0, end: 0, steps: [] };
    var n = ladderPlanSize(size);
    var col = parseInt(start, 10);
    if (isNaN(col) || col < 0) col = 0;
    if (col > n - 1) col = n - 1;
    var set = ladderRungSet(plan);
    var steps = [];
    for (var l = 0; l < plan.levels; l++) {
      if (col < n - 1 && set[l + ":" + col]) {
        steps.push({ level: l, from: col, to: col + 1 });
        col += 1;
      } else if (col > 0 && set[l + ":" + (col - 1)]) {
        steps.push({ level: l, from: col, to: col - 1 });
        col -= 1;
      }
    }
    return { start: start, end: col, steps: steps };
  }

  /* 출발 칸 순서대로 도착 칸 번호 */
  function ladderResults(plan) {
    var out = [];
    if (!plan || !plan.size) return out;
    for (var i = 0; i < plan.size; i++) out.push(ladderTrace(plan, i).end);
    return out;
  }

  /* 출발 칸과 도착 칸이 일대일인지 (발판이 겹치지 않으면 항상 참) */
  function ladderIsOneToOne(plan) {
    var results = ladderResults(plan);
    if (!results.length) return false;
    var seen = {};
    for (var i = 0; i < results.length; i++) {
      if (seen[results[i]]) return false;
      seen[results[i]] = 1;
    }
    return results.length === plan.size;
  }

  /* 화면에 그릴 좌표: 세로줄 위치, 발판 위치, 위아래 칸 상자 위치
     양쪽 끝 칸 상자가 그림 밖으로 나가지 않도록 상자 폭에서 여백을 정합니다. */
  function ladderGeometry(plan) {
    var n = plan ? ladderPlanSize(plan.size) : LADDER_DEFAULT_SIZE;
    var levels = Math.max(1, (plan && plan.levels) || LADDER_LEVELS);
    var boxW = Math.min(104, round1((LADDER_VIEW_WIDTH - 16) / n * 0.86));
    var padX = round1(boxW / 2 + 4);
    var gap = (LADDER_VIEW_WIDTH - padX * 2) / Math.max(1, n - 1);
    var colX = [];
    for (var i = 0; i < n; i++) colX.push(round1(padX + i * gap));
    var railTop = LADDER_RAIL_TOP;
    var railBottom = railTop + levels * LADDER_ROW_H + 6;
    var endBoxY = railBottom + 6;
    var height = endBoxY + LADDER_END_BOX_H + 2;
    var rungs = ((plan && plan.rungs) || []).map(function (r) {
      return {
        level: r.level,
        col: r.col,
        y: round1(railTop + (r.level + 0.5) * LADDER_ROW_H),
        x1: colX[r.col],
        x2: colX[r.col + 1]
      };
    });
    return {
      width: LADDER_VIEW_WIDTH,
      height: round1(height),
      size: n,
      levels: levels,
      rowH: LADDER_ROW_H,
      colX: colX,
      gap: round1(gap),
      boxW: boxW,
      topBoxY: LADDER_TOP_BOX_Y,
      topBoxH: LADDER_TOP_BOX_H,
      endBoxY: round1(endBoxY),
      endBoxH: LADDER_END_BOX_H,
      railTop: railTop,
      railBottom: railBottom,
      rungs: rungs
    };
  }

  /* 한 출발 칸의 이동 경로를 SVG path 문자열로 */
  function ladderTracePath(plan, geo, start) {
    if (!plan || !geo) return "";
    var trace = ladderTrace(plan, start);
    var pts = [[geo.colX[trace.start], geo.railTop]];
    trace.steps.forEach(function (s) {
      var y = round1(geo.railTop + (s.level + 0.5) * geo.rowH);
      pts.push([geo.colX[s.from], y]);
      pts.push([geo.colX[s.to], y]);
    });
    pts.push([geo.colX[trace.end], geo.railBottom]);
    var d = "M" + pts[0][0] + " " + pts[0][1];
    for (var i = 1; i < pts.length; i++) d += "L" + pts[i][0] + " " + pts[i][1];
    return d;
  }

  /* 지금 후보에서 칸 수만큼 겹치지 않는 메뉴를 채웁니다. */
  function fillLadderMenus(pool, n, rng) {
    var list = pool || [];
    var want = Math.min(ladderCount(n), list.length);
    if (want <= 0) return [];
    return sample(list, want, rng).map(function (it) {
      return { id: it.id, name: it.name, emoji: it.emoji || "🍽️" };
    });
  }

  function ladderMenuLabel(menu) {
    if (!menu) return "";
    if (typeof menu === "string") return menu;
    var name = menu.name || "";
    return (menu.emoji ? menu.emoji + " " : "") + name;
  }

  /* 사다리 그림 안에 넣을 짧은 이름 (칸 폭에 맞춰 자름) */
  function shortenText(text, max) {
    var s = String(text == null ? "" : text);
    var limit = Math.max(2, parseInt(max, 10) || 6);
    if (s.length <= limit) return s;
    return s.slice(0, limit - 1) + "…";
  }

  /* 단톡방에 붙여넣을 사다리 결과 문구 */
  function ladderText(category, people, menus, results, url) {
    var cat = category || {};
    var label = cat.shareLabel || "점심";
    var names = people || [];
    var list = menus || [];
    var ends = results || [];
    var lines = ["🪜 오늘의 " + label + " 사다리 결과", ""];
    names.forEach(function (name, i) {
      var end = ends[i];
      var menu = (end == null) ? null : list[end];
      lines.push((name || (i + 1) + "번") + " → " + (ladderMenuLabel(menu) || "메뉴 없음"));
    });
    lines.push("");
    lines.push("사다리로 정한 오늘의 " + label + "!");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 🎡 밥값·커피 내기 복불복 룰렛 ----------
     참여자 2~8명의 이름을 원판에 나누어 그리고, 돌린 각도에서 당선자를 읽습니다.
     회전각과 당선자가 항상 맞도록 각도 계산을 여기서 한 곳에 모읍니다.
     (포인터는 원판 12시 방향에 고정, 원판은 시계 방향으로 회전) */
  var ROULETTE_MIN = 2;
  var ROULETTE_MAX = 8;
  var ROULETTE_CX = 100;
  var ROULETTE_CY = 116;
  var ROULETTE_R = 90;

  var ROULETTE_KINDS = [
    {
      key: "meal",
      emoji: "💸",
      label: "오늘 밥값 쏘기",
      short: "밥값",
      line: "오늘 밥값은 {name} 차례!"
    },
    {
      key: "coffee",
      emoji: "☕",
      label: "후식 커피 쏘기",
      short: "커피",
      line: "오늘 후식 커피는 {name} 차례!"
    },
    {
      key: "allin",
      emoji: "🎉",
      label: "몰빵 당첨",
      short: "몰빵",
      line: "오늘 몰빵 당첨은 {name}!"
    }
  ];

  var ROULETTE_COLORS = [
    "#ffd7e1", "#ffe8c4", "#d8f3e7", "#e4e0ff",
    "#ffe0cb", "#d6ecff", "#f7dff0", "#e9f5d3"
  ];

  function rouletteKindList() { return ROULETTE_KINDS.slice(); }

  function rouletteKind(key) {
    for (var i = 0; i < ROULETTE_KINDS.length; i++) {
      if (ROULETTE_KINDS[i].key === key) return ROULETTE_KINDS[i];
    }
    return ROULETTE_KINDS[0];
  }

  function rouletteColors() { return ROULETTE_COLORS.slice(); }

  function rouletteCount(n) {
    var v = parseInt(n, 10);
    if (isNaN(v)) v = 4;
    if (v < ROULETTE_MIN) v = ROULETTE_MIN;
    if (v > ROULETTE_MAX) v = ROULETTE_MAX;
    return v;
  }

  function rouletteSizeOptions() {
    var out = [];
    for (var n = ROULETTE_MIN; n <= ROULETTE_MAX; n++) out.push(n);
    return out;
  }

  /* 기본 참여자 이름: 나 · 동료1 · 동료2 … */
  function rouletteDefaultNames(n) {
    var size = rouletteCount(n);
    var out = [];
    for (var i = 0; i < size; i++) out.push(i === 0 ? "나" : "동료" + i);
    return out;
  }

  /* 한 조각의 각도 범위(12시 기준 시계 방향 도) */
  function rouletteSlice(index, size) {
    var n = rouletteCount(size);
    var seg = 360 / n;
    var i = Math.max(0, Math.min(n - 1, parseInt(index, 10) || 0));
    return { index: i, size: n, seg: seg, start: i * seg, end: (i + 1) * seg, mid: (i + 0.5) * seg };
  }

  /* 돌리기: 당선자를 먼저 정하고, 그 조각이 포인터 아래에 오는 회전각을 만듭니다.
     from(지금까지 돌아 있는 각도)에서 이어서 돌기 때문에 다시 돌려도 튀지 않습니다. */
  function rouletteSpin(size, rng, from) {
    var n = rouletteCount(size);
    var rand = rng || Math.random;
    var seg = 360 / n;
    var index = Math.floor(rand() * n);
    if (index >= n) index = n - 1;
    var center = (index + 0.5) * seg;
    /* 조각 안쪽에서만 흔들리도록 폭을 좁힙니다. */
    var jitter = (rand() - 0.5) * seg * 0.6;
    var turns = 5 + Math.floor(rand() * 2);
    var target = ((360 - center + jitter) % 360 + 360) % 360;
    var start = Number(from);
    if (isNaN(start)) start = 0;
    var diff = ((target - (start % 360)) % 360 + 360) % 360;
    var rotation = start + turns * 360 + diff;
    return {
      size: n,
      index: index,
      seg: seg,
      turns: turns,
      from: start,
      rotation: Math.round(rotation * 10) / 10
    };
  }

  /* 회전각에서 포인터가 가리키는 참여자 번호 */
  function rouletteWinner(rotation, size) {
    var n = rouletteCount(size);
    var seg = 360 / n;
    var rot = Number(rotation);
    if (isNaN(rot)) rot = 0;
    var local = ((-rot % 360) + 360) % 360;
    var index = Math.floor(local / seg);
    if (index >= n) index = n - 1;
    return index;
  }

  function ptOnCircle(angleDeg, radius) {
    var rad = (angleDeg - 90) * Math.PI / 180;
    return { x: Math.cos(rad) * radius, y: Math.sin(rad) * radius };
  }

  /* 원판 한 조각의 SVG path */
  function rouletteSlicePath(index, size, cx, cy, r) {
    var slice = rouletteSlice(index, size);
    var center = cx == null ? ROULETTE_CX : cx;
    var cyc = cy == null ? ROULETTE_CY : cy;
    var radius = r == null ? ROULETTE_R : r;
    var a = ptOnCircle(slice.start, radius);
    var b = ptOnCircle(slice.end, radius);
    var large = (slice.end - slice.start) > 180 ? 1 : 0;
    var f = function (v) { return Math.round(v * 10) / 10; };
    return "M" + center + " " + cyc +
      "L" + f(center + a.x) + " " + f(cyc + a.y) +
      "A" + radius + " " + radius + " 0 " + large + " 1 " + f(center + b.x) + " " + f(cyc + b.y) +
      "Z";
  }

  /* 조각 이름을 놓을 위치와 회전각 (글자가 거꾸로 서지 않도록 -90~90도로 맞춤) */
  function rouletteLabel(index, size, cx, cy, r) {
    var slice = rouletteSlice(index, size);
    var center = cx == null ? ROULETTE_CX : cx;
    var cyc = cy == null ? ROULETTE_CY : cy;
    var radius = (r == null ? ROULETTE_R : r) * 0.62;
    var p = ptOnCircle(slice.mid, radius);
    var angle = slice.mid - 90;
    while (angle > 90) angle -= 180;
    while (angle <= -90) angle += 180;
    return {
      x: Math.round((center + p.x) * 10) / 10,
      y: Math.round((cyc + p.y) * 10) / 10,
      angle: Math.round(angle * 10) / 10
    };
  }

  function rouletteResultLine(kind, name) {
    var k = rouletteKind(kind && kind.key ? kind.key : kind);
    return k.line.replace("{name}", name || "");
  }

  /* 참여자·내기를 읽기 좋게 정리한 문구 */
  function rouletteJoin(people) {
    return (people || []).filter(function (p) { return !!p; }).join(" · ");
  }

  /* 단톡방에 붙여넣을 복불복 결과 문구 */
  function rouletteText(kind, people, winnerIndex, url) {
    var k = rouletteKind(kind && kind.key ? kind.key : kind);
    var names = people || [];
    var name = names[winnerIndex] || "";
    var lines = [
      "🎡 오늘의 " + k.short + " 복불복",
      ""
    ];
    if (name) {
      lines.push(k.emoji + " " + k.label + " → " + name + " 당첨! 🎉");
      lines.push(rouletteResultLine(k, name));
    } else {
      lines.push(k.emoji + " " + k.label + " → 아직 안 돌렸어요");
    }
    if (names.length) lines.push("참여자: " + rouletteJoin(names));
    lines.push("");
    lines.push("원판 돌려서 나온 결과예요. 👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 결과 카드 이미지 ---------- */
  function resultCardData(category, item) {
    var cat = category || {};
    var it = item || {};
    var meta = [];
    if (it.group) meta.push(it.group);
    var price = priceLabel(it);
    if (price) meta.push(price);
    var kcal = kcalLabel(it);
    if (kcal) meta.push(kcal);
    return {
      badge: "오늘 뭐 먹지?",
      kicker: cat.resultLabel || "오늘의 메뉴",
      emoji: it.emoji || "🍽️",
      name: it.name || "",
      group: it.group || "",
      price: price,
      kcal: kcal,
      form: formLabel(it),
      ingredients: ingredientsLine(it),
      badges: [formLabel(it), ingredientsLine(it)].filter(Boolean).join(" · "),
      meta: meta.join(" · "),
      note: it.note || "",
      photo: it.photo || "",
      pairingText: pairingSentence(cat, it),
      tagline: "눈 감고 눌러도 3초 만에 정해지는 메뉴 뽑기",
      footer: CARD_FOOTER
    };
  }

  /* 캔버스에서 쓸 줄바꿈: 한글은 글자 폭이 거의 1em이라 글자 수로 나눕니다. */
  function wrapTextLines(text, maxChars) {
    var limit = Math.max(4, Math.floor(maxChars || 12));
    var words = String(text == null ? "" : text).split(/\s+/).filter(Boolean);
    var lines = [], cur = "";
    words.forEach(function (word) {
      var w = word;
      while (w.length > limit) {
        if (cur) { lines.push(cur); cur = ""; }
        lines.push(w.slice(0, limit));
        w = w.slice(limit);
      }
      if (!cur) cur = w;
      else if (cur.length + 1 + w.length <= limit) cur += " " + w;
      else { lines.push(cur); cur = w; }
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function shareText(category, item, url) {
    var kcal = kcalLabel(item);
    var lines = [
      "🍽️ 오늘 " + category.shareLabel + " 결정 완료!",
      item.emoji + " " + item.name + " (" + item.group + " · " + priceLabel(item) + (kcal ? " · " + kcal : "") + ")",
      "왜? " + item.note,
      "짝: " + item.pairing
    ];
    var form = formLabel(item);
    if (form) lines.push("어디서? " + form);
    var pair = pairingSentence(category, item);
    if (pair) lines.push("함께: " + pair);
    lines.push("", "눈 감고 눌러도 3초 만에 정해지는 메뉴 뽑기 👇", url || "https://today-food-pick.github.io/");
    return lines.join("\n");
  }

  /* ---------- 즐겨찾기(찜) ----------
     저장은 브라우저 localStorage에서 하고, 여기서는 목록을 다루는 순수 함수만 둡니다.
     [{ id, name, emoji, category, at }] 모양으로, 최근에 찜한 것이 앞에 옵니다. */
  function isFavorite(favorites, categoryId, itemId) {
    return (favorites || []).some(function (f) {
      return f && f.id === itemId && f.category === categoryId;
    });
  }

  function toggleFavorite(favorites, item, categoryId, nowIso, max) {
    var limit = max || 60;
    var list = (favorites || []).filter(function (f) { return f && f.id && f.category; });
    if (!item || !item.id) return list;
    if (isFavorite(list, categoryId, item.id)) return removeFavorite(list, categoryId, item.id);
    var entry = {
      id: item.id,
      name: item.name,
      emoji: item.emoji || "🍽️",
      category: categoryId,
      at: nowIso || new Date().toISOString()
    };
    return [entry].concat(list).slice(0, limit);
  }

  function removeFavorite(favorites, categoryId, itemId) {
    return (favorites || []).filter(function (f) {
      return !(f && f.id === itemId && f.category === categoryId);
    });
  }

  /* 찜 목록을 현재 카테고리 것만 (또는 전체) */
  function favoriteItems(favorites, categoryId) {
    return (favorites || []).filter(function (f) {
      return f && (!categoryId || f.category === categoryId);
    });
  }

  /* ---------- 최근 쓴 도구 · 즐겨찾기(도구) ----------
     로그인 없이 브라우저 localStorage에만 저장하는 모드(도구) 목록의 순수 함수입니다.
     도구는 화면 모드 id 문자열(menu·splitbill 등)이고, 최근 목록은 가장 최근 것이 앞이며
     같은 도구를 다시 쓰면 맨 앞으로 옮겨 한 번만 남깁니다(최대 6개). */
  var RECENT_TOOLS_MAX = 5;
  var FAV_TOOLS_MAX = 12;

  function toolListClean(list, max) {
    var out = [], seen = {};
    var arr = Array.isArray(list) ? list : [];
    for (var i = 0; i < arr.length; i++) {
      var m = (arr[i] && typeof arr[i] === "object") ? arr[i].id : arr[i];
      m = m == null ? "" : String(m).replace(/^\s+|\s+$/g, "");
      if (!m || seen[m]) continue;
      seen[m] = 1;
      out.push(m);
      if (max && out.length >= max) break;
    }
    return out;
  }

  /* ---------- 이어하기(마지막 상태 링크) 정리 (24차) ----------
     · localStorage menuPicker.resume.v1 = { mode: {s, h, t} } 모양을 정리합니다.
       s = shareStateEncode({m, v}) 결과(개인 목록 모드 제외), h = 짧은 상태 요약, t = 저장 시각.
     · allowed(최근 도구 목록) 안의 모드만 남기고 최신순으로 max개까지 자릅니다. */
  function resumeMapClean(obj, allowed, max) {
    var limit = max || RECENT_TOOLS_MAX;
    var out = {};
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return out;
    var keys = Object.keys(obj).filter(function (m) {
      return (!allowed || allowed.indexOf(m) > -1) && obj[m] && typeof obj[m] === "object";
    }).sort(function (a, b) { return (Number(obj[b].t) || 0) - (Number(obj[a].t) || 0); }).slice(0, limit);
    keys.forEach(function (m) {
      var e = obj[m];
      var code = typeof e.s === "string" ? e.s.replace(/[^A-Za-z0-9_-]/g, "") : "";
      if (!code || code.length > 1600) return;
      out[m] = { s: code, h: typeof e.h === "string" ? e.h.slice(0, 20) : "", t: Number(e.t) || 0 };
    });
    return out;
  }

  /* 한 모드의 마지막 상태를 기록한 새 map을 돌려줍니다(최근 도구 순서 안에서 최신순 max개). */
  function resumeEntry(prevMap, mode, s, h, recentList, max, now) {
    var limit = max || RECENT_TOOLS_MAX;
    var map = (prevMap && typeof prevMap === "object" && !Array.isArray(prevMap)) ? prevMap : {};
    var m = mode == null ? "" : String(mode);
    var code = typeof s === "string" ? s.replace(/[^A-Za-z0-9_-]/g, "") : "";
    var merged = {};
    Object.keys(map).forEach(function (x) { if (map[x] && typeof map[x].s === "string" && map[x].s) merged[x] = map[x]; });
    if (m && code && code.length <= 1600) {
      merged[m] = { s: code, h: String(h == null ? "" : h).slice(0, 20), t: Number(now) || 0 };
    }
    var keep = (recentList && recentList.length) ? recentList : Object.keys(merged);
    var ordered = keep.filter(function (x) { return !!merged[x]; }).sort(function (a, b) {
      return (Number(merged[b].t) || 0) - (Number(merged[a].t) || 0);
    }).slice(0, limit);
    var out = {};
    ordered.forEach(function (x) { out[x] = merged[x]; });
    return out;
  }

  /* 이어하기 링크 — ?s= 가 있으면 붙이고 없으면 모드만 엽니다. */
  function resumeLink(mode, s) {
    var m = String(mode == null ? "" : mode);
    var base = "index.html?app=" + encodeURIComponent(m);
    var code = typeof s === "string" ? s.replace(/[^A-Za-z0-9_-]/g, "") : "";
    return code ? (base + "&s=" + code) : base;
  }

  function recentToolPush(list, mode, max) {
    var limit = max || RECENT_TOOLS_MAX;
    var m = mode == null ? "" : String(mode);
    var cleaned = toolListClean(list, 0).filter(function (x) { return x !== m; });
    if (!m) return cleaned.slice(0, limit);
    return [m].concat(cleaned).slice(0, limit);
  }

  function isFavTool(list, mode) {
    if (!mode) return false;
    return toolListClean(list, 0).indexOf(String(mode)) > -1;
  }

  function toggleFavTool(list, mode, max) {
    var limit = max || FAV_TOOLS_MAX;
    var m = mode == null ? "" : String(mode);
    var cleaned = toolListClean(list, 0);
    if (!m) return { list: cleaned.slice(0, limit), on: false };
    if (cleaned.indexOf(m) > -1) {
      return { list: cleaned.filter(function (x) { return x !== m; }), on: false };
    }
    return { list: [m].concat(cleaned).slice(0, limit), on: true };
  }

  function removeFavTool(list, mode) {
    var m = mode == null ? "" : String(mode);
    var cleaned = toolListClean(list, 0);
    if (!m) return cleaned.slice(0, FAV_TOOLS_MAX);
    return cleaned.filter(function (x) { return x !== m; }).slice(0, FAV_TOOLS_MAX);
  }

  /* ---------- 브랜드 · 편의점 꿀조합 ----------
     MENU_DATA(273종 실사 사진)와 분리된 BRAND_DATA를 읽습니다.
     groupId 를 "all" 로 주면 치킨·피자·편의점을 한 풀에서 뽑습니다. */
  function brandGroups() {
    return (global.BRAND_DATA && global.BRAND_DATA.groups) || [];
  }

  function brandGroupById(id) {
    var list = brandGroups();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function brandAllItems() {
    var out = [];
    brandGroups().forEach(function (g) {
      (g.items || []).forEach(function (it) { out.push(it); });
    });
    return out;
  }

  function brandItems(groupId) {
    if (!groupId || groupId === "all") return brandAllItems();
    var g = brandGroupById(groupId);
    return g ? (g.items || []) : [];
  }

  function brandItemById(id) {
    var all = brandAllItems();
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === id) return all[i];
    }
    return null;
  }

  function brandPick(groupId, rng) {
    var pool = brandItems(groupId);
    if (!pool.length) return null;
    var r = typeof rng === "function" ? rng() : Math.random();
    if (!(r >= 0 && r < 1)) r = 0;
    return pool[Math.floor(r * pool.length)];
  }

  function brandPriceLabel(item) {
    if (!item || !item.price || item.price.length < 2) return "";
    var span = brandPriceRange(item);
    if (item.kind === "combo") return "예상 " + span;
    return (item.unit ? item.unit + " " : "") + span;
  }

  /* 단위·'예상' 접두어 없는 금액 범위 */
  function brandPriceRange(item) {
    if (!item || !item.price || item.price.length < 2) return "";
    var min = comma(item.price[0]), max = comma(item.price[1]);
    return item.price[0] === item.price[1] ? min + "원" : min + "~" + max + "원";
  }

  function brandKcalLabel(item) {
    if (!item || !item.kcal || item.kcal.length < 2) return "";
    var a = comma(item.kcal[0]), b = comma(item.kcal[1]);
    return "약 " + a + "~" + b + "kcal";
  }

  function brandPartsLine(item) {
    if (!item) return "";
    if (item.kind === "combo") return (item.parts || []).join(" + ");
    return item.brand ? item.brand + " — " + item.name : item.name;
  }

  /* 결과 카드 특징 줄: 브랜드는 points, 조합은 구성(parts) */
  function brandFeatureLines(item) {
    if (!item) return [];
    if (item.kind === "combo") return (item.parts || []).slice();
    return (item.points || []).slice();
  }

  function brandGroupLabel(item) {
    if (!item) return "";
    if (item.kind === "combo") return item.store || "편의점";
    var g = brandGroupById(item.group);
    return g ? g.label : "";
  }

  function brandKicker(item) {
    if (!item) return "";
    if (item.kind === "combo") return "편의점 꿀조합";
    var g = brandGroupById(item.group);
    return g && g.kicker ? g.kicker : "브랜드";
  }

  function brandTitle(item) {
    if (!item) return "";
    if (item.kind === "combo") return item.name;
    return item.name;
  }

  /* 단톡방에 붙여넣을 문구 (짧게, 가격·특징 한 줄 + 주소) */
  function brandShareText(item, url) {
    if (!item) return "";
    var link = url || "https://today-food-pick.github.io/";
    var lines = [];
    if (item.kind === "combo") {
      lines.push("[오늘수저] 편의점 꿀조합 · " + (item.store || "편의점"));
      lines.push(item.name);
      lines.push(brandPriceLabel(item) + " · " + brandKcalLabel(item));
    } else {
      lines.push("[오늘수저] 오늘은 " + item.brand + " " + item.name);
      lines.push(brandPriceLabel(item) + " · " + brandKcalLabel(item));
    }
    if (item.note) lines.push(item.note);
    if (item.tip) lines.push("팁: " + item.tip);
    lines.push(link);
    return lines.join("\n");
  }

  /* ---------- 냉장고 재료로 메뉴 찾기 ('냉장고 파먹기') ----------
     MENU_DATA·BRAND_DATA와 분리된 FRIDGE_DATA를 읽습니다.
     고른 재료(ingredient id 배열)와 레시피의 필요한 재료를 비교해
     일치율(%)·부족한 재료·바로 만들 수 있는지를 계산합니다. */
  function fridgeCategories() {
    return (global.FRIDGE_DATA && global.FRIDGE_DATA.categories) || [];
  }

  function fridgeIngredients() {
    return (global.FRIDGE_DATA && global.FRIDGE_DATA.ingredients) || [];
  }

  function fridgeRecipes() {
    return (global.FRIDGE_DATA && global.FRIDGE_DATA.recipes) || [];
  }

  function fridgeIngredientById(id) {
    var list = fridgeIngredients();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function fridgeIngredientLabel(id) {
    var it = fridgeIngredientById(id);
    return it ? it.label : String(id || "");
  }

  function fridgeIngredientLabels(ids) {
    return (ids || []).map(fridgeIngredientLabel);
  }

  /* 카테고리별 재료 묶음 (칩을 그릴 때 씁니다) */
  function fridgeGroups() {
    return fridgeCategories().map(function (c) {
      return {
        id: c.id,
        label: c.label,
        hint: c.hint || "",
        items: fridgeIngredients().filter(function (it) { return it.cat === c.id; })
      };
    });
  }

  function fridgeRecipeById(id) {
    var list = fridgeRecipes();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  /* 고른 재료와 레시피 한 개를 비교 */
  function fridgeMatch(recipe, selected) {
    var has = {};
    (selected || []).forEach(function (id) { has[id] = 1; });
    var needs = (recipe && recipe.needs) || [];
    var matched = [];
    var missing = [];
    needs.forEach(function (id) { (has[id] ? matched : missing).push(id); });
    var extra = ((recipe && recipe.opt) || []).filter(function (id) { return has[id]; });
    var rate = needs.length ? Math.round((matched.length * 100) / needs.length) : 100;
    return {
      matched: matched,
      missing: missing,
      extra: extra,
      rate: rate,
      needCount: needs.length,
      possible: needs.length > 0 && missing.length === 0
    };
  }

  /* 일치하는 메뉴를 일치율 → 부족한 재료 수 → 조리시간 순으로 정렬 */
  function fridgeRank(selected) {
    var out = [];
    fridgeRecipes().forEach(function (r) {
      var m = fridgeMatch(r, selected);
      if (!m.matched.length) return;
      out.push({ recipe: r, match: m });
    });
    out.sort(function (a, b) {
      if (b.match.rate !== a.match.rate) return b.match.rate - a.match.rate;
      if (a.match.missing.length !== b.match.missing.length) return a.match.missing.length - b.match.missing.length;
      if (a.recipe.time !== b.recipe.time) return a.recipe.time - b.recipe.time;
      return a.recipe.name < b.recipe.name ? -1 : (a.recipe.name > b.recipe.name ? 1 : 0);
    });
    return out;
  }

  /* 지금 재료로 바로 만들 수 있는 레시피 */
  function fridgePossible(selected) {
    return fridgeRecipes().filter(function (r) {
      return fridgeMatch(r, selected).possible;
    });
  }

  /* 가능한 메뉴 중 하나 뽑기 (가능한 메뉴가 없으면 null) */
  function fridgePick(selected, rng) {
    var pool = fridgePossible(selected);
    if (!pool.length) return null;
    var random = typeof rng === "function" ? rng : Math.random;
    var idx = Math.floor(random() * pool.length);
    if (idx < 0) idx = 0;
    if (idx >= pool.length) idx = pool.length - 1;
    return pool[idx];
  }

  /* 재료 선택 토글 (선택 순서 유지, 중복 없음) */
  function toggleFridgeIngredient(selected, id) {
    if (!fridgeIngredientById(id)) return (selected || []).slice();
    var list = (selected || []).slice();
    var i = list.indexOf(id);
    if (i > -1) list.splice(i, 1);
    else list.push(id);
    return list;
  }

  function fridgeTimeLabel(recipe) {
    return recipe ? recipe.time + "분" : "";
  }

  function fridgeKcalLabel(recipe) {
    return recipe && recipe.kcal ? "약 " + comma(recipe.kcal) + "kcal" : "";
  }

  /* 레시피 한 줄 요약: "김치볶음밥 · 15분 · 초간단 · 3/3 재료" */
  function fridgeMatchLine(recipe, match) {
    if (!recipe) return "";
    var m = match || { rate: 0, matched: [], missing: (recipe.needs || []) };
    var parts = [recipe.name, fridgeTimeLabel(recipe), recipe.level || ""].filter(Boolean);
    parts.push("재료 " + m.matched.length + "/" + (m.needCount || (recipe.needs || []).length) + " (" + m.rate + "%)");
    return parts.join(" · ");
  }

  /* 단톡방·메모에 붙여넣을 문구: 부족한 재료가 먼저 보이게 */
  function fridgeShareText(recipe, selected, url) {
    if (!recipe) return "";
    var link = url || "https://today-food-pick.github.io/";
    var m = fridgeMatch(recipe, selected);
    var lines = [];
    lines.push("[오늘수저] 냉장고 재료로 " + recipe.name);
    lines.push(fridgeMatchLine(recipe, m) + " · " + fridgeKcalLabel(recipe));
    lines.push("있는 재료: " + (m.matched.length ? fridgeIngredientLabels(m.matched).join(", ") : "없음"));
    lines.push("부족한 재료: " + (m.missing.length ? fridgeIngredientLabels(m.missing).join(", ") : "없음 — 바로 만들 수 있어요"));
    if (m.extra.length) lines.push("더 있으면 좋은 재료: " + fridgeIngredientLabels(m.extra).join(", "));
    (recipe.steps || []).forEach(function (s, i) { lines.push((i + 1) + ") " + s); });
    if (recipe.tip) lines.push("팁: " + recipe.tip);
    lines.push(link);
    return lines.join("\n");
  }

  /* ---------- 냉장고 파먹기 · 재료 조합 추천 (leftover 모드) ----------
     LEFTOVER_DATA의 흔한 재료 27종·레시피 71종을 써서 체크한 재료로
     지금 해 먹을 수 있는 요리를 매칭률 순으로 추천하고, 부족한 재료는
     앞의 1~2개만 짧게 보여 줍니다. (기존 FRIDGE_DATA·fridge 모드와 별도) */
  function leftoverData() {
    return global.LEFTOVER_DATA || { categories: [], ingredients: [], kinds: [], filters: [], recipes: [] };
  }
  function leftoverCategories() { return leftoverData().categories || []; }
  function leftoverIngredients() { return leftoverData().ingredients || []; }
  function leftoverIngredientById(id) {
    var list = leftoverIngredients();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function leftoverIngredientLabel(id) {
    var it = leftoverIngredientById(id);
    return it ? it.label : (id || "");
  }
  function leftoverIngredientLabels(ids) {
    return (ids || []).map(function (id) { return leftoverIngredientLabel(id); });
  }
  function leftoverGroups() {
    return leftoverCategories().map(function (c) {
      return {
        id: c.id, label: c.label, hint: c.hint || "",
        items: leftoverIngredients().filter(function (it) { return it.cat === c.id; })
      };
    });
  }
  function leftoverKinds() { return leftoverData().kinds || []; }
  function leftoverKindById(id) {
    var list = leftoverKinds();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function leftoverFilters() { return leftoverData().filters || []; }
  function leftoverFilterById(id) {
    var list = leftoverFilters();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function leftoverRecipes() { return leftoverData().recipes || []; }
  function leftoverRecipeById(id) {
    var list = leftoverRecipes();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  /* 고른 재료와 레시피 한 개를 비교 — 부족한 재료는 missingTop(최대 2개)과 missingMore로 나눠 줍니다. */
  function leftoverMatch(recipe, selected) {
    var has = {};
    (selected || []).forEach(function (id) { has[id] = 1; });
    var needs = (recipe && recipe.needs) || [];
    var matched = [];
    var missing = [];
    needs.forEach(function (id) { (has[id] ? matched : missing).push(id); });
    var extra = ((recipe && recipe.opt) || []).filter(function (id) { return has[id]; });
    var rate = needs.length ? Math.round((matched.length * 100) / needs.length) : 100;
    return {
      matched: matched,
      missing: missing,
      missingTop: missing.slice(0, 2),
      missingMore: Math.max(0, missing.length - 2),
      extra: extra,
      rate: rate,
      needCount: needs.length,
      possible: needs.length > 0 && missing.length === 0
    };
  }

  /* 부족한 재료 수 → 한 줄 안내 */
  function leftoverGapLabel(missingCount) {
    var n = missingCount || 0;
    if (n <= 0) return "바로 만들 수 있어요";
    if (n === 1) return "1개만 더 있으면 완성";
    if (n === 2) return "2개만 더 있으면 완성";
    return n + "개 더 필요해요";
  }

  function leftoverNormalize(opts) {
    var o = opts || {};
    return {
      filter: leftoverFilterById(o.filter) ? o.filter : "all",
      kind: leftoverKindById(o.kind) ? o.kind : "all"
    };
  }

  function leftoverFilterMatch(missingCount, filter) {
    var n = missingCount || 0;
    if (filter === "ready") return n === 0;
    if (filter === "one") return n === 1;
    if (filter === "two") return n >= 1 && n <= 2;
    return true;
  }

  /* 일치율 → 부족한 재료 수 → 조리시간 순. matched가 0인 레시피는 제외 */
  function leftoverRank(selected, opts) {
    var o = leftoverNormalize(opts);
    var out = [];
    leftoverRecipes().forEach(function (r) {
      var m = leftoverMatch(r, selected);
      if (!m.matched.length) return;
      if (o.kind !== "all" && r.kind !== o.kind) return;
      if (!leftoverFilterMatch(m.missing.length, o.filter)) return;
      out.push({ recipe: r, match: m });
    });
    out.sort(function (a, b) {
      if (b.match.rate !== a.match.rate) return b.match.rate - a.match.rate;
      if (a.match.missing.length !== b.match.missing.length) return a.match.missing.length - b.match.missing.length;
      if (b.match.matched.length !== a.match.matched.length) return b.match.matched.length - a.match.matched.length;
      if (a.recipe.time !== b.recipe.time) return a.recipe.time - b.recipe.time;
      return a.recipe.name < b.recipe.name ? -1 : (a.recipe.name > b.recipe.name ? 1 : 0);
    });
    return out;
  }

  /* 재료 기준 요약 개수: 전체·바로 가능·1개만 더·1~2개만 더 + 종류별 */
  function leftoverCounts(selected) {
    var out = { all: 0, ready: 0, one: 0, two: 0, three: 0, byKind: {} };
    leftoverKinds().forEach(function (k) { if (k.id !== "all") out.byKind[k.id] = 0; });
    leftoverRecipes().forEach(function (r) {
      var m = leftoverMatch(r, selected);
      if (!m.matched.length) return;
      var g = m.missing.length;
      out.all += 1;
      if (g === 0) out.ready += 1;
      else if (g === 1) out.one += 1;
      if (g >= 1 && g <= 2) out.two += 1;
      if (g >= 3) out.three += 1;
      if (Object.prototype.hasOwnProperty.call(out.byKind, r.kind)) out.byKind[r.kind] += 1;
    });
    return out;
  }

  /* 결과 중 하나 뽑기 (직전 id는 피함) */
  function leftoverPick(selected, opts, rng, excludeId) {
    var rows = leftoverRank(selected, opts);
    if (!rows.length) return null;
    var cands = rows;
    if (excludeId && rows.length > 1) {
      var rest = rows.filter(function (row) { return row.recipe.id !== excludeId; });
      if (rest.length) cands = rest;
    }
    var random = typeof rng === "function" ? rng : Math.random;
    var r = random();
    if (!(r >= 0) || r >= 1) r = 0;
    if (r >= 1) r = 0.999999999;
    var idx = Math.floor(r * cands.length);
    if (idx >= cands.length) idx = cands.length - 1;
    return cands[idx].recipe;
  }

  function leftoverKindLabel(id) {
    var k = leftoverKindById(id);
    return k ? k.label : "";
  }

  function leftoverTimeLabel(recipe) { return recipe ? recipe.time + "분" : ""; }
  function leftoverKcalLabel(recipe) { return recipe && recipe.kcal ? "약 " + comma(recipe.kcal) + "kcal" : ""; }

  /* 카드·공유용 부족 재료 한 줄: 1~2개만 이름을 보여 주고 나머지는 개수만 */
  function leftoverMissingLine(recipe, selected) {
    if (!recipe) return "";
    var m = leftoverMatch(recipe, selected);
    var gap = m.missing.length;
    if (!gap) return "부족한 재료 없음 — 바로 만들 수 있어요";
    var names = leftoverIngredientLabels(m.missingTop).join(", ");
    if (gap > 2) return "부족한 재료: " + names + " 외 " + (gap - 2) + "개";
    return "부족한 재료 " + gap + "개: " + names + " (" + leftoverGapLabel(gap) + ")";
  }

  /* 단톡방·메모에 붙여넣을 문구 */
  function leftoverShareText(recipe, selected, url) {
    if (!recipe) return "";
    var link = url || "https://today-food-pick.github.io/";
    var m = leftoverMatch(recipe, selected);
    var lines = [];
    lines.push("[오늘수저] 냉장고 파먹기 — " + recipe.name);
    lines.push(leftoverKindLabel(recipe.kind) + " · " + leftoverTimeLabel(recipe) + " · " + (recipe.level || "") +
      " · " + leftoverKcalLabel(recipe));
    lines.push("재료 매칭률 " + m.rate + "% (" + m.matched.length + "/" + m.needCount + ")");
    lines.push("있는 재료: " + (m.matched.length ? leftoverIngredientLabels(m.matched).join(", ") : "없음"));
    lines.push(leftoverMissingLine(recipe, selected));
    if (m.extra.length) lines.push("더 있으면 좋은 재료: " + leftoverIngredientLabels(m.extra).join(", "));
    (recipe.steps || []).forEach(function (s, i) { lines.push((i + 1) + ") " + s); });
    if (recipe.tip) lines.push("팁: " + recipe.tip);
    lines.push(link);
    return lines.join("\n");
  }

  /* ---------- 1차·2차·3차 모임·회식 풀코스 뽑기 ----------
     COURSE_DATA(상황·예산·인원 규칙)와 기존 MENU_DATA 메뉴를 연결해
     1차 식사 + 2차 술집·안주/카페 + 3차 카페·디저트/해장 조합을 만듭니다.
     · 예산 비교는 1인 기준 평균 가격(2차 공유 안주는 2명 1접시 기준)으로 합니다.
     · 조합 수가 너무 커지지 않도록 각 후보 풀에서 가격대를 고르게 훑은
       표본(COURSE_POOL_CAP개)만 조합합니다. */
  var COURSE_POOL_CAP = 14;

  function courseData() {
    return global.COURSE_DATA || { budgets: [], secondTypes: [], thirdTypes: [], situations: [] };
  }

  function courseSituations() { return courseData().situations || []; }
  function courseBudgets() { return courseData().budgets || []; }
  function courseSecondTypes() { return courseData().secondTypes || []; }
  function courseThirdTypes() { return courseData().thirdTypes || []; }

  function courseFindById(list, id) {
    var arr = list || [];
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  }

  function courseSituationById(id) { return courseFindById(courseSituations(), id); }
  function courseBudgetById(id) { return courseFindById(courseBudgets(), id); }
  function courseSecondTypeById(id) { return courseFindById(courseSecondTypes(), id); }
  function courseThirdTypeById(id) { return courseFindById(courseThirdTypes(), id); }

  /* 코스 인원(2~8명) */
  function coursePeopleOptions() {
    var p = courseData().people || {};
    var min = typeof p.min === "number" ? p.min : 2;
    var max = typeof p.max === "number" ? p.max : 8;
    var out = [];
    for (var n = min; n <= max; n++) out.push(n);
    return out;
  }

  function coursePeopleCount(n) {
    var p = courseData().people || {};
    var min = typeof p.min === "number" ? p.min : 2;
    var max = typeof p.max === "number" ? p.max : 8;
    var def = typeof p.def === "number" ? p.def : 4;
    var v = parseInt(n, 10);
    if (isNaN(v)) v = def;
    if (v < min) v = min;
    if (v > max) v = max;
    return v;
  }

  function courseSharedPlatePeople() {
    var v = parseInt(courseData().sharedPlatePeople, 10);
    return (isNaN(v) || v < 1) ? 2 : v;
  }

  function coursePriceMid(item) {
    if (!item || !item.price || item.price.length < 2) return 0;
    return (item.price[0] + item.price[1]) / 2;
  }

  /* 규칙 하나(카테고리 + 분류/태그)에 맞는 메뉴 행 */
  function coursePoolMatches(rule) {
    if (!rule || !rule.category) return [];
    var out = [];
    itemsOf(rule.category).forEach(function (it) {
      if (rule.groups && rule.groups.length && rule.groups.indexOf(it.group) === -1) return;
      if (rule.anyTags && rule.anyTags.length) {
        var anyOk = rule.anyTags.some(function (t) { return hasTag(it, t); });
        if (!anyOk) return;
      }
      if (rule.excludeTags && rule.excludeTags.some(function (t) { return hasTag(it, t); })) return;
      out.push({ category: rule.category, item: it });
    });
    return out;
  }

  function courseMergeRows(lists) {
    var out = [];
    var seen = {};
    (lists || []).forEach(function (rows) {
      (rows || []).forEach(function (row) {
        var key = row.category + "." + row.item.id;
        if (seen[key]) return;
        seen[key] = 1;
        out.push(row);
      });
    });
    return out;
  }

  /* 상황의 1차 식사 후보 [{ category, item }] */
  function courseFirstPool(situation) {
    if (!situation) return [];
    return courseMergeRows((situation.firstPools || []).map(coursePoolMatches));
  }

  /* 2차 유형 하나의 후보 [{ category, item }] */
  function courseSecondPool(type) {
    if (!type) return [];
    return courseMergeRows([coursePoolMatches(type)]);
  }

  /* 3차 유형 하나의 후보 — pools(여러 카테고리) 또는 단일 category */
  function courseThirdPool(type) {
    if (!type) return [];
    if (type.pools && type.pools.length) return courseMergeRows(type.pools.map(coursePoolMatches));
    return courseMergeRows([coursePoolMatches(type)]);
  }

  /* 후보가 많으면 가격순으로 고르게 훑어 cap개만 남깁니다(최저·최고가 포함). */
  function courseSpreadSample(pool, cap) {
    var arr = (pool || []).slice().sort(function (a, b) {
      var d = coursePriceMid(a.item) - coursePriceMid(b.item);
      if (d) return d;
      if (a.item.id < b.item.id) return -1;
      if (a.item.id > b.item.id) return 1;
      return 0;
    });
    var limit = Math.max(2, parseInt(cap, 10) || COURSE_POOL_CAP);
    if (arr.length <= limit) return arr;
    var out = [], seen = {};
    for (var i = 0; i < limit; i++) {
      var idx = Math.round(i * (arr.length - 1) / (limit - 1));
      var key = arr[idx].category + "." + arr[idx].item.id;
      if (seen[key]) continue;
      seen[key] = 1;
      out.push(arr[idx]);
    }
    return out;
  }

  function courseIsShared(type) { return !!(type && type.share); }

  /* 공유 안주는 2명당 1접시 기준: 접시 수 = ceil(인원 / 2) */
  function courseSharePlates(people, type) {
    var n = coursePeopleCount(people);
    if (!courseIsShared(type)) return n;
    return Math.ceil(n / courseSharedPlatePeople());
  }

  function courseStepPriceMid(row, type, people) {
    var mid = coursePriceMid(row && row.item);
    if (!courseIsShared(type)) return mid;
    var n = coursePeopleCount(people);
    return mid * courseSharePlates(n, type) / n;
  }

  /* 단계별 1인 가격 표기 — 공유 안주는 "2명 1접시 기준 1인 약 …원" */
  function courseStepPriceLabel(row, type, people) {
    if (!row || !row.item) return "";
    if (!courseIsShared(type)) return priceLabel(row.item);
    var n = coursePeopleCount(people);
    var plates = courseSharePlates(n, type);
    var lo = Math.round(row.item.price[0] * plates / n);
    var hi = Math.round(row.item.price[1] * plates / n);
    var pp = courseSharedPlatePeople();
    var label = lo === hi ? comma(lo) + "원" : comma(lo) + "~" + comma(hi) + "원";
    return pp + "명 1접시 기준 1인 " + label;
  }

  /* 상황 하나의 모든 (1차+2차+3차) 조합. 예산 필터 전 단계 */
  function courseComboList(situation, people) {
    if (!situation) return [];
    var n = coursePeopleCount(people);
    var firsts = courseSpreadSample(courseFirstPool(situation), COURSE_POOL_CAP);
    var seconds = [];
    (situation.seconds || []).forEach(function (typeId) {
      var type = courseSecondTypeById(typeId);
      if (!type) return;
      courseSpreadSample(courseSecondPool(type), COURSE_POOL_CAP).forEach(function (row) {
        seconds.push({ type: type, row: row });
      });
    });
    var thirds = [];
    (situation.thirds || []).forEach(function (typeId) {
      var type = courseThirdTypeById(typeId);
      if (!type) return;
      courseSpreadSample(courseThirdPool(type), COURSE_POOL_CAP).forEach(function (row) {
        thirds.push({ type: type, row: row });
      });
    });
    var out = [];
    firsts.forEach(function (f) {
      seconds.forEach(function (s) {
        var sPlates = courseSharePlates(n, s.type);
        var sMid = coursePriceMid(s.row.item) * sPlates / n;
        thirds.forEach(function (t) {
          /* 2차와 3차가 같은 메뉴(예: 카페 음료끼리)면 건너뜁니다. */
          if (s.row.category === t.row.category && s.row.item.id === t.row.item.id) return;
          var gMin = f.item.price[0] * n + s.row.item.price[0] * sPlates + t.row.item.price[0] * n;
          var gMax = f.item.price[1] * n + s.row.item.price[1] * sPlates + t.row.item.price[1] * n;
          var mid = coursePriceMid(f.item) + sMid + coursePriceMid(t.row.item);
          out.push({
            first: f,
            second: s.row,
            third: t.row,
            secondType: s.type,
            thirdType: t.type,
            secondPlates: sPlates,
            min: Math.round(gMin / n),
            max: Math.round(gMax / n),
            groupMin: Math.round(gMin),
            groupMax: Math.round(gMax),
            mid: mid
          });
        });
      });
    });
    return out;
  }

  function courseInBudget(combo, budget) {
    if (!budget) return true;
    var min = typeof budget.min === "number" ? budget.min : 0;
    var max = typeof budget.max === "number" ? budget.max : null;
    if (min > 0 && combo.mid <= min) return false;
    if (max !== null && combo.mid > max) return false;
    return true;
  }

  /* 예산대에 맞는 조합 목록. 딱 맞는 조합이 없으면 예산 경계에 가장 가까운 조합으로 채웁니다. */
  function courseCombos(situationId, budgetId, people) {
    var situation = typeof situationId === "string" ? courseSituationById(situationId) : situationId;
    if (!situation) return null;
    var n = coursePeopleCount(people);
    var budget = typeof budgetId === "string" ? courseBudgetById(budgetId) : budgetId;
    var all = courseComboList(situation, n);
    if (!all.length) return { situation: situation, budget: budget || null, people: n, combos: [], relaxed: false, note: "" };
    if (!budget) return { situation: situation, budget: null, people: n, combos: all, relaxed: false, note: "" };

    var inBand = all.filter(function (c) { return courseInBudget(c, budget); });
    if (inBand.length) {
      return { situation: situation, budget: budget, people: n, combos: inBand, relaxed: false, note: "" };
    }

    var min = typeof budget.min === "number" ? budget.min : 0;
    var max = typeof budget.max === "number" ? budget.max : null;
    function distance(c) {
      if (min > 0 && c.mid < min) return min - c.mid;
      if (max !== null && c.mid > max) return c.mid - max;
      return 0;
    }
    var best = null;
    all.forEach(function (c) {
      var d = distance(c);
      if (best === null || d < best) best = d;
    });
    var near = all.filter(function (c) { return distance(c) <= best + 1500; });
    return {
      situation: situation,
      budget: budget,
      people: n,
      combos: near,
      relaxed: true,
      note: budget.short + " 예산에 딱 맞는 조합이 없어, 예산에 가장 가까운 조합으로 골랐어요."
    };
  }

  /* 받침 여부에 따라 조사를 붙입니다: josa("초밥", "으로", "로") → "초밥으로" */
  function josa(word, withBatchim, withoutBatchim) {
    var w = String(word == null ? "" : word);
    var s = w.replace(/[\s()·]/g, "");
    if (!s) return w;
    var code = s.charCodeAt(s.length - 1);
    var batchim = code >= 0xAC00 && code <= 0xD7A3 ? (code - 0xAC00) % 28 : 0;
    var useWith = batchim !== 0;
    /* ㄹ 받침 뒤에는 '으로'가 아니라 '로' (서울로) */
    if (useWith && withoutBatchim === "로" && batchim === 8) useWith = false;
    return w + (useWith ? withBatchim : withoutBatchim);
  }

  /* 세 메뉴를 묶은 한 줄 이유 */
  function courseReason(combo, situation) {
    if (!combo || !combo.first || !combo.second || !combo.third) return "";
    var f = combo.first.item;
    var s = combo.second.item;
    var t = combo.third.item;
    var typeId = combo.secondType && combo.secondType.id;
    var thirdId = combo.thirdType && combo.thirdType.id;
    var sitId = (situation && situation.id) || "";
    var spicy = hasTag(f, "매운 거") || hasTag(f, "매운맛");
    var thirdWord = thirdId === "haejang" ? "해장" : (thirdId === "dessert" ? "디저트" : "카페");

    if (sitId === "work") {
      if (spicy) {
        return "매콤한 " + josa(f.name, "을", "를") + " 여럿이 나눠 먹고 " + josa(s.name, "을", "를") + " 곁들인 뒤, " +
          josa(t.name, "으로", "로") + " 3차 " + thirdWord + "까지 이어지는 회식 풀코스예요.";
      }
      if (f.group === "회·초밥") {
        return "신선한 " + josa(f.name, "으로", "로") + " 회식 분위기를 열고, 2차 " + s.name +
          " 한 잔 뒤 " + josa(t.name, "으로", "로") + " 마무리하는 풀코스예요.";
      }
      return "여럿이 둘러앉아 " + josa(f.name, "을", "를") + " 나눠 먹고, 2차로 " + josa(s.name, "을", "를") +
        " 곁들인 다음 " + josa(t.name, "으로", "로") + " 3차까지 깔끔하게 마무리하는 회식 코스예요.";
    }
    if (sitId === "friends") {
      if (typeId === "pub") {
        return josa(f.name, "으로", "로") + " 가볍게 수다를 시작하고, 2차 " + josa(s.name, "을", "를") +
          " 나눠 먹은 뒤 " + josa(t.name, "으로", "로") + " " + thirdWord + "까지 이어 가는 친구 술자리 코스예요.";
      }
      return josa(f.name, "으로", "로") + " 한 끼를 채우고 " + josa(s.name, "으로", "로") + " 수다를 이어 가는 친구 코스예요.";
    }
    if (sitId === "team") {
      return "팀 점심으로 " + josa(f.name, "을", "를") + " 먹고, 2차 " + josa(s.name, "으로", "로") +
        " 커피를 마신 뒤 " + josa(t.name, "으로", "로") + " 디저트까지 곁들이는 낮 코스예요.";
    }
    /* date */
    if (spicy) {
      return "매운맛이 당기는 날, " + josa(f.name, "으로", "로") + " 한 끼를 채우고 " + josa(s.name, "으로", "로") +
        " 쉬어 간 뒤 " + josa(t.name, "으로", "로") + " 마무리하는 데이트 코스예요.";
    }
    if (hasTag(f, "국물")) {
      return "뜨끈한 " + f.name + " 한 그릇 뒤에 " + josa(s.name, "이", "가") + " 잘 어울리고, " + t.name +
        " 한 잔으로 달콤하게 마무리하는 데이트·기념일 코스예요.";
    }
    return josa(f.name, "으로", "로") + " 여유롭게 한 끼를 먹고, 2차 " + josa(s.name, "으로", "로") +
      " 분위기를 이어 간 뒤 " + josa(t.name, "으로", "로") + " 마무리하는 데이트·기념일 코스예요.";
  }

  function coursePick(situationId, budgetId, people, rng) {
    /* 예전처럼 (상황, 예산, rng) 세 번째 인자로 rng를 넘겨도 동작합니다. */
    if (typeof people === "function") { rng = people; people = undefined; }
    if (people && typeof people === "object") { rng = people.rng || rng; people = people.people; }
    var n = coursePeopleCount(people);
    var res = courseCombos(situationId, budgetId, n);
    if (!res || !res.combos.length) return null;
    var combo = pickRandom(res.combos, rng);
    if (!combo) return null;
    var shared = courseIsShared(combo.secondType);
    return {
      situationId: res.situation.id,
      situationLabel: res.situation.label,
      budgetId: res.budget ? res.budget.id : "",
      budgetLabel: res.budget ? res.budget.label : "",
      people: n,
      peopleLabel: n + "명",
      first: combo.first,
      second: combo.second,
      third: combo.third,
      secondTypeId: combo.secondType.id,
      secondTypeLabel: combo.secondType.label,
      secondTypeNote: combo.secondType.note || "",
      thirdTypeId: combo.thirdType.id,
      thirdTypeLabel: combo.thirdType.label,
      thirdTypeNote: combo.thirdType.note || "",
      secondPlates: combo.secondPlates,
      secondShared: shared,
      totalMin: combo.min,
      totalMax: combo.max,
      totalMid: Math.round(combo.mid),
      groupTotalMin: combo.groupMin,
      groupTotalMax: combo.groupMax,
      groupTotalMid: Math.round(combo.mid * n),
      secondShareNote: shared
        ? "2차 " + josa(combo.secondType.label, "은", "는") + " " + courseSharedPlatePeople() + "명이 1접시를 나눠 먹는 기준이라 " +
          n + "명이면 " + combo.secondPlates + "접시를 시켜요. 1인 부담은 약 " +
          comma(Math.round(coursePriceMid(combo.second.item) * combo.secondPlates / n)) + "원이에요."
        : "",
      reason: courseReason(combo, res.situation),
      relaxed: !!res.relaxed,
      note: res.note || ""
    };
  }

  function courseTotalLabel(course) {
    if (!course) return "";
    if (course.totalMin === course.totalMax) return comma(course.totalMin) + "원";
    return comma(course.totalMin) + "~" + comma(course.totalMax) + "원";
  }

  function courseGroupTotalLabel(course) {
    if (!course) return "";
    if (course.groupTotalMin === course.groupTotalMax) return comma(course.groupTotalMin) + "원";
    return comma(course.groupTotalMin) + "~" + comma(course.groupTotalMax) + "원";
  }

  /* 단톡방에 붙여넣을 모임 일정표 문구 */
  function courseText(course, url) {
    if (!course || !course.first || !course.second || !course.third) return "";
    var f = course.first.item, s = course.second.item, t = course.third.item;
    var n = coursePeopleCount(course.people);
    var lines = [
      "[오늘수저] " + course.situationLabel + " 풀코스 일정표" + (course.budgetLabel ? " (" + course.budgetLabel + ")" : ""),
      "인원: " + n + "명 · 예상 예산: 1인 약 " + courseTotalLabel(course) + " / " + n + "명 총 약 " + courseGroupTotalLabel(course),
      "",
      "1차 식사 | " + (f.emoji ? f.emoji + " " : "") + f.name + " (" + f.group + " · " + priceLabel(f) + ")",
      "2차 " + course.secondTypeLabel + " | " + (s.emoji ? s.emoji + " " : "") + s.name + " (" + s.group + " · " +
        (course.secondShared ? courseStepPriceLabel(course.second, { share: true }, n) : priceLabel(s)) + ")",
      "3차 " + course.thirdTypeLabel + " | " + (t.emoji ? t.emoji + " " : "") + t.name + " (" + t.group + " · " + priceLabel(t) + ")",
      "",
      "예상 1인 총액: 약 " + courseTotalLabel(course),
      "예상 모임 총액: 약 " + courseGroupTotalLabel(course),
      "이유: " + course.reason
    ];
    if (course.secondShareNote) lines.push("※ " + course.secondShareNote);
    if (course.relaxed) lines.push("※ " + course.note);
    lines.push(url || "https://today-food-pick.github.io/");
    return lines.join("\n");
  }

  /* ---------- 🧾 밥값·커피 내기 & 정산 도우미 ----------
     총 결제 금액과 인원(2~8명)을 넣고 1인 N빵 / 몰빵 1명 뽑기 /
     사다리 당첨자 / 랜덤 1등·꼴찌 반반 중 하나를 고르면
     각자 낼 금액과 단톡방 정산 안내 문구를 만듭니다.
     · 몰빵은 기존 원판 룰렛(rouletteSpin), 사다리 당첨자는 기존 사다리
       엔진(createLadder·ladderResults)을 그대로 씁니다. */
  var SETTLE_MIN = 2;
  var SETTLE_MAX = 8;
  var SETTLE_DEFAULT_PEOPLE = 4;
  var SETTLE_MAX_AMOUNT = 99999999;

  var SETTLE_MODES = [
    { id: "split", emoji: "🍽️", label: "1인 N빵", short: "N빵",
      hint: "총액을 인원수로 똑같이 나눠요." },
    { id: "allin", emoji: "💸", label: "몰빵 1명 뽑기", short: "몰빵",
      hint: "원판 룰렛처럼 한 명을 뽑아 그 사람이 전액 부담해요." },
    { id: "ladder", emoji: "🪜", label: "사다리 당첨자", short: "사다리",
      hint: "사다리를 타서 당첨 칸에 걸린 한 명이 전액 부담해요." },
    { id: "half", emoji: "🎲", label: "랜덤 1등·꼴찌 반반", short: "반반",
      hint: "무작위로 뽑은 1등과 꼴찌 두 명이 반씩 나눠 내요." }
  ];

  function settleModeList() { return SETTLE_MODES.slice(); }

  function settleMode(id) {
    for (var i = 0; i < SETTLE_MODES.length; i++) if (SETTLE_MODES[i].id === id) return SETTLE_MODES[i];
    return SETTLE_MODES[0];
  }

  function settlePeopleCount(n) {
    var v = parseInt(n, 10);
    if (isNaN(v)) v = SETTLE_DEFAULT_PEOPLE;
    if (v < SETTLE_MIN) v = SETTLE_MIN;
    if (v > SETTLE_MAX) v = SETTLE_MAX;
    return v;
  }

  function settlePeopleOptions() {
    var out = [];
    for (var n = SETTLE_MIN; n <= SETTLE_MAX; n++) out.push(n);
    return out;
  }

  function settleDefaultNames(n) {
    var size = settlePeopleCount(n);
    var out = [];
    for (var i = 0; i < size; i++) out.push(i === 0 ? "나" : "동료" + i);
    return out;
  }

  /* 금액 문자열("48,000원", "48000")을 정수 원으로 */
  function settleParseAmount(value) {
    if (typeof value === "number") {
      if (!isFinite(value)) return null;
      var nv = Math.floor(value);
      if (nv <= 0 || nv > SETTLE_MAX_AMOUNT) return null;
      return nv;
    }
    var digits = String(value == null ? "" : value).replace(/[^\d]/g, "");
    if (!digits) return null;
    var v = parseInt(digits, 10);
    if (isNaN(v) || v <= 0 || v > SETTLE_MAX_AMOUNT) return null;
    return v;
  }

  function settleAmountLabel(v) { return comma(v) + "원"; }

  function settleNames(names, people) {
    var want = people == null ? (names ? names.length : undefined) : people;
    var n = settlePeopleCount(want);
    var out = [];
    for (var i = 0; i < n; i++) {
      var raw = names && names[i] != null ? String(names[i]).replace(/\s+/g, " ").trim() : "";
      out.push(raw || (i === 0 ? "나" : "동료" + i));
    }
    return out;
  }

  /* 뽑힌 정보(pick)와 금액으로 정산 결과를 만듭니다. */
  function settleBuild(modeId, total, names, pick) {
    var m = settleMode(modeId);
    var amount = settleParseAmount(total);
    if (!amount) return null;
    var list = settleNames(names);
    var n = list.length;
    pick = pick || {};
    var amounts = [];
    var i, perPerson = 0, remainder = 0;
    var winnerIndex = null, firstIndex = null, lastIndex = null;

    if (m.id === "split") {
      var base = Math.floor(amount / n);
      remainder = amount - base * n;
      perPerson = base;
      for (i = 0; i < n; i++) {
        var extra = i < remainder ? 1 : 0;
        amounts.push({ index: i, name: list[i], amount: base + extra, role: extra ? "나머지 1원" : "" });
      }
    } else if (m.id === "allin" || m.id === "ladder") {
      winnerIndex = parseInt(pick.winnerIndex, 10);
      if (isNaN(winnerIndex) || winnerIndex < 0 || winnerIndex >= n) winnerIndex = 0;
      for (i = 0; i < n; i++) {
        amounts.push({ index: i, name: list[i], amount: i === winnerIndex ? amount : 0, role: i === winnerIndex ? "당첨" : "" });
      }
    } else { /* half */
      firstIndex = parseInt(pick.firstIndex, 10);
      lastIndex = parseInt(pick.lastIndex, 10);
      if (isNaN(firstIndex) || firstIndex < 0 || firstIndex >= n) firstIndex = 0;
      if (isNaN(lastIndex) || lastIndex < 0 || lastIndex >= n || lastIndex === firstIndex) lastIndex = (firstIndex + 1) % n;
      var firstAmt = Math.ceil(amount / 2);
      var lastAmt = amount - firstAmt;
      for (i = 0; i < n; i++) {
        var amt = 0, role = "";
        if (i === firstIndex) { amt = firstAmt; role = "1등"; }
        else if (i === lastIndex) { amt = lastAmt; role = "꼴찌"; }
        amounts.push({ index: i, name: list[i], amount: amt, role: role });
      }
    }

    var winnerName = winnerIndex == null ? "" : list[winnerIndex];
    var first = firstIndex == null ? null : { index: firstIndex, name: list[firstIndex], amount: amounts[firstIndex].amount };
    var last = lastIndex == null ? null : { index: lastIndex, name: list[lastIndex], amount: amounts[lastIndex].amount };

    return {
      mode: m.id,
      modeEmoji: m.emoji,
      modeLabel: m.label,
      total: amount,
      people: n,
      names: list,
      amounts: amounts,
      perPerson: perPerson,
      remainder: remainder,
      winnerIndex: winnerIndex,
      winnerName: winnerName,
      first: first,
      last: last,
      ladder: pick.ladder || null,
      ladderEnds: pick.ladderEnds || null,
      prizeIndex: pick.prizeIndex == null ? null : pick.prizeIndex,
      spin: pick.spin || null
    };
  }

  /* 모드별로 한 명(또는 두 명)을 뽑아 정산 결과까지 만듭니다. */
  function settlePick(modeId, total, names, rng) {
    var m = settleMode(modeId);
    var rand = rng || Math.random;
    var list = settleNames(names);
    var n = list.length;
    var pick = {};
    if (m.id === "allin") {
      /* 기존 원판 룰렛의 회전·당첨 로직을 그대로 사용 */
      var spin = rouletteSpin(n, rand, 0);
      pick.winnerIndex = spin.index;
      pick.spin = spin;
    } else if (m.id === "ladder") {
      /* 기존 사다리 엔진: 도착 칸 하나를 '당첨'으로 정하고 그 칸에 닿은 사람이 당첨 */
      var plan = createLadder(n, { levels: 6, wide: true }, rand);
      var ends = ladderResults(plan);
      var prizeIndex = Math.floor(rand() * n);
      if (prizeIndex >= n) prizeIndex = n - 1;
      var winnerIndex = 0;
      for (var j = 0; j < n; j++) if (ends[j] === prizeIndex) { winnerIndex = j; break; }
      pick.winnerIndex = winnerIndex;
      pick.ladder = plan;
      pick.ladderEnds = ends;
      pick.prizeIndex = prizeIndex;
    } else if (m.id === "half") {
      var order = [];
      for (var k = 0; k < n; k++) order.push(k);
      for (var a = n - 1; a > 0; a--) {
        var b = Math.floor(rand() * (a + 1));
        if (b > a) b = a;
        var tmp = order[a]; order[a] = order[b]; order[b] = tmp;
      }
      pick.firstIndex = order[0];
      pick.lastIndex = order[n - 1];
    }
    return settleBuild(m.id, total, list, pick);
  }

  /* 금액이나 이름만 바뀌었을 때 뽑힌 결과(당첨자·사다리)는 유지한 채 다시 계산 */
  function settleUpdate(result, total, names) {
    if (!result) return null;
    var pick = {
      winnerIndex: result.winnerIndex,
      firstIndex: result.first ? result.first.index : null,
      lastIndex: result.last ? result.last.index : null,
      ladder: result.ladder,
      ladderEnds: result.ladderEnds,
      prizeIndex: result.prizeIndex,
      spin: result.spin
    };
    return settleBuild(result.mode, total == null ? result.total : total, names || result.names, pick);
  }

  function settleHeadline(result) {
    if (!result) return "";
    var m = settleMode(result.mode);
    if (m.id === "split") {
      if (result.remainder) {
        return "인당 " + settleAmountLabel(result.perPerson) + " · 나머지 " + result.remainder + "원은 " +
          result.names.slice(0, result.remainder).join(", ") + "이 1원씩 더 내요";
      }
      return "인당 " + settleAmountLabel(result.perPerson) + "씩 " + result.people + "명이 똑같이 나눠요";
    }
    if (m.id === "allin") return result.winnerName + "님이 " + settleAmountLabel(result.total) + " 전액 몰빵!";
    if (m.id === "ladder") return "🪜 사다리 당첨 " + result.winnerName + "님이 " + settleAmountLabel(result.total) + " 전액!";
    if (result.first.amount === result.last.amount) {
      return "1등 " + result.first.name + " · 꼴찌 " + result.last.name + " — 반반 각 " + settleAmountLabel(result.first.amount);
    }
    return "1등 " + result.first.name + " · 꼴찌 " + result.last.name + " — 반반 " +
      settleAmountLabel(result.first.amount) + " / " + settleAmountLabel(result.last.amount);
  }

  /* 단톡방에 붙여넣을 정산 안내 문구 — 총액·인당 금액·당첨자 포함 */
  function settleText(result, url) {
    if (!result) return "";
    var m = settleMode(result.mode);
    var lines = [
      "🧾 오늘수저 정산 안내 — " + m.emoji + " " + m.label,
      "총 결제 금액: " + settleAmountLabel(result.total) + " · " + result.people + "명",
      ""
    ];
    var rest;
    if (m.id === "split") {
      if (result.remainder) {
        lines.push("• 인당 금액: " + settleAmountLabel(result.perPerson) + " (나머지 " + result.remainder + "원은 " +
          result.names.slice(0, result.remainder).join(", ") + "이 1원씩 더)");
      } else {
        lines.push("• 인당 금액: " + settleAmountLabel(result.perPerson));
      }
      lines.push("• 정산: " + result.names.map(function (name, idx) {
        return name + " " + settleAmountLabel(result.amounts[idx].amount);
      }).join(" · "));
      lines.push("• 참여자: " + result.names.join(", "));
    } else if (m.id === "allin" || m.id === "ladder") {
      var tag = m.id === "ladder" ? "🪜 사다리 당첨" : "💸 몰빵 당첨";
      rest = result.names.filter(function (name, idx) { return idx !== result.winnerIndex; });
      lines.push("• " + tag + ": " + result.winnerName);
      lines.push("• 인당 금액: " + settleAmountLabel(result.total) + " (당첨자 1명 전액 부담, 나머지 " + rest.length + "명 0원)");
      lines.push("• 정산: " + result.winnerName + " " + settleAmountLabel(result.total) + " / " + rest.join(", ") + " 0원");
      lines.push("• 참여자: " + result.names.join(", "));
    } else {
      rest = result.names.filter(function (name, idx) {
        return idx !== result.first.index && idx !== result.last.index;
      });
      lines.push("• 1등: " + result.first.name + " · 꼴찌: " + result.last.name);
      lines.push("• 인당 금액: " + (result.first.amount === result.last.amount
        ? "1등·꼴찌 각 " + settleAmountLabel(result.first.amount)
        : "1등 " + settleAmountLabel(result.first.amount) + " / 꼴찌 " + settleAmountLabel(result.last.amount)) +
        " (나머지 " + rest.length + "명 0원)");
      lines.push("• 정산: " + result.first.name + " " + settleAmountLabel(result.first.amount) + " · " +
        result.last.name + " " + settleAmountLabel(result.last.amount) + " / 나머지 0원");
      lines.push("• 참여자: " + result.names.join(", "));
    }
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 단톡방 투표 링크 (?vote=...) ----------
     후보 2~4개를 URL에 담습니다: vote=lunch.kimchi-jjigae~drinks.americano
     카테고리 id·메뉴 id가 모두 영문 소문자·숫자·하이픈이라 퍼센트 인코딩 없이
     메신저에서도 그대로 눌리는 짧은 링크가 됩니다. */
  var VOTE_MIN = 2;
  var VOTE_MAX = 4;

  function voteCleanPicks(picks) {
    var out = [];
    var seen = {};
    (picks || []).forEach(function (p) {
      if (!p) return;
      var cat = p.category || p.cat || (p.item && p.category);
      var id = p.id || (p.item && p.item.id);
      cat = String(cat == null ? "" : cat);
      id = String(id == null ? "" : id);
      if (!cat || !id) return;
      if (!itemById(cat, id)) return;
      var key = cat + "." + id;
      if (seen[key]) return;
      seen[key] = 1;
      out.push({ category: cat, id: id });
    });
    return out;
  }

  function voteEncode(picks) {
    return voteCleanPicks(picks).map(function (p) { return p.category + "." + p.id; }).join("~");
  }

  function voteDecode(payload) {
    var raw = String(payload == null ? "" : payload);
    if (!raw || raw.length > 600) return [];
    var picks = [];
    raw.split("~").forEach(function (part) {
      var dot = part.indexOf(".");
      if (dot <= 0 || dot === part.length - 1) return;
      picks.push({ category: part.slice(0, dot), id: part.slice(dot + 1) });
    });
    var clean = voteCleanPicks(picks);
    if (clean.length < VOTE_MIN) return [];
    return clean.slice(0, VOTE_MAX);
  }

  function voteUrl(picks, baseUrl) {
    var clean = voteCleanPicks(picks).slice(0, VOTE_MAX);
    if (clean.length < VOTE_MIN) return "";
    var base = String(baseUrl || "https://today-food-pick.github.io/").replace(/[?#].*$/, "");
    return base + "?vote=" + voteEncode(clean);
  }

  /* 후보가 모두 같은 카테고리면 "점심 후보 3개", 섞여 있으면 "메뉴 후보 3개" */
  function votePollLabel(picks) {
    var clean = voteCleanPicks(picks);
    if (!clean.length) return "";
    var first = clean[0].category;
    var same = clean.every(function (p) { return p.category === first; });
    if (same) {
      var cat = categoryById(first);
      return (cat && cat.shareLabel ? cat.shareLabel : "") + " 후보 " + clean.length + "개";
    }
    return "메뉴 후보 " + clean.length + "개";
  }

  /* 단톡방에 링크와 함께 보낼 초대 문구 */
  function voteLinkText(picks, url) {
    var clean = voteCleanPicks(picks).slice(0, VOTE_MAX);
    if (clean.length < VOTE_MIN) return "";
    var link = url || voteUrl(clean);
    var lines = ["[오늘수저] 단톡방 투표 · " + votePollLabel(clean), ""];
    clean.forEach(function (p, i) {
      var it = itemById(p.category, p.id);
      lines.push((i + 1) + ". " + (it.emoji ? it.emoji + " " : "") + it.name +
        " (" + it.group + " · " + priceLabel(it) + ")");
    });
    lines.push("");
    lines.push("링크를 누르면 후보가 바로 떠요. 마음에 드는 하나를 골라 주세요.");
    lines.push(link);
    return lines.join("\n");
  }

  /* 투표에 참여한 사람이 단톡방에 붙여넣을 '내 선택 문구' */
  function voteChoiceText(pick, index, url) {
    var clean = voteCleanPicks([pick]);
    if (!clean.length) return "";
    var it = itemById(clean[0].category, clean[0].id);
    var no = typeof index === "number" && index >= 0 ? (index + 1) + "번 " : "";
    var lines = ["[오늘수저 투표] 나는 " + no + it.name + "에 한 표!"];
    if (url) lines.push(url);
    return lines.join("\n");
  }

  /* ---------- 다이어트·고단백 한 끼와 하루 칼로리 계산 ----------
     DIET_DATA(별도 파일)만 읽습니다. MENU_DATA(273종)·BRAND_DATA·
     FRIDGE_DATA·COURSE_DATA와 섞이지 않아 기존 추천·사진은 그대로입니다.
     계산은 Mifflin-St Jeor 기초대사량식 + 표준 활동 계수입니다. */
  function dietData() {
    return global.DIET_DATA || { activities: [], goals: [], filters: [], kinds: [], meals: [] };
  }

  function dietMeals() { return dietData().meals || []; }
  function dietGoals() { return dietData().goals || []; }
  function dietActivities() { return dietData().activities || []; }
  function dietFilters() { return dietData().filters || []; }
  function dietKinds() { return dietData().kinds || []; }

  function dietFind(list, id) {
    var arr = list || [];
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  }

  function dietGoalById(id) { return dietFind(dietGoals(), id); }
  function dietActivityById(id) { return dietFind(dietActivities(), id); }
  function dietFilterById(id) { return dietFind(dietFilters(), id); }
  function dietKindById(id) { return dietFind(dietKinds(), id); }
  function dietMealById(id) { return dietFind(dietMeals(), id); }

  function dietKindLabel(meal) {
    var kind = meal ? dietKindById(meal.kind) : null;
    return kind ? kind.label : "";
  }

  function dietKcalLabel(meal) {
    return meal ? comma(meal.kcal) + "kcal" : "";
  }

  function dietMacroLine(meal) {
    if (!meal) return "";
    return "단백질 " + meal.protein + "g · 탄수 " + meal.carb + "g · 지방 " + meal.fat + "g";
  }

  function dietPriceLabel(meal) {
    return meal ? "약 " + comma(meal.price) + "원" : "";
  }

  /* 100kcal당 단백질(g) — 같은 칼로리에서 단백질이 많은 순서를 매길 때 씁니다. */
  function dietDensity(meal) {
    if (!meal || !meal.kcal) return 0;
    return Math.round((meal.protein / meal.kcal) * 1000) / 10;
  }

  function dietMatchesFilter(meal, filterId) {
    var filter = dietFilterById(filterId) || dietFilterById("all");
    if (!filter || !meal) return false;
    if (typeof filter.maxKcal === "number" && meal.kcal > filter.maxKcal) return false;
    if (typeof filter.minProtein === "number" && meal.protein < filter.minProtein) return false;
    if (typeof filter.maxCarb === "number" && meal.carb > filter.maxCarb) return false;
    return true;
  }

  function dietFilterCount(filterId) {
    return dietMeals().filter(function (m) { return dietMatchesFilter(m, filterId); }).length;
  }

  function dietFilterCounts() {
    var out = {};
    dietFilters().forEach(function (f) { out[f.id] = dietFilterCount(f.id); });
    return out;
  }

  /* 목표 필터에 맞는 한 끼를 골라 정렬한 새 배열
     전체 — 단백질 밀도 → 단백질 → 칼로리
     저칼로리 — 칼로리 → 단백질 / 고단백 — 단백질 → 칼로리 / 저탄수 — 탄수 → 단백질 */
  function dietMealsFor(filterId) {
    var rows = dietMeals().filter(function (m) { return dietMatchesFilter(m, filterId); });
    var id = (dietFilterById(filterId) || dietFilterById("all") || {}).id || "all";
    rows.sort(function (a, b) {
      if (id === "low") {
        if (a.kcal !== b.kcal) return a.kcal - b.kcal;
        return b.protein - a.protein;
      }
      if (id === "protein") {
        if (a.protein !== b.protein) return b.protein - a.protein;
        return a.kcal - b.kcal;
      }
      if (id === "lowcarb") {
        if (a.carb !== b.carb) return a.carb - b.carb;
        return b.protein - a.protein;
      }
      var da = dietDensity(a), db = dietDensity(b);
      if (da !== db) return db - da;
      if (a.protein !== b.protein) return b.protein - a.protein;
      return a.kcal - b.kcal;
    });
    return rows;
  }

  function dietFilterNote(filterId) {
    var filter = dietFilterById(filterId) || dietFilterById("all");
    return filter && filter.note ? filter.note : "";
  }

  function dietPick(filterId, rng) {
    var pool = dietMealsFor(filterId);
    if (!pool.length) return null;
    var rand = typeof rng === "function" ? rng : Math.random;
    var i = Math.floor(rand() * pool.length);
    if (i < 0) i = 0;
    if (i >= pool.length) i = pool.length - 1;
    return pool[i];
  }

  function dietBmiLabel(bmi) {
    if (!bmi) return "";
    if (bmi < 18.5) return "저체중";
    if (bmi < 23) return "정상";
    if (bmi < 25) return "과체중";
    return "비만";
  }

  var DIET_LIMITS = { age: [14, 90], height: [130, 220], weight: [30, 250] };
  var DIET_MIN_KCAL = { male: 1500, female: 1200 };

  function dietNumber(value) {
    var n = typeof value === "number" ? value : parseFloat(String(value == null ? "" : value).replace(/[^0-9.]/g, ""));
    return isFinite(n) ? n : NaN;
  }

  /* 하루 목표 칼로리·단백질 계산
     input: { sex:"female"|"male", age, height(cm), weight(kg), activity, goal }
     반환: { ok:true, bmr, tdee, targetKcal, proteinG, perMealKcal, perMealProtein, bmi, bmiLabel, ... }
         또는 { ok:false, error:"안내 문구" } */
  function dietCalc(input) {
    var src = input || {};
    var sex = src.sex === "male" ? "male" : "female";
    var age = dietNumber(src.age);
    var height = dietNumber(src.height);
    var weight = dietNumber(src.weight);
    var activity = dietActivityById(src.activity) || dietActivityById("light") || dietActivities()[0];
    var goal = dietGoalById(src.goal) || dietGoalById("keep") || dietGoals()[0];
    if (!activity || !goal) return { ok: false, error: "계산 기준 데이터를 불러오지 못했습니다." };

    var checks = [
      { key: "age", value: age, label: "나이", unit: "세" },
      { key: "height", value: height, label: "키", unit: "cm" },
      { key: "weight", value: weight, label: "몸무게", unit: "kg" }
    ];
    for (var i = 0; i < checks.length; i++) {
      var c = checks[i];
      var range = DIET_LIMITS[c.key];
      if (!isFinite(c.value)) return { ok: false, error: c.label + "를 숫자로 입력해 주세요." };
      if (c.value < range[0] || c.value > range[1]) {
        return { ok: false, error: c.label + "는 " + range[0] + "~" + range[1] + c.unit + " 사이로 입력해 주세요." };
      }
    }

    /* Mifflin-St Jeor */
    var bmr = 10 * weight + 6.25 * height - 5 * age + (sex === "male" ? 5 : -161);
    bmr = Math.round(bmr);
    var tdee = Math.round(bmr * activity.factor);
    var rawTarget = tdee * goal.kcalFactor;
    var floorKcal = DIET_MIN_KCAL[sex];
    var targetKcal = Math.round(Math.max(rawTarget, floorKcal));
    var floored = Math.round(rawTarget) < floorKcal;
    var proteinG = Math.round(weight * goal.proteinPerKg);
    var perMealKcal = Math.round(targetKcal / 3);
    var perMealProtein = Math.round(proteinG / 3);
    var bmi = Math.round((weight / Math.pow(height / 100, 2)) * 10) / 10;

    var note = goal.note;
    if (floored) note += " 하루 " + comma(floorKcal) + "kcal보다 적게 먹는 건 권하지 않아 목표를 " + comma(floorKcal) + "kcal로 맞췄습니다.";

    return {
      ok: true,
      sex: sex,
      age: age,
      height: height,
      weight: weight,
      activity: activity.id,
      activityLabel: activity.label,
      goal: goal.id,
      goalLabel: goal.label,
      bmr: bmr,
      tdee: tdee,
      targetKcal: targetKcal,
      proteinG: proteinG,
      perMealKcal: perMealKcal,
      perMealProtein: perMealProtein,
      bmi: bmi,
      bmiLabel: dietBmiLabel(bmi),
      floored: floored,
      floorKcal: floorKcal,
      proteinPerKg: goal.proteinPerKg,
      note: note
    };
  }

  /* 계산 한 줄: 하루 1,743kcal · 단백질 96g · 한 끼 581kcal·32g */
  function dietCalcLine(calc) {
    if (!calc || !calc.ok) return "";
    return "하루 " + comma(calc.targetKcal) + "kcal · 단백질 " + calc.proteinG + "g · 한 끼 " +
      comma(calc.perMealKcal) + "kcal·" + calc.perMealProtein + "g";
  }

  /* 단톡방·메모장에 붙여넣을 식단 기록 */
  function dietShareText(meal, calc, url, dateLabel) {
    var lines = [];
    lines.push("[오늘수저 식단]" + (dateLabel ? " " + dateLabel : ""));
    if (calc && calc.ok) {
      lines.push("목표: " + calc.goalLabel + " · 하루 " + comma(calc.targetKcal) + "kcal · 단백질 " + calc.proteinG + "g");
      lines.push("한 끼 기준: " + comma(calc.perMealKcal) + "kcal · 단백질 " + calc.perMealProtein + "g");
    }
    if (meal) {
      lines.push("");
      lines.push("오늘의 한 끼: " + meal.name + " (" + dietKindLabel(meal) + ")");
      lines.push(dietKcalLabel(meal) + " · " + dietMacroLine(meal) + " · " + dietPriceLabel(meal));
      if (meal.tip) lines.push("포만감 팁: " + meal.tip);
    }
    lines.push(url || "https://today-food-pick.github.io/");
    return lines.join("\n");
  }

  /* ---------- 쿼리 파라미터 ---------- */
  function parseQuery(search) {
    var out = {};
    var raw = String(search || "").replace(/^\?/, "");
    if (!raw) return out;
    raw.split("&").forEach(function (pair) {
      if (!pair) return;
      var i = pair.indexOf("=");
      var key = i === -1 ? pair : pair.slice(0, i);
      var value = i === -1 ? "" : pair.slice(i + 1);
      try { value = decodeURIComponent(value.replace(/\+/g, " ")); } catch (e) { /* 그대로 */ }
      out[key] = value;
    });
    return out;
  }

  /* ---------- 상황별 추천 (야식·해장·비 오는 날·한파·혼밥) ----------
     SITUATION_DATA의 상황별 메뉴 id를 MENU_DATA(273종)에서 찾아 씁니다.
     상황 7종 × 예산대 4구간으로 후보를 거르고, 추천 이유·칼로리·예산대를
     함께 돌려줍니다. */
  var SIT_BUDGETS = [
    { value: "all", label: "전체" },
    { value: "under10", label: "1만 원 이하" },
    { value: "10to20", label: "1~2만 원" },
    { value: "over20", label: "2만 원 이상" }
  ];
  var SIT_TAG_REASONS = {
    "가벼움": "가볍게 한 그릇 먹기 좋아요.",
    "다이어트/가벼운": "칼로리가 낮은 편이라 가볍게 먹기 좋아요.",
    "담백함": "담백한 맛이라 속이 편해요.",
    "국물": "뜨끈한 국물 한 숟갈이 속을 데워요.",
    "매운맛": "얼큰한 매운맛이 기분까지 풀어 줘요.",
    "매운 거": "매운맛이 당기는 날에 잘 맞아요.",
    "해장": "해장으로 찾는 사람이 많은 메뉴예요.",
    "든든한": "양이 넉넉해서 한 끼로 충분해요.",
    "가성비": "가격 대비 양이 괜찮아요.",
    "면": "면발이 당기는 날에 잘 어울려요.",
    "밥": "밥이 들어가 한 끼로 든든해요.",
    "튀김": "바삭하게 튀겨 낸 게 포인트예요.",
    "혼밥": "혼자 먹기 편한 구성이에요.",
    "술안주": "한 잔 곁들이는 날에도 잘 어울려요.",
    "비 오는 날": "비 오는 날 생각나는 메뉴예요.",
    "야식": "늦은 밤 야식으로 많이 찾아요.",
    "회식": "여럿이 둘러앉기 좋은 메뉴예요."
  };

  function situationData() {
    return global.SITUATION_DATA || { groups: [], situations: [] };
  }

  function situationList() {
    return situationData().situations || [];
  }

  function situationById(id) {
    var list = situationList();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  /* 화면용 묶음: [{ id, label, situations: [상황 객체...] }] */
  function situationGroups() {
    var list = situationList();
    var byId = {};
    list.forEach(function (s) { byId[s.id] = s; });
    return (situationData().groups || []).map(function (g) {
      return {
        id: g.id,
        label: g.label,
        situations: (g.situations || []).map(function (id) { return byId[id]; }).filter(Boolean)
      };
    });
  }

  /* 가격 중간값 기준 예산대: 1만 원 이하 / 1~2만 원 / 2만 원 이상 */
  function situationBudgetKey(item) {
    if (!item || !item.price || item.price.length < 2) return "";
    var mid = (item.price[0] + item.price[1]) / 2;
    if (mid <= 10000) return "under10";
    if (mid <= 20000) return "10to20";
    return "over20";
  }

  function situationBudgetLabel(item) {
    var key = situationBudgetKey(item);
    for (var i = 0; i < SIT_BUDGETS.length; i++) {
      if (SIT_BUDGETS[i].value === key) return SIT_BUDGETS[i].label;
    }
    return "";
  }

  function situationItems(sit) {
    var out = [], seen = {};
    ((sit && sit.ids) || []).forEach(function (id) {
      if (seen[id]) return;
      var found = findItemAnywhere(id);
      if (found && found.item) {
        seen[id] = 1;
        out.push(found.item);
      }
    });
    return out;
  }

  function situationPool(sitId, budget, opts) {
    var sit = situationById(sitId);
    if (!sit) return [];
    var items = situationItems(sit);
    opts = opts || {};
    var ex = opts.excludeIds || [];
    return items.filter(function (it) {
      if (ex.indexOf(it.id) > -1) return false;
      if (!passesDietItem(it, opts.diet)) return false;
      return !budget || budget === "all" || situationBudgetKey(it) === budget;
    });
  }

  /* 추천 이유: 상황 설명(lead) + 메뉴 태그 중 우선순위가 가장 높은 문장 */
  function situationReason(item, sitId) {
    var sit = situationById(sitId);
    if (!sit || !item) return "";
    var tags = item.tags || [];
    var priority = sit.reasonTags || [];
    var tail = "";
    for (var i = 0; i < priority.length && !tail; i++) {
      if (tags.indexOf(priority[i]) > -1 && SIT_TAG_REASONS[priority[i]]) {
        tail = SIT_TAG_REASONS[priority[i]];
      }
    }
    if (!tail) {
      for (var j = 0; j < tags.length && !tail; j++) {
        if (SIT_TAG_REASONS[tags[j]]) tail = SIT_TAG_REASONS[tags[j]];
      }
    }
    if (!tail) tail = sit.fallback || "";
    return [sit.lead || "", tail].filter(Boolean).join(" ");
  }

  /* 1-tap 룰렛/다시 추천: 직전 메뉴(prevId)를 피해 후보 중 하나를 뽑습니다. */
  function situationPick(sitId, budget, prevId, rng, opts) {
    var pool = situationPool(sitId, budget, opts);
    if (!pool.length) return null;
    var fresh = prevId ? pool.filter(function (it) { return it.id !== prevId; }) : pool;
    var list = fresh.length ? fresh : pool;
    return pickRandom(list, rng);
  }

  function situationShareText(item, sitId, url) {
    var sit = situationById(sitId);
    if (!sit || !item) return "";
    var lines = [];
    lines.push("[오늘수저 상황별 추천] " + (sit.emoji ? sit.emoji + " " : "") + sit.label);
    lines.push("→ " + item.name + " (" + item.group + " · " + situationBudgetLabel(item) + " · " + kcalLabel(item) + ")");
    lines.push("왜: " + situationReason(item, sitId));
    if (sit.tip) lines.push("팁: " + sit.tip);
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 1인분 가성비 배달·포장 조합기 ----------
     VALUE_DATA의 조합 32가지(치킨·중식·분식·한식·일식·패스트푸드)를
     최소주문금액과 비교해 '얼마 초과/부족인지' 계산하고, 배달이면 최소금액에
     가까운 순, 포장이면 메인만 담은 가격이 낮은 순으로 정렬합니다. */
  var VALUE_MODES = [
    { value: "delivery", label: "🛵 배달", short: "배달" },
    { value: "pickup", label: "🥡 포장", short: "포장" }
  ];
  var VALUE_DEFAULT_LIMITS = { min: 8000, max: 40000 };

  function valueData() {
    return global.VALUE_DATA || { minOptions: [], modes: [], groups: [], combos: [], minLimits: VALUE_DEFAULT_LIMITS };
  }

  function valueMinOptions() {
    var opts = valueData().minOptions;
    if (opts && opts.length) return opts;
    return [12000, 15000, 18000].map(function (v) { return { value: v, label: comma(v) + "원" }; });
  }

  function valueModes() {
    var m = valueData().modes;
    return m && m.length ? m : VALUE_MODES;
  }

  function valueGroups() {
    var g = valueData().groups;
    return g && g.length ? g : [{ id: "all", label: "전체" }];
  }

  function valueGroupById(id) {
    var list = valueGroups();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function valueGroupLabel(id) {
    var g = valueGroupById(id);
    return g ? g.label : "";
  }

  function valueCombos() {
    return valueData().combos || [];
  }

  function valueComboById(id) {
    var list = valueCombos();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function valueMinLimits() {
    var l = valueData().minLimits;
    return l && l.min && l.max ? l : VALUE_DEFAULT_LIMITS;
  }

  /* 직접 입력한 최소주문금액을 8,000~40,000원으로 맞춰 100원 단위로 반올림 */
  function valueParseMin(value) {
    var lim = valueMinLimits();
    var digits = String(value == null ? "" : value).replace(/[^0-9]/g, "");
    if (!digits) return null;
    var n = parseInt(digits, 10);
    if (!isFinite(n) || n <= 0) return null;
    if (n < lim.min) return lim.min;
    if (n > lim.max) return lim.max;
    return Math.round(n / 100) * 100;
  }

  function valueMinValid(value) {
    var lim = valueMinLimits();
    var digits = String(value == null ? "" : value).replace(/[^0-9]/g, "");
    if (!digits) return false;
    var n = parseInt(digits, 10);
    return isFinite(n) && n >= lim.min && n <= lim.max;
  }

  function valueComboTotals(combo) {
    var min = 0, max = 0, mainMin = 0, mainMax = 0, extraMin = 0, extraMax = 0;
    ((combo && combo.parts) || []).forEach(function (p) {
      var lo = p.price[0], hi = p.price[1];
      min += lo; max += hi;
      if (p.role === "메인") { mainMin += lo; mainMax += hi; }
      else { extraMin += lo; extraMax += hi; }
    });
    return {
      min: min, max: max, mid: Math.round((min + max) / 2),
      mainMin: mainMin, mainMax: mainMax, mainMid: Math.round((mainMin + mainMax) / 2),
      extraMin: extraMin, extraMax: extraMax, extraMid: Math.round((extraMin + extraMax) / 2)
    };
  }

  function valueKcalLabel(combo) {
    if (!combo || !combo.kcal || combo.kcal.length < 2) return "";
    if (combo.kcal[0] === combo.kcal[1]) return "약 " + comma(combo.kcal[0]) + "kcal";
    return "약 " + comma(combo.kcal[0]) + "~" + comma(combo.kcal[1]) + "kcal";
  }

  /* 최소주문금액 대비 판정: 총액 중간값(mid) 기준
     exact(딱 맞음, ±1,000원) / meets(최소금액 충족) / raise(조금 더 담으면) / short(부족) */
  function valueFit(totals, min) {
    var m = min;
    if (totals.max < m) {
      return {
        status: "short", meets: false, over: 0, need: 0, shortBy: m - totals.max,
        label: "최소금액 부족", sub: comma(m - totals.max) + "원 모자람", rank: 3, dist: m - totals.max
      };
    }
    var diff = totals.mid - m;
    if (Math.abs(diff) <= 1000) {
      return {
        status: "exact", meets: true, over: 0, need: 0, shortBy: 0,
        label: "딱 맞음", sub: "예상 " + comma(totals.mid) + "원", rank: 0, dist: Math.abs(diff)
      };
    }
    if (diff > 1000) {
      return {
        status: "meets", meets: true, over: diff, need: 0, shortBy: 0,
        label: "최소금액 충족", sub: "예상 +" + comma(diff) + "원", rank: 1, dist: diff
      };
    }
    return {
      status: "raise", meets: true, over: 0, need: m - totals.mid, shortBy: 0,
      label: "조금 더 담기", sub: "최소금액까지 약 " + comma(m - totals.mid) + "원", rank: 2, dist: m - totals.mid
    };
  }

  function valueAnnotate(combo, min, mode) {
    var totals = valueComboTotals(combo);
    var fit = valueFit(totals, min);
    var m = mode === "pickup" ? "pickup" : "delivery";
    return {
      id: combo.id, group: combo.group, combo: combo, totals: totals, fit: fit,
      min: min, mode: m,
      kcalLabel: valueKcalLabel(combo),
      pickup: {
        mainMid: totals.mainMid,
        savingMin: totals.extraMin,
        savingMax: totals.extraMax,
        savingMid: totals.extraMid,
        label: "메인만 " + comma(totals.mainMin) + "~" + comma(totals.mainMax) + "원",
        sub: totals.extraMid
          ? "사이드·음료 " + comma(totals.extraMin) + "~" + comma(totals.extraMax) + "원 아낌"
          : "메인만 담으면 끝"
      }
    };
  }

  function valueRows(opts) {
    opts = opts || {};
    var mode = opts.mode === "pickup" ? "pickup" : "delivery";
    var min = valueParseMin(opts.min) || 15000;
    var group = (opts.group && opts.group !== "all" && valueGroupById(opts.group)) ? opts.group : "all";
    var rows = valueCombos()
      .filter(function (c) { return group === "all" || c.group === group; })
      .map(function (c) { return valueAnnotate(c, min, mode); });
    if (mode === "pickup") {
      /* 포장은 최소주문금액이 없어 메인만 담으면 됩니다 → 메인 가격이 낮은 순 */
      rows.sort(function (a, b) {
        return (a.totals.mainMid - b.totals.mainMid) || (a.totals.mid - b.totals.mid);
      });
      rows.forEach(function (r) { r.eligible = true; });
      return { min: min, mode: mode, group: group, rows: rows, eligible: rows, best: rows.slice(0, 5) };
    }
    rows.sort(function (a, b) {
      if (a.fit.rank !== b.fit.rank) return a.fit.rank - b.fit.rank;
      return a.fit.dist - b.fit.dist;
    });
    var eligible = rows.filter(function (r) { return r.fit.status !== "short"; });
    return { min: min, mode: mode, group: group, rows: rows, eligible: eligible, best: eligible.slice(0, 5) };
  }

  /* 오늘의 조합 뽑기: 최소금액에 잘 맞는 상위 5개 중 무작위, 직전 조합(prevId)은 피함 */
  function valuePick(opts, prevId, rng) {
    var res = valueRows(opts);
    var pool = res.eligible;
    if (!pool.length) return null;
    var top = pool.slice(0, Math.min(5, pool.length));
    if (prevId && top.length > 1) {
      var fresh = top.filter(function (r) { return r.id !== prevId; });
      if (fresh.length) top = fresh;
    }
    return pickRandom(top, rng);
  }

  function valueSummary(res) {
    var rows = (res && res.rows) || [];
    var eligible = (res && res.eligible) || [];
    var exact = 0, meets = 0, raise = 0;
    rows.forEach(function (r) {
      if (r.fit.status === "exact") exact++;
      else if (r.fit.status === "meets") meets++;
      else if (r.fit.status === "raise") raise++;
    });
    return { total: rows.length, eligible: eligible.length, exact: exact, meets: meets, raise: raise, short: rows.length - eligible.length };
  }

  function valueComboText(row, url) {
    if (!row || !row.combo) return "";
    var c = row.combo, t = row.totals, f = row.fit;
    var pickup = row.mode === "pickup";
    var lines = [];
    lines.push(pickup
      ? "[오늘수저 1인분 가성비] 🥡 포장"
      : "[오늘수저 1인분 가성비] 🛵 배달 최소주문 " + comma(row.min) + "원 기준");
    lines.push("→ " + c.name + " (" + valueGroupLabel(c.group) + ")");
    lines.push("구성: " + (c.parts || []).map(function (p) { return p.name + " " + comma(p.price[0]) + "~" + comma(p.price[1]) + "원"; }).join(" + "));
    lines.push("총 예상: " + comma(t.min) + "~" + comma(t.max) + "원 (평균 " + comma(t.mid) + "원)" + (pickup ? "" : " · " + f.label + " (" + f.sub + ")"));
    if (pickup) lines.push("포장이면: " + row.pickup.label + " (" + row.pickup.sub + ")");
    if (row.kcalLabel) lines.push("칼로리: " + row.kcalLabel + " (1인분 기준)");
    if (c.why) lines.push("추천 이유: " + c.why);
    if (c.leftover) lines.push("다음 날 팁: " + c.leftover);
    if (c.pickup) lines.push("포장 팁: " + c.pickup);
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 집밥 장보기 체크리스트 ----------
     SHOPPING_DATA(메뉴 id → 핵심 재료 id)를 읽어 고른 메뉴들의 재료를
     하나로 합칩니다. 같은 재료가 여러 메뉴에 들어가면 항목은 하나,
     count 로 몇 개 메뉴에 쓰이는지 셉니다. 직접 추가한 재료는 group=custom. */
  function shoppingData() {
    return global.SHOPPING_DATA || { groups: [], ingredients: [], menus: {} };
  }

  function shoppingGroups() {
    return shoppingData().groups || [];
  }

  function shoppingGroupLabel(groupId) {
    var list = shoppingGroups();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === groupId) return list[i].label;
    }
    return groupId === "custom" ? "직접 추가" : "기타";
  }

  function shoppingIngredients() {
    return shoppingData().ingredients || [];
  }

  function shoppingIngredientById(id) {
    var list = shoppingIngredients();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function shoppingIngredientsFor(menuId) {
    var menus = shoppingData().menus || {};
    var ids = menus[menuId] || [];
    var out = [];
    for (var i = 0; i < ids.length; i++) {
      var ing = shoppingIngredientById(ids[i]);
      if (ing) out.push(ing);
    }
    return out;
  }

  function shoppingNormalizeCustom(raw) {
    return String(raw == null ? "" : raw).replace(/\s+/g, " ").trim().slice(0, 24);
  }

  function shoppingCleanCustom(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (raw) {
      var label = shoppingNormalizeCustom(raw);
      if (!label || out.indexOf(label) > -1) return;
      if (out.length < 40) out.push(label);
    });
    return out;
  }

  function shoppingNormalizeMenus(raw) {
    var out = [], seen = {};
    var data = shoppingData();
    (Array.isArray(raw) ? raw : []).forEach(function (m) {
      var id = m && typeof m === "object" ? m.id : m;
      if (!id || seen[id]) return;
      if (!data.menus || !data.menus[id]) return;
      var found = findItemAnywhere(id);
      if (!found) return;
      seen[id] = 1;
      out.push({
        id: id,
        name: found.item.name,
        emoji: found.item.emoji || "",
        category: found.category.id
      });
    });
    return out;
  }

  /* 고른 메뉴 + 직접 추가 재료 → 합쳐진 장보기 목록 (그룹 순서 유지)
     반환 항목: { id, label, group, groupLabel, count, menus:[메뉴이름], custom } */
  function shoppingList(menus, custom) {
    var data = shoppingData();
    var ingMap = {}, i;
    shoppingIngredients().forEach(function (ing) { ingMap[ing.id] = ing; });
    var out = [], byId = {}, byLabel = {}, seenMenu = {};
    (Array.isArray(menus) ? menus : []).forEach(function (m) {
      var id = m && typeof m === "object" ? m.id : m;
      if (!id || seenMenu[id]) return;
      seenMenu[id] = 1;
      var name = m && typeof m === "object" && m.name ? m.name : "";
      if (!name) {
        var found = findItemAnywhere(id);
        name = found ? found.item.name : id;
      }
      var ids = (data.menus && data.menus[id]) || [];
      ids.forEach(function (ingId) {
        var ing = ingMap[ingId];
        if (!ing) return;
        var e = byId[ingId];
        if (!e) {
          e = {
            id: ingId, label: ing.label, group: ing.group,
            groupLabel: shoppingGroupLabel(ing.group), count: 0, menus: [], custom: false
          };
          byId[ingId] = e;
          byLabel[e.label] = e;
          out.push(e);
        }
        e.count++;
        if (name && e.menus.indexOf(name) === -1) e.menus.push(name);
      });
    });
    (Array.isArray(custom) ? custom : []).forEach(function (raw) {
      var label = shoppingNormalizeCustom(raw);
      if (!label || byLabel[label]) return;
      var e = {
        id: "custom:" + label, label: label, group: "custom",
        groupLabel: shoppingGroupLabel("custom"), count: 0, menus: [], custom: true
      };
      byLabel[label] = e;
      out.push(e);
    });
    var order = shoppingGroups().map(function (g) { return g.id; });
    var decorated = out.map(function (e, idx) { return { e: e, idx: idx }; });
    decorated.sort(function (a, b) {
      var ga = order.indexOf(a.e.group), gb = order.indexOf(b.e.group);
      if (ga < 0) ga = 99;
      if (gb < 0) gb = 99;
      return ga - gb || a.idx - b.idx;
    });
    return decorated.map(function (d) { return d.e; });
  }

  function shoppingOwnedCount(entries, ownedIds) {
    var owned = {};
    (Array.isArray(ownedIds) ? ownedIds : []).forEach(function (id) { owned[id] = 1; });
    var n = 0;
    (entries || []).forEach(function (e) { if (owned[e.id]) n++; });
    return n;
  }

  /* 카톡·메모장에 붙여넣을 장보기 문구. 보유 체크한 재료는 ☑ 로 표시합니다. */
  function shoppingText(entries, ownedIds, url) {
    var list = entries || [];
    if (!list.length) return "";
    var owned = {};
    (Array.isArray(ownedIds) ? ownedIds : []).forEach(function (id) { owned[id] = 1; });
    var lines = ["🛒 오늘수저 장보기 체크리스트"];
    var menuNames = [];
    list.forEach(function (e) {
      (e.menus || []).forEach(function (n) { if (menuNames.indexOf(n) === -1) menuNames.push(n); });
    });
    if (menuNames.length) lines.push("담은 메뉴: " + menuNames.join(", "));
    var groupOrder = shoppingGroups().map(function (g) { return g.id; });
    list.forEach(function (e) {
      if (groupOrder.indexOf(e.group) === -1) groupOrder.push(e.group);
    });
    var ownedN = 0;
    groupOrder.forEach(function (gid) {
      var rows = list.filter(function (e) { return e.group === gid; });
      if (!rows.length) return;
      lines.push("");
      lines.push("[" + shoppingGroupLabel(gid) + "]");
      rows.forEach(function (e) {
        var isOwned = !!owned[e.id];
        if (isOwned) ownedN++;
        lines.push((isOwned ? "☑ " : "☐ ") + e.label + (e.count > 1 ? " (" + e.count + "개 메뉴)" : ""));
      });
    });
    lines.push("");
    lines.push("총 " + list.length + "가지" + (ownedN ? " · 보유 " + ownedN + "가지" : ""));
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* 쿠팡 일반 검색 URL (지어낸 단축링크 금지 — coupangSearchUrl 과 같은 규칙) */
  function shoppingCoupangUrl(query) {
    var q = typeof query === "string" ? query : (query && (query.label || query.name)) || "";
    q = q.replace(/·/g, " ").replace(/\s+/g, " ").trim();
    return "https://www.coupang.com/np/search?q=" + encodeURIComponent(q);
  }

  /* ---------- 월 식비 절약 시뮬레이터 ----------
     배달·외식 N회를 집밥으로 바꿀 때의 차액(1회 비용 − 집밥 1끼 재료비)과
     커피·간식 줄인 횟수 × 1회 비용을 합쳐 1주·1개월·1년 절약액을 계산합니다.
     1개월 = 52주 ÷ 12 (약 4.35주), 1년 = 52주. */
  var SAVINGS_LIMITS = {
    deliveryFreq: { min: 0, max: 21 },
    deliveryCost: { min: 3000, max: 60000 },
    deliverySwap: { min: 0, max: 21 },
    coffeeFreq: { min: 0, max: 21 },
    coffeeCost: { min: 1000, max: 20000 },
    coffeeCut: { min: 0, max: 21 },
    homeMealCost: { min: 1000, max: 15000 }
  };
  var SAVINGS_FIELDS = ["deliveryFreq", "deliveryCost", "deliverySwap", "coffeeFreq", "coffeeCost", "coffeeCut", "homeMealCost"];
  var SAVINGS_DEFAULTS = {
    deliveryFreq: 4, deliveryCost: 15000, deliverySwap: 3,
    coffeeFreq: 5, coffeeCost: 4500, coffeeCut: 3, homeMealCost: 4000
  };
  var SAVINGS_WEEKS_PER_MONTH = 52 / 12;
  var SAVINGS_WEEKS_PER_YEAR = 52;
  var SAVINGS_ITEMS = [
    { id: "chicken", emoji: "🍗", label: "치킨 한 마리", price: 23000 },
    { id: "movie", emoji: "🎬", label: "영화 관람 2인", price: 30000 },
    { id: "earbuds", emoji: "🎧", label: "무선 이어폰", price: 120000 },
    { id: "flight", emoji: "✈️", label: "제주도 왕복 항공권", price: 180000 },
    { id: "console", emoji: "🎮", label: "게임 콘솔", price: 450000 },
    { id: "phone", emoji: "📱", label: "최신 스마트폰", price: 1200000 },
    { id: "laptop", emoji: "💻", label: "노트북", price: 1500000 },
    { id: "trip", emoji: "🏝️", label: "해외여행 4박 5일", price: 2500000 }
  ];

  function savingsNormalize(opts) {
    var o = opts || {};
    var out = {};
    SAVINGS_FIELDS.forEach(function (k) {
      var lim = SAVINGS_LIMITS[k];
      var v = o[k];
      var n = parseInt(String(v == null ? "" : v).replace(/[^0-9]/g, ""), 10);
      if (isNaN(n)) n = SAVINGS_DEFAULTS[k];
      if (n < lim.min) n = lim.min;
      if (n > lim.max) n = lim.max;
      out[k] = n;
    });
    if (out.deliverySwap > out.deliveryFreq) out.deliverySwap = out.deliveryFreq;
    if (out.coffeeCut > out.coffeeFreq) out.coffeeCut = out.coffeeFreq;
    return out;
  }

  /* 한 칸을 바꿀 때: 기존 값(base)을 기준으로 범위를 지키고
     바꿀 횟수(swap·cut)가 주 횟수(freq)를 넘지 않게 맞춥니다. */
  function savingsClampField(field, raw, base) {
    if (!SAVINGS_LIMITS[field]) return savingsNormalize(base);
    var cur = savingsNormalize(base);
    var lim = SAVINGS_LIMITS[field];
    var n = parseInt(String(raw == null ? "" : raw).replace(/[^0-9]/g, ""), 10);
    if (isNaN(n)) n = lim.min;
    if (n < lim.min) n = lim.min;
    if (n > lim.max) n = lim.max;
    cur[field] = n;
    if (field === "deliveryFreq" && cur.deliverySwap > n) cur.deliverySwap = n;
    if (field === "coffeeFreq" && cur.coffeeCut > n) cur.coffeeCut = n;
    if (field === "deliverySwap" && cur.deliverySwap > cur.deliveryFreq) cur.deliverySwap = cur.deliveryFreq;
    if (field === "coffeeCut" && cur.coffeeCut > cur.coffeeFreq) cur.coffeeCut = cur.coffeeFreq;
    return cur;
  }

  function savingsCalc(opts) {
    var o = savingsNormalize(opts);
    var deliveryPerSwap = Math.max(0, o.deliveryCost - o.homeMealCost);
    var deliveryWeekly = o.deliverySwap * deliveryPerSwap;
    var coffeeWeekly = o.coffeeCut * o.coffeeCost;
    var weeklySaved = deliveryWeekly + coffeeWeekly;
    var deliveryMonthly = Math.round(deliveryWeekly * SAVINGS_WEEKS_PER_MONTH);
    var coffeeMonthly = Math.round(coffeeWeekly * SAVINGS_WEEKS_PER_MONTH);
    var monthlySaved = deliveryMonthly + coffeeMonthly;
    var yearlySaved = weeklySaved * SAVINGS_WEEKS_PER_YEAR;
    var currentWeekly = o.deliveryFreq * o.deliveryCost + o.coffeeFreq * o.coffeeCost;
    var currentMonthly = Math.round(currentWeekly * SAVINGS_WEEKS_PER_MONTH);
    var afterMonthly = Math.max(0, currentMonthly - monthlySaved);
    var savedRatio = currentMonthly > 0 ? Math.min(1, monthlySaved / currentMonthly) : 0;
    return {
      input: o,
      deliveryPerSwap: deliveryPerSwap,
      deliveryWeekly: deliveryWeekly,
      coffeeWeekly: coffeeWeekly,
      weeklySaved: weeklySaved,
      deliveryMonthly: deliveryMonthly,
      coffeeMonthly: coffeeMonthly,
      monthlySaved: monthlySaved,
      yearlySaved: yearlySaved,
      currentWeekly: currentWeekly,
      currentMonthly: currentMonthly,
      afterMonthly: afterMonthly,
      savedRatio: savedRatio
    };
  }

  /* 연 절약액으로 살 수 있는 것 (가격 높은 순, count = 살 수 있는 개수·횟수) */
  function savingsAffordable(amount) {
    var money = Math.max(0, amount || 0);
    var out = [];
    SAVINGS_ITEMS.forEach(function (it, idx) {
      var count = Math.floor(money / it.price);
      if (count >= 1) out.push({ id: it.id, emoji: it.emoji, label: it.label, price: it.price, count: count, _i: idx });
    });
    out.sort(function (a, b) { return b.price - a.price || a._i - b._i; });
    return out.map(function (it) { delete it._i; return it; });
  }

  /* 아직 못 사는 것 중 가장 가까운 다음 목표 (금액이 모두 넘으면 null) */
  function savingsNextItem(amount) {
    var money = Math.max(0, amount || 0);
    var best = null;
    SAVINGS_ITEMS.forEach(function (it) {
      if (it.price > money && (!best || it.price < best.price)) best = it;
    });
    if (!best) return null;
    return {
      id: best.id, emoji: best.emoji, label: best.label, price: best.price,
      remain: best.price - money,
      progress: Math.min(1, money / best.price)
    };
  }

  /* ---------- 내 식사 달력 & 단골 메뉴 통계 (meals 모드) ----------
     ‘오늘 먹음’·직접 기록을 [{ id, category, name, emoji, date, at }] 로 모읍니다.
     date 는 브라우저 현지 기준 "YYYY-MM-DD", at 은 ISO 시각입니다.
     같은 날 같은 메뉴(category + id + date)는 한 번만 기록합니다. */
  var MEAL_KINDS = [
    { id: "korean", label: "한식", emoji: "🍚" },
    { id: "chinese", label: "중식", emoji: "🥟" },
    { id: "japanese", label: "일식", emoji: "🍣" },
    { id: "western", label: "양식", emoji: "🍝" },
    { id: "snack", label: "분식·야식", emoji: "🍢" },
    { id: "drink", label: "음료·카페", emoji: "☕" }
  ];
  var MEAL_LIMIT = 500;
  /* 저녁·야식 그룹 중 분식·야식으로 묶지 않는 메뉴의 음식 분류 */
  var MEAL_DINNER_OVERRIDES = {
    "juk": "korean",
    "udon-dinner": "japanese",
    "ramen-dinner": "japanese",
    "maraxiangguo": "chinese",
    "salad": "western", "poke": "western", "sandwich-dinner": "western",
    "tofu-salad": "western", "chicken-breast-salad": "western",
    "pho-dinner": "western", "taco": "western", "pasta-dinner": "western",
    "curry-dinner": "western", "padthai-dinner": "western", "burrito": "western"
  };

  /* 메뉴를 한식/중식/일식/양식/분식·야식/음료·카페 6가지 중 하나로 분류.
     아시안·이국적 메뉴는 양식에 포함합니다. */
  function mealKindOf(categoryId, item) {
    if (!item) return "snack";
    var group = item.group || "";
    if (categoryId === "drinks") return "drink";
    if (categoryId === "late") return group === "국물·탕" ? "korean" : "snack";
    if (categoryId === "lunch") {
      if (group === "한식") return "korean";
      if (group === "중식") return "chinese";
      if (group === "일식") return "japanese";
      if (group === "분식") return "snack";
      return "western";
    }
    if (group === "고기·구이" || group === "찌개·전골") return "korean";
    if (group === "회·초밥") return "japanese";
    if (MEAL_DINNER_OVERRIDES[item.id]) return MEAL_DINNER_OVERRIDES[item.id];
    if (group === "배달·야식" || group === "혼술·안주" || group === "분식·야식" || group === "간편 야식") return "snack";
    return "western";
  }

  function mealDateKey(value) {
    if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    var d = toDate(value) || new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  function mealKey(entry) {
    if (!entry) return "";
    return (entry.date || "") + "|" + (entry.category || "") + "|" + (entry.id || "");
  }

  /* 저장값 정리 — 지금 메뉴 데이터에 없는 메뉴·잘못된 날짜·중복은 버립니다. */
  function mealNormalize(list) {
    var out = [], seen = {};
    (Array.isArray(list) ? list : []).forEach(function (e) {
      if (!e || !e.id || !e.category) return;
      var item = itemById(e.category, e.id);
      if (!item) return;
      var at = toDate(e.at);
      var date = (typeof e.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(e.date)) ? e.date : (at ? mealDateKey(at) : "");
      if (!date) return;
      var entry = {
        id: e.id, category: e.category, name: item.name, emoji: item.emoji || "🍽️",
        date: date, at: at ? at.toISOString() : (e.at || date + "T00:00:00.000Z")
      };
      var key = mealKey(entry);
      if (seen[key]) return;
      seen[key] = 1;
      out.push(entry);
    });
    out.sort(function (a, b) { return a.at < b.at ? 1 : (a.at > b.at ? -1 : 0); });
    return out.slice(0, MEAL_LIMIT);
  }

  /* 같은 날 같은 메뉴가 이미 있으면 새 기록으로 바꿉니다. */
  function mealAdd(list, item, categoryId, nowIso) {
    if (!item || !item.id || !itemById(categoryId, item.id)) return (list || []).slice();
    var at = toDate(nowIso) || new Date();
    var entry = {
      id: item.id, category: categoryId, name: item.name, emoji: item.emoji || "🍽️",
      date: mealDateKey(at), at: at.toISOString()
    };
    var rest = (list || []).filter(function (e) { return mealKey(e) !== mealKey(entry); });
    return [entry].concat(rest).sort(function (a, b) { return a.at < b.at ? 1 : (a.at > b.at ? -1 : 0); }).slice(0, MEAL_LIMIT);
  }

  function mealRemove(list, key) {
    return (list || []).filter(function (e) { return mealKey(e) !== key; });
  }

  function mealEntriesOnDate(list, dateKey) {
    return (list || []).filter(function (e) { return e && e.date === dateKey; })
      .sort(function (a, b) { return a.at < b.at ? -1 : (a.at > b.at ? 1 : 0); });
  }

  /* month 는 1~12. 일요일 시작 7칸 그리드(앞뒤 빈칸은 null). */
  function mealMonthGrid(list, year, month) {
    var y = parseInt(year, 10), m = parseInt(month, 10);
    if (isNaN(y) || isNaN(m)) return [];
    var first = new Date(y, m - 1, 1);
    var daysInMonth = new Date(y, m, 0).getDate();
    var lead = first.getDay();
    var byDate = {};
    (list || []).forEach(function (e) {
      if (!e || !e.date) return;
      if (e.date.slice(0, 7) !== y + "-" + pad2(m)) return;
      (byDate[e.date] = byDate[e.date] || []).push(e);
    });
    Object.keys(byDate).forEach(function (date) {
      byDate[date].sort(function (a, b) { return a.at < b.at ? -1 : (a.at > b.at ? 1 : 0); });
    });
    var cells = [];
    var i;
    for (i = 0; i < lead; i++) cells.push(null);
    for (i = 1; i <= daysInMonth; i++) {
      var key = y + "-" + pad2(m) + "-" + pad2(i);
      cells.push({ date: key, day: i, entries: byDate[key] || [] });
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }

  /* 최근 days 일(오늘 포함) 가장 많이 먹은 메뉴 TOP limit */
  function mealTop(list, now, days, limit) {
    var base = toDate(now) || new Date();
    var endKey = mealDateKey(base);
    var span = Math.max(1, parseInt(days, 10) || 30);
    var startKey = mealDateKey(new Date(base.getFullYear(), base.getMonth(), base.getDate() - (span - 1)));
    var bucket = {}, order = [];
    (list || []).forEach(function (e) {
      if (!e || !e.date || !e.id) return;
      if (e.date < startKey || e.date > endKey) return;
      var key = e.category + "|" + e.id;
      if (!bucket[key]) {
        bucket[key] = { category: e.category, id: e.id, name: e.name, emoji: e.emoji || "🍽️", count: 0, last: e.date };
        order.push(key);
      }
      bucket[key].count += 1;
      if (e.date > bucket[key].last) bucket[key].last = e.date;
    });
    var rows = order.map(function (key) { return bucket[key]; });
    rows.sort(function (a, b) {
      if (b.count !== a.count) return b.count - a.count;
      if (a.last !== b.last) return a.last < b.last ? 1 : -1;
      return a.name < b.name ? -1 : (a.name > b.name ? 1 : 0);
    });
    return rows.slice(0, limit || 5);
  }

  /* 음식 종류별 개수와 비율(%). MEAL_KINDS 순서 그대로 6개를 돌려줍니다. */
  function mealKindCounts(list) {
    var counts = {};
    MEAL_KINDS.forEach(function (k) { counts[k.id] = 0; });
    var total = 0;
    (list || []).forEach(function (e) {
      if (!e) return;
      var item = itemById(e.category, e.id);
      if (!item) return;
      var kind = mealKindOf(e.category, item);
      if (counts[kind] == null) return;
      counts[kind] += 1;
      total += 1;
    });
    return MEAL_KINDS.map(function (k) {
      var c = counts[k.id] || 0;
      return { id: k.id, label: k.label, emoji: k.emoji, count: c, pct: total ? Math.round((c / total) * 100) : 0 };
    });
  }

  /* 최근 30일 기록 수·기록한 날·1끼 평균 칼로리/식비 + 이번 달 예상 식비 */
  function mealStats(list, now) {
    var base = toDate(now) || new Date();
    var endKey = mealDateKey(base);
    var start30 = mealDateKey(new Date(base.getFullYear(), base.getMonth(), base.getDate() - 29));
    var monthPrefix = endKey.slice(0, 7);
    var total30 = 0, daysMap = {}, kcalSum = 0, kcalN = 0, costSum = 0, costN = 0;
    var monthCount = 0, monthCost = 0;
    (list || []).forEach(function (e) {
      if (!e) return;
      var item = itemById(e.category, e.id);
      if (!item) return;
      var kmid = (item.kcal && item.kcal.length >= 2) ? (item.kcal[0] + item.kcal[1]) / 2 : null;
      var pmid = (item.price && item.price.length >= 2) ? (item.price[0] + item.price[1]) / 2 : null;
      if (e.date >= start30 && e.date <= endKey) {
        total30 += 1;
        daysMap[e.date] = 1;
        if (kmid != null) { kcalSum += kmid; kcalN += 1; }
        if (pmid != null) { costSum += pmid; costN += 1; }
      }
      if (e.date.slice(0, 7) === monthPrefix) {
        monthCount += 1;
        if (pmid != null) monthCost += pmid;
      }
    });
    return {
      total30: total30,
      days30: Object.keys(daysMap).length,
      avgKcal: kcalN ? Math.round(kcalSum / kcalN) : 0,
      avgCost: costN ? Math.round(costSum / costN) : 0,
      monthCount: monthCount,
      monthCost: Math.round(monthCost),
      totalAll: (list || []).length
    };
  }

  /* ---------- 주종별 회식·안주 궁합 추천 (anju 모드) ----------
     ANJU_DATA(별도 파일)의 주종·인원·분위기와 안주 후보를 읽어
     대표 안주 + 서브 안주 + 해장/마무리(+ 논알콜은 함께 마실 것) 조합을 만듭니다.
     금액은 주류·음료 값을 뺀 안주·마무리 예상 금액입니다. */
  function anjuData() {
    return global.ANJU_DATA || { alcohols: [], people: [], moods: [], dishes: {}, combos: {} };
  }
  function anjuAlcohols() { return anjuData().alcohols || []; }
  function anjuPeople() { return anjuData().people || []; }
  function anjuMoods() { return anjuData().moods || []; }
  function anjuBy(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function anjuAlcohol(id) { return anjuBy(anjuAlcohols(), id); }
  function anjuPeopleById(id) { return anjuBy(anjuPeople(), id); }
  function anjuMood(id) { return anjuBy(anjuMoods(), id); }
  function anjuCombo(alcoholId) {
    var combos = anjuData().combos || {};
    return combos[alcoholId] || null;
  }

  /* 안주 key → 기존 메뉴(이름·이모지·가격·칼로리) 또는 직접 정의 안주 */
  function anjuDish(key) {
    var raw = (anjuData().dishes || {})[key];
    if (!raw) return null;
    if (raw.custom) {
      return {
        key: key, custom: true, cat: null, id: null,
        name: raw.name, emoji: raw.emoji || "🍽️", group: raw.group || "안주",
        price: raw.price || [0, 0], kcal: raw.kcal || [0, 0], moods: raw.moods || []
      };
    }
    var item = itemById(raw.cat, raw.id);
    if (!item) return null;
    return {
      key: key, custom: false, cat: raw.cat, id: raw.id,
      name: item.name, emoji: item.emoji || "🍽️", group: item.group || "",
      price: item.price || [0, 0], kcal: item.kcal || [0, 0], moods: raw.moods || []
    };
  }

  function anjuMid(range) {
    if (!range || range.length < 2) return 0;
    return (range[0] + range[1]) / 2;
  }

  /* 주종·역할(대표/서브/마무리/음료)·분위기에 맞는 안주 key 목록.
     분위기에 맞는 후보가 모자라면(대표·서브 2개 미만) 주종 전체 후보로 넓힙니다. */
  function anjuPool(alcoholId, role, moodId) {
    var combo = anjuCombo(alcoholId);
    if (!combo) return [];
    var keys = (combo[role] || []).filter(function (k) { return !!anjuDish(k); });
    var filtered = keys.filter(function (k) {
      return anjuDish(k).moods.indexOf(moodId) > -1;
    });
    var need = (role === "mains" || role === "subs") ? 2 : 1;
    if (filtered.length >= need) return filtered;
    return keys;
  }

  /* 조합 중 기존 메뉴 데이터가 있어 투표 링크 후보로 쓸 수 있는 것(2~4개) */
  function anjuVotePicks(combo) {
    if (!combo) return [];
    var picks = [];
    [combo.main, combo.sub, combo.finish].forEach(function (d) {
      if (!d || d.custom || !d.cat || !d.id) return;
      if (!itemById(d.cat, d.id)) return;
      if (picks.some(function (p) { return p.category === d.cat && p.id === d.id; })) return;
      picks.push({ category: d.cat, id: d.id });
    });
    return voteCleanPicks(picks);
  }

  /* 한글 받침 유무에 따라 '을/를', '로/으로' 조사를 고릅니다. */
  function withJosa(word, withBatchim, withoutBatchim) {
    var s = String(word == null ? "" : word);
    if (!s) return withoutBatchim;
    var code = s.charCodeAt(s.length - 1);
    var hangul = code >= 0xac00 && code <= 0xd7a3;
    var has = hangul && ((code - 0xac00) % 28) !== 0;
    return has ? withBatchim : withoutBatchim;
  }

  function anjuComboBuild(alcohol, people, mood, mainKey, subKey, finKey, drinkKey) {
    var main = anjuDish(mainKey), sub = anjuDish(subKey), finish = anjuDish(finKey);
    var drink = drinkKey ? anjuDish(drinkKey) : null;
    if (!main || !sub || !finish) return null;
    var mainPlates = people.mainPlates || 1;
    var subPlates = people.subPlates || 1;
    var finishPlates = people.finishPlates || people.mid || 1;
    var mainCost = Math.round(anjuMid(main.price) * mainPlates);
    var subCost = Math.round(anjuMid(sub.price) * subPlates);
    var finishCost = Math.round(anjuMid(finish.price) * finishPlates);
    var total = mainCost + subCost + finishCost;
    var mid = people.mid || 1;
    var key = [alcohol.id, mood.id, people.id, main.key, sub.key, finish.key, drink ? drink.key : ""].join("|");
    var reason = alcohol.lead + " " + mood.reason + " " + main.name + "에 " + sub.name +
      withJosa(sub.name, "을", "를") + " 곁들이고, 마무리는 " + finish.name + withJosa(finish.name, "으로", "로") + " 깔끔하게." +
      (drink ? " 술 대신 " + drink.name + "을 함께 마셔요." : "");
    return {
      alcohol: alcohol, people: people, mood: mood,
      main: main, sub: sub, finish: finish, drink: drink,
      plates: { main: mainPlates, sub: subPlates, finish: finishPlates },
      price: { main: mainCost, sub: subCost, finish: finishCost, total: total, perPerson: Math.round(total / mid) },
      reason: reason, key: key
    };
  }

  function anjuPick(alcoholId, peopleId, moodId, rng, excludeKey) {
    var alcohol = anjuAlcohol(alcoholId) || anjuAlcohols()[0];
    if (!alcohol) return null;
    var people = anjuPeopleById(peopleId) || anjuPeople()[1] || anjuPeople()[0];
    var mood = anjuMood(moodId) || anjuMoods()[0];
    var rand = rng || Math.random;
    var mains = anjuPool(alcohol.id, "mains", mood.id);
    var subs = anjuPool(alcohol.id, "subs", mood.id);
    var finishes = anjuPool(alcohol.id, "finishes", mood.id);
    var drinks = alcohol.id === "nonalcohol" ? anjuPool(alcohol.id, "drinks", mood.id) : [];
    if (!mains.length || !subs.length || !finishes.length) return null;
    function idx(n) {
      var r = rand();
      if (!(r >= 0) || r >= 1) r = 0;
      if (r >= 1) r = 0.999999999;
      return Math.floor(r * n);
    }
    var combo = null, mainKey = "", subKey = "", finKey = "", drinkKey = null;
    for (var attempt = 0; attempt < 40; attempt++) {
      mainKey = mains[idx(mains.length)];
      var subPool = subs.filter(function (k) { return k !== mainKey; });
      if (!subPool.length) subPool = subs;
      subKey = subPool[idx(subPool.length)];
      finKey = finishes[idx(finishes.length)];
      drinkKey = drinks.length ? drinks[idx(drinks.length)] : null;
      combo = anjuComboBuild(alcohol, people, mood, mainKey, subKey, finKey, drinkKey);
      if (!combo) continue;
      if (excludeKey && combo.key === excludeKey) continue;
      if (anjuVotePicks(combo).length < VOTE_MIN) continue;
      break;
    }
    if (!combo) return null;
    /* 직접 정의 안주가 겹쳐 투표 후보가 2개 미만이면 기존 메뉴로 하나를 바꿉니다. */
    if (anjuVotePicks(combo).length < VOTE_MIN) {
      var safeSub = subs.filter(function (k) { return !anjuDish(k).custom; })[0];
      var safeFin = finishes.filter(function (k) { return !anjuDish(k).custom; })[0];
      if (anjuDish(mainKey).custom && safeSub) subKey = safeSub;
      if (anjuDish(finKey).custom && safeFin) finKey = safeFin;
      combo = anjuComboBuild(alcohol, people, mood, mainKey, subKey, finKey, drinkKey) || combo;
    }
    return combo;
  }

  function anjuText(combo, url) {
    if (!combo) return "";
    var p = combo.people;
    function dishLine(label, d, note) {
      return "• " + label + ": " + (d.emoji ? d.emoji + " " : "") + d.name + " (" + note + ")";
    }
    var lines = [
      "🍶 오늘수저 회식·안주 궁합 — " + combo.alcohol.label + " · " + p.label + " · " + combo.mood.label,
      ""
    ];
    lines.push(dishLine("대표 안주", combo.main, "약 " + priceLabel(combo.main) + " · " + combo.plates.main + "접시"));
    lines.push(dishLine("서브 안주", combo.sub, "약 " + priceLabel(combo.sub) + " · " + combo.plates.sub + "접시"));
    lines.push(dishLine("해장·마무리", combo.finish, "약 " + priceLabel(combo.finish) + " · " + combo.plates.finish + "인분"));
    if (combo.drink) lines.push(dishLine("함께 마실 것", combo.drink, priceLabel(combo.drink)));
    lines.push("");
    lines.push("예상 금액(주류·음료 제외): 1인 약 " + comma(combo.price.perPerson) + "원 · " +
      p.mid + "명 기준 총 약 " + comma(combo.price.total) + "원");
    lines.push("이유: " + combo.reason);
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 오늘의 카페·디저트·간식 뽑기 (cafe 모드) ----------
     기존 음료·카페 64종(MENU_DATA drinks)과 CAFE_DATA.snacks 55종을
     상황·카페인·예산으로 걸러 ‘음료 + 디저트·간식’ 조합을 만듭니다.
     음료의 pairing(어울리는 디저트)과 pairGroups(어울리는 음료 묶음),
     맛 태그(달달함·깔끔함·고소함·상큼함)로 궁합 점수를 매겨 한 음료당
     최대 6가지 간식까지 고릅니다. */
  var CAFE_MAX_SNACKS = 6;
  var CAFE_TASTES = ["달달함", "깔끔함", "고소함", "상큼함"];

  function cafeData() { return global.CAFE_DATA || {}; }
  function cafeSituations() { return cafeData().situations || []; }
  function cafeCaffeines() { return cafeData().caffeines || []; }
  function cafeBudgets() { return cafeData().budgets || []; }
  function cafeSnacks() { return cafeData().snacks || []; }

  function cafeBy(list, id) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }
  function cafeSituation(id) { return cafeBy(cafeSituations(), id); }
  function cafeCaffeine(id) { return cafeBy(cafeCaffeines(), id); }
  function cafeBudget(id) { return cafeBy(cafeBudgets(), id); }
  function cafeSnackById(id) { return cafeBy(cafeSnacks(), id); }
  function cafeDrinks() { return itemsOf("drinks"); }

  function cafeDrinkIsCaffeine(drink) {
    return !!drink && (drink.ex || []).indexOf("caffeine") > -1;
  }

  function cafeDrinkMatches(drink, sitId) {
    if (!drink) return false;
    var tags = drink.tags || [];
    if (sitId === "sugar") return tags.indexOf("달달함") > -1 || tags.indexOf("달달한") > -1;
    if (sitId === "study") return cafeDrinkIsCaffeine(drink) || tags.indexOf("든든한") > -1;
    if (sitId === "brunch") return true;
    if (sitId === "cold") return drink.temp === "ice" || drink.temp === "both";
    if (sitId === "warm") return drink.temp === "hot" || drink.temp === "both";
    return true;
  }

  function cafeSnackMatches(snack, sitId) {
    if (!snack) return false;
    if (sitId === "cold" || sitId === "warm") return true;
    return (snack.situations || []).indexOf(sitId) > -1;
  }

  function cafeCaffeineMatches(drink, cafId) {
    if (cafId === "caffeine") return cafeDrinkIsCaffeine(drink);
    if (cafId === "decaf") return !cafeDrinkIsCaffeine(drink);
    return true;
  }

  function cafePairScore(drink, snack) {
    if (!drink || !snack) return 0;
    var s = 0;
    if (snack.name === drink.pairing) s += 10;
    if ((snack.pairGroups || []).indexOf(drink.group) > -1) s += 2;
    var sTags = snack.tags || [], dTags = drink.tags || [];
    CAFE_TASTES.forEach(function (t) {
      if (sTags.indexOf(t) > -1 && dTags.indexOf(t) > -1) s += 1;
    });
    return s;
  }

  function cafeMid(range) {
    if (!range || range.length < 2) return 0;
    return (range[0] + range[1]) / 2;
  }

  function cafeSnackPool(drink, sitId, budgetId) {
    var bud = cafeBudget(budgetId) || null;
    var max = bud && bud.max != null ? bud.max : null;
    var out = [];
    cafeSnacks().forEach(function (sn, idx) {
      if (!cafeSnackMatches(sn, sitId)) return;
      var score = cafePairScore(drink, sn);
      if (score < 2) return; /* pairing 이름 일치(10점) 또는 pairGroups 일치(2점) 이상만 */
      if (max != null && cafeMid(drink.price) + cafeMid(sn.price) > max) return;
      out.push({ snack: sn, score: score, idx: idx });
    });
    out.sort(function (a, b) { return b.score - a.score || a.idx - b.idx; });
    return out.slice(0, CAFE_MAX_SNACKS).map(function (x) { return x.snack; });
  }

  function cafeComboBuild(drink, snack, sitId, cafId, budId) {
    if (!drink || !snack) return null;
    var dp = drink.price || [0, 0], sp = snack.price || [0, 0];
    var dk = drink.kcal || [0, 0], sk = snack.kcal || [0, 0];
    var flag = dietFlagFor("menu", drink.id);
    var baseSugar = flag && flag.sugarG != null ? flag.sugarG : 0;
    var min = dp[0] + sp[0], max = dp[1] + sp[1];
    return {
      key: drink.id + "|" + snack.id,
      drink: drink, snack: snack,
      primary: snack.name === drink.pairing,
      situationId: sitId || "", caffeineId: cafId || "", budgetId: budId || "",
      price: { min: min, max: max, mid: Math.round((min + max) / 2) },
      kcal: { min: dk[0] + sk[0], max: dk[1] + sk[1], mid: Math.round((dk[0] + dk[1] + sk[0] + sk[1]) / 2) },
      sugarG: baseSugar + (snack.sugarG || 0),
      caffeineMg: flag && flag.caffeineMg != null ? flag.caffeineMg : 0
    };
  }

  /* 조건(상황·카페인·예산)에 맞는 음료 + 간식 조합 목록 */
  function cafePool(opts) {
    opts = opts || {};
    var sitList = cafeSituations();
    var sitId = cafeSituation(opts.situation) ? opts.situation : (sitList[0] && sitList[0].id);
    var cafId = cafeCaffeine(opts.caffeine) ? opts.caffeine : "all";
    var budId = cafeBudget(opts.budget) ? opts.budget : "all";
    var out = [];
    cafeDrinks().forEach(function (drink) {
      if (!cafeCaffeineMatches(drink, cafId)) return;
      if (!cafeDrinkMatches(drink, sitId)) return;
      cafeSnackPool(drink, sitId, budId).forEach(function (sn) {
        var c = cafeComboBuild(drink, sn, sitId, cafId, budId);
        if (c) out.push(c);
      });
    });
    return out;
  }

  function cafePick(opts, rng, excludeKey) {
    var pool = cafePool(opts);
    if (!pool.length) return null;
    var choices = excludeKey ? pool.filter(function (c) { return c.key !== excludeKey; }) : pool;
    if (!choices.length) choices = pool;
    var rand = rng || Math.random;
    var r = rand();
    if (!(r >= 0) || r >= 1) r = 0;
    if (r >= 1) r = 0.999999999;
    return choices[Math.floor(r * choices.length)];
  }

  function cafeBadges(combo) {
    if (!combo) return [];
    var out = [];
    if (combo.sugarG >= 40) out.push({ key: "sugar", emoji: "🍬", label: "당류 주의", detail: "음료+간식 당류 약 " + combo.sugarG + "g" });
    else if (combo.sugarG >= 25) out.push({ key: "sugar", emoji: "🍬", label: "당류 있음", detail: "음료+간식 당류 약 " + combo.sugarG + "g" });
    if (combo.caffeineMg >= 100) out.push({ key: "caffeine", emoji: "☕", label: "카페인 주의", detail: "카페인 약 " + combo.caffeineMg + "mg" });
    else if (combo.caffeineMg >= 30) out.push({ key: "caffeine", emoji: "☕", label: "카페인 함유", detail: "카페인 약 " + combo.caffeineMg + "mg" });
    return out;
  }

  function cafeReason(combo, sitId) {
    if (!combo) return "";
    var sit = cafeSituation(sitId || combo.situationId);
    var lead = combo.primary
      ? combo.drink.name + "에 " + combo.snack.name + withJosa(combo.snack.name, "을", "를") + " 곁들인 기본 페어링이에요."
      : combo.drink.name + withJosa(combo.drink.name, "과", "와") + " " + combo.snack.name + " 조합도 잘 어울려요.";
    return lead + (sit && sit.tip ? " " + sit.tip : "");
  }

  function cafeText(combo, url) {
    if (!combo) return "";
    var sit = cafeSituation(combo.situationId);
    var d = combo.drink, s = combo.snack;
    var lines = [
      "☕ 오늘수저 카페·간식 페어링" + (sit ? " — " + sit.label : ""),
      "",
      "• 음료: " + (d.emoji ? d.emoji + " " : "") + d.name + " (" + priceLabel(d) + " · " + kcalLabel(d) +
        (combo.caffeineMg ? " · 카페인 약 " + combo.caffeineMg + "mg" : "") + ")",
      "• 간식: " + (s.emoji ? s.emoji + " " : "") + s.name + " (" + comma(s.price[0]) + "~" + comma(s.price[1]) + "원 · 약 " +
        s.kcal[0] + "~" + s.kcal[1] + "kcal · 당류 약 " + s.sugarG + "g)",
      "• 합계: 약 " + comma(combo.price.min) + "~" + comma(combo.price.max) + "원 (평균 " + comma(combo.price.mid) + "원 · 약 " +
        combo.kcal.min + "~" + combo.kcal.max + "kcal · 당류 약 " + combo.sugarG + "g)",
      "👉 " + (url || "https://today-food-pick.github.io/")
    ];
    return lines.join("\n");
  }

  /* ---------- 배달 vs 포장·매장 실결제 비교기 (delivery 모드) ----------
     음식 가격·배달팁·최소주문 충족용 추가 메뉴·배달 쿠폰과 포장 할인(금액/%)
     ·포장 이동 시간·교통비·인원을 받아 실제 최종 결제액, 1인당 단가,
     배달 vs 포장 차액, 주 2회(월 8회·연 96회) 기준 월·연 절약액을 계산합니다. */
  var DELIVERY_DEFAULTS = {
    foodPrice: 15000, deliveryTip: 3000, extraMenu: 0, deliveryCoupon: 0,
    pickupType: "amount", pickupValue: 0, pickupTime: 20, pickupFare: 0, people: 1
  };
  var DELIVERY_LIMITS = {
    foodPrice: { min: 0, max: 1000000 },
    deliveryTip: { min: 0, max: 20000 },
    extraMenu: { min: 0, max: 200000 },
    deliveryCoupon: { min: 0, max: 200000 },
    pickupValue: { min: 0, max: 200000 },
    pickupTime: { min: 0, max: 300 },
    pickupFare: { min: 0, max: 50000 },
    people: { min: 1, max: 8 }
  };
  var DELIVERY_FIELDS = ["foodPrice", "deliveryTip", "extraMenu", "deliveryCoupon", "pickupValue", "pickupTime", "pickupFare", "people"];
  var DELIVERY_TYPES = [
    { id: "amount", label: "금액(원)" },
    { id: "percent", label: "비율(%)" }
  ];
  var DELIVERY_WEEK_ORDERS = 2;
  var DELIVERY_MONTH_ORDERS = 8;
  var DELIVERY_YEAR_ORDERS = 96; /* 주 2회 = 월 8회 × 12개월 */

  function deliveryType(id) { return cafeBy(DELIVERY_TYPES, id); }

  /* 입력값을 정수로 읽습니다. 음수(-5000)는 음수로 살려 두어 하한(0)으로 보정하게 합니다. */
  function deliveryParse(raw) {
    if (typeof raw === "number") return isFinite(raw) ? Math.round(raw) : NaN;
    var s = String(raw == null ? "" : raw).trim();
    if (!s) return NaN;
    var neg = s.charAt(0) === "-";
    var digits = s.replace(/[^0-9]/g, "");
    if (!digits) return NaN;
    var n = parseInt(digits, 10);
    return neg ? -n : n;
  }

  function deliveryNormalize(opts) {
    var o = opts || {};
    var out = {};
    DELIVERY_FIELDS.forEach(function (k) {
      var lim = DELIVERY_LIMITS[k];
      var n = deliveryParse(o[k]);
      if (isNaN(n)) n = DELIVERY_DEFAULTS[k];
      if (n < lim.min) n = lim.min;
      if (n > lim.max) n = lim.max;
      out[k] = n;
    });
    out.pickupType = o.pickupType === "percent" ? "percent" : "amount";
    if (out.pickupType === "percent" && out.pickupValue > 100) out.pickupValue = 100;
    return out;
  }

  /* 한 칸을 바꿀 때: 비운 칸은 이전 값을 유지하고 범위 안으로 맞춥니다. */
  function deliveryClampField(field, raw, base) {
    if (!DELIVERY_LIMITS[field]) return deliveryNormalize(base);
    var cur = deliveryNormalize(base);
    var lim = DELIVERY_LIMITS[field];
    var n = deliveryParse(raw);
    if (isNaN(n)) return cur;
    if (n < lim.min) n = lim.min;
    if (n > lim.max) n = lim.max;
    if (field === "pickupValue" && cur.pickupType === "percent" && n > 100) n = 100;
    cur[field] = n;
    return cur;
  }

  function deliveryCalc(opts) {
    var i = deliveryNormalize(opts);
    var food = i.foodPrice;
    var deliveryFood = food + i.extraMenu;
    var deliveryDiscount = Math.min(i.deliveryCoupon, deliveryFood);
    var deliveryTotal = deliveryFood + i.deliveryTip - deliveryDiscount;
    var rawPickup = i.pickupType === "percent" ? Math.round(food * i.pickupValue / 100) : i.pickupValue;
    var pickupDiscount = Math.min(rawPickup, food);
    var pickupPay = food - pickupDiscount;
    var pickupTotal = pickupPay + i.pickupFare;
    var diff = deliveryTotal - pickupTotal; /* 양수면 포장이 저렴 */
    var absDiff = Math.abs(diff);
    var cheaper = diff > 0 ? "pickup" : (diff < 0 ? "delivery" : "same");
    var monthlySaving = absDiff * DELIVERY_MONTH_ORDERS;
    var yearlySaving = absDiff * DELIVERY_YEAR_ORDERS;
    var monthlyMinutes = i.pickupTime * DELIVERY_MONTH_ORDERS;
    var yearlyMinutes = i.pickupTime * DELIVERY_YEAR_ORDERS;
    var hourlySaving = cheaper === "pickup" && monthlyMinutes > 0
      ? Math.round(monthlySaving / (monthlyMinutes / 60)) : 0;
    return {
      input: i,
      delivery: {
        food: food, extra: i.extraMenu, tip: i.deliveryTip, coupon: i.deliveryCoupon,
        discount: deliveryDiscount, subtotal: deliveryFood, total: deliveryTotal
      },
      pickup: {
        food: food, type: i.pickupType, value: i.pickupValue, discount: pickupDiscount,
        pay: pickupPay, fare: i.pickupFare, total: pickupTotal
      },
      diff: diff, absDiff: absDiff, cheaper: cheaper, same: diff === 0,
      perPerson: {
        delivery: Math.round(deliveryTotal / i.people),
        pickup: Math.round(pickupTotal / i.people),
        diff: Math.round(absDiff / i.people)
      },
      monthOrders: DELIVERY_MONTH_ORDERS, yearOrders: DELIVERY_YEAR_ORDERS,
      monthlySaving: monthlySaving, yearlySaving: yearlySaving,
      monthlyMinutes: monthlyMinutes, yearlyMinutes: yearlyMinutes,
      monthlyHours: Math.round(monthlyMinutes / 6) / 10,
      yearlyHours: Math.round(yearlyMinutes / 6) / 10,
      hourlySaving: hourlySaving
    };
  }

  function deliveryText(calc, url) {
    if (!calc) return "";
    var i = calc.input;
    var lines = ["🛵 배달 vs 🥡 포장 실결제 비교", ""];
    lines.push("• 배달: 음식 " + comma(i.foodPrice) + "원" +
      (i.extraMenu ? " + 최소주문 추가 " + comma(i.extraMenu) + "원" : "") +
      " + 배달팁 " + comma(i.deliveryTip) + "원" +
      (calc.delivery.discount ? " − 쿠폰 " + comma(calc.delivery.discount) + "원" : "") +
      " = " + comma(calc.delivery.total) + "원");
    lines.push("• 포장: 음식 " + comma(i.foodPrice) + "원 − 포장 할인 " + comma(calc.pickup.discount) + "원" +
      (i.pickupFare ? " + 교통비 " + comma(i.pickupFare) + "원" : "") +
      " = " + comma(calc.pickup.total) + "원");
    if (calc.same) lines.push("• 차액: 배달과 포장이 같아요 (" + comma(calc.delivery.total) + "원)");
    else lines.push("• 차액: " + (calc.cheaper === "pickup" ? "포장" : "배달") + "이 " + comma(calc.absDiff) + "원 저렴" +
      (i.people > 1 ? " (1인 " + comma(calc.perPerson.diff) + "원)" : ""));
    lines.push("• 1인당: 배달 " + comma(calc.perPerson.delivery) + "원 · 포장 " + comma(calc.perPerson.pickup) + "원 (" + i.people + "명 기준)");
    lines.push("• 주 " + DELIVERY_WEEK_ORDERS + "회·월 " + DELIVERY_MONTH_ORDERS + "회 기준 월 " + comma(calc.monthlySaving) + "원 · 연 " + comma(calc.yearlySaving) + "원 절약");
    if (i.pickupTime > 0) {
      lines.push("• 포장 왕복 " + i.pickupTime + "분 → 월 " + calc.monthlyMinutes + "분 · 연 " + calc.yearlyHours + "시간" +
        (calc.hourlySaving ? " (시간당 약 " + comma(calc.hourlySaving) + "원 절약)" : ""));
    }
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 오늘의 편의점 꿀조합 · 1만 원 한 끼 조합기 (cvs 모드) ----------
     CVS_DATA(별도 파일)의 브랜드 5·목적 5·예산 4와 메뉴 66종·조합 60가지를 읽어
     조건에 맞는 조합을 뽑습니다. 총액·칼로리·단백질은 메뉴 단가·영양에서 합산합니다. */
  var CVS_SOUP_IDS = ["cup-ramen-spicy", "cup-ramen-kimchi", "cup-ramen-haejang", "cup-udon",
    "cup-tteokbokki", "porridge-chicken", "porridge-pumpkin"];

  function cvsData() { return global.CVS_DATA || {}; }
  function cvsBrands() { return cvsData().brands || []; }
  function cvsPurposes() { return cvsData().purposes || []; }
  function cvsBudgets() { return cvsData().budgets || []; }
  function cvsItems() { return cvsData().items || []; }
  function cvsRawCombos() { return cvsData().combos || []; }

  function cvsBy(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function cvsBrand(id) { return cvsBy(cvsBrands(), id); }
  function cvsPurpose(id) { return cvsBy(cvsPurposes(), id); }
  function cvsBudget(id) { return cvsBy(cvsBudgets(), id); }
  function cvsItemById(id) { return cvsBy(cvsItems(), id); }
  function cvsBrandName(brandId) {
    if (brandId === "common") return "어느 브랜드나";
    var b = cvsBrand(brandId);
    return b ? b.label : "편의점";
  }
  function cvsPurposeLabel(id) {
    var p = cvsPurpose(id);
    return p ? p.label : id;
  }

  /* 조합 원본(items [[id, 개수], ...])에 메뉴 단가·칼로리·단백질을 합산해 붙입니다. */
  function cvsBuild(raw) {
    if (!raw) return null;
    var lines = [], price = 0, kcal = 0, protein = 0, hasMain = false, hasDessert = false, hasSoup = false;
    (raw.items || []).forEach(function (pair) {
      var id = Array.isArray(pair) ? pair[0] : pair;
      var qty = Array.isArray(pair) ? Math.max(1, parseInt(pair[1], 10) || 1) : 1;
      var item = cvsItemById(id);
      if (!item) return;
      lines.push({ item: item, qty: qty, price: item.price * qty, kcal: item.kcal * qty, protein: item.protein * qty });
      price += item.price * qty;
      kcal += item.kcal * qty;
      protein += item.protein * qty;
      if (item.kind === "main") hasMain = true;
      if (item.kind === "dessert") hasDessert = true;
      if (CVS_SOUP_IDS.indexOf(item.id) > -1) hasSoup = true;
    });
    if (!lines.length) return null;
    return {
      id: raw.id, name: raw.name, brand: raw.brand, purposes: (raw.purposes || []).slice(),
      tip: raw.tip || "", lines: lines, price: price, kcal: kcal, protein: protein,
      key: raw.id, hasMain: hasMain, hasDessert: hasDessert, hasSoup: hasSoup
    };
  }

  function cvsMatches(combo, opts) {
    if (!combo) return false;
    opts = opts || {};
    var brand = opts.brand || "all";
    var purpose = opts.purpose || "meal";
    var budget = cvsBudget(opts.budget || "all") || cvsBudget("all");
    if (brand !== "all" && !(combo.brand === brand || combo.brand === "common")) return false;
    if (combo.purposes.indexOf(purpose) === -1) return false;
    if (budget && budget.max != null && combo.price > budget.max) return false;
    return true;
  }

  function cvsPool(opts) {
    var out = [];
    cvsRawCombos().forEach(function (raw) {
      var b = cvsBuild(raw);
      if (b && cvsMatches(b, opts)) out.push(b);
    });
    return out;
  }

  function cvsPick(opts, rng, excludeKey) {
    var pool = cvsPool(opts);
    if (!pool.length) return null;
    var cands = pool;
    if (excludeKey && pool.length > 1) {
      var rest = pool.filter(function (b) { return b.key !== excludeKey; });
      if (rest.length) cands = rest;
    }
    var rand = rng || Math.random;
    var r = rand();
    if (!(r >= 0) || r >= 1) r = 0;
    if (r >= 1) r = 0.999999999;
    var idx = Math.floor(r * cands.length);
    if (idx >= cands.length) idx = cands.length - 1;
    return cands[idx];
  }

  /* 조합 구성 한 줄: "참치마요 삼각김밥 2개 + 김치 컵라면 1개" */
  function cvsPartsLine(combo) {
    if (!combo) return "";
    return combo.lines.map(function (l) {
      return l.item.name + " " + l.qty + "개";
    }).join(" + ");
  }

  /* 조합에 붙은 목적 라벨. 지금 고른 목적(purposeId)이 조합에 있으면 그것을 우선 보여 줍니다. */
  function cvsPurposeLine(combo, purposeId) {
    if (!combo || !combo.purposes.length) return "";
    if (purposeId && combo.purposes.indexOf(purposeId) > -1) return cvsPurposeLabel(purposeId);
    return cvsPurposeLabel(combo.purposes[0]);
  }

  function cvsText(combo, url, purposeId) {
    if (!combo) return "";
    var left = Math.max(0, 10000 - combo.price);
    var lines = [
      "🏪 오늘수저 편의점 꿀조합 — " + cvsBrandName(combo.brand) + " · " + cvsPurposeLine(combo, purposeId),
      "",
      "• 구성: " + cvsPartsLine(combo),
      "• 예상 총액: 약 " + comma(combo.price) + "원" + (left > 0 ? " (1만 원까지 " + comma(left) + "원 남음)" : " (1만 원 한 끼)"),
      "• 영양: 약 " + comma(combo.kcal) + "kcal · 단백질 약 " + combo.protein + "g",
      "• 팁: " + combo.tip,
      "",
      "👉 " + (url || "https://today-food-pick.github.io/")
    ];
    return lines.join("\n");
  }

  /* ---------- 모임·홈파티 적정 주문량 계산기 (party 모드) ----------
     인원을 식사 환산 인원(잘 먹는 성인 1.3 · 보통 1.0 · 소식가·어린이 0.6)으로 바꾸고,
     음식 종류별 1주문 단위가 몇 명분인지로 주문 수량을 계산합니다. */
  var PARTY_LIMITS = {
    big: { min: 0, max: 20 },
    normal: { min: 0, max: 20 },
    small: { min: 0, max: 20 },
    price: { min: 500, max: 300000 },
    budget: { min: 0, max: 1000000 }
  };
  var PARTY_DEFAULTS = { food: "chicken", big: 2, normal: 2, small: 0, mode: "meal", price: 23000, budget: 30000 };
  var PARTY_MODES = [
    { id: "meal", label: "식사 위주", emoji: "🍚", tip: "밥·면으로 배를 채우는 모임이에요." },
    { id: "drinks", label: "술·안주 위주", emoji: "🍺", tip: "안주 비중이 커서 고기·마리 수를 조금 더 잡았어요. 술·음료 값은 별도예요." }
  ];
  var PARTY_FOODS = [
    { id: "chicken", label: "치킨", emoji: "🍗", primary: "치킨", unit: "마리",
      price: 23000, round: "int", serves: { meal: 2.3, drinks: 2.1 },
      sideShort: "사이드", sideHint: "치즈볼·감자튀김 등", sideUnit: "개", sidePrice: 4000, sideServes: { meal: 4.0, drinks: 3.2 },
      note: "한 마리(보통 8조각)를 2~3명이 나눠 먹는 기준이에요.",
      tight: "1인당 2~3조각이면 딱 맞아요. 남으면 다음 날 데워 먹어도 좋아요.",
      extra: "큰 성인이 많거나 오래 마실 땐 한 마리 더 여유 있게 잡으세요." },
    { id: "pizza", label: "피자", emoji: "🍕", primary: "피자 L", unit: "판",
      price: 28000, round: "int", serves: { meal: 3.1, drinks: 3.15 },
      sideShort: "파스타/윙", sideHint: "파스타·윙·치즈볼 중 1가지", sideUnit: "개", sidePrice: 15000, sideServes: { meal: 4.5, drinks: 3.5 },
      note: "L 사이즈 1판(8조각)을 3명 안팎이 나눠 먹는 기준이에요.",
      tight: "1인당 2조각이면 딱 맞아요. 빵 테두리를 남기면 더 넉넉해요.",
      extra: "어린이가 많으면 한 판을 더하거나 사이드를 하나 더 챙기세요." },
    { id: "meat", label: "삼겹살·고기", emoji: "🥓", primary: "고기", unit: "인분", gramPerUnit: 200,
      price: 16000, round: "half", serves: { meal: 1.0, drinks: 0.85 },
      sideShort: "쌈·버섯·된장찌개", sideHint: "쌈채소·버섯·된장찌개 세트", sideUnit: "세트", sidePrice: 6000, sideServes: { meal: 4.0, drinks: 3.5 },
      note: "1인분 200g을 기준으로 계산해요(보통 성인 1인 200~250g).",
      tight: "1인당 200g이면 딱 맞아요. 고기는 100g 단위로 더해도 돼요.",
      extra: "잘 먹는 성인이 많으면 1인당 250g까지 올려도 좋아요." },
    { id: "seafood", label: "회·해산물", emoji: "🐟", primary: "모둠회", unit: "접시",
      price: 35000, round: "int", serves: { meal: 3.2, drinks: 2.9 },
      sideShort: "해산물 구이·조개탕", sideHint: "조개탕·새우구이 등", sideUnit: "개", sidePrice: 20000, sideServes: { meal: 4.5, drinks: 3.8 },
      note: "모둠회 1접시(2~3인분)를 3명 안팎이 나눠 먹는 기준이에요.",
      tight: "1인이 1접시의 3분의 1쯤이면 딱 맞아요. 매운탕이나 조개탕으로 마무리하세요.",
      extra: "술을 오래 마시면 해산물 구이나 조개탕을 하나 더 챙기세요." },
    { id: "jokbal", label: "족발·보쌈", emoji: "🍖", primary: "족발·보쌈(중)", unit: "개",
      price: 33000, round: "int", serves: { meal: 3.3, drinks: 3.1 },
      sideShort: "막국수·회무침", sideHint: "막국수·회무침·김치전 중 1가지", sideUnit: "개", sidePrice: 10000, sideServes: { meal: 4.0, drinks: 3.4 },
      note: "중 사이즈 1개(2~3인분)를 기준으로 계산해요.",
      tight: "1인당 6~7점이면 딱 맞아요. 남은 족발은 다음 날 족발덮밥으로.",
      extra: "큰 성인이 많으면 대 사이즈로 올리거나 막국수를 하나 더하세요." },
    { id: "chinese", label: "중식(짜장·탕수육)", emoji: "🥟", primary: "짜장·짬뽕", unit: "그릇",
      price: 7500, round: "int", serves: { meal: 1.1, drinks: 1.35 },
      sideShort: "탕수육", sideHint: "탕수육 1접시(2~3인분)", sideUnit: "접시", sidePrice: 26000, sideServes: { meal: 3.2, drinks: 2.3 },
      note: "1그릇을 1명이 먹는 기준이고, 술·안주 위주면 그릇 수를 줄이고 탕수육을 늘려요.",
      tight: "그릇 1개씩에 탕수육 1접시면 딱 맞아요. 남는 면은 다음 날 볶음밥으로.",
      extra: "남자 성인이 많으면 탕수육을 한 접시 더하거나 짬뽕을 섞어 주문하세요." },
    { id: "bunsik", label: "분식·떡볶이", emoji: "🍢", primary: "떡볶이", unit: "인분",
      price: 5000, round: "int", serves: { meal: 1.4, drinks: 1.2 },
      sideShort: "튀김·순대", sideHint: "모둠튀김·순대 중", sideUnit: "인분", sidePrice: 5000, sideServes: { meal: 2.2, drinks: 1.7 },
      note: "떡볶이 1인분을 1.4명이 나눠 먹는 기준이에요(밥·튀김 포함).",
      tight: "떡볶이 2인분에 튀김 1인분이면 3명이 딱 배불러요.",
      extra: "어린이가 많으면 튀김·순대를 한 인분 더 챙기세요." }
  ];

  function partyFoods() { return PARTY_FOODS; }
  function partyModes() { return PARTY_MODES; }
  function partyFood(id) { return cvsBy(PARTY_FOODS, id); }
  function partyMode(id) { return cvsBy(PARTY_MODES, id); }

  function partyInt(v, def, lo, hi) {
    var n = parseInt(v, 10);
    if (isNaN(n)) n = def;
    if (n < lo) n = lo;
    if (n > hi) n = hi;
    return n;
  }

  function partyNormalize(raw) {
    raw = raw || {};
    var food = partyFood(raw.food) || PARTY_FOODS[0];
    var mode = raw.mode === "drinks" ? "drinks" : "meal";
    var out = {
      food: food.id,
      big: partyInt(raw.big, PARTY_DEFAULTS.big, PARTY_LIMITS.big.min, PARTY_LIMITS.big.max),
      normal: partyInt(raw.normal, PARTY_DEFAULTS.normal, PARTY_LIMITS.normal.min, PARTY_LIMITS.normal.max),
      small: partyInt(raw.small, PARTY_DEFAULTS.small, PARTY_LIMITS.small.min, PARTY_LIMITS.small.max),
      mode: mode,
      price: food.price,
      budget: partyInt(raw.budget, PARTY_DEFAULTS.budget, PARTY_LIMITS.budget.min, PARTY_LIMITS.budget.max)
    };
    if (raw.price != null && raw.price !== "") {
      var p = parseInt(String(raw.price).replace(/[^0-9]/g, ""), 10);
      if (!isNaN(p)) {
        out.price = Math.max(PARTY_LIMITS.price.min, Math.min(PARTY_LIMITS.price.max, p));
      }
    }
    if (out.big + out.normal + out.small === 0) out.normal = 1;
    return out;
  }

  /* 입력칸 한 칸만 바꿀 때: 빈 칸은 이전 값 유지, 범위 밖은 보정 */
  function partyClampField(field, rawValue, base) {
    var cur = partyNormalize(base);
    if (["big", "normal", "small", "price", "budget"].indexOf(field) === -1) return cur;
    var s = String(rawValue == null ? "" : rawValue).replace(/[^0-9]/g, "");
    if (s === "") return cur;
    var n = parseInt(s, 10);
    if (isNaN(n)) return cur;
    var next = { food: cur.food, big: cur.big, normal: cur.normal, small: cur.small, mode: cur.mode, price: cur.price, budget: cur.budget };
    var lim = PARTY_LIMITS[field];
    next[field] = Math.max(lim.min, Math.min(lim.max, n));
    return partyNormalize(next);
  }

  function partyQtyLabel(q) {
    return Math.abs(q - Math.round(q)) < 0.001 ? String(Math.round(q)) : q.toFixed(1);
  }

  function partyHeadline(food, qty, sideQty) {
    var main = food.gramPerUnit
      ? "고기 총 " + partyQtyLabel(qty) + "인분(" + comma(qty * food.gramPerUnit) + "g)"
      : food.primary + " " + partyQtyLabel(qty) + food.unit;
    if (!sideQty) return main;
    return main + " + " + food.sideShort + " " + sideQty + food.sideUnit;
  }

  function partyCalc(input) {
    var p = partyNormalize(input);
    var food = partyFood(p.food);
    var mode = partyMode(p.mode);
    var people = p.big + p.normal + p.small;
    var units = Math.round((p.big * 1.3 + p.normal * 1.0 + p.small * 0.6) * 10) / 10;
    var serve = food.serves[p.mode];
    var rawQty = units / serve;
    var qty = food.round === "half" ? Math.max(1, Math.round(rawQty * 2) / 2) : Math.max(1, Math.round(rawQty));
    var sideServes = food.sideServes[p.mode];
    /* 작은 모임에서는 사이드 없이 메인만으로 충분하도록 1.5명분부터 사이드를 셉니다. */
    var sideQty = Math.max(0, Math.round((units - 1.5) / sideServes));
    var extraQty = food.round === "half" ? qty + 0.5 : qty + 1;
    var extraSideQty = Math.max(1, sideQty + 1);
    var unitPrice = p.price;
    var mainCost = Math.round(qty * unitPrice);
    var sideCost = sideQty * food.sidePrice;
    var total = mainCost + sideCost;
    var extraMainCost = Math.round(extraQty * unitPrice);
    var extraTotal = extraMainCost + extraSideQty * food.sidePrice;
    var perPerson = Math.round(total / people);
    var budgetTotal = p.budget * people;
    var budgetLeft = budgetTotal - total;
    var mainLabel = food.gramPerUnit
      ? "고기 " + partyQtyLabel(qty) + "인분(" + comma(qty * food.gramPerUnit) + "g)"
      : food.primary + " " + partyQtyLabel(qty) + food.unit;
    var extraMainLabel = food.gramPerUnit
      ? "고기 " + partyQtyLabel(extraQty) + "인분(" + comma(extraQty * food.gramPerUnit) + "g)"
      : food.primary + " " + partyQtyLabel(extraQty) + food.unit;
    var headline = partyHeadline(food, qty, sideQty);
    var extraHeadline = partyHeadline(food, extraQty, extraSideQty);
    var lines = [
      { key: "main", label: mainLabel, qty: qty, unitPrice: unitPrice, amount: mainCost }
    ];
    if (sideQty > 0) {
      lines.push({ key: "side", label: food.sideShort + " " + sideQty + food.sideUnit, qty: sideQty, unitPrice: food.sidePrice, amount: sideCost });
    }
    return {
      input: p, food: food, mode: mode, people: people, units: units,
      qty: qty, sideQty: sideQty, grams: food.gramPerUnit ? qty * food.gramPerUnit : null,
      unitPrice: unitPrice, sidePrice: food.sidePrice,
      lines: lines,
      mainCost: mainCost, sideCost: sideCost, total: total, perPerson: perPerson,
      extraQty: extraQty, extraSideQty: extraSideQty, extraMainLabel: extraMainLabel,
      extraHeadline: extraHeadline, extraTotal: extraTotal, extraCost: extraTotal - total,
      headline: headline,
      budget: p.budget, budgetTotal: budgetTotal, budgetLeft: budgetLeft,
      budgetDiff: p.budget > 0 ? p.budget - perPerson : null,
      overBudget: p.budget > 0 && p.budget - perPerson < 0,
      tips: {
        tight: "딱 남지 않게: " + headline + " (" + comma(total) + "원)이면 충분해요. " + food.tight,
        extra: "여유 있게: " + extraHeadline + " (+" + comma(extraTotal - total) + "원)로 잡으면 남는 걱정이 없어요. " + food.extra
      },
      note: food.note,
      modeTip: mode.tip
    };
  }

  function partyText(calc, url) {
    if (!calc) return "";
    var p = calc.input;
    var lines = [
      calc.food.emoji + " 오늘수저 모임 주문 계산 — " + calc.food.label + " · " + calc.people + "명 · " + calc.mode.label,
      "",
      "• 주문: " + calc.headline,
      "• 금액: " + calc.lines.map(function (l) { return l.label + " " + comma(l.amount) + "원"; }).join(" + ") + " = 총 " + comma(calc.total) + "원",
      "• 1인당: " + comma(calc.perPerson) + "원 (" + calc.people + "명 더치페이)"
    ];
    if (p.budget > 0) {
      lines.push("• 예산: 1인당 " + comma(p.budget) + "원 기준 " + (calc.budgetDiff >= 0 ? comma(calc.budgetDiff) + "원 여유" : comma(-calc.budgetDiff) + "원 초과") +
        " (총 " + comma(calc.budgetTotal) + "원 중 " + comma(Math.abs(calc.budgetLeft)) + "원 " + (calc.budgetLeft >= 0 ? "남음" : "부족") + ")");
    }
    lines.push("• " + calc.tips.tight);
    lines.push("• " + calc.tips.extra);
    lines.push("• 계산 기준: " + calc.note + " (식사 환산 " + partyQtyLabel(calc.units) + "명)");
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 집밥 vs 외식·배달 비용·시간 손익 비교기 (homevs 모드) ----------
     HOME_DATA의 대표 메뉴 14종 프리셋(1인 외식비·집밥 재료비·조리·설거지 시간)과
     인원(1~6명)·외식 총액·재료비·소요 시간·시급을 받아 순수 금액 차이, 시간 가치,
     체감 손익 판정(오늘은 집밥 추천 / 오늘은 시켜 먹는 게 이득), 주 2회(월 8회·연 96회)
     집밥 전환 시 월·연 절약액을 계산합니다. */
  function homeData() { return global.HOME_DATA || {}; }
  function homeMenus() { return homeData().menus || []; }
  function homeMenu(id) { return cvsBy(homeMenus(), id); }
  var HOME_LIMITS = {
    people: { min: 1, max: 6 },
    out: { min: 0, max: 1000000 },
    grocery: { min: 0, max: 1000000 },
    minutes: { min: 0, max: 720 },
    hourly: { min: 0, max: 200000 }
  };
  var HOME_FIELDS = ["people", "out", "grocery", "minutes", "hourly"];
  var HOME_MONTH_COUNT = 8;   /* 주 2회 = 월 8회 */
  var HOME_YEAR_COUNT = 96;   /* 월 8회 × 12개월 */
  var HOME_DEFAULTS = { menu: "kimchi-jjigae", people: 2 };

  function homeParse(raw) {
    if (typeof raw === "number") return isFinite(raw) ? Math.round(raw) : NaN;
    var s = String(raw == null ? "" : raw).trim();
    if (!s) return NaN;
    var neg = s.charAt(0) === "-";
    var digits = s.replace(/[^0-9]/g, "");
    if (!digits) return NaN;
    var n = parseInt(digits, 10);
    return neg ? -n : n;
  }

  function homePeople(raw) {
    var n = homeParse(raw);
    if (isNaN(n)) n = HOME_DEFAULTS.people;
    if (n < HOME_LIMITS.people.min) n = HOME_LIMITS.people.min;
    if (n > HOME_LIMITS.people.max) n = HOME_LIMITS.people.max;
    return n;
  }

  /* 메뉴 프리셋 + 인원 → 입력칸 기본값 (외식 총액·재료비는 1인 기준 × 인원) */
  function homeDefaults(menuId, people) {
    var n = homePeople(people);
    var preset = homeMenu(menuId);
    var custom = homeData().custom || { out: 15000, grocery: 6000, minutes: 40 };
    var wage = homeData().minWage;
    if (!(typeof wage === "number" && isFinite(wage))) wage = 10700;
    if (!preset) {
      return {
        menu: "custom", customName: "", people: n,
        out: custom.out * n, grocery: custom.grocery * n, minutes: custom.minutes, hourly: wage
      };
    }
    return {
      menu: preset.id, customName: "", people: n,
      out: preset.out * n, grocery: preset.grocery * n, minutes: preset.minutes, hourly: wage
    };
  }

  function homeNormalize(opts) {
    var o = opts || {};
    var menuId = o.menu === "custom" ? "custom" : (homeMenu(o.menu) ? o.menu : HOME_DEFAULTS.menu);
    var people = homePeople(o.people);
    var def = homeDefaults(menuId, people);
    var out = {
      menu: menuId,
      customName: String(o.customName == null ? "" : o.customName).replace(/\s+/g, " ").trim().slice(0, 24),
      people: people
    };
    HOME_FIELDS.forEach(function (k) {
      if (k === "people") return;
      var n = homeParse(o[k]);
      if (isNaN(n)) n = def[k];
      var lim = HOME_LIMITS[k];
      if (n < lim.min) n = lim.min;
      if (n > lim.max) n = lim.max;
      out[k] = n;
    });
    return out;
  }

  /* 한 칸을 바꿀 때: 비운 칸은 이전 값을 유지하고 범위 안으로 맞춥니다. */
  function homeClampField(field, raw, base) {
    if (HOME_FIELDS.indexOf(field) === -1) return homeNormalize(base);
    var cur = homeNormalize(base);
    var lim = HOME_LIMITS[field];
    var n = homeParse(raw);
    if (isNaN(n)) return cur;
    if (n < lim.min) n = lim.min;
    if (n > lim.max) n = lim.max;
    cur[field] = n;
    return cur;
  }

  function homeCalc(opts) {
    var i = homeNormalize(opts);
    var preset = homeMenu(i.menu);
    var name = i.menu === "custom" ? (i.customName || "직접 입력 메뉴") : preset.name;
    var emoji = i.menu === "custom" ? "🍽️" : (preset.emoji || "🍽️");
    var timeValue = Math.round(i.minutes * i.hourly / 60);
    var pureDiff = i.out - i.grocery;              /* 양수면 집밥이 저렴 */
    var absDiff = Math.abs(pureDiff);
    var cheaper = pureDiff > 0 ? "home" : (pureDiff < 0 ? "out" : "same");
    var feel = pureDiff - timeValue;               /* 양수면 시간 가치까지 넣어도 집밥이 이득 */
    var verdict = feel > 0 ? "home" : "out";
    var headline = verdict === "home" ? "오늘은 집밥 추천" : "오늘은 시켜 먹는 게 이득";
    var monthlySaving = Math.max(0, pureDiff) * HOME_MONTH_COUNT;
    var yearlySaving = monthlySaving * 12;
    var monthlyFeel = feel * HOME_MONTH_COUNT;
    var yearlyFeel = feel * HOME_YEAR_COUNT;
    return {
      input: i, preset: preset || null,
      name: name, emoji: emoji, people: i.people,
      timeValue: timeValue,
      pureDiff: pureDiff, absDiff: absDiff, cheaper: cheaper, same: pureDiff === 0,
      feel: feel, verdict: verdict, headline: headline,
      perPerson: {
        out: Math.round(i.out / i.people),
        grocery: Math.round(i.grocery / i.people),
        diff: Math.round(absDiff / i.people)
      },
      monthCount: HOME_MONTH_COUNT, yearCount: HOME_YEAR_COUNT,
      monthlySaving: monthlySaving, yearlySaving: yearlySaving,
      monthlyFeel: monthlyFeel, yearlyFeel: yearlyFeel
    };
  }

  function homeSignedMoney(n) {
    return (n < 0 ? "−" : (n > 0 ? "+" : "")) + comma(Math.abs(n)) + "원";
  }

  function homeText(calc, url) {
    if (!calc) return "";
    var i = calc.input;
    var lines = ["🍚 오늘수저 집밥 vs 외식 비교 — " + calc.name + " · " + i.people + "명", ""];
    lines.push("• 외식·배달 예상 " + comma(i.out) + "원 · 집밥 재료비 " + comma(i.grocery) + "원");
    if (calc.pureDiff > 0) {
      lines.push("• 순수 금액: 집밥이 " + comma(calc.pureDiff) + "원 저렴" +
        (i.people > 1 ? " (1인 " + comma(calc.perPerson.diff) + "원)" : ""));
    } else if (calc.pureDiff < 0) {
      lines.push("• 순수 금액: 외식이 " + comma(calc.absDiff) + "원 저렴" +
        (i.people > 1 ? " (1인 " + comma(calc.perPerson.diff) + "원)" : ""));
    } else {
      lines.push("• 순수 금액: 집밥과 외식이 같아요 (" + comma(i.out) + "원)");
    }
    lines.push("• 시간 가치: 조리·설거지 " + i.minutes + "분 × 시급 " + comma(i.hourly) + "원 = " + comma(calc.timeValue) + "원");
    lines.push("• 체감 손익: " + homeSignedMoney(calc.feel) + " → " + calc.headline);
    if (calc.monthlySaving > 0) {
      lines.push("• 주 2회(월 8회) 집밥 전환 시 월 " + comma(calc.monthlySaving) + "원 · 연 " + comma(calc.yearlySaving) + "원 절약");
      if (calc.monthlyFeel > 0) {
        lines.push("• 시간 가치까지 반영하면 월 " + homeSignedMoney(calc.monthlyFeel) + " · 연 " + homeSignedMoney(calc.yearlyFeel) + " 체감 절약");
      } else {
        lines.push("• 시간 가치까지 반영하면 월 " + homeSignedMoney(calc.monthlyFeel) + " (체감 절약은 없어요)");
      }
    } else {
      lines.push("• 주 2회(월 8회) 집밥 전환 시 절약액 없음 (집밥 재료비가 외식보다 비싸요)");
    }
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 알레르기·식성 맞춤 안심 외식 메뉴 추천 (safe 모드) ----------
     SAFE_DATA의 제한 조건 8종(다중 선택)·식사 상황 4종으로 dishes 61종 중
     고른 제한을 모두 만족하고 상황에 맞는 안전 메뉴를 뽑습니다. */
  var SAFE_CONTAINS = ["dairy", "crustacean", "nut", "gluten", "pork", "seafood", "spicy", "meat"];
  function safeData() { return global.SAFE_DATA || {}; }
  function safeRestrictions() { return safeData().restrictions || []; }
  function safeSituations() { return safeData().situations || []; }
  function safeDishes() { return safeData().dishes || []; }
  function safeRestriction(id) { return cvsBy(safeRestrictions(), id); }
  function safeSituation(id) { return cvsBy(safeSituations(), id); }
  function safeDishById(id) { return cvsBy(safeDishes(), id); }

  function safeNormalize(opts) {
    var o = opts || {};
    var situations = safeSituations();
    var sit = safeSituation(o.situation) ? o.situation : (situations[0] ? situations[0].id : "lunch");
    var picked = {};
    (Array.isArray(o.restr) ? o.restr : []).forEach(function (id) {
      if (safeRestriction(id)) picked[id] = 1;
    });
    var restr = safeRestrictions().map(function (r) { return r.id; }).filter(function (id) { return picked[id]; });
    return { situation: sit, restr: restr };
  }

  /* 한 제한 조건에 대해 이 메뉴가 안전한지 (veg 는 고기·돼지고기·해산물이 없어야 함) */
  function safeDishOk(dish, restrictionId) {
    if (!dish) return false;
    var c = dish.contains || [];
    if (restrictionId === "veg") {
      return c.indexOf("meat") === -1 && c.indexOf("pork") === -1 && c.indexOf("seafood") === -1;
    }
    return c.indexOf(restrictionId) === -1;
  }

  function safeDishMatches(dish, opts) {
    if (!dish) return false;
    var o = safeNormalize(opts);
    if ((dish.sits || []).indexOf(o.situation) === -1) return false;
    for (var i = 0; i < o.restr.length; i++) {
      if (!safeDishOk(dish, o.restr[i])) return false;
    }
    return true;
  }

  function safePool(opts) {
    return safeDishes().filter(function (d) { return safeDishMatches(d, opts); });
  }

  function safePick(opts, rng, excludeId) {
    var pool = safePool(opts);
    if (!pool.length) return null;
    var list = pool;
    if (excludeId && pool.length > 1) {
      list = pool.filter(function (d) { return d.id !== excludeId; });
      if (!list.length) list = pool;
    }
    var r = typeof rng === "function" ? rng() : Math.random();
    if (!(r >= 0 && r < 1)) r = 0;
    var idx = Math.floor(r * list.length);
    if (idx >= list.length) idx = list.length - 1;
    if (idx < 0) idx = 0;
    return list[idx];
  }

  function safeText(dish, opts, url) {
    if (!dish) return "";
    var o = safeNormalize(opts);
    var sit = safeSituation(o.situation);
    var labels = o.restr.map(function (id) { var r = safeRestriction(id); return r ? r.label : ""; }).filter(Boolean);
    var lines = [
      "🍽️ 오늘수저 안심 외식 추천 — " + dish.name + " (" + dish.place + ")",
      "우리 이거 먹으면 다 괜찮대요!",
      "",
      "• 상황: " + (sit ? sit.label : "") + " · " + (labels.length ? "지킨 조건: " + labels.join(" · ") : "제한 조건 없음")
    ];
    lines.push("• 주문 팁: " + dish.tip);
    if (o.restr.length) {
      lines.push("• 주문 전 확인: " + o.restr.map(function (id) { var r = safeRestriction(id); return r ? r.check : ""; }).filter(Boolean).join(" "));
    }
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 도시락·밀프렙 3·5일 치 1끼 단가 & 장보기 계산기 (mealprep 모드) ----------
     MEALPREP_DATA의 테마 5종·기간 2종(3일·5일)·인원(1~2인)을 받아
     식단 구성, 총 예상 장보기 재료비, 1끼당 단가, 외식(1만 원) 대비 절약액을 계산합니다. */
  function mealprepData() { return global.MEALPREP_DATA || {}; }
  function mealprepThemes() { return mealprepData().themes || []; }
  function mealprepTheme(id) { return cvsBy(mealprepThemes(), id); }
  function mealprepPeriods() { return mealprepData().periods || []; }
  function mealprepPeriod(id) { return cvsBy(mealprepPeriods(), id); }
  var MEALPREP_DEFAULTS = { theme: "highprotein", period: "d3", people: 1 };
  var MEALPREP_PEOPLE_LIMIT = { min: 1, max: 2, default: 1 };

  function mealprepPeopleLimit() {
    var lim = mealprepData().people || {};
    var min = typeof lim.min === "number" ? lim.min : MEALPREP_PEOPLE_LIMIT.min;
    var max = typeof lim.max === "number" ? lim.max : MEALPREP_PEOPLE_LIMIT.max;
    var def = typeof lim.default === "number" ? lim.default : MEALPREP_PEOPLE_LIMIT.default;
    return { min: min, max: max, default: def };
  }

  function mealprepPeople(raw, fallback) {
    var lim = mealprepPeopleLimit();
    var n;
    if (typeof raw === "number") n = Math.round(raw);
    else n = parseInt(String(raw == null ? "" : raw).replace(/[^0-9]/g, ""), 10);
    if (!isFinite(n) || n <= 0) n = fallback == null ? lim.default : fallback;
    if (n < lim.min) n = lim.min;
    if (n > lim.max) n = lim.max;
    return n;
  }

  function mealprepNormalize(opts) {
    var o = opts || {};
    var themes = mealprepThemes();
    var periods = mealprepPeriods();
    var themeId = mealprepTheme(o.theme) ? o.theme : (themes[0] ? themes[0].id : MEALPREP_DEFAULTS.theme);
    var periodId;
    if (mealprepPeriod(o.period)) periodId = o.period;
    else if (Number(o.days) === 5) periodId = "d5";
    else if (Number(o.days) === 3) periodId = "d3";
    else periodId = mealprepPeriod(MEALPREP_DEFAULTS.period) ? MEALPREP_DEFAULTS.period : (periods[0] ? periods[0].id : "d3");
    return { theme: themeId, period: periodId, people: mealprepPeople(o.people, mealprepPeopleLimit().default) };
  }

  function mealprepCalc(opts) {
    var i = mealprepNormalize(opts);
    var theme = mealprepTheme(i.theme) ||
      { id: i.theme, name: "", short: "", emoji: "🍱", tagline: "", costPerMeal: 0, meals: [], shopping: [], tips: [] };
    var period = mealprepPeriod(i.period) || { id: i.period, days: 3, label: "3일 치" };
    var days = period.days;
    var meals = (theme.meals || []).slice(0, days);
    var perMeal = theme.costPerMeal || 0;
    var eatOutPrice = mealprepData().eatOutPrice;
    if (!(typeof eatOutPrice === "number" && eatOutPrice > 0)) eatOutPrice = 10000;
    var total = perMeal * days * i.people;
    var eatOutTotal = eatOutPrice * days * i.people;
    var saving = Math.max(0, eatOutTotal - total);
    var savingPerMeal = Math.max(0, eatOutPrice - perMeal);
    var savingRate = eatOutTotal > 0 ? Math.round(saving / eatOutTotal * 100) : 0;
    return {
      input: i, theme: theme, period: period,
      themeId: theme.id, themeName: theme.name, shortName: theme.short || theme.name,
      emoji: theme.emoji || "🍱", tagline: theme.tagline || "",
      days: days, periodLabel: period.label || (days + "일 치"),
      people: i.people, meals: meals, mealCount: days * i.people,
      perMeal: perMeal, perMealAll: perMeal * i.people,
      total: total, eatOutPerMeal: eatOutPrice, eatOutTotal: eatOutTotal,
      saving: saving, savingPerMeal: savingPerMeal, savingRate: savingRate,
      shopping: (theme.shopping || []).slice(), tips: (theme.tips || []).slice()
    };
  }

  function mealprepText(calc, url) {
    if (!calc) return "";
    var lines = [
      "🍱 오늘수저 밀프렙 장보기 — " + calc.themeName + " · " + calc.periodLabel + " · " + calc.people + "인",
      ""
    ];
    calc.meals.forEach(function (m, idx) {
      lines.push("• " + (idx + 1) + "일 차: " + m.name + " (" + (m.parts || []).join(" · ") + ")");
    });
    lines.push("• 총 예상 장보기 재료비: " + comma(calc.total) + "원 (1끼당 " + comma(calc.perMeal) + "원" +
      (calc.people > 1 ? " · 1인 기준, " + calc.people + "인 1끼 " + comma(calc.perMealAll) + "원" : "") + ")");
    lines.push("• 외식(1만 원) 대비: " + comma(calc.eatOutTotal) + "원 → " + comma(calc.saving) + "원 절약 (" + calc.savingRate + "%)");
    if (calc.shopping.length) lines.push("• 장보기: " + calc.shopping.join(", "));
    (calc.tips || []).forEach(function (t) { lines.push("• 팁: " + t); });
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 오늘 카페인·당류 권장량 체크 (caffeine 모드) ----------
     CAFFEINE_DATA의 대표 메뉴 20종을 여러 번 눌러 수량을 누적하고,
     성인/임산부·청소년 기준으로 총 카페인(mg)·총 당류(g)와 상한 대비 퍼센트,
     주의 경고, 남은 하루에 마셔도 괜찮은 저카페인·저당 대체 음료를 계산합니다. */
  var CAFFEINE_MAX_QTY = 9;
  var CAFFEINE_REC_COUNT = 4;
  function caffeineData() { return global.CAFFEINE_DATA || {}; }
  function caffeineGroups() { return caffeineData().groups || []; }
  function caffeineGroup(id) { return cvsBy(caffeineGroups(), id); }
  function caffeineItems() { return caffeineData().items || []; }
  function caffeineItem(id) { return cvsBy(caffeineItems(), id); }
  function caffeineAlternatives() { return caffeineData().alternatives || []; }
  function caffeineAlt(id) { return cvsBy(caffeineAlternatives(), id); }

  function caffeineNormalize(opts) {
    var o = opts || {};
    var groups = caffeineGroups();
    var groupId = caffeineGroup(o.group) ? o.group : (groups[0] ? groups[0].id : "adult");
    var picks = {};
    var src = (o.picks && typeof o.picks === "object") ? o.picks : {};
    caffeineItems().forEach(function (it) {
      var n = src[it.id];
      if (typeof n === "number") n = Math.round(n);
      else n = parseInt(String(n == null ? "" : n).replace(/[^0-9]/g, ""), 10);
      if (!isFinite(n) || n <= 0) return;
      if (n > CAFFEINE_MAX_QTY) n = CAFFEINE_MAX_QTY;
      picks[it.id] = n;
    });
    return { group: groupId, picks: picks };
  }

  function caffeineCalc(opts) {
    var i = caffeineNormalize(opts);
    var g = caffeineGroup(i.group) ||
      { id: "adult", label: "성인", emoji: "🧑", caffeineLimit: 400, sugarLimit: 50, sugarIdeal: 25, note: "" };
    var cLimit = g.caffeineLimit, sLimit = g.sugarLimit, sIdeal = g.sugarIdeal;
    var lines = [];
    var totalCaffeine = 0, totalSugar = 0;
    caffeineItems().forEach(function (it) {
      var qty = i.picks[it.id];
      if (!qty) return;
      var c = it.caffeineMg * qty;
      var s = it.sugarG * qty;
      totalCaffeine += c;
      totalSugar += s;
      lines.push({
        id: it.id, name: it.name, emoji: it.emoji, unit: it.unit, qty: qty,
        unitCaffeine: it.caffeineMg, unitSugar: it.sugarG,
        caffeineMg: c, sugarG: s
      });
    });
    var cPct = cLimit > 0 ? Math.round(totalCaffeine / cLimit * 100) : 0;
    var sPct = sLimit > 0 ? Math.round(totalSugar / sLimit * 100) : 0;
    var sIdealPct = sIdeal > 0 ? Math.round(totalSugar / sIdeal * 100) : 0;
    var caffeineLevel = totalCaffeine >= cLimit ? "over" : (totalCaffeine >= cLimit * 0.8 ? "caution" : "ok");
    var sugarLevel = totalSugar >= sLimit ? "over" : (totalSugar >= sIdeal ? "caution" : "ok");
    var warnings = [];
    if (totalCaffeine >= cLimit) {
      warnings.push({ key: "caffeine", level: "over",
        text: "카페인 " + comma(totalCaffeine) + "mg — " + g.label + " 하루 상한 " + comma(cLimit) + "mg에 닿았거나 넘었어요. 오늘은 카페인 음료를 더 마시지 마세요." });
    } else if (caffeineLevel === "caution") {
      warnings.push({ key: "caffeine", level: "caution",
        text: "카페인 " + comma(totalCaffeine) + "mg — 하루 상한 " + comma(cLimit) + "mg의 " + cPct + "%예요. 남은 하루는 카페인 적은 음료로 채우세요." });
    }
    if (totalSugar >= sLimit) {
      warnings.push({ key: "sugar", level: "over",
        text: "당류 " + comma(totalSugar) + "g — WHO 하루 상한 50g에 닿았거나 넘었어요. 남은 하루는 무가당 음료로." });
    } else if (sugarLevel === "caution") {
      warnings.push({ key: "sugar", level: "caution",
        text: "당류 " + comma(totalSugar) + "g — WHO 권고량 25g을 넘었어요(상한 50g의 " + sPct + "%). 다음 간식은 당류 0g으로 골라 보세요." });
    }
    var remC = Math.max(0, cLimit - totalCaffeine);
    var remS = Math.max(0, sLimit - totalSugar);
    var recs = [];
    caffeineAlternatives().forEach(function (alt) {
      if (recs.length >= CAFFEINE_REC_COUNT) return;
      if (alt.caffeineMg > remC || alt.sugarG > remS) return;
      var why;
      if (alt.caffeineMg === 0 && alt.sugarG === 0) {
        why = (remC === 0 || remS === 0)
          ? "카페인·당류 0 — 오늘은 물처럼 부담 없이"
          : "카페인 0mg · 당류 0g — 남은 여유 카페인 " + comma(remC) + "mg · 당류 " + comma(remS) + "g";
      } else {
        why = "남은 여유(카페인 " + comma(remC) + "mg · 당류 " + comma(remS) + "g) 안에 들어와요";
      }
      recs.push({ id: alt.id, name: alt.name, emoji: alt.emoji, unit: alt.unit,
        caffeineMg: alt.caffeineMg, sugarG: alt.sugarG, note: alt.note, why: why });
    });
    var recHeadline;
    if (!lines.length) recHeadline = "아직 기록이 없어요 — 여유 기준으로 가볍게 고를 수 있는 음료";
    else if (caffeineLevel === "over" && sugarLevel === "over") recHeadline = "카페인·당류 모두 상한 — 남은 하루는 0mg·0g 음료로";
    else if (caffeineLevel === "over") recHeadline = "카페인은 오늘 여기까지 — 당류 0g 음료로";
    else if (sugarLevel === "over") recHeadline = "당류는 오늘 여기까지 — 무가당 음료로";
    else if (caffeineLevel === "caution" && sugarLevel === "caution") recHeadline = "카페인·당류 둘 다 슬슬 주의 — 남은 여유 안의 음료";
    else if (caffeineLevel === "caution") recHeadline = "카페인 여유가 적어요 — 저카페인 음료 위주로";
    else if (sugarLevel === "caution") recHeadline = "당류 여유가 적어요 — 저당·무가당 음료 위주로";
    else recHeadline = "남은 여유 안에서 마시기 좋은 저카페인·저당 음료";
    var statusText;
    if (!lines.length) statusText = "오늘 마신·먹은 항목을 눌러 담으면 총 카페인·당류와 게이지가 바로 계산돼요.";
    else if (!warnings.length) statusText = "오늘은 카페인·당류 모두 권고 범위 안이에요. 이대로면 걱정 없어요.";
    else if (warnings.some(function (w) { return w.level === "over"; })) statusText = "오늘 권장량을 넘었어요. 남은 하루는 0mg·0g 음료로 채워 주세요.";
    else statusText = "슬슬 주의할 양이에요. 남은 하루는 조금 가볍게 드세요.";
    return {
      input: i, group: g,
      lines: lines, count: lines.reduce(function (a, l) { return a + l.qty; }, 0),
      totalCaffeine: totalCaffeine, totalSugar: totalSugar,
      limits: { caffeine: cLimit, sugar: sLimit, sugarIdeal: sIdeal },
      pct: { caffeine: cPct, sugar: sPct, sugarIdeal: sIdealPct },
      bar: { caffeine: Math.min(100, cPct), sugar: Math.min(100, sPct) },
      levels: { caffeine: caffeineLevel, sugar: sugarLevel },
      warnings: warnings, statusText: statusText,
      remaining: { caffeine: remC, sugar: remS },
      recs: recs, recHeadline: recHeadline
    };
  }

  /* ---------- 야식·간식 칼로리 소모 운동시간 계산기 (workout 모드) ----------
     WORKOUT_DATA의 대표 야식·간식 20종(또는 직접 입력 kcal)과 체중(kg)으로
     표준 MET 공식 kcal = MET × 3.5 × 체중(kg) / 200 × 분 을 뒤집어
     운동별 소요 시간 = kcal × 200 / (MET × 3.5 × 체중) 을 계산합니다. */
  var WORKOUT_DEFAULT_WEIGHT = 65;
  var WORKOUT_WEIGHT_MIN = 30;
  var WORKOUT_WEIGHT_MAX = 200;
  var WORKOUT_KCAL_MAX = 10000;

  function workoutData() { return global.WORKOUT_DATA || {}; }
  function workoutMenus() { return workoutData().menus || []; }
  function workoutMenu(id) { return cvsBy(workoutMenus(), id); }
  function workoutExercises() { return workoutData().exercises || []; }
  function workoutExercise(id) { return cvsBy(workoutExercises(), id); }

  function workoutParseNum(raw) {
    if (typeof raw === "number") return isFinite(raw) ? raw : NaN;
    var s = String(raw == null ? "" : raw).trim();
    if (s.charAt(0) === "-") return NaN;
    s = s.replace(/[^0-9.]/g, "");
    if (!s) return NaN;
    var n = parseFloat(s);
    return isFinite(n) ? n : NaN;
  }

  function workoutNormalize(opts) {
    var o = opts || {};
    var menus = workoutMenus();
    var menuId = workoutMenu(o.menu) ? o.menu : (menus[0] ? menus[0].id : "");
    var customRaw = o.customKcal != null ? o.customKcal : o.custom;
    var customKcal = 0;
    var ck = workoutParseNum(customRaw);
    if (!isNaN(ck) && ck > 0) {
      customKcal = Math.round(ck);
      if (customKcal > WORKOUT_KCAL_MAX) customKcal = WORKOUT_KCAL_MAX;
    }
    var w = workoutParseNum(o.weight);
    if (isNaN(w) || w <= 0) w = WORKOUT_DEFAULT_WEIGHT;
    if (w < WORKOUT_WEIGHT_MIN) w = WORKOUT_WEIGHT_MIN;
    if (w > WORKOUT_WEIGHT_MAX) w = WORKOUT_WEIGHT_MAX;
    w = Math.round(w * 10) / 10;
    return { menu: menuId, customKcal: customKcal, weight: w };
  }

  function workoutTimeParts(minutes) {
    var m = Math.max(0, Math.round(minutes));
    return { minutes: m, hours: Math.floor(m / 60), mins: m % 60 };
  }

  function workoutTimeLabel(minutes) {
    var p = workoutTimeParts(minutes);
    if (p.hours <= 0) return p.mins + "분";
    return p.hours + "시간" + (p.mins ? " " + p.mins + "분" : "");
  }

  function workoutCalc(opts) {
    var i = workoutNormalize(opts);
    var menu = workoutMenu(i.menu);
    var useCustom = i.customKcal > 0;
    var kcal = useCustom ? i.customKcal : (menu ? menu.kcal : 0);
    var weight = i.weight;
    var items = [];
    workoutExercises().forEach(function (ex) {
      var perMin = ex.met * 3.5 * weight / 200;   /* 분당 소모 kcal */
      var minutes = perMin > 0 ? kcal / perMin : 0;
      var parts = workoutTimeParts(minutes);
      items.push({
        id: ex.id, name: ex.name, emoji: ex.emoji, met: ex.met, note: ex.note,
        kcalPerMin: Math.round(perMin * 100) / 100,
        minutes: parts.minutes, hours: parts.hours, mins: parts.mins,
        label: workoutTimeLabel(minutes), barPct: 0
      });
    });
    var maxMin = 0;
    items.forEach(function (it) { if (it.minutes > maxMin) maxMin = it.minutes; });
    items.forEach(function (it) { it.barPct = maxMin > 0 ? Math.round(it.minutes / maxMin * 100) : 0; });
    var walk = items.length ? items[0] : null;
    var fact = "";
    if (kcal > 0 && walk) {
      fact = useCustom
        ? "오늘 " + comma(kcal) + "kcal면 내일 걷기 " + walk.label + "!"
        : "오늘 야식 1번이면 내일 걷기 " + walk.label + "!";
    }
    var headline;
    if (kcal <= 0) headline = "메뉴를 고르거나 칼로리를 입력해 주세요.";
    else if (useCustom) headline = "직접 입력 " + comma(kcal) + "kcal — 걷기 " + walk.label;
    else headline = menu.name + " " + comma(kcal) + "kcal — 빠르게 걷기 " + walk.label;
    return {
      input: i, menu: menu, useCustom: useCustom, kcal: kcal, weight: weight,
      items: items, walk: walk, fact: fact, headline: headline,
      weightDefault: WORKOUT_DEFAULT_WEIGHT
    };
  }

  function workoutText(calc, url) {
    if (!calc || !(calc.kcal > 0)) return "";
    var head = calc.useCustom
      ? "✏️ 직접 입력 " + comma(calc.kcal) + "kcal"
      : calc.menu.emoji + " " + calc.menu.name + " (" + calc.menu.serving + " · 약 " + comma(calc.kcal) + "kcal)";
    var lines = [
      "🔥 오늘수저 운동 환산 — " + head + " · " + calc.weight + "kg 기준",
      ""
    ];
    calc.items.forEach(function (it) {
      lines.push("• " + it.name + ": " + it.label + " (" + it.met + " MET)");
    });
    lines.push("");
    lines.push("• " + calc.fact);
    lines.push("• 표준 MET 공식: kcal = MET × 3.5 × 체중(kg) / 200 × 분");
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 혼밥 난이도별 메뉴·식당 추천 (solo 모드) ----------
     SOLO_DATA의 레벨 4단계 또는 오늘 기분 3종 + 예산 3종으로
     혼밥 메뉴 36종 중 하나를 뽑고 식당 유형·1인석·주문 방식·
     눈치 안 보는 시간대·팁을 함께 돌려줍니다. */
  function soloData() { return global.SOLO_DATA || {}; }
  function soloLevels() { return soloData().levels || []; }
  function soloLevel(id) { return cvsBy(soloLevels(), id); }
  function soloMoods() { return soloData().moods || []; }
  function soloMood(id) { return cvsBy(soloMoods(), id); }
  function soloBudgets() { return soloData().budgets || []; }
  function soloBudget(id) { return cvsBy(soloBudgets(), id); }
  function soloDishes() { return soloData().dishes || []; }
  function soloDish(id) { return cvsBy(soloDishes(), id); }

  function soloNormalize(opts) {
    var o = opts || {};
    var levels = soloLevels(), moods = soloMoods(), budgets = soloBudgets();
    var mode = o.mode === "mood" ? "mood" : "level";
    var levelId = soloLevel(o.level) ? o.level : (levels[0] ? levels[0].id : "lv1");
    var moodId = soloMood(o.mood) ? o.mood : (moods[0] ? moods[0].id : "quick");
    var budgetId = soloBudget(o.budget) ? o.budget : "all";
    return { mode: mode, level: levelId, mood: moodId, budget: budgetId };
  }

  function soloFilterLabel(opts) {
    var o = soloNormalize(opts);
    var b = soloBudget(o.budget);
    var head;
    if (o.mode === "mood") {
      var mo = soloMood(o.mood);
      head = "오늘 기분 " + (mo ? mo.label : "");
    } else {
      var lv = soloLevel(o.level);
      head = lv ? lv.label : "";
    }
    return head + " · " + (b ? b.label : "전체");
  }

  function soloDishLevelLabel(dish) {
    if (!dish) return "";
    var lv = null;
    soloLevels().forEach(function (l) { if (l.level === dish.level) lv = l; });
    return lv ? lv.label : ("Lv." + dish.level);
  }

  function soloPool(opts) {
    var o = soloNormalize(opts);
    var b = soloBudget(o.budget);
    var lim = (o.budget !== "all" && b && b.max > 0) ? b.max : 0;
    var lv = o.mode === "level" ? soloLevel(o.level) : null;
    return soloDishes().filter(function (d) {
      if (o.mode === "mood") {
        if ((d.moods || []).indexOf(o.mood) === -1) return false;
      } else {
        if (!lv || d.level !== lv.level) return false;
      }
      if (lim > 0 && d.price > lim) return false;
      return true;
    });
  }

  function soloPick(opts, rng, excludeId) {
    var pool = soloPool(opts);
    if (!pool.length) return null;
    var cands = pool;
    if (excludeId && pool.length > 1) {
      var rest = pool.filter(function (d) { return d.id !== excludeId; });
      if (rest.length) cands = rest;
    }
    var rand = rng || Math.random;
    var r = rand();
    if (!(r >= 0) || r >= 1) r = 0;
    if (r >= 1) r = 0.999999999;
    var idx = Math.floor(r * cands.length);
    if (idx >= cands.length) idx = cands.length - 1;
    return cands[idx];
  }

  function soloText(dish, opts, url) {
    if (!dish) return "";
    var lines = [
      "🍚 오늘수저 혼밥 추천 — " + soloFilterLabel(opts),
      "",
      "• 메뉴: " + dish.emoji + " " + dish.name + " (" + dish.category + " · 약 " + comma(dish.price) + "원)",
      "• 식당 유형: " + dish.restaurant,
      "• 혼밥 팁: " + dish.seat + " · " + dish.order + " · " + dish.time,
      "• 한 줄 팁: " + dish.tip,
      "• 왜: " + dish.why,
      "",
      "👉 " + (url || "https://today-food-pick.github.io/")
    ];
    return lines.join("\n");
  }

  /* ---------- 야식·해장 전용 추천 (night 모드) ----------
     NIGHT_DATA의 상황 5종(야식 2 · 해장 3) + 장소 3종(배달·편의점·집밥) +
     예산 3종으로 61종 중 지금 조건에 맞는 메뉴를 뽑습니다. */
  function nightData() {
    return global.NIGHT_DATA || { groups: [], situations: [], places: [], budgets: [], items: [] };
  }
  function nightGroups() { return nightData().groups || []; }
  function nightSituations() { return nightData().situations || []; }
  function nightSituationById(id) {
    var list = nightSituations();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function nightPlaces() { return nightData().places || []; }
  function nightPlaceById(id) {
    var list = nightPlaces();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function nightPlaceLabel(id) {
    var p = nightPlaceById(id);
    return p ? p.label : "";
  }
  function nightBudgets() { return nightData().budgets || []; }
  function nightBudgetById(id) {
    var list = nightBudgets();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function nightBudgetLabel(id) {
    var b = nightBudgetById(id);
    return b ? b.label : "";
  }
  function nightItems() { return nightData().items || []; }
  function nightItemById(id) {
    var list = nightItems();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function nightGroupsView() {
    return nightGroups().map(function (g) {
      return {
        id: g.id, label: g.label,
        situations: (g.situations || []).map(function (sid) { return nightSituationById(sid); }).filter(Boolean)
      };
    });
  }

  function nightNormalize(opts) {
    var o = opts || {};
    var sits = nightSituations();
    return {
      situation: nightSituationById(o.situation) ? o.situation : (sits[0] ? sits[0].id : "late-light"),
      place: nightPlaceById(o.place) ? o.place : "all",
      budget: nightBudgetById(o.budget) ? o.budget : "all"
    };
  }

  function nightPool(opts) {
    var o = nightNormalize(opts);
    var b = nightBudgetById(o.budget);
    var lim = (o.budget !== "all" && b && b.max > 0) ? b.max : 0;
    return nightItems().filter(function (it) {
      if (it.situation !== o.situation) return false;
      if (o.place !== "all" && it.place !== o.place) return false;
      if (lim > 0 && it.price > lim) return false;
      return true;
    });
  }

  function nightFilterLabel(opts) {
    var o = nightNormalize(opts);
    var sit = nightSituationById(o.situation);
    var parts = [];
    if (sit) parts.push(sit.label);
    if (o.place !== "all") parts.push(nightPlaceLabel(o.place));
    if (o.budget !== "all") parts.push(nightBudgetLabel(o.budget));
    return parts.join(" · ");
  }

  function nightPick(opts, rng, excludeId) {
    var pool = nightPool(opts);
    if (!pool.length) return null;
    var cands = pool;
    if (excludeId && pool.length > 1) {
      var rest = pool.filter(function (it) { return it.id !== excludeId; });
      if (rest.length) cands = rest;
    }
    var rand = typeof rng === "function" ? rng : Math.random;
    var r = rand();
    if (!(r >= 0) || r >= 1) r = 0;
    if (r >= 1) r = 0.999999999;
    var idx = Math.floor(r * cands.length);
    if (idx >= cands.length) idx = cands.length - 1;
    return cands[idx];
  }

  function nightText(item, opts, url) {
    if (!item) return "";
    var lines = [
      "🌙 오늘수저 야식·해장 추천 — " + nightFilterLabel(opts),
      "",
      "• 메뉴: " + item.emoji + " " + item.name + " (" + nightPlaceLabel(item.place) + " · 약 " + comma(item.price) + "원)",
      "• 칼로리: 약 " + comma(item.kcal) + "kcal",
      "• 한 줄 이유: " + item.why,
      "• 팁: " + item.tip,
      "",
      "👉 " + (url || "https://today-food-pick.github.io/")
    ];
    return lines.join("\n");
  }


  /* ---------- 혈당·나트륨 스파이크 체크 · 저당·저염 대체 추천 (spike 모드) ----------
     기존 MENU_DATA 273종과 NUTRITION_DATA(탄수·단백·지방 추정치, 당류 g·나트륨 mg)를
     그대로 씁니다. 메뉴 하나를 고르면 탄수화물·당류·나트륨을 한 끼 기준선과 비교해
     초록(low)·노랑(mid)·빨강(high)으로 판정하고, 같은 카테고리(음료는 음료끼리)에서
     분류·태그·칼로리가 비슷하면서 위험 단계가 더 낮은 메뉴를 대체안으로 고릅니다. */
  var SPIKE_THRESHOLDS = {
    carb: { green: 60, yellow: 90, ref: 90, meta: "한 끼 기준 90g 대비" },
    sugar: { green: 10, yellow: 25, ref: 50, meta: "WHO 하루 상한 50g 대비" },
    sodium: { green: 667, yellow: 1334, ref: 2000, meta: "하루 2,000mg 대비" }
  };
  var SPIKE_FACTORS = [
    { key: "carb", label: "탄수화물", unit: "g" },
    { key: "sugar", label: "당류", unit: "g" },
    { key: "sodium", label: "나트륨", unit: "mg" }
  ];
  var SPIKE_LEVELS = {
    low: { key: "low", label: "초록", risk: "낮음", emoji: "🟢", tone: "green" },
    mid: { key: "mid", label: "노랑", risk: "주의", emoji: "🟡", tone: "yellow" },
    high: { key: "high", label: "빨강", risk: "높음", emoji: "🔴", tone: "red" }
  };
  var SPIKE_LEVEL_ORDER = { low: 0, mid: 1, high: 2 };

  function spikeLevelOf(key, value) {
    var t = SPIKE_THRESHOLDS[key];
    if (!t) return "low";
    if (value <= t.green) return "low";
    if (value <= t.yellow) return "mid";
    return "high";
  }

  function spikeLevelInfo(level) {
    return SPIKE_LEVELS[level] || SPIKE_LEVELS.low;
  }

  /* 메뉴 하나의 탄수·당류·나트륨 원값과 영양 추정치 */
  function spikeFactorsOf(itemId) {
    var found = findItemAnywhere(itemId);
    if (!found) return null;
    var n = nutritionForMenu(itemId) || [0, 0, 0];
    var f = dietFlagFor("menu", itemId) || {};
    var raw = {
      carb: n[1] || 0,
      sugar: f.sugarG || 0,
      sodium: f.sodiumMg || 0
    };
    return { found: found, raw: raw, protein: n[0] || 0, fat: n[2] || 0 };
  }

  function spikeFactorList(raw) {
    return SPIKE_FACTORS.map(function (def) {
      var value = raw[def.key];
      var level = spikeLevelOf(def.key, value);
      var info = spikeLevelInfo(level);
      var t = SPIKE_THRESHOLDS[def.key];
      var pct = Math.round((value / t.ref) * 100);
      return {
        key: def.key, label: def.label, unit: def.unit, value: value,
        green: t.green, yellow: t.yellow, ref: t.ref,
        level: level, levelLabel: info.label, risk: info.risk, emoji: info.emoji, tone: info.tone,
        barPct: Math.max(4, Math.min(100, pct)),
        meta: t.meta + " " + pct + "%"
      };
    });
  }

  /* 연속 스파이크 점수: 세 기준선(노랑 경계)을 1로 맞춘 합 */
  function spikeScore(raw) {
    return raw.carb / SPIKE_THRESHOLDS.carb.yellow +
      raw.sugar / SPIKE_THRESHOLDS.sugar.yellow +
      raw.sodium / SPIKE_THRESHOLDS.sodium.yellow;
  }

  function spikeOverallLevel(factors) {
    var level = "low";
    factors.forEach(function (f) {
      if (SPIKE_LEVEL_ORDER[f.level] > SPIKE_LEVEL_ORDER[level]) level = f.level;
    });
    return level;
  }

  function spikeMenuGroups() {
    return categories().map(function (cat) {
      return {
        id: cat.id, label: cat.label, count: (cat.items || []).length,
        items: (cat.items || []).map(function (it) {
          return { id: it.id, name: it.name, group: it.group || "" };
        })
      };
    });
  }

  function spikeTipsFor(check, item) {
    var tips = [];
    var lv = {};
    check.factors.forEach(function (f) { lv[f.key] = f.level; });
    if (lv.carb === "high") tips.push("밥·면은 평소의 2/3(밥 반 공기·면 보통 양)로 줄이고 곱빼기는 피하세요.");
    else if (lv.carb === "mid") tips.push("밥·면 양은 그대로 두되, 먼저 드는 채소·단백질 반찬을 꼭 곁들이세요.");
    if (lv.sugar === "high") tips.push("단 음료·소스·디저트는 절반만, 가능하면 식사 뒤에 나눠 드세요.");
    else if (lv.sugar === "mid") tips.push("단맛 소스는 따로 덜어 찍어 먹고, 음료는 무가당으로 바꿔 보세요.");
    if (lv.sodium === "high") tips.push("국물은 건더기 위주로 먹고 국물은 1/3만 남기세요. 김치·젓갈·소스는 조금만.");
    else if (lv.sodium === "mid") tips.push("국물·소스는 절반만, 김치·장아찌는 물에 살짝 헹궈 드세요.");
    var tags = (item && item.tags) || [];
    var group = (item && item.group) || "";
    if (lv.sodium !== "high" && (/국물|찌개|탕|라면/.test(group) || tags.indexOf("국물") > -1)) {
      tips.push("국물 메뉴는 건더기를 먼저 건져 먹고 국물은 남기는 게 좋아요.");
    }
    if (check.protein < 20) {
      tips.push("단백질이 " + check.protein + "g으로 적어요. 달걀·두부·닭가슴살·두유 같은 단백질 반찬을 하나 더하세요.");
    }
    if (check.level === "low") tips.push("탄수·당류·나트륨 모두 초록 구간이에요. 물 한 잔과 함께 천천히 드시면 충분해요.");
    else if (check.level === "high") tips.push("빵·단 음료·국물을 줄이고 채소·단백질 위주로 바꾸는 것만으로도 스파이크 부담이 크게 줄어요.");
    tips.push("식사 뒤 10~15분 가볍게 걷으면 식후 혈당이 완만하게 올라가는 데 도움이 돼요.");
    return tips;
  }

  /* 같은 카테고리(음료는 음료끼리)에서 위험 단계가 더 낮은 대체 메뉴를 찾습니다.
     같은 분류·겹치는 태그·비슷한 칼로리에 가중치를 주고, 낮은 단계가 없을 때만
     스파이크 점수가 15% 이상 낮은 메뉴로 넓힙니다. */
  function spikeAlternatives(menuId, limit) {
    var cur = spikeFactorsOf(menuId);
    if (!cur) return [];
    var curFactors = spikeFactorList(cur.raw);
    var curLevel = spikeOverallLevel(curFactors);
    var curRank = SPIKE_LEVEL_ORDER[curLevel];
    if (curRank === 0) return [];
    var curScore = spikeScore(cur.raw);
    var curCat = cur.found.category;
    var curItem = cur.found.item;
    var isDrink = curCat.id === "drinks";
    var curTags = curItem.tags || [];
    var curKcal = Math.round(((curItem.kcal || [0, 0])[0] + (curItem.kcal || [0, 0])[1]) / 2);
    var pool = [];
    categories().forEach(function (cat) {
      if ((cat.id === "drinks") !== isDrink) return;
      (cat.items || []).forEach(function (it) {
        if (it.id === curItem.id) return;
        var fd = spikeFactorsOf(it.id);
        if (!fd) return;
        var fs = spikeFactorList(fd.raw);
        var lv = spikeOverallLevel(fs);
        pool.push({
          cat: cat, item: it, data: fd, level: lv,
          rank: SPIKE_LEVEL_ORDER[lv], score: spikeScore(fd.raw)
        });
      });
    });
    var strict = pool.filter(function (c) { return c.rank < curRank; });
    var picked = strict.length ? strict : pool.filter(function (c) { return c.score < curScore * 0.85; });
    var scored = picked.map(function (c) {
      var cItem = c.item;
      var cKcal = Math.round(((cItem.kcal || [0, 0])[0] + (cItem.kcal || [0, 0])[1]) / 2);
      var tags = cItem.tags || [];
      var shared = 0, union = 0;
      curTags.forEach(function (t) { if (tags.indexOf(t) > -1) shared++; else union++; });
      tags.forEach(function (t) { if (curTags.indexOf(t) === -1) union++; });
      var tagSim = union ? shared / union : 0;
      var kcalSim = 1 - Math.min(1, Math.abs(cKcal - curKcal) / Math.max(300, curKcal));
      var improve = curScore > 0 ? (curScore - c.score) / curScore : 0;
      var sameGroup = cItem.group === curItem.group ? 1 : 0;
      var sameCat = c.cat.id === curCat.id ? 1 : 0;
      var rankScore = improve * 2.5 + sameGroup * 1.5 + tagSim * 1.5 + kcalSim * 1.0 + sameCat * 0.5;
      return { c: c, rankScore: rankScore, sameGroup: sameGroup, shared: shared, kcalSim: kcalSim, cKcal: cKcal };
    });
    scored.sort(function (a, b) {
      if (b.rankScore !== a.rankScore) return b.rankScore - a.rankScore;
      if (a.c.data.raw.sodium !== b.c.data.raw.sodium) return a.c.data.raw.sodium - b.c.data.raw.sodium;
      if (a.c.data.raw.sugar !== b.c.data.raw.sugar) return a.c.data.raw.sugar - b.c.data.raw.sugar;
      return a.c.item.id < b.c.item.id ? -1 : (a.c.item.id > b.c.item.id ? 1 : 0);
    });
    var max = limit || 3;
    return scored.slice(0, max).map(function (s) {
      var c = s.c, raw = c.data.raw, info = spikeLevelInfo(c.level);
      var deltas = {
        carb: cur.raw.carb - raw.carb,
        sugar: cur.raw.sugar - raw.sugar,
        sodium: cur.raw.sodium - raw.sodium
      };
      var reasons = [];
      if (s.sameGroup) reasons.push("같은 " + (c.item.group || "분류"));
      if (deltas.sodium > 0) reasons.push("나트륨 " + comma(deltas.sodium) + "mg↓");
      if (deltas.sugar > 0) reasons.push("당류 " + deltas.sugar + "g↓");
      if (deltas.carb > 0) reasons.push("탄수 " + deltas.carb + "g↓");
      if (s.kcalSim >= 0.85) reasons.push("칼로리 비슷");
      return {
        id: c.item.id, name: c.item.name, emoji: c.item.emoji || "🍽️",
        categoryId: c.cat.id, categoryShort: c.cat.short || c.cat.label, group: c.item.group || "",
        kcal: s.cKcal, kcalLabel: comma(s.cKcal) + "kcal", priceLabel: priceLabel(c.item),
        carb: raw.carb, sugarG: raw.sugar, sodiumMg: raw.sodium, protein: c.data.protein,
        level: c.level, levelLabel: info.label, risk: info.risk, emoji: info.emoji, tone: info.tone,
        deltas: deltas, sameGroup: !!s.sameGroup, sharedTags: s.shared,
        reasons: reasons,
        reasonLine: reasons.slice(0, 3).join(" · ")
      };
    });
  }

  function spikeCheck(menuId) {
    var data = spikeFactorsOf(menuId);
    if (!data) return null;
    var cat = data.found.category, item = data.found.item;
    var factors = spikeFactorList(data.raw);
    var level = spikeOverallLevel(factors);
    var info = spikeLevelInfo(level);
    var flagged = factors.filter(function (f) { return f.level === level; }).map(function (f) { return f.label; });
    var headline = level === "low"
      ? "낮음 — 탄수·당류·나트륨 모두 초록"
      : info.risk + " — " + flagged.join(" · ") + " " + info.label;
    var kcalRange = item.kcal || [0, 0];
    var kcal = Math.round((kcalRange[0] + kcalRange[1]) / 2);
    var check = {
      id: item.id, name: item.name, emoji: item.emoji || "🍽️",
      categoryId: cat.id, categoryLabel: cat.label, categoryShort: cat.short || cat.label,
      group: item.group || "", kcal: kcal, kcalLabel: comma(kcal) + "kcal",
      priceLabel: priceLabel(item), protein: data.protein, carb: data.raw.carb, fat: data.fat,
      sugarG: data.raw.sugar, sodiumMg: data.raw.sodium,
      factors: factors, level: level, levelLabel: info.label, risk: info.risk, emoji: info.emoji, tone: info.tone,
      headline: headline, score: spikeScore(data.raw)
    };
    check.order = [
      "채소·나물 같은 식이섬유 반찬 먼저",
      "고기·두부·달걀 같은 단백질 다음",
      "밥·면·빵 같은 탄수화물은 마지막에"
    ];
    check.tips = spikeTipsFor(check, item);
    check.alternatives = spikeAlternatives(menuId, 3);
    return check;
  }

  function spikeText(check, url) {
    if (!check) return "";
    var lines = ["🩺 오늘수저 혈당·나트륨 스파이크 체크 — " + check.name + " (" + check.categoryShort + " · " + check.group + ")", ""];
    lines.push(check.emoji + " 스파이크 위험 " + check.headline);
    lines.push("• " + check.factors.map(function (f) {
      return f.label + " " + comma(f.value) + f.unit + " " + f.emoji + " " + f.levelLabel;
    }).join(" · "));
    lines.push("• 식사 순서: " + check.order.join(" → "));
    check.tips.forEach(function (t) { lines.push("• " + t); });
    if (check.alternatives.length) {
      lines.push("• 저당·저염 대체: " + check.alternatives.map(function (a) {
        return a.emoji + " " + a.name + "(" + a.group + " · " + a.kcalLabel + " · 나트륨 " + comma(a.sodiumMg) + "mg)";
      }).join(", "));
    } else {
      lines.push("• 대체 추천: 지금 메뉴가 이미 초록 구간이라 그대로 드셔도 괜찮아요.");
    }
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 직장인 가성비 점심 & 도시락 구독 비교기 (office 모드) ----------
     월 출근일수·현재 1끼 평균 점심값과 도시락 지참 횟수를 넣으면
     ① 외식 위주(기준) ② 편의점·도시락 구독 혼합 ③ 도시락·밀프렙 지참의
     월·연간 식비와 절약액(손익)을 계산합니다. 바깥 가격은 2026년 수도권 대략 가정치. */
  var OFFICE_TYPES = [
    { id: "delivery", label: "배달", emoji: "🛵", avg: 15000 },
    { id: "eatout", label: "외식", emoji: "🍽️", avg: 13000 },
    { id: "cafeteria", label: "구내식당", emoji: "🏢", avg: 6500 },
    { id: "cvs", label: "편의점", emoji: "🏪", avg: 5500 }
  ];
  var OFFICE_PREPS = [
    { id: 2, label: "주 2회" },
    { id: 3, label: "주 3회" }
  ];
  var OFFICE_BUDGETS = [
    { id: "6000", label: "6,000원 이하", max: 6000 },
    { id: "8000", label: "8,000원 이하", max: 8000 },
    { id: "10000", label: "1만 원 이하", max: 10000 },
    { id: "12000", label: "1.2만 원 이하", max: 12000 }
  ];
  var OFFICE_ASSUME = {
    cvsMeal: 5500,     /* 편의점 조합 1끼 */
    subMeal: 7500,     /* 도시락 정기구독 1끼 */
    mixCvsDays: 3,     /* 주 5일 중 편의점 3일 */
    mixSubDays: 2,     /* 주 5일 중 구독 도시락 2일 */
    prepMeal: 3600,    /* 밀프렙 재료비 1끼(가성비 한식 기준) */
    hourly: 10700      /* 2027 최저시급(고용노동부고시 제2026-60호) */
  };
  var OFFICE_LIMITS = { days: { min: 1, max: 31 }, avg: { min: 1000, max: 50000 } };
  var OFFICE_DEFAULTS = { days: 20, type: "eatout", avg: 13000, prep: 2, budget: "10000" };

  function officeTypeById(id) {
    for (var i = 0; i < OFFICE_TYPES.length; i++) if (OFFICE_TYPES[i].id === id) return OFFICE_TYPES[i];
    return null;
  }

  function officePrepById(id) {
    var n = Number(id);
    for (var i = 0; i < OFFICE_PREPS.length; i++) if (OFFICE_PREPS[i].id === n) return OFFICE_PREPS[i];
    return null;
  }

  function officeBudgetById(id) {
    var s = String(id == null ? "" : id);
    for (var i = 0; i < OFFICE_BUDGETS.length; i++) if (OFFICE_BUDGETS[i].id === s) return OFFICE_BUDGETS[i];
    return null;
  }

  function officeParseNum(raw) {
    if (typeof raw === "number") return isFinite(raw) ? Math.round(raw) : NaN;
    var s = String(raw == null ? "" : raw).trim();
    if (!s) return NaN;
    var digits = s.replace(/[^0-9]/g, "");
    if (!digits) return NaN;
    return parseInt(digits, 10);
  }

  function officeNormalize(input) {
    var o = input || {};
    var typeId = officeTypeById(o.type) ? o.type : OFFICE_DEFAULTS.type;
    var type = officeTypeById(typeId);
    var days = officeParseNum(o.days);
    if (isNaN(days)) days = OFFICE_DEFAULTS.days;
    if (days < OFFICE_LIMITS.days.min) days = OFFICE_LIMITS.days.min;
    if (days > OFFICE_LIMITS.days.max) days = OFFICE_LIMITS.days.max;
    var avg = officeParseNum(o.avg);
    if (isNaN(avg)) avg = type.avg;
    if (avg < OFFICE_LIMITS.avg.min) avg = OFFICE_LIMITS.avg.min;
    if (avg > OFFICE_LIMITS.avg.max) avg = OFFICE_LIMITS.avg.max;
    var prep = officePrepById(o.prep) ? Number(o.prep) : OFFICE_DEFAULTS.prep;
    var budget = officeBudgetById(o.budget) ? String(o.budget) : OFFICE_DEFAULTS.budget;
    return { days: days, type: typeId, avg: avg, prep: prep, budget: budget };
  }

  /* 한 칸을 바꿀 때: 비운 칸은 이전 값을 유지하고 범위 안으로 맞춥니다. */
  function officeClampField(field, raw, base) {
    var cur = officeNormalize(base);
    if (field !== "days" && field !== "avg") return cur;
    var n = officeParseNum(raw);
    if (isNaN(n)) return cur;
    var lim = OFFICE_LIMITS[field];
    if (n < lim.min) n = lim.min;
    if (n > lim.max) n = lim.max;
    cur[field] = n;
    return cur;
  }

  function officeCalc(input) {
    var o = officeNormalize(input);
    var a = OFFICE_ASSUME;
    var type = officeTypeById(o.type);
    var n = o.days;
    var base = n * o.avg;
    var mixPerMeal = (a.mixCvsDays * a.cvsMeal + a.mixSubDays * a.subMeal) / 5;
    var mix = Math.round(n * mixPerMeal);
    var prepPerMeal = (o.prep / 5) * a.prepMeal + (1 - o.prep / 5) * o.avg;
    var prep = Math.round(n * prepPerMeal);
    var scenarios = [
      { id: "eatout", no: "①", emoji: "🍽️", label: "외식 위주", perMeal: o.avg,
        monthly: base, yearly: base * 12,
        detail: "지금 그대로 · 1끼 " + comma(o.avg) + "원(" + type.label + ")",
        monthlyDiff: 0, yearlyDiff: 0, savedPct: 0 },
      { id: "mix", no: "②", emoji: "🏪", label: "편의점·도시락 구독 혼합", perMeal: Math.round(mixPerMeal),
        monthly: mix, yearly: mix * 12,
        detail: "주 5일 중 편의점 " + a.mixCvsDays + "일(" + comma(a.cvsMeal) + "원) + 구독 도시락 " + a.mixSubDays + "일(" + comma(a.subMeal) + "원)",
        monthlyDiff: base - mix, yearlyDiff: (base - mix) * 12,
        savedPct: base ? Math.round(((base - mix) / base) * 100) : 0 },
      { id: "prep", no: "③", emoji: "🍱", label: "도시락·밀프렙 지참 (주 " + o.prep + "회)", perMeal: Math.round(prepPerMeal),
        monthly: prep, yearly: prep * 12,
        detail: "밀프렙 " + comma(a.prepMeal) + "원/끼 × 주 " + o.prep + "회 + 나머지 " + (5 - o.prep) + "일 " + type.label + "(" + comma(o.avg) + "원)",
        monthlyDiff: base - prep, yearlyDiff: (base - prep) * 12,
        savedPct: base ? Math.round(((base - prep) / base) * 100) : 0 }
    ];
    var best = scenarios[0];
    scenarios.forEach(function (s) { if (s.monthly < best.monthly) best = s; });
    var bestDiff = best.monthlyDiff;
    var hoursYearly = bestDiff > 0 ? Math.round((best.yearlyDiff / a.hourly) * 10) / 10 : 0;
    var headline = bestDiff > 0
      ? best.no + " " + best.label + " — 월 " + comma(bestDiff) + "원 · 연 " + comma(best.yearlyDiff) + "원 절약"
      : "지금 방식(① 외식 위주)이 가장 저렴해요 — 월 " + comma(base) + "원";
    return {
      input: o, type: type, prep: officePrepById(o.prep), budget: officeBudgetById(o.budget),
      scenarios: scenarios, bestId: best.id, bestDiff: bestDiff, bestYearly: best.yearlyDiff,
      hoursYearly: hoursYearly, headline: headline,
      baseMonthly: base, baseYearly: base * 12,
      mixPerMeal: Math.round(mixPerMeal), prepPerMeal: Math.round(prepPerMeal)
    };
  }

  /* 예산 안의 점심 메뉴 92종을 1,000원당 칼로리 + 단백질 가중치로 줄 세웁니다. */
  function officeValuePool(budgetId) {
    var b = officeBudgetById(budgetId) || officeBudgetById(OFFICE_DEFAULTS.budget);
    var rows = [];
    itemsOf("lunch").forEach(function (it) {
      var price = it.price || [0, 0];
      var mid = (price[0] + price[1]) / 2;
      if (!mid || mid > b.max) return;
      var n = nutritionForMenu(it.id) || [0, 0, 0];
      var kcalRange = it.kcal || [0, 0];
      var kcal = Math.round((kcalRange[0] + kcalRange[1]) / 2);
      var kcalPer1000 = Math.round((kcal / mid) * 1000);
      var proteinPer1000 = Math.round((n[0] / mid) * 1000 * 10) / 10;
      rows.push({
        id: it.id, name: it.name, emoji: it.emoji || "🍽️", group: it.group || "",
        priceLabel: priceLabel(it), priceMid: Math.round(mid), kcal: kcal,
        protein: n[0], carb: n[1], kcalPer1000: kcalPer1000, proteinPer1000: proteinPer1000,
        valueScore: Math.round((kcalPer1000 + proteinPer1000 * 3) * 10) / 10,
        budgetId: b.id, budgetLabel: b.label
      });
    });
    rows.sort(function (a, b2) {
      if (b2.valueScore !== a.valueScore) return b2.valueScore - a.valueScore;
      if (b2.protein !== a.protein) return b2.protein - a.protein;
      if (a.priceMid !== b2.priceMid) return a.priceMid - b2.priceMid;
      return a.id < b2.id ? -1 : (a.id > b2.id ? 1 : 0);
    });
    return rows;
  }

  function officeValueMenus(budgetId, limit) {
    return officeValuePool(budgetId).slice(0, limit || 5);
  }

  function officePickValue(budgetId, rand, avoidId) {
    var pool = officeValuePool(budgetId).slice(0, 10);
    if (!pool.length) return null;
    var filtered = pool.filter(function (r) { return r.id !== avoidId; });
    if (!filtered.length) filtered = pool;
    var r = typeof rand === "function" ? rand() : Math.random();
    if (!(r >= 0 && r < 1)) r = 0;
    var idx = Math.min(filtered.length - 1, Math.floor(r * filtered.length));
    return filtered[idx];
  }

  function officeAssumptionsText() {
    var a = OFFICE_ASSUME;
    return "가정: 편의점 조합 1끼 " + comma(a.cvsMeal) + "원 · 도시락 구독 1끼 " + comma(a.subMeal) +
      "원(②는 주 3일 편의점 + 2일 구독) · 밀프렙 재료비 1끼 " + comma(a.prepMeal) +
      "원 · 최저시급 " + comma(a.hourly) + "원 기준.";
  }

  function officeText(calc, picked, url) {
    if (!calc) return "";
    var o = calc.input;
    var lines = ["💼 오늘수저 직장인 점심 비교 — 월 출근 " + o.days + "일 · 현재 1끼 " + comma(o.avg) + "원(" + calc.type.label + ")", ""];
    calc.scenarios.forEach(function (s) {
      var diff = s.id === "eatout"
        ? "기준"
        : (s.monthlyDiff > 0
          ? "월 " + comma(s.monthlyDiff) + "원 절약 (" + s.savedPct + "%)"
          : (s.monthlyDiff < 0 ? "월 " + comma(-s.monthlyDiff) + "원 더 듦" : "차이 없음"));
      lines.push("• " + s.no + " " + s.label + ": 월 " + comma(s.monthly) + "원 · 연 " + comma(s.yearly) + "원 — " + diff);
    });
    lines.push("• 손익: " + calc.headline + (calc.bestDiff > 0 ? " (최저시급 기준 연 약 " + calc.hoursYearly + "시간어치)" : ""));
    if (picked) {
      lines.push("• 오늘의 가성비 점심: " + picked.emoji + " " + picked.name + " (" + picked.group + " · 약 " + comma(picked.priceMid) +
        "원 · 약 " + comma(picked.kcal) + "kcal · 단백질 " + picked.protein + "g · 1,000원당 " + picked.kcalPer1000 + "kcal)");
    }
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 주간 7일 식단 · 장보기 자동 플래너 (weekplan 모드) ----------
     기존 273종 데이터(가격·칼로리·태그·식사 형태)와 NUTRITION_DATA·SHOPPING_DATA를
     그대로 씁니다. 식사 형태(점심만 / 점심+저녁)·선호 스타일(가성비 / 다이어트 /
     집밥·밀프렙 / 골고루)·주간 식비 예산을 받아 월~일 7일 치 식단을 겹치지 않게
     짭니다. 예산은 가격 범위 중간값 기준으로, 예산 안에서 고를 수 있으면 합계가
     예산을 넘지 않게 고르고, 불가능하면 가장 저렴한 조합을 짜고 초과액을 보여 줍니다.
     기존 '주간 식단'(weekly · 5일/7일 · 점심 또는 저녁)과는 별도의 함수입니다. */
  var WEEKPLAN_MEALS = [
    { id: "lunch", label: "점심만", mealsPerDay: 1 },
    { id: "both", label: "점심+저녁", mealsPerDay: 2 }
  ];
  var WEEKPLAN_STYLES = [
    { id: "value", label: "가성비", emoji: "💰", desc: "1인분 중간 가격 1만 원 이하 위주" },
    { id: "diet", label: "다이어트", emoji: "🥗", desc: "다이어트·가벼운 태그 메뉴 위주" },
    { id: "home", label: "집밥·밀프렙", emoji: "🍱", desc: "🏠 집밥·간편 메뉴 위주" },
    { id: "balanced", label: "골고루", emoji: "🍽️", desc: "종류·가격 가리지 않고 골고루" }
  ];
  var WEEKPLAN_BUDGETS = [
    { id: "50000", label: "5만 원", value: 50000 },
    { id: "80000", label: "8만 원", value: 80000 },
    { id: "120000", label: "12만 원", value: 120000 },
    { id: "150000", label: "15만 원", value: 150000 }
  ];
  var WEEKPLAN_BUDGET_LIMITS = { min: 10000, max: 500000 };
  var WEEKPLAN_DEFAULTS = { meal: "both", style: "balanced", budget: 120000 };
  var WEEKPLAN_VALUE_CAP = 10000;

  function weekplanMealById(id) {
    for (var i = 0; i < WEEKPLAN_MEALS.length; i++) if (WEEKPLAN_MEALS[i].id === id) return WEEKPLAN_MEALS[i];
    return null;
  }

  function weekplanStyleById(id) {
    for (var i = 0; i < WEEKPLAN_STYLES.length; i++) if (WEEKPLAN_STYLES[i].id === id) return WEEKPLAN_STYLES[i];
    return null;
  }

  function weekplanParseBudget(raw) {
    if (typeof raw === "number") return isFinite(raw) ? Math.round(raw) : NaN;
    var s = String(raw == null ? "" : raw).trim();
    if (!s) return NaN;
    var digits = s.replace(/[^0-9]/g, "");
    if (!digits) return NaN;
    return parseInt(digits, 10);
  }

  function weekplanNormalize(opts) {
    var o = opts || {};
    var meal = weekplanMealById(o.meal) ? o.meal : WEEKPLAN_DEFAULTS.meal;
    var style = weekplanStyleById(o.style) ? o.style : WEEKPLAN_DEFAULTS.style;
    var budget = weekplanParseBudget(o.budget);
    if (isNaN(budget)) budget = WEEKPLAN_DEFAULTS.budget;
    if (budget < WEEKPLAN_BUDGET_LIMITS.min) budget = WEEKPLAN_BUDGET_LIMITS.min;
    if (budget > WEEKPLAN_BUDGET_LIMITS.max) budget = WEEKPLAN_BUDGET_LIMITS.max;
    return { meal: meal, style: style, budget: budget };
  }

  /* 한 칸을 바꿀 때: 비운 칸은 이전 값을 유지하고 범위 안으로 맞춥니다. */
  function weekplanClampField(field, raw, base) {
    var cur = weekplanNormalize(base);
    if (field !== "budget") return cur;
    var n = weekplanParseBudget(raw);
    if (isNaN(n)) return cur;
    if (n < WEEKPLAN_BUDGET_LIMITS.min) n = WEEKPLAN_BUDGET_LIMITS.min;
    if (n > WEEKPLAN_BUDGET_LIMITS.max) n = WEEKPLAN_BUDGET_LIMITS.max;
    cur.budget = n;
    return cur;
  }

  /* 스타일 조건: 가성비(1인분 중간 가격 1만 원 이하) / 다이어트(가벼운 태그) /
     집밥·밀프렙(form=home) / 골고루(전체) */
  function weekplanStyleMatch(item, style) {
    if (!item) return false;
    if (style === "value") {
      var mid = priceMid(item);
      return mid > 0 && mid <= WEEKPLAN_VALUE_CAP;
    }
    if (style === "diet") {
      var tags = item.tags || [];
      return tags.indexOf("다이어트/가벼운") > -1 || tags.indexOf("가벼움") > -1 || item.group === "가벼운 한 끼";
    }
    if (style === "home") return item.form === "home";
    return true;
  }

  /* 점심 슬롯은 점심 92종, 점심+저녁이면 저녁 슬롯은 저녁 79종 + 점심 92종에서 고릅니다. */
  function weekplanPools(opts) {
    var o = weekplanNormalize(opts);
    var ex = (opts && opts.excludeIds) || [];
    function ok(it) { return weekplanStyleMatch(it, o.style) && ex.indexOf(it.id) === -1; }
    var lunch = itemsOf("lunch").filter(ok);
    var dinner = [];
    if (o.meal === "both") {
      var seen = {};
      itemsOf("dinner").concat(itemsOf("lunch")).forEach(function (it) {
        if (seen[it.id] || !ok(it)) return;
        seen[it.id] = 1;
        dinner.push(it);
      });
    }
    return { lunch: lunch, dinner: dinner };
  }

  function weekplanSortByPrice(items) {
    return (items || []).slice().sort(function (a, b) {
      var d = priceMid(a) - priceMid(b);
      if (d) return d;
      return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0);
    });
  }

  /* 남은 슬롯(점심 remL · 저녁 remD)을 채우는 최소 비용. 이미 쓴 메뉴(used)는 뺍니다. */
  function weekplanMinCost(remL, remD, used, sortedL, sortedD) {
    var total = 0, taken = {}, i, needL = remL, needD = remD;
    for (i = 0; i < sortedL.length && needL > 0; i++) {
      var it = sortedL[i];
      if (used[it.id] || taken[it.id]) continue;
      taken[it.id] = 1;
      total += priceMid(it);
      needL--;
    }
    if (needL > 0) return Infinity;
    for (i = 0; i < sortedD.length && needD > 0; i++) {
      var it2 = sortedD[i];
      if (used[it2.id] || taken[it2.id]) continue;
      taken[it2.id] = 1;
      total += priceMid(it2);
      needD--;
    }
    if (needD > 0) return Infinity;
    return total;
  }

  /* 슬롯 순서(점심 → 저녁)대로, 남은 예산 안에서 고를 수 있을 때만 후보를 골라
     예산을 넘지 않게 짭니다. 예산이 너무 빡빡하면 가장 저렴한 조합으로 채웁니다.
     같은 음식 그룹(group)이 겹치지 않게 먼저 시도하고, avoidIds(다시 짜기 전 메뉴)는
     피하는 쪽을 우선합니다. */
  function weekplanPickSequence(pools, slotTypes, budget, rng, baseUsed, avoidIds) {
    var sortedL = weekplanSortByPrice(pools.lunch);
    var sortedD = weekplanSortByPrice(pools.dinner);
    var rngFn = typeof rng === "function" ? rng : Math.random;
    var randL = shuffle(pools.lunch, rngFn);
    var randD = slotTypes.indexOf("dinner") > -1 ? shuffle(pools.dinner, rngFn) : [];
    var used = {}, usedGroup = {}, avoid = {};
    Object.keys(baseUsed || {}).forEach(function (id) { used[id] = 1; });
    (avoidIds || []).forEach(function (id) { avoid[id] = 1; });
    var remL = 0, remD = 0;
    slotTypes.forEach(function (t) { if (t === "lunch") remL++; else remD++; });
    var minTotal = weekplanMinCost(remL, remD, used, sortedL, sortedD);
    var feasibleBudget = isFinite(minTotal) && minTotal <= budget + 1e-9;
    var remaining = feasibleBudget ? budget : 0;
    var picked = [];
    for (var s = 0; s < slotTypes.length; s++) {
      var type = slotTypes[s];
      if (type === "lunch") remL--; else remD--;
      var pool = type === "lunch" ? randL : randD;
      var chosen = null;
      if (feasibleBudget) {
        for (var pass = 0; pass < 3 && !chosen; pass++) {
          for (var i = 0; i < pool.length; i++) {
            var it = pool[i];
            if (used[it.id]) continue;
            if (pass === 0 && (usedGroup[it.group] || avoid[it.id])) continue;
            if (pass === 1 && avoid[it.id]) continue;
            used[it.id] = 1;
            var rest = weekplanMinCost(remL, remD, used, sortedL, sortedD);
            delete used[it.id];
            if (priceMid(it) + rest <= remaining + 1e-9) { chosen = it; break; }
          }
        }
      }
      if (!chosen) {
        var sorted = type === "lunch" ? sortedL : sortedD;
        var j;
        for (j = 0; j < sorted.length && !chosen; j++) {
          if (!used[sorted[j].id] && !avoid[sorted[j].id]) chosen = sorted[j];
        }
        for (j = 0; j < sorted.length && !chosen; j++) {
          if (!used[sorted[j].id]) chosen = sorted[j];
        }
        for (j = 0; j < pool.length && !chosen; j++) {
          if (!used[pool[j].id]) chosen = pool[j];
        }
      }
      if (chosen) {
        used[chosen.id] = 1;
        usedGroup[chosen.group] = 1;
        remaining -= priceMid(chosen);
      }
      picked.push(chosen || null);
    }
    return { picks: picked, overBudget: !feasibleBudget };
  }

  function weekplanItemLine(it) {
    if (!it) return "(후보 부족)";
    return (it.emoji ? it.emoji + " " : "") + it.name + " (" + it.group + " · " + priceLabel(it) + " · " + kcalLabel(it) + ")";
  }

  /* 7일 식단 요약: 채운 끼니 수, 1주 예상 식비(최소~최대·평균), 한 끼·하루 평균 칼로리,
     평균 단백질, 예산 대비 남은 금액(음수면 초과)을 계산합니다. */
  function weekplanSummary(plan) {
    var days = plan.days || [];
    var filled = 0, totalMin = 0, totalMax = 0, kcalSum = 0, protSum = 0, protN = 0;
    var filledDays = 0, dayKcalSum = 0;
    days.forEach(function (d) {
      var dayHas = false, dayKcal = 0;
      (d.items || []).forEach(function (it) {
        if (!it) return;
        filled++;
        dayHas = true;
        if (it.price && it.price.length >= 2) {
          totalMin += it.price[0];
          totalMax += it.price[1];
        }
        if (it.kcal && it.kcal.length >= 2) {
          var km = (it.kcal[0] + it.kcal[1]) / 2;
          kcalSum += km;
          dayKcal += km;
        }
        var n = nutritionForMenu(it.id);
        if (n) { protSum += n[0]; protN++; }
      });
      if (dayHas) { filledDays++; dayKcalSum += dayKcal; }
    });
    var perDay = plan.meal === "both" ? 2 : 1;
    plan.count = filled;
    plan.needed = days.length * perDay;
    plan.shortfall = Math.max(0, plan.needed - filled);
    plan.filledDays = filledDays;
    plan.totalMin = Math.round(totalMin);
    plan.totalMax = Math.round(totalMax);
    plan.totalMid = Math.round((totalMin + totalMax) / 2);
    plan.avgKcal = filled ? Math.round(kcalSum / filled / 10) * 10 : 0;
    plan.dayAvgKcal = filledDays ? Math.round(dayKcalSum / filledDays / 10) * 10 : 0;
    plan.avgProtein = protN ? Math.round(protSum / protN) : 0;
    var budget = plan.budget || 0;
    plan.budgetLeft = budget - plan.totalMid;
    plan.withinBudget = filled > 0 && plan.shortfall === 0 && plan.totalMid <= budget;
    return plan;
  }

  function weekplanPlan(opts, now, rng) {
    var o = weekplanNormalize(opts);
    var dates = weeklyDates(now, 7);
    var pools = weekplanPools({ meal: o.meal, style: o.style, excludeIds: opts && opts.excludeIds });
    var slotTypes = [];
    for (var d = 0; d < 7; d++) {
      slotTypes.push("lunch");
      if (o.meal === "both") slotTypes.push("dinner");
    }
    var sel = weekplanPickSequence(pools, slotTypes, o.budget, rng, {}, []);
    var days = dates.map(function (dd) {
      return { day: dd.label, monthDay: dd.monthDay, lunch: null, dinner: null, items: [] };
    });
    var idx = 0;
    days.forEach(function (day) {
      if (slotTypes[idx] === "lunch") { day.lunch = sel.picks[idx] || null; idx++; }
      if (o.meal === "both" && slotTypes[idx] === "dinner") { day.dinner = sel.picks[idx] || null; idx++; }
      day.items = [day.lunch, day.dinner].filter(function (x) { return !!x; });
    });
    return weekplanSummary({
      label: weekLabel(now),
      range: dates[0].monthDay + "~" + dates[dates.length - 1].monthDay,
      days: days,
      meal: o.meal,
      mealLabel: weekplanMealById(o.meal).label,
      style: o.style,
      styleLabel: weekplanStyleById(o.style).label,
      budget: o.budget,
      dayCount: 7,
      redrawn: -1
    });
  }

  /* 하루만 다시 짜기: 다른 날과 겹치지 않게, 남은 예산 안에서 그 날의 끼니를 다시 고릅니다. */
  function weekplanRedrawDay(plan, index, opts, rng) {
    if (!plan || !plan.days || index < 0 || index >= plan.days.length) return plan;
    var o = weekplanNormalize({
      meal: (opts && opts.meal) || plan.meal,
      style: (opts && opts.style) || plan.style,
      budget: (opts && opts.budget) || plan.budget
    });
    var pools = weekplanPools({ meal: o.meal, style: o.style, excludeIds: opts && opts.excludeIds });
    var used = {}, otherTotal = 0, avoidIds = [];
    plan.days.forEach(function (d, i) {
      if (i === index) {
        (d.items || []).forEach(function (it) { if (it) avoidIds.push(it.id); });
        return;
      }
      (d.items || []).forEach(function (it) {
        if (!it) return;
        used[it.id] = 1;
        otherTotal += priceMid(it);
      });
    });
    var slotTypes = o.meal === "both" ? ["lunch", "dinner"] : ["lunch"];
    var remainingBudget = Math.max(0, o.budget - otherTotal);
    var sel = weekplanPickSequence(pools, slotTypes, remainingBudget, rng, used, avoidIds);
    var cur = plan.days[index];
    var nextLunch = sel.picks[0] || cur.lunch || null;
    var nextDinner = o.meal === "both" ? (sel.picks[1] || cur.dinner || null) : null;
    var days = plan.days.map(function (d, i) {
      if (i !== index) return d;
      var items = [nextLunch, nextDinner].filter(function (x) { return !!x; });
      return { day: d.day, monthDay: d.monthDay, lunch: nextLunch, dinner: nextDinner, items: items };
    });
    return weekplanSummary({
      label: plan.label, range: plan.range, days: days,
      meal: o.meal, mealLabel: weekplanMealById(o.meal).label,
      style: o.style, styleLabel: weekplanStyleById(o.style).label,
      budget: o.budget, dayCount: 7, redrawn: index,
      changed: !(nextLunch === (cur.lunch || null) && nextDinner === (cur.dinner || null))
    });
  }

  function weekplanText(plan, url) {
    var p = plan || { days: [] };
    var lines = ["📅 오늘수저 7일 식단 플래너 — " + (p.label || "이번 주") + (p.range ? " (" + p.range + ")" : "")];
    lines.push("조건: " + (p.mealLabel || "") + " · " + (p.styleLabel || "") + " · 주간 예산 " + comma(p.budget || 0) + "원");
    lines.push("");
    (p.days || []).forEach(function (d) {
      if (p.meal === "both") {
        lines.push(d.day + " 점심: " + weekplanItemLine(d.lunch));
        lines.push(d.day + " 저녁: " + weekplanItemLine(d.dinner));
      } else {
        lines.push(d.day + ": " + weekplanItemLine(d.lunch));
      }
    });
    if (p.shortfall) lines.push("※ 조건에 맞는 후보가 적어 " + p.count + "끼만 채웠어요.");
    if (p.count) {
      lines.push("");
      lines.push("• 1주 예상 식비: 약 " + comma(p.totalMin) + "~" + comma(p.totalMax) +
        "원 (평균 " + comma(p.totalMid) + "원)");
      lines.push("• 주간 예산 " + comma(p.budget) + "원 → " +
        (p.budgetLeft >= 0 ? comma(p.budgetLeft) + "원 남음" : comma(-p.budgetLeft) + "원 초과"));
      lines.push("• 한 끼 평균 칼로리: 약 " + comma(p.avgKcal) + "kcal · 평균 단백질 " + p.avgProtein + "g" +
        (p.meal === "both" ? " · 하루 평균 약 " + comma(p.dayAvgKcal) + "kcal" : ""));
    }
    lines.push("");
    lines.push("🛒 장보기: ‘장보기 체크리스트에 담기’로 7일 재료를 한 번에 담을 수 있어요");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 배달앱 쿠폰 · 배달팁 실결제 역산기 (coupon 모드) ----------
     음식 가격·배달팁·포장 할인과 배달앱 쿠폰 최대 4장(정액 / 정률 %·최대 한도 /
     최소 주문금액 조건)을 받아, 쿠폰 없이 배달 · 쿠폰별 배달 · 최소주문 채우기 ·
     포장 주문을 모두 계산해 실결제 금액 순(같으면 할인율 큰 순)으로 줄 세웁니다.
     할인율은 ‘배달 기본(음식 가격 + 배달팁, 쿠폰 없음)’ 대비 절약 비율입니다. */
  var COUPON_DEFAULTS = {
    foodPrice: 15000, tip: 3000, pickupType: "amount", pickupValue: 2000,
    coupons: [
      { type: "amount", value: 3000, max: 0, minOrder: 15000 },
      { type: "percent", value: 10, max: 5000, minOrder: 18000 },
      { type: "amount", value: 5000, max: 0, minOrder: 20000 }
    ]
  };
  var COUPON_LIMITS = {
    foodPrice: { min: 1000, max: 500000 },
    tip: { min: 0, max: 20000 },
    pickupAmount: { min: 0, max: 200000 },
    pickupPercent: { min: 0, max: 100 },
    couponValue: { min: 0, max: 100000 },
    couponPercent: { min: 0, max: 100 },
    couponMax: { min: 0, max: 100000 },
    couponMinOrder: { min: 0, max: 500000 }
  };
  var COUPON_MAX_COUPONS = 4;
  var COUPON_TYPES = [
    { id: "amount", label: "정액" },
    { id: "percent", label: "정률" }
  ];

  function couponParseNum(raw) {
    if (typeof raw === "number") return isFinite(raw) ? Math.round(raw) : NaN;
    var s = String(raw == null ? "" : raw).trim();
    if (!s) return NaN;
    var digits = s.replace(/[^0-9]/g, "");
    if (!digits) return NaN;
    return parseInt(digits, 10);
  }

  function couponClampNum(n, lo, hi) {
    if (n < lo) n = lo;
    if (n > hi) n = hi;
    return n;
  }

  function couponNormalizeCoupon(raw) {
    var c = raw || {};
    var type = c.type === "percent" ? "percent" : "amount";
    var value = couponParseNum(c.value);
    if (isNaN(value)) value = 0;
    var max = couponParseNum(c.max);
    if (isNaN(max)) max = 0;
    var minOrder = couponParseNum(c.minOrder);
    if (isNaN(minOrder)) minOrder = 0;
    if (type === "percent") {
      value = couponClampNum(value, COUPON_LIMITS.couponPercent.min, COUPON_LIMITS.couponPercent.max);
      max = couponClampNum(max, COUPON_LIMITS.couponMax.min, COUPON_LIMITS.couponMax.max);
    } else {
      value = couponClampNum(value, COUPON_LIMITS.couponValue.min, COUPON_LIMITS.couponValue.max);
      max = 0;
    }
    minOrder = couponClampNum(minOrder, COUPON_LIMITS.couponMinOrder.min, COUPON_LIMITS.couponMinOrder.max);
    return { type: type, value: value, max: max, minOrder: minOrder };
  }

  function couponNormalize(opts) {
    var o = opts || {};
    var food = couponParseNum(o.foodPrice);
    if (isNaN(food)) food = COUPON_DEFAULTS.foodPrice;
    food = couponClampNum(food, COUPON_LIMITS.foodPrice.min, COUPON_LIMITS.foodPrice.max);
    var tip = couponParseNum(o.tip);
    if (isNaN(tip)) tip = COUPON_DEFAULTS.tip;
    tip = couponClampNum(tip, COUPON_LIMITS.tip.min, COUPON_LIMITS.tip.max);
    var pickupType = o.pickupType === "percent" ? "percent" : "amount";
    var pv = couponParseNum(o.pickupValue);
    if (isNaN(pv)) pv = COUPON_DEFAULTS.pickupValue;
    var pvLim = pickupType === "percent" ? COUPON_LIMITS.pickupPercent : COUPON_LIMITS.pickupAmount;
    pv = couponClampNum(pv, pvLim.min, pvLim.max);
    var rawList = Array.isArray(o.coupons) ? o.coupons : COUPON_DEFAULTS.coupons;
    var coupons = rawList.slice(0, COUPON_MAX_COUPONS).map(couponNormalizeCoupon);
    return { foodPrice: food, tip: tip, pickupType: pickupType, pickupValue: pv, coupons: coupons };
  }

  /* 한 칸을 바꿀 때: 비운 칸은 이전 값을 유지하고 범위 안으로 맞춥니다. */
  function couponClampField(field, raw, base) {
    var cur = couponNormalize(base);
    var n = couponParseNum(raw);
    if (isNaN(n)) return cur;
    if (field === "foodPrice") {
      cur.foodPrice = couponClampNum(n, COUPON_LIMITS.foodPrice.min, COUPON_LIMITS.foodPrice.max);
    } else if (field === "tip") {
      cur.tip = couponClampNum(n, COUPON_LIMITS.tip.min, COUPON_LIMITS.tip.max);
    } else if (field === "pickupValue") {
      var lim = cur.pickupType === "percent" ? COUPON_LIMITS.pickupPercent : COUPON_LIMITS.pickupAmount;
      cur.pickupValue = couponClampNum(n, lim.min, lim.max);
    }
    return cur;
  }

  function couponClampCouponField(index, field, raw, base) {
    var cur = couponNormalize(base);
    var i = parseInt(index, 10);
    if (!(i >= 0 && i < cur.coupons.length)) return cur;
    if (field !== "value" && field !== "max" && field !== "minOrder") return cur;
    var n = couponParseNum(raw);
    if (isNaN(n)) return cur;
    var c = cur.coupons[i];
    if (field === "value") {
      var lv = c.type === "percent" ? COUPON_LIMITS.couponPercent : COUPON_LIMITS.couponValue;
      c.value = couponClampNum(n, lv.min, lv.max);
    } else if (field === "max") {
      c.max = c.type === "percent" ? couponClampNum(n, COUPON_LIMITS.couponMax.min, COUPON_LIMITS.couponMax.max) : 0;
    } else {
      c.minOrder = couponClampNum(n, COUPON_LIMITS.couponMinOrder.min, COUPON_LIMITS.couponMinOrder.max);
    }
    return cur;
  }

  /* 쿠폰 할인액: 정액은 그 금액, 정률은 주문 금액×%를 원 미만 버림한 뒤 최대 한도를 씌웁니다. */
  function couponDiscountFor(coupon, subtotal) {
    if (!coupon) return 0;
    var sub = Math.max(0, Math.round(subtotal || 0));
    var d;
    if (coupon.type === "percent") {
      d = Math.floor(sub * coupon.value / 100);
      if (coupon.max > 0) d = Math.min(d, coupon.max);
    } else {
      d = coupon.value;
    }
    if (d < 0) d = 0;
    if (d > sub) d = sub;
    return d;
  }

  function couponLabel(coupon) {
    var c = coupon || {};
    var head = c.type === "percent"
      ? ("정률 " + c.value + "%" + (c.max > 0 ? " · 최대 " + comma(c.max) + "원" : ""))
      : ("정액 " + comma(c.value) + "원");
    return head + " · " + (c.minOrder > 0 ? "최소주문 " + comma(c.minOrder) + "원" : "최소주문 없음");
  }

  function couponCalc(opts) {
    var i = couponNormalize(opts);
    var reference = i.foodPrice + i.tip;
    var options = [];
    options.push({
      key: "none", kind: "delivery", couponIndex: -1, couponLabel: "",
      label: "쿠폰 없이 배달", extra: 0, subtotal: i.foodPrice, tip: i.tip, discount: 0,
      total: reference, fill: false,
      note: "쿠폰 없이 음식 " + comma(i.foodPrice) + "원 + 배달팁 " + comma(i.tip) + "원"
    });
    i.coupons.forEach(function (c, idx) {
      if (c.value <= 0) return; /* 할인 0원 쿠폰은 후보에서 뺍니다 */
      var lab = couponLabel(c);
      if (i.foodPrice >= c.minOrder) {
        var d = couponDiscountFor(c, i.foodPrice);
        options.push({
          key: "coupon-" + idx, kind: "delivery", couponIndex: idx, couponLabel: lab,
          label: "배달 + 쿠폰 " + (idx + 1), extra: 0, subtotal: i.foodPrice, tip: i.tip,
          discount: d, total: i.foodPrice + i.tip - d, fill: false,
          note: (c.minOrder > 0 ? "최소주문 " + comma(c.minOrder) + "원 충족" : "최소주문 조건 없음") +
            " · 쿠폰 " + (idx + 1) + " " + lab
        });
      } else {
        var extra = c.minOrder - i.foodPrice;
        var d2 = couponDiscountFor(c, c.minOrder);
        options.push({
          key: "coupon-" + idx + "-fill", kind: "delivery", couponIndex: idx, couponLabel: lab,
          label: "최소주문 채우기 + 쿠폰 " + (idx + 1), extra: extra, subtotal: c.minOrder, tip: i.tip,
          discount: d2, total: c.minOrder + i.tip - d2, fill: true,
          note: "최소주문 " + comma(c.minOrder) + "원까지 " + comma(extra) + "원 부족 → " + comma(extra) +
            "원어치 더 담고 쿠폰 " + (idx + 1) + "(" + lab + ") 적용"
        });
      }
    });
    var pickupDiscount = i.pickupType === "percent"
      ? Math.floor(i.foodPrice * i.pickupValue / 100) : i.pickupValue;
    if (pickupDiscount > i.foodPrice) pickupDiscount = i.foodPrice;
    if (pickupDiscount < 0) pickupDiscount = 0;
    var pickupTotal = i.foodPrice - pickupDiscount;
    options.push({
      key: "pickup", kind: "pickup", couponIndex: -1, couponLabel: "포장 할인",
      label: "포장 주문", extra: 0, subtotal: i.foodPrice, tip: 0, discount: pickupDiscount,
      total: pickupTotal, fill: false,
      note: "포장 할인 " + comma(pickupDiscount) + "원 · 배달팁 0원"
    });
    options.forEach(function (o) {
      o.discountAmount = reference - o.total; /* 양수면 배달 기본(쿠폰 없음)보다 저렴 */
      o.discountRate = reference > 0 ? Math.round((o.discountAmount / reference) * 1000) / 10 : 0;
    });
    options.sort(function (a, b) {
      if (a.total !== b.total) return a.total - b.total;
      if (b.discountAmount !== a.discountAmount) return b.discountAmount - a.discountAmount;
      if (a.kind !== b.kind) return a.kind === "pickup" ? 1 : -1;
      return a.couponIndex - b.couponIndex;
    });
    options.forEach(function (o, idx) { o.rank = idx + 1; o.isBest = idx === 0; });
    var best = options[0];
    return {
      input: i, reference: reference, options: options, best: best,
      bestSaving: reference - best.total, bestRate: best.discountRate,
      couponCount: i.coupons.length
    };
  }

  function couponText(calc, url) {
    if (!calc) return "";
    var i = calc.input;
    var lines = ["🎟️ 오늘수저 배달 쿠폰·배달팁 실결제 비교", ""];
    lines.push("• 음식 " + comma(i.foodPrice) + "원 + 배달팁 " + comma(i.tip) + "원 = 배달 기본 " + comma(calc.reference) + "원");
    lines.push("• 포장 할인: " + (i.pickupType === "percent" ? "음식값의 " + i.pickupValue + "%" : comma(i.pickupValue) + "원"));
    lines.push("");
    calc.options.forEach(function (o, idx) {
      var rate = o.discountRate > 0 ? " (" + o.discountRate + "% 할인)"
        : (o.discountRate < 0 ? " (" + Math.abs(o.discountRate) + "% 더 듦)" : " (배달 기본과 같음)");
      lines.push((idx + 1) + ". " + o.label + " — " + comma(o.total) + "원" + rate);
      lines.push("   " + o.note);
    });
    lines.push("");
    lines.push("가장 싸게 먹는 방법: " + calc.best.label + " · " + comma(calc.best.total) + "원" +
      (calc.bestSaving > 0 ? " (배달 기본 대비 " + comma(calc.bestSaving) + "원 절약)" : ""));
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 냉장고 소비기한 · 장보기 주기 알림기 (expiry 모드) ----------
     EXPIRY_DATA의 자주 사는 재료 30종(냉장·냉동·실온 권장 소비기한·장보기 주기)을
     쓰고, 구매일과 보관 방법으로 권장 소비기한(D-day)과 남은 일수(초록 여유 /
     노랑 곧 만료 / 빨강 오늘·지남), 다음 장보기 D-day를 계산합니다. 등록해 둔 재료
     중 소비기한이 지나지 않은(dday >= 0) 재료의 냉장고 파먹기(LEFTOVER_DATA)
     재료 id를 모아, 지금 바로 만들 수 있는 레시피를 곧 만료 순으로 추천합니다. */
  var EXPIRY_SOON_DAYS = 3;
  var EXPIRY_MAX_ITEMS = 80;
  var EXPIRY_BACKUP_VERSION = 1;

  function expiryData() {
    return global.EXPIRY_DATA || { categories: [], storages: [], items: [] };
  }
  function expiryItems() { return expiryData().items || []; }
  function expiryCategories() { return expiryData().categories || []; }
  function expiryStorages() { return expiryData().storages || []; }
  function expiryItemById(id) {
    var list = expiryItems();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function expiryStorageById(id) {
    var list = expiryStorages();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function expiryStorageLabel(id) {
    var s = expiryStorageById(id);
    return s ? s.label : "";
  }
  function expiryCategoriesView() {
    return expiryCategories().map(function (c) {
      return { id: c.id, label: c.label, emoji: c.emoji || "", items: expiryItems().filter(function (it) { return it.cat === c.id; }) };
    });
  }

  /* 날짜는 "YYYY-MM-DD" 현지 날짜 키로 다루고, 날짜 차이는 UTC 일수로 계산합니다. */
  function expiryYmdValid(s) {
    if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var y = parseInt(s.slice(0, 4), 10), m = parseInt(s.slice(5, 7), 10), d = parseInt(s.slice(8, 10), 10);
    var dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }
  function expiryDateKey(now) {
    var d = toDate(now) || new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }
  function expiryYmdNumber(s) {
    if (!expiryYmdValid(s)) return NaN;
    var y = parseInt(s.slice(0, 4), 10), m = parseInt(s.slice(5, 7), 10), d = parseInt(s.slice(8, 10), 10);
    return Math.floor(Date.UTC(y, m - 1, d) / DAY);
  }
  function expiryDiffDays(from, to) {
    var a = expiryYmdNumber(from), b = expiryYmdNumber(to);
    if (isNaN(a) || isNaN(b)) return NaN;
    return b - a;
  }
  function expiryAddDays(s, n) {
    var num = expiryYmdNumber(s);
    if (isNaN(num)) return "";
    var d = new Date((num + (n || 0)) * DAY);
    return d.getUTCFullYear() + "-" + pad2(d.getUTCMonth() + 1) + "-" + pad2(d.getUTCDate());
  }
  function expiryMonthDay(s) {
    if (!expiryYmdValid(s)) return "";
    return parseInt(s.slice(5, 7), 10) + "월 " + parseInt(s.slice(8, 10), 10) + "일";
  }

  /* 보관 방법이 없거나 그 방법이 권장되지 않으면 기본 보관 방법 → 있는 첫 방법 순으로 고릅니다. */
  function expiryNormalizeStorage(days, def, storage) {
    var d = days || {};
    if (storage && d[storage] != null) return storage;
    if (def && d[def] != null) return def;
    var order = ["fridge", "freeze", "room"];
    for (var i = 0; i < order.length; i++) if (d[order[i]] != null) return order[i];
    return "fridge";
  }

  /* 저장값·입력값을 정리합니다. 프리셋 id는 EXPIRY_DATA에서 다시 채우고, 직접 추가는 이름·일수를 지킵니다. */
  function expiryNormalizeItem(raw, now) {
    if (!raw) return null;
    var today = expiryDateKey(now);
    if (typeof raw === "string") raw = { id: raw };
    var preset = expiryItemById(raw.id);
    if (preset) {
      var bought = expiryYmdValid(raw.bought) ? raw.bought : today;
      return {
        id: preset.id, label: preset.label, emoji: preset.emoji || "🥫", cat: preset.cat, lf: preset.lf || "",
        cycle: preset.cycle, days: preset.days, def: preset.def, tip: preset.tip || "", custom: false,
        bought: bought, storage: expiryNormalizeStorage(preset.days, preset.def, raw.storage)
      };
    }
    if (!raw.custom && !raw.name) return null;
    var name = String(raw.name == null ? "" : raw.name).trim().slice(0, 20);
    if (!name) return null;
    var st = (raw.storage === "freeze" || raw.storage === "room") ? raw.storage : "fridge";
    var daysObj = (raw.days && typeof raw.days === "object") ? raw.days : null;
    var n = daysObj ? parseInt(daysObj[st], 10) : parseInt(raw.days, 10);
    if (!isFinite(n)) n = 7;
    if (n < 1) n = 1;
    if (n > 365) n = 365;
    var days = { fridge: null, freeze: null, room: null };
    days[st] = n;
    var cyc = parseInt(raw.cycle, 10);
    if (!isFinite(cyc) || cyc < 1) cyc = Math.min(n, 30);
    if (cyc > 365) cyc = 365;
    return {
      id: String(raw.id || "").trim().slice(0, 40), custom: true, name: name, label: name,
      emoji: raw.emoji || "🧺", cat: "custom", lf: "", cycle: cyc,
      days: days, def: st, tip: "",
      bought: expiryYmdValid(raw.bought) ? raw.bought : today, storage: st
    };
  }

  function expiryNormalize(list, now) {
    var out = [], seen = {};
    (Array.isArray(list) ? list : []).forEach(function (raw) {
      var it = expiryNormalizeItem(raw, now);
      if (!it) return;
      var key = it.id || ("custom:" + it.name + "|" + it.bought);
      if (seen[key]) return;
      seen[key] = 1;
      out.push(it);
    });
    return out.slice(0, EXPIRY_MAX_ITEMS);
  }

  function expiryStatusKey(dday) {
    if (dday <= 0) return "red";
    if (dday <= EXPIRY_SOON_DAYS) return "yellow";
    return "green";
  }
  function expiryStatusLabel(dday) {
    if (dday < 0) return "지남";
    if (dday === 0) return "오늘까지";
    if (dday <= EXPIRY_SOON_DAYS) return "곧 만료";
    return "여유";
  }
  function expiryDDayLabel(dday) {
    if (dday > 0) return "D-" + dday;
    if (dday === 0) return "D-DAY";
    return "D+" + Math.abs(dday);
  }

  /* 목록 전체 계산: 재료마다 소비기한(D-day)·상태·다음 장보기 D-day를 붙이고
     빨강(오늘·지남) → 노랑(곧 만료) → 초록(여유) → 기한 임박 순으로 줄 세웁니다. */
  function expiryCalc(list, now) {
    var today = expiryDateKey(now);
    var items = expiryNormalize(list, now);
    var rows = [];
    items.forEach(function (it) {
      var stDays = it.days && it.days[it.storage] != null ? it.days[it.storage] : 0;
      var useBy = expiryAddDays(it.bought, stDays);
      var dday = expiryDiffDays(today, useBy);
      var elapsed = expiryDiffDays(it.bought, today);
      if (!(elapsed >= 0)) elapsed = 0;
      var daysLeftForShop = (it.cycle || 0) - elapsed;
      var status = expiryStatusKey(dday);
      rows.push({
        id: it.id, label: it.label, name: it.label, emoji: it.emoji, cat: it.cat, lf: it.lf,
        custom: !!it.custom, days: it.days, def: it.def, tip: it.tip, cycle: it.cycle,
        bought: it.bought, storage: it.storage, storageLabel: expiryStorageLabel(it.storage), storageDays: stDays,
        useBy: useBy, useByLabel: expiryMonthDay(useBy), dday: dday, status: status,
        statusLabel: expiryStatusLabel(dday), ddayLabel: expiryDDayLabel(dday),
        nextShopDday: daysLeftForShop, shopLabel: daysLeftForShop > 0 ? "D-" + daysLeftForShop : (daysLeftForShop === 0 ? "D-DAY" : "D+" + Math.abs(daysLeftForShop)),
        shopDue: daysLeftForShop <= 1
      });
    });
    var order = { red: 0, yellow: 1, green: 2 };
    rows.sort(function (a, b) {
      if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
      if (a.dday !== b.dday) return a.dday - b.dday;
      return a.label < b.label ? -1 : (a.label > b.label ? 1 : 0);
    });
    var counts = { total: rows.length, red: 0, yellow: 0, green: 0 };
    rows.forEach(function (r) { counts[r.status] += 1; });
    var expiring = rows.filter(function (r) { return r.dday <= EXPIRY_SOON_DAYS; });
    var shopping = rows.filter(function (r) { return r.shopDue; });
    var inv = [], seenLf = {};
    rows.forEach(function (r) {
      if (r.lf && r.dday >= 0 && !seenLf[r.lf]) { seenLf[r.lf] = 1; inv.push(r.lf); }
    });
    return {
      today: today, todayLabel: expiryMonthDay(today), rows: rows, counts: counts,
      expiring: expiring, shopping: shopping, inventoryLeftoverIds: inv
    };
  }

  /* 등록 재료(소비기한 지나지 않은 것)를 냉장고 파먹기 레시피와 매칭합니다.
     바로 가능(needs 전부 있음)을 곧 만료되는 재료를 쓰는 순 → 남은 기한 짧은 순 →
     조리시간 순으로, 1개만 더 있으면 되는 메뉴도 함께 돌려줍니다. */
  function expiryRecs(calc) {
    var c = calc || { inventoryLeftoverIds: [], rows: [] };
    var selected = c.inventoryLeftoverIds || [];
    var rowByLf = {};
    (c.rows || []).forEach(function (r) {
      if (!r.lf) return;
      if (!rowByLf[r.lf] || r.dday < rowByLf[r.lf].dday) rowByLf[r.lf] = r;
    });
    function slim(r) {
      return { id: r.id, label: r.label, emoji: r.emoji, dday: r.dday, status: r.status, statusLabel: r.statusLabel, ddayLabel: r.ddayLabel, lf: r.lf };
    }
    var ready = [], almost = [];
    if (selected.length) {
      leftoverRecipes().forEach(function (recipe) {
        var m = leftoverMatch(recipe, selected);
        if (!m.matched.length) return;
        var used = m.matched.map(function (id) { return rowByLf[id]; }).filter(function (x) { return !!x; });
        var urgent = used.filter(function (r) { return r.dday <= EXPIRY_SOON_DAYS; });
        var minDday = used.length ? Math.min.apply(null, used.map(function (r) { return r.dday; })) : 9999;
        var row = { recipe: recipe, match: m, used: used.map(slim), urgent: urgent.map(slim), minDday: minDday };
        if (m.missing.length === 0) ready.push(row);
        else if (m.missing.length === 1) almost.push(row);
      });
    }
    ready.sort(function (a, b) {
      if (b.urgent.length !== a.urgent.length) return b.urgent.length - a.urgent.length;
      if (a.minDday !== b.minDday) return a.minDday - b.minDday;
      if (b.used.length !== a.used.length) return b.used.length - a.used.length;
      if (a.recipe.time !== b.recipe.time) return a.recipe.time - b.recipe.time;
      return a.recipe.name < b.recipe.name ? -1 : (a.recipe.name > b.recipe.name ? 1 : 0);
    });
    almost.sort(function (a, b) {
      if (b.urgent.length !== a.urgent.length) return b.urgent.length - a.urgent.length;
      if (b.match.matched.length !== a.match.matched.length) return b.match.matched.length - a.match.matched.length;
      if (a.recipe.time !== b.recipe.time) return a.recipe.time - b.recipe.time;
      return a.recipe.name < b.recipe.name ? -1 : (a.recipe.name > b.recipe.name ? 1 : 0);
    });
    return {
      selectedIds: selected, readyCount: ready.length, almostCount: almost.length,
      ready: ready.slice(0, 6), almost: almost.slice(0, 3)
    };
  }

  function expiryText(calc, recs, url) {
    var c = calc || { rows: [], counts: { total: 0, red: 0, yellow: 0, green: 0 }, expiring: [], shopping: [] };
    var lines = ["🧊 오늘수저 소비기한·장보기 알림 — " + (c.todayLabel || "")];
    if (!c.rows.length) {
      lines.push("등록한 재료가 아직 없어요. 자주 사는 재료를 눌러 구매일과 보관 방법을 골라 보세요.");
      lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
      return lines.join("\n");
    }
    lines.push("재료 " + c.counts.total + "개 · 여유 " + c.counts.green + " · 곧 만료 " + c.counts.yellow + " · 오늘·지남 " + c.counts.red);
    lines.push("");
    c.rows.forEach(function (r) {
      lines.push("• " + (r.emoji ? r.emoji + " " : "") + r.label + " — " + r.ddayLabel + " (" + r.useByLabel + "까지 · " + r.storageLabel + " " + r.storageDays + "일)");
      lines.push("   다음 장보기: " + r.shopLabel + (r.shopDue ? " · 장보기 시기" : ""));
    });
    if (c.expiring.length) {
      lines.push("");
      lines.push("⚠ 먼저 먹을 재료: " + c.expiring.map(function (r) { return r.label + "(" + r.ddayLabel + ")"; }).join(", "));
    }
    if (c.shopping.length) {
      lines.push("🛒 장보기 시기: " + c.shopping.map(function (r) { return r.label + "(" + r.shopLabel + ")"; }).join(", "));
    }
    var rc = recs || expiryRecs(c);
    if (rc.ready.length) {
      lines.push("");
      lines.push("🍳 지금 바로 만들 수 있는 메뉴 " + rc.readyCount + "가지");
      rc.ready.forEach(function (row) {
        lines.push("— " + row.recipe.name + " (" + row.recipe.time + "분 · 약 " + comma(row.recipe.kcal) + "kcal)" +
          (row.urgent.length ? " · 먼저 쓸 재료: " + row.urgent.map(function (x) { return x.label; }).join(", ") : ""));
      });
    } else if (rc.almost.length) {
      lines.push("");
      lines.push("🍳 1개만 더 있으면 되는 메뉴: " + rc.almost.map(function (row) { return row.recipe.name; }).join(", "));
    }
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* 목록 변경(추가·보관 변경·구매일 변경·빼기)은 원본을 건드리지 않고 새 배열을 돌려줍니다. */
  function expiryAddItem(list, raw, now) {
    var cur = expiryNormalize(list, now);
    var today = expiryDateKey(now);
    var item = raw || {};
    var preset = expiryItemById(item.id);
    if (preset) {
      var rec = expiryNormalizeItem({ id: preset.id, bought: item.bought || today, storage: item.storage || preset.def }, now);
      cur = cur.filter(function (x) { return x.id !== preset.id; });
      cur.unshift(rec);
      return cur.slice(0, EXPIRY_MAX_ITEMS);
    }
    var name = String(item.name == null ? "" : item.name).trim().slice(0, 20);
    if (!name) return cur;
    var st = (item.storage === "freeze" || item.storage === "room") ? item.storage : "fridge";
    var days = parseInt(item.days, 10);
    if (!isFinite(days)) days = 7;
    days = Math.max(1, Math.min(365, days));
    var maxNo = 0;
    cur.forEach(function (x) {
      var m = /^custom-(\d+)$/.exec(x.id || "");
      if (m) maxNo = Math.max(maxNo, parseInt(m[1], 10));
    });
    var daysObj = { fridge: null, freeze: null, room: null };
    daysObj[st] = days;
    var custom = expiryNormalizeItem({
      id: "custom-" + (maxNo + 1), custom: true, name: name, emoji: "🧺", storage: st, days: daysObj,
      cycle: Math.min(days, 30), bought: expiryYmdValid(item.bought) ? item.bought : today
    }, now);
    cur.push(custom);
    return cur.slice(0, EXPIRY_MAX_ITEMS);
  }

  function expiryRemoveItem(list, id, now) {
    return expiryNormalize(list, now).filter(function (x) { return x.id !== id; });
  }

  function expirySetStorage(list, id, storage, now) {
    var cur = expiryNormalize(list, now);
    if (!expiryStorageById(storage)) return cur;
    return cur.map(function (x) {
      if (x.id !== id) return x;
      if (!x.days || x.days[storage] == null) return x;
      var next = {};
      Object.keys(x).forEach(function (k) { next[k] = x[k]; });
      next.storage = storage;
      return next;
    });
  }

  function expirySetBought(list, id, ymd, now) {
    var cur = expiryNormalize(list, now);
    if (!expiryYmdValid(ymd)) return cur;
    return cur.map(function (x) {
      if (x.id !== id) return x;
      var next = {};
      Object.keys(x).forEach(function (k) { next[k] = x[k]; });
      next.bought = ymd;
      return next;
    });
  }

  function expiryResetBought(list, id, now) {
    return expirySetBought(list, id, expiryDateKey(now), now);
  }

  /* 백업 JSON — 내보내기·붙여넣기 불러오기용. 프리셋은 id와 구매일·보관만, 직접 추가는 이름·일수까지 담습니다. */
  function expiryBackupJson(list, nowIso) {
    var items = expiryNormalize(list, nowIso ? toDate(nowIso) || new Date() : new Date()).map(function (x) {
      if (x.custom) {
        var d = x.days && x.days[x.storage] != null ? x.days[x.storage] : 7;
        return { custom: true, id: x.id, name: x.name, bought: x.bought, storage: x.storage, days: d };
      }
      return { id: x.id, bought: x.bought, storage: x.storage };
    });
    return JSON.stringify({ app: "foodpick", type: "expiry", version: EXPIRY_BACKUP_VERSION, exportedAt: nowIso || new Date().toISOString(), items: items });
  }

  function expiryBackupParse(raw) {
    if (raw == null) return null;
    var data;
    if (typeof raw === "string") {
      var s = raw.trim();
      if (!s) return null;
      try { data = JSON.parse(s); } catch (e) { return null; }
    } else data = raw;
    var arr = Array.isArray(data) ? data : (data && data.type === "expiry" && Array.isArray(data.items) ? data.items : (data && Array.isArray(data.items) ? data.items : null));
    if (!arr) return null;
    var items = expiryNormalize(arr, new Date());
    if (!items.length) return null;
    return items;
  }

  function expiryBackupImport(current, incoming, now) {
    var cur = expiryNormalize(current, now);
    var inc = expiryNormalize(incoming, now);
    var seen = {};
    cur.forEach(function (x) { seen[x.id || ("custom:" + x.name)] = 1; });
    var added = 0, skipped = 0;
    inc.forEach(function (x) {
      var key = x.id || ("custom:" + x.name);
      if (seen[key]) { skipped += 1; return; }
      seen[key] = 1;
      cur.push(x);
      added += 1;
    });
    cur = cur.slice(0, EXPIRY_MAX_ITEMS);
    return { items: cur, added: added, skipped: skipped, total: cur.length };
  }

  /* ---------- 1인 가구 월 식비 예산 캘린더 · 페이스 체크 (monthbudget 모드) ----------
     월 식비 목표·이번 달 며칠째·오늘까지 쓴 식비(또는 meals 식사 기록의
     이번 달 메뉴 가격 중간값 합산)를 받아, 일평균 지출 페이스·월말 예상
     총식비(예산 대비 여유/초과)·남은 날 하루 권장 한도·남은 예산 안의 추천 메뉴
     (MENU_DATA 273종 중 점심·저녁 메뉴)를 계산합니다. */
  var MONTHBUDGET_BUDGETS = [
    { id: "350000", label: "35만 원", value: 350000 },
    { id: "450000", label: "45만 원", value: 450000 },
    { id: "600000", label: "60만 원", value: 600000 }
  ];
  var MONTHBUDGET_LIMITS = {
    budget: { min: 100000, max: 3000000 },
    spent: { min: 0, max: 5000000 },
    day: { min: 1, max: 31 }
  };
  var MONTHBUDGET_DEFAULTS = { budget: 450000, spent: 180000 };
  var MONTHBUDGET_REC_COUNT = 4;
  var MONTHBUDGET_PACE_TIGHT = 0.95;

  function monthBudgetParseNum(raw) {
    if (typeof raw === "number") return isFinite(raw) ? Math.round(raw) : NaN;
    var s = String(raw == null ? "" : raw).trim();
    if (!s) return NaN;
    var digits = s.replace(/[^0-9]/g, "");
    if (!digits) return NaN;
    return parseInt(digits, 10);
  }
  function monthBudgetClampNum(n, lo, hi) {
    if (n < lo) n = lo;
    if (n > hi) n = hi;
    return n;
  }
  function monthBudgetMonthLabel(year, month) {
    return year + "년 " + month + "월";
  }

  function monthBudgetNormalize(opts, now) {
    var o = opts || {};
    var base = toDate(now) || new Date();
    var year = base.getFullYear(), month = base.getMonth() + 1;
    var daysInMonth = new Date(year, month, 0).getDate();
    var budget = monthBudgetParseNum(o.budget);
    if (isNaN(budget)) budget = MONTHBUDGET_DEFAULTS.budget;
    budget = monthBudgetClampNum(budget, MONTHBUDGET_LIMITS.budget.min, MONTHBUDGET_LIMITS.budget.max);
    var spent = monthBudgetParseNum(o.spent);
    if (isNaN(spent)) spent = MONTHBUDGET_DEFAULTS.spent;
    spent = monthBudgetClampNum(spent, MONTHBUDGET_LIMITS.spent.min, MONTHBUDGET_LIMITS.spent.max);
    var day = monthBudgetParseNum(o.day);
    if (isNaN(day)) day = base.getDate();
    day = monthBudgetClampNum(day, 1, daysInMonth);
    return { year: year, month: month, monthLabel: monthBudgetMonthLabel(year, month), daysInMonth: daysInMonth, budget: budget, spent: spent, day: day, dayAuto: (o.day == null || o.day === "") };
  }

  function monthBudgetClampField(field, raw, base, now) {
    var cur = monthBudgetNormalize(base, now);
    var n = monthBudgetParseNum(raw);
    if (isNaN(n)) return cur;
    if (field === "budget") cur.budget = monthBudgetClampNum(n, MONTHBUDGET_LIMITS.budget.min, MONTHBUDGET_LIMITS.budget.max);
    else if (field === "spent") cur.spent = monthBudgetClampNum(n, MONTHBUDGET_LIMITS.spent.min, MONTHBUDGET_LIMITS.spent.max);
    else if (field === "day") cur.day = monthBudgetClampNum(n, 1, cur.daysInMonth);
    else return cur;
    cur.dayAuto = false;
    return cur;
  }

  function monthBudgetCalc(opts, now) {
    var n = monthBudgetNormalize(opts, now);
    var dailyAvg = n.spent / n.day;
    var projected = Math.round(dailyAvg * n.daysInMonth);
    var remainingBudget = n.budget - n.spent;
    var remainingDays = n.daysInMonth - n.day + 1;
    var dailyLimit = remainingBudget > 0 ? Math.floor(remainingBudget / remainingDays) : 0;
    var fairShare = Math.round(n.budget * n.day / n.daysInMonth);
    var paceDiff = n.spent - fairShare;
    var diff = n.budget - projected;
    var pctSpent = n.budget > 0 ? Math.round((n.spent / n.budget) * 1000) / 10 : 0;
    var pctProjected = n.budget > 0 ? Math.round((projected / n.budget) * 1000) / 10 : 0;
    var fairPct = Math.round((n.day / n.daysInMonth) * 1000) / 10;
    var status, statusLabel;
    if (n.spent > n.budget) { status = "over"; statusLabel = "예산 초과"; }
    else if (projected > n.budget) { status = "fast"; statusLabel = "페이스 초과"; }
    else if (projected > n.budget * MONTHBUDGET_PACE_TIGHT) { status = "tight"; statusLabel = "아슬아슬"; }
    else { status = "ok"; statusLabel = "여유"; }
    return {
      year: n.year, month: n.month, monthLabel: n.monthLabel, daysInMonth: n.daysInMonth,
      budget: n.budget, spent: n.spent, day: n.day, dayAuto: n.dayAuto,
      dailyAvg: Math.round(dailyAvg), projected: projected, remainingBudget: remainingBudget,
      remainingDays: remainingDays, dailyLimit: dailyLimit, fairShare: fairShare, paceDiff: paceDiff,
      diff: diff, pctSpent: pctSpent, pctProjected: pctProjected, fairPct: fairPct,
      status: status, statusLabel: statusLabel,
      withinBudget: n.spent <= n.budget && projected <= n.budget
    };
  }

  /* meals 식사 기록(이번 달)을 MENU_DATA 가격 범위 중간값으로 합산합니다. */
  function monthBudgetFromMeals(meals, now) {
    var base = toDate(now) || new Date();
    var prefix = base.getFullYear() + "-" + pad2(base.getMonth() + 1);
    var count = 0, total = 0, byDay = {}, rows = [];
    (meals || []).forEach(function (e) {
      if (!e || !e.id || !e.category || !e.date || e.date.slice(0, 7) !== prefix) return;
      var item = itemById(e.category, e.id);
      if (!item) return;
      var mid = priceMid(item);
      count += 1;
      total += mid;
      byDay[e.date] = (byDay[e.date] || 0) + mid;
      rows.push({ date: e.date, id: e.id, category: e.category, name: item.name, mid: mid });
    });
    Object.keys(byDay).forEach(function (k) { byDay[k] = Math.round(byDay[k]); });
    return { monthPrefix: prefix, count: count, total: Math.round(total), byDay: byDay, meals: rows };
  }

  /* 남은 날 하루 한도(dailyLimit) 안에서 고를 수 있는 점심·야식 메뉴를 추천합니다.
     먼저 한 끼 기준(하루 한도의 60%) 안에 드는 메뉴를 찾고, 그런 메뉴가 적으면
     하루 한도 전체 안에 드는 메뉴로 넓힙니다. 가격 상한이 기준 안에 확실히
     들어오는 메뉴 → 기준에 가까운 메뉴 순으로, 그룹이 겹치지 않게 먼저 고릅니다.
     한도에 맞는 메뉴가 하나도 없으면 가장 저렴한 메뉴를 fallback:true 로 돌려줍니다. */
  var MONTHBUDGET_MEAL_SHARE = 0.6;
  function monthBudgetMenuRecs(calc, opts) {
    var o = opts || {};
    var limit = calc && calc.dailyLimit ? calc.dailyLimit : 0;
    var mealCap = limit > 0 ? Math.floor(limit * MONTHBUDGET_MEAL_SHARE) : 0;
    var exMap = {};
    (o.excludeIds || []).forEach(function (id) { exMap[id] = 1; });
    var pool = [];
    ["lunch", "late"].forEach(function (cid) {
      var cat = categoryById(cid);
      if (!cat) return;
      (cat.items || []).forEach(function (it) {
        var mid = priceMid(it);
        if (mid > 0) pool.push({ item: it, category: cat, mid: mid, upper: it.price[1] });
      });
    });
    var fitsDay = pool.filter(function (r) { return limit > 0 && r.mid <= limit; });
    var fitsMeal = fitsDay.filter(function (r) { return r.mid <= mealCap; });
    var scope = "day";
    var rows = fitsDay;
    if (fitsMeal.length >= MONTHBUDGET_REC_COUNT) { scope = "meal"; rows = fitsMeal; }
    else if (!fitsDay.length) {
      scope = "fallback";
      rows = pool.slice().sort(function (a, b) { return a.mid - b.mid || (a.item.name < b.item.name ? -1 : (a.item.name > b.item.name ? 1 : 0)); }).slice(0, 10);
    }
    var band = scope === "meal" ? mealCap : limit;
    var candidates = rows.filter(function (r) { return !exMap[r.item.id]; });
    var use = (candidates.length ? candidates : rows).slice().sort(function (a, b) {
      var aw = band > 0 && a.upper <= band, bw = band > 0 && b.upper <= band;
      if (aw !== bw) return aw ? -1 : 1;
      if (b.mid !== a.mid) return b.mid - a.mid;
      return a.item.name < b.item.name ? -1 : (a.item.name > b.item.name ? 1 : 0);
    });
    var out = [], usedGroup = {};
    use.forEach(function (r) {
      if (out.length >= MONTHBUDGET_REC_COUNT) return;
      if (usedGroup[r.item.group]) return;
      usedGroup[r.item.group] = 1;
      out.push(r);
    });
    if (out.length < MONTHBUDGET_REC_COUNT) {
      use.forEach(function (r) {
        if (out.length >= MONTHBUDGET_REC_COUNT) return;
        if (out.indexOf(r) === -1) out.push(r);
      });
    }
    out = out.map(function (r) {
      return { item: r.item, category: r.category, mid: r.mid, upper: r.upper, within: band > 0 && r.upper <= band };
    });
    return {
      limit: limit, mealCap: mealCap, band: band, scope: scope, fallback: scope === "fallback",
      rows: out, count: out.length, poolCount: fitsDay.length, mealPoolCount: fitsMeal.length
    };
  }

  /* 월 달력: 일요일 시작 7칸 그리드(앞뒤 빈칸 null). day 기준 지난 날·오늘·남은 날을
     나누고, meals 기록이 있으면 날짜별 추정 식비(byDay)를 함께 담습니다. */
  function monthBudgetCalendar(calc, byDay) {
    if (!calc) return [];
    var y = calc.year, m = calc.month;
    var firstDow = new Date(y, m - 1, 1).getDay();
    var cells = [];
    var i;
    for (i = 0; i < firstDow; i++) cells.push(null);
    for (i = 1; i <= calc.daysInMonth; i++) {
      var key = y + "-" + pad2(m) + "-" + pad2(i);
      var type = i < calc.day ? "past" : (i === calc.day ? "today" : "future");
      cells.push({ day: i, date: key, type: type, label: i + "일", spend: (byDay && byDay[key]) ? byDay[key] : 0 });
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }

  function monthBudgetText(calc, recs, url) {
    if (!calc) return "";
    var lines = ["💸 오늘수저 월 식비 페이스 — " + calc.monthLabel];
    lines.push("• 월 식비 목표: " + comma(calc.budget) + "원");
    lines.push("• " + calc.month + "월 " + calc.day + "일째까지 쓴 식비: " + comma(calc.spent) + "원 (일평균 " + comma(calc.dailyAvg) + "원)");
    lines.push("• 이 페이스면 월말 예상: " + comma(calc.projected) + "원 → " +
      (calc.diff >= 0 ? "예산보다 " + comma(calc.diff) + "원 여유" : "예산보다 " + comma(-calc.diff) + "원 초과") +
      " (" + calc.statusLabel + ")");
    if (calc.remainingBudget >= 0) {
      lines.push("• 남은 예산 " + comma(calc.remainingBudget) + "원 · 남은 " + calc.remainingDays + "일(오늘 포함) 하루 권장 한도 " + comma(calc.dailyLimit) + "원");
    } else {
      lines.push("• 이미 예산보다 " + comma(-calc.remainingBudget) + "원 더 썼어요 · 남은 " + calc.remainingDays + "일은 지출을 줄여 보세요");
    }
    var rc = recs || monthBudgetMenuRecs(calc, {});
    if (rc.rows.length) {
      lines.push("");
      if (rc.scope === "fallback") lines.push("🍽️ 하루 한도로는 빠듯해서 가장 저렴한 메뉴:");
      else if (rc.scope === "meal") lines.push("🍽️ 한 끼 약 " + comma(rc.mealCap) + "원 이하 (하루 한도 " + comma(calc.dailyLimit) + "원 안)에서 고를 수 있는 메뉴:");
      else lines.push("🍽️ 하루 한도 " + comma(calc.dailyLimit) + "원 안에서 고를 수 있는 메뉴:");
      rc.rows.forEach(function (r, idx) {
        lines.push((idx + 1) + ". " + r.item.name + " (" + r.category.label + " · " + priceLabel(r.item) + " · " + (kcalLabel(r.item) || "") + ")");
      });
    } else if (calc.dailyLimit <= 0) {
      lines.push("");
      lines.push("🍽️ 남은 예산이 없어 오늘은 집에 있는 재료로 간단히 해결해 보세요.");
    }
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 제철 식재료 · 오늘의 제철 메뉴 (seasonal 모드) ----------
     월(1~12월)을 받으면 SEASONAL_DATA에서 그 달의 계절·수산물·채소·과일·
     대표 제철 메뉴·장보기 포인트·보관 팁을 돌려줍니다. 월을 비우거나 범위를
     벗어나면 오늘 날짜의 달로 맞춥니다. */
  function seasonalData() { return (typeof window !== "undefined" && window.SEASONAL_DATA) || {}; }
  function seasonalSeasonById(id) { return (seasonalData().seasons || {})[id] || null; }
  function seasonalSeasons() {
    var out = [];
    ["spring", "summer", "autumn", "winter"].forEach(function (id) {
      var s = seasonalSeasonById(id);
      if (s) out.push(s);
    });
    return out;
  }
  function seasonalMonths() { return seasonalData().months || []; }
  function seasonalNormalizeMonth(raw, now) {
    var m = parseInt(String(raw == null ? "" : raw).replace(/[^0-9]/g, ""), 10);
    if (!isFinite(m) || m < 1 || m > 12) {
      var base = toDate(now) || new Date();
      m = base.getMonth() + 1;
    }
    return m;
  }
  function seasonalMonth(month, now) {
    var m = seasonalNormalizeMonth(month, now);
    var list = seasonalMonths();
    for (var i = 0; i < list.length; i++) if (list[i].month === m) return list[i];
    return list[0] || null;
  }
  function seasonalSeasonOf(month, now) {
    var info = seasonalMonth(month, now);
    return info ? info.season : "winter";
  }
  function seasonalSeasonLabel(id) {
    var s = seasonalSeasonById(id);
    return s ? s.emoji + " " + s.label : "";
  }
  function seasonalItemNames(list) {
    return (list || []).map(function (x) { return x.name; }).join(", ");
  }
  function seasonalText(info, url) {
    if (!info) return "";
    var s = seasonalSeasonById(info.season);
    var lines = ["🍽️ 오늘수저 제철 식재료 — " + info.label + (s ? " (" + s.emoji + " " + s.label + ")" : "")];
    lines.push("• 수산물: " + seasonalItemNames(info.seafood));
    lines.push("• 채소: " + seasonalItemNames(info.veg));
    lines.push("• 과일: " + seasonalItemNames(info.fruit));
    lines.push("• 제철 메뉴: " + seasonalItemNames(info.dishes));
    lines.push("• 장보기: " + info.shoppingTip);
    lines.push("• 보관: " + info.storageTip);
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 술 깨는 시간 · 혈중알코올농도 계산 (alcohol 모드) ----------
     Widmark 어림값: BAC(%) = 알코올 g ÷ (체중 g × r) × 100 − 0.015 × 경과 시간.
     r 남성 0.68 · 여성 0.55, 알코올 g = ml × 도수/100 × 0.789, kcal = g × 7.
     0.03%(면허 정지)·0.08%(면허 취소) 기준까지 남은 시간도 함께 계산합니다. */
  function alcoholData() { return (typeof window !== "undefined" && window.ALCOHOL_DATA) || {}; }
  function alcoholDrinks() { return alcoholData().drinks || []; }
  function alcoholDrinkById(id) {
    var list = alcoholDrinks();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function alcoholLimits() { return alcoholData().limits || { weight: { min: 40, max: 150 }, hours: { min: 0, max: 24 }, count: { min: 0, max: 20 } }; }
  function alcoholNum(raw) {
    var s = String(raw == null ? "" : raw).replace(/,/g, "").trim();
    if (!s) return NaN;
    var n = parseFloat(s);
    return isFinite(n) ? n : NaN;
  }
  function alcoholClampNum(n, lo, hi) {
    if (n < lo) n = lo;
    if (n > hi) n = hi;
    return n;
  }
  function alcoholSexId(id) { return id === "female" ? "female" : "male"; }
  function alcoholNormalize(opts) {
    var o = opts || {}, data = alcoholData(), lim = alcoholLimits();
    var def = data.defaults || { sex: "male", weight: 70, hours: 0 };
    var sex = alcoholSexId(o.sex);
    var weight = alcoholNum(o.weight);
    if (isNaN(weight)) weight = def.weight;
    weight = Math.round(alcoholClampNum(weight, lim.weight.min, lim.weight.max));
    var hours = alcoholNum(o.hours);
    if (isNaN(hours)) hours = def.hours;
    hours = Math.round(alcoholClampNum(hours, lim.hours.min, lim.hours.max) * 10) / 10;
    var drinks = {}, raw = (o.drinks && typeof o.drinks === "object") ? o.drinks : {};
    alcoholDrinks().forEach(function (d) {
      var c = parseInt(raw[d.id], 10);
      if (!isFinite(c) || c < 0) c = 0;
      c = Math.min(c, lim.count.max);
      if (c > 0) drinks[d.id] = c;
    });
    return { sex: sex, weight: weight, hours: hours, drinks: drinks };
  }
  function alcoholClampField(field, raw, base) {
    var cur = alcoholNormalize(base), lim = alcoholLimits();
    if (field === "weight") {
      var w = alcoholNum(raw);
      if (!isNaN(w)) cur.weight = Math.round(alcoholClampNum(w, lim.weight.min, lim.weight.max));
    } else if (field === "hours") {
      var h = alcoholNum(raw);
      if (!isNaN(h)) cur.hours = Math.round(alcoholClampNum(h, lim.hours.min, lim.hours.max) * 10) / 10;
    }
    return cur;
  }
  function alcoholDrinkGrams(d) {
    var density = alcoholData().density || 0.789;
    return d.ml * (d.abv / 100) * density;
  }
  function alcoholDurationText(hours) {
    if (!(hours > 0)) return "0분";
    var mins = Math.round(hours * 60);
    if (mins < 1) return "1분 미만";
    if (mins < 60) return mins + "분";
    var h = Math.floor(mins / 60), m = mins % 60;
    return h + "시간" + (m ? " " + m + "분" : "");
  }
  function alcoholCalc(opts) {
    var n = alcoholNormalize(opts), data = alcoholData();
    var density = data.density || 0.789, kpg = data.kcalPerGram || 7;
    var rMap = data.r || { male: 0.68, female: 0.55 };
    var r = rMap[n.sex] || 0.68, elim = data.elimPerHour || 0.015;
    var rows = [], grams = 0, totalCount = 0;
    alcoholDrinks().forEach(function (d) {
      var c = n.drinks[d.id] || 0;
      if (!c) return;
      var g = alcoholDrinkGrams(d) * c;
      grams += g; totalCount += c;
      rows.push({ id: d.id, name: d.name, note: d.note, emoji: d.emoji, count: c, grams: g, kcal: g * kpg });
    });
    var peakBac = grams > 0 ? (grams / (n.weight * 1000 * r)) * 100 : 0;
    var eliminated = Math.min(peakBac, n.hours * elim);
    var bac = Math.max(0, peakBac - eliminated);
    var stopLine = 0.03, revokeLine = 0.08;
    var status;
    if (totalCount === 0 || grams <= 0) status = "none";
    else if (bac < stopLine) status = "under";
    else if (bac < revokeLine) status = "stop";
    else status = "revoke";
    var st = (data.statuses || {})[status] || { label: status, tone: "ok" };
    var timeToZero = bac > 0 ? bac / elim : 0;
    var timeToStop = bac > stopLine ? (bac - stopLine) / elim : 0;
    var timeToRevoke = bac > revokeLine ? (bac - revokeLine) / elim : 0;
    var soju = alcoholDrinkById("soju-shot");
    var sojuGrams = soju ? alcoholDrinkGrams(soju) : 6.71;
    var gaugeMax = data.gaugeMax || 0.15;
    var kcal = grams * kpg;
    return {
      sex: n.sex, sexLabel: n.sex === "female" ? "여성" : "남성", weight: n.weight, hours: n.hours, r: r,
      drinks: rows, totalCount: totalCount,
      grams: Math.round(grams * 10) / 10, kcal: Math.round(kcal),
      peakBac: Math.round(peakBac * 1000) / 1000, eliminated: Math.round(eliminated * 1000) / 1000,
      bac: Math.round(bac * 1000) / 1000, bacRaw: bac,
      sojuShots: Math.round((grams / sojuGrams) * 10) / 10,
      timeToZeroH: timeToZero, timeToStopH: timeToStop, timeToRevokeH: timeToRevoke,
      timeToZeroText: alcoholDurationText(timeToZero), timeToStopText: alcoholDurationText(timeToStop),
      timeToRevokeText: alcoholDurationText(timeToRevoke),
      status: status, statusLabel: st.label, tone: st.tone, gaugePct: Math.max(0, Math.min(100, Math.round((bac / gaugeMax) * 1000) / 10))
    };
  }
  function alcoholText(calc, url) {
    if (!calc) return "";
    var lines = ["🍶 오늘수저 술 깨는 시간 — " + calc.sexLabel + " " + calc.weight + "kg · 마신 지 " + calc.hours + "시간"];
    if (!calc.drinks.length) {
      lines.push("• 아직 마신 술이 없어요.");
    } else {
      lines.push("• 마신 술: " + calc.drinks.map(function (d) { return d.name + " ×" + d.count; }).join(" · "));
      lines.push("• 섭취 알코올: " + calc.grams + "g (소주 " + calc.sojuShots + "잔 분량) · 약 " + comma(calc.kcal) + "kcal");
      lines.push("• 예상 혈중알코올농도: " + calc.bac.toFixed(3) + "% — " + calc.statusLabel);
      lines.push("• 0.00%까지: 약 " + calc.timeToZeroText + " · 0.03% 아래까지: " + (calc.bacRaw > 0.03 ? "약 " + calc.timeToStopText : "이미 아래"));
      if (calc.bacRaw > 0.08) lines.push("• 0.08% 아래까지: 약 " + calc.timeToRevokeText);
      lines.push("⚠️ Widmark 공식 어림값이에요. 술을 마셨다면 계산과 상관없이 운전하지 마세요.");
    }
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 회식·술자리 차등 정산 (splitbill 모드) ----------
     1·2·3차 차수마다 음식·안주 금액과 술·주류 금액을 따로 받고,
     사람마다 '술 마심'과 '참석한 차수'를 체크해 차등 정산합니다.
     · 음식·안주 금액 → 그 차수 참석자끼리 똑같이
     · 술·주류 금액 → 그 차수에 참석한 '술 마심' 사람끼리만
       (마신 사람이 없으면 참석자끼리 나눠요)
     · 1원 단위는 앞사람부터 1원씩 더해 총액과 딱 맞춰요. */
  function splitData() { return (typeof window !== "undefined" && window.SPLIT_DATA) || {}; }
  function splitRounds() { return splitData().rounds || []; }
  function splitRoundDef(index) {
    var list = splitRounds(), i = parseInt(index, 10);
    if (!isFinite(i) || i < 0 || i >= list.length) return null;
    return list[i];
  }
  function splitLimits() {
    return splitData().limits || { people: { min: 2, max: 8 }, amountMax: 9999999, nameMax: 10 };
  }
  function splitPresets(round) {
    var list = splitData().presets || [], out = [];
    var want = round == null ? null : parseInt(round, 10);
    for (var i = 0; i < list.length; i++) {
      if (want != null && isFinite(want) && list[i].round !== want) continue;
      out.push(list[i]);
    }
    return out;
  }
  function splitPresetById(id) {
    var list = splitData().presets || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function splitPeopleCount(n) {
    var lim = splitLimits().people || { min: 2, max: 8 };
    var v = parseInt(n, 10);
    if (!isFinite(v)) v = 4;
    if (v < lim.min) v = lim.min;
    if (v > lim.max) v = lim.max;
    return v;
  }
  function splitAmountValue(raw) {
    var max = splitLimits().amountMax || 9999999;
    if (raw == null || raw === "") return 0;
    var digits = String(raw).replace(/[^\d]/g, "");
    if (!digits) return 0;
    var v = parseInt(digits, 10);
    if (!isFinite(v) || v < 0) v = 0;
    if (v > max) v = max;
    return v;
  }
  function splitAmountInput(raw) {
    var v = splitAmountValue(raw);
    return v > 0 ? String(v) : "";
  }
  function splitNameOf(names, i) {
    var raw = names && names[i] != null ? String(names[i]) : "";
    raw = raw.replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
    var max = splitLimits().nameMax || 10;
    if (raw.length > max) raw = raw.slice(0, max);
    return raw;
  }
  function splitLabel(names, i) {
    var custom = splitNameOf(names, i);
    return custom || ((i + 1) + "번");
  }
  /* 기본값(모바일 예시 포함)을 깊은 복사로 돌려줍니다. */
  function splitDefaultState() {
    var d = splitData().defaults || {
      people: 4,
      names: ["", "", "", ""],
      drink: [true, true, true, false],
      attend: [[true, true, true], [true, true, true], [true, true, true], [true, true, false]],
      rounds: [
        { on: true, food: "120000", drink: "0" },
        { on: true, food: "23000", drink: "30000" },
        { on: true, food: "15000", drink: "18000" }
      ]
    };
    var people = splitPeopleCount(d.people);
    var out = { people: people, names: [], drink: [], attend: [], rounds: [] };
    for (var i = 0; i < people; i++) {
      out.names.push(splitNameOf(d.names, i));
      out.drink.push(!(d.drink && d.drink[i] === false));
      var att = [true, true, true];
      if (d.attend && d.attend[i]) att = [d.attend[i][0] !== false, d.attend[i][1] !== false, d.attend[i][2] !== false];
      out.attend.push(att);
    }
    for (var r = 0; r < 3; r++) {
      var src = (d.rounds && d.rounds[r]) || { on: r === 0, food: "0", drink: "0" };
      out.rounds.push({
        on: src.on !== false,
        food: splitAmountInput(src.food),
        drink: splitAmountInput(src.drink)
      });
    }
    return out;
  }
  /* 화면 상태(문자열 금액)를 계산하기 좋은 모양으로 정리합니다. */
  function splitNormalize(input) {
    var d = splitDefaultState();
    var src = input && typeof input === "object" ? input : d;
    var people = splitPeopleCount(src.people != null ? src.people : d.people);
    var out = { people: people, names: [], drink: [], attend: [], rounds: [] };
    for (var i = 0; i < people; i++) {
      out.names.push(splitNameOf(src.names, i));
      var drink = true;
      if (src.drink && typeof src.drink[i] === "boolean") drink = src.drink[i];
      else if (d.drink && i < d.drink.length) drink = d.drink[i];
      out.drink.push(drink);
      var att = [true, true, true];
      if (src.attend && src.attend[i]) {
        att = [src.attend[i][0] !== false, src.attend[i][1] !== false, src.attend[i][2] !== false];
      } else if (d.attend && d.attend[i]) {
        att = [d.attend[i][0] !== false, d.attend[i][1] !== false, d.attend[i][2] !== false];
      }
      out.attend.push(att);
    }
    for (var r = 0; r < 3; r++) {
      var rs = (src.rounds && src.rounds[r]) || (d.rounds && d.rounds[r]) || { on: r === 0, food: 0, drink: 0 };
      out.rounds.push({
        on: rs.on !== false,
        food: splitAmountValue(rs.food),
        drink: splitAmountValue(rs.drink)
      });
    }
    return out;
  }
  /* 금액을 n명에게 1원 단위까지 똑같이 나눕니다. 앞사람부터 1원씩 더해요. */
  function splitEvenShares(total, n) {
    var out = [];
    if (!(n > 0)) return out;
    var amount = Math.max(0, Math.round(total));
    var base = Math.floor(amount / n), rem = amount - base * n;
    for (var i = 0; i < n; i++) out.push(base + (i < rem ? 1 : 0));
    return out;
  }
  function splitbillCalc(input) {
    var n = splitNormalize(input), notes = splitData().notes || {};
    var rounds = [];
    var perPerson = [];
    var i, r;
    for (i = 0; i < n.people; i++) {
      var cells = [];
      for (r = 0; r < 3; r++) cells.push({ food: 0, drink: 0 });
      perPerson.push({ index: i, label: splitLabel(n.names, i), customName: !!splitNameOf(n.names, i), drink: n.drink[i], attend: n.attend[i].slice(), cells: cells });
    }
    var total = 0, foodTotal = 0, drinkTotal = 0, allocatedTotal = 0;
    for (r = 0; r < 3; r++) {
      var def = splitRoundDef(r) || { id: r + 1, label: (r + 1) + "차", title: (r + 1) + "차", emoji: "" };
      var rd = n.rounds[r];
      var att = [], drk = [];
      for (i = 0; i < n.people; i++) {
        if (n.attend[i][r]) {
          att.push(i);
          if (n.drink[i]) drk.push(i);
        }
      }
      var row = {
        index: r, id: def.id, label: def.label, title: def.title, emoji: def.emoji, on: !!rd.on,
        food: rd.on ? rd.food : 0, drink: rd.on ? rd.drink : 0, total: rd.on ? rd.food + rd.drink : 0,
        attendees: att, attendeeCount: att.length, drinkers: drk, drinkerCount: drk.length,
        foodPer: 0, drinkPer: 0, note: "", unfilled: false
      };
      if (rd.on) {
        total += row.total;
        foodTotal += row.food;
        drinkTotal += row.drink;
        if (!att.length) {
          row.unfilled = true;
          row.note = notes.noBody || "이 차수에 참석자가 없어 금액이 나뉘지 않아요.";
        } else {
          var fs = splitEvenShares(row.food, att.length);
          for (i = 0; i < att.length; i++) perPerson[att[i]].cells[r].food = fs[i];
          row.foodPer = row.food / att.length;
          if (row.drink > 0) {
            if (drk.length > 0) {
              var ds = splitEvenShares(row.drink, drk.length);
              for (i = 0; i < drk.length; i++) perPerson[drk[i]].cells[r].drink = ds[i];
              row.drinkPer = row.drink / drk.length;
              row.note = notes.drink || "";
            } else {
              var as = splitEvenShares(row.drink, att.length);
              for (i = 0; i < att.length; i++) perPerson[att[i]].cells[r].drink = as[i];
              row.drinkPer = row.drink / att.length;
              row.note = notes.noDrinker || "";
            }
          }
          allocatedTotal += row.food + row.drink;
        }
      }
      rounds.push(row);
    }
    var drinkerList = [], nonDrinkerList = [];
    var activeRounds = [];
    for (r = 0; r < 3; r++) if (rounds[r].on) activeRounds.push(r);
    for (i = 0; i < n.people; i++) {
      var p = perPerson[i], fsum = 0, dsum = 0, br = [];
      for (r = 0; r < 3; r++) {
        fsum += p.cells[r].food; dsum += p.cells[r].drink;
        if (n.attend[i][r]) br.push({ round: rounds[r].id, label: rounds[r].label, food: p.cells[r].food, drink: p.cells[r].drink, total: p.cells[r].food + p.cells[r].drink });
      }
      p.breakdown = br;
      p.foodTotal = fsum; p.drinkTotal = dsum; p.amount = fsum + dsum;
      p.attendRounds = [];
      for (r = 0; r < 3; r++) if (n.attend[i][r]) p.attendRounds.push(rounds[r].id);
      p.attendedActive = activeRounds.filter(function (x) { return n.attend[i][x]; }).length;
      var attendedR1 = !!n.attend[i][0];
      var laterActive = activeRounds.some(function (x) { return x > 0 && n.attend[i][x]; });
      var missingLater = activeRounds.some(function (x) { return x > 0 && !n.attend[i][x]; });
      p.late = !attendedR1 && laterActive;
      p.earlyLeave = rounds[0].on ? (attendedR1 && missingLater) : missingLater;
      if (p.drink) drinkerList.push(p); else nonDrinkerList.push(p);
    }
    function avg(list) {
      if (!list.length) return 0;
      var s = 0; list.forEach(function (x) { s += x.amount; });
      return Math.round(s / list.length);
    }
    var avgDrinker = avg(drinkerList), avgNonDrinker = avg(nonDrinkerList);
    return {
      people: n.people, rows: perPerson, rounds: rounds, activeRounds: activeRounds,
      total: total, foodTotal: foodTotal, drinkTotal: drinkTotal,
      allocatedTotal: allocatedTotal, unallocatedTotal: total - allocatedTotal,
      perHead: n.people ? Math.round(total / n.people) : 0,
      drinkerCount: drinkerList.length, nonDrinkerCount: nonDrinkerList.length,
      avgDrinker: avgDrinker, avgNonDrinker: avgNonDrinker, diff: avgDrinker - avgNonDrinker,
      hasNonDrinker: nonDrinkerList.length > 0 && drinkerList.length > 0,
      hasLate: perPerson.some(function (p) { return p.late; }),
      hasEarlyLeave: perPerson.some(function (p) { return p.earlyLeave; })
    };
  }
  function splitbillText(calc, url) {
    if (!calc) return "";
    var lines = ["🍽️ 오늘수저 회식·술자리 정산 — " + calc.people + "명 · 총 " + comma(calc.total) + "원"];
    if (!calc.total) {
      lines.push("• 아직 입력된 차수 금액이 없어요.");
    } else {
      var rline = [];
      calc.rounds.forEach(function (rd) {
        if (!rd.on) return;
        var t = rd.label + " " + comma(rd.total) + "원 (참석 " + rd.attendeeCount + "명";
        if (rd.drink > 0) t += "·술 " + rd.drinkerCount + "명";
        t += ")";
        rline.push(t);
      });
      lines.push("• " + rline.join(" | "));
      calc.rows.forEach(function (p) {
        var tags = (p.drink ? "술" : "술 안 마심") + " · " + (p.attendRounds.length ? p.attendRounds.join("·") + "차 참석" : "참석 없음");
        lines.push("• " + p.label + "(" + tags + "): " + comma(p.amount) + "원");
        if (p.breakdown.length) {
          lines.push("  └ " + p.breakdown.map(function (b) {
            return b.label + " " + comma(b.total) + "원";
          }).join(" · "));
        }
      });
      if (calc.hasNonDrinker) {
        lines.push("• 술 마신 " + calc.drinkerCount + "명 평균 " + comma(calc.avgDrinker) + "원 · 안 마신 " + calc.nonDrinkerCount + "명 평균 " + comma(calc.avgNonDrinker) + "원 (차이 " + comma(Math.abs(calc.diff)) + "원)");
      }
      lines.push("• 음식·안주 " + comma(calc.foodTotal) + "원 · 술·주류 " + comma(calc.drinkTotal) + "원");
      calc.rounds.forEach(function (rd) {
        if (rd.on && rd.unfilled) lines.push("⚠️ " + rd.label + ": 참석자가 없어 " + comma(rd.total) + "원이 나뉘지 않았어요.");
        else if (rd.on && rd.drink > 0 && rd.drinkerCount === 0) lines.push("⚠️ " + rd.label + ": 술 마신 사람이 없어 술값을 참석자끼리 나눠요.");
      });
      lines.push("※ 음식값은 그 차수 참석자끼리, 술값은 그 차수에 술 마신 사람끼리 나눠요.");
    }
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 식재료 대체재 · 보관·손질 사전 (foodguide 모드) ----------
     FOODGUIDE_DATA의 substitutes(대체재 35종)와 storage(보관·손질 38종)를
     검색어(띄우면 여러 단어 모두 포함)와 분류 칩으로 걸러 돌려줍니다. */
  function foodguideData() { return (typeof window !== "undefined" && window.FOODGUIDE_DATA) || {}; }
  function foodguideSubs() { return foodguideData().substitutes || []; }
  function foodguideStorage() { return foodguideData().storage || []; }
  function foodguideSubCats() { return foodguideData().subCats || []; }
  function foodguideStoCats() { return foodguideData().stoCats || []; }
  function foodguidePopular() { return foodguideData().popular || []; }
  function foodguideSubCatLabel(id) {
    var list = foodguideSubCats();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].emoji + " " + list[i].label;
    return "";
  }
  function foodguideStoCatLabel(id) {
    var list = foodguideStoCats();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].emoji + " " + list[i].label;
    return "";
  }
  function foodguideSubById(id) {
    var list = foodguideSubs();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function foodguideStorageById(id) {
    var list = foodguideStorage();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function foodguideNormalizeQuery(raw) {
    return String(raw == null ? "" : raw).toLowerCase().replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
  }
  function foodguideTokens(query) {
    var q = foodguideNormalizeQuery(query);
    return q ? q.split(" ") : [];
  }
  function foodguideSubHaystack(s) {
    var parts = [s.name, s.for, (s.aliases || []).join(" "), s.cat, foodguideSubCatLabel(s.cat), s.tip];
    (s.subs || []).forEach(function (o) { parts.push(o.name); parts.push(o.ratio); parts.push(o.note); });
    return parts.join(" ").toLowerCase();
  }
  function foodguideStoHaystack(st) {
    var parts = [st.name, st.cat, foodguideStoCatLabel(st.cat), st.fridge, st.freeze, st.room, "보관 손질 냉장 냉동 실온"];
    (st.tips || []).forEach(function (t) { parts.push(t); });
    return parts.join(" ").toLowerCase();
  }
  function foodguideHasTokens(hay, tokens) {
    for (var i = 0; i < tokens.length; i++) if (hay.indexOf(tokens[i]) === -1) return false;
    return true;
  }
  function foodguideFilter(opts) {
    var o = opts || {};
    var tab = o.tab === "storage" ? "storage" : "subs";
    var cat = o.cat && o.cat !== "all" ? String(o.cat) : "all";
    var query = foodguideNormalizeQuery(o.query);
    var tokens = foodguideTokens(query);
    var subMatched = [], stoMatched = [];
    foodguideSubs().forEach(function (s) {
      if (foodguideHasTokens(foodguideSubHaystack(s), tokens)) subMatched.push(s);
    });
    foodguideStorage().forEach(function (st) {
      if (foodguideHasTokens(foodguideStoHaystack(st), tokens)) stoMatched.push(st);
    });
    var subs = subMatched.filter(function (s) { return cat === "all" || s.cat === cat; });
    var storage = stoMatched.filter(function (st) { return cat === "all" || st.cat === cat; });
    return {
      tab: tab, cat: cat, query: query, tokens: tokens,
      subs: subs, storage: storage,
      subsMatched: subMatched.length, storageMatched: stoMatched.length,
      subsTotal: foodguideSubs().length, storageTotal: foodguideStorage().length
    };
  }
  function foodguideText(result, url) {
    if (!result || !result.items || !result.items.length) return "";
    var isSto = result.tab === "storage";
    var lines = ["🍽️ 오늘수저 " + (isSto ? "재료 보관·손질 사전" : "재료 대체 사전") +
      (result.query ? " — \"" + result.query + "\" 검색 결과" : "") + " " + result.items.length + "가지"];
    if (!isSto) {
      result.items.forEach(function (s, idx) {
        lines.push((idx + 1) + ". " + s.name + " — " + s.for);
        (s.subs || []).forEach(function (o, k) {
          lines.push("   " + (k + 1) + ") " + o.name + ": " + o.ratio + (o.note ? " (" + o.note + ")" : ""));
        });
        if (s.tip) lines.push("   💡 " + s.tip);
      });
    } else {
      result.items.forEach(function (st, idx) {
        lines.push((idx + 1) + ". " + st.name + " (" + foodguideStoCatLabel(st.cat) + ")");
        lines.push("   🧊 냉장: " + st.fridge);
        lines.push("   ❄️ 냉동: " + st.freeze);
        if (st.room) lines.push("   🌤️ 실온: " + st.room);
        (st.tips || []).forEach(function (t) { lines.push("   · " + t); });
      });
    }
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 모드별 맞춤 쿠팡 추천 ----------
     쿠팡 파트너스 설정(파트너 ID AF5533407 · 다이나믹 배너 위젯 1068092)은
     사이트 하단 배너와 같은 검증값만 그대로 씁니다. 지어낸 파트너스 단축링크는
     만들지 않고, 추천 검색어는 누구나 쓰는 쿠팡 검색 URL(coupangKeywordUrl)로 엽니다.
     모드·상황마다 다이나믹 배너 subId만 달리해 어느 모드에서 수수료가 나왔는지
     쿠팡 파트너스 리포트에서 구분할 수 있게 했습니다. */
  var COUPANG_PARTNER_ID = "AF5533407";
  var COUPANG_WIDGET_ID = "1068092";
  var COUPANG_DISCLOSURE = "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";

  function coupangKeywordUrl(query) {
    var q = String(query == null ? "" : query).replace(/·/g, " ").replace(/\s+/g, " ").trim();
    return "https://www.coupang.com/np/search?q=" + encodeURIComponent(q);
  }

  function coupangBannerSrc(subId) {
    return "https://ads-partners.coupang.com/widgets.html?id=" + COUPANG_WIDGET_ID +
      "&template=carousel&trackingCode=" + COUPANG_PARTNER_ID +
      "&subId=" + encodeURIComponent(subId || "") +
      "&width=680&height=140&tsource=";
  }

  /* 모드별 추천 묶음 — base는 상황 키가 없을 때, variants는 모드 안 상황별 값 */
  var COUPANG_RECO_SETS = {
    menu: {
      base: { kicker: "점심 집밥", title: "집에서 해 먹는 점심 재료",
        lead: "뽑은 메뉴를 집에서 만들 때 같이 찾기 좋은 것들이에요.",
        queries: ["밀키트", "즉석국", "간편 반찬"] },
      variants: {
        lunch: { kicker: "점심 집밥", title: "집에서 해 먹는 점심 재료",
          lead: "뽑은 점심 메뉴를 집에서 만들 때 같이 찾기 좋은 것들이에요.",
          queries: ["밀키트", "즉석국", "간편 반찬"] },
        drinks: { kicker: "홈카페", title: "집에서 마시는 한 잔",
          lead: "카페 대신 집에서 즐길 때 많이 찾는 것들이에요.",
          queries: ["커피 캡슐", "티백", "제로음료"] },
        dinner: { kicker: "저녁 집밥", title: "저녁 재료·간편식",
          lead: "저녁을 집에서 해 먹을 때 같이 찾기 좋은 것들이에요.",
          queries: ["밀키트", "즉석국", "간편 반찬"] },
        late: { kicker: "야식·안주", title: "야식과 다음 날 해장",
          lead: "안주·야식, 다음 날 해장까지 같이 챙겨 보세요.",
          queries: ["안주·마른안주", "즉석 해장국", "숙취해소제"] }
      }
    },
    brand: {
      base: { kicker: "치킨·피자 홈파티", title: "집에서 데워 먹을 때 함께 찾는 것",
        lead: "배달 음식을 집에서 데워 먹거나 안주를 곁들일 때.",
        queries: ["에어프라이어 종이호일", "치킨무", "치킨 소스"] },
      variants: {
        chicken: { kicker: "치킨 홈파티", title: "치킨과 함께 찾는 것",
          lead: "집에서 치킨을 데워 먹거나 안주를 곁들일 때.",
          queries: ["에어프라이어 종이호일", "치킨무", "치킨 소스"] },
        pizza: { kicker: "피자 홈파티", title: "피자와 함께 찾는 것",
          lead: "집에서 피자를 구워 먹거나 곁들일 때.",
          queries: ["피자 치즈", "페퍼로니", "피자 소스"] },
        cvs: { kicker: "편의점 조합", title: "편의점 인기 간식",
          lead: "편의점 꿀조합을 집에 쌓아 두고 찾을 때.",
          queries: ["컵라면", "즉석밥", "간식·과자"] }
      }
    },
    fridge: { kicker: "냉장고 정리", title: "재료 보관·조리 준비",
      lead: "남은 재료를 담아 두고 데워 먹기 좋은 것들.",
      queries: ["유리 밀폐용기", "소분 용기", "에어프라이어 종이호일"] },
    leftover: { kicker: "냉장고 파먹기", title: "재료 보관·조리 준비",
      lead: "남은 재료를 살려 먹을 때 같이 찾기 좋은 것들.",
      queries: ["유리 밀폐용기", "소분 용기", "에어프라이어 종이호일"] },
    diet: { kicker: "다이어트·고단백", title: "고단백 한 끼 재료",
      lead: "목표 칼로리·단백질을 채울 때 많이 찾는 것들.",
      queries: ["닭가슴살", "프로틴", "저칼로리 소스"] },
    weekly: { kicker: "주간 식단", title: "일주일 보관·조리 준비",
      lead: "한 주 식단을 만들어 두고 데워 먹기 좋은 것들.",
      queries: ["유리 밀폐용기", "소분 용기", "에어프라이어 종이호일"] },
    nutrition: { kicker: "칼로리 사전", title: "단백질·저칼로리 식품",
      lead: "검색한 음식과 함께 많이 찾는 것들.",
      queries: ["닭가슴살", "프로틴", "저칼로리 간식"] },
    situation: {
      base: { kicker: "상황별 추천", title: "오늘 상황에 함께 찾는 것",
        lead: "상황에 맞는 메뉴와 같이 찾기 좋은 것들.",
        queries: ["즉석 해장국", "간편식", "안주·마른안주"] },
      variants: {
        "late-light": { kicker: "가벼운 야식", title: "야식과 다음 날 해장",
          lead: "부담 없는 야식, 다음 날 해장까지 같이 챙겨 보세요.",
          queries: ["안주·마른안주", "즉석 해장국", "숙취해소제"] },
        "late-heavy": { kicker: "든든한 야식", title: "야식과 다음 날 해장",
          lead: "든든한 야식, 다음 날 해장까지 같이 챙겨 보세요.",
          queries: ["안주·마른안주", "즉석 해장국", "숙취해소제"] },
        "hangover-spicy": { kicker: "얼큰 해장", title: "해장에 함께 찾는 것",
          lead: "얼큰 국물 해장과 같이 찾기 좋은 것들.",
          queries: ["숙취해소제", "즉석 해장국", "해장 라면"] },
        "hangover-mild": { kicker: "담백 해장", title: "해장에 함께 찾는 것",
          lead: "담백한 해장과 같이 찾기 좋은 것들.",
          queries: ["숙취해소제", "즉석 해장국", "해장 라면"] },
        rain: { kicker: "비 오는 날", title: "비 오는 날 부침·국물",
          lead: "전·국물이 땡기는 날 같이 찾기 좋은 것들.",
          queries: ["부침가루", "간편 전", "즉석 국물"] },
        cold: { kicker: "한파·추운 날", title: "뜨끈한 국물·전골",
          lead: "찌개·전골이 땡기는 날 같이 찾기 좋은 것들.",
          queries: ["즉석국", "밀키트", "누룽지"] },
        solo: { kicker: "혼밥", title: "혼밥 간편식",
          lead: "혼자 간단히 먹을 때 찾기 좋은 것들.",
          queries: ["즉석밥", "1인분 간편식", "간편 반찬"] }
      }
    },
    value: { kicker: "1인분 가성비", title: "남은 음식 보관 준비",
      lead: "다음 날 남은 음식을 데워 먹기 좋은 것들.",
      queries: ["유리 밀폐용기", "소분 용기", "전자레인지 용기"] },
    shopping: { kicker: "장보기", title: "장보기와 함께 찾는 것",
      lead: "재료를 담아 두고 정리할 때 같이 찾기 좋은 것들.",
      queries: ["유리 밀폐용기", "소분 용기", "에어프라이어 종이호일"] },
    saving: { kicker: "식비 절약", title: "집밥·집 커피로 바꾸기",
      lead: "사 먹는 대신 집에서 만들어 먹을 때 찾는 것들.",
      queries: ["커피 캡슐", "유리 밀폐용기", "소분 용기"] },
    meals: { kicker: "식사 기록", title: "식단 관리 준비",
      lead: "먹은 메뉴를 기록하며 같이 찾기 좋은 것들.",
      queries: ["유리 밀폐용기", "소분 용기", "주방 저울"] },
    anju: { kicker: "회식·안주", title: "안주와 다음 날 해장",
      lead: "술자리 안주와 다음 날 해장까지 같이 챙겨 보세요.",
      queries: ["숙취해소제", "마른안주", "즉석 해장국"] },
    cafe: { kicker: "카페·간식", title: "홈카페와 간식",
      lead: "카페 대신 집에서 즐길 때 많이 찾는 것들.",
      queries: ["커피 캡슐", "디저트·간식", "제로음료"] },
    delivery: { kicker: "배달 vs 포장", title: "집에서 해 먹는 재료",
      lead: "배달 대신 집밥으로 바꿀 때 같이 찾기 좋은 것들.",
      queries: ["밀키트", "유리 밀폐용기", "에어프라이어 종이호일"] },
    cvs: { kicker: "편의점 조합", title: "편의점 인기 메뉴",
      lead: "편의점 조합을 집에서도 찾을 때.",
      queries: ["컵라면", "즉석밥", "닭가슴살"] },
    party: { kicker: "모임·홈파티 준비", title: "모임 그릇·음료와 다음 날 해장",
      lead: "여럿이 모일 때 챙기면 좋은 1회용 식기·음료, 다음 날 해장까지.",
      queries: ["종이컵·1회용 식기", "탄산음료", "숙취해소제"] },
    homevs: { kicker: "집밥 vs 외식", title: "집밥 재료·보관",
      lead: "외식 대신 집밥으로 바꿀 때 같이 찾기 좋은 것들.",
      queries: ["밀키트", "유리 밀폐용기", "소분 용기"] },
    safe: { kicker: "안심 외식", title: "제한 조건 맞춤 식품",
      lead: "알레르기·식성 제한이 있을 때 찾아보기 좋은 것들.",
      queries: ["글루텐프리 간식", "저당 소스", "무첨가 간식"] },
    mealprep: { kicker: "밀프렙", title: "밀프렙 유리용기·소분 용기",
      lead: "한 번 만들어 두고 나눠 담고 데울 때 많이 찾는 용기와 종이호일.",
      queries: ["유리 밀폐용기", "소분 용기", "에어프라이어 종이호일"] },
    caffeine: { kicker: "카페인·당류", title: "제로·디카페인 대체",
      lead: "카페인과 당류를 줄일 때 찾는 대체 음료.",
      queries: ["제로음료", "디카페인 캡슐", "스테비아"] },
    workout: { kicker: "운동 환산", title: "고단백·저칼로리 간식",
      lead: "먹은 만큼 움직여야 할 때 같이 찾기 좋은 것들.",
      queries: ["닭가슴살", "프로틴", "저칼로리 간식"] },
    solo: { kicker: "혼밥 추천", title: "혼밥 간편식",
      lead: "혼자 간단히 먹을 때 찾기 좋은 것들.",
      queries: ["1인분 간편식", "즉석밥", "소분 용기"] },
    night: {
      base: { kicker: "야식·해장", title: "야식과 다음 날 해장",
        lead: "야식, 다음 날 해장까지 같이 챙겨 보세요.",
        queries: ["안주·마른안주", "즉석 해장국", "숙취해소제"] },
      variants: {
        "late-light": { kicker: "부담 없는 야식", title: "야식과 다음 날 해장",
          lead: "부담 없는 야식, 다음 날 해장까지 같이 챙겨 보세요.",
          queries: ["안주·마른안주", "즉석 해장국", "숙취해소제"] },
        "late-heavy": { kicker: "든든한 야식", title: "야식과 다음 날 해장",
          lead: "든든한 야식, 다음 날 해장까지 같이 챙겨 보세요.",
          queries: ["안주·마른안주", "즉석 해장국", "숙취해소제"] },
        "cure-spicy": { kicker: "얼큰 해장", title: "해장에 함께 찾는 것",
          lead: "얼큰 국물 해장과 같이 찾기 좋은 것들.",
          queries: ["숙취해소제", "즉석 해장국", "해장 라면"] },
        "cure-mild": { kicker: "담백 해장", title: "해장에 함께 찾는 것",
          lead: "맑고 담백한 해장과 같이 찾기 좋은 것들.",
          queries: ["숙취해소제", "즉석 해장국", "해장 라면"] },
        "cure-soft": { kicker: "죽·음료 해장", title: "해장에 함께 찾는 것",
          lead: "죽 한 그릇과 따뜻한 음료로 달래는 날.",
          queries: ["숙취해소제", "즉석 죽", "생강차"] }
      }
    },
    spike: { kicker: "혈당·나트륨 체크", title: "저당·저염 대체 식품",
      lead: "당류와 나트륨을 줄일 때 같이 찾는 것들.",
      queries: ["곤약밥", "저염 간장", "저당 소스"] },
    office: { kicker: "직장인 점심", title: "도시락·밀프렙 준비",
      lead: "도시락을 싸거나 구독할 때 같이 찾는 것들.",
      queries: ["유리 밀폐용기", "소분 용기", "도시락 가방"] },
    weekplan: { kicker: "7일 식단 플래너", title: "연휴·설 일주일 장보기 준비",
      lead: "연휴·설 기간 7일 식단 재료를 한 번에 장보고 나눠 담을 때 좋은 것들.",
      queries: ["유리 밀폐용기", "소분 용기", "에어프라이어 종이호일"] },
    coupon: { kicker: "연말·설 배달 쿠폰", title: "모임 배달·포장 음식과 함께 찾는 것",
      lead: "연말·설 모임에 배달·포장 음식을 받아 먹을 때 같이 챙기면 좋은 것들.",
      queries: ["종이컵·1회용 식기", "물티슈", "탄산음료"] },
    expiry: { kicker: "소비기한 관리", title: "냉장고 보관·소분 준비",
      lead: "재료를 오래 싱싱하게 보관할 때 같이 찾는 것들.",
      queries: ["유리 밀폐용기", "지퍼백", "냉장고 정리 바구니"] },
    monthbudget: { kicker: "월 식비 페이스", title: "한 달 장보기·집밥 준비",
      lead: "한 달 식비를 아낄 때 미리 사 두면 좋은 대용량 장보기 품목.",
      queries: ["햇반", "계란", "닭가슴살"] },
    seasonal: {
      base: { kicker: "제철 식재료", title: "이번 달 제철 장보기",
        lead: "제철 재료를 장보고 보관할 때 같이 찾기 좋은 것들.",
        queries: ["제철 과일", "제철 채소", "제철 수산물"] },
      variants: {
        winter: { kicker: "겨울·설 제철", title: "겨울·설 제철 장보기",
          lead: "굴·과메기·딸기가 제맛인 겨울, 설 명절 장보기에도 같이 챙겨 보세요.",
          queries: ["과메기", "굴", "딸기"] },
        spring: { kicker: "봄 제철", title: "봄 제철 장보기",
          lead: "냉이·도다리·주꾸미가 올라오는 봄 장보기.",
          queries: ["냉이", "주꾸미", "도다리"] },
        summer: { kicker: "여름 제철", title: "여름 제철 장보기",
          lead: "민어·옥수수·복숭아가 제맛인 여름 장보기.",
          queries: ["민어", "옥수수", "복숭아"] },
        autumn: { kicker: "가을 제철", title: "가을 제철 장보기",
          lead: "전어·꽃게·단감이 올라오는 가을 장보기.",
          queries: ["전어", "꽃게", "단감"] }
      }
    },
    alcohol: { kicker: "연말·설 술자리 해장", title: "음주 후 수분·해장 준비",
      lead: "연말·신년·설 술자리 다음 날을 위해 미리 챙겨 두기 좋은 것들.",
      queries: ["숙취해소제", "이온음료", "즉석 해장국"],
      variants: {
        beer: { kicker: "맥주 마신 날", title: "맥주 안주·다음 날 해장",
          lead: "맥주 한 잔 뒤 안주와 다음 날 해장까지 같이 챙겨 보세요.",
          queries: ["맥주 안주", "마른안주", "숙취해소제"] },
        soju: { kicker: "소주 마신 날", title: "소주 안주·다음 날 해장",
          lead: "소주 자리 뒤 안주와 다음 날 해장까지 같이 챙겨 보세요.",
          queries: ["소주 안주", "마른안주", "숙취해소제"] },
        wine: { kicker: "와인·양주 마신 날", title: "와인·양주 안주·해장 준비",
          lead: "와인·양주 뒤에 곁들일 안주와 다음 날 해장 준비.",
          queries: ["치즈", "마른안주", "숙취해소제"] }
      } },
    splitbill: { kicker: "연말 회식·설 모임 정산", title: "2차 안주·다음 날 해장 준비",
      lead: "송년회·신년회·설 모임 2차 뒤에 챙기면 좋은 안주와 해장 준비.",
      queries: ["마른안주", "육포", "숙취해소제"] },
    foodguide: { kicker: "재료 대체·보관", title: "보관 용기·대체 조미료",
      lead: "남은 재료 보관과 집에 없는 재료 대신할 것들.",
      queries: ["유리 밀폐용기", "지퍼백", "굴소스"],
      variants: {
        storage: { kicker: "재료 보관·손질", title: "냉장·냉동 보관 준비",
          lead: "재료를 오래 싱싱하게 보관할 때 같이 찾기 좋은 것들.",
          queries: ["유리 밀폐용기", "지퍼백", "냉장고 정리 바구니"] }
      } },
    unitconv: { kicker: "명절·연말 요리 계량", title: "명절 요리 계량 도구",
      lead: "연말·설 음식을 몇 인분으로 늘릴 때 계량스푼·저울·계량컵으로 양을 맞춰 보세요.",
      queries: ["계량스푼", "전자저울", "요리 계량컵"] },
    timer: {
      base: { kicker: "조리 타이머", title: "주방 타이머·면 요리 준비",
        lead: "연말·연휴에 라면·파스타·계란을 알맞게 익히는 데 같이 있으면 좋은 것들.",
        queries: ["주방 타이머", "라면", "파스타 면"] },
      variants: {
        ramen: { kicker: "라면 타이머", title: "라면·토핑 준비",
          lead: "라면을 더 맛있게 먹을 때 같이 찾기 좋은 것들.",
          queries: ["라면", "계란", "주방 타이머"] },
        pasta: { kicker: "파스타 타이머", title: "파스타 면·소스 준비",
          lead: "파스타 면을 알덴테로 익힐 때 같이 챙기면 좋은 것들.",
          queries: ["파스타 면", "올리브유", "파스타 소스"] },
        egg: { kicker: "계란 타이머", title: "반숙·완숙 계란 준비",
          lead: "반숙·완숙을 시간 맞춰 익힐 때 같이 찾기 좋은 것들.",
          queries: ["계란", "반숙 계란", "주방 타이머"] }
      } },
    seollal: { kicker: "설 명절 상차림", title: "명절 장보기·선물 준비",
      lead: "떡국·갈비찜 재료에 설 선물까지, 명절 장보기에 같이 찾기 좋은 것들.",
      queries: ["떡국떡", "소갈비", "설 선물세트"] },
    meatcut: {
      base: { kicker: "고기·회 부위", title: "고기 구이·회 준비 도구",
        lead: "부위를 고르고 구울 때 같이 있으면 좋은 집게·가위·불판.",
        queries: ["고기 굽기용 집게", "정육용 가위", "고기 불판"] },
      variants: {
        beef: { kicker: "소고기 구이", title: "소고기 구이 준비",
          lead: "소고기를 맛있게 굽는 데 같이 챙기면 좋은 불판·집게.",
          queries: ["소고기", "고기 불판", "고기 굽기용 집게"] },
        pork: { kicker: "삼겹살·돼지고기 구이", title: "삼겹살 구이 준비",
          lead: "삼겹살·목살을 구울 때 같이 챙기면 좋은 것들.",
          queries: ["삼겹살", "고기 굽기용 집게", "쌈장"] },
        poultry: { kicker: "닭고기 구이", title: "닭고기 구이·조리 준비",
          lead: "닭다리·닭가슴살을 구울 때 같이 찾기 좋은 것들.",
          queries: ["닭다리살", "닭가슴살", "고기 온도계"] },
        fish: { kicker: "회·해산물", title: "회 준비·초장",
          lead: "회를 집에서 챙겨 먹을 때 같이 찾기 좋은 것들.",
          queries: ["회용 초장", "와사비", "회 칼"] }
      } },
    waste: {
      base: { kicker: "분리배출 가이드", title: "분리배출·주방 정리 용품",
        lead: "음식물·배달 용기를 버리기 전에 같이 있으면 좋은 것들.",
        queries: ["음식물 쓰레기 봉투", "싱크대 거름망", "분리수거함"] },
      variants: {
        foodok: { kicker: "음식물 쓰레기", title: "음식물 처리·탈수 용품",
          lead: "물기를 빼고 버리면 처리하기 좋은 것들.",
          queries: ["음식물 쓰레기 봉투", "싱크대 거름망", "음식물 탈수기"] },
        foodno: { kicker: "음식물 쓰레기 NO", title: "종량제 봉투·주방 쓰레기통",
          lead: "뼈·껍데기를 따로 담을 때 같이 있으면 좋은 것들.",
          queries: ["종량제 봉투", "주방 쓰레기통", "음식물 쓰레기 봉투"] },
        delivery: { kicker: "배달 용기", title: "배달 용기 세척·분리 용품",
          lead: "배달 용기를 씻어 분리배출할 때 같이 있으면 좋은 것들.",
          queries: ["배달 용기 세척 브러시", "분리수거함", "기름종이"] },
        recycle: { kicker: "재활용품", title: "분리수거함·재활용 정리",
          lead: "재활용품을 재질별로 모아 둘 때 같이 있으면 좋은 것들.",
          queries: ["분리수거함", "재활용 봉투", "페트병 압착기"] },
        oil: { kicker: "기름·폐식용유", title: "폐식용유 정리 용품",
          lead: "폐식용유를 모아 버릴 때 같이 있으면 좋은 것들.",
          queries: ["폐식용유 응고제", "폐식용유 수거병", "기름걸이"] }
      } },
    protein: {
      base: { kicker: "단백질 가성비", title: "고단백 식품·보충제",
        lead: "단백질 1g당 가격이 싼 식품을 비교했어요. 대용량 닭가슴살·프로틴도 같이 찾아보세요.",
        queries: ["닭가슴살 대용량", "프로틴 파우더", "그릭요거트"] },
      variants: {
        meat: { kicker: "육류·달걀", title: "닭가슴살·계란·고기",
          lead: "고단백 육류와 달걀을 찾을 때. 대용량 닭가슴살도 함께.",
          queries: ["닭가슴살 대용량", "닭다리살", "계란"] },
        legume: { kicker: "두부·콩·견과", title: "두부·콩·견과",
          lead: "식물성 단백질 재료를 찾을 때.",
          queries: ["두부", "검은콩", "렌틸콩"] },
        dairy: { kicker: "유제품", title: "우유·요거트·치즈",
          lead: "유제품으로 단백질을 채울 때.",
          queries: ["그릭요거트", "우유", "코티지치즈"] },
        seafood: { kicker: "수산·통조림", title: "참치캔·고등어·연어",
          lead: "생선과 통조림으로 단백질을 채울 때.",
          queries: ["참치캔", "고등어", "연어"] },
        supp: { kicker: "간편·보충제", title: "프로틴·단백질 간식",
          lead: "간편하게 단백질을 보충할 때.",
          queries: ["프로틴 파우더", "프로틴바", "닭가슴살 소시지"] }
      } },
    holidaykcal: {
      base: { kicker: "설 명절 음식 칼로리", title: "명절 상차림·소분 용품",
        lead: "떡국·갈비찜·전으로 꾸린 명절 한 끼, 같이 있으면 좋은 상차림·보관 용품.",
        queries: ["명절 음식 포장 용기", "반찬통", "유리 밀폐용기"] },
      variants: {
        guk: { kicker: "국·탕", title: "떡국·만둣국 만들기",
          lead: "떡국·떡만둣국을 끓일 때 같이 있으면 좋은 재료와 용품.",
          queries: ["떡국떡", "만두", "사골육수"] },
        main: { kicker: "주찬", title: "갈비찜·잡채 준비",
          lead: "갈비찜·잡채·수육을 차릴 때 같이 찾기 좋은 것들.",
          queries: ["소갈비", "당면", "잡채용 채소"] },
        jeon: { kicker: "전·부침", title: "전 부치기 준비",
          lead: "명절 전을 부칠 때 기름을 줄여 주는 도구와 재료.",
          queries: ["부침가루", "키친타월", "전용 프라이팬"] },
        namul: { kicker: "나물·무침", title: "나물 무침 준비",
          lead: "나물·생채를 싱겁게 무칠 때 같이 찾기 좋은 것들.",
          queries: ["참기름", "시금치", "도라지"] },
        kimchi: { kicker: "김치", title: "김치·겉절이 준비",
          lead: "배추김치·겉절이를 담글 때 같이 있으면 좋은 것들.",
          queries: ["김치통", "배추김치", "동치미"] },
        dessert: { kicker: "후식·한과", title: "한과·식혜·과일",
          lead: "약과·식혜 대신 당을 줄일 후식과 차 도구.",
          queries: ["한과", "식혜", "배"] }
      } },
    reheat: {
      base: { kicker: "재가열 시간", title: "전자레인지·에어프라이어 용품",
        lead: "남은 음식을 데울 때 같이 있으면 좋은 용기와 종이호일.",
        queries: ["전자레인지 용기", "에어프라이어 종이호일", "유리 밀폐용기"] },
      variants: {
        soup: { kicker: "국·찌개·죽", title: "국물 데우기 용기",
          lead: "국·찌개를 끓어 넘치지 않게 데울 때 같이 찾기 좋은 것들.",
          queries: ["전자레인지 용기", "냄비", "국물 용기"] },
        main: { kicker: "찜·반찬", title: "찜·반찬 데우기",
          lead: "갈비찜·잡채·나물을 고르게 데울 때 같이 있으면 좋은 것들.",
          queries: ["전자레인지 용기", "유리 밀폐용기", "키친타월"] },
        rice: { kicker: "밥·면", title: "밥·면 데우기",
          lead: "밥·카레·파스타를 데울 때 같이 찾기 좋은 것들.",
          queries: ["전자레인지 밥그릇", "전자레인지 용기", "밀폐용기"] },
        jeon: { kicker: "전·만두", title: "전·만두 바삭하게",
          lead: "전·만두를 바삭하게 데울 때 같이 있으면 좋은 것들.",
          queries: ["에어프라이어 종이호일", "에어프라이어", "키친타월"] },
        snack: { kicker: "빵·간식", title: "빵·떡 데우기",
          lead: "빵·떡을 부드럽게 데울 때 같이 찾기 좋은 것들.",
          queries: ["전자레인지 용기", "에어프라이어 종이호일", "밀폐용기"] },
        fried: { kicker: "고기·튀김", title: "치킨·튀김 바삭하게",
          lead: "치킨·튀김을 바삭하게 데울 때 같이 있으면 좋은 것들.",
          queries: ["에어프라이어 종이호일", "에어프라이어", "기름종이"] }
      } },
    giftset: {
      base: { kicker: "설 선물세트", title: "설 선물세트·포장재",
        lead: "선물세트를 고르거나 포장해 나눠 줄 때 같이 찾기 좋은 것들.",
        queries: ["설 선물세트", "선물 포장지", "선물 보자기"] },
      variants: {
        beef: { kicker: "한우·육류 세트", title: "한우 선물세트·보관·구이 용품",
          lead: "한우 선물세트를 고르거나 받은 뒤 보관·구이할 때 같이 찾기 좋은 것들.",
          queries: ["한우 선물세트", "고기 보관 용기", "스테이크 팬"] },
        seafood: { kicker: "굴비·수산 세트", title: "굴비 선물세트·조리·보관",
          lead: "굴비를 고르거나 부드럽게 굽고 남은 것을 보관할 때.",
          queries: ["굴비 선물세트", "에어프라이어 종이호일", "밀폐용기"] },
        fruit: { kicker: "과일 세트", title: "과일 선물세트·보관·포장",
          lead: "제철 과일 선물세트를 고르거나 신선하게 들고 다닐 때.",
          queries: ["과일 선물세트", "보냉 쇼핑백", "과일 보관 용기"] },
        nut: { kicker: "견과 세트", title: "견과 선물세트·보관 용품",
          lead: "견과 선물세트를 고르거나 오래 바삭하게 보관할 때.",
          queries: ["견과 선물세트", "견과 보관 용기", "지퍼백"] },
        canned: { kicker: "김·통조림 세트", title: "김 선물세트·보관",
          lead: "김·통조림 선물세트를 챙기거나 보관할 때 같이 찾기 좋은 것들.",
          queries: ["김 선물세트", "김 보관 용기", "참치"] }
      } },
    sober: {
      base: { kicker: "금주·절주", title: "무알콜 맥주·탄산수·허브티",
        lead: "술 대신 마실 무알콜 맥주·탄산수·허브티로 수분을 챙겨 보세요.",
        queries: ["무알콜 맥주", "탄산수", "허브티"] },
      variants: {
        soju: { kicker: "소주 대신", title: "무알콜 소주·탄산수·안주 대체",
          lead: "소주가 생각날 때 대신할 무알콜 음료와 안주.",
          queries: ["무알콜 소주", "탄산수", "마른안주"] },
        beer: { kicker: "맥주 대신", title: "무알콜 맥주·탄산수",
          lead: "맥주 대신 마실 무알콜 맥주와 탄산수.",
          queries: ["무알콜 맥주", "제로 맥주", "탄산수"] },
        wine: { kicker: "와인 대신", title: "무알콜 스파클링·토닉·허브티",
          lead: "와인 대신 마실 무알콜 스파클링과 토닉·허브티.",
          queries: ["무알콜 스파클링", "토닉워터", "허브티"] },
        makgeolli: { kicker: "막걸리 대신", title: "막걸리 대체 음료",
          lead: "막걸리 대신 마실 곡물 음료와 간식.",
          queries: ["식혜", "곡물 라떼", "무알콜 막걸리"] },
        highball: { kicker: "하이볼 대신", title: "토닉워터·무알콜 하이볼",
          lead: "하이볼 대신 마실 토닉워터와 무알콜 하이볼.",
          queries: ["토닉워터", "무알콜 하이볼", "탄산수"] },
        whisky: { kicker: "위스키 대신", title: "허브티·무알콜 위스키",
          lead: "위스키 대신 천천히 즐길 허브티와 무알콜 위스키.",
          queries: ["무알콜 위스키", "허브티", "탄산수"] },
        cheongha: { kicker: "청하 대신", title: "무알콜 스파클링·탄산수",
          lead: "청하 대신 마실 무알콜 스파클링과 탄산수·허브티.",
          queries: ["무알콜 스파클링", "탄산수", "허브티"] }
      } },
    charye: {
      base: { kicker: "설 차례상", title: "차례상 제기·향초·접시",
        lead: "차례상을 차릴 때 같이 챙기면 좋은 제기와 향·초, 접시들이에요.",
        queries: ["제기 세트", "차례용 향·초", "제사 음식 접시"] },
      variants: {
        traditional: { kicker: "전통 5열 차례상", title: "전통 제기·향초·탕기",
          lead: "5열로 차리는 전통 차례상에 맞는 제기·탕기·향초를 함께 챙겨 보세요.",
          queries: ["제기 세트", "차례용 향·초", "탕기 3종"] },
        simple: { kicker: "간소 3열 차례상", title: "간소 차례상 접시·향초",
          lead: "3열로 간소하게 차릴 때 쓰는 접시와 향·초를 함께 챙겨 보세요.",
          queries: ["차례용 접시", "차례용 향·초", "제사 수저"] },
        buddhist: { kicker: "불교식 채식 차례상", title: "차기·다기·채식 차례 용품",
          lead: "차로 올리는 불교식 차례상에 맞는 다기와 채식 접시를 함께 찾아보세요.",
          queries: ["다기 세트", "차례용 접시", "제사 수저"] }
      } },
    hleft: {
      base: { kicker: "남은 명절 음식", title: "남은 음식 보관·재료 용품",
        lead: "남은 명절 음식을 소분해 담을 용기와 다시 요리할 재료를 함께 챙겨 보세요.",
        queries: ["밀폐용기", "지퍼백", "에어프라이어 종이호일"] },
      variants: {
        jeon: { kicker: "남은 전", title: "전 데우기·보관 용품",
          lead: "남은 전을 바삭하게 다시 데우거나 담아 둘 때 좋은 것들이에요.",
          queries: ["에어프라이어 종이호일", "키친타월", "밀폐용기"] },
        namul: { kicker: "남은 나물", title: "나물 무침·보관 재료",
          lead: "남은 나물로 국·비빔밥을 만들 때 더할 재료와 보관 용기예요.",
          queries: ["참기름", "깨소금", "밀폐용기"] },
        tteok: { kicker: "남은 떡", title: "떡볶이·떡국 재료",
          lead: "남은 떡으로 떡볶이·떡국을 만들 때 함께 찾기 좋은 재료예요.",
          queries: ["떡볶이 소스", "어묵", "사골 육수"] },
        main: { kicker: "남은 고기·주찬", title: "주찬 다시 요리 재료·용기",
          lead: "남은 갈비찜·수육·잡채를 다른 요리로 바꿀 때 좋은 재료와 용기예요.",
          queries: ["밀폐용기", "지퍼백", "당면"] },
        dessert: { kicker: "남은 한과·과일", title: "후식·한과 활용 재료",
          lead: "남은 약과와 배로 후식을 만들 때 함께 찾기 좋은 재료예요.",
          queries: ["그릭요거트", "견과", "밀폐용기"] }
      } },
    soup: {
      base: { kicker: "겨울 국물·전골", title: "겨울 국물·전골 재료",
        lead: "겨울 국물·전골에 들어가는 재료와 냄비·용기를 함께 챙겨 보세요.",
        queries: ["사골 육수", "밀키트 국물", "냄비"] },
      variants: {
        meat: { kicker: "사골·고기 육수", title: "사골·고기 국물 재료",
          lead: "사골·양지로 진한 고기 육수를 낼 때 함께 찾는 재료예요.",
          queries: ["사골 육수", "소고기 국거리", "당면"] },
        anchovy: { kicker: "멸치·다시마 육수", title: "멸치·다시마 국물 재료",
          lead: "멸치·다시마로 맑은 육수를 낼 때 함께 찾는 재료예요.",
          queries: ["국물용 멸치", "다시마", "어묵"] },
        kimchi: { kicker: "김치·고추장 육수", title: "김치·고추장 국물 재료",
          lead: "김치·고추장으로 얼큰한 국물을 낼 때 함께 찾는 재료예요.",
          queries: ["배추김치", "고추장", "두부"] },
        seafood: { kicker: "해물·조개 육수", title: "해물·조개 국물 재료",
          lead: "조개·해물로 시원한 국물을 낼 때 함께 찾는 재료예요.",
          queries: ["조개·바지락", "해물 모둠", "국물용 멸치"] }
      } },
    ramen: {
      base: { kicker: "라면 꿀조합", title: "라면 토핑 재료",
        lead: "라면에 곁들일 토핑과 조리 도구를 함께 챙겨 보세요.",
        queries: ["라면", "계란", "대파"] },
      variants: {
        mild: { kicker: "국물라면 토핑", title: "국물라면 토핑 재료",
          lead: "국물라면에 넣기 좋은 계란·대파·치즈를 함께 찾아보세요.",
          queries: ["라면", "계란", "슬라이스 치즈"] },
        spicy: { kicker: "매운 라면 토핑", title: "매운 라면 중화 재료",
          lead: "매운 라면의 매운맛을 누르는 치즈·우유·계란을 함께 찾아보세요.",
          queries: ["매운 라면", "슬라이스 치즈", "우유"] },
        cup: { kicker: "컵라면 토핑", title: "컵라면 곁들임",
          lead: "컵라면에 곁들이기 좋은 계란·대파·참기를 함께 찾아보세요.",
          queries: ["컵라면", "계란", "대파"] },
        sauce: { kicker: "짜장·비빔면 토핑", title: "짜장·비빔면 재료",
          lead: "짜장·비빔면에 곁들이기 좋은 김치·계란·참기름을 함께 찾아보세요.",
          queries: ["짜장라면", "비빔면", "김치"] }
      } },
    seasoning: {
      base: { kicker: "한식 양념 비율", title: "한식 양념·조미료 재료",
        lead: "한식 양념을 계량할 때 함께 챙기면 좋은 기본 양념과 계량 도구예요.",
        queries: ["간장", "고추장", "고춧가루"] },
      variants: {
        stirfry: { kicker: "볶음 요리 양념", title: "볶음·구이 양념 재료",
          lead: "제육·불고기·오징어볶음 같은 볶음 요리에 맞춘 양념 재료예요.",
          queries: ["간장", "고추장", "고춧가루"] },
        jorim: { kicker: "조림 요리 양념", title: "조림 양념 재료",
          lead: "두부·감자·고등어조림에 맞춘 간장·물엿·맛술이에요.",
          queries: ["간장", "물엿", "맛술"] },
        stew: { kicker: "찜·국·찌개 양념", title: "찜·국·찌개 양념 재료",
          lead: "닭볶음탕·갈비찜·미역국·김치찌개에 맞춘 양념 재료예요.",
          queries: ["국간장", "고추장", "고춧가루"] },
        sauce: { kicker: "분식·양념장", title: "떡볶이·비빔장 재료",
          lead: "떡볶이·비빔장·간장계란밥에 맞춘 양념 재료예요.",
          queries: ["고추장", "설탕", "참기름"] },
        side: { kicker: "밑반찬 양념", title: "밑반찬 양념 재료",
          lead: "계란말이·어묵볶음·멸치볶음에 맞춘 양념 재료예요.",
          queries: ["간장", "물엿", "통깨"] }
      } }
  };
  /* 31차: 에어프라이어 온도·시간 변환기 — 갈래별 추천 용품 */
  COUPANG_RECO_SETS.airfryer = {
    base: { kicker: "에어프라이어", title: "에어프라이어 용품",
      lead: "에어프라이어 조리에 함께 쓰면 좋은 종이호일·실리콘 용기·집게예요.",
      queries: ["에어프라이어 종이호일", "실리콘 용기", "에어프라이어 집게"] },
    variants: {
      frozen: { kicker: "냉동식품 에어프라이어", title: "냉동식품 조리 용품",
        lead: "냉동식품을 바삭하게 구울 때 함께 쓰는 종이호일과 실리콘 용기예요.",
        queries: ["에어프라이어 종이호일", "실리콘 용기", "에어프라이어 바구니"] },
      meat: { kicker: "고기·생선 에어프라이어", title: "구이용 용품·집게",
        lead: "고기·생선을 뒤집기 좋게 구울 때 함께 쓰는 종이호일과 집게예요.",
        queries: ["에어프라이어 종이호일", "고기 집게", "에어프라이어 그릴"] },
      veg: { kicker: "채소 구이 에어프라이어", title: "채소 구이 용품",
        lead: "채소를 기름 적게 구울 때 함께 쓰는 오일 스프레이와 종이호일이에요.",
        queries: ["에어프라이어 종이호일", "오일 스프레이", "실리콘 용기"] },
      etc: { kicker: "두부·떡 에어프라이어", title: "구이용 용품·키친타월",
        lead: "두부·떡 물기를 닦고 구울 때 함께 쓰는 키친타월과 종이호일이에요.",
        queries: ["에어프라이어 종이호일", "키친타월", "실리콘 용기"] }
    }
  };

  /* 32차: 마트 단가 비교 — 비교 기준(단위)별 추천 용품 */
  COUPANG_RECO_SETS.unitprice = {
    base: { kicker: "마트 단가 비교", title: "마트 장보기·계산 용품",
      lead: "단가를 비교하며 장볼 때 함께 쓰면 좋은 주방 저울·계량컵·장바구니예요.",
      queries: ["주방 저울", "계량컵", "장바구니"] },
    variants: {
      g: { kicker: "100g당 무게 비교", title: "주방 저울·계량 도구",
        lead: "무게로 단가를 비교할 때 함께 쓰는 주방 저울과 계량 도구예요.",
        queries: ["주방 저울", "계량컵", "밀폐용기"] },
      ml: { kicker: "100ml당 부피 비교", title: "계량컵·보관 용기",
        lead: "부피로 단가를 비교할 때 함께 쓰는 계량컵과 보관 용기예요.",
        queries: ["계량컵", "주방 저울", "밀폐용기"] },
      ea: { kicker: "1개당 개수 비교", title: "보관함·소분 용품",
        lead: "낱개로 사서 나눠 담을 때 함께 쓰는 보관함과 지퍼백이에요.",
        queries: ["계란 보관함", "지퍼백", "밀폐용기"] }
    }
  };

  /* 33차: 쌀·잡곡 밥물 계량 — 곡물 갈래별 추천 용품 */
  COUPANG_RECO_SETS.rice = {
    base: { kicker: "쌀·밥물 계량", title: "쌀·잡곡·계량 용품",
      lead: "밥 지을 때 함께 쓰면 좋은 쌀·잡곡과 계량컵·쌀통이에요.",
      queries: ["쌀 10kg", "쌀통", "계량컵"] },
    variants: {
      white: { kicker: "백미·찹쌀 밥물", title: "백미·찹쌀·쌀통",
        lead: "백미·찹쌀로 밥을 지을 때 함께 쓰는 쌀과 쌀통·계량컵이에요.",
        queries: ["백미 10kg", "쌀통", "밥솥 계량컵"] },
      brown: { kicker: "현미·발아현미 밥물", title: "현미·발아현미·쌀통",
        lead: "현미·발아현미를 불려 밥 지을 때 함께 쓰는 현미와 쌀통이에요.",
        queries: ["현미", "발아현미", "쌀통"] },
      mixed: { kicker: "잡곡·콩·보리 밥물", title: "잡곡·보리·콩",
        lead: "잡곡밥·콩밥·보리밥을 지을 때 함께 쓰는 잡곡과 보리·콩이에요.",
        queries: ["잡곡", "보리쌀", "콩"] },
      oat: { kicker: "오트밀밥", title: "오트밀·귀리",
        lead: "귀리 오트밀로 밥을 지을 때 함께 쓰는 오트밀과 귀리예요.",
        queries: ["오트밀", "귀리", "오트밀 용기"] },
      juk: { kicker: "쌀죽", title: "쌀죽·죽 용품",
        lead: "쌀죽을 끓일 때 함께 쓰는 쌀과 죽용기·계량컵이에요.",
        queries: ["쌀죽", "죽용기", "계량컵"] }
    }
  };

  /* 34차: 국·찌개 육수 비율 — 육수 갈래별 추천 재료 */
  COUPANG_RECO_SETS.broth = {
    base: { kicker: "육수 비율", title: "멸치·다시마·육수 재료",
      lead: "육수를 낼 때 함께 쓰면 좋은 국물용 멸치·다시마와 육수팩이에요.",
      queries: ["국물용 멸치", "다시마", "육수팩"] },
    variants: {
      anchovy: { kicker: "멸치·다시마 육수", title: "국물용 멸치·다시마",
        lead: "멸치·다시마 육수를 낼 때 함께 쓰는 국물용 멸치와 다시마예요.",
        queries: ["국물용 멸치", "다시마", "육수팩"] },
      veg: { kicker: "채수·다시마 육수", title: "건표고·다시마·가쓰오",
        lead: "채소·표고·가쓰오 육수를 낼 때 함께 쓰는 건표고와 다시마·가쓰오부시예요.",
        queries: ["건표고버섯", "다시마", "가쓰오부시"] },
      meat: { kicker: "사골·고기·닭 육수", title: "사골·양지·닭",
        lead: "사골·소고기·닭 육수를 낼 때 함께 쓰는 사골과 양지·닭이에요.",
        queries: ["사골", "양지", "닭 한마리"] },
      seafood: { kicker: "해물·조개 육수", title: "바지락·건새우·조개",
        lead: "바지락·건새우·해물 육수를 낼 때 함께 쓰는 조개와 건새우예요.",
        queries: ["바지락", "건새우", "조개"] }
    }
  };

  /* 35차: 냉동 해동 가이드 — 식재료 갈래별 추천 용품 + 방법별(tier) 추가 안내 */
  COUPANG_RECO_SETS.defrost = {
    base: { kicker: "냉동 해동", title: "해동 트레이·실리콘 보관백",
      lead: "해동할 때 함께 쓰면 좋은 해동 트레이와 실리콘 보관백이에요.",
      queries: ["해동 트레이", "실리콘 보관백", "중심온도계"] },
    variants: {
      meat: { kicker: "고기 해동", title: "해동 트레이·고기용 밀폐용기",
        lead: "고기를 안전하게 녹일 때 함께 쓰는 해동 트레이와 밀폐용기예요.",
        queries: ["해동 트레이", "실리콘 보관백", "중심온도계"] },
      poultry: { kicker: "닭·가금 해동", title: "해동 트레이·중심온도계",
        lead: "닭가슴살·통닭을 녹이고 익힘을 확인할 때 함께 쓰는 용품이에요.",
        queries: ["해동 트레이", "중심온도계", "실리콘 보관백"] },
      seafood: { kicker: "해산물 해동", title: "해동 트레이·채반",
        lead: "생선·새우 해동에 함께 쓰는 트레이와 채반이에요.",
        queries: ["해동 트레이", "채반", "실리콘 보관백"] },
      cooked: { kicker: "밥·찌개 해동", title: "전자레인지 용기·덮개",
        lead: "냉동밥·국 용기를 데울 때 함께 쓰는 전자레인지 용기예요.",
        queries: ["전자레인지 용기", "전자레인지 덮개", "중심온도계"] },
      bakery: { kicker: "빵 해동", title: "지퍼백·토스터",
        lead: "빵을 소분 보관하고 구울 때 함께 쓰는 용품이에요.",
        queries: ["지퍼백", "토스터", "에어프라이어 용기"] }
    }
  };

  /* 36차: 전자레인지 와트 변환 — 프리셋 갈래별 추천 용품 + 방향별(tier) 안내 */
  COUPANG_RECO_SETS.mwatt = {
    base: { kicker: "전자레인지 데우기", title: "전자레인지용 용기·덮개",
      lead: "전자레인지로 데울 때 함께 쓰는 전용 용기와 덮개예요.",
      queries: ["전자레인지용 용기", "전자레인지 덮개", "전자레인지 랩"] },
    variants: {
      meal: { kicker: "도시락·즉석밥 데우기", title: "전자레인지용 용기·즉석밥",
        lead: "도시락·즉석밥을 데울 때 함께 쓰는 전자레인지용 용기와 덮개예요.",
        queries: ["전자레인지용 용기", "전자레인지 덮개", "즉석밥"] },
      frozen: { kicker: "냉동식품 데우기", title: "냉동만두·브리또·찜기",
        lead: "냉동만두·피자·브리또를 데울 때 함께 보면 좋은 용품이에요.",
        queries: ["냉동만두", "냉동 브리또", "전자레인지 찜기"] },
      reheat: { kicker: "간단 데우기", title: "전자레인지 덮개·용기",
        lead: "국물·반찬을 간단히 데울 때 함께 쓰는 덮개와 용기예요.",
        queries: ["전자레인지 덮개", "전자레인지용 용기", "전자레인지 랩"] }
    }
  };

  /* 37차: 홈카페 원두·물 비율 — 추출 방식 6종별 추천 용품 + 진하기별(tier) 안내 */
  COUPANG_RECO_SETS.coffeebrew = {
    base: { kicker: "홈카페", title: "커피 원두·드리퍼·주방 저울",
      lead: "집에서 커피를 내릴 때 함께 쓰는 원두와 드리퍼·주방 저울이에요.",
      queries: ["커피 원두", "드리퍼", "주방 저울"] },
    variants: {
      handdrip: { kicker: "핸드드립", title: "드리퍼·커피 필터·드립 주전자",
        lead: "핸드드립에 함께 쓰는 드리퍼와 종이필터, 가늘게 조절되는 주전자예요.",
        queries: ["드리퍼", "커피 필터", "드립 주전자"] },
      icedrip: { kicker: "아이스 급랭 드립", title: "커피 서버·얼음틀·드리퍼",
        lead: "얼음 위로 바로 드립할 때 함께 쓰는 서버와 얼음틀, 드리퍼예요.",
        queries: ["커피 서버", "얼음틀", "드리퍼"] },
      coldbrew: { kicker: "콜드브루", title: "콜드브루 병·필터·원두",
        lead: "콜드브루 원액을 우려 거를 때 함께 쓰는 병과 필터, 굵게 간 원두예요.",
        queries: ["콜드브루 병", "콜드브루 필터", "콜드브루 원두"] },
      frenchpress: { kicker: "프렌치프레스", title: "프렌치프레스·커피 원두",
        lead: "프렌치프레스로 진한 커피를 내릴 때 함께 보는 용품이에요.",
        queries: ["프렌치프레스", "커피 원두", "주방 저울"] },
      aeropress: { kicker: "에어로프레스", title: "에어로프레스·필터·원두",
        lead: "에어로프레스로 내릴 때 함께 챙기는 종이필터와 원두예요.",
        queries: ["에어로프레스", "에어로프레스 필터", "커피 원두"] },
      mokapot: { kicker: "모카포트", title: "모카포트·모카용 원두",
        lead: "모카포트와 모카용 원두, 계량컵을 함께 찾아보세요.",
        queries: ["모카포트", "모카 원두", "계량컵"] }
    }
  };

  /* 38차: 파스타 면 계량·삶기 — 면 갈래(긴 면·짧은 면·생면)별 추천 용품 + 익힘별(tier) 안내 */
  COUPANG_RECO_SETS.pasta = {
    base: { kicker: "파스타", title: "파스타 면·소스·냄비",
      lead: "파스타를 삶을 때 함께 쓰는 면과 소스, 넉넉한 냄비예요.",
      queries: ["파스타 면", "파스타 소스", "파스타 냄비"] },
    variants: {
      long: { kicker: "긴 면", title: "스파게티·링귀니·오일",
        lead: "스파게티·링귀니 같은 긴 면을 삶을 때 함께 쓰는 면과 올리브오일이에요.",
        queries: ["스파게티", "링귀니", "올리브오일"] },
      short: { kicker: "짧은 면", title: "펜네·리가토니·파마산",
        lead: "펜네·푸실리·리가토니 같은 짧은 면에 함께 쓰는 면과 치즈·소스예요.",
        queries: ["펜네", "푸실리", "파마산 치즈"] },
      fresh: { kicker: "생면", title: "생면 파스타·세몰리나·소스",
        lead: "생면·탈리아텔레를 삶을 때 함께 쓰는 생면과 세몰리나, 소스예요.",
        queries: ["생면 파스타", "세몰리나", "파스타 소스"] }
    }
  };

  /* 39차: 피클·장아찌·소금물 — 탭 갈래(pickle·jang·brine)별 추천 용품 + 결과 구간(tier) 안내 */
  COUPANG_RECO_SETS.pickle = {
    base: { kicker: "피클·장아찌", title: "피클·장아찌 준비물",
      lead: "피클·장아찌를 담글 때 함께 쓰는 유리 밀폐병과 피클링 스파이스, 주방저울이에요.",
      queries: ["유리 밀폐병", "피클링 스파이스", "주방저울"] },
    variants: {
      pickle: { kicker: "피클 단촛물", title: "피클 단촛물 준비물",
        lead: "수제 피클 단촛물에 쓰는 유리 밀폐병·피클링 스파이스·굵은소금이에요.",
        queries: ["유리 밀폐병", "피클링 스파이스", "굵은소금"] },
      jang: { kicker: "간장 장아찌", title: "장아찌 절임장 재료",
        lead: "간장 장아찌 절임장에 쓰는 진간장·식초·유리 밀폐병이에요.",
        queries: ["진간장", "식초", "유리 밀폐병"] },
      brine: { kicker: "소금물 염도", title: "소금물·브라이닝 준비물",
        lead: "소금물 절임·브라이닝에 쓰는 천일염과 주방저울, 밀폐 용기예요.",
        queries: ["천일염", "주방저울", "밀폐 용기"] }
    }
  };

  /* 40차: 베이킹 틀 크기·배합 변환 — 바꿀 틀 모양(원형·정사각·직사각·파운드·머핀)별 추천 용품 + 배율 구간(tier) 안내 */
  COUPANG_RECO_SETS.bakingpan = {
    base: { kicker: "베이킹 틀", title: "베이킹 틀·오븐 용품",
      lead: "베이킹 틀을 바꿔 구울 때 함께 쓰는 케이크틀과 오븐 온도계, 유산지예요.",
      queries: ["원형 케이크틀", "오븐 온도계", "유산지"] },
    variants: {
      round: { kicker: "원형 틀", title: "원형 케이크틀·유산지",
        lead: "원형 케이크틀과 유산지, 오븐 온도계를 함께 준비해 보세요.",
        queries: ["원형 케이크틀", "유산지", "오븐 온도계"] },
      square: { kicker: "정사각 틀", title: "정사각 케이크틀·유산지",
        lead: "정사각 케이크틀과 유산지, 오븐 온도계를 함께 찾아보세요.",
        queries: ["정사각 케이크틀", "유산지", "오븐 온도계"] },
      rect: { kicker: "직사각 틀", title: "직사각 시트팬·유산지",
        lead: "직사각 시트팬과 유산지, 오븐 온도계를 함께 준비해 보세요.",
        queries: ["직사각 케이크틀", "유산지", "오븐 온도계"] },
      pound: { kicker: "파운드틀", title: "파운드틀·유산지",
        lead: "파운드틀과 유산지, 오븐 온도계를 함께 찾아보세요.",
        queries: ["파운드틀", "유산지", "오븐 온도계"] },
      muffin: { kicker: "머핀틀", title: "머핀틀 12구·머핀컵",
        lead: "머핀틀 12구와 종이 머핀컵, 오븐 온도계를 함께 챙겨 보세요.",
        queries: ["머핀틀 12구", "머핀컵", "오븐 온도계"] }
    }
  };

  var COUPANG_RECO_MODES = ["menu", "brand", "fridge", "diet", "weekly", "nutrition",
    "situation", "value", "shopping", "saving", "meals", "anju", "cafe", "delivery",
    "cvs", "party", "homevs", "safe", "mealprep", "caffeine", "workout", "solo",
    "leftover", "night", "spike", "office", "weekplan", "coupon", "expiry", "monthbudget",
    "seasonal", "alcohol", "splitbill", "foodguide", "unitconv", "timer", "seollal", "meatcut", "waste", "protein",
    "holidaykcal", "reheat", "giftset", "sober", "charye", "hleft", "soup", "ramen", "seasoning", "airfryer", "unitprice", "rice", "broth", "defrost", "mwatt", "coffeebrew", "pasta", "pickle", "bakingpan"];

  /* ---------- 결과값 기반 추천 정밀화 (24차) ----------
     · COUPANG_RECO_TIERS[mode][tier]: 그 모드의 variants/base 위에 kicker·title·lead·queries 를 덮어씁니다.
       (queries 가 없으면 extra 를 앞에 붙여 기본 검색어와 합치고(skip 은 빼고), 겹치는 검색어는 한 번만 — 칩은 최대 3개)
     · 문구·검색어의 {dish}·{cat}·{budget}·{people}·{kcal}·{caffeine} 자리에는 ctx.vars 값이 들어갑니다.
     · subId 는 foodpick_<mode>[_<variant>][_<tier>] 로 결과 구분이 쿠팡 파트너스 리포트에 남습니다.
     · 개인 목록이 아니라 '결과값'만 담으므로 URL·쿠키에는 아무것도 싣지 않습니다. */
  var COUPANG_RECO_TIERS = {
    menu: {
      soup: { kicker: "국물 메뉴", title: "‘{dish}’ 국물 재료", lead: "뽑은 ‘{dish}’, 집에서 끓여 먹을 때 같이 찾기 좋은 재료예요.", queries: ["{dish} 밀키트", "즉석국·사골육수", "다진 마늘"] },
      noodle: { kicker: "면 메뉴", title: "‘{dish}’ 면 재료", lead: "뽑은 ‘{dish}’, 집에서 끓여 먹을 때 같이 찾기 좋은 재료예요.", queries: ["{dish} 밀키트", "면사리·우동면", "간편 소스"] },
      rice: { kicker: "밥 메뉴", title: "‘{dish}’ 밥·반찬 준비", lead: "뽑은 ‘{dish}’에 곁들일 즉석밥과 간편 반찬을 같이 찾아보세요.", queries: ["{dish} 밀키트", "즉석밥", "간편 반찬"] },
      spicy: { kicker: "매운 메뉴", title: "‘{dish}’ 매운맛 곁들임", lead: "뽑은 ‘{dish}’가 매운 편이라면 같이 찾기 좋은 것들이에요.", queries: ["{dish} 밀키트", "모짜렐라 치즈", "우유·음료"] },
      light: { kicker: "가벼운 메뉴", title: "‘{dish}’ 가벼운 한 끼", lead: "뽑은 ‘{dish}’, 가볍게 챙겨 먹을 때 같이 찾기 좋은 것들이에요.", queries: ["{dish} 밀키트", "닭가슴살", "저칼로리 소스"] },
      coffee: { kicker: "커피", title: "‘{dish}’ 홈카페 재료", lead: "뽑은 ‘{dish}’, 집에서 내려 마실 때 같이 찾기 좋은 것들이에요.", queries: ["{dish} 원두·캡슐", "우유·두유", "커피 시럽"] },
      tea: { kicker: "티·에이드", title: "‘{dish}’ 홈카페 재료", lead: "뽑은 ‘{dish}’, 집에서 만들어 마실 때 같이 찾기 좋은 것들이에요.", queries: ["{dish} 티백·원액", "꿀·시럽", "탄산수"] },
      juice: { kicker: "스무디·주스", title: "‘{dish}’ 홈카페 재료", lead: "뽑은 ‘{dish}’, 집에서 만들어 마실 때 같이 찾기 좋은 것들이에요.", queries: ["{dish} 원액·시럽", "우유·요거트", "냉동 과일"] },
      pick: { title: "‘{dish}’ 장보기", lead: "뽑은 ‘{dish}’, 집에서 챙겨 먹을 때 같이 찾기 좋은 것들이에요.", extra: ["{dish} 밀키트"], skip: ["밀키트"] }
    },
    giftset: {
      under5: { kicker: "예산 5만원 이하", lead: "예산 {budget} 기준, 5만원 이하 실속 선물세트를 찾아볼 때 같이 보면 좋은 것들이에요.", extra: ["5만원 이하 {cat} 선물세트"] },
      "5to10": { kicker: "예산 5~10만원", lead: "예산 {budget} 기준, 5~10만원대 선물세트와 포장재를 함께 찾아보세요.", extra: ["5~10만원대 {cat} 선물세트"] },
      "10to20": { kicker: "예산 10~20만원", lead: "예산 {budget} 기준, 10~20만원대 선물세트와 보관·구이 용품을 함께 찾아보세요.", extra: ["10~20만원대 {cat} 선물세트"] },
      over20: { kicker: "예산 20만원 이상", lead: "예산 {budget} 기준, 20만원 이상 프리미엄 선물세트를 찾아볼 때 같이 보면 좋은 것들이에요.", extra: ["20만원 이상 {cat} 선물세트"] }
    },
    holidaykcal: {
      light: { kicker: "가벼운 명절 한 끼", lead: "명절 음식 {kcal}kcal, 부담 없는 한 끼로 골랐어요. 상차림·보관 용품을 함께 찾아보세요." },
      mid: { kicker: "명절 한 끼", lead: "명절 음식 {kcal}kcal 구성이에요. 상차림·소분 용품을 함께 찾아보세요." },
      heavy: { kicker: "넉넉한 명절 한 끼", lead: "명절 음식 {kcal}kcal로 넉넉한 한 끼예요. 남은 음식 소분·보관 용품도 함께 챙겨 보세요." }
    },
    alcohol: {
      few: { lead: "한두 잔 마신 날이에요. 물·이온음료로 수분을 채우고 해장 준비도 함께 챙겨 보세요.", extra: ["이온음료"] },
      mid: { lead: "3~5잔 마신 날이에요. 다음 날 해장국과 수분 보충을 함께 챙겨 보세요.", extra: ["이온음료"] },
      many: { lead: "6잔 이상 마신 날이에요. 숙취해소제·이온음료·해장국을 미리 챙겨 두세요.", extra: ["숙취해소제"] }
    },
    sober: {
      zero: { kicker: "완전 금주 목표", lead: "한 달 내내 0회 목표예요. 술 대신 마실 무알콜 음료와 간식을 준비해 보세요." },
      once: { kicker: "주 1회 이하 목표", lead: "주 1회 이하로 줄이는 목표예요. 마시는 날을 대신할 무알콜 음료를 준비해 보세요." },
      twice: { kicker: "주 2회 이하 목표", lead: "주 2회 이하 목표예요. 마시는 날과 안 마시는 날 모두에 둘 무알콜 음료를 챙겨 보세요." },
      half: { kicker: "지금의 절반 목표", lead: "횟수를 절반으로 줄이는 목표예요. 술 대신 천천히 마실 무알콜 음료를 챙겨 보세요." }
    },
    diet: {
      lose: { kicker: "체중 감량", title: "감량 식단 재료", lead: "감량 목표예요. 포만감 있는 고단백·저칼로리 재료를 함께 찾아보세요.", dishLead: "감량 목표예요. 뽑은 ‘{dish}’처럼 포만감 있는 고단백·저칼로리 재료를 함께 찾아보세요.", queries: ["닭가슴살", "두부", "저칼로리 소스"] },
      keep: { kicker: "체중 유지", title: "유지 식단 재료", lead: "유지 목표예요. 한 끼 균형을 맞출 단백질·채소 재료를 함께 찾아보세요.", dishLead: "유지 목표예요. 뽑은 ‘{dish}’처럼 균형 잡힌 단백질·채소 재료를 함께 찾아보세요.", queries: ["닭가슴살", "현미밥", "샐러드 채소"] },
      bulk: { kicker: "근성장·벌크업", title: "벌크업 식단 재료", lead: "벌크업 목표예요. 단백질과 탄수화물을 넉넉히 채울 재료를 함께 찾아보세요.", dishLead: "벌크업 목표예요. 뽑은 ‘{dish}’처럼 단백질과 탄수화물을 넉넉히 채울 재료를 함께 찾아보세요.", queries: ["닭가슴살", "프로틴", "현미밥"] }
    },
    protein: {
      maintain: { kicker: "건강 유지", lead: "건강 유지 목표({goal})예요. 체중 1kg당 1.2g 기준으로 고단백 식품을 골라 보세요.", extra: ["닭가슴살 대용량"] },
      active: { kicker: "운동·근성장", lead: "운동·근성장 목표({goal})예요. 체중 1kg당 1.6g 기준으로 고단백 식품을 골라 보세요.", extra: ["프로틴 파우더"] },
      high: { kicker: "감량·고강도", lead: "감량·고강도 목표({goal})예요. 체중 1kg당 2g 기준으로 고단백 식품을 골라 보세요.", extra: ["닭가슴살 대용량"] }
    },
    party: {
      p3: { kicker: "2~3명 모임", lead: "2~3명이 나눠 먹을 양이에요. 1회용 식기와 음료, 남기면 포장 용기를 함께 챙겨 보세요.", queries: ["1회용 식기 세트", "탄산음료", "포장 용기"] },
      p5: { kicker: "4~5명 모임", lead: "4~5명 모임이에요. 1회용 식기와 음료, 다음 날 해장까지 함께 챙겨 보세요.", queries: ["종이컵·1회용 식기", "탄산음료", "숙취해소제"] },
      p6: { kicker: "6명 이상 모임", lead: "6명 이상 여럿이 모이는 자리예요. 대용량 식기·음료와 해장 준비를 함께 챙겨 보세요.", queries: ["1회용 식기 대용량", "탄산음료 대용량", "숙취해소제"] }
    },
    splitbill: {
      p3: { kicker: "2~3명 술자리 정산", lead: "2~3명 술자리 정산이에요. 가볍게 곁들일 안주와 수분 보충을 함께 챙겨 보세요.", queries: ["마른안주", "이온음료", "숙취해소제"] },
      p5: { kicker: "4~5명 술자리 정산", lead: "4~5명 술자리 정산이에요. 2차 안주와 다음 날 해장 준비를 함께 챙겨 보세요.", queries: ["마른안주", "육포", "숙취해소제"] },
      p6: { kicker: "6명 이상 술자리 정산", lead: "6명 이상 단체 술자리예요. 대용량 안주와 해장 준비를 함께 챙겨 보세요.", queries: ["마른안주 대용량", "육포", "숙취해소제"] }
    },
    seollal: {
      p4: { kicker: "4명 이하 설 상차림", lead: "4명 이하 상차림이에요. 남는 명절 음식은 소분 용기에 담아 두세요.", extra: ["지퍼백·소분 용기"] },
      p6: { kicker: "5~6명 설 상차림", lead: "5~6명 상차림이에요. 떡국·갈비찜 재료에 설 선물까지 함께 챙겨 보세요." },
      p7: { kicker: "7명 이상 대가족 상차림", lead: "7명 이상 대가족 상차림이에요. 떡국떡·갈비 재료를 넉넉히 준비해 보세요.", queries: ["떡국떡 대용량", "소갈비 대용량", "설 선물세트"] }
    },
    mealprep: {
      d3: { kicker: "3일 치 밀프렙", lead: "3일 치 밀프렙이에요. 유리용기 3일 분과 소분 용기·종이호일을 함께 챙겨 보세요." },
      d5: { kicker: "5일 치 밀프렙", lead: "5일 치 밀프렙이에요. 유리용기 5일 분과 소분 용기·용기 라벨을 함께 챙겨 보세요.", extra: ["용기 라벨"] }
    },
    caffeine: {
      ok: { kicker: "카페인 여유", lead: "오늘 카페인 {caffeine}mg, 기준(400mg) 안이에요. 커피 대신 마실 디카페인·제로 음료를 함께 찾아보세요." },
      half: { kicker: "카페인 절반 넘음", lead: "오늘 카페인 {caffeine}mg으로 기준의 절반을 넘었어요. 남은 시간은 디카페인·제로로 바꿔 보세요." },
      over: { kicker: "카페인 기준 초과", lead: "오늘 카페인 {caffeine}mg으로 기준을 넘었어요. 디카페인·제로 음료로 바꿔 보세요." }
    },
    spike: {
      low: { kicker: "혈당·나트륨 낮음", lead: "혈당·나트륨 부담이 낮은 메뉴예요. 저당·저염 대체 식품을 함께 찾아보세요." },
      mid: { kicker: "혈당·나트륨 주의", lead: "혈당·나트륨 부담이 중간이에요. 저당·저염 대체 식품을 함께 찾아보세요." },
      high: { kicker: "혈당·나트륨 높음", lead: "혈당·나트륨 부담이 높은 메뉴예요. 곤약밥·저염 간장·저당 소스로 바꿔 보세요." }
    },
    homevs: {
      home: { kicker: "집밥이 더 저렴", lead: "집밥이 더 저렴해요. 집밥 재료와 보관·조리 용품을 함께 찾아보세요.", queries: ["밀키트", "유리 밀폐용기", "소분 용기"] },
      out: { kicker: "외식이 더 저렴", lead: "외식이 더 저렴해요. 외식에 곁들일 간편 반찬과 음료를 함께 찾아보세요.", queries: ["간편 반찬", "즉석국", "탄산음료"] }
    },
    delivery: {
      pickup: { kicker: "포장이 더 저렴", lead: "포장이 더 저렴해요. 데려올 때 챙길 보냉가방·용기와 다음 날 해장 준비를 함께 보세요.", queries: ["보냉가방", "유리 밀폐용기", "숙취해소제"] },
      delivery: { kicker: "배달이 더 저렴", lead: "배달이 더 저렴해요. 배달 음식과 함께 찾기 좋은 1회용 식기·음료를 함께 보세요.", queries: ["종이컵·1회용 식기", "탄산음료", "물티슈"] }
    },
    cvs: {
      meal: { kicker: "든든한 한 끼", lead: "든든한 한 끼로 골랐어요. 편의점 인기 한 끼 조합을 함께 찾아보세요.", queries: ["삼각김밥", "컵라면", "즉석밥"] },
      value: { kicker: "가성비 5천 원 이하", lead: "가성비 5천 원 이하 조합이에요. 편의점 인기 간식을 함께 찾아보세요.", queries: ["5천원 이하 간식", "컵라면", "즉석밥"] },
      protein: { kicker: "다이어트·단백질", lead: "다이어트·단백질 조합이에요. 고단백 편의점 식품을 함께 찾아보세요.", queries: ["닭가슴살", "그릭요거트", "삶은 계란"] },
      night: { kicker: "야식·해장", lead: "야식·해장 조합이에요. 다음 날 해장까지 함께 챙겨 보세요.", queries: ["컵라면", "안주·마른안주", "숙취해소제"] },
      sweet: { kicker: "달달한 간식", lead: "달달한 간식 조합이에요. 카페 대신 집에서 즐길 간식을 함께 찾아보세요.", queries: ["초콜릿·과자", "아이스크림", "제로음료"] }
    },
    reheat: {
      mw: { kicker: "전자레인지로 데우기", lead: "전자레인지로 데울 때 같이 있으면 좋은 용기와 덮개예요.", extra: ["전자레인지 덮개"] },
      airfryer: { kicker: "에어프라이어로 데우기", lead: "에어프라이어로 데울 때 종이호일과 키친타월을 함께 챙겨 보세요.", extra: ["에어프라이어 종이호일"] },
      pan: { kicker: "팬·냄비로 데우기", lead: "팬·냄비로 데울 때 같이 있으면 좋은 것들이에요.", extra: ["키친타월"] }
    },
    weekplan: {
      w50: { kicker: "주 5만원 식단", lead: "일주일 5만원 예산이에요. 알뜰한 재료로 7일 치를 나눠 담을 용기를 함께 보세요." },
      w80: { kicker: "주 8만원 식단", lead: "일주일 8만원 예산이에요. 7일 치 식단 재료를 나눠 담을 용기를 함께 보세요." },
      w120: { kicker: "주 12만원 식단", lead: "일주일 12만원 예산이에요. 7일 치 식단 재료를 나눠 담을 용기를 함께 보세요." },
      w150: { kicker: "주 15만원 식단", lead: "일주일 15만원 예산이에요. 7일 치 식단 재료를 나눠 담을 용기를 함께 보세요." }
    },
    value: {
      m15: { kicker: "최소주문 1.5만원", lead: "최소주문금액 15,000원 기준이에요. 1인분 간편식과 보관 용기를 함께 찾아보세요." },
      m20: { kicker: "최소주문 2만원", lead: "최소주문금액 20,000원 기준이에요. 1인분 간편식과 보관 용기를 함께 찾아보세요." },
      m25: { kicker: "최소주문 2.5만원 이상", lead: "최소주문금액 25,000원 이상이에요. 양을 나눠 담을 보관 용기까지 함께 보세요." }
    },
    monthbudget: {
      ok: { kicker: "예산 안 페이스", lead: "이번 달 예산 페이스 안이에요. 한 달 장보기 대용량 품목을 함께 보세요." },
      over: { kicker: "예산 초과 페이스", lead: "예산을 넘기고 있어요. 남은 날 알뜰하게 채울 대용량 품목을 함께 보세요." }
    },
    saving: {
      s3: { kicker: "월 3만원 미만 절약", lead: "한 달 {save}원 아껴요. 바꿔 먹을 집밥·집 커피 재료를 함께 보세요." },
      s10: { kicker: "월 3~10만원 절약", lead: "한 달 {save}원 아껴요. 바꿔 먹을 집밥·집 커피 재료를 함께 보세요." },
      sbig: { kicker: "월 10만원 이상 절약", lead: "한 달 {save}원 아껴요. 바꿔 먹을 집밥·집 커피 재료를 함께 보세요." }
    },
    office: {
      b6000: { kicker: "도시락 예산 6,000원", lead: "한 끼 6,000원 예산이에요. 반찬과 밥을 나눠 담을 소용량 용기를 함께 찾아보세요." },
      b8000: { kicker: "도시락 예산 8,000원", lead: "한 끼 8,000원 예산이에요. 반찬과 밥을 나눠 담을 소용량 용기를 함께 찾아보세요." },
      b10000: { kicker: "도시락 예산 1만원", lead: "한 끼 1만원 예산이에요. 도시락 가방과 나눠 담을 용기를 함께 찾아보세요." },
      b12000: { kicker: "도시락 예산 1.2만원", lead: "한 끼 1만 2천원 예산이에요. 도시락 가방과 나눠 담을 용기를 함께 찾아보세요." }
    },
    charye: {
      p4: { kicker: "4명 이하 차례상", lead: "4명 이하 가족 차례상이에요. 떡국 그릇과 수저를 넉넉히 준비하세요.", extra: ["떡국 그릇"] },
      p6: { kicker: "5~6명 차례상", lead: "5~6명 가족 차례상이에요. 떡국 그릇과 차례용 접시를 함께 챙겨 보세요.", extra: ["차례용 접시"] },
      p7: { kicker: "7명 이상 대가족 차례상", lead: "7명 이상 대가족 차례상이에요. 떡국 그릇·수저를 넉넉히 준비하세요.", extra: ["떡국 그릇 대용량"] }
    },
    hleft: {
      many: { kicker: "남은 음식 3가지 이상 활용", lead: "바로 되는 요리가 3가지 이상이에요. 소분 용기와 부족한 재료를 함께 챙겨 보세요." },
      some: { kicker: "남은 음식 활용", lead: "남은 음식으로 만들 수 있는 요리를 찾았어요. 빠진 재료와 보관 용기를 함께 보세요." },
      none: { kicker: "남은 명절 음식", lead: "남은 음식을 고르면 맞는 요리와 필요한 재료를 알려 드려요." }
    },
    soup: {
      p2: { kicker: "1~2인분 국물", lead: "{dish} {people}인분이에요. 1~2인용 냄비와 소분 용기를 함께 챙겨 보세요." },
      p4: { kicker: "3~4인분 국물", lead: "{dish} {people}인분이에요. 4인용 냄비와 국물 육수를 넉넉히 준비해 보세요." },
      p6: { kicker: "5인분 이상 대용량", lead: "{dish} {people}인분이에요. 대용량 냄비와 지퍼백·소분 용기를 함께 챙겨 보세요." }
    },
    ramen: {
      low: { kicker: "나트륨 여유", lead: "{dish} 약 {kcal}kcal·나트륨 약 {sodium}mg(하루 {pct}%)이에요. 저염 토핑과 국물용 채소를 함께 찾아보세요." },
      mid: { kicker: "나트륨 주의", lead: "{dish} 약 {kcal}kcal·나트륨 약 {sodium}mg(하루 {pct}%)이에요. 국물을 덜 먹을 수 있게 작은 그릇을 함께 챙겨 보세요." },
      high: { kicker: "나트륨 높음", lead: "{dish} 약 {kcal}kcal·나트륨 약 {sodium}mg(하루 {pct}%)이에요. 스프를 덜 넣거나 국물을 남기고 채소 토핑을 더해 보세요." }
    },
    seasoning: {
      mild: { kicker: "덜 짜게", lead: "{dish} {people}인분을 덜 짜게 만드는 양념이에요. 저염 간장·국간장과 향이 좋은 채소를 함께 찾아보세요." },
      basic: { kicker: "기본 간", lead: "{dish} {people}인분의 기본 양념 비율이에요. 간장·고춧가루·설탕 같은 기본 양념을 넉넉히 준비해 보세요." },
      spicy: { kicker: "칼칼하게", lead: "{dish} {people}인분을 칼칼하게 만드는 양념이에요. 고춧가루·청양고추·고추장을 함께 찾아보세요." }
    },
    airfryer: {
      s1: { kicker: "1인분 조리", lead: "{food} 1인분이에요. {temp}°C {minutes}분 기준으로 종이호일과 실리콘 용기를 함께 챙겨 보세요." },
      s2: { kicker: "2인분 조리", lead: "{food} 2인분이에요. {temp}°C {minutes}분, 바구니에 펼쳐 담을 용기와 집게를 함께 준비해 보세요." },
      smany: { kicker: "3~4인분 조리", lead: "{food} {people}인분이에요. 바구니가 차면 나눠 조리하고 종이호일·실리콘 용기를 넉넉히 준비하세요." }
    },
    defrost: {
      fridge: { kicker: "냉장 해동", lead: "냉장실에서 천천히 녹이는 동안 함께 쓰는 해동 트레이·실리콘 보관백·중심온도계예요." },
      coldwater: { kicker: "찬물 해동", lead: "찬물에 담가 녹일 때 물이 새지 않게 잡아 주는 실리콘 보관백과 지퍼백이에요." },
      microwave: { kicker: "전자레인지 해동", lead: "전자레인지 해동·재가열 후 익힘을 확인할 중심온도계와 전자레인지 용기예요." }
    },
    mwatt: {
      down: { kicker: "고출력 전자레인지", lead: "내 전자레인지 출력이 포장 기준보다 세요. 환산 시간에 맞춰 데울 때 함께 쓰는 전용 용기와 덮개예요." },
      up: { kicker: "저출력 전자레인지", lead: "내 전자레인지 출력이 포장 기준보다 약해요. 오래 돌릴 때도 안전한 전자레인지용 용기와 덮개예요." },
      same: { kicker: "같은 출력", lead: "포장 기준과 출력이 같아요. 포장 안내대로 데울 때 함께 쓰는 전용 용기와 덮개예요." }
    },
    coffeebrew: {
      light: { kicker: "연하게", lead: "물 비율을 늘린 연한 조건이에요. 카페인을 줄이고 싶다면 디카페인 원두도 함께 찾아보세요.", extra: ["디카페인 원두"] },
      normal: { kicker: "표준 비율", lead: "SCA 골든컵 기준(1:15~1:18)에 맞춘 표준 비율이에요. 원두와 드리퍼를 함께 준비해 보세요." },
      rich: { kicker: "진하게", lead: "물 비율을 줄여 진하게 내는 조건이에요. 진한 맛을 위한 다크 로스팅 원두도 함께 찾아보세요.", extra: ["다크 로스팅 원두"] }
    },
    pasta: {
      aldente: { kicker: "알덴테", lead: "포장 시간 그대로의 알덴테 조건이에요. 포장 시간보다 1분 일찍 맛보고 소스에 버무리며 마무리해 보세요." },
      standard: { kicker: "표준", lead: "알덴테 + 1분의 무난한 식감이에요. 타이머를 켜고 면수를 한 국자 남겨 두세요." },
      soft: { kicker: "부드럽게", lead: "알덴테 + 2분의 부드러운 식감이에요. 아이·어르신 식사에 맞춰 소스와 듬뿍 버무려 보세요.", extra: ["파스타 소스"] }
    },
    pickle: {
      ok: { kicker: "안전 비율", lead: "식초가 물 이상인 안전 비율이에요. 열탕 소독한 유리병과 피클링 스파이스를 준비해 보세요." },
      caution: { kicker: "냉장 전용", lead: "물이 식초보다 많은 비율이에요 — 냉장 보관 전용으로 담그고 2주 안에 드세요.", extra: ["냉장용 밀폐 용기"] },
      normal: { kicker: "기본 장아찌", lead: "1:1:1:1 기본 비율이에요. 진간장과 식초, 열탕 소독한 유리병을 준비해 보세요." },
      salty: { kicker: "짠맛 장아찌", lead: "간장을 두 배로 넣은 짠맛 조건이에요. 오래 두는 마늘·깻잎에 맞고, 드실 땐 물에 헹궈요." },
      low: { kicker: "저염·저염도", lead: "소금·간장이 적은 조건이에요 — 반드시 냉장 보관하고 빨리 드세요. 소금은 주방저울로 재면 정확해요.", extra: ["주방저울"] },
      mid: { kicker: "절임·브라이닝", lead: "채소 절임·고기 브라이닝 구간이에요. 천일염과 밀폐 용기를 준비해 보세요." },
      high: { kicker: "김장·발효", lead: "배추 절임·발효 소금물 구간이에요. 천일염과 큰 절임 통·밀폐 용기를 준비해 보세요.", extra: ["김장용 천일염"] }
    },
    bakingpan: {
      up: { kicker: "틀 키우기", lead: "배율이 ×1.2 이상으로 틀이 커져요. 오븐에 들어가는 큰 틀과 오븐 온도계를 함께 챙겨 보세요.", extra: ["오븐 온도계"] },
      same: { kicker: "비슷한 틀", lead: "배율이 서로 엇비슷한 틀 교체예요. 지금 쓰는 틀에 맞는 유산지와 머핀컵을 함께 준비해 보세요." },
      down: { kicker: "틀 줄이기", lead: "배율이 ×0.8 이하로 틀이 작아져요. 남는 반죽을 담을 머핀틀과 머핀컵을 함께 챙겨 보세요.", extra: ["머핀틀 12구"] }
    }
  };

  function coupangRecoVars(ctx) {
    var c = ctx || {};
    var src = (c.vars && typeof c.vars === "object") ? c.vars : {};
    var out = {};
    Object.keys(src).forEach(function (k) { out[k] = String(src[k] == null ? "" : src[k]).slice(0, 24); });
    if (c.dish != null && out.dish == null) out.dish = String(c.dish).slice(0, 20);
    return out;
  }

  function coupangRecoFill(text, vars) {
    return String(text == null ? "" : text).replace(/\{([a-zA-Z]+)\}/g, function (m, k) {
      return Object.prototype.hasOwnProperty.call(vars, k) ? vars[k] : "";
    }).replace(/\s+/g, " ").trim();
  }

  function coupangRecoTier(mode, tier) {
    var node = COUPANG_RECO_TIERS[mode];
    var key = String(tier == null ? "" : tier).replace(/[^a-zA-Z0-9]/g, "");
    if (!node || !key || !Object.prototype.hasOwnProperty.call(node, key)) return { key: "", set: null };
    return { key: key, set: node[key] };
  }

  function coupangRecoContextKey(mode, ctx) {
    var node = COUPANG_RECO_SETS[mode];
    if (!node || !node.variants) return "";
    var c = ctx || {};
    var keys = [c.category, c.group, c.situation];
    for (var i = 0; i < keys.length; i++) {
      if (keys[i] && Object.prototype.hasOwnProperty.call(node.variants, keys[i])) return keys[i];
    }
    return "";
  }

  function coupangReco(mode, ctx) {
    var m = String(mode || "");
    if (!Object.prototype.hasOwnProperty.call(COUPANG_RECO_SETS, m)) return null;
    var node = COUPANG_RECO_SETS[m];
    var hasVariants = !!(node.variants && typeof node.variants === "object");
    var c = ctx || {};
    var vkey = hasVariants ? coupangRecoContextKey(m, c) : "";
    var set = (hasVariants && vkey) ? node.variants[vkey] : (hasVariants ? (node.base || node) : node);
    var tierInfo = coupangRecoTier(m, c.tier);
    var tset = tierInfo.set || {};
    var vars = coupangRecoVars(c);
    var kickerSrc = tset.kicker != null ? tset.kicker : set.kicker;
    var titleSrc = tset.title != null ? tset.title : set.title;
    var leadSrc = (tset.dishLead && vars.dish) ? tset.dishLead : (tset.lead != null ? tset.lead : set.lead);
    var baseQueries = set.queries || [];
    var queries;
    if (tset.queries) queries = tset.queries.slice();
    else if (tset.extra) queries = tset.extra.concat(baseQueries.filter(function (q) { return (tset.skip || []).indexOf(q) === -1; }));
    else queries = baseQueries.slice();
    queries = queries.map(function (q) { return coupangRecoFill(q, vars); }).filter(function (q) { return !!q; });
    var uniq = [];
    for (var qi = 0; qi < queries.length; qi++) if (uniq.indexOf(queries[qi]) === -1) uniq.push(queries[qi]);
    queries = uniq.slice(0, 3);
    var subId = ("foodpick_" + m + (vkey ? "_" + vkey : "") + (tierInfo.key ? "_" + tierInfo.key : "")).replace(/[^a-zA-Z0-9_]/g, "_");
    var items = queries.map(function (q) {
      return { label: q, query: q, url: coupangKeywordUrl(q) };
    });
    return {
      mode: m, variant: vkey, tier: tierInfo.key,
      kicker: coupangRecoFill(kickerSrc, vars), title: coupangRecoFill(titleSrc, vars), lead: coupangRecoFill(leadSrc, vars),
      items: items, subId: subId, bannerSrc: coupangBannerSrc(subId),
      partnerId: COUPANG_PARTNER_ID, widgetId: COUPANG_WIDGET_ID, disclosure: COUPANG_DISCLOSURE
    };
  }

  function coupangRecoKey(rec) {
    if (!rec) return "";
    return rec.mode + "|" + rec.subId + "|" + (rec.items || []).map(function (i) { return i.label; }).join(",");
  }

  /* ---------- 식비 절약·식사 기록·칼로리 사전·카페인·당류 복사 문구 ---------- */
  function savingText(calc, url) {
    if (!calc) return "";
    var o = calc.input;
    var lines = ["💰 오늘수저 식비 절약 시뮬레이터", ""];
    lines.push("• 배달·외식 주 " + o.deliveryFreq + "회(1회 " + comma(o.deliveryCost) + "원) 중 " + o.deliverySwap +
      "회 → 집밥(" + comma(o.homeMealCost) + "원)");
    lines.push("• 커피·간식 주 " + o.coffeeFreq + "회(1회 " + comma(o.coffeeCost) + "원) 중 " + o.coffeeCut + "회 줄이기");
    lines.push("• 절약액: 주 " + comma(calc.weeklySaved) + "원 · 월 " + comma(calc.monthlySaved) +
      "원 · 연 " + comma(calc.yearlySaved) + "원");
    lines.push("• 지금 월 식비 약 " + comma(calc.currentMonthly) + "원 → 바꾸면 약 " + comma(calc.afterMonthly) + "원" +
      (calc.savedRatio ? " (약 " + Math.round(calc.savedRatio * 100) + "% 절약)" : ""));
    if (calc.monthlySaved > 0) {
      var aff = savingsAffordable(calc.yearlySaved);
      if (aff && aff.length) lines.push("• 연 절약액이면: " + aff[0].emoji + " " + aff[0].label + " " + comma(aff[0].count) + "개·번");
      var next = savingsNextItem(calc.yearlySaved);
      if (next) lines.push("• 다음 목표: " + next.emoji + " " + next.label + " (" + comma(next.remain) + "원 남음)");
    } else {
      lines.push("• 바꿀 횟수를 1회 이상 올리면 절약액이 쌓여요.");
    }
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  function mealsText(list, now, url) {
    var entries = mealNormalize(list);
    if (!entries.length) return "";
    var base = toDate(now) || new Date();
    var y = base.getFullYear(), m = base.getMonth() + 1;
    var prefix = y + "-" + (m < 10 ? "0" : "") + m;
    var monthCount = entries.filter(function (e) { return e && String(e.date || "").slice(0, 7) === prefix; }).length;
    var st = mealStats(entries, base);
    var lines = ["🍚 오늘수저 식사 기록 — " + y + "년 " + m + "월", ""];
    lines.push("• 이번 달 " + monthCount + "끼 · 전체 " + st.totalAll + "끼(" + st.days30 + "일 기록)");
    var top = mealTop(entries, base, 30, 5);
    if (top.length) {
      lines.push("• 최근 30일 단골: " + top.map(function (r) { return (r.emoji || "🍽️") + " " + r.name + " " + r.count + "회"; }).join(", "));
    }
    var kinds = mealKindCounts(entries).filter(function (k) { return k.count > 0; });
    if (kinds.length) {
      lines.push("• 음식 종류: " + kinds.map(function (k) { return k.label + " " + k.pct + "%"; }).join(" · "));
    }
    lines.push("• 1끼 평균: 약 " + comma(st.avgKcal) + "kcal · 약 " + comma(st.avgCost) + "원 (최근 30일)");
    lines.push("• 이번 달 예상 식비: 약 " + comma(st.monthCost) + "원");
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 기록 백업 · 기기 옮기기 · 공유 링크 (내 식사 기록 · 장보기 체크리스트) ----------
     내 식사 기록(menuPicker.meals.v1)과 장보기 체크리스트(menuPicker.shopping.v1)를
     JSON 파일로 내보내고/불러오며, 주소(?app=…&backup=…)에 담은 공유 링크로 다른 기기·카톡에 옮깁니다.
     · 공유 링크에는 기록만 들어가고 서버로 보내지 않습니다. 받는 쪽은 ‘불러오기’를 눌러야 합쳐집니다.
     · 불러오기는 기존 기록을 지우지 않고, 겹치지 않는 기록만 더합니다(합치기). */
  var BACKUP_APP = "foodpick";
  var BACKUP_VERSION = 1;
  var BACKUP_LINK_MAX = 12000;
  var BACKUP_FILE_MAX = 200000;
  var BACKUP_OWNED_LIMIT = 200;
  var BACKUP_MENU_LIMIT = 200;
  var BACKUP_CUSTOM_LIMIT = 40;
  var BACKUP_B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

  function backupTypeOf(type) {
    var t = String(type == null ? "" : type);
    return (t === "meals" || t === "shopping") ? t : "";
  }

  /* 문자열 → UTF-8 바이트 배열 (btoa/unescape 없이 quickjs·브라우저 모두에서 동작) */
  function backupUtf8Bytes(str) {
    var out = [], i, c, c2;
    str = String(str == null ? "" : str);
    for (i = 0; i < str.length; i++) {
      c = str.charCodeAt(i);
      if (c >= 0xD800 && c <= 0xDBFF && i + 1 < str.length) {
        c2 = str.charCodeAt(i + 1);
        if (c2 >= 0xDC00 && c2 <= 0xDFFF) { c = 0x10000 + ((c - 0xD800) << 10) + (c2 - 0xDC00); i += 1; }
      }
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xC0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0x10000) out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else out.push(0xF0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return out;
  }

  function backupBytesText(bytes) {
    var out = "", i = 0, b, cp, extra, min, k, nb;
    while (i < bytes.length) {
      b = bytes[i]; i += 1;
      if (b < 0x80) { out += String.fromCharCode(b); continue; }
      if ((b & 0xE0) === 0xC0) { cp = b & 31; extra = 1; min = 0x80; }
      else if ((b & 0xF0) === 0xE0) { cp = b & 15; extra = 2; min = 0x800; }
      else if ((b & 0xF8) === 0xF0) { cp = b & 7; extra = 3; min = 0x10000; }
      else return null;
      if (i + extra > bytes.length) return null;
      for (k = 0; k < extra; k++) {
        nb = bytes[i]; i += 1;
        if ((nb & 0xC0) !== 0x80) return null;
        cp = (cp << 6) | (nb & 63);
      }
      if (cp < min || cp > 0x10FFFF) return null;
      if (cp > 0xFFFF) {
        cp -= 0x10000;
        out += String.fromCharCode(0xD800 + (cp >> 10), 0xDC00 + (cp & 1023));
      } else out += String.fromCharCode(cp);
    }
    return out;
  }

  function backupB64UrlEncode(str) {
    var bytes = backupUtf8Bytes(str), out = "", i, b0, b1, b2;
    for (i = 0; i < bytes.length; i += 3) {
      b0 = bytes[i]; b1 = i + 1 < bytes.length ? bytes[i + 1] : 0; b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
      out += BACKUP_B64.charAt(b0 >> 2);
      out += BACKUP_B64.charAt(((b0 & 3) << 4) | (b1 >> 4));
      if (i + 1 < bytes.length) out += BACKUP_B64.charAt(((b1 & 15) << 2) | (b2 >> 6));
      if (i + 2 < bytes.length) out += BACKUP_B64.charAt(b2 & 63);
    }
    return out;
  }

  function backupB64UrlDecode(payload) {
    var raw = String(payload == null ? "" : payload).replace(/=+$/, "");
    if (!raw || raw.length > BACKUP_LINK_MAX || raw.length % 4 === 1) return null;
    if (!/^[A-Za-z0-9_-]+$/.test(raw)) return null;
    var bytes = [], i, c0, c1, c2, c3;
    for (i = 0; i < raw.length; i += 4) {
      c0 = BACKUP_B64.indexOf(raw.charAt(i));
      c1 = BACKUP_B64.indexOf(raw.charAt(i + 1));
      c2 = i + 2 < raw.length ? BACKUP_B64.indexOf(raw.charAt(i + 2)) : -1;
      c3 = i + 3 < raw.length ? BACKUP_B64.indexOf(raw.charAt(i + 3)) : -1;
      if (c0 < 0 || c1 < 0) return null;
      bytes.push(((c0 << 2) | (c1 >> 4)) & 255);
      if (c2 >= 0) bytes.push(((c1 << 4) | (c2 >> 2)) & 255);
      if (c2 >= 0 && c3 >= 0) bytes.push(((c2 << 6) | c3) & 255);
    }
    return backupBytesText(bytes);
  }

  /* 내 식사 기록 — 저장된 배열에서 필요한 값만 추리고, JSON 봉투로 감쌉니다. */
  function mealsBackupData(list) {
    return mealNormalize(list).map(function (e) {
      return { id: e.id, category: e.category, date: e.date, at: e.at };
    });
  }

  function mealsBackupJson(list, nowIso) {
    var data = mealsBackupData(list);
    var at = toDate(nowIso) || new Date();
    return JSON.stringify({
      app: BACKUP_APP, type: "meals", version: BACKUP_VERSION,
      exportedAt: at.toISOString(), count: data.length, data: data
    }, null, 2);
  }

  /* 보유 체크 id 정리 — 실제 재료 id이거나 직접 추가한 재료(custom:)일 때만 남깁니다. */
  function backupCleanOwned(list, customList) {
    var okIng = {}, custom = {}, out = [], seen = {};
    shoppingIngredients().forEach(function (ing) { okIng[ing.id] = 1; });
    (Array.isArray(customList) ? customList : []).forEach(function (c) { custom["custom:" + c] = 1; });
    (Array.isArray(list) ? list : []).forEach(function (raw) {
      var id = String(raw == null ? "" : raw);
      if (!id || seen[id]) return;
      if (!okIng[id] && !custom[id]) return;
      if (out.length >= BACKUP_OWNED_LIMIT) return;
      seen[id] = 1;
      out.push(id);
    });
    return out;
  }

  /* 장보기 체크리스트 — 담은 메뉴·직접 추가 재료·보유 체크를 정리합니다. */
  function shoppingBackupData(menus, custom, owned) {
    var m = shoppingNormalizeMenus(menus).slice(0, BACKUP_MENU_LIMIT).map(function (x) {
      return { id: x.id, name: x.name, category: x.category };
    });
    var c = shoppingCleanCustom(custom);
    return { menus: m, custom: c, owned: backupCleanOwned(owned, c) };
  }

  function shoppingBackupJson(state, nowIso) {
    var st = state || {};
    var data = shoppingBackupData(st.menus, st.custom, st.owned);
    var at = toDate(nowIso) || new Date();
    return JSON.stringify({
      app: BACKUP_APP, type: "shopping", version: BACKUP_VERSION,
      exportedAt: at.toISOString(),
      count: { menus: data.menus.length, custom: data.custom.length, owned: data.owned.length },
      data: data
    }, null, 2);
  }

  /* 공유 링크에 넣을 짧은 JSON — 키를 한 글자로 줄이고 날짜·메뉴 id만 담습니다. */
  function backupLinkJson(type, data) {
    var t = backupTypeOf(type);
    if (t === "meals") {
      if (!Array.isArray(data)) return "";
      var list = mealNormalize(data);
      if (!list.length) return "";
      return JSON.stringify({ v: BACKUP_VERSION, t: "meals", d: list.map(function (e) { return [e.date, e.category, e.id, e.at]; }) });
    }
    if (t === "shopping") {
      var s = shoppingBackupData(data && data.menus, data && data.custom, data && data.owned);
      if (!s.menus.length && !s.custom.length && !s.owned.length) return "";
      return JSON.stringify({ v: BACKUP_VERSION, t: "shopping", d: {
        m: s.menus.map(function (x) { return x.id; }), c: s.custom, o: s.owned
      } });
    }
    return "";
  }

  function backupEncode(type, data) {
    var json = backupLinkJson(type, data);
    if (!json) return "";
    var payload = backupB64UrlEncode(json);
    return payload.length <= BACKUP_LINK_MAX ? payload : "";
  }

  function backupExpand(type, raw) {
    if (raw == null) return null;
    if (type === "meals") {
      var arr = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.meals) ? raw.meals : (raw && Array.isArray(raw.d) ? raw.d : null));
      if (!arr) return null;
      var list = [];
      arr.forEach(function (e) {
        if (Array.isArray(e)) {
          if (e.length >= 3) list.push({ id: e[2], category: e[1], date: e[0], at: e[3] });
        } else if (e && typeof e === "object") {
          list.push({ id: e.id, category: e.category, date: e.date, at: e.at });
        }
      });
      return mealNormalize(list);
    }
    if (type === "shopping") {
      if (typeof raw !== "object") return null;
      var menus = raw.menus != null ? raw.menus : raw.m;
      var custom = raw.custom != null ? raw.custom : raw.c;
      var owned = raw.owned != null ? raw.owned : raw.o;
      if (menus == null && custom == null && owned == null) return null;
      return shoppingBackupData(menus, custom, owned);
    }
    return null;
  }

  function backupDecode(payload) {
    var text = backupB64UrlDecode(payload);
    if (!text || text.length > BACKUP_LINK_MAX) return null;
    var obj;
    try { obj = JSON.parse(text); } catch (e) { return null; }
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return null;
    var type = backupTypeOf(obj.t || obj.type);
    if (!type) return null;
    var data = backupExpand(type, obj.d != null ? obj.d : obj.data);
    if (data == null || backupEmpty(type, data)) return null;
    return { type: type, data: data };
  }

  function backupEmpty(type, data) {
    if (type === "meals") return !(Array.isArray(data) && data.length);
    if (type === "shopping") return !data || (!data.menus.length && !data.custom.length && !data.owned.length);
    return true;
  }

  function backupUrl(type, data, baseUrl) {
    var t = backupTypeOf(type);
    var payload = backupEncode(t, data);
    if (!t || !payload) return "";
    var base = String(baseUrl || "https://today-food-pick.github.io/").replace(/[?#].*$/, "");
    if (base.charAt(base.length - 1) !== "/") base += "/";
    return base + "?app=" + t + "&backup=" + payload;
  }

  /* 파일(JSON 텍스트) 읽기 — 봉투(foodpick), 예전 저장값(배열·객체) 모두 받습니다. */
  function backupParse(text) {
    var raw = String(text == null ? "" : text).replace(/^\uFEFF/, "").trim();
    if (!raw || raw.length > BACKUP_FILE_MAX) return null;
    var obj;
    try { obj = JSON.parse(raw); } catch (e) { return null; }
    var type = "", body = obj;
    if (obj && typeof obj === "object" && !Array.isArray(obj)) {
      if (obj.app != null && String(obj.app) !== BACKUP_APP) return null;
      var typed = backupTypeOf(obj.type || obj.t);
      if (typed) {
        type = typed;
        body = obj.data != null ? obj.data : (obj.d != null ? obj.d : obj);
      } else if (obj.menus != null || obj.custom != null || obj.owned != null) {
        type = "shopping";
      }
    }
    if (!type && Array.isArray(body)) type = "meals";
    if (!type) return null;
    var data = backupExpand(type, body);
    if (data == null || backupEmpty(type, data)) return null;
    return { type: type, data: data };
  }

  function backupSortMeals(list) {
    return list.slice().sort(function (a, b) { return a.at < b.at ? 1 : (a.at > b.at ? -1 : 0); }).slice(0, MEAL_LIMIT);
  }

  /* 불러오기 — 지금 기록은 그대로 두고, 겹치지 않는 기록만 더합니다. */
  function mealsBackupImport(current, incoming) {
    var cur = mealNormalize(current);
    var inc = mealNormalize(incoming);
    var seen = {}, added = 0, skipped = 0;
    cur.forEach(function (e) { seen[mealKey(e)] = 1; });
    inc.forEach(function (e) {
      var key = mealKey(e);
      if (seen[key]) { skipped += 1; return; }
      seen[key] = 1;
      cur.push(e);
      added += 1;
    });
    cur = backupSortMeals(cur);
    return { meals: cur, added: added, skipped: skipped, total: cur.length };
  }

  function shoppingBackupImport(current, incoming) {
    var c0 = current || {};
    var curMenus = shoppingNormalizeMenus(c0.menus).slice(0, BACKUP_MENU_LIMIT);
    var curCustom = shoppingCleanCustom(c0.custom);
    var curOwned = backupCleanOwned(c0.owned, curCustom);

    var inc = incoming || {};
    var incMenus = shoppingNormalizeMenus(inc.menus);
    var incCustom = shoppingCleanCustom(inc.custom);

    var menuSeen = {}, addedMenus = 0, skippedMenus = 0;
    curMenus.forEach(function (m) { menuSeen[m.id] = 1; });
    incMenus.forEach(function (m) {
      if (menuSeen[m.id]) { skippedMenus += 1; return; }
      if (curMenus.length >= BACKUP_MENU_LIMIT) { skippedMenus += 1; return; }
      menuSeen[m.id] = 1;
      curMenus.push(m);
      addedMenus += 1;
    });

    var customSeen = {}, addedCustom = 0, skippedCustom = 0;
    curCustom.forEach(function (c) { customSeen[c] = 1; });
    incCustom.forEach(function (c) {
      if (customSeen[c]) { skippedCustom += 1; return; }
      if (curCustom.length >= BACKUP_CUSTOM_LIMIT) { skippedCustom += 1; return; }
      customSeen[c] = 1;
      curCustom.push(c);
      addedCustom += 1;
    });

    var okIng = {}, allowed = {}, mergedOwned = [], seenOwned = {}, addedOwned = 0;
    shoppingIngredients().forEach(function (ing) { okIng[ing.id] = 1; });
    curCustom.forEach(function (c) { allowed["custom:" + c] = 1; });
    function pushOwned(id) {
      if (!id || seenOwned[id] || mergedOwned.length >= BACKUP_OWNED_LIMIT) return false;
      if (!okIng[id] && !allowed[id]) return false;
      seenOwned[id] = 1;
      mergedOwned.push(id);
      return true;
    }
    curOwned.forEach(function (id) { pushOwned(id); });
    backupCleanOwned(inc.owned, curCustom).forEach(function (id) { if (pushOwned(id)) addedOwned += 1; });

    return {
      menus: curMenus, custom: curCustom, owned: mergedOwned,
      addedMenus: addedMenus, skippedMenus: skippedMenus,
      addedCustom: addedCustom, skippedCustom: skippedCustom, addedOwned: addedOwned,
      totalMenus: curMenus.length, totalCustom: curCustom.length
    };
  }

  function backupDateLabel(dateKey) {
    var p = String(dateKey || "").split("-");
    if (p.length !== 3) return "";
    return parseInt(p[1], 10) + "월 " + parseInt(p[2], 10) + "일";
  }

  function backupSummary(type, data) {
    var t = backupTypeOf(type);
    if (t === "meals") {
      var list = mealNormalize(data);
      if (!list.length) return "식사 기록 0끼";
      var dates = list.map(function (e) { return e.date; }).sort();
      var a = backupDateLabel(dates[0]), b = backupDateLabel(dates[dates.length - 1]);
      return "식사 기록 " + list.length + "끼 (" + (a === b ? a : a + "~" + b) + ")";
    }
    if (t === "shopping") {
      var d = data || {};
      var s = shoppingBackupData(d.menus, d.custom, d.owned);
      var entries = shoppingList(s.menus, s.custom);
      if (!s.menus.length && !s.custom.length && !s.owned.length) return "장보기 목록 0개";
      return "장보기 메뉴 " + s.menus.length + "개 · 재료 " + entries.length + "가지" +
        (s.owned.length ? " · 보유 체크 " + shoppingOwnedCount(entries, s.owned) + "가지" : "");
    }
    return "";
  }

  function nutritionText(rows, opts, url) {
    var list = (rows || []).slice(0, 15);
    if (!list.length) return "";
    var o = opts || {};
    var q = String(o.query || "").trim();
    var lines = ["🥗 오늘수저 칼로리 사전" + (q ? " — ‘" + q + "’ 검색 결과" : " — 상위 " + list.length + "가지")];
    lines.push("");
    list.forEach(function (e, i) {
      lines.push((i + 1) + ". " + e.name + " (" + e.sourceLabel + ") — " + e.kcalLabel +
        " · 단백질 " + e.protein + "g · 탄수 " + e.carb + "g · 지방 " + e.fat + "g" + (e.estimated ? " (추정)" : ""));
    });
    if ((rows || []).length > list.length) lines.push("… 외 " + ((rows || []).length - list.length) + "가지");
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  function caffeineText(calc, url) {
    if (!calc) return "";
    var lines = ["☕ 오늘수저 카페인·당류 체크 — " + calc.group.label + " 기준", ""];
    if (calc.lines.length) {
      calc.lines.forEach(function (l) {
        lines.push("• " + l.emoji + " " + l.name + " ×" + l.qty + " — 카페인 " + comma(l.caffeineMg) + "mg · 당류 " + comma(l.sugarG) + "g");
      });
    } else {
      lines.push("• 오늘 담은 커피·간식 없음");
    }
    lines.push("• 합계: 카페인 " + comma(calc.totalCaffeine) + "mg(" + calc.pct.caffeine + "%) · 당류 " + comma(calc.totalSugar) + "g(" + calc.pct.sugar + "%)");
    lines.push("• 기준: 카페인 " + comma(calc.limits.caffeine) + "mg · 당류 상한 " + comma(calc.limits.sugar) + "g(권고 " + comma(calc.limits.sugarIdeal) + "g)");
    calc.warnings.forEach(function (w) { lines.push("• " + w.text); });
    if (calc.recs && calc.recs.length) {
      lines.push("• 남은 하루 추천: " + calc.recs.map(function (r) { return r.name; }).join(", "));
    }
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- ROUND 42: 요리 계량 단위 변환(unitconv) · 라면·파스타·계란 타이머(timer) ----------
     · unitconv: 밥숟가락·큰술·작은술·종이컵·컵·ml·L·g·kg·oz 를 재료별 밀도(어림값)로 서로 바꾸고
       레시피 인분(기준 → 만들 인분)만큼 자동으로 배수합니다.
     · timer: 라면·파스타(면 굵기)·계란(반숙/완숙) 프리셋과 익힘 정도·열원(가스/인덕션)을 골라
       조리 시간과 물 끓이기 포함 완성 예상 시간을 계산합니다. 카운트다운·알림음은 app.js 담당. */
  var UNITCONV_DEFAULTS = { amount: "1", unit: "tbsp", ingredient: "sugar", fromServings: "2", toServings: "4" };
  var UNITCONV_LIMITS = { amount: { min: 0.1, max: 9999 }, servings: { min: 0.5, max: 100 } };
  var UNITCONV_UNITS = [
    { id: "tbsp", label: "큰술", kind: "vol", ml: 15, note: "밥숟가락에 깎아서 한 숟갈" },
    { id: "spoon", label: "밥숟가락", kind: "vol", ml: 15, note: "큰술과 같은 15ml" },
    { id: "tsp", label: "작은술", kind: "vol", ml: 5, note: "티스푼 1개" },
    { id: "papercup", label: "종이컵", kind: "vol", ml: 200, note: "180~200ml 종이컵, 200ml 기준" },
    { id: "cup", label: "컵", kind: "vol", ml: 200, note: "계량컵 1컵" },
    { id: "ml", label: "ml", kind: "vol", ml: 1, note: "밀리리터" },
    { id: "l", label: "L", kind: "vol", ml: 1000, note: "리터" },
    { id: "g", label: "g", kind: "wt", g: 1, note: "그램" },
    { id: "kg", label: "kg", kind: "wt", g: 1000, note: "킬로그램" },
    { id: "oz", label: "oz", kind: "wt", g: 28.3495, note: "무게 온스(1oz = 28.35g)" }
  ];
  var UNITCONV_INGREDIENTS = [
    { id: "water", name: "물·육수", emoji: "💧", gPerMl: 1.00 },
    { id: "milk", name: "우유", emoji: "🥛", gPerMl: 1.03 },
    { id: "oil", name: "식용유", emoji: "🧴", gPerMl: 0.92 },
    { id: "soy", name: "간장", emoji: "🍶", gPerMl: 1.15 },
    { id: "sugar", name: "설탕", emoji: "🍬", gPerMl: 0.85 },
    { id: "salt", name: "소금", emoji: "🧂", gPerMl: 1.20 },
    { id: "flour", name: "밀가루", emoji: "🌾", gPerMl: 0.55 },
    { id: "rice", name: "쌀", emoji: "🍚", gPerMl: 0.85 },
    { id: "doenjang", name: "된장", emoji: "🫘", gPerMl: 1.20 },
    { id: "gochujang", name: "고추장", emoji: "🌶️", gPerMl: 1.25 },
    { id: "honey", name: "꿀", emoji: "🍯", gPerMl: 1.40 },
    { id: "butter", name: "버터", emoji: "🧈", gPerMl: 0.95 },
    { id: "mayo", name: "마요네즈", emoji: "🥚", gPerMl: 0.95 },
    { id: "ketchup", name: "케첩", emoji: "🍅", gPerMl: 1.10 }
  ];

  function unitconvUnits() { return UNITCONV_UNITS; }
  function unitconvIngredients() { return UNITCONV_INGREDIENTS; }
  function unitconvUnitById(id) {
    for (var i = 0; i < UNITCONV_UNITS.length; i++) if (UNITCONV_UNITS[i].id === id) return UNITCONV_UNITS[i];
    return null;
  }
  function unitconvIngredientById(id) {
    for (var i = 0; i < UNITCONV_INGREDIENTS.length; i++) if (UNITCONV_INGREDIENTS[i].id === id) return UNITCONV_INGREDIENTS[i];
    return null;
  }
  function unitconvNum(v, min, max, def) {
    var n = parseFloat(String(v == null ? "" : v).replace(",", "."));
    if (!isFinite(n)) n = def;
    if (n < min) n = min;
    if (n > max) n = max;
    return Math.round(n * 100) / 100;
  }
  function unitconvNormalize(raw) {
    var s = raw || {};
    var amt = (s.amount === "" || s.amount == null) ? UNITCONV_DEFAULTS.amount : s.amount;
    var from = (s.fromServings === "" || s.fromServings == null) ? UNITCONV_DEFAULTS.fromServings : s.fromServings;
    var to = (s.toServings === "" || s.toServings == null) ? UNITCONV_DEFAULTS.toServings : s.toServings;
    return {
      amount: String(unitconvNum(amt, UNITCONV_LIMITS.amount.min, UNITCONV_LIMITS.amount.max, 1)),
      unit: unitconvUnitById(s.unit) ? s.unit : UNITCONV_DEFAULTS.unit,
      ingredient: unitconvIngredientById(s.ingredient) ? s.ingredient : UNITCONV_DEFAULTS.ingredient,
      fromServings: String(unitconvNum(from, UNITCONV_LIMITS.servings.min, UNITCONV_LIMITS.servings.max, 2)),
      toServings: String(unitconvNum(to, UNITCONV_LIMITS.servings.min, UNITCONV_LIMITS.servings.max, 4))
    };
  }
  function unitconvFmt(n) {
    if (!isFinite(n)) return "0";
    var a = Math.abs(n);
    if (a >= 1000) return comma(Math.round(n));
    if (a >= 100) return String(Math.round(n));
    if (a >= 10) return String(Math.round(n * 10) / 10);
    return String(Math.round(n * 100) / 100);
  }
  function unitconvCalc(raw) {
    var st = unitconvNormalize(raw);
    var unit = unitconvUnitById(st.unit), ing = unitconvIngredientById(st.ingredient);
    var amount = parseFloat(st.amount), from = parseFloat(st.fromServings), to = parseFloat(st.toServings);
    var factor = to / from;
    var baseMl, baseG;
    if (unit.kind === "vol") { baseMl = amount * unit.ml; baseG = baseMl * ing.gPerMl; }
    else { baseG = amount * unit.g; baseMl = baseG / ing.gPerMl; }
    var ml = baseMl * factor, g = baseG * factor;
    var scaled = amount * factor;
    var rows = [
      { id: "tbsp", label: "큰술", value: ml / 15, text: unitconvFmt(ml / 15) },
      { id: "tsp", label: "작은술", value: ml / 5, text: unitconvFmt(ml / 5) },
      { id: "papercup", label: "종이컵", value: ml / 200, text: unitconvFmt(ml / 200) },
      { id: "ml", label: "ml", value: ml, text: unitconvFmt(ml) },
      { id: "g", label: "g", value: g, text: unitconvFmt(g) },
      { id: "oz", label: "oz", value: g / 28.3495, text: unitconvFmt(g / 28.3495) }
    ];
    return {
      state: st, unit: unit, ingredient: ing, amount: amount,
      from: from, to: to, factor: factor, scaled: scaled,
      baseMl: baseMl, baseG: baseG, ml: ml, g: g,
      factorText: "×" + unitconvFmt(factor) + "배", rows: rows
    };
  }
  function unitconvText(calc, url) {
    if (!calc || !calc.state) return "";
    var ing = calc.ingredient;
    var by = {};
    calc.rows.forEach(function (r) { by[r.id] = r.text; });
    var lines = ["🥄 오늘수저 요리 계량 변환", ""];
    lines.push("• 기준: " + ing.name + " " + unitconvFmt(calc.amount) + calc.unit.label + " (" + unitconvFmt(calc.from) + "인분)");
    lines.push("• 만들 양: " + unitconvFmt(calc.to) + "인분 → " + calc.factorText + " = " + unitconvFmt(calc.scaled) + calc.unit.label);
    lines.push("• " + unitconvFmt(calc.scaled) + calc.unit.label + " = " + unitconvFmt(calc.ml) + "ml · " + unitconvFmt(calc.g) + "g(" + ing.name + ")");
    lines.push("• 변환표: 큰술 " + by.tbsp + " · 작은술 " + by.tsp + " · 종이컵 " + by.papercup + " · ml " + by.ml + " · g " + by.g + " · oz " + by.oz);
    lines.push("");
    lines.push("• 1큰술 = 15ml · 1작은술 = 5ml · 1종이컵 = 1컵 = 200ml · 1oz = 28.35g 기준이에요.");
    lines.push("• g 변환은 재료 밀도 어림값이라 실제 무게와 조금 다를 수 있어요.");
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  var TIMER_DEFAULTS = { group: "ramen", presetId: "ramen-bag-45", doneness: "std", heat: "gas" };
  var TIMER_GROUPS = [
    { id: "ramen", label: "라면", emoji: "🍜" },
    { id: "pasta", label: "파스타", emoji: "🍝" },
    { id: "egg", label: "계란", emoji: "🥚" }
  ];
  var TIMER_PRESETS = {
    ramen: [
      { id: "ramen-cup", name: "컵라면", sec: 180, note: "끓는 물 붓고 3분" },
      { id: "ramen-bag-4", name: "봉지라면 4분", sec: 240, note: "쫄깃하게" },
      { id: "ramen-bag-45", name: "봉지라면 4분 30초", sec: 270, note: "기본" },
      { id: "ramen-bag-5", name: "봉지라면 5분", sec: 300, note: "푹 익게" },
      { id: "ramen-bibim", name: "짜장·비빔면", sec: 330, note: "5분 30초" }
    ],
    pasta: [
      { id: "pasta-spaghettini", name: "스파게티니 1.6mm", sec: 420, note: "알덴테 7분" },
      { id: "pasta-spaghetti", name: "스파게티 1.8mm", sec: 540, note: "알덴테 9분" },
      { id: "pasta-linguine", name: "링귀네 2.0mm", sec: 600, note: "알덴테 10분" },
      { id: "pasta-penne", name: "펜네·푸실리", sec: 660, note: "알덴테 11분" }
    ],
    egg: [
      { id: "egg-runny", name: "노른자 흐르는 반숙", sec: 360, note: "6분" },
      { id: "egg-soft", name: "반숙", sec: 390, note: "6분 30초" },
      { id: "egg-medium", name: "중간 익힘", sec: 480, note: "8분" },
      { id: "egg-hard", name: "완숙", sec: 570, note: "9분 30초" },
      { id: "egg-firm", name: "단단한 완숙", sec: 720, note: "12분" }
    ]
  };
  var TIMER_DONENESS = {
    ramen: [{ id: "firm", label: "쫄깃", add: -30 }, { id: "std", label: "기본", add: 0 }, { id: "soft", label: "푹", add: 60 }],
    pasta: [{ id: "al", label: "알덴테", add: 0 }, { id: "normal", label: "보통", add: 60 }, { id: "soft", label: "부드럽게", add: 120 }],
    egg: []
  };
  var TIMER_HEATS = [
    { id: "gas", label: "가스", emoji: "🔥", boilSec: 300, note: "물 1L가 끓기까지 약 5분" },
    { id: "induction", label: "인덕션", emoji: "⚡", boilSec: 180, note: "같은 양이 끓기까지 약 3분" }
  ];
  var TIMER_DEFAULT_PRESET = { ramen: "ramen-bag-45", pasta: "pasta-spaghetti", egg: "egg-soft" };
  var TIMER_DEFAULT_DONENESS = { ramen: "std", pasta: "al", egg: "" };

  function timerGroups() { return TIMER_GROUPS; }
  function timerGroupById(id) {
    for (var i = 0; i < TIMER_GROUPS.length; i++) if (TIMER_GROUPS[i].id === id) return TIMER_GROUPS[i];
    return null;
  }
  function timerPresets(group) { return TIMER_PRESETS[group] || []; }
  function timerPresetById(group, id) {
    var list = timerPresets(group);
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function timerDoneness(group) { return TIMER_DONENESS[group] || []; }
  function timerDonenessById(group, id) {
    var list = timerDoneness(group);
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function timerHeats() { return TIMER_HEATS; }
  function timerHeatById(id) {
    for (var i = 0; i < TIMER_HEATS.length; i++) if (TIMER_HEATS[i].id === id) return TIMER_HEATS[i];
    return null;
  }
  function timerDefaults() {
    return { group: TIMER_DEFAULTS.group, presetId: TIMER_DEFAULTS.presetId, doneness: TIMER_DEFAULTS.doneness, heat: TIMER_DEFAULTS.heat };
  }
  function timerNormalize(raw) {
    var s = raw || {};
    var group = timerGroupById(s.group) ? s.group : "ramen";
    var preset = timerPresetById(group, s.presetId) || timerPresetById(group, TIMER_DEFAULT_PRESET[group]);
    var dnList = timerDoneness(group), dn = "";
    if (dnList.length) {
      dn = TIMER_DEFAULT_DONENESS[group];
      for (var i = 0; i < dnList.length; i++) if (dnList[i].id === s.doneness) dn = s.doneness;
    }
    var heat = timerHeatById(s.heat) ? s.heat : "gas";
    return { group: group, presetId: preset.id, doneness: dn, heat: heat };
  }
  function timerFormat(sec) {
    var s = Math.max(0, Math.round(Number(sec) || 0));
    var m = Math.floor(s / 60), r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  }
  function timerDuration(raw) {
    var st = timerNormalize(raw);
    var preset = timerPresetById(st.group, st.presetId);
    var dn = timerDonenessById(st.group, st.doneness);
    var heat = timerHeatById(st.heat) || TIMER_HEATS[0];
    var adjustSec = dn ? dn.add : 0;
    var cookSec = Math.max(5, preset.sec + adjustSec);
    var boilSec = heat.boilSec;
    return {
      state: st, preset: preset, group: timerGroupById(st.group), doneness: dn, heat: heat,
      adjustSec: adjustSec, cookSec: cookSec, boilSec: boilSec, totalSec: boilSec + cookSec,
      title: preset.name + (dn && dn.add !== 0 ? " · " + dn.label : "")
    };
  }
  function timerText(calc, url) {
    if (!calc || !calc.preset) return "";
    var lines = ["⏱️ 오늘수저 조리 타이머", ""];
    lines.push("• " + calc.group.label + " · " + calc.preset.name + (calc.doneness ? " · " + calc.doneness.label : ""));
    lines.push("• 조리 시간 " + timerFormat(calc.cookSec) + (calc.adjustSec ? " (" + (calc.adjustSec > 0 ? "+" : "") + calc.adjustSec + "초 " + calc.doneness.label + ")" : ""));
    lines.push("• 완성 예상: 물 끓이기 " + calc.heat.label + " 약 " + timerFormat(calc.boilSec) + " + 조리 " + timerFormat(calc.cookSec) + " = 약 " + timerFormat(calc.totalSec));
    lines.push("• 물이 끓어 면·계란을 넣는 순간 ‘시작’을 누르세요.");
    lines.push("");
    lines.push("• 물 끓이기 시간은 물 1L 기준 어림값이라 양·냄비·화력에 따라 달라져요.");
    lines.push("");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- ROUND 46: 설 명절 상차림 장보기·예산(seollal) · 고기·회 부위 가이드(meatcut) ----------
     · seollal: 인원과 차릴 명절 음식(떡국·전·잡채·갈비찜·나물·과일·한과·식혜)을 고르면
       품목별 필요량 → 판·봉지 단위 구매 수량 → 예상 예산과 장보기 목록, 남은 음식 활용 팁을 계산합니다.
     · meatcut: 소·돼지·닭·회 부위 25종의 1인분 양·굽기·고르는 법을 검색하고,
       인원에 맞춘 총 필요량을 계산합니다. */
  var SELLAL_LIMITS = { people: { min: 1, max: 30 } };
  var SELLAL_DISHES = [
    { id: "tteokguk", name: "떡국", emoji: "🍲", note: "설 아침 대표 메뉴",
      items: [
        { name: "떡국떡", per: 200, unit: "g", packLabel: "떡국떡 1kg", packSize: 1000, packUnit: "g", price: 5200 },
        { name: "소고기 양지·사태", per: 40, unit: "g", packLabel: "소고기 양지 600g", packSize: 600, packUnit: "g", price: 18000 },
        { name: "계란", per: 0.5, unit: "개", packLabel: "계란 30구", packSize: 30, packUnit: "개", price: 6900 },
        { name: "대파", per: 0.15, unit: "단", packLabel: "대파 1단", packSize: 1, packUnit: "단", price: 3000 }
      ],
      tip: "남은 떡국떡은 떡볶이·떡만둣국으로, 남은 국물은 된장찌개 베이스로 쓰면 좋아요." },
    { id: "jeon", name: "전 3종", emoji: "🥞", note: "동태·오징어·호박전",
      items: [
        { name: "부침가루", per: 40, unit: "g", packLabel: "부침가루 1kg", packSize: 1000, packUnit: "g", price: 3400 },
        { name: "계란", per: 1, unit: "개", packLabel: "계란 30구", packSize: 30, packUnit: "개", price: 6900 },
        { name: "동태·오징어 등 전 재료", per: 120, unit: "g", packLabel: "오징어 1마리(약 500g)", packSize: 500, packUnit: "g", price: 7500 },
        { name: "애호박·깻잎·당근", per: 80, unit: "g", packLabel: "전용 채소 모둠 600g", packSize: 600, packUnit: "g", price: 4500 }
      ],
      tip: "남은 전은 키친타월로 기름을 빼 한 장씩 랩으로 싸 냉동해 두고, 전골·잡채·덮밥에 올려 드세요." },
    { id: "japchae", name: "잡채", emoji: "🍜", note: "당면·소고기·채소",
      items: [
        { name: "당면", per: 40, unit: "g", packLabel: "당면 500g", packSize: 500, packUnit: "g", price: 4200 },
        { name: "소고기 불고기감", per: 50, unit: "g", packLabel: "소고기 불고기감 600g", packSize: 600, packUnit: "g", price: 21000 },
        { name: "시금치·양파·당근·버섯", per: 100, unit: "g", packLabel: "잡채용 채소 모둠 800g", packSize: 800, packUnit: "g", price: 6500 }
      ],
      tip: "남은 잡채는 밥과 볶아 잡채밥으로, 전을 올려 잡채전으로 변신시켜요." },
    { id: "galbijjim", name: "갈비찜", emoji: "🍖", note: "소갈비·무·배",
      items: [
        { name: "소갈비", per: 250, unit: "g", packLabel: "소갈비 1kg", packSize: 1000, packUnit: "g", price: 34000 },
        { name: "무·배·양파", per: 100, unit: "g", packLabel: "갈비찜용 채소 1kg", packSize: 1000, packUnit: "g", price: 5000 }
      ],
      tip: "남은 갈비찜은 고기를 발라 떡·감자를 더해 갈비 떡볶이로, 국물은 밥에 비벼 먹어도 좋아요." },
    { id: "namul", name: "나물 3종", emoji: "🥬", note: "시금치·도라지·고사리",
      items: [
        { name: "나물 모둠(시금치·도라지·고사리)", per: 80, unit: "g", packLabel: "나물 모둠 1kg", packSize: 1000, packUnit: "g", price: 12000 }
      ],
      tip: "남은 나물은 비빔밥 재료로 쓰거나, 밀가루·계란을 묻혀 나물전으로 부쳐 드세요." },
    { id: "fruit", name: "과일", emoji: "🍎", note: "사과·배·감·귤",
      items: [
        { name: "과일 모둠", per: 200, unit: "g", packLabel: "과일 모둠 3kg", packSize: 3000, packUnit: "g", price: 19000 }
      ],
      tip: "깎아 둔 과일은 밀폐 용기에 담아 냉장 보관하고, 남으면 과일화채·식혜에 넣으면 좋아요." },
    { id: "hangwa", name: "한과·약과", emoji: "🍘", note: "후식·손님 대접",
      items: [
        { name: "한과·약과", per: 40, unit: "g", packLabel: "한과·약과 500g", packSize: 500, packUnit: "g", price: 8500 }
      ],
      tip: "약과가 남으면 우유에 불려 약과 쉐이크로, 부서진 한과는 강정·식혜 토핑으로." },
    { id: "sikhye", name: "식혜·수정과", emoji: "🥤", note: "전통 음료",
      items: [
        { name: "식혜·수정과", per: 250, unit: "ml", packLabel: "식혜 1L", packSize: 1000, packUnit: "ml", price: 3800 }
      ],
      tip: "남은 식혜는 얼려 식혜 아이스바로, 수정과는 곶감·대추를 더해 따뜻하게 마셔도 좋아요." }
  ];
  var SELLAL_PRESETS = [
    { id: "simple", label: "간단 4가지", dishes: ["tteokguk", "jeon", "namul", "fruit"] },
    { id: "basic", label: "기본 6가지", dishes: ["tteokguk", "jeon", "japchae", "galbijjim", "namul", "fruit"] },
    { id: "full", label: "푸짐 8가지", dishes: ["tteokguk", "jeon", "japchae", "galbijjim", "namul", "fruit", "hangwa", "sikhye"] }
  ];
  var SELLAL_DEFAULTS = { people: 6, selected: ["tteokguk", "jeon", "japchae", "galbijjim", "namul", "fruit"] };

  function seollalDishes() { return SELLAL_DISHES; }
  function seollalPresets() { return SELLAL_PRESETS; }
  function seollalDishById(id) {
    for (var i = 0; i < SELLAL_DISHES.length; i++) if (SELLAL_DISHES[i].id === id) return SELLAL_DISHES[i];
    return null;
  }
  function seollalPresetById(id) {
    for (var i = 0; i < SELLAL_PRESETS.length; i++) if (SELLAL_PRESETS[i].id === id) return SELLAL_PRESETS[i];
    return null;
  }
  function seollalPeople(v) {
    var s = String(v == null ? "" : v).replace(",", ".").trim();
    if (s === "") return SELLAL_DEFAULTS.people;
    var n = Number(s);
    if (!isFinite(n)) n = SELLAL_DEFAULTS.people;
    n = Math.round(n);
    if (n < SELLAL_LIMITS.people.min) n = SELLAL_LIMITS.people.min;
    if (n > SELLAL_LIMITS.people.max) n = SELLAL_LIMITS.people.max;
    return n;
  }
  function seollalNormalize(raw) {
    var s = raw || {};
    var people = seollalPeople(s.people);
    var selected;
    if (Array.isArray(s.selected)) {
      var seen = {}, arr = [];
      s.selected.forEach(function (id) {
        if (seollalDishById(id) && !seen[id]) { seen[id] = 1; arr.push(id); }
      });
      selected = arr;
    } else {
      selected = SELLAL_DEFAULTS.selected.slice();
    }
    return { people: people, selected: selected };
  }
  function seollalPresetOf(selected) {
    selected = selected || [];
    for (var i = 0; i < SELLAL_PRESETS.length; i++) {
      var p = SELLAL_PRESETS[i];
      if (p.dishes.length === selected.length && p.dishes.every(function (d) { return selected.indexOf(d) > -1; })) return p.id;
    }
    return "custom";
  }
  function seollalNeedText(need, unit) {
    var n = Number(need) || 0;
    if (unit === "g" && n >= 1000) return (Math.round(n / 100) / 10) + "kg";
    if (unit === "ml" && n >= 1000) return (Math.round(n / 100) / 10) + "L";
    if (n >= 10) return String(Math.round(n)) + unit;
    return String(Math.round(n * 10) / 10) + unit;
  }
  function seollalCalc(raw) {
    var st = seollalNormalize(raw);
    var people = st.people;
    var order = [], map = {}, dishes = [];
    st.selected.forEach(function (id) {
      var dish = seollalDishById(id);
      var items = [];
      dish.items.forEach(function (it) {
        var need = it.per * people;
        var key = it.name + "|" + it.unit;
        if (!map[key]) {
          map[key] = { name: it.name, unit: it.unit, need: 0, needText: "", packLabel: it.packLabel,
            packSize: it.packSize, packUnit: it.packUnit, price: it.price, packs: 0, cost: 0, dishes: [] };
          order.push(key);
        }
        var row = map[key];
        row.need += need;
        if (row.dishes.indexOf(dish.name) === -1) row.dishes.push(dish.name);
        items.push({ name: it.name, need: need, needText: seollalNeedText(need, it.unit) });
      });
      dishes.push({ id: dish.id, name: dish.name, emoji: dish.emoji, tip: dish.tip, items: items });
    });
    var shopping = order.map(function (key) {
      var r = map[key];
      r.packs = Math.max(1, Math.ceil(r.need / r.packSize));
      r.cost = r.packs * r.price;
      r.needText = seollalNeedText(r.need, r.unit);
      r.packText = r.packLabel + " × " + r.packs;
      return r;
    });
    var total = shopping.reduce(function (a, r) { return a + r.cost; }, 0);
    return {
      state: st, people: people, selected: st.selected.slice(),
      preset: seollalPresetOf(st.selected),
      dishes: dishes, shopping: shopping,
      total: total, perPerson: people ? Math.round(total / people) : 0,
      tips: dishes.filter(function (d) { return !!d.tip; }).map(function (d) { return { name: d.name, emoji: d.emoji, tip: d.tip }; })
    };
  }
  function seollalText(calc, url) {
    if (!calc || !calc.state) return "";
    var lines = ["🍲 오늘수저 설 명절 상차림 장보기", ""];
    var names = calc.dishes.map(function (d) { return d.name; }).join(" · ");
    lines.push("• " + calc.people + "명 · " + calc.dishes.length + "가지 상차림: " + (names || "고른 음식 없음"));
    lines.push("• 예상 예산: 총 " + comma(calc.total) + "원 · 1인당 약 " + comma(calc.perPerson) + "원");
    lines.push("");
    lines.push("🛒 장보기 목록 (" + calc.shopping.length + "품목)");
    if (!calc.shopping.length) lines.push("- 고른 음식이 없어요. 음식 칩을 하나 이상 눌러 주세요.");
    calc.shopping.forEach(function (r, i) {
      lines.push((i + 1) + ". " + r.name + " — " + r.needText + " (" + r.packText + ") " + comma(r.cost) + "원");
    });
    if (calc.tips.length) {
      lines.push("");
      lines.push("💡 남은 음식 활용");
      calc.tips.forEach(function (t) { lines.push("• " + t.name + ": " + t.tip); });
    }
    lines.push("");
    lines.push("• 가격은 시장·마트 기준 대략값이고 판·봉지 단위로 삽니다. 양념은 집에 있는 것을 쓰는 기준이에요.");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  var MEATCUT_LIMITS = { people: { min: 1, max: 20 } };
  var MEATCUT_GROUPS = [
    { id: "all", label: "전체", emoji: "🍖" },
    { id: "beef", label: "소고기", emoji: "🥩" },
    { id: "pork", label: "돼지고기", emoji: "🥓" },
    { id: "poultry", label: "닭", emoji: "🍗" },
    { id: "fish", label: "회", emoji: "🍣" }
  ];
  var MEATCUT_CUTS = [
    { id: "deungsim", name: "등심", group: "beef", emoji: "🥩", aliases: ["소등심", "sirloin"],
      part: "소의 등 부위 살", taste: "마블링이 고르고 부드러워 구이 대표 부위",
      perPerson: 200, cook: "강불에서 겉을 빠르게, 속은 미디엄(분홍)으로",
      pick: "지방이 하얗고 촘촘하게 박힌 것. 굽기 30분 전 꺼내 실온에 두면 고르게 익어요.", uses: ["구이", "스테이크"] },
    { id: "ansim", name: "안심", group: "beef", emoji: "🥩", aliases: ["텐더", "tenderloin"],
      part: "뼈 안쪽의 가장 부드러운 살", taste: "지방이 적고 결이 고와 담백",
      perPerson: 180, cook: "중불에서 겉을 지지고 안은 로제~미디엄으로",
      pick: "살색이 선홍색이고 결이 고운 것. 너무 익히면 퍽퍽해져요.", uses: ["구이", "스테이크"] },
    { id: "chaekkeut", name: "채끝", group: "beef", emoji: "🥩", aliases: ["채끝등심", "striploin"],
      part: "등심 뒤쪽의 살", taste: "등심보다 담백하고 고소",
      perPerson: 200, cook: "강불에서 양면 2~3분씩",
      pick: "지방층이 얇고 고르게 퍼진 것.", uses: ["구이", "스테이크"] },
    { id: "salchisal", name: "살치살", group: "beef", emoji: "🥩", aliases: ["살치"],
      part: "목과 어깨 사이 살치 부위", taste: "마블링이 많아 부드럽고 기름진 맛",
      perPerson: 150, cook: "강불에서 얇게 빠르게",
      pick: "지방이 소나무 무늬처럼 박힌 것.", uses: ["구이"] },
    { id: "chadol", name: "차돌박이", group: "beef", emoji: "🥩", aliases: ["차돌", "우삼겹"],
      part: "양지 머리 부근의 얇은 살", taste: "지방이 차돌처럼 박혀 고소",
      perPerson: 150, cook: "강불에 얇게 펴서 10~20초씩",
      pick: "지방이 하얗고 얇게 썬 것. 숙주·대파와 볶아도 좋아요.", uses: ["구이", "볶음", "전골"] },
    { id: "galbi", name: "소갈비", group: "beef", emoji: "🍖", aliases: ["갈비", "소갈비살"],
      part: "갈비뼈 사이의 살", taste: "뼈 가까이 살이 쫄깃하고 진한 맛",
      perPerson: 250, cook: "중불에서 천천히, 겉이 타지 않게",
      pick: "뼈 양옆 고기가 두툼하고 지방이 적당한 것.", uses: ["구이", "찜", "탕"] },
    { id: "buchae", name: "부채살", group: "beef", emoji: "🥩", aliases: ["부채살살"],
      part: "어깨 앞쪽의 부채 모양 살", taste: "결이 있어 씹는 맛이 나고 마블링은 적당",
      perPerson: 200, cook: "중불에서 양면 2~3분씩",
      pick: "결이 선명하고 두께가 고른 것.", uses: ["구이", "볶음"] },
    { id: "yangji", name: "양지", group: "beef", emoji: "🥩", aliases: ["양지머리"],
      part: "가슴 부위 살", taste: "결이 굵고 담백해 국물에 기름을 내요",
      perPerson: 100, cook: "구이보다 국물·장조림으로 오래 끓이기",
      pick: "살과 지방이 반반인 것. 국물용은 핏물을 빼고 쓰세요.", uses: ["국물", "장조림"] },
    { id: "samgyeopsal", name: "삼겹살", group: "pork", emoji: "🥓", aliases: ["삼겹"],
      part: "배 부위의 지방과 살이 층층", taste: "기름진 맛과 고기 결이 층을 이뤄 고소",
      perPerson: 200, cook: "중불~강불에서 뒤집어 가며 6~8분, 겉을 바삭하게",
      pick: "지방이 너무 두껍지 않고 살코기 층이 고른 것.", uses: ["구이"] },
    { id: "moksal", name: "목살", group: "pork", emoji: "🥓", aliases: ["목덜미살"],
      part: "목덜미 부위", taste: "기름이 적고 결이 있어 씹는 맛",
      perPerson: 200, cook: "중불에서 7~9분, 겉을 노릇하게",
      pick: "결이 고운 것. 두꺼우면 칼집을 내세요.", uses: ["구이", "수육"] },
    { id: "hangjeongsal", name: "항정살", group: "pork", emoji: "🥓", aliases: ["항정"],
      part: "목과 어깨가 만나는 부위", taste: "지방이 쫄깃하고 고소한데 양이 적어 비싸요",
      perPerson: 150, cook: "중불에서 고기 지방으로 천천히",
      pick: "지방이 하얗고 살이 촘촘한 것.", uses: ["구이"] },
    { id: "gabrisal", name: "가브리살", group: "pork", emoji: "🥓", aliases: ["가브리"],
      part: "항정살 옆쪽 부위", taste: "마블링이 많아 부드럽고 고소",
      perPerson: 150, cook: "중불에서 기름이 빠질 때까지 천천히",
      pick: "지방이 많고 살결이 고운 것.", uses: ["구이"] },
    { id: "galmaegisal", name: "갈매기살", group: "pork", emoji: "🥓", aliases: ["갈매기"],
      part: "횡격막에 붙은 살", taste: "담백하고 쫄깃, 기름이 적어요",
      perPerson: 150, cook: "강불에서 빠르게 구워 결대로 썰기",
      pick: "결대로 얇게 썰린 것. 오래 구우면 질겨요.", uses: ["구이", "볶음"] },
    { id: "deungsim-pork", name: "돼지등심", group: "pork", emoji: "🥓", aliases: ["등심", "돈등심"],
      part: "돼지 등 부위", taste: "기름이 적고 담백하며 결이 고르다",
      perPerson: 180, cook: "중불에서 5~7분, 속까지 익히기",
      pick: "살코기가 붉고 지방 테두리가 있는 것.", uses: ["구이", "돈까스"] },
    { id: "dwaejigalbi", name: "돼지갈비", group: "pork", emoji: "🍖", aliases: ["돼지갈비살", "제주갈비"],
      part: "돼지 갈비뼈 부위", taste: "기름지고 고소해 양념과 잘 어울려요",
      perPerson: 250, cook: "중불에서 천천히 굽거나 양념해 구이",
      pick: "고기 두께가 두툼하고 지방이 적당한 것.", uses: ["구이", "찜"] },
    { id: "ogyeopsal", name: "오겹살", group: "pork", emoji: "🥓", aliases: ["오겹"],
      part: "삼겹살에 목살과 껍데기를 더한 부위", taste: "껍데기가 쫄깃하고 지방이 진해요",
      perPerson: 220, cook: "중불에서 껍데기까지 노릇하게 8~10분",
      pick: "껍데기·지방·살이 선명하게 층진 것.", uses: ["구이"] },
    { id: "dakdarisal", name: "닭다리살", group: "poultry", emoji: "🍗", aliases: ["닭다리", "닭넓적다리"],
      part: "닭다리(넓적다리·북채)의 살", taste: "살이 많고 부드럽고 촉촉",
      perPerson: 180, cook: "중불에서 껍질 쪽부터 10~12분",
      pick: "껍질이 촉촉하고 살이 탄력 있는 것.", uses: ["구이", "볶음", "튀김"] },
    { id: "dakgaseumsal", name: "닭가슴살", group: "poultry", emoji: "🍗", aliases: ["닭가슴", "치킨브레스트"],
      part: "닭 가슴 부위", taste: "기름이 적고 담백하며 단백질이 많아요",
      perPerson: 120, cook: "중불에서 겉만 익히듯 6~8분",
      pick: "도톰하고 투명한 핑크빛이 도는 것.", uses: ["구이", "샐러드"] },
    { id: "daknalgae", name: "닭날개", group: "poultry", emoji: "🍗", aliases: ["닭윙", "윙"],
      part: "닭 날개(윙)", taste: "살은 적지만 쫄깃하고 껍질이 고소",
      perPerson: 200, cook: "중불에서 껍질을 노릇하게 10~12분",
      pick: "마디가 굵고 껍질에 윤기가 도는 것.", uses: ["구이", "튀김"] },
    { id: "salmon", name: "연어", group: "fish", emoji: "🍣", aliases: ["생연어", "사케"],
      part: "회용 연어 살", taste: "기름이 많고 부드럽고 달큰",
      perPerson: 150, cook: "냉장 0~4℃에서 꺼내 바로 얇게 썰기",
      pick: "선홍색이고 윤기가 도는 것. 뱃살은 기름지고 등살은 담백해요.", uses: ["회", "초밥"] },
    { id: "tuna", name: "참치", group: "fish", emoji: "🍣", aliases: ["참다랑어", "눈다랑어", "혼마구로"],
      part: "참다랑어·눈다랑어 살", taste: "부위별로 기름지고 진한 맛",
      perPerson: 120, cook: "냉동 해동 후 핏물을 닦고 바로 썰기",
      pick: "아카미(붉은살)·중뱃살·대뱃살 중 취향대로 고르세요.", uses: ["회", "초밥"] },
    { id: "flatfish", name: "광어", group: "fish", emoji: "🍣", aliases: ["넙치"],
      part: "넓적한 흰살생선", taste: "담백하고 쫄깃해 씹는 맛이 있어요",
      perPerson: 200, cook: "차가운 물에 헹궈 물기를 빼고 얇게 썰기",
      pick: "살이 투명하고 탄력 있는 것. 회는 당일 드세요.", uses: ["회", "물회"] },
    { id: "rockfish", name: "우럭", group: "fish", emoji: "🍣", aliases: ["조피볼락"],
      part: "흰살생선, 지느러미 가시 조심", taste: "탄력 있고 담백",
      perPerson: 200, cook: "비늘·내장을 제거하고 포 뜨기",
      pick: "살이 희고 탄력 있는 것. 남은 뼈·머리는 매운탕으로.", uses: ["회", "매운탕"] },
    { id: "yellowtail", name: "방어", group: "fish", emoji: "🍣", aliases: ["부시리"],
      part: "겨울 제철 회", taste: "기름이 많고 진한 맛",
      perPerson: 180, cook: "겉만 살짝 불에 쓸어 초절임이나 회로",
      pick: "11~2월에 살이 두툼한 것. 뱃살은 기름이 많아요.", uses: ["회", "초밥"] },
    { id: "seabream", name: "도미", group: "fish", emoji: "🍣", aliases: ["참돔", "돔"],
      part: "고급 흰살생선", taste: "쫄깃하고 단맛이 돌아요",
      perPerson: 180, cook: "얇게 썰어 차갑게 내기",
      pick: "아가미가 선홍색이고 살이 투명한 것.", uses: ["회", "초밥"] }
  ];
  var MEATCUT_POPULAR = ["삼겹살", "목살", "등심", "안심", "갈비", "연어", "참치", "방어"];
  var MEATCUT_DEFAULTS = { group: "all", query: "", people: 4 };

  function meatcutGroups() { return MEATCUT_GROUPS; }
  function meatcutCuts() { return MEATCUT_CUTS; }
  function meatcutPopular() { return MEATCUT_POPULAR; }
  function meatcutGroupById(id) {
    for (var i = 0; i < MEATCUT_GROUPS.length; i++) if (MEATCUT_GROUPS[i].id === id) return MEATCUT_GROUPS[i];
    return null;
  }
  function meatcutGroupLabel(id) {
    var g = meatcutGroupById(id);
    return g ? g.label : "";
  }
  function meatcutCutById(id) {
    for (var i = 0; i < MEATCUT_CUTS.length; i++) if (MEATCUT_CUTS[i].id === id) return MEATCUT_CUTS[i];
    return null;
  }
  function meatcutNormalizeQuery(q) {
    return String(q == null ? "" : q).replace(/\s+/g, " ").trim();
  }
  function meatcutTokens(q) {
    var s = meatcutNormalizeQuery(q);
    return s ? s.split(" ") : [];
  }
  function meatcutPeople(v) {
    var s = String(v == null ? "" : v).replace(",", ".").trim();
    if (s === "") return MEATCUT_DEFAULTS.people;
    var n = Number(s);
    if (!isFinite(n)) n = MEATCUT_DEFAULTS.people;
    n = Math.round(n);
    if (n < MEATCUT_LIMITS.people.min) n = MEATCUT_LIMITS.people.min;
    if (n > MEATCUT_LIMITS.people.max) n = MEATCUT_LIMITS.people.max;
    return n;
  }
  function meatcutNormalize(raw) {
    var s = raw || {};
    return {
      group: meatcutGroupById(s.group) ? s.group : MEATCUT_DEFAULTS.group,
      query: meatcutNormalizeQuery(s.query),
      people: meatcutPeople(s.people === undefined || s.people === "" ? MEATCUT_DEFAULTS.people : s.people)
    };
  }
  function meatcutHaystack(cut) {
    return [cut.name, meatcutGroupLabel(cut.group), cut.part, cut.taste, (cut.uses || []).join(" ")]
      .concat(cut.aliases || []).join(" ").toLowerCase();
  }
  function meatcutFilter(raw) {
    var st = meatcutNormalize(raw);
    var toks = meatcutTokens(st.query).map(function (t) { return t.toLowerCase(); });
    var items = MEATCUT_CUTS.filter(function (cut) {
      if (st.group !== "all" && cut.group !== st.group) return false;
      if (!toks.length) return true;
      var hay = meatcutHaystack(cut);
      return toks.every(function (t) { return hay.indexOf(t) > -1; });
    });
    return { state: st, group: st.group, query: st.query, people: st.people,
      items: items, total: MEATCUT_CUTS.length, matched: items.length };
  }
  function meatcutTotalGrams(cut, people) {
    var n = meatcutPeople(people === undefined || people === "" ? MEATCUT_DEFAULTS.people : people);
    return Math.round((cut ? cut.perPerson : 0) * n);
  }
  function meatcutGramText(g) {
    var n = Number(g) || 0;
    if (n >= 1000) return (Math.round(n / 100) / 10) + "kg";
    return Math.round(n) + "g";
  }
  function meatcutText(result, url) {
    if (!result || !result.items) return "";
    var items = result.items;
    var shown = items.slice(0, 10);
    var head = result.query ? (" \"" + result.query + "\" 검색 결과") : (result.group === "all" ? " 전체" : " " + meatcutGroupLabel(result.group));
    var lines = ["🥩 오늘수저 고기·회 부위 가이드 —" + head + " " + items.length + "가지 (" + result.people + "명 기준)"];
    if (!items.length) lines.push("", "- 검색 결과가 없어요. 부위 이름(삼겹살·목살·안심·연어 등)으로 다시 검색해 보세요.");
    shown.forEach(function (cut, i) {
      lines.push("");
      lines.push((i + 1) + ". " + cut.name + " (" + cut.emoji + " " + meatcutGroupLabel(cut.group) + ")");
      lines.push("   • 부위: " + cut.part);
      lines.push("   • 맛·식감: " + cut.taste);
      lines.push("   • 1인분 " + cut.perPerson + "g → " + result.people + "명 약 " + meatcutGramText(meatcutTotalGrams(cut, result.people)));
      lines.push("   • 굽기·손질: " + cut.cook);
      lines.push("   • 고르기: " + cut.pick);
      lines.push("   • 활용: " + cut.uses.join(" · "));
    });
    if (items.length > shown.length) lines.push("", "…외 " + (items.length - shown.length) + "가지 (앱에서 전체 보기)");
    lines.push("");
    lines.push("• 1인분 양과 굽기 시간은 부위·두께·화력에 따른 어림값이에요.");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- ROUND 48: 음식물·배달 용기 분리배출 가이드(waste) · 단백질 1g당 가성비(protein) ----------
     · waste: WASTE_DATA(assets/waste-data.js)의 항목을 검색·갈래 탭으로 찾고
       어디에(음식물 쓰레기·일반 종량제·재활용·폐식용유 수거·수거함) 어떻게 버리는지 보여 줍니다.
     · protein: PROTEIN_DATA(assets/protein-data.js)의 고단백 식품 30종을 단백질 1g당 가격이
       싼 순으로 비교하고 체중·목표로 하루 목표 단백질과 채우는 비용을 계산합니다. */
  function wasteData() { return (typeof window !== "undefined" && window.WASTE_DATA) || {}; }
  function wasteDestinations() { return wasteData().destinations || []; }
  function wasteGroups() { return wasteData().groups || [{ id: "all", label: "전체", emoji: "♻️" }]; }
  function wasteItems() { return wasteData().items || []; }
  function wastePopular() { return wasteData().popular || []; }
  function wasteGroupById(id) {
    var gs = wasteGroups();
    for (var i = 0; i < gs.length; i++) if (gs[i].id === id) return gs[i];
    return null;
  }
  function wasteGroupLabel(id) {
    var g = wasteGroupById(id);
    return g ? g.label : "";
  }
  function wasteDestinationById(id) {
    var ds = wasteDestinations();
    for (var i = 0; i < ds.length; i++) if (ds[i].id === id) return ds[i];
    return null;
  }
  function wasteDestinationLabel(id) {
    var d = wasteDestinationById(id);
    return d ? d.label : "";
  }
  function wasteItemById(id) {
    var items = wasteItems();
    for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i];
    return null;
  }
  function wasteNormalizeQuery(q) {
    return String(q == null ? "" : q).replace(/\s+/g, " ").trim().slice(0, 40);
  }
  function wasteTokens(q) {
    var s = wasteNormalizeQuery(q);
    return s ? s.toLowerCase().split(" ") : [];
  }
  function wasteNormalize(raw) {
    var s = raw || {};
    return {
      group: wasteGroupById(s.group) ? s.group : "all",
      query: wasteNormalizeQuery(s.query)
    };
  }
  function wasteHaystack(item) {
    return [item.name, wasteGroupLabel(item.group), wasteDestinationLabel(item.dest), item.how, item.why]
      .concat(item.keywords || []).join(" ").toLowerCase();
  }
  function wasteFilter(raw) {
    var st = wasteNormalize(raw);
    var toks = wasteTokens(st.query);
    var items = wasteItems().filter(function (it) {
      if (st.group !== "all" && it.group !== st.group) return false;
      if (!toks.length) return true;
      var hay = wasteHaystack(it);
      return toks.every(function (t) { return hay.indexOf(t) > -1; });
    });
    var counts = {};
    wasteItems().forEach(function (it) { counts[it.group] = (counts[it.group] || 0) + 1; });
    return { state: st, group: st.group, query: st.query, items: items, total: wasteItems().length,
      matched: items.length, counts: counts };
  }
  function wasteText(result, url) {
    if (!result || !result.items) return "";
    var items = result.items;
    var shown = items.slice(0, 8);
    var head = result.query ? (" \"" + result.query + "\" 검색 결과") : (result.group === "all" ? " 전체" : " " + wasteGroupLabel(result.group));
    var lines = ["♻️ 오늘수저 분리배출 가이드 —" + head + " " + items.length + "가지"];
    if (!items.length) lines.push("", "- 검색 결과가 없어요. 물건 이름(치킨 박스·닭뼈·계란 껍질·폐식용유 등)으로 다시 검색해 보세요.");
    shown.forEach(function (it, i) {
      lines.push("");
      lines.push((i + 1) + ". [" + wasteDestinationLabel(it.dest) + "] " + it.name);
      lines.push("   • 버리는 법: " + it.how);
      if (it.why) lines.push("   • 이유·팁: " + it.why);
    });
    if (items.length > shown.length) lines.push("", "…외 " + (items.length - shown.length) + "가지 (앱에서 전체 보기)");
    lines.push("");
    lines.push("• 지자체마다 세부 기준이 달라요. 헷갈리면 거주지 구청·동주민센터 안내를 확인하세요.");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  function proteinData() { return (typeof window !== "undefined" && window.PROTEIN_DATA) || {}; }
  function proteinGoals() { return proteinData().goals || []; }
  function proteinGroups() { return proteinData().groups || [{ id: "all", label: "전체", emoji: "🍽️" }]; }
  function proteinFoods() { return proteinData().foods || []; }
  function proteinLimits() {
    var d = proteinData();
    return (d.limits && d.limits.weight) || { min: 20, max: 200 };
  }
  function proteinDefaults() {
    return proteinData().defaults || { weight: 65, goal: "maintain", group: "all" };
  }
  function proteinGoalById(id) {
    var gs = proteinGoals();
    for (var i = 0; i < gs.length; i++) if (gs[i].id === id) return gs[i];
    return null;
  }
  function proteinGroupById(id) {
    var gs = proteinGroups();
    for (var i = 0; i < gs.length; i++) if (gs[i].id === id) return gs[i];
    return null;
  }
  function proteinGroupLabel(id) {
    var g = proteinGroupById(id);
    return g ? g.label : "";
  }
  function proteinFoodById(id) {
    var foods = proteinFoods();
    for (var i = 0; i < foods.length; i++) if (foods[i].id === id) return foods[i];
    return null;
  }
  function proteinWeight(v) {
    var d = proteinDefaults();
    var s = String(v == null ? "" : v).replace(",", ".").trim();
    if (s === "") return d.weight;
    var n = Number(s);
    if (!isFinite(n)) n = d.weight;
    n = Math.round(n);
    var lim = proteinLimits();
    if (n < lim.min) n = lim.min;
    if (n > lim.max) n = lim.max;
    return n;
  }
  function proteinNormalize(raw) {
    var s = raw || {};
    var d = proteinDefaults();
    return {
      weight: proteinWeight(s.weight === undefined || s.weight === "" ? d.weight : s.weight),
      goal: proteinGoalById(s.goal) ? s.goal : d.goal,
      group: proteinGroupById(s.group) ? s.group : d.group
    };
  }
  function proteinRound1(n) { return Math.round(n * 10) / 10; }
  function proteinGramText(g) {
    var n = Number(g) || 0;
    if (n >= 1000) return proteinRound1(n / 1000) + "kg";
    return Math.round(n) + "g";
  }
  function proteinVolumeText(ml) {
    var n = Number(ml) || 0;
    if (n >= 1000) return proteinRound1(n / 1000) + "L";
    return Math.round(n) + "ml";
  }
  function proteinAmountText(food, grams) {
    return food && food.unit === "L" ? proteinVolumeText(grams) : proteinGramText(grams);
  }
  function proteinCalc(raw) {
    var st = proteinNormalize(raw);
    var goal = proteinGoalById(st.goal) || proteinGoals()[0] || { id: "maintain", label: "건강 유지", perKg: 1.2, note: "" };
    var target = Math.round(st.weight * goal.perKg);
    var rows = proteinFoods().map(function (f) {
      var perPack = f.packGrams * f.proteinPer100 / 100;
      var costPerG = f.price / perPack;
      var fillGrams = target / (f.proteinPer100 / 100);
      var fillUnits = fillGrams / f.packGrams;
      return {
        id: f.id, name: f.name, emoji: f.emoji, group: f.group, groupLabel: proteinGroupLabel(f.group),
        packLabel: f.packLabel, packGrams: f.packGrams, unit: f.unit, price: f.price,
        proteinPer100: f.proteinPer100, kcalPer100: f.kcalPer100, note: f.note || "",
        proteinPerPack: proteinRound1(perPack),
        rawCost: costPerG, costPerG: proteinRound1(costPerG),
        costPer10g: Math.round(costPerG * 10),
        per1000: proteinRound1(1000 / costPerG),
        fillGrams: Math.round(fillGrams),
        fillAmountText: proteinAmountText(f, fillGrams),
        fillUnitsText: f.unit === "L" ? "" : ("약 " + proteinRound1(fillUnits) + f.unit),
        fillCost: Math.round(target * costPerG),
        cheap: false
      };
    });
    var items = rows.filter(function (r) { return st.group === "all" || r.group === st.group; });
    items.sort(function (a, b) {
      if (a.rawCost !== b.rawCost) return a.rawCost - b.rawCost;
      return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0);
    });
    items.forEach(function (r, i) { r.rank = i + 1; });
    var best = items.length ? items[0] : null;
    if (best) best.cheap = true;
    return {
      state: st, weight: st.weight, goal: st.goal, goalLabel: goal.label, perKg: goal.perKg,
      goalNote: goal.note || "", target: target,
      group: st.group, groupLabel: st.group === "all" ? "전체" : proteinGroupLabel(st.group),
      items: items, total: rows.length, matched: items.length, best: best,
      spread: items.length > 1 ? proteinRound1(items[items.length - 1].rawCost - items[0].rawCost) : 0
    };
  }
  function proteinText(result, url) {
    if (!result || !result.items) return "";
    var items = result.items;
    var shown = items.slice(0, 10);
    var lines = ["💪 오늘수저 단백질 가성비 — " + result.weight + "kg · " + result.goalLabel + " · 하루 목표 " + result.target + "g"];
    lines.push("• " + result.groupLabel + " " + items.length + "가지 · 단백질 1g당 가격이 싼 순");
    if (!items.length) lines.push("", "- 이 갈래에 해당하는 식품이 없어요.");
    if (result.best) {
      lines.push("• 가성비 1위: " + result.best.emoji + " " + result.best.name + " — 단백질 1g당 " + result.best.costPerG + "원 · 1,000원당 " + result.best.per1000 + "g");
      lines.push("• 이 음식만으로 하루 목표 " + result.target + "g을 채우면 " + result.best.fillAmountText + (result.best.fillUnitsText ? "(" + result.best.fillUnitsText + ")" : "") + " · 약 " + comma(result.best.fillCost) + "원");
    }
    shown.forEach(function (it, i) {
      lines.push("");
      lines.push((i + 1) + ". " + it.emoji + " " + it.name + " (" + it.groupLabel + ") — 단백질 1g당 " + it.costPerG + "원");
      lines.push("   • " + it.packLabel + " " + comma(it.price) + "원 · 단백질 " + it.proteinPer100 + "g/100g · " + it.kcalPer100 + "kcal/100g");
      lines.push("   • 1,000원당 단백질 " + it.per1000 + "g · 하루 목표 " + result.target + "g → " + it.fillAmountText + (it.fillUnitsText ? "(" + it.fillUnitsText + ")" : "") + " · 약 " + comma(it.fillCost) + "원");
    });
    if (items.length > shown.length) lines.push("", "…외 " + (items.length - shown.length) + "가지 (앱에서 전체 보기)");
    lines.push("");
    lines.push("• 가격은 2026년 12월 국내 마트·온라인몰 대략값이고, 단백질·칼로리는 식품 성분표 평균값을 참고한 어림값이에요.");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- ROUND 49: 설 명절 음식 칼로리·나트륨·운동 환산(holidaykcal) · 재가열 시간(reheat) ----------
     · holidaykcal: HOLIDAYKCAL_DATA(assets/holidaykcal-data.js)의 설 명절 음식 28종을 1인분씩 담아
       총 칼로리·나트륨·당류와 1일 기준 대비 비율, MET 운동 환산 시간을 계산합니다.
     · reheat: REHEAT_DATA(assets/reheat-data.js)의 남은 음식 24종을 전자레인지(700W·1000W)·
       에어프라이어·팬으로 데우는 시간을 냉장·냉동·실온 상태에 맞춰 계산합니다. */
  function hkData() { return (typeof window !== "undefined" && window.HOLIDAYKCAL_DATA) || {}; }
  function hkGroups() { return hkData().groups || [{ id: "all", label: "전체", emoji: "🍽️" }]; }
  function hkFoods() { return hkData().foods || []; }
  function hkExercises() { return hkData().exercises || []; }
  function hkPresets() { return hkData().presets || []; }
  function hkDaily() { return hkData().daily || { kcal: 2000, sodium: 2000, sugar: 50 }; }
  function hkLimits() {
    var d = hkData();
    return (d.limits && d.limits.weight) || { min: 30, max: 200 };
  }
  function hkDefaults() { return hkData().defaults || { weight: 65, preset: "meal", group: "all" }; }
  function hkGroupById(id) {
    var gs = hkGroups();
    for (var i = 0; i < gs.length; i++) if (gs[i].id === id) return gs[i];
    return null;
  }
  function hkGroupLabel(id) {
    var g = hkGroupById(id);
    return g ? g.label : "";
  }
  function hkFoodById(id) {
    var fs = hkFoods();
    for (var i = 0; i < fs.length; i++) if (fs[i].id === id) return fs[i];
    return null;
  }
  function hkPresetById(id) {
    var ps = hkPresets();
    for (var i = 0; i < ps.length; i++) if (ps[i].id === id) return ps[i];
    return null;
  }
  function hkWeight(v) {
    var d = hkDefaults();
    var s = String(v == null ? "" : v).replace(",", ".").trim();
    if (s === "") return d.weight;
    var n = Number(s);
    if (!isFinite(n)) n = d.weight;
    n = Math.round(n);
    var lim = hkLimits();
    if (n < lim.min) n = lim.min;
    if (n > lim.max) n = lim.max;
    return n;
  }
  function hkCountClean(raw) {
    var out = {};
    var valid = {};
    hkFoods().forEach(function (f) { valid[f.id] = 1; });
    if (raw && typeof raw === "object") {
      Object.keys(raw).forEach(function (k) {
        if (!valid[k]) return;
        var n = Math.round(Number(raw[k]));
        if (!isFinite(n) || n <= 0) return;
        if (n > 3) n = 3;
        out[k] = n;
      });
    }
    return out;
  }
  function hkCountsKey(counts) {
    var c = counts || {};
    return Object.keys(c).filter(function (k) { return c[k] > 0; }).sort()
      .map(function (k) { return k + ":" + c[k]; }).join("|");
  }
  function hkPresetCounts(id) {
    var p = hkPresetById(id) || hkPresets()[0];
    return hkCountClean(p ? p.counts : {});
  }
  function hkPresetMatch(counts) {
    var key = hkCountsKey(counts);
    var ps = hkPresets();
    for (var i = 0; i < ps.length; i++) if (hkCountsKey(hkCountClean(ps[i].counts)) === key) return ps[i].id;
    return "custom";
  }
  function hkNormalize(raw) {
    var s = raw || {};
    var d = hkDefaults();
    var counts;
    if (s.counts && typeof s.counts === "object") counts = hkCountClean(s.counts);
    else counts = hkPresetCounts(hkPresetById(s.preset) ? s.preset : d.preset);
    return {
      weight: hkWeight(s.weight === undefined || s.weight === "" ? d.weight : s.weight),
      group: hkGroupById(s.group) ? s.group : d.group,
      preset: hkPresetMatch(counts),
      counts: counts
    };
  }
  function hkPct(n, base) { return base ? Math.round((n / base) * 100) : 0; }
  function hkTimeText(minutes) {
    var m = Math.max(0, Math.round(minutes));
    if (m < 60) return m + "분";
    var h = Math.floor(m / 60), r = m % 60;
    return h + "시간" + (r ? " " + r + "분" : "");
  }
  function hkCalc(raw) {
    var st = hkNormalize(raw);
    var daily = hkDaily();
    var totals = { kcal: 0, sodium: 0, sugar: 0, grams: 0, count: 0, items: 0 };
    var foods = hkFoods();
    var rows = foods.map(function (f) {
      var n = st.counts[f.id] || 0;
      var kcal = f.kcal * n, sodium = f.sodium * n, sugar = f.sugar * n;
      if (n > 0) {
        totals.kcal += kcal; totals.sodium += sodium; totals.sugar += sugar;
        totals.grams += f.grams * n; totals.count += n; totals.items += 1;
      }
      return {
        id: f.id, name: f.name, emoji: f.emoji, group: f.group, groupLabel: hkGroupLabel(f.group),
        serving: f.serving, grams: f.grams, kcal: f.kcal, sodium: f.sodium, sugar: f.sugar, note: f.note || "",
        count: n, kcalSum: Math.round(kcal), sodiumSum: Math.round(sodium), sugarSum: Math.round(sugar * 10) / 10
      };
    });
    var shown = rows.filter(function (r) { return st.group === "all" || r.group === st.group; });
    var selected = rows.filter(function (r) { return r.count > 0; });
    var kcal = Math.round(totals.kcal);
    var sodium = Math.round(totals.sodium);
    var sugar = Math.round(totals.sugar * 10) / 10;
    var exercises = hkExercises().map(function (ex) {
      var min = kcal > 0 ? (kcal * 200) / (ex.met * 3.5 * st.weight) : 0;
      return { id: ex.id, name: ex.name, emoji: ex.emoji, met: ex.met, minutes: Math.round(min), timeText: hkTimeText(min) };
    });
    var sodiumPct = hkPct(sodium, daily.sodium);
    var sugarPct = hkPct(sugar, daily.sugar);
    var kcalPct = hkPct(kcal, daily.kcal);
    var level = (sodiumPct >= 100 || sugarPct >= 100) ? "over"
      : ((sodiumPct >= 50 || sugarPct >= 50 || kcalPct >= 50) ? "caution" : "ok");
    var preset = hkPresetById(st.preset);
    return {
      state: st, weight: st.weight, group: st.group,
      groupLabel: st.group === "all" ? "전체" : hkGroupLabel(st.group),
      preset: st.preset, presetLabel: preset ? preset.label : "직접 고른 조합",
      presetNote: preset ? (preset.note || "") : "",
      rows: shown, selected: selected, matched: shown.length, total: foods.length,
      kcal: kcal, sodium: sodium, sugar: sugar, grams: Math.round(totals.grams),
      count: totals.count, items: totals.items,
      sodiumPct: sodiumPct, sugarPct: sugarPct, kcalPct: kcalPct, level: level,
      daily: daily, exercises: exercises,
      walkText: exercises.length ? exercises[0].timeText : ""
    };
  }
  function hkText(result, url) {
    if (!result) return "";
    var lines = ["🍽️ 오늘수저 설 명절 음식 칼로리 — " + result.presetLabel + " · " + result.weight + "kg"];
    if (!result.items) {
      lines.push("", "- 고른 음식이 없어요. 음식 카드의 +를 눌러 담아 보세요.");
      lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
      return lines.join("\n");
    }
    lines.push("• 총 " + comma(result.kcal) + "kcal · 나트륨 " + comma(result.sodium) + "mg(하루 " + comma(result.daily.sodium) + "mg의 " + result.sodiumPct + "%) · 당류 " + result.sugar + "g(하루 " + result.daily.sugar + "g의 " + result.sugarPct + "%)");
    lines.push("• 이만큼 태우려면: " + result.exercises.map(function (ex) {
      return ex.emoji + " " + ex.name + " " + ex.timeText;
    }).join(" · "));
    result.selected.forEach(function (it, i) {
      lines.push("");
      lines.push((i + 1) + ". " + it.emoji + " " + it.name + " ×" + it.count + " (" + it.serving + ") — " + comma(it.kcalSum) + "kcal · 나트륨 " + comma(it.sodiumSum) + "mg · 당류 " + it.sugarSum + "g");
    });
    lines.push("");
    lines.push("• 식약처 식품영양성분 DB·명절·제사음식 영양성분 자료집 기준 어림값이라 조리법에 따라 달라져요.");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  function rhData() { return (typeof window !== "undefined" && window.REHEAT_DATA) || {}; }
  function rhAppliances() { return rhData().appliances || []; }
  function rhStates() { return rhData().states || []; }
  function rhGroups() { return rhData().groups || [{ id: "all", label: "전체", emoji: "🍽️" }]; }
  function rhFoods() { return rhData().foods || []; }
  function rhNotes() { return rhData().notes || []; }
  function rhDefaults() { return rhData().defaults || { appliance: "mw700", state: "chilled", group: "all", food: "jeon" }; }
  function rhApplianceById(id) {
    var as = rhAppliances();
    for (var i = 0; i < as.length; i++) if (as[i].id === id) return as[i];
    return null;
  }
  function rhApplianceLabel(id) {
    var a = rhApplianceById(id);
    return a ? a.label : "";
  }
  function rhStateById(id) {
    var ss = rhStates();
    for (var i = 0; i < ss.length; i++) if (ss[i].id === id) return ss[i];
    return null;
  }
  function rhStateLabel(id) {
    var s = rhStateById(id);
    return s ? s.label : "";
  }
  function rhGroupById(id) {
    var gs = rhGroups();
    for (var i = 0; i < gs.length; i++) if (gs[i].id === id) return gs[i];
    return null;
  }
  function rhGroupLabel(id) {
    var g = rhGroupById(id);
    return g ? g.label : "";
  }
  function rhFoodById(id) {
    var fs = rhFoods();
    for (var i = 0; i < fs.length; i++) if (fs[i].id === id) return fs[i];
    return null;
  }
  function rhNormalize(raw) {
    var s = raw || {};
    var d = rhDefaults();
    return {
      appliance: rhApplianceById(s.appliance) ? s.appliance : d.appliance,
      state: rhStateById(s.state) ? s.state : d.state,
      group: rhGroupById(s.group) ? s.group : d.group,
      food: rhFoodById(s.food) ? s.food : d.food
    };
  }
  function rhRound5(sec) { return Math.max(5, Math.round(sec / 5) * 5); }
  function rhTimeText(seconds) {
    var s = Math.max(5, Math.round(seconds));
    if (s < 60) return s + "초";
    var m = Math.floor(s / 60), r = s % 60;
    return r ? (m + "분 " + r + "초") : (m + "분");
  }
  function rhMinutesText(min) { return Math.max(1, Math.round(min)) + "분"; }
  function rhCalc(raw) {
    var st = rhNormalize(raw);
    var d = rhData();
    var food = rhFoodById(st.food) || rhFoods()[0] || null;
    var app = rhApplianceById(st.appliance) || rhAppliances()[0];
    var stateRow = rhStateById(st.state) || rhStates()[0];
    if (!food || !app) return null;
    var afAdd = (d.afAdd || {})[st.state] || 0;
    var panAdd = (d.panAdd || {})[st.state] || 0;
    var out = {
      state: st, appliance: st.appliance, applianceLabel: app.label, applianceShort: app.short || app.label,
      stateLabel: stateRow.label, stateEmoji: stateRow.emoji || "",
      food: { id: food.id, name: food.name, emoji: food.emoji, group: food.group, groupLabel: rhGroupLabel(food.group),
        serving: food.serving, tip: food.tip || "" },
      group: st.group, groupLabel: st.group === "all" ? "전체" : rhGroupLabel(st.group),
      available: true, kind: "mw", seconds: 0, minutes: 0, temp: 0, timeText: "", headline: "", detail: "", altText: ""
    };
    /* 고른 기기를 뺀 나머지 기기의 참고 시간 */
    var factorAll = (d.stateFactors || {})[st.state];
    if (factorAll === undefined) factorAll = 1;
    var alt = [];
    if (st.appliance !== "mw700") alt.push("♨️ 전자레인지 700W " + rhTimeText(rhRound5(food.mw700 * factorAll)));
    if (st.appliance !== "mw1000") alt.push("♨️ 전자레인지 1000W " + rhTimeText(rhRound5(food.mw1000 * factorAll)));
    if (st.appliance !== "airfryer" && food.af) alt.push("🍟 에어프라이어 " + food.af.temp + "℃ " + rhMinutesText(Math.max(1, food.af.min + afAdd)));
    if (st.appliance !== "pan" && food.pan) alt.push("🍳 팬·냄비 " + rhMinutesText(Math.max(1, food.pan + panAdd)));
    if (st.appliance === "mw700" || st.appliance === "mw1000") {
      var base = st.appliance === "mw700" ? food.mw700 : food.mw1000;
      var sec = rhRound5(base * factorAll);
      out.kind = "mw";
      out.seconds = sec;
      out.timeText = rhTimeText(sec);
      out.headline = app.label + " " + out.timeText;
      out.detail = food.name + " " + food.serving + " · " + stateRow.label + " 기준";
    } else if (st.appliance === "airfryer") {
      if (!food.af) {
        out.available = false;
        out.headline = "에어프라이어는 이 음식에 잘 맞지 않아요";
        out.detail = "국물·밥 종류는 전자레인지나 팬·냄비로 데우세요.";
      } else {
        var mins = Math.max(1, food.af.min + afAdd);
        out.kind = "af";
        out.minutes = mins;
        out.temp = food.af.temp;
        out.timeText = rhMinutesText(mins);
        out.headline = "에어프라이어 " + food.af.temp + "℃ " + out.timeText;
        out.detail = food.name + " " + food.serving + " · " + stateRow.label + " 기준";
      }
    } else {
      if (!food.pan) {
        out.available = false;
        out.headline = "팬·냄비는 이 음식에 잘 맞지 않아요";
        out.detail = "도시락은 전자레인지로 데우는 게 가장 간편해요.";
      } else {
        var pmin = Math.max(1, food.pan + panAdd);
        out.kind = "pan";
        out.minutes = pmin;
        out.timeText = rhMinutesText(pmin);
        out.headline = "팬·냄비 " + out.timeText;
        out.detail = food.name + " " + food.serving + " · " + stateRow.label + " 기준";
      }
    }
    out.altText = alt.join(" · ");
    return out;
  }
  function rhText(result, url) {
    if (!result) return "";
    var lines = ["♨️ 오늘수저 재가열 시간 — " + result.food.emoji + " " + result.food.name + " · " + result.stateLabel + " · " + result.applianceLabel];
    if (!result.available) lines.push("• " + result.headline + " — " + result.detail);
    else lines.push("• " + result.food.serving + " → " + result.headline + " (" + result.detail + ")");
    if (result.food.tip) lines.push("• 팁: " + result.food.tip);
    if (result.altText) lines.push("• 다른 기기: " + result.altText);
    lines.push("• 한 번 데운 음식은 다시 데우지 말고 그날 바로 먹어요.");
    lines.push("• 시간은 1인분 기준 어림값이에요. 속까지 뜨거운지 꼭 확인하세요.");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* =========================================================
     22차 신규 — ① 설 선물세트 실속(100g당) 비교 계산기 (giftset)
                   ② 한 달 금주·절주 절약 계산기 (sober)
     ========================================================= */

  /* ---------- 설 선물세트 실속 비교 (giftset) ---------- */
  function gsData() { return (typeof window !== "undefined" && window.GIFTSET_DATA) || {}; }
  function gsGroups() { return gsData().groups || []; }
  function gsGroupById(id) {
    var gs = gsGroups();
    for (var i = 0; i < gs.length; i++) if (gs[i].id === id) return gs[i];
    return null;
  }
  function gsGroupLabel(id) { var g = gsGroupById(id); return g ? g.label : ""; }
  function gsSets() { return gsData().sets || []; }
  function gsPresets() { return gsData().presets || []; }
  function gsPresetById(id) {
    var ps = gsPresets();
    for (var i = 0; i < ps.length; i++) if (ps[i].id === id) return ps[i];
    return null;
  }
  function gsDefaults() { return gsData().defaults || { budget: 200000, preset: "value", slots: [] }; }
  function gsLimits() { return gsData().limits || {}; }
  function gsInt(v, min, max) {
    var str = String(v == null ? "" : v).replace(/[^0-9.-]/g, "");
    if (str === "" || str === "-" || str === ".") return null;
    var n = Number(str);
    if (!isFinite(n)) return null;
    n = Math.round(n);
    if (min != null && n < min) n = min;
    if (max != null && n > max) n = max;
    return n;
  }
  function gsSlotName(raw, idx) {
    var max = gsLimits().nameMax || 28;
    var s = String(raw == null ? "" : raw).replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
    if (s.length > max) s = s.slice(0, max);
    return s || ("세트 " + GS_LABELS[idx]);
  }
  var GS_LABELS = ["A", "B", "C"];
  var gsMedianCache = {};
  /* 갈래별 100g당 중간값 — GIFTSET_DATA.sets(실데이터)에서 계산 */
  function gsCategoryMedian(catId) {
    if (gsMedianCache[catId] !== undefined) return gsMedianCache[catId];
    var vals = gsSets().filter(function (s) { return s.cat === catId && s.grams > 0 && s.price > 0; })
      .map(function (s) { return s.price / (s.grams / 100); })
      .sort(function (a, b) { return a - b; });
    var m = 0;
    if (vals.length) m = vals.length % 2 ? vals[(vals.length - 1) / 2] : (vals[vals.length / 2 - 1] + vals[vals.length / 2]) / 2;
    gsMedianCache[catId] = m;
    return m;
  }
  function gsNormalize(raw) {
    var d = gsDefaults();
    var s = raw || {};
    var inSlots = Array.isArray(s.slots) ? s.slots : d.slots;
    var slots = [];
    for (var i = 0; i < 3; i++) {
      var src = (inSlots && inSlots[i]) || (d.slots && d.slots[i]) || {};
      var cat = gsGroupById(src.cat) ? src.cat : ((d.slots[i] && d.slots[i].cat) || gsGroups()[0] && gsGroups()[0].id || "beef");
      slots.push({
        name: gsSlotName(src.name, i),
        cat: cat,
        price: gsInt(src.price, 0, (gsLimits().price || {}).max || 10000000) || 0,
        grams: gsInt(src.grams, 0, (gsLimits().grams || {}).max || 100000) || 0,
        ship: gsInt(src.ship, 0, (gsLimits().ship || {}).max || 200000) || 0,
        count: gsInt(src.count, 0, (gsLimits().count || {}).max || 1000) || 0
      });
    }
    var budget = gsInt(s.budget, 0, (gsLimits().budget || {}).max || 10000000);
    if (budget == null) budget = d.budget;
    var st = { budget: budget, preset: "custom", slots: slots };
    var ps = gsPresets();
    for (var p = 0; p < ps.length; p++) {
      if (gsSlotsKey(ps[p].slots) === gsSlotsKey(normalizeSlotsLoose(slots))) { st.preset = ps[p].id; break; }
    }
    return st;
  }
  function normalizeSlotsLoose(slots) {
    return slots.map(function (x) { return { cat: x.cat, price: x.price, grams: x.grams }; });
  }
  function gsSlotsKey(list) {
    return (list || []).map(function (x) { return [x.cat, x.price, x.grams].join(":"); }).join("|");
  }

  /* 계산: 실결제·100g당·1만원당 g·1개당·갈래 대비·예산으로 산 세트 수 */
  function gsCalc(raw) {
    var st = gsNormalize(raw);
    var rows = st.slots.map(function (slot, i) {
      var valid = slot.price > 0 && slot.grams > 0;
      var total = slot.price + slot.ship;
      var per100 = valid ? total / (slot.grams / 100) : 0;
      var per10k = valid ? slot.grams / (total / 10000) : 0;
      var perCount = (valid && slot.count > 0) ? total / slot.count : null;
      var median = gsCategoryMedian(slot.cat);
      var vsCat = (valid && median > 0) ? Math.round((per100 / median - 1) * 100) : null;
      var canBuy = (valid && total > 0) ? Math.floor(st.budget / total) : 0;
      return {
        index: i, label: GS_LABELS[i], name: slot.name, cat: slot.cat, catLabel: gsGroupLabel(slot.cat),
        price: slot.price, grams: slot.grams, ship: slot.ship, count: slot.count,
        valid: valid, total: total, per100: per100, per10k: per10k, perCount: perCount,
        median: median, vsCat: vsCat, canBuy: canBuy, canBuyCost: canBuy * total, canBuyLeft: st.budget - canBuy * total,
        rank: 0
      };
    });
    var ranked = rows.filter(function (r) { return r.valid; }).slice().sort(function (a, b) { return a.per100 - b.per100; });
    ranked.forEach(function (r, i) { r.rank = i + 1; });
    var best = ranked[0] || null;
    var second = ranked[1] || null;
    var worst = ranked.length ? ranked[ranked.length - 1] : null;
    var gapPct = (best && second && second.per100 > 0) ? Math.round((1 - best.per100 / second.per100) * 100) : 0;
    var spreadPct = (best && worst && worst.per100 > 0) ? Math.round((worst.per100 / best.per100 - 1) * 100) : 0;
    var worstRatio = (best && worst && best.per100 > 0) ? Math.round(worst.per100 / best.per100 * 10) / 10 : 0;
    var affordable = best ? best.canBuy : 0;
    return {
      state: st, budget: st.budget, preset: st.preset,
      presetLabel: (gsPresetById(st.preset) || {}).label || "직접 입력",
      rows: rows, ranked: ranked, validCount: ranked.length,
      best: best, second: second, worst: worst, gapPct: gapPct, spreadPct: spreadPct, worstRatio: worstRatio,
      affordable: affordable, affordableCost: best ? best.canBuyCost : 0, affordableLeft: best ? best.canBuyLeft : st.budget
    };
  }
  function gsWon(n) { return comma(Math.round(n)) + "원"; }
  function gsText(result, url) {
    if (!result) return "";
    var lines = ["🎁 오늘수저 설 선물세트 실속 비교 — 예산 " + gsWon(result.budget) + " · " + result.presetLabel];
    if (!result.validCount) {
      lines.push("", "- 입력된 선물세트가 없어요. 가격과 내용량(g)을 넣어 보세요.");
      lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
      return lines.join("\n");
    }
    result.ranked.forEach(function (r) {
      lines.push("• " + r.rank + "위 · 세트 " + r.label + " " + r.name + " — 100g당 " + gsWon(r.per100) + " (실결제 " + gsWon(r.total) + " · " + comma(r.grams) + "g · 1만원당 " + Math.round(r.per10k) + "g" +
        (r.perCount != null ? " · 1개당 " + gsWon(r.perCount) : "") + ")");
    });
    if (result.gapPct > 0) lines.push("• 1·2위 차이: 100g당 " + result.gapPct + "% 저렴" + (result.worst && result.worst !== result.best ? " · 가장 비싼 세트는 1위의 " + result.worstRatio + "배" : ""));
    result.ranked.forEach(function (r) {
      if (r.vsCat == null) return;
      lines.push("• 세트 " + r.label + " 갈래(" + r.catLabel + ") 중간값 " + gsWon(r.median) + " 대비 " + (r.vsCat > 0 ? "+" : "") + r.vsCat + "%");
    });
    if (result.best) lines.push("• 예산 " + gsWon(result.budget) + "이면 1위 세트 " + result.affordable + "세트(" + gsWon(result.affordableCost) + ") 가능 · 잔액 " + gsWon(result.affordableLeft));
    lines.push("• 100g당 = (가격+배송비) ÷ (내용량 g ÷ 100) · 2026~2027 설 판매가 참고값");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 한 달 금주·절주 절약 계산기 (sober) ---------- */
  function drData() { return (typeof window !== "undefined" && window.SOBER_DATA) || {}; }
  function drSexes() { return drData().sexes || []; }
  function drSexById(id) {
    var xs = drSexes();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function drDrinks() { return drData().drinks || []; }
  function drDrinkById(id) {
    var xs = drDrinks();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function drGoals() { return drData().goals || []; }
  function drGoalById(id) {
    var xs = drGoals();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function drTips() { return drData().tips || []; }
  function drDefaults() { return drData().defaults || { sex: "male", drink: "soju", perWeek: 3, perSession: 5, pricePerSession: 30000, goal: "zero" }; }
  function drLimits() { return drData().limits || {}; }
  function drDrinkInfo(drink) {
    var density = drData().density || 0.789, kpg = drData().kcalPerGram || 7;
    var g = drink ? (drink.ml * drink.abv / 100 * density) : 0;
    return { ml: drink ? drink.ml : 0, abv: drink ? drink.abv : 0, grams: round1(g), kcal: Math.round(g * kpg) };
  }
  function drNormalize(raw) {
    var d = drDefaults();
    var lim = drLimits();
    var s = raw || {};
    var sex = drSexById(s.sex) ? s.sex : d.sex;
    var drink = drDrinkById(s.drink) ? s.drink : d.drink;
    var goal = drGoalById(s.goal) ? s.goal : d.goal;
    var perWeek = gsInt(s.perWeek === undefined || s.perWeek === "" ? d.perWeek : s.perWeek, (lim.perWeek || {}).min != null ? lim.perWeek.min : 0, (lim.perWeek || {}).max || 7);
    if (perWeek == null) perWeek = d.perWeek;
    var perSession = gsInt(s.perSession === undefined || s.perSession === "" ? d.perSession : s.perSession, (lim.perSession || {}).min || 1, (lim.perSession || {}).max || 20);
    if (perSession == null) perSession = d.perSession;
    var price = gsInt(s.pricePerSession === undefined || s.pricePerSession === "" ? d.pricePerSession : s.pricePerSession, (lim.price || {}).min != null ? lim.price.min : 0, (lim.price || {}).max || 2000000);
    if (price == null) price = d.pricePerSession;
    return { sex: sex, drink: drink, perWeek: perWeek, perSession: perSession, pricePerSession: price, goal: goal };
  }
  function drGoalPerWeek(state) {
    var g = drGoalById(state.goal);
    if (!g) return 0;
    if (g.perWeek != null) return Math.min(state.perWeek, g.perWeek);
    return Math.round((state.perWeek / 2) * 10) / 10;
  }
  function drCalc(raw) {
    var st = drNormalize(raw);
    var data = drData();
    var wpm = data.weeksPerMonth || 4.345, wpy = data.weeksPerYear || 52;
    var kpk = data.kcalPerKg || 7700, rice = data.riceKcal || 300;
    var sex = drSexById(st.sex), goal = drGoalById(st.goal), drink = drDrinkById(st.drink);
    var info = drDrinkInfo(drink);
    var goalWeek = drGoalPerWeek(st);
    var reducedWeek = Math.max(0, Math.round((st.perWeek - goalWeek) * 10) / 10);
    var monthNowSessions = st.perWeek * wpm;
    var monthGoalSessions = goalWeek * wpm;
    var monthNowCost = Math.round(st.pricePerSession * monthNowSessions);
    var monthGoalCost = Math.round(st.pricePerSession * monthGoalSessions);
    var monthSave = monthNowCost - monthGoalCost;
    var yearSave = Math.round(st.pricePerSession * reducedWeek * wpy);
    var monthGlassesNow = st.perSession * monthNowSessions;
    var monthGlassesSaved = st.perSession * reducedWeek * wpm;
    var monthAlcoholNow = monthGlassesNow * info.grams;
    var monthAlcoholSaved = monthGlassesSaved * info.grams;
    var monthKcalNow = monthGlassesNow * info.kcal;
    var monthKcalSaved = monthGlassesSaved * info.kcal;
    var kgSaved = monthKcalSaved / kpk;
    var riceBowls = monthKcalSaved / rice;
    var riskyNow = st.perWeek >= 2 && st.perSession >= sex.highDrinks;
    var riskyGoal = goalWeek >= 2 && st.perSession >= sex.highDrinks;
    var scenarios = drGoals().map(function (g) {
      var gw = g.perWeek != null ? Math.min(st.perWeek, g.perWeek) : Math.round((st.perWeek / 2) * 10) / 10;
      var rw = Math.max(0, st.perWeek - gw);
      var glasses = st.perSession * rw * wpm;
      return {
        id: g.id, label: g.label, emoji: g.emoji, goalWeek: gw,
        monthSave: Math.round(st.pricePerSession * rw * wpm), yearSave: Math.round(st.pricePerSession * rw * wpy),
        glasses: Math.round(glasses * 10) / 10, kcal: Math.round(glasses * info.kcal),
        kg: Math.round(glasses * info.kcal / kpk * 10) / 10
      };
    });
    return {
      state: st, sex: sex, sexLabel: sex.label, goal: goal, goalLabel: goal.label, goalNote: goal.note || "",
      drink: drink, drinkLabel: drink.name, drinkEmoji: drink.emoji, drinkUnit: drink.unit, drinkNote: drink.note || "",
      perGlassG: info.grams, perGlassKcal: info.kcal, perGlassMl: info.ml, perGlassAbv: info.abv,
      perWeek: st.perWeek, perSession: st.perSession, pricePerSession: st.pricePerSession,
      goalWeek: goalWeek, reducedWeek: reducedWeek, sessionsSaved: Math.round(reducedWeek * wpm * 10) / 10,
      monthNowSessions: Math.round(monthNowSessions * 10) / 10, monthGoalSessions: Math.round(monthGoalSessions * 10) / 10,
      monthNowCost: monthNowCost, monthGoalCost: monthGoalCost, monthSave: monthSave, yearSave: yearSave,
      monthGlassesNow: Math.round(monthGlassesNow), monthGlassesSaved: Math.round(monthGlassesSaved),
      monthAlcoholNow: Math.round(monthAlcoholNow), monthAlcoholSaved: Math.round(monthAlcoholSaved),
      monthKcalNow: Math.round(monthKcalNow), monthKcalSaved: Math.round(monthKcalSaved),
      kgSaved: Math.round(kgSaved * 100) / 100, riceBowls: Math.round(riceBowls * 10) / 10,
      riskyNow: riskyNow, riskyGoal: riskyGoal, highDrinks: sex.highDrinks, highBeerCans: sex.highBeerCans,
      scenarios: scenarios,
      tips: drTips(), sources: data.sources || []
    };
  }
  function drText(result, url) {
    if (!result) return "";
    var lines = ["🍶 오늘수저 한 달 금주·절주 절약 — " + result.sexLabel + " · " + result.drinkLabel + " 1회 " + result.perSession + result.drinkUnit + " × 주 " + result.perWeek + "회 → " + result.goalLabel];
    if (result.reducedWeek <= 0) {
      lines.push("• 이미 목표만큼 줄였어요 (" + result.goalLabel + " · 주 " + result.goalWeek + "회).");
      lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
      return lines.join("\n");
    }
    lines.push("• 한 달 절약: 술값 " + comma(result.monthSave) + "원 · 1년 " + comma(result.yearSave) + "원 · 술자리 " + result.sessionsSaved + "번 덜 마시기");
    lines.push("• 한 달 덜 마시는 양: " + result.drinkLabel + " " + comma(result.monthGlassesSaved) + result.drinkUnit + " · 알코올 " + comma(result.monthAlcoholSaved) + "g · " + comma(result.monthKcalSaved) + "kcal (쌀밥 " + result.riceBowls + "공기 · 체중 약 " + result.kgSaved + "kg)");
    lines.push("• 지금 패턴: " + (result.riskyNow ? ("고위험 음주 기준(1회 " + result.highDrinks + result.drinkUnit + " 이상 · 주 2회 이상)에 해당해요") : "고위험 음주 기준에는 해당하지 않아요"));
    lines.push("• 1잔 기준: " + result.drinkNote + " → 알코올 " + result.perGlassG + "g · " + result.perGlassKcal + "kcal");
    lines.push("• 금주·절주는 WHO가 권하는 방향이에요. 어렵면 보건소 절주 상담을 받아 보세요.");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 26차 신규 — ① 설 차례상 진설·배치 가이드 (charye)
                   ② 설 연휴 남은 명절 음식 활용 레시피 (hleft) ---------- */

  /* 설 차례상 진설·배치 (charye) */
  function cyData() { return (typeof window !== "undefined" && window.CHARYE_DATA) || {}; }
  function cyStyles() { return cyData().styles || []; }
  function cyStyleById(id) {
    var xs = cyStyles();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function cyItems() { return cyData().items || []; }
  function cyItemById(id) {
    var xs = cyItems();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function cyRules() { return cyData().rules || []; }
  function cyPlan() { return cyData().plan || []; }
  function cyLayout(styleId) { return (cyData().layouts || {})[styleId] || []; }
  function cyDefaults() { return cyData().defaults || { style: "traditional", people: 6 }; }
  function cyLimits() { return cyData().limits || {}; }
  function cyNormalize(raw) {
    var d = cyDefaults(), lim = cyLimits();
    var s = raw || {};
    var style = cyStyleById(s.style) ? s.style : d.style;
    var people = gsInt(s.people === undefined || s.people === "" ? d.people : s.people,
      (lim.people || {}).min != null ? lim.people.min : 1, (lim.people || {}).max || 30);
    if (people == null) people = d.people;
    var check = {};
    var src = (s.check && typeof s.check === "object") ? s.check : {};
    cyItems().forEach(function (it) { if (src[it.id] === true) check[it.id] = true; });
    return { style: style, people: people, check: check };
  }
  function cyCalc(raw) {
    var st = cyNormalize(raw);
    var style = cyStyleById(st.style) || cyStyles()[0] || { id: st.style, label: st.style };
    var rows = cyLayout(st.style).map(function (r) {
      var items = (r.items || []).map(function (id) {
        var it = cyItemById(id) || { id: id, name: id, emoji: "", type: "dish", note: "" };
        return it;
      });
      return { row: r.row, hint: r.hint || "", items: items };
    });
    var all = [], seen = {};
    rows.forEach(function (r) {
      r.items.forEach(function (it) { if (!seen[it.id]) { seen[it.id] = 1; all.push(it); } });
    });
    var dishes = all.filter(function (it) { return it.type === "dish"; });
    var checklist = all.map(function (it) {
      return { id: it.id, name: it.name, emoji: it.emoji, note: it.note || "", type: it.type, checked: !!st.check[it.id] };
    });
    var checkedCount = checklist.filter(function (c) { return c.checked; }).length;
    var notes = cyData().compareNotes || {};
    var compare = cyStyles().map(function (s) {
      var ids = [], sm = {};
      cyLayout(s.id).forEach(function (r) {
        (r.items || []).forEach(function (i) { if (!sm[i]) { sm[i] = 1; ids.push(i); } });
      });
      var dish = ids.filter(function (i) { var it = cyItemById(i); return it && it.type === "dish"; }).length;
      var n = notes[s.id] || {};
      return { id: s.id, label: s.label, emoji: s.emoji || "", rows: cyLayout(s.id).length, dish: dish, items: ids.length,
        meat: n.meat || "", drink: n.drink || "", feature: n.feature || "" };
    });
    return {
      state: st, style: style, styleId: st.style, styleLabel: style.label, styleShort: style.short || style.label,
      styleEmoji: style.emoji || "", styleDesc: style.desc || "", styleNote: style.note || "",
      rows: rows, items: all, checklist: checklist, checkedCount: checkedCount, totalCount: checklist.length,
      dishCount: dishes.length, rowCount: rows.length,
      people: st.people, bowls: st.people, spoons: st.people,
      rules: cyRules(), plan: cyPlan(), compare: compare, caveat: cyData().caveat || "", updated: cyData().updated || ""
    };
  }
  function cyText(result, url) {
    if (!result) return "";
    var lines = ["🕯️ 오늘수저 2027 설 차례상 진설 — " + result.styleLabel + " · 가족 " + result.people + "명"];
    lines.push("• 차례 음식 " + result.dishCount + "가지 · 준비물 " + result.totalCount + "개(체크 " + result.checkedCount + "/" + result.totalCount + ") · 떡국 " + result.bowls + "그릇");
    result.rows.forEach(function (r) {
      lines.push("• " + r.row + ": " + r.items.map(function (it) { return it.name; }).join(" · "));
    });
    lines.push("• 진설 원칙: " + result.rules.map(function (r) { return r.title; }).join(", "));
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* 설 연휴 남은 명절 음식 활용 레시피 (hleft) */
  function hlData() { return (typeof window !== "undefined" && window.HLEFT_DATA) || {}; }
  function hlCategories() { return hlData().categories || []; }
  function hlCategoryById(id) {
    var xs = hlCategories();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function hlItems() { return hlData().items || []; }
  function hlItemById(id) {
    var xs = hlItems();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function hlKinds() { return hlData().kinds || [{ id: "all", label: "전체" }]; }
  function hlKindById(id) {
    var xs = hlKinds();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function hlRecipes() { return hlData().recipes || []; }
  function hlPresets() { return hlData().presets || []; }
  function hlPresetById(id) {
    var xs = hlPresets();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function hlFeaturedIds() { return hlData().featured || []; }
  /* 레시피의 uses(재료 id 또는 "*갈래")를 실제 남은 음식 id 목록으로 펼칩니다. */
  function hlRecipeItems(recipe) {
    var out = [];
    ((recipe && recipe.uses) || []).forEach(function (u) {
      var s = String(u);
      if (s.charAt(0) === "*") {
        var catId = s.slice(1);
        hlItems().forEach(function (it) { if (it.cat === catId && out.indexOf(it.id) === -1) out.push(it.id); });
      } else if (hlItemById(s) && out.indexOf(s) === -1) out.push(s);
    });
    return out;
  }
  function hlApplyPreset(id, kind) {
    var p = hlPresetById(id);
    if (!p) return null;
    return hlNormalize({ selected: p.items || [], pick: null, kind: kind });
  }
  function hlDefaults() { return { selected: [], pick: null, kind: "all" }; }
  function hlNormalize(raw) {
    var s = raw || {};
    var known = {};
    hlItems().forEach(function (it) { known[it.id] = 1; });
    var selected = [];
    var src = (typeof s.selected !== "undefined" && s.selected && typeof s.selected.length === "number") ? s.selected : [];
    for (var i = 0; i < src.length; i++) {
      var id = String(src[i]);
      if (known[id] && selected.indexOf(id) === -1) selected.push(id);
      if (selected.length >= 16) break;
    }
    var pick = null;
    if (s.pick) {
      var rs = hlRecipes();
      for (var j = 0; j < rs.length; j++) if (rs[j].id === s.pick) { pick = rs[j].id; break; }
    }
    var kind = (s.kind && hlKindById(s.kind)) ? s.kind : "all";
    return { selected: selected, pick: pick, kind: kind };
  }
  function hlUseGroups(recipe, selected) {
    var sel = selected || [];
    var selItems = sel.map(function (id) { return hlItemById(id); }).filter(function (x) { return !!x; });
    return (recipe.uses || []).map(function (u) {
      if (String(u).charAt(0) === "*") {
        var catId = String(u).slice(1);
        var cat = hlCategoryById(catId) || { id: catId, label: catId };
        var hits = selItems.filter(function (it) { return it.cat === catId; });
        return { token: catId, isCat: true, catId: catId, label: cat.label, specific: hits.length === 0,
          matched: hits.length > 0, hitIds: hits.map(function (it) { return it.id; }),
          hitNames: hits.map(function (it) { return it.name; }) };
      }
      var it = hlItemById(u) || { id: u, name: u, cat: "" };
      return { token: it.id, isCat: false, catId: it.cat, label: it.name, specific: false,
        matched: sel.indexOf(it.id) > -1, hitIds: [it.id], hitNames: [it.name] };
    });
  }
  function hlCalc(raw) {
    var st = hlNormalize(raw);
    var selItems = st.selected.map(function (id) { return hlItemById(id); }).filter(function (x) { return !!x; });
    var leftovers = [];
    hlRecipes().forEach(function (r) { (r.uses || []).forEach(function (u) { if (String(u).charAt(0) !== "*" && leftovers.indexOf(u) === -1) leftovers.push(u); }); });
    var rows = hlRecipes().map(function (r) {
      var groups = hlUseGroups(r, st.selected);
      var matched = 0, missingList = [];
      groups.forEach(function (g) { if (g.matched) matched += 1; else missingList.push(g); });
      var total = groups.length || 1;
      var kind = hlKindById(r.kind) || { id: r.kind, label: r.kind };
      return {
        id: r.id, name: r.name, emoji: r.emoji || "🍽️", kind: r.kind, kindLabel: kind.label,
        time: r.time, level: r.level || "", servings: r.servings || "", kcal: r.kcal || 0,
        extra: r.extra || [], steps: r.steps || [], tip: r.tip || "",
        groups: groups, matched: matched, missing: missingList.length,
        ready: missingList.length === 0 && matched > 0,
        matchPct: Math.round(matched / total * 100),
        missingNames: missingList.map(function (g) { return g.label; }),
        hasSelected: matched > 0
      };
    });
    var candidates = rows.filter(function (r) { return r.hasSelected; });
    candidates.sort(function (a, b) {
      if (a.missing !== b.missing) return a.missing - b.missing;
      if (b.matched !== a.matched) return b.matched - a.matched;
      if (a.time !== b.time) return a.time - b.time;
      return a.id < b.id ? -1 : 1;
    });
    var ready = candidates.filter(function (r) { return r.ready; });
    var almost = candidates.filter(function (r) { return r.missing === 1; });
    var picked = null;
    if (st.pick) for (var i = 0; i < candidates.length; i++) if (candidates[i].id === st.pick) { picked = candidates[i]; break; }
    var shown = candidates.filter(function (r) { return st.kind === "all" || r.kind === st.kind; });
    var kindCounts = hlKinds().map(function (k) {
      return { id: k.id, label: k.label, count: k.id === "all" ? candidates.length : candidates.filter(function (r) { return r.kind === k.id; }).length };
    });
    var itemUses = {};
    hlItems().forEach(function (it) { itemUses[it.id] = 0; });
    rows.forEach(function (r) {
      r.groups.forEach(function (g) {
        if (g.isCat) { hlItems().forEach(function (it) { if (it.cat === g.catId) itemUses[it.id] += 1; }); }
        else if (itemUses[g.token] != null) itemUses[g.token] += 1;
      });
    });
    var itemCounts = {};
    hlRecipes().forEach(function (r) { (r.uses || []).forEach(function (u) { if (String(u).charAt(0) !== "*") itemCounts[u] = (itemCounts[u] || 0) + 1; }); });
    /* 대표 활용 레시피 6선 — featured 목록 순서대로(없으면 앞의 6개) */
    var featured = [];
    hlFeaturedIds().forEach(function (fid) {
      for (var fi = 0; fi < rows.length; fi++) if (rows[fi].id === fid) { featured.push(rows[fi]); break; }
    });
    if (!featured.length) featured = rows.slice(0, 6);
    /* 빠른 선택 3종 — 지금 고른 남은 음식이 그 프리셋과 같으면 active */
    var selKey = st.selected.slice().sort().join("|");
    var presets = hlPresets().map(function (p) {
      var ids = (p.items || []).filter(function (id) { return !!hlItemById(id); });
      return { id: p.id, label: p.label, items: ids, count: ids.length,
        active: ids.length > 0 && ids.slice().sort().join("|") === selKey };
    });
    return {
      state: st, selected: selItems, selectedCount: selItems.length,
      candidates: candidates, shown: shown, ready: ready, almost: almost, picked: picked,
      readyCount: ready.length, almostCount: almost.length, candidateCount: candidates.length,
      totalRecipes: rows.length, kindCounts: kindCounts, itemUses: itemUses, itemCounts: itemCounts,
      kind: st.kind, kindLabel: (hlKindById(st.kind) || { label: "전체" }).label,
      presets: presets, featured: featured, isEmpty: selItems.length === 0
    };
  }
  function hlText(result, url) {
    if (!result) return "";
    var base = url || "https://today-food-pick.github.io/";
    var lines = ["🍽️ 오늘수저 설 연휴 남은 명절 음식 레시피"];
    if (!result.selected || !result.selected.length) {
      lines.push("• 남은 음식을 고르면 바로 해 먹을 수 있는 요리를 알려 줘요.");
      lines.push("👉 " + base);
      return lines.join("\n");
    }
    lines.push("• 남은 음식 " + result.selectedCount + "종: " + result.selected.map(function (it) { return it.name; }).join(" · "));
    lines.push("• 바로 가능 " + result.readyCount + "가지 · 1개만 더 " + result.almostCount + "가지 (전체 레시피 " + result.totalRecipes + "종)");
    var p = result.picked;
    if (p) {
      lines.push("• 오늘의 추천: " + p.emoji + " " + p.name + " (" + p.time + "분 · " + p.servings + " · " + comma(p.kcal) + "kcal)");
      lines.push("  남은 음식: " + p.groups.filter(function (g) { return g.matched; }).map(function (g) {
        return g.isCat ? (g.label + " 중 " + g.hitNames.join("·")) : g.label;
      }).join(", "));
      if (p.extra.length) lines.push("  더 필요한 것: " + p.extra.join(", "));
      p.steps.forEach(function (st, i) { lines.push("  " + (i + 1) + ") " + st); });
      if (p.tip) lines.push("  팁: " + p.tip);
    } else if (result.ready.length) {
      lines.push("• 바로 되는 요리: " + result.ready.slice(0, 3).map(function (r) { return r.name + "(" + r.time + "분)"; }).join(", "));
      lines.push("  ‘오늘 뭐 만들지 뽑기’를 누르면 바로 되는 요리 중 하나를 골라 줘요.");
    } else if (result.almost.length) {
      lines.push("• 1개만 더 있으면 되는 요리: " + result.almost.slice(0, 3).map(function (r) {
        return r.name + "(" + r.missingNames.join("·") + " 필요)";
      }).join(", "));
    } else {
      lines.push("• 고른 남은 음식으로 되는 레시피가 없어요. 다른 남은 음식을 함께 골라 보세요.");
    }
    lines.push("👉 " + base);
    return lines.join("\n");
  }

  /* ---------- 28차 신규 — 겨울 국물·전골 인원별 추천·준비 계산기 (soup) ----------
     · 인원(1~12명) × 맵기 3단계 × 육수 4종 → 같은 육수 안에서 맵기가 가장 가까운
       국물·전골 메뉴 20종 중 하나를 고르고, 1인분 기준 재료에 인원을 곱해
       인분 총량·국물 양·장보기 목록을 만듭니다.
     · 입력·장본 체크는 menuPicker.soup.v1 에 저장합니다. */
  function soupData() { return (typeof window !== "undefined" && window.SOUP_DATA) || {}; }
  function soupSpices() { return soupData().spices || []; }
  function soupSpiceById(id) {
    var xs = soupSpices();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function soupSpiceByLevel(level) {
    var xs = soupSpices();
    for (var i = 0; i < xs.length; i++) if (xs[i].level === level) return xs[i];
    return null;
  }
  function soupBroths() { return soupData().broths || []; }
  function soupBrothById(id) {
    var xs = soupBroths();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function soupMenus() { return soupData().menus || []; }
  function soupMenuById(id) {
    var xs = soupMenus();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function soupPresets() { return soupData().presets || []; }
  function soupPresetById(id) {
    var xs = soupPresets();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function soupDefaults() { return soupData().defaults || { people: 2, spice: "mild", broth: "meat", pick: null, check: {} }; }
  function soupLimits() { return soupData().limits || {}; }
  function soupKnownIngredients() {
    var known = {};
    soupMenus().forEach(function (m) { (m.ingredients || []).forEach(function (it) { known[it.name] = true; }); });
    soupBroths().forEach(function (b) { if (b.stock) known[b.stock.name] = true; });
    return known;
  }
  function soupNormalize(raw) {
    var d = soupDefaults(), lim = soupLimits();
    var s = raw || {};
    var people = gsInt(s.people === undefined || s.people === "" || s.people === null ? d.people : s.people,
      (lim.people || {}).min != null ? lim.people.min : 1, (lim.people || {}).max || 12);
    if (people == null) people = d.people;
    var spice = soupSpiceById(s.spice) ? s.spice : d.spice;
    var broth = soupBrothById(s.broth) ? s.broth : d.broth;
    var pick = (s.pick && soupMenuById(s.pick)) ? s.pick : null;
    var known = soupKnownIngredients();
    var check = {};
    var src = (s.check && typeof s.check === "object") ? s.check : {};
    Object.keys(src).forEach(function (k) { if (src[k] === true && known[k]) check[k] = true; });
    return { people: people, spice: spice, broth: broth, pick: pick, check: check };
  }
  function soupPresetOf(st) {
    if (!st || st.pick) return "";
    var ps = soupPresets();
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i];
      if (p.people === st.people && p.spice === st.spice && p.broth === st.broth) return p.id;
    }
    return "";
  }
  function soupPresetList(st) {
    var active = soupPresetOf(st);
    return soupPresets().map(function (p) {
      return { id: p.id, label: p.label, people: p.people, spice: p.spice, broth: p.broth, active: p.id === active };
    });
  }
  function soupApplyPreset(id) {
    var p = soupPresetById(id);
    if (!p) return null;
    return soupNormalize({ people: p.people, spice: p.spice, broth: p.broth, pick: null });
  }
  /* 받침에 맞춰 조사 선택: soupJosa("만두전골", "을", "를") → "을" */
  function soupJosa(word, withB, noB) {
    var s = String(word == null ? "" : word);
    if (!s) return withB;
    var c = s.charCodeAt(s.length - 1);
    if (c < 0xAC00 || c > 0xD7A3) return noB;
    return ((c - 0xAC00) % 28) ? withB : noB;
  }
  /* 재료 양 표시: g·ml은 1,000 이상이면 kg·L, 그 밖의 단위(개·큰술·캔)는 넉넉하게 올림 */
  function soupAmountText(n, unit) {
    var v = Number(n) || 0;
    if (unit === "g" || unit === "ml") {
      if (v >= 1000) return (Math.round(v / 100) / 10) + (unit === "g" ? "kg" : "L");
      return Math.round(v) + unit;
    }
    var r = Math.ceil(v - 0.001);
    if (r < 0) r = 0;
    return r + unit;
  }
  /* 1인분 기준 양 표시: 셀 수 있는 단위도 0.5 단위 그대로 보여 줍니다(계산의 기준값) */
  function soupPerText(n, unit) {
    var v = Number(n) || 0;
    if (unit === "g" || unit === "ml") return soupAmountText(v, unit);
    return (Math.round(v * 10) / 10) + unit;
  }
  function soupCalc(raw) {
    var st = soupNormalize(raw);
    var people = st.people;
    var spice = soupSpiceById(st.spice) || soupSpices()[0] || { id: st.spice, label: st.spice, short: st.spice, emoji: "", level: 0, desc: "" };
    var broth = soupBrothById(st.broth) || soupBroths()[0] || { id: st.broth, label: st.broth, short: st.broth, emoji: "", desc: "", note: "", stock: null };
    var pool = soupMenus().filter(function (m) { return (m.broths || []).indexOf(broth.id) > -1; });
    var scored = pool.map(function (m, idx) {
      return { m: m, idx: idx, diff: Math.abs((m.spice || 0) - spice.level) };
    });
    scored.sort(function (a, b) { return (a.diff - b.diff) || (a.idx - b.idx); });
    var pickedMenu = st.pick ? soupMenuById(st.pick) : null;
    var chosen = (pickedMenu && pool.indexOf(pickedMenu) > -1) ? pickedMenu : (scored.length ? scored[0].m : null);
    if (!chosen) {
      return { state: st, people: people, spiceId: spice.id, spiceLabel: spice.label, spiceLevel: spice.level,
        brothId: broth.id, brothLabel: broth.label, menu: null, items: [], alts: [], presets: soupPresetList(st),
        menuCount: 0, totalMenus: soupMenus().length, isEmpty: true };
    }
    var chosenSpice = soupSpiceByLevel(chosen.spice || 0) || { id: "", label: "", short: "", emoji: "", level: chosen.spice || 0 };
    var isPicked = !!(pickedMenu && chosen.id === pickedMenu.id);
    var menu = { id: chosen.id, name: chosen.name, emoji: chosen.emoji || "🍲", kind: chosen.kind || "탕·국",
      spice: chosen.spice || 0, spiceId: chosenSpice.id, spiceLabel: chosenSpice.label, spiceShort: chosenSpice.short || chosenSpice.label,
      spiceEmoji: chosenSpice.emoji || "", time: chosen.time || 0, kcal: chosen.kcal || 0, soup: chosen.soup || 0,
      steps: chosen.steps || [], tip: chosen.tip || "", brothLabels: (chosen.broths || []).map(function (bid) { var b = soupBrothById(bid); return b ? b.label : bid; }) };
    var order = [], map = {};
    function addItem(name, per, unit, isStock) {
      var key = name + "|" + unit;
      if (!map[key]) { map[key] = { name: name, unit: unit, per: 0, isStock: !!isStock }; order.push(key); }
      map[key].per += per;
      if (isStock) map[key].isStock = true;
    }
    if (broth.stock) addItem(broth.stock.name, broth.stock.per, broth.stock.unit, true);
    (chosen.ingredients || []).forEach(function (it) { addItem(it.name, it.per, it.unit, false); });
    var items = order.map(function (key) {
      var r = map[key];
      var total = r.per * people;
      return { name: r.name, unit: r.unit, per: r.per, total: total, perText: soupPerText(r.per, r.unit),
        totalText: soupAmountText(total, r.unit), isStock: r.isStock, checked: !!st.check[r.name] };
    });
    var checkedCount = items.filter(function (it) { return it.checked; }).length;
    var chosenDiff = (chosen.spice || 0) - spice.level;
    var spiceNote = "";
    if (chosenDiff < 0) {
      spiceNote = "선택한 ‘" + spice.label + "’과 딱 맞는 메뉴가 없어 ‘" + menu.spiceLabel + " · " + menu.name + "’" + soupJosa(menu.name, "을", "를") + " 대신 골랐어요. 고춧가루·청양고추를 조금 더하면 얼큰하게 드실 수 있어요.";
    } else if (chosenDiff > 0) {
      spiceNote = "선택한 ‘" + spice.label + "’과 딱 맞는 메뉴가 없어 ‘" + menu.spiceLabel + " · " + menu.name + "’" + soupJosa(menu.name, "을", "를") + " 대신 골랐어요. 덜 맵게 하려면 고춧가루를 절반만 넣고 끓여요.";
    }
    var alts = scored.filter(function (s) { return s.m.id !== chosen.id; }).slice(0, 5).map(function (s) {
      var sp = soupSpiceByLevel(s.m.spice || 0) || { label: "" };
      var rel = s.diff === 0 ? "같은 맵기" : (s.m.spice > spice.level ? (s.diff === 1 ? "한 단계 매움" : "두 단계 매움") : (s.diff === 1 ? "한 단계 순함" : "두 단계 순함"));
      return { id: s.m.id, name: s.m.name, emoji: s.m.emoji || "🍲", kind: s.m.kind || "탕·국", time: s.m.time || 0,
        kcal: s.m.kcal || 0, spiceLabel: sp.label, spice: s.m.spice || 0, diff: s.diff, rel: rel };
    });
    var topDiff = scored.length ? scored[0].diff : 0;
    var reason = isPicked
      ? "같은 육수의 다른 후보 중에서 직접 골랐어요"
      : (topDiff === 0
        ? "‘" + broth.label + "’ + ‘" + spice.label + "’에 맞는 메뉴 " + pool.length + "종 중 1순위예요"
        : "‘" + broth.label + "’ 메뉴 " + pool.length + "종 중 맵기가 가장 가까운 메뉴예요");
    return {
      state: st, people: people,
      spiceId: spice.id, spiceLabel: spice.label, spiceShort: spice.short || spice.label, spiceEmoji: spice.emoji || "", spiceLevel: spice.level, spiceDesc: spice.desc || "",
      brothId: broth.id, brothLabel: broth.label, brothShort: broth.short || broth.label, brothEmoji: broth.emoji || "", brothDesc: broth.desc || "", brothNote: broth.note || "",
      menu: menu, menuId: menu.id, picked: isPicked, auto: !isPicked, reason: reason,
      alts: alts, items: items, checkedCount: checkedCount, totalCount: items.length,
      soupMl: menu.soup * people, soupText: soupAmountText(menu.soup * people, "ml"),
      kcalPer: menu.kcal, totalKcal: menu.kcal * people, time: menu.time,
      spiceDiff: chosenDiff, spiceNote: spiceNote,
      menuCount: pool.length, totalMenus: soupMenus().length,
      presets: soupPresetList(st), presetId: soupPresetOf(st), isEmpty: false
    };
  }
  function soupText(result, url) {
    if (!result || !result.menu) return "";
    var m = result.menu;
    var lines = ["🍲 오늘수저 겨울 국물·전골 — " + m.name + " · " + result.people + "인분"];
    lines.push("• 조건: " + result.people + "인분 · " + result.spiceLabel + " · " + result.brothLabel);
    lines.push("• " + m.kind + " · 조리 약 " + m.time + "분 · 국물 약 " + result.soupText + " · 1인당 약 " + comma(m.kcal) + "kcal(총 약 " + comma(result.totalKcal) + "kcal)");
    lines.push("• 1인분 기준 → " + result.people + "인분 장보기 (" + result.items.length + "가지)");
    result.items.forEach(function (it, i) {
      lines.push("  " + (i + 1) + ". " + it.name + " " + it.perText + " → " + it.totalText + (it.isStock ? " (육수)" : "") + (it.checked ? " ✓" : ""));
    });
    if (m.steps && m.steps.length) {
      lines.push("• 조리법");
      m.steps.forEach(function (s, i) { lines.push("  " + (i + 1) + ") " + s); });
    }
    if (m.tip) lines.push("• 팁: " + m.tip);
    if (result.spiceNote) lines.push("• " + result.spiceNote);
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 29차 신규 — 라면 꿀조합·토핑·칼로리·나트륨 계산기 (ramen) ----------
     · 라면 종류 8종 × 스프 양 3단계(전부·2/3·절반) × 국물 섭취 3단계(다 마심·절반·거의 안 마심)
       × 토핑 14종으로 한 그릇의 칼로리·나트륨을 나눠 계산합니다.
     · 라면 나트륨에는 스프 양·국물 섭취량 배율을 곱하고, 토핑 나트륨은 그대로 더합니다.
       국물이 없는 짜장·비빔면(soup:false)은 국물 배율을 쓰지 않습니다.
     · 입력은 menuPicker.ramen.v1 에 저장합니다. */
  function ramenData() { return (typeof window !== "undefined" && window.RAMEN_DATA) || {}; }
  function ramenBases() { return ramenData().bases || []; }
  function ramenBaseById(id) {
    var xs = ramenBases();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function ramenPowders() { return ramenData().powders || []; }
  function ramenPowderById(id) {
    var xs = ramenPowders();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function ramenIntakes() { return ramenData().intakes || []; }
  function ramenIntakeById(id) {
    var xs = ramenIntakes();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function ramenToppings() { return ramenData().toppings || []; }
  function ramenToppingById(id) {
    var xs = ramenToppings();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function ramenPresets() { return ramenData().presets || []; }
  function ramenPresetById(id) {
    var xs = ramenPresets();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function ramenDefaults() { return ramenData().defaults || { base: "bag-mild", powder: "full", intake: "full", tops: {} }; }
  function ramenDailySodium() { var v = Number(ramenData().dailySodium); return v > 0 ? v : 2000; }
  function ramenKnownToppings() {
    var known = {};
    ramenToppings().forEach(function (t) { known[t.id] = true; });
    return known;
  }
  function ramenNormalize(raw) {
    var d = ramenDefaults();
    var s = raw || {};
    var base = ramenBaseById(s.base) ? s.base : d.base;
    var powder = ramenPowderById(s.powder) ? s.powder : d.powder;
    var intake = ramenIntakeById(s.intake) ? s.intake : d.intake;
    var known = ramenKnownToppings();
    var tops = {};
    var src = (s.tops && typeof s.tops === "object") ? s.tops : {};
    Object.keys(src).forEach(function (k) { if (src[k] === true && known[k]) tops[k] = true; });
    return { base: base, powder: powder, intake: intake, tops: tops };
  }
  function ramenTopIds(st) {
    if (!st) return [];
    return ramenToppings().filter(function (t) { return st.tops && st.tops[t.id]; }).map(function (t) { return t.id; });
  }
  function ramenPresetKey(base, powder, intake, tops) {
    return [base, powder, intake, (tops || []).slice().sort().join("+")].join("|");
  }
  function ramenPresetOf(st) {
    if (!st) return "";
    var key = ramenPresetKey(st.base, st.powder, st.intake, ramenTopIds(st));
    var ps = ramenPresets();
    for (var i = 0; i < ps.length; i++) {
      if (ramenPresetKey(ps[i].base, ps[i].powder, ps[i].intake, ps[i].tops || []) === key) return ps[i].id;
    }
    return "";
  }
  function ramenPresetList(st) {
    var active = ramenPresetOf(st);
    return ramenPresets().map(function (p) {
      return { id: p.id, label: p.label, short: p.short || p.label, active: p.id === active };
    });
  }
  function ramenTopsObj(ids) {
    var o = {};
    (ids || []).forEach(function (id) { if (ramenToppingById(id)) o[id] = true; });
    return o;
  }
  function ramenApplyPreset(id) {
    var p = ramenPresetById(id);
    if (!p) return null;
    return ramenNormalize({ base: p.base, powder: p.powder, intake: p.intake, tops: ramenTopsObj(p.tops) });
  }
  function ramenSodiumLevel(pct) {
    if (pct <= 60) return { id: "low", label: "여유", emoji: "🟢", desc: "하루 기준치의 60% 이하" };
    if (pct <= 100) return { id: "mid", label: "주의", emoji: "🟡", desc: "하루 기준치의 60~100%" };
    return { id: "high", label: "높음", emoji: "🔴", desc: "하루 기준치 100% 초과" };
  }
  function ramenCalc(raw) {
    var st = ramenNormalize(raw);
    var base = ramenBaseById(st.base) || ramenBases()[0];
    var powder = ramenPowderById(st.powder) || ramenPowders()[0];
    var intake = ramenIntakeById(st.intake) || ramenIntakes()[0];
    if (!base) return { state: st, isEmpty: true, items: [], topList: [], tips: [], generalTips: [], presets: [], presetId: "" };
    var topList = ramenToppings().filter(function (t) { return st.tops[t.id]; });
    var baseKcal = base.kcal;
    var topKcal = 0, topSodium = 0;
    topList.forEach(function (t) { topKcal += t.kcal; topSodium += t.sodium; });
    var intakeApplied = base.soup ? intake.factor : 1;
    var baseSodiumFull = base.sodium;
    var baseSodiumRaw = Math.round(base.sodium * powder.factor);
    var baseSodium = Math.round(base.sodium * powder.factor * intakeApplied);
    var totalKcal = baseKcal + topKcal;
    var totalSodium = baseSodium + topSodium;
    var limit = ramenDailySodium();
    var pct = Math.round(totalSodium / limit * 100);
    var level = ramenSodiumLevel(pct);
    var items = [{
      id: base.id, kind: "base", name: base.name, emoji: base.emoji, amount: base.amount,
      kcal: baseKcal, sodium: baseSodium, sodiumFull: baseSodiumFull
    }].concat(topList.map(function (t) {
      return { id: t.id, kind: "topping", name: t.name, emoji: t.emoji, amount: t.amount, kcal: t.kcal, sodium: t.sodium };
    }));
    var tips = [];
    if (base.tip) tips.push(base.tip);
    topList.slice(0, 4).forEach(function (t) { if (t.tip) tips.push(t.tip); });
    var intakeNote = "";
    if (!base.soup) intakeNote = base.name + "은 국물이 없어 소스·양념을 다 먹는 기준(100%)으로 계산했어요.";
    else if (intake.id === "half") intakeNote = "국물을 절반 남기는 기준이에요 — 라면 나트륨의 65%만 먹는 것으로 잡았어요.";
    else if (intake.id === "less") intakeNote = "국물을 거의 안 마시는 기준이에요 — 라면 나트륨의 35%만 먹는 것으로 잡았어요.";
    var sodiumSaved = baseSodiumFull - baseSodium;
    var comboLabel = base.name + (topList.length ? " + " + topList.map(function (t) { return t.name; }).join("·") : " 그대로");
    return {
      state: st, isEmpty: false,
      baseId: base.id, baseName: base.name, baseEmoji: base.emoji, baseAmount: base.amount, baseDesc: base.desc || "", baseKcal: baseKcal,
      baseSodiumFull: baseSodiumFull, baseSoup: !!base.soup,
      powderId: powder.id, powderLabel: powder.label, powderShort: powder.short || powder.label, powderPercent: powder.percent, powderFactor: powder.factor,
      intakeId: intake.id, intakeLabel: intake.label, intakeShort: intake.short || intake.label, intakeEmoji: intake.emoji || "", intakeFactor: intake.factor, intakeApplied: intakeApplied, intakeNote: intakeNote,
      topList: topList.map(function (t) { return { id: t.id, name: t.name, emoji: t.emoji, amount: t.amount, kcal: t.kcal, sodium: t.sodium }; }),
      topCount: topList.length,
      items: items,
      topKcal: topKcal, totalKcal: totalKcal,
      baseSodiumRaw: baseSodiumRaw, baseSodium: baseSodium, topSodium: topSodium, totalSodium: totalSodium,
      dailyLimit: limit, dailyPct: pct,
      sodiumLevel: level.id, sodiumLevelLabel: level.label, sodiumLevelEmoji: level.emoji, sodiumLevelDesc: level.desc,
      sodiumSaved: sodiumSaved,
      tips: tips, generalTips: ramenData().tips || [],
      presets: ramenPresetList(st), presetId: ramenPresetOf(st),
      comboLabel: comboLabel
    };
  }
  function ramenText(result, url) {
    if (!result || result.isEmpty) return "";
    var lines = ["🍜 오늘수저 라면 꿀조합 — " + result.comboLabel];
    lines.push("• 총 약 " + comma(result.totalKcal) + "kcal · 나트륨 약 " + comma(result.totalSodium) + "mg (하루 2,000mg의 " + result.dailyPct + "%)");
    lines.push("• " + result.baseName + " " + result.baseAmount + " · " + result.powderLabel + " · " + (result.baseSoup ? result.intakeLabel : "국물 없음(소스 다 먹음)"));
    lines.push("• 칼로리: " + result.baseName + " " + comma(result.baseKcal) + "kcal" + result.topList.map(function (t) { return " + " + t.name + " " + comma(t.kcal); }).join("") + " = " + comma(result.totalKcal) + "kcal");
    lines.push("• 나트륨: 라면 " + comma(result.baseSodium) + "mg" + result.topList.map(function (t) { return " + " + t.name + " " + comma(t.sodium); }).join("") + " = " + comma(result.totalSodium) + "mg");
    if (result.sodiumSaved > 0) lines.push("• 스프·국물 조절로 나트륨 " + comma(result.sodiumSaved) + "mg 줄였어요");
    if (result.intakeNote) lines.push("• " + result.intakeNote);
    if (result.tips && result.tips.length) lines.push("• 팁: " + result.tips[0]);
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 30차 신규 — 한식 양념 비율·만능장 인원별 계량 계산기 (seasoning) ----------
     · SEASONING_DATA의 요리 18종 × 인원 1~10명 × 간 맞춤 3단계(덜 짜게·기본·칼칼하게)
       × 단위(큰술 15ml / ml·g)로 양념 비율과 계량을 계산합니다.
     · amount 는 basePeople 인분 기준이고, spoon 은 큰술(15ml)이라 단위를 ml 로 바꿔 보여 줍니다.
     · 입력·체크는 menuPicker.seasoning.v1 에 저장합니다. */
  function seasoningData() { return (typeof window !== "undefined" && window.SEASONING_DATA) || {}; }
  function seasoningTastes() { return seasoningData().tastes || []; }
  function seasoningTasteById(id) {
    var xs = seasoningTastes();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function seasoningDishes() { return seasoningData().dishes || []; }
  function seasoningDishById(id) {
    var xs = seasoningDishes();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function seasoningPresets() { return seasoningData().presets || []; }
  function seasoningPresetById(id) {
    var xs = seasoningPresets();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function seasoningFamilies() { return seasoningData().families || []; }
  function seasoningFamilyById(id) {
    var xs = seasoningFamilies();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function seasoningDefaults() { return seasoningData().defaults || { dish: "jeyuk", people: 2, unit: "spoon", taste: "basic", check: {} }; }
  function seasoningSpoonMl() { var v = Number(seasoningData().spoonMl); return v > 0 ? v : 15; }
  function seasoningUnits() {
    return [
      { id: "spoon", label: "큰술(15ml)", short: "큰술" },
      { id: "metric", label: "ml·g", short: "ml·g" }
    ];
  }
  function seasoningUnitLabel(id) { return id === "metric" ? "ml·g" : "큰술(15ml)"; }
  function seasoningNormalize(raw) {
    var d = seasoningDefaults();
    var s = raw || {};
    var dish = seasoningDishById(s.dish) ? s.dish : d.dish;
    var taste = seasoningTasteById(s.taste) ? s.taste : d.taste;
    var unit = (s.unit === "metric" || s.unit === "spoon") ? s.unit : (d.unit || "spoon");
    var pn = Number(String(s.people == null ? d.people : s.people).replace(/[^0-9.-]/g, ""));
    var people = Math.round(isFinite(pn) ? pn : d.people);
    if (people < 1) people = 1;
    if (people > 10) people = 10;
    var check = {};
    var src = (s.check && typeof s.check === "object") ? s.check : {};
    Object.keys(src).forEach(function (k) {
      if (src[k] !== true) return;
      var parts = String(k).split("/");
      var dd = seasoningDishById(parts[0]);
      if (!dd) return;
      var has = false;
      (dd.ingredients || []).forEach(function (ig) { if (ig.id === parts[1]) has = true; });
      if (has) check[k] = true;
    });
    return { dish: dish, people: people, unit: unit, taste: taste, check: check };
  }
  function seasoningTasteMult(tasteId, key) {
    if (!key) return 1;
    var t = seasoningTasteById(tasteId);
    if (!t || !t.mult) return 1;
    var m = t.mult[key];
    return (typeof m === "number" && m > 0) ? m : 1;
  }
  function seasoningNum(v) {
    var r = Math.round(v * 10) / 10;
    if (Math.abs(r - Math.round(r)) < 0.0001) return String(Math.round(r));
    return r.toFixed(1);
  }
  function seasoningFormat(amount, unit, unitMode) {
    if (unit === "spoon") {
      if (unitMode === "metric") return seasoningNum(amount * seasoningSpoonMl()) + "ml";
      return seasoningNum(amount) + "큰술";
    }
    if (unit === "ml") return seasoningNum(amount) + "ml";
    if (unit === "piece") return seasoningNum(amount) + "개";
    return seasoningNum(amount) + "g";
  }
  function seasoningKeyOf(obj) {
    if (!obj) return "";
    return [obj.dish, obj.people, obj.taste].join("|");
  }
  function seasoningPresetOf(st) {
    if (!st) return "";
    var key = seasoningKeyOf(st);
    var ps = seasoningPresets();
    for (var i = 0; i < ps.length; i++) {
      if ([ps[i].dish, ps[i].people, ps[i].taste].join("|") === key) return ps[i].id;
    }
    return "";
  }
  function seasoningApplyPreset(id) {
    var p = seasoningPresetById(id);
    if (!p) return null;
    return seasoningNormalize({ dish: p.dish, people: p.people, taste: p.taste, unit: "spoon", check: {} });
  }
  function seasoningCalc(raw) {
    var st = seasoningNormalize(raw);
    var dish = seasoningDishById(st.dish) || seasoningDishes()[0];
    if (!dish) {
      return { state: st, isEmpty: true, items: [], sauceItems: [], mainItems: [], ratioItems: [], steps: [], tips: [], presets: [], presetId: "" };
    }
    var taste = seasoningTasteById(st.taste) || seasoningTastes()[0] || { id: "basic", label: "기본", emoji: "👌", desc: "", tip: "", mult: {} };
    var basePeople = dish.basePeople || 2;
    var scale = st.people / basePeople;
    var fam = seasoningFamilyById(dish.family);
    var items = [];
    (dish.ingredients || []).forEach(function (ig) {
      var mult = ig.key ? seasoningTasteMult(taste.id, ig.key) : 1;
      var rawAmt = ig.amount * scale * mult;
      var rounded = (ig.unit === "spoon" || ig.unit === "piece") ? Math.round(rawAmt * 10) / 10 : Math.round(rawAmt);
      if (rounded <= 0) rounded = (ig.unit === "g" || ig.unit === "ml") ? 1 : 0.1;
      var ckey = dish.id + "/" + ig.id;
      items.push({
        id: ig.id, ckey: ckey, name: ig.name, group: ig.group || "main", unitType: ig.unit, key: ig.key || "",
        baseAmount: ig.amount, amount: rounded, mult: mult, adjusted: Math.abs(mult - 1) > 0.001,
        text: seasoningFormat(rounded, ig.unit, st.unit),
        altText: ig.unit === "spoon" ? seasoningFormat(rounded, ig.unit, st.unit === "spoon" ? "metric" : "spoon") : "",
        metricText: seasoningFormat(rounded, ig.unit, "metric"),
        checked: !!st.check[ckey]
      });
    });
    var sauceItems = items.filter(function (it) { return it.group === "sauce"; });
    var mainItems = items.filter(function (it) { return it.group !== "sauce"; });
    var ratioItems = [];
    (dish.ratio || []).forEach(function (key) {
      for (var i = 0; i < sauceItems.length; i++) {
        if (sauceItems[i].key === key || sauceItems[i].id === key) { ratioItems.push(sauceItems[i]); break; }
      }
    });
    var ratioBaseText = ratioItems.map(function (it) { return it.name + " " + seasoningNum(it.baseAmount); }).join(" : ");
    var ratioNowText = ratioItems.map(function (it) { return it.name + " " + seasoningNum(it.amount); }).join(" : ");
    var checkedCount = items.filter(function (it) { return it.checked; }).length;
    var presetId = seasoningPresetOf(st);
    var presets = seasoningPresets().map(function (p) {
      return { id: p.id, label: p.label, short: p.short || p.label, active: p.id === presetId };
    });
    var presetLabel = "";
    for (var pi = 0; pi < presets.length; pi++) if (presets[pi].active) presetLabel = presets[pi].short;
    var tasteActive = taste.id !== "basic";
    var scaleNote = Math.abs(scale - 1) < 0.0001 ? basePeople + "인분 기준 그대로" : basePeople + "인분 기준 × " + seasoningNum(scale) + "배";
    return {
      state: st, isEmpty: false,
      dishId: dish.id, dishName: dish.name, dishEmoji: dish.emoji, dishDesc: dish.desc || "", dishKind: dish.kind || "",
      dishTime: dish.time || 0, dishLevel: dish.level || "", dishFamily: dish.family || "",
      familyLabel: fam ? fam.label : "",
      basePeople: basePeople, people: st.people, scale: scale, scaleNote: scaleNote,
      unit: st.unit, unitLabel: seasoningUnitLabel(st.unit), spoonMl: seasoningSpoonMl(),
      tasteId: taste.id, tasteLabel: taste.label, tasteShort: taste.short || taste.label, tasteEmoji: taste.emoji || "",
      tasteDesc: taste.desc || "", tasteTip: taste.tip || "", tasteActive: tasteActive,
      sauceItems: sauceItems, mainItems: mainItems, items: items,
      sauceCount: sauceItems.length, mainCount: mainItems.length, totalCount: items.length, checkedCount: checkedCount,
      ratioItems: ratioItems.map(function (it) {
        return { key: it.key, name: it.name, baseAmount: it.baseAmount, amount: it.amount,
          spoonText: seasoningFormat(it.amount, "spoon", "spoon"), mlText: seasoningFormat(it.amount, "spoon", "metric") };
      }),
      ratioBaseText: ratioBaseText, ratioNowText: ratioNowText,
      steps: dish.steps || [], tip: dish.tip || "", generalTips: seasoningData().tips || [],
      presets: presets, presetId: presetId, presetLabel: presetLabel,
      comboLabel: dish.name + " " + st.people + "인분 · " + taste.label
    };
  }
  function seasoningText(result, url) {
    if (!result || result.isEmpty) return "";
    var lines = ["🍲 오늘수저 한식 양념 비율 — " + result.comboLabel];
    if (result.ratioNowText) lines.push("• 양념 비율(" + result.people + "인분 · " + result.tasteLabel + "): " + result.ratioNowText);
    if (result.ratioBaseText) lines.push("• 기본 비율(" + result.basePeople + "인분 기준): " + result.ratioBaseText);
    lines.push("• 양념: " + result.sauceItems.map(function (it) { return it.name + " " + it.text; }).join(" · "));
    if (result.mainItems.length) lines.push("• 재료: " + result.mainItems.map(function (it) { return it.name + " " + it.text; }).join(" · "));
    if (result.steps && result.steps.length) lines.push("• 순서: " + result.steps.join(" "));
    lines.push("• 단위: " + result.unitLabel + (result.unit === "metric" ? " (큰술 = 15ml)" : ""));
    if (result.tip) lines.push("• 팁: " + result.tip);
    lines.push("👉 " + (url || "https://today-food-pick.github.io/"));
    return lines.join("\n");
  }

  /* ---------- 31차 신규 — 에어프라이어 온도·시간 변환기 (airfryer) ----------
     · AIRFRYER_DATA의 생·냉동 음식 24종 × 인원 1~4명 × 두께 3단계(얇게·보통·두껍게)로
       에어프라이어 권장 온도·시간을 계산합니다.
     · 기준 조리(오븐·컨벡션 오븐·전자레인지·프라이팬)를 airfryerConvert 공식으로 환산하고
       인분 배율(1·1.15·1.3·1.45)과 두께 배율(0.85·1·1.2)을 이어 곱합니다.
     · 기기·온도·시간을 직접 넣는 변환은 airfryerCustomCalc 로 따로 계산합니다.
     · 입력은 menuPicker.airfryer.v1 에 저장합니다. */
  function airfryerData() { return (typeof window !== "undefined" && window.AIRFRYER_DATA) || {}; }
  function airfryerFoods() { return airfryerData().foods || []; }
  function airfryerFoodById(id) {
    var xs = airfryerFoods();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function airfryerGroups() { return airfryerData().groups || []; }
  function airfryerGroupById(id) {
    var xs = airfryerGroups();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function airfryerThicknesses() { return airfryerData().thicknesses || []; }
  function airfryerThicknessById(id) {
    var xs = airfryerThicknesses();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function airfryerDevices() { return airfryerData().devices || []; }
  function airfryerDeviceById(id) {
    var xs = airfryerDevices();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function airfryerPresets() { return airfryerData().presets || []; }
  function airfryerPresetById(id) {
    var xs = airfryerPresets();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function airfryerDefaults() {
    return airfryerData().defaults || { food: "frozen-fries", group: "all", servings: 1, thickness: "normal", device: "oven", temp: 200, time: 20 };
  }
  function airfryerServingFactor(servings) {
    var sv = airfryerData().servings || {};
    var f = sv.factors || [1, 1.15, 1.3, 1.45];
    var n = Math.round(Number(servings) || 1);
    if (n < 1) n = 1;
    if (n > f.length) n = f.length;
    return f[n - 1];
  }
  function airfryerClampNum(v, min, max, fallback) {
    var n = Math.round(Number(String(v == null ? "" : v).replace(/[^0-9.-]/g, "")));
    if (!isFinite(n)) n = fallback;
    if (n < min) n = min;
    if (n > max) n = max;
    return n;
  }
  function airfryerRound5(v) { return Math.round(v / 5) * 5; }
  function airfryerNum(v) {
    var r = Math.round(v * 100) / 100;
    if (Math.abs(r - Math.round(r)) < 0.0001) return String(Math.round(r));
    return String(r);
  }

  /* 기준 조리 기기·온도·시간 → 에어프라이어 권장 온도·시간.
     · oven: 온도 −20°C, 시간 ×0.8 · convection: 온도 −10°C, 시간 ×0.85
     · microwave: 180°C 고정, 시간 ×2.5 · pan: 190°C 고정, 시간 그대로
     · 온도는 5°C 단위로 반올리고 120~220°C 범위로 맞춥니다. */
  function airfryerConvert(deviceId, temp, time) {
    var d = airfryerDeviceById(deviceId) || airfryerDeviceById("oven") || { id: "oven", label: "일반 오븐", emoji: "🔥", hasTemp: true, tempDelta: -20, timeFactor: 0.8, rule: "온도 −20°C · 시간 −20%" };
    var data = airfryerData();
    var tMin = (typeof data.tempMin === "number") ? data.tempMin : 120;
    var tMax = (typeof data.tempMax === "number") ? data.tempMax : 220;
    var srcTime = Math.max(1, Math.round(Number(time) || 1));
    var srcTemp = 0;
    var afTemp, afMin;
    if (d.hasTemp) {
      srcTemp = airfryerClampNum(temp, 80, 280, 200);
      afTemp = airfryerRound5(srcTemp + (d.tempDelta || -20));
      if (afTemp < tMin) afTemp = tMin;
      if (afTemp > tMax) afTemp = tMax;
      afMin = Math.max(1, Math.round(srcTime * (d.timeFactor || 0.8)));
    } else {
      afTemp = d.tempSet || 180;
      afMin = Math.max(d.id === "microwave" ? 3 : 1, Math.round(srcTime * (d.timeFactor || 1)));
    }
    return {
      deviceId: d.id, deviceLabel: d.label, deviceEmoji: d.emoji || "", hasTemp: !!d.hasTemp,
      srcTemp: srcTemp, srcTime: srcTime, afTemp: afTemp, afMin: afMin,
      ruleShort: d.rule || "", deviceDesc: d.desc || "",
      preheatMin: (typeof data.preheatMin === "number") ? data.preheatMin : 3,
      turnMin: Math.max(1, Math.round(afMin * ((typeof data.turnRatio === "number") ? data.turnRatio : 0.5))),
      checkMin: Math.max(1, Math.round(afMin * ((typeof data.checkRatio === "number") ? data.checkRatio : 0.7)))
    };
  }
  function airfryerSourceLabel(deviceId, temp, time) {
    var d = airfryerDeviceById(deviceId) || airfryerDeviceById("oven");
    var t = Math.max(1, Math.round(Number(time) || 1));
    if (!d) return "";
    if (d.hasTemp) return d.label + " " + airfryerClampNum(temp, 80, 280, 200) + "°C " + t + "분";
    if (d.id === "pan") return "프라이팬 중불 " + t + "분";
    return d.label + " " + t + "분";
  }
  function airfryerNormalize(raw) {
    var d = airfryerDefaults();
    var s = raw || {};
    var food = airfryerFoodById(s.food) ? airfryerFoodById(s.food) : airfryerFoodById(d.food);
    if (!food) food = airfryerFoods()[0];
    var foodId = food ? food.id : d.food;
    var gid = s.group == null ? d.group : s.group;
    var group = airfryerGroupById(gid) ? gid : "all";
    var sv = airfryerData().servings || {};
    var servings = airfryerClampNum(s.servings == null ? d.servings : s.servings, sv.min || 1, sv.max || 4, d.servings || 1);
    var thickness = airfryerThicknessById(s.thickness) ? s.thickness : (d.thickness || "normal");
    if (food && food.thick === false) thickness = "normal";
    var device = airfryerDeviceById(s.device) ? s.device : (d.device || "oven");
    var temp = airfryerClampNum(s.temp == null ? d.temp : s.temp, 80, 280, d.temp || 200);
    var time = airfryerClampNum(s.time == null ? d.time : s.time, 1, 180, d.time || 20);
    return { food: foodId, group: group, servings: servings, thickness: thickness, device: device, temp: temp, time: time };
  }
  function airfryerKeyOf(st) {
    if (!st) return "";
    return [st.food, st.servings, st.thickness].join("|");
  }
  function airfryerPresetOf(st) {
    if (!st) return "";
    var key = airfryerKeyOf(st);
    var ps = airfryerPresets();
    for (var i = 0; i < ps.length; i++) {
      if ([ps[i].food, ps[i].servings, ps[i].thickness].join("|") === key) return ps[i].id;
    }
    return "";
  }
  function airfryerApplyPreset(id) {
    var p = airfryerPresetById(id);
    if (!p) return null;
    var f = airfryerFoodById(p.food);
    return airfryerNormalize({ food: p.food, group: f ? f.group : "all", servings: p.servings, thickness: p.thickness, device: "oven", temp: 200, time: 20 });
  }

  function airfryerCalc(raw) {
    var st = airfryerNormalize(raw);
    var food = airfryerFoodById(st.food);
    if (!food) return { state: st, isEmpty: true, items: [], presets: [], presetId: "" };
    var grp = airfryerGroupById(food.group) || { id: food.group, label: "", emoji: "" };
    var base = food.base || { device: "oven", temp: 200, time: 15 };
    var baseConv = airfryerConvert(base.device, base.temp, base.time);
    var servingFactor = airfryerServingFactor(st.servings);
    var thickSupported = food.thick !== false;
    var th = thickSupported ? (airfryerThicknessById(st.thickness) || airfryerThicknessById("normal")) : airfryerThicknessById("normal");
    var thickFactor = th ? th.factor : 1;
    var baseMin = baseConv.afMin;
    var stepServing = Math.max(1, Math.round(baseMin * servingFactor));
    var finalMin = Math.max(1, Math.round(stepServing * thickFactor));
    var adjustSteps = [{ label: "기본 1인분 · 보통", min: baseMin }];
    var adjustShort = [];
    if (st.servings !== 1) {
      adjustSteps.push({ label: st.servings + "인분 ×" + airfryerNum(servingFactor) + " (+" + Math.round((servingFactor - 1) * 100) + "%)", min: stepServing });
      adjustShort.push(st.servings + "인분 +" + Math.round((servingFactor - 1) * 100) + "%");
    }
    if (thickSupported && thickFactor !== 1) {
      var tp = Math.round(Math.abs(thickFactor - 1) * 100);
      adjustSteps.push({ label: th.label + " 두께 ×" + airfryerNum(thickFactor) + " (" + (thickFactor > 1 ? "+" : "−") + tp + "%)", min: finalMin });
      adjustShort.push(th.label + " " + (thickFactor > 1 ? "+" : "−") + tp + "%");
    }
    var adjustNote = adjustShort.length ? adjustShort.join(" · ") : "1인분 · 보통 두께 그대로";
    var turn = food.turn || "뒤집기";
    var turnMin = (turn === "없음") ? 0 : Math.max(1, Math.round(finalMin * 0.5));
    var checkMin = Math.max(1, Math.round(finalMin * 0.7));
    var presetId = airfryerPresetOf(st);
    var presetLabel = "";
    var presets = airfryerPresets().map(function (p) {
      if (p.id === presetId) presetLabel = p.short || p.label;
      return { id: p.id, label: p.label, short: p.short || p.label, active: p.id === presetId };
    });
    var thicknessLabel = thickSupported ? (th ? th.label : "보통") : "보통";
    return {
      state: st, isEmpty: false,
      foodId: food.id, foodName: food.name, foodEmoji: food.emoji, foodGroup: food.group,
      groupLabel: grp.label, groupEmoji: grp.emoji,
      servingText: food.servingText || "",
      baseDeviceId: base.device, baseDeviceLabel: baseConv.deviceLabel,
      baseTemp: base.temp, baseTime: base.time,
      baseLabel: airfryerSourceLabel(base.device, base.temp, base.time),
      baseRule: baseConv.ruleShort,
      afTemp: baseConv.afTemp, afBaseMin: baseMin, afMin: finalMin,
      tempRule: baseConv.ruleShort,
      servings: st.servings, servingFactor: servingFactor,
      thickSupported: thickSupported, thicknessId: thickSupported ? st.thickness : "normal",
      thicknessLabel: thicknessLabel, thicknessFactor: thickFactor,
      adjustSteps: adjustSteps, adjustNote: adjustNote,
      preheatMin: baseConv.preheatMin,
      turn: turn, turnMin: turnMin, checkMin: checkMin,
      batchNote: st.servings >= 3 ? "3~4인분은 바구니가 차면 겹치지 않게 나눠 2번 조리하세요." : "",
      tip: food.tip || "", generalTips: airfryerData().tips || [],
      presets: presets, presetId: presetId, presetLabel: presetLabel,
      comboLabel: food.name + " " + st.servings + "인분 · " + thicknessLabel + " 두께"
    };
  }

  function airfryerCustomCalc(raw) {
    var st = airfryerNormalize(raw);
    var conv = airfryerConvert(st.device, st.temp, st.time);
    return {
      state: st, deviceId: conv.deviceId, deviceLabel: conv.deviceLabel, deviceEmoji: conv.deviceEmoji,
      hasTemp: conv.hasTemp, srcTemp: conv.srcTemp, srcTime: conv.srcTime,
      srcLabel: airfryerSourceLabel(st.device, st.temp, st.time),
      afTemp: conv.afTemp, afMin: conv.afMin, ruleShort: conv.ruleShort, deviceDesc: conv.deviceDesc,
      preheatMin: conv.preheatMin, turnMin: conv.turnMin, checkMin: conv.checkMin,
      changed: !(st.device === "oven" && st.temp === 200 && st.time === 20)
    };
  }

  function airfryerText(result, url, custom) {
    if (!result || result.isEmpty) return "";
    var lines = ["🍟 오늘수저 에어프라이어 가이드 — " + result.comboLabel];
    lines.push("• 기준: " + result.baseLabel + " → 에어프라이어 " + result.afTemp + "°C " + result.afMin + "분 (" + result.baseRule + ")");
    lines.push("• 보정: " + result.adjustNote + (result.afMin !== result.afBaseMin ? " → " + result.afBaseMin + "분이 " + result.afMin + "분" : ""));
    lines.push("• 예열 " + result.preheatMin + "분 · " + (result.turn === "없음" ? "뒤집기 없이 그대로" : result.turn + " " + result.turnMin + "분 시점") + " · 첫 확인 " + result.checkMin + "분 시점");
    if (result.batchNote) lines.push("• " + result.batchNote);
    if (result.tip) lines.push("• 팁: " + result.tip);
    if (custom && custom.changed) lines.push("• 레시피 변환: " + custom.srcLabel + " → " + custom.afTemp + "°C " + custom.afMin + "분 (" + custom.ruleShort + ")");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/airfryer-guide.html"));
    return lines.join("\n");
  }

  /* ---------- 32차 신규 — 마트 100g당·1개당 가성비 단가 비교기 (unitprice) ----------
     · 상품 최대 4개(상품 A~D)의 가격·용량(g·ml·개)·묶음 수량·쿠폰 할인을 받아
       실단가(100g당·100ml당·1개당)와 최저가·절약액·최저가 대비 차이(%)를 계산합니다.
     · 실결제액 = 가격 − 쿠폰 할인(가격을 넘지 않게) · 총량 = 용량 × 묶음 수량
     · 실단가 = 실결제액 ÷ 총량 × perUnit(g·ml 100, 개 1)
     · 입력은 menuPicker.unitprice.v1 에 저장합니다. */
  var UNITPRICE_LABELS = ["A", "B", "C", "D"];
  function unitpriceData() { return (typeof window !== "undefined" && window.UNITPRICE_DATA) || {}; }
  function unitpriceUnits() { return unitpriceData().units || []; }
  function unitpriceUnitById(id) {
    var xs = unitpriceUnits();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function unitpricePresets() { return unitpriceData().presets || []; }
  function unitpricePresetById(id) {
    var xs = unitpricePresets();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function unitpriceDefaults() { return unitpriceData().defaults || { unit: "g", slots: [] }; }
  function unitpriceLimits() { return unitpriceData().limits || {}; }
  function unitpriceInt(v, min, max) {
    var str = String(v == null ? "" : v).replace(/[^0-9.-]/g, "");
    if (str === "" || str === "-" || str === ".") return null;
    var n = Number(str);
    if (!isFinite(n)) return null;
    n = Math.round(n);
    if (min != null && n < min) n = min;
    if (max != null && n > max) n = max;
    return n;
  }
  function unitpriceSlotName(raw) {
    var max = unitpriceLimits().nameMax || 24;
    var s = String(raw == null ? "" : raw).replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
    if (s.length > max) s = s.slice(0, max);
    return s;
  }
  function unitpriceSlotNameOf(slot, i) {
    var n = slot && slot.name ? unitpriceSlotName(slot.name) : "";
    return n || ("상품 " + UNITPRICE_LABELS[i]);
  }
  /* slots 배열을 항상 4칸으로 맞춥니다. 빠진 칸은 빈 상품(가격 0)으로 채웁니다. */
  function unitpricePadSlots(list) {
    var src = Array.isArray(list) ? list : [];
    var out = [];
    for (var i = 0; i < 4; i++) {
      var s = src[i] || {};
      var b = unitpriceInt(s.bundle, 1, 999);
      out.push({
        name: unitpriceSlotName(s.name),
        price: unitpriceInt(s.price, 0, (unitpriceLimits().price || 9999999)) || 0,
        amount: unitpriceInt(s.amount, 0, (unitpriceLimits().amount || 999999)) || 0,
        bundle: (b == null ? 1 : b),
        discount: unitpriceInt(s.discount, 0, (unitpriceLimits().discount || 9999999)) || 0
      });
    }
    return out;
  }
  function unitpriceSlotsKey(slots) {
    return (slots || []).map(function (x) { return [x.price, x.amount, x.bundle, x.discount].join(":"); }).join("|");
  }
  function unitpriceNormalize(raw) {
    var d = unitpriceDefaults();
    var s = raw || {};
    var unit = unitpriceUnitById(s.unit) ? s.unit : (unitpriceUnitById(d.unit) ? d.unit : "g");
    var inSlots = Array.isArray(s.slots) ? s.slots : d.slots;
    var slots = unitpricePadSlots(inSlots);
    var preset = "custom";
    var ps = unitpricePresets();
    var key = unitpriceSlotsKey(slots);
    for (var i = 0; i < ps.length; i++) {
      if (ps[i].unit === unit && unitpriceSlotsKey(unitpricePadSlots(ps[i].slots)) === key) { preset = ps[i].id; break; }
    }
    return { unit: unit, preset: preset, slots: slots };
  }
  function unitpricePresetOf(st) {
    if (!st) return "";
    var n = unitpriceNormalize(st);
    return n.preset === "custom" ? "" : n.preset;
  }
  function unitpriceApplyPreset(id) {
    var p = unitpricePresetById(id);
    if (!p) return null;
    return unitpriceNormalize({ unit: p.unit, slots: p.slots });
  }

  /* 계산: 실결제액·총량·실단가·순위·최저가 대비 차이·절약액 */
  function unitpriceCalc(raw) {
    var st = unitpriceNormalize(raw);
    var unit = unitpriceUnitById(st.unit) || unitpriceUnits()[0] || { id: "g", label: "무게", emoji: "⚖️", amountUnit: "g", perUnit: 100, perName: "100g", refAmount: 1000, refLabel: "1kg" };
    var per = unit.perUnit || 100;
    var rows = [];
    for (var i = 0; i < 4; i++) {
      var slot = st.slots[i];
      var discountApplied = Math.min(slot.discount, slot.price);
      var pay = Math.max(0, slot.price - discountApplied);
      var totalAmount = slot.amount * slot.bundle;
      var valid = slot.price > 0 && slot.amount > 0 && slot.bundle > 0 && pay > 0;
      var unitPrice = (valid && totalAmount > 0) ? (pay / totalAmount * per) : 0;
      rows.push({
        index: i, label: UNITPRICE_LABELS[i], name: unitpriceSlotNameOf(slot, i), named: !!slot.name,
        price: slot.price, amount: slot.amount, bundle: slot.bundle, discount: slot.discount,
        discountApplied: discountApplied, discountPct: slot.price > 0 ? Math.round(discountApplied / slot.price * 100) : 0,
        pay: pay, totalAmount: totalAmount, unitPrice: unitPrice, valid: valid,
        rank: 0, diffWon: 0, diffPct: 0
      });
    }
    var ranked = rows.filter(function (r) { return r.valid; }).slice().sort(function (a, b) { return a.unitPrice - b.unitPrice; });
    ranked.forEach(function (r, idx) { r.rank = idx + 1; });
    var best = ranked[0] || null;
    var second = ranked[1] || null;
    var worst = ranked.length ? ranked[ranked.length - 1] : null;
    if (best) {
      rows.forEach(function (r) {
        if (!r.valid) return;
        r.diffWon = r.unitPrice - best.unitPrice;
        r.diffPct = best.unitPrice > 0 ? Math.round((r.unitPrice / best.unitPrice - 1) * 100) : 0;
      });
    }
    var gapWon = (best && second) ? (second.unitPrice - best.unitPrice) : 0;
    var gapPct = (best && second && second.unitPrice > 0) ? Math.round((1 - best.unitPrice / second.unitPrice) * 100) : 0;
    var spreadWon = (best && worst) ? (worst.unitPrice - best.unitPrice) : 0;
    var spreadPct = (best && worst && best.unitPrice > 0) ? Math.round((worst.unitPrice / best.unitPrice - 1) * 100) : 0;
    var worstRatio = (best && worst && best.unitPrice > 0) ? Math.round(worst.unitPrice / best.unitPrice * 10) / 10 : 0;
    var refAmount = unit.refAmount || (per === 1 ? 100 : 1000);
    var saveRef = Math.round(spreadWon / per * refAmount);
    var totalPrice = 0, totalPay = 0;
    ranked.forEach(function (r) { totalPrice += r.price; totalPay += r.pay; });
    var totalDiscount = totalPrice - totalPay;
    var totalDiscountPct = totalPrice > 0 ? Math.round(totalDiscount / totalPrice * 100) : 0;
    var preset = unitpricePresetById(st.preset);
    return {
      state: st, unitId: unit.id, unitLabel: unit.label || "", unitEmoji: unit.emoji || "",
      amountUnit: unit.amountUnit || "g", perUnit: per, perName: unit.perName || "100g", perLabel: (unit.perName || "100g") + "당",
      refLabel: unit.refLabel || "1kg", refAmount: refAmount,
      preset: st.preset, presetLabel: preset ? preset.label : "직접 입력",
      rows: rows, ranked: ranked, validCount: ranked.length,
      best: best, second: second, worst: worst,
      gapWon: gapWon, gapPct: gapPct, spreadWon: spreadWon, spreadPct: spreadPct, worstRatio: worstRatio, saveRef: saveRef,
      totalPrice: totalPrice, totalPay: totalPay, totalDiscount: totalDiscount, totalDiscountPct: totalDiscountPct
    };
  }
  function unitpriceText(result, url) {
    if (!result) return "";
    var lines = ["🛒 오늘수저 마트 단가 비교 — " + result.perName + " 기준 · " + result.presetLabel];
    if (!result.validCount) {
      lines.push("• 가격과 용량을 넣은 상품이 없어요. 상품을 1개 이상 채워 보세요.");
      lines.push("👉 " + (url || "https://today-food-pick.github.io/unit-price.html"));
      return lines.join("\n");
    }
    result.ranked.forEach(function (r) {
      lines.push("• " + r.rank + "위 · 상품 " + r.label + " " + r.name + " — " + result.perName + "당 " + comma(Math.round(r.unitPrice)) + "원 (실결제 " + comma(r.pay) + "원 · 총 " + comma(r.totalAmount) + result.amountUnit +
        (r.discountApplied > 0 ? " · 쿠폰 " + comma(r.discountApplied) + "원 반영" : "") + ")");
    });
    if (result.best && result.worst && result.worst !== result.best) {
      lines.push("• 최저가 대비 최고가: " + result.perName + "당 +" + comma(Math.round(result.spreadWon)) + "원 (+" + result.spreadPct + "%) · " + result.refLabel + " 기준 " + comma(result.saveRef) + "원 차이");
    }
    if (result.best && result.second) lines.push("• 2위보다 " + result.perName + "당 " + comma(Math.round(result.gapWon)) + "원 (" + result.gapPct + "%) 저렴");
    if (result.totalDiscount > 0) lines.push("• 쿠폰 할인 합계: " + comma(result.totalDiscount) + "원 (정가 " + comma(result.totalPrice) + "원 → 실결제 " + comma(result.totalPay) + "원, " + result.totalDiscountPct + "%↓)");
    lines.push("• 공식: 실단가 = (가격 − 쿠폰) ÷ (용량 × 묶음) × " + result.perUnit + (result.perUnit === 1 ? " (1개당)" : ""));
    lines.push("👉 " + (url || "https://today-food-pick.github.io/unit-price.html"));
    return lines.join("\n");
  }

  /* ---------- 33차 신규 — 쌀·잡곡 밥물 비율 & 인분 계량기 (rice) ----------
     · RICE_DATA의 곡물 12종 × 인분 1~10인분 × 조리 도구 4종(압력밥솥·일반밥솥·냄비·전자레인지)
       × 불림 여부로 쌀·물의 양, 불림·취사·뜸 시간, 완성 밥 중량을 계산합니다.
     · 물 배율 = 곡물 ratio + 도구 ratioDelta, 불림 시 × soakFactor(0.9, −10%)
     · 물 ml = 쌀 ml(인분 × 180) × 물 배율 · 쌀 g = 인분 × 150 · 완성 밥 g = 쌀 g × cookedFactor
     · 취사 시간 = 도구 기준 cook + (인분 − 1) × extraPerServing + (안 불림) hardBonus − (불림) soakSave
     · 전자레인지 maxServings(3인분)를 넘으면 나눠 돌리기(batches)로 계산합니다.
     · 입력은 menuPicker.rice.v1 에 저장합니다. */
  function riceData() { return (typeof window !== "undefined" && window.RICE_DATA) || {}; }
  function riceTools() { return riceData().tools || []; }
  function riceToolById(id) {
    var xs = riceTools();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function riceGroups() { return riceData().groups || []; }
  function riceGroupById(id) {
    var xs = riceGroups();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function riceGrains() { return riceData().grains || []; }
  function riceGrainById(id) {
    var xs = riceGrains();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function ricePresets() { return riceData().presets || []; }
  function ricePresetById(id) {
    var xs = ricePresets();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function riceDefaults() { return riceData().defaults || { grain: "white", servings: 2, tool: "pressure", soaked: false }; }
  function riceLimits() {
    var l = riceData().limits || {};
    return { min: Number(l.servingsMin) > 0 ? Number(l.servingsMin) : 1,
      max: Number(l.servingsMax) > 0 ? Number(l.servingsMax) : 10 };
  }
  function riceCupMl() { var v = Number(riceData().cupMl); return v > 0 ? v : 180; }
  function riceCupG() { var v = Number(riceData().cupG); return v > 0 ? v : 150; }
  function riceBowlG() { var v = Number(riceData().bowlG); return v > 0 ? v : 200; }
  function riceSoakFactor() { var v = Number(riceData().soakFactor); return v > 0 ? v : 0.9; }
  function riceRound2(v) { return Math.round(v * 100 + 1e-6) / 100; }
  function riceRatioText(v) { return String(riceRound2(v)); }
  function riceDeltaText(v) {
    var n = riceRound2(Number(v) || 0);
    if (n === 0) return "0";
    return (n > 0 ? "+" : "−") + String(Math.abs(n));
  }
  function riceNormalize(raw) {
    var d = riceDefaults();
    var s = raw || {};
    var grains = riceGrains();
    var grain = riceGrainById(s.grain) ? s.grain : (riceGrainById(d.grain) ? d.grain : (grains[0] ? grains[0].id : "white"));
    var tool = riceToolById(s.tool) ? s.tool : (riceToolById(d.tool) ? d.tool : "pressure");
    var lim = riceLimits();
    var stripped = String(s.servings == null ? d.servings : s.servings).replace(/[^0-9.-]/g, "");
    var sn = (stripped === "" || stripped === "-") ? NaN : Number(stripped);
    var servings = Math.round(isFinite(sn) ? sn : d.servings);
    if (servings < lim.min) servings = lim.min;
    if (servings > lim.max) servings = lim.max;
    var soaked;
    if (s.soaked === undefined || s.soaked === null) soaked = !!d.soaked;
    else soaked = (s.soaked === true || s.soaked === "true" || s.soaked === 1 || s.soaked === "1");
    return { grain: grain, servings: servings, tool: tool, soaked: soaked };
  }
  function riceKeyOf(o) { return o ? [o.grain, o.servings, o.tool, o.soaked ? 1 : 0].join("|") : ""; }
  function ricePresetOf(st) {
    if (!st) return "";
    var n = riceNormalize(st);
    var key = riceKeyOf(n);
    var ps = ricePresets();
    for (var i = 0; i < ps.length; i++) if (riceKeyOf(ps[i]) === key) return ps[i].id;
    return "";
  }
  function riceApplyPreset(id) {
    var p = ricePresetById(id);
    if (!p) return null;
    return riceNormalize({ grain: p.grain, servings: p.servings, tool: p.tool, soaked: p.soaked });
  }
  function riceCalc(raw) {
    var st = riceNormalize(raw);
    var grain = riceGrainById(st.grain) || riceGrains()[0];
    var tool = riceToolById(st.tool) || riceTools()[0];
    if (!grain || !tool) return { state: st, isEmpty: true, steps: [], tips: [], presets: [], presetId: "" };
    var cupMl = riceCupMl(), cupG = riceCupG(), bowlG = riceBowlG();
    var grp = riceGroupById(grain.group);
    var baseRatio = Number(grain.ratio) || 1;
    var toolDelta = Number(tool.ratioDelta) || 0;
    var ratio = riceRound2(baseRatio + toolDelta);
    var effRatio = st.soaked ? riceRound2(ratio * riceSoakFactor()) : ratio;
    var riceMl = st.servings * cupMl;
    var riceG = st.servings * cupG;
    var waterMl = Math.round(riceMl * effRatio);
    var waterPerCup = Math.round(cupMl * effRatio);
    var cookedG = Math.round(riceG * (Number(grain.cookedFactor) || 2.2) / 10) * 10;
    var bowls = Math.round(cookedG / bowlG * 10 + 1e-6) / 10;
    var cookBase = (grain.cook && grain.cook[tool.id]) || 12;
    var steamMin = (grain.steam && grain.steam[tool.id]) || 10;
    var extraPer = Number(tool.extraPerServing) || 0;
    var extraAdd = Math.round((st.servings - 1) * extraPer);
    var hardBonus = (!st.soaked && Number(grain.hardBonus)) ? Number(grain.hardBonus) : 0;
    var soakSave = (st.soaked && Number(tool.soakSave)) ? Number(tool.soakSave) : 0;
    var cookRaw = cookBase + extraAdd + hardBonus - soakSave;
    if (cookRaw < 1) cookRaw = 1;
    var maxServ = Number(tool.maxServings) || 10;
    var batches = 1, batchServings = st.servings, cookPerBatch = cookRaw, cookMin = cookRaw;
    if (st.servings > maxServ) {
      batches = Math.ceil(st.servings / maxServ);
      batchServings = maxServ;
      cookPerBatch = cookBase + Math.round((batchServings - 1) * extraPer) + hardBonus - soakSave;
      if (cookPerBatch < 1) cookPerBatch = 1;
      cookMin = cookPerBatch * batches;
    }
    var totalMin = cookMin + steamMin;
    var soakNeed = Number(grain.soakNeed) || 0;
    var grainSoakText = grain.soakText || "";
    var soakLabel = grain.soakLabel || grainSoakText || "불림 불필요";
    var batchNote = batches > 1
      ? ("전자레인지는 한 번에 " + maxServ + "인분까지 — " + batchServings + "인분씩 " + batches + "번 나눠 돌려요(1회 " + cookPerBatch + "분 · 총 " + cookMin + "분)")
      : "";
    var waterGuide = tool.waterGuide || "";
    var waterHint = tool.waterHint || "";
    var ratioText = riceRatioText(ratio);
    var effRatioText = riceRatioText(effRatio);
    var steps = [];
    steps.push("쌀을 가볍게 2~3번 헹궈 물이 맑아지게 해요." + (grain.id === "black" ? " 흑미는 색이 빠지니 세게 문지르지 않아요." : ""));
    if (st.soaked) steps.push("물에 " + (grainSoakText || "30분") + " 불린 뒤 물기를 빼고 새 물 " + waterMl + "ml를 넣어요.");
    else if (soakNeed >= 2) steps.push("불리지 않고 바로 지어요 — " + grain.name + "는 물에 " + grainSoakText + " 불리는 것이 필수예요(취사 " + hardBonus + "분 더 걸려요).");
    else if (soakNeed === 1) steps.push("불리지 않고 바로 지어요 — 물에 " + grainSoakText + " 불리면 더 부드러워요(취사 " + hardBonus + "분 차이).");
    else steps.push("불림 없이 바로 지어요." + (grainSoakText ? " " + grainSoakText + " 불리면 더 쫀득해져요." : ""));
    if (tool.id === "pot") steps.push("냄비에 쌀을 넣고 물 " + waterMl + "ml(쌀 " + st.servings + "컵 기준 " + effRatioText + "배)를 부어 쌀을 평평하게 펴요. " + waterGuide + "가 기준이에요.");
    else if (tool.id === "micro") steps.push("깊은 내열용기에 쌀과 물 " + waterMl + "ml(쌀 " + st.servings + "컵 기준 " + effRatioText + "배)를 넣고 랩(또는 뚜껑)을 덮어요." + (batches > 1 ? " " + batchServings + "인분씩 나눠 " + batches + "번 돌려요." : ""));
    else steps.push("내솥에 쌀을 넣고 물 " + waterMl + "ml(쌀 " + st.servings + "컵 기준 " + effRatioText + "배)를 부어요." + (tool.id === "pressure" ? " 내솥 물 눈금선이 있으면 그 선까지 맞춰요." : ""));
    if (tool.id === "pressure") steps.push("뚜껑을 닫고 압력 취사 " + cookMin + "분 — 압력이 다 빠진 뒤 뚜껑을 열어요.");
    else if (tool.id === "cooker") steps.push("취사 버튼을 눌러 " + cookMin + "분 지어요.");
    else if (tool.id === "pot") steps.push("뚜껑을 덮고 센 불로 끓어오르면(약 3분) 불을 줄여 약불에서 " + Math.max(1, cookMin - 3) + "분 익혀요(끓은 뒤에는 뚜껑을 열지 않아요).");
    else if (batches > 1) steps.push(batchServings + "인분씩 나눠 " + batches + "번 — 1회 " + cookPerBatch + "분씩 전자레인지에 돌려요(700W 기준).");
    else steps.push("전자레인지에 " + cookMin + "분 돌려요(700W 기준 · 1000W는 약 20% 짧게).");
    if (tool.id === "pot") steps.push("불을 끄고 뚜껑을 덮은 채 " + steamMin + "분 뜸을 들인 뒤 주걱으로 위아래를 고루 섞어요.");
    else if (tool.id === "micro") steps.push("꺼내지 말고 " + steamMin + "분 뜸을 들인 뒤 주걱으로 위아래를 고루 섞어요.");
    else steps.push("뜸 " + steamMin + "분 들인 뒤 주걱으로 위아래를 고루 섞어요.");
    var tips = [];
    if (grain.tip) tips.push(grain.tip);
    (riceData().tips || []).forEach(function (t) { tips.push(t); });
    var presetId = ricePresetOf(st);
    var ps = ricePresets();
    var presetLabel = "";
    var presets = ps.map(function (p) {
      var on = p.id === presetId;
      if (on) presetLabel = p.short || p.label;
      return { id: p.id, label: p.label, short: p.short || p.label, active: on };
    });
    var comboLabel = grain.name + " " + st.servings + "인분 · " + tool.name + " · " + (st.soaked ? "불림" : "불림 안 함");
    var soakNowText = st.soaked
      ? (grainSoakText + " 불림 완료")
      : (soakNeed >= 1 ? (grainSoakText + (soakNeed >= 2 ? " 불림 필수" : " 불림 권장")) : "불림 불필요" + (grainSoakText ? " (선택 " + grainSoakText + ")" : ""));
    return {
      state: st, isEmpty: false,
      grainId: grain.id, grainName: grain.name, grainEmoji: grain.emoji, grainDesc: grain.desc || "",
      grainTip: grain.tip || "", groupId: grain.group, groupLabel: grp ? grp.label : "",
      servings: st.servings, toolId: tool.id, toolName: tool.name, toolShort: tool.short || tool.name, toolEmoji: tool.emoji,
      toolDesc: tool.desc || "", toolRule: tool.rule || "", soaked: st.soaked,
      cupMl: cupMl, cupG: cupG, bowlG: bowlG,
      riceMl: riceMl, riceG: riceG, paperCups: st.servings, cupCount: st.servings,
      baseRatio: baseRatio, toolDelta: toolDelta, ratio: ratio, effRatio: effRatio,
      baseRatioText: riceRatioText(baseRatio), toolDeltaText: riceDeltaText(toolDelta),
      ratioText: ratioText, effRatioText: effRatioText,
      waterMl: waterMl, waterPerCup: waterPerCup,
      cookedG: cookedG, bowls: bowls,
      soakNeed: soakNeed, grainSoakText: grainSoakText, soakLabel: soakLabel, soakNowText: soakNowText,
      needSoakCaution: (!st.soaked && soakNeed >= 1),
      cookBase: cookBase, extraAdd: extraAdd, hardBonus: hardBonus, soakSave: soakSave,
      cookMin: cookMin, steamMin: steamMin, totalMin: totalMin,
      batches: batches, batchServings: batchServings, cookPerBatch: cookPerBatch, batchNote: batchNote,
      waterGuide: waterGuide, waterHint: waterHint,
      steps: steps, tips: tips,
      presets: presets, presetId: presetId, presetLabel: presetLabel,
      comboLabel: comboLabel
    };
  }
  function riceText(result, url) {
    if (!result || result.isEmpty) return "";
    var lines = ["🍚 오늘수저 쌀·밥물 계량 — " + result.comboLabel];
    lines.push("• 쌀: " + result.servings + "쌀컵(종이컵 " + result.servings + "컵 · 180ml 기준) = " + comma(result.riceG) + "g");
    lines.push("• 물: " + comma(result.waterMl) + "ml (쌀 " + result.servings + "컵 기준 " + result.effRatioText + "배" + (result.soaked ? " · 불림 −10%" : "") + ") · " + result.waterGuide);
    lines.push("• 불림: " + result.soakNowText);
    lines.push("• 취사: " + result.cookMin + "분 + 뜸 " + result.steamMin + "분 = 약 " + result.totalMin + "분" + (result.batchNote ? " · " + result.batchNote : ""));
    lines.push("• 완성 밥: 약 " + comma(result.cookedG) + "g (밥 " + result.bowls + "공기 어림)");
    lines.push("• 물 배율: " + result.grainName + " " + result.baseRatioText + (result.toolDelta ? " " + result.toolDeltaText : "") + " = " + result.effRatioText + "배");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/rice-ratio.html"));
    return lines.join("\n");
  }

  /* ---------- 34차 신규 — 국·찌개 육수 황금 비율 & 인분 계산기 (broth) ----------
     · BROTH_DATA의 기본 육수 12종 × 인분 1~10인분 × 진하기 3단계(연하게·보통·진하게)로
       물(ml)과 핵심 재료(멸치 마리·다시마·무·대파 등), 우리는 시간·불 세기·보관 팁을 계산합니다.
     · 물 ml = 인분 × waterPerServing(300ml)
     · 재료 양 = 1인분 보통 기준 amount × 인분 × 진하기 factor(연하게 0.7 · 보통 1.0 · 진하게 1.35)
     · 우리는 시간 = simmerMin × (1 + timePct: 연하게 −20% · 보통 0 · 진하게 +20%) + restMin(불 끈 뒤)
     · 입력은 menuPicker.broth.v1 에 저장합니다. */
  function brothData() { return (typeof window !== "undefined" && window.BROTH_DATA) || {}; }
  function brothStrengths() { return brothData().strengths || []; }
  function brothStrengthById(id) {
    var xs = brothStrengths();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function brothGroups() { return brothData().groups || []; }
  function brothGroupById(id) {
    var xs = brothGroups();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function brothList() { return brothData().broths || []; }
  function brothById(id) {
    var xs = brothList();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function brothPresets() { return brothData().presets || []; }
  function brothPresetById(id) {
    var xs = brothPresets();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function brothDefaults() { return brothData().defaults || { broth: "anchovy", servings: 2, strength: "normal" }; }
  function brothLimits() {
    var l = brothData().limits || {};
    return { min: Number(l.servingsMin) > 0 ? Number(l.servingsMin) : 1,
      max: Number(l.servingsMax) > 0 ? Number(l.servingsMax) : 10 };
  }
  function brothFmt(v) {
    var n = Math.round(Number(v) * 10 + 1e-6) / 10;
    if (Math.abs(n - Math.round(n)) < 1e-6) return comma(Math.round(n));
    return String(n);
  }
  function brothShortName(name) { return String(name || "").replace(/\s*\([^)]*\)/g, "").trim(); }
  function brothRoundAmount(value, unit) {
    if (unit === "마리" || unit === "개" || unit === "쪽") return Math.max(1, Math.round(value));
    if (unit === "g") {
      if (value >= 10) return Math.round(value);
      return Math.round(value * 10 + 1e-6) / 10;
    }
    return Math.round(value * 10 + 1e-6) / 10;
  }
  function brothAmountText(v, unit) { return brothFmt(v) + (unit || ""); }
  function brothTimeText(min) {
    var m = Math.max(0, Math.round(Number(min) || 0));
    if (m < 60) return m + "분";
    var h = Math.floor(m / 60), r = m % 60;
    return r ? (h + "시간 " + r + "분") : (h + "시간");
  }
  function brothNormalize(raw) {
    var d = brothDefaults();
    var s = raw || {};
    var bs = brothList();
    var broth = brothById(s.broth) ? s.broth : (brothById(d.broth) ? d.broth : (bs[0] ? bs[0].id : "anchovy"));
    var strength = brothStrengthById(s.strength) ? s.strength : (brothStrengthById(d.strength) ? d.strength : "normal");
    var lim = brothLimits();
    var stripped = String(s.servings == null ? d.servings : s.servings).replace(/[^0-9.-]/g, "");
    var sn = (stripped === "" || stripped === "-") ? NaN : Number(stripped);
    var servings = Math.round(isFinite(sn) ? sn : d.servings);
    if (servings < lim.min) servings = lim.min;
    if (servings > lim.max) servings = lim.max;
    return { broth: broth, servings: servings, strength: strength };
  }
  function brothKeyOf(o) { return o ? [o.broth, o.servings, o.strength].join("|") : ""; }
  function brothPresetOf(st) {
    if (!st) return "";
    var n = brothNormalize(st);
    var key = brothKeyOf(n);
    var ps = brothPresets();
    for (var i = 0; i < ps.length; i++) if (brothKeyOf(ps[i]) === key) return ps[i].id;
    return "";
  }
  function brothApplyPreset(id) {
    var p = brothPresetById(id);
    if (!p) return null;
    return brothNormalize({ broth: p.broth, servings: p.servings, strength: p.strength });
  }
  function brothCalc(raw) {
    var st = brothNormalize(raw);
    var broth = brothById(st.broth) || brothList()[0];
    var strength = brothStrengthById(st.strength) || brothStrengths()[0];
    if (!broth || !strength) return { state: st, isEmpty: true, items: [], steps: [], tips: [], presets: [], presetId: "" };
    var grp = brothGroupById(broth.group);
    var waterPer = Number(broth.waterPerServing) > 0 ? Number(broth.waterPerServing) : 300;
    var waterMl = Math.round(st.servings * waterPer);
    var factor = Number(strength.factor) > 0 ? Number(strength.factor) : 1;
    var timePct = Number(strength.timePct) || 0;
    var baseSimmer = Math.max(1, Number(broth.simmerMin) || 10);
    var simmerMin = Math.max(3, Math.round(baseSimmer * (1 + timePct)));
    var restMin = Math.max(0, Number(broth.restMin) || 0);
    var totalMin = simmerMin + restMin;
    var items = (broth.ingredients || []).map(function (ing) {
      var rawAmt = (Number(ing.amount) || 0) * st.servings * factor;
      var amt = brothRoundAmount(rawAmt, ing.unit);
      return { id: ing.id, name: ing.name, short: brothShortName(ing.name), unit: ing.unit || "",
        amount: amt, amountText: brothAmountText(amt, ing.unit), note: ing.note || "",
        perServing: Number(ing.amount) || 0 };
    });
    var tokenMap = { water: comma(waterMl), simmer: String(simmerMin), simmerText: brothTimeText(simmerMin), rest: String(restMin), total: String(totalMin) };
    items.forEach(function (it) { tokenMap[it.id] = it.amountText; });
    var steps = (broth.steps || []).map(function (s) {
      return String(s).replace(/\{([a-zA-Z]+)\}/g, function (m, k) { return tokenMap[k] != null ? tokenMap[k] : m; });
    });
    var tips = [];
    if (broth.tip) tips.push(broth.tip);
    (brothData().tips || []).forEach(function (t) { tips.push(t); });
    var presetId = brothPresetOf(st);
    var presetLabel = "";
    var presets = brothPresets().map(function (p) {
      var on = p.id === presetId;
      if (on) presetLabel = p.short || p.label;
      return { id: p.id, label: p.label, short: p.short || p.label, active: on };
    });
    var coreSummary = items.slice(0, 2).map(function (it) { return it.short + " " + it.amountText; }).join(" · ");
    var allSummary = items.map(function (it) { return it.short + " " + it.amountText; }).join(" · ");
    var comboLabel = broth.name + " " + st.servings + "인분 · " + strength.label;
    return {
      state: st, isEmpty: false,
      brothId: broth.id, brothName: broth.name, brothEmoji: broth.emoji || "🍲", brothDesc: broth.desc || "",
      brothTip: broth.tip || "", groupId: broth.group, groupLabel: grp ? grp.label : "",
      servings: st.servings, strengthId: strength.id, strengthLabel: strength.label, strengthEmoji: strength.emoji || "",
      strengthDesc: strength.desc || "", strengthTip: strength.tip || "",
      waterPer: waterPer, waterMl: waterMl, factor: factor, timePct: timePct,
      factorText: brothFmt(Math.round(factor * 100)) + "%",
      timePctText: (timePct === 0 ? "0%" : (timePct > 0 ? "+" : "−") + Math.round(Math.abs(timePct) * 100) + "%"),
      baseSimmer: baseSimmer, simmerMin: simmerMin, restMin: restMin, totalMin: totalMin,
      simmerText: brothTimeText(simmerMin), restText: brothTimeText(restMin), totalText: brothTimeText(totalMin),
      heat: broth.heat || "", heatShort: broth.heatShort || "", heatNote: broth.heatNote || "",
      items: items, coreSummary: coreSummary, allSummary: allSummary,
      storage: broth.storage || "", storageTip: broth.storageTip || "",
      uses: (broth.uses || []).slice(),
      steps: steps, tips: tips,
      presets: presets, presetId: presetId, presetLabel: presetLabel,
      comboLabel: comboLabel
    };
  }
  function brothText(result, url) {
    if (!result || result.isEmpty) return "";
    var lines = ["🍲 오늘수저 육수 비율 — " + result.comboLabel];
    lines.push("• 물: " + comma(result.waterMl) + "ml (1인분 " + result.waterPer + "ml × " + result.servings + "인분)");
    lines.push("• 재료: " + result.items.map(function (it) { return it.name + " " + it.amountText; }).join(" · "));
    lines.push("• 우리는 시간: " + result.simmerMin + "분 + 불 끈 뒤 " + result.restMin + "분 = 약 " + result.totalText);
    lines.push("• 불 세기: " + result.heat + " — " + result.heatNote);
    lines.push("• 보관: " + result.storage + " — " + result.storageTip);
    if (result.uses.length) lines.push("• 활용: " + result.uses.join(" · "));
    lines.push("• 진하기: " + result.strengthLabel + " (재료 " + result.factorText + " · 시간 " + result.timePctText + ")");
    lines.push("👉 " + (url || "https://today-food-pick.github.io/broth-ratio.html"));
    return lines.join("\n");
  }

  /* ---------- 35차 신규 — 냉동 해동 가이드 (defrost) ----------
     · DEFROST_DATA의 식재료 12종 × 중량 100~2,000g × 해동 방법 3종(냉장·찬물·전자레인지)으로
       예상 해동 시간(범위)·안전 체크리스트·재냉동 주의·바로 조리 팁을 계산합니다.
     · 냉장: max(12시간, kg×10.6시간) ~ max(24시간, kg×13.2시간) — USDA 24시간/4~5파운드 · 식약처 100g 12시간
     · 찬물: max(30분, kg×66분) ~ max(60분, kg×90분) — USDA 0.45kg 1시간 이내 · 통닭 0.45kg당 30분
     · 전자레인지: 식재료별 100g당 분(기본 0.8~1.15분 = 700W 해동 모드 300g 2~3분·600g 5~7분) × 중량/100
     · 입력은 menuPicker.defrost.v1 에 저장합니다. */
  function defrostData() { return (typeof window !== "undefined" && window.DEFROST_DATA) || {}; }
  function defrostMethods() { return defrostData().methods || []; }
  function defrostMethodById(id) {
    var xs = defrostMethods();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function defrostGroups() { return defrostData().groups || []; }
  function defrostGroupById(id) {
    var xs = defrostGroups();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function defrostFoods() { return defrostData().foods || []; }
  function defrostFoodById(id) {
    var xs = defrostFoods();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function defrostPresets() { return defrostData().presets || []; }
  function defrostPresetById(id) {
    var xs = defrostPresets();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function defrostDefaults() { return defrostData().defaults || { food: "chicken_breast", weight: 500, method: "fridge" }; }
  function defrostLimits() {
    var l = defrostData().limits || {};
    return {
      min: Number(l.weightMin) > 0 ? Number(l.weightMin) : 100,
      max: Number(l.weightMax) > 0 ? Number(l.weightMax) : 2000,
      step: Number(l.weightStep) > 0 ? Number(l.weightStep) : 50
    };
  }
  function defrostWeightText(g) { return comma(Math.round(Number(g) || 0)) + "g"; }
  function defrostDurText(sec) {
    var s = Math.max(0, Math.round(Number(sec) || 0));
    if (s < 60) return s + "초";
    if (s < 3600) {
      var m = Math.floor(s / 60), r = s % 60;
      return r ? m + "분 " + r + "초" : m + "분";
    }
    var h = Math.floor(s / 3600), mm = Math.round((s % 3600) / 60);
    if (mm === 60) { h += 1; mm = 0; }
    if (h < 24) return mm ? h + "시간 " + mm + "분" : h + "시간";
    var d = Math.floor(h / 24), hh = h % 24;
    if (hh === 24) { d += 1; hh = 0; }
    var out = d + "일";
    if (hh) out += " " + hh + "시간";
    if (mm) out += " " + mm + "분";
    return out;
  }
  function defrostRangeText(loSec, hiSec) {
    var a = defrostDurText(loSec), b = defrostDurText(hiSec);
    return a === b ? ("약 " + a) : ("약 " + a + " ~ " + b);
  }
  function defrostTimes(food, weightG, methodId) {
    var r = defrostData().rates || {};
    var kg = (Number(weightG) || 0) / 1000;
    if (methodId === "fridge") {
      var fr = r.fridge || {};
      var fLo = (Number(fr.floorMinH) > 0 ? Number(fr.floorMinH) : 12) * 3600;
      var fHi = (Number(fr.floorMaxH) > 0 ? Number(fr.floorMaxH) : 24) * 3600;
      var rLo = Number(fr.minHPerKg) > 0 ? Number(fr.minHPerKg) : 10.6;
      var rHi = Number(fr.maxHPerKg) > 0 ? Number(fr.maxHPerKg) : 13.2;
      var lo = Math.max(fLo, kg * rLo * 3600);
      var hi = Math.max(fHi, kg * rHi * 3600);
      lo = Math.round(lo / 1800) * 1800;   /* 30분 단위 */
      hi = Math.round(hi / 1800) * 1800;
      return { lo: lo, hi: hi };
    }
    if (methodId === "coldwater") {
      var cw = r.coldwater || {};
      var cLo = (Number(cw.floorMinMin) > 0 ? Number(cw.floorMinMin) : 30) * 60;
      var cHi = (Number(cw.floorMaxMin) > 0 ? Number(cw.floorMaxMin) : 60) * 60;
      var mLo = Number(cw.minMinPerKg) > 0 ? Number(cw.minMinPerKg) : 66;
      var mHi = Number(cw.maxMinPerKg) > 0 ? Number(cw.maxMinPerKg) : 90;
      var lo2 = Math.max(cLo, kg * mLo * 60);
      var hi2 = Math.max(cHi, kg * mHi * 60);
      lo2 = Math.round(lo2 / 300) * 300;   /* 5분 단위 */
      hi2 = Math.round(hi2 / 300) * 300;
      return { lo: lo2, hi: hi2 };
    }
    var mw = r.microwave || {};
    var pair = (food && food.mw) ? food.mw : [Number(mw.minPer100) || 0.8, Number(mw.maxPer100) || 1.15];
    var unit = (Number(weightG) || 0) / 100;
    var rs = Number(mw.roundSec) > 0 ? Number(mw.roundSec) : 10;
    var lo3 = Math.round((unit * pair[0] * 60) / rs) * rs;
    var hi3 = Math.round((unit * pair[1] * 60) / rs) * rs;
    if (lo3 < rs) lo3 = rs;
    if (hi3 < lo3) hi3 = lo3;
    return { lo: lo3, hi: hi3 };
  }
  function defrostNormalize(raw) {
    var d = defrostDefaults();
    var s = raw || {};
    var fs = defrostFoods();
    var food = defrostFoodById(s.food) ? s.food : (defrostFoodById(d.food) ? d.food : (fs[0] ? fs[0].id : "chicken_breast"));
    var method = defrostMethodById(s.method) ? s.method : (defrostMethodById(d.method) ? d.method : "fridge");
    var lim = defrostLimits();
    var stripped = String(s.weight == null ? d.weight : s.weight).replace(/[^0-9.-]/g, "");
    var wn = (stripped === "" || stripped === "-") ? NaN : Number(stripped);
    var weight = isFinite(wn) ? wn : (Number(d.weight) || 500);
    weight = Math.round(weight / lim.step) * lim.step;
    if (weight < lim.min) weight = lim.min;
    if (weight > lim.max) weight = lim.max;
    return { food: food, weight: weight, method: method };
  }
  function defrostKeyOf(o) { return o ? [o.food, o.weight, o.method].join("|") : ""; }
  function defrostPresetOf(st) {
    if (!st) return "";
    var n = defrostNormalize(st);
    var key = defrostKeyOf(n);
    var ps = defrostPresets();
    for (var i = 0; i < ps.length; i++) if (defrostKeyOf(ps[i]) === key) return ps[i].id;
    return "";
  }
  function defrostApplyPreset(id) {
    var p = defrostPresetById(id);
    if (!p) return null;
    return defrostNormalize({ food: p.food, weight: p.weight, method: p.method });
  }
  function defrostCalc(raw) {
    var st = defrostNormalize(raw);
    var food = defrostFoodById(st.food) || defrostFoods()[0];
    var method = defrostMethodById(st.method) || defrostMethods()[0];
    if (!food || !method) return { state: st, isEmpty: true, checklist: [], warnings: [], extraWarnings: [], tips: [], presets: [], presetId: "" };
    var data = defrostData();
    var r = data.rates || {};
    var grp = defrostGroupById(food.group);
    var t = defrostTimes(food, st.weight, method.id);
    var timeText = defrostRangeText(t.lo, t.hi);
    var weightText = defrostWeightText(st.weight);
    var refreeze = (data.refreeze || {})[method.id] || "";
    var dangerNote = data.dangerNote || "";
    var checklist = ((data.checklists || {})[method.id] || []).map(function (line) {
      return String(line).replace(/\{weight\}/g, weightText).replace(/\{time\}/g, timeText)
        .replace(/\{after\}/g, food.useAfter || "").replace(/\{cook\}/g, food.cook || "");
    });
    var extraWarnings = [];
    var fnote = (food.notes || {})[method.id];
    if (fnote) extraWarnings.push(fnote);
    var cwLimit = (r.coldwater && Number(r.coldwater.limitH) > 0) ? Number(r.coldwater.limitH) : 4;
    if (method.id === "coldwater" && t.hi > cwLimit * 3600) {
      extraWarnings.push("찬물 해동 예상 시간이 " + cwLimit + "시간을 넘어요 — 국내 위생 기준(흐르는 물 해동 4시간 이내)에 맞게 500g 이하로 나눠 해동하거나 냉장 해동으로 바꾸세요.");
    }
    var maxG = (r.microwave && Number(r.microwave.maxRecommendedG) > 0) ? Number(r.microwave.maxRecommendedG) : 600;
    if (method.id === "microwave" && st.weight > maxG) {
      extraWarnings.push("전자레인지 해동은 " + comma(maxG) + "g 이하 소량만 권장 — 700W 기준 300g 2~3분·600g 5~7분(제조사 매뉴얼). 큰 덩어리는 나눠 해동하거나 냉장·찬물 해동으로.");
    }
    var warnings = extraWarnings.slice();
    if (refreeze) warnings.push(refreeze);
    if (dangerNote) warnings.push(dangerNote);
    var caution = extraWarnings.length ? extraWarnings[0] : "";
    var tips = (food.tips || []).slice();
    (data.tips || []).forEach(function (tp) { if (tp) tips.push(tp); });
    var presetId = defrostPresetOf(st);
    var presetLabel = "";
    var presets = defrostPresets().map(function (p) {
      var on = p.id === presetId;
      if (on) presetLabel = p.short || p.label;
      return { id: p.id, label: p.label, short: p.short || p.label, active: on };
    });
    var refreezeShort = method.id === "fridge"
      ? "냉장 해동 직후만 조리 전 재냉동 가능(USDA) — 국내 식품공전은 재냉동 금지 · 해동한 만큼 조리"
      : "조리 후에만 재냉동 가능(USDA) — 그냥 다시 얼리지 마세요";
    var comboLabel = food.name + " " + weightText + " · " + method.label;
    return {
      state: st, isEmpty: false,
      foodId: food.id, foodName: food.name, foodEmoji: food.emoji || "🧊", foodDesc: food.desc || "",
      groupId: food.group, groupLabel: grp ? grp.label : "",
      weight: st.weight, weightText: weightText,
      methodId: method.id, methodLabel: method.label, methodShort: method.short || method.label, methodEmoji: method.emoji || "",
      methodWhere: method.where || "", methodDesc: method.desc || "", methodBasis: method.basis || "",
      timeLo: t.lo, timeHi: t.hi, timeText: timeText, timeNote: method.basis || "",
      afterThaw: food.useAfter || "", cookTemp: food.cook || "",
      refreeze: refreeze, refreezeShort: refreezeShort, dangerNote: dangerNote,
      caution: caution, checklist: checklist, extraWarnings: extraWarnings, warnings: warnings, tips: tips,
      presets: presets, presetId: presetId, presetLabel: presetLabel,
      comboLabel: comboLabel
    };
  }
  function defrostText(result, url) {
    if (!result || result.isEmpty) return "";
    var lines = ["🧊 오늘수저 냉동 해동 가이드 — " + result.comboLabel];
    lines.push("• 예상 해동 시간: " + result.timeText + " (" + result.methodWhere + ")");
    lines.push("• 해동 후 냉장 보관: " + result.afterThaw + " 안에 조리 · 조리 기준 " + result.cookTemp);
    lines.push("• 재냉동: " + result.refreeze);
    (result.extraWarnings || []).forEach(function (w) { lines.push("• 주의: " + w); });
    lines.push("• 공통 주의: " + result.dangerNote);
    lines.push("• 안전 체크:");
    (result.checklist || []).forEach(function (c, i) { lines.push("  " + (i + 1) + ") " + c); });
    lines.push("• 팁: " + (result.tips || []).slice(0, 2).join(" "));
    lines.push("👉 " + (url || "https://today-food-pick.github.io/defrost-guide.html"));
    return lines.join("\n");
  }

  /* ---------- 36차 신규 — 전자레인지 와트(W) 시간 변환 (mwatt) ----------
     · MWATT_DATA의 출력 7종(600~1200W) × 분·초 입력으로
       기준 출력(포장) 시간을 내 전자레인지 출력으로 환산합니다.
     · 공식: 내 시간(초) = 기준 시간(초) × 기준 W ÷ 내 W (같은 열량 J = W × 초)
     · 반올림: 5초(기본)·10초 단위 Math.round — 결과는 최소 반올림 단위 이상.
     · 입력은 menuPicker.mwatt.v1 에 저장합니다. */
  function mwattData() { return (typeof window !== "undefined" && window.MWATT_DATA) || {}; }
  function mwattWattages() { return mwattData().wattages || []; }
  function mwattWattageByW(w) {
    var xs = mwattWattages(), n = Number(w);
    for (var i = 0; i < xs.length; i++) if (Number(xs[i].w) === n) return xs[i];
    return null;
  }
  function mwattRounds() { return mwattData().rounds || [{ sec: 5, label: "5초 단위" }, { sec: 10, label: "10초 단위" }]; }
  function mwattGroups() { return mwattData().groups || []; }
  function mwattGroupById(id) {
    var xs = mwattGroups();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function mwattPresets() { return mwattData().presets || []; }
  function mwattPresetById(id) {
    var xs = mwattPresets();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function mwattDefaults() { return mwattData().defaults || { fromW: 700, toW: 1000, minutes: 2, seconds: 30, round: 5 }; }
  function mwattLimits() {
    var l = mwattData().limits || {};
    return {
      minSec: Number(l.minSec) > 0 ? Number(l.minSec) : 10,
      maxSec: Number(l.maxSec) > 0 ? Number(l.maxSec) : 3600,
      minutesMax: Number(l.minutesMax) > 0 ? Number(l.minutesMax) : 60,
      roundOptions: (l.roundOptions && l.roundOptions.length) ? l.roundOptions.map(Number) : [5, 10]
    };
  }
  function mwattClampW(w, fallback) {
    var xs = mwattWattages();
    var n = Number(w);
    if (mwattWattageByW(n)) return n;
    var fb = Number(fallback);
    if (mwattWattageByW(fb)) return fb;
    return xs.length ? Number(xs[0].w) : 700;
  }
  function mwattDurText(sec) {
    var s = Math.max(0, Math.round(Number(sec) || 0));
    if (s < 60) return s + "초";
    if (s < 3600) {
      var m = Math.floor(s / 60), r = s % 60;
      return r ? m + "분 " + r + "초" : m + "분";
    }
    var h = Math.floor(s / 3600), mm = Math.round((s % 3600) / 60);
    if (mm === 60) { h += 1; mm = 0; }
    return mm ? h + "시간 " + mm + "분" : h + "시간";
  }
  function mwattTimeText(min, sec) { return mwattDurText((Number(min) || 0) * 60 + (Number(sec) || 0)); }
  function mwattConvertSec(sec, fromW, toW, roundSec) {
    var base = Math.max(0, Number(sec) || 0);
    var fw = Number(fromW) || 700, tw = Number(toW) || 700;
    var rs = Number(roundSec) > 0 ? Number(roundSec) : 5;
    var exact = tw > 0 ? base * fw / tw : base;
    var out = Math.round(exact / rs) * rs;
    if (out < rs) out = rs;
    return { exact: exact, out: out, roundSec: rs };
  }
  function mwattNormalize(raw) {
    var d = mwattDefaults();
    var s = raw || {};
    var fromW = mwattClampW(s.fromW == null ? d.fromW : s.fromW, d.fromW);
    var toW = mwattClampW(s.toW == null ? d.toW : s.toW, d.toW);
    var lim = mwattLimits();
    function intOf(v, fb) {
      var str = String(v == null ? "" : v).replace(/[^0-9-]/g, "");
      if (str === "" || str === "-") return fb;
      var n = Number(str);
      return isFinite(n) ? Math.round(n) : fb;
    }
    var min = intOf(s.minutes, Number(d.minutes) || 0);
    var sec = intOf(s.seconds, Number(d.seconds) || 0);
    if (min < 0) min = 0;
    if (min > lim.minutesMax) min = lim.minutesMax;
    if (sec < 0) sec = 0;
    if (sec > 59) sec = 59;
    var total = min * 60 + sec;
    if (total < lim.minSec) { min = 0; sec = lim.minSec; total = sec; }
    if (total > lim.maxSec) { min = Math.floor(lim.maxSec / 60); sec = lim.maxSec % 60; }
    var round = Number(s.round);
    if (lim.roundOptions.indexOf(round) === -1) round = lim.roundOptions.indexOf(Number(d.round)) > -1 ? Number(d.round) : lim.roundOptions[0];
    return { fromW: fromW, toW: toW, minutes: min, seconds: sec, round: round };
  }
  function mwattKeyOf(o) { return o ? [o.fromW, o.minutes, o.seconds].join("|") : ""; }
  function mwattPresetOf(st) {
    if (!st) return "";
    var n = mwattNormalize(st);
    var key = mwattKeyOf(n);
    var ps = mwattPresets();
    for (var i = 0; i < ps.length; i++) if (mwattKeyOf(ps[i]) === key) return ps[i].id;
    return "";
  }
  function mwattApplyPreset(id, keep) {
    var p = mwattPresetById(id);
    if (!p) return null;
    var base = keep || {};
    return mwattNormalize({ fromW: p.fromW, toW: base.toW, minutes: p.minutes, seconds: p.seconds, round: base.round });
  }
  function mwattCalc(raw) {
    var st = mwattNormalize(raw);
    var data = mwattData();
    var wf = mwattWattageByW(st.fromW), wt = mwattWattageByW(st.toW);
    if (!wf || !wt) return { state: st, isEmpty: true, presets: [], warnings: [], checklist: [], tips: [] };
    var inSec = st.minutes * 60 + st.seconds;
    var c = mwattConvertSec(inSec, st.fromW, st.toW, st.round);
    var outSec = c.out;
    var direction = st.toW > st.fromW ? "down" : (st.toW < st.fromW ? "up" : "same");
    var ratioPct = Math.round(st.toW / st.fromW * 100);
    var changePct = Math.abs(100 - ratioPct);
    var mult = st.toW / st.fromW;
    var multText = "×" + mult.toFixed(2);
    var deltaSec = outSec - inSec;
    var deltaText = deltaSec === 0 ? "그대로" : (Math.abs(deltaSec) + "초 " + (deltaSec < 0 ? "짧아져요" : "길어져요"));
    var inText = mwattDurText(inSec), outText = mwattDurText(outSec);
    var energyJ = inSec * st.fromW;
    var energyKj = Math.round(energyJ / 100) / 10;
    var presetId = mwattPresetOf(st);
    var presetLabel = "";
    var presets = mwattPresets().map(function (p) {
      var on = p.id === presetId;
      if (on) presetLabel = p.short || p.label;
      return { id: p.id, label: p.label, short: p.short || p.label, active: on };
    });
    var pobj = presetId ? mwattPresetById(presetId) : null;
    var grp = pobj ? mwattGroupById(pobj.group) : null;
    var fill = function (tpl) {
      return String(tpl == null ? "" : tpl)
        .replace(/\{fromW\}/g, String(st.fromW)).replace(/\{toW\}/g, String(st.toW))
        .replace(/\{pct\}/g, String(changePct)).replace(/\{inText\}/g, inText).replace(/\{outText\}/g, outText);
    };
    var dn = data.directionNotes || {};
    var warnings = [fill(dn[direction] || dn.same || "")];
    var ex = data.extraWarnings || {};
    if (outSec > 600 && ex.long) warnings.push(ex.long);
    if (outSec < 30 && ex.short) warnings.push(ex.short);
    if (data.note) warnings.push(data.note);
    var checklist = (data.checklist || []).map(fill);
    var tips = (data.tips || []).slice();
    return {
      state: st, isEmpty: false,
      fromW: st.fromW, toW: st.toW, fromLabel: wf.label, toLabel: wt.label,
      fromNote: wf.note || "", toNote: wt.note || "",
      minutes: st.minutes, seconds: st.seconds, inSec: inSec, inText: inText,
      exactSec: Math.round(c.exact * 10) / 10, outSec: outSec, outText: outText,
      round: st.round, roundLabel: st.round + "초 단위",
      direction: direction, ratioPct: ratioPct, changePct: changePct, multText: multText,
      deltaSec: deltaSec, deltaText: deltaText,
      energyJ: energyJ, energyKj: energyKj,
      energyText: comma(energyJ) + " J", energyKjText: (energyKj % 1 === 0 ? String(energyKj) : energyKj.toFixed(1)) + " kJ",
      presetId: presetId, presetLabel: presetLabel, presets: presets,
      groupId: pobj ? pobj.group : "", groupLabel: grp ? grp.label : "",
      caution: warnings[0] || "", warnings: warnings, checklist: checklist, tips: tips,
      comboLabel: wf.label + " " + inText + " → " + wt.label + " " + outText
    };
  }
  function mwattText(result, url) {
    if (!result || result.isEmpty) return "";
    var lines = ["⏱ 오늘수저 전자레인지 와트 변환 — " + result.comboLabel];
    lines.push("• 내 전자레인지: " + result.toLabel + " (포장 기준 " + result.fromLabel + " · 출력 " + result.ratioPct + "% · 시간 배율 " + result.multText + ")");
    lines.push("• 환산 시간: " + result.outText + " (" + result.roundLabel + " 반올림 · 정확히 " + result.exactSec + "초)");
    lines.push("• 차이: " + result.deltaText + " · 같은 열량 " + result.energyKjText + " (" + result.fromW + "W × " + result.inSec + "초)");
    lines.push("• 주의: " + result.caution);
    lines.push("• 공통: " + (mwattData().note || ""));
    lines.push("• 안전 체크:");
    (result.checklist || []).forEach(function (c, i) { lines.push("  " + (i + 1) + ") " + c); });
    lines.push("• 팁: " + (result.tips || []).slice(0, 2).join(" "));
    lines.push("👉 " + (url || "https://today-food-pick.github.io/microwave-watt.html"));
    return lines.join("\n");
  }

  /* ---------- 37차 신규 — 홈카페 원두·물 비율 계산기 (coffeebrew) ----------
     · COFFEEBREW_DATA의 추출 방식 6종 × 진하기 3종 × 입력 기준 3종(잔 수·원두 g·완성량 ml)으로
       원두(g) ↔ 물(ml) ↔ 얼음(g) 양과 분쇄도·물 온도·시간·블루밍·카페인을 계산합니다.
     · 비율 = 물(ml) ÷ 원두(g). 아이스 급랭(icedrip)은 뜨거운 물 + 얼음 합계가 물 총량이고
       뜨거운 물 60% + 얼음 40%로 나눕니다. 원두는 0.5g, 물은 5ml 단위로 반올림합니다.
     · 입력은 menuPicker.coffeebrew.v1 에 저장합니다. */
  function cbData() { return (typeof window !== "undefined" && window.COFFEEBREW_DATA) || {}; }
  function cbMethods() { return cbData().methods || []; }
  function cbMethodById(id) {
    var xs = cbMethods();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function cbStrengths() { return cbData().strengths || []; }
  function cbStrengthById(id) {
    var xs = cbStrengths();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function cbBases() {
    var xs = cbData().bases || [];
    if (xs.length) return xs;
    return [{ id: "servings", label: "잔 수로", short: "잔 수", unit: "잔" },
      { id: "beans", label: "원두(g)로", short: "원두 g", unit: "g" },
      { id: "yield", label: "완성량(ml)으로", short: "완성량 ml", unit: "ml" }];
  }
  function cbPresets() { return cbData().presets || []; }
  function cbPresetById(id) {
    var xs = cbPresets();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function cbDefaults() { return cbData().defaults || { method: "handdrip", strength: "normal", basis: "servings", servings: 1, beans: 15.5, yieldMl: 250 }; }
  function cbLimits() {
    var l = cbData().limits || {};
    function num(v, fb) { var n = Number(v); return (isFinite(n) && n > 0) ? n : fb; }
    return {
      servingsMin: num(l.servingsMin, 1), servingsMax: num(l.servingsMax, 6),
      beansMin: num(l.beansMin, 5), beansMax: num(l.beansMax, 200),
      yieldMin: num(l.yieldMin, 50), yieldMax: num(l.yieldMax, 3000)
    };
  }
  function cbNumOf(v, fb) {
    var str = String(v == null ? "" : v).replace(/[^0-9.-]/g, "");
    if (str === "" || str === "-" || str === ".") return fb;
    var n = Number(str);
    return isFinite(n) ? n : fb;
  }
  function cbBeansText(g) {
    var n = Math.round(Number(g) * 2) / 2;
    if (Math.abs(n - Math.round(n)) < 1e-9) return comma(Math.round(n)) + "g";
    return n.toFixed(1) + "g";
  }
  function cbRatioOf(m, strengthId) {
    var r = m && m.ratios ? Number(m.ratios[strengthId]) : 0;
    return r > 0 ? r : 16;
  }
  function cbRatioText(r) {
    var n = Math.round((Number(r) || 16) * 10) / 10;
    return "1:" + n;
  }
  function cbNormalize(raw) {
    var d = cbDefaults();
    var s = raw || {};
    var lim = cbLimits();
    var ms = cbMethods();
    var method = cbMethodById(s.method) ? s.method : (cbMethodById(d.method) ? d.method : (ms[0] ? ms[0].id : "handdrip"));
    var strength = cbStrengthById(s.strength) ? s.strength : (cbStrengthById(d.strength) ? d.strength : "normal");
    var bases = cbBases(), basis = s.basis, okBasis = false;
    for (var i = 0; i < bases.length; i++) if (bases[i].id === basis) okBasis = true;
    if (!okBasis) basis = (d.basis === "beans" || d.basis === "yield") ? d.basis : "servings";
    var servings = Math.round(cbNumOf(s.servings, Number(d.servings) || 1));
    if (servings < lim.servingsMin) servings = lim.servingsMin;
    if (servings > lim.servingsMax) servings = lim.servingsMax;
    var beans = Math.round(cbNumOf(s.beans, Number(d.beans) || 15.5) * 2) / 2;
    if (beans < lim.beansMin) beans = lim.beansMin;
    if (beans > lim.beansMax) beans = lim.beansMax;
    var yieldMl = Math.round(cbNumOf(s.yieldMl, Number(d.yieldMl) || 250) / 5) * 5;
    if (yieldMl < lim.yieldMin) yieldMl = lim.yieldMin;
    if (yieldMl > lim.yieldMax) yieldMl = lim.yieldMax;
    return { method: method, strength: strength, basis: basis, servings: servings, beans: beans, yieldMl: yieldMl };
  }
  function cbKeyOf(o) {
    if (!o) return "";
    var b = o.basis;
    return [o.method, o.strength, b, b === "beans" ? o.beans : (b === "yield" ? o.yieldMl : o.servings)].join("|");
  }
  function cbPresetOf(st) {
    if (!st) return "";
    var n = cbNormalize(st);
    var key = cbKeyOf(n);
    var ps = cbPresets();
    for (var i = 0; i < ps.length; i++) {
      var pn = cbNormalize(ps[i]);
      if (cbKeyOf(pn) === key) return ps[i].id;
    }
    return "";
  }
  function cbApplyPreset(id) {
    var p = cbPresetById(id);
    if (!p) return null;
    return cbNormalize(p);
  }
  function cbCalc(raw) {
    var st = cbNormalize(raw);
    var data = cbData();
    var m = cbMethodById(st.method);
    if (!m) return { state: st, isEmpty: true, steps: [], tips: [], warnings: [], presets: [], dilution: [] };
    var stg = cbStrengthById(st.strength) || { id: st.strength, label: st.strength, emoji: "" };
    var ratio = cbRatioOf(m, st.strength);
    var serveMl = Number(m.serveMl) > 0 ? Number(m.serveMl) : 250;
    var totalExact, beansExact;
    if (st.basis === "beans") { beansExact = st.beans; totalExact = beansExact * ratio; }
    else if (st.basis === "yield") { totalExact = st.yieldMl; beansExact = totalExact / ratio; }
    else { totalExact = st.servings * serveMl; beansExact = totalExact / ratio; }
    var beansG = Math.round(beansExact * 2) / 2;
    if (beansG < 0.5) beansG = 0.5;
    var waterMl = (st.basis === "beans") ? Math.max(5, Math.round(totalExact / 5) * 5) : Math.round(totalExact);
    var isIced = !!m.iced;
    var hotPct = Number(data.hotPct) > 0 ? Number(data.hotPct) : 0.6;
    var hotMl = isIced ? Math.round(waterMl * hotPct) : 0;
    var iceG = isIced ? (waterMl - hotMl) : 0;
    var bloomMl = m.bloom ? Math.round(beansG * 2) : 0;
    var brewHot = isIced ? hotMl : waterMl;
    var restMl = bloomMl > 0 ? Math.max(0, brewHot - bloomMl) : 0;
    var mgPerG = Number(data.mgPerGram) > 0 ? Number(data.mgPerGram) : 10;
    var rate = Number(m.caffeineRate) > 0 ? Number(m.caffeineRate) : 0.7;
    var caffeineMg = Math.round(beansG * mgPerG * rate);
    var limit = Number(data.dailyLimitMg) > 0 ? Number(data.dailyLimitMg) : 400;
    var caffeinePct = Math.round(caffeineMg / limit * 100);
    var caffeinePer100 = waterMl > 0 ? Math.round(caffeineMg / waterMl * 1000) / 10 : 0;
    var servingsApprox = Math.round(waterMl / serveMl * 10) / 10;
    var sRound = Math.round(servingsApprox);
    var servingsText = Math.abs(servingsApprox - sRound) < 0.05 ? (sRound + "잔") : ("약 " + servingsApprox.toFixed(1) + "잔");
    var dilution = [];
    if (m.coldbrew) {
      var ds = data.dilution || [{ ratio: 1, label: "1:1" }, { ratio: 2, label: "1:2" }, { ratio: 3, label: "1:3" }];
      dilution = ds.map(function (x) {
        var k = Number(x.ratio) || 1;
        return { ratio: x.label || ("1:" + k), k: k, concMl: serveMl, otherMl: serveMl * k, totalMl: serveMl * (1 + k), desc: x.desc || "" };
      });
    }
    var fill = function (tpl) {
      return String(tpl == null ? "" : tpl)
        .replace(/\{beans\}/g, cbBeansText(beansG).replace(/g$/, ""))
        .replace(/\{water\}/g, comma(waterMl))
        .replace(/\{hot\}/g, comma(hotMl))
        .replace(/\{ice\}/g, comma(iceG))
        .replace(/\{bloom\}/g, comma(bloomMl))
        .replace(/\{rest\}/g, comma(restMl))
        .replace(/\{temp\}/g, m.tempShort || m.temp || "")
        .replace(/\{ratio\}/g, cbRatioText(ratio))
        .replace(/\{cups\}/g, String(st.servings));
    };
    var warnings = [];
    if (m.caution) warnings.push(fill(m.caution));
    if (caffeineMg >= limit) {
      warnings.push("이 한 번에 카페인 약 " + comma(caffeineMg) + "mg — 성인 하루 최대 권고량(" + comma(limit) + "mg)을 넘어요. 나눠 마시고 임산부·청소년은 더 적게 드세요.");
    }
    var steps = (m.steps || []).map(fill);
    var tips = (m.tips || []).concat(data.commonTips || []);
    var presetId = cbPresetOf(st);
    var presets = cbPresets().map(function (p) {
      return { id: p.id, emoji: p.emoji || "", label: p.label, short: p.short || p.label, active: p.id === presetId };
    });
    var pobj = presetId ? cbPresetById(presetId) : null;
    return {
      state: st, isEmpty: false,
      methodId: m.id, methodName: m.name, methodShort: m.short || m.name, methodEmoji: m.emoji || "", methodDesc: m.desc || "",
      strengthId: stg.id, strengthLabel: stg.label, strengthShort: stg.short || stg.label, strengthEmoji: stg.emoji || "", strengthDesc: stg.desc || "",
      basis: st.basis,
      ratio: ratio, ratioText: cbRatioText(ratio),
      serveMl: serveMl, serveNote: m.serveNote || "",
      servings: st.servings, servingsApprox: servingsApprox, servingsText: servingsText,
      beansG: beansG, beansText: cbBeansText(beansG), beansInput: st.beans,
      waterMl: waterMl, waterText: comma(waterMl) + "ml",
      isIced: isIced, hotMl: hotMl, iceG: iceG, hotText: comma(hotMl) + "ml", iceText: comma(iceG) + "g",
      bloom: !!m.bloom, bloomMl: bloomMl, bloomText: bloomMl ? comma(bloomMl) + "ml" : "", restMl: restMl, restText: bloomMl ? comma(restMl) + "ml" : "",
      grind: m.grind || "", grindShort: m.grindShort || "", temp: m.temp || "", tempShort: m.tempShort || "",
      time: m.time || "", timeShort: m.timeShort || "",
      caffeineMg: caffeineMg, caffeinePct: caffeinePct, caffeinePer100: caffeinePer100,
      caffeineText: "약 " + comma(caffeineMg) + "mg",
      isColdbrew: !!m.coldbrew, dilution: dilution,
      presetId: presetId, presetLabel: pobj ? pobj.label : "", presetShort: pobj ? (pobj.short || pobj.label) : "", presets: presets,
      steps: steps, tips: tips, warnings: warnings,
      yieldInput: st.yieldMl,
      comboLabel: m.emoji + " " + (m.short || m.name) + " " + servingsText + " · " + stg.label + " " + cbRatioText(ratio) + " · 원두 " + cbBeansText(beansG) + " · 물 " + comma(waterMl) + "ml"
    };
  }
  function cbText(result, url) {
    if (!result || result.isEmpty) return "";
    var lines = ["☕ 오늘수저 커피 원두·물 비율 — " + result.methodShort + " · " + result.strengthLabel + " " + result.ratioText];
    lines.push("• 원두 " + result.beansText + " · 물 " + result.waterText + " (" + result.ratioText + ")" +
      (result.isIced ? " — 뜨거운 물 " + result.hotText + " + 얼음 " + result.iceText : "") +
      (result.bloom ? " · 블루밍 " + result.bloomText + " + 남은 물 " + result.restText : ""));
    lines.push("• 분쇄도 " + result.grind + " · 물 온도 " + result.temp + " · 시간 " + result.time);
    lines.push("• 예상 카페인 " + result.caffeineText + " (1일 " + comma(cbData().dailyLimitMg || 400) + "mg의 " + result.caffeinePct + "% · 100ml당 " + result.caffeinePer100 + "mg)");
    if (result.isColdbrew && result.dilution.length) {
      lines.push("• 희석(1잔 원액 " + result.serveMl + "ml): " + result.dilution.map(function (d) { return d.ratio + " → 물·우유 " + comma(d.otherMl) + "ml(총 " + comma(d.totalMl) + "ml)"; }).join(" · "));
    }
    lines.push("• 순서:");
    (result.steps || []).forEach(function (s, i) { lines.push("  " + (i + 1) + ") " + s); });
    if (result.warnings && result.warnings.length) lines.push("• 주의: " + result.warnings[0]);
    lines.push("• 팁: " + (result.tips || []).slice(0, 2).join(" "));
    lines.push("👉 " + (url || "https://today-food-pick.github.io/coffee-brew.html"));
    return lines.join("\n");
  }

  /* ---------- 38차 신규 — 파스타 면 계량·삶기 타이머 (pasta) ----------
     · PASTA_DATA의 면 9종 × 인원(1~6) × 스타일(보통 100g·넉넉히 125g·사이드 75g) × 익힘(알덴테·표준 +1분·부드럽게 +2분)
       × 물·소금 방식(전통 1L·1% / 바릴라 7g/L / 원팬 1:7)으로 건면(g)·물(ml)·소금(g·큰술)·삶기 시간(초)·
       예상 삶은 무게·소스 양(g)을 계산합니다.
     · 물은 10ml, 소금은 0.5g, 삶은 무게·소스는 5g 단위로 반올림합니다.
     · 입력은 menuPicker.pasta.v1 에 저장합니다. */
  function paData() { return (typeof window !== "undefined" && window.PASTA_DATA) || {}; }
  function paShapes() { return paData().shapes || []; }
  function paShapeById(id) {
    var xs = paShapes();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function paStyles() { return paData().styles || []; }
  function paStyleById(id) {
    var xs = paStyles();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function paDonenesses() { return paData().doneness || []; }
  function paDonenessById(id) {
    var xs = paDonenesses();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function paWaterModes() { return paData().waterModes || []; }
  function paWaterModeById(id) {
    var xs = paWaterModes();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function paPresets() { return paData().presets || []; }
  function paPresetById(id) {
    var xs = paPresets();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function paDefaults() { return paData().defaults || { shape: "spaghetti", servings: 2, style: "normal", doneness: "aldente", water: "traditional" }; }
  function paLimits() {
    var l = paData().limits || {};
    function num(v, fb) { var n = Number(v); return (isFinite(n) && n > 0) ? n : fb; }
    return { servingsMin: num(l.servingsMin, 1), servingsMax: num(l.servingsMax, 6) };
  }
  function paNumOf(v, fb) {
    var str = String(v == null ? "" : v).replace(/[^0-9.-]/g, "");
    if (str === "" || str === "-" || str === ".") return fb;
    var n = Number(str);
    return isFinite(n) ? n : fb;
  }
  function paNormalize(raw) {
    var d = paDefaults();
    var s = raw || {};
    var lim = paLimits();
    var ss = paShapes();
    var shape = paShapeById(s.shape) ? s.shape : (paShapeById(d.shape) ? d.shape : (ss[0] ? ss[0].id : "spaghetti"));
    var style = paStyleById(s.style) ? s.style : (paStyleById(d.style) ? d.style : "normal");
    var doneness = paDonenessById(s.doneness) ? s.doneness : (paDonenessById(d.doneness) ? d.doneness : "aldente");
    var water = paWaterModeById(s.water) ? s.water : (paWaterModeById(d.water) ? d.water : "traditional");
    var servings = Math.round(paNumOf(s.servings, Number(d.servings) || 2));
    if (servings < lim.servingsMin) servings = lim.servingsMin;
    if (servings > lim.servingsMax) servings = lim.servingsMax;
    return { shape: shape, servings: servings, style: style, doneness: doneness, water: water };
  }
  function paKeyOf(o) {
    if (!o) return "";
    return [o.shape, o.style, o.doneness, o.water, o.servings].join("|");
  }
  function paPresetOf(st) {
    if (!st) return "";
    var n = paNormalize(st);
    var key = paKeyOf(n);
    var ps = paPresets();
    for (var i = 0; i < ps.length; i++) if (paKeyOf(paNormalize(ps[i])) === key) return ps[i].id;
    return "";
  }
  function paApplyPreset(id) {
    var p = paPresetById(id);
    if (!p) return null;
    return paNormalize(p);
  }
  function paCookText(sec) {
    var s = Math.max(0, Math.round(Number(sec) || 0));
    var m = Math.floor(s / 60), r = s % 60;
    if (m <= 0) return r + "초";
    return r ? (m + "분 " + r + "초") : (m + "분");
  }
  function paGramsText(g) {
    var n = Math.round((Number(g) || 0) * 10) / 10;
    if (Math.abs(n - Math.round(n)) < 1e-9) return comma(Math.round(n)) + "g";
    return n.toFixed(1) + "g";
  }
  function paSaltText(g) {
    var n = Math.round((Number(g) || 0) * 10) / 10;
    if (Math.abs(n - Math.round(n)) < 1e-9) return comma(Math.round(n)) + "g";
    return n.toFixed(1) + "g";
  }
  function paTbspText(g) {
    var per = Number(paData().saltTbspG) > 0 ? Number(paData().saltTbspG) : 15;
    var n = Math.round(((Number(g) || 0) / per) * 10) / 10;
    return (Math.abs(n - Math.round(n)) < 1e-9 ? String(Math.round(n)) : n.toFixed(1)) + "큰술";
  }
  function paTspText(g) {
    var n = Math.round(((Number(g) || 0) / 5) * 10) / 10;
    return (Math.abs(n - Math.round(n)) < 1e-9 ? String(Math.round(n)) : n.toFixed(1)) + "작은술";
  }
  function paCalc(raw) {
    var st = paNormalize(raw);
    var data = paData();
    var sh = paShapeById(st.shape);
    if (!sh) return { state: st, isEmpty: true, steps: [], tips: [], warnings: [], presets: [], compare: [] };
    var style = paStyleById(st.style) || { id: st.style, label: st.style, short: st.style, emoji: "", perPersonG: 100, desc: "" };
    var done = paDonenessById(st.doneness) || { id: st.doneness, label: st.doneness, short: st.doneness, emoji: "", addMin: 0, desc: "" };
    var wm = paWaterModeById(st.water) || { id: st.water, label: st.water, short: st.water, emoji: "", mlPer100g: 1000, saltGPerL: 10, desc: "", note: "" };
    var perG = Number(style.perPersonG) > 0 ? Number(style.perPersonG) : 100;
    var dryG = Math.round(perG * st.servings);
    var wmL = Number(wm.mlPer100g) > 0 ? Number(wm.mlPer100g) : 1000;
    var waterMl = Math.max(100, Math.round(dryG * wmL / 100 / 10) * 10);
    var waterL = waterMl / 1000;
    var saltPerL = Number(wm.saltGPerL) >= 0 ? Number(wm.saltGPerL) : 10;
    var saltG = Math.round(waterL * saltPerL * 2) / 2;
    var baseMin = Number(sh.alDenteMin) > 0 ? Number(sh.alDenteMin) : 9;
    var addMin = Number(done.addMin) || 0;
    var cookMin = baseMin + addMin;
    var cookSec = Math.round(cookMin * 60);
    var factor = Number(sh.cookFactor) > 0 ? Number(sh.cookFactor) : 2.2;
    var cookedG = Math.round(dryG * factor / 5) * 5;
    var sf = Number(sh.sauceFactor) > 0 ? Number(sh.sauceFactor) : 1;
    if (style.id === "side") sf *= 0.85;
    var sauceStd = Math.round(dryG * sf / 5) * 5;
    var sauceLight = Math.round(dryG * sf * (Number(data.sauceLight) > 0 ? Number(data.sauceLight) : 0.7) / 5) * 5;
    var sauceRich = Math.round(dryG * sf * (Number(data.sauceRich) > 0 ? Number(data.sauceRich) : 1.4) / 5) * 5;
    var compare = paWaterModes().map(function (w) {
      var wml = Number(w.mlPer100g) > 0 ? Number(w.mlPer100g) : 1000;
      var w2 = Math.max(100, Math.round(dryG * wml / 100 / 10) * 10);
      var s2 = Math.round((w2 / 1000) * (Number(w.saltGPerL) >= 0 ? Number(w.saltGPerL) : 0) * 2) / 2;
      return { id: w.id, label: w.label, short: w.short || w.label, emoji: w.emoji || "", note: w.note || "", waterMl: w2, waterText: comma(w2) + "ml", saltG: s2, saltText: paSaltText(s2), active: w.id === wm.id };
    });
    var potL = Math.max(2, Math.ceil(waterL * 1.25));
    var warnings = [];
    if (sh.group === "fresh" && wm.id === "onepan") warnings.push("생면은 원팬 1:7보다 넉넉한 물(100g당 1L)에서 2~3분 짧게 끓이는 게 좋아요 — 물이 적으면 면이 서로 붙어요.");
    if (sh.group !== "fresh" && wm.id === "onepan") warnings.push("원팬 1:7은 물이 적어 전분이 진해져요 — 끓는 동안 자주 저어 붙지 않게 하고, 긴 면은 냄비가 좁으면 끓어넘칠 수 있어요.");
    if (st.servings >= 5) warnings.push("5~6인분은 물 " + comma(waterMl) + "ml예요 — 약 " + potL + "L 냄비를 쓰거나 두 번에 나눠 삶으세요.");
    if (sh.id === "capellini") warnings.push("카펠리니는 3분이면 익어요 — 면을 넣고 자리를 뜨지 말고 면이 풀리면 바로 건지세요.");
    if (sh.id === "fresh") warnings.push("생면은 2~3분이면 익어요. 건조 달걀 탈리아텔레(패키지)는 포장 표기 6~7분을 따르세요.");
    var fill = function (tpl) {
      return String(tpl == null ? "" : tpl)
        .replace(/\{shape\}/g, sh.short || sh.name || "")
        .replace(/\{drys\}/g, comma(dryG))
        .replace(/\{water\}/g, comma(waterMl) + "ml")
        .replace(/\{waterL\}/g, String(waterL) + "L")
        .replace(/\{salt\}/g, paSaltText(saltG))
        .replace(/\{saltTbsp\}/g, paTbspText(saltG))
        .replace(/\{saltTsp\}/g, paTspText(saltG))
        .replace(/\{cook\}/g, paCookText(cookSec))
        .replace(/\{cooked\}/g, comma(cookedG) + "g")
        .replace(/\{sauce\}/g, comma(sauceStd) + "g")
        .replace(/\{pot\}/g, "약 " + potL + "L 냄비");
    };
    var stepTpls = [
      "냄비에 물 {water}을 붓고 센 불로 끓여요 — " + (wm.id === "onepan" ? "원팬 1:7은 물이 적은 대신 전분이 진해요. 냄비는 넓게, 물이 끓으면 소금 {salt}(약 {saltTbsp} · {saltTsp})을 넣고 녹여요." : "물 1L당 건면 100g 기준이에요. 물이 끓으면 소금 {salt}(약 {saltTbsp} · {saltTsp})을 넣고 녹여요."),
      "물이 다시 힘차게 끓으면 건면 {drys}g을 넣고 1~2분간 잘 저어요 — 면이 서로 붙지 않게 해요." + (sh.group === "fresh" ? " 생면은 풀리기 시작하면 금방 익어요." : ""),
      "타이머를 켜고 " + cookMin + "분을 재요 — " + done.label + (addMin ? "(알덴테 " + baseMin + "분 + " + addMin + "분)" : "(포장 시간 기준)") + ". 끓는 물이 넘치지 않게 불을 조절하고 중간에 한 번 저어요.",
      "끝나기 1분 전에 한 가닥 건져 맛을 봐요 — 중심에 살짝 힘이 남았으면 불을 끄고, 아직 딱딱하면 30초~1분 더 끓여요.",
      "면수 한 국자(약 120ml)를 남기고 물기를 빼요 — 헹구지 말고 뜨거운 소스 " + fill("{sauce}") + "과 버무려요. 예상 삶은 무게는 약 " + fill("{cooked}") + "이에요."
    ];
    var steps = stepTpls.map(fill);
    var tips = [sh.tip || ""].filter(function (t) { return !!t; }).concat(data.commonTips || []);
    var presetId = paPresetOf(st);
    var pobj = presetId ? paPresetById(presetId) : null;
    var presets = paPresets().map(function (p) {
      return { id: p.id, emoji: p.emoji || "", label: p.label, short: p.short || p.label, active: p.id === presetId };
    });
    var cookText = paCookText(cookSec);
    return {
      state: st, isEmpty: false,
      shapeId: sh.id, shapeName: sh.name, shapeShort: sh.short || sh.name, shapeEmoji: sh.emoji || "",
      shapeGroup: sh.group || "long", shapeGroupLabel: sh.groupLabel || "", shapeBest: sh.best || "", shapeTip: sh.tip || "", shapeMaker: sh.maker || "",
      diameterMm: Number(sh.diameterMm) || 0,
      styleId: style.id, styleLabel: style.label, styleShort: style.short || style.label, styleEmoji: style.emoji || "", styleDesc: style.desc || "",
      donenessId: done.id, donenessLabel: done.label, donenessShort: done.short || done.label, donenessEmoji: done.emoji || "", donenessDesc: done.desc || "", addMin: addMin,
      waterId: wm.id, waterLabel: wm.label, waterShort: wm.short || wm.label, waterEmoji: wm.emoji || "", waterDesc: wm.desc || "", waterNote: wm.note || "",
      servings: st.servings, perPersonG: perG, dryG: dryG, dryText: comma(dryG) + "g",
      waterMl: waterMl, waterText: comma(waterMl) + "ml", waterL: waterL, waterLText: waterL + "L",
      saltG: saltG, saltText: paSaltText(saltG), saltTbspText: "약 " + paTbspText(saltG), saltTspText: "약 " + paTspText(saltG),
      alDenteMin: baseMin, cookMin: cookMin, cookSec: cookSec, cookText: cookText,
      cookedG: cookedG, cookedText: comma(cookedG) + "g",
      sauceStd: sauceStd, sauceStdText: comma(sauceStd) + "g", sauceLight: sauceLight, sauceLightText: comma(sauceLight) + "g", sauceRich: sauceRich, sauceRichText: comma(sauceRich) + "g",
      compare: compare, potL: potL, potText: "약 " + potL + "L 냄비",
      presetId: presetId, presetLabel: pobj ? pobj.label : "", presetShort: pobj ? (pobj.short || pobj.label) : "", presets: presets,
      steps: steps, tips: tips, warnings: warnings,
      timerLabel: sh.short + " " + cookText,
      comboLabel: sh.emoji + " " + (sh.short || sh.name) + " " + st.servings + "인분 · " + (style.short || style.label) + " · " + done.label + " " + cookText + " · 건면 " + comma(dryG) + "g"
    };
  }
  function paText(result, url) {
    if (!result || result.isEmpty) return "";
    var lines = ["🍝 오늘수저 파스타 계량·삶기 — " + result.shapeShort + " " + result.servings + "인분 · " + result.donenessLabel + " " + result.cookText];
    lines.push("• 건면 " + result.dryText + " (1인 " + comma(result.perPersonG) + "g × " + result.servings + "인분 · " + result.styleShort + ")");
    lines.push("• 물 " + result.waterText + " (" + result.waterShort + ") · 소금 " + result.saltText + " (" + result.saltTbspText + " · " + result.saltTspText + ")");
    lines.push("• 삶기 시간 " + result.cookText + " (알덴테 " + result.alDenteMin + "분" + (result.addMin ? " + " + result.addMin + "분" : "") + ") · 예상 삶은 무게 " + result.cookedText);
    lines.push("• 소스 " + result.sauceStdText + " (가볍게 " + result.sauceLightText + " · 넉넉히 " + result.sauceRichText + ") · 잘 어울리는 소스: " + result.shapeBest);
    lines.push("• 물·소금 비교: " + (result.compare || []).map(function (c) { return c.short + " 물 " + c.waterText + "·소금 " + c.saltText; }).join(" / "));
    lines.push("• 순서:");
    (result.steps || []).forEach(function (s, i) { lines.push("  " + (i + 1) + ") " + s); });
    if (result.warnings && result.warnings.length) lines.push("• 주의: " + result.warnings[0]);
    lines.push("• 팁: " + (result.tips || []).slice(0, 2).join(" "));
    lines.push("👉 " + (url || "https://today-food-pick.github.io/pasta-guide.html"));
    return lines.join("\n");
  }

  /* ---------- 39차 신규 — 피클·장아찌·소금물 염도 계산기 (pickle) ----------
     · PICKLE_DATA 의 세 계산기를 다룹니다.
         ① 피클 단촛물: 물:식초:설탕 비율 4종 × 식초 산도(5·6·10·15%) 보정 × 부재료(굵은소금·피클링 스파이스·월계수잎·통후추)
         ② 간장 장아찌: 간장:물:식초:설탕 비율 3종 × 재료 무게(100~3,000g) → 절임장 ml·g
         ③ 소금물 염도: 목표 염도(0.5~20%) × 물(ml) → 천일염·꽃소금(g·큰술), 소금 무게로 역산(염도 %)
     · 염도는 ‘소금(g) ÷ 물(g) × 100’으로 계산하고, 용액 전체(소금+물) 기준 염도도 함께 돌려줍니다.
     · 입력은 menuPicker.pickle.v1 에 저장합니다. */
  function pkData() { return (typeof window !== "undefined" && window.PICKLE_DATA) || {}; }
  function pkTabs() { return pkData().tabs || []; }
  function pkTabById(id) {
    var xs = pkTabs();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function pkPickleRatios() { return pkData().pickleRatios || []; }
  function pkPickleRatioById(id) {
    var xs = pkPickleRatios();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function pkAcids() { return pkData().acids || []; }
  function pkAcidByPct(pct) {
    var xs = pkAcids();
    for (var i = 0; i < xs.length; i++) if (Number(xs[i].pct) === Number(pct)) return xs[i];
    return null;
  }
  function pkJangRatios() { return pkData().jangRatios || []; }
  function pkJangRatioById(id) {
    var xs = pkJangRatios();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function pkSaltTypes() { return pkData().saltTypes || []; }
  function pkSalinityRanges() { return pkData().salinityRanges || []; }
  function pkSalinityRangeById(id) {
    var xs = pkSalinityRanges();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function pkPresets() { return pkData().presets || []; }
  function pkPresetById(id) {
    var xs = pkPresets();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function pkQuick() { return pkData().quick || {}; }
  function pkDefaults() {
    return pkData().defaults || { tab: "pickle", pRatio: "1:1:1", pWater: 200, pAcid: 5, jRatio: "1:1:1:1", jWeight: 1000, bReverse: false, bSalinity: 5, bWater: 1000, bSalt: 50 };
  }
  function pkLimits() {
    var l = pkData().limits || {};
    function num(v, fb) { var n = Number(v); return (isFinite(n) && n > 0) ? n : fb; }
    return {
      pWaterMin: num(l.pWaterMin, 100), pWaterMax: num(l.pWaterMax, 2000),
      jWeightMin: num(l.jWeightMin, 100), jWeightMax: num(l.jWeightMax, 3000),
      bWaterMin: num(l.bWaterMin, 100), bWaterMax: num(l.bWaterMax, 10000),
      bSalinityMin: num(l.bSalinityMin, 0.5), bSalinityMax: num(l.bSalinityMax, 20),
      bSaltMin: num(l.bSaltMin, 0.5), bSaltMax: num(l.bSaltMax, 1000)
    };
  }
  function pkNumOf(v, fb) {
    var str = String(v == null ? "" : v).replace(/[^0-9.-]/g, "");
    if (str === "" || str === "-" || str === ".") return fb;
    var n = Number(str);
    return isFinite(n) ? n : fb;
  }
  function pkRoundTo(n, step) {
    if (!(step > 0)) return Math.round(n);
    return Math.round(n / step) * step;
  }
  function pkNumStr(v) {
    var n = Math.round((Number(v) || 0) * 10) / 10;
    var neg = n < 0;
    n = Math.abs(n);
    var parts = String(n).split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (neg ? "-" : "") + parts.join(".");
  }
  function pkUnitText(v, unit) { return pkNumStr(v) + unit; }
  function pkTbspText(g, tbspG) {
    var per = Number(tbspG) > 0 ? Number(tbspG) : 15;
    return "약 " + pkNumStr(Math.round(((Number(g) || 0) / per) * 10) / 10) + "큰술";
  }
  function pkTspText(g, tspG) {
    var per = Number(tspG) > 0 ? Number(tspG) : 5;
    return "약 " + pkNumStr(Math.round(((Number(g) || 0) / per) * 10) / 10) + "작은술";
  }
  function pkNormalize(raw) {
    var d = pkDefaults();
    var s = raw || {};
    var lim = pkLimits();
    var tab = pkTabById(s.tab) ? s.tab : (pkTabById(d.tab) ? d.tab : "pickle");
    var pRatio = pkPickleRatioById(s.pRatio) ? s.pRatio : (pkPickleRatioById(d.pRatio) ? d.pRatio : (pkPickleRatios()[0] ? pkPickleRatios()[0].id : "1:1:1"));
    var pAcid = pkAcidByPct(s.pAcid) ? Number(s.pAcid) : (pkAcidByPct(d.pAcid) ? Number(d.pAcid) : 5);
    var pWater = Math.round(pkNumOf(s.pWater, Number(d.pWater) || 200));
    if (pWater < lim.pWaterMin) pWater = lim.pWaterMin;
    if (pWater > lim.pWaterMax) pWater = lim.pWaterMax;
    var jRatio = pkJangRatioById(s.jRatio) ? s.jRatio : (pkJangRatioById(d.jRatio) ? d.jRatio : (pkJangRatios()[0] ? pkJangRatios()[0].id : "1:1:1:1"));
    var jWeight = Math.round(pkNumOf(s.jWeight, Number(d.jWeight) || 1000));
    if (jWeight < lim.jWeightMin) jWeight = lim.jWeightMin;
    if (jWeight > lim.jWeightMax) jWeight = lim.jWeightMax;
    var bReverse = s.bReverse === true || s.bReverse === "true" || s.bReverse === 1 || s.bReverse === "1";
    var bSalinity = Math.round(pkNumOf(s.bSalinity, Number(d.bSalinity) || 5) * 10) / 10;
    if (bSalinity < lim.bSalinityMin) bSalinity = lim.bSalinityMin;
    if (bSalinity > lim.bSalinityMax) bSalinity = lim.bSalinityMax;
    var bWater = Math.round(pkNumOf(s.bWater, Number(d.bWater) || 1000));
    if (bWater < lim.bWaterMin) bWater = lim.bWaterMin;
    if (bWater > lim.bWaterMax) bWater = lim.bWaterMax;
    var bSalt = Math.round(pkNumOf(s.bSalt, Number(d.bSalt) || 50) * 10) / 10;
    if (bSalt < lim.bSaltMin) bSalt = lim.bSaltMin;
    if (bSalt > lim.bSaltMax) bSalt = lim.bSaltMax;
    return { tab: tab, pRatio: pRatio, pWater: pWater, pAcid: pAcid, jRatio: jRatio, jWeight: jWeight, bReverse: bReverse, bSalinity: bSalinity, bWater: bWater, bSalt: bSalt };
  }
  function pkPresetKey(p) {
    if (!p) return "";
    if (p.tab === "pickle") return ["pickle", p.pRatio, p.pWater, p.pAcid].join("|");
    if (p.tab === "jang") return ["jang", p.jRatio, p.jWeight].join("|");
    if (p.tab === "brine") return ["brine", p.bReverse ? "rev" : "fwd", p.bSalinity, p.bWater].join("|");
    return "";
  }
  function pkPresetOf(st) {
    if (!st) return "";
    var n = pkNormalize(st);
    var key = pkPresetKey(n);
    var ps = pkPresets();
    for (var i = 0; i < ps.length; i++) {
      if (pkPresetKey(pkNormalize(ps[i])) === key) return ps[i].id;
    }
    return "";
  }
  function pkApplyPreset(id) {
    var p = pkPresetById(id);
    if (!p) return null;
    var base = pkDefaults();
    var merged = {
      tab: p.tab, pRatio: p.pRatio != null ? p.pRatio : base.pRatio, pWater: p.pWater != null ? p.pWater : base.pWater, pAcid: p.pAcid != null ? p.pAcid : base.pAcid,
      jRatio: p.jRatio != null ? p.jRatio : base.jRatio, jWeight: p.jWeight != null ? p.jWeight : base.jWeight,
      bReverse: p.bReverse != null ? p.bReverse : false, bSalinity: p.bSalinity != null ? p.bSalinity : base.bSalinity, bWater: p.bWater != null ? p.bWater : base.bWater, bSalt: base.bSalt
    };
    var out = pkNormalize(merged);
    if (out.tab === "brine" && !out.bReverse) out.bSalt = Math.round((out.bWater * out.bSalinity / 100) * 2) / 2;
    return out;
  }
  function pkSalinityMatch(p, ranges) {
    var out = [];
    var xs = ranges || pkSalinityRanges();
    for (var i = 0; i < xs.length; i++) {
      if (p >= Number(xs[i].min) - 0.05 && p <= Number(xs[i].max) + 0.05) out.push(xs[i]);
    }
    return out;
  }
  function pkBrineTier(p) {
    if (p <= 2.5) return "low";
    if (p <= 7.5) return "mid";
    return "high";
  }

  function pkCalcPickle(st, data) {
    var ratio = pkPickleRatioById(st.pRatio) || pkPickleRatios()[0];
    if (!ratio) return null;
    var acid = pkAcidByPct(st.pAcid) || { pct: 5, label: "5% 표준", short: "5% 표준", emoji: "🍶" };
    var acidPct = Number(acid.pct) || 5;
    var std = Number(data.pickleVinegarStandard) > 0 ? Number(data.pickleVinegarStandard) : 5;
    var perL = data.picklePerL || {};
    var sugarD = Number(data.sugarDensity) > 0 ? Number(data.sugarDensity) : 0.85;
    var vegF = Number(data.pickleVegFactor) > 0 ? Number(data.pickleVegFactor) : 0.8;
    var water = st.pWater;
    var w = Number(ratio.water) || 1, v = Number(ratio.vinegar) || 1, s = Number(ratio.sugar) || 1;
    var vinegar5 = water * v / w;
    var vinegarMl = Math.max(1, Math.round(vinegar5 * std / acidPct));
    var extraWater = Math.max(0, Math.round(vinegar5 - vinegarMl));
    var waterTotal = water + extraWater;
    var sugarMl = Math.round(water * s / w);
    var sugarG = Math.round(sugarMl * sugarD);
    var totalLiquidMl = waterTotal + vinegarMl + sugarMl;
    var totalL = totalLiquidMl / 1000;
    var saltG = pkRoundTo(totalL * (Number(perL.saltG) || 12), 0.5);
    var spiceG = pkRoundTo(totalL * (Number(perL.spiceG) || 4), 0.5);
    var pepperG = pkRoundTo(totalL * (Number(perL.pepperG) || 2), 0.5);
    var bayEvery = Number(perL.bayEveryMl) || 500;
    var bayLeaves = Math.max(1, Math.ceil(totalLiquidMl / bayEvery));
    var vegG = Math.max(50, Math.round(totalLiquidMl * vegF / 10) * 10);
    var jarMl = Math.round((totalLiquidMl + vegG) / 50) * 50;
    var safe = vinegar5 >= water - 1e-9 && ratio.safe !== false;
    var acidShare = Math.round((vinegar5 / totalLiquidMl) * 1000) / 10;   /* 완성 절임물의 5% 식초 비율(%) */
    var tier = safe ? "ok" : "caution";
    var warnings = [];
    if (!safe) warnings.push("물이 식초보다 많은 비율(물 " + pkNumStr(water) + "ml : 식초 " + pkNumStr(vinegar5) + "ml)이에요 — 산도가 낮아 상온 병조림에는 안전하지 않아요. 반드시 냉장 보관하고 2주 안에 드세요.");
    if (acidPct > std) warnings.push("식초 산도 " + acidPct + "% 기준으로 " + std + "% 기준 양의 " + pkNumStr(Math.round(std / acidPct * 100) / 100) + "배만 넣고 물 " + pkNumStr(extraWater) + "ml를 보충했어요 — 라벨의 산도를 꼭 확인하세요.");
    if (totalLiquidMl > 1500) warnings.push("절임물이 " + pkNumStr(totalLiquidMl) + "ml로 1.5L가 넘어요 — 큰 병은 열탕 소독이 어려우니 작은 병에 나눠 담으세요.");
    if (ratio.id === "1:1:2") warnings.push("설탕을 두 배로 넣은 새콤달콤 비율이에요 — 단맛이 강하니 취향에 맞게 설탕을 1:1:1로 줄여도 좋아요.");
    var saltTbsp = pkTbspText(saltG, 12);
    var compare = pkPickleRatios().map(function (r) {
      var rv = water * (Number(r.vinegar) || 1) / (Number(r.water) || 1);
      var rvMl = Math.max(1, Math.round(rv * std / acidPct));
      var rsMl = Math.round(water * (Number(r.sugar) || 1) / (Number(r.water) || 1));
      var rTotal = water + Math.max(0, Math.round(rv - rvMl)) + rvMl + rsMl;
      var rSafe = rv >= water - 1e-9 && r.safe !== false;
      return {
        id: r.id, k: (r.emoji ? r.emoji + " " : "") + (r.short || r.name || r.id),
        amt: "식초 " + pkNumStr(rvMl) + "ml · 설탕 " + pkNumStr(Math.round(rsMl * sugarD)) + "g",
        note: (rSafe ? "안전(식초 ≥ 물)" : "냉장 전용(식초 < 물)") + " · 절임물 " + pkNumStr(rTotal) + "ml · " + (r.best || ""),
        active: r.id === ratio.id
      };
    });
    var stepTpls = [
      "채소는 깨끗이 씻어 물기를 완전히 털어내요. 오이는 꽃이 달렸던 끝쪽을 1/16인치(약 1.5mm) 잘라내요 — 꽃의 효소가 피클을 물러지게 해요.",
      "유리병과 뚜껑은 끓는 물에 10분간 열탕 소독하고 물기를 말려요.",
      "냄비에 물 " + pkNumStr(waterTotal) + "ml와 설탕 " + pkNumStr(sugarG) + "g(약 " + pkNumStr(sugarMl) + "ml)을 넣고 설탕이 녹을 때까지 끓인 뒤 불을 끄고 식초 " + pkNumStr(vinegarMl) + "ml를 넣어요 — 식초는 오래 끓이면 향이 날아가요." + (acidPct > std ? " (" + acidPct + "% 식초는 5% 기준 " + pkNumStr(Math.round(vinegar5)) + "ml에서 줄이고 물 " + pkNumStr(extraWater) + "ml를 더했어요.)" : ""),
      "소독한 병에 채소 약 " + pkNumStr(vegG) + "g을 꽉 차게 담고 절임물을 재료가 잠기도록 가득 부어요. 채소가 떠오르면 소독한 작은 접시·비닐로 눌러요.",
      "뚜껑을 닫아 한 김 식힌 뒤 냉장고에 넣어요 — 2~3일 뒤부터 먹을 수 있어요. " + (ratio.shelf || "") + ". 남은 절임물은 2~3cm 위까지 채워 두세요."
    ];
    var tips = [
      "굵은소금 " + pkNumStr(saltG) + "g(" + saltTbsp + ") · 피클링 스파이스 " + pkNumStr(spiceG) + "g · 월계수잎 " + bayLeaves + "장 · 통후추 " + pkNumStr(pepperG) + "g은 절임물 1L 기준(굵은소금 12g · 스파이스 4g · 통후추 2g · 월계수잎 1장/500ml)으로 자동 계량했어요.",
      "5% 식초가 기준이에요 — 2배 식초(10%)는 절반만 넣고 물 절반, 3배 식초(15%)는 1/3만 넣고 물 2/3를 채워요.",
      "덜 시게 하고 싶으면 식초를 줄이지 말고 설탕을 늘리세요 (NCHFP·OSU Extension).",
      "설탕은 부피(컵) 비율을 1ml≈0.85g으로 무게 환산했어요 — 저울이 있으면 g으로 재는 게 정확해요."
    ].concat(data.commonTips || []);
    var facts = [
      { k: "💧 물", v: pkUnitText(waterTotal, "ml"), s: acidPct > std ? ("처음 물 " + pkNumStr(water) + "ml + 산도 보정 " + pkNumStr(extraWater) + "ml") : ("물 " + pkNumStr(water) + "ml 기준") },
      { k: "🍶 식초", v: pkUnitText(vinegarMl, "ml"), s: acidPct === std ? (std + "% 기준") : (acidPct + "% 기준 · 5% 환산 " + pkUnitText(Math.round(vinegar5), "ml")) },
      { k: "🍯 설탕", v: pkUnitText(sugarG, "g"), s: pkNumStr(sugarMl) + "ml · 1ml≈0.85g" },
      { k: "🧂 부재료", v: "굵은소금 " + pkUnitText(saltG, "g"), s: "스파이스 " + pkNumStr(spiceG) + "g · 월계수잎 " + bayLeaves + "장 · 통후추 " + pkNumStr(pepperG) + "g" },
      { k: "🥒 재료·병", v: "재료 약 " + pkUnitText(vegG, "g"), s: "유리병 약 " + pkUnitText(jarMl, "ml") + " · 절임물 " + pkUnitText(totalLiquidMl, "ml") },
      { k: "🗓 보관", v: safe ? (ratio.id === "1:1:1" || ratio.id === "1:1:2" ? "냉장 약 2주" : "냉장 보관") : "냉장 2주 이내", s: safe ? "식초 ≥ 물 · 안전 비율 통과" : "식초 < 물 · 상온 병조림 금지" }
    ];
    return {
      tab: "pickle", tabLabel: "피클 단촛물", tabEmoji: "🥒", isEmpty: false,
      ratioId: ratio.id, ratioName: ratio.name, ratioShort: ratio.short || ratio.name, ratioDesc: ratio.desc || "", ratioBest: ratio.best || "",
      acidPct: acidPct, acidShort: acid.short || acid.label, acidLabel: acid.label, acidNote: acid.note || "",
      pWater: water, waterTotalMl: waterTotal, extraWaterMl: extraWater, vinegar5Ml: Math.round(vinegar5), vinegarMl: vinegarMl,
      sugarMl: sugarMl, sugarG: sugarG, totalLiquidMl: totalLiquidMl, acidShare: acidShare,
      saltG: saltG, saltTbspText: saltTbsp, spiceG: spiceG, pepperG: pepperG, bayLeaves: bayLeaves,
      vegG: vegG, jarMl: jarMl, safe: safe,
      kicker: "🥒 수제 피클 단촛물 · " + (ratio.name || ratio.id) + " · 식초 " + acidPct + "%",
      mainLine: "물 " + pkNumStr(waterTotal) + "ml · 식초 " + pkNumStr(vinegarMl) + "ml · 설탕 " + pkNumStr(sugarG) + "g",
      subLines: [
        "굵은소금 " + pkNumStr(saltG) + "g · 피클링 스파이스 " + pkNumStr(spiceG) + "g · 월계수잎 " + bayLeaves + "장 · 통후추 " + pkNumStr(pepperG) + "g",
        "재료 약 " + pkNumStr(vegG) + "g · 유리병 약 " + pkNumStr(jarMl) + "ml · " + (safe ? "식초 ≥ 물 안전 비율" : "식초 < 물 냉장 전용")
      ],
      facts: facts,
      compareTitle: "단촛물 비율 4종 비교", compareSub: "물 " + pkNumStr(water) + "ml 기준 · 식초 " + acidPct + "% 보정 · 지금 고른 비율 강조",
      compare: compare,
      stepsTitle: (ratio.short || ratio.name) + " 단촛물 담그기", stepsSub: "5단계 · 절임물 " + pkNumStr(totalLiquidMl) + "ml",
      steps: stepTpls, warnings: warnings,
      tipsTitle: "피클 부재료·식초 산도 팁", tipsSub: "절임물 1L 기준", tips: tips,
      coupangGroup: "pickle", coupangTier: tier,
      comboLabel: "🥒 피클 단촛물 · " + (ratio.short || ratio.name) + " · 물 " + pkNumStr(waterTotal) + "ml · 식초 " + pkNumStr(vinegarMl) + "ml · 설탕 " + pkNumStr(sugarG) + "g"
    };
  }

  function pkCalcJang(st, data) {
    var ratio = pkJangRatioById(st.jRatio) || pkJangRatios()[0];
    if (!ratio) return null;
    var soyD = Number(data.soyDensity) > 0 ? Number(data.soyDensity) : 1.15;
    var vinD = Number(data.vinegarDensity) > 0 ? Number(data.vinegarDensity) : 1;
    var watD = Number(data.waterDensity) > 0 ? Number(data.waterDensity) : 1;
    var sugarD = Number(data.sugarDensity) > 0 ? Number(data.sugarDensity) : 0.85;
    var perKg = Number(data.jangBrinePerKgMl) > 0 ? Number(data.jangBrinePerKgMl) : 800;
    var weight = st.jWeight;
    var brineTotal = Math.max(50, Math.round(weight * perKg / 1000 / 10) * 10);
    var so = Number(ratio.soy) || 1, wa = Number(ratio.water) || 1, vi = Number(ratio.vinegar) || 1, su = Number(ratio.sugar) || 1;
    var sum = so + wa + vi + su;
    var unit = brineTotal / sum;
    var soyMl = Math.round(unit * so), waterMl = Math.round(unit * wa), vinegarMl = Math.round(unit * vi), sugarMl = Math.round(unit * su);
    var soyG = Math.round(soyMl * soyD), waterG = Math.round(waterMl * watD), vinegarG = Math.round(vinegarMl * vinD), sugarG = Math.round(sugarMl * sugarD);
    var soyPct = Math.round(so / sum * 100);
    var tier = soyPct >= 35 ? "salty" : (soyPct <= 22 ? "low" : "normal");
    var warnings = [];
    if (tier === "low") warnings.push("간장 비중이 " + soyPct + "%로 낮은 저염 장아찌예요 — 산도·염도가 낮아 보툴리눔균이 자랄 수 있어요. 반드시 냉장 보관하고 1~2주 안에 드세요. 밀봉 상온 보관 금지.");
    if (tier === "salty") warnings.push("간장 비중이 " + soyPct + "%로 짠 편이에요 — 먹기 전 물에 가볍게 헹구거나 양을 줄여 드세요.");
    if (weight > 2000) warnings.push("재료가 " + pkNumStr(weight) + "g으로 2kg이 넘어요 — 절임장을 한 번에 끓이기 어려우면 나눠서 끓여 부으세요.");
    var compare = pkJangRatios().map(function (r) {
      var rs = (Number(r.soy) || 1) + (Number(r.water) || 1) + (Number(r.vinegar) || 1) + (Number(r.sugar) || 1);
      var ru = brineTotal / rs;
      var rSoy = Math.round(ru * (Number(r.soy) || 1));
      var rSug = Math.round(Math.round(ru * (Number(r.sugar) || 1)) * sugarD);
      var pct = Math.round((Number(r.soy) || 1) / rs * 100);
      return {
        id: r.id, k: (r.emoji ? r.emoji + " " : "") + (r.short || r.name || r.id),
        amt: "간장 " + pkNumStr(rSoy) + "ml · 설탕 " + pkNumStr(rSug) + "g",
        note: "간장 비중 " + pct + "% · " + (r.level === "저염" ? "냉장 전용·1~2주" : (r.level === "짠맛" ? "짠맛·오래 보관" : "기본")) + " · " + (r.best || ""),
        active: r.id === ratio.id
      };
    });
    var steps = [
      "양파·오이·고추·마늘·깻잎은 씻어 물기를 완전히 닦아요 — 물기가 남으면 상해요.",
      "유리병과 뚜껑은 끓는 물에 10분간 열탕 소독하고 물기를 말려요.",
      "냄비에 간장 " + pkNumStr(soyMl) + "ml · 물 " + pkNumStr(waterMl) + "ml · 설탕 " + pkNumStr(sugarG) + "g을 넣고 한 번 끓여요. 불을 끄고 식초 " + pkNumStr(vinegarMl) + "ml를 넣어요 — 식초는 마지막에 넣어야 향이 날아가지 않아요.",
      "소독한 병에 재료 약 " + pkNumStr(weight) + "g을 담고 한 김 식힌 절임장을 부어요. 재료가 떠오르면 무거운 접시로 눌러요.",
      "실온에서 하루 두었다가 냉장고로 옮겨 3~4일 뒤부터 먹어요. " + (ratio.shelf || "") + "."
    ];
    var tips = [
      "간장은 진간장·양조간장이 기본이에요 — 국간장은 짜고 색이 옅어 장아찌에 맞지 않아요.",
      "설탕은 단맛뿐 아니라 보존 역할도 해요 — 너무 줄이면 오래 못 가요.",
      "재료 무게의 0.8배를 절임장 양으로 잡았어요 (" + pkNumStr(weight) + "g → " + pkNumStr(brineTotal) + "ml). 재료가 숨이 죽으면 절임장이 더 들어가요.",
      "절임장을 다시 끓여 식혀 붓으면 부족한 병을 채우거나 재사용할 수 있어요 — 단, 한 번 쓴 절임장은 한 번만.",
      "마늘·기름 절임은 냉장 필수, 기름에 담근 마늘은 냉장 4일 안에 드세요(CDC·NCHFP)."
    ].concat(data.commonTips || []);
    var facts = [
      { k: "🍶 간장", v: pkUnitText(soyMl, "ml"), s: "약 " + pkUnitText(soyG, "g") + " · 진간장 기준" },
      { k: "💧 물", v: pkUnitText(waterMl, "ml"), s: "약 " + pkUnitText(waterG, "g") },
      { k: "🥫 식초", v: pkUnitText(vinegarMl, "ml"), s: "약 " + pkUnitText(vinegarG, "g") + " · 5% 기준" },
      { k: "🍯 설탕", v: pkUnitText(sugarG, "g"), s: pkNumStr(sugarMl) + "ml · 1ml≈0.85g" },
      { k: "🧅 재료·절임장", v: "재료 " + pkUnitText(weight, "g"), s: "절임장 약 " + pkUnitText(brineTotal, "ml") + " · 재료의 0.8배" },
      { k: "🧂 간장 비중", v: soyPct + "%", s: tier === "low" ? "저염 · 냉장 1~2주" : (tier === "salty" ? "짠맛 · 냉장 2~3개월" : "보통 · 냉장 1~2개월") }
    ];
    return {
      tab: "jang", tabLabel: "간장 장아찌", tabEmoji: "🧅", isEmpty: false,
      ratioId: ratio.id, ratioName: ratio.name, ratioShort: ratio.short || ratio.name, ratioDesc: ratio.desc || "", ratioBest: ratio.best || "",
      jWeight: weight, brineTotalMl: brineTotal, soyMl: soyMl, soyG: soyG, waterMl: waterMl, waterG: waterG, vinegarMl: vinegarMl, vinegarG: vinegarG,
      sugarMl: sugarMl, sugarG: sugarG, soyPct: soyPct,
      kicker: "🧅 간장 장아찌 · " + (ratio.name || ratio.id) + " · 간장 비중 " + soyPct + "%",
      mainLine: "간장 " + pkNumStr(soyMl) + "ml · 물 " + pkNumStr(waterMl) + "ml · 식초 " + pkNumStr(vinegarMl) + "ml · 설탕 " + pkNumStr(sugarG) + "g",
      subLines: [
        "재료 " + pkNumStr(weight) + "g → 절임장 약 " + pkNumStr(brineTotal) + "ml (무게 환산: 간장 " + pkNumStr(soyG) + "g · 설탕 " + pkNumStr(sugarG) + "g · 식초 " + pkNumStr(vinegarG) + "g · 물 " + pkNumStr(waterG) + "g)",
        (ratio.shelf || "") + " · " + (ratio.best || "")
      ],
      facts: facts,
      compareTitle: "장아찌 비율 3종 비교", compareSub: "재료 " + pkNumStr(weight) + "g 기준 · 지금 고른 비율 강조",
      compare: compare,
      stepsTitle: (ratio.short || ratio.name) + " 절임장 만들기", stepsSub: "5단계 · 절임장 " + pkNumStr(brineTotal) + "ml",
      steps: steps, warnings: warnings,
      tipsTitle: "간장 장아찌 팁", tipsSub: "간장·설탕·보관", tips: tips,
      coupangGroup: "jang", coupangTier: tier,
      comboLabel: "🧅 간장 장아찌 · " + (ratio.short || ratio.name) + " · 재료 " + pkNumStr(weight) + "g · 간장 " + pkNumStr(soyMl) + "ml · 물 " + pkNumStr(waterMl) + "ml · 식초 " + pkNumStr(vinegarMl) + "ml · 설탕 " + pkNumStr(sugarG) + "g"
    };
  }

  function pkCalcBrine(st, data) {
    var water = st.bWater;
    var reverse = !!st.bReverse;
    var saltG, pWaterPct, pSolPct;
    if (reverse) {
      saltG = Math.round(st.bSalt * 10) / 10;
      pWaterPct = Math.round((saltG / water * 100) * 10) / 10;
      pSolPct = Math.round((saltG / (water + saltG) * 100) * 10) / 10;
    } else {
      var sal = Number(st.bSalinity) || 5;
      saltG = Math.round((water * sal / 100) * 2) / 2;
      pWaterPct = Math.round((saltG / water * 100) * 10) / 10;
      pSolPct = Math.round((saltG / (water + saltG) * 100) * 10) / 10;
    }
    var types = pkSaltTypes();
    var solar = types[0] || { name: "천일염(굵은)", short: "천일염", tbspG: 12, nacl: "70~85%" };
    var flower = types[1] || { name: "꽃소금(고운)", short: "꽃소금", tbspG: 15, nacl: "88% 이상" };
    var solarTbspG = Number(solar.tbspG) || 12, flowerTbspG = Number(flower.tbspG) || 15;
    var solarTbsp = Math.round((saltG / solarTbspG) * 10) / 10;
    var flowerTbsp = Math.round((saltG / flowerTbspG) * 10) / 10;
    var matches = pkSalinityMatch(pWaterPct);
    var rangeLabels = matches.map(function (r) { return r.label; });
    var rangeLabel = rangeLabels.length ? rangeLabels.join(" · ") : "해당 구간 없음";
    var timeText = matches.length ? matches.map(function (r) { return r.time; }).join(" / ") : "용도에 맞게 조절";
    var tier = pkBrineTier(pWaterPct);
    var warnings = [];
    if (pWaterPct < 1) warnings.push("1% 미만은 간이 거의 배지 않아요 — 밑간용으로는 조금 더 넣어 보세요.");
    if (pWaterPct > 15) warnings.push("15%를 넘는 소금물은 절임·발효 저장용이에요 — 그대로 마시거나 밑간용으로 쓰지 마세요.");
    if (matches.some(function (r) { return r.id === "brine" || r.id === "fish" || r.id === "meat"; })) warnings.push("고기·생선 소금물은 반드시 냉장(4°C 이하)에서 재우고, 쓴 소금물은 다시 쓰지 말고 버려요.");
    if (matches.some(function (r) { return r.id === "cabbage"; })) warnings.push("배추 절임은 10~12% 소금물에 약 12~20시간이에요 — 절인 뒤 3번 씻고 2~3시간 물을 빼요 (배추 1포기 2.5~3kg에 물 2L·소금 200g = 10%).");
    if (reverse) warnings.push("소금 무게로 역산했어요 — 염도는 소금 ÷ 물 × 100(물 대비) 기준이고, 소금까지 포함한 용액 전체 기준은 " + pkNumStr(pSolPct) + "%예요.");
    var compare = pkSalinityRanges().map(function (r) {
      var saltLo = Math.round(water * r.min / 100 * 10) / 10;
      var saltHi = Math.round(water * r.max / 100 * 10) / 10;
      var active = pWaterPct >= Number(r.min) - 0.05 && pWaterPct <= Number(r.max) + 0.05;
      return {
        id: r.id, k: (r.emoji ? r.emoji + " " : "") + r.label + " (" + r.note + ")",
        amt: "물 " + pkNumStr(water) + "ml에 소금 " + pkNumStr(saltLo) + "~" + pkNumStr(saltHi) + "g",
        note: r.use + " · " + r.time,
        active: active
      };
    });
    var steps = [
      "물 " + pkNumStr(water) + "ml를 계량해 그릇에 담아요 (물 1ml ≈ 1g).",
      "소금 " + pkNumStr(saltG) + "g을 넣고 완전히 녹을 때까지 저어요 — 잘 안 녹으면 소금물이 끓지 않게 살짝 데워 녹인 뒤 완전히 식혀요.",
      "완성된 소금물은 물 대비 " + pkNumStr(pWaterPct) + "% · 용액 전체(염도계) 기준 " + pkNumStr(pSolPct) + "%예요.",
      "용도: " + rangeLabel + " — " + timeText + ".",
      "쓴 소금물은 다시 쓰지 말고 버려요 — 고기·생선은 반드시 냉장에서 재워요."
    ];
    var tips = [
      "염도 = 소금(g) ÷ 물(g) × 100으로 계산했어요. 염도계는 소금을 포함한 용액 전체 기준이라 조금 낮게 나와요 (" + pkNumStr(pWaterPct) + "% → " + pkNumStr(pSolPct) + "%).",
      "소금 1큰술은 계량스푼(15ml) 기준 천일염 약 " + pkNumStr(solarTbspG) + "g · 꽃소금 약 " + pkNumStr(flowerTbspG) + "g이에요. 밥숟가락(10~12ml)은 더 적게 들어가니 저울(g)로 재는 게 정확해요.",
      "소금 종류를 바꾸면 같은 무게라도 짠맛이 달라요 — 천일염은 염화나트륨 " + (solar.nacl || "70~85%") + ", 꽃소금·정제염은 " + (flower.nacl || "88% 이상") + "이에요.",
      "고기 브라이닝은 USDA FSIS 기준 물 1갤런에 소금 3/4컵 ≈ 5.7%예요 — 닭가슴살은 3~5%에서 냉장 30분~1시간이면 충분해요.",
      "배추 절임은 10~12% 소금물이 표준이에요 — 배추 무게의 2배 물에 물 무게의 10% 소금(배추 5포기·물 12L·소금 1.2kg)."
    ].concat(data.commonTips || []);
    var facts = [
      { k: "💧 물", v: pkUnitText(water, "ml"), s: "물 1ml ≈ 1g" },
      { k: "🧂 소금", v: pkUnitText(saltG, "g"), s: "물 대비 " + pkNumStr(pWaterPct) + "% · 용액 기준 " + pkNumStr(pSolPct) + "%" },
      { k: "🌊 천일염", v: pkUnitText(saltG, "g"), s: "약 " + pkNumStr(solarTbsp) + "큰술 (1큰술≈" + solarTbspG + "g)" },
      { k: "🌸 꽃소금", v: pkUnitText(saltG, "g"), s: "약 " + pkNumStr(flowerTbsp) + "큰술 (1큰술≈" + flowerTbspG + "g)" },
      { k: "📏 염도(용액 기준)", v: pkNumStr(pSolPct) + "%", s: "염도계가 읽는 값 · 물 대비 " + pkNumStr(pWaterPct) + "%" },
      { k: "🍽 용도", v: rangeLabels.length ? rangeLabels[0] : "직접 정한 농도", s: rangeLabels.length > 1 ? rangeLabels.slice(1).join(" · ") : timeText }
    ];
    var mainLine = reverse
      ? "물 대비 " + pkNumStr(pWaterPct) + "% · 용액 기준 " + pkNumStr(pSolPct) + "%"
      : "소금 " + pkNumStr(saltG) + "g (천일염 " + pkNumStr(solarTbsp) + "큰술 · 꽃소금 " + pkNumStr(flowerTbsp) + "큰술)";
    return {
      tab: "brine", tabLabel: "소금물 염도", tabEmoji: "🧂", isEmpty: false,
      reverse: reverse, waterMl: water, saltG: saltG, salinity: pWaterPct, pWaterPct: pWaterPct, pSolPct: pSolPct,
      solarTbsp: solarTbsp, flowerTbsp: flowerTbsp, solarTbspG: solarTbspG, flowerTbspG: flowerTbspG,
      rangeLabels: rangeLabels, rangeLabel: rangeLabel, timeText: timeText,
      kicker: reverse ? ("🧂 소금물 역산 · 소금 " + pkNumStr(saltG) + "g + 물 " + pkNumStr(water) + "ml") : ("🧂 소금물 " + pkNumStr(pWaterPct) + "% · 물 " + pkNumStr(water) + "ml"),
      mainLine: mainLine,
      subLines: [
        "천일염 " + pkNumStr(saltG) + "g ≈ " + pkNumStr(solarTbsp) + "큰술 · 꽃소금 " + pkNumStr(saltG) + "g ≈ " + pkNumStr(flowerTbsp) + "큰술 · 염도계 기준 " + pkNumStr(pSolPct) + "%",
        "용도: " + rangeLabel + " · " + timeText
      ],
      facts: facts,
      compareTitle: "용도별 소금물 염도 6구간", compareSub: "물 " + pkNumStr(water) + "ml 기준 · 지금 농도가 드는 구간 강조",
      compare: compare,
      stepsTitle: "소금물 만들기", stepsSub: "5단계 · 물 대비 " + pkNumStr(pWaterPct) + "%",
      steps: steps, warnings: warnings,
      tipsTitle: "염도·소금 계량 팁", tipsSub: "물 대비 % vs 용액 기준", tips: tips,
      coupangGroup: "brine", coupangTier: tier,
      comboLabel: "🧂 소금물 염도 · 물 " + pkNumStr(water) + "ml · 소금 " + pkNumStr(saltG) + "g · 물 대비 " + pkNumStr(pWaterPct) + "% (용액 " + pkNumStr(pSolPct) + "%)"
    };
  }

  function pkCalc(raw) {
    var st = pkNormalize(raw);
    var data = pkData();
    var res = st.tab === "jang" ? pkCalcJang(st, data) : (st.tab === "brine" ? pkCalcBrine(st, data) : pkCalcPickle(st, data));
    if (!res) return { state: st, tab: st.tab, isEmpty: true, steps: [], tips: [], warnings: [], compare: [], facts: [], presets: [] };
    res.state = st;
    var presetId = pkPresetOf(st);
    var pobj = presetId ? pkPresetById(presetId) : null;
    res.presetId = presetId;
    res.presetLabel = pobj ? pobj.label : "";
    res.presetShort = pobj ? (pobj.short || pobj.label) : "";
    res.presets = pkPresets().map(function (p) {
      return { id: p.id, emoji: p.emoji || "", label: p.label, short: p.short || p.label, active: p.id === presetId, tab: p.tab };
    });
    return res;
  }

  function pkText(result, url) {
    if (!result || result.isEmpty) return "";
    var lines = [];
    if (result.tab === "pickle") {
      lines.push("🥒 오늘수저 피클 단촛물 — " + result.ratioShort + " · 물 " + pkNumStr(result.waterTotalMl) + "ml : 식초 " + pkNumStr(result.vinegarMl) + "ml : 설탕 " + pkNumStr(result.sugarG) + "g");
      lines.push("• 물 " + pkNumStr(result.waterTotalMl) + "ml" + (result.acidPct > 5 ? " (산도 " + result.acidPct + "% 보정: 식초 " + pkNumStr(result.vinegarMl) + "ml + 물 " + pkNumStr(result.extraWaterMl) + "ml)" : "") + " · 식초 " + pkNumStr(result.vinegarMl) + "ml (" + result.acidPct + "% · 5% 환산 " + pkNumStr(result.vinegar5Ml) + "ml) · 설탕 " + pkNumStr(result.sugarG) + "g (" + pkNumStr(result.sugarMl) + "ml, 1ml≈0.85g)");
      lines.push("• 부재료: 굵은소금 " + pkNumStr(result.saltG) + "g(" + result.saltTbspText + ") · 피클링 스파이스 " + pkNumStr(result.spiceG) + "g · 월계수잎 " + result.bayLeaves + "장 · 통후추 " + pkNumStr(result.pepperG) + "g");
      lines.push("• 재료 약 " + pkNumStr(result.vegG) + "g · 유리병 약 " + pkNumStr(result.jarMl) + "ml · 절임물 " + pkNumStr(result.totalLiquidMl) + "ml · " + (result.safe ? "식초 ≥ 물 안전 비율" : "식초 < 물 냉장 전용(2주 내)"));
      lines.push("• 보관: " + (result.safe ? "냉장 약 2주(열처리 없이) · 뜨거운 절임물은 냉장 1개월" : "냉장 2주 이내 — 상온 병조림 금지"));
    } else if (result.tab === "jang") {
      lines.push("🧅 오늘수저 간장 장아찌 — " + result.ratioShort + " · 재료 " + pkNumStr(result.jWeight) + "g");
      lines.push("• 간장 " + pkNumStr(result.soyMl) + "ml(약 " + pkNumStr(result.soyG) + "g) · 물 " + pkNumStr(result.waterMl) + "ml(약 " + pkNumStr(result.waterG) + "g) · 식초 " + pkNumStr(result.vinegarMl) + "ml(약 " + pkNumStr(result.vinegarG) + "g) · 설탕 " + pkNumStr(result.sugarG) + "g(" + pkNumStr(result.sugarMl) + "ml)");
      lines.push("• 절임장 약 " + pkNumStr(result.brineTotalMl) + "ml (재료 무게의 0.8배) · 간장 비중 " + result.soyPct + "%");
      lines.push("• 보관: " + (result.soyPct <= 22 ? "냉장 1~2주 안에 (저염 — 상온 보관 금지)" : (result.soyPct >= 35 ? "냉장 2~3개월 권장" : "냉장 1~2개월 권장")));
    } else {
      lines.push("🧂 오늘수저 소금물 염도 — 물 " + pkNumStr(result.waterMl) + "ml · 소금 " + pkNumStr(result.saltG) + "g");
      lines.push("• 염도: 물 대비 " + pkNumStr(result.pWaterPct) + "% · 용액 전체(염도계) 기준 " + pkNumStr(result.pSolPct) + "%");
      lines.push("• 천일염 " + pkNumStr(result.saltG) + "g ≈ " + pkNumStr(result.solarTbsp) + "큰술(1큰술≈" + result.solarTbspG + "g) · 꽃소금 " + pkNumStr(result.saltG) + "g ≈ " + pkNumStr(result.flowerTbsp) + "큰술(1큰술≈" + result.flowerTbspG + "g)");
      lines.push("• 용도: " + result.rangeLabel + " · " + result.timeText);
    }
    if (result.compare && result.compare.length) {
      lines.push("• 비교: " + result.compare.map(function (c) { return c.k + " → " + c.amt; }).join(" / "));
    }
    lines.push("• 순서:");
    (result.steps || []).forEach(function (s, i) { lines.push("  " + (i + 1) + ") " + s); });
    if (result.warnings && result.warnings.length) lines.push("• 주의: " + result.warnings[0]);
    lines.push("• 팁: " + (result.tips || []).slice(0, 2).join(" "));
    lines.push("👉 " + (url || "https://today-food-pick.github.io/pickle-brine.html"));
    return lines.join("\n");
  }

  /* ---------- 40차 신규 — 베이킹 틀 크기·배합 변환기 (bakingpan) ----------
     · 레시피의 틀(원형·정사각·직사각·파운드·머핀)과 내 틀의 면적·부피를 비교해
       배율을 구하고, 밀가루·설탕·버터·계란·우유/물·베이킹파우더를 같은 배율로 환산합니다.
     · 높이 보정(volume)이면 부피 비율(면적 × 높이), 끄면(area) 면적 비율로 계산해요.
     · 입력은 menuPicker.bakingPan.v1 에 저장합니다. */
  function bpData() { return (typeof window !== "undefined" && window.BAKING_DATA) || {}; }
  function bpShapes() { return bpData().shapes || []; }
  function bpShapeById(id) {
    var xs = bpShapes();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function bpHosu() { return bpData().hosu || []; }
  function bpHosuById(id) {
    var xs = bpHosu();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function bpHosuOf(a, c) {
    var xs = bpHosu();
    for (var i = 0; i < xs.length; i++) {
      if (Math.abs(Number(xs[i].d) - Number(a)) < 0.01 && (c == null || Math.abs(Number(xs[i].h) - Number(c)) < 0.01)) return xs[i];
    }
    return null;
  }
  function bpPresets() { return bpData().presets || []; }
  function bpPresetById(id) {
    var xs = bpPresets();
    for (var i = 0; i < xs.length; i++) if (xs[i].id === id) return xs[i];
    return null;
  }
  function bpStandards() { return bpData().standards || []; }
  function bpQuick() { return bpData().quick || {}; }
  function bpDefaults() {
    return bpData().defaults || { fromShape: "round", fromA: 15, fromB: 9, fromC: 4.5, fromCups: 12, toShape: "round", toA: 18, toB: 9, toC: 4.5, toCups: 12, heightMode: "volume", flourG: 150, sugarG: 110, butterG: 100, eggN: 2, eggG: 50, milkMl: 80, bpG: 5 };
  }
  function bpLimits() {
    var l = bpData().limits || {};
    function num(v, fb) { var n = Number(v); return (isFinite(n) && n > 0) ? n : fb; }
    return {
      dimMin: num(l.dimMin, 6), dimMax: num(l.dimMax, 45),
      heightMin: num(l.heightMin, 2), heightMax: num(l.heightMax, 15),
      cupsMin: num(l.cupsMin, 1), cupsMax: num(l.cupsMax, 48),
      flourMin: num(l.flourMin, 10), flourMax: num(l.flourMax, 2000),
      sugarMin: (isFinite(Number(l.sugarMin)) && l.sugarMin !== undefined) ? Number(l.sugarMin) : 0, sugarMax: num(l.sugarMax, 1500),
      butterMin: (isFinite(Number(l.butterMin)) && l.butterMin !== undefined) ? Number(l.butterMin) : 0, butterMax: num(l.butterMax, 1500),
      eggNMin: (isFinite(Number(l.eggNMin)) && l.eggNMin !== undefined) ? Number(l.eggNMin) : 0, eggNMax: num(l.eggNMax, 20),
      eggGMin: num(l.eggGMin, 30), eggGMax: num(l.eggGMax, 80),
      milkMin: (isFinite(Number(l.milkMin)) && l.milkMin !== undefined) ? Number(l.milkMin) : 0, milkMax: num(l.milkMax, 1500),
      bpMin: (isFinite(Number(l.bpMin)) && l.bpMin !== undefined) ? Number(l.bpMin) : 0, bpMax: num(l.bpMax, 60)
    };
  }
  function bpNumOf(v, fb) {
    var str = String(v == null ? "" : v).replace(/[^0-9.-]/g, "");
    if (str === "" || str === "-" || str === ".") return fb;
    var n = Number(str);
    return isFinite(n) ? n : fb;
  }
  function bpNumStr(v) {
    var n = Math.round((Number(v) || 0) * 10) / 10;
    var neg = n < 0;
    n = Math.abs(n);
    var parts = String(n).split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (neg ? "-" : "") + parts.join(".");
  }
  /* 배율 표시 — 소수 둘째 자리까지(1.44 · 1.36 · 0.31), 뒤 0은 뺍니다 */
  function bpFactorStr(v) {
    var n = Math.round((Number(v) || 0) * 100) / 100;
    return String(n);
  }
  function bpNormalize(raw) {
    var d = bpDefaults();
    var s = raw || {};
    var lim = bpLimits();
    function shapeOf(v, fb) { var sh = bpShapeById(v); return sh ? sh.id : (bpShapeById(fb) ? fb : "round"); }
    function clamp(v, fb, lo, hi, step) {
      var n = bpNumOf(v, fb);
      if (step > 0) n = Math.round(n / step) * step;
      if (n < lo) n = lo;
      if (n > hi) n = hi;
      return Math.round(n * 100) / 100;
    }
    var fromShape = shapeOf(s.fromShape, d.fromShape);
    var toShape = shapeOf(s.toShape, d.toShape);
    var fsh = bpShapeById(fromShape), tsh = bpShapeById(toShape);
    var fromA = fromShape === "muffin" ? 0 : clamp(s.fromA, Number(d.fromA) || 15, lim.dimMin, lim.dimMax, 0.5);
    var toA = toShape === "muffin" ? 0 : clamp(s.toA, Number(d.toA) || 18, lim.dimMin, lim.dimMax, 0.5);
    var fromB = (fsh && fsh.hasB) ? clamp(s.fromB, Number(d.fromB) || 9, lim.dimMin, lim.dimMax, 0.5) : 0;
    var toB = (tsh && tsh.hasB) ? clamp(s.toB, Number(d.toB) || 9, lim.dimMin, lim.dimMax, 0.5) : 0;
    var fromC = fromShape === "muffin" ? 0 : clamp(s.fromC, Number(d.fromC) || 4.5, lim.heightMin, lim.heightMax, 0.5);
    var toC = toShape === "muffin" ? 0 : clamp(s.toC, Number(d.toC) || 4.5, lim.heightMin, lim.heightMax, 0.5);
    var fromCups = fromShape === "muffin" ? Math.round(clamp(s.fromCups, Number(d.fromCups) || 12, lim.cupsMin, lim.cupsMax, 1)) : 0;
    var toCups = toShape === "muffin" ? Math.round(clamp(s.toCups, Number(d.toCups) || 12, lim.cupsMin, lim.cupsMax, 1)) : 0;
    var hm = s.heightMode === "area" ? "area" : (s.heightMode === "volume" ? "volume" : (d.heightMode === "area" ? "area" : "volume"));
    var flourG = Math.round(clamp(s.flourG, Number(d.flourG) || 150, lim.flourMin, lim.flourMax, 1));
    var sugarG = Math.round(clamp(s.sugarG, Number(d.sugarG) || 0, lim.sugarMin, lim.sugarMax, 1));
    var butterG = Math.round(clamp(s.butterG, Number(d.butterG) || 0, lim.butterMin, lim.butterMax, 1));
    var eggN = Math.round(clamp(s.eggN, Number(d.eggN) || 0, lim.eggNMin, lim.eggNMax, 0.1) * 10) / 10;
    var eggG = Math.round(clamp(s.eggG, Number(d.eggG) || 50, lim.eggGMin, lim.eggGMax, 1));
    var milkMl = Math.round(clamp(s.milkMl, Number(d.milkMl) || 0, lim.milkMin, lim.milkMax, 1));
    var bpG = Math.round(clamp(s.bpG, Number(d.bpG) || 0, lim.bpMin, lim.bpMax, 0.5) * 10) / 10;
    return {
      fromShape: fromShape, fromA: fromA, fromB: fromB, fromC: fromC, fromCups: fromCups,
      toShape: toShape, toA: toA, toB: toB, toC: toC, toCups: toCups,
      heightMode: hm,
      flourG: flourG, sugarG: sugarG, butterG: butterG, eggN: eggN, eggG: eggG, milkMl: milkMl, bpG: bpG
    };
  }
  /* 틀 하나의 면적(cm²)·높이(cm)·부피(ml = cm³) */
  function bpGeometry(shapeId, a, b, c, cups) {
    var pi = Math.PI;
    var rawArea, h;
    if (shapeId === "muffin") {
      var mc = bpData().muffinCup || { diameter: 7, height: 3.1 };
      var cd = Number(mc.diameter) > 0 ? Number(mc.diameter) : 7;
      h = Number(mc.height) > 0 ? Number(mc.height) : 3.1;
      rawArea = pi * (cd / 2) * (cd / 2) * (Number(cups) || 0);
    } else {
      if (shapeId === "round") rawArea = pi * (Number(a) / 2) * (Number(a) / 2);
      else if (shapeId === "square") rawArea = Number(a) * Number(a);
      else rawArea = Number(a) * Number(b);
      h = Number(c) || 0;
    }
    return { area: Math.round(rawArea * 10) / 10, height: h, volume: Math.round(rawArea * h * 10) / 10 };
  }
  function bpPanLabel(shapeId, a, b, c, cups) {
    if (shapeId === "round") {
      var hs = bpHosuOf(a, c);
      if (hs) return "원형 " + hs.label + "(" + bpNumStr(a) + "cm)";
      var hs2 = bpHosuOf(a);
      if (hs2) return "원형 " + hs2.label + "(" + bpNumStr(a) + "cm) · 높이 " + bpNumStr(c) + "cm";
      return "원형 " + bpNumStr(a) + "cm · 높이 " + bpNumStr(c) + "cm";
    }
    if (shapeId === "square") return "정사각 " + bpNumStr(a) + "cm · 높이 " + bpNumStr(c) + "cm";
    if (shapeId === "rect") return "직사각 " + bpNumStr(a) + "×" + bpNumStr(b) + "×" + bpNumStr(c) + "cm";
    if (shapeId === "pound") return "파운드 " + bpNumStr(a) + "×" + bpNumStr(b) + "×" + bpNumStr(c) + "cm";
    return "머핀 " + bpNumStr(cups) + "구";
  }
  function bpPresetKey(p) {
    if (!p) return "";
    return [p.fromShape, p.fromA, p.fromB, p.fromC, p.fromCups, p.toShape, p.toA, p.toB, p.toC, p.toCups, p.heightMode].join("|");
  }
  function bpPresetOf(st) {
    if (!st) return "";
    var key = bpPresetKey(bpNormalize(st));
    var ps = bpPresets();
    for (var i = 0; i < ps.length; i++) if (bpPresetKey(bpNormalize(ps[i])) === key) return ps[i].id;
    return "";
  }
  function bpApplyPreset(id) {
    var p = bpPresetById(id);
    if (!p) return null;
    var base = bpDefaults();
    var merged = {
      fromShape: p.fromShape != null ? p.fromShape : base.fromShape, fromA: p.fromA != null ? p.fromA : base.fromA,
      fromB: p.fromB != null ? p.fromB : base.fromB, fromC: p.fromC != null ? p.fromC : base.fromC, fromCups: p.fromCups != null ? p.fromCups : base.fromCups,
      toShape: p.toShape != null ? p.toShape : base.toShape, toA: p.toA != null ? p.toA : base.toA,
      toB: p.toB != null ? p.toB : base.toB, toC: p.toC != null ? p.toC : base.toC, toCups: p.toCups != null ? p.toCups : base.toCups,
      heightMode: p.heightMode != null ? p.heightMode : base.heightMode,
      flourG: base.flourG, sugarG: base.sugarG, butterG: base.butterG, eggN: base.eggN, eggG: base.eggG, milkMl: base.milkMl, bpG: base.bpG
    };
    return bpNormalize(merged);
  }

  function bpCalc(raw) {
    var st = bpNormalize(raw);
    var data = bpData();
    if (!bpShapes().length) return { state: st, isEmpty: true, facts: [], compare: [], steps: [], tips: [], warnings: [], presets: [] };
    var fg = bpGeometry(st.fromShape, st.fromA, st.fromB, st.fromC, st.fromCups);
    var tg = bpGeometry(st.toShape, st.toA, st.toB, st.toC, st.toCups);
    if (!(fg.area > 0) || !(tg.area > 0) || !(fg.volume > 0) || !(tg.volume > 0)) {
      return { state: st, isEmpty: true, facts: [], compare: [], steps: [], tips: [], warnings: [], presets: [] };
    }
    var areaRatio = tg.area / fg.area;
    var volRatio = tg.volume / fg.volume;
    var factor = st.heightMode === "area" ? areaRatio : volRatio;
    var factorR = Math.round(factor * 100) / 100;
    var areaRatioR = Math.round(areaRatio * 100) / 100;
    var volRatioR = Math.round(volRatio * 100) / 100;
    var fromLabel = bpPanLabel(st.fromShape, st.fromA, st.fromB, st.fromC, st.fromCups);
    var toLabel = bpPanLabel(st.toShape, st.toA, st.toB, st.toC, st.toCups);

    var sFlour = Math.round(st.flourG * factor);
    var sSugar = Math.round(st.sugarG * factor);
    var sButter = Math.round(st.butterG * factor);
    var sEggN = Math.round(st.eggN * factor * 10) / 10;
    var sEggG = Math.round(st.eggN * st.eggG * factor);
    var sMilk = Math.round(st.milkMl * factor);
    var sBp = Math.round(st.bpG * factor * 2) / 2;
    var baseEggG = Math.round(st.eggN * st.eggG);
    var baseTotal = st.flourG + st.sugarG + st.butterG + baseEggG + st.milkMl + st.bpG;
    var sTotal = sFlour + sSugar + sButter + sEggG + sMilk + sBp;
    var eggFrac = Math.abs(sEggN - Math.round(sEggN)) > 0.05;

    var origDepthRaw = fg.height * 2 / 3;
    var newDepthRaw = (fg.volume * (2 / 3) * factor) / tg.area;
    var origDepth = Math.round(origDepthRaw * 10) / 10;
    var newDepth = Math.round(newDepthRaw * 10) / 10;
    var fillPct = Math.round(newDepthRaw / tg.height * 100);
    var depthRatio = newDepthRaw / origDepthRaw;
    var band = depthRatio < 0.85 ? "shallow" : (depthRatio > 1.15 ? "deep" : "same");
    var advice = band === "shallow"
      ? ("반죽이 원래보다 얕아져요(약 " + bpNumStr(newDepth) + "cm vs " + bpNumStr(origDepth) + "cm) — 굽는 시간을 10~15% 줄이고 끝나기 10분 전부터 확인해요.")
      : (band === "deep"
        ? ("반죽이 원래보다 깊어져요(약 " + bpNumStr(newDepth) + "cm vs " + bpNumStr(origDepth) + "cm) — 오븐 온도를 10~15°C 낮추고 시간을 15~25% 늘려요.")
        : ("반죽 깊이가 원래와 비슷해요(약 " + bpNumStr(newDepth) + "cm) — 같은 온도·시간으로 시작하되 끝나기 10분 전부터 확인해요."));
    var tier = factorR >= 1.2 ? "up" : (factorR <= 0.8 ? "down" : "same");

    var warnings = [];
    if (factor >= 2) warnings.push("배율이 ×" + bpFactorStr(factorR) + "로 2배 이상이에요 — 한 틀에 다 들어가지 않을 수 있으니 팬 2개에 나누거나 두 번에 나눠 구우세요.");
    if (factor <= 0.5) warnings.push("배율이 ×" + bpFactorStr(factorR) + "로 절반 이하예요 — 남는 반죽은 머핀컵이나 작은 램킨에 나눠 구우세요.");
    if (fillPct > 78) warnings.push("반죽이 바꿀 틀 높이의 " + fillPct + "%를 채워요 — 틀은 1/2~2/3만 채우는 게 좋아요. 반죽을 덜 붓거나 남는 반죽은 머핀컵에 나눠 구우세요.");
    if (fillPct < 45) warnings.push("반죽이 바꿀 틀 높이의 " + fillPct + "%밖에 안 돼요 — 케이크가 얇게 구워지고 빨리 익어요.");
    if (st.heightMode === "area" && Math.abs(tg.height - fg.height) > 0.75) warnings.push("높이 보정이 꺼져 있어 면적만 비교했어요 — 높이가 " + bpNumStr(fg.height) + "cm → " + bpNumStr(tg.height) + "cm로 달라 부피 기준(높이 보정 켬)이 더 정확해요.");
    if (st.toShape === "muffin" && st.toCups % 12 !== 0) warnings.push("머핀 " + st.toCups + "구 기준이에요 — 표준 머핀틀은 보통 12구예요.");

    var modeLabel = st.heightMode === "area" ? "면적 기준 (높이 보정 끔)" : "부피 기준 (높이 보정 켬)";
    var facts = [
      { k: "📐 틀 면적", v: bpNumStr(fg.area) + " → " + bpNumStr(tg.area) + "cm²", s: "면적 배율 ×" + bpFactorStr(areaRatioR) },
      { k: "🧊 틀 부피", v: bpNumStr(fg.volume) + " → " + bpNumStr(tg.volume) + "ml", s: "높이 " + bpNumStr(fg.height) + " → " + bpNumStr(tg.height) + "cm" },
      { k: "✖️ 배율", v: "×" + bpFactorStr(factorR), s: modeLabel },
      { k: "📏 반죽 깊이", v: bpNumStr(origDepth) + " → " + bpNumStr(newDepth) + "cm", s: "틀 높이의 " + fillPct + "% · " + (band === "shallow" ? "얕아짐 · 시간 단축" : (band === "deep" ? "깊어짐 · 낮게·길게" : "비슷함 · 같은 온도")) },
      { k: "🥚 계란", v: bpNumStr(st.eggN) + " → " + bpNumStr(sEggN) + "개", s: sEggG + "g · " + (eggFrac ? "풀어서 계량" : "1개 ≈ " + st.eggG + "g") },
      { k: "🥣 총 반죽", v: bpNumStr(sTotal) + "g", s: "원래 " + bpNumStr(baseTotal) + "g × " + bpFactorStr(factorR) }
    ];
    var compare = bpStandards().map(function (p) {
      var g = bpGeometry(p.shape, p.a, p.b, p.c, p.cups);
      var f = st.heightMode === "area" ? (g.area / fg.area) : (g.volume / fg.volume);
      var fr = Math.round(f * 100) / 100;
      var same = (p.shape === st.toShape) && Math.abs(Number(p.a || 0) - st.toA) < 0.01 && Math.abs(Number(p.b || 0) - st.toB) < 0.01 && Math.abs(Number(p.c || 0) - st.toC) < 0.01 && Number(p.cups || 0) === st.toCups;
      return {
        id: p.id, k: p.label,
        amt: "×" + bpFactorStr(fr),
        note: "면적 " + bpNumStr(g.area) + "cm² · 부피 " + bpNumStr(g.volume) + "ml" + (same ? " · 지금 고른 틀" : ""),
        active: same
      };
    });
    var steps = [
      "바꿀 틀의 안쪽 지름·가로·세로·높이를 자로 재요 — 틀 두께를 뺀 안쪽끼리 재요 (Joy of Baking).",
      "배율 ×" + bpFactorStr(factorR) + "로 계량해요 — 밀가루 " + bpNumStr(sFlour) + "g · 설탕 " + bpNumStr(sSugar) + "g · 버터 " + bpNumStr(sButter) + "g · 계란 " + bpNumStr(sEggN) + "개(" + bpNumStr(sEggG) + "g) · 우유/물 " + bpNumStr(sMilk) + "ml · 베이킹파우더 " + bpNumStr(sBp) + "g.",
      eggFrac ? ("계란 " + bpNumStr(sEggN) + "개는 풀어서 " + bpNumStr(sEggG) + "g으로 재면 정확해요 — 계란 1개 ≈ " + st.eggG + "g, 0.5개 ≈ " + Math.round(st.eggG / 2) + "g.") : ("계란은 " + bpNumStr(sEggN) + "개(" + bpNumStr(sEggG) + "g) 그대로 넣어요 — 계란 1개 ≈ " + st.eggG + "g 기준이에요."),
      "틀에 유산지를 깔고 반죽을 부어요 — 틀 높이의 1/2~2/3만 채워요 (지금 반죽 높이 약 " + bpNumStr(newDepth) + "cm).",
      "굽기: " + advice
    ];
    var tips = [
      "배율은 " + (st.heightMode === "area" ? "면적 비율" : "부피 비율(면적 × 높이)") + "로 계산했어요 — 같은 지름이라도 높이가 다르면 부피가 달라져요.",
      "계란 1개 ≈ " + st.eggG + "g 기준이에요 — 0.5개 ≈ " + Math.round(st.eggG / 2) + "g, 1.5개 ≈ " + Math.round(st.eggG * 1.5) + "g. 소수점이 나오면 알을 풀어 g으로 재는 게 정확해요.",
      "머핀컵 1구는 지름 7cm·높이 3.1cm(약 119ml, 가득 1/2컵 ≈ 120ml)로 계산했어요 — 반죽은 1/2~2/3만 채워요."
    ].concat(data.tips || []);

    var presetId = bpPresetOf(st);
    var pobj = presetId ? bpPresetById(presetId) : null;
    var kicker = "🎂 베이킹 틀 변환 · " + fromLabel + " → " + toLabel;
    var mainLine = "배율 ×" + bpFactorStr(factorR) + " — 밀가루 " + bpNumStr(sFlour) + "g · 설탕 " + bpNumStr(sSugar) + "g · 버터 " + bpNumStr(sButter) + "g";
    return {
      isEmpty: false, state: st,
      fromShape: st.fromShape, toShape: st.toShape, heightMode: st.heightMode,
      fromLabel: fromLabel, toLabel: toLabel,
      fromArea: fg.area, toArea: tg.area, fromVol: fg.volume, toVol: tg.volume,
      fromHeight: fg.height, toHeight: tg.height,
      areaRatio: areaRatioR, volRatio: volRatioR,
      factor: factorR, rawFactor: factor,
      base: { flourG: st.flourG, sugarG: st.sugarG, butterG: st.butterG, eggN: st.eggN, eggG: st.eggG, milkMl: st.milkMl, bpG: st.bpG, totalG: baseTotal },
      scaled: { flourG: sFlour, sugarG: sSugar, butterG: sButter, eggN: sEggN, eggG: sEggG, milkMl: sMilk, bpG: sBp, totalG: sTotal },
      eggFraction: eggFrac,
      origDepth: origDepth, newDepth: newDepth, fillPct: fillPct, depthRatio: Math.round(depthRatio * 100) / 100, band: band, advice: advice,
      kicker: kicker, mainLine: mainLine,
      subLines: [
        "틀 면적 " + bpNumStr(fg.area) + " → " + bpNumStr(tg.area) + "cm² · 부피 " + bpNumStr(fg.volume) + " → " + bpNumStr(tg.volume) + "ml",
        "계란 " + bpNumStr(st.eggN) + " → " + bpNumStr(sEggN) + "개(약 " + bpNumStr(sEggG) + "g) · 우유/물 " + bpNumStr(st.milkMl) + " → " + bpNumStr(sMilk) + "ml · 베이킹파우더 " + bpNumStr(st.bpG) + " → " + bpNumStr(sBp) + "g"
      ],
      facts: facts,
      compareTitle: "표준 베이킹 틀 10종 배율 비교", compareSub: "원본 틀 " + fromLabel + " 기준 · 지금 고른 틀 강조", compare: compare,
      stepsTitle: "틀 바꿔 굽는 순서", stepsSub: "5단계 · 배율 ×" + bpFactorStr(factorR), steps: steps, warnings: warnings,
      tipsTitle: "베이킹 틀 변환 팁", tipsSub: "면적·부피·계란 계량", tips: tips,
      coupangGroup: st.toShape, coupangTier: tier,
      comboLabel: "🎂 베이킹 틀 변환 · " + fromLabel + " → " + toLabel + " · 배율 ×" + bpFactorStr(factorR) + " · 밀가루 " + bpNumStr(sFlour) + "g · 설탕 " + bpNumStr(sSugar) + "g · 버터 " + bpNumStr(sButter) + "g",
      presetId: presetId, presetLabel: pobj ? pobj.label : "", presetShort: pobj ? (pobj.short || pobj.label) : "",
      presets: bpPresets().map(function (p) {
        return { id: p.id, emoji: p.emoji || "", label: p.label, short: p.short || p.label, active: p.id === presetId };
      })
    };
  }

  function bpText(result, url) {
    if (!result || result.isEmpty) return "";
    var lines = [];
    lines.push("🎂 오늘수저 베이킹 틀 변환 — " + result.fromLabel + " → " + result.toLabel);
    lines.push("• 배율 ×" + bpFactorStr(result.factor) + " (" + (result.heightMode === "area" ? "면적 기준" : "부피 기준(높이 반영)") + ") · 틀 면적 " + bpNumStr(result.fromArea) + " → " + bpNumStr(result.toArea) + "cm² · 부피 " + bpNumStr(result.fromVol) + " → " + bpNumStr(result.toVol) + "ml");
    lines.push("• 바꾼 배합: 밀가루 " + bpNumStr(result.scaled.flourG) + "g · 설탕 " + bpNumStr(result.scaled.sugarG) + "g · 버터 " + bpNumStr(result.scaled.butterG) + "g · 계란 " + bpNumStr(result.scaled.eggN) + "개(" + bpNumStr(result.scaled.eggG) + "g) · 우유/물 " + bpNumStr(result.scaled.milkMl) + "ml · 베이킹파우더 " + bpNumStr(result.scaled.bpG) + "g");
    if (result.eggFraction) lines.push("• 계란 " + bpNumStr(result.scaled.eggN) + "개는 풀어서 " + bpNumStr(result.scaled.eggG) + "g으로 계량해요 (1개 ≈ " + result.base.eggG + "g).");
    lines.push("• 반죽 깊이 " + bpNumStr(result.origDepth) + " → " + bpNumStr(result.newDepth) + "cm (틀 높이의 " + result.fillPct + "%) · " + result.advice);
    lines.push("• 순서:");
    (result.steps || []).forEach(function (s, i) { lines.push("  " + (i + 1) + ") " + s); });
    if (result.warnings && result.warnings.length) lines.push("• 주의: " + result.warnings[0]);
    lines.push("• 팁: " + (result.tips || []).slice(0, 2).join(" "));
    lines.push("👉 " + (url || "https://today-food-pick.github.io/baking-pan.html"));
    return lines.join("\n");
  }

  /* ---------- 공유 링크 입력값 복원용 상태 인코딩 (22차) ----------
     · JSON → UTF-8 바이트 → base64url(패딩 없음). URL의 ?s= 값으로 쓰고
       새 브라우저에서 열어도 같은 조건으로 계산되게 합니다.
     · 순수 함수 — quickjs 단위 테스트로 검증합니다. */
  function shareUtf8Bytes(text) {
    var s = String(text == null ? "" : text), out = [];
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0xD800 && c <= 0xDBFF && i + 1 < s.length) {
        var c2 = s.charCodeAt(i + 1);
        if (c2 >= 0xDC00 && c2 <= 0xDFFF) { c = 0x10000 + ((c - 0xD800) << 10) + (c2 - 0xDC00); i++; }
      }
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xC0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0x10000) out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else out.push(0xF0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return out;
  }
  function shareUtf8String(bytes) {
    var out = "", i = 0;
    while (i < bytes.length) {
      var b = bytes[i++];
      if (b < 0x80) out += String.fromCharCode(b);
      else if (b >= 0xC0 && b < 0xE0 && i < bytes.length) {
        out += String.fromCharCode(((b & 31) << 6) | (bytes[i++] & 63));
      } else if (b >= 0xE0 && b < 0xF0 && i + 1 < bytes.length) {
        out += String.fromCharCode(((b & 15) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63));
      } else if (b >= 0xF0 && i + 2 < bytes.length) {
        var cp = ((b & 7) << 18) | ((bytes[i++] & 63) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63);
        cp -= 0x10000;
        out += String.fromCharCode(0xD800 + (cp >> 10), 0xDC00 + (cp & 1023));
      } else return null;
    }
    return out;
  }
  var SHARE_B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  function shareB64Encode(bytes) {
    var out = "", i = 0;
    while (i < bytes.length) {
      var b0 = bytes[i++], b1 = i < bytes.length ? bytes[i++] : -1, b2 = i < bytes.length ? bytes[i++] : -1;
      out += SHARE_B64.charAt(b0 >> 2);
      out += SHARE_B64.charAt(((b0 & 3) << 4) | (b1 >= 0 ? (b1 >> 4) : 0));
      if (b1 >= 0) out += SHARE_B64.charAt(((b1 & 15) << 2) | (b2 >= 0 ? (b2 >> 6) : 0));
      if (b2 >= 0) out += SHARE_B64.charAt(b2 & 63);
    }
    return out;
  }
  function shareB64Decode(str) {
    var map = {};
    for (var m = 0; m < SHARE_B64.length; m++) map[SHARE_B64.charAt(m)] = m;
    var clean = String(str == null ? "" : str).replace(/=+$/, "");
    var out = [], i = 0;
    while (i < clean.length) {
      var c0 = map[clean.charAt(i++)], c1 = map[clean.charAt(i++)], c2 = map[clean.charAt(i++)], c3 = map[clean.charAt(i++)];
      if (c0 === undefined || c1 === undefined) return null;
      out.push((c0 << 2) | (c1 >> 4));
      if (c2 !== undefined) {
        out.push(((c1 & 15) << 4) | (c2 >> 2));
        if (c3 !== undefined) out.push(((c2 & 3) << 6) | c3);
      }
    }
    return out;
  }
  var SHARE_STATE_MAX_CHARS = 4000;
  function shareStateEncode(obj) {
    if (!obj || typeof obj !== "object") return "";
    try {
      var json = JSON.stringify(obj);
      if (!json || json.length > SHARE_STATE_MAX_CHARS) return "";
      return shareB64Encode(shareUtf8Bytes(json));
    } catch (e) { return ""; }
  }
  function shareStateDecode(str) {
    var s = String(str == null ? "" : str);
    if (!s || s.length > SHARE_STATE_MAX_CHARS * 2) return null;
    try {
      var bytes = shareB64Decode(s);
      if (!bytes) return null;
      var json = shareUtf8String(bytes);
      if (!json) return null;
      var obj = JSON.parse(json);
      return (obj && typeof obj === "object") ? obj : null;
    } catch (e) { return null; }
  }

  /* ---------- 도구 빠른 검색·필터 (44모드 + 전용 페이지 30종) ----------
     · 홈의 ‘모드 찾기’가 쓰는 단일 목록입니다. 한글 부분일치·초성(ㅅㅊㄹ)·키워드 동의어로 찾습니다.
     · 갈래(group): all 전체 · pick 메뉴 뽑기 · calc 계산·예산 · diet 식단·영양 · keep 보관·조리 */
  var TOOL_GROUPS = [
    { id: "all", label: "전체" },
    { id: "pick", label: "메뉴 뽑기" },
    { id: "calc", label: "계산·예산" },
    { id: "diet", label: "식단·영양" },
    { id: "keep", label: "보관·조리" },
  ];
  var TOOL_CATALOG = [
    { kind: "mode", ref: "menu", app: "menu", group: "pick", title: "메뉴 뽑기", desc: "점심·음료·저녁·야식 273종 랜덤 뽑기와 16강 월드컵", keywords: ["메뉴", "점심", "저녁", "야식", "랜덤", "월드컵", "뽑기", "오늘 뭐 먹지", "메뉴 추천"] },
    { kind: "mode", ref: "brand", app: "brand", group: "pick", title: "브랜드·꿀조합", desc: "치킨·피자 브랜드 시그니처와 편의점 꿀조합 22가지", keywords: ["브랜드", "치킨", "피자", "꿀조합", "편의점", "시그니처", "커피", "메뉴"] },
    { kind: "mode", ref: "fridge", app: "fridge", group: "pick", title: "냉장고 재료", desc: "냉장고 재료 28종으로 만들 수 있는 집밥·자취요리 45가지", keywords: ["냉장고", "재료", "자취", "집밥", "요리", "반찬"] },
    { kind: "mode", ref: "diet", app: "diet", group: "diet", title: "다이어트·칼로리", desc: "하루 칼로리·단백질 계산과 다이어트·고단백 한 끼 35가지", keywords: ["다이어트", "칼로리", "단백질", "감량", "살빼기", "BMR", "TDEE", "한 끼"] },
    { kind: "mode", ref: "weekly", app: "weekly", group: "diet", title: "주간 식단", desc: "월~금 5일·월~일 7일 점심·저녁 식단을 겹치지 않게", keywords: ["주간", "식단", "일주일", "5일", "식단표", "점심", "다이어트"] },
    { kind: "mode", ref: "nutrition", app: "nutrition", group: "diet", title: "칼로리 사전", desc: "346가지 음식의 칼로리·단백질·탄수화물 검색", keywords: ["칼로리", "사전", "영양", "단백질", "탄수화물", "음식 검색", "열량", "다이어트"] },
    { kind: "mode", ref: "situation", app: "situation", group: "pick", title: "상황별 추천", desc: "야식·해장·비 오는 날·한파·혼밥·간편식 상황 추천", keywords: ["상황", "추천", "야식", "해장", "비 오는 날", "한파", "혼밥", "간편식"] },
    { kind: "mode", ref: "value", app: "value", group: "pick", title: "1인분 가성비", desc: "배달 최소주문금액에 맞추는 1인분 조합 32가지", keywords: ["가성비", "1인분", "배달", "최소주문", "조합", "한 끼", "혼자"] },
    { kind: "mode", ref: "shopping", app: "shopping", group: "calc", title: "장보기 체크", desc: "뽑은 메뉴·식단의 재료를 합친 장보기 체크리스트", keywords: ["장보기", "체크리스트", "재료", "쇼핑", "마트", "목록"] },
    { kind: "mode", ref: "saving", app: "saving", group: "calc", title: "식비 절약", desc: "배달·외식·커피를 줄여 월·연 절약액 계산", keywords: ["절약", "식비", "저축", "배달", "커피", "예산", "가계부"] },
    { kind: "mode", ref: "meals", app: "meals", group: "diet", title: "식사 기록", desc: "오늘 먹음 기록·월간 달력·단골 메뉴 통계", keywords: ["식사", "기록", "달력", "통계", "오늘 먹음", "일기"] },
    { kind: "mode", ref: "anju", app: "anju", group: "pick", title: "회식·안주", desc: "주종별 회식·안주 궁합 100가지", keywords: ["회식", "안주", "술", "소주", "맥주", "와인", "모임", "술자리"] },
    { kind: "mode", ref: "cafe", app: "cafe", group: "pick", title: "카페·간식", desc: "음료 64종과 디저트·간식 50종 페어링", keywords: ["카페", "커피", "디저트", "간식", "음료", "라떼"] },
    { kind: "mode", ref: "delivery", app: "delivery", group: "calc", title: "배달 vs 포장", desc: "배달팁·쿠폰·포장 할인을 넣은 실결제 비교", keywords: ["배달", "포장", "배달팁", "쿠폰", "비교", "절약", "최소주문"] },
    { kind: "mode", ref: "cvs", app: "cvs", group: "pick", title: "편의점 조합", desc: "편의점 메뉴 66종 대표 조합 60가지", keywords: ["편의점", "꿀조합", "GS25", "CU", "세븐일레븐", "이마트24", "한 끼", "조합"] },
    { kind: "mode", ref: "party", app: "party", group: "calc", title: "모임 주문", desc: "모임·홈파티 주문 수량과 1인당 더치페이", keywords: ["모임", "주문", "수량", "홈파티", "회식", "더치페이", "N빵", "고기", "예산"] },
    { kind: "mode", ref: "homevs", app: "homevs", group: "calc", title: "집밥 vs 외식", desc: "재료비·조리 시간·시급으로 집밥 손익 비교", keywords: ["집밥", "외식", "비교", "재료비", "배달", "절약", "시급"] },
    { kind: "mode", ref: "safe", app: "safe", group: "pick", title: "안심 외식", desc: "유당·갑각류·견과·돼지고기 제외 등 제한 조건 메뉴 61종", keywords: ["알레르기", "유당", "견과", "돼지고기", "고기", "채식", "제한", "안심"] },
    { kind: "mode", ref: "mealprep", app: "mealprep", group: "diet", title: "밀프렙", desc: "3·5일 도시락·밀프렙 단가와 장보기 계산", keywords: ["밀프렙", "도시락", "식단", "장보기", "단가", "고단백", "벌크업", "다이어트"] },
    { kind: "mode", ref: "caffeine", app: "caffeine", group: "diet", title: "카페인·당류", desc: "마신 커피·간식의 카페인·당류 게이지와 대체 음료", keywords: ["카페인", "당류", "당분", "커피", "에너지음료", "디카페인", "당"] },
    { kind: "mode", ref: "workout", app: "workout", group: "diet", title: "운동 환산", desc: "야식·간식 칼로리를 걷기·조깅·자전거 시간으로", keywords: ["운동", "칼로리", "걷기", "조깅", "자전거", "줄넘기", "수영", "계단"] },
    { kind: "mode", ref: "solo", app: "solo", group: "pick", title: "혼밥 추천", desc: "혼밥 레벨·기분·예산으로 36종 추천", keywords: ["혼밥", "혼자", "1인", "식당", "점심", "자취"] },
    { kind: "mode", ref: "leftover", app: "leftover", group: "keep", title: "냉장고 파먹기", desc: "남은 재료 27종으로 레시피 71종 매칭", keywords: ["냉장고", "파먹기", "레시피", "남은 재료", "자취", "요리", "재료"] },
    { kind: "mode", ref: "night", app: "night", group: "pick", title: "야식·해장", desc: "야식·해장 상황과 장소·예산으로 61종 추천", keywords: ["야식", "해장", "숙취", "국물", "배달", "편의점", "집밥"] },
    { kind: "mode", ref: "spike", app: "spike", group: "diet", title: "혈당·나트륨 체크", desc: "탄수·당류·나트륨 스파이크 위험도와 대체 메뉴", keywords: ["혈당", "나트륨", "당류", "당뇨", "스파이크", "저염", "저당", "다이어트"] },
    { kind: "mode", ref: "office", app: "office", group: "diet", title: "직장인 점심", desc: "외식·편의점·도시락 구독·밀프렙 월 식비 비교", keywords: ["직장인", "점심", "도시락", "구독", "월 식비", "출근", "점심값"] },
    { kind: "mode", ref: "weekplan", app: "weekplan", group: "diet", title: "7일 식단 플래너", desc: "주간 예산·스타일로 7일 식단과 장보기 목록", keywords: ["7일", "식단", "주간", "플래너", "장보기", "예산", "일주일", "다이어트"] },
    { kind: "mode", ref: "coupon", app: "coupon", group: "calc", title: "배달 쿠폰 계산", desc: "배달앱 쿠폰 여러 장 비교와 최소주문 채우기 역산", keywords: ["배달", "쿠폰", "할인", "최소주문", "배달팁", "역산", "프로모션"] },
    { kind: "mode", ref: "expiry", app: "expiry", group: "keep", title: "소비기한 관리", desc: "재료 30종 소비기한 D-day와 장보기 알림", keywords: ["소비기한", "유통기한", "냉장고", "재료", "보관", "디데이", "D-day"] },
    { kind: "mode", ref: "monthbudget", app: "monthbudget", group: "calc", title: "월 식비 페이스", desc: "월 식비 목표·예산 소진율과 하루 한도", keywords: ["월 식비", "예산", "가계부", "한도", "소진율", "페이스", "생활비"] },
    { kind: "mode", ref: "seasonal", app: "seasonal", group: "keep", title: "제철 식재료", desc: "1~12월 제철 수산물·채소·과일과 대표 메뉴", keywords: ["제철", "계절", "1월", "겨울", "수산물", "과일", "채소", "설"] },
    { kind: "mode", ref: "alcohol", app: "alcohol", group: "calc", title: "술 깨는 시간", desc: "혈중알코올농도(BAC)와 0.00%까지 남은 시간", keywords: ["술", "음주", "알코올", "혈중알코올농도", "BAC", "해장", "운전", "회식", "술자리"] },
    { kind: "mode", ref: "splitbill", app: "splitbill", group: "calc", title: "회식·술자리 정산", desc: "1·2·3차 차등 정산과 안 마신 사람·늦게 온 사람 계산", keywords: ["회식", "술자리", "정산", "더치페이", "N빵", "차수", "술값", "모임"] },
    { kind: "mode", ref: "foodguide", app: "foodguide", group: "keep", title: "재료 대체·보관", desc: "없는 재료 35종 대체 비율과 38종 보관·손질", keywords: ["대체", "보관", "손질", "재료", "냉장", "냉동", "실온", "냉장 보관"] },
    { kind: "mode", ref: "unitconv", app: "unitconv", group: "keep", title: "계량 변환", desc: "큰술·종이컵·ml·g·oz 단위 변환과 인분 배수", keywords: ["계량", "단위", "큰술", "밥숟가락", "종이컵", "ml", "g", "oz", "변환", "인분"] },
    { kind: "mode", ref: "timer", app: "timer", group: "keep", title: "조리 타이머", desc: "라면·파스타·계란 조리 타이머와 알림음", keywords: ["타이머", "라면", "파스타", "계란", "반숙", "완숙", "조리", "알람"] },
    { kind: "mode", ref: "seollal", app: "seollal", group: "calc", title: "설 상차림", desc: "설 명절 상차림 장보기·예산·재료 필요량", keywords: ["설", "명절", "상차림", "장보기", "차례", "떡국", "갈비찜", "예산", "설날"] },
    { kind: "mode", ref: "meatcut", app: "meatcut", group: "keep", title: "고기·회 가이드", desc: "소·돼지·닭·회 부위 25종 굽기·손질·필요량", keywords: ["고기", "회", "부위", "삼겹살", "소고기", "돼지고기", "닭", "구이", "스테이크", "연어", "참치"] },
    { kind: "mode", ref: "waste", app: "waste", group: "keep", title: "분리배출 가이드", desc: "음식물·배달 용기·재활용품·폐식용유 62종", keywords: ["분리배출", "쓰레기", "음식물", "재활용", "배달 용기", "폐식용유", "종량제", "환경"] },
    { kind: "mode", ref: "protein", app: "protein", group: "diet", title: "단백질 가성비", desc: "고단백 식품 30종의 단백질 1g당 가격", keywords: ["단백질", "가성비", "고단백", "닭가슴살", "계란", "두부", "벌크업", "다이어트"] },
    { kind: "mode", ref: "holidaykcal", app: "holidaykcal", group: "diet", title: "명절 음식 칼로리", desc: "설 명절 음식 28종 칼로리·나트륨·당류·운동 환산", keywords: ["설", "명절", "칼로리", "나트륨", "당류", "음식", "운동", "떡국", "갈비찜", "한과", "설날"] },
    { kind: "mode", ref: "reheat", app: "reheat", group: "keep", title: "재가열 시간", desc: "남은 음식 24종 전자레인지·에어프라이어·팬 시간", keywords: ["재가열", "데우기", "전자레인지", "에어프라이어", "팬", "남은 음식", "명절", "설"] },
    { kind: "mode", ref: "giftset", app: "giftset", group: "calc", title: "설 선물세트 가성비", desc: "선물세트 3종을 100g당·1만원당으로 비교하고 예산 세트 수 계산", keywords: ["설", "선물", "선물세트", "가성비", "명절", "한우", "굴비", "견과", "과일", "예산", "100g당", "설날"] },
    { kind: "mode", ref: "sober", app: "sober", group: "calc", title: "한 달 금주 절약", desc: "술값·칼로리·표준잔을 얼마나 줄이는지와 고위험 음주 체크", keywords: ["금주", "절주", "술", "술값", "절약", "한 달", "1월", "새해", "칼로리", "건강", "음주", "금주일"] },
    { kind: "mode", ref: "charye", app: "charye", group: "calc", title: "설 차례상 진설·배치", desc: "전통 5열·간소 3열·불교식 차례상 배치도와 준비물 체크리스트", keywords: ["설", "차례", "차례상", "진설", "배치", "제사", "설날", "어동육서", "조율이시", "떡국", "명절"] },
    { kind: "mode", ref: "hleft", app: "hleft", group: "keep", title: "남은 명절 음식 레시피", desc: "남은 전·나물·떡·갈비찜·잡채로 만드는 30가지 요리 매칭", keywords: ["설", "명절", "남은 음식", "남은 전", "활용", "레시피", "나물", "떡국떡", "갈비찜", "떡볶이", "설날"] },
    { kind: "mode", ref: "soup", app: "soup", group: "calc", title: "겨울 국물·전골 인원별 추천", desc: "인원·맵기·육수로 국물·전골 20종 추천과 재료 양·장보기", keywords: ["겨울", "국물", "전골", "찌개", "탕", "냄비", "육수", "사골", "인원", "장보기", "만두전골", "부대찌개", "김치찌개"] },
    { kind: "mode", ref: "ramen", app: "ramen", group: "calc", title: "라면 꿀조합·나트륨", desc: "라면 8종·토핑 14종으로 칼로리·나트륨 계산과 꿀조합", keywords: ["라면", "꿀조합", "토핑", "나트륨", "칼로리", "컵라면", "짜장", "비빔면", "계란", "치즈", "국물"] },
    { kind: "mode", ref: "seasoning", app: "seasoning", group: "calc", title: "한식 양념 비율·계량", desc: "제육·김치찌개·떡볶이 등 한식 18종의 인원별 양념 비율과 큰술·ml 계량", keywords: ["양념", "양념 비율", "비율", "계량", "큰술", "제육", "불고기", "김치찌개", "떡볶이", "잡채", "레시피", "만능장"] },
    { kind: "mode", ref: "airfryer", app: "airfryer", group: "keep", title: "에어프라이어 온도·시간", desc: "냉동·생 식품 24종의 에어프라이어 온도·시간과 오븐 레시피 변환", keywords: ["에어프라이어", "온도", "시간", "변환", "오븐", "전자레인지", "프라이팬", "냉동", "감자튀김", "만두", "삼겹살", "고구마", "연어", "예열", "뒤집기"] },
    { kind: "mode", ref: "unitprice", app: "unitprice", group: "calc", title: "마트 단가 비교", desc: "상품 4개의 100g·100ml·1개당 실단가와 최저가·절약액 비교", keywords: ["단가", "100g당", "100ml당", "개당", "가격 비교", "마트", "장보기", "가성비", "쿠폰", "묶음", "단위가격", "단가 계산기"] },
    { kind: "mode", ref: "rice", app: "rice", group: "calc", title: "쌀·잡곡 밥물 계량", desc: "쌀·잡곡 12종의 인원별 쌀·물·불림·취사·뜸과 완성 밥 중량", keywords: ["쌀", "쌀밥", "밥물", "물 비율", "쌀 물", "현미", "잡곡", "잡곡밥", "찹쌀", "흑미", "보리밥", "콩밥", "오트밀", "죽", "쌀죽", "인분", "쌀컵", "종이컵", "밥솥", "냄비", "전자레인지"] },
    { kind: "mode", ref: "broth", app: "broth", group: "calc", title: "국·찌개 육수 비율", desc: "멸치·다시마·사골·채소·우동·칼국수 12종 육수의 인분별 물·재료·시간·보관", keywords: ["육수", "육수 비율", "육수 황금 비율", "멸치", "다시마", "사골", "멸치 육수", "다시마 육수", "채소 육수", "우동 육수", "칼국수 육수", "가쓰오", "닭 육수", "바지락", "국물", "찌개", "인분", "멸치 마리"] },
    { kind: "mode", ref: "defrost", app: "defrost", group: "keep", title: "냉동 해동 시간", desc: "냉동 고기·해산물·밥·빵 12종의 냉장·찬물·전자레인지 해동 시간과 안전 체크", keywords: ["해동", "냉동", "해동 시간", "냉장 해동", "찬물 해동", "전자레인지 해동", "고기", "닭가슴살", "삼겹살", "생선", "새우", "냉동밥", "떡", "식빵", "재냉동", "위험 온도대"] },
    { kind: "mode", ref: "mwatt", app: "mwatt", group: "keep", title: "전자레인지 와트 변환", desc: "포장에 적힌 700W·1000W 조리 시간을 내 전자레인지 출력(600~1200W)으로 환산", keywords: ["전자레인지", "와트", "W", "700W", "1000W", "1200W", "출력", "조리시간", "환산", "변환", "도시락", "즉석밥", "냉동만두", "냉동피자", "데우기"] },
    { kind: "mode", ref: "coffeebrew", app: "coffeebrew", group: "keep", title: "커피 원두·물 비율", desc: "핸드드립·아이스 급랭·콜드브루·프렌치프레스·에어로프레스·모카포트의 원두(g)·물(ml)·얼음(g) 비율", keywords: ["커피", "원두", "물 비율", "커피 비율", "홈카페", "핸드드립", "푸어오버", "아이스커피", "급랭", "콜드브루", "더치커피", "프렌치프레스", "에어로프레스", "모카포트", "원두 물", "물 온도", "분쇄도", "블루밍", "카페인"] },
    { kind: "mode", ref: "pasta", app: "pasta", group: "keep", title: "파스타 면 계량·삶기 타이머", desc: "면 9종의 인원별 건면(g)·물·소금(1%)·알덴테 삶기 시간과 실시간 카운트다운 타이머", keywords: ["파스타", "스파게티", "링귀니", "페투치니", "카펠리니", "펜네", "푸실리", "리가토니", "파르팔레", "생면", "탈리아텔레", "알덴테", "파스타 삶기", "파스타 면", "면 양", "소금", "타이머", "파스타 물"] },
    { kind: "mode", ref: "pickle", app: "pickle", group: "keep", title: "피클·장아찌·소금물 염도 계산기", desc: "피클 단촛물·간장 장아찌 비율과 소금물 염도별 천일염·꽃소금 양, 소금 무게 역산", keywords: ["피클", "피클물", "단촛물", "장아찌", "간장 장아찌", "양파 장아찌", "소금물", "염도", "염도 계산", "브라이닝", "배추 절임", "절임", "김장", "물식초설탕", "식초 산도", "천일염", "꽃소금"] },
    { kind: "page", ref: "party.html", app: "party", group: "calc", title: "모임·홈파티 주문량 계산기", desc: "치킨·피자·고기·회 적정 주문 수량과 1인당 N빵, 예산", keywords: ["모임", "홈파티", "주문", "수량", "회식", "더치페이", "N빵", "고기", "치킨", "피자"] },
    { kind: "page", ref: "cvs.html", app: "cvs", group: "pick", title: "편의점 꿀조합·1만 원 한 끼 조합기", desc: "편의점 60가지 조합의 구성·총액·칼로리·단백질", keywords: ["편의점", "꿀조합", "1만 원", "한 끼", "조합", "GS25", "CU"] },
    { kind: "page", ref: "delivery.html", app: "delivery", group: "calc", title: "배달 vs 포장 실결제 비교기", desc: "배달팁·쿠폰·최소주문·포장 할인을 반영한 최종 결제액", keywords: ["배달", "포장", "배달팁", "쿠폰", "비교", "절약", "최소주문"] },
    { kind: "page", ref: "mealprep.html", app: "mealprep", group: "diet", title: "3·5일 치 밀프렙 단가·장보기 계산기", desc: "5가지 테마 25개 식단의 1끼당 단가와 장보기 재료비", keywords: ["밀프렙", "도시락", "식단", "장보기", "단가", "고단백", "다이어트"] },
    { kind: "page", ref: "caffeine.html", app: "caffeine", group: "diet", title: "카페인·당류 체크 & 대체 음료", desc: "하루 카페인 400mg·당류 50g 게이지와 대체 음료", keywords: ["카페인", "당류", "커피", "에너지음료", "대체 음료", "디카페인"] },
    { kind: "page", ref: "homevs.html", app: "homevs", group: "calc", title: "집밥 vs 외식 손익 비교기", desc: "재료비와 조리·설거지 시간을 시급으로 환산한 집밥 손익", keywords: ["집밥", "외식", "비교", "재료비", "시간", "시급", "절약"] },
    { kind: "page", ref: "leftover.html", app: "leftover", group: "keep", title: "냉장고 파먹기 — 남은 재료 레시피", desc: "냉장고 재료 27종으로 71가지 레시피 매칭", keywords: ["냉장고", "파먹기", "레시피", "남은 재료", "자취", "요리"] },
    { kind: "page", ref: "night.html", app: "night", group: "pick", title: "야식·해장 메뉴 추천", desc: "야식·해장 상황과 장소·예산으로 61종 추천", keywords: ["야식", "해장", "숙취", "배달", "편의점", "집밥"] },
    { kind: "page", ref: "spike.html", app: "spike", group: "diet", title: "혈당·나트륨 스파이크 체크", desc: "탄수·당류·나트륨 위험도와 저당·저염 대체 메뉴", keywords: ["혈당", "나트륨", "당류", "저당", "저염", "스파이크", "당뇨", "다이어트"] },
    { kind: "page", ref: "office.html", app: "office", group: "diet", title: "직장인 점심·도시락 비교기", desc: "외식·편의점·도시락 구독·밀프렙의 월·연 식비 비교", keywords: ["직장인", "점심", "도시락", "구독", "밀프렙", "출근", "점심값"] },
    { kind: "page", ref: "solo.html", app: "solo", group: "pick", title: "혼밥 메뉴·식당 추천", desc: "혼밥 레벨·기분·예산으로 36종 추천과 식당 유형", keywords: ["혼밥", "혼자", "1인", "식당", "한산한 시간대"] },
    { kind: "page", ref: "workout.html", app: "workout", group: "diet", title: "칼로리 운동시간 환산기", desc: "야식·간식 20종의 칼로리를 운동 시간으로 환산", keywords: ["운동", "칼로리", "걷기", "조깅", "자전거", "줄넘기", "수영", "계단"] },
    { kind: "page", ref: "weekplan.html", app: "weekplan", group: "diet", title: "주간 7일 식단·장보기 플래너", desc: "7일 식단과 예상 식비·칼로리·장보기 목록", keywords: ["7일", "주간", "식단", "플래너", "장보기", "예산", "일주일", "다이어트"] },
    { kind: "page", ref: "coupon.html", app: "coupon", group: "calc", title: "배달 쿠폰·배달팁 실결제 역산기", desc: "쿠폰 최대 4장 비교와 최소주문 채우기 역산", keywords: ["배달", "쿠폰", "할인", "최소주문", "배달팁", "할인율", "역산"] },
    { kind: "page", ref: "expiry.html", app: "expiry", group: "keep", title: "냉장고 소비기한 관리·장보기 알림", desc: "재료 30종의 소비기한 D-day와 장보기 시기", keywords: ["소비기한", "유통기한", "냉장고", "D-day", "보관", "장보기"] },
    { kind: "page", ref: "monthbudget.html", app: "monthbudget", group: "calc", title: "월 식비 페이스·예산 소진율 계산기", desc: "월말 예상 총식비·하루 권장 한도·한도 안 메뉴", keywords: ["월 식비", "예산", "가계부", "소진율", "한도", "페이스"] },
    { kind: "page", ref: "seasonal.html", app: "seasonal", group: "keep", title: "제철 식재료·오늘의 제철 메뉴", desc: "12개월 제철 수산물 5·채소 5·과일과 대표 메뉴 5", keywords: ["제철", "계절", "수산물", "채소", "과일", "겨울", "1월", "설"] },
    { kind: "page", ref: "alcohol.html", app: "alcohol", group: "calc", title: "술 깨는 시간·혈중알코올농도 계산기", desc: "Widmark 혈중알코올농도·0.00%까지 남은 시간·알코올 칼로리", keywords: ["술", "음주", "알코올", "혈중알코올농도", "BAC", "해장", "운전", "회식", "술자리"] },
    { kind: "page", ref: "splitbill.html", app: "splitbill", group: "calc", title: "회식·술자리 차등 정산 계산기", desc: "1·2·3차 금액과 술 마심·참석 차수로 차등 정산", keywords: ["회식", "술자리", "정산", "더치페이", "N빵", "술값", "모임"] },
    { kind: "page", ref: "foodguide.html", app: "foodguide", group: "keep", title: "재료 대체·보관·손질 사전", desc: "없는 재료 35종의 대체 비율과 38종 보관법 검색", keywords: ["대체", "보관", "손질", "재료", "냉장", "냉동", "실온"] },
    { kind: "page", ref: "unitconv.html", app: "unitconv", group: "keep", title: "요리 계량 단위 변환기", desc: "큰술·밥숟가락·종이컵·ml·g·oz 변환과 인분 배수", keywords: ["계량", "단위", "큰술", "종이컵", "ml", "g", "oz", "변환", "인분"] },
    { kind: "page", ref: "timer.html", app: "timer", group: "keep", title: "라면·파스타·계란 조리 타이머", desc: "프리셋 14종·익힘 3단계·가스·인덕션 조리 타이머", keywords: ["타이머", "라면", "파스타", "계란", "반숙", "완숙", "조리", "알람"] },
    { kind: "page", ref: "seollal.html", app: "seollal", group: "calc", title: "설 명절 상차림 장보기·예산 계산기", desc: "인원과 차릴 음식으로 재료 필요량·예상 예산·장보기", keywords: ["설", "명절", "상차림", "장보기", "차례", "떡국", "갈비찜", "예산", "설날"] },
    { kind: "page", ref: "meatcut.html", app: "meatcut", group: "keep", title: "고기·회 부위별 구이·손질 가이드", desc: "부위 25종의 1인분 양·굽기·고르는 법·총 필요량", keywords: ["고기", "회", "부위", "삼겹살", "소고기", "돼지고기", "닭", "구이", "스테이크"] },
    { kind: "page", ref: "waste.html", app: "waste", group: "keep", title: "음식물·배달 용기 분리배출 가이드", desc: "62종의 목적지 5갈래와 버리는 법·이유", keywords: ["분리배출", "쓰레기", "음식물", "재활용", "배달 용기", "폐식용유", "종량제"] },
    { kind: "page", ref: "protein.html", app: "protein", group: "diet", title: "단백질 1g당 가성비 계산기", desc: "고단백 식품 30종의 1g당 가격과 하루 목표 단백질", keywords: ["단백질", "가성비", "고단백", "닭가슴살", "계란", "두부", "다이어트"] },
    { kind: "page", ref: "holiday-kcal.html", app: "holidaykcal", group: "diet", title: "설 명절 음식 칼로리·나트륨·운동 환산기", desc: "설 명절 음식 28종의 칼로리·나트륨·당류·운동 시간", keywords: ["설", "명절", "칼로리", "나트륨", "당류", "음식", "운동", "떡국", "한과", "설날"] },
    { kind: "page", ref: "reheat.html", app: "reheat", group: "keep", title: "전자레인지·에어프라이어 재가열 시간 계산기", desc: "남은 음식 24종의 기기별 재가열 시간", keywords: ["재가열", "데우기", "전자레인지", "에어프라이어", "팬", "남은 음식", "명절", "설"] },
    { kind: "page", ref: "giftset.html", app: "giftset", group: "calc", title: "설 선물세트 100g당 가성비 비교 계산기", desc: "한우·굴비·과일·견과 선물세트 26종의 100g당 가격과 예산별 세트 수", keywords: ["설", "선물", "선물세트", "가성비", "명절", "한우", "굴비", "견과", "과일", "100g당", "설날"] },
    { kind: "page", ref: "sober.html", app: "sober", group: "calc", title: "한 달 금주·절주 절약 계산기", desc: "술값·칼로리·표준잔 절약과 고위험 음주 기준 체크", keywords: ["금주", "절주", "술", "술값", "절약", "한 달", "1월", "새해", "칼로리", "음주"] },
    { kind: "page", ref: "charye.html", app: "charye", group: "calc", title: "2027 설 차례상 진설·차례 음식 배치 가이드", desc: "전통 5열·간소 3열·불교식 배치도와 준비물 체크리스트", keywords: ["설", "차례", "차례상", "진설", "배치", "제사", "어동육서", "조율이시", "떡국"] },
    { kind: "page", ref: "holiday-leftover.html", app: "hleft", group: "keep", title: "설 연휴 남은 명절 음식 활용 레시피", desc: "남은 전·나물·떡·주찬·한과로 만드는 30가지 요리 매칭", keywords: ["설", "명절", "남은 음식", "남은 전", "활용", "레시피", "나물", "떡국떡", "갈비찜"] },
    { kind: "page", ref: "soup-pot.html", app: "soup", group: "calc", title: "겨울 국물·전골 인원별 추천·재료 계산기", desc: "인원·맵기·육수로 국물·전골 20종 추천과 인원별 재료 양·장보기", keywords: ["겨울", "국물", "전골", "찌개", "탕", "냄비", "육수", "사골", "인원", "장보기", "부대찌개", "김치찌개"] },
    { kind: "page", ref: "ramen-lab.html", app: "ramen", group: "calc", title: "라면 꿀조합·칼로리·나트륨 계산기", desc: "라면 8종과 토핑 14종의 칼로리·나트륨 배분과 꿀조합 3종", keywords: ["라면", "꿀조합", "토핑", "나트륨", "칼로리", "컵라면", "짜장", "비빔면", "계란", "치즈"] },
    { kind: "page", ref: "seasoning-ratio.html", app: "seasoning", group: "calc", title: "한식 양념 비율·만능장 인원별 계량 계산기", desc: "제육볶음·김치찌개·떡볶이 등 한식 18종의 양념 비율·인원별 계량·간 맞춤", keywords: ["양념", "양념 비율", "계량", "큰술", "제육볶음", "김치찌개", "떡볶이", "불고기", "잡채", "만능장"] },
    { kind: "page", ref: "airfryer-guide.html", app: "airfryer", group: "keep", title: "에어프라이어 온도·시간 변환기 — 냉동·오븐 레시피", desc: "냉동·생 식품 24종의 에어프라이어 온도·시간·예열·뒤집기와 오븐→에어프라이어 변환", keywords: ["에어프라이어", "온도", "시간", "변환", "오븐", "전자레인지", "프라이팬", "냉동", "감자튀김", "만두", "삼겹살", "고구마", "연어", "예열", "뒤집기"] },
    { kind: "page", ref: "unit-price.html", app: "unitprice", group: "calc", title: "마트 100g당·1개당 가성비 단가 비교기", desc: "상품 4개의 가격·용량·묶음·쿠폰을 넣어 100g·100ml·1개당 실단가와 절약액 계산", keywords: ["단가", "100g당", "100ml당", "개당", "단가 계산기", "가격 계산", "마트", "장보기", "가성비", "쿠폰"] },
    { kind: "page", ref: "rice-ratio.html", app: "rice", group: "calc", title: "쌀·잡곡 밥물 비율·인분 계산기", desc: "백미·현미·잡곡 등 12종의 인분별 쌀·물·불림·취사·뜸과 완성 밥 중량", keywords: ["쌀", "밥물", "물 비율", "쌀 물 비율", "현미", "잡곡", "찹쌀", "흑미", "보리밥", "콩밥", "오트밀", "쌀죽", "쌀컵", "종이컵", "밥솥", "냄비"] },
    { kind: "page", ref: "broth-ratio.html", app: "broth", group: "calc", title: "국·찌개 육수 황금 비율·인분 계산기", desc: "멸치·다시마·사골·채소·우동·칼국수 12종 육수의 인분별 물·재료·우리 시간·보관", keywords: ["육수", "육수 비율", "멸치 육수", "다시마 육수", "사골 육수", "채소 육수", "우동 육수", "칼국수 육수", "가쓰오", "닭 육수", "바지락", "국물", "찌개"] },
    { kind: "page", ref: "defrost-guide.html", app: "defrost", group: "keep", title: "냉동 해동 시간 가이드 — 고기·해산물·밥·빵", desc: "냉동 고기·닭·해산물·냉동밥·떡·빵 12종을 중량과 냉장·찬물·전자레인지 방법에 맞춰 해동 시간·안전 체크·재냉동 주의까지 계산", keywords: ["해동", "냉동", "해동 시간", "냉장 해동", "찬물 해동", "전자레인지 해동", "고기 해동", "닭가슴살 해동", "삼겹살 해동", "생선 해동", "새우 해동", "냉동밥", "떡 해동", "식빵 해동", "재냉동", "위험 온도대"] },
    { kind: "page", ref: "microwave-watt.html", app: "mwatt", group: "keep", title: "전자레인지 와트(W) 시간 변환기 — 700W·1000W·1200W", desc: "포장의 700W 기준 조리 시간을 내 전자레인지 출력(600~1200W)으로 바꾸고 안전 체크까지", keywords: ["전자레인지", "와트", "W", "700W", "1000W", "1200W", "출력", "조리시간", "환산", "변환", "도시락", "즉석밥", "냉동만두", "냉동피자", "데우기"] },
    { kind: "page", ref: "coffee-brew.html", app: "coffeebrew", group: "keep", title: "커피 원두·물 비율 계산기 — 핸드드립·콜드브루·프렌치프레스", desc: "추출 방식 6종과 잔 수·원두 g·완성량으로 물 ml·얼음 g·분쇄도·물 온도·붓기 순서·카페인까지 계산", keywords: ["커피", "원두", "물 비율", "커피 비율", "홈카페", "핸드드립", "푸어오버", "아이스커피", "급랭", "콜드브루", "더치커피", "프렌치프레스", "에어로프레스", "모카포트", "원두 물", "물 온도", "분쇄도", "블루밍", "카페인"] },
    { kind: "page", ref: "pasta-guide.html", app: "pasta", group: "keep", title: "파스타 면 계량·삶기 타이머 — 인원별 건면·물·소금·알덴테 시간", desc: "면 9종과 인원·식사 스타일·익힘으로 건면 g·물 ml·소금 g·삶기 시간과 실시간 타이머까지", keywords: ["파스타", "스파게티", "링귀니", "페투치니", "카펠리니", "펜네", "푸실리", "리가토니", "파르팔레", "생면", "탈리아텔레", "알덴테", "파스타 삶기", "파스타 면", "면 양", "소금", "타이머", "파스타 물"] },
    { kind: "page", ref: "pickle-brine.html", app: "pickle", group: "keep", title: "피클·장아찌·소금물 염도 계산기 — 단촛물 비율·간장 장아찌·브라이닝", desc: "피클 단촛물 비율과 식초 산도 보정, 간장 장아찌 절임장 ml, 소금물 염도별 천일염·꽃소금 g·큰술까지", keywords: ["피클", "피클물", "단촛물", "장아찌", "간장 장아찌", "양파 장아찌", "소금물", "염도", "염도 계산", "브라이닝", "배추 절임", "절임", "김장", "식초 산도", "천일염", "꽃소금"] },
    { kind: "mode", ref: "bakingpan", app: "bakingpan", group: "keep", title: "베이킹 틀 크기·배합 변환기", desc: "원형·정사각·직사각·파운드·머핀 틀의 면적·부피 배율과 밀가루·설탕·버터·계란 배합 환산", keywords: ["베이킹", "틀 변환", "케이크틀", "원형틀", "정사각틀", "파운드틀", "머핀틀", "호수", "1호", "2호", "3호", "원형", "배합", "레시피 환산", "배율", "면적", "부피", "계란", "굽기 시간", "베이킹파우더"] },
    { kind: "page", ref: "baking-pan.html", app: "bakingpan", group: "keep", title: "베이킹 틀 크기·배합 변환기 — 원형·사각·파운드·머핀", desc: "레시피의 틀을 내 틀로 옮길 때 면적·부피 비례 배율과 밀가루·설탕·버터·계란·우유·베이킹파우더 양을 바로 계산", keywords: ["베이킹", "틀 변환", "케이크틀", "원형틀", "정사각틀", "파운드틀", "머핀틀", "호수", "1호", "2호", "3호", "배합", "레시피 환산", "배율", "계란 계량", "굽기 시간"] },
  ];

  var CHOSUNG_LIST = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  var HANGUL_CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ".split("");
  function toolGroups() { return TOOL_GROUPS; }
  function toolGroupById(id) {
    for (var i = 0; i < TOOL_GROUPS.length; i++) if (TOOL_GROUPS[i].id === id) return TOOL_GROUPS[i];
    return TOOL_GROUPS[0];
  }
  function toolGroupLabel(id) { return toolGroupById(id).label; }
  function toolCatalog() { return TOOL_CATALOG; }
  function toolChosung(text) {
    var out = "";
    var s = String(text == null ? "" : text);
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0xAC00 && c <= 0xD7A3) out += HANGUL_CHO[Math.floor((c - 0xAC00) / 588)];
      else out += s.charAt(i);
    }
    return out;
  }
  function toolNorm(text) {
    return String(text == null ? "" : text).toLowerCase().replace(/\s+/g, "");
  }
  function isChosungQuery(q) {
    if (!q) return false;
    for (var i = 0; i < q.length; i++) {
      var ch = q.charAt(i), c = q.charCodeAt(i);
      var isJamo = CHOSUNG_LIST.indexOf(ch) > -1;
      if (!isJamo) return false;
    }
    return true;
  }
  /* 한 글자 검색(예: "설")은 낱말 첫머리만 맞춥니다 — "설거지" 같은 무관한 부분일치를 줄이기 위함 */
  function toolWordHit(e, q) {
    var parts = String(e.title || "").split(/\s+/).concat(e.keywords || []);
    for (var i = 0; i < parts.length; i++) {
      if (toolNorm(parts[i]).indexOf(q) === 0) return true;
    }
    return false;
  }
  /* 검색: 부분일치(이름·설명·키워드) + 초성(자음만 입력했을 때 이름·키워드의 초성) + 갈래 필터 */
  function toolSearch(query, groupId) {
    var g = groupId || "all";
    var q = toolNorm(query);
    var cho = isChosungQuery(q);
    var out = [];
    for (var i = 0; i < TOOL_CATALOG.length; i++) {
      var e = TOOL_CATALOG[i];
      if (g !== "all" && e.group !== g) continue;
      if (!q) { out.push(e); continue; }
      var hay = toolNorm(e.title + " " + e.desc + " " + (e.keywords || []).join(" "));
      var hit = cho ? false : (q.length === 1 ? toolWordHit(e, q) : hay.indexOf(q) > -1);
      if (!hit && cho) {
        var target = e.title + " " + (e.keywords || []).join(" ");
        hit = toolNorm(toolChosung(target)).indexOf(q) > -1;
      }
      if (hit) out.push(e);
    }
    return out;
  }
  global.MenuPickerCore = {
    toolGroups: toolGroups,
    toolGroupById: toolGroupById,
    toolGroupLabel: toolGroupLabel,
    toolCatalog: toolCatalog,
    toolChosung: toolChosung,
    isChosungQuery: isChosungQuery,
    toolSearch: toolSearch,
    cvsBrands: cvsBrands,
    cvsPurposes: cvsPurposes,
    cvsBudgets: cvsBudgets,
    cvsItems: cvsItems,
    cvsRawCombos: cvsRawCombos,
    cvsBrand: cvsBrand,
    cvsPurpose: cvsPurpose,
    cvsBudget: cvsBudget,
    cvsItemById: cvsItemById,
    cvsBrandName: cvsBrandName,
    cvsPurposeLabel: cvsPurposeLabel,
    cvsBuild: cvsBuild,
    cvsMatches: cvsMatches,
    cvsPool: cvsPool,
    cvsPick: cvsPick,
    cvsPartsLine: cvsPartsLine,
    cvsPurposeLine: cvsPurposeLine,
    cvsText: cvsText,
    PARTY_LIMITS: PARTY_LIMITS,
    PARTY_DEFAULTS: PARTY_DEFAULTS,
    PARTY_MODES: PARTY_MODES,
    PARTY_FOODS: PARTY_FOODS,
    partyFoods: partyFoods,
    partyModes: partyModes,
    partyFood: partyFood,
    partyMode: partyMode,
    partyNormalize: partyNormalize,
    partyClampField: partyClampField,
    partyCalc: partyCalc,
    partyText: partyText,
    homeMenus: homeMenus,
    homeMenu: homeMenu,
    homeDefaults: homeDefaults,
    homeNormalize: homeNormalize,
    homeClampField: homeClampField,
    homeCalc: homeCalc,
    homeText: homeText,
    HOME_LIMITS: HOME_LIMITS,
    HOME_DEFAULTS: HOME_DEFAULTS,
    HOME_MONTH_COUNT: HOME_MONTH_COUNT,
    HOME_YEAR_COUNT: HOME_YEAR_COUNT,
    safeRestrictions: safeRestrictions,
    safeSituations: safeSituations,
    safeDishes: safeDishes,
    safeRestriction: safeRestriction,
    safeSituation: safeSituation,
    safeDishById: safeDishById,
    safeNormalize: safeNormalize,
    safeDishOk: safeDishOk,
    safeDishMatches: safeDishMatches,
    safePool: safePool,
    safePick: safePick,
    safeText: safeText,
    SAFE_CONTAINS: SAFE_CONTAINS,
    mealprepThemes: mealprepThemes,
    mealprepTheme: mealprepTheme,
    mealprepPeriods: mealprepPeriods,
    mealprepPeriod: mealprepPeriod,
    mealprepPeopleLimit: mealprepPeopleLimit,
    mealprepNormalize: mealprepNormalize,
    mealprepCalc: mealprepCalc,
    mealprepText: mealprepText,
    MEALPREP_DEFAULTS: MEALPREP_DEFAULTS,
    MEALPREP_PEOPLE_LIMIT: MEALPREP_PEOPLE_LIMIT,
    caffeineGroups: caffeineGroups,
    caffeineGroup: caffeineGroup,
    caffeineItems: caffeineItems,
    caffeineItem: caffeineItem,
    caffeineAlternatives: caffeineAlternatives,
    caffeineAlt: caffeineAlt,
    caffeineNormalize: caffeineNormalize,
    caffeineCalc: caffeineCalc,
    CAFFEINE_MAX_QTY: CAFFEINE_MAX_QTY,
    CAFFEINE_REC_COUNT: CAFFEINE_REC_COUNT,
    WORKOUT_DEFAULT_WEIGHT: WORKOUT_DEFAULT_WEIGHT,
    WORKOUT_WEIGHT_MIN: WORKOUT_WEIGHT_MIN,
    WORKOUT_WEIGHT_MAX: WORKOUT_WEIGHT_MAX,
    WORKOUT_KCAL_MAX: WORKOUT_KCAL_MAX,
    workoutMenus: workoutMenus,
    workoutMenu: workoutMenu,
    workoutExercises: workoutExercises,
    workoutExercise: workoutExercise,
    workoutNormalize: workoutNormalize,
    workoutCalc: workoutCalc,
    workoutTimeLabel: workoutTimeLabel,
    workoutText: workoutText,
    soloLevels: soloLevels,
    soloLevel: soloLevel,
    soloMoods: soloMoods,
    soloMood: soloMood,
    soloBudgets: soloBudgets,
    soloBudget: soloBudget,
    soloDishes: soloDishes,
    soloDish: soloDish,
    soloNormalize: soloNormalize,
    soloFilterLabel: soloFilterLabel,
    soloDishLevelLabel: soloDishLevelLabel,
    soloPool: soloPool,
    soloPick: soloPick,
    soloText: soloText,
    nightGroups: nightGroups,
    nightGroupsView: nightGroupsView,
    nightSituations: nightSituations,
    nightSituationById: nightSituationById,
    nightPlaces: nightPlaces,
    nightPlaceById: nightPlaceById,
    nightPlaceLabel: nightPlaceLabel,
    nightBudgets: nightBudgets,
    nightBudgetById: nightBudgetById,
    nightBudgetLabel: nightBudgetLabel,
    nightItems: nightItems,
    nightItemById: nightItemById,
    nightNormalize: nightNormalize,
    nightPool: nightPool,
    nightFilterLabel: nightFilterLabel,
    nightPick: nightPick,
    nightText: nightText,
    SPIKE_THRESHOLDS: SPIKE_THRESHOLDS,
    SPIKE_FACTORS: SPIKE_FACTORS,
    SPIKE_LEVELS: SPIKE_LEVELS,
    spikeLevelOf: spikeLevelOf,
    spikeMenuGroups: spikeMenuGroups,
    spikeCheck: spikeCheck,
    spikeAlternatives: spikeAlternatives,
    spikeText: spikeText,
    OFFICE_TYPES: OFFICE_TYPES,
    OFFICE_PREPS: OFFICE_PREPS,
    OFFICE_BUDGETS: OFFICE_BUDGETS,
    OFFICE_ASSUME: OFFICE_ASSUME,
    OFFICE_LIMITS: OFFICE_LIMITS,
    OFFICE_DEFAULTS: OFFICE_DEFAULTS,
    officeTypeById: officeTypeById,
    officePrepById: officePrepById,
    officeBudgetById: officeBudgetById,
    officeNormalize: officeNormalize,
    officeClampField: officeClampField,
    officeCalc: officeCalc,
    officeValuePool: officeValuePool,
    officeValueMenus: officeValueMenus,
    officePickValue: officePickValue,
    officeAssumptionsText: officeAssumptionsText,
    officeText: officeText,
    WEEKPLAN_MEALS: WEEKPLAN_MEALS,
    WEEKPLAN_STYLES: WEEKPLAN_STYLES,
    WEEKPLAN_BUDGETS: WEEKPLAN_BUDGETS,
    WEEKPLAN_BUDGET_LIMITS: WEEKPLAN_BUDGET_LIMITS,
    WEEKPLAN_DEFAULTS: WEEKPLAN_DEFAULTS,
    WEEKPLAN_VALUE_CAP: WEEKPLAN_VALUE_CAP,
    weekplanMealById: weekplanMealById,
    weekplanStyleById: weekplanStyleById,
    weekplanNormalize: weekplanNormalize,
    weekplanClampField: weekplanClampField,
    weekplanStyleMatch: weekplanStyleMatch,
    weekplanPools: weekplanPools,
    weekplanPlan: weekplanPlan,
    weekplanRedrawDay: weekplanRedrawDay,
    weekplanSummary: weekplanSummary,
    weekplanText: weekplanText,
    COUPON_DEFAULTS: COUPON_DEFAULTS,
    COUPON_LIMITS: COUPON_LIMITS,
    COUPON_MAX_COUPONS: COUPON_MAX_COUPONS,
    COUPON_TYPES: COUPON_TYPES,
    couponNormalize: couponNormalize,
    couponClampField: couponClampField,
    couponClampCouponField: couponClampCouponField,
    couponDiscountFor: couponDiscountFor,
    couponLabel: couponLabel,
    couponCalc: couponCalc,
    couponText: couponText,
    EXPIRY_SOON_DAYS: EXPIRY_SOON_DAYS,
    EXPIRY_MAX_ITEMS: EXPIRY_MAX_ITEMS,
    EXPIRY_BACKUP_VERSION: EXPIRY_BACKUP_VERSION,
    expiryData: expiryData,
    expiryItems: expiryItems,
    expiryCategories: expiryCategories,
    expiryStorages: expiryStorages,
    expiryItemById: expiryItemById,
    expiryStorageById: expiryStorageById,
    expiryStorageLabel: expiryStorageLabel,
    expiryCategoriesView: expiryCategoriesView,
    expiryDateKey: expiryDateKey,
    expiryAddDays: expiryAddDays,
    expiryDiffDays: expiryDiffDays,
    expiryMonthDay: expiryMonthDay,
    expiryNormalize: expiryNormalize,
    expiryNormalizeItem: expiryNormalizeItem,
    expiryStatusKey: expiryStatusKey,
    expiryStatusLabel: expiryStatusLabel,
    expiryDDayLabel: expiryDDayLabel,
    expiryCalc: expiryCalc,
    expiryRecs: expiryRecs,
    expiryText: expiryText,
    expiryAddItem: expiryAddItem,
    expiryRemoveItem: expiryRemoveItem,
    expirySetStorage: expirySetStorage,
    expirySetBought: expirySetBought,
    expiryResetBought: expiryResetBought,
    expiryBackupJson: expiryBackupJson,
    expiryBackupParse: expiryBackupParse,
    expiryBackupImport: expiryBackupImport,
    MONTHBUDGET_BUDGETS: MONTHBUDGET_BUDGETS,
    MONTHBUDGET_LIMITS: MONTHBUDGET_LIMITS,
    MONTHBUDGET_DEFAULTS: MONTHBUDGET_DEFAULTS,
    MONTHBUDGET_REC_COUNT: MONTHBUDGET_REC_COUNT,
    monthBudgetNormalize: monthBudgetNormalize,
    monthBudgetClampField: monthBudgetClampField,
    monthBudgetCalc: monthBudgetCalc,
    monthBudgetFromMeals: monthBudgetFromMeals,
    monthBudgetMenuRecs: monthBudgetMenuRecs,
    monthBudgetCalendar: monthBudgetCalendar,
    monthBudgetText: monthBudgetText,
    seasonalData: seasonalData,
    seasonalSeasons: seasonalSeasons,
    seasonalSeasonById: seasonalSeasonById,
    seasonalMonths: seasonalMonths,
    seasonalNormalizeMonth: seasonalNormalizeMonth,
    seasonalMonth: seasonalMonth,
    seasonalSeasonOf: seasonalSeasonOf,
    seasonalSeasonLabel: seasonalSeasonLabel,
    seasonalItemNames: seasonalItemNames,
    seasonalText: seasonalText,
    alcoholData: alcoholData,
    alcoholDrinks: alcoholDrinks,
    alcoholDrinkById: alcoholDrinkById,
    alcoholLimits: alcoholLimits,
    alcoholNormalize: alcoholNormalize,
    alcoholClampField: alcoholClampField,
    alcoholDrinkGrams: alcoholDrinkGrams,
    alcoholDurationText: alcoholDurationText,
    alcoholCalc: alcoholCalc,
    alcoholText: alcoholText,
    splitData: splitData,
    splitRounds: splitRounds,
    splitRoundDef: splitRoundDef,
    splitLimits: splitLimits,
    splitPresets: splitPresets,
    splitPresetById: splitPresetById,
    splitPeopleCount: splitPeopleCount,
    splitAmountValue: splitAmountValue,
    splitAmountInput: splitAmountInput,
    splitLabel: splitLabel,
    splitDefaultState: splitDefaultState,
    splitNormalize: splitNormalize,
    splitEvenShares: splitEvenShares,
    splitbillCalc: splitbillCalc,
    splitbillText: splitbillText,
    foodguideData: foodguideData,
    foodguideSubs: foodguideSubs,
    foodguideStorage: foodguideStorage,
    foodguideSubCats: foodguideSubCats,
    foodguideStoCats: foodguideStoCats,
    foodguidePopular: foodguidePopular,
    foodguideSubCatLabel: foodguideSubCatLabel,
    foodguideStoCatLabel: foodguideStoCatLabel,
    foodguideSubById: foodguideSubById,
    foodguideStorageById: foodguideStorageById,
    foodguideNormalizeQuery: foodguideNormalizeQuery,
    foodguideTokens: foodguideTokens,
    foodguideFilter: foodguideFilter,
    foodguideText: foodguideText,
    UNITCONV_DEFAULTS: UNITCONV_DEFAULTS,
    UNITCONV_LIMITS: UNITCONV_LIMITS,
    UNITCONV_UNITS: UNITCONV_UNITS,
    UNITCONV_INGREDIENTS: UNITCONV_INGREDIENTS,
    unitconvUnits: unitconvUnits,
    unitconvIngredients: unitconvIngredients,
    unitconvUnitById: unitconvUnitById,
    unitconvIngredientById: unitconvIngredientById,
    unitconvNormalize: unitconvNormalize,
    unitconvFmt: unitconvFmt,
    unitconvCalc: unitconvCalc,
    unitconvText: unitconvText,
    TIMER_DEFAULTS: TIMER_DEFAULTS,
    TIMER_GROUPS: TIMER_GROUPS,
    TIMER_HEATS: TIMER_HEATS,
    timerGroups: timerGroups,
    timerGroupById: timerGroupById,
    timerPresets: timerPresets,
    timerPresetById: timerPresetById,
    timerDoneness: timerDoneness,
    timerDonenessById: timerDonenessById,
    timerHeats: timerHeats,
    timerHeatById: timerHeatById,
    timerDefaults: timerDefaults,
    timerNormalize: timerNormalize,
    timerFormat: timerFormat,
    timerDuration: timerDuration,
    timerText: timerText,
    SELLAL_DEFAULTS: SELLAL_DEFAULTS,
    SELLAL_LIMITS: SELLAL_LIMITS,
    SELLAL_DISHES: SELLAL_DISHES,
    SELLAL_PRESETS: SELLAL_PRESETS,
    seollalDishes: seollalDishes,
    seollalPresets: seollalPresets,
    seollalDishById: seollalDishById,
    seollalPresetById: seollalPresetById,
    seollalPeople: seollalPeople,
    seollalNormalize: seollalNormalize,
    seollalPresetOf: seollalPresetOf,
    seollalNeedText: seollalNeedText,
    seollalCalc: seollalCalc,
    seollalText: seollalText,
    MEATCUT_DEFAULTS: MEATCUT_DEFAULTS,
    MEATCUT_LIMITS: MEATCUT_LIMITS,
    MEATCUT_GROUPS: MEATCUT_GROUPS,
    MEATCUT_CUTS: MEATCUT_CUTS,
    meatcutGroups: meatcutGroups,
    meatcutCuts: meatcutCuts,
    meatcutPopular: meatcutPopular,
    meatcutGroupById: meatcutGroupById,
    meatcutGroupLabel: meatcutGroupLabel,
    meatcutCutById: meatcutCutById,
    meatcutNormalizeQuery: meatcutNormalizeQuery,
    meatcutTokens: meatcutTokens,
    meatcutPeople: meatcutPeople,
    meatcutNormalize: meatcutNormalize,
    meatcutHaystack: meatcutHaystack,
    meatcutFilter: meatcutFilter,
    meatcutTotalGrams: meatcutTotalGrams,
    meatcutGramText: meatcutGramText,
    meatcutText: meatcutText,
    wasteData: wasteData,
    wasteDestinations: wasteDestinations,
    wasteGroups: wasteGroups,
    wasteItems: wasteItems,
    wastePopular: wastePopular,
    wasteGroupById: wasteGroupById,
    wasteGroupLabel: wasteGroupLabel,
    wasteDestinationById: wasteDestinationById,
    wasteDestinationLabel: wasteDestinationLabel,
    wasteItemById: wasteItemById,
    wasteNormalizeQuery: wasteNormalizeQuery,
    wasteTokens: wasteTokens,
    wasteNormalize: wasteNormalize,
    wasteHaystack: wasteHaystack,
    wasteFilter: wasteFilter,
    wasteText: wasteText,
    proteinData: proteinData,
    proteinGoals: proteinGoals,
    proteinGroups: proteinGroups,
    proteinFoods: proteinFoods,
    proteinLimits: proteinLimits,
    proteinDefaults: proteinDefaults,
    proteinGoalById: proteinGoalById,
    proteinGroupById: proteinGroupById,
    proteinGroupLabel: proteinGroupLabel,
    proteinFoodById: proteinFoodById,
    proteinWeight: proteinWeight,
    proteinNormalize: proteinNormalize,
    proteinRound1: proteinRound1,
    proteinGramText: proteinGramText,
    proteinVolumeText: proteinVolumeText,
    proteinAmountText: proteinAmountText,
    proteinCalc: proteinCalc,
    proteinText: proteinText,
    hkData: hkData,
    hkGroups: hkGroups,
    hkFoods: hkFoods,
    hkExercises: hkExercises,
    hkPresets: hkPresets,
    hkDaily: hkDaily,
    hkLimits: hkLimits,
    hkDefaults: hkDefaults,
    hkGroupById: hkGroupById,
    hkGroupLabel: hkGroupLabel,
    hkFoodById: hkFoodById,
    hkPresetById: hkPresetById,
    hkWeight: hkWeight,
    hkCountClean: hkCountClean,
    hkCountsKey: hkCountsKey,
    hkPresetCounts: hkPresetCounts,
    hkPresetMatch: hkPresetMatch,
    hkNormalize: hkNormalize,
    hkPct: hkPct,
    hkTimeText: hkTimeText,
    hkCalc: hkCalc,
    hkText: hkText,
    rhData: rhData,
    rhAppliances: rhAppliances,
    rhStates: rhStates,
    rhGroups: rhGroups,
    rhFoods: rhFoods,
    rhNotes: rhNotes,
    rhDefaults: rhDefaults,
    rhApplianceById: rhApplianceById,
    rhApplianceLabel: rhApplianceLabel,
    rhStateById: rhStateById,
    rhStateLabel: rhStateLabel,
    rhGroupById: rhGroupById,
    rhGroupLabel: rhGroupLabel,
    rhFoodById: rhFoodById,
    rhNormalize: rhNormalize,
    rhRound5: rhRound5,
    rhTimeText: rhTimeText,
    rhMinutesText: rhMinutesText,
    rhCalc: rhCalc,
    rhText: rhText,
    gsData: gsData,
    gsGroups: gsGroups,
    gsGroupById: gsGroupById,
    gsGroupLabel: gsGroupLabel,
    gsSets: gsSets,
    gsPresets: gsPresets,
    gsPresetById: gsPresetById,
    gsDefaults: gsDefaults,
    gsCategoryMedian: gsCategoryMedian,
    gsNormalize: gsNormalize,
    gsCalc: gsCalc,
    gsText: gsText,
    drData: drData,
    drSexes: drSexes,
    drSexById: drSexById,
    drDrinks: drDrinks,
    drDrinkById: drDrinkById,
    drGoals: drGoals,
    drGoalById: drGoalById,
    drTips: drTips,
    drDrinkInfo: drDrinkInfo,
    drNormalize: drNormalize,
    drCalc: drCalc,
    drText: drText,
    drGoalPerWeek: drGoalPerWeek,
    drDefaults: drDefaults,
    cyData: cyData,
    cyStyles: cyStyles,
    cyStyleById: cyStyleById,
    cyItems: cyItems,
    cyItemById: cyItemById,
    cyRules: cyRules,
    cyPlan: cyPlan,
    cyLayout: cyLayout,
    cyNormalize: cyNormalize,
    cyCalc: cyCalc,
    cyText: cyText,
    hlData: hlData,
    hlCategories: hlCategories,
    hlCategoryById: hlCategoryById,
    hlItems: hlItems,
    hlItemById: hlItemById,
    hlKinds: hlKinds,
    hlKindById: hlKindById,
    hlRecipes: hlRecipes,
    hlPresets: hlPresets,
    hlPresetById: hlPresetById,
    hlFeaturedIds: hlFeaturedIds,
    hlRecipeItems: hlRecipeItems,
    hlApplyPreset: hlApplyPreset,
    hlNormalize: hlNormalize,
    hlCalc: hlCalc,
    hlText: hlText,
    soupData: soupData,
    soupSpices: soupSpices,
    soupSpiceById: soupSpiceById,
    soupSpiceByLevel: soupSpiceByLevel,
    soupBroths: soupBroths,
    soupBrothById: soupBrothById,
    soupMenus: soupMenus,
    soupMenuById: soupMenuById,
    soupPresets: soupPresets,
    soupPresetById: soupPresetById,
    soupApplyPreset: soupApplyPreset,
    soupAmountText: soupAmountText,
    soupPerText: soupPerText,
    soupJosa: soupJosa,
    soupNormalize: soupNormalize,
    soupCalc: soupCalc,
    soupText: soupText,
    ramenData: ramenData,
    ramenBases: ramenBases,
    ramenBaseById: ramenBaseById,
    ramenPowders: ramenPowders,
    ramenPowderById: ramenPowderById,
    ramenIntakes: ramenIntakes,
    ramenIntakeById: ramenIntakeById,
    ramenToppings: ramenToppings,
    ramenToppingById: ramenToppingById,
    ramenPresets: ramenPresets,
    ramenPresetById: ramenPresetById,
    ramenApplyPreset: ramenApplyPreset,
    ramenDailySodium: ramenDailySodium,
    ramenSodiumLevel: ramenSodiumLevel,
    ramenNormalize: ramenNormalize,
    ramenCalc: ramenCalc,
    ramenText: ramenText,
    seasoningData: seasoningData,
    seasoningTastes: seasoningTastes,
    seasoningTasteById: seasoningTasteById,
    seasoningDishes: seasoningDishes,
    seasoningDishById: seasoningDishById,
    seasoningPresets: seasoningPresets,
    seasoningPresetById: seasoningPresetById,
    seasoningFamilies: seasoningFamilies,
    seasoningFamilyById: seasoningFamilyById,
    seasoningUnits: seasoningUnits,
    seasoningUnitLabel: seasoningUnitLabel,
    seasoningDefaults: seasoningDefaults,
    seasoningSpoonMl: seasoningSpoonMl,
    seasoningTasteMult: seasoningTasteMult,
    seasoningNum: seasoningNum,
    seasoningFormat: seasoningFormat,
    seasoningNormalize: seasoningNormalize,
    seasoningPresetOf: seasoningPresetOf,
    seasoningApplyPreset: seasoningApplyPreset,
    seasoningCalc: seasoningCalc,
    seasoningText: seasoningText,
    airfryerData: airfryerData,
    airfryerFoods: airfryerFoods,
    airfryerFoodById: airfryerFoodById,
    airfryerGroups: airfryerGroups,
    airfryerGroupById: airfryerGroupById,
    airfryerThicknesses: airfryerThicknesses,
    airfryerThicknessById: airfryerThicknessById,
    airfryerDevices: airfryerDevices,
    airfryerDeviceById: airfryerDeviceById,
    airfryerPresets: airfryerPresets,
    airfryerPresetById: airfryerPresetById,
    airfryerDefaults: airfryerDefaults,
    airfryerServingFactor: airfryerServingFactor,
    airfryerConvert: airfryerConvert,
    airfryerSourceLabel: airfryerSourceLabel,
    airfryerNormalize: airfryerNormalize,
    airfryerPresetOf: airfryerPresetOf,
    airfryerApplyPreset: airfryerApplyPreset,
    airfryerCalc: airfryerCalc,
    airfryerCustomCalc: airfryerCustomCalc,
    airfryerText: airfryerText,
    unitpriceUnits: unitpriceUnits,
    unitpriceUnitById: unitpriceUnitById,
    unitpricePresets: unitpricePresets,
    unitpricePresetById: unitpricePresetById,
    unitpriceDefaults: unitpriceDefaults,
    unitpriceNormalize: unitpriceNormalize,
    unitpricePresetOf: unitpricePresetOf,
    unitpriceApplyPreset: unitpriceApplyPreset,
    unitpriceCalc: unitpriceCalc,
    unitpriceText: unitpriceText,
    riceTools: riceTools,
    riceToolById: riceToolById,
    riceGroups: riceGroups,
    riceGroupById: riceGroupById,
    riceGrains: riceGrains,
    riceGrainById: riceGrainById,
    ricePresets: ricePresets,
    ricePresetById: ricePresetById,
    riceDefaults: riceDefaults,
    riceNormalize: riceNormalize,
    ricePresetOf: ricePresetOf,
    riceApplyPreset: riceApplyPreset,
    riceCalc: riceCalc,
    riceText: riceText,
    brothStrengths: brothStrengths,
    brothStrengthById: brothStrengthById,
    brothGroups: brothGroups,
    brothGroupById: brothGroupById,
    brothList: brothList,
    brothById: brothById,
    brothPresets: brothPresets,
    brothPresetById: brothPresetById,
    brothDefaults: brothDefaults,
    brothNormalize: brothNormalize,
    brothPresetOf: brothPresetOf,
    brothApplyPreset: brothApplyPreset,
    brothCalc: brothCalc,
    brothText: brothText,
    defrostMethods: defrostMethods,
    defrostMethodById: defrostMethodById,
    defrostGroups: defrostGroups,
    defrostGroupById: defrostGroupById,
    defrostFoods: defrostFoods,
    defrostFoodById: defrostFoodById,
    defrostPresets: defrostPresets,
    defrostPresetById: defrostPresetById,
    defrostDefaults: defrostDefaults,
    defrostLimits: defrostLimits,
    defrostWeightText: defrostWeightText,
    defrostDurText: defrostDurText,
    defrostRangeText: defrostRangeText,
    defrostTimes: defrostTimes,
    defrostNormalize: defrostNormalize,
    defrostPresetOf: defrostPresetOf,
    defrostApplyPreset: defrostApplyPreset,
    defrostCalc: defrostCalc,
    defrostText: defrostText,
    mwattWattages: mwattWattages,
    mwattWattageByW: mwattWattageByW,
    mwattRounds: mwattRounds,
    mwattGroups: mwattGroups,
    mwattGroupById: mwattGroupById,
    mwattPresets: mwattPresets,
    mwattPresetById: mwattPresetById,
    mwattDefaults: mwattDefaults,
    mwattLimits: mwattLimits,
    mwattDurText: mwattDurText,
    mwattTimeText: mwattTimeText,
    mwattConvertSec: mwattConvertSec,
    mwattNormalize: mwattNormalize,
    mwattPresetOf: mwattPresetOf,
    mwattApplyPreset: mwattApplyPreset,
    mwattCalc: mwattCalc,
    mwattText: mwattText,
    cbMethods: cbMethods,
    cbMethodById: cbMethodById,
    cbStrengths: cbStrengths,
    cbStrengthById: cbStrengthById,
    cbBases: cbBases,
    cbQuick: function () { return cbData().quick || {}; },
    cbPresets: cbPresets,
    cbPresetById: cbPresetById,
    cbDefaults: cbDefaults,
    cbLimits: cbLimits,
    cbBeansText: cbBeansText,
    cbRatioOf: cbRatioOf,
    cbRatioText: cbRatioText,
    cbNormalize: cbNormalize,
    cbPresetOf: cbPresetOf,
    cbApplyPreset: cbApplyPreset,
    cbCalc: cbCalc,
    cbText: cbText,
    paShapes: paShapes,
    paShapeById: paShapeById,
    paStyles: paStyles,
    paStyleById: paStyleById,
    paDonenesses: paDonenesses,
    paDonenessById: paDonenessById,
    paWaterModes: paWaterModes,
    paWaterModeById: paWaterModeById,
    paQuick: function () { return paData().quick || {}; },
    paPresets: paPresets,
    paPresetById: paPresetById,
    paDefaults: paDefaults,
    paLimits: paLimits,
    paNormalize: paNormalize,
    paPresetOf: paPresetOf,
    paApplyPreset: paApplyPreset,
    paCookText: paCookText,
    paSaltText: paSaltText,
    paTbspText: paTbspText,
    paTspText: paTspText,
    paCalc: paCalc,
    paText: paText,
    pkTabs: pkTabs,
    pkTabById: pkTabById,
    pkPickleRatios: pkPickleRatios,
    pkPickleRatioById: pkPickleRatioById,
    pkAcids: pkAcids,
    pkAcidByPct: pkAcidByPct,
    pkJangRatios: pkJangRatios,
    pkJangRatioById: pkJangRatioById,
    pkSaltTypes: pkSaltTypes,
    pkSalinityRanges: pkSalinityRanges,
    pkSalinityRangeById: pkSalinityRangeById,
    pkQuick: pkQuick,
    pkPresets: pkPresets,
    pkPresetById: pkPresetById,
    pkDefaults: pkDefaults,
    pkLimits: pkLimits,
    pkNormalize: pkNormalize,
    pkPresetOf: pkPresetOf,
    pkApplyPreset: pkApplyPreset,
    pkSalinityMatch: pkSalinityMatch,
    pkTbspText: pkTbspText,
    pkTspText: pkTspText,
    pkNumStr: pkNumStr,
    pkCalc: pkCalc,
    pkText: pkText,
    bpShapes: bpShapes,
    bpShapeById: bpShapeById,
    bpHosu: bpHosu,
    bpHosuById: bpHosuById,
    bpHosuOf: bpHosuOf,
    bpStandards: bpStandards,
    bpQuick: bpQuick,
    bpPresets: bpPresets,
    bpPresetById: bpPresetById,
    bpDefaults: bpDefaults,
    bpLimits: bpLimits,
    bpNormalize: bpNormalize,
    bpGeometry: bpGeometry,
    bpPanLabel: bpPanLabel,
    bpPresetKey: bpPresetKey,
    bpPresetOf: bpPresetOf,
    bpApplyPreset: bpApplyPreset,
    bpNumStr: bpNumStr,
    bpFactorStr: bpFactorStr,
    bpCalc: bpCalc,
    bpText: bpText,
    shareStateEncode: shareStateEncode,
    shareStateDecode: shareStateDecode,
    shareUtf8Bytes: shareUtf8Bytes,
    shareUtf8String: shareUtf8String,
    SHARE_STATE_MAX_CHARS: SHARE_STATE_MAX_CHARS,
    cafeSituations: cafeSituations,
    cafeCaffeines: cafeCaffeines,
    cafeBudgets: cafeBudgets,
    cafeSnacks: cafeSnacks,
    cafeSituation: cafeSituation,
    cafeCaffeine: cafeCaffeine,
    cafeBudget: cafeBudget,
    cafeSnackById: cafeSnackById,
    cafeDrinks: cafeDrinks,
    cafeDrinkIsCaffeine: cafeDrinkIsCaffeine,
    cafeDrinkMatches: cafeDrinkMatches,
    cafeSnackMatches: cafeSnackMatches,
    cafeCaffeineMatches: cafeCaffeineMatches,
    cafePairScore: cafePairScore,
    cafeSnackPool: cafeSnackPool,
    cafeComboBuild: cafeComboBuild,
    cafePool: cafePool,
    cafePick: cafePick,
    cafeBadges: cafeBadges,
    cafeReason: cafeReason,
    cafeText: cafeText,
    CAFE_MAX_SNACKS: CAFE_MAX_SNACKS,
    DELIVERY_DEFAULTS: DELIVERY_DEFAULTS,
    DELIVERY_LIMITS: DELIVERY_LIMITS,
    DELIVERY_TYPES: DELIVERY_TYPES,
    DELIVERY_WEEK_ORDERS: DELIVERY_WEEK_ORDERS,
    DELIVERY_MONTH_ORDERS: DELIVERY_MONTH_ORDERS,
    DELIVERY_YEAR_ORDERS: DELIVERY_YEAR_ORDERS,
    deliveryType: deliveryType,
    deliveryNormalize: deliveryNormalize,
    deliveryClampField: deliveryClampField,
    deliveryCalc: deliveryCalc,
    deliveryText: deliveryText,
    MEAL_KINDS: MEAL_KINDS,
    MEAL_LIMIT: MEAL_LIMIT,
    mealKindOf: mealKindOf,
    mealDateKey: mealDateKey,
    mealKey: mealKey,
    mealNormalize: mealNormalize,
    mealAdd: mealAdd,
    mealRemove: mealRemove,
    mealEntriesOnDate: mealEntriesOnDate,
    mealMonthGrid: mealMonthGrid,
    mealTop: mealTop,
    mealKindCounts: mealKindCounts,
    mealStats: mealStats,
    anjuAlcohols: anjuAlcohols,
    anjuPeople: anjuPeople,
    anjuMoods: anjuMoods,
    anjuAlcohol: anjuAlcohol,
    anjuPeopleById: anjuPeopleById,
    anjuMood: anjuMood,
    anjuCombo: anjuCombo,
    anjuDish: anjuDish,
    anjuPool: anjuPool,
    anjuVotePicks: anjuVotePicks,
    anjuPick: anjuPick,
    anjuText: anjuText,
    categories: categories,
    categoryById: categoryById,
    itemsOf: itemsOf,
    itemById: itemById,
    findItemAnywhere: findItemAnywhere,
    priceLabel: priceLabel,
    comma: comma,
    kcalLabel: kcalLabel,
    formInfo: formInfo,
    formLabel: formLabel,
    ingredients: ingredients,
    ingredientsLine: ingredientsLine,
    metaLine: metaLine,
    FORMS: FORMS,
    EXCLUDE_META: EXCLUDE_META,
    isFavorite: isFavorite,
    toggleFavorite: toggleFavorite,
    removeFavorite: removeFavorite,
    favoriteItems: favoriteItems,
    RECENT_TOOLS_MAX: RECENT_TOOLS_MAX,
    FAV_TOOLS_MAX: FAV_TOOLS_MAX,
    toolListClean: toolListClean,
    recentToolPush: recentToolPush,
    isFavTool: isFavTool,
    toggleFavTool: toggleFavTool,
    removeFavTool: removeFavTool,
    optionValues: optionValues,
    filterOptionList: filterOptionList,
    optionCounts: optionCounts,
    matchesOption: matchesOption,
    matchesFilters: matchesFilters,
    filterPool: filterPool,
    activeFilterCount: activeFilterCount,
    pickRandom: pickRandom,
    shuffle: shuffle,
    sample: sample,
    tournamentPlan: tournamentPlan,
    createTournament: createTournament,
    currentPair: currentPair,
    progress: progress,
    choose: choose,
    undo: undo,
    roundLabel: roundLabel,
    isRecent: isRecent,
    recentIds: recentIds,
    recentWindowIds: recentWindowIds,
    RECENT_WINDOW_OPTIONS: RECENT_WINDOW_OPTIONS,
    addHistory: addHistory,
    historyLabel: historyLabel,
    DIET_FILTERS: DIET_FILTERS,
    dietFilterList: dietFilterList,
    dietFilterByKey: dietFilterByKey,
    normalizeDietFilters: normalizeDietFilters,
    activeDietCount: activeDietCount,
    dietFlagFor: dietFlagFor,
    passesDietFlags: passesDietFlags,
    passesDietItem: passesDietItem,
    passesDietBrand: passesDietBrand,
    passesDietMeal: passesDietMeal,
    passesDietEntry: passesDietEntry,
    dietBadgesFor: dietBadgesFor,
    dietBadges: dietBadges,
    dietBadgesForItem: dietBadgesForItem,
    pairingBadges: pairingBadges,
    favoritesOnlyPool: favoritesOnlyPool,
    mapUrls: mapUrls,
    mapSearchQuery: mapSearchQuery,
    coupangSearchUrl: coupangSearchUrl,
    CARD_FOOTER: CARD_FOOTER,
    resultCardData: resultCardData,
    wrapTextLines: wrapTextLines,
    shareText: shareText,
    drinkPairing: drinkPairing,
    pairingSentence: pairingSentence,
    voteCandidates: voteCandidates,
    voteText: voteText,
    weekPlan: weekPlan,
    redrawWeekDay: redrawWeekDay,
    weekPlanText: weekPlanText,
    weekDates: weekDates,
    weekLabel: weekLabel,
    weekStart: weekStart,
    WEEK_DAYS: WEEK_DAYS,
    WEEK_DAYS_7: WEEK_DAYS_7,
    WEEKLY_DAY_OPTIONS: WEEKLY_DAY_OPTIONS,
    WEEKLY_MEAL_OPTIONS: WEEKLY_MEAL_OPTIONS,
    WEEKLY_BUDGET_OPTIONS: WEEKLY_BUDGET_OPTIONS,
    WEEKLY_STYLE_OPTIONS: WEEKLY_STYLE_OPTIONS,
    WEEKLY_UNDER_CAP: WEEKLY_UNDER_CAP,
    WEEKLY_SOFT_CAP: WEEKLY_SOFT_CAP,
    weeklyOptionLabel: weeklyOptionLabel,
    weeklyDates: weeklyDates,
    weeklyStyleMatch: weeklyStyleMatch,
    weeklyPool: weeklyPool,
    weeklySelect: weeklySelect,
    weeklySummary: weeklySummary,
    weeklyPlan: weeklyPlan,
    redrawWeeklyDay: redrawWeeklyDay,
    weeklyPlanText: weeklyPlanText,
    NUT_SOURCES: NUT_SOURCES,
    NUT_KCAL_RANGES: NUT_KCAL_RANGES,
    NUT_PROTEIN_OPTIONS: NUT_PROTEIN_OPTIONS,
    NUT_SORTS: NUT_SORTS,
    nutritionForMenu: nutritionForMenu,
    nutritionForBrand: nutritionForBrand,
    nutritionKcalRange: nutritionKcalRange,
    nutritionEntries: nutritionEntries,
    nutritionCountsBySource: nutritionCountsBySource,
    nutritionSearch: nutritionSearch,
    nutritionMacroLine: nutritionMacroLine,
    LADDER_MIN: LADDER_MIN,
    LADDER_MAX: LADDER_MAX,
    LADDER_DEFAULT_SIZE: LADDER_DEFAULT_SIZE,
    LADDER_LEVELS: LADDER_LEVELS,
    ladderSizeOptions: ladderSizeOptions,
    ladderCount: ladderCount,
    ladderDefaultNames: ladderDefaultNames,
    createLadder: createLadder,
    ladderTrace: ladderTrace,
    ladderResults: ladderResults,
    ladderIsOneToOne: ladderIsOneToOne,
    ladderGeometry: ladderGeometry,
    ladderTracePath: ladderTracePath,
    fillLadderMenus: fillLadderMenus,
    ladderMenuLabel: ladderMenuLabel,
    shortenText: shortenText,
    ladderText: ladderText,
    ROULETTE_MIN: ROULETTE_MIN,
    ROULETTE_MAX: ROULETTE_MAX,
    ROULETTE_CX: ROULETTE_CX,
    ROULETTE_CY: ROULETTE_CY,
    ROULETTE_R: ROULETTE_R,
    rouletteKindList: rouletteKindList,
    rouletteKind: rouletteKind,
    rouletteColors: rouletteColors,
    rouletteCount: rouletteCount,
    rouletteSizeOptions: rouletteSizeOptions,
    rouletteDefaultNames: rouletteDefaultNames,
    rouletteSlice: rouletteSlice,
    rouletteSpin: rouletteSpin,
    rouletteWinner: rouletteWinner,
    rouletteSlicePath: rouletteSlicePath,
    rouletteLabel: rouletteLabel,
    rouletteResultLine: rouletteResultLine,
    rouletteText: rouletteText,
    brandGroups: brandGroups,
    brandGroupById: brandGroupById,
    brandAllItems: brandAllItems,
    brandItems: brandItems,
    brandItemById: brandItemById,
    brandPick: brandPick,
    brandPriceLabel: brandPriceLabel,
    brandPriceRange: brandPriceRange,
    brandKcalLabel: brandKcalLabel,
    brandPartsLine: brandPartsLine,
    brandFeatureLines: brandFeatureLines,
    brandGroupLabel: brandGroupLabel,
    brandKicker: brandKicker,
    brandTitle: brandTitle,
    brandShareText: brandShareText,
    fridgeCategories: fridgeCategories,
    fridgeIngredients: fridgeIngredients,
    fridgeRecipes: fridgeRecipes,
    fridgeIngredientById: fridgeIngredientById,
    fridgeIngredientLabel: fridgeIngredientLabel,
    fridgeIngredientLabels: fridgeIngredientLabels,
    fridgeGroups: fridgeGroups,
    fridgeRecipeById: fridgeRecipeById,
    fridgeMatch: fridgeMatch,
    fridgeRank: fridgeRank,
    fridgePossible: fridgePossible,
    fridgePick: fridgePick,
    toggleFridgeIngredient: toggleFridgeIngredient,
    fridgeTimeLabel: fridgeTimeLabel,
    fridgeKcalLabel: fridgeKcalLabel,
    fridgeMatchLine: fridgeMatchLine,
    fridgeShareText: fridgeShareText,
    leftoverCategories: leftoverCategories,
    leftoverIngredients: leftoverIngredients,
    leftoverIngredientById: leftoverIngredientById,
    leftoverIngredientLabel: leftoverIngredientLabel,
    leftoverIngredientLabels: leftoverIngredientLabels,
    leftoverGroups: leftoverGroups,
    leftoverKinds: leftoverKinds,
    leftoverKindById: leftoverKindById,
    leftoverKindLabel: leftoverKindLabel,
    leftoverFilters: leftoverFilters,
    leftoverFilterById: leftoverFilterById,
    leftoverRecipes: leftoverRecipes,
    leftoverRecipeById: leftoverRecipeById,
    leftoverMatch: leftoverMatch,
    leftoverGapLabel: leftoverGapLabel,
    leftoverNormalize: leftoverNormalize,
    leftoverRank: leftoverRank,
    leftoverCounts: leftoverCounts,
    leftoverPick: leftoverPick,
    leftoverTimeLabel: leftoverTimeLabel,
    leftoverKcalLabel: leftoverKcalLabel,
    leftoverMissingLine: leftoverMissingLine,
    leftoverShareText: leftoverShareText,
    courseSituations: courseSituations,
    courseBudgets: courseBudgets,
    courseSecondTypes: courseSecondTypes,
    courseThirdTypes: courseThirdTypes,
    courseSituationById: courseSituationById,
    courseBudgetById: courseBudgetById,
    courseSecondTypeById: courseSecondTypeById,
    courseThirdTypeById: courseThirdTypeById,
    coursePeopleOptions: coursePeopleOptions,
    coursePeopleCount: coursePeopleCount,
    courseFirstPool: courseFirstPool,
    courseSecondPool: courseSecondPool,
    courseThirdPool: courseThirdPool,
    courseIsShared: courseIsShared,
    courseSharePlates: courseSharePlates,
    courseStepPriceLabel: courseStepPriceLabel,
    courseCombos: courseCombos,
    coursePick: coursePick,
    courseReason: courseReason,
    courseTotalLabel: courseTotalLabel,
    courseGroupTotalLabel: courseGroupTotalLabel,
    courseText: courseText,
    SETTLE_MIN: SETTLE_MIN,
    SETTLE_MAX: SETTLE_MAX,
    settleModeList: settleModeList,
    settleMode: settleMode,
    settlePeopleCount: settlePeopleCount,
    settlePeopleOptions: settlePeopleOptions,
    settleDefaultNames: settleDefaultNames,
    settleParseAmount: settleParseAmount,
    settleAmountLabel: settleAmountLabel,
    settlePick: settlePick,
    settleUpdate: settleUpdate,
    settleHeadline: settleHeadline,
    settleText: settleText,
    dietMeals: dietMeals,
    dietGoals: dietGoals,
    dietActivities: dietActivities,
    dietFilters: dietFilters,
    dietKinds: dietKinds,
    dietGoalById: dietGoalById,
    dietActivityById: dietActivityById,
    dietFilterById: dietFilterById,
    dietKindById: dietKindById,
    dietMealById: dietMealById,
    dietKindLabel: dietKindLabel,
    dietKcalLabel: dietKcalLabel,
    dietMacroLine: dietMacroLine,
    dietPriceLabel: dietPriceLabel,
    dietDensity: dietDensity,
    dietMatchesFilter: dietMatchesFilter,
    dietFilterCount: dietFilterCount,
    dietFilterCounts: dietFilterCounts,
    dietMealsFor: dietMealsFor,
    dietFilterNote: dietFilterNote,
    dietPick: dietPick,
    dietBmiLabel: dietBmiLabel,
    dietCalc: dietCalc,
    dietCalcLine: dietCalcLine,
    dietShareText: dietShareText,
    DIET_LIMITS: DIET_LIMITS,
    DIET_MIN_KCAL: DIET_MIN_KCAL,
    VOTE_MIN: VOTE_MIN,
    VOTE_MAX: VOTE_MAX,
    voteCleanPicks: voteCleanPicks,
    voteEncode: voteEncode,
    voteDecode: voteDecode,
    voteUrl: voteUrl,
    votePollLabel: votePollLabel,
    voteLinkText: voteLinkText,
    voteChoiceText: voteChoiceText,
    SIT_BUDGETS: SIT_BUDGETS,
    SIT_TAG_REASONS: SIT_TAG_REASONS,
    situationList: situationList,
    situationById: situationById,
    situationGroups: situationGroups,
    situationBudgetKey: situationBudgetKey,
    situationBudgetLabel: situationBudgetLabel,
    situationItems: situationItems,
    situationPool: situationPool,
    situationReason: situationReason,
    situationPick: situationPick,
    situationShareText: situationShareText,
    VALUE_MODES: VALUE_MODES,
    valueMinOptions: valueMinOptions,
    valueModes: valueModes,
    valueGroups: valueGroups,
    valueGroupById: valueGroupById,
    valueGroupLabel: valueGroupLabel,
    valueCombos: valueCombos,
    valueComboById: valueComboById,
    valueMinLimits: valueMinLimits,
    valueParseMin: valueParseMin,
    valueMinValid: valueMinValid,
    valueComboTotals: valueComboTotals,
    valueKcalLabel: valueKcalLabel,
    valueFit: valueFit,
    valueAnnotate: valueAnnotate,
    valueRows: valueRows,
    valuePick: valuePick,
    valueSummary: valueSummary,
    valueComboText: valueComboText,
    shoppingData: shoppingData,
    shoppingGroups: shoppingGroups,
    shoppingGroupLabel: shoppingGroupLabel,
    shoppingIngredients: shoppingIngredients,
    shoppingIngredientById: shoppingIngredientById,
    shoppingIngredientsFor: shoppingIngredientsFor,
    shoppingNormalizeCustom: shoppingNormalizeCustom,
    shoppingCleanCustom: shoppingCleanCustom,
    shoppingNormalizeMenus: shoppingNormalizeMenus,
    shoppingList: shoppingList,
    shoppingOwnedCount: shoppingOwnedCount,
    shoppingText: shoppingText,
    shoppingCoupangUrl: shoppingCoupangUrl,
    SAVINGS_LIMITS: SAVINGS_LIMITS,
    SAVINGS_FIELDS: SAVINGS_FIELDS,
    SAVINGS_DEFAULTS: SAVINGS_DEFAULTS,
    SAVINGS_WEEKS_PER_MONTH: SAVINGS_WEEKS_PER_MONTH,
    SAVINGS_WEEKS_PER_YEAR: SAVINGS_WEEKS_PER_YEAR,
    SAVINGS_ITEMS: SAVINGS_ITEMS,
    savingsNormalize: savingsNormalize,
    savingsClampField: savingsClampField,
    savingsCalc: savingsCalc,
    savingsAffordable: savingsAffordable,
    savingsNextItem: savingsNextItem,
    savingText: savingText,
    mealsText: mealsText,
    mealsBackupJson: mealsBackupJson,
    mealsBackupImport: mealsBackupImport,
    shoppingBackupJson: shoppingBackupJson,
    shoppingBackupImport: shoppingBackupImport,
    backupEncode: backupEncode,
    backupDecode: backupDecode,
    backupUrl: backupUrl,
    backupParse: backupParse,
    backupSummary: backupSummary,
    BACKUP_LINK_MAX: BACKUP_LINK_MAX,
    BACKUP_FILE_MAX: BACKUP_FILE_MAX,
    nutritionText: nutritionText,
    caffeineText: caffeineText,
    COUPANG_PARTNER_ID: COUPANG_PARTNER_ID,
    COUPANG_WIDGET_ID: COUPANG_WIDGET_ID,
    COUPANG_DISCLOSURE: COUPANG_DISCLOSURE,
    COUPANG_RECO_MODES: COUPANG_RECO_MODES,
    coupangKeywordUrl: coupangKeywordUrl,
    coupangBannerSrc: coupangBannerSrc,
    COUPANG_RECO_TIERS: COUPANG_RECO_TIERS,
    coupangRecoContextKey: coupangRecoContextKey,
    coupangRecoTier: coupangRecoTier,
    coupangReco: coupangReco,
    coupangRecoKey: coupangRecoKey,
    resumeMapClean: resumeMapClean,
    resumeEntry: resumeEntry,
    resumeLink: resumeLink,
    parseQuery: parseQuery
  };
})(typeof window !== "undefined" ? window : globalThis);
