"use client";

import { useRef, useState, type SubmitEvent } from "react";
import type { LeaveType } from "@/app/(portal)/lms/overview/(hooks)/useLeaveOverview";
import {
  getLeaveRequestErrorMessage,
  useLeaveRequest,
  type CreateLeaveRequest,
  type LeaveRequestFormErrors,
} from "@/app/(portal)/lms/requests/(hooks)/useLeaveRequest";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { isAxiosError } from "axios";
import { refreshSession } from "@/lib/axios/client";

const LEAVE_TYPES: { value: LeaveType; label: string }[] = [
  { value: "FULL", label: "연차" },
  { value: "AM", label: "오전 반차" },
  { value: "PM", label: "오후 반차" },
];

const INITIAL_VALUES: CreateLeaveRequest = {
  leaveType: "FULL",
  startDate: "",
  endDate: "",
  reason: "",
};

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) {
    return false;
  }

  const date = new Date(value);
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function validateRequest({ startDate, endDate, reason }: CreateLeaveRequest) {
  const errors: LeaveRequestFormErrors = {};

  if (!isValidDate(startDate)) {
    errors.startDate = "시작일을 올바르게 입력해 주세요.";
  }
  if (!isValidDate(endDate)) {
    errors.endDate = "종료일을 올바르게 입력해 주세요.";
  } else if (!errors.startDate && endDate < startDate) {
    errors.endDate = "종료일은 시작일 이후 또는 같은 날이어야 합니다.";
  }
  if (!reason) {
    errors.reason = "신청 사유를 입력해 주세요.";
  }

  return errors;
}

export function LeaveRequestForm() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<LeaveRequestFormErrors>({});
  const [submitError, setSubmitError] = useState("");
  const submittingRef = useRef(false);

  const year = isValidDate(values.startDate)
    ? values.startDate.slice(0, 4)
    : String(new Date().getFullYear());
  const { balance, preview, create } = useLeaveRequest(year);
  const isHalfDay = values.leaveType !== "FULL";
  const hasErrors = Object.keys(fieldErrors).length > 0 || Boolean(submitError);
  const [isRefreshingSession, setIsRefreshingSession] = useState(false); // 세션 재발급 중 상태
  const isSubmitting =
    preview.isPending || create.isPending || isRefreshingSession; // 신청 가능 여부 확인, 신청 처리, 세션 재발급 중이면 제출 버튼을 비활성화합니다.

  function handleChange(nextValues: CreateLeaveRequest) {
    setValues(nextValues);
    setFieldErrors({});
    setSubmitError("");
    preview.reset();
    create.reset();
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;

    setSubmitError("");
    preview.reset();
    create.reset();

    const { leaveType, startDate } = values;
    const endDate = isHalfDay ? startDate : values.endDate;
    const period = { leaveType, startDate, endDate };
    const request = { ...period, reason: values.reason.trim() };
    const errors = validateRequest(request);
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    submittingRef.current = true;
    try {
      // 공휴일, 잔여 일수, 중복 신청 여부는 저장 전에 서버 기준으로 확인합니다.
      const result = await preview.mutateAsync(period);
      if (result.days <= 0) {
        setSubmitError("신청 기간에 사용할 수 있는 근무일이 없습니다.");
        return;
      }
      if (result.days > result.availableDays || result.availableDaysAfter < 0) {
        setSubmitError("사용일수가 신청 가능 일수를 초과합니다.");
        return;
      }

      // 신청 가능 여부를 확인한 후, 실제 신청을 서버에 저장합니다.
      await create.mutateAsync(request);
      setValues(INITIAL_VALUES);
    } catch (error) {
      // 세션 만료로 인해 401이 반환되면 재발급을 시도합니다.
      if (isAxiosError(error) && error.response?.status === 401) {
        setIsRefreshingSession(true);

        try {
          await refreshSession();
          setSubmitError(
            "로그인 상태가 갱신됐어요. 신청 버튼을 다시 눌러 주세요.",
          );
        } catch (refreshError) {
          const needsLogin =
            isAxiosError(refreshError) && refreshError.response?.status === 401;

          setSubmitError(
            needsLogin
              ? "로그인 세션이 만료됐어요. 다시 로그인해 주세요."
              : "로그인 상태를 갱신하지 못했어요. 잠시 후 다시 시도해 주세요.",
          );
        } finally {
          setIsRefreshingSession(false);
        }

        return;
      }

      setSubmitError(
        getLeaveRequestErrorMessage(
          error,
          "연차 신청을 처리하지 못했습니다. 다시 시도해 주세요.",
        ),
      );
    } finally {
      submittingRef.current = false;
    }
  }

  const balanceStatus = balance.isError ? "조회 실패" : "조회 중";
  const usageDays = create.data?.days ?? preview.data?.days;

  return (
    <Card className="max-w-3xl">
      <CardContent>
        <form
          aria-label="연차 신청"
          noValidate
          onSubmit={handleSubmit}
          className="space-y-section"
        >
          <dl className="grid grid-cols-2 gap-field border-b pb-card sm:grid-cols-4">
            <div>
              <dt className="text-description text-muted-foreground">사원명</dt>
              <dd>조회 미연동</dd>
            </div>
            <div>
              <dt className="text-description text-muted-foreground">
                잔여 연차
              </dt>
              <dd>
                {balance.data
                  ? `${balance.data.remainingDays}일`
                  : balanceStatus}
              </dd>
            </div>
            <div>
              <dt className="text-description text-muted-foreground">
                신청 가능 일수
              </dt>
              <dd>
                {balance.data
                  ? `${balance.data.availableDays}일`
                  : balanceStatus}
              </dd>
            </div>
            <div>
              <dt className="text-description text-muted-foreground">승인자</dt>
              <dd>자동 지정</dd>
            </div>
          </dl>

          <fieldset disabled={isSubmitting} className="min-w-0 space-y-field">
            <div className="space-y-2">
              <Label htmlFor="leave-type">연차 유형</Label>
              <Select
                value={values.leaveType}
                disabled={isSubmitting}
                onValueChange={(value) => {
                  const option = LEAVE_TYPES.find(
                    (item) => item.value === value,
                  );
                  if (!option) return;
                  handleChange({
                    ...values,
                    leaveType: option.value,
                    endDate:
                      option.value === "FULL"
                        ? values.endDate
                        : values.startDate,
                  });
                }}
              >
                <SelectTrigger id="leave-type" className="w-full sm:w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LEAVE_TYPES.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-field sm:grid-cols-2">
              <div className="min-w-0 space-y-2">
                <Label htmlFor="leave-start-date">시작일</Label>
                <Input
                  id="leave-start-date"
                  type="date"
                  required
                  value={values.startDate}
                  aria-invalid={Boolean(fieldErrors.startDate)}
                  aria-describedby={
                    fieldErrors.startDate ? "leave-start-date-error" : undefined
                  }
                  onChange={(event) => {
                    const startDate = event.currentTarget.value;
                    handleChange({
                      ...values,
                      startDate,
                      endDate: isHalfDay ? startDate : values.endDate,
                    });
                  }}
                />
              </div>
              <div className="min-w-0 space-y-2">
                <Label htmlFor="leave-end-date">종료일</Label>
                <Input
                  id="leave-end-date"
                  type="date"
                  required={!isHalfDay}
                  readOnly={isHalfDay}
                  value={values.endDate}
                  aria-invalid={Boolean(fieldErrors.endDate)}
                  aria-describedby={
                    fieldErrors.endDate ? "leave-end-date-error" : undefined
                  }
                  onChange={(event) =>
                    handleChange({
                      ...values,
                      endDate: event.currentTarget.value,
                    })
                  }
                />
              </div>
            </div>
            {isHalfDay && (
              <p className="text-description text-muted-foreground">
                반차는 시작일 하루에만 적용됩니다.
              </p>
            )}

            <div className="space-y-2">
              <Label htmlFor="leave-reason">신청 사유</Label>
              <Textarea
                id="leave-reason"
                required
                value={values.reason}
                aria-invalid={Boolean(fieldErrors.reason)}
                aria-describedby={
                  fieldErrors.reason ? "leave-reason-error" : undefined
                }
                onChange={(event) =>
                  handleChange({ ...values, reason: event.currentTarget.value })
                }
              />
            </div>
          </fieldset>

          <div className="space-y-3 border-t pt-card">
            {hasErrors && (
              <ul
                role="alert"
                className="list-disc space-y-1 pl-5 text-validation text-destructive"
              >
                {fieldErrors.startDate && (
                  <li id="leave-start-date-error">{fieldErrors.startDate}</li>
                )}
                {fieldErrors.endDate && (
                  <li id="leave-end-date-error">{fieldErrors.endDate}</li>
                )}
                {fieldErrors.reason && (
                  <li id="leave-reason-error">{fieldErrors.reason}</li>
                )}
                {submitError && <li>{submitError}</li>}
              </ul>
            )}
            {create.isSuccess && (
              <p role="status" className="text-sm text-success">
                연차 신청이 접수되었습니다. 현재 승인 대기 중입니다.
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-field">
              <div className="text-sm">
                <p>
                  사용일수{" "}
                  <strong>
                    {usageDays === undefined
                      ? "신청 시 계산"
                      : `${usageDays}일`}
                  </strong>
                </p>
                {preview.data && !hasErrors && (
                  <p className="text-description text-muted-foreground">
                    신청 반영 후 {preview.data.availableDaysAfter}일 사용 가능
                  </p>
                )}
              </div>
              <Button type="submit" disabled={isSubmitting}>
                {preview.isPending
                  ? "신청 가능 여부 확인 중"
                  : create.isPending
                    ? "신청 중"
                    : "신청"}
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
