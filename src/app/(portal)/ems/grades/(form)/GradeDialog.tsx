"use client";

import { useId, useState, type FormEvent, type ReactElement } from "react";
import { isAxiosError } from "axios";
import {
  useCreateGrade,
  useUpdateGrade,
  type CreateGradeRequest,
  type GradeResponse,
} from "@/app/(portal)/ems/grades/(hooks)/useGrades";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select";

interface GradeDialogProps {
  grade?: GradeResponse;
  trigger: ReactElement;
}

function getSaveErrorMessage(error: unknown, isEditing: boolean) {
  const status = isAxiosError(error) ? error.response?.status : undefined;
  if (status === 403) return "직급을 저장할 권한이 없습니다.";
  return isEditing
    ? "직급을 수정하지 못했습니다."
    : "직급을 등록하지 못했습니다.";
}

export function GradeDialog({ grade, trigger }: GradeDialogProps) {
  const nameId = useId();
  const sortOrderId = useId();
  const activeId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [nameError, setNameError] = useState("");
  const [actionError, setActionError] = useState("");
  const createGrade = useCreateGrade();
  const updateGrade = useUpdateGrade();
  const isEditing = grade != null;
  const isSaving = createGrade.isPending || updateGrade.isPending;

  function handleOpenChange(open: boolean) {
    // 저장 중에는 응답을 받기 전에 닫히지 않도록 막습니다.
    if (!open && isSaving) return;
    setIsOpen(open);
    setNameError("");
    setActionError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();

    if (!name) {
      setNameError("직급명을 입력해 주세요.");
      form.querySelector<HTMLInputElement>('[name="name"]')?.focus();
      return;
    }

    const body: CreateGradeRequest = {
      name,
      sortOrder: Number(data.get("sortOrder")),
      active: data.get("active") !== "inactive",
    };
    const mutateOptions = {
      onSuccess: () => setIsOpen(false),
      onError: (error: unknown) =>
        setActionError(getSaveErrorMessage(error, isEditing)),
    };

    setActionError("");
    if (isEditing) {
      updateGrade.mutate({ id: grade.id, body }, mutateOptions);
    } else {
      createGrade.mutate(body, mutateOptions);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? "직급 수정" : "직급 추가"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "직급 정보를 수정하세요."
              : "새 직급의 정보를 입력하세요."}
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-field">
            <Label htmlFor={nameId}>직급명</Label>
            <Input
              id={nameId}
              name="name"
              placeholder="직급명"
              defaultValue={grade?.name}
              maxLength={100}
              required
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? `${nameId}-error` : undefined}
              onChange={() => setNameError("")}
            />
            {nameError && (
              <p
                id={`${nameId}-error`}
                role="alert"
                className="text-validation text-destructive"
              >
                {nameError}
              </p>
            )}
          </div>
          <div className="grid gap-field">
            <Label htmlFor={sortOrderId}>정렬 순서</Label>
            <Input
              id={sortOrderId}
              name="sortOrder"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              placeholder="0"
              defaultValue={grade?.sortOrder}
              required
            />
          </div>
          <div className="grid gap-field">
            <Label htmlFor={activeId}>사용 여부</Label>
            <Select
              name="active"
              defaultValue={grade?.active === false ? "inactive" : "active"}
            >
              <SelectTrigger id={activeId} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">사용</SelectItem>
                <SelectItem value="inactive">미사용</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {actionError && (
            <p role="alert" className="text-validation text-destructive">
              {actionError}
            </p>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={isSaving}>
                취소
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "저장 중" : "저장"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
