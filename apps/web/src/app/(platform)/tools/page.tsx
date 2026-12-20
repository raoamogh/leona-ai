import type { Metadata } from "next";
import { ToolsDirectory } from "@/features/tools/tools-directory";

export const metadata: Metadata = {
  title: "All Tools",
  description: "Explore Leona AI platform capabilities.",
};

export default function ToolsPage() {
  return <ToolsDirectory />;
}
