"use client";

import { isAxiosError } from "axios";
import { create } from "zustand";

// 화면 테스트용 오류 알림입니다. 개발 중 API 오류를 바로 확인하기 위해 추가했으며,
// 운영에서 사용자에게 보여줄 오류 안내는 화면별로 따로 정리해야 합니다.

export interface ErrorToast {
  id: number;
  status?: number;
  errorCode?: string;
  message: string;
  request?: string;
}

type ErrorToastInput = Omit<ErrorToast, "id">;

interface ErrorToastState {
  toasts: ErrorToast[];
  showError: (toast: ErrorToastInput) => void;
  dismissError: (id: number) => void;
}

export const ERROR_TOAST_DURATION = 3_500;
// 연속 오류가 화면을 덮지 않도록 최근 알림만 남깁니다.
const MAX_TOASTS = 5;

let nextToastId = 0;

export const useErrorToastStore = create<ErrorToastState>()((set, get) => ({
  toasts: [],
  showError: (toast) => {
    const id = ++nextToastId;
    set(({ toasts }) => ({
      toasts: [...toasts, { ...toast, id }].slice(-MAX_TOASTS),
    }));
    setTimeout(() => get().dismissError(id), ERROR_TOAST_DURATION);
  },
  dismissError: (id) =>
    set(({ toasts }) => ({
      toasts: toasts.filter((toast) => toast.id !== id),
    })),
}));

// 서버 오류 응답 예: { success: false, errorCode: "LMS_ACCESS_DENIED", message: "접근 권한이 없습니다.", data: null, traceId: null }
interface ApiErrorBody {
  errorCode?: string;
  message?: string;
}

/** 요청 오류를 알림에 표시할 값으로 변환합니다. */
export function toErrorToast(error: unknown): ErrorToastInput {
  if (isAxiosError<ApiErrorBody>(error)) {
    const { config, response } = error;
    const method = config?.method?.toUpperCase();
    const url = config?.url;

    return {
      status: response?.status,
      errorCode: response?.data?.errorCode ?? error.code,
      message:
        response?.data?.message ??
        (response ? error.message : "서버에 연결하지 못했습니다."),
      request: method && url ? `${method} ${url}` : url,
    };
  }

  return {
    message: error instanceof Error ? error.message : "알 수 없는 오류입니다.",
  };
}

/** 오류 알림을 띄웁니다. 로그인 만료(401)는 로그인 화면 이동으로 처리하므로 제외합니다. */
export function notifyError(error: unknown) {
  if (isAxiosError(error) && error.response?.status === 401) return;
  useErrorToastStore.getState().showError(toErrorToast(error));
}
