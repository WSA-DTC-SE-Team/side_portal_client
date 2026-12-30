"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Building2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { useRouter } from "next/navigation";
import { getPortalDestination } from "@/features/auth/auth-navigation";
import { useLogin } from "@/features/auth/useAuth";
import { isAxiosError } from "axios";

interface LoginFormValues {
  username: string;
  password: string;
}

interface LoginClientProps {
  passwordChanged: boolean;
}

export function LoginClient({ passwordChanged }: LoginClientProps) {
  const router = useRouter();
  const login = useLogin();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: { username: "", password: "" },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  async function handleLoginSubmit({ username, password }: LoginFormValues) {
    try {
      // 비번 변경 페이지에서 로그인 시, 비밀번호 변경 여부를 확인
      const { mustChangePassword } = await login.mutateAsync({
        employeeNo: username.trim(),
        password,
      });
      const destination = getPortalDestination();
      const params = new URLSearchParams({ next: destination });
      router.replace(
        mustChangePassword ? `/change-password?${params}` : destination,
      );
    } catch (error) {
      const isInvalidCredentials =
        isAxiosError(error) && error.response?.status === 401;

      setError("root", {
        message: isInvalidCredentials
          ? "사번 또는 비밀번호를 확인해 주세요."
          : "로그인 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.",
      });
    } finally {
      login.reset();
    }
  }

  function handleTogglePasswordVisibility() {
    setIsPasswordVisible((isVisible) => !isVisible);
  }

  return (
    // 기존 인증 레이아웃의 페이지 여백을 제외해 화면을 채우고, 낮은 화면에서는 자연스럽게 스크롤합니다.
    <div className="flex min-h-[calc(100dvh-var(--page-padding)-var(--page-padding))] w-full flex-col">
      <header className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Building2 className="size-4" aria-hidden="true" />
          </span>
          <span className="truncate text-base font-semibold tracking-tight">
            Mini Portal
          </span>
        </div>
        <p className="hidden text-description text-muted-foreground sm:block">
          사내 통합 업무 시스템
        </p>
      </header>

      <div className="flex flex-1 items-center justify-center py-12 sm:py-16">
        <section aria-labelledby="login-title" className="w-full max-w-md">
          <Card className="shadow-popover">
            <CardContent>
              <div className="mb-8 space-y-2">
                <h1
                  id="login-title"
                  className="text-page-title text-foreground"
                >
                  로그인
                </h1>
                <p className="text-body text-muted-foreground">
                  {passwordChanged
                    ? "비밀번호를 변경했습니다. 새 비밀번호로 로그인해 주세요."
                    : "사내 업무 포탈에 로그인해 주세요."}
                </p>
              </div>

              <form
                className="space-y-field"
                noValidate
                onSubmit={handleSubmit(handleLoginSubmit)}
              >
                <div className="space-y-2">
                  <Label htmlFor="login-id">아이디</Label>
                  <Input
                    id="login-id"
                    type="text"
                    placeholder="아이디를 입력해 주세요"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    aria-required="true"
                    aria-invalid={Boolean(errors.username)}
                    aria-describedby={
                      errors.username ? "login-id-error" : undefined
                    }
                    {...register("username", {
                      required: "아이디를 입력해 주세요.",
                      validate: (value) =>
                        value.trim().length > 0 || "아이디를 입력해 주세요.",
                    })}
                  />
                  {errors.username && (
                    <p
                      id="login-id-error"
                      role="alert"
                      className="text-validation text-destructive"
                    >
                      {errors.username.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password">비밀번호</Label>
                  <div className="relative">
                    <Input
                      id="login-password"
                      type={isPasswordVisible ? "text" : "password"}
                      placeholder="비밀번호를 입력해 주세요"
                      autoComplete="current-password"
                      className="pr-11"
                      aria-required="true"
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={
                        errors.password ? "login-password-error" : undefined
                      }
                      {...register("password", {
                        required: "비밀번호를 입력해 주세요.",
                      })}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute top-0 right-0 text-muted-foreground"
                      aria-label={
                        isPasswordVisible ? "비밀번호 숨기기" : "비밀번호 보기"
                      }
                      aria-pressed={isPasswordVisible}
                      aria-controls="login-password"
                      onClick={handleTogglePasswordVisibility}
                    >
                      {isPasswordVisible ? (
                        <EyeOff aria-hidden="true" />
                      ) : (
                        <Eye aria-hidden="true" />
                      )}
                    </Button>
                  </div>
                  {errors.password && (
                    <p
                      id="login-password-error"
                      role="alert"
                      className="text-validation text-destructive"
                    >
                      {errors.password.message}
                    </p>
                  )}
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={login.isPending}
                >
                  로그인
                </Button>
                {errors.root?.message && (
                  <p
                    role="status"
                    className="text-validation text-muted-foreground"
                  >
                    {errors.root.message}
                  </p>
                )}
              </form>

              <p className="mt-6 text-description text-muted-foreground">
                계정 관련 문의는 시스템 관리자에게 연락해 주세요.
              </p>
            </CardContent>
          </Card>
        </section>
      </div>

      <footer className="text-center text-description text-muted-foreground">
        <p>© Mini Portal. All rights reserved.</p>
      </footer>
    </div>
  );
}
