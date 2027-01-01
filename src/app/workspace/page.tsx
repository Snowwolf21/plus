import type { Metadata } from "next";
import { WorkspaceApp } from "@/components/workspace/workspace-app";

export const metadata: Metadata = {
  title: "Workspace",
  description: "Plus print production workspace.",
};

export default function WorkspacePage() {
  return <WorkspaceApp />;
}
