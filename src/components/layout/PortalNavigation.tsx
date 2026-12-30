"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { PORTAL_NAVIGATION, type PortalSection } from "@/constants/navigation";
import { isMenuActive } from "@/lib/utils/navigation";
import { cn } from "@/lib/utils/cn";
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "@/components/ui/Sidebar";

interface PortalNavigationProps {
  section?: PortalSection;
}

export function PortalNavigation({ section }: PortalNavigationProps) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const [expandedSection, setExpandedSection] = useState<string | null>(
    section?.href ?? null,
  );
  const menuId = useId();
  // 세부 메뉴가 없는 대시보드는 자기 자신을 표시해 사이드바를 유지합니다.
  const desktopItems = section?.children.length
    ? section.children
    : section
      ? [section]
      : [];

  if (!isMobile) {
    return (
      <nav aria-label={`${section?.title ?? "업무"} 세부 메뉴`}>
        <SidebarMenu>
          {desktopItems.map(({ title, href, icon: Icon }) => {
            const isActive = isMenuActive(pathname, href);
            return (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  tooltip={title}
                  className="h-10 gap-3 group-data-[collapsible=icon]:mx-auto"
                >
                  <Link
                    href={href}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <Icon aria-hidden="true" />
                    <span>{title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </nav>
    );
  }

  return (
    <nav aria-label="전체 메뉴">
      <SidebarMenu>
        {PORTAL_NAVIGATION.map(
          ({ title, href, icon: Icon, children }, index) => {
            const isActive = isMenuActive(pathname, href);
            const isExpanded = expandedSection === href;
            const submenuId = `${menuId}-${index}`;
            return (
              <SidebarMenuItem key={href}>
                {children.length ? (
                  <>
                    {/* 대분류는 펼침만 제어하고 실제 페이지 이동은 소분류 링크가 담당합니다. */}
                    <SidebarMenuButton
                      isActive={isActive}
                      aria-expanded={isExpanded}
                      aria-controls={submenuId}
                      onClick={() =>
                        setExpandedSection(isExpanded ? null : href)
                      }
                      className="h-11 gap-3"
                    >
                      <Icon aria-hidden="true" />
                      <span>{title}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={cn("ml-auto", isExpanded && "rotate-180")}
                      />
                    </SidebarMenuButton>
                    <ul
                      id={submenuId}
                      hidden={!isExpanded}
                      className="my-1 ml-4 space-y-1 border-l pl-3"
                    >
                      {children.map((item) => {
                        const isChildActive = isMenuActive(pathname, item.href);
                        return (
                          <li key={item.href}>
                            <SidebarMenuButton
                              asChild
                              isActive={isChildActive}
                              className="h-11"
                            >
                              <Link
                                href={item.href}
                                aria-current={
                                  isChildActive ? "page" : undefined
                                }
                                onClick={() => setOpenMobile(false)}
                              >
                                <span>{item.title}</span>
                              </Link>
                            </SidebarMenuButton>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                ) : (
                  <SidebarMenuButton
                    asChild
                    isActive={isActive}
                    className="h-11 gap-3"
                  >
                    <Link
                      href={href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setOpenMobile(false)}
                    >
                      <Icon aria-hidden="true" />
                      <span>{title}</span>
                    </Link>
                  </SidebarMenuButton>
                )}
              </SidebarMenuItem>
            );
          },
        )}
      </SidebarMenu>
    </nav>
  );
}
