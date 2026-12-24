/* =========================================================
   푸드픽(FoodPick) — 인쇄 / PDF 리포트 (20차)
   ---------------------------------------------------------
   · [data-print-report="1"] 버튼을 누르면 브라우저 인쇄 창을 엽니다(window.print).
     브라우저 메뉴의 인쇄(Ctrl+P)에서도 beforeprint 때 헤더를 새로 채웁니다.
   · 인쇄 전용 리포트 헤더(푸드픽 · 페이지명 · 출력 날짜 · 현재 URL)와
     하단 출처·안내(.print-report__foot)를 화면에서는 display:none 으로 두고
     @media print 에서만 보여 줍니다 — 화면 레이아웃·CLS 변화 0.
   · 실제 인쇄 모습(어떤 영역을 숨기고 보여 줄지)은 assets/style.css 의
     ROUND 20 @media print 규칙이 담당합니다.
   · 순수 클라이언트. 외부 전송 0.
   ========================================================= */
(function (g) {
  'use strict';

  var BTN_ATTR = 'data-print-report';
  var HEAD_CLASS = 'print-report';
  var FOOT_CLASS = 'print-report__foot';
  var BRAND_TEXT = '푸드픽 · 오늘 뭐 먹지 — 인쇄 리포트';
  var FOOT_TEXT = '출처: 푸드픽(오늘 뭐 먹지, today-food-pick.github.io) · 입력값과 계산 결과는 이용자 브라우저에서만 계산되며 서버로 전송되지 않습니다. 칼로리·가격·영양 수치는 참고용 어림값으로 실제와 다를 수 있습니다.';

  var headEl = null;
  var footEl = null;
  var bound = false;

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* 출력 시각 — 'YYYY-MM-DD HH:MM' (기기 현지 시각) */
  function stamp(date) {
    var d = date || new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) +
      ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function clean(s) {
    return String(s === null || s === undefined ? '' : s).replace(/\s+/g, ' ').trim();
  }

  function curDoc() {
    return typeof document !== 'undefined' ? document : null;
  }

  function mainOf(doc) {
    var d = doc || curDoc() || (g.document || null);
    if (!d) return null;
    return d.querySelector ? (d.querySelector('main.page') || d.querySelector('main') || d.body) : d.body;
  }

  /* 페이지명 — 전용 페이지·가이드·소개·방침은 .page-head h1,
     홈은 히어로 h1('오늘 뭐 먹지?') + 지금 켜 둔 도구 이름(메뉴 뽑기면 생략). */
  function pageTitle(doc) {
    var d = doc || curDoc() || (g.document || null);
    if (!d) return '푸드픽';
    var ph = d.querySelector ? d.querySelector('.page-head h1') : null;
    if (ph) return clean(ph.textContent);
    var h = d.querySelector ? d.querySelector('h1') : null;
    var t = h ? clean(h.textContent) : clean(d.title || '푸드픽');
    var active = d.querySelector ? d.querySelector('.app-switch__btn.is-active') : null;
    var app = active && active.getAttribute ? active.getAttribute('data-app') : '';
    if (active && app && app !== 'menu') {
      var label = clean(active.textContent);
      if (label) t += ' · ' + label;
    }
    return t || '푸드픽';
  }

  function currentUrl() {
    try { return String(g.location && g.location.href ? g.location.href : ''); } catch (e) { return ''; }
  }

  /* 헤더·하단 안내를 <main> 맨 앞·맨 뒤에 한 번만 만듭니다(화면에서는 CSS로 숨김). */
  function ensureReport(doc) {
    var d = doc || curDoc();
    if (!d || !d.createElement) return null;
    var main = mainOf(d);
    if (!main) return null;
    if (!headEl || (headEl.parentNode !== main && !(headEl.parentNode && headEl.parentNode.nodeType))) {
      headEl = d.querySelector ? d.querySelector('.' + HEAD_CLASS) : null;
    }
    if (!headEl) {
      headEl = d.createElement('div');
      headEl.className = HEAD_CLASS;
      headEl.setAttribute('aria-hidden', 'true');
      headEl.innerHTML = '<p class="print-report__brand"></p>' +
        '<p class="print-report__title"></p>' +
        '<p class="print-report__meta"><span class="print-report__date"></span>' +
        '<span class="print-report__sep"> · </span><span class="print-report__url"></span></p>';
      var brand = d.querySelector ? d.querySelector('.' + HEAD_CLASS + ' .print-report__brand') : null;
      if (brand) brand.textContent = BRAND_TEXT;
      if (main.firstChild && main.insertBefore) main.insertBefore(headEl, main.firstChild);
      else if (main.appendChild) main.appendChild(headEl);
      var b2 = headEl.querySelector ? headEl.querySelector('.print-report__brand') : null;
      if (b2) b2.textContent = BRAND_TEXT;
    }
    if (!footEl || !footEl.parentNode) {
      footEl = d.querySelector ? d.querySelector('.' + FOOT_CLASS) : null;
    }
    if (!footEl) {
      footEl = d.createElement('p');
      footEl.className = FOOT_CLASS;
      footEl.setAttribute('aria-hidden', 'true');
      footEl.textContent = FOOT_TEXT;
      if (main.appendChild) main.appendChild(footEl);
    }
    return headEl;
  }

  function updateHead(title, date) {
    var d = curDoc();
    if (!d) return null;
    var h = ensureReport(d);
    if (!h) return null;
    var t = title || pageTitle(d);
    var tEl = h.querySelector ? h.querySelector('.print-report__title') : null;
    var dEl = h.querySelector ? h.querySelector('.print-report__date') : null;
    var uEl = h.querySelector ? h.querySelector('.print-report__url') : null;
    var bEl = h.querySelector ? h.querySelector('.print-report__brand') : null;
    if (bEl) bEl.textContent = BRAND_TEXT;
    if (tEl) tEl.textContent = t;
    if (dEl) dEl.textContent = '출력 ' + stamp(date);
    if (uEl) uEl.textContent = currentUrl();
    if (footEl) footEl.textContent = FOOT_TEXT + ' 출력 ' + stamp(date) + '.';
    return h;
  }

  function onBeforePrint() {
    updateHead(pageTitle(curDoc()));
  }

  function handlePrintClick(btn) {
    if (typeof document === 'undefined') return;
    updateHead(pageTitle(document));
    try {
      if (typeof g.print === 'function') g.print();
      else if (g.window && typeof g.window.print === 'function') g.window.print();
    } catch (e) { /* 인쇄를 막은 환경 */ }
  }

  function init() {
    if (bound || typeof document === 'undefined' || !document.addEventListener) return;
    bound = true;
    document.addEventListener('click', function (event) {
      var t = event.target;
      while (t && t !== document && !(t.getAttribute && t.getAttribute(BTN_ATTR))) t = t.parentNode;
      if (!t || t === document || !t.getAttribute) return;
      event.preventDefault();
      handlePrintClick(t);
    });
    if (typeof g.addEventListener === 'function') g.addEventListener('beforeprint', onBeforePrint);
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { updateHead(pageTitle(document)); });
    } else {
      updateHead(pageTitle(document));
    }
  }

  g.FoodPickPrintReport = {
    BTN_ATTR: BTN_ATTR,
    HEAD_CLASS: HEAD_CLASS,
    FOOT_CLASS: FOOT_CLASS,
    BRAND_TEXT: BRAND_TEXT,
    FOOT_TEXT: FOOT_TEXT,
    stamp: stamp,
    clean: clean,
    pageTitle: pageTitle,
    ensureReport: ensureReport,
    updateHead: updateHead,
    handlePrintClick: handlePrintClick,
    init: init
  };

  if (typeof document !== 'undefined' && document.addEventListener) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
