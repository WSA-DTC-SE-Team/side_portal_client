"use client";

import type { ReactNode } from "react";
import { Checkbox } from "@/components/ui/Checkbox";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import { cn } from "@/lib/utils/cn";

export interface DataTableColumn<Row> {
  id: string;
  header: ReactNode;
  cell: (row: Row) => ReactNode;
  headerClassName?: string;
  cellClassName?: string;
}

type RowSelectionProps =
  | {
      hasRowSelection: true;
      selectedRowIds: readonly string[];
      onSelectionChange: (rowIds: string[]) => void;
    }
  | {
      hasRowSelection?: false;
      selectedRowIds?: never;
      onSelectionChange?: never;
    };

export type DataTableProps<Row> = {
  data: readonly Row[];
  columns: readonly DataTableColumn<Row>[];
  getRowId: (row: Row) => string;
  getRowLabel?: (row: Row) => string;
  caption: string;
  showRowNumber?: boolean;
  onRowClick?: (row: Row, element: HTMLTableRowElement) => void;
  emptyMessage?: ReactNode;
} & RowSelectionProps;

export function DataTable<Row>({
  data,
  columns,
  getRowId,
  getRowLabel,
  caption,
  showRowNumber = false,
  onRowClick,
  emptyMessage = "표시할 데이터가 없습니다.",
  ...selection
}: DataTableProps<Row>) {
  const selectedIds = new Set(selection.selectedRowIds);
  const visibleIds = data.map(getRowId);
  const selectedVisibleCount = visibleIds.filter((id) =>
    selectedIds.has(id),
  ).length;
  const isAllSelected = data.length > 0 && selectedVisibleCount === data.length;
  const isSomeSelected = selectedVisibleCount > 0 && !isAllSelected;
  const columnCount =
    columns.length +
    Number(showRowNumber) +
    Number(Boolean(selection.hasRowSelection));

  function handleSelectAll(isChecked: boolean) {
    if (!selection.hasRowSelection) return;
    // 필터 밖에서 선택한 ID는 보존하고 현재 표시된 행만 선택·해제합니다.
    const nextIds = new Set(selection.selectedRowIds);
    for (const id of visibleIds) {
      if (isChecked) nextIds.add(id);
      else nextIds.delete(id);
    }
    selection.onSelectionChange([...nextIds]);
  }

  function handleSelectRow(id: string, isChecked: boolean) {
    if (!selection.hasRowSelection) return;
    const nextIds = new Set(selection.selectedRowIds);
    if (isChecked) nextIds.add(id);
    else nextIds.delete(id);
    selection.onSelectionChange([...nextIds]);
  }

  return (
    <Table>
      <TableCaption className="sr-only">{caption}</TableCaption>
      <TableHeader>
        <TableRow>
          {showRowNumber && (
            <TableHead scope="col" className="w-16 text-center">
              No
            </TableHead>
          )}
          {selection.hasRowSelection && (
            <TableHead scope="col" className="w-12">
              <Checkbox
                aria-label="현재 표시된 행 전체 선택"
                checked={
                  isAllSelected
                    ? true
                    : isSomeSelected
                      ? "indeterminate"
                      : false
                }
                disabled={data.length === 0}
                onCheckedChange={(checked) => handleSelectAll(checked === true)}
              />
            </TableHead>
          )}
          {columns.map((column) => (
            <TableHead
              key={column.id}
              scope="col"
              className={column.headerClassName}
            >
              {column.header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((row, index) => {
          const id = getRowId(row);
          const label = getRowLabel?.(row) ?? `${index + 1}번 행`;
          const isSelected = selection.hasRowSelection && selectedIds.has(id);
          return (
            <TableRow
              key={id}
              data-state={isSelected ? "selected" : undefined}
              tabIndex={onRowClick ? 0 : undefined}
              aria-label={getRowLabel ? label : undefined}
              className={cn(
                onRowClick &&
                  "cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
              )}
              onClick={(event) => {
                const target = event.target;
                // 셀 안의 컨트롤과 Portal로 열린 모달의 클릭은 행 클릭과 분리합니다.
                if (
                  !(target instanceof Element) ||
                  !event.currentTarget.contains(target) ||
                  target.closest(
                    "button, a, input, select, textarea, [role='checkbox'], [data-row-action]",
                  )
                )
                  return;
                onRowClick?.(row, event.currentTarget);
              }}
              onKeyDown={(event) => {
                if (event.target !== event.currentTarget || !onRowClick) return;
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onRowClick(row, event.currentTarget);
                }
              }}
            >
              {showRowNumber && (
                <TableCell className="text-center text-muted-foreground tabular-nums">
                  {index + 1}
                </TableCell>
              )}
              {selection.hasRowSelection && (
                <TableCell onClick={(event) => event.stopPropagation()}>
                  <Checkbox
                    aria-label={`${label} 선택`}
                    checked={selectedIds.has(id)}
                    onCheckedChange={(checked) =>
                      handleSelectRow(id, checked === true)
                    }
                  />
                </TableCell>
              )}
              {columns.map((column) => (
                <TableCell key={column.id} className={column.cellClassName}>
                  {column.cell(row)}
                </TableCell>
              ))}
            </TableRow>
          );
        })}
        {data.length === 0 && (
          <TableRow>
            <TableCell
              colSpan={columnCount}
              className="py-12 text-center text-muted-foreground"
            >
              {emptyMessage}
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
