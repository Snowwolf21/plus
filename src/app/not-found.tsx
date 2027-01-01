import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { MessageScreen } from "@/components/ui/message-screen";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <MessageScreen
      message="Check the link, or go back to your work."
      title="There is no page at this address"
    >
      <ButtonLink href="/workspace">Open the workspace</ButtonLink>
    </MessageScreen>
  );
}
