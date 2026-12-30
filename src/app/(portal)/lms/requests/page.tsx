import { LeaveRequestForm } from "@/app/(portal)/lms/requests/(form)/LeaveRequestForm";
import { PageHeader } from "@/components/layout/PageHeader";

export default function Page() {
  return (
    <>
      <PageHeader title="연차 신청" description="연차와 반차를 신청하세요." />
      <LeaveRequestForm />
    </>
  );
}
