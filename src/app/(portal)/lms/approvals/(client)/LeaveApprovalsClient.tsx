"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable, type DataTableColumn } from "@/components/shared/DataTable";
import { SplitLayout } from "@/components/shared/SplitLayout";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import { Textarea } from "@/components/ui/Textarea";

const FILTERS = ["대기", "승인", "반려", "전체"] as const;
type ApprovalFilter = (typeof FILTERS)[number];
type ApprovalStatus = Exclude<ApprovalFilter, "전체">;

interface LeaveApproval {
  id: string;
  requestedOn: string;
  employeeName: string;
  grade: string;
  period: string;
  leaveType: string;
  days: number;
  remainingDays: number;
  reason: string;
  status: ApprovalStatus;
  rejectionReason?: string;
}

const STATUS_VARIANTS = {
  대기: "warning",
  승인: "success",
  반려: "destructive",
} as const;

// 화면 동작을 확인하기 위한 샘플이며, 처리 결과는 현재 화면에서만 유지됩니다.
const SAMPLE_APPROVALS: LeaveApproval[] = [
  {
    id: "1",
    requestedOn: "12-21",
    employeeName: "김민지",
    grade: "대리",
    period: "12-30 ~ 12-31",
    leaveType: "연차",
    days: 2,
    remainingDays: 8,
    reason: "가족 일정",
    status: "대기",
  },
  {
    id: "2",
    requestedOn: "12-22",
    employeeName: "이준호",
    grade: "사원",
    period: "12-30",
    leaveType: "오후 반차",
    days: 0.5,
    remainingDays: 12,
    reason: "개인 일정",
    status: "대기",
  },
];

export function LeaveApprovalsClient() {
  const [approvals, setApprovals] = useState(SAMPLE_APPROVALS);
  const [filter, setFilter] = useState<ApprovalFilter>("대기");
  const [selectedId, setSelectedId] = useState<string | null>(
    SAMPLE_APPROVALS[0].id,
  );
  const [rejectionReason, setRejectionReason] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const pendingCount = approvals.filter(
    ({ status }) => status === "대기",
  ).length;
  const visibleApprovals = approvals.filter(
    ({ status }) => filter === "전체" || filter === status,
  );
  const selectedApproval = approvals.find(({ id }) => id === selectedId);
  const isPending = selectedApproval?.status === "대기";

  const columns: DataTableColumn<LeaveApproval>[] = [
    {
      id: "requestedOn",
      header: "신청일",
      cell: ({ requestedOn }) => requestedOn,
    },
    {
      id: "employeeName",
      header: "신청자",
      cell: ({ id, employeeName }) => (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-pressed={id === selectedApproval?.id}
          className="-mx-2 px-2 aria-pressed:bg-primary-soft aria-pressed:text-primary-soft-foreground"
          onClick={() => handleSelectApproval(id)}
        >
          {employeeName}
        </Button>
      ),
    },
    { id: "period", header: "기간", cell: ({ period }) => period },
    { id: "leaveType", header: "종류", cell: ({ leaveType }) => leaveType },
    { id: "days", header: "일수", cell: ({ days }) => days },
    {
      id: "remainingDays",
      header: "잔여",
      cell: ({ remainingDays }) => remainingDays,
    },
  ];

  function handleSelectApproval(id: string) {
    if (id === selectedApproval?.id) return;
    setSelectedId(id);
    setRejectionReason("");
  }

  function handleChangeFilter(nextFilter: ApprovalFilter) {
    if (nextFilter === filter) return;
    setFilter(nextFilter);
    setSelectedId(null);
    setRejectionReason("");
  }

  function handleDecision(status: Exclude<ApprovalStatus, "대기">) {
    const reason = rejectionReason.trim();
    if (!selectedApproval || !isPending || (status === "반려" && !reason))
      return;

    setApprovals((currentApprovals) =>
      currentApprovals.map((approval) =>
        approval.id === selectedApproval.id
          ? {
              ...approval,
              status,
              rejectionReason: status === "반려" ? reason : undefined,
            }
          : approval,
      ),
    );
    setRejectionReason("");
    setStatusMessage(
      `${selectedApproval.employeeName}님의 샘플 신청을 ${status}했습니다.`,
    );
  }

  const remainingDaysAfterApproval =
    selectedApproval && selectedApproval.remainingDays - selectedApproval.days;
  const detailFields = selectedApproval && [
    {
      label: "신청자",
      value: `${selectedApproval.employeeName} · ${selectedApproval.grade}`,
    },
    {
      label: "기간",
      value: `${selectedApproval.period} (${selectedApproval.days}일)`,
    },
    { label: "종류", value: selectedApproval.leaveType },
    { label: "사유", value: selectedApproval.reason },
    {
      label: "잔여 연차",
      value: isPending
        ? `${selectedApproval.remainingDays}일 → 승인 시 ${remainingDaysAfterApproval}일`
        : `${selectedApproval.status === "승인" ? remainingDaysAfterApproval : selectedApproval.remainingDays}일`,
    },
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
              {FILTERS.map((option) => (
                <Button
                  key={option}
                  type="button"
                  variant={filter === option ? "default" : "outline"}
                  aria-pressed={filter === option}
                  onClick={() => handleChangeFilter(option)}
                >
                  {option === "대기" ? `대기 ${pendingCount}` : option}
                </Button>
              ))}
            </div>
            <DataTable
              caption="연차 신청 목록"
              columns={columns}
              data={visibleApprovals}
              getRowId={({ id }) => id}
              emptyMessage="해당 상태의 연차 신청이 없습니다."
            />
          </>
        }
        right={
          <div className="space-y-4 p-card">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-section-title">신청 상세</h2>
              {selectedApproval && (
                <Badge variant={STATUS_VARIANTS[selectedApproval.status]}>
                  {selectedApproval.status}
                </Badge>
              )}
            </div>
            {detailFields ? (
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2">
                {detailFields.map(({ label, value }) => (
                  <div key={label} className="contents">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="wrap-break-word">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-muted-foreground">
                {visibleApprovals.length > 0
                  ? "목록에서 신청을 선택하세요."
                  : "확인할 신청이 없습니다."}
              </p>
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
            {selectedApproval && (
              <div className="flex flex-wrap justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={!isPending || !rejectionReason.trim()}
                  onClick={() => handleDecision("반려")}
                >
                  반려
                </Button>
                <Button
                  type="button"
                  disabled={!isPending}
                  onClick={() => handleDecision("승인")}
                >
                  승인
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
