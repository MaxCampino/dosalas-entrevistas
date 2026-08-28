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
import { RankingItem } from "@/lib/questions";

function SortableRow({
  item,
  position,
  bestLabel,
  worstLabel,
  total,
}: {
  item: RankingItem;
  position: number;
  bestLabel: string;
  worstLabel: string;
  total: number;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.key,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const badge = position === 1 ? bestLabel : position === total ? worstLabel : `#${position}`;

  return (
    <li
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`flex items-center gap-3 rounded-lg border bg-white px-4 py-3 cursor-grab active:cursor-grabbing select-none ${
        isDragging ? "shadow-lg border-dosalas-gris-2" : "border-dosalas-gris-1"
      }`}
    >
      <span className="flex-none w-16 text-xs font-medium text-dosalas-gris-3 uppercase tracking-wide">
        {badge}
      </span>
      <span className="text-sm text-dosalas-negro">{item.label}</span>
    </li>
  );
}

export function RankingList({
  items,
  order,
  onChange,
  bestLabel,
  worstLabel,
}: {
  items: RankingItem[];
  order: string[];
  onChange: (order: string[]) => void;
  bestLabel: string;
  worstLabel: string;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const byKey = Object.fromEntries(items.map((i) => [i.key, i]));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = order.indexOf(String(active.id));
    const newIndex = order.indexOf(String(over.id));
    const next = [...order];
    next.splice(oldIndex, 1);
    next.splice(newIndex, 0, String(active.id));
    onChange(next);
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={order} strategy={verticalListSortingStrategy}>
        <ul className="flex flex-col gap-2">
          {order.map((key, idx) => (
            <SortableRow
              key={key}
              item={byKey[key]}
              position={idx + 1}
              bestLabel={bestLabel}
              worstLabel={worstLabel}
              total={order.length}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
