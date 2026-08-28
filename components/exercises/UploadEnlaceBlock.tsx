"use client";

export function UploadEnlaceBlock({
  enlace,
  opcional,
  onChange,
}: {
  enlace: string | null;
  opcional: boolean;
  onChange: (enlace: string | null) => void;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-dosalas-negro mb-1.5">
        Enlace {opcional && <span className="text-dosalas-gris-2 font-normal">(opcional)</span>}
      </label>
      <input
        type="url"
        value={enlace ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
        placeholder="https://drive.google.com/..."
        className="w-full rounded-lg border border-dosalas-gris-1 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-dosalas-negro"
      />
    </div>
  );
}
