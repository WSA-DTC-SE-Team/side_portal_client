import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/app/globals.css";
import { ErrorToaster } from "@/components/shared/ErrorToaster";
import { QueryProvider } from "@/providers/QueryProvider";


export const metadata: Metadata = {
  title: "사내 업무 포털",
  description: "인사관리, 연차관리, 업무일지 시스템",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <QueryProvider>
        <body>
          {children}
          <ErrorToaster />
        </body>
      </QueryProvider>
    </html>
  );
}
