/* =========================================================
   푸드픽 — 비교함 (결과 비교·기록 저장함)
   ---------------------------------------------------------
   · 홈 뽑기 결과와 전용 계산기 결과를 localStorage(foodpick_saved_results_v1)에
     최대 20건까지 저장하고, 최대 3개를 골라 A vs B 나란히 비교표로 보여 줍니다.
   · 순수 클라이언트 전용: 외부 전송·네트워크 요청 0.
     시크릿(비공개) 창처럼 localStorage 가 막힌 환경에서는 메모리 저장으로 대체합니다.
   · 순수 함수(makeItem·addItem·removeItem·compareTable·renderBox)는
     tests/picker.test.js 단위 테스트로 검증합니다.
   ========================================================= */
(function (global) {
  "use strict";

  var LS_KEY = "foodpick_saved_results_v1";
  var MAX_ITEMS = 20;
  var MAX_COMPARE = 3;
  var BASE = "https://today-food-pick.github.io/";

  var MODE_LABELS = {
    pick: "메뉴 뽑기",
    holidaykcal: "명절 음식 칼로리", reheat: "재가열 시간", splitbill: "회식·술자리 정산", seollal: "설 상차림",
    delivery: "배달 vs 포장", party: "모임 주문", homevs: "집밥 vs 외식", mealprep: "밀프렙",
    caffeine: "카페인·당류", spike: "혈당·나트륨 체크", office: "직장인 점심", coupon: "배달 쿠폰",
    expiry: "소비기한 관리", monthbudget: "월 식비 페이스", seasonal: "제철 식재료", alcohol: "술 깨는 시간",
    foodguide: "재료 대체·보관", unitconv: "계량 변환", timer: "조리 타이머", meatcut: "고기·회 가이드",
    waste: "분리배출 가이드", protein: "단백질 가성비",
    giftset: "설 선물세트 가성비", sober: "한 달 금주 절약",
    charye: "설 차례상 진설", hleft: "남은 명절 음식 레시피",
    soup: "겨울 국물·전골", ramen: "라면 꿀조합", seasoning: "한식 양념 비율", airfryer: "에어프라이어", unitprice: "마트 단가 비교", rice: "쌀·밥물 계량", broth: "국·찌개 육수 비율", defrost: "냉동 해동 가이드", mwatt: "전자레인지 와트 변환", coffeebrew: "커피 원두·물 비율", pasta: "파스타 면 계량·삶기", pickle: "피클·장아찌·소금물 염도", bakingpan: "베이킹 틀 변환"
  };
  var MODE_PAGES = {
    holidaykcal: "holiday-kcal.html", reheat: "reheat.html", splitbill: "splitbill.html", seollal: "seollal.html",
    delivery: "delivery.html", party: "party.html", homevs: "homevs.html", mealprep: "mealprep.html",
    caffeine: "caffeine.html", spike: "spike.html", office: "office.html", coupon: "coupon.html",
    expiry: "expiry.html", monthbudget: "monthbudget.html", seasonal: "seasonal.html", alcohol: "alcohol.html",
    foodguide: "foodguide.html", unitconv: "unitconv.html", timer: "timer.html", meatcut: "meatcut.html",
    waste: "waste.html", protein: "protein.html",
    giftset: "giftset.html", sober: "sober.html",
    charye: "charye.html", hleft: "holiday-leftover.html",
    soup: "soup-pot.html", ramen: "ramen-lab.html", seasoning: "seasoning-ratio.html", airfryer: "airfryer-guide.html", unitprice: "unit-price.html", rice: "rice-ratio.html", broth: "broth-ratio.html", defrost: "defrost-guide.html", mwatt: "microwave-watt.html", coffeebrew: "coffee-brew.html", pasta: "pasta-guide.html", pickle: "pickle-brine.html", bakingpan: "baking-pan.html"
  };

  var idSeq = 0;
  var memo = [];   /* localStorage 가 막혔을 때의 메모리 대체 저장 */

  /* ---------- 작은 도우미 ---------- */
  function core() { return (typeof global !== "undefined" && global.MenuPickerCore) || null; }
  function safe(fn, fallback) { try { var v = fn(); return v == null ? fallback : v; } catch (e) { return fallback; } }

  function comma(n) {
    var v = Math.round(Number(n) || 0);
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  function trimTo(s, max) {
    var t = String(s == null ? "" : s).replace(/\s+/g, " ").trim();
    if (t.length <= max) return t;
    return t.slice(0, max - 1).replace(/\s+$/, "") + "…";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function toNum(v) {
    if (typeof v === "number" && isFinite(v)) return v;
    var m = String(v == null ? "" : v).replace(/,/g, "").match(/-?\d+(?:\.\d+)?/);
    return m ? Number(m[0]) : null;
  }
  function field(k, v, n, u) {
    var o = { k: trimTo(k, 14), v: trimTo(v, 40) };
    if (n != null && isFinite(n)) o.n = Math.round(Number(n) * 100) / 100;
    if (u) o.u = String(u);
    return o;
  }
  function cleanFields(list) {
    var out = [], seen = {};
    if (!Array.isArray(list)) return out;
    list.forEach(function (f) {
      if (!f || !f.k) return;
      var k = trimTo(f.k, 14);
      if (!k || seen[k]) return;
      var v = trimTo(f.v == null ? "" : f.v, 40);
      if (!v) return;
      seen[k] = 1;
      var o = { k: k, v: v };
      if (f.n != null && f.n !== "" && isFinite(Number(f.n))) o.n = Math.round(Number(f.n) * 100) / 100;
      if (f.u) o.u = String(f.u);
      out.push(o);
    });
    return out.slice(0, 8);
  }
  function cleanLines(list) {
    var out = [];
    if (!Array.isArray(list)) return out;
    list.forEach(function (line) {
      var t = trimTo(line, 120);
      if (t) out.push(t);
    });
    return out.slice(0, 6);
  }
  function nextId() {
    idSeq += 1;
    return "cb" + Date.now().toString(36) + "-" + idSeq.toString(36) + Math.floor(Math.random() * 1296).toString(36);
  }
  function dateLabel(at) {
    try {
      var d = new Date(at);
      if (isNaN(d.getTime())) return "";
      function pad(n) { return n < 10 ? "0" + n : String(n); }
      return (d.getMonth() + 1) + "/" + d.getDate() + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
    } catch (e) { return ""; }
  }

  /* ---------- 저장 항목 정리 ---------- */
  function normalizeItem(raw) {
    if (!raw || typeof raw !== "object") return null;
    var mode = trimTo(raw.mode || "generic", 20) || "generic";
    var page = raw.page != null ? String(raw.page) : (MODE_PAGES[mode] || "");
    var link = raw.link ? String(raw.link) : (page || "index.html");
    var url = raw.url ? String(raw.url) : (/^https?:/.test(link) ? link : BASE + link.replace(/^index\.html\??/, "?"));
    var title = trimTo(raw.title || "", 50);
    if (!title) return null;
    return {
      id: String(raw.id || ""),
      at: String(raw.at || ""),
      mode: mode,
      modeLabel: trimTo(raw.modeLabel || MODE_LABELS[mode] || mode, 24),
      page: trimTo(page, 40),
      link: trimTo(link, 80),
      url: url,
      title: title,
      kicker: trimTo(raw.kicker || "", 44),
      headline: trimTo(raw.headline || "", 60),
      sub: trimTo(raw.sub || "", 80),
      fields: cleanFields(raw.fields),
      lines: cleanLines(raw.lines)
    };
  }

  function normalize(list) {
    if (!Array.isArray(list)) return [];
    var seen = {}, out = [];
    list.forEach(function (raw) {
      var it = normalizeItem(raw);
      if (!it || !it.id) return;
      if (seen[it.id]) return;
      seen[it.id] = 1;
      out.push(it);
    });
    return out.slice(0, MAX_ITEMS);
  }

  function signature(it) {
    if (!it) return "";
    var f = (it.fields || []).map(function (x) { return x.k + "=" + x.v; }).join("|");
    return [it.mode, it.title, it.headline, f].join("||");
  }

  /* ---------- 저장 항목 만들기 ---------- */
  function makeItem(o) {
    o = o || {};
    var mode = trimTo(o.mode || "generic", 20) || "generic";
    var page = o.page != null ? String(o.page) : (MODE_PAGES[mode] || "");
    var link = o.link ? String(o.link) : (page || "index.html");
    var url = o.url ? String(o.url) : (/^https?:/.test(link) ? link : BASE + link.replace(/^index\.html\??/, "?"));
    return normalizeItem({
      id: o.id || nextId(),
      at: o.at || new Date().toISOString(),
      mode: mode,
      modeLabel: o.modeLabel || MODE_LABELS[mode] || mode,
      page: page, link: link, url: url,
      title: o.title || o.modeLabel || MODE_LABELS[mode] || mode,
      kicker: o.kicker || "",
      headline: o.headline || "",
      sub: o.sub || "",
      fields: o.fields,
      lines: o.lines
    });
  }

  /* 홈 뽑기 결과 — 메뉴 이름·칼로리·가격·종류·식사 형태 */
  function fromPick(cat, item) {
    if (!cat || !item) return null;
    var K = core();
    var kcal = String(safe(function () { return K.kcalLabel(item); }, "") || "");
    var price = String(safe(function () { return K.priceLabel(item); }, "") || "");
    var form = String(safe(function () { return K.formLabel(item); }, "") || "");
    var fields = [];
    if (kcal) fields.push(field("칼로리", kcal, toNum(kcal), "kcal"));
    if (price) fields.push(field("가격", price, toNum(price), "원"));
    if (item.group) fields.push(field("종류", item.group));
    if (form) fields.push(field("식사 형태", form));
    var headline = [kcal, price].filter(Boolean).join(" · ") || item.name;
    var lines = cleanLines([
      item.note ? "추천 한마디 — " + item.note : "",
      item.pairing ? ((cat.pairingLabel || "어울리는 짝") + " — " + item.pairing) : "",
      item.tags && item.tags.length ? "태그 — " + item.tags.slice(0, 4).join(" · ") : ""
    ]);
    var menuLink = "index.html?menu=" + encodeURIComponent(item.id || "");
    return makeItem({
      mode: "pick",
      modeLabel: MODE_LABELS.pick,
      title: item.name,
      kicker: cat.short || cat.label || "",
      headline: headline,
      sub: [item.group, form].filter(Boolean).join(" · "),
      fields: fields,
      lines: lines,
      page: "index.html",
      link: menuLink,
      url: BASE + "?menu=" + encodeURIComponent(item.id || "")
    });
  }

  /* 설 명절 음식 칼로리 — 조합 A vs B 칼로리·나트륨 비교 */
  function fromHolidayKcal(calc) {
    if (!calc) return null;
    var sel = (calc.selected || []).map(function (it) { return it.name + (it.count > 1 ? " ×" + it.count : ""); });
    var fields = [
      field("칼로리", comma(calc.kcal) + " kcal", calc.kcal, "kcal"),
      field("나트륨", comma(calc.sodium) + " mg", calc.sodium, "mg"),
      field("당류", calc.sugar + " g", calc.sugar, "g"),
      field("하루 칼로리", calc.kcalPct + "%", calc.kcalPct, "%"),
      field("하루 나트륨", calc.sodiumPct + "%", calc.sodiumPct, "%"),
      field("담은 음식", calc.items + "가지", calc.items, "가지"),
      field("걷기 운동", (calc.exercises && calc.exercises[0]) ? calc.exercises[0].timeText : "-")
    ];
    var lines = cleanLines([
      sel.length ? "담은 음식 — " + sel.slice(0, 6).join(" · ") + (sel.length > 6 ? " 외 " + (sel.length - 6) + "가지" : "") : "담은 음식 없음",
      calc.exercises && calc.exercises[1] ? "조깅 — " + calc.exercises[1].timeText : ""
    ]);
    return makeItem({
      mode: "holidaykcal",
      title: calc.presetLabel + " · " + calc.items + "가지",
      kicker: calc.weight + "kg",
      headline: comma(calc.kcal) + " kcal",
      sub: "나트륨 " + comma(calc.sodium) + "mg(" + calc.sodiumPct + "%) · 당류 " + calc.sugar + "g · " + calc.weight + "kg",
      fields: fields,
      lines: lines,
      page: "holiday-kcal.html"
    });
  }

  /* 재가열 시간 — 음식·기기·상태 비교 */
  function fromReheat(res) {
    if (!res || !res.food) return null;
    var food = res.food;
    var timeSec = res.available ? (res.kind === "mw" ? res.seconds : (res.minutes || 0) * 60) : null;
    var fields = [field("시간", res.available ? res.timeText : "맞지 않음", timeSec, "초")];
    if (res.available && res.kind === "af" && res.temp) fields.push(field("온도", res.temp + "℃", res.temp, "℃"));
    fields.push(field("기기", res.applianceLabel || ""));
    fields.push(field("보관 상태", res.stateLabel || ""));
    fields.push(field("음식", food.name + (food.serving ? " " + food.serving : "")));
    if (food.groupLabel) fields.push(field("음식 갈래", food.groupLabel));
    return makeItem({
      mode: "reheat",
      title: food.name + " · " + res.stateLabel,
      kicker: res.applianceLabel || "",
      headline: res.headline || "",
      sub: (res.applianceLabel ? res.applianceLabel + " · " : "") + res.stateLabel,
      fields: fields,
      lines: cleanLines([
        res.detail || "",
        res.altText ? "다른 기기 — " + res.altText : "",
        food.tip ? "팁 — " + food.tip : ""
      ]),
      page: "reheat.html"
    });
  }

  /* 회식·술자리 정산 — 회식 예산 비교 */
  function fromSplitbill(calc) {
    if (!calc) return null;
    var fields = [
      field("총액", comma(calc.total) + "원", calc.total, "원"),
      field("1인 평균", comma(calc.perHead) + "원", calc.perHead, "원"),
      field("음식·안주", comma(calc.foodTotal) + "원", calc.foodTotal, "원"),
      field("술·주류", comma(calc.drinkTotal) + "원", calc.drinkTotal, "원"),
      field("인원", calc.people + "명", calc.people, "명")
    ];
    if (calc.hasNonDrinker) {
      fields.push(field("술 마신 평균", comma(calc.avgDrinker) + "원", calc.avgDrinker, "원"));
      fields.push(field("안 마신 평균", comma(calc.avgNonDrinker) + "원", calc.avgNonDrinker, "원"));
    }
    var active = (calc.activeRounds || []).map(function (r) {
      var rd = calc.rounds[r];
      return rd ? rd.label + " " + comma(rd.total) + "원" : "";
    }).filter(Boolean);
    return makeItem({
      mode: "splitbill",
      title: calc.people + "명 · " + active.length + "개 차수",
      kicker: "회식·술자리 정산",
      headline: calc.total ? "총 " + comma(calc.total) + "원 · 1인 " + comma(calc.perHead) + "원" : "0원",
      sub: active.join(" · "),
      fields: fields,
      lines: cleanLines(active.length ? ["차수별 — " + active.join(" · ")] : []),
      page: "splitbill.html"
    });
  }

  /* 설 명절 상차림 — 상차림·인원별 장보기 예산 비교 */
  function fromSeollal(calc) {
    if (!calc) return null;
    var K = core();
    var preset = null;
    try { preset = K && K.seollalPresetById ? K.seollalPresetById(calc.preset) : null; } catch (e) { preset = null; }
    var dishes = calc.dishes || [];
    var dishNames = dishes.map(function (d) { return d.name; });
    var fields = [
      field("총 예상 금액", comma(calc.total) + "원", calc.total, "원"),
      field("1인당", comma(calc.perPerson) + "원", calc.perPerson, "원"),
      field("인원", calc.people + "명", calc.people, "명"),
      field("상차림", dishes.length + "가지", dishes.length, "가지"),
      field("장보기 품목", (calc.shopping || []).length + "개", (calc.shopping || []).length, "개")
    ];
    return makeItem({
      mode: "seollal",
      title: calc.people + "명 · " + (preset ? preset.label : "직접 고른 상차림"),
      kicker: "설 명절 상차림",
      headline: "총 " + comma(calc.total) + "원 · 1인당 " + comma(calc.perPerson) + "원",
      sub: dishNames.slice(0, 4).join(" · "),
      fields: fields,
      lines: cleanLines(dishNames.length ? ["상차림 — " + dishNames.join(" · ")] : []),
      page: "seollal.html"
    });
  }

  /* 복사 문구에서 만든 공용 카드 spec(share-card.js)을 저장 항목으로 */
  function parseFieldsFromLines(lines) {
    var out = [];
    (lines || []).forEach(function (line) {
      var t = String(line || "").trim();
      if (!t) return;
      var m = t.match(/^([^:：—]{1,16})\s*[:：]\s*(.+)$/);
      if (!m) return;
      out.push(field(m[1], m[2]));
    });
    return out;
  }

  function fromSpec(spec, opts) {
    if (!spec) return null;
    opts = opts || {};
    var mode = opts.mode || spec.kind || "generic";
    var page = opts.page || (opts.mode && MODE_PAGES[opts.mode]) || "";
    return makeItem({
      mode: mode,
      modeLabel: (opts.mode && MODE_LABELS[opts.mode]) || spec.mode || MODE_LABELS[mode] || mode,
      title: spec.kicker || spec.hero || spec.mode || "",
      kicker: spec.mode || "",
      headline: spec.hero || "",
      sub: spec.kicker || "",
      fields: parseFieldsFromLines(spec.lines || []),
      lines: spec.lines || [],
      page: page,
      link: page || "index.html",
      url: (page ? BASE + page : (spec.link || BASE))
    });
  }

  /* ---------- 목록 연산 (순수) ---------- */
  function addItem(list, item) {
    var cur = normalize(list);
    if (!item) return { list: cur, added: false, duplicate: false, item: null };
    var clean = normalizeItem(item);
    if (!clean) return { list: cur, added: false, duplicate: false, item: null };
    if (!clean.id) clean.id = nextId();
    if (!clean.at) clean.at = new Date().toISOString();
    var sig = signature(clean);
    for (var i = 0; i < cur.length; i++) {
      if (signature(cur[i]) === sig) return { list: cur, added: false, duplicate: true, item: cur[i] };
    }
    var next = [clean].concat(cur).slice(0, MAX_ITEMS);
    return { list: next, added: true, duplicate: false, item: clean };
  }

  function removeItem(list, id) {
    if (!id) return normalize(list);
    return normalize(list).filter(function (it) { return it.id !== id; });
  }

  function clearList() { return []; }

  function pickToggle(picked, id, max) {
    var limit = max || MAX_COMPARE;
    var cur = Array.isArray(picked) ? picked.slice() : [];
    var i = cur.indexOf(id);
    if (i > -1) { cur.splice(i, 1); return { list: cur, on: false, limited: false }; }
    if (cur.length >= limit) return { list: cur, on: false, limited: true };
    cur.push(id);
    return { list: cur, on: true, limited: false };
  }

  /* 저장 목록 순서(최신순)대로 고른 항목만 추려 최대 3개 */
  function pickedItems(list, picked) {
    var ids = picked || [];
    var out = [];
    normalize(list).forEach(function (it) { if (ids.indexOf(it.id) > -1) out.push(it); });
    return out.slice(0, MAX_COMPARE);
  }

  function compareTable(items) {
    var arr = (items || []).filter(Boolean).slice(0, MAX_COMPARE);
    if (arr.length < 2) return null;
    var rows = [
      { k: "도구", vals: arr.map(function (it) { return it.modeLabel || ""; }) },
      { k: "핵심 결과", hero: true, vals: arr.map(function (it) { return it.headline || "-"; }) }
    ];
    var keys = [], seen = {};
    arr.forEach(function (it) {
      (it.fields || []).forEach(function (f) {
        if (!f || !f.k || seen[f.k]) return;
        seen[f.k] = 1;
        keys.push(f.k);
      });
    });
    keys.forEach(function (k) {
      rows.push({
        k: k,
        vals: arr.map(function (it) {
          var f = (it.fields || []).filter(function (x) { return x.k === k; })[0];
          return f ? f.v : "-";
        })
      });
    });
    return {
      cols: arr.map(function (it) { return { id: it.id, title: it.title, modeLabel: it.modeLabel }; }),
      rows: rows
    };
  }

  /* ---------- localStorage ---------- */
  function safeStorage() {
    try {
      if (typeof global === "undefined" || !global.localStorage) return null;
      var st = global.localStorage;
      st.getItem(LS_KEY);
      return st;
    } catch (e) { return null; }
  }

  function load(storage) {
    var st = storage === undefined ? safeStorage() : storage;
    if (!st) return normalize(memo);
    try {
      var raw = st.getItem(LS_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      var list = normalize(parsed);
      memo = list;
      return list;
    } catch (e) { return normalize(memo); }
  }

  function save(storage, list) {
    var clean = normalize(list).slice(0, MAX_ITEMS);
    memo = clean;
    var st = storage === undefined ? safeStorage() : storage;
    if (!st) return false;
    try { st.setItem(LS_KEY, JSON.stringify(clean)); return true; } catch (e) { return false; }
  }

  /* ---------- 비교함 HTML (순수 문자열) ---------- */
  function itemSub(it) {
    var parts = [it.modeLabel || ""];
    if (it.headline) parts.push(it.headline);
    var d = dateLabel(it.at);
    if (d) parts.push(d);
    return parts.filter(Boolean).join(" · ");
  }

  function tableMarkup(items) {
    var table = compareTable(items);
    if (!table) {
      return '<p class="compare-box__need" id="compare-need">비교할 결과를 <b>2개 이상</b> 골라 주세요. (지금 ' + items.length + '개 선택)</p>';
    }
    var tags = ["A", "B", "C"];
    var head = '<tr><th scope="col" class="compare-table__rowhead">항목</th>' + table.cols.map(function (c, i) {
      return '<th scope="col"><span class="compare-table__tag">' + tags[i] + '</span><span class="compare-table__name">' + esc(c.title) + "</span></th>";
    }).join("") + "</tr>";
    var body = table.rows.map(function (r) {
      return '<tr' + (r.hero ? ' class="compare-table__hero"' : "") + '><th scope="row">' + esc(r.k) + "</th>" +
        r.vals.map(function (v) { return "<td>" + esc(v) + "</td>"; }).join("") + "</tr>";
    }).join("");
    return '<div class="compare-table-wrap"><table class="compare-table" id="compare-table">' +
      '<caption class="sr-only">선택한 저장 결과 나란히 비교</caption>' +
      "<thead>" + head + "</thead><tbody>" + body + "</tbody></table></div>";
  }

  function renderBox(list, picked) {
    var items = normalize(list);
    var pickedItemsArr = pickedItems(items, picked);
    var pickedIds = pickedItemsArr.map(function (it) { return it.id; });
    var rows = items.map(function (it) {
      var on = pickedIds.indexOf(it.id) > -1;
      return '<li class="compare-item' + (on ? " is-picked" : "") + '" data-id="' + esc(it.id) + '">' +
        '<label class="compare-item__pick">' +
          '<input type="checkbox" class="compare-item__check" data-act="compare-pick" data-id="' + esc(it.id) + '"' + (on ? " checked" : "") + '>' +
          '<span class="compare-item__text">' +
            '<span class="compare-item__title">' + esc(it.title) + "</span>" +
            '<span class="compare-item__sub">' + esc(itemSub(it)) + "</span>" +
          "</span>" +
        "</label>" +
        '<span class="compare-item__side">' +
          '<a class="compare-item__link" href="' + esc(it.link) + '">도구 열기</a>' +
          '<button type="button" class="compare-item__x" data-act="compare-remove" data-id="' + esc(it.id) + '" aria-label="' + esc(it.title + " 비교함에서 삭제") + '">삭제</button>' +
        "</span>" +
      "</li>";
    }).join("");
    return '<div class="compare-box__head">' +
        '<div class="compare-box__headtext">' +
          '<p class="compare-box__kicker">저장한 결과</p>' +
          '<h2 class="compare-box__title" id="compare-box-title">비교함 <span class="compare-box__n">' + items.length + '</span><span class="compare-box__max">/' + MAX_ITEMS + "</span></h2>" +
        "</div>" +
        '<button type="button" class="linkbtn compare-box__clear" data-act="compare-clear" id="compare-clear">전체 비우기</button>' +
      "</div>" +
      '<p class="compare-box__hint">비교할 결과를 2~3개 골라 나란히 표로 비교해 보세요. 저장한 결과는 이 브라우저(localStorage)에만 최대 ' + MAX_ITEMS + "건 보관돼요.</p>" +
      '<ul class="compare-list" id="compare-list">' + rows + "</ul>" +
      '<div class="compare-result" id="compare-result" aria-live="polite">' + tableMarkup(pickedItemsArr) + "</div>" +
      '<p class="compare-box__note">외부로 전송하지 않아요 · 개별 ‘삭제’ 또는 ‘전체 비우기’로 언제든 지울 수 있어요.</p>';
  }

  global.FoodPickCompare = {
    LS_KEY: LS_KEY,
    MAX_ITEMS: MAX_ITEMS,
    MAX_COMPARE: MAX_COMPARE,
    MODE_LABELS: MODE_LABELS,
    MODE_PAGES: MODE_PAGES,
    normalize: normalize,
    normalizeItem: normalizeItem,
    signature: signature,
    makeItem: makeItem,
    fromPick: fromPick,
    fromHolidayKcal: fromHolidayKcal,
    fromReheat: fromReheat,
    fromSplitbill: fromSplitbill,
    fromSeollal: fromSeollal,
    fromSpec: fromSpec,
    parseFieldsFromLines: parseFieldsFromLines,
    addItem: addItem,
    removeItem: removeItem,
    clearList: clearList,
    pickToggle: pickToggle,
    pickedItems: pickedItems,
    compareTable: compareTable,
    load: load,
    save: save,
    renderBox: renderBox,
    dateLabel: dateLabel
  };
})(typeof window !== "undefined" ? window : globalThis);
