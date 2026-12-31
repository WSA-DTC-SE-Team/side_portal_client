"use client";

import { CircleAlert, X } from "lucide-react";
import { useErrorToastStore } from "@/hooks/useErrorToastStore";
import { Button } from "@/components/ui/Button";

/** 화면 테스트용: 요청 오류를 화면 오른쪽 아래에 3.5초 동안 표시합니다. */
export function ErrorToaster() {
  const toasts = useErrorToastStore((state) => state.toasts);
  const dismissError = useErrorToastStore((state) => state.dismissError);

  return (
    // 알림이 없어도 live region은 유지해야 새 알림을 스크린 리더가 읽습니다.
    <div
      aria-live="assertive"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
    >
      {toasts.map(({ id, status, errorCode, message, request }) => (
        <div
          key={id}
          role="alert"
          className="pointer-events-auto flex items-start gap-3 rounded-md border border-destructive/30 bg-destructive-soft p-3 text-destructive-soft-foreground shadow-popover"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="font-semibold tabular-nums">
              {[status, errorCode].filter(Boolean).join(" · ") || "오류"}
            </p>
            <p className="wrap-break-word">{message}</p>
            {request && (
              <p className="font-mono text-description break-all opacity-80">
                {request}
              </p>
            )}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="-mt-1 -mr-1 size-7 shrink-0 text-destructive-soft-foreground"
            aria-label="오류 알림 닫기"
            onClick={() => dismissError(id)}
          >
            <X aria-hidden="true" />
          </Button>
        </div>
      ))}
    </div>
  );
}
