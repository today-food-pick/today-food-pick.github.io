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
    parseQuery: parseQuery
  };
})(typeof window !== "undefined" ? window : globalThis);
