import type { ReactNode } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { PageContainer } from "@/components/layout/PageContainer";
import { SidebarProvider } from "@/components/ui/Sidebar";

export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider className="flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-surface focus:p-3 focus:ring-2 focus:ring-ring"
      >
        본문으로 이동
      </a>
      <AppHeader />
      <div className="flex min-w-0 flex-1">
        <AppSidebar />
        <PageContainer>{children}</PageContainer>
      </div>
    </SidebarProvider>
  );
}
