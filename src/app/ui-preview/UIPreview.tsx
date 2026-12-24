"use client";

import { useState, type ReactNode, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CircleAlert,
  Inbox,
  Layers2,
  LoaderCircle,
  Plus,
  Search,
} from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import { Textarea } from "@/components/ui/Textarea";

const colors = [
  { name: "Primary", token: "primary", description: "주요 액션" },
  {
    name: "Primary soft",
    token: "primary-soft",
    description: "선택 · 강조 배경",
  },
  { name: "Background", token: "background", description: "페이지 배경" },
  { name: "Surface", token: "surface", description: "콘텐츠 표면" },
  { name: "Sidebar", token: "sidebar", description: "내비게이션 배경" },
  { name: "Border", token: "border", description: "영역 구분" },
  { name: "Foreground", token: "foreground", description: "기본 텍스트" },
  { name: "Muted", token: "muted-foreground", description: "보조 텍스트" },
  { name: "Success", token: "success", description: "완료 · 정상" },
  { name: "Warning", token: "warning", description: "주의 · 대기" },
  { name: "Destructive", token: "destructive", description: "오류 · 삭제" },
  { name: "Info", token: "info", description: "정보 · 안내" },
];

const typography = [
  {
    name: "페이지 제목",
    spec: "24 / 32 · 600",
    className: "text-page-title",
    sample: "일하는 방식의 새로운 기준",
  },
  {
    name: "섹션 제목",
    spec: "18 / 28 · 600",
    className: "text-section-title",
    sample: "명확하게 정리된 워크스페이스",
  },
  {
    name: "본문",
    spec: "14 / 24 · 400",
    className: "text-body",
    sample: "팀의 일상을 연결하는 Mini Portal",
  },
  {
    name: "테이블 헤더",
    spec: "12 / 18 · 500",
    className: "text-table-head",
    sample: "컴포넌트 · 분류 · 상태",
  },
  {
    name: "테이블 데이터",
    spec: "14 / 20 · 400",
    className: "text-table-cell tabular-nums",
    sample: "Design System · 1,234.56",
  },
  {
    name: "입력 라벨",
    spec: "14 / 20 · 500",
    className: "text-field-label",
    sample: "표시 이름",
  },
  {
    name: "보조 설명",
    spec: "12 / 20 · 400",
    className: "text-description text-muted-foreground",
    sample: "필요한 정보를 간결하게 안내합니다.",
  },
  {
    name: "검증 메시지",
    spec: "12 / 20 · 400",
    className: "text-validation text-destructive",
    sample: "필수 입력 항목을 확인해 주세요.",
  },
];

const items = [
  {
    name: "Button",
    description: "주요 액션과 보조 액션",
    category: "기본",
    spec: "높이 36px",
    status: "기본",
  },
  {
    name: "Input",
    description: "짧은 텍스트 입력",
    category: "입력",
    spec: "높이 36px",
    status: "완료",
  },
  {
    name: "Select",
    description: "옵션 선택과 필터",
    category: "입력",
    spec: "높이 36px",
    status: "확인 필요",
  },
  {
    name: "Card",
    description: "콘텐츠 영역 구분",
    category: "기본",
    spec: "여백 20–24px",
    status: "안내",
  },
  {
    name: "Dialog",
    description: "사용자 확인과 추가 입력",
    category: "피드백",
    spec: "최대 너비 480px",
    status: "오류 예시",
  },
];

function Section({
  id,
  number,
  title,
  description,
  children,
}: {
  id: string;
  number: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-6 space-y-5"
    >
      <div className="flex items-start gap-3">
        <span className="pt-1 text-xs font-medium text-primary tabular-nums">
          {number}
        </span>
        <div className="space-y-1">
          <h2 id={`${id}-title`} className="text-section-title">
            {title}
          </h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

export function UIPreview() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);

  const filtered = items.filter(
    (item) =>
      `${item.name} ${item.description}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()) &&
      (category === "all" || item.category === category),
  );
  const allSelected =
    filtered.length > 0 &&
    filtered.every((item) => selected.includes(item.name));
  const someSelected = filtered.some((item) => selected.includes(item.name));

  function validate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (!name.trim()) {
      setError("표시 이름을 입력해 주세요.");
      setFeedback("");
      document.getElementById("preview-name")?.focus();
      return;
    }
    setError("");
    setFeedback("입력값을 확인했습니다. 서버로 전송하거나 저장하지 않습니다.");
  }

  return (
    <div className="min-h-svh">
      <header className="border-b bg-surface">
        <div className="mx-auto flex h-header max-w-7xl items-center justify-between gap-4 px-page">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground">
              <Layers2 className="size-4" aria-hidden="true" />
            </span>
            <span className="font-semibold tracking-tight">
              mini portal
              <span className="ml-3 hidden border-l pl-3 text-xs font-normal tracking-normal text-muted-foreground sm:inline">
                Design system
              </span>
            </span>
          </Link>
          <Badge variant="secondary">개발 전용</Badge>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-10 p-page pb-16">
        <div className="space-y-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            워크스페이스
          </Link>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <p className="text-xs font-medium tracking-widest text-primary">
                FOUNDATION & COMPONENTS
              </p>
              <h1 className="text-page-title">디자인 시스템</h1>
              <p className="max-w-xl text-muted-foreground">
                미니 포탈의 모든 화면을 연결하는 공통 디자인 기준입니다.
                <br className="hidden sm:block" />
                컬러와 타이포그래피부터 작은 인터랙션까지, 한곳에서 확인하세요.
              </p>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button>
                  Dialog 미리보기
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>일관된 경험을 위한 기본 Dialog</DialogTitle>
                  <DialogDescription>
                    제목, 설명, 콘텐츠, 액션 영역의 간격과 키보드 동작을
                    확인합니다.
                  </DialogDescription>
                </DialogHeader>
                <div className="rounded-md border bg-muted p-4 text-sm text-muted-foreground">
                  Escape로 닫거나 Tab으로 포커스를 이동해 보세요. 닫으면 열기
                  버튼으로 포커스가 돌아갑니다.
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">취소</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button>확인</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          <nav
            aria-label="미리보기 섹션"
            className="flex flex-wrap gap-x-6 gap-y-2 border-b pb-4 text-sm text-muted-foreground"
          >
            {[
              ["colors", "컬러"],
              ["typography", "타이포그래피"],
              ["buttons", "버튼"],
              ["forms", "입력 폼"],
              ["table", "테이블"],
              ["feedback", "상태 UI"],
            ].map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className="rounded outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>

        <Section
          id="colors"
          number="01"
          title="컬러 팔레트"
          description="차분한 중립색 위에 인디고를 더합니다. 모든 색상은 의미 기반 토큰을 사용합니다."
        >
          <Card>
            <CardContent className="grid grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
              {colors.map((color) => (
                <div key={color.token} className="min-w-0 space-y-2">
                  <div
                    className="h-16 rounded-md border"
                    style={{ backgroundColor: `var(--${color.token})` }}
                  />
                  <div>
                    <p className="text-sm font-medium">{color.name}</p>
                    <p className="text-description text-muted-foreground">
                      {color.description}
                    </p>
                    <code className="text-[10px] text-muted-foreground">
                      --{color.token}
                    </code>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </Section>

        <Section
          id="typography"
          number="02"
          title="타이포그래피"
          description="Pretendard · 한글과 영문이 자연스럽게 어우러지는 14px 기반의 읽기 편한 화면."
        >
          <div className="overflow-hidden rounded-lg border bg-surface">
            {typography.map((item) => (
              <div
                key={item.name}
                className="grid gap-2 border-b px-card py-4 last:border-0 sm:grid-cols-[180px_1fr] sm:items-center"
              >
                <div>
                  <p className="text-xs font-medium">{item.name}</p>
                  <p className="text-description text-muted-foreground">
                    {item.spec}
                  </p>
                </div>
                <p className={item.className}>{item.sample}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section
          id="buttons"
          number="03"
          title="액션과 상태"
          description="주요 액션은 명확하게, 보조 액션은 절제되게. 기본 높이는 36px입니다."
        >
          <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Button</CardTitle>
                <CardDescription>
                  아래 버튼은 스타일 표본입니다. 실제 작업을 실행하지 않습니다.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex flex-wrap gap-3">
                  <Button type="button">
                    <Plus aria-hidden="true" />
                    Primary
                  </Button>
                  <Button type="button" variant="secondary">
                    Secondary
                  </Button>
                  <Button type="button" variant="outline">
                    Outline
                  </Button>
                  <Button type="button" variant="ghost">
                    Ghost
                  </Button>
                  <Button type="button" variant="destructive">
                    Destructive
                  </Button>
                </div>
                <div className="flex flex-wrap items-center gap-3 border-t pt-5">
                  <Button size="sm">Small · 32</Button>
                  <Button>Default · 36</Button>
                  <Button size="lg">Large · 40</Button>
                  <Button disabled>Disabled</Button>
                  <Button disabled>
                    <LoaderCircle
                      className="animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                    처리 중
                  </Button>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Badge</CardTitle>
                <CardDescription>
                  상태는 색상과 텍스트로 함께 전달합니다.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap content-start gap-3">
                <Badge>기본</Badge>
                <Badge variant="secondary">중립</Badge>
                <Badge variant="success">
                  <Check aria-hidden="true" />
                  완료
                </Badge>
                <Badge variant="warning">확인 필요</Badge>
                <Badge variant="destructive">오류</Badge>
                <Badge variant="info">안내</Badge>
                <Badge variant="outline">Outline</Badge>
              </CardContent>
            </Card>
          </div>
        </Section>

        <Section
          id="forms"
          number="04"
          title="입력 폼"
          description="일관된 라벨, 명확한 포커스, 입력 위치 가까이에 표시되는 안내와 오류 메시지."
        >
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">기본 입력</CardTitle>
                <CardDescription>
                  간격 16px · 라벨과 입력 사이 8px
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-field">
                <div className="space-y-2">
                  <Label htmlFor="sample-input">텍스트 입력</Label>
                  <Input id="sample-input" placeholder="내용을 입력해 주세요" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sample-select">옵션 선택</Label>
                  <Select defaultValue="default">
                    <SelectTrigger id="sample-select" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">기본 옵션</SelectItem>
                      <SelectItem value="second">두 번째 옵션</SelectItem>
                      <SelectItem value="third">세 번째 옵션</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sample-textarea">상세 내용</Label>
                  <Textarea
                    id="sample-textarea"
                    placeholder="추가 내용을 작성해 주세요"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox id="sample-checkbox" />
                  <Label htmlFor="sample-checkbox">
                    선택 항목을 포함합니다
                  </Label>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  입력 상태와 유효성 검사
                </CardTitle>
                <CardDescription>
                  오류는 테두리와 메시지를 함께 사용합니다.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-field">
                <div className="space-y-2">
                  <Label htmlFor="disabled-input">비활성 입력</Label>
                  <Input
                    id="disabled-input"
                    disabled
                    value="입력할 수 없는 항목"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="readonly-input">읽기 전용</Label>
                  <Input
                    id="readonly-input"
                    readOnly
                    value="선택하거나 복사할 수 있습니다"
                  />
                </div>
                <form noValidate onSubmit={validate} className="space-y-field">
                  <div className="space-y-2">
                    <Label htmlFor="preview-name">
                      표시 이름{" "}
                      <span className="text-destructive" aria-hidden="true">
                        *
                      </span>
                    </Label>
                    <Input
                      id="preview-name"
                      value={name}
                      required
                      aria-invalid={!!error}
                      aria-describedby={error ? "name-error" : "name-help"}
                      placeholder="비워 둔 채로 확인해 보세요"
                      onChange={(event) => {
                        setName(event.target.value);
                        setFeedback("");
                        if (submitted)
                          setError(
                            event.target.value.trim()
                              ? ""
                              : "표시 이름을 입력해 주세요.",
                          );
                      }}
                    />
                    {error ? (
                      <p
                        id="name-error"
                        role="alert"
                        className="flex items-center gap-1.5 text-validation text-destructive"
                      >
                        <CircleAlert className="size-3.5" aria-hidden="true" />
                        {error}
                      </p>
                    ) : (
                      <p
                        id="name-help"
                        className="text-description text-muted-foreground"
                      >
                        로컬 UI 검증 예시이며 입력값은 저장하지 않습니다.
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit">입력 확인</Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setName("");
                        setError("");
                        setFeedback("");
                        setSubmitted(false);
                      }}
                    >
                      초기화
                    </Button>
                  </div>
                  <p
                    role="status"
                    className="min-h-5 text-description text-success-foreground"
                  >
                    {feedback}
                  </p>
                </form>
              </CardContent>
            </Card>
          </div>
        </Section>

        <Section
          id="table"
          number="05"
          title="테이블"
          description="얇은 구분선과 48px 행 높이로 편안한 정보 밀도를 유지합니다."
        >
          <div className="overflow-hidden rounded-lg border bg-surface">
            <div className="flex flex-col justify-between gap-3 border-b p-5 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-semibold">컴포넌트 목록</h3>
                <p className="text-description text-muted-foreground">
                  스타일 확인을 위한 가상 데이터 · {filtered.length}개 표시 ·{" "}
                  {selected.length}개 선택
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    aria-label="컴포넌트 검색"
                    className="pl-9 sm:w-52"
                    placeholder="컴포넌트 검색"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </div>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger
                    className="w-full sm:w-28"
                    aria-label="분류 필터"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">모든 분류</SelectItem>
                    <SelectItem value="기본">기본</SelectItem>
                    <SelectItem value="입력">입력</SelectItem>
                    <SelectItem value="피드백">피드백</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Table>
              <TableCaption className="sr-only">
                디자인 시스템의 컴포넌트와 상태 표본
              </TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      aria-label="표시된 컴포넌트 전체 선택"
                      disabled={filtered.length === 0}
                      checked={
                        allSelected
                          ? true
                          : someSelected
                            ? "indeterminate"
                            : false
                      }
                      onCheckedChange={(checked) =>
                        setSelected(
                          checked
                            ? Array.from(
                                new Set([
                                  ...selected,
                                  ...filtered.map((item) => item.name),
                                ]),
                              )
                            : selected.filter(
                                (name) =>
                                  !filtered.some((item) => item.name === name),
                              ),
                        )
                      }
                    />
                  </TableHead>
                  <TableHead>컴포넌트</TableHead>
                  <TableHead>분류</TableHead>
                  <TableHead>기본 규격</TableHead>
                  <TableHead>상태 표본</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((item) => (
                  <TableRow
                    key={item.name}
                    data-state={
                      selected.includes(item.name) ? "selected" : undefined
                    }
                  >
                    <TableCell>
                      <Checkbox
                        aria-label={`${item.name} 선택`}
                        checked={selected.includes(item.name)}
                        onCheckedChange={(checked) =>
                          setSelected(
                            checked
                              ? [...selected, item.name]
                              : selected.filter((name) => name !== item.name),
                          )
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-description text-muted-foreground">
                        {item.description}
                      </p>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {item.category}
                    </TableCell>
                    <TableCell className="text-muted-foreground tabular-nums">
                      {item.spec}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          item.status === "완료"
                            ? "success"
                            : item.status === "확인 필요"
                              ? "warning"
                              : item.status === "오류 예시"
                                ? "destructive"
                                : item.status === "안내"
                                  ? "info"
                                  : "secondary"
                        }
                      >
                        {item.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5}>
                      <div className="py-10 text-center">
                        <Inbox
                          className="mx-auto mb-3 size-6 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <p className="font-medium">검색 결과가 없습니다</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          검색어나 분류를 변경해 주세요.
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-4"
                          onClick={() => {
                            setQuery("");
                            setCategory("all");
                          }}
                        >
                          필터 초기화
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </Section>

        <Section
          id="feedback"
          number="06"
          title="공통 상태 UI"
          description="로딩, 빈 데이터, 오류를 동일한 정보 계층과 간격으로 표현합니다."
        >
          <div className="grid gap-5 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">로딩</CardTitle>
                <CardDescription>
                  화면 구조를 유지하며 기다림을 안내합니다.
                </CardDescription>
              </CardHeader>
              <CardContent role="status" aria-busy="true" className="space-y-4">
                <span className="sr-only">데이터를 불러오는 중입니다</span>
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="size-9 shrink-0 bg-muted" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-3 w-3/4 bg-muted" />
                      <Skeleton className="h-2.5 w-1/2 bg-muted" />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">빈 데이터</CardTitle>
                <CardDescription>
                  현재 상태와 다음 행동을 설명합니다.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex min-h-40 flex-col items-center justify-center text-center">
                <span className="mb-3 grid size-10 place-items-center rounded-lg bg-muted text-muted-foreground">
                  <Inbox className="size-5" aria-hidden="true" />
                </span>
                <p className="font-medium">표시할 데이터가 없습니다</p>
                <p className="mt-1 text-description text-muted-foreground">
                  데이터가 추가되면 이곳에 표시됩니다.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">오류</CardTitle>
                <CardDescription>
                  상태를 설명하고 복구 방법을 안내합니다.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex min-h-40 flex-col items-center justify-center text-center">
                <span className="mb-3 grid size-10 place-items-center rounded-lg bg-destructive-soft text-destructive">
                  <CircleAlert className="size-5" aria-hidden="true" />
                </span>
                <p className="font-medium">데이터를 불러오지 못했습니다</p>
                <p className="mt-1 text-description text-muted-foreground">
                  연결을 확인한 후 다시 시도해 주세요.
                </p>
                <p className="mt-3 text-description text-muted-foreground">
                  오류 상태의 시각적 표본입니다.
                </p>
              </CardContent>
            </Card>
          </div>
        </Section>

        <footer className="flex flex-wrap justify-between gap-2 border-t pt-5 text-description text-muted-foreground">
          <span>Mini Portal · Design system v1</span>
          <span>shadcn/ui · Pretendard · Lucide</span>
        </footer>
      </main>
    </div>
  );
}
