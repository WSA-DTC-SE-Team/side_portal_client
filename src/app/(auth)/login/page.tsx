// 인증 연결 전 로그인 준비 화면입니다.
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/Card";

export default function LoginPage() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>
          <h1>Mini Portal</h1>
        </CardTitle>
        <CardDescription>로그인 화면 준비 중</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-muted-foreground">
          현재는 공통 레이아웃을 확인하는 단계입니다. 로그인 기능은 이후
          연결합니다.
        </p>
        <Button asChild className="w-full">
          <Link href="/dashboard">대시보드 미리보기</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
