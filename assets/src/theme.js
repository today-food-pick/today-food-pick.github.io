/* =========================================================
   푸드픽 — 화면 설정(다크 모드 · 글자 크기) 23차
   ---------------------------------------------------------
   · 저장 키(이 브라우저에만, 서버 전송 없음):
       localStorage["theme"]     "light" | "dark"
       localStorage["fontScale"] "normal" | "large" | "xlarge"
   · 저장값이 없으면 테마는 기기 설정(prefers-color-scheme)을 따르고,
     글자 크기는 "normal"(100%).
   · <head> 인라인 스니펫이 첫 페인트 전에 같은 규칙으로
     html[data-theme] · html[data-font] 를 먼저 붙여 깜빡임(FOUC)이 없습니다.
   · 버튼: #pref-theme (🌙/☀️, aria-pressed) · #pref-font (가 순환, 100%→112%→125%)
   ========================================================= */
(function () {
  "use strict";

  var THEME_KEY = "theme";
  var FONT_KEY = "fontScale";
  var FONTS = ["normal", "large", "xlarge"];
  var FONT_LABEL = { normal: "보통", large: "크게", xlarge: "아주 크게" };
  var FONT_PCT = { normal: "100%", large: "112%", xlarge: "125%" };
  var THEME_COLOR = { light: "#FF6B8B", dark: "#171219" };
  var root = document.documentElement;

  function readSaved(key) {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (e) {
      return null;
    }
  }

  function writeSaved(key, value) {
    try {
      if (window.localStorage) window.localStorage.setItem(key, value);
    } catch (e) {
      /* 저장이 막힌 브라우저(비공개 모드 등)에서도 이번 화면에는 적용 */ 
    }
  }

  function systemPrefersDark() {
    try {
      return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    } catch (e) {
      return false;
    }
  }

  function normalizeTheme(v) {
    return v === "dark" || v === "light" ? v : "";
  }

  function normalizeFont(v) {
    return FONTS.indexOf(v) > -1 ? v : "normal";
  }

  function savedTheme() {
    return normalizeTheme(readSaved(THEME_KEY));
  }

  function savedFont() {
    return normalizeFont(readSaved(FONT_KEY));
  }

  function currentTheme() {
    return normalizeTheme(root.getAttribute("data-theme")) || savedTheme() || (systemPrefersDark() ? "dark" : "light");
  }

  function currentFont() {
    return normalizeFont(root.getAttribute("data-font") || savedFont());
  }

  function syncThemeColor(theme) {
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", THEME_COLOR[theme] || THEME_COLOR.light);
  }

  function syncButtons() {
    var theme = currentTheme();
    var font = currentFont();
    var tb = document.getElementById("pref-theme");
    if (tb) {
      var dark = theme === "dark";
      tb.setAttribute("aria-pressed", dark ? "true" : "false");
      tb.setAttribute("aria-label", dark ? "다크 모드 끄기 (지금 다크)" : "다크 모드 켜기 (지금 라이트)");
      tb.setAttribute("title", dark ? "다크 모드 끄기" : "다크 모드 켜기");
      var ico = document.getElementById("pref-theme-ico");
      if (ico) ico.textContent = dark ? "☀️" : "🌙";
    }
    var fb = document.getElementById("pref-font");
    if (fb) {
      var next = FONTS[(FONTS.indexOf(font) + 1) % FONTS.length];
      fb.setAttribute("data-size", font);
      fb.setAttribute("aria-label", "글자 크기: " + FONT_LABEL[font] + " (" + FONT_PCT[font] + ") — 누르면 " + FONT_LABEL[next]);
      fb.setAttribute("title", "글자 크기 " + FONT_PCT[font] + " · 누르면 " + FONT_LABEL[next]);
    }
  }

  function applyTheme(theme, persist) {
    var t = theme === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", t);
    if (persist) writeSaved(THEME_KEY, t);
    syncThemeColor(t);
    syncButtons();
    return t;
  }

  function applyFont(font, persist) {
    var f = normalizeFont(font);
    root.setAttribute("data-font", f);
    if (persist) writeSaved(FONT_KEY, f);
    syncButtons();
    return f;
  }

  function toggleTheme() {
    return applyTheme(currentTheme() === "dark" ? "light" : "dark", true);
  }

  function cycleFont() {
    var cur = FONTS.indexOf(currentFont());
    return applyFont(FONTS[(cur + 1) % FONTS.length], true);
  }

  function onThemeClick(event) {
    if (event && event.preventDefault) event.preventDefault();
    toggleTheme();
  }

  function onFontClick(event) {
    if (event && event.preventDefault) event.preventDefault();
    cycleFont();
  }

  function init() {
    /* 저장값이 없을 때만: 기기 설정이 바뀌면 따라갑니다. */
    try {
      if (window.matchMedia) {
        var mq = window.matchMedia("(prefers-color-scheme: dark)");
        var onChange = function () {
          if (!savedTheme()) applyTheme(mq.matches ? "dark" : "light", false);
        };
        if (mq.addEventListener) mq.addEventListener("change", onChange);
        else if (mq.addListener) mq.addListener(onChange);
      }
    } catch (e) { /* 무시 */ }

    var tb = document.getElementById("pref-theme");
    if (tb) tb.addEventListener("click", onThemeClick);
    var fb = document.getElementById("pref-font");
    if (fb) fb.addEventListener("click", onFontClick);

    applyTheme(currentTheme(), false);
    applyFont(currentFont(), false);
  }

  window.FoodPickTheme = {
    THEME_KEY: THEME_KEY,
    FONT_KEY: FONT_KEY,
    FONTS: FONTS,
    FONT_LABEL: FONT_LABEL,
    FONT_PCT: FONT_PCT,
    currentTheme: currentTheme,
    currentFont: currentFont,
    toggleTheme: toggleTheme,
    cycleFont: cycleFont,
    applyTheme: applyTheme,
    applyFont: applyFont,
    syncButtons: syncButtons
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
