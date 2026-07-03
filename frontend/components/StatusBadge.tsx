import type { CaseStatus } from "@/lib/types";

const STATUS_STYLE: Record<CaseStatus, string> = {
  active: "border-confirmed/40 text-confirmed bg-confirmed/10",
  archived: "border-muted/40 text-muted bg-muted/10",
  closed: "border-unverified/40 text-unverified bg-unverified/10",
};

export default function StatusBadge({ status }: { status: CaseStatus }) {
  return (
    <span className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide ${STATUS_STYLE[status]}`}>
      {status}
    </span>
  );
}
