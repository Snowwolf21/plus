"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { MessageScreen } from "@/components/ui/message-screen";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <MessageScreen
      message="Try loading it again. Saved orders are not affected."
      title="This page stopped working"
    >
      <Button onClick={() => retry()} type="button">Try again</Button>
    </MessageScreen>
  );
}
