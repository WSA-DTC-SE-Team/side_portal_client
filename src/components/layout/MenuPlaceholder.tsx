import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";

interface MenuPlaceholderProps {
  title: string;
  description: string;
}

export function MenuPlaceholder({ title, description }: MenuPlaceholderProps) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <Card>
        <CardContent className="space-y-2 py-8 text-center">
          <h2 className="font-medium">{title} 화면 준비 중</h2>
          <p className="text-muted-foreground">
            메뉴 이동과 공통 레이아웃을 확인하는 화면입니다. 업무 기능은 이후
            연결합니다.
          </p>
        </CardContent>
      </Card>
    </>
  );
}
