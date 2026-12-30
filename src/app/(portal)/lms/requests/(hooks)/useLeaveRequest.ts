/* 연차 신청 커스텀훅 */
"use client";

import { isAxiosError } from "axios";
import {
  LEAVE_BALANCE_QUERY_KEY,
  MY_LEAVE_REQUESTS_QUERY_KEY,
  useLeaveOverview,
  type LeaveType,
} from "@/app/(portal)/lms/overview/(hooks)/useLeaveOverview";
import { useApiPost } from "@/hooks/useApi";

interface LeaveRequestPeriod {
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
}

export interface CreateLeaveRequest extends LeaveRequestPeriod {
  reason: string;
}

interface LeaveRequestPreview {
  days: number;
  availableDays: number;
  availableDaysAfter: number;
}

interface LeaveRequestReceipt {
  requestId: string;
  status: "PENDING";
  days: number;
  createdAt: string;
  createdBy: string | null;
}

export type LeaveRequestFormErrors = Partial<
  Record<"startDate" | "endDate" | "reason", string>
>;

const LEAVE_REQUESTS_ENDPOINT = "/lms/v1/leave-requests";

// 신청 화면에 표시할 오류 메시지를 고르고, 메시지가 없으면 기본 문구를 사용합니다.
export function getLeaveRequestErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError<{ message?: unknown }>(error)) {
    const message = error.response?.data?.message;
    return typeof message === "string" && message.trim() ? message : fallback;
  }

  return error instanceof Error && error.message.trim()
    ? error.message
    : fallback;
}

/** 연차 잔액 조회, 신청 미리보기, 신청 저장을 제공하는 훅 */
export function useLeaveRequest(year: string) {
  const balance = useLeaveOverview(year); //연차 잔액 조회 훅을 사용하여 연차 잔액을 가져옵니다.

  // 신청 가능여부 검증
  const preview = useApiPost<LeaveRequestPreview, LeaveRequestPeriod>({
    endpoint: `${LEAVE_REQUESTS_ENDPOINT}/preview`,
  });

  // 신청 저장
  const create = useApiPost<LeaveRequestReceipt, CreateLeaveRequest>({
    endpoint: LEAVE_REQUESTS_ENDPOINT,
    responseFormat: "wrapped-or-raw",
    invalidateKeys: [LEAVE_BALANCE_QUERY_KEY, MY_LEAVE_REQUESTS_QUERY_KEY],
  });

  return { balance, preview, create };
}
