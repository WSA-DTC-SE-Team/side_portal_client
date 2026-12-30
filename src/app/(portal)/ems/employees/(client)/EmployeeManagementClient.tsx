"use client";

import { useRef, useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { Plus } from "lucide-react";
import {
  EmployeeDialog,
  type IssuedAccount,
} from "@/app/(portal)/ems/employees/(client)/EmployeeDialog";
import type { EmployeeFormData } from "@/app/(portal)/ems/employees/(form)/EmployeeForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable, type DataTableColumn } from "@/components/shared/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select";
import {
  useCreateEmployee,
  useEmployeeDepartments,
  useEmployeeDetail,
  useEmployeePositions,
  useEmployees,
  useResignEmployee,
  useUpdateEmployee,
  type CreateEmployeeRequest,
  type DepartmentTreeResponse,
  type EmployeeOption,
  type EmployeeResponse,
} from "@/app/(portal)/ems/employees/(hooks)/useEmployees";
import {
  useCurrentUser,
  useResetEmployeePassword,
} from "@/features/auth/useAuth";

const ALL = "all";
const EMPLOYEE_COLUMNS: DataTableColumn<EmployeeResponse>[] = [
  {
    id: "employeeNumber",
    header: "사번",
    cell: ({ employeeNo }) => employeeNo,
    cellClassName: "tabular-nums",
  },
  {
    id: "employeeName",
    header: "이름",
    cell: ({ name }) => name,
  },
  {
    id: "department",
    header: "부서",
    cell: ({ departmentName }) => departmentName,
  },
  { id: "grade", header: "직급", cell: ({ positionName }) => positionName },
  {
    id: "hireDate",
    header: "입사일",
    cell: ({ hireDate }) => hireDate,
    cellClassName: "tabular-nums",
  },
  {
    id: "status",
    header: "상태",
    cell: (employee) => {
      const status = getEmployeeStatus(employee);
      return (
        <Badge variant={status === "재직" ? "success" : "secondary"}>
          {status}
        </Badge>
      );
    },
  },
];

function getEmployeeStatus({
  active,
  resignedAt,
}: EmployeeResponse): EmployeeFormData["status"] {
  if (resignedAt) return "퇴사";
  return active ? "재직" : "비활성";
}

function flattenDepartments(
  departments: DepartmentTreeResponse[],
): EmployeeOption[] {
  return departments.flatMap(({ id, name, children }) => [
    { id, name },
    ...flattenDepartments(children),
  ]);
}

export function EmployeeManagementClient() {
  const employeeList = useEmployees();
  const employees = employeeList.data?.items ?? [];
  const departmentQuery = useEmployeeDepartments();
  const positionQuery = useEmployeePositions();
  const departments = flattenDepartments(departmentQuery.data ?? []);
  const positions = positionQuery.data?.items ?? [];
  const createEmployee = useCreateEmployee();
  const updateEmployee = useUpdateEmployee();
  const resignEmployee = useResignEmployee();
  const resetPassword = useResetEmployeePassword();
  const currentUser = useCurrentUser();
  const [dialog, setDialog] = useState<{
    id: EmployeeResponse["id"] | null;
  } | null>(null);
  const [actionError, setActionError] = useState("");
  const [issuedAccount, setIssuedAccount] = useState<IssuedAccount | null>(
    null,
  );

  const [selectedDepartment, setSelectedDepartment] = useState(ALL);
  const [selectedGrade, setSelectedGrade] = useState(ALL);
  const [selectedStatus, setSelectedStatus] = useState(ALL);
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [statusMessage, setStatusMessage] = useState("");
  const registerButton = useRef<HTMLButtonElement>(null);
  const dialogOpener = useRef<HTMLElement | null>(null);

  const visibleEmployees = employees.filter(
    (employee) =>
      (selectedDepartment === ALL ||
        employee.departmentId === selectedDepartment) &&
      (selectedGrade === ALL || employee.positionId === selectedGrade) &&
      (selectedStatus === ALL ||
        getEmployeeStatus(employee) === selectedStatus) &&
      (employee.name.includes(searchTerm) ||
        employee.employeeNo.includes(searchTerm)),
  );

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearchTerm(searchInput.trim());
  }

  const employeeId = dialog?.id;
  const isEditing = employeeId != null;
  const employeeDetail = useEmployeeDetail(employeeId);
  const detail = employeeDetail.data;
  const canResetPassword =
    currentUser.isSuccess &&
    currentUser.data.roles?.includes("ADMIN") &&
    currentUser.data.permissions?.includes("auth.credential.initialize") &&
    detail?.active &&
    !detail.resignedAt &&
    detail.id !== currentUser.data.employeeId;
  const employee = detail && {
    employeeNo: detail.employeeNo,
    name: detail.name,
    departmentId: detail.departmentId,
    positionId: detail.positionId,
    hireDate: detail.hireDate,
    status: getEmployeeStatus(detail),
  };
  const formDepartments =
    detail && !departments.some(({ id }) => id === detail.departmentId)
      ? [
          ...departments,
          { id: detail.departmentId, name: detail.departmentName },
        ]
      : departments;
  const formPositions = positions.filter(
    ({ id, active }) => active || id === detail?.positionId,
  );
  const availableFormPositions =
    detail && !formPositions.some(({ id }) => id === detail.positionId)
      ? [...formPositions, { id: detail.positionId, name: detail.positionName }]
      : formPositions;

  const isSaving =
    createEmployee.isPending ||
    updateEmployee.isPending ||
    resignEmployee.isPending ||
    resetPassword.isPending;

  function handleOpenDialog(
    opener: HTMLElement,
    id: EmployeeResponse["id"] | null,
  ) {
    dialogOpener.current = opener;
    setStatusMessage("");
    setActionError("");
    setDialog({ id });
  }

  function handleDialogCloseAutoFocus(event: Event) {
    event.preventDefault();
    // 수정이나 퇴사로 행이 조회 조건에서 사라지면 등록 버튼으로 돌아갑니다.
    const opener = dialogOpener.current;
    if (opener?.isConnected) opener.focus();
    else registerButton.current?.focus();
  }

  async function handleSave(body: CreateEmployeeRequest) {
    if (isSaving) return;
    setActionError("");
    if (employeeId != null) {
      updateEmployee.mutate(
        { id: employeeId, body },
        {
          onSuccess: () => {
            setStatusMessage("사원 정보를 수정했습니다.");
            setDialog(null);
          },
          onError: () => setActionError("사원 정보를 수정하지 못했습니다."),
        },
      );
      return;
    }
    try {
      const { employeeNo, initialPassword } =
        await createEmployee.mutateAsync(body);
      setSelectedDepartment(ALL);
      setSelectedGrade(ALL);
      setSelectedStatus(ALL);
      setSearchInput("");
      setSearchTerm("");
      setStatusMessage(
        `사원을 등록했습니다. 발급된 사번은 ${employeeNo}입니다.`,
      );
      setIssuedAccount({
        employeeNo,
        initialPassword,
        purpose: "registration",
      });
    } catch {
      setActionError("사원을 등록하지 못했습니다.");
    } finally {
      // 발급 결과는 모달이 열려 있는 동안에만 화면 상태에서 보관합니다.
      createEmployee.reset();
    }
  }

  function handleRetire(employee: EmployeeFormData) {
    if (employeeId == null || isSaving) return;
    setActionError("");

    resignEmployee.mutate(employeeId, {
      onSuccess: () => {
        setStatusMessage(`${employee.name} 사원을 퇴사 처리했습니다.`);
        setDialog(null);
      },
      onError: () => setActionError("퇴사 처리에 실패했습니다."),
    });
  }

  async function handleResetPassword() {
    if (!detail || !canResetPassword || isSaving) return;

    setActionError("");
    try {
      const { employeeNo, initialPassword } = await resetPassword.mutateAsync(
        detail.id,
      );
      setIssuedAccount({
        employeeNo,
        initialPassword,
        purpose: "password-reset",
      });
    } catch (error) {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      setActionError(
        status === 403
          ? "비밀번호를 초기화할 권한이 없습니다."
          : status === 409
            ? "비밀번호가 설정된 계정만 초기화할 수 있습니다."
            : "비밀번호를 초기화하지 못했습니다.",
      );
    } finally {
      // 임시 비밀번호는 발급 완료 화면의 상태에서만 유지합니다.
      resetPassword.reset();
    }
  }
  return (
    <>
      <PageHeader
        title="사원 관리"
        description="사원을 조회하고, 등록 및 재직 정보를 관리하세요."
      />
      <section aria-labelledby="employee-list-title" className="min-w-0">
        <Card className="min-w-0">
          <CardHeader>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <CardTitle className="shrink-0">
                <h2 id="employee-list-title">사원 목록</h2>
              </CardTitle>
              <form
                aria-label="사원 목록 검색"
                className="flex min-w-0 flex-wrap items-center gap-2 lg:justify-end"
                onSubmit={handleSearch}
              >
                <Select
                  value={selectedDepartment}
                  onValueChange={setSelectedDepartment}
                >
                  <SelectTrigger aria-label="부서" className="min-w-28">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL}>부서 전체</SelectItem>
                    {departments.map(({ id, name }) => (
                      <SelectItem key={id} value={id}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedGrade} onValueChange={setSelectedGrade}>
                  <SelectTrigger aria-label="직급">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL}>직급 전체</SelectItem>
                    {positions.map(({ id, name }) => (
                      <SelectItem key={id} value={id}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={selectedStatus}
                  onValueChange={setSelectedStatus}
                >
                  <SelectTrigger aria-label="재직 상태">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL}>상태 전체</SelectItem>
                    <SelectItem value="재직">재직</SelectItem>
                    <SelectItem value="비활성">비활성</SelectItem>
                    <SelectItem value="퇴사">퇴사</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex min-w-0 items-center gap-2">
                  <Input
                    type="search"
                    aria-label="이름 또는 사번"
                    placeholder="이름 · 사번 검색"
                    className="w-36 sm:w-40"
                    value={searchInput}
                    onChange={(event) => setSearchInput(event.target.value)}
                  />
                  <Button type="submit" variant="outline">
                    검색
                  </Button>
                </div>
                <Button
                  ref={registerButton}
                  type="button"
                  aria-haspopup="dialog"
                  onClick={(event) =>
                    handleOpenDialog(event.currentTarget, null)
                  }
                >
                  <Plus aria-hidden="true" />
                  사원 등록
                </Button>
              </form>
            </div>
          </CardHeader>
          <CardContent className="min-w-0 space-y-4">
            <DataTable
              data={visibleEmployees}
              columns={EMPLOYEE_COLUMNS}
              getRowLabel={({ employeeNo, name }) =>
                `${name} ${employeeNo} 상세 열기`
              }
              getRowId={({ id }) => id}
              onRowClick={(employee, row) => handleOpenDialog(row, employee.id)}
              emptyMessage={
                employeeList.isPending ? (
                  <span role="status">사원 목록을 불러오는 중입니다.</span>
                ) : employeeList.isError ? (
                  <div className="space-y-2">
                    <p role="alert">사원 목록을 불러오지 못했습니다.</p>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={employeeList.isFetching}
                      onClick={() => void employeeList.refetch()}
                    >
                      다시 시도
                    </Button>
                  </div>
                ) : employees.length === 0 ? (
                  "등록된 사원이 없습니다."
                ) : (
                  "조회 조건에 맞는 사원이 없습니다."
                )
              }
              caption="사원 목록"
            />
            <p
              role="status"
              className={statusMessage ? "text-description" : "sr-only"}
            >
              {statusMessage}
            </p>
          </CardContent>
        </Card>
      </section>
      <EmployeeDialog
        isOpen={dialog !== null}
        isEditing={isEditing}
        employee={employee}
        isSaving={isSaving}
        actionError={actionError}
        issuedAccount={issuedAccount}
        onClose={() => {
          if (isSaving) return;
          setIssuedAccount(null);
          setDialog(null);
        }}
        departments={formDepartments}
        positions={availableFormPositions}
        onCloseAutoFocus={handleDialogCloseAutoFocus}
        onSave={handleSave}
        onRetire={handleRetire}
        onResetPassword={canResetPassword ? handleResetPassword : undefined}
        detailFallback={
          isEditing && !detail ? (
            employeeDetail.isError ? (
              <div className="space-y-2">
                <p role="alert">사원 정보를 불러오지 못했습니다.</p>
                <Button
                  variant="outline"
                  onClick={() => void employeeDetail.refetch()}
                >
                  다시 시도
                </Button>
              </div>
            ) : (
              <p role="status">사원 정보를 불러오는 중입니다.</p>
            )
          ) : undefined
        }
        optionsMessage={
          departmentQuery.isPending || positionQuery.isPending ? (
            <p role="status">부서와 직급을 불러오는 중입니다.</p>
          ) : departmentQuery.isLoadingError || positionQuery.isLoadingError ? (
            <div className="space-y-2">
              <p role="alert">부서 또는 직급 목록을 불러오지 못했습니다.</p>
              <Button
                type="button"
                variant="outline"
                disabled={
                  departmentQuery.isFetching || positionQuery.isFetching
                }
                onClick={() => {
                  if (departmentQuery.isError) void departmentQuery.refetch();
                  if (positionQuery.isError) void positionQuery.refetch();
                }}
              >
                다시 시도
              </Button>
            </div>
          ) : !isEditing &&
            (!formDepartments.length || !availableFormPositions.length) ? (
            <p role="status">
              사원을 등록하려면 선택 가능한 부서와 직급이 필요합니다.
            </p>
          ) : undefined
        }
      />
    </>
  );
}
