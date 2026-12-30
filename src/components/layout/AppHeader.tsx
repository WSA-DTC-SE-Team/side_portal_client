"use client";

import Link from "next/link";
import { Building2, KeyRound, UserRound } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/Sidebar";
import { PORTAL_NAVIGATION } from "@/constants/navigation";
import { getPortalSection, isMenuActive } from "@/lib/utils/navigation";
import { cn } from "@/lib/utils/cn";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { useLogout } from "@/features/auth/useAuth";

interface AppHeaderProps {
  userName: string;
}

export function AppHeader({ userName }: AppHeaderProps) {
  const pathname = usePathname();
  const section = getPortalSection(pathname);
  const hasSidebar = Boolean(section);

  const router = useRouter();
  const logout = useLogout();

  function handleLogout() {
    logout.mutate(undefined, {
      onSuccess: () => router.replace("/login"),
    });
  }

  return (
    <header className="sticky top-0 z-30 flex h-header shrink-0 items-center gap-3 border-b bg-surface px-page">
      <SidebarTrigger
        className={cn("size-10 shrink-0", !hasSidebar && "lg:hidden")}
      />
      <Link
        href="/dashboard"
        className="flex min-w-0 shrink-0 items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Mini Portal 대시보드"
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Building2 className="size-4" aria-hidden="true" />
        </span>
        <span className="truncate text-base font-semibold tracking-tight">
          Mini Portal
        </span>
      </Link>
      <nav
        aria-label="상위 메뉴"
        className="ml-5 hidden h-full items-center gap-1 lg:flex"
      >
        {PORTAL_NAVIGATION.map(({ title, href }) => {
          const isActive = isMenuActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={
                isActive ? (pathname === href ? "page" : "true") : undefined
              }
              className={cn(
                "flex h-full items-center border-b-2 border-transparent px-4 font-medium text-muted-foreground outline-none hover:bg-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                isActive && "border-primary text-primary",
              )}
            >
              {title}
            </Link>
          );
        })}
      </nav>
      <div className="relative ml-auto flex min-w-0 items-center gap-2 sm:gap-3">
        {/* 사용자 정보 */}
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
            <UserRound
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
          </div>
          <span
            className="min-w-0 truncate text-sm font-semibold text-foreground"
            title={userName}
          >
            {userName}
          </span>
        </div>

        {/* 구분선 */}
        <div className="h-4 w-px shrink-0 bg-border" />

        <Button asChild variant="ghost" size="icon" className="size-8 shrink-0">
          <Link
            href={{ pathname: "/change-password", query: { next: pathname } }}
            aria-label="비밀번호 변경"
            title="비밀번호 변경"
          >
            <KeyRound aria-hidden="true" />
          </Link>
        </Button>

        {/* 로그아웃 */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 shrink-0 gap-1.5 px-1.5 text-xs font-normal text-muted-foreground hover:text-foreground"
          disabled={logout.isPending}
          onClick={handleLogout}
          aria-label={logout.isPending ? "로그아웃 중" : "로그아웃"}
          title="로그아웃"
        >
          <span className="hidden sm:inline">
            {logout.isPending ? "로그아웃 중" : "로그아웃"}
          </span>
        </Button>

        {/* 로그아웃 실패 메시지 */}
        {logout.isError && (
          <span
            role="alert"
            className="absolute right-0 top-full mt-2 w-max rounded-md border bg-surface px-3 py-2 text-validation text-destructive shadow-sm"
          >
            로그아웃에 실패했어요. 다시 시도해 주세요.
          </span>
        )}
      </div>
    </header>
  );
}
