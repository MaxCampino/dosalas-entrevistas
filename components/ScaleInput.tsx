"use client";

export function ScaleInput({
  label,
  min,
  max,
  value,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  value: number | undefined;
  onChange: (value: number) => void;
}) {
  const options = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  return (
    <div className="rounded-lg border border-dosalas-gris-1 bg-white px-4 py-3">
      <p className="text-sm text-dosalas-negro mb-3">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`h-9 w-9 rounded-full text-sm font-medium border transition-colors ${
              value === n
                ? "bg-dosalas-negro text-white border-dosalas-negro"
                : "bg-white text-dosalas-gris-4 border-dosalas-gris-1 hover:border-dosalas-gris-3"
            }`}
            aria-pressed={value === n}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
