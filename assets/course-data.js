/* =========================================================
   오늘 뭐 먹지 — 1차·2차 코스 뽑기 설정 데이터
   ---------------------------------------------------------
   MENU_DATA(273종)·BRAND_DATA·FRIDGE_DATA와 분리된 파일입니다.
   메뉴 사진·가격을 복제하지 않고, 기존 MENU_DATA의 메뉴를
   '상황 + 예산' 규칙으로 골라 1차 식사와 2차 카페·디저트/술집을
   한 번에 묶는 데 필요한 설정만 둡니다.
   ========================================================= */
(function (global) {
  "use strict";

  global.COURSE_DATA = {
    version: 1,
    updated: "2026-12-18",

    /* 1인 총액(1차 평균 + 2차 평균) 기준 예산대 */
    budgets: [
      { id: "under20", label: "1인 2만 원 이하", short: "2만 원 이하", min: 0, max: 20000 },
      { id: "20to30", label: "1인 2~3만 원", short: "2~3만 원", min: 20000, max: 30000 },
      { id: "30to40", label: "1인 3~4만 원", short: "3~4만 원", min: 30000, max: 40000 },
      { id: "over40", label: "1인 4만 원 이상", short: "4만 원 이상", min: 40000, max: null }
    ],

    /* 2차 유형 — 기존 카테고리(drinks · late)의 메뉴를 그대로 씁니다. */
    secondTypes: [
      {
        id: "cafe",
        label: "카페·디저트",
        category: "drinks",
        note: "2차는 카페에서 커피·차·디저트로 마무리해요."
      },
      {
        id: "pub",
        label: "술집·한 잔",
        category: "late",
        anyTags: ["술안주"],
        note: "2차 술집 안주는 함께 나눠 먹는 기준이에요. 인원이 많을수록 1인 부담은 내려갑니다."
      }
    ],

    /* 상황별 1차 식사 후보 규칙과 2차 유형 */
    situations: [
      {
        id: "date",
        label: "데이트",
        lead: "분위기 있는 한 끼 뒤에 카페에서 마무리",
        seconds: ["cafe"],
        firstPools: [
          { category: "lunch", groups: ["양식", "일식", "아시안"], excludeTags: ["혼밥"] },
          { category: "dinner", groups: ["고기·구이", "찌개·전골", "이국적", "회·초밥"], excludeTags: ["야식", "혼밥"] }
        ]
      },
      {
        id: "group",
        label: "회식·모임",
        lead: "여럿이 나눠 먹고 2차는 술집에서 한 잔",
        seconds: ["pub"],
        firstPools: [
          { category: "dinner", anyTags: ["회식"] }
        ]
      },
      {
        id: "friends",
        label: "친구랑 수다",
        lead: "가볍게 한 끼 먹고 카페에서 수다 이어 가기",
        seconds: ["cafe"],
        firstPools: [
          { category: "lunch", groups: ["분식", "아시안", "양식", "중식"] },
          { category: "dinner", groups: ["이국적", "배달·야식", "분식·야식"] }
        ]
      },
      {
        id: "solo",
        label: "혼밥+혼카페",
        lead: "혼자 편하게 한 끼, 그다음 카페에서 한 잔",
        seconds: ["cafe"],
        firstPools: [
          { category: "lunch", anyTags: ["혼밥"] }
        ]
      }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);
