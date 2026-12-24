# side_portal_client

사내 인사관리(EMS), 연차관리(LMS), 업무일지(DWR) 프론트엔드 프로젝트입니다.

## 개발 환경

- Node.js: `26.15.0` (`.nvmrc`)
- pnpm: `10.34.10` (`package.json`의 `packageManager`)
- Next.js App Router, React, TypeScript strict mode, Tailwind CSS
- 소스: `src/app`, 절대경로 import: `@/*` → `src/*`

Node.js 버전 관리에 nvm을 사용한다면 `nvm use`로 버전을 맞춥니다.
pnpm이 없다면 `npm install -g pnpm@10.34.10`으로 설치합니다.

## 폴더 구조

```text
src/
├── app/
│   ├── (auth)/
│   │   └── login/
│   ├── (portal)/
│   │   ├── layout.tsx
│   │   ├── ems/
│   │   ├── lms/
│   │   └── dwr/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── ui/
│   ├── layout/
│   └── shared/
├── features/
│   ├── auth/
│   ├── ems/
│   ├── lms/
│   └── dwr/
├── hooks/
├── lib/
│   ├── axios/
│   ├── query/
│   └── utils/
├── providers/
├── constants/
└── types/
```

`app`은 라우팅과 레이아웃, `features`는 도메인별 기능을 배치합니다.
`components`는 공통 UI·레이아웃·여러 기능에서 공유하는 컴포넌트에 사용합니다.
공통 훅, 라이브러리 설정·유틸리티, 프로바이더, 상수, 타입은 각각 대응하는 폴더에 배치합니다.

`(auth)`와 `(portal)`은 URL에 포함되지 않는 라우트 그룹입니다.
포털 레이아웃은 전체 너비의 Header와 왼쪽 Sidebar, 공통 페이지 영역을 제공합니다.
`/dashboard`는 샘플 현황 화면입니다. `/dwr`, `/lms`, `/ems`는 각 영역의 첫 세부 메뉴로 이동합니다.
세부 메뉴 페이지는 탐색 구조를 확인하는 준비 화면이며 실제 업무 기능은 이후 연결합니다.
`lib/axios`와 `lib/query`는 폴더만 준비한 상태로 관련 패키지는 설치하지 않았습니다.
빈 폴더의 `.gitkeep`은 실제 파일을 추가할 때 제거합니다.
`/`는 `/dashboard`로 이동합니다. 인증·API는 아직 연결하지 않았으며, `/login`은 준비 화면입니다.

## 실행

```sh
pnpm install --frozen-lockfile
pnpm dev
```

개발 서버: <http://localhost:3000>

현재 실행에 필요한 환경변수는 없습니다. 환경변수가 필요해지면
`.env.example`에 항목을 안내하고 로컬 값은 `.env.local`에 저장합니다.

## 명령어

| 명령                | 용도                                 |
| ------------------- | ------------------------------------ |
| `pnpm dev`          | 개발 서버 실행                       |
| `pnpm build`        | 프로덕션 빌드                        |
| `pnpm start`        | 빌드한 프로덕션 서버 실행            |
| `pnpm lint`         | ESLint 검사                          |
| `pnpm typecheck`    | Next.js 타입 생성 및 TypeScript 검사 |
| `pnpm format`       | Prettier 포맷 적용                   |
| `pnpm format:check` | Prettier 포맷 검사                   |

`next-env.d.ts`와 `.next/`의 타입은 Next.js가 자동 생성합니다.
패키지 버전과 `pnpm-lock.yaml`을 함께 관리합니다.

## 디자인 시스템

디자인 토큰은 `src/app/globals.css`, 기본 shadcn 컴포넌트는 `src/components/ui/`에서 관리합니다.
Pretendard는 `public/fonts/pretendard/`에서 로컬 제공하고 아이콘은 Lucide React를 사용합니다.

개발 서버의 `/ui-preview`에서 컬러, 타이포그래피, 기본 UI, 입력 검증과 상태 UI를 확인할 수 있습니다.
Preview는 개발 환경에서만 제공하며 프로덕션에서는 404를 반환합니다.
PC Header에는 로고·포털 이름과 대시보드·업무일지·연차관리·인사관리 상위 메뉴를 표시합니다.
상위 메뉴를 선택하면 해당 영역의 첫 페이지로 이동하고 왼쪽 Sidebar에는 세부 메뉴만 표시합니다.
PC 대시보드에서는 Sidebar와 접기 버튼을 숨겨 본문을 넓게 사용합니다.
1024px 이상에서는 240px 사이드바를 64px로 접을 수 있고, 미만에서는 햄버거 버튼으로 Sheet를 엽니다.
모바일에서는 상위·세부 메뉴를 하나의 왼쪽 Sheet로 합칩니다. 대분류를 누르면 펼치고, 소분류를 선택하면 이동하며 닫힙니다.
현재 영역은 펼쳐진 상태로 시작하며 대시보드에서도 햄버거 버튼으로 전체 메뉴를 열 수 있습니다.
페이지 여백은 PC 24px / 모바일·태블릿 16px입니다.
메뉴 설정은 `src/constants/navigation.ts`, 공통 레이아웃은 `src/components/layout/`에서 관리합니다.

상세 기준은 [디자인 규칙 문서](./DESIGN_SYSTEM.md)를 참고합니다.

Next.js의 에이전트 문서 자동 생성과 실험적 업그레이드 안내는
`next.config.ts`에서 비활성화했습니다.

ESLint는 지원 중인 `10.17.0`을 사용합니다. Next.js 기본 설정에 포함된
일부 플러그인은 아직 ESLint 10을 peer dependency 범위에 선언하지 않아
설치 경고가 발생하지만, 현재 프로젝트의 린트 검사는 통과합니다.

### 세부 메뉴 경로

| 상위 메뉴 | 세부 메뉴      | 경로                |
| --------- | -------------- | ------------------- |
| 업무일지  | 업무일지       | `/dwr/reports`      |
| 업무일지  | 업무일지 결재  | `/dwr/approvals`    |
| 업무일지  | 카테고리 관리  | `/dwr/categories`   |
| 연차관리  | 내 연차        | `/lms/overview`     |
| 연차관리  | 연차 신청      | `/lms/requests`     |
| 연차관리  | 연차 승인함    | `/lms/approvals`    |
| 연차관리  | 연차 발생 관리 | `/lms/grants`       |
| 인사관리  | 부서 관리      | `/ems/organization` |
| 인사관리  | 직급 관리      | `/ems/grades`       |
| 인사관리  | 사원 관리      | `/ems/employees`    |
| 인사관리  | 권한 관리      | `/ems/roles`        |

현재 메뉴는 레이아웃 확인용이며 승인·인사관리 등의 접근 권한은 아직 연결하지 않았습니다.
