"use client";

import { useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { DepartmentTree } from "@/app/(portal)/ems/organization/(client)/DepartmentTree";
import { DepartmentForm } from "@/app/(portal)/ems/organization/(form)/DepartmentForm";
import {
  getDepartmentErrorMessage,
  useCreateDepartment,
  useDeleteDepartment,
  useDepartmentDetail,
  useDepartmentTree,
  useUpdateDepartment,
  type DepartmentResponse,
  type UpdateDepartmentRequest,
} from "@/app/(portal)/ems/organization/(hooks)/useDepartments";
import { PageHeader } from "@/components/layout/PageHeader";
import {
  SplitLayout,
  type SplitLayoutProps,
} from "@/components/shared/SplitLayout";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

type DepartmentPanel = { mode: "create" } | { mode: "detail"; id: string };

export function DepartmentManagementClient() {
  const [panel, setPanel] = useState<DepartmentPanel | null>(null);
  const [expandedPanel, setExpandedPanel] =
    useState<SplitLayoutProps["expandedPanel"]>(null);
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const panelOpenerRef = useRef<HTMLButtonElement>(null);
  const panelHeadingRef = useRef<HTMLHeadingElement>(null);
  const shouldRestoreFocus = useRef(false);

  const departmentId = panel?.mode === "detail" ? panel.id : null;
  const tree = useDepartmentTree();
  const detail = useDepartmentDetail(departmentId);
  const create = useCreateDepartment();
  const update = useUpdateDepartment();
  const remove = useDeleteDepartment();
  const isSaving = create.isPending || update.isPending || remove.isPending;

  useEffect(() => {
    if (panel) {
      panelHeadingRef.current?.focus();
    } else if (shouldRestoreFocus.current) {
      const opener = panelOpenerRef.current;
      // 선택한 부서가 접히거나 삭제된 경우 부서 추가 버튼으로 돌아갑니다.
      if (opener?.isConnected && opener.getClientRects().length) {
        opener.focus();
      } else {
        addButtonRef.current?.focus();
      }
      panelOpenerRef.current = null;
      shouldRestoreFocus.current = false;
    }
  }, [panel]);

  function handleOpenPanel(nextPanel: DepartmentPanel) {
    setActionError("");
    setMessage("");
    setExpandedPanel((current) => (current === "left" ? null : current));
    setPanel(nextPanel);
  }

  function handleSelectDepartment(id: string, opener: HTMLButtonElement) {
    if (isSaving) return;
    panelOpenerRef.current = opener;
    handleOpenPanel({ mode: "detail", id });
  }

  function handleClosePanel() {
    shouldRestoreFocus.current = true;
    setExpandedPanel((current) => (current === "right" ? null : current));
    setActionError("");
    setPanel(null);
  }

  function handleSave({ code, ...values }: Omit<DepartmentResponse, "id">) {
    if (isSaving) return;
    setActionError("");
    setMessage("");

    if (panel?.mode === "create") {
      const { name, parentId, sortOrder } = values;
      create.mutate(
        { code, name, parentId, sortOrder },
        {
          onSuccess: (department) => {
            handleOpenPanel({ mode: "detail", id: department.id });
            setMessage("부서를 추가했습니다.");
          },
          onError: (error) =>
            setActionError(
              getDepartmentErrorMessage(error, "부서를 추가하지 못했습니다."),
            ),
        },
      );
      return;
    }

    const department = detail.data;
    if (!department) return;

    // 변경하지 않은 값은 보내지 않고, 상위 부서와 팀장 해제는 null로 전송합니다.
    const body: UpdateDepartmentRequest = {};
    if (values.name !== department.name) body.name = values.name;
    if (values.parentId !== department.parentId)
      body.parentId = values.parentId;
    if (values.leaderId !== department.leaderId)
      body.leaderId = values.leaderId;
    if (values.sortOrder !== department.sortOrder)
      body.sortOrder = values.sortOrder;
    if (Object.keys(body).length === 0) {
      setMessage("변경된 내용이 없습니다.");
      return;
    }

    update.mutate(
      { id: department.id, body },
      {
        onSuccess: () => setMessage("부서 정보를 저장했습니다."),
        onError: (error) =>
          setActionError(
            getDepartmentErrorMessage(
              error,
              "부서 정보를 저장하지 못했습니다.",
            ),
          ),
      },
    );
  }

  function handleDelete() {
    if (!departmentId || isSaving) return;
    setActionError("");
    setMessage("");
    remove.mutate(departmentId, {
      onSuccess: () => {
        panelOpenerRef.current = null;
        handleClosePanel();
        setMessage("부서를 삭제했습니다.");
      },
      onError: (error) =>
        setActionError(
          getDepartmentErrorMessage(error, "부서를 삭제하지 못했습니다."),
        ),
    });
  }

  return (
    <>
      <PageHeader
        title="부서 관리"
        description="부서와 조직 구성을 확인하고 관리하세요."
      />
      <p role="status" className={message ? "text-description" : "sr-only"}>
        {message}
      </p>
      <SplitLayout
        initialLeftRatio={32}
        leftLabel="조직도"
        rightLabel="부서 정보"
        expandedPanel={expandedPanel}
        onExpandedPanelChange={setExpandedPanel}
        left={
          <div className="space-y-4 p-card lg:min-h-96">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-section-title">조직도</h2>
              <Button
                ref={addButtonRef}
                type="button"
                size="sm"
                disabled={isSaving || panel?.mode === "create"}
                onClick={(event) => {
                  panelOpenerRef.current = event.currentTarget;
                  handleOpenPanel({ mode: "create" });
                }}
              >
                <Plus aria-hidden="true" />
                부서 추가
              </Button>
            </div>
            <Input
              type="search"
              aria-label="부서명 검색"
              placeholder="부서명 검색"
              disabled
            />
            {tree.data ? (
              tree.data.length > 0 ? (
                <DepartmentTree
                  nodes={tree.data}
                  selectedId={departmentId}
                  isSelectionDisabled={isSaving}
                  onSelect={handleSelectDepartment}
                />
              ) : (
                <p className="text-muted-foreground">등록된 부서가 없습니다.</p>
              )
            ) : tree.isError ? (
              <div className="space-y-2">
                <p role="alert">조직도를 불러오지 못했습니다.</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={tree.isFetching}
                  onClick={() => void tree.refetch()}
                >
                  다시 시도
                </Button>
              </div>
            ) : (
              <p role="status" className="text-muted-foreground">
                조직도를 불러오는 중입니다.
              </p>
            )}
          </div>
        }
        right={
          <div className="@container space-y-4 p-card lg:min-h-96">
            <h2
              ref={panelHeadingRef}
              className="text-section-title"
              tabIndex={-1}
            >
              {panel?.mode === "create" ? "부서 추가" : "부서 상세"}
            </h2>
            {!panel ? (
              <p className="text-muted-foreground">
                조직도에서 부서를 선택해 상세 정보를 확인할 수 있습니다.
              </p>
            ) : departmentId && !detail.data ? (
              <div className="space-y-3">
                {detail.isError ? (
                  <p role="alert">부서 정보를 불러오지 못했습니다.</p>
                ) : (
                  <p role="status">부서 정보를 불러오는 중입니다.</p>
                )}
                <div className="flex flex-wrap gap-2">
                  {detail.isError && (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={detail.isFetching}
                      onClick={() => void detail.refetch()}
                    >
                      다시 시도
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleClosePanel}
                  >
                    취소
                  </Button>
                </div>
              </div>
            ) : (
              <DepartmentForm
                key={departmentId ?? "create"}
                department={detail.data}
                tree={tree.data}
                treeFeedback={
                  tree.data ? null : tree.isError ? (
                    <div className="space-y-2">
                      <p
                        role="alert"
                        className="text-validation text-destructive"
                      >
                        상위 부서 목록을 불러오지 못했습니다.
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={tree.isFetching}
                        onClick={() => void tree.refetch()}
                      >
                        다시 시도
                      </Button>
                    </div>
                  ) : (
                    <p
                      role="status"
                      className="text-description text-muted-foreground"
                    >
                      상위 부서 목록을 불러오는 중입니다.
                    </p>
                  )
                }
                isSaving={isSaving}
                onSave={handleSave}
                onCancel={handleClosePanel}
                onDelete={handleDelete}
              />
            )}
            {actionError && (
              <p role="alert" className="text-validation text-destructive">
                {actionError}
              </p>
            )}
          </div>
        }
      />
    </>
  );
}
