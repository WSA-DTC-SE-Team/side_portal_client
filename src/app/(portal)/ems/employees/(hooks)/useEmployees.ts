"use client";

import { skipToken, useQueryClient } from "@tanstack/react-query";
import { useApiGet, useApiPatch, useApiPost } from "@/hooks/useApi";

export interface EmployeeResponse {
  id: string;
  employeeNo: string;
  name: string;
  departmentId: string;
  departmentName: string;
  positionId: string;
  positionName: string;
  hireDate: string;
  active: boolean;
  resignedAt: string | null;
  roles: string[];
  createdAt: string;
  updatedAt: string;
}

interface PageResponse<Item> {
  items: Item[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export type EmployeeListResponse = PageResponse<EmployeeResponse>;

export interface CreateEmployeeRequest {
  name: string;
  departmentId: string;
  positionId: string;
  hireDate: string;
}

export interface CreateEmployeeResponse extends EmployeeResponse {
  initialPassword: string;
  mustChangePassword: boolean;
}

type UpdateEmployeeBody = CreateEmployeeRequest;

type EmployeeId = EmployeeResponse["id"];

export interface EmployeeOption {
  id: string;
  name: string;
}

export interface DepartmentTreeResponse extends EmployeeOption {
  children: DepartmentTreeResponse[];
}

interface PositionResponse extends EmployeeOption {
  active: boolean;
}

interface UpdateEmployeeRequest<Body> {
  id: EmployeeId;
  body: Body;
}

const EMPLOYEES_ENDPOINT = "/ems/v1/employees";
const EMPLOYEE_LIST_KEY = ["ems", "employees", "list"] as const;

function employeeDetailKey(id: EmployeeId | null | undefined) {
  return ["ems", "employees", "detail", id ?? null] as const;
}

function employeeEndpoint(id: EmployeeId) {
  return `${EMPLOYEES_ENDPOINT}/${encodeURIComponent(id)}`;
}

/** 사원 목록 조회 훅 */
export function useEmployees(params?: object) {
  return useApiGet<EmployeeListResponse>({
    endpoint: EMPLOYEES_ENDPOINT,
    params,
    queryKey: [...EMPLOYEE_LIST_KEY, params],
    responseFormat: "wrapped-or-raw",
  });
}

/** 사원 상세 조회 훅 */
export function useEmployeeDetail(id: EmployeeId | null | undefined) {
  return useApiGet<EmployeeResponse>({
    endpoint: id == null || id === "" ? skipToken : employeeEndpoint(id),
    queryKey: employeeDetailKey(id),
    responseFormat: "wrapped-or-raw",
  });
}

/** 사원 등록 훅 */
export function useCreateEmployee() {
  return useApiPost<CreateEmployeeResponse, CreateEmployeeRequest>({
    endpoint: EMPLOYEES_ENDPOINT,
    responseFormat: "wrapped-or-raw",
    invalidateKeys: [EMPLOYEE_LIST_KEY],
    gcTime: 0,
  });
}
// 부서 조회 훅
export function useEmployeeDepartments() {
  return useApiGet<DepartmentTreeResponse[]>({
    endpoint: "/ems/v1/departments/tree",
    queryKey: ["ems", "departments", "tree"],
    responseFormat: "wrapped-or-raw",
  });
}

// 직급 조회 훅
export function useEmployeePositions() {
  const params = { size: 100 };

  return useApiGet<PageResponse<PositionResponse>>({
    endpoint: "/ems/v1/positions",
    params,
    queryKey: ["ems", "positions", "list", params],
    responseFormat: "wrapped-or-raw",
  });
}

/** 사원 수정 훅 */
export function useUpdateEmployee() {
  const queryClient = useQueryClient();

  return useApiPatch<unknown, UpdateEmployeeRequest<UpdateEmployeeBody>>({
    endpoint: ({ id }) => employeeEndpoint(id),
    getBody: ({ body }) => body,
    responseFormat: "wrapped-or-raw",
    invalidateKeys: [EMPLOYEE_LIST_KEY],
    onSuccess: (_data, { id }) => {
      void queryClient.invalidateQueries({ queryKey: employeeDetailKey(id) });
    },
  });
}

/** 사원 퇴사 훅 */
export function useResignEmployee<Response = unknown>() {
  const queryClient = useQueryClient();

  return useApiPost<Response, EmployeeId>({
    endpoint: (id) => `${employeeEndpoint(id)}/resign`,
    // 사원 ID는 경로에만 들어가며 퇴사 요청에는 Body가 없습니다.
    getBody: () => undefined,
    responseFormat: "wrapped-or-raw",
    invalidateKeys: [EMPLOYEE_LIST_KEY],
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({ queryKey: employeeDetailKey(id) });
    },
  });
}
