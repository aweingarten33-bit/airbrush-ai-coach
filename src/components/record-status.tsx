import { STATUS_LABELS, type RecordEntry } from "@/content/record";

const TONE: Partial<Record<RecordEntry["status"], string>> = {
  reduced: "cut",
  overturned: "cut",
  withdrawn: "cut",
  upheld: "stands",
};

export function RecordStatus({ status }: { status: RecordEntry["status"] }) {
  return (
    <span className="status" data-tone={TONE[status] ?? "open"}>
      {STATUS_LABELS[status]}
    </span>
  );
}
