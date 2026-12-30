"use client";

import {
    isServer,
    QueryClient,
    QueryClientProvider,
} from "@tanstack/react-query";
import type { ReactNode } from "react";

function createQueryClient() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                staleTime: 60_000,
                retry: false,
            },
            mutations: {
                retry: false,
            },
        },
    });
}

let browserQueryClient: QueryClient | undefined;

function getQueryClient() {
    // 서버에서는 요청 간 캐시가 공유되지 않도록 새로 생성합니다.
    if (isServer) {
        return createQueryClient();
    }

    // 브라우저에서는 렌더링이 반복되어도 같은 캐시를 사용합니다.
    browserQueryClient ??= createQueryClient();

    return browserQueryClient;
}

export function QueryProvider({ children }: { children: ReactNode }) {
    return (
        <QueryClientProvider client={getQueryClient()}>
            {children}
        </QueryClientProvider>
    );
}