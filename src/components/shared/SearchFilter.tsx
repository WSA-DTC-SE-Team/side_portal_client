"use client";

import { useId, type FormEventHandler, type ReactNode } from "react";
import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";

export interface SearchFilterProps {
  children: ReactNode;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onReset?: () => void;
  title?: string;
  isLoading?: boolean;
  className?: string;
}

export function SearchFilter({
  children,
  onSubmit,
  onReset,
  title = "조회조건",
  isLoading = false,
  className,
}: SearchFilterProps) {
  const titleId = useId();

  return (
    <form
      aria-labelledby={titleId}
      aria-busy={isLoading}
      className={cn(
        "min-w-0 space-y-4 rounded-lg border bg-surface p-card",
        className,
      )}
      onSubmit={(event) => {
        // Enter와 조회 버튼이 같은 경로로 실행되고 페이지가 새로고침되지 않게 합니다.
        event.preventDefault();
        if (!isLoading) onSubmit(event);
      }}
      onReset={(event) => {
        if (isLoading) event.preventDefault();
        else onReset?.();
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id={titleId} className="min-w-0 text-section-title break-words">
          {title}
        </h2>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {onReset && (
            <Button type="reset" variant="outline" disabled={isLoading}>
              <RotateCcw aria-hidden="true" />
              초기화
            </Button>
          )}
          <Button type="submit" disabled={isLoading}>
            <Search aria-hidden="true" />
            {isLoading ? "조회 중" : "조회"}
          </Button>
        </div>
      </div>
      <fieldset
        disabled={isLoading}
        className="grid min-w-0 gap-field sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        <legend className="sr-only">{title} 입력</legend>
        {children}
      </fieldset>
    </form>
  );
}
