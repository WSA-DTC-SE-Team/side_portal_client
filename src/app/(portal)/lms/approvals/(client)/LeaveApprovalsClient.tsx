"use client";

import { useState } from "react";
import { isAxiosError } from "axios";
import {
  useApproveLeave,
  useLeaveApprovalDetail,
  useLeaveApprovals,
  useRejectLeave,
  type LeaveApprovalItem,
  type LeaveApprovalStatus,
} from "@/app/(portal)/lms/approvals/(hooks)/useApprovals";
import type { LeaveType } from "@/app/(portal)/lms/overview/(hooks)/useLeaveOverview";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable, type DataTableColumn } from "@/components/shared/DataTable";
import { SplitLayout } from "@/components/shared/SplitLayout";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import { Textarea } from "@/components/ui/Textarea";

// 탭 라벨과 API 상태값을 연결합니다. 전체는 상태 필터 없이 조회합니다.
const FILTERS = [
  { label: "대기", status: "PENDING" },
  { label: "승인", status: "APPROVED" },
  { label: "반려", status: "REJECTED" },
  { label: "전체", status: undefined },
] as const satisfies readonly {
  label: string;
  status?: LeaveApprovalStatus;
}[];
type ApprovalFilter = (typeof FILTERS)[number]["label"];

const STATUS_LABELS = {
  PENDING: "대기",
  APPROVED: "승인",
  REJECTED: "반려",
  CANCELLED: "취소",
} satisfies Record<LeaveApprovalStatus, string>;

const STATUS_VARIANTS = {
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "destructive",
  CANCELLED: "secondary",
} as const satisfies Record<LeaveApprovalStatus, string>;

const LEAVE_TYPE_LABELS = {
  FULL: "연차",
  AM: "오전 반차",
  PM: "오후 반차",
} satisfies Record<LeaveType, string>;

// "2026-12-30" → "12-30"
function formatMonthDay(date: string) {
  return date.slice(5, 10);
}

function formatPeriod(startDate: string, endDate: string, isShort = false) {
  const format = isShort ? formatMonthDay : (date: string) => date;
  return startDate === endDate
    ? format(startDate)
    : `${format(startDate)} ~ ${format(endDate)}`;
}

function getDecisionErrorMessage(error: unknown, fallback: string) {
  // 본인 신청 반려처럼 서버가 거절 이유를 내려주면 그대로 보여줍니다.
  if (isAxiosError<{ message?: string }>(error)) {
    if (error.response?.status === 403) return "결재할 권한이 없습니다.";
    if (error.response?.data?.message) return error.response.data.message;
  }
  return fallback;
}

export function LeaveApprovalsClient() {
  const [filter, setFilter] = useState<ApprovalFilter>("대기");
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const status = FILTERS.find(({ label }) => label === filter)?.status;
  const approvalsQuery = useLeaveApprovals({ status, page });
  const detailQuery = useLeaveApprovalDetail(selectedId);
  const approveLeave = useApproveLeave();
  const rejectLeave = useRejectLeave();

  const result = approvalsQuery.data;
  const approvals = result?.items ?? [];
  const totalPages = result
    ? Math.ceil(result.totalElements / Math.max(result.size, 1))
    : 0;
  const selectedApproval = detailQuery.data;
  const isPending = selectedApproval?.status === "PENDING";
  const isDeciding = approveLeave.isPending || rejectLeave.isPending;

  const columns: DataTableColumn<LeaveApprovalItem>[] = [
    {
      id: "createdAt",
      header: "신청일",
      cell: ({ createdAt }) => formatMonthDay(createdAt),
    },
    {
      id: "employeeName",
      header: "신청자",
      cell: ({ requestId, employeeName }) => (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-pressed={requestId === selectedId}
          className="-mx-2 px-2 aria-pressed:bg-primary-soft aria-pressed:text-primary-soft-foreground"
          onClick={() => handleSelectApproval(requestId)}
        >
          {employeeName}
        </Button>
      ),
    },
    {
      id: "period",
      header: "기간",
      cell: ({ startDate, endDate }) => formatPeriod(startDate, endDate, true),
    },
    {
      id: "leaveType",
      header: "종류",
      cell: ({ leaveType }) => LEAVE_TYPE_LABELS[leaveType],
    },
    { id: "days", header: "일수", cell: ({ days }) => days },
    {
      id: "remainingDays",
      header: "잔여",
      cell: ({ remainingDays }) => remainingDays,
    },
    {
      id: "status",
      header: "상태",
      cell: ({ status }) => (
        <Badge variant={STATUS_VARIANTS[status]}>{STATUS_LABELS[status]}</Badge>
      ),
    },
  ];

  function resetDecisionForm() {
    setRejectionReason("");
    setActionError("");
  }

  function handleSelectApproval(requestId: string) {
    if (requestId === selectedId) return;
    setSelectedId(requestId);
    resetDecisionForm();
  }

  function handleChangeFilter(nextFilter: ApprovalFilter) {
    if (nextFilter === filter) return;
    setFilter(nextFilter);
    setPage(0);
    setSelectedId(null);
    resetDecisionForm();
  }

  function handleApprove() {
    if (!selectedApproval || !isPending || isDeciding) return;
    const { requestId, employeeName } = selectedApproval;

    setActionError("");
    approveLeave.mutate(requestId, {
      onSuccess: () => {
        resetDecisionForm();
        setStatusMessage(`${employeeName}님의 연차 신청을 승인했습니다.`);
      },
      onError: (error) =>
        setActionError(
          getDecisionErrorMessage(error, "연차 신청을 승인하지 못했습니다."),
        ),
    });
  }

  function handleReject() {
    const reason = rejectionReason.trim();
    if (!selectedApproval || !isPending || !reason || isDeciding) return;
    const { requestId, employeeName } = selectedApproval;

    setActionError("");
    rejectLeave.mutate(
      { requestId, rejectionReason: reason },
      {
        onSuccess: () => {
          resetDecisionForm();
          setStatusMessage(`${employeeName}님의 연차 신청을 반려했습니다.`);
        },
        onError: (error) =>
          setActionError(
            getDecisionErrorMessage(error, "연차 신청을 반려하지 못했습니다."),
          ),
      },
    );
  }

  const detailFields = selectedApproval && [
    {
      label: "신청자",
      value: [selectedApproval.employeeName, selectedApproval.positionName]
        .filter(Boolean)
        .join(" · "),
    },
    { label: "부서", value: selectedApproval.departmentName },
    {
      label: "기간",
      value: `${formatPeriod(selectedApproval.startDate, selectedApproval.endDate)} (${selectedApproval.days}일)`,
    },
    { label: "종류", value: LEAVE_TYPE_LABELS[selectedApproval.leaveType] },
    { label: "사유", value: selectedApproval.reason },
    {
      label: "잔여 연차",
      value: isPending
        ? `${selectedApproval.remainingDays}일 → 승인 시 ${selectedApproval.remainingDaysAfterApproval}일`
        : `${selectedApproval.remainingDays}일`,
    },
    ...(selectedApproval.approverName
      ? [{ label: "결재자", value: selectedApproval.approverName }]
      : []),
  ];

  return (
    <>
      <PageHeader title="연차 승인함" />
      <SplitLayout
        initialLeftRatio={60}
        leftLabel="연차 신청 목록"
        rightLabel="신청 상세"
        left={
          <>
            <div
              role="group"
              aria-label="신청 상태 필터"
              className="flex flex-wrap gap-2 border-b p-card"
            >
              {FILTERS.map(({ label }) => (
                <Button
                  key={label}
                  type="button"
                  variant={filter === label ? "default" : "outline"}
                  aria-pressed={filter === label}
                  onClick={() => handleChangeFilter(label)}
                >
                  {/* pendingCount는 탭·페이지와 무관한 전체 대기 건수라 어느 탭의 응답이든 그대로 씁니다. */}
                  {label === "대기" && result
                    ? `대기 ${result.pendingCount}`
                    : label}
                </Button>
              ))}
            </div>
            <DataTable
              caption="연차 신청 목록"
              columns={columns}
              data={approvals}
              getRowId={({ requestId }) => requestId}
              emptyMessage={
                approvalsQuery.isPending ? (
                  <span role="status">연차 신청 목록을 불러오는 중입니다.</span>
                ) : approvalsQuery.isError ? (
                  <div className="space-y-2">
                    <p role="alert">연차 신청 목록을 불러오지 못했습니다.</p>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={approvalsQuery.isFetching}
                      onClick={() => void approvalsQuery.refetch()}
                    >
                      다시 시도
                    </Button>
                  </div>
                ) : (
                  "해당 상태의 연차 신청이 없습니다."
                )
              }
            />
            {(page > 0 || totalPages > 1) && (
              <nav
                aria-label="연차 신청 목록 페이지"
                className="flex flex-wrap items-center justify-end gap-2 p-card"
              >
                <Button
                  type="button"
                  variant="outline"
                  disabled={page === 0 || approvalsQuery.isPlaceholderData}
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
                    page + 1 >= totalPages || approvalsQuery.isPlaceholderData
                  }
                  onClick={() => setPage(page + 1)}
                >
                  다음
                </Button>
              </nav>
            )}
          </>
        }
        right={
          <div className="space-y-4 p-card">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-section-title">신청 상세</h2>
              {selectedApproval && (
                <Badge variant={STATUS_VARIANTS[selectedApproval.status]}>
                  {STATUS_LABELS[selectedApproval.status]}
                </Badge>
              )}
            </div>
            {selectedId == null ? (
              <p className="text-muted-foreground">
                {approvals.length > 0
                  ? "목록에서 신청을 선택하세요."
                  : "확인할 신청이 없습니다."}
              </p>
            ) : detailQuery.isPending ? (
              <p role="status" className="text-muted-foreground">
                신청 상세를 불러오는 중입니다.
              </p>
            ) : detailQuery.isError ? (
              <div className="space-y-2">
                <p role="alert">신청 상세를 불러오지 못했습니다.</p>
                <Button
                  type="button"
                  variant="outline"
                  disabled={detailQuery.isFetching}
                  onClick={() => void detailQuery.refetch()}
                >
                  다시 시도
                </Button>
              </div>
            ) : (
              detailFields && (
                <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2">
                  {detailFields.map(({ label, value }) => (
                    <div key={label} className="contents">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className="wrap-break-word">{value}</dd>
                    </div>
                  ))}
                </dl>
              )
            )}
            {isPending && (
              <div className="space-y-2">
                <Label htmlFor="leave-rejection-reason">
                  반려 사유 (반려 시 필수)
                </Label>
                <Textarea
                  id="leave-rejection-reason"
                  rows={3}
                  value={rejectionReason}
                  disabled={isDeciding}
                  onChange={(event) => setRejectionReason(event.target.value)}
                />
              </div>
            )}
            {selectedApproval?.rejectionReason && (
              <dl className="space-y-1">
                <dt className="text-field-label">반려 사유</dt>
                <dd className="wrap-break-word whitespace-pre-wrap">
                  {selectedApproval.rejectionReason}
                </dd>
              </dl>
            )}
            {actionError && (
              <p role="alert" className="text-validation text-destructive">
                {actionError}
              </p>
            )}
            {selectedApproval && (
              <div className="flex flex-wrap justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={!isPending || !rejectionReason.trim() || isDeciding}
                  onClick={handleReject}
                >
                  {rejectLeave.isPending ? "반려 중" : "반려"}
                </Button>
                <Button
                  type="button"
                  disabled={!isPending || isDeciding}
                  onClick={handleApprove}
                >
                  {approveLeave.isPending ? "승인 중" : "승인"}
                </Button>
              </div>
            )}
            <p role="status" className="sr-only">
              {statusMessage}
            </p>
          </div>
        }
      />
    </>
  );
}
