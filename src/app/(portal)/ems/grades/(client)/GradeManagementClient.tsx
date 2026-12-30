"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { GradeDialog } from "@/app/(portal)/ems/grades/(form)/GradeDialog";
import {
  useGrades,
  type GradeResponse,
} from "@/app/(portal)/ems/grades/(hooks)/useGrades";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable, type DataTableColumn } from "@/components/shared/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

const GRADE_COLUMNS: DataTableColumn<GradeResponse>[] = [
  {
    id: "sortOrder",
    header: "순서",
    headerClassName: "w-20",
    cellClassName: "tabular-nums",
    cell: ({ sortOrder }) => sortOrder,
  },
  {
    id: "name",
    header: "직급명",
    cell: ({ name }) => name,
  },
  {
    id: "active",
    header: "사용 여부",
    cell: ({ active }) => (
      <Badge variant={active ? "success" : "secondary"}>
        {active ? "사용" : "미사용"}
      </Badge>
    ),
  },
  {
    id: "actions",
    header: <span className="sr-only">작업</span>,
    headerClassName: "w-24",
    cellClassName: "text-right",
    cell: (grade) => (
      <GradeDialog
        grade={grade}
        trigger={
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={`${grade.name} 수정`}
          >
            수정
          </Button>
        }
      />
    ),
  },
];

export function GradeManagementClient() {
  const [page, setPage] = useState(0);
  const gradesQuery = useGrades(page);
  const result = gradesQuery.data;
  const totalPages = result?.totalPages ?? 0;

  return (
    <>
      <PageHeader title="직급 관리" />
      <Card className="min-w-0">
        <CardHeader className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>
            <h2>직급 목록</h2>
          </CardTitle>
          <GradeDialog
            trigger={
              <Button type="button">
                <Plus aria-hidden="true" />
                직급 추가
              </Button>
            }
          />
        </CardHeader>
        <CardContent className="min-w-0 space-y-4">
          <DataTable
            data={result?.items ?? []}
            columns={GRADE_COLUMNS}
            getRowId={({ id }) => id}
            caption="직급 목록"
            emptyMessage={
              gradesQuery.isPending ? (
                <span role="status">직급 목록을 불러오는 중입니다.</span>
              ) : gradesQuery.isError ? (
                <div className="space-y-2">
                  <p role="alert">직급 목록을 불러오지 못했습니다.</p>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={gradesQuery.isFetching}
                    onClick={() => void gradesQuery.refetch()}
                  >
                    다시 시도
                  </Button>
                </div>
              ) : (
                "등록된 직급이 없습니다."
              )
            }
          />
          {(page > 0 || totalPages > 1) && (
            <nav
              aria-label="직급 목록 페이지"
              className="flex flex-wrap items-center justify-end gap-2"
            >
              <Button
                type="button"
                variant="outline"
                disabled={page === 0 || gradesQuery.isPlaceholderData}
                onClick={() => setPage(page - 1)}
              >
                이전
              </Button>
              {result && (
                <span role="status" className="text-description tabular-nums">
                  {result.page + 1} / {totalPages}
                </span>
              )}
              <Button
                type="button"
                variant="outline"
                disabled={
                  page + 1 >= totalPages || gradesQuery.isPlaceholderData
                }
                onClick={() => setPage(page + 1)}
              >
                다음
              </Button>
            </nav>
          )}
        </CardContent>
      </Card>
    </>
  );
}
