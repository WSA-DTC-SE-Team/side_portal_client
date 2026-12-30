import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  useEmployeeDetail,
  type EmployeeResponse,
} from "@/app/(portal)/ems/employees/(hooks)/useEmployees";
import {
  useDepartmentMembers,
  type DepartmentResponse,
  type DepartmentTreeResponse,
} from "@/app/(portal)/ems/organization/(hooks)/useDepartments";
import { DataTable, type DataTableColumn } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select";

type DepartmentFormValues = Omit<DepartmentResponse, "id">;

interface DepartmentFormProps {
  department?: DepartmentResponse;
  tree?: DepartmentTreeResponse[];
  treeFeedback: ReactNode;
  isSaving: boolean;
  onSave: (values: DepartmentFormValues) => void;
  onCancel: () => void;
  onDelete: () => void;
}

const NONE = "none";
const MEMBER_COLUMNS: DataTableColumn<EmployeeResponse>[] = [
  { id: "employeeNo", header: "사번", cell: ({ employeeNo }) => employeeNo },
  { id: "name", header: "이름", cell: ({ name }) => name },
  { id: "position", header: "직급", cell: ({ positionName }) => positionName },
];

function getParentOptions(
  nodes: DepartmentTreeResponse[],
  excludedId?: string,
): DepartmentTreeResponse[] {
  return nodes.flatMap((node) =>
    node.id === excludedId
      ? []
      : [node, ...getParentOptions(node.children, excludedId)],
  );
}

export function DepartmentForm({
  department,
  tree,
  treeFeedback,
  isSaving,
  onSave,
  onCancel,
  onDelete,
}: DepartmentFormProps) {
  const id = useId();
  const [page, setPage] = useState(0);
  const [parentId, setParentId] = useState(department?.parentId ?? NONE);
  const [leaderId, setLeaderId] = useState(department?.leaderId ?? NONE);
  const [leaderName, setLeaderName] = useState<string>();
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const deleteButtonRef = useRef<HTMLButtonElement>(null);
  const returnButtonRef = useRef<HTMLButtonElement>(null);
  const shouldRestoreDeleteFocus = useRef(false);

  useEffect(() => {
    if (isConfirmingDelete) {
      returnButtonRef.current?.focus();
    } else if (!isSaving && shouldRestoreDeleteFocus.current) {
      deleteButtonRef.current?.focus();
      shouldRestoreDeleteFocus.current = false;
    }
  }, [isConfirmingDelete, isSaving]);

  const members = useDepartmentMembers(department?.id ?? null, page);
  const currentLeader = useEmployeeDetail(department?.leaderId);
  const employees = members.data?.items ?? [];
  const eligibleLeaders = employees.filter(
    ({ active, resignedAt }) => active && !resignedAt,
  );

  // 자기 자신과 하위 부서는 상위 부서로 지정할 수 없습니다.
  const parentOptions = getParentOptions(tree ?? [], department?.id);
  const treeDepartment = department
    ? getParentOptions(tree ?? []).find(({ id }) => id === department.id)
    : undefined;
  const hasChildren = Boolean(treeDepartment?.children.length);
  const hasMembers = Boolean(members.data?.totalElements);
  const isDeleteBlocked = hasChildren || hasMembers;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving || isConfirmingDelete) return;

    const data = new FormData(event.currentTarget);
    onSave({
      code: department?.code ?? String(data.get("code") ?? "").trim(),
      name: String(data.get("name") ?? "").trim(),
      parentId: parentId === NONE ? null : parentId,
      leaderId: leaderId === NONE ? null : leaderId,
      sortOrder: Number(data.get("sortOrder")),
    });
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <fieldset
        disabled={isSaving || isConfirmingDelete}
        className="grid min-w-0 gap-field @lg:grid-cols-2"
      >
        <div className="min-w-0 space-y-2">
          <Label htmlFor={`${id}-name`}>부서명</Label>
          <Input
            id={`${id}-name`}
            name="name"
            defaultValue={department?.name}
            maxLength={100}
            pattern={".*\\S.*"}
            required
          />
        </div>
        <div className="min-w-0 space-y-2">
          <Label htmlFor={`${id}-code`}>부서 코드</Label>
          <Input
            id={`${id}-code`}
            name="code"
            defaultValue={department?.code}
            readOnly={Boolean(department)}
            maxLength={50}
            pattern={".*\\S.*"}
            required
          />
        </div>
        <div className="min-w-0 space-y-2">
          <Label htmlFor={`${id}-parent`}>상위 부서</Label>
          <Select
            value={parentId}
            onValueChange={setParentId}
            disabled={isSaving || isConfirmingDelete || !tree}
          >
            <SelectTrigger id={`${id}-parent`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>없음 (최상위 부서)</SelectItem>
              {parentId !== NONE &&
                !parentOptions.some(({ id }) => id === parentId) && (
                  <SelectItem value={parentId}>현재 상위 부서</SelectItem>
                )}
              {parentOptions.map(({ id, name, code }) => (
                <SelectItem key={id} value={id}>
                  {name} ({code})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {treeFeedback}
        </div>
        <div className="min-w-0 space-y-2">
          <Label htmlFor={`${id}-leader`}>팀장</Label>
          <Select
            value={leaderId}
            disabled={!department || isSaving || isConfirmingDelete}
            onValueChange={(value) => {
              setLeaderId(value);
              setLeaderName(
                eligibleLeaders.find(({ id }) => id === value)?.name,
              );
            }}
          >
            <SelectTrigger id={`${id}-leader`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>미지정</SelectItem>
              {leaderId !== NONE &&
                !eligibleLeaders.some(({ id }) => id === leaderId) && (
                  <SelectItem value={leaderId}>
                    {leaderName ?? currentLeader.data?.name ?? "지정된 팀장"}
                  </SelectItem>
                )}
              {eligibleLeaders.map(({ id, name, employeeNo }) => (
                <SelectItem key={id} value={id}>
                  {name} ({employeeNo})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {(!department || (members.data?.totalPages ?? 0) > 1) && (
            <p className="text-description text-muted-foreground">
              {department
                ? "현재 소속 사원 페이지의 재직 사원 중에서 선택할 수 있습니다."
                : "부서를 저장한 뒤 소속 사원 중에서 지정할 수 있습니다."}
            </p>
          )}
        </div>
        <div className="min-w-0 space-y-2">
          <Label htmlFor={`${id}-order`}>정렬 순서</Label>
          <Input
            id={`${id}-order`}
            name="sortOrder"
            type="number"
            defaultValue={department?.sortOrder ?? 0}
            min={0}
            max={2147483647}
            step={1}
            required
          />
        </div>
      </fieldset>
      {department && (
        <section className="min-w-0 space-y-3">
          <h3 className="text-section-title">소속 사원</h3>
          <DataTable
            data={employees}
            columns={MEMBER_COLUMNS}
            caption="소속 사원"
            getRowId={({ id }) => id}
            emptyMessage={
              members.isPending ? (
                <span role="status">소속 사원을 불러오는 중입니다.</span>
              ) : members.isError ? (
                <div className="space-y-2">
                  <p role="alert">소속 사원을 불러오지 못했습니다.</p>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={members.isFetching}
                    onClick={() => void members.refetch()}
                  >
                    다시 시도
                  </Button>
                </div>
              ) : (
                "소속 사원이 없습니다."
              )
            }
          />
          {(page > 0 || (members.data?.totalPages ?? 0) > 1) && (
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page === 0}
                onClick={() => setPage(page - 1)}
              >
                이전
              </Button>
              <span className="text-description" aria-live="polite">
                {page + 1} 페이지
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page + 1 >= (members.data?.totalPages ?? 0)}
                onClick={() => setPage(page + 1)}
              >
                다음
              </Button>
            </div>
          )}
        </section>
      )}
      {isConfirmingDelete ? (
        <div className="space-y-3 rounded-lg border p-3">
          <p role="status">‘{department?.name}’ 부서를 삭제할까요?</p>
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isSaving}
              ref={returnButtonRef}
              onClick={() => setIsConfirmingDelete(false)}
            >
              돌아가기
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isSaving || isDeleteBlocked}
              onClick={() => {
                setIsConfirmingDelete(false);
                onDelete();
              }}
            >
              삭제 확인
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap justify-end gap-2">
          {department && (
            <Button
              ref={deleteButtonRef}
              type="button"
              variant="outline"
              className="mr-auto text-destructive"
              disabled={isSaving || isDeleteBlocked}
              aria-describedby={
                isDeleteBlocked ? `${id}-delete-note` : undefined
              }
              onClick={() => {
                shouldRestoreDeleteFocus.current = true;
                setIsConfirmingDelete(true);
              }}
            >
              삭제
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            disabled={isSaving}
            onClick={onCancel}
          >
            취소
          </Button>
          <Button type="submit" disabled={isSaving}>
            저장
          </Button>
        </div>
      )}
      {isDeleteBlocked && (
        <p
          id={`${id}-delete-note`}
          className="text-description text-muted-foreground"
        >
          하위 부서나 소속 사원이 있으면 삭제할 수 없습니다.
        </p>
      )}
    </form>
  );
}
