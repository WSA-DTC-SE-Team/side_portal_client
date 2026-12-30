import { useId, useRef, useState, type FormEvent } from "react";
import type {
  CreateEmployeeRequest,
  EmployeeOption,
} from "@/app/(portal)/ems/employees/(hooks)/useEmployees";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DialogClose, DialogFooter } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select";

export interface EmployeeFormData extends CreateEmployeeRequest {
  employeeNo: string;
  status: "재직" | "비활성" | "퇴사";
}

export interface EmployeeFormProps {
  employee?: EmployeeFormData;
  departments: readonly EmployeeOption[];
  positions: readonly EmployeeOption[];
  isSaving: boolean;
  onSave: (employee: CreateEmployeeRequest) => void;
  onRetire: (employee: EmployeeFormData) => void;
  onResetPassword?: () => void;
}

type EmployeeConfirmation = "retire" | "reset-password";

export function EmployeeForm({
  employee,
  departments,
  positions,
  isSaving,
  onSave,
  onRetire,
  onResetPassword,
}: EmployeeFormProps) {
  const id = useId();
  const [nameError, setNameError] = useState("");
  const [confirmation, setConfirmation] = useState<EmployeeConfirmation | null>(
    null,
  );
  const confirmationToRefocus = useRef<EmployeeConfirmation | null>(null);
  const isConfirmingPasswordReset = confirmation === "reset-password";

  function restoreConfirmationFocus(
    button: HTMLButtonElement | null,
    action: EmployeeConfirmation,
  ) {
    if (button && confirmationToRefocus.current === action) {
      button.focus();
      confirmationToRefocus.current = null;
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (confirmation || isSaving) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const employeeName = String(data.get("employeeName") ?? "").trim();

    if (!employeeName) {
      setNameError("이름을 입력해 주세요.");
      form.querySelector<HTMLInputElement>('[name="employeeName"]')?.focus();
      return;
    }

    onSave({
      name: employeeName,
      departmentId: String(data.get("departmentId") ?? ""),
      positionId: String(data.get("positionId") ?? ""),
      hireDate: String(data.get("hireDate") ?? ""),
    });
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="grid gap-field sm:grid-cols-2">
        {employee && (
          <div className="min-w-0 space-y-2">
            <Label htmlFor={`${id}-number`}>사번 (로그인 ID)</Label>
            <Input id={`${id}-number`} value={employee.employeeNo} readOnly />
          </div>
        )}
        <div className="min-w-0 space-y-2">
          <Label htmlFor={`${id}-name`}>이름</Label>
          <Input
            id={`${id}-name`}
            name="employeeName"
            defaultValue={employee?.name}
            maxLength={100}
            required
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? `${id}-name-error` : undefined}
            onChange={() => setNameError("")}
          />
          {nameError && (
            <p
              id={`${id}-name-error`}
              role="alert"
              className="text-validation text-destructive"
            >
              {nameError}
            </p>
          )}
        </div>
        <div className="min-w-0 space-y-2">
          <Label htmlFor={`${id}-department`}>부서</Label>
          <Select
            name="departmentId"
            defaultValue={employee?.departmentId}
            required
          >
            <SelectTrigger id={`${id}-department`} className="w-full">
              <SelectValue placeholder="부서 선택" />
            </SelectTrigger>
            <SelectContent>
              {departments.map(({ id, name }) => (
                <SelectItem key={id} value={id}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="min-w-0 space-y-2">
          <Label htmlFor={`${id}-grade`}>직급</Label>
          <Select
            name="positionId"
            defaultValue={employee?.positionId}
            required
          >
            <SelectTrigger id={`${id}-grade`} className="w-full">
              <SelectValue placeholder="직급 선택" />
            </SelectTrigger>
            <SelectContent>
              {positions.map(({ id, name }) => (
                <SelectItem key={id} value={id}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="min-w-0 space-y-2">
          <Label htmlFor={`${id}-hire-date`}>입사일</Label>
          <Input
            id={`${id}-hire-date`}
            name="hireDate"
            type="date"
            className="block"
            defaultValue={employee?.hireDate}
            required
          />
        </div>
        {employee && (
          <div className="space-y-2">
            <p className="text-field-label">상태</p>
            <Badge
              variant={employee.status === "재직" ? "success" : "secondary"}
            >
              {employee.status}
            </Badge>
          </div>
        )}
      </div>
      {employee && confirmation ? (
        <div className="space-y-3 rounded-md border p-3">
          <p role="status">
            {isConfirmingPasswordReset
              ? `${employee.name} 사원의 비밀번호를 초기화하고 새 임시 비밀번호를 발급할까요?`
              : `${employee.name} 사원의 상태를 퇴사로 변경할까요?`}
          </p>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSaving}
              ref={(button) => {
                button?.focus();
              }}
              onClick={() => {
                confirmationToRefocus.current = confirmation;
                setConfirmation(null);
              }}
            >
              돌아가기
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={
                isSaving || (isConfirmingPasswordReset && !onResetPassword)
              }
              onClick={() => {
                if (isConfirmingPasswordReset) onResetPassword?.();
                else onRetire(employee);
              }}
            >
              {isConfirmingPasswordReset
                ? isSaving
                  ? "초기화 중"
                  : "초기화 확인"
                : "퇴사 확인"}
            </Button>
          </DialogFooter>
        </div>
      ) : (
        <DialogFooter>
          {employee?.status === "재직" && (
            <div className="flex flex-wrap gap-2 sm:mr-auto">
              <Button
                type="button"
                variant="outline"
                disabled={isSaving}
                ref={(button) => restoreConfirmationFocus(button, "retire")}
                onClick={() => setConfirmation("retire")}
              >
                퇴사 처리
              </Button>
              {onResetPassword && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSaving}
                  ref={(button) =>
                    restoreConfirmationFocus(button, "reset-password")
                  }
                  onClick={() => setConfirmation("reset-password")}
                >
                  비밀번호 초기화
                </Button>
              )}
            </div>
          )}
          <DialogClose asChild>
            <Button type="button" variant="outline" disabled={isSaving}>
              취소
            </Button>
          </DialogClose>
          <Button
            type="submit"
            disabled={isSaving || !departments.length || !positions.length}
          >
            {employee ? "저장" : "등록"}
          </Button>
        </DialogFooter>
      )}
    </form>
  );
}
