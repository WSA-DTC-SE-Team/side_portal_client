"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, User } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/Sidebar";
import { PORTAL_NAVIGATION } from "@/constants/navigation";
import { getPortalSection, isMenuActive } from "@/lib/utils/navigation";
import { cn } from "@/lib/utils/cn";

export function AppHeader() {
  const pathname = usePathname();
  const section = getPortalSection(pathname);
  const hasSidebar = Boolean(section);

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
      <span className="ml-auto flex shrink-0 items-center gap-1.5 text-description text-muted-foreground">
        <User className="size-4" aria-hidden="true" />
        <span className="hidden sm:inline">로그인</span>
      </span>
    </header>
  );
}
