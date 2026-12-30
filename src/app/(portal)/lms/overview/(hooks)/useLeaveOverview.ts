/* 내 연차 커스텀 훅 */
"use client";

import { skipToken, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useApiGet, useApiPatch } from "@/hooks/useApi";

export type LeaveType = "FULL" | "AM" | "PM";

interface LeaveBalance {
  year: number;
  grantedDays: number;
  usedDays: number;
  pendingDays: number;
  remainingDays: number;
  availableDays: number;
}

export const LEAVE_BALANCE_QUERY_KEY = ["leave-request", "balance"] as const;
export const MY_LEAVE_REQUESTS_QUERY_KEY = ["leave-requests", "me"] as const;
const LEAVE_REQUEST_DETAIL_QUERY_KEY = ["leave-requests", "detail"] as const;

// 404 응답 중 연차 잔액이 등록되지 않은 경우를 판별합니다.
export function isLeaveBalanceNotFound(error: unknown) {
  return (
    isAxiosError<{ errorCode?: string }>(error) &&
    error.response?.status === 404 &&
    error.response.data?.errorCode === "LMS_BALANCE_NOT_FOUND"
  );
}

/** 나의 연차 현황을 조회하는 훅 */
export function useLeaveOverview(year: string) {
  return useApiGet<LeaveBalance>({
    endpoint: "/lms/v1/leave-balances/me",
    params: { year },
    queryKey: [...LEAVE_BALANCE_QUERY_KEY, year],
  });
}

export type LeaveRequestStatus =
  "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";

interface LeaveRequestsListQuery {
  year: number;
  status?: LeaveRequestStatus;
  page: number;
  size: number;
}

export interface LeaveRequestListItem {
  requestId: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  status: LeaveRequestStatus;
  reason: string;
  approverName: string | null;
  rejectionReason: string | null;
  createdAt: string;
}

export interface LeaveRequestDetail extends LeaveRequestListItem {
  approverId: string | null;
  createdBy: string | null;
  updatedAt: string;
  updatedBy: string | null;
  decidedAt: string | null;
  decidedBy: string | null;
  cancelledAt: string | null;
}

interface LeaveRequestsListResponse {
  items: LeaveRequestListItem[];
  page: number;
  size: number;
  totalElements: number;
}

/** 연차 신청 내역을 조회하는 훅 */
export function useLeaveRequestsList(params: LeaveRequestsListQuery) {
  return useApiGet<LeaveRequestsListResponse>({
    endpoint: "/lms/v1/leave-requests/me",
    params,
    queryKey: [...MY_LEAVE_REQUESTS_QUERY_KEY, params],
    responseFormat: "wrapped-or-raw",
    validateData: (data) => {
      if (
        !Array.isArray(data?.items) ||
        !Number.isInteger(data.size) ||
        data.size < 1 ||
        !Number.isInteger(data.totalElements) ||
        data.totalElements < 0
      ) {
        throw new Error("연차 신청 목록 응답 형식이 올바르지 않습니다.");
      }
    },
  });
}

/** 연차 신청 내역의 상세를 조회하는 훅 */
export function useLeaveRequestDetail(requestId: string | null | undefined) {
  return useApiGet<LeaveRequestDetail>({
    endpoint: requestId
      ? `/lms/v1/leave-requests/${encodeURIComponent(requestId)}`
      : skipToken,
    queryKey: [...LEAVE_REQUEST_DETAIL_QUERY_KEY, requestId],
    responseFormat: "wrapped-or-raw",
    validateData: (detail) => {
      if (detail?.requestId !== requestId) {
        throw new Error("연차 신청 상세 응답 형식이 올바르지 않습니다.");
      }
    },
  });
}

/** 승인 대기 상태인 본인의 연차 신청을 취소하는 훅 */
export function useCancelLeaveRequest() {
  const queryClient = useQueryClient();

  return useApiPatch<unknown, string>({
    endpoint: (requestId) =>
      `/lms/v1/leave-requests/${encodeURIComponent(requestId)}/cancel`,
    getBody: () => undefined,
    responseFormat: "wrapped-or-raw",
    invalidateKeys: [LEAVE_BALANCE_QUERY_KEY, MY_LEAVE_REQUESTS_QUERY_KEY],
    onSuccess: (_data, requestId) => {
      void queryClient.invalidateQueries({
        queryKey: [...LEAVE_REQUEST_DETAIL_QUERY_KEY, requestId],
      });
    },
  });
}
