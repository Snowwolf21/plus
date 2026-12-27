import type { Metadata } from "next";
import { WorkspaceDemo } from "@/components/workspace-demo";

export const metadata: Metadata = {
  title: "Workspace",
  description: "Plus print production workspace demo.",
};

export default function WorkspacePage() {
  return <WorkspaceDemo />;
}
