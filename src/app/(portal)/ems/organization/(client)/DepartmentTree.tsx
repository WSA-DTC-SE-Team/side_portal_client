"use client";

import { useId, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { DepartmentTreeResponse } from "@/app/(portal)/ems/organization/(hooks)/useDepartments";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";

interface DepartmentTreeProps {
  nodes: DepartmentTreeResponse[];
  selectedId: string | null;
  isSelectionDisabled: boolean;
  onSelect: (id: string, opener: HTMLButtonElement) => void;
}

interface DepartmentNodeProps extends Omit<DepartmentTreeProps, "nodes"> {
  node: DepartmentTreeResponse;
}

function DepartmentNode({
  node,
  selectedId,
  isSelectionDisabled,
  onSelect,
}: DepartmentNodeProps) {
  const childrenId = useId();
  const [isExpanded, setIsExpanded] = useState(true);
  const hasChildren = node.children.length > 0;
  const isSelected = selectedId === node.id;

  return (
    <li className="min-w-0">
      <div className="flex min-w-0 items-center gap-1">
        {hasChildren ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`${node.name} 하위 부서 ${isExpanded ? "접기" : "펼치기"}`}
            aria-expanded={isExpanded}
            aria-controls={childrenId}
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? (
              <ChevronDown aria-hidden="true" />
            ) : (
              <ChevronRight aria-hidden="true" />
            )}
          </Button>
        ) : (
          <span className="size-8 shrink-0" aria-hidden="true" />
        )}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-current={isSelected ? "true" : undefined}
          disabled={isSelectionDisabled}
          className={cn(
            "h-auto min-h-8 min-w-0 flex-1 justify-start py-1.5 text-left whitespace-normal [overflow-wrap:anywhere]",
            isSelected &&
              "bg-primary-soft font-semibold text-primary-soft-foreground",
          )}
          onClick={(event) => onSelect(node.id, event.currentTarget)}
        >
          <span className="min-w-0">{node.name}</span>
        </Button>
      </div>
      {hasChildren && (
        <div
          id={childrenId}
          hidden={!isExpanded}
          className="mt-1 ml-2 border-l pl-2"
        >
          <DepartmentTree
            nodes={node.children}
            selectedId={selectedId}
            isSelectionDisabled={isSelectionDisabled}
            onSelect={onSelect}
          />
        </div>
      )}
    </li>
  );
}

export function DepartmentTree({ nodes, ...nodeProps }: DepartmentTreeProps) {
  return (
    <ul className="space-y-1">
      {nodes.map((node) => (
        <DepartmentNode key={node.id} node={node} {...nodeProps} />
      ))}
    </ul>
  );
}
