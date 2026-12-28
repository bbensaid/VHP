import type { ReactNode } from "react";
import LearningFrame from "@/components/teach/LearningFrame";

export default function Layout({ children }: { children: ReactNode }) {
  return <LearningFrame>{children}</LearningFrame>;
}
