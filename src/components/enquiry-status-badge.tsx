import type { EnquiryStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";

const map: Record<EnquiryStatus, { label: string; tone: "gold" | "green" | "neutral" }> = {
  NEW: { label: "Received", tone: "gold" },
  CONTACTED: { label: "In progress", tone: "green" },
  CLOSED: { label: "Closed", tone: "neutral" },
};

export function EnquiryStatusBadge({
  status,
  admin = false,
}: {
  status: EnquiryStatus;
  admin?: boolean;
}) {
  const { label, tone } = map[status];
  return (
    <Badge tone={tone}>{admin ? status.charAt(0) + status.slice(1).toLowerCase() : label}</Badge>
  );
}
