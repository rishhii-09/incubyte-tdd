import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";

interface NoticeProps {
  kind: "success" | "error";
  children: ReactNode;
}

export function Notice({ kind, children }: NoticeProps) {
  const isSuccess = kind === "success";
  const Icon = isSuccess ? CheckCircle2 : AlertCircle;

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${
        isSuccess
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : "border-rose-200 bg-rose-50 text-rose-800"
      }`}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
