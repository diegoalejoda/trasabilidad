import { Badge } from "@/components/ui/Badge";
import {
  CASE_STATUS_META,
  DOCUMENT_STATUS_META,
  OFFER_STATUS_META,
  TASK_STATUS_META,
  TASK_PRIORITY_META,
  CERTIFICATE_STATUS_META,
  LIBRANZA_STATUS_META,
} from "@/lib/constants";
import type {
  CaseStatus,
  DocumentStatus,
  OfferStatus,
  TaskStatus,
  TaskPriority,
  CertificateStatus,
  LibranzaStatus,
} from "@/types/domain";

export function CaseStatusBadge({ status }: { status: CaseStatus }) {
  const m = CASE_STATUS_META[status];
  return <Badge tone={m.badge}>{m.label}</Badge>;
}

export function DocStatusBadge({ status }: { status: DocumentStatus }) {
  const m = DOCUMENT_STATUS_META[status];
  return <Badge tone={m.badge}>{m.label}</Badge>;
}

export function OfferStatusBadge({ status }: { status: OfferStatus }) {
  const m = OFFER_STATUS_META[status];
  return <Badge tone={m.badge}>{m.label}</Badge>;
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const m = TASK_STATUS_META[status];
  return <Badge tone={m.badge}>{m.label}</Badge>;
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const m = TASK_PRIORITY_META[priority];
  return <Badge tone={m.badge}>{m.label}</Badge>;
}

export function CertStatusBadge({ status }: { status: CertificateStatus }) {
  const m = CERTIFICATE_STATUS_META[status];
  return <Badge tone={m.badge}>{m.label}</Badge>;
}

export function LibranzaStatusBadge({ status }: { status: LibranzaStatus }) {
  const m = LIBRANZA_STATUS_META[status];
  return <Badge tone={m.badge}>{m.label}</Badge>;
}
