"use client";

import { LikertItem } from "@/lib/exercises/types";
import { ScaleInput } from "@/components/ScaleInput";

export function LikertBlock({
  items,
  scaleMin,
  scaleMax,
  ratings,
  onChange,
}: {
  items: LikertItem[];
  scaleMin: number;
  scaleMax: number;
  ratings: Record<string, number>;
  onChange: (ratings: Record<string, number>) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => (
        <ScaleInput
          key={item.id}
          label={item.label}
          min={scaleMin}
          max={scaleMax}
          value={ratings[item.id]}
          onChange={(v) => onChange({ ...ratings, [item.id]: v })}
        />
      ))}
    </div>
  );
}
