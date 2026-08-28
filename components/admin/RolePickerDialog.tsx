"use client";

import { useState } from "react";
import { crearProceso } from "@/app/admin/procesos/actions";

const ROLES = [
  "Gerente de Proyecto",
  "Director de Cuentas",
  "Ejecutivo de Cuenta",
  "Director de Arte",
  "Director Creativo",
  "Diseñador",
  "Community Manager",
  "Otros",
];

export function RolePickerDialog() {
  const [rolAbierto, setRolAbierto] = useState<string | null>(null);
  const [cargo, setCargo] = useState("");
  const [nombre, setNombre] = useState("");
  const [brief, setBrief] = useState("");
  const [enviando, setEnviando] = useState(false);

  function abrir(rol: string) {
    const esOtros = rol === "Otros";
    setRolAbierto(rol);
    setCargo(esOtros ? "" : rol);
    setNombre(
      esOtros
        ? ""
        : `${rol} — ${new Date().toLocaleDateString("es-CL", { month: "long", year: "numeric" })}`
    );
    setBrief("");
  }

  function cerrar() {
    setRolAbierto(null);
  }

  async function handleSubmit(formData: FormData) {
    setEnviando(true);
    try {
      await crearProceso(formData);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-8">
        {ROLES.map((rol) => (
          <button
            key={rol}
            type="button"
            onClick={() => abrir(rol)}
            className="rounded-lg border border-dosalas-gris-1 bg-white px-4 py-4 text-sm text-dosalas-negro text-center hover:bg-dosalas-perla hover:border-dosalas-gris-2 transition-colors"
          >
            {rol}
          </button>
        ))}
      </div>

      {rolAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
            <h2 className="text-sm font-semibold text-dosalas-negro mb-1">Nuevo proceso — {rolAbierto}</h2>
            <p className="text-xs text-dosalas-gris-3 mb-4">
              Describe el tipo de talento que buscan para este cargo, más allá del título. Por
              ejemplo: “un gerente de proyecto más vinculado a marcas de moda que a marcas
              corporativas”. Este brief se usa para evaluar el match cualitativo de cada postulante.
            </p>

            <form action={handleSubmit} className="flex flex-col gap-3">
              <div>
                <label className="block text-xs font-medium text-dosalas-gris-4 mb-1">Nombre del proceso</label>
                <input
                  name="nombre"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                  className="w-full rounded-lg border border-dosalas-gris-1 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dosalas-negro"
                />
              </div>

              {rolAbierto === "Otros" ? (
                <div>
                  <label className="block text-xs font-medium text-dosalas-gris-4 mb-1">Cargo</label>
                  <input
                    name="cargo"
                    value={cargo}
                    onChange={(e) => setCargo(e.target.value)}
                    required
                    placeholder="Nombre del cargo"
                    className="w-full rounded-lg border border-dosalas-gris-1 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dosalas-negro"
                  />
                </div>
              ) : (
                <input type="hidden" name="cargo" value={cargo} />
              )}

              <div>
                <label className="block text-xs font-medium text-dosalas-gris-4 mb-1">
                  Brief del perfil buscado <span className="font-normal">(opcional)</span>
                </label>
                <textarea
                  name="brief"
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  rows={4}
                  placeholder="Describe el tipo de talento que buscan para este cargo..."
                  className="w-full rounded-lg border border-dosalas-gris-1 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dosalas-negro"
                />
              </div>

              <div className="mt-2 flex items-center justify-end gap-3">
                <button type="button" onClick={cerrar} className="text-sm text-dosalas-gris-3 hover:underline">
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={enviando}
                  className="rounded-full bg-dosalas-negro text-white px-5 py-2 text-sm font-medium hover:bg-dosalas-grafito-1 disabled:opacity-50"
                >
                  {enviando ? "Creando..." : "Crear proceso"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
