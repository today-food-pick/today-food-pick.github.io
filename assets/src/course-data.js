/* =========================================================
   오늘 뭐 먹지 — 모임·회식 2차·3차 풀코스 설정 데이터
   ---------------------------------------------------------
   MENU_DATA(273종)·BRAND_DATA·FRIDGE_DATA·DIET_DATA와 분리된 파일입니다.
   메뉴 사진·가격을 복제하지 않고, 기존 MENU_DATA의 메뉴를
   '상황 + 예산 + 인원' 규칙으로 골라 1차 식사 → 2차 술집·안주/카페 →
   3차 카페·디저트·해장까지 한 번에 묶는 데 필요한 설정만 둡니다.

   · 1차(firstPools) · 2차(secondTypes) · 3차(thirdTypes) 모두
     기존 카테고리(lunch·dinner·drinks·late)의 메뉴와 태그를 그대로 씁니다.
   · 2차 술집 안주(pub)는 share: true — 2명이 한 접시를 나눠 먹는
     기준으로 계산해 인원이 많을수록 1인 부담이 내려갑니다.
   ========================================================= */
(function (global) {
  "use strict";

  global.COURSE_DATA = {
    version: 2,
    updated: "2026-12-18",

    /* 코스 인원(2~8명)과 공유 접시 기준 */
    people: { min: 2, max: 8, def: 4 },
    sharedPlatePeople: 2,

    /* 1인 총액(1차 + 2차 + 3차) 기준 예산대 */
    budgets: [
      { id: "under30", label: "1인 3만 원 이하", short: "3만 원 이하", min: 0, max: 30000 },
      { id: "30to50", label: "1인 3~5만 원", short: "3~5만 원", min: 30000, max: 50000 },
      { id: "50to70", label: "1인 5~7만 원", short: "5~7만 원", min: 50000, max: 70000 },
      { id: "over70", label: "1인 7만 원 이상", short: "7만 원 이상", min: 70000, max: null }
    ],

    /* 2차 유형 — 기존 카테고리(drinks · late)의 메뉴를 그대로 씁니다. */
    secondTypes: [
      {
        id: "cafe",
        label: "카페·디저트",
        category: "drinks",
        share: false,
        note: "2차는 카페에서 커피·차·디저트로 쉬어 가요."
      },
      {
        id: "pub",
        label: "술집·안주",
        category: "late",
        anyTags: ["술안주"],
        share: true,
        note: "2차 술집 안주는 2명이 한 접시를 나눠 먹는 기준으로 계산해요. 인원이 많을수록 1인 부담이 줄어요."
      }
    ],

    /* 3차 유형 — 카페·디저트 / 달달한 디저트 한 잔 / 해장 */
    thirdTypes: [
      {
        id: "cafe",
        label: "카페·디저트",
        category: "drinks",
        share: false,
        note: "3차는 카페에서 한 잔으로 마무리해요."
      },
      {
        id: "dessert",
        label: "디저트·달달한 한 잔",
        category: "drinks",
        anyTags: ["달달한"],
        share: false,
        note: "3차는 달콤한 디저트 음료로 입가심해요."
      },
      {
        id: "haejang",
        label: "해장",
        pools: [
          { category: "late", anyTags: ["해장"] },
          { category: "dinner", anyTags: ["해장"] },
          { category: "lunch", anyTags: ["해장"] }
        ],
        share: false,
        note: "3차는 뜨끈한 해장 메뉴로 마무리해요."
      }
    ],

    /* 상황별 1차 식사 후보 규칙과 2차·3차 유형 */
    situations: [
      {
        id: "work",
        label: "직장인 회식",
        short: "회식",
        lead: "여럿이 나눠 먹는 1차 → 술집 안주 2차 → 카페·해장 3차까지 회식 풀코스",
        seconds: ["pub"],
        thirds: ["cafe", "dessert", "haejang"],
        firstPools: [
          { category: "dinner", anyTags: ["회식"], excludeTags: ["야식"] }
        ]
      },
      {
        id: "friends",
        label: "친구 술자리",
        short: "친구 술자리",
        lead: "가볍게 한 끼 → 술집 안주 2차 → 카페·해장 3차까지 친구 술자리 풀코스",
        seconds: ["pub"],
        thirds: ["cafe", "dessert", "haejang"],
        firstPools: [
          { category: "lunch", groups: ["분식", "아시안", "양식", "중식"] },
          { category: "dinner", groups: ["이국적", "배달·야식", "분식·야식"] }
        ]
      },
      {
        id: "date",
        label: "데이트·기념일",
        short: "데이트",
        lead: "분위기 있는 1차 → 카페·술집 2차 → 디저트·해장 3차까지 기념일 풀코스",
        seconds: ["cafe", "pub"],
        thirds: ["dessert", "cafe"],
        firstPools: [
          { category: "lunch", groups: ["양식", "일식", "아시안"], excludeTags: ["혼밥"] },
          { category: "dinner", groups: ["고기·구이", "찌개·전골", "이국적", "회·초밥"], excludeTags: ["야식", "혼밥"] }
        ]
      },
      {
        id: "team",
        label: "팀 점심+카페",
        short: "팀 점심",
        lead: "팀 점심 1차 → 카페 2차 → 디저트 3차까지 낮에 가볍게",
        seconds: ["cafe"],
        thirds: ["dessert"],
        firstPools: [
          { category: "lunch", anyTags: ["회식"] }
        ]
      }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);
