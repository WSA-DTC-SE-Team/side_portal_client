"use client";

import { useSyncExternalStore } from "react";

// CSS의 lg 전환 기준과 맞춰 태블릿에서도 모바일 메뉴를 사용합니다.
const MOBILE_QUERY = "(width < 1024px)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(MOBILE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getSnapshot() {
  return window.matchMedia(MOBILE_QUERY).matches;
}

// 서버 렌더링과 브라우저의 최초 결과를 맞춘 뒤 실제 화면 너비로 갱신합니다.
function getServerSnapshot() {
  return false;
}

export function useIsMobile() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
