"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient, authClient, refreshSession } from "@/lib/axios/client";
import { isAxiosError } from "axios";
import type { ApiResponse } from "@/types/api-response";

interface LoginRequest {
  employeeNo: string;
  password: string;
}

interface LoginResponse {
  mustChangePassword: boolean;
}

interface CurrentUser {
  employeeId: string;
  employeeNo: string;
  name: string;
  mustChangePassword: boolean;
  roles: string[];
  permissions: string[];
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

interface PasswordResetResponse {
  employeeId: string;
  employeeNo: string;
  initialPassword: string;
  mustChangePassword: boolean;
}

const CURRENT_USER_QUERY_KEY = ["auth", "me"] as const;

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    gcTime: 0,
    mutationFn: async (request: LoginRequest) => {
      // 서버가 로그인 응답에 HttpOnly 쿠키 두 개를 내려줍니다.
      const { data } = await authClient.post<ApiResponse<LoginResponse>>(
        "/auth/v1/login",
        request,
      );
      if (!data.success) throw new Error(data.message);
      return data.data;
    },
    onSuccess: () => {
      // 이전 세션의 사용자 정보와 업무 데이터를 새 로그인에 사용하지 않습니다.
      queryClient.removeQueries();
    },
  });
}

export function useCurrentUser() {
  return useQuery({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: async ({ signal }) => {
      // /me에서 401이 반환되면 공통 재발급 처리를 거칩니다.
      // 인증 요청의 쿠키 경로를 유지하기 위해 /auth/v1로 조회합니다.
      const { data } = await apiClient.get<{ data: CurrentUser }>(
        "/auth/v1/me",
        { baseURL: "/", signal },
      );

      return data.data;
    },
    refetchOnMount: "always",
    retry: false,
  });
}

export function useChangePassword() {
  const queryClient = useQueryClient();

  return useMutation({
    gcTime: 0,
    mutationFn: async (request: ChangePasswordRequest) => {
      const { data } = await authClient.patch<ApiResponse<null>>(
        "/auth/v1/me/password",
        request,
      );
      if (!data.success) throw new Error(data.message);
    },
    onSuccess: () => {
      // 변경 성공 시 서버가 인증 쿠키를 만료시킵니다.
      queryClient.clear();
    },
  });
}

export function useResetEmployeePassword() {
  return useMutation({
    gcTime: 0,
    mutationFn: async (employeeId: string) => {
      const { data } = await authClient.post<
        ApiResponse<PasswordResetResponse>
      >(`/auth/v1/accounts/${encodeURIComponent(employeeId)}/password-reset`);
      if (!data.success) throw new Error(data.message);
      return data.data;
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      try {
        await authClient.post("/auth/v1/logout");
        return;
      } catch (error) {
        if (!isAxiosError(error) || error.response?.status !== 401) {
          throw error;
        }
      }
      await refreshSession(); // 세션 재발급 후 로그아웃 요청을 재시도합니다.
      await authClient.post("/auth/v1/logout");
    },
    onSuccess: () => {
      // 다음 로그인에서 이전 사원의 조회 결과가 보이지 않게 비웁니다.
      queryClient.clear();
    },
  });
}
