"use client";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { RankingItem } from "@/lib/exercises/types";

function Row({
  item,
  position,
  delegable,
  delegado,
  onToggleDelegado,
}: {
  item: RankingItem;
  position: number;
  delegable: boolean;
  delegado: boolean;
  onToggleDelegado: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 rounded-lg border bg-white px-4 py-3 ${
        isDragging ? "shadow-lg border-dosalas-gris-2" : "border-dosalas-gris-1"
      }`}
    >
      <span
        {...attributes}
        {...listeners}
        className="flex-none w-8 text-xs font-mono text-dosalas-gris-3 cursor-grab active:cursor-grabbing select-none"
      >
        #{position}
      </span>
      <span className="flex-1 text-sm text-dosalas-negro">{item.label}</span>
      {delegable && (
        <label className="flex-none flex items-center gap-1.5 text-xs text-dosalas-gris-4">
          <input type="checkbox" checked={delegado} onChange={onToggleDelegado} />
          Delego
        </label>
      )}
    </li>
  );
}

export function RankingDelegable({
  items,
  order,
  delegados,
  delegable,
  onChange,
}: {
  items: RankingItem[];
  order: number[];
  delegados: number[];
  delegable: boolean;
  onChange: (order: number[], delegados: number[]) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = order.indexOf(Number(active.id));
    const newIndex = order.indexOf(Number(over.id));
    const next = [...order];
    next.splice(oldIndex, 1);
    next.splice(newIndex, 0, Number(active.id));
    onChange(next, delegados);
  }

  function toggleDelegado(id: number) {
    const next = delegados.includes(id) ? delegados.filter((d) => d !== id) : [...delegados, id];
    onChange(order, next);
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={order} strategy={verticalListSortingStrategy}>
        <ul className="flex flex-col gap-2">
          {order.map((id, idx) => (
            <Row
              key={id}
              item={byId[id]}
              position={idx + 1}
              delegable={delegable}
              delegado={delegados.includes(id)}
              onToggleDelegado={() => toggleDelegado(id)}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
