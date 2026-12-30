"use client";

import {
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
  type DefaultError,
  type DefinedInitialDataOptions,
  type DefinedUseQueryResult,
  type QueryKey,
  type UseMutationOptions,
  type UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query";
import { apiClient } from "@/lib/axios/client";
import type { ApiResponse } from "@/types/api-response";

type ResponseFormat = "wrapped" | "raw" | "wrapped-or-raw";
type MutationMethod = "POST" | "PUT" | "PATCH" | "DELETE";

interface ApiRequestOptions<Response> {
  params?: object;
  /** 응답 본문을 읽는 방식입니다. 기본값은 `wrapped`입니다. */
  responseFormat?: ResponseFormat;
  /** 응답을 캐시에 저장하거나 성공으로 처리하기 전에 검증합니다. */
  validateData?: (data: Response) => void;
}

interface ApiGetRequestOptions<Response> extends ApiRequestOptions<Response> {
  endpoint: string | typeof skipToken;
}

type ApiGetOptions<
  Response,
  Selected,
  ErrorType,
  Key extends QueryKey,
> = ApiGetRequestOptions<Response> &
  Omit<UseQueryOptions<Response, ErrorType, Selected, Key>, "queryFn">;

type ApiMutationOptions<Response, Variables, ErrorType, Context> =
  ApiRequestOptions<Response> &
    Omit<
      UseMutationOptions<Response, ErrorType, Variables, Context>,
      "mutationFn"
    > & {
      endpoint: string | ((variables: Variables) => string);
      /** `mutate`에 전달한 값에서 실제 요청 Body를 추출합니다. */
      getBody?: (variables: Variables) => unknown;
      /** 요청 성공 후 이 키로 시작하는 조회 캐시를 무효화합니다. */
      invalidateKeys?: readonly QueryKey[];
    };

// 공통 응답 형식이 맞는지 확인하는 함수
function isWrappedResponse<Response>(
  data: Response | ApiResponse<Response>,
): data is ApiResponse<Response> {
  return (
    data !== null &&
    typeof data === "object" &&
    "success" in data &&
    (data.success === false || (data.success === true && "data" in data))
  );
}

// 응답 형식에 맞게 데이터를 꺼내고 실패 응답은 서버 메시지로 오류를 던집니다.
function getResponseData<Response>(
  data: Response | ApiResponse<Response>,
  responseFormat: ResponseFormat,
): Response {
  if (responseFormat === "raw") return data as Response;

  if (isWrappedResponse(data)) {
    if (!data.success) throw new Error(data.message);
    return data.data;
  }

  if (responseFormat === "wrapped") {
    throw new Error("API 응답 형식이 올바르지 않습니다.");
  }

  return data;
}

/** GET 조회 훅. `initialData`를 전달하면 초기 렌더링부터 데이터를 사용할 수 있습니다. */
export function useApiGet<
  Response = unknown,
  Selected = Response,
  ErrorType = DefaultError,
  Key extends QueryKey = QueryKey,
>(
  options: ApiGetRequestOptions<Response> &
    Omit<
      DefinedInitialDataOptions<Response, ErrorType, Selected, Key>,
      "queryFn"
    >,
): DefinedUseQueryResult<Selected, ErrorType>;
/** GET 조회 훅. `queryKey`로 캐시를 관리하고 요청 취소 신호를 Axios에 전달합니다. */
export function useApiGet<
  Response = unknown,
  Selected = Response,
  ErrorType = DefaultError,
  Key extends QueryKey = QueryKey,
>(
  options: ApiGetOptions<Response, Selected, ErrorType, Key>,
): UseQueryResult<Selected, ErrorType>;
export function useApiGet<Response, Selected, ErrorType, Key extends QueryKey>({
  endpoint,
  params,
  responseFormat = "wrapped",
  validateData,
  ...options
}: ApiGetOptions<Response, Selected, ErrorType, Key>) {
  return useQuery<Response, ErrorType, Selected, Key>({
    ...options,
    queryFn:
      endpoint === skipToken
        ? skipToken
        : async ({ signal }) => {
            const { data } = await apiClient.get<
              Response | ApiResponse<Response>
            >(endpoint, { params, signal });
            const response = getResponseData(data, responseFormat);
            validateData?.(response);
            return response;
          },
  });
}

// 쓰기 요청의 경로, Body, 응답 처리와 캐시 무효화를 공통으로 처리합니다.
function useApiMutation<Response, Variables, ErrorType, Context>(
  method: MutationMethod,
  {
    endpoint,
    params,
    getBody,
    responseFormat = "wrapped",
    validateData,
    invalidateKeys,
    ...options
  }: ApiMutationOptions<Response, Variables, ErrorType, Context>,
) {
  const queryClient = useQueryClient();

  return useMutation<Response, ErrorType, Variables, Context>({
    ...options,
    mutationFn: async (variables) => {
      const { data } = await apiClient.request<
        Response | ApiResponse<Response>
      >({
        method,
        url: typeof endpoint === "function" ? endpoint(variables) : endpoint,
        params,
        data: getBody ? getBody(variables) : variables,
      });
      const response = getResponseData(data, responseFormat);
      validateData?.(response);
      return response;
    },
    ...(invalidateKeys?.length && {
      onSuccess: (...args) => {
        // 기존 연차 신청처럼 캐시 갱신이 끝나기 전에 성공 처리를 진행합니다.
        for (const queryKey of invalidateKeys) {
          void queryClient.invalidateQueries({ queryKey });
        }

        return queryClient.defaultMutationOptions(options).onSuccess?.(...args);
      },
    }),
  });
}

/** POST 저장 훅. `mutate`에 전달한 값으로 리소스를 생성하거나 작업을 요청합니다. */
export function useApiPost<
  Response = unknown,
  Variables = void,
  ErrorType = DefaultError,
  Context = unknown,
>(options: ApiMutationOptions<Response, Variables, ErrorType, Context>) {
  return useApiMutation("POST", options);
}

/** PUT 전체 수정 훅. `mutate`에 전달한 값으로 리소스 전체를 교체합니다. */
export function useApiPut<
  Response = unknown,
  Variables = void,
  ErrorType = DefaultError,
  Context = unknown,
>(options: ApiMutationOptions<Response, Variables, ErrorType, Context>) {
  return useApiMutation("PUT", options);
}

/** PATCH 부분 수정 훅. `mutate`에 전달한 변경값으로 리소스 일부를 수정합니다. */
export function useApiPatch<
  Response = unknown,
  Variables = void,
  ErrorType = DefaultError,
  Context = unknown,
>(options: ApiMutationOptions<Response, Variables, ErrorType, Context>) {
  return useApiMutation("PATCH", options);
}

/** DELETE 삭제 훅. 동적 경로를 사용하면 `mutate`에 삭제할 리소스의 식별자를 전달합니다. */
export function useApiDelete<
  Response = unknown,
  Variables = void,
  ErrorType = DefaultError,
  Context = unknown,
>(options: ApiMutationOptions<Response, Variables, ErrorType, Context>) {
  return useApiMutation("DELETE", options);
}
