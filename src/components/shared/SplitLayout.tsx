"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { ArrowLeft, ArrowRight, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";

type ExpandedPanel = "left" | "right" | null;

export interface SplitLayoutProps {
  left: ReactNode;
  right: ReactNode;
  initialLeftRatio?: number;
  minPanelWidth?: number;
  leftLabel?: string;
  rightLabel?: string;
  mobileStickyPanel?: "left" | "right";
  mobileStickyPosition?: "top" | "bottom";
  mobileStickyOffset?: number;
  expandedPanel?: ExpandedPanel;
  onExpandedPanelChange?: (panel: ExpandedPanel) => void;
  className?: string;
}

const DIVIDER_WIDTH = 48;

function clampRatio(value: number, minimum: number) {
  return Math.min(100 - minimum, Math.max(minimum, value));
}

export function SplitLayout({
  left,
  right,
  initialLeftRatio = 40,
  minPanelWidth = 240,
  leftLabel = "왼쪽 영역",
  rightLabel = "오른쪽 영역",
  mobileStickyPanel = "left",
  mobileStickyPosition = "top",
  mobileStickyOffset,
  expandedPanel: controlledExpandedPanel,
  onExpandedPanelChange,
  className,
}: SplitLayoutProps) {
  const id = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const separatorRef = useRef<HTMLDivElement>(null);
  const dragStartXRef = useRef(0);
  const activePointerRef = useRef<number | null>(null);
  const [leftRatio, setLeftRatio] = useState(() =>
    clampRatio(initialLeftRatio, 0),
  );
  const [containerWidth, setContainerWidth] = useState(0);
  const [internalExpandedPanel, setInternalExpandedPanel] =
    useState<ExpandedPanel>(null);
  const expandedPanel =
    controlledExpandedPanel === undefined
      ? internalExpandedPanel
      : controlledExpandedPanel;
  const [isDragging, setIsDragging] = useState(false);
  const availableWidth = Math.max(0, containerWidth - DIVIDER_WIDTH);
  // 공간이 부족하면 양쪽을 50%로 유지하고, 충분하면 최소 너비를 보장합니다.
  const minimumRatio =
    availableWidth > 0
      ? Math.min(50, (Math.max(0, minPanelWidth) / availableWidth) * 100)
      : 0;
  const effectiveRatio = clampRatio(leftRatio, minimumRatio);
  const displayedRatio =
    expandedPanel === "left"
      ? 100
      : expandedPanel === "right"
        ? 0
        : effectiveRatio;

  function setExpandedPanel(panel: ExpandedPanel) {
    if (controlledExpandedPanel === undefined) setInternalExpandedPanel(panel);
    onExpandedPanelChange?.(panel);
  }

  function handleMoveDivider(direction: "left" | "right") {
    // 끝에 있는 바의 안쪽 화살표는 직전 분할 비율로 돌아갑니다.
    setExpandedPanel(
      expandedPanel ? null : direction === "left" ? "right" : "left",
    );
    separatorRef.current?.focus();
  }

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) =>
      setContainerWidth(entry.contentRect.width),
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const style = {
    "--split-left": `${effectiveRatio}fr`,
    "--split-right": `${100 - effectiveRatio}fr`,
    "--split-sticky-offset":
      mobileStickyOffset === undefined
        ? mobileStickyPosition === "top"
          ? "var(--header-height)"
          : "env(safe-area-inset-bottom, 0px)"
        : `${mobileStickyOffset}px`,
  } as CSSProperties;

  function panelClassName(panel: "left" | "right") {
    const isSticky = mobileStickyPanel === panel;
    return cn(
      "min-h-0 min-w-0 rounded-lg border bg-surface lg:static lg:order-none lg:z-auto lg:max-h-none lg:overflow-visible",
      isSticky &&
        "sticky z-20 max-h-[min(40dvh,calc(100dvh-var(--header-height)))] overflow-auto",
      isSticky &&
        mobileStickyPosition === "top" &&
        "order-first top-(--split-sticky-offset)",
      isSticky &&
        mobileStickyPosition === "bottom" &&
        "order-last bottom-(--split-sticky-offset)",
      expandedPanel && expandedPanel !== panel && "lg:hidden",
    );
  }

  return (
    <div
      ref={containerRef}
      style={style}
      className={cn(
        "flex min-w-0 flex-col items-stretch gap-4 lg:grid lg:gap-0 lg:grid-cols-[minmax(0,var(--split-left))_3rem_minmax(0,var(--split-right))]",
        expandedPanel === "left" && "lg:grid-cols-[minmax(0,1fr)_3rem]",
        expandedPanel === "right" && "lg:grid-cols-[3rem_minmax(0,1fr)]",
        isDragging && "select-none",
        className,
      )}
    >
      <section
        id={`${id}-left`}
        aria-label={leftLabel}
        className={panelClassName("left")}
      >
        {left}
      </section>
      <div className="relative hidden min-h-40 items-center justify-center lg:flex">
        <div
          ref={separatorRef}
          role="separator"
          tabIndex={0}
          aria-label={`${leftLabel}과 ${rightLabel} 너비 조절`}
          aria-controls={`${id}-left ${id}-right`}
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(displayedRatio)}
          aria-valuetext={`${leftLabel} ${Math.round(displayedRatio)}%`}
          className={cn(
            "absolute inset-y-0 left-1/2 flex w-3 -translate-x-1/2 touch-none cursor-col-resize items-start justify-center rounded outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
          )}
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            event.preventDefault();
            event.currentTarget.focus();
            event.currentTarget.setPointerCapture(event.pointerId);
            activePointerRef.current = event.pointerId;
            dragStartXRef.current = event.clientX;
            setIsDragging(true);
          }}
          onPointerMove={(event) => {
            if (
              activePointerRef.current !== event.pointerId ||
              !containerRef.current ||
              availableWidth === 0
            )
              return;
            if (Math.abs(event.clientX - dragStartXRef.current) < 3) return;
            const { left } = containerRef.current.getBoundingClientRect();
            // 펼친 상태에서도 같은 구분선을 잡아 끌어 바로 분할 위치를 정합니다.
            setExpandedPanel(null);
            setLeftRatio(
              clampRatio(
                ((event.clientX - left - DIVIDER_WIDTH / 2) / availableWidth) *
                  100,
                minimumRatio,
              ),
            );
          }}
          onPointerUp={(event) => {
            if (activePointerRef.current !== event.pointerId) return;
            event.currentTarget.releasePointerCapture(event.pointerId);
            activePointerRef.current = null;
            setIsDragging(false);
          }}
          onLostPointerCapture={() => {
            activePointerRef.current = null;
            setIsDragging(false);
          }}
          onPointerCancel={() => {
            activePointerRef.current = null;
            setIsDragging(false);
          }}
          onKeyDown={(event) => {
            const step = event.shiftKey ? 10 : 2;
            let nextRatio: number;
            if (event.key === "ArrowLeft") nextRatio = displayedRatio - step;
            else if (event.key === "ArrowRight")
              nextRatio = displayedRatio + step;
            else if (event.key === "Home") nextRatio = 0;
            else if (event.key === "End") nextRatio = 100;
            else return;
            event.preventDefault();
            if (nextRatio <= 0) setExpandedPanel("right");
            else if (nextRatio >= 100) setExpandedPanel("left");
            else {
              setExpandedPanel(null);
              setLeftRatio(clampRatio(nextRatio, minimumRatio));
            }
          }}
        >
          <GripVertical
            className="mt-4 size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        </div>
        <div className="relative flex flex-col gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={expandedPanel === "right"}
            aria-label={
              expandedPanel === "left"
                ? "분할 바를 안쪽으로 이동"
                : `${rightLabel} 전체 너비로 펼치기`
            }
            title={
              expandedPanel === "left"
                ? "분할 바를 안쪽으로 이동"
                : `${rightLabel} 전체 너비로 펼치기`
            }
            onClick={() => handleMoveDivider("left")}
          >
            <ArrowLeft aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={expandedPanel === "left"}
            aria-label={
              expandedPanel === "right"
                ? "분할 바를 안쪽으로 이동"
                : `${leftLabel} 전체 너비로 펼치기`
            }
            title={
              expandedPanel === "right"
                ? "분할 바를 안쪽으로 이동"
                : `${leftLabel} 전체 너비로 펼치기`
            }
            onClick={() => handleMoveDivider("right")}
          >
            <ArrowRight aria-hidden="true" />
          </Button>
        </div>
      </div>
      <section
        id={`${id}-right`}
        aria-label={rightLabel}
        className={panelClassName("right")}
      >
        {right}
      </section>
    </div>
  );
}
