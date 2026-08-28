"use client";

export function DeteccionBlock({
  maxLineas,
  lineas,
  onChange,
}: {
  maxLineas: number;
  lineas: string[];
  onChange: (lineas: string[]) => void;
}) {
  const padded = [...lineas];
  while (padded.length < maxLineas) padded.push("");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        {padded.map((linea, idx) => (
          <input
            key={idx}
            type="text"
            value={linea}
            onChange={(e) => {
              const next = [...padded];
              next[idx] = e.target.value;
              onChange(next);
            }}
            placeholder={`Corrección ${idx + 1}`}
            className="w-full rounded-lg border border-dosalas-gris-1 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-dosalas-negro"
          />
        ))}
      </div>
    </div>
  );
}
