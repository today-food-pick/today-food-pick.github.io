/* =========================================================
   푸드픽 — 알레르기·식성 맞춤 안심 외식 메뉴 데이터 (SAFE_DATA)
   ---------------------------------------------------------
   · restrictions 8종(동행인 제한 조건, 다중 선택):
     dairy(유당불내증·우유 제외) · crustacean(갑각류 제외) · nut(견과류 제외) ·
     gluten(밀가루·글루텐 최소화) · pork(돼지고기 제외) · seafood(해산물 제외) ·
     spicy(매운맛 못 먹음) · veg(채식 위주)
   · situations 4종: lunch(점심) · dinner(저녁) · hoesik(회식) · family(가족모임)
   · dishes 61종. 각 메뉴의 contains(들어 있는 것)에 아래 키를 적어 두고,
     고른 제한 조건에 해당하는 키가 없을 때만 추천합니다.
       dairy       우유·버터·치즈·크림·요거트
       crustacean  새우·게·랍스터 (해산물 제외에도 포함되는 경우 seafood 도 함께 표기)
       nut         땅콩·호두·아몬드·잣·캐슈넛·땅콩기름
       gluten      밀가루·면·빵·만두피·튀김옷·부침가루·간장/고추장 등 밀 함유 양념
       pork        돼지고기·햄·소시지·베이컨·사골(돼지) 육수
       seafood     생선·조개·오징어·낙지·멸치·가쓰오·액젓·어묵·굴소스
       spicy       고추·고춧가루·고추장·매운 소스
       meat        소·닭·양고기 등 돼지고기 외의 고기 (채식 위주 판정에 씀)
   · 채식 위주(veg)는 meat·pork·seafood 가 모두 없을 때만 맞는 메뉴로 봅니다
     (달걀·유제품은 다른 제한 조건으로 고르지 않는 한 허용).
   · tip 은 주문할 때 꼭 물어봐야 할 확인 사항입니다. 조리법·매장에 따라 달라질 수
     있으므로, 알레르기가 심하면 주문 전 매장에 한 번 더 확인해야 합니다.
     이 데이터는 의학적 조언이 아닙니다.
   ========================================================= */
window.SAFE_DATA = {
  version: "2026.12.20",
  updated: "2026-12-20",

  /* 동행인 제한 조건 8종 (다중 선택) */
  restrictions: [
    { id: "dairy", label: "유당불내증·우유 제외", short: "유당·우유 제외", emoji: "🥛",
      check: "버터·치즈·크림소스·우유를 뺀 조리로 요청하세요." },
    { id: "crustacean", label: "갑각류 제외", short: "갑각류 제외", emoji: "🦐",
      check: "새우·게·랍스터와 새우젓·해물 육수를 확인하세요." },
    { id: "nut", label: "견과류 제외", short: "견과류 제외", emoji: "🥜",
      check: "땅콩·호두·아몬드·잣 토핑과 땅콩기름을 확인하세요." },
    { id: "gluten", label: "밀가루·글루텐 최소화", short: "글루텐 최소화", emoji: "🌾",
      check: "면·빵·튀김옷·만두피와 간장·고추장(밀 함유)을 확인하고 글루텐프리 간장을 요청하세요." },
    { id: "pork", label: "돼지고기 제외", short: "돼지고기 제외", emoji: "🐖",
      check: "돼지고기·햄·베이컨·소시지와 돼지 사골 육수를 확인하세요." },
    { id: "seafood", label: "해산물 제외", short: "해산물 제외", emoji: "🐟",
      check: "생선·조개·오징어·젓갈과 멸치·해물 육수를 확인하세요." },
    { id: "spicy", label: "매운맛 못 먹음", short: "매운맛 제외", emoji: "🌶️",
      check: "고추장·고춧가루·청양고추와 매운 소스를 빼 달라고 요청하세요." },
    { id: "veg", label: "채식 위주", short: "채식 위주", emoji: "🌱",
      check: "고기·해산물·동물성 육수 대신 채수·버섯 육수로 요청하세요." }
  ],

  /* 식사 상황 4종 */
  situations: [
    { id: "lunch", label: "점심", emoji: "🌤️" },
    { id: "dinner", label: "저녁", emoji: "🌙" },
    { id: "hoesik", label: "회식", emoji: "🍻" },
    { id: "family", label: "가족모임", emoji: "👨‍👩‍👧" }
  ],

  /* 안전 외식 메뉴 61종
     id, name, emoji, place(식당 카테고리), sits(상황), contains(들어 있는 것), tip(주문 팁) */
  dishes: [
    /* ---------- 여러 제한을 모두 통과하는 기본 안심 메뉴 (contains 없음) ---------- */
    { id: "sanchae-bibimbap", name: "산채비빔밥 (고추장 별도)", emoji: "🥗", place: "한식당", sits: ["lunch", "dinner", "hoesik", "family"], contains: [],
      tip: "고추장·간장 양념은 따로 받거나 빼고 소금·참기름으로 간을 요청하세요. 나물에 견과류가 올라가는지도 확인해요." },
    { id: "tofu-namul-ssam", name: "두부·나물 쌈밥 정식 (소금장)", emoji: "🥬", place: "한식당", sits: ["lunch", "dinner", "hoesik", "family"], contains: [],
      tip: "쌈장·된장 대신 소금·참기름으로 간을 하고, 육수 대신 채수로 끓여 달라고 요청하세요." },
    { id: "grilled-veg-platter", name: "구운 야채·버섯 플래터", emoji: "🍄", place: "양식·그릴", sits: ["lunch", "dinner", "hoesik", "family"], contains: [],
      tip: "버터·치즈 없이 올리브오일로 구워 달라고 하고, 소금·후추 외 양념이 들어가지 않았는지 확인하세요." },
    { id: "tofu-salad", name: "두부 샐러드 (오일 드레싱)", emoji: "🥗", place: "샐러드·포케", sits: ["lunch", "dinner", "hoesik", "family"], contains: [],
      tip: "드레싱은 오일·식초 베이스로 따로 받고, 치즈·크루통·견과류 토핑을 빼 달라고 하세요." },
    { id: "veg-rice-noodle", name: "채소 쌀국수 (피시소스 빼고)", emoji: "🍜", place: "아시안·쌀국수", sits: ["lunch", "dinner", "hoesik", "family"], contains: [],
      tip: "피시소스·새우젓 대신 야채 육수로 해 달라고 요청하고, 고수·튀김·땅콩 토핑은 빼세요." },
    { id: "veg-coconut-curry", name: "채식 코코넛 커리 라이스 (순한맛)", emoji: "🍛", place: "아시안·인도 음식점", sits: ["lunch", "dinner", "hoesik", "family"], contains: [],
      tip: "코코넛 밀크 베이스 순한맛 커리로 주문하고, 난(밀)·치즈·캐슈넛 토핑을 빼 달라고 요청하세요. 코코넛 알레르기가 있으면 미리 확인하세요." },
    { id: "veg-mushroom-porridge", name: "표고버섯 채소죽", emoji: "🥣", place: "죽·보양식집", sits: ["lunch", "dinner", "family"], contains: [],
      tip: "간장 대신 소금으로 간을 하고, 닭 육수 대신 채수로 끓여 달라고 요청하세요." },

    /* ---------- 한식 ---------- */
    { id: "bulgogi", name: "소불고기 백반", emoji: "🥩", place: "한식당", sits: ["lunch", "dinner", "hoesik", "family"], contains: ["gluten", "meat"],
      tip: "간장 양념 대신 글루텐프리 간장으로 해 달라고 요청하고, 버섯·당면·견과류 토핑을 확인하세요." },
    { id: "jeyuk", name: "제육볶음", emoji: "🍖", place: "한식당", sits: ["lunch", "dinner", "hoesik", "family"], contains: ["pork", "spicy", "gluten"],
      tip: "고추장 양념이 매울 수 있으니 안 맵게 해 달라고 요청하고, 새우젓이 들어가는지 확인하세요." },
    { id: "kimchi-jjigae", name: "김치찌개", emoji: "🍲", place: "한식당·찌개 전문점", sits: ["lunch", "dinner", "family"], contains: ["pork", "spicy", "seafood", "gluten"],
      tip: "돼지고기·새우젓·멸치 육수를 빼고 채소·소금 간으로 해 달라고 요청하세요. 국간장 대신 글루텐프리 간장을 쓰면 더 안전해요." },
    { id: "doenjang-jjigae", name: "된장찌개 백반", emoji: "🍲", place: "한식당", sits: ["lunch", "dinner", "family"], contains: ["gluten", "seafood"],
      tip: "된장에는 밀가루가 들 수 있어요. 글루텐프리 된장·소금으로 간을 하고, 멸치·바지락 대신 채수로 끓여 달라고 요청하세요." },
    { id: "sundubu", name: "순두부찌개", emoji: "🥘", place: "한식당", sits: ["lunch", "dinner", "family"], contains: ["spicy", "seafood", "gluten"],
      tip: "고춧가루·젓갈·멸치 육수를 빼고 맑은 채수로 해 달라고 요청하세요." },
    { id: "dolsot-bibimbap", name: "돌솥비빔밥", emoji: "🍲", place: "한식당", sits: ["lunch", "dinner", "family"], contains: ["gluten"],
      tip: "고추장·간장은 따로 받고 소금·참기름으로 비벼 드세요. 육수 대신 채수로 볶아 달라고 하면 좋아요." },
    { id: "samgyetang", name: "삼계탕", emoji: "🍗", place: "한식·보양식집", sits: ["lunch", "dinner", "family"], contains: ["meat"],
      tip: "닭 한 마리와 찹쌀·인삼·대추만 들어가는지 확인하고, 견과류가 올라가는지 물어보세요." },
    { id: "galbi-tang", name: "갈비탕", emoji: "🍲", place: "한식당", sits: ["lunch", "dinner", "family"], contains: ["meat", "gluten"],
      tip: "당면·소면을 빼고 맑은 간으로 요청하세요. 사골 육수라 채식에는 맞지 않아요." },
    { id: "seolleongtang", name: "설렁탕", emoji: "🍲", place: "한식당", sits: ["lunch", "dinner", "family"], contains: ["meat", "gluten"],
      tip: "소면을 빼고 밥·소금 간으로 요청하세요. 다대기(고춧가루)는 빼 달라고 하세요." },
    { id: "dubu-jorim", name: "두부조림 백반", emoji: "🍲", place: "한식당", sits: ["lunch", "dinner", "family"], contains: ["gluten", "spicy"],
      tip: "간장 양념은 글루텐프리 간장으로, 고춧가루는 빼고 해 달라고 요청하세요." },
    { id: "haemul-pajeon", name: "해물파전", emoji: "🥘", place: "전집·분식집", sits: ["dinner", "hoesik", "family"], contains: ["seafood", "crustacean", "gluten"],
      tip: "부침가루(밀)에 새우·오징어·조개가 들어가요. 해물을 빼도 반죽에 밀가루가 있어요." },
    { id: "budae-jjigae", name: "부대찌개", emoji: "🍲", place: "한식당", sits: ["dinner", "hoesik", "family"], contains: ["pork", "meat", "gluten", "dairy", "spicy", "seafood"],
      tip: "햄·소시지·라면·치즈·새우젓이 모두 들어갈 수 있어요. 멸치 육수 대신 채수로, 라면 사리는 빼세요." },
    { id: "gamjatang", name: "감자탕", emoji: "🍲", place: "한식당", sits: ["dinner", "hoesik", "family"], contains: ["pork", "spicy", "gluten"],
      tip: "돼지 등뼈와 들깨가루·고춧가루가 들어가요. 들깨 알레르기가 있으면 미리 확인하세요." },
    { id: "kongnamul-gukbap", name: "콩나물국밥", emoji: "🍚", place: "한식당", sits: ["lunch", "dinner", "family"], contains: ["seafood"],
      tip: "멸치·새우젓·조갯살이 들어가니 채수로 끓이고 새우젓은 빼 달라고 요청하세요." },
    { id: "bibim-guksu", name: "비빔국수", emoji: "🍜", place: "국숫집·분식집", sits: ["lunch", "dinner"], contains: ["gluten", "spicy"],
      tip: "국수 면에 밀가루가 있으니 글루텐프리 면으로 바꿀 수 있는지 확인하고, 고추장은 빼 달라고 요청하세요." },
    { id: "janchi-guksu", name: "잔치국수", emoji: "🍜", place: "국숫집·분식집", sits: ["lunch", "dinner", "family"], contains: ["gluten", "seafood"],
      tip: "밀면·멸치 육수·새우젓이 기본이에요. 채수와 글루텐프리 면이 되는지 확인하세요." },
    { id: "yukgaejang", name: "육개장", emoji: "🍲", place: "한식당", sits: ["lunch", "dinner"], contains: ["meat", "spicy", "gluten"],
      tip: "고춧가루·간장 양념을 빼고 소금 간으로 해 달라고 요청하세요." },
    { id: "dakgalbi", name: "닭갈비", emoji: "🍗", place: "고기구이집", sits: ["dinner", "hoesik"], contains: ["meat", "spicy", "gluten"],
      tip: "고추장 양념이라 매워요. 양념을 덜 넣어 달라고 요청하고, 볶음밥은 치즈·김가루를 빼세요." },
    { id: "bossam", name: "보쌈", emoji: "🥬", place: "한식·족발집", sits: ["dinner", "hoesik", "family"], contains: ["pork", "seafood"],
      tip: "새우젓·젓갈과 마늘장(간장)을 빼고, 김치에 젓갈이 없는지 확인하세요." },

    /* ---------- 중식 ---------- */
    { id: "mapo-tofu", name: "마파두부덮밥", emoji: "🍛", place: "중식당", sits: ["lunch", "dinner"], contains: ["pork", "spicy", "gluten"],
      tip: "다진 돼지고기·고추두반장·간장이 들어가요. 두부만 넣고 안 맵게 해 달라고 요청하세요." },
    { id: "shrimp-fried-rice", name: "새우볶음밥", emoji: "🍚", place: "중식당", sits: ["lunch", "dinner", "family"], contains: ["seafood", "crustacean", "gluten"],
      tip: "새우·계란·간장이 들어가요. 새우를 빼도 같은 팬을 쓸 수 있으니 확인하세요." },
    { id: "jajangmyeon", name: "짜장면", emoji: "🍜", place: "중식당", sits: ["lunch", "dinner", "family"], contains: ["pork", "gluten"],
      tip: "춘장·면 모두 밀가루이고 돼지고기가 들어가요. 면을 바꿀 수 없으면 다른 메뉴를 고르세요." },
    { id: "tangsuyuk", name: "탕수육", emoji: "🍛", place: "중식당", sits: ["dinner", "hoesik", "family"], contains: ["pork", "gluten"],
      tip: "튀김옷에 밀가루, 고기에 돼지고기가 쓰여요. 소스에 견과류 토핑이 있는지 확인하세요." },
    { id: "oyster-greens", name: "청경채·버섯 굴소스 볶음", emoji: "🥬", place: "중식당", sits: ["lunch", "dinner", "family"], contains: ["seafood", "gluten"],
      tip: "굴소스에 조개류와 밀가루가 들어 있어요. 소금·채수로 볶아 달라고 요청하세요." },
    { id: "tofu-veg-stirfry", name: "두부·채소 간장볶음", emoji: "🍲", place: "중식당", sits: ["lunch", "dinner", "family"], contains: ["gluten"],
      tip: "간장 대신 글루텐프리 간장으로 요청하고, 굴소스·새우젓이 들어가지 않았는지 확인하세요." },
    { id: "egg-fried-rice", name: "계란볶음밥", emoji: "🍚", place: "중식당", sits: ["lunch", "dinner", "family"], contains: ["gluten"],
      tip: "간장·굴소스를 빼고 소금 간으로 볶아 달라고 요청하세요." },

    /* ---------- 일식 ---------- */
    { id: "sushi", name: "초밥", emoji: "🍣", place: "일식당", sits: ["lunch", "dinner", "hoesik", "family"], contains: ["seafood"],
      tip: "밥에 식초만 쓰는지 확인하고, 간장·와사비는 따로 받으세요. 새우·게·연어알은 피하세요." },
    { id: "salmon-don", name: "연어덮밥", emoji: "🍣", place: "일식당", sits: ["lunch", "dinner"], contains: ["seafood", "gluten"],
      tip: "연어와 간장 양념이 들어가요. 간장은 따로 받고 글루텐프리 간장으로 요청하세요." },
    { id: "soba", name: "소바 (메밀국수)", emoji: "🍜", place: "일식당", sits: ["lunch", "dinner"], contains: ["gluten", "seafood"],
      tip: "메밀면에도 밀가루가 섞이고 쯔유에 멸치·간장이 들어가요. 100% 메밀인지 확인하세요." },
    { id: "gyudon", name: "규동", emoji: "🍚", place: "일식당", sits: ["lunch", "dinner", "family"], contains: ["meat", "gluten"],
      tip: "간장 양념에 밀가루가 있어요. 날계란 토핑은 빼 달라고 요청하세요." },
    { id: "katsu-curry", name: "카츠카레", emoji: "🍛", place: "일식당", sits: ["lunch", "dinner"], contains: ["pork", "gluten"],
      tip: "돈카츠 옷·카레 루우에 밀가루, 고기에 돼지고기가 들어가요. 카레 루우를 뺄 수 있는지 확인하세요." },
    { id: "udon", name: "우동", emoji: "🍜", place: "일식당", sits: ["lunch", "dinner", "family"], contains: ["gluten", "seafood"],
      tip: "우동 면에 밀가루, 육수에 멸치·가쓰오부시가 들어가요. 채수로 바꿀 수 있는지 물어보세요." },
    { id: "teriyaki-chicken", name: "데리야끼 치킨덮밥", emoji: "🍗", place: "일식당", sits: ["lunch", "dinner", "family"], contains: ["meat", "gluten"],
      tip: "데리야끼 소스에 간장이 들어가요. 소스는 따로 받고 글루텐프리 간장으로 요청하세요." },
    { id: "tempura", name: "모둠튀김", emoji: "🍤", place: "일식당", sits: ["dinner", "hoesik"], contains: ["gluten", "seafood", "crustacean"],
      tip: "튀김옷에 밀가루, 새우·오징어가 들어가요. 새우를 빼도 튀김옷은 밀가루예요." },

    /* ---------- 양식 ---------- */
    { id: "aglio-olio", name: "알리오 올리오 파스타", emoji: "🍝", place: "이탈리안", sits: ["lunch", "dinner", "family"], contains: ["gluten"],
      tip: "면에 밀가루가 들어가요. 글루텐프리 파스타면이 되는지 확인하고, 앤초비가 들어가지 않았는지 물어보세요." },
    { id: "tomato-pasta", name: "토마토 채소 파스타", emoji: "🍝", place: "이탈리안", sits: ["lunch", "dinner", "family"], contains: ["gluten"],
      tip: "면에 밀가루가 있어요. 토마토 소스에 버터·치즈·견과류가 들어가는지 확인하세요." },
    { id: "cream-pasta", name: "크림 파스타", emoji: "🍝", place: "이탈리안", sits: ["lunch", "dinner", "family"], contains: ["gluten", "dairy", "pork"],
      tip: "생크림·버터·치즈·베이컨이 들어가요. 돼지고기를 빼도 크림·치즈는 그대로예요." },
    { id: "steak", name: "스테이크", emoji: "🥩", place: "양식·그릴", sits: ["dinner", "family", "hoesik"], contains: ["meat", "dairy"],
      tip: "버터 소스·크림 소스가 기본일 수 있어요. 소스는 빼고 소금·후추만으로 구워 달라고 요청하세요." },
    { id: "grilled-salmon", name: "그릴드 연어", emoji: "🐟", place: "양식·그릴", sits: ["dinner", "family", "hoesik"], contains: ["seafood"],
      tip: "버터·허브 소스가 들어갈 수 있으니 소스는 따로 받고, 레몬·소금만으로 구워 달라고 요청하세요." },
    { id: "cheeseburger", name: "치즈버거", emoji: "🍔", place: "패스트푸드·버거", sits: ["lunch", "dinner", "family"], contains: ["gluten", "dairy", "meat"],
      tip: "번에 밀가루, 패티에 소고기, 치즈에 우유가 들어가요. 패티에 돼지고기가 섞이는지 확인하세요." },
    { id: "caesar-salad", name: "시저 샐러드", emoji: "🥗", place: "샐러드·포케", sits: ["lunch", "dinner", "family"], contains: ["dairy", "seafood"],
      tip: "드레싱에 앤초비, 토핑에 치즈·크루통(밀)이 들어가요. 오일 드레싱으로 바꿔 달라고 요청하세요." },
    { id: "chicken-salad", name: "그릴드 닭가슴살 샐러드", emoji: "🥗", place: "샐러드·포케", sits: ["lunch", "dinner", "family"], contains: ["meat"],
      tip: "드레싱에 마요·요거트·견과류 토핑이 있는지 확인하고, 오일·식초 드레싱으로 따로 받으세요." },

    /* ---------- 아시안 ---------- */
    { id: "pad-thai", name: "팟타이", emoji: "🍜", place: "아시안·태국 음식점", sits: ["lunch", "dinner", "family"], contains: ["crustacean", "seafood", "nut"],
      tip: "새우·피시소스·땅콩 토핑이 기본이에요. 땅콩을 빼고 새우 대신 두부만으로 주문하세요." },
    { id: "beef-pho", name: "소고기 쌀국수", emoji: "🍜", place: "아시안·쌀국수", sits: ["lunch", "dinner", "family"], contains: ["meat", "seafood"],
      tip: "육수에 피시소스·고기가 들어가요. 피시소스 대신 소금, 소고기 대신 채소만으로 주문하세요." },
    { id: "tandoori-chicken", name: "탄두리 치킨", emoji: "🍗", place: "아시안·인도 음식점", sits: ["dinner", "family", "hoesik"], contains: ["meat", "dairy"],
      tip: "요거트 마리네이드가 들어가요. 난(밀) 대신 현미밥으로 주문하고 소스에 견과류가 있는지 확인하세요." },

    /* ---------- 분식 ---------- */
    { id: "gimbap", name: "김밥", emoji: "🍙", place: "분식집", sits: ["lunch", "dinner", "hoesik", "family"], contains: ["pork", "seafood", "gluten"],
      tip: "햄·게맛살·단무지가 들어가요. 채소김밥으로 바꾸고 간장을 따로 받으세요." },
    { id: "veg-gimbap", name: "채소김밥", emoji: "🍙", place: "분식집", sits: ["lunch", "dinner", "family"], contains: ["gluten"],
      tip: "햄·게맛살을 빼고 채소·계란만 넣어 달라고 하세요. 간장·맛살 토핑이 들어가는지 확인하세요." },
    { id: "tteokbokki", name: "떡볶이", emoji: "🌶️", place: "분식집", sits: ["lunch", "dinner", "hoesik", "family"], contains: ["gluten", "spicy", "seafood"],
      tip: "고추장(밀)·어묵·어묵 국물이 들어가요. 어묵과 고추장을 빼고 간장 떡볶이로 가능한지 확인하세요." },
    { id: "ramyeon", name: "라면", emoji: "🍜", place: "분식집", sits: ["lunch", "dinner"], contains: ["gluten", "spicy", "meat", "pork"],
      tip: "면·스프에 밀가루와 소고기·돼지고기 양념이 들어가요. 쌀면·두부로 바꿀 수 있는지 확인하세요." },
    { id: "tteokguk", name: "떡국", emoji: "🍲", place: "분식집·한식당", sits: ["lunch", "dinner", "family"], contains: ["meat", "gluten"],
      tip: "소고기 육수·간장이 들어가요. 채수·소금 간으로 요청하고 떡은 쌀떡인지 확인하세요." },
    { id: "gunmandu", name: "군만두", emoji: "🥟", place: "분식집", sits: ["lunch", "dinner", "hoesik", "family"], contains: ["gluten", "pork"],
      tip: "만두피에 밀가루, 속에 돼지고기·부추가 들어가요. 채소만두가 되는지 확인하세요." },
    { id: "sundae", name: "순대", emoji: "🌭", place: "분식집", sits: ["dinner", "hoesik"], contains: ["pork", "gluten"],
      tip: "돼지 창자·선지·당면이 들어가요. 간·허파 등 부속 고기가 섞여 있어요." },

    /* ---------- 샐러드·포케 ---------- */
    { id: "poke-salmon", name: "연어 포케", emoji: "🥙", place: "샐러드·포케", sits: ["lunch", "dinner"], contains: ["seafood", "gluten"],
      tip: "연어·간장 소스가 들어가요. 간장은 따로 받고, 견과류·튀김 토핑을 빼세요." },
    { id: "veg-brown-rice-bowl", name: "현미 채소볼 (견과류 토핑 빼기)", emoji: "🥗", place: "샐러드·포케", sits: ["lunch", "dinner", "family"], contains: ["nut"],
      tip: "기본 토핑에 아몬드·해바라기씨가 있으니 빼 달라고 요청하고, 드레싱에 우유·치즈가 없는지 확인하세요." }
  ]
};
