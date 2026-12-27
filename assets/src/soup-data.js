/* =========================================================
   푸드픽 — 겨울 국물·전골 인원별 추천·준비 계산기 데이터 (SOUP_DATA)
   ---------------------------------------------------------
   · 인원(1~12명) × 맵기 3단계(순한맛·보통맛·얼큰·매운맛) × 육수 4종
     (사골·고기 · 멸치·다시마 · 김치·고추장 · 해물·조개)으로
     겨울 국물·전골 20종 중 어울리는 메뉴와 1인분 기준 재료 양을 고릅니다.
   · ingredients의 per 는 '1인분 기준 양'이며, 계산기가 인원을 곱해
     인분 총량과 장보기 목록을 만듭니다.
   · kcal(1인분 어림값)·time(분)·soup(1인분 국물 ml)은 일반 가정 조리 기준
     대략값입니다. 가격은 넣지 않습니다(시세는 계절·지역마다 달라서).
   · broths[].stock 은 그 육수로 국물을 낼 때 1인분당 드는 육수거리입니다.
     목록에 같은 재료가 있으면(예: 배추김치) 계산기가 한 줄로 합칩니다.
   ========================================================= */
window.SOUP_DATA = {
  version: "2026.12.27",
  updated: "2026-12-27",

  limits: { people: { min: 1, max: 12 } },
  defaults: { people: 2, spice: "mild", broth: "meat", pick: null, check: {} },

  spices: [
    { id: "mild", label: "순한맛", short: "순한맛", emoji: "😊", level: 0,
      desc: "고춧가루를 거의 안 넣거나 전혀 안 매운 맛" },
    { id: "medium", label: "보통맛", short: "보통맛", emoji: "🙂", level: 1,
      desc: "신라면 정도의 보통 매운맛" },
    { id: "hot", label: "얼큰·매운맛", short: "얼큰", emoji: "🔥", level: 2,
      desc: "고춧가루를 넉넉히 넣은 얼큰한 맛" }
  ],

  broths: [
    { id: "meat", label: "사골·고기 육수", short: "사골", emoji: "🥩",
      desc: "사골·양지로 오래 낸 뽀얗고 진한 육수",
      note: "진하고 고소해서 전골·탕·곰탕에 잘 어울려요.",
      stock: { name: "사골·양지(육수용)", per: 120, unit: "g" } },
    { id: "anchovy", label: "멸치·다시마 육수", short: "멸치", emoji: "🐟",
      desc: "멸치·다시마·무로 낸 맑고 시원한 육수",
      note: "맑고 시원해서 찌개·어묵탕·칼국수에 잘 어울려요.",
      stock: { name: "멸치·다시마(육수용)", per: 20, unit: "g" } },
    { id: "kimchi", label: "김치·고추장 육수", short: "김치", emoji: "🌶️",
      desc: "배추김치와 고추장을 풀어 얼큰하게 우려낸 육수",
      note: "얼큰하고 감칠맛이 살아 찌개·전골에 잘 어울려요.",
      stock: { name: "배추김치", per: 100, unit: "g" } },
    { id: "seafood", label: "해물·조개 육수", short: "해물", emoji: "🦐",
      desc: "조개·멸치·생선으로 낸 개운한 해물 육수",
      note: "시원하고 개운해서 해물탕·매운탕·칼국수에 잘 어울려요.",
      stock: { name: "조개·멸치(육수용)", per: 80, unit: "g" } }
  ],

  /* 빠른 선택 3종 — 누르면 인원·맵기·육수가 한 번에 바뀝니다 */
  presets: [
    { id: "p2-mild-meat", label: "2명 · 순한맛 · 사골", people: 2, spice: "mild", broth: "meat" },
    { id: "p4-medium-kimchi", label: "4명 · 보통맛 · 김치", people: 4, spice: "medium", broth: "kimchi" },
    { id: "p4-hot-seafood", label: "4명 · 얼큰 · 해물", people: 4, spice: "hot", broth: "seafood" }
  ],

  /* 국물·전골 20종 — 같은 (육수·맵기) 안에서는 위에 있는 메뉴가 먼저 추천됩니다. */
  menus: [
    { id: "mandu-jeongol", name: "만두전골", emoji: "🥟", kind: "전골",
      broths: ["meat", "anchovy"], spice: 0, time: 15, kcal: 520, soup: 350,
      ingredients: [
        { name: "냉동 만두", per: 5, unit: "개" },
        { name: "배추김치", per: 70, unit: "g" },
        { name: "두부", per: 60, unit: "g" },
        { name: "팽이버섯", per: 40, unit: "g" },
        { name: "무", per: 40, unit: "g" },
        { name: "대파", per: 20, unit: "g" },
        { name: "국간장", per: 0.5, unit: "큰술" }
      ],
      steps: [
        "냄비에 육수와 무·김치를 먼저 넣고 5분 끓여요.",
        "만두·두부·버섯을 올리고 7분 더 끓여요.",
        "국간장으로 간을 맞추고 대파를 올려 마무리해요."
      ],
      tip: "만두는 마지막 5분에 넣어야 피가 터지지 않아요. 남은 육수에 밥·라면사리를 넣으면 2차 코스가 돼요." },

    { id: "sagol-gomtang", name: "사골곰탕", emoji: "🍜", kind: "탕·국",
      broths: ["meat"], spice: 0, time: 90, kcal: 380, soup: 400,
      ingredients: [
        { name: "양지·사태", per: 60, unit: "g" },
        { name: "당면", per: 15, unit: "g" },
        { name: "대파", per: 20, unit: "g" },
        { name: "새우젓", per: 5, unit: "g" }
      ],
      steps: [
        "사골은 핏물을 2시간 빼고 20분 데쳐 첫물을 버려요.",
        "물을 넉넉히 붓고 1시간 이상 뽀얗게 끓여요(압력솥이면 40분).",
        "양지와 당면을 익혀 담고 대파·새우젓을 곁들여요."
      ],
      tip: "끓인 사골 육수는 식혀서 지퍼백에 1인분씩 얼려 두면 두고두고 써요." },

    { id: "galbitang", name: "갈비탕", emoji: "🍖", kind: "탕·국",
      broths: ["meat"], spice: 0, time: 80, kcal: 460, soup: 400,
      ingredients: [
        { name: "소갈비", per: 250, unit: "g" },
        { name: "무", per: 60, unit: "g" },
        { name: "당면", per: 20, unit: "g" },
        { name: "대파", per: 20, unit: "g" },
        { name: "마늘", per: 5, unit: "g" }
      ],
      steps: [
        "갈비는 찬물에 1시간 핏물을 빼고 끓는 물에 5분 데쳐요.",
        "무·마늘과 함께 50분 푹 끓이고 간을 맞춰요.",
        "당면을 불려 넣고 대파를 올려 마무리해요."
      ],
      tip: "갈비 기름을 걷어 내면 국물이 더 깔끔해요. 남은 고기는 찢어 밥·죽에 올려도 좋아요." },

    { id: "bulgogi-jeongol", name: "불고기전골", emoji: "🥩", kind: "전골",
      broths: ["meat"], spice: 0, time: 20, kcal: 490, soup: 300,
      ingredients: [
        { name: "소고기 불고기감", per: 120, unit: "g" },
        { name: "배추·청경채", per: 80, unit: "g" },
        { name: "느타리·팽이버섯", per: 50, unit: "g" },
        { name: "당면", per: 20, unit: "g" },
        { name: "양파", per: 30, unit: "g" },
        { name: "대파", per: 20, unit: "g" }
      ],
      steps: [
        "불고기감은 간장·설탕·마늘로 미리 밑간해요.",
        "냄비에 채소·버섯·불고기를 둘러 담고 육수를 부어요.",
        "끓으면 불고기와 당면을 익혀 먹고, 국물에 밥을 말아도 좋아요."
      ],
      tip: "밑간에 배즙·양파즙을 넣으면 고기가 더 부드러워요." },

    { id: "tteok-mandu-guk", name: "떡만둣국", emoji: "🥟", kind: "탕·국",
      broths: ["meat", "anchovy"], spice: 0, time: 15, kcal: 420, soup: 380,
      ingredients: [
        { name: "떡국떡", per: 150, unit: "g" },
        { name: "냉동 만두", per: 3, unit: "개" },
        { name: "계란", per: 0.5, unit: "개" },
        { name: "대파", per: 20, unit: "g" },
        { name: "국간장", per: 0.5, unit: "큰술" }
      ],
      steps: [
        "떡국떡은 찬물에 10분 불려요.",
        "육수에 떡과 만두를 넣고 8분 끓여요.",
        "계란을 풀어 넣고 대파·국간장으로 간을 맞춰요."
      ],
      tip: "만두가 터지지 않게 국물이 끓으면 중불로 줄여요." },

    { id: "budae", name: "부대찌개", emoji: "🍲", kind: "찌개",
      broths: ["meat", "kimchi"], spice: 1, time: 20, kcal: 480, soup: 300,
      ingredients: [
        { name: "스팸·소시지", per: 80, unit: "g" },
        { name: "두부", per: 80, unit: "g" },
        { name: "라면사리", per: 0.5, unit: "개" },
        { name: "베이크드빈스", per: 40, unit: "g" },
        { name: "양파", per: 30, unit: "g" },
        { name: "대파", per: 20, unit: "g" },
        { name: "고추장", per: 10, unit: "g" },
        { name: "다진 마늘", per: 5, unit: "g" }
      ],
      steps: [
        "냄비에 고추장·다진 마늘을 풀고 육수와 김치를 끓여요.",
        "스팸·소시지·두부·베이크드빈스를 올려 10분 끓여요.",
        "라면사리를 넣고 3~4분 더 익혀 대파를 올려요."
      ],
      tip: "라면사리는 먹기 직전에 넣어야 면이 불지 않아요." },

    { id: "gamjatang", name: "감자탕", emoji: "🍖", kind: "탕·국",
      broths: ["meat"], spice: 1, time: 70, kcal: 540, soup: 400,
      ingredients: [
        { name: "돼지 등뼈", per: 300, unit: "g" },
        { name: "감자", per: 100, unit: "g" },
        { name: "우거지", per: 50, unit: "g" },
        { name: "대파", per: 20, unit: "g" },
        { name: "고춧가루", per: 5, unit: "g" },
        { name: "들깨가루", per: 5, unit: "g" }
      ],
      steps: [
        "등뼈는 핏물을 빼고 10분 데쳐 잡내를 없애요.",
        "들깨가루·된장을 풀고 40분 이상 푹 끓여요.",
        "감자·우거지·고춧가루를 넣고 15분 더 끓여요."
      ],
      tip: "남은 국물에 라면사리·우거지를 더하면 다음 날도 든든해요." },

    { id: "gopchang-jeongol", name: "곱창전골", emoji: "🍲", kind: "전골",
      broths: ["meat", "kimchi"], spice: 2, time: 25, kcal: 560, soup: 320,
      ingredients: [
        { name: "곱창", per: 150, unit: "g" },
        { name: "두부", per: 60, unit: "g" },
        { name: "깻잎", per: 10, unit: "g" },
        { name: "대파", per: 20, unit: "g" },
        { name: "양배추", per: 50, unit: "g" },
        { name: "고춧가루", per: 8, unit: "g" },
        { name: "우동사리", per: 50, unit: "g" }
      ],
      steps: [
        "곱창은 밀가루로 문질러 씻고 한입 크기로 썰어요.",
        "고춧가루 양념과 채소를 버무려 담고 육수를 부어요.",
        "끓으면 곱창·우동사리를 넣고 7~8분 익혀요."
      ],
      tip: "곱창은 끓는 시간이 길면 질겨져요. 마지막에 넣고 짧게 익혀요." },

    { id: "odeng-tang", name: "어묵탕", emoji: "🍢", kind: "탕·국",
      broths: ["anchovy"], spice: 0, time: 15, kcal: 190, soup: 350,
      ingredients: [
        { name: "어묵", per: 120, unit: "g" },
        { name: "무", per: 60, unit: "g" },
        { name: "대파", per: 20, unit: "g" },
        { name: "국간장", per: 0.5, unit: "큰술" }
      ],
      steps: [
        "무를 먼저 넣고 육수에 5분 끓여 달근하게 해요.",
        "어묵을 한입 크기로 썰어 넣고 5분 더 끓여요.",
        "국간장으로 간을 맞추고 대파를 올려요."
      ],
      tip: "바람 빠진 어묵 대신 깊은 사각 어묵을 쓰면 국물이 더 시원해요." },

    { id: "kalguksu", name: "바지락칼국수", emoji: "🍜", kind: "탕·국",
      broths: ["anchovy", "seafood"], spice: 0, time: 25, kcal: 450, soup: 350,
      ingredients: [
        { name: "칼국수면", per: 150, unit: "g" },
        { name: "바지락", per: 150, unit: "g" },
        { name: "애호박", per: 40, unit: "g" },
        { name: "대파", per: 20, unit: "g" },
        { name: "양파", per: 30, unit: "g" },
        { name: "다진 마늘", per: 5, unit: "g" }
      ],
      steps: [
        "바지락은 소금물에 30분 해감해요.",
        "육수에 바지락을 넣고 입이 벌어지면 건져요.",
        "면과 채소를 넣고 5분 끓인 뒤 바지락을 다시 얹어요."
      ],
      tip: "바지락은 오래 끓이면 질기니 입을 벌리면 바로 건져요." },

    { id: "gul-tang", name: "굴탕", emoji: "🦪", kind: "탕·국",
      broths: ["anchovy", "seafood"], spice: 0, time: 15, kcal: 170, soup: 350,
      ingredients: [
        { name: "굴", per: 150, unit: "g" },
        { name: "무", per: 60, unit: "g" },
        { name: "두부", per: 40, unit: "g" },
        { name: "대파", per: 20, unit: "g" },
        { name: "국간장", per: 0.5, unit: "큰술" }
      ],
      steps: [
        "굴은 옅은 소금물에 흔들어 씻어요.",
        "무를 넣고 육수를 5분 끓여요.",
        "굴·두부를 넣고 2~3분만 익혀 대파를 올려요."
      ],
      tip: "굴은 마지막에 넣어야 퍼지지 않아요. 겨울 굴이 가장 단맛이 좋아요." },

    { id: "doenjang", name: "된장찌개", emoji: "🍲", kind: "찌개",
      broths: ["anchovy"], spice: 1, time: 15, kcal: 230, soup: 300,
      ingredients: [
        { name: "된장", per: 15, unit: "g" },
        { name: "두부", per: 80, unit: "g" },
        { name: "애호박", per: 40, unit: "g" },
        { name: "감자", per: 40, unit: "g" },
        { name: "양파", per: 30, unit: "g" },
        { name: "고추", per: 5, unit: "g" }
      ],
      steps: [
        "육수에 된장을 체에 눌러 풀어요.",
        "감자·호박을 먼저 넣고 5분 끓여요.",
        "두부·양파·고추를 넣고 5분 더 끓여요."
      ],
      tip: "된장은 국물이 끓기 시작할 때 풀어야 맛이 깊어요." },

    { id: "cheonggukjang", name: "청국장찌개", emoji: "🫘", kind: "찌개",
      broths: ["anchovy"], spice: 1, time: 15, kcal: 280, soup: 300,
      ingredients: [
        { name: "청국장", per: 40, unit: "g" },
        { name: "두부", per: 80, unit: "g" },
        { name: "돼지고기", per: 30, unit: "g" },
        { name: "배추김치", per: 30, unit: "g" },
        { name: "양파", per: 30, unit: "g" },
        { name: "고추", per: 5, unit: "g" }
      ],
      steps: [
        "청국장을 체에 눌러 육수에 풀어요.",
        "돼지고기·김치를 넣고 5분 끓여요.",
        "두부·양파·고추를 넣고 5분 더 끓여요."
      ],
      tip: "청국장은 뚜껑을 살짝 열고 푹 끓여야 텁텁한 맛이 빠져요." },

    { id: "kimchi-kalguksu", name: "김치칼국수", emoji: "🍜", kind: "탕·국",
      broths: ["anchovy", "kimchi"], spice: 2, time: 20, kcal: 440, soup: 350,
      ingredients: [
        { name: "칼국수면", per: 150, unit: "g" },
        { name: "배추김치", per: 80, unit: "g" },
        { name: "애호박", per: 40, unit: "g" },
        { name: "대파", per: 20, unit: "g" },
        { name: "고춧가루", per: 4, unit: "g" },
        { name: "다진 마늘", per: 5, unit: "g" }
      ],
      steps: [
        "김치를 잘게 썰어 고춧가루와 2분 볶아요.",
        "육수를 붓고 5분 끓인 뒤 면을 넣어요.",
        "애호박·대파를 올려 5분 더 익혀요."
      ],
      tip: "신김치를 쓰면 고춧가루를 줄여도 얼큰한 맛이 나요." },

    { id: "kimchi-jjigae", name: "김치찌개", emoji: "🥘", kind: "찌개",
      broths: ["kimchi"], spice: 1, time: 20, kcal: 330, soup: 300,
      ingredients: [
        { name: "돼지고기", per: 80, unit: "g" },
        { name: "두부", per: 80, unit: "g" },
        { name: "양파", per: 30, unit: "g" },
        { name: "대파", per: 20, unit: "g" },
        { name: "고춧가루", per: 3, unit: "g" },
        { name: "다진 마늘", per: 5, unit: "g" }
      ],
      steps: [
        "김치와 돼지고기를 기름에 3분 볶아요.",
        "육수를 부어 10분 끓여요.",
        "두부·양파·대파를 넣고 5분 더 끓여요."
      ],
      tip: "김치를 먼저 볶으면 국물 맛이 더 깊어요. 묵은지일수록 설탕을 조금 더해요." },

    { id: "tuna-kimchi", name: "참치김치찌개", emoji: "🐟", kind: "찌개",
      broths: ["kimchi"], spice: 1, time: 15, kcal: 310, soup: 300,
      ingredients: [
        { name: "참치캔", per: 0.5, unit: "캔" },
        { name: "두부", per: 60, unit: "g" },
        { name: "양파", per: 30, unit: "g" },
        { name: "대파", per: 20, unit: "g" },
        { name: "고춧가루", per: 3, unit: "g" }
      ],
      steps: [
        "김치를 냄비에 깔고 참치캔을 기름까지 넣어 볶아요.",
        "육수를 부어 7분 끓여요.",
        "두부·양파를 넣고 5분 더 끓인 뒤 대파를 올려요."
      ],
      tip: "참치 기름을 버리지 말고 함께 볶아야 고소해요." },

    { id: "sundubu", name: "순두부찌개", emoji: "🍲", kind: "찌개",
      broths: ["kimchi", "seafood"], spice: 2, time: 15, kcal: 290, soup: 320,
      ingredients: [
        { name: "순두부", per: 180, unit: "g" },
        { name: "계란", per: 1, unit: "개" },
        { name: "돼지고기", per: 40, unit: "g" },
        { name: "대파", per: 20, unit: "g" },
        { name: "양파", per: 30, unit: "g" },
        { name: "고춧가루", per: 5, unit: "g" },
        { name: "다진 마늘", per: 5, unit: "g" }
      ],
      steps: [
        "기름에 고춧가루·고기를 볶아요.",
        "육수를 부어 끓이고 순두부를 숟가락으로 떠 넣어요.",
        "계란을 톡 깨 넣고 대파를 올려 2~3분만 더 끓여요."
      ],
      tip: "순두부는 주걱으로 누르지 말아야 부서지지 않아요." },

    { id: "altang", name: "알탕", emoji: "🥚", kind: "탕·국",
      broths: ["seafood"], spice: 1, time: 20, kcal: 230, soup: 350,
      ingredients: [
        { name: "명란·대구알", per: 150, unit: "g" },
        { name: "두부", per: 60, unit: "g" },
        { name: "무", per: 60, unit: "g" },
        { name: "미나리", per: 20, unit: "g" },
        { name: "대파", per: 20, unit: "g" },
        { name: "고춧가루", per: 5, unit: "g" }
      ],
      steps: [
        "알은 옅은 소금물에 씻어 막을 살살 떼어요.",
        "육수에 무·고춧가루를 넣고 7분 끓여요.",
        "알·두부를 넣고 5분 익혀 미나리·대파를 올려요."
      ],
      tip: "알이 터지지 않게 약불에서 천천히 익혀요." },

    { id: "haemul-tang", name: "해물탕", emoji: "🦑", kind: "전골",
      broths: ["seafood"], spice: 1, time: 25, kcal: 390, soup: 320,
      ingredients: [
        { name: "오징어", per: 80, unit: "g" },
        { name: "새우", per: 60, unit: "g" },
        { name: "홍합·바지락", per: 100, unit: "g" },
        { name: "무", per: 50, unit: "g" },
        { name: "애호박", per: 40, unit: "g" },
        { name: "대파", per: 20, unit: "g" },
        { name: "고춧가루", per: 5, unit: "g" }
      ],
      steps: [
        "해물은 씻어 두고 냄비에 무·고춧가루 양념을 먼저 깔아요.",
        "육수를 부어 끓이고 오징어·새우·홍합을 올려요.",
        "10분 끓인 뒤 애호박·대파를 넣어 5분 더 익혀요."
      ],
      tip: "조개류가 국물을 시원하게 해 줘요. 입을 벌리지 않은 조갯살은 버려요." },

    { id: "maeuntang", name: "대구매운탕", emoji: "🐟", kind: "탕·국",
      broths: ["seafood"], spice: 2, time: 25, kcal: 250, soup: 350,
      ingredients: [
        { name: "대구(또는 동태)", per: 150, unit: "g" },
        { name: "무", per: 80, unit: "g" },
        { name: "콩나물", per: 50, unit: "g" },
        { name: "미나리", per: 20, unit: "g" },
        { name: "대파", per: 20, unit: "g" },
        { name: "고춧가루", per: 6, unit: "g" },
        { name: "들깨가루", per: 5, unit: "g" }
      ],
      steps: [
        "대구는 토막 내고 소금·후추로 밑간해요.",
        "무와 고춧가루를 육수에 넣고 8분 끓여요.",
        "대구·콩나물을 넣고 8분 익힌 뒤 미나리·들깨가루를 올려요."
      ],
      tip: "들깨가루는 불을 끄기 직전에 넣으면 고소한 향이 살아요." }
  ],

  caveat: "재료 양은 1인분 기준을 인원에 곱한 어림값이고, 열량·조리 시간·국물 양은 일반 가정 조리 기준 대략값이에요. 간장·소금·설탕 같은 집에 있는 기본 양념은 장보기 목록에서 뺐으니 양념은 입맛에 맞게 더해 주세요. 가격은 시세가 계절·지역마다 달라 계산하지 않아요."
};
