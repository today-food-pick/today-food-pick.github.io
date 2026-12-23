/* =========================================================
   푸드픽 — 데이터 파일 매니페스트 (FOODPICK_DATA_MANIFEST)
   ---------------------------------------------------------
   · app.js 의 지연 로더와 tools/build_seo_pages.py 가 함께 읽는 단일 목록입니다.
   · versions : assets/<파일>?v=<버전> — HTML 정적 <script> 와 지연 로드가 같은 값을 씁니다.
   · globals  : 데이터 파일이 window 에 붙이는 전역 이름(로드 여부 판별용).
   · modes    : 모드별로 추가로 필요한 데이터 파일.
                index.html 은 modes.menu(첫 화면 공통 데이터)만 정적으로 싣고
                나머지 데이터는 그 모드를 처음 열 때 <script> 로 불러옵니다.
                전용 페이지(20종)는 menu-data.js + 그 모드의 modes 목록만 정적으로 싣습니다.
   · 데이터 파일을 고치면 tools/minify.py 로 경량화 빌드하고 versions 를 올린 뒤
     python3 tools/build_seo_pages.py 로 전용 페이지를 다시 만들어 주세요.
   ========================================================= */
window.FOODPICK_DATA_MANIFEST = {
  "versions": {
    "menu-data.js": 24,
    "brand-data.js": 2,
    "fridge-data.js": 2,
    "course-data.js": 3,
    "diet-data.js": 2,
    "nutrition-data.js": 3,
    "situation-data.js": 2,
    "value-data.js": 2,
    "shopping-data.js": 2,
    "anju-data.js": 2,
    "cafe-data.js": 2,
    "cvs-data.js": 2,
    "home-data.js": 2,
    "safe-data.js": 2,
    "mealprep-data.js": 2,
    "caffeine-data.js": 2,
    "workout-data.js": 2,
    "solo-data.js": 2,
    "leftover-data.js": 2,
    "night-data.js": 2,
    "expiry-data.js": 2,
    "seasonal-data.js": 2,
    "alcohol-data.js": 2,
    "split-data.js": 2,
    "foodguide-data.js": 2,
    "picker-core.js": 48,
    "app.js": 56,
    "data-manifest.js": 6
  },
  "globals": {
    "menu-data.js": "MENU_DATA",
    "brand-data.js": "BRAND_DATA",
    "fridge-data.js": "FRIDGE_DATA",
    "course-data.js": "COURSE_DATA",
    "diet-data.js": "DIET_DATA",
    "nutrition-data.js": "NUTRITION_DATA",
    "situation-data.js": "SITUATION_DATA",
    "value-data.js": "VALUE_DATA",
    "shopping-data.js": "SHOPPING_DATA",
    "anju-data.js": "ANJU_DATA",
    "cafe-data.js": "CAFE_DATA",
    "cvs-data.js": "CVS_DATA",
    "home-data.js": "HOME_DATA",
    "safe-data.js": "SAFE_DATA",
    "mealprep-data.js": "MEALPREP_DATA",
    "caffeine-data.js": "CAFFEINE_DATA",
    "workout-data.js": "WORKOUT_DATA",
    "solo-data.js": "SOLO_DATA",
    "leftover-data.js": "LEFTOVER_DATA",
    "night-data.js": "NIGHT_DATA",
    "expiry-data.js": "EXPIRY_DATA",
    "seasonal-data.js": "SEASONAL_DATA",
    "alcohol-data.js": "ALCOHOL_DATA",
    "split-data.js": "SPLIT_DATA",
    "foodguide-data.js": "FOODGUIDE_DATA"
  },
  "modes": {
    "menu": ["nutrition-data.js", "shopping-data.js", "course-data.js"],
    "brand": ["brand-data.js"],
    "fridge": ["fridge-data.js"],
    "diet": ["diet-data.js"],
    "weekly": ["nutrition-data.js"],
    "nutrition": ["nutrition-data.js", "brand-data.js", "diet-data.js"],
    "situation": ["situation-data.js", "nutrition-data.js"],
    "value": ["value-data.js"],
    "shopping": ["shopping-data.js"],
    "saving": [],
    "meals": ["shopping-data.js"],
    "anju": ["anju-data.js"],
    "cafe": ["cafe-data.js", "nutrition-data.js"],
    "delivery": [],
    "cvs": ["cvs-data.js"],
    "party": [],
    "homevs": ["home-data.js"],
    "safe": ["safe-data.js"],
    "mealprep": ["mealprep-data.js"],
    "caffeine": ["caffeine-data.js"],
    "workout": ["workout-data.js"],
    "solo": ["solo-data.js"],
    "leftover": ["leftover-data.js"],
    "night": ["night-data.js"],
    "spike": ["nutrition-data.js"],
    "office": ["nutrition-data.js"],
    "weekplan": ["nutrition-data.js"],
    "coupon": [],
    "expiry": ["expiry-data.js", "leftover-data.js"],
    "monthbudget": [],
    "seasonal": ["seasonal-data.js"],
    "alcohol": ["alcohol-data.js"],
    "splitbill": ["split-data.js"],
    "foodguide": ["foodguide-data.js"],
    "unitconv": [],
    "timer": [],
    "seollal": [],
    "meatcut": []
  }
};
