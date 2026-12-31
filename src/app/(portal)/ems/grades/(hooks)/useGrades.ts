"use client";

import { keepPreviousData } from "@tanstack/react-query";
import { useApiGet, useApiPatch, useApiPost } from "@/hooks/useApi";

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

export interface CreateGradeRequest {
  name: string;
  sortOrder: number;
  active?: boolean;
}

// PATCH는 보내지 않은 필드를 유지하며 null은 허용하지 않습니다.
export type UpdateGradeRequest = Partial<CreateGradeRequest>;

type GradeId = GradeResponse["id"];

interface UpdateGradeVariables {
  id: GradeId;
  body: UpdateGradeRequest;
}

const GRADES_ENDPOINT = "/ems/v1/positions";
// 사원 화면의 직급 선택 목록도 같은 키 접두사를 쓰므로 등록·수정 후 함께 갱신됩니다.
const GRADE_LIST_KEY = ["ems", "positions", "list"] as const;

function gradeEndpoint(id: GradeId) {
  return `${GRADES_ENDPOINT}/${encodeURIComponent(id)}`;
}

/** 직급 목록 조회 훅 */
export function useGrades(page: number) {
  const params = { page };

  return useApiGet<GradeListResponse>({
    endpoint: GRADES_ENDPOINT,
    params,
    queryKey: [...GRADE_LIST_KEY, params],
    placeholderData: keepPreviousData,
  });
}

/** 직급 등록 훅 */
export function useCreateGrade() {
  return useApiPost<GradeResponse, CreateGradeRequest>({
    endpoint: GRADES_ENDPOINT,
    responseFormat: "wrapped-or-raw",
    invalidateKeys: [GRADE_LIST_KEY],
  });
}

/** 직급 수정 훅 */
export function useUpdateGrade() {
  return useApiPatch<GradeResponse, UpdateGradeVariables>({
    endpoint: ({ id }) => gradeEndpoint(id),
    getBody: ({ body }) => body,
    responseFormat: "wrapped-or-raw",
    invalidateKeys: [GRADE_LIST_KEY],
  });
}
