"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useShallow } from "zustand/react/shallow";
import { useWorkspaceStore } from "@/store/workspace-store";
import { AccountStatus } from "./account-status";
import { SignedInWorkspace } from "./signed-in-workspace";

// Loads the account and decides whether to show the workspace.
export function WorkspaceApp() {
  const router = useRouter();
  const { status, me, load, signOut } = useWorkspaceStore(useShallow((state) => ({
    status: state.status,
    me: state.me,
    load: state.load,
    signOut: state.signOut,
  })));

  useEffect(() => {
    const refresh = () => void load();
    refresh();
    // Picks up colleagues' changes when someone returns to the tab.
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [load]);

  useEffect(() => {
    // Read the live value: load() above may have just cleared an old "signed_out".
    if (useWorkspaceStore.getState().status === "signed_out") router.replace("/login");
  }, [router, status]);

  if (status === "ready" && me) return <SignedInWorkspace me={me} />;

  return (
    <AccountStatus
      onRetry={() => void load()}
      onSignOut={() => void signOut()}
      status={status}
    />
  );
}
