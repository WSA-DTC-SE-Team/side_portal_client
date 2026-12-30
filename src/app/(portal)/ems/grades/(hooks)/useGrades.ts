"use client";

import { keepPreviousData } from "@tanstack/react-query";
import { useApiGet } from "@/hooks/useApi";

export interface GradeResponse {
  id: string;
  name: string;
  sortOrder: number;
  active: boolean;
}

interface GradeListResponse {
  items: GradeResponse[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

/** 직급 목록 조회 훅 */
export function useGrades(page: number) {
  const params = { page };

  return useApiGet<GradeListResponse>({
    endpoint: "/ems/v1/positions",
    params,
    queryKey: ["ems", "positions", "list", params],
    placeholderData: keepPreviousData,
  });
}
