import type { OrderStatus, PaymentStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from "@/lib/orders";

const statusTone: Record<OrderStatus, "gold" | "green" | "neutral" | "red" | "dark"> = {
  PLACED: "gold",
  CONFIRMED: "gold",
  PACKED: "gold",
  SHIPPED: "dark",
  OUT_FOR_DELIVERY: "dark",
  DELIVERED: "green",
  CANCELLED: "red",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={statusTone[status]}>{ORDER_STATUS_LABEL[status]}</Badge>;
}

const paymentTone: Record<PaymentStatus, "gold" | "green" | "red" | "neutral"> = {
  PENDING: "gold",
  PAID: "green",
  FAILED: "red",
  REFUNDED: "neutral",
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <Badge tone={paymentTone[status]}>{PAYMENT_STATUS_LABEL[status]}</Badge>;
}
