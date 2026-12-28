/* =========================================================
   푸드픽 — 쌀·잡곡 밥물 비율 & 인분 계량기 데이터 (RICE_DATA)
   ---------------------------------------------------------
   · 곡물 12종 × 인분 1~10인분 × 조리 도구 4종(전기 압력밥솥·일반 전기밥솥·냄비·전자레인지)
     × 불림 여부(불림 안 함 / 불림 함)로 쌀·물의 양, 불림·취사·뜸 시간, 완성 밥 중량을 계산합니다.
   · ratio 는 ‘일반 전기밥솥’ 기준 쌀 부피 : 물 부피 배율입니다.
     도구마다 tool.ratioDelta 를 더합니다(압력밥솥 −0.05 · 일반밥솥 0 · 냄비 +0.15 · 전자레인지 +0.20).
   · 불린 쌀은 이미 물을 머금었으므로 물 배율에 soakFactor(0.9, −10%)를 곱합니다.
   · cook 은 1~2인분 기준 가열 시간(분), steam 은 뜸 시간(분),
     extraPerServing 은 1인분을 넘을 때마다 더하는 시간(분), soakSave 는 불렸을 때 줄어드는 시간(분),
     hardBonus 는 불리지 않고 바로 지을 때 더 걸리는 시간(분)입니다.
   · cupMl = 180ml(쌀컵·종이컵) · cupG = 150g(백미 1컵) · bowlG = 200g(밥 한 공기).
   · 수치는 시판 밥솥 설명서·농촌진흥청·일본 농림수산성 안내와 통용되는 가정 조리 기준을
     정리한 참고값입니다. 쌀 품종·기종·물의 양·취향에 따라 달라질 수 있습니다.
   ========================================================= */
window.RICE_DATA = {
  version: "2026.12.28",
  updated: "2026-12-28",

  cupMl: 180,
  cupG: 150,
  bowlG: 200,
  soakFactor: 0.9,
  limits: { servingsMin: 1, servingsMax: 10 },

  defaults: { grain: "white", servings: 2, tool: "pressure", soaked: false },

  /* 조리 도구 4종 — ratioDelta(물 배율 가감)·extraPerServing(추가 1인분당 분)·soakSave(불림 시 단축 분) */
  tools: [
    { id: "pressure", name: "전기 압력밥솥", short: "압력밥솥", emoji: "⚡",
      ratioDelta: -0.05, extraPerServing: 0.3, soakSave: 0, maxServings: 10,
      desc: "압력으로 수증기가 거의 안 날아가 물을 5% 적게(쌀:물 −0.05)",
      rule: "물 배율 −0.05 · 1인분 초과마다 +0.3분",
      waterHint: "내솥 눈금이 있으면 쌀을 넣은 컵 수에 맞는 ‘물’ 눈금선까지 맞춰요. 눈금이 없으면 계산된 물(ml)을 그대로 부어요.",
      waterGuide: "내솥 물 눈금선" },
    { id: "cooker", name: "일반 전기밥솥", short: "일반밥솥", emoji: "🍚",
      ratioDelta: 0, extraPerServing: 0.8, soakSave: 0, maxServings: 10,
      desc: "물이 덜 빠져 나가는 밀폐 밥솥 — 계산 기준(쌀:물 1 : ratio)",
      rule: "물 배율 그대로 · 1인분 초과마다 +0.8분",
      waterHint: "내솥 눈금이 있으면 그 선까지. 눈금이 없으면 쌀을 평평하게 펴고 손가락을 세워 첫 마디가 물에 잠길 정도(쌀 1컵에 물 약 1.1~1.2배)로 맞춰요.",
      waterGuide: "내솥 눈금선 · 손가락 첫 마디" },
    { id: "pot", name: "냄비 (가스레인지)", short: "냄비", emoji: "🍲",
      ratioDelta: 0.15, extraPerServing: 1.2, soakSave: 3, maxServings: 10,
      desc: "뚜껑 틈으로 물이 날아가 물을 0.15배 더(쌀:물 +0.15)",
      rule: "물 배율 +0.15 · 1인분 초과마다 +1.2분 · 불림 시 −3분",
      waterHint: "냄비에 쌀을 평평하게 펴고 손가락을 세워 첫 마디가 물에 잠길 정도, 또는 쌀 위 약 1cm(쌀 1컵에 물 1.3~1.5배)가 기준이에요. 끓어오른 뒤에는 뚜껑을 열지 마세요.",
      waterGuide: "손가락 첫 마디 · 쌀 위 1cm" },
    { id: "micro", name: "전자레인지", short: "전자레인지", emoji: "📻",
      ratioDelta: 0.2, extraPerServing: 1.0, soakSave: 1, maxServings: 3,
      desc: "수분이 더 날아가 물을 0.2배 더(쌀:물 +0.2) · 한 번에 3인분까지",
      rule: "물 배율 +0.2 · 1인분 초과마다 +1분 · 불림 시 −1분 · 3인분까지(넘으면 나눠 돌리기)",
      waterHint: "깊은 내열용기에 쌀과 물을 넣고 랩(또는 뚜껑)을 덮어요. 넘칠 수 있어 2~3인분씩 나눠 돌리고, 깊은 용기 아래 접시를 받쳐요. 700W 기준이며 1000W는 약 20% 짧게 돌려요.",
      waterGuide: "용기 눈금 · ml로 정확히" }
  ],

  /* 곡물 갈래(칩 필터 · 쿠팡 추천 묶음) */
  groups: [
    { id: "white", label: "백미·찹쌀", emoji: "🍚" },
    { id: "brown", label: "현미", emoji: "🌰" },
    { id: "mixed", label: "잡곡·콩", emoji: "🌾" },
    { id: "oat", label: "오트밀", emoji: "🥣" },
    { id: "juk", label: "죽", emoji: "🍲" }
  ],

  /* 곡물 12종 — ratio 는 일반 전기밥솥 기준, soakNeed 0=선택 없음(바로 가능) 1=권장 2=필수 */
  grains: [
    { id: "white", name: "백미 (멥쌀)", emoji: "🍚", group: "white", ratio: 1.15,
      soakNeed: 0, soakText: "20~30분", soakLabel: "20~30분 (선택)", hardBonus: 0,
      cook: { pressure: 12, cooker: 30, pot: 15, micro: 12 },
      steam: { pressure: 10, cooker: 10, pot: 10, micro: 3 },
      cookedFactor: 2.2,
      desc: "가장 흔한 멥쌀 — 전기밥솥 기준 쌀:물 1 : 1.15",
      tip: "쌀은 첫물을 재빨리 버리고 2~3번 가볍게 헹궈요. 불리면 20~30분이면 더 쫀득해져요. 갓 도정한 햅쌀은 물을 5~10% 줄여요." },

    { id: "shiny", name: "신동진·찰진쌀 (대립종)", emoji: "🌾", group: "white", ratio: 1.15,
      soakNeed: 1, soakText: "30분 (겨울엔 40분)", soakLabel: "30분 (권장)", hardBonus: 3,
      cook: { pressure: 12, cooker: 30, pot: 15, micro: 12 },
      steam: { pressure: 10, cooker: 10, pot: 10, micro: 3 },
      cookedFactor: 2.2,
      desc: "알이 굵은 대립종 백미(신동진·찰진쌀=새청무 품종) — 불림 30분 권장",
      tip: "쌀알이 굵어 불림 30분이 식감을 살려요. 고슬고슬해 김밥·볶음밥·국밥·덮밥에 잘 어울려요. 더 찰지게 원하면 물을 1.2배까지 늘려요." },

    { id: "glutinous", name: "찹쌀 (찰밥)", emoji: "🍡", group: "white", ratio: 0.95,
      soakNeed: 1, soakText: "30분~1시간", soakLabel: "30분~1시간 (권장)", hardBonus: 2,
      cook: { pressure: 12, cooker: 28, pot: 14, micro: 11 },
      steam: { pressure: 10, cooker: 10, pot: 10, micro: 3 },
      cookedFactor: 2.2,
      desc: "아밀로펙틴이 거의 100% — 물을 적게 쌀:물 1 : 0.95",
      tip: "찹쌀은 물을 많이 넣으면 떡처럼 질어져요. 백미 10%를 섞으면 더 부드러운 찰밥이 돼요. 찹쌀밥·약밥·인절미용은 1 : 0.9로 더 되게 지어요." },

    { id: "brown", name: "현미", emoji: "🌰", group: "brown", ratio: 1.45,
      soakNeed: 2, soakText: "6~8시간 (가능하면 하룻밤)", soakLabel: "6~8시간 (필수)", hardBonus: 10,
      cook: { pressure: 25, cooker: 45, pot: 35, micro: 25 },
      steam: { pressure: 15, cooker: 15, pot: 15, micro: 5 },
      cookedFactor: 2.3,
      desc: "쌀겨층이 남아 물을 많이 쌀:물 1 : 1.45 · 불림 필수",
      tip: "현미는 불리지 않으면 속이 설익어요. 최소 2~3시간, 가능하면 하룻밤 불려요. 불린 물은 버리고 새 물을 넣어요. 발아현미는 현미보다 조금 부드러워요." },

    { id: "sprout", name: "발아현미", emoji: "🌱", group: "brown", ratio: 1.40,
      soakNeed: 2, soakText: "12~18시간 (발아까지)", soakLabel: "12~18시간 (필수)", hardBonus: 8,
      cook: { pressure: 22, cooker: 40, pot: 30, micro: 22 },
      steam: { pressure: 15, cooker: 15, pot: 15, micro: 5 },
      cookedFactor: 2.3,
      desc: "12~18시간 불려 싹을 틔운 현미 — 물 1 : 1.40",
      tip: "발아현미는 쌀겨가 부드러워져 현미보다 물이 조금 적게 들어요(1.4배). 불린 물은 버리고 새 물을 넣어요." },

    { id: "multigrain", name: "잡곡밥 (잡곡 20~30%)", emoji: "🌾", group: "mixed", ratio: 1.30,
      soakNeed: 1, soakText: "2~4시간", soakLabel: "2~4시간 (권장)", hardBonus: 5,
      cook: { pressure: 18, cooker: 38, pot: 28, micro: 18 },
      steam: { pressure: 12, cooker: 12, pot: 12, micro: 4 },
      cookedFactor: 2.3,
      desc: "백미 70~80% + 잡곡 20~30% — 물 1 : 1.30",
      tip: "섞은 잡곡 비율만큼 물과 불림 시간을 늘려요. 잡곡이 절반을 넘으면 현미 기준에 가깝게 물을 잡아요. 통보리·서리태처럼 단단한 곡물은 미리 2~3시간 불려요." },

    { id: "black", name: "흑미밥 (백미 80 + 흑미 20)", emoji: "🍙", group: "mixed", ratio: 1.25,
      soakNeed: 1, soakText: "1~2시간", soakLabel: "1~2시간 (권장)", hardBonus: 3,
      cook: { pressure: 15, cooker: 33, pot: 22, micro: 15 },
      steam: { pressure: 10, cooker: 10, pot: 10, micro: 4 },
      cookedFactor: 2.3,
      desc: "백미 4 : 흑미 1 — 물 1 : 1.25",
      tip: "흑미는 물에 색이 빠지니 세게 씻지 않아요. 흑미가 2할을 넘으면 물을 조금 더 잡고, 흑미만 지을 때는 백미보다 물을 0.1~0.2배 더 넣어요." },

    { id: "barley", name: "보리밥 (쌀 70 + 보리 30)", emoji: "🌿", group: "mixed", ratio: 1.35,
      soakNeed: 1, soakText: "2~3시간 (누른보리는 30분)", soakLabel: "2~3시간 (권장)", hardBonus: 5,
      cook: { pressure: 20, cooker: 40, pot: 30, micro: 20 },
      steam: { pressure: 12, cooker: 12, pot: 12, micro: 4 },
      cookedFactor: 2.3,
      desc: "쌀 70 + 보리 30 — 물 1 : 1.35",
      tip: "통보리는 2~3시간 불리거나 미리 삶아 섞으면 더 부드러워요. 누른보리는 30분 불림이면 충분해요." },

    { id: "bean", name: "콩밥 (쌀 + 불린 콩 20%)", emoji: "🫘", group: "mixed", ratio: 1.25,
      soakNeed: 2, soakText: "콩 6~8시간 (쌀은 30분)", soakLabel: "콩 6~8시간 (필수)", hardBonus: 8,
      cook: { pressure: 20, cooker: 40, pot: 30, micro: 20 },
      steam: { pressure: 12, cooker: 12, pot: 12, micro: 4 },
      cookedFactor: 2.3,
      desc: "쌀 + 불린 콩 20% — 물 1 : 1.25",
      tip: "콩은 따로 6~8시간 불려야 속까지 익어요. 불린 콩은 쌀과 함께 넣고 물은 1.25배로 잡아요. 검은콩·서리태는 8시간 이상 불려요." },

    { id: "oat", name: "오트밀밥 (귀리)", emoji: "🥣", group: "oat", ratio: 1.60,
      soakNeed: 0, soakText: "10~20분", soakLabel: "10~20분 (선택)", hardBonus: 0,
      cook: { pressure: 12, cooker: 28, pot: 14, micro: 10 },
      steam: { pressure: 10, cooker: 10, pot: 10, micro: 3 },
      cookedFactor: 2.4,
      desc: "귀리 오트밀로 지은 밥 — 물 1 : 1.60",
      tip: "오트밀은 금방 물을 먹어 불림 없이도 10분이면 불어요. 물이 적으면 퍼석하니 1.6배 이상 잡아요. 백미에 2~3할 섞어도 좋아요." },

    { id: "millet", name: "기장밥 (기장 20%)", emoji: "🌾", group: "mixed", ratio: 1.25,
      soakNeed: 1, soakText: "1~2시간", soakLabel: "1~2시간 (권장)", hardBonus: 3,
      cook: { pressure: 15, cooker: 33, pot: 22, micro: 15 },
      steam: { pressure: 10, cooker: 10, pot: 10, micro: 4 },
      cookedFactor: 2.3,
      desc: "백미 80 + 기장 20% — 물 1 : 1.25",
      tip: "기장은 1~2시간 불리면 고소한 향이 살아요. 기장을 3할 넘게 넣으면 떫을 수 있어요." },

    { id: "juk", name: "쌀죽 (흰죽)", emoji: "🍲", group: "juk", ratio: 6.50,
      soakNeed: 0, soakText: "30분~1시간", soakLabel: "30분~1시간 (선택)", hardBonus: 0,
      cook: { pressure: 20, cooker: 45, pot: 30, micro: 15 },
      steam: { pressure: 10, cooker: 10, pot: 10, micro: 5 },
      cookedFactor: 7.5,
      desc: "쌀 1 : 물 6.5 — 묽은 흰죽 기준 (1인분=쌀 1컵은 성인 2~3그릇 분량)",
      tip: "죽은 쌀 1컵에 물 6.5컵이 묽은 기본이에요. 되게 끓이려면 물을 5컵으로 줄이고, 타지 않게 자주 저어요. 불린 쌀로 지으면 더 빨리 퍼져요." }
  ],

  /* 빠른 선택 4종 */
  presets: [
    { id: "white2", label: "백미 2인분 · 압력밥솥", short: "백미 2인분", grain: "white", servings: 2, tool: "pressure", soaked: false },
    { id: "brown2", label: "현미 2인분 · 불림", short: "현미 2인분", grain: "brown", servings: 2, tool: "pressure", soaked: true },
    { id: "multigrain4", label: "잡곡밥 4인분 · 일반밥솥", short: "잡곡 4인분", grain: "multigrain", servings: 4, tool: "cooker", soaked: true },
    { id: "juk1", label: "쌀죽 1인분 · 냄비", short: "쌀죽 1인분", grain: "juk", servings: 1, tool: "pot", soaked: true }
  ],

  tips: [
    "쌀컵(밥솥 전용 계량컵)과 종이컵은 둘 다 180ml예요. 쌀과 물을 서로 다른 컵으로 재면 비율이 어긋나니 같은 컵으로 계량하세요.",
    "내솥에 눈금이 있으면 눈금이 우선이에요. 이 계산기는 눈금이 없거나 되기·질기를 조절할 때 쓰는 기준값이에요.",
    "불린 쌀은 이미 물을 머금어서 물을 10% 줄여요. 불린 물은 버리고 새 물을 넣어요. 불리지 않고 바로 지으면 표 기준으로 물을 잡고 뜸을 5분 더 들여요.",
    "햅쌀·갓 도정한 쌀은 수분이 많아 물을 5~10% 줄이고, 묵은쌀은 10% 늘리세요.",
    "4인분 이상은 쌀이 많아 물이 살짝 적게 드는 편이에요(큰술 1큰술 정도). 1인분 소량은 증발이 커서 계산값 그대로가 안전해요.",
    "진밥을 좋아하면 물 10~20%를 더, 김밥·볶음밥처럼 고슬고슬하게 원하면 물 10%를 덜 넣으세요.",
    "쌀 1컵(180ml·약 150g)을 지으면 밥 약 330g(밥공기 약 1.6~1.7그릇)이 나와요. 밥 한 공기는 약 200g 기준이에요."
  ]
};
