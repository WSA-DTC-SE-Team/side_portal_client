## 설명·설계 지원과 실제 구현의 구분

- 사용자가 "알려줘", "설명해줘", "코드 줘", "어떻게 하면 돼?"라고 요청하면 사용자가 직접 설계하고 구현할 수 있도록 설명과 코드 예시를 제공한다. 이를 실제 파일 수정 요청으로 해석하지 않는다.
- "구현해줘", "파일에 적용해줘", "수정해줘"처럼 실제 변경을 명시적으로 요청한 경우에만 해당 범위의 파일을 생성·수정하거나 패키지를 설치한다. 작업 목록을 공유하거나 "같이 해보자", "도와줘"라고 말한 것만으로 구현을 시작하지 않는다.
- 사용자가 설계에 참여할 수 있도록 목적, 선택지와 장단점, 권장 이유를 먼저 설명하고 단계별로 진행한다. 코드 예시는 대화에 제시하며, 사용자 요청 없이 저장소에 적용하지 않는다.
- 구현 의도가 불명확하면 설명과 설계 지원을 우선하고, 실제 변경이 필요한 시점에 의도를 확인한다.
- 이 원칙은 일반 대화에도 적용한다. 설명이나 설계 지원 요청만으로 아래의 "설계 모드"를 활성화하거나 관련 문서를 읽지 않는다.

## 설계 모드

- 사용자가 "설계 모드"를 요청한 경우에만 `DESIGN_MODE.md`를 읽고 해당 지침에 따라 진행한다.
- 설계 모드에서는 사용자 승인 전까지 코드를 작성하거나 수정하지 않는다.
- 일반 개발에서는 `DESIGN_MODE.md`, `DESIGN_LEARNING.md`를 읽거나 분석하지 않는다.

# 미니 포탈 개발 규칙

이 문서는 저장소 전체에 적용되는 개발 기준이다. 기존 코드와 설정을 우선 활용하고,
한 명의 프론트엔드 개발자가 유지보수하기 쉬운 구조를 유지한다.
사용자가 명시한 작업 범위를 우선하며, 문서에 없는 기능이나 라이브러리를 임의로 추가하지 않는다.

## 1. 개발 스택 및 환경

| 구분            | 현재 기준                                                       |
| --------------- | --------------------------------------------------------------- |
| Framework       | Next.js 16.5.3, App Router, `src/` 사용                         |
| UI              | React 19.3.1, shadcn/ui의 New York 스타일과 Radix 기반 컴포넌트 |
| Language        | TypeScript 5.9.3, strict mode                                   |
| Styling         | Tailwind CSS 4.3.5, CSS Variables, CSS 기반 테마                |
| Font / Icon     | 로컬 Pretendard 1.3.9 / Lucide React                            |
| Package manager | pnpm 10.34.10                                                   |
| Runtime         | Node.js 26.15.0 (`.nvmrc`), `engines.node`는 26.x               |
| Quality         | ESLint, Prettier, TypeScript 타입 검사                          |
| 현재 상태 관리  | React의 로컬 상태와 기본 훅                                     |

정확한 설치 버전은 `package.json`과 `pnpm-lock.yaml`을 기준으로 한다.
TanStack Query, Zustand, React Hook Form, Axios는 현재 설치되어 있지 않다.
`lib/query`, `lib/axios`, `providers` 폴더가 있다는 이유로 관련 라이브러리를 도입하지 않는다.
새로운 의존성은 실제 요구사항과 기존 구현을 확인한 후 필요한 최소 범위로 추가한다.
pnpm을 사용하며 다른 패키지 매니저의 lockfile을 생성하지 않는다.

## 2. 네이밍 컨벤션

| 구분               | 표기법           | 규칙                                | 예시                                      |
| ------------------ | ---------------- | ----------------------------------- | ----------------------------------------- |
| 컴포넌트명         | PascalCase       | 역할이 드러나는 이름                | `Button`, `EmployeeTable`, `PortalHeader` |
| 신규 컴포넌트 파일 | PascalCase       | 컴포넌트명과 파일명을 일치          | `Button.tsx`, `EmployeeTable.tsx`         |
| 일반 폴더          | kebab-case       | 소문자, 역할·도메인 중심            | `ui`, `layout`, `shared`, `leave-request` |
| 변수·일반 함수     | camelCase        | 의미와 동작이 드러나는 이름         | `employeeList`, `formatDate`              |
| 고정 상수          | UPPER_SNAKE_CASE | 모듈 수준의 고정값·설정값           | `DEFAULT_PAGE_SIZE`, `API_TIMEOUT`        |
| Props 속성         | camelCase        | Boolean은 `is`, `has`, `can`을 우선 | `isVisible`, `hasError`, `canEdit`        |
| Props 타입         | PascalCase       | 컴포넌트명 + `Props`                | `EmployeeTableProps`                      |
| 타입·인터페이스    | PascalCase       | `I`, `T` 접두사 사용 금지           | `Employee`, `LeaveRequest`                |
| 이벤트 핸들러      | camelCase        | 구현 함수는 `handle` + 동작         | `handleSubmit`, `handleClose`             |
| 콜백 Props         | camelCase        | `on` + 동작                         | `onSubmit`, `onClose`                     |
| 훅 파일·함수       | camelCase        | `use` 접두사 필수                   | `useEmployeeList.ts`, `useSidebar`        |
| 유틸리티 파일      | kebab-case       | 기능 중심 이름, 함수명은 camelCase  | `format-date.ts` → `formatDate`           |
| 상수 파일          | kebab-case       | 도메인·역할 중심 이름               | `navigation.ts`, `pagination.ts`          |
| URL 경로           | kebab-case       | 소문자                              | `/ui-preview`, `/leave-requests`          |

### 기존 파일과 프레임워크 예외

- 디자인 시스템의 UI 파일은 `components/ui/Button.tsx`처럼 PascalCase로 통일한다. Preview 컴포넌트는 `app/ui-preview/UIPreview.tsx`를 사용한다.
- 신규 컴포넌트도 PascalCase 파일명을 사용하며, import 경로의 대소문자는 실제 파일명과 정확히 일치시킨다.
- 같은 컴포넌트의 `button.tsx`와 `Button.tsx`를 동시에 만들지 않는다.
- 기존 파일명 변경은 별도의 정리 작업에서 import와 shadcn 설정·생성 결과를 함께 확인하여 진행한다.
- shadcn CLI가 생성한 파일은 새로 추가하는 작업 안에서 명명 규칙에 맞추되 기존 파일을 중복 생성하거나 덮어쓰지 않는다.
- `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`, `route.ts` 등 Next.js 예약 파일명은 유지한다.
- `(auth)`, `(portal)` 같은 라우트 그룹과 `[id]` 같은 동적 세그먼트는 Next.js 규칙을 따른다.
- DOM과 외부 라이브러리의 `disabled`, `readOnly`, `open`, `asChild` 등 기존 API 이름은 그대로 사용한다.
- 로컬 상태나 계산값은 `const`로 선언하더라도 camelCase를 사용한다.
- 기존 `cn.ts`는 유지하며 유틸리티 파일명 규칙 때문에 이름을 변경하지 않는다.

## 3. Import / Export 규칙

- 프로젝트 내부 import는 `@/` 절대 경로를 기본으로 사용한다. `@/*`는 `src/*`를 가리킨다.
- 신규 내부 import에는 `../../`나 `./` 상대 경로 대신 `@/`를 사용한다. 기존 상대 경로는 요청 없이 일괄 수정하지 않는다.
- 외부 패키지는 패키지 경로를 사용한다. CSS 내부 `@import`, 폰트 URL, 설정 파일 경로는 이 규칙의 대상이 아니다.
- 컴포넌트는 Named Export를 기본으로 하고, 실제 파일 경로에서 직접 import한다.
- 단순히 import 경로를 줄이기 위한 `index.ts` 배럴 파일을 기본으로 만들지 않는다.
- 타입만 사용하는 import에는 `import type` 또는 인라인 `type` 구문을 사용한다.
- Default Export는 Next.js 예약 컴포넌트와 도구 설정처럼 프레임워크가 요구하는 경우에 허용한다.
- Route Handler의 `GET`, `POST` 등과 Next.js의 `metadata` 등은 해당 API의 Named Export 규칙을 따른다.

```tsx
// UI 컴포넌트 파일과 import 경로는 PascalCase로 일치시킨다.
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";

// 신규 컴포넌트 파일은 PascalCase로 생성한다.
// import { EmployeeTable } from "@/features/ems/EmployeeTable";

interface EmployeeTableProps {
  isLoading?: boolean;
  onRefresh?: () => void;
}

export function EmployeeTable({ isLoading, onRefresh }: EmployeeTableProps) {
  return (
    <Button disabled={isLoading} onClick={onRefresh}>
      새로고침
    </Button>
  );
}
```

## 4. 폴더 구조와 컴포넌트 책임

| 위치                                         | 역할                                               |
| -------------------------------------------- | -------------------------------------------------- |
| `src/app/`                                   | 라우팅, 페이지 진입점, 레이아웃, 전역 스타일       |
| `src/app/(auth)/`                            | 인증 화면용 라우트 그룹                            |
| `src/app/(portal)/`                          | EMS·LMS·DWR 포털 화면용 라우트 그룹                |
| `src/components/ui/`                         | 도메인에 독립적인 기본 shadcn UI                   |
| `src/components/layout/`                     | 공통 Sidebar·Header 등 레이아웃 구성 요소          |
| `src/components/shared/`                     | 여러 도메인에서 실제로 공유하는 복합 UI            |
| `src/features/auth/`, `ems/`, `lms/`, `dwr/` | 각 도메인에 속한 기능·컴포넌트                     |
| `src/hooks/`                                 | 여러 기능에서 재사용하는 공통 훅                   |
| `src/lib/`                                   | 라이브러리 연동 설정과 공통 유틸리티               |
| `src/providers/`                             | 필요한 전역 Provider 구성                          |
| `src/constants/`                             | 공통 고정값                                        |
| `src/types/`                                 | 공통 API 타입과 여러 컴포넌트에서 공유하는 UI 타입 |

- 기존 폴더 구조를 유지하고, 필요하지 않은 하위 폴더를 미리 만들지 않는다.
- 한 기능에만 필요한 훅·상수는 해당 기능 가까이에 둔다. 타입 위치는 5-1의 기준을 따른다.
- 단일 파일을 우선하고 실제로 관련 파일이 늘어날 때 폴더로 나눈다.
- `components/ui`는 API 호출이나 도메인 업무 처리를 포함하지 않는다.
- shadcn의 구성 요소와 props를 활용하고 단순한 스타일 적용을 위한 래퍼를 만들지 않는다.
- Server Component를 기본으로 하고 상태·이벤트·브라우저 API가 필요한 경계에만 `"use client"`를 적용한다.

## 5. TypeScript 및 상태 관리

- strict mode를 유지하고 타입 오류를 무시하기 위한 `any`, `@ts-ignore`, 무분별한 타입 단언을 사용하지 않는다.
- 외부 입력의 타입을 알 수 없으면 `unknown`과 타입 좁히기를 활용한다.
- Props는 필요한 경우 `ComponentNameProps`로 정의하고 단순한 경우 기존 타입을 재사용한다.
- 객체 구조를 확장할 때는 `interface extends`나 `type` 교차 타입을 상황에 맞게 사용한다.
- Union 타입 등은 `type`으로 정의하며 중복 제거만을 위한 불필요한 상속 구조를 만들지 않는다.
- 폼 입력과 화면 토글 등 로컬 상태는 우선 React 기본 상태로 처리한다.
- 요청 범위에 없는 API Client, 인증·권한 처리, 전역 상태, Provider를 미리 구현하지 않는다.
- 기존 API·인증·권한·라우팅·비즈니스 로직은 요청 범위 안에서 필요한 부분만 수정한다.

### 5-1. 타입별 관리 위치

| 타입 종류      | 관리 위치                            | 예시                       |
| -------------- | ------------------------------------ | -------------------------- |
| 훅 전용 타입   | 해당 훅 파일 내부                    | `UseEmployeeSearchOptions` |
| 컴포넌트 Props | 해당 컴포넌트 파일 내부              | `EmployeeTableProps`       |
| 공통 API 타입  | `src/types/`                         | `ApiResponse<T>`           |
| 공통 UI 타입   | 해당 공통 컴포넌트 또는 `src/types/` | `SelectOption`             |

- 기능별 API 요청·응답, 도메인 데이터, 폼 입력·검증 타입은 해당 기능을 처리하는 훅 파일에 둔다.
- 기능 내에서 공유하는 타입은 관련 훅에서 필요한 것만 Named Export하고 사용하는 쪽에서 `import type`으로 가져온다. 컴포넌트에만 필요한 표시용 타입은 해당 컴포넌트에 둔다.
- 폼 입력값과 API 요청의 구조가 같으면 훅의 요청 타입을 재사용한다.

## 6. 스타일링 규칙

### 6-1. 기본 원칙

- 스타일은 Tailwind 유틸리티를 기본으로 작성한다.
- 전역 토큰, 폰트, 공통 기본 스타일은 `src/app/globals.css`에서 관리한다.
- 별도 CSS 파일, CSS Modules, styled-components를 새로 도입하지 않는다.
- Tailwind 4의 `@theme inline`과 CSS Variables를 활용한다. 별도 `tailwind.config.*`를 임의로 추가하지 않는다.
- 클래스 조건 처리에는 기존 `cn`을 사용하고, variant에는 필요한 경우 기존 `class-variance-authority`를 활용한다.
- 인라인 스타일은 런타임에 계산되는 값이나 Preview의 토큰 표본처럼 유틸리티로 표현하기 어려운 경우에만 허용한다.

### 6-2. 색상과 디자인 토큰

- 브랜드 컬러는 현재 `primary` 토큰을 사용한다. 참고 문서의 `brand` 토큰을 새로 만들지 않는다.
- `bg-primary`, `hover:bg-primary-hover`, `active:bg-primary-active`, `text-primary`를 사용한다.
- 표면은 `bg-surface`, 페이지는 `bg-background`, 본문은 `text-foreground`, 보조 설명은 `text-muted-foreground`를 사용한다.
- 테두리는 `border-border` 또는 기본 `border`, 입력은 `border-input`, 포커스는 `ring-ring`을 사용한다.
- 상태는 `success`, `warning`, `destructive`, `info`와 대응하는 soft·foreground 토큰을 사용한다.
- 컴포넌트에 HEX·RGB 값이나 `bg-indigo-500`, `text-gray-900` 등의 직접 색상을 하드코딩하지 않는다.
- 정확한 색상과 규격은 `src/app/globals.css`와 [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)를 확인한다.

### 6-3. 폰트와 크기

- 기본 폰트는 로컬 Pretendard이며 외부 폰트 CDN을 추가하지 않는다.
- `html` 폰트 크기를 재정의하지 않는다. 기본 브라우저 설정에서 1rem은 16px, 본문은 14px이다.
- 현재 `text-sm`은 14px이다. 참고 문서의 데스크톱 14px·모바일 12px rem 환산을 적용하지 않는다.
- 페이지 제목은 `text-page-title`, 섹션 제목은 `text-section-title`, 본문은 `text-body`를 우선한다.
- 라벨·설명·검증 메시지는 `text-field-label`, `text-description`, `text-validation`을 사용한다.
- Input·Textarea의 모바일 16px, 데스크톱 14px 기본 스타일을 유지한다.
- 크기·여백은 `p-page`, `p-card`, `gap-section`, `gap-field`, `h-control` 등 현재 토큰을 우선한다.

### 6-4. 기본 UI 사용 예시

```tsx
<section className="space-y-4">
  <h1 className="text-page-title">페이지 제목</h1>
  <p className="text-muted-foreground">페이지에 대한 보조 설명</p>

  <div className="flex gap-2">
    <Button>저장</Button>
    <Button variant="outline">취소</Button>
  </div>

  <div className="space-y-2">
    <Label htmlFor="display-name">표시 이름</Label>
    <Input id="display-name" placeholder="이름을 입력해 주세요" />
  </div>
</section>
```

기존 Button, Input, Card 등을 먼저 사용하고 화면마다 기본 HTML 요소로 동일한 스타일을 다시 구현하지 않는다.
기본 모서리는 8px, 컨트롤 높이는 36px이며 표의 데이터 행은 최소 48px을 기준으로 한다.
불필요한 그림자·카드 중첩·그라데이션·확대 애니메이션을 지양한다.

## 7. 반응형 및 접근성

- Tailwind 기본 breakpoint를 사용한다: `sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px, `2xl` 1536px.
- 공통 레이아웃의 데스크톱 전환 기준은 `lg`를 사용하되 폼·카드의 배치는 화면에 맞게 기본 breakpoint를 활용한다.
- 페이지 여백은 현재 토큰 기준으로 1024px 이상 24px, 미만 16px을 유지한다.
- 화면별 표시에는 `hidden lg:block`, `lg:hidden` 등 기본 유틸리티를 사용한다.
- 모바일 주소창을 고려한 높이에는 `min-h-dvh` 또는 `h-dvh`를 사용한다. `h-screen-dynamic` 같은 별도 유틸리티를 만들지 않는다.
- 테이블은 자체 영역에서 가로 스크롤하고 페이지 전체가 옆으로 넘치지 않도록 한다.
- 키보드 Focus, Label 연결, `aria-invalid`·오류 설명, Dialog 포커스 이동·복귀를 유지한다.
- 상태를 색상만으로 표시하지 않는다. 아이콘 전용 버튼에는 접근 가능한 이름을 제공한다.
- 로딩·빈 데이터·오류 UI는 Preview와 디자인 규칙의 정보 계층을 따르며 실제 복구 가능한 행동만 제공한다.
- reduced-motion 설정을 존중한다.

## 8. Preview와 디자인 문서

- `/ui-preview`는 개발 환경에서만 표시하고 프로덕션에서는 404를 유지한다.
- Preview에는 실제 업무 데이터, API, 인증 정보를 사용하지 않는다.
- 공통 UI를 변경하면 관련 Preview 표본과 `DESIGN_SYSTEM.md`의 기준도 필요한 범위에서 함께 갱신한다.
- PC Header에는 로고·포털 이름과 대시보드·업무일지·연차관리·인사관리 상위 메뉴를 표시한다. 왼쪽 Sidebar에는 선택한 영역의 세부 메뉴만 표시하고 대시보드에서는 숨긴다.
- 모바일에서는 상위·세부 메뉴를 하나의 왼쪽 Sheet로 합친다. 대분류는 펼침·접힘을 제어하고 소분류 선택 시 이동하며 닫힌다. 현재 영역은 펼친 상태로 시작한다.
- 상위·세부 메뉴의 선택 상태는 URL에서 계산한다. 상위 메뉴 선택 시 해당 영역의 첫 세부 페이지로 이동한다.
- 메뉴 설정은 `src/constants/navigation.ts`, 공통 레이아웃은 `src/components/layout/`에서 관리한다.

- 메뉴명은 제공된 신규입사자 온보딩 와이어프레임을 기준으로 아래 표와 같이 확정한다. 띄어쓰기를 포함해 PC·모바일 메뉴와 페이지 제목에 동일하게 적용한다.

| 상위 메뉴      | 세부 메뉴 (표시 순서)                              |
| -------------- | -------------------------------------------------- |
| 대시보드       | 없음                                               |
| 업무일지 (DWR) | 업무일지 → 업무일지 결재 → 카테고리 관리           |
| 연차관리 (LMS) | 내 연차 → 연차 신청 → 연차 승인함 → 연차 발생 관리 |
| 인사관리 (EMS) | 부서 관리 → 직급 관리 → 사원 관리 → 권한 관리      |

- 상위 메뉴는 대시보드 → 업무일지 → 연차관리 → 인사관리 순서로 표시하며, 화면에는 괄호 안 도메인 약어를 붙이지 않는다.
- `사원관리`는 상위 메뉴명으로 사용하지 않는다. `사원 관리`는 인사관리의 세부 메뉴다.
- 업무일지의 `결재`와 연차의 `승인`을 구분한다. `내 업무일지`, `팀 업무일지`, `연차 현황`, `신청 내역`, `승인 관리`, `사원 목록`, `조직 정보`를 세부 메뉴명으로 사용하지 않는다.
- 메뉴 확정은 업무 기능 구현을 의미하지 않는다. 미구현 페이지는 준비 화면을 유지하며 인증·권한·API는 별도 요청 범위에서 구현한다.

- 현재 `/`는 `/dashboard`로 이동하며 대시보드는 샘플 데이터다. 인증·API·관리자 커스터마이징은 별도 요청 없이 구현하지 않는다.

## 9. 검증 및 작업 범위

| 명령                | 용도                                      |
| ------------------- | ----------------------------------------- |
| `pnpm dev`          | 개발 서버                                 |
| `pnpm build`        | 프로덕션 빌드                             |
| `pnpm start`        | 빌드 결과 실행                            |
| `pnpm lint`         | ESLint 검사                               |
| `pnpm typecheck`    | Next.js 타입 생성 및 TypeScript 검사      |
| `pnpm format:check` | Prettier 검사                             |
| `pnpm format`       | 포맷 적용, 요청과 무관한 파일 변경에 주의 |

- 코드 변경에는 해당 변경에 맞는 린트·타입 검사와 필요한 빌드·동작 검증을 수행한다.
- 디자인 변경에는 Preview, 키보드 동작, 반응형을 확인한다. 공개 제한 변경 시 운영 환경의 404도 확인한다.
- 문서만 변경한 경우에는 해당 문서의 포맷과 내용 일치 여부를 검사한다. 불필요하게 빌드나 서버를 실행하지 않는다.
- 기존 사용자 변경과 Git 설정을 보존하고 요청하지 않은 commit·push를 하지 않는다.
- 네이밍 문서 정리만 요청받았을 때 기존 파일명, import, 라이브러리 버전, 스타일을 함께 변경하지 않는다.
- 완료 시 변경 파일·이유·검증 결과와 남은 제한 사항을 간결하게 전달한다.

## 10. 주석 작성 규칙

- 직접 작성하거나 수정하는 설명 주석은 한국어로 작성한다. 변수명·API명·기술 용어는 원래 표기를 유지한다.
- shadcn 등 외부에서 가져온 소스의 설명 주석도 작업 범위 안에서 한국어로 정리한다. 저작권·라이선스·출처 고지와 도구 지시문은 원문을 보존한다.
- 주석은 코드만으로 파악하기 어려운 이유·제약·예외를 설명한다. 모든 줄이나 함수에 형식적으로 붙이지 않는다.
- 반응형 기준, 상태 분리, 경로 활성화, 포커스 복귀처럼 중요한 동작의 판단 근거를 짧게 설명한다.
- 구현을 변경하면 관련 주석도 함께 갱신한다. 구현되지 않은 기능을 완료된 것처럼 설명하지 않는다.
- 샘플 데이터·임시 화면·미연결 기능은 실제 운영 기능과 구분되도록 표시한다.
- TODO에는 남은 작업과 필요한 조건을 구체적으로 적는다. 요청 없이 작업자·기한을 만들어 넣지 않는다.
- 변경 내역은 완료 응답과 필요한 문서에 정리하고, 코드 주석에 날짜별 작업 일지를 누적하지 않는다.
