"use client";

import { useState } from "react";
import Link from "next/link";
import {
  DndContext,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
} from "@dnd-kit/core";
import { CASE_STATUS_ORDER, CASE_STATUS_META } from "@/lib/constants";
import { formatCOP } from "@/lib/utils/format";
import { changeCaseStatus } from "@/actions/cases";
import type { CaseStatus } from "@/types/domain";

export type KanbanCase = {
  id: string;
  code: string;
  status: CaseStatus;
  client_name: string;
  amount: number | null;
};

const TONE_BAR: Record<string, string> = {
  green: "bg-brand-green",
  yellow: "bg-brand-yellow",
  blue: "bg-brand-blueGray",
  red: "bg-[#E0653A]",
  dark: "bg-brand-dark",
};

function Card({ c }: { c: KanbanCase }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: c.id,
  });
  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)` }
    : undefined;
  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`cursor-grab rounded-brand-sm border border-brand-light bg-white p-3 shadow-soft active:cursor-grabbing ${
        isDragging ? "opacity-50" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-brand-dark">{c.code}</span>
        <Link
          href={`/casos/${c.id}`}
          className="text-[11px] font-bold text-brand-greenDark hover:underline"
          onPointerDown={(e) => e.stopPropagation()}
        >
          abrir
        </Link>
      </div>
      <p className="mt-1 truncate text-sm text-brand-ink">{c.client_name}</p>
      <p className="text-xs text-brand-text">{formatCOP(c.amount)}</p>
    </div>
  );
}

function Column({
  status,
  cases,
}: {
  status: CaseStatus;
  cases: KanbanCase[];
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const meta = CASE_STATUS_META[status];
  return (
    <div className="flex w-72 shrink-0 flex-col">
      <div className="mb-2 flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-bold text-brand-dark">
          <span className={`h-2.5 w-2.5 rounded-full ${TONE_BAR[meta.badge]}`} />
          {meta.label}
        </span>
        <span className="text-xs font-bold text-brand-text">{cases.length}</span>
      </div>
      <div
        ref={setNodeRef}
        className={`flex min-h-[120px] flex-1 flex-col gap-2 rounded-brand border border-dashed p-2 transition-colors ${
          isOver ? "border-brand-green bg-brand-green/5" : "border-brand-light bg-brand-light/30"
        }`}
      >
        {cases.map((c) => (
          <Card key={c.id} c={c} />
        ))}
      </div>
    </div>
  );
}

export function KanbanBoard({ initial }: { initial: KanbanCase[] }) {
  const [cases, setCases] = useState<KanbanCase[]>(initial);
  const [error, setError] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  async function onDragEnd(e: DragEndEvent) {
    const id = String(e.active.id);
    const newStatus = e.over?.id as CaseStatus | undefined;
    if (!newStatus) return;
    const current = cases.find((c) => c.id === id);
    if (!current || current.status === newStatus) return;

    const prev = cases;
    setCases((cs) => cs.map((c) => (c.id === id ? { ...c, status: newStatus } : c)));
    setError(null);

    const res = await changeCaseStatus(id, newStatus);
    if (!res.ok) {
      setCases(prev); // revertir
      setError(res.error ?? "No se pudo cambiar el estado.");
    }
  }

  return (
    <div>
      {error ? (
        <div className="mb-4 rounded-brand-sm bg-[#FDEBEC] px-4 py-3 text-sm font-medium text-[#9F2F2D]">
          {error}
        </div>
      ) : null}
      <DndContext sensors={sensors} onDragEnd={onDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {CASE_STATUS_ORDER.map((status) => (
            <Column
              key={status}
              status={status}
              cases={cases.filter((c) => c.status === status)}
            />
          ))}
        </div>
      </DndContext>
    </div>
  );
}
