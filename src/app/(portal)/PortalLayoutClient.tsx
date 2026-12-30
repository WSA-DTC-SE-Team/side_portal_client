"use client";

import { useEffect, type ReactNode } from "react";
import { isAxiosError } from "axios";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/layout/AppHeader";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { PageContainer } from "@/components/layout/PageContainer";
import { SidebarProvider } from "@/components/ui/Sidebar";
import { Button } from "@/components/ui/Button";
import { useCurrentUser } from "@/features/auth/useAuth";

interface PortalLayoutClientProps {
  children: ReactNode;
}

export function PortalLayoutClient({ children }: PortalLayoutClientProps) {
  const router = useRouter();
  const currentUser = useCurrentUser();
  const needsLogin =
    currentUser.isFetchedAfterMount &&
    isAxiosError(currentUser.error) &&
    currentUser.error.response?.status === 401;
  const needsPasswordChange =
    currentUser.isFetchedAfterMount &&
    currentUser.isSuccess &&
    currentUser.data.mustChangePassword;

  useEffect(() => {
    if (!needsLogin && !needsPasswordChange) return;

    const { pathname, search, hash } = window.location;
    const params = new URLSearchParams({ next: `${pathname}${search}${hash}` });
    const destination = needsLogin ? "/login" : "/change-password";
    router.replace(`${destination}?${params}`);
  }, [needsLogin, needsPasswordChange, router]);

  if (
    currentUser.isPending ||
    !currentUser.isFetchedAfterMount ||
    needsLogin ||
    needsPasswordChange
  ) {
    return (
      <main className="grid min-h-dvh place-items-center p-page">
        <p role="status" className="text-muted-foreground">
          {needsLogin
            ? "로그인 화면으로 이동 중"
            : needsPasswordChange
              ? "비밀번호 변경 화면으로 이동 중"
              : "로그인 상태 확인 중"}
        </p>
      </main>
    );
  }

  if (currentUser.isError) {
    return (
      <main className="grid min-h-dvh place-items-center p-page">
        <div className="space-y-3 text-center">
          <h1 className="text-section-title">로그인 상태를 확인할 수 없어요</h1>
          <Button
            variant="outline"
            disabled={currentUser.isFetching}
            onClick={() => void currentUser.refetch()}
          >
            {currentUser.isFetching ? "확인 중" : "다시 시도"}
          </Button>
        </div>
      </main>
    );
  }

  return (
    <SidebarProvider className="flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-surface focus:p-3 focus:ring-2 focus:ring-ring"
      >
        본문으로 이동
      </a>
      <AppHeader userName={currentUser.data.name} />
      <div className="flex min-w-0 flex-1">
        <AppSidebar />
        <PageContainer>{children}</PageContainer>
      </div>
    </SidebarProvider>
  );
}
