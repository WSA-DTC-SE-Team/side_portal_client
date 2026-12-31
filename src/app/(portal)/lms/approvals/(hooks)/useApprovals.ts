"use client";

import { keepPreviousData, skipToken } from "@tanstack/react-query";
import { useApiGet, useApiPatch } from "@/hooks/useApi";
import type { LeaveType } from "@/app/(portal)/lms/overview/(hooks)/useLeaveOverview";

export type LeaveApprovalStatus =
  "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";

export interface LeaveApprovalItem {
  employeeId: string;
  employeeNo: string;
  employeeName: string;
  departmentName: string;
  requestId: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  status: LeaveApprovalStatus;
  reason: string;
  rejectionReason: string | null;
  remainingDays: number;
  createdAt: string;
  decidedAt: string | null;
  cancelledAt: string | null;
}

export interface LeaveApprovalDetail extends LeaveApprovalItem {
  approverId: string | null;
  approverName: string | null;
  positionName: string;
  remainingDaysAfterApproval: number;
}

interface LeaveApprovalListResponse {
  items: LeaveApprovalItem[];
  page: number;
  size: number;
  totalElements: number;
  // 상태 필터·페이지와 무관한 전체 대기 건수입니다.
  pendingCount: number;
}

interface LeaveApprovalListQuery {
  status?: LeaveApprovalStatus;
  page: number;
}

interface RejectLeaveVariables {
  requestId: string;
  rejectionReason: string;
}

const APPROVAL_ENDPOINT = "/lms/v1/leave-approvals";
const APPROVAL_LIST_KEY = ["lms", "leave-approvals", "list"] as const;
const APPROVAL_DETAIL_KEY = ["lms", "leave-approvals", "detail"] as const;

function approvalEndpoint(requestId: string) {
  return `${APPROVAL_ENDPOINT}/${encodeURIComponent(requestId)}`;
}

/** 연차 결재 목록 조회 훅 */
export function useLeaveApprovals(params: LeaveApprovalListQuery) {
  return useApiGet<LeaveApprovalListResponse>({
    endpoint: APPROVAL_ENDPOINT,
    params,
    queryKey: [...APPROVAL_LIST_KEY, params],
    responseFormat: "wrapped-or-raw",
    placeholderData: keepPreviousData,
  });
}

/** 연차 결재 상세 조회 훅 */
export function useLeaveApprovalDetail(requestId: string | null) {
  return useApiGet<LeaveApprovalDetail>({
    endpoint: requestId ? approvalEndpoint(requestId) : skipToken,
    queryKey: [...APPROVAL_DETAIL_KEY, requestId],
    responseFormat: "wrapped-or-raw",
  });
}

/** 연차 승인 훅 */
export function useApproveLeave() {
  return useApiPatch<unknown, string>({
    endpoint: (requestId) => `${approvalEndpoint(requestId)}/approve`,
    // 신청 ID는 경로에만 들어가며 승인 요청에는 Body가 없습니다.
    getBody: () => undefined,
    responseFormat: "wrapped-or-raw",
    invalidateKeys: [APPROVAL_LIST_KEY, APPROVAL_DETAIL_KEY],
  });
}

/** 연차 반려 훅 */
export function useRejectLeave() {
  return useApiPatch<unknown, RejectLeaveVariables>({
    endpoint: ({ requestId }) => `${approvalEndpoint(requestId)}/reject`,
    getBody: ({ rejectionReason }) => ({ rejectionReason }),
    responseFormat: "wrapped-or-raw",
    invalidateKeys: [APPROVAL_LIST_KEY, APPROVAL_DETAIL_KEY],
  });
}
