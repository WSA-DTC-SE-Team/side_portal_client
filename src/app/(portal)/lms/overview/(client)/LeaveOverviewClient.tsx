"use client";

import { useRef, useState } from "react";
import { isAxiosError } from "axios";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable, type DataTableColumn } from "@/components/shared/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select";
import {
  isLeaveBalanceNotFound,
  useLeaveOverview,
  useLeaveRequestDetail,
  useLeaveRequestsList,
  type LeaveRequestListItem,
  type LeaveRequestStatus,
  type LeaveType,
} from "@/app/(portal)/lms/overview/(hooks)/useLeaveOverview";
import { cn } from "@/lib/utils/cn";

const PAGE_SIZE = 20;
const YEAR_OPTION_COUNT = 5;

const STATUS_OPTIONS = {
  PENDING: { label: "대기", variant: "warning" },
  APPROVED: { label: "승인", variant: "success" },
  REJECTED: { label: "반려", variant: "destructive" },
  CANCELLED: { label: "취소", variant: "secondary" },
} as const satisfies Record<
  LeaveRequestStatus,
  { label: string; variant: string }
>;

const LEAVE_TYPE_LABELS = {
  FULL: "연차",
  AM: "오전 반차",
  PM: "오후 반차",
} satisfies Record<LeaveType, string>;

function formatPeriod(request: LeaveRequestListItem) {
  return request.startDate === request.endDate
    ? request.startDate
    : `${request.startDate} ~ ${request.endDate}`;
}

function isLeaveRequestStatus(value: string): value is LeaveRequestStatus {
  return Object.hasOwn(STATUS_OPTIONS, value);
}

const REQUEST_COLUMNS: DataTableColumn<LeaveRequestListItem>[] = [
  {
    id: "period",
    header: "기간",
    cell: formatPeriod,
    cellClassName: "tabular-nums",
  },
  {
    id: "type",
    header: "종류",
    cell: (request) => LEAVE_TYPE_LABELS[request.leaveType],
  },
  {
    id: "days",
    header: "일수",
    cell: (request) => `${request.days}일`,
    cellClassName: "tabular-nums",
  },
  {
    id: "reason",
    header: "사유",
    cell: (request) => request.reason,
    cellClassName: "min-w-32 max-w-64 whitespace-normal break-words",
  },
  {
    id: "approver",
    header: "승인자",
    cell: (request) => request.approverName ?? "—",
  },
  {
    id: "status",
    header: "상태",
    cell: (request) => (
      <Badge variant={STATUS_OPTIONS[request.status].variant}>
        {STATUS_OPTIONS[request.status].label}
      </Badge>
    ),
  },
];

interface LeaveQueryErrorProps {
  message: string;
  onRetry: () => void;
}

function LeaveQueryError({ message, onRetry }: LeaveQueryErrorProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <p role="alert" className="text-description text-destructive">
        {message}
      </p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        다시 시도
      </Button>
    </div>
  );
}

export function LeaveOverviewClient() {
  const [currentYear] = useState(() => new Date().getFullYear());
  const [selectedYear, setSelectedYear] = useState(String(currentYear));
  const [selectedStatus, setSelectedStatus] = useState<LeaveRequestStatus>();
  const [page, setPage] = useState(0);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    null,
  );
  const detailTriggerRef = useRef<HTMLTableRowElement | null>(null);
  const statusFilterRef = useRef<HTMLButtonElement | null>(null);

  const balanceQuery = useLeaveOverview(selectedYear);
  const requestsQuery = useLeaveRequestsList({
    year: Number(selectedYear),
    status: selectedStatus,
    page,
    size: PAGE_SIZE,
  });
  const detailQuery = useLeaveRequestDetail(selectedRequestId);

  const hasNoBalance = isLeaveBalanceNotFound(balanceQuery.error);
  const balance = hasNoBalance ? undefined : balanceQuery.data;
  // 신청 내역이 없으면 서버는 200과 빈 배열을 반환합니다. 404는 조회 불가 상태로 표시합니다.
  const isRequestsUnavailable =
    isAxiosError(requestsQuery.error) &&
    requestsQuery.error.response?.status === 404;
  const requests = isRequestsUnavailable ? undefined : requestsQuery.data;
  const emptyRequestsMessage = isRequestsUnavailable
    ? "현재 신청 내역을 확인할 수 없습니다."
    : "선택한 조건의 신청 내역이 없습니다.";
  const detail = detailQuery.data;
  const totalPages = requests
    ? Math.ceil(requests.totalElements / requests.size)
    : 0;
  const yearOptions = Array.from({ length: YEAR_OPTION_COUNT }, (_, index) =>
    String(currentYear - index),
  );
  const summaries = [
    { label: "발생 전체 연차", value: balance?.grantedDays },
    { label: "사용 연차", value: balance?.usedDays },
    { label: "승인 대기 연차", value: balance?.pendingDays },
    { label: "잔여 연차", value: balance?.remainingDays, isHighlighted: true },
  ];

  function handleYearChange(year: string) {
    setSelectedYear(year);
    setPage(0);
  }

  function handleStatusChange(status: string) {
    setSelectedStatus(isLeaveRequestStatus(status) ? status : undefined);
    setPage(0);
  }

  function handleOpenDetail(
    request: LeaveRequestListItem,
    row: HTMLTableRowElement,
  ) {
    detailTriggerRef.current = row;
    setSelectedRequestId(request.requestId);
  }

  return (
    <>
      <PageHeader
        title="내 연차"
        description="내 연차의 발생·사용·잔여 현황을 확인하세요."
      />

      <section aria-labelledby="leave-summary-title">
        <Card className="gap-2 px-4 py-3!">
          <h2 id="leave-summary-title" className="text-section-title">
            {selectedYear}년 연차 현황
          </h2>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 lg:grid-cols-4">
            {summaries.map(({ label, value, isHighlighted }) => (
              <div key={label} className="min-w-0 border-t pt-2">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd
                  className={cn(
                    "mt-1 text-xl font-semibold tabular-nums",
                    isHighlighted && "text-primary",
                  )}
                >
                  {value ?? "—"}
                  {value !== undefined && (
                    <span className="ml-1 text-sm font-normal">일</span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          {balanceQuery.isError && !hasNoBalance ? (
            <LeaveQueryError
              message="연차 현황을 불러오지 못했습니다."
              onRetry={() => void balanceQuery.refetch()}
            />
          ) : (
            <p className="text-description text-muted-foreground" role="status">
              {balanceQuery.isPending && "연차 현황을 불러오는 중입니다."}
              {hasNoBalance && "선택한 연도에 부여된 연차가 없습니다."}
              {balance &&
                `잔여 연차 = 발생 전체 연차 − 사용 연차 · 승인 대기를 제외한 신청 가능 연차 ${balance.availableDays}일`}
            </p>
          )}
        </Card>
      </section>

      <section aria-labelledby="leave-requests-title" className="min-w-0">
        <Card className="min-w-0">
          <CardHeader className="gap-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <CardTitle>
                <h2 id="leave-requests-title">신청 내역</h2>
              </CardTitle>
              <div className="flex flex-wrap items-center gap-2">
                <Select value={selectedYear} onValueChange={handleYearChange}>
                  <SelectTrigger aria-label="조회 연도">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {yearOptions.map((year) => (
                      <SelectItem key={year} value={year}>
                        {year}년
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={selectedStatus ?? "all"}
                  onValueChange={handleStatusChange}
                >
                  <SelectTrigger
                    ref={statusFilterRef}
                    aria-label="신청 상태"
                    className="min-w-28"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">상태 전체</SelectItem>
                    {Object.entries(STATUS_OPTIONS).map(
                      ([value, { label }]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
                <Button asChild>
                  <Link href="/lms/requests">
                    <Plus aria-hidden="true" />
                    연차 신청
                  </Link>
                </Button>
              </div>
            </div>
            {Boolean(requests?.items.length) && (
              <p className="text-description text-muted-foreground">
                행을 선택하면 신청 상세와 반려 사유를 확인할 수 있습니다.
              </p>
            )}
          </CardHeader>
          <CardContent className="min-w-0 space-y-4">
            {requestsQuery.isError && !isRequestsUnavailable ? (
              <LeaveQueryError
                message="신청 내역을 불러오지 못했습니다."
                onRetry={() => void requestsQuery.refetch()}
              />
            ) : (
              <DataTable
                data={requests?.items ?? []}
                columns={REQUEST_COLUMNS}
                getRowId={(request) => request.requestId}
                getRowLabel={(request) =>
                  `${request.startDate} ${LEAVE_TYPE_LABELS[request.leaveType]} 신청 내역`
                }
                caption={`${selectedYear}년 연차 신청 내역`}
                showRowNumber
                onRowClick={handleOpenDetail}
                emptyMessage={
                  <span role="status">
                    {requestsQuery.isPending
                      ? "신청 내역을 불러오는 중입니다."
                      : emptyRequestsMessage}
                  </span>
                }
              />
            )}
            {(Boolean(requests?.totalElements) || page > 0) && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p
                  className="text-description text-muted-foreground"
                  role="status"
                >
                  {requests && `총 ${requests.totalElements}건`}
                </p>
                {(totalPages > 1 || page > 0) && (
                  <nav
                    aria-label="신청 내역 페이지"
                    className="flex items-center gap-2"
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page === 0}
                      onClick={() => setPage(page - 1)}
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
                      variant="outline"
                      size="sm"
                      disabled={page + 1 >= totalPages}
                      onClick={() => setPage(page + 1)}
                    >
                      다음
                    </Button>
                  </nav>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </section>
      <Dialog
        open={selectedRequestId !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setSelectedRequestId(null);
        }}
      >
        <DialogContent
          onCloseAutoFocus={(event) => {
            // 목록이 갱신되어 원래 행이 사라졌으면 상태 필터로 포커스를 돌려줍니다.
            event.preventDefault();
            if (detailTriggerRef.current?.isConnected) {
              detailTriggerRef.current.focus();
            } else {
              statusFilterRef.current?.focus();
            }
          }}
        >
          <DialogHeader>
            <DialogTitle>연차 신청 상세</DialogTitle>
            <DialogDescription>
              신청 기간과 승인 상태를 확인하세요.
            </DialogDescription>
          </DialogHeader>
          {detailQuery.isError ? (
            <LeaveQueryError
              message="연차 신청 상세를 불러오지 못했습니다."
              onRetry={() => void detailQuery.refetch()}
            />
          ) : (
            detailQuery.isPending && (
              <p role="status" className="text-muted-foreground">
                연차 신청 상세를 불러오는 중입니다.
              </p>
            )
          )}
          {detail && (
            <>
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-4">
                {[
                  ["신청일", detail.createdAt.slice(0, 10)],
                  ["기간", formatPeriod(detail)],
                  ["종류", LEAVE_TYPE_LABELS[detail.leaveType]],
                  ["일수", `${detail.days}일`],
                  ["사유", detail.reason],
                  ["승인자", detail.approverName ?? "—"],
                  ["상태", STATUS_OPTIONS[detail.status].label],
                ].map(([label, value]) => (
                  <div key={label} className="contents">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="min-w-0 break-words">{value}</dd>
                  </div>
                ))}
              </dl>
              {detail.rejectionReason && (
                <div className="space-y-2 rounded-md bg-destructive-soft p-4">
                  <h3 className="font-medium text-destructive-soft-foreground">
                    반려 사유
                  </h3>
                  <p>{detail.rejectionReason}</p>
                </div>
              )}
            </>
          )}
          <DialogFooter showCloseButton />
        </DialogContent>
      </Dialog>
    </>
  );
}
