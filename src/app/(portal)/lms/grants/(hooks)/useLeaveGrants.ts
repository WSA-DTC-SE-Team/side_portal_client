"use client";

import { LEAVE_BALANCE_QUERY_KEY } from "@/app/(portal)/lms/overview/(hooks)/useLeaveOverview";
import { useApiGet, useApiPut } from "@/hooks/useApi";

interface LeaveBalanceDays<Days = number> {
  grantedDays: Days;
  usedDays: Days;
  pendingDays: Days;
  remainingDays: Days;
  availableDays: Days;
}

export interface LeaveGrantRow extends LeaveBalanceDays<number | null> {
  employeeId: string;
  employeeNo: string;
  employeeName: string;
  departmentName: string | null;
  hireDate: string | null;
  year: number;
  grantedBy: string | null;
}

interface LeaveGrantsQuery {
  year: number;
  departmentId?: string;
  keyword?: string;
  page: number;
  size: number;
}

interface LeaveGrantsPage {
  items: LeaveGrantRow[];
  page: number;
  size: number;
  totalElements: number;
}

interface BulkLeaveGrantRequest {
  year: number;
  employeeIds: string[];
  grantedDays: number;
}

interface BulkLeaveGrantResponse {
  items: {
    employeeId: string;
    result: "CREATED" | "UPDATED";
    balance: LeaveBalanceDays & { year: number };
    grantedBy: string | null;
    createdAt: string | null;
    createdBy: string | null;
    updatedAt: string | null;
    updatedBy: string | null;
  }[];
}

const LEAVE_GRANTS_ENDPOINT = "/lms/v1/leave-balances";
const LEAVE_GRANTS_QUERY_KEY = ["lms", "leave-balances", "list"] as const;

export function useLeaveGrants(params: LeaveGrantsQuery) {
  return useApiGet<LeaveGrantsPage>({
    endpoint: LEAVE_GRANTS_ENDPOINT,
    params,
    queryKey: [...LEAVE_GRANTS_QUERY_KEY, params],
    validateData: (data) => {
      if (
        !Array.isArray(data?.items) ||
        !Number.isInteger(data.size) ||
        data.size < 1 ||
        !Number.isInteger(data.totalElements) ||
        data.totalElements < 0
      ) {
        throw new Error("연차 발생 목록 응답 형식이 올바르지 않습니다.");
      }
    },
  });
}

export function useBulkLeaveGrant() {
  return useApiPut<BulkLeaveGrantResponse, BulkLeaveGrantRequest>({
    endpoint: ({ year }) => `${LEAVE_GRANTS_ENDPOINT}/years/${year}`,
    getBody: ({ employeeIds, grantedDays }) => ({ employeeIds, grantedDays }),
    invalidateKeys: [LEAVE_GRANTS_QUERY_KEY, LEAVE_BALANCE_QUERY_KEY],
  });
}
