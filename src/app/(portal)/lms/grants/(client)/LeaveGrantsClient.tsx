"use client";

import { useRef, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import {
  useDepartmentTree,
  type DepartmentTreeResponse,
} from "@/app/(portal)/ems/organization/(hooks)/useDepartments";
import {
  useBulkLeaveGrant,
  useLeaveGrants,
  type LeaveGrantRow,
} from "@/app/(portal)/lms/grants/(hooks)/useLeaveGrants";
import { getLeaveRequestErrorMessage } from "@/app/(portal)/lms/requests/(hooks)/useLeaveRequest";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable, type DataTableColumn } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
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

const ALL_DEPARTMENTS = "all";
const PAGE_SIZE = 20;

const LEAVE_GRANT_COLUMNS: DataTableColumn<LeaveGrantRow>[] = [
  {
    id: "employeeNo",
    header: "사번",
    cell: ({ employeeNo }) => employeeNo,
    cellClassName: "tabular-nums",
  },
  {
    id: "employeeName",
    header: "이름",
    cell: ({ employeeName }) => employeeName,
  },
  {
    id: "departmentName",
    header: "부서",
    cell: ({ departmentName }) => departmentName ?? "—",
  },
  {
    id: "hireDate",
    header: "입사일",
    cell: ({ hireDate }) => hireDate ?? "—",
    cellClassName: "tabular-nums",
  },
  {
    id: "grantedDays",
    header: "발생",
    cell: ({ grantedDays }) => grantedDays ?? "—",
    headerClassName: "text-right",
    cellClassName: "text-right tabular-nums",
  },
  {
    id: "usedDays",
    header: "사용",
    cell: ({ usedDays }) => usedDays ?? "—",
    headerClassName: "text-right",
    cellClassName: "text-right tabular-nums",
  },
  {
    id: "remainingDays",
    header: "잔여",
    cell: ({ remainingDays }) => remainingDays ?? "—",
    headerClassName: "text-right",
    cellClassName: "text-right tabular-nums",
  },
];

function flattenDepartments(departments: DepartmentTreeResponse[]) {
  const options: { id: string; name: string }[] = [];
  for (const { id, name, children } of departments) {
    options.push({ id, name }, ...flattenDepartments(children ?? []));
  }
  return options;
}

function validateGrantedDays(value: string, minimumDays: number) {
  const days = Number(value);
  if (!Number.isFinite(days) || days < 0 || !Number.isInteger(days * 2)) {
    return "발생 일수를 0 이상의 0.5일 단위로 입력하세요.";
  }
  if (days < minimumDays) {
    return `선택한 사원의 사용·승인 대기 일수를 반영해 ${minimumDays}일 이상 입력하세요.`;
  }
}

export function LeaveGrantsClient() {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(String(currentYear));
  const [selectedDepartment, setSelectedDepartment] = useState(ALL_DEPARTMENTS);
  const [searchInput, setSearchInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [grantedDaysInput, setGrantedDaysInput] = useState("");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const listTitleRef = useRef<HTMLHeadingElement>(null);

  const departmentQuery = useDepartmentTree();
  const leaveGrants = useLeaveGrants({
    year: Number(selectedYear),
    departmentId:
      selectedDepartment === ALL_DEPARTMENTS ? undefined : selectedDepartment,
    keyword: keyword || undefined,
    page,
    size: PAGE_SIZE,
  });
  const bulkGrant = useBulkLeaveGrant();
  const departments = flattenDepartments(departmentQuery.data ?? []);
  const rows = leaveGrants.isError ? [] : (leaveGrants.data?.items ?? []);
  const totalPages = leaveGrants.data
    ? Math.ceil(leaveGrants.data.totalElements / leaveGrants.data.size)
    : 0;
  const selectedRows = rows.filter(({ employeeId }) =>
    selectedIds.includes(employeeId),
  );
  const minimumDays = selectedRows.reduce(
    (minimum, { usedDays, pendingDays }) =>
      Math.max(minimum, (usedDays ?? 0) + (pendingDays ?? 0)),
    0,
  );
  const grantedDaysError = grantedDaysInput
    ? validateGrantedDays(grantedDaysInput, minimumDays)
    : undefined;
  const canGrant =
    !leaveGrants.isFetching &&
    selectedRows.length > 0 &&
    Boolean(grantedDaysInput) &&
    !grantedDaysError;

  function clearSelection() {
    setSelectedIds([]);
    setGrantedDaysInput("");
    setStatusMessage("");
  }

  function handlePageChange(nextPage: number) {
    // 다른 페이지나 검색 조건의 사원이 부여 대상에 남지 않도록 선택을 초기화합니다.
    clearSelection();
    setPage(nextPage);
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextKeyword = searchInput.trim();
    if (nextKeyword === keyword && page === 0) {
      void leaveGrants.refetch();
      return;
    }

    setKeyword(nextKeyword);
    handlePageChange(0);
  }

  function handleConfirmOpenChange(isOpen: boolean) {
    if (bulkGrant.isPending || (isOpen && !canGrant)) return;
    bulkGrant.reset();
    setIsConfirmOpen(isOpen);
  }

  function handleBulkGrant() {
    if (!canGrant || bulkGrant.isPending) return;

    bulkGrant.mutate(
      {
        year: Number(selectedYear),
        employeeIds: selectedRows.map(({ employeeId }) => employeeId),
        grantedDays: Number(grantedDaysInput),
      },
      {
        onSuccess: (_result, { employeeIds }) => {
          clearSelection();
          setStatusMessage(
            `${employeeIds.length}명의 연차 발생 일수를 반영했습니다.`,
          );
          setIsConfirmOpen(false);
        },
      },
    );
  }

  return (
    <>
      <PageHeader
        title="연차 발생 관리"
        description="사원별 연차 발생 내역을 확인하고 관리하세요."
      />
      <section aria-labelledby="leave-grants-title" className="min-w-0">
        <Dialog open={isConfirmOpen} onOpenChange={handleConfirmOpenChange}>
          <Card className="min-w-0">
            <CardHeader>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <CardTitle className="shrink-0">
                  <h2 id="leave-grants-title" ref={listTitleRef} tabIndex={-1}>
                    발생 내역
                  </h2>
                </CardTitle>
                <form
                  aria-label="연차 발생 내역 검색"
                  className="flex min-w-0 flex-wrap items-center gap-2 lg:justify-end"
                  onSubmit={handleSearch}
                >
                  <Select
                    value={selectedYear}
                    onValueChange={(year) => {
                      setSelectedYear(year);
                      handlePageChange(0);
                    }}
                  >
                    <SelectTrigger aria-label="조회 연도">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[currentYear, currentYear - 1].map((year) => (
                        <SelectItem key={year} value={String(year)}>
                          {year}년
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={selectedDepartment}
                    onValueChange={(departmentId) => {
                      setSelectedDepartment(departmentId);
                      handlePageChange(0);
                    }}
                  >
                    <SelectTrigger aria-label="부서" className="min-w-28">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL_DEPARTMENTS}>부서 전체</SelectItem>
                      {departments.map(({ id, name }) => (
                        <SelectItem key={id} value={id}>
                          {name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="flex min-w-0 items-center gap-2">
                    <Input
                      type="search"
                      aria-label="이름 또는 사번"
                      placeholder="이름 · 사번 검색"
                      className="w-36 sm:w-40"
                      value={searchInput}
                      onChange={(event) => setSearchInput(event.target.value)}
                    />
                    <Button type="submit" variant="outline">
                      검색
                    </Button>
                  </div>
                </form>
              </div>
              {departmentQuery.isError && (
                <div className="flex flex-wrap items-center gap-2">
                  <p role="alert" className="text-description text-destructive">
                    부서 목록을 불러오지 못했습니다.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void departmentQuery.refetch()}
                  >
                    다시 시도
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent className="min-w-0 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Label htmlFor="bulk-granted-days">발생 일수</Label>
                <Input
                  id="bulk-granted-days"
                  className="w-28 tabular-nums"
                  type="number"
                  inputMode="decimal"
                  min={minimumDays}
                  step={0.5}
                  placeholder="일수 입력"
                  value={grantedDaysInput}
                  disabled={selectedRows.length === 0}
                  aria-invalid={Boolean(grantedDaysError)}
                  aria-describedby={
                    grantedDaysError ? "bulk-granted-days-error" : undefined
                  }
                  onChange={(event) => {
                    setGrantedDaysInput(event.target.value);
                    setStatusMessage("");
                  }}
                />
                <DialogTrigger asChild>
                  <Button
                    type="button"
                    disabled={!canGrant || bulkGrant.isPending}
                  >
                    <Plus aria-hidden="true" />
                    일괄 부여
                    {selectedRows.length > 0 && ` (${selectedRows.length}명)`}
                  </Button>
                </DialogTrigger>
              </div>
              {grantedDaysError && (
                <p
                  id="bulk-granted-days-error"
                  role="alert"
                  className="text-validation text-destructive"
                >
                  {grantedDaysError}
                </p>
              )}
              <DataTable
                data={rows}
                columns={LEAVE_GRANT_COLUMNS}
                getRowId={({ employeeId }) => employeeId}
                getRowLabel={({ employeeName, employeeNo }) =>
                  `${employeeName} ${employeeNo}`
                }
                hasRowSelection
                selectedRowIds={selectedIds}
                onSelectionChange={(rowIds) => {
                  if (rowIds.length === 0) setGrantedDaysInput("");
                  setSelectedIds(rowIds);
                  setStatusMessage("");
                }}
                caption={`${selectedYear}년 연차 발생 내역`}
                emptyMessage={
                  leaveGrants.isPending ? (
                    <span role="status">발생 내역을 불러오는 중입니다.</span>
                  ) : leaveGrants.isError ? (
                    <div className="space-y-2">
                      <p role="alert">
                        {getLeaveRequestErrorMessage(
                          leaveGrants.error,
                          "발생 내역을 불러오지 못했습니다.",
                        )}
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={leaveGrants.isFetching}
                        onClick={() => void leaveGrants.refetch()}
                      >
                        다시 시도
                      </Button>
                    </div>
                  ) : (
                    "선택한 조건의 발생 내역이 없습니다."
                  )
                }
              />
              {(totalPages > 1 || page > 0) && (
                <nav
                  aria-label="연차 발생 내역 페이지"
                  className="flex flex-wrap items-center justify-end gap-2"
                >
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={page === 0}
                    onClick={() => handlePageChange(page - 1)}
                  >
                    이전
                  </Button>
                  <span
                    className="text-description tabular-nums"
                    aria-live="polite"
                  >
                    {page + 1}
                    {totalPages > 0 && ` / ${totalPages}`}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={leaveGrants.isFetching || page + 1 >= totalPages}
                    onClick={() => handlePageChange(page + 1)}
                  >
                    다음
                  </Button>
                </nav>
              )}
              <p
                role="status"
                className={
                  statusMessage
                    ? "text-description text-muted-foreground"
                    : "sr-only"
                }
              >
                {statusMessage}
              </p>
            </CardContent>
          </Card>
          <DialogContent
            showCloseButton={false}
            onCloseAutoFocus={(event) => {
              // 저장 후 선택을 지우면 일괄 부여 버튼이 비활성화되어 목록 제목으로 포커스를 옮깁니다.
              if (canGrant) return;
              event.preventDefault();
              listTitleRef.current?.focus();
            }}
          >
            <DialogHeader>
              <DialogTitle>연차 일괄 부여</DialogTitle>
              <DialogDescription>
                {selectedYear}년 연차를 선택한 {selectedRows.length}명에게 각각{" "}
                {Number(grantedDaysInput)}일로 설정합니다. 계속하시겠어요?
              </DialogDescription>
            </DialogHeader>
            {bulkGrant.isError && (
              <p role="alert" className="text-validation text-destructive">
                {getLeaveRequestErrorMessage(
                  bulkGrant.error,
                  "연차를 부여하지 못했습니다. 다시 시도해 주세요.",
                )}
              </p>
            )}
            <DialogFooter>
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  disabled={bulkGrant.isPending}
                >
                  취소
                </Button>
              </DialogClose>
              <Button
                type="button"
                disabled={!canGrant || bulkGrant.isPending}
                onClick={handleBulkGrant}
              >
                {bulkGrant.isPending ? "부여 중…" : "확인"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </section>
    </>
  );
}
