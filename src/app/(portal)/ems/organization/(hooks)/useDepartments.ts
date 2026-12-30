"use client";

import { skipToken, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import {
  useApiDelete,
  useApiGet,
  useApiPatch,
  useApiPost,
} from "@/hooks/useApi";
import type { EmployeeListResponse } from "@/app/(portal)/ems/employees/(hooks)/useEmployees";

export interface CreateDepartmentRequest {
  code: string;
  name: string;
  parentId: string | null;
  sortOrder: number;
}

export type UpdateDepartmentRequest = Partial<
  Omit<CreateDepartmentRequest, "code"> & { leaderId: string | null }
>;

export interface DepartmentResponse extends CreateDepartmentRequest {
  id: string;
  leaderId: string | null;
}

export interface DepartmentTreeResponse extends DepartmentResponse {
  children: DepartmentTreeResponse[];
}

const DEPARTMENTS_ENDPOINT = "/ems/v1/departments";
const TREE_KEY = ["ems", "departments", "tree"] as const;

function departmentDetailKey(id: string | null) {
  return ["ems", "departments", "detail", id] as const;
}

function departmentEndpoint(id: string) {
  return `${DEPARTMENTS_ENDPOINT}/${encodeURIComponent(id)}`;
}

export function useDepartmentTree() {
  return useApiGet<DepartmentTreeResponse[]>({
    endpoint: `${DEPARTMENTS_ENDPOINT}/tree`,
    queryKey: TREE_KEY,
    responseFormat: "wrapped-or-raw",
  });
}

export function useDepartmentDetail(id: string | null) {
  return useApiGet<DepartmentResponse>({
    endpoint: id ? departmentEndpoint(id) : skipToken,
    queryKey: departmentDetailKey(id),
    responseFormat: "wrapped-or-raw",
  });
}

export function useDepartmentMembers(id: string | null, page: number) {
  const params = { departmentId: id, page };

  return useApiGet<EmployeeListResponse>({
    endpoint: id ? "/ems/v1/employees" : skipToken,
    params,
    queryKey: ["ems", "employees", "list", params],
    responseFormat: "wrapped-or-raw",
  });
}

export function useCreateDepartment() {
  const queryClient = useQueryClient();

  return useApiPost<DepartmentResponse, CreateDepartmentRequest>({
    endpoint: DEPARTMENTS_ENDPOINT,
    invalidateKeys: [TREE_KEY],
    onSuccess: (department) => {
      queryClient.setQueryData(departmentDetailKey(department.id), department);
    },
  });
}

export function useUpdateDepartment() {
  const queryClient = useQueryClient();

  return useApiPatch<
    DepartmentResponse,
    { id: string; body: UpdateDepartmentRequest }
  >({
    endpoint: ({ id }) => departmentEndpoint(id),
    getBody: ({ body }) => body,
    invalidateKeys: [TREE_KEY],
    onSuccess: (department) => {
      queryClient.setQueryData(departmentDetailKey(department.id), department);
    },
  });
}

export function useDeleteDepartment() {
  const queryClient = useQueryClient();

  return useApiDelete<null, string>({
    endpoint: departmentEndpoint,
    getBody: () => undefined,
    invalidateKeys: [TREE_KEY],
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: departmentDetailKey(id) });
    },
  });
}

export function getDepartmentErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError<{ message?: unknown }>(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string" && message.trim()) return message;
  }

  return fallback;
}
