// 임시 데이터와 레이아웃을 보여주는 대시보드 페이지입니다. 실제 데이터 연동 시에는 API 호출 및 상태 관리를 통해 데이터를 가져오도록 수정해야 합니다.

import Link from "next/link";
import { ArrowRight, CalendarDays, ClipboardList, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/Card";

const summaries = [
  {
    title: "업무일지",
    value: "3",
    unit: "건",
    description: "이번 주 작성한 업무일지",
    icon: ClipboardList,
    href: "/dwr",
  },
  {
    title: "남은 연차",
    value: "12",
    unit: "일",
    description: "올해 사용할 수 있는 연차",
    icon: CalendarDays,
    href: "/lms",
  },
  {
    title: "전체 사원",
    value: "24",
    unit: "명",
    description: "현재 함께 일하는 사원",
    icon: Users,
    href: "/ems",
  },
];

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="대시보드"
        description="오늘의 업무와 우리 팀의 현황을 한눈에 확인하세요."
        actions={
          <Badge variant="outline">레이아웃 미리보기 · 샘플 데이터</Badge>
        }
      />
      <section
        aria-label="주요 현황"
        className="grid min-w-0 gap-4 md:grid-cols-3"
      >
        {summaries.map(
          ({ title, value, unit, description, icon: Icon, href }) => (
            <Card key={href}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-medium text-muted-foreground">{title}</h2>
                  <Icon className="size-5 text-primary" aria-hidden="true" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-3xl font-semibold tabular-nums">
                  {value}
                  <span className="ml-1 text-sm font-normal text-muted-foreground">
                    {unit}
                  </span>
                </p>
                <p className="text-description text-muted-foreground">
                  {description}
                </p>
                <Button asChild variant="link" className="h-auto p-0">
                  <Link href={href}>
                    {title} 보기
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ),
        )}
      </section>
      <div className="grid min-w-0 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>
              <h2>최근 업무일지</h2>
            </CardTitle>
            <CardDescription>이번 주 업무 기록입니다.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {[
                {
                  title: "포털 공통 레이아웃 구성",
                  date: "수요일",
                  status: "진행 중",
                },
                {
                  title: "반응형 디자인 기준 정리",
                  date: "화요일",
                  status: "완료",
                },
                {
                  title: "업무 화면 요구사항 검토",
                  date: "월요일",
                  status: "완료",
                },
              ].map((report) => (
                <li
                  key={report.title}
                  className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="font-medium break-words">{report.title}</p>
                    <p className="text-description text-muted-foreground">
                      {report.date}
                    </p>
                  </div>
                  <Badge
                    variant={report.status === "완료" ? "success" : "secondary"}
                  >
                    {report.status}
                  </Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>
              <h2>연차 현황</h2>
            </CardTitle>
            <CardDescription>올해의 연차 사용 현황입니다.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <dl className="grid grid-cols-3 gap-2 text-center">
              {[
                { label: "발생", value: "15일" },
                { label: "사용", value: "3일" },
                { label: "잔여", value: "12일" },
              ].map(({ label, value }) => (
                <div key={label} className="space-y-2">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-xl font-semibold tabular-nums">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="rounded-md bg-muted p-4 text-muted-foreground">
              예정된 연차가 없습니다.
            </p>
            <Button asChild variant="outline">
              <Link href="/lms/requests">
                연차 내역 보기
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
      {process.env.NODE_ENV === "development" && (
        <Button asChild variant="link" className="px-0">
          <Link href="/ui-preview">
            디자인 시스템 보기
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      )}
    </>
  );
}
