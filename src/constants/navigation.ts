import {
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  Users,
  CalendarCheck,
  FileText,
  ListChecks,
  Network,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface PortalMenuItem {
  title: string;
  href: string;
  icon: LucideIcon;
  description: string;
}

export interface PortalSection extends PortalMenuItem {
  children: readonly PortalMenuItem[];
}

// PC 상단·세부 메뉴와 모바일 통합 메뉴가 같은 경로와 순서를 공유합니다.
export const PORTAL_NAVIGATION: readonly PortalSection[] = [
  {
    title: "대시보드",
    href: "/dashboard",
    icon: LayoutDashboard,
    description: "업무 현황을 한눈에 확인하세요.",
    children: [],
  },
  {
    title: "업무일지",
    href: "/dwr",
    icon: ClipboardList,
    description: "업무일지를 확인하고 하루의 업무를 정리하세요.",
    children: [
      {
        title: "업무일지",
        href: "/dwr/reports",
        icon: FileText,
        description: "업무일지를 확인하고 하루의 업무를 정리하세요.",
      },
      {
        title: "업무일지 결재",
        href: "/dwr/approvals",
        icon: ListChecks,
        description: "제출된 업무일지와 결재 상태를 확인하세요.",
      },
      {
        title: "카테고리 관리",
        href: "/dwr/categories",
        icon: ListChecks,
        description: "업무일지에 사용하는 카테고리를 관리하세요.",
      },
    ],
  },
  {
    title: "연차관리",
    href: "/lms",
    icon: CalendarDays,
    description: "연차 사용 현황과 신청 내역을 확인하세요.",
    children: [
      {
        title: "내 연차",
        href: "/lms/overview",
        icon: CalendarDays,
        description: "내 연차의 발생·사용·잔여 현황을 확인하세요.",
      },
      {
        title: "연차 신청",
        href: "/lms/requests",
        icon: FileText,
        description: "연차와 반차를 신청하세요.",
      },
      {
        title: "연차 승인함",
        href: "/lms/approvals",
        icon: CalendarCheck,
        description: "연차 신청의 승인 대기 내역을 확인하세요.",
      },
      {
        title: "연차 발생 관리",
        href: "/lms/grants",
        icon: CalendarDays,
        description: "사원별 연차 발생 내역을 확인하고 관리하세요.",
      },
    ],
  },
  {
    title: "인사관리",
    href: "/ems",
    icon: Users,
    description: "함께 일하는 사원과 조직 정보를 확인하세요.",
    children: [
      {
        title: "부서 관리",
        href: "/ems/organization",
        icon: Network,
        description: "부서와 조직 구성을 확인하고 관리하세요.",
      },
      {
        title: "직급 관리",
        href: "/ems/grades",
        icon: Users,
        description: "직급과 사용 여부를 확인하고 관리하세요.",
      },
      {
        title: "사원 관리",
        href: "/ems/employees",
        icon: Users,
        description: "함께 일하는 사원의 기본 정보를 확인하고 관리하세요.",
      },
      {
        title: "권한 관리",
        href: "/ems/roles",
        icon: Users,
        description: "역할별 메뉴와 기능 권한을 관리하세요.",
      },
    ],
  },
];
