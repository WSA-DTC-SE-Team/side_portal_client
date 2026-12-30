import type { ReactNode } from "react";
import { PortalLayoutClient } from "@/app/(portal)/PortalLayoutClient";

export default function PortalLayout({ children }: { children: ReactNode }) {
  return <PortalLayoutClient>{children}</PortalLayoutClient>;
}
