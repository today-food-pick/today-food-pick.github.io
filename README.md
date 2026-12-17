# 오늘 뭐 먹지? — 메뉴 뽑기

점심·음료·저녁·야식 273가지 메뉴 고민을 3초에 끝내는 정적 웹 앱입니다.
조건 필터(종류·상황·기분·스타일·예산)와 **빼고 싶은 재료 제외 필터**(해산물·고기·매운맛·면·유제품·계란), 랜덤 뽑기 슬롯, 16강 메뉴 월드컵,
메뉴별 **대략 칼로리 범위와 🛵 배달·🍽️ 매장·🏠 집밥 배지**, **❤️ 즐겨찾기(찜)와 내 찜·기록 패널**, 내 근처 식당·카페 지도 검색, 최근 결정 기록과 함께
결과 카드의 **오늘의 음료·디저트 페어링 추천**(야식·술안주는 곁들일 한 잔), 단톡방 투표용 **후보 3종 한 번에 뽑아 원클릭 복사**,
점심 **월~금 5일 식단 한 번에 뽑기**, 여럿이 먹을 때 쓰는 **🪜 2~6명 점심 메뉴 사다리타기**와
**🎡 2~8명 밥값·커피 내기 복불복 원판 룰렛**(단톡방 복사) 기능을 제공합니다.

- 배포 주소(예정): <https://today-food-pick.github.io/>
- 운영: 머니랩(MoneyLab) · 문의: ksakist4@gmail.com
- 빌드 없음: HTML/CSS/JS만으로 동작하며 GitHub Pages에 그대로 올릴 수 있습니다.

## 파일 구조

```
menu-picker-site/
├── index.html                 # 메뉴 뽑기 앱 + 사용법 + 상황별·결정 기준·카페 가이드 + FAQ
├── guide.html                 # 오늘 뭐 먹지? 상황·예산별 메뉴 선택 가이드(결정 기준·상황별 추천·카페 페어링·5일 순환표)
├── about.html                 # 사이트 소개·푸드픽 운영·수익 구조·데이터 기준·운영자
├── privacy.html               # 개인정보처리방침(localStorage·AdSense 맞춤형 광고·쿠팡 파트너스)
├── 404.html                   # 오류 페이지(noindex)
├── ads.txt                    # Google AdSense 게시자 확인 파일(pub-2802554156227715)
├── robots.txt                 # 사이트맵 안내
├── sitemap.xml                # 배포 URL 기준 4개 페이지
├── site.webmanifest           # 홈 화면 추가용 매니페스트
├── assets/
│   ├── style.css              # 전체 스타일(파스텔 테마 고정, 다크 모드 미지원, 모바일 우선)
│   ├── menu-data.js           # 메뉴 273개 데이터(점심 92·음료 64·저녁 79·야식·술안주 38) + 제외 재료·칼로리·식사 형태
│   ├── picker-core.js         # 필터(포함·제외)·랜덤·토너먼트·기록·찜·페어링·투표 문구·5일 식단·사다리·룰렛 순수 로직
│   ├── app.js                 # 화면 렌더링·이벤트·localStorage
│   ├── og.png                 # 공유 이미지 1200×630
│   ├── icon-180.png           # iOS 홈 화면 아이콘
│   └── icon-512.png           # 매니페스트 아이콘
├── tests/
│   ├── verify_site.py         # 전체 검증(HTTP·HTML·CSS·JS·DOM 통합)
│   ├── picker.test.js         # 로직 단위 테스트 77건
│   ├── smoke.js               # 실제 app.js DOM 스모크 시나리오
│   └── dom-stub.js            # quickjs용 최소 DOM 스텁
└── tools/
    ├── make_images.py         # og.png·아이콘 재생성
    ├── fill_menu_meta.py      # menu_meta.tsv → 메뉴별 제외 재료·칼로리·식사 형태 채우기
    ├── menu_meta.tsv          # 273종 제외 재료·칼로리·식사 형태 표
    └── set_base_url.py        # 배포 주소 일괄 교체
```

## 로컬에서 보기

```bash
cd menu-picker-site
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000/ 열기
```

`index.html`을 파일로 직접 열어도 동작하지만, 지도 링크·클립보드 등은 HTTP 환경에서 더 자연스럽습니다.

## 테스트

```bash
cd menu-picker-site
python3 tests/verify_site.py
```

검증 항목:

1. 모든 페이지·자산 HTTP 200, 없는 경로 404
2. HTML 구조, 중복 id, 메타·canonical·OG, 내부 링크, JSON-LD, 광고 슬롯
3. CSS 중괄호·변수·다크 모드 분기 없음(항상 라이트 파스텔)·모션 최소화, 루트 절대 경로 금지
4. 데이터 무결성(카테고리 수량, 고유 id, 가격·태그, 273종 제외 재료·칼로리·식사 형태 완결성)
5. 로직 단위 테스트 77건 — 필터 OR/AND, 상황·기분 태그, 온도, 예산 구간, **제외 필터(AND·칩 개수·메타 정합성)**,
   최근 제외, 랜덤, 토너먼트 16→8→4→2→1, 되돌리기, 기록, **찜 토글·카테고리별 모아보기**, 공유 문구, 내 근처 지도 URL,
   음료·디저트 페어링 추천, 야식·술안주 곁들일 한 잔, 후보 3종 뽑기·투표 문구, 월~금 5일 식단(중복 없음·요일별 다시 뽑기·복사 문구),
   **사다리 발판 생성(이웃 겹침 없음)·출발↔도착 일대일 매핑·경로/좌표·복사 문구**, **복불복 룰렛 회전각↔당첨자 일치·조각 각도·결과 문구**
6. 실제 `app.js`를 DOM 스텁에서 실행하는 통합 스모크 확인
   (상황 칩 클릭 → 제외 칩 → 필터 → 랜덤 → 페어링 → 찜 담기·빼기·찜에서 뽑기 → 5일 식단 뽑기·요일 다시 뽑기·복사 →
   사다리타기(칸 누르기·전체 결과·복사·인원 변경·메뉴 수정) → 복불복 룰렛(돌리기·당첨자·복사·인원/내기 변경) →
   결정 → 후보 3종 투표 복사 → localStorage 저장·복원 → 기록 삭제 → 월드컵 → 야식·술안주 탭 → 딥링크)

JS 테스트에는 quickjs가 필요합니다. 없으면 해당 단계만 건너뜁니다.

```bash
pip install quickjs
# 또는 QUICKJS_PATH=/path/to/quickjs python3 tests/verify_site.py
```

## 데이터 수정

`assets/menu-data.js`의 `items` 배열에 항목을 추가·수정하면 됩니다.

```js
{
  id: "kimchi-jjigae",      // 사이트 전체에서 고유
  name: "김치찌개",
  emoji: "🍲",
  group: "한식",             // filters의 type 옵션 중 하나
  tags: ["혼밥", "국물"],    // filters의 tag 옵션들
  price: [8000, 10000],     // 1인 기준 대략 범위
  note: "한 줄 추천 문구",
  pairing: "계란말이",
  ex: ["meat", "spicy"],    // 제외 재료: seafood·meat·spicy·noodle·dairy·egg·caffeine
  kcal: [400, 650],         // 1인분(음료는 1잔) 대략 칼로리 범위
  form: "dine",             // delivery(🛵 배달 추천) | dine(🍽️ 매장 식사) | home(🏠 집밥·간편)
  search: "김치찌개"         // (선택) 지도 검색어를 다르게 할 때
}
```

- `ex`는 ‘제외’ 칩이 그대로 읽는 값입니다. 해산물·고기·매운맛은 주재료 기준으로 표시하고,
  `매운 거`·`매운맛` 태그가 있으면 `spicy`가 자동으로 붙습니다(`tools/fill_menu_meta.py`).
  표(`tools/menu_meta.tsv`)를 고치고 `python3 tools/fill_menu_meta.py`를 다시 실행하면 데이터에 반영됩니다.
- `kcal`은 참고용 범위, `form`은 식사 형태 배지입니다. 셋 중 하나라도 빠지면 단위 테스트가 실패합니다.

- 예산 필터는 `price` 두 값의 **평균**으로 구간을 나눕니다.
  점심·저녁: 1만 원 이하 / 1~2만 원 / 기분 낼 때(2만 원 초과), 음료: 5천 원 이하.
- 음료는 `temp: "ice" | "hot" | "both"`가 필요합니다.
- 상황·기분 태그(`mood` 줄)는 점심·저녁 `혼밥`, `해장`, `다이어트/가벼운`, `비 오는 날`, `매운 거`, `든든한` 등과
  음료 `달달한`, `다이어트/가벼운`, `비 오는 날`, `든든한`입니다. 새 태그를 만들면 해당 카테고리 `filters`의 tag 옵션에도 넣어야 칩으로 나타납니다.
- 수정 후 `python3 tests/verify_site.py`로 데이터·필터 일관성을 확인하세요.

## 최근 추가 기능

- **빼고 싶은 재료 제외 필터**: 종류·상황·예산 필터와 별도로 ‘제외’ 줄을 두었습니다. 해산물·고기·매운 거·면·밀가루·유제품·계란
  (음료는 우유·카페인)을 고르면 그 재료가 든 메뉴가 후보에서 빠집니다. 한 줄 안의 여러 값은 AND로 묶여 모두 피한 메뉴만 남고,
  칩 옆 숫자도 그 조건을 반영한 남은 후보 수입니다. 273종 전부에 `ex`를 채웠고, 매운맛은 태그와 정확히 일치하는지 테스트로 확인합니다.
- **칼로리 범위 · 배달/매장/집밥 배지**: 결과 카드·5일 식단·투표 후보·찜 목록·월드컵 대진에 `약 400~650kcal` 같은 대략 범위와
  🛵 배달 추천 / 🍽️ 매장 식사 / 🏠 집밥·간편 배지를 붙였습니다. 결과 카드에는 들어간 재료도 함께 나옵니다.
- **❤️ 즐겨찾기와 내 찜·기록 패널**: 결과 카드와 목록의 하트로 찜을 담고(`localStorage` `menuPicker.favorites.v1`, 최대 60개),
  ‘내 찜·기록’의 찜한 메뉴 탭에서 모아 보기·열기·빼기·‘찜한 메뉴에서 뽑기’가 됩니다. 최근 기록 탭은 기존 기록을 그대로 보여 줍니다.
- **야식·술안주 카테고리**: 치킨·곱창·족발·닭발·육회·감바스·어묵탕·골뱅이소면·파전·라면 등 38가지를
  치킨·튀김 / 고기·구이 / 해물·안주 / 국물·탕 / 분식·라면 다섯 갈래로 추가했습니다. `술안주`·`혼술`·`야식`·`해장` 같은
  상황 칩으로 좁힐 수 있고, 결과 카드에는 안주에 어울리는 한 잔(제로콜라·유자차·하이볼·토닉워터 등)을 추천합니다.
  카테고리 탭은 4개가 되어 모바일 390px에서도 짧은 이름(점심·음료·저녁·야식)으로 한 줄에 들어갑니다.
- **월~금 5일 점심 식단 한 번에 뽑기**: 점심 탭의 ‘📅 월~금 5일 점심 뽑기’ 버튼으로 현재 필터·‘어제 뽑은 메뉴 제외’
  조건에 맞는 후보에서 월~금 5일치를 겹치지 않게 뽑습니다. 요일별 🔄 버튼으로 그 요일만 다시 뽑고,
  ‘📋 단톡방/메모장 복사’로 요일별 메뉴·분류·가격이 담긴 문구를 복사합니다. (`weekPlan`·`redrawWeekDay`·`weekPlanText`)
- **애드센스 심사 대비 콘텐츠 보강**: `guide.html`(오늘 뭐 먹지? 상황·예산별 메뉴 선택 가이드)을 신설해
  점심 결정 피로를 줄이는 4가지 기준, 해장·비 오는 날·매운맛·가벼운 한 끼·1만 원 이하 가성비 점심, 카페 음료·디저트
  페어링, 5일 순환표를 정리했습니다. `index.html` 하단에도 4가지 기준·카페 가이드 섹션을 추가하고, `about.html`·`privacy.html`
  에는 푸드픽 소개·맞춤형 광고·쿠팡 파트너스 고지·외부 서비스 안내를 보강했습니다.
- **오늘의 음료·디저트 페어링 추천**: 점심·저녁 결과 카드에 메뉴의 분류·태그를 바탕으로 어울리는 음료·디저트 1가지
  (예: “이 메뉴엔 🧋 아이스 아메리카노 추천!”)를 보여 줍니다. 같은 메뉴에는 항상 같은 추천이 나오며,
  공유 문구와 결과 카드 이미지에도 함께 담깁니다. 로직은 `picker-core.js`의 `drinkPairing`·`pairingSentence`에 있습니다.
- **단톡방 투표용 후보 3종 한 번에 뽑기**: ‘후보 3종 뽑아 단톡방 투표’ 버튼 한 번으로 현재 필터 조건의
  겹치지 않는 후보 3개를 뽑아 “오늘 점심 후보 1/2/3 뭐 먹을래?” 문구와 사이트 링크를 클립보드에 복사합니다.
  후보가 3개보다 적으면 있는 만큼만 뽑습니다. (`voteCandidates`·`voteText`)

## GitHub Pages 배포

대상: `today-food-pick` 계정의 **사용자 사이트** `today-food-pick.github.io` (URL `https://today-food-pick.github.io/`).

1. GitHub에 `today-food-pick.github.io` 저장소를 만듭니다(Public). 저장소 이름이 계정명과 같아야 루트 URL로 배포됩니다.
2. 이 폴더의 **내용물**(index.html이 저장소 루트에 오도록)을 push합니다.
   ```bash
   cd menu-picker-site
   git init
   git add .
   git commit -m "오늘 뭐 먹지: 메뉴 뽑기 사이트"
   git branch -M main
   git remote add origin https://github.com/today-food-pick/today-food-pick.github.io.git
   git push -u origin main
   ```
3. 저장소 **Settings → Pages**에서 Source를 `Deploy from a branch`, Branch를 `main / (root)`로 저장합니다.
4. 1~2분 뒤 `https://today-food-pick.github.io/`에서 확인합니다.
5. 검색엔진 등록: Google Search Console·네이버 서치어드바이저에 사이트와 `sitemap.xml`을 제출합니다.

배포 계정·저장소 이름이 바뀌면 기준 URL을 한 번에 바꿀 수 있습니다.
```bash
python3 tools/set_base_url.py https://계정.github.io/저장소
python3 tools/make_images.py   # og.png의 도메인 표기 갱신
```

`.nojekyll` 파일이 포함되어 있어 Jekyll 처리 없이 그대로 배포됩니다.
모든 페이지·자산 링크는 상대 경로라 루트(`/`)와 하위 경로 어디서든 동작합니다.

## 디자인 토큰

큐트 파스텔 테마입니다. 색을 바꿀 때는 `assets/style.css`의 `:root` 변수만 고치면
페이지·아이콘·공유 이미지까지 같은 팔레트를 유지할 수 있습니다.

기기(아이폰·맥)가 다크 모드여도 이 사이트는 **항상 밝은 파스텔 테마**로 보입니다.
`prefers-color-scheme` 분기를 두지 않고, `:root`에 `color-scheme: light`,
모든 HTML에 `<meta name="color-scheme" content="light">`를 둡니다.
따라서 스타일을 바꾸면 5개 HTML의 `assets/style.css?v=N` 쿼리 숫자를 함께 올려
Safari 캐시를 갱신하세요.

| 역할 | 값 |
| --- | --- |
| 바탕 | `--bg #FFF9F5`, `--bg-soft #FFF1F4` |
| 글자 | `--ink #3B282C`, `--ink-2 #584146`, `--muted #7E6369` |
| 주 색(딸기 코랄) | `--accent #FF6B8B`, `--accent-dark #C3385A`, `--accent-strong #C92F54` |
| 민트·라벤더·버터 | `--mint #A8E6CF`, `--lav #D8CCF8`, `--butter #FFF3C4` |

- 흰 글자는 `--accent-strong` 계열(대비 4.5:1 이상)에만 올립니다. 파스텔 위 글자는 `--ink` 계열입니다.
- 필터 칩·카테고리 탭·스텝 카드는 행/항목 순서대로 민트 → 라벤더 → 버터 → 코랄을 돌려 씁니다.
- 결과 카드와 월드컵 우승 카드의 색종이는 `::before` 장식이라 스크린리더에 읽히지 않고,
  `prefers-reduced-motion`에서 자동으로 꺼집니다.
- `og.png`·아이콘은 `tools/make_images.py`가 같은 팔레트로 다시 그립니다.

## AdSense

`index.html`·`about.html`·`privacy.html`의 주석 처리된 스크립트를 열고
`ca-pub-XXXXXXXXXXXXXXXX`를 실제 게시자 ID로 바꾼 뒤, 광고 슬롯(`<!-- AdSense Slot -->`)을
`<ins class="adsbygoogle">` 태그로 교체하면 됩니다.
광고는 결과 카드 아래와 본문 하단 두 곳에만 배치해 화면 흐름을 방해하지 않습니다.

## 주의

- 운영자 표기는 `머니랩(MoneyLab)`, 문의는 `ksakist4@gmail.com`만 사용합니다. 개인 실명을 넣지 마세요.
- 메뉴 기록은 브라우저 `localStorage`에만 저장됩니다. 서버 전송 코드를 추가하지 마세요.
- 가격은 참고용 범위이며 실제 가격과 다를 수 있습니다. 문구를 바꿀 때 이 점을 유지하세요.
