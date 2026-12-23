"use client";

import { useEffect, useState } from "react";

type Status = "idle" | "copied" | "failed";

export function CopyEmailButton({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), 2500);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <>
      <button type="button" onClick={copy} className="inline-flex min-h-12 items-center bg-(--accent) px-5 font-semibold text-bg transition-colors hover:bg-fg">
        Copy email
      </button>
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-6 z-50 flex justify-center lg:right-1/2">
        {status !== "idle" && (
          <p className="bg-fg px-4 py-3 text-sm font-medium text-bg">
            {status === "copied"
              ? "Email copied to clipboard"
              : "Couldn’t copy. Select the address above instead."}
          </p>
        )}
      </div>
    </>
  );
}
