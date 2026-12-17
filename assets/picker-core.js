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
      var hit = false;
      for (var j = 0; j < values.length; j++) {
        if (matchesOption(item, category, key, values[j])) { hit = true; break; }
      }
      if (!hit) return false;
    }
    return true;
  }

  function filterPool(items, category, filters, excludeIds) {
    var ex = excludeIds || [];
    var out = [];
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      if (ex.indexOf(item.id) > -1) continue;
      if (!matchesFilters(item, category, filters)) continue;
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
    if (def.kind === "budget" || def.kind === "temp") {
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

  /* 각 칩에 표시할 "이 칩을 고르면 몇 개" (다른 그룹 조건은 반영) */
  function optionCounts(items, category, filters, key, excludeIds) {
    var ex = excludeIds || [];
    var base = items.filter(function (it) {
      return ex.indexOf(it.id) === -1 && matchesFilters(it, category, filters, key);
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

  function addHistory(history, item, categoryId, nowIso, max) {
    var limit = max || 12;
    var entry = {
      id: item.id,
      name: item.name,
      emoji: item.emoji,
      category: categoryId,
      at: nowIso || new Date().toISOString()
    };
    var rest = (history || []).filter(function (h) {
      return !(h.id === entry.id && h.category === entry.category);
    });
    return [entry].concat(rest).slice(0, limit);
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

  /* ---------- 결과 카드 이미지 ---------- */
  function resultCardData(category, item) {
    var cat = category || {};
    var it = item || {};
    var meta = [];
    if (it.group) meta.push(it.group);
    var price = priceLabel(it);
    if (price) meta.push(price);
    return {
      badge: "오늘 뭐 먹지?",
      kicker: cat.resultLabel || "오늘의 메뉴",
      emoji: it.emoji || "🍽️",
      name: it.name || "",
      group: it.group || "",
      price: price,
      meta: meta.join(" · "),
      note: it.note || "",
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
    var lines = [
      "🍽️ 오늘 " + category.shareLabel + " 결정 완료!",
      item.emoji + " " + item.name + " (" + item.group + " · " + priceLabel(item) + ")",
      "왜? " + item.note,
      "짝: " + item.pairing,
      "",
      "눈 감고 눌러도 3초 만에 정해지는 메뉴 뽑기 👇",
      url || "https://today-food-pick.github.io/"
    ];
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

  global.MenuPickerCore = {
    categories: categories,
    categoryById: categoryById,
    itemsOf: itemsOf,
    itemById: itemById,
    findItemAnywhere: findItemAnywhere,
    priceLabel: priceLabel,
    comma: comma,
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
    addHistory: addHistory,
    historyLabel: historyLabel,
    mapUrls: mapUrls,
    mapSearchQuery: mapSearchQuery,
    coupangSearchUrl: coupangSearchUrl,
    CARD_FOOTER: CARD_FOOTER,
    resultCardData: resultCardData,
    wrapTextLines: wrapTextLines,
    shareText: shareText,
    parseQuery: parseQuery
  };
})(typeof window !== "undefined" ? window : globalThis);
