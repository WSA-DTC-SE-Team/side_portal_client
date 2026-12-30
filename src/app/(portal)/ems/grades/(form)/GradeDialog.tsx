"use client";

import { useId, type ReactElement } from "react";
import type { GradeResponse } from "@/app/(portal)/ems/grades/(hooks)/useGrades";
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

export function GradeDialog({ grade, trigger }: GradeDialogProps) {
  const nameId = useId();
  const activeId = useId();

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{grade ? "직급 수정" : "직급 추가"}</DialogTitle>
          <DialogDescription>직급 저장 기능은 준비 중입니다.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(event) => event.preventDefault()}
        >
          <div className="grid gap-field">
            <Label htmlFor={nameId}>직급명</Label>
            <Input
              id={nameId}
              name="name"
              placeholder="직급명"
              defaultValue={grade?.name}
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
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                취소
              </Button>
            </DialogClose>
            <Button type="submit" disabled>
              저장
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
