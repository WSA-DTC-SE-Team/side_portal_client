import { redirect } from "next/navigation";

// 기존 팀 업무일지 주소는 통합된 업무일지 화면으로 연결합니다.
export default function Page() {
  redirect("/dwr/reports");
}
