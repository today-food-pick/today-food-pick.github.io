/* =========================================================
   오늘수저 — 결과 공유 이미지 카드 (1080×1080 PNG)
   ---------------------------------------------------------
   · 순수 클라이언트 Canvas API 만 씁니다. 서버 전송·외부 이미지 없이
     도형·텍스트·인라인 벡터만 그려서 tainted canvas 가 생기지 않습니다.
   · 카드 내용: 사이트명(오늘수저 · 오늘 뭐 먹지?) / 모드명 / 핵심 결과 /
     세부 요약 3~6줄 / 하단 URL.
   · spec*(순수 함수)는 Canvas 없이도 돌아가서 단위 테스트(picker.test.js)로 검증하고,
     render()/save()는 브라우저에서만 씁니다.
   · 모바일 Web Share API(files)를 지원하면 공유 시트로, 아니면 <a download>로 저장.
   ========================================================= */
(function (global) {
  "use strict";

  var SIZE = 1080;
  var PAD = 72;
  var SITE = "오늘수저";
  var SITE_SUB = "오늘 뭐 먹지?";
  var HOST = "today-food-pick.github.io";
  var BASE = "https://today-food-pick.github.io/";

  var C = {
    bg: "#fff9f5",
    card: "#ffffff",
    ink: "#3b282c",
    ink2: "#584146",
    muted: "#7e6369",
    line: "#fbe3e8",
    lineStrong: "#f6cbd5",
    accent: "#ff6b8b",
    accentDark: "#c3385a",
    accentSoft: "#ffe9ee",
    butter: "#fff3c4",
    butterInk: "#7a5a05",
    mint: "#a8e6cf",
    mintSoft: "#e7faf2",
    mintInk: "#1f6b52"
  };

  var FONT = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", "Noto Sans CJK KR", "Malgun Gothic", sans-serif';

  /* ---------- 작은 도우미 ---------- */
  function comma(n) {
    var v = Math.round(Number(n) || 0);
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  /* 이모지·기호(서로게이트 쌍 + BMP 기호 블록 + 변형 선택자·ZWJ) 제거 — 카드 톤을 차분하게 */
  var EMOJI_RE = /[\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2190-\u21FF\u2300-\u23FF\u2460-\u24FF\u25A0-\u25FF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D\u20E3]/g;
  function stripEmoji(s) {
    return String(s == null ? "" : s).replace(EMOJI_RE, " ").replace(/\s+/g, " ").replace(/^[\s·:—-]+|[\s·:—-]+$/g, "").trim();
  }

  function trimTo(s, max) {
    var t = String(s == null ? "" : s);
    if (t.length <= max) return t;
    return t.slice(0, max - 1).replace(/\s+$/, "") + "…";
  }

  function cleanLines(list) {
    var out = [];
    (list || []).forEach(function (line) {
      var t = stripEmoji(line);
      if (!t) return;
      out.push(t);
    });
    return out.slice(0, 6);
  }

  function displayUrl(url) {
    var u = String(url || BASE);
    u = u.replace(/^https?:\/\//, "");
    return u;
  }

  function fileFromUrl(url, fallback) {
    var u = String(url || "").split("?")[0].split("#")[0];
    var m = u.match(/\/([a-z0-9-]+)\.html$/i);
    if (m) return "foodpick-card-" + m[1] + ".png";
    return fallback || "foodpick-card.png";
  }

  function modeUrl(slug) { return BASE + slug; }
  function pageUrlForMode(mode) {
    var map = {
      holidaykcal: "holiday-kcal.html", reheat: "reheat.html", splitbill: "splitbill.html", seollal: "seollal.html",
      delivery: "delivery.html", party: "party.html", homevs: "homevs.html", mealprep: "mealprep.html",
      caffeine: "caffeine.html", spike: "spike.html", office: "office.html", coupon: "coupon.html",
      expiry: "expiry.html", monthbudget: "monthbudget.html", seasonal: "seasonal.html", alcohol: "alcohol.html",
      foodguide: "foodguide.html", unitconv: "unitconv.html", timer: "timer.html", meatcut: "meatcut.html",
      waste: "waste.html", protein: "protein.html",
      giftset: "giftset.html", sober: "sober.html",
      charye: "charye.html", hleft: "holiday-leftover.html",
      soup: "soup-pot.html", ramen: "ramen-lab.html", seasoning: "seasoning-ratio.html", airfryer: "airfryer-guide.html", unitprice: "unit-price.html", rice: "rice-ratio.html", broth: "broth-ratio.html", defrost: "defrost-guide.html", mwatt: "microwave-watt.html",
      coffeebrew: "coffee-brew.html",
      pasta: "pasta-guide.html",
      pickle: "pickle-brine.html",
      bakingpan: "baking-pan.html"
    };
    return BASE + (map[mode] || "");
  }

  function core() { return global.MenuPickerCore || null; }
  function safeCall(fn, fallback) { try { var v = fn(); return v == null ? fallback : v; } catch (e) { return fallback; } }

  /* ---------- spec: 홈 뽑기 결과(메뉴) ---------- */
  function specPick(cat, item) {
    if (!cat || !item) return null;
    var K = core();
    var data = K && K.resultCardData ? K.resultCardData(cat, item) : {};
    var name = String(item.name || data.name || "");
    var meta = data.meta || [item.group || "", safeCall(function () { return K.priceLabel(item); }, ""), safeCall(function () { return K.kcalLabel(item); }, "")].filter(Boolean).join(" · ");
    var form = stripEmoji(data.form || safeCall(function () { return K.formLabel(item); }, ""));
    var ingr = stripEmoji(data.ingredients || safeCall(function () { return K.ingredientsLine(item); }, ""));
    var pairText = stripEmoji(data.pairingText || safeCall(function () { return K.pairingSentence(cat, item); }, ""));
    var tags = (item.tags || []).slice(0, 5).join(" · ");
    var url = BASE + "?menu=" + encodeURIComponent(item.id || "");
    var lines = cleanLines([
      "추천 한마디 — " + (item.note || data.note || ""),
      (cat.pairingLabel || "어울리는 짝") + " — " + (item.pairing || ""),
      form ? "식사 형태 — " + form : "",
      ingr ? "재료 — " + ingr : "",
      pairText ? "곁들이기 — " + pairText : "",
      tags ? "태그 — " + tags : ""
    ]);
    return {
      kind: "pick",
      file: "foodpick-card-pick.png",
      mode: "오늘 뭐 먹지? 메뉴 뽑기",
      kicker: cat.resultLabel || "오늘의 메뉴",
      hero: name,
      sub: meta,
      lines: lines,
      url: displayUrl(url),
      link: url,
      shareTitle: "오늘수저 · 오늘의 메뉴 " + name,
      shareText: [name + " (" + meta + ")", item.note || ""].filter(Boolean).join("\n") + "\n" + url
    };
  }

  /* ---------- spec: 설 명절 음식 칼로리 (holidaykcal) ---------- */
  function specHolidayKcal(calc) {
    if (!calc) return null;
    var url = modeUrl("holiday-kcal.html");
    var lines;
    if (!calc.items) {
      lines = cleanLines([
        "아직 담은 음식이 없어요 — 음식 카드의 +를 눌러 1인분씩 담아 보세요",
        "음식 28종 · 하루 기준 칼로리 2,000kcal · 나트륨 2,000mg · 당류 50g",
        "운동 시간은 MET 공식으로 계산해요"
      ]);
    } else {
      var ex = calc.exercises || [];
      var exLine = ex.slice(0, 2).map(function (e) { return e.name + " " + e.timeText; }).join(" · ");
      var sel = calc.selected || [];
      var names = sel.slice(0, 5).map(function (it) { return it.name + (it.count > 1 ? " ×" + it.count : ""); }).join(" · ");
      if (sel.length > 5) names += " 외 " + (sel.length - 5) + "가지";
      var top = (calc.selected || []).slice().sort(function (a, b) { return (b.kcalSum || 0) - (a.kcalSum || 0); })[0];
      lines = cleanLines([
        "나트륨 " + comma(calc.sodium) + "mg — 하루 " + comma(calc.daily.sodium) + "mg의 " + calc.sodiumPct + "%",
        "당류 " + calc.sugar + "g — 하루 " + calc.daily.sugar + "g의 " + calc.sugarPct + "%",
        exLine ? "태우려면 — " + exLine : "",
        top ? "가장 큰 음식 — " + top.name + " " + comma(top.kcalSum) + "kcal" : "",
        "담은 음식 " + calc.items + "가지 — " + names,
        "식약처 영양성분 DB 기준 1인분 어림값"
      ]);
    }
    return {
      kind: "holidaykcal",
      file: "foodpick-card-holiday-kcal.png",
      mode: "설 명절 음식 칼로리·나트륨·운동 환산기",
      kicker: calc.presetLabel + " · " + calc.weight + "kg",
      hero: comma(calc.kcal) + " kcal",
      sub: calc.items ? "하루 기준 " + comma(calc.daily.kcal) + "kcal의 " + calc.kcalPct + "%" : "65kg · 1인분 기준",
      lines: lines,
      url: displayUrl(url),
      link: url,
      shareTitle: "오늘수저 · 설 명절 음식 칼로리 " + comma(calc.kcal) + "kcal",
      shareText: "설 명절 음식 칼로리 — " + calc.presetLabel + " · " + calc.weight + "kg · " + comma(calc.kcal) + "kcal · 나트륨 " + calc.sodiumPct + "%\n" + url
    };
  }

  /* ---------- spec: 재가열 시간 (reheat) ---------- */
  function specReheat(res) {
    if (!res) return null;
    var url = modeUrl("reheat.html");
    var food = res.food || {};
    var lines = cleanLines([
      food.tip ? "팁 — " + food.tip : "",
      res.altText ? "다른 기기 — " + res.altText : "",
      "한 번 데운 음식은 다시 데우지 말고 그날 바로 먹어요",
      "1인분 기준 어림값 — 속까지 뜨거운지 꼭 확인하세요"
    ]);
    return {
      kind: "reheat",
      file: "foodpick-card-reheat.png",
      mode: "전자레인지·에어프라이어 재가열 시간 계산기",
      kicker: [food.name || "", food.serving || "", res.stateLabel || ""].filter(Boolean).join(" · "),
      hero: res.available ? res.headline : (res.headline || "다른 기기를 써 주세요"),
      sub: res.available ? (food.groupLabel || "") + " · " + (res.applianceLabel || "") : res.detail,
      lines: lines,
      url: displayUrl(url),
      link: url,
      shareTitle: "오늘수저 · 재가열 시간 " + (food.name || ""),
      shareText: "재가열 시간 — " + (food.name || "") + " · " + (res.stateLabel || "") + " · " + (res.headline || "") + "\n" + url
    };
  }

  /* ---------- spec: 회식·술자리 정산 (splitbill) ---------- */
  function specSplitbill(calc) {
    if (!calc) return null;
    var url = modeUrl("splitbill.html");
    var lines;
    if (!calc.total) {
      lines = cleanLines([
        "아직 입력된 차수 금액이 없어요",
        "인원 2~8명 · 차수별 음식·안주와 술·주류 금액을 넣어 보세요",
        "음식값은 참석자끼리 · 술값은 술 마신 사람끼리 나눠요",
        "1원 단위는 앞사람부터 1원씩 더해 총액과 맞춰요"
      ]);
    } else {
      var roundTxt = (calc.rounds || []).filter(function (rd) { return rd.on; }).map(function (rd) { return rd.label + " " + comma(rd.total) + "원"; }).join(" · ");
      var peopleTxt = (calc.rows || []).map(function (p) { return p.label + " " + comma(p.amount) + "원"; }).join(" · ");
      lines = cleanLines([
        roundTxt ? "차수별 — " + roundTxt : "",
        peopleTxt ? "사람별 — " + peopleTxt : "",
        calc.hasNonDrinker ? "술 마신 " + calc.drinkerCount + "명 " + comma(calc.avgDrinker) + "원 · 안 마신 " + calc.nonDrinkerCount + "명 " + comma(calc.avgNonDrinker) + "원 · 차이 " + comma(Math.abs(calc.diff)) + "원" : "",
        "음식·안주 " + comma(calc.foodTotal) + "원 · 술·주류 " + comma(calc.drinkTotal) + "원",
        "음식값은 그 차수 참석자끼리 · 술값은 술 마신 사람끼리 나눠요"
      ]);
    }
    return {
      kind: "splitbill",
      file: "foodpick-card-splitbill.png",
      mode: "회식·술자리 차등 정산 계산기",
      kicker: calc.people + "명 · 총 " + comma(calc.total) + "원",
      hero: calc.total ? "1인 평균 " + comma(calc.perHead) + "원" : "0원",
      sub: calc.total ? "총 " + comma(calc.total) + "원 · " + (calc.activeRounds && calc.activeRounds.length ? (calc.activeRounds.length + "개 차수") : calc.people + "명") : calc.people + "명",
      lines: lines,
      url: displayUrl(url),
      link: url,
      shareTitle: "오늘수저 · 회식·술자리 정산 " + comma(calc.total) + "원",
      shareText: "회식·술자리 정산 — " + calc.people + "명 · 총 " + comma(calc.total) + "원 · 1인 평균 " + comma(calc.perHead) + "원\n" + url
    };
  }

  /* ---------- spec: 설 명절 상차림 장보기 (seollal) ---------- */
  function specSeollal(calc) {
    if (!calc) return null;
    var url = modeUrl("seollal.html");
    var dishNames = (calc.dishes || []).map(function (d) { return d.name; }).join(" · ");
    var shop = (calc.shopping || []).slice().sort(function (a, b) { return (b.cost || 0) - (a.cost || 0); });
    var topShop = shop.slice(0, 2).map(function (r) { return r.name + " " + comma(r.cost) + "원"; }).join(" · ");
    var lines = cleanLines([
      (calc.dishes && calc.dishes.length) ? "상차림 — " + dishNames : "아직 고른 음식이 없어요",
      (calc.shopping && calc.shopping.length) ? "장보기 " + calc.shopping.length + "품목 — " + topShop : "",
      "가격은 시장·마트 기준 대략값 · 판·봉지 단위로 사요",
      "양념은 집에 있는 것을 쓰는 기준이에요"
    ]);
    return {
      kind: "seollal",
      file: "foodpick-card-seollal.png",
      mode: "설 명절 상차림 장보기·예산 계산기",
      kicker: calc.people + "명 · " + (calc.dishes || []).length + "가지 상차림",
      hero: "총 " + comma(calc.total) + "원",
      sub: "1인당 약 " + comma(calc.perPerson) + "원",
      lines: lines,
      url: displayUrl(url),
      link: url,
      shareTitle: "오늘수저 · 설 상차림 장보기 " + comma(calc.total) + "원",
      shareText: "설 명절 상차림 장보기 — " + calc.people + "명 · 총 " + comma(calc.total) + "원 · 1인당 " + comma(calc.perPerson) + "원\n" + url
    };
  }

  /* ---------- spec: 복사 문구에서 공통 카드 만들기 (전용 페이지 공용) ---------- */
  function specFromText(text, url) {
    var raw = String(text == null ? "" : text).replace(/\r/g, "").split("\n");
    var lines = [];
    raw.forEach(function (line) {
      var t = stripEmoji(line.replace(/^[\s•\-\u2022]+/, ""));
      if (!t) return;
      if (t.indexOf("👉") === 0 || t.indexOf("https://") === 0 || t.indexOf(HOST) === 0) return;
      lines.push(t);
    });
    if (!lines.length) return null;
    var head = lines.shift().replace(/^오늘수저\s*/, "").replace(/^—\s*/, "");
    var mode = head, kicker = "";
    var cut = head.indexOf(" — ");
    if (cut > -1) { mode = head.slice(0, cut).trim(); kicker = head.slice(cut + 3).trim(); }
    var detail = lines.slice();
    if (detail.length && detail[0].indexOf(" — ") === 0) detail.shift();
    var hero = detail.length ? detail.shift() : mode;
    var rest = detail.filter(function (t) { return t.indexOf("※") !== 0; });
    var link = url || BASE;
    return {
      kind: "generic",
      file: fileFromUrl(link, "foodpick-card.png"),
      mode: trimTo(mode || SITE, 40),
      kicker: trimTo(kicker, 44),
      hero: hero,
      sub: "",
      lines: cleanLines(rest),
      url: displayUrl(link),
      link: link,
      shareTitle: "오늘수저 · " + (mode || SITE),
      shareText: String(text || "").trim()
    };
  }

  /* ---------- Canvas 그리기 ---------- */
  function roundRect(ctx, x, y, w, h, r) {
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

  function setFont(ctx, size, weight) {
    ctx.font = (weight || 700) + " " + size + "px " + FONT;
  }

  function measure(ctx, text, size, weight) {
    setFont(ctx, size, weight);
    if (ctx.measureText) {
      var m = ctx.measureText(text);
      if (m && typeof m.width === "number") return m.width;
    }
    return String(text).length * size * 0.98;
  }

  /* 글자 폭을 재서 maxWidth 안에 들어가게 단어 단위로 줄바꿈(한글은 글자 단위 허용) */
  function wrapByWidth(ctx, text, maxWidth, size, weight) {
    var s = String(text == null ? "" : text).trim();
    if (!s) return [];
    if (measure(ctx, s, size, weight) <= maxWidth) return [s];
    var words = s.split(/\s+/);
    var out = [], cur = "";
    function pushChunks(word) {
      /* 단어 하나가 줄을 넘으면 글자 단위로 자름 */
      var chunk = "";
      for (var i = 0; i < word.length; i++) {
        var next = chunk + word[i];
        if (measure(ctx, next, size, weight) > maxWidth && chunk) {
          out.push(chunk);
          chunk = word[i];
        } else {
          chunk = next;
        }
      }
      return chunk;
    }
    for (var w = 0; w < words.length; w++) {
      var word = words[w];
      var trial = cur ? cur + " " + word : word;
      if (measure(ctx, trial, size, weight) <= maxWidth) { cur = trial; continue; }
      if (cur) { out.push(cur); cur = ""; }
      if (measure(ctx, word, size, weight) > maxWidth) cur = pushChunks(word);
      else cur = word;
    }
    if (cur) out.push(cur);
    return out;
  }

  function fitSingle(ctx, text, maxWidth, start, min, weight) {
    var size = start;
    while (size > min && measure(ctx, text, size, weight) > maxWidth) size -= 2;
    return size;
  }

  function ellipsize(ctx, text, maxWidth, size, weight) {
    var s = String(text);
    if (measure(ctx, s, size, weight) <= maxWidth) return s;
    var lo = 0, hi = s.length;
    while (lo < hi) {
      var mid = Math.ceil((lo + hi) / 2);
      if (measure(ctx, s.slice(0, mid) + "…", size, weight) <= maxWidth) lo = mid; else hi = mid - 1;
    }
    return s.slice(0, lo).replace(/\s+$/, "") + "…";
  }

  function heroLayout(ctx, spec) {
    var maxW = SIZE - PAD * 2 - 80;   /* 흰 카드 안쪽 폭 */
    var hero = String(spec.hero || "");
    var start = hero.length <= 8 ? 104 : (hero.length <= 14 ? 86 : 72);
    if (/[\d,]+\s*(kcal|원)$/.test(hero)) start = 104;
    var size = start;
    var lines = wrapByWidth(ctx, hero, maxW, size, 800);
    while (lines.length > 2 && size > 54) {
      size -= 6;
      lines = wrapByWidth(ctx, hero, maxW, size, 800);
    }
    if (lines.length <= 2) {
      /* 두 줄이어도 너무 크면 한 단계 줄임 */
      if (lines.length === 2) size = Math.min(size, 84);
    }
    if (lines.length > 2) {
      lines = lines.slice(0, 2);
      lines[1] = ellipsize(ctx, lines[1] + "…", maxW, size, 800);
    }
    return { size: size, lines: lines, lineHeight: Math.round(size * 1.14) };
  }

  function paint(ctx, spec) {
    var W = SIZE, H = SIZE;
    spec = spec || {};

    /* 배경 + 장식 도형(인라인 벡터만) */
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = C.accentSoft;
    ctx.beginPath(); ctx.arc(W - 10, -30, 280, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.mintSoft;
    ctx.beginPath(); ctx.arc(-40, H - 20, 200, 0, Math.PI * 2); ctx.fill();

    /* 브랜드 머리 */
    roundRect(ctx, PAD, 60, 54, 54, 15);
    ctx.fillStyle = C.accent;
    ctx.fill();
    /* 브랜드 첫 글자(흰색 ‘푸’) — 이미지 없이 글자로만 그립니다. */
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    setFont(ctx, 30, 800);
    ctx.fillText("푸", PAD + 27, 88);
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.fillStyle = C.ink;
    setFont(ctx, 38, 800);
    ctx.fillText(SITE, PAD + 72, 100);
    ctx.fillStyle = C.muted;
    setFont(ctx, 24, 600);
    ctx.fillText(SITE_SUB, PAD + 72 + measure(ctx, SITE, 38, 800) + 14, 98);
    ctx.textAlign = "right";
    ctx.fillStyle = C.muted;
    setFont(ctx, 23, 600);
    ctx.fillText(HOST, W - PAD, 96);
    ctx.textAlign = "left";

    /* 모드명 줄 */
    roundRect(ctx, PAD, 178, 30, 6, 3);
    ctx.fillStyle = C.accent;
    ctx.fill();
    var modeSize = fitSingle(ctx, String(spec.mode || ""), W - PAD * 2 - 48, 31, 23, 700);
    ctx.fillStyle = C.accentDark;
    setFont(ctx, modeSize, 700);
    ctx.fillText(ellipsize(ctx, String(spec.mode || ""), W - PAD * 2 - 48, modeSize, 700), PAD + 44, 196);

    /* 흰 카드 */
    var cardX = 56, cardY = 232, cardW = W - 112, cardH = 740;
    roundRect(ctx, cardX, cardY, cardW, cardH, 38);
    ctx.fillStyle = C.card;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = C.line;
    ctx.stroke();

    var innerX = PAD + 40;               /* 112 */
    var innerW = W - innerX * 2;         /* 856 */
    var y = cardY + 62;

    /* kicker */
    if (spec.kicker) {
      ctx.fillStyle = C.muted;
      setFont(ctx, 29, 700);
      ctx.fillText(ellipsize(ctx, spec.kicker, innerW, 29, 700), innerX, y);
    }

    /* 핵심 결과(hero) */
    var heroTop = y + 18;
    var hl = heroLayout(ctx, spec);
    ctx.fillStyle = C.ink;
    setFont(ctx, hl.size, 800);
    for (var i = 0; i < hl.lines.length; i++) {
      ctx.fillText(hl.lines[i], innerX, heroTop + hl.size + i * hl.lineHeight);
    }
    var heroBottom = heroTop + hl.lines.length * hl.lineHeight + 6;

    /* sub */
    var afterHero = heroBottom;
    if (spec.sub) {
      setFont(ctx, 33, 600);
      var subSize = fitSingle(ctx, spec.sub, innerW, 33, 24, 600);
      ctx.fillStyle = C.ink2;
      setFont(ctx, subSize, 600);
      ctx.fillText(ellipsize(ctx, spec.sub, innerW, subSize, 600), innerX, heroBottom + 44);
      afterHero = heroBottom + 52;
    }

    /* 구분선 */
    var divY = afterHero + 26;
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(innerX, divY); ctx.lineTo(innerX + innerW, divY); ctx.stroke();

    /* 세부 요약: 3~6줄 (남는 자리에 맞춰 최대 6줄) */
    var detailSize = 29;
    var lh = 44;
    var startY = divY + 46;
    var bottomLimit = cardY + cardH - 34;
    var maxLines = Math.max(3, Math.min(6, Math.floor((bottomLimit - startY) / lh) + 1));
    var out = [];        /* [{ text, first }] — first=true 인 줄에만 점을 찍습니다 */
    var items = spec.lines || [];
    for (var k = 0; k < items.length && out.length < maxLines; k++) {
      var wrapped = wrapByWidth(ctx, items[k], innerW - 28, detailSize, 500);
      for (var j = 0; j < wrapped.length; j++) {
        if (out.length >= maxLines) {
          out[out.length - 1].text = ellipsize(ctx, out[out.length - 1].text + "…", innerW - 28, detailSize, 500);
          break;
        }
        out.push({ text: wrapped[j], first: j === 0 });
      }
    }
    for (var d = 0; d < out.length; d++) {
      var ly = startY + d * lh;
      if (out[d].first) {
        ctx.fillStyle = C.accent;
        ctx.beginPath(); ctx.arc(innerX + 7, ly - 10, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = out[d].first ? C.ink2 : C.muted;
      setFont(ctx, detailSize, 500);
      ctx.fillText(out[d].text, innerX + 28, ly);
    }

    /* 하단 URL — 길면 오른쪽 문구를 빼고 주소를 줄여서 끝까지 보여 줍니다. */
    var urlText = String(spec.url || HOST);
    var fullW = W - PAD * 2;
    var tagW = 176;
    var urlSize = 31;
    if (measure(ctx, urlText, 31, 800) > fullW - tagW) {
      urlSize = fitSingle(ctx, urlText, fullW, 31, 23, 800);
    } else {
      ctx.textAlign = "right";
      ctx.fillStyle = C.muted;
      setFont(ctx, 22, 600);
      ctx.fillText("무료 · 회원가입 없이", W - PAD, 1024);
      ctx.textAlign = "left";
    }
    ctx.fillStyle = C.accentDark;
    setFont(ctx, urlSize, 800);
    ctx.fillText(ellipsize(ctx, urlText, fullW, urlSize, 800), PAD, 1026);
    return { heroLines: hl.lines, detailLines: out.map(function (o) { return o.text; }) };
  }

  function render(spec) {
    if (!spec) return null;
    if (typeof document === "undefined" || !document.createElement) return null;
    var canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    var ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) return null;
    try { paint(ctx, spec); } catch (e) { return null; }
    return canvas;
  }

  function save(canvas, spec, done) {
    done = done || function () {};
    var name = (spec && spec.file) || "foodpick-card.png";
    var nav = global.navigator || {};

    function download(blob) {
      try {
        var url = "";
        if (blob && global.URL && typeof global.URL.createObjectURL === "function") url = global.URL.createObjectURL(blob);
        if (!url && canvas && typeof canvas.toDataURL === "function") url = canvas.toDataURL("image/png");
        if (!url) { done("fail"); return false; }
        var a = document.createElement("a");
        a.href = url;
        a.download = name;
        a.rel = "noopener";
        document.body.appendChild(a);
        if (typeof a.click === "function") a.click();
        document.body.removeChild(a);
        if (blob && global.URL && global.URL.revokeObjectURL && global.setTimeout) {
          global.setTimeout(function () { try { global.URL.revokeObjectURL(url); } catch (e) { /* 무시 */ } }, 4000);
        }
        done("download");
        return true;
      } catch (e) { done("fail"); return false; }
    }

    function shareOrDownload(blob) {
      try {
        if (blob && nav.canShare && typeof nav.share === "function" && typeof global.File === "function") {
          var file = new global.File([blob], name, { type: "image/png" });
          if (nav.canShare({ files: [file] })) {
            var p = nav.share({ files: [file], title: (spec && spec.shareTitle) || "오늘수저 결과 카드", text: (spec && spec.shareText) || "" });
            if (p && typeof p.then === "function") {
              p.then(function () { done("share"); }, function () { download(blob); });
              return true;
            }
            done("share");
            return true;
          }
        }
      } catch (e) { /* 아래 다운로드로 */ }
      return download(blob);
    }

    if (canvas && typeof canvas.toBlob === "function") {
      var called = false;
      try {
        canvas.toBlob(function (blob) {
          if (called) return;
          called = true;
          if (blob) shareOrDownload(blob);
          else download(null);
        }, "image/png");
        return true;
      } catch (e) {
        if (!called) return download(null);
        return true;
      }
    }
    return download(null);
  }

  global.FoodPickShareCard = {
    SIZE: SIZE,
    COLORS: C,
    SITE: SITE,
    HOST: HOST,
    BASE: BASE,
    comma: comma,
    stripEmoji: stripEmoji,
    trimTo: trimTo,
    specPick: specPick,
    specHolidayKcal: specHolidayKcal,
    specReheat: specReheat,
    specSplitbill: specSplitbill,
    specSeollal: specSeollal,
    specFromText: specFromText,
    pageUrlForMode: pageUrlForMode,
    fileFromUrl: fileFromUrl,
    wrapByWidth: wrapByWidth,
    heroLayout: heroLayout,
    paint: paint,
    render: render,
    save: save
  };
})(typeof window !== "undefined" ? window : this);
