// axios

import axios, { InternalAxiosRequestConfig } from "axios";

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  timeout: 10_000,
});

// 요청 인터셉터
apiClient.interceptors.request.use(
  (config) => {
    return config;
  },
  (error: unknown) => {
    return Promise.reject(error);
  },
);
// 응답 인터셉터
apiClient.interceptors.response.use(
  (response) => response,

  async (error: unknown) => {
    if (!axios.isAxiosError(error)) throw error;

    const config: RetryConfig | undefined = error.config;

    if (
      error.response?.status !== 401 ||
      config?.method?.toLowerCase() !== "get" ||
      config.hasRetriedAfterRefresh
    ) {
      throw error;
    }

    // 재시도한 조회도 401이면 재발급을 반복하지 않습니다.
    config.hasRetriedAfterRefresh = true;
    await refreshSession();

    // 브라우저가 갱신된 쿠키를 다음 요청에 자동으로 싣습니다.
    return apiClient.request(config);
  },
);

// 인증 관련 요청을 위한 axios 인스턴스
export const authClient = axios.create({
  baseURL: "/",
  timeout: 10_000,
});

type RetryConfig = InternalAxiosRequestConfig & {
  hasRetriedAfterRefresh?: boolean; // 재발급 후 재시도 여부
};

let refreshRequest: Promise<void> | undefined;

export function refreshSession() {
  // 다른 조회가 이미 재발급 중이면 같은 결과를 기다립니다.
  refreshRequest ??= authClient
    .post("/auth/v1/refresh")
    .then(() => undefined)
    .finally(() => {
      refreshRequest = undefined;
    });

  return refreshRequest;
}
