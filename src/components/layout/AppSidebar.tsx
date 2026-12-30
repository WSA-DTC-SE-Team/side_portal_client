"use client";

import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  useSidebar,
} from "@/components/ui/Sidebar";
import { PortalNavigation } from "@/components/layout/PortalNavigation";
import { getPortalSection } from "@/lib/utils/navigation";

export function AppSidebar() {
  const pathname = usePathname();
  const section = getPortalSection(pathname);
  const { isMobile } = useSidebar();

  return (
    <Sidebar
      collapsible="icon"
      className="lg:top-header lg:h-[calc(100dvh-var(--header-height))]"
    >
      <SidebarHeader className="px-4 py-5 lg:hidden">
        <span className="font-semibold text-foreground">Mini Portal</span>
      </SidebarHeader>
      <SidebarContent className="py-3">
        <SidebarGroup>
          {!isMobile && <SidebarGroupLabel>{section?.title}</SidebarGroupLabel>}
          {/* 경로가 바뀌면 현재 영역을 펼친 상태로 시작합니다. */}
          <PortalNavigation key={pathname} section={section} />
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
