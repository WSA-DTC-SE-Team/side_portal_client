# 미니 포탈 디자인 시스템

shadcn/ui의 컴포넌트 구조에 Core HR의 차분한 색감과 여백을 적용합니다.
Notion의 밝은 회색을 사이드바 배경에 적용합니다.
현재 범위는 디자인 토큰, 기본 UI, 개발용 Preview와 반응형 포털 레이아웃입니다.
대시보드는 샘플 데이터로 구성하며 업무일지·연차관리·인사관리는 준비 화면입니다. 인증·API는 아직 연결하지 않습니다.

## 기준 파일

| 파일                       | 역할                                                     |
| -------------------------- | -------------------------------------------------------- |
| `src/app/globals.css`      | 의미 기반 토큰, Tailwind 4 테마, Pretendard, 기본 스타일 |
| `components.json`          | shadcn 설정, 기존 경로 alias, Lucide 아이콘              |
| `src/components/ui/`       | 공식 shadcn 컴포넌트와 프로젝트 기본 스타일              |
| `src/lib/utils/cn.ts`      | shadcn 공식 `cn` 패키지 재사용                           |
| `src/app/ui-preview/`      | 개발 전용 디자인 표본과 상호작용 검증                    |
| `public/fonts/pretendard/` | Pretendard 1.3.9 가변 폰트와 OFL 라이선스                |

## 색상

색상값은 `globals.css`의 `:root`에서만 관리합니다.
Tailwind 4의 `@theme inline`이 CSS 변수를 의미 기반 유틸리티에 연결합니다.
별도 Tailwind 설정 파일이나 다크 테마는 추가하지 않습니다.

| 토큰                                       | 값                    | 용도                  |
| ------------------------------------------ | --------------------- | --------------------- |
| `primary`                                  | `#5F60E9`             | 주요 액션, 포커스     |
| `primary-hover`                            | `#4F46E5`             | 주요 액션 Hover       |
| `primary-active`                           | `#4338CA`             | 주요 액션 Active      |
| `primary-soft` / `primary-soft-foreground` | `#EEF2FF` / `#4F46E5` | 선택 영역, 기본 Badge |
| `background`                               | `#F8F9FC`             | 페이지 배경           |
| `surface`, `card`, `popover`               | `#FFFFFF`             | 콘텐츠 표면           |
| `sidebar`                                  | `#F7F7F5`             | 사이드바 배경         |
| `foreground`                               | `#1F2937`             | 기본 텍스트           |
| `muted-foreground`                         | `#6B7280`             | 보조 텍스트           |
| `secondary` / `secondary-foreground`       | `#F1F2F6` / `#475467` | 보조 액션             |
| `border`                                   | `#E5E7EB`             | 카드, 테이블 구분선   |
| `input`                                    | `#D1D5DE`             | 입력 테두리           |
| `success`                                  | `#16A34A`             | 완료, 정상            |
| `warning`                                  | `#D97706`             | 주의, 대기            |
| `destructive`                              | `#DC2626`             | 오류, 삭제            |
| `info`                                     | `#2563EB`             | 안내                  |
| `disabled` / `disabled-foreground`         | `#EEF0F4` / `#858C99` | 비활성 컨트롤         |

초기 Primary `#6366F1`은 흰색과의 대비가 약 4.47:1이므로,
작은 버튼 글자 가독성을 위해 가까운 인디고 `#5F60E9`로 조정했습니다.
상태 Badge는 `*-soft` 배경과 어두운 `*-foreground`를 짝으로 사용합니다.
Destructive Badge는 `destructive-soft`와 `destructive-soft-foreground`를 사용합니다.
상태 본색을 작은 본문 텍스트에 무조건 사용하지 않습니다.

```tsx
<div className="border bg-surface text-foreground">
  <p className="text-muted-foreground">보조 설명</p>
  <Button>저장</Button>
  <Badge variant="success">완료</Badge>
</div>
```

컴포넌트에서 HEX, RGB 또는 `bg-indigo-500` 등 직접적인 팔레트 지정은 피합니다.
의미가 같으면 기존 토큰을 사용하고, 새로운 의미가 필요할 때 전역 토큰을 추가합니다.

## 타이포그래피

Pretendard 1.3.9 가변 폰트를 로컬 제공하며 `font-display: swap`을 사용합니다.
CDN이나 외부 폰트 API에 의존하지 않습니다. 라이선스 파일을 폰트와 함께 유지합니다.
기본 문서 크기는 16px, 본문은 14px이며 rem으로 사용자 글자 크기 설정을 따릅니다.

| 용도          | 클래스               | 크기 / 줄 높이 / 굵기 |
| ------------- | -------------------- | --------------------- |
| 페이지 제목   | `text-page-title`    | 24 / 32 / 600         |
| 섹션 제목     | `text-section-title` | 18 / 28 / 600         |
| 본문          | `text-body`          | 14 / 24 / 400         |
| 테이블 헤더   | `text-table-head`    | 12 / 18 / 500         |
| 테이블 데이터 | `text-table-cell`    | 14 / 20 / 400         |
| 입력 라벨     | `text-field-label`   | 14 / 20 / 500         |
| 보조 설명     | `text-description`   | 12 / 20 / 400         |
| 검증 메시지   | `text-validation`    | 12 / 20 / 400         |

Input과 Textarea는 모바일에서 16px을 사용해 입력 시 자동 확대를 줄이고,
데스크톱에서는 14px을 사용합니다. 비교가 필요한 숫자에는 `tabular-nums`를 적용합니다.

## 컴포넌트

| 컴포넌트 | 기본 규격과 사용 원칙                                                                          |
| -------- | ---------------------------------------------------------------------------------------------- |
| Button   | 기본 36px, small 32px, large 40px. 주요 액션은 default, 보조 액션은 outline 또는 secondary     |
| Input    | 기본 36px, 좌우 12px. 라벨을 연결하고 placeholder로 라벨을 대체하지 않음                       |
| Select   | 기본 36px, small 32px. Radix 키보드 탐색과 접근성 유지                                         |
| Textarea | 최소 96px, 세로 여백 8px, 좌우 12px                                                            |
| Checkbox | 16px, 라벨과 간격 8px. 전체 선택은 indeterminate 지원                                          |
| Table    | 헤더 40px, 데이터 행 최소 48px, 셀 좌우 16px. 여러 줄 내용은 행 높이가 늘어날 수 있음          |
| Card     | 여백 20–24px, 테두리 1px, 기본 그림자 없음                                                     |
| Badge    | 12px, 작은 둥근 사각형. default / secondary / outline / success / warning / destructive / info |
| Dialog   | 최대 너비 480px, 내부 여백 24px. 작은 화면에서 좌우 최소 16px 확보, 긴 내용은 내부 스크롤      |

공식 shadcn 컴포넌트의 합성 구조와 props를 유지합니다.
파일명은 `Button.tsx`, `Input.tsx`, `Select.tsx`처럼 PascalCase로 통일하고
`@/components/ui/Button`처럼 실제 파일명의 대소문자와 일치하는 경로로 import합니다.
Preview 컴포넌트는 `src/app/ui-preview/UIPreview.tsx`에서 관리합니다.
단순히 기본 색상이나 높이를 적용하기 위한 별도 래퍼는 만들지 않습니다.
기본 스타일은 `components/ui`에서 수정하고, 개별 화면의 배치는 `className`으로 조절합니다.
새 컴포넌트를 CLI로 추가할 때는 기존 파일과 전역 토큰을 덮어쓰지 않도록 변경 내용을 확인합니다.

## 크기와 간격

| 항목               | 기준                        | CSS 변수 / 유틸리티                          |
| ------------------ | --------------------------- | -------------------------------------------- |
| 기본 모서리        | 8px                         | `--radius`, `rounded-md` / `rounded-lg`      |
| 작은 모서리        | 6px                         | `rounded-sm`                                 |
| 간격 단위          | 4px                         | `--space-unit`, Tailwind 기본 간격           |
| 페이지 여백        | PC 24px, 모바일·태블릿 16px | `--page-padding`, `p-page`                   |
| 섹션 간격          | PC 32px, 작은 화면 24px     | `--section-gap`, `gap-section`               |
| 카드 여백          | PC 24px, 작은 화면 20px     | `--card-padding`, `p-card`                   |
| 폼 필드 간격       | 16px                        | `--field-gap`, `gap-field` / `space-y-field` |
| 라벨과 입력 간격   | 8px                         | `space-y-2`                                  |
| 입력과 검증 메시지 | 4–8px                       | `mt-1` / `space-y-2`                         |
| 사이드바           | 240px / 축소 64px           | `--sidebar-width` / `--sidebar-width-icon`   |
| 헤더               | 56px                        | `--header-height`                            |

공통 레이아웃 전환 기준은 Tailwind CSS의 `lg`인 1024px입니다.
페이지 여백은 1024px 이상에서 24px, 1024px 미만에서 16px을 적용합니다.
헤더는 전체 너비로 로고와 포털 이름을 표시하며 높이는 56px입니다. PC에서는 대시보드·업무일지·연차관리·인사관리 상위 메뉴를 함께 표시합니다.
포털에 들어오면 로그인 상태를 확인한 뒤 헤더와 업무 화면을 표시합니다. PC와 모바일 헤더 오른쪽에는 로그인한 사용자의 이름을 표시합니다.
세션 재발급이 거절되면 로그인 화면으로 이동하며, 로그인 후에는 처음 요청한 포털 주소로 돌아갑니다. 서버 장애나 연결 오류가 발생하면 다시 시도할 수 있습니다.
PC 왼쪽 사이드바는 헤더 아래에 고정되고 현재 영역의 세부 메뉴만 표시합니다. 대시보드에서는 사이드바와 PC 접기 버튼을 숨깁니다.
1024px 이상에서는 240px / 축소 64px, 미만에서는 최대 280px의 왼쪽 Sheet를 사용합니다.
모바일에서는 전체 대분류와 소분류를 하나의 왼쪽 Sheet에 표시합니다. 현재 대분류는 펼쳐 두고 다른 대분류를 누르면 해당 소분류를 펼칩니다.
대분류 버튼은 펼침만 제어하며 소분류 링크를 선택하면 이동하고 메뉴가 닫힙니다. 대시보드는 바로 이동하는 링크입니다.
모바일 메뉴는 Escape·배경 클릭·닫기 버튼으로도 닫히고 메뉴 버튼으로 포커스가 돌아갑니다.
상단 활성 메뉴는 primary 글자색과 하단 선으로 표시하고, 사이드바 활성 메뉴는 primary-soft 배경과 primary-soft-foreground 글자색으로 표시합니다.
선택 상태는 URL에서 계산해 새로고침·직접 접속·뒤로 가기에서도 유지합니다.
메뉴와 경로는 `src/constants/navigation.ts`, 페이지 제목·설명·액션은 `PageHeader`에서 관리합니다.
페이지 제목은 상단 왼쪽, 주요 액션은 오른쪽을 기준으로 하며 모바일에서는 세로로 배치합니다.
카드 중첩과 불필요한 최대 너비 제한을 피합니다. 테이블은 자체 영역 안에서 가로 스크롤합니다.
메뉴와 Dialog에만 전용 그림자 토큰을 사용하고, 영역 구분은 여백과 테두리를 우선합니다.

## 상호작용과 상태

공통 분할 화면은 `src/components/shared/SplitLayout.tsx`에 `left`, `right` 콘텐츠를 전달합니다.
1024px 이상에서는 좌우 배치하며 `initialLeftRatio`는 기본 40%, `minPanelWidth`는 기본 240px입니다.
가운데 구분선을 드래그하거나 방향키(2%·Shift 10%)로 너비를 조절합니다. Home·End는 바를 왼쪽·오른쪽 끝으로 이동합니다.
최소 너비를 양쪽에 확보할 수 없는 경우에는 50:50으로 배치합니다.
→는 왼쪽, ←는 오른쪽을 컴포넌트 안의 전체 너비로 펼칩니다. 분할 바와 양쪽 화살표는 양 끝에서도 유지됩니다.
끝에 있는 바를 다시 드래그하면 분할 위치를 직접 지정할 수 있고, 안쪽 화살표를 누르면 직전 분할 비율로 돌아갑니다.
바깥 방향 화살표는 끝에서 비활성화하며 별도 복원 버튼은 사용하지 않습니다.
숨겨진 콘텐츠는 마운트를 유지해 입력 상태를 보존합니다. 상위 헤더나 브라우저 전체화면은 변경하지 않습니다.
모바일은 위아래 배치하며 `mobileStickyPanel`(기본 `left`), `mobileStickyPosition`(기본 `top`)으로 고정 영역을 선택합니다.
상단 고정 영역은 먼저, 하단 고정 영역은 마지막에 배치합니다.
고정 영역의 최대 높이는 화면의 40%이며 넘치는 내용은 내부에서 스크롤합니다.
상단 기본 오프셋은 공통 헤더 높이, 하단은 기기 안전 영역이며 `mobileStickyOffset`(px)으로 재정의할 수 있습니다.
sticky를 사용할 때는 상위 요소의 `overflow: hidden/auto`가 스크롤 기준을 바꿀 수 있으므로 페이지 스크롤 구조를 유지합니다.
`leftLabel`, `rightLabel`로 영역과 조작 버튼의 접근 가능한 이름을 지정합니다.
화면에서 패널을 직접 열어야 할 때는 `expandedPanel`과 `onExpandedPanelChange`를 함께 사용합니다. `null`로 설정하면 직전 분할 비율로 돌아갑니다.

- 키보드 포커스를 제거하지 않습니다. 기본 컨트롤은 2px focus-visible Ring을 사용합니다.
- Disabled는 실제 `disabled` 속성을 사용하고 Read-only와 구분합니다.
- 오류 입력은 `aria-invalid`, `aria-describedby`, 가까운 오류 메시지를 함께 제공합니다.
- 동적 검증 오류는 `role="alert"`, 완료 안내는 `role="status"`로 전달합니다.
- Dialog 제목·설명을 유지하고 Escape 닫기와 포커스 복귀를 보존합니다.
- 상태를 색상만으로 표현하지 않고 텍스트 또는 아이콘을 함께 사용합니다.
- 일반 아이콘은 Lucide 16px을 기본으로 하며 장식 아이콘은 `aria-hidden`을 설정합니다.
- 아이콘 전용 버튼에는 접근 가능한 이름을 제공합니다.
- 확대·슬라이드·그라데이션은 기본으로 사용하지 않습니다. 색상 변화는 최대 150ms로 제한합니다.
- 로딩 표시에만 Skeleton과 Spinner를 사용하며 reduced-motion 환경에서는 움직임을 줄입니다.
- 빈 데이터는 제목과 다음 행동을, 오류는 원인 안내와 가능한 복구 행동을 제공합니다.

## Preview와 검증

공통 조회조건 폼은 `src/components/shared/SearchFilter.tsx`를 사용합니다.
화면별 Label·Input·Select를 `children`으로 전달하고, 각 필드의 래퍼는 `min-w-0 space-y-2`를 사용합니다.
조건은 모바일 1열, sm 2열, lg 3열, xl 4열로 배치합니다. SelectTrigger는 `w-full`을 사용합니다.
조회조건 제목을 표시하고, 조회·초기화 버튼은 제목과 같은 줄의 오른쪽 끝에 묶어서 배치합니다. 별도의 하단 버튼 영역은 두지 않습니다.
`onSubmit`은 Enter 또는 조회 버튼으로 실행하며 기본 페이지 이동은 막습니다.
`onReset`을 전달하면 초기화 버튼을 표시합니다. 조건 상태와 적용된 조회조건은 사용하는 화면에서 관리합니다.
입력 중에는 결과를 유지하고 조회 시 조건을 적용합니다. 초기화는 기본 조건과 목록을 함께 복원합니다.
`title`로 폼 제목과 접근 가능한 이름을 지정하며 `isLoading` 동안 조건과 버튼을 비활성화하고 중복 조회를 막습니다.
내 연차의 연도·상태처럼 바로 반영되는 조건은 목록 헤더에 배치합니다. 별도 조회조건 폼은 `/ui-preview`의 테이블 표본에서 확인할 수 있습니다.

공통 데이터 표는 `src/components/shared/DataTable.tsx`를 사용합니다.
`data`, `columns`, `getRowId`, `caption`으로 표를 구성하며 `showRowNumber`로 맨 앞의 No를 표시합니다.
No는 현재 표시 순서의 1부터 시작하고, 선택은 행의 고유 ID로 관리합니다.
`hasRowSelection`을 켜면 `selectedRowIds`, `onSelectionChange`로 부모 화면에서 선택 상태를 제어합니다.
No와 체크박스를 함께 표시하면 No → 체크박스 → 데이터 컬럼 순서입니다.
전체 선택은 현재 표시된 행에만 적용하고 필터 밖의 선택은 보존합니다.
일부 행만 선택된 경우 헤더 체크박스는 중간 상태와 가로선 아이콘을 표시합니다.
`onRowClick`은 클릭 또는 행에 포커스한 상태의 Enter·Space로 실행되며,
셀 내부의 버튼·링크·입력 컨트롤과 분리합니다. 모달과 포커스 복귀는 사용하는 화면에서 처리합니다.
`/ui-preview`의 테이블 표본에서 No·체크박스 표시를 각각 전환할 수 있습니다.

`pnpm dev` 실행 후 `/ui-preview`에서 확인합니다.
컬러, 타이포그래피, 버튼, 입력, 테이블, Badge, Dialog, 상태 UI를 제공합니다.
검색, 분류 필터, 행 선택, 폼 검증은 로컬 상태만 사용하고 저장·API 호출은 없습니다.
로딩과 오류 패널은 스타일 표본이며 실제 데이터 상태가 아닙니다.

서버 페이지가 `NODE_ENV === "development"`일 때만 Preview를 렌더링합니다.
프로덕션에서는 404를 반환하고 루트 화면의 Preview 링크도 표시하지 않습니다.
이 제한은 Preview 공개 방지를 위한 것이며 인증이나 권한 체계를 대체하지 않습니다.

```sh
pnpm lint
pnpm typecheck
pnpm format:check
pnpm build
```

디자인 변경 시 Preview에서 기본·Hover·Focus·Disabled·Error를 확인합니다.
모바일 너비, 키보드 조작, Dialog 포커스, 프로덕션 Preview 404도 확인합니다.

## 레퍼런스

- [shadcn/ui](https://ui.shadcn.com/) — 컴포넌트 구조와 접근성
- [Core HR](https://dribbble.com/shots/26164568-Core-HR-A-Clean-Scalable-HRMS-SaaS-Dashboard) — 차분한 색감과 여백
- [Notion 사이드바 안내](https://www.notion.com/help/navigate-with-the-sidebar) — 다음 레이아웃 작업의 내비게이션 방향
- [Pretendard](https://github.com/orioncactus/pretendard/tree/v1.3.9) — 로컬 폰트와 라이선스
