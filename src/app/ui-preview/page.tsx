import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "디자인 시스템 · 미니 포탈",
  robots: { index: false, follow: false },
};

export default async function UIPreviewPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  const { UIPreview } = await import("@/app/ui-preview/UIPreview");
  return <UIPreview />;
}
