import { useState, type ReactNode } from "react";
import {
  EmployeeForm,
  type EmployeeFormProps,
} from "@/app/(portal)/ems/employees/(form)/EmployeeForm";
import type { CreateEmployeeResponse } from "@/app/(portal)/ems/employees/(hooks)/useEmployees";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";

export type IssuedAccount = Pick<
  CreateEmployeeResponse,
  "employeeNo" | "initialPassword"
> & { purpose: "registration" | "password-reset" };

interface EmployeeDialogProps extends EmployeeFormProps {
  isOpen: boolean;
  isEditing: boolean;
  actionError?: string;
  issuedAccount: IssuedAccount | null;
  onClose: () => void;
  detailFallback?: ReactNode;
  optionsMessage?: ReactNode;
  onCloseAutoFocus: (event: Event) => void;
}

function IssuedAccountDetails({ employeeNo, initialPassword }: IssuedAccount) {
  const [copyMessage, setCopyMessage] = useState("");

  const canCopy = Boolean(employeeNo && initialPassword);

  async function handleCopy() {
    if (!canCopy) return;
    setCopyMessage("");

    try {
      await navigator.clipboard.writeText(
        [
          `사번 : ${employeeNo}`,
          `임시 비번 : ${initialPassword}`,
          "로그인 시 비밀번호 변경 바랍니다.",
        ].join("\n"),
      );
      setCopyMessage("로그인 정보를 복사했습니다.");
    } catch {
      setCopyMessage("복사하지 못했습니다. 값을 직접 선택해 복사해 주세요.");
    }
  }

  return (
    <>
      <dl className="space-y-3 rounded-md border p-4">
        <div className="space-y-1">
          <dt className="text-field-label">사번</dt>
          <dd className="break-all tabular-nums">{employeeNo}</dd>
        </div>
        <div className="space-y-1">
          <dt className="text-field-label">임시 비밀번호</dt>
          <dd className="font-mono break-all">
            {initialPassword || "발급 응답에서 확인할 수 없습니다."}
          </dd>
        </div>
      </dl>
      {initialPassword && (
        <p className="text-description text-muted-foreground">
          이 창을 닫으면 임시 비밀번호를 다시 확인할 수 없습니다.
        </p>
      )}
      <p
        role="status"
        className={
          copyMessage ? "text-description text-muted-foreground" : "sr-only"
        }
      >
        {copyMessage}
      </p>
      <DialogFooter>
        {canCopy && (
          <Button
            type="button"
            variant="outline"
            onClick={() => void handleCopy()}
          >
            로그인 정보 복사
          </Button>
        )}
        <DialogClose asChild>
          <Button type="button" autoFocus>
            확인
          </Button>
        </DialogClose>
      </DialogFooter>
    </>
  );
}

export function EmployeeDialog({
  isOpen,
  onClose,
  onCloseAutoFocus,
  isEditing,
  actionError,
  issuedAccount,
  detailFallback,
  optionsMessage,
  ...formProps
}: EmployeeDialogProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        onPointerDownOutside={(event) => {
          if (issuedAccount) event.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>
            {issuedAccount
              ? issuedAccount.purpose === "password-reset"
                ? "비밀번호 초기화 완료"
                : "사원 등록 완료"
              : isEditing
                ? "사원 상세"
                : "사원 등록"}
          </DialogTitle>
          <DialogDescription>
            {issuedAccount
              ? "발급된 로그인 정보를 사원에게 직접 전달해 주세요."
              : isEditing
                ? "사원의 정보를 확인하고 수정하세요."
                : "새 사원의 기본 정보를 입력하세요."}
          </DialogDescription>
        </DialogHeader>
        {issuedAccount ? (
          <IssuedAccountDetails {...issuedAccount} />
        ) : (
          isOpen &&
          (detailFallback ??
            (isEditing ? (
              <>
                {optionsMessage}
                <EmployeeForm {...formProps} />
              </>
            ) : (
              (optionsMessage ?? <EmployeeForm {...formProps} />)
            )))
        )}
        {actionError && (
          <p role="alert" className="text-validation text-destructive">
            {actionError}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
