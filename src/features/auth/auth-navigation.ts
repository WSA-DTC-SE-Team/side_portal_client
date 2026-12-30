import { getPortalSection } from "@/lib/utils/navigation";

const DEFAULT_PORTAL_DESTINATION = "/dashboard";

// 로그인 후 복귀할 포털 목적지를 결정합니다.
export function getPortalDestination() {
  const { origin, search } = window.location;
  const nextPath = new URLSearchParams(search).get("next");

  if (!nextPath?.startsWith("/") || nextPath.startsWith("//")) {
    return DEFAULT_PORTAL_DESTINATION;
  }

  // 브라우저가 정규화한 목적지가 포털 경로에 속할 때만 복귀합니다.
  try {
    const destination = new URL(nextPath, origin);

    if (
      destination.origin === origin &&
      getPortalSection(destination.pathname)
    ) {
      return `${destination.pathname}${destination.search}${destination.hash}`;
    }
  } catch {
    return DEFAULT_PORTAL_DESTINATION;
  }

  return DEFAULT_PORTAL_DESTINATION;
}
