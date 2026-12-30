import { PORTAL_NAVIGATION } from "@/constants/navigation";

// 경로 구간까지 비교해 비슷한 이름의 다른 메뉴가 선택되는 것을 방지합니다.
export function isMenuActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getPortalSection(pathname: string) {
  return PORTAL_NAVIGATION.find(({ href }) => isMenuActive(pathname, href));
}
