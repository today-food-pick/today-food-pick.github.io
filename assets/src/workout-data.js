/* =========================================================
   오늘 뭐 먹지 — 야식·간식 칼로리 소모 운동시간 계산기 데이터
   ---------------------------------------------------------
   · menus: 대표 야식·간식 20종 — 1인분(1개·1잔·1조각) 기준 대략 kcal
     (식약처·브랜드 공개값·일반 조리법 기준을 참고한 반올림 값)
   · exercises: 대표 운동 6종 — MET(대사당량)
     kcal = MET × 3.5 × 체중(kg) / 200 × 분
     (Compendium of Physical Activities 기준값)
   · 기존 273종 메뉴 사진·MENU_DATA와 분리된 파일입니다.
   ========================================================= */
window.WORKOUT_DATA = {
  weights: { min: 30, max: 200, default: 65 },
  menus: [
    { id: "chicken-half", name: "치킨 반마리", emoji: "🍗", serving: "약 4조각 · 반마리", kcal: 950,
      note: "후라이드 기준, 양념이면 +200kcal" },
    { id: "chicken-whole", name: "치킨 한 마리", emoji: "🍗", serving: "한 마리(8조각)", kcal: 1900,
      note: "후라이드 기준, 양념이면 +400kcal" },
    { id: "pizza-2", name: "피자 2조각", emoji: "🍕", serving: "2조각", kcal: 560,
      note: "페퍼로니·치즈 기본" },
    { id: "ramen", name: "라면 1개", emoji: "🍜", serving: "1봉지", kcal: 500,
      note: "국물까지 먹는 기준" },
    { id: "tteokbokki", name: "떡볶이 1인분", emoji: "🌶️", serving: "1인분", kcal: 480,
      note: "삶은 달걀·튀김은 별도" },
    { id: "samgyeopsal", name: "삼겹살 1인분", emoji: "🥓", serving: "200g", kcal: 660,
      note: "구운 고기 기준, 쌈·밥 별도" },
    { id: "burger-set", name: "햄버거 세트", emoji: "🍔", serving: "버거 + 감자 + 콜라", kcal: 850,
      note: "불고기 버거 세트 기준" },
    { id: "bubble-tea", name: "버블티", emoji: "🧋", serving: "500ml 한 잔", kcal: 380,
      note: "펄·당도 보통 기준" },
    { id: "cake-slice", name: "케이크 1조각", emoji: "🍰", serving: "1조각", kcal: 330,
      note: "생크림 케이크 1조각" },
    { id: "ice-cream", name: "아이스크림", emoji: "🍦", serving: "콘 1개", kcal: 250,
      note: "바닐라 콘 기준" },
    { id: "beer-500", name: "맥주 500cc", emoji: "🍺", serving: "생맥주 1잔", kcal: 210,
      note: "안주는 따로 계산" },
    { id: "soju-bottle", name: "소주 1병", emoji: "🍶", serving: "360ml 한 병", kcal: 360,
      note: "안주는 따로 계산" },
    { id: "jajangmyeon", name: "짜장면 1그릇", emoji: "🍝", serving: "1그릇", kcal: 780,
      note: "면·소스 기준" },
    { id: "jjamppong", name: "짬뽕 1그릇", emoji: "🍜", serving: "1그릇", kcal: 700,
      note: "국물까지 먹는 기준" },
    { id: "jokbal", name: "족발 1인분", emoji: "🐷", serving: "200g", kcal: 520,
      note: "쌈·양념장 별도" },
    { id: "lunchbox", name: "편의점 도시락", emoji: "🍱", serving: "1개", kcal: 680,
      note: "삼각김밥·음료 별도" },
    { id: "fries", name: "감자튀김 1봉", emoji: "🍟", serving: "중간 크기", kcal: 400,
      note: "케첩 포함" },
    { id: "hotdog", name: "핫도그 1개", emoji: "🌭", serving: "1개", kcal: 480,
      note: "명란·슈가핫도그 기준" },
    { id: "choco-pie", name: "초코파이 1개", emoji: "🍫", serving: "1개", kcal: 170,
      note: "낱개 포장 1개" },
    { id: "triangle-gimbap", name: "삼각김밥 2개", emoji: "🍙", serving: "2개", kcal: 360,
      note: "참치마요 1개 기준" }
  ],
  exercises: [
    { id: "walk", name: "빠르게 걷기", emoji: "🚶", met: 4.3, note: "시속 5.6km · 평지" },
    { id: "run", name: "조깅·러닝", emoji: "🏃", met: 8.0, note: "시속 8km 조깅" },
    { id: "bike", name: "자전거", emoji: "🚴", met: 6.8, note: "시속 16km · 평지" },
    { id: "rope", name: "줄넘기", emoji: "🤸", met: 11.8, note: "보통 속도" },
    { id: "stairs", name: "계단 오르기", emoji: "🪜", met: 8.8, note: "빠르게 오르기" },
    { id: "swim", name: "수영", emoji: "🏊", met: 7.0, note: "자유형 보통 속도" }
  ]
};
