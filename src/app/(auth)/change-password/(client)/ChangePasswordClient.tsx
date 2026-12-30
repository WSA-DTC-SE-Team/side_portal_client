"use client";

import { useEffect } from "react";
import { isAxiosError } from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { getPortalDestination } from "@/features/auth/auth-navigation";
import {
  useChangePassword,
  useCurrentUser,
  type ChangePasswordRequest,
} from "@/features/auth/useAuth";

interface ChangePasswordFormValues extends ChangePasswordRequest {
  confirmPassword: string;
}

const PASSWORD_FIELDS = [
  {
    name: "currentPassword",
    label: "현재 비밀번호",
    autoComplete: "current-password",
  },
  { name: "newPassword", label: "새 비밀번호", autoComplete: "new-password" },
  {
    name: "confirmPassword",
    label: "새 비밀번호 확인",
    autoComplete: "new-password",
  },
] as const;

function validatePasswordField(
  name: keyof ChangePasswordFormValues,
  value: string,
  values: ChangePasswordFormValues,
) {
  if (!value.trim()) return "비밀번호를 입력해 주세요.";
  if (name === "confirmPassword") {
    return value === values.newPassword || "새 비밀번호와 일치하지 않습니다.";
  }
  if (new TextEncoder().encode(value).length > 72) {
    return "비밀번호는 72바이트를 초과할 수 없습니다.";
  }
  if (name === "newPassword" && value === values.currentPassword) {
    return "새 비밀번호는 기존 비밀번호와 달라야 합니다.";
  }
  return true;
}

export function ChangePasswordClient() {
  const router = useRouter();
  const currentUser = useCurrentUser();
  const changePassword = useChangePassword();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<ChangePasswordFormValues>();

  const needsLogin =
    currentUser.isFetchedAfterMount &&
    isAxiosError(currentUser.error) &&
    currentUser.error.response?.status === 401;

  useEffect(() => {
    if (!needsLogin) return;
    const params = new URLSearchParams({ next: getPortalDestination() });
    router.replace(`/login?${params}`);
  }, [needsLogin, router]);

  async function handleChangePassword({
    currentPassword,
    newPassword,
  }: ChangePasswordFormValues) {
    try {
      await changePassword.mutateAsync({ currentPassword, newPassword });
      reset();
      const params = new URLSearchParams({
        next: getPortalDestination(),
        passwordChanged: "1",
      });
      router.replace(`/login?${params}`);
    } catch (error) {
      if (isAxiosError<{ errorCode?: string; message?: string }>(error)) {
        const response = error.response;
        if (response?.status === 401) {
          reset();
          const params = new URLSearchParams({ next: getPortalDestination() });
          router.replace(`/login?${params}`);
          return;
        }
        if (response?.data?.errorCode === "CURRENT_PASSWORD_MISMATCH") {
          setError(
            "currentPassword",
            { message: "현재 비밀번호가 올바르지 않습니다." },
            { shouldFocus: true },
          );
          return;
        }
        if (
          response?.data?.errorCode === "PASSWORD_UNCHANGED" ||
          response?.data?.errorCode === "VALIDATION_FAILED"
        ) {
          setError(
            "newPassword",
            {
              message: response.data.message || "새 비밀번호를 확인해 주세요.",
            },
            { shouldFocus: true },
          );
          return;
        }
      }
      setError("root", {
        message: "비밀번호를 변경하지 못했습니다. 다시 시도해 주세요.",
      });
    } finally {
      changePassword.reset();
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <h1 className="text-page-title">비밀번호 변경</h1>
          <p className="text-body text-muted-foreground">
            {currentUser.data?.mustChangePassword
              ? "임시 비밀번호와 새 비밀번호를 입력해 주세요."
              : "비밀번호를 변경하면 새 비밀번호로 다시 로그인해야 합니다."}
          </p>
        </div>
        {needsLogin ||
        !currentUser.isFetchedAfterMount ||
        currentUser.isPending ? (
          <p role="status" className="text-description text-muted-foreground">
            {needsLogin ? "로그인 화면으로 이동 중" : "로그인 상태 확인 중"}
          </p>
        ) : currentUser.isError ? (
          <div className="space-y-2">
            <p role="alert">로그인 상태를 확인하지 못했습니다.</p>
            <Button
              type="button"
              variant="outline"
              disabled={currentUser.isFetching}
              onClick={() => void currentUser.refetch()}
            >
              다시 시도
            </Button>
          </div>
        ) : (
          <form
            className="space-y-field"
            noValidate
            onSubmit={handleSubmit(handleChangePassword)}
          >
            {PASSWORD_FIELDS.map(({ name, label, autoComplete }) => (
              <div key={name} className="space-y-2">
                <Label htmlFor={name}>{label}</Label>
                <Input
                  id={name}
                  type="password"
                  autoComplete={autoComplete}
                  required
                  aria-invalid={Boolean(errors[name])}
                  aria-describedby={errors[name] ? `${name}-error` : undefined}
                  {...register(name, {
                    validate: (value, values) =>
                      validatePasswordField(name, value, values),
                  })}
                />
                {errors[name] && (
                  <p
                    id={`${name}-error`}
                    role="alert"
                    className="text-validation text-destructive"
                  >
                    {errors[name].message}
                  </p>
                )}
              </div>
            ))}
            {errors.root?.message && (
              <p role="alert" className="text-validation text-destructive">
                {errors.root.message}
              </p>
            )}
            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting || isSubmitSuccessful}
            >
              {isSubmitting ? "변경 중" : "비밀번호 변경"}
            </Button>
          </form>
        )}
        <Button asChild variant="outline" className="w-full">
          <Link href="/login" replace>
            로그인 화면으로 돌아가기
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
