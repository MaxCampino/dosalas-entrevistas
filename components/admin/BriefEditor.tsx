"use client";

import { useState } from "react";

export function BriefEditor({
  procesoId,
  initialBrief,
  onSave,
}: {
  procesoId: string;
  initialBrief: string;
  onSave: (procesoId: string, brief: string) => Promise<void>;
}) {
  const [brief, setBrief] = useState(initialBrief);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);

  async function handleSave() {
    setSaving(true);
    try {
      await onSave(procesoId, brief);
      setSavedAt(new Date());
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-lg border border-dosalas-gris-1 bg-white p-5 mb-8">
      <h2 className="text-sm font-semibold text-dosalas-negro mb-1">Brief del perfil buscado</h2>
      <p className="text-xs text-dosalas-gris-3 mb-3">
        Describe el tipo de talento que buscan para este cargo, más allá del título (ej. afinidad
        con marcas de moda vs. corporativas). Se usa para evaluar el match cualitativo de cada
        postulante en su informe.
      </p>
      <textarea
        value={brief}
        onChange={(e) => setBrief(e.target.value)}
        rows={3}
        className="w-full rounded-lg border border-dosalas-gris-1 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dosalas-negro"
      />
      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="rounded-full bg-dosalas-negro text-white px-4 py-1.5 text-xs font-medium hover:bg-dosalas-grafito-1 disabled:opacity-50"
        >
          {saving ? "Guardando..." : "Guardar brief"}
        </button>
        {savedAt && <span className="text-xs text-dosalas-gris-3">Guardado {savedAt.toLocaleTimeString("es-CL")}</span>}
      </div>
    </div>
  );
}
