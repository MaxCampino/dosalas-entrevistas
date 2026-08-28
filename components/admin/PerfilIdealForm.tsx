"use client";

import { useState } from "react";
import { FORTALEZAS, MARCAS, VALORES_TRABAJO } from "@/lib/questions";
import { COMPETENCIAS, COMPETENCIA_LABELS } from "@/lib/exercises/types";
import { PerfilIdealData } from "@/lib/match/types";
import { RankingList } from "@/components/RankingList";

const FLAGS_CONOCIDOS = ["responsabilidad_evasiva", "requiere_presupuesto"];

export function PerfilIdealForm({
  procesoId,
  initialData,
  onSave,
}: {
  procesoId: string;
  initialData: PerfilIdealData;
  onSave: (procesoId: string, data: PerfilIdealData) => Promise<void>;
}) {
  const [data, setData] = useState<PerfilIdealData>(initialData);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);

  const pesoTotal = data.pesos.competencias + data.pesos.fortalezas + (data.ignorarMarcas ? 0 : data.pesos.marcas) + data.pesos.prioridades + data.pesos.brecha;

  async function handleSave() {
    setSaving(true);
    try {
      await onSave(procesoId, data);
      setSavedAt(new Date());
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <section>
        <h3 className="text-sm font-semibold text-dosalas-negro mb-3">Competencias objetivo</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-left text-dosalas-gris-3">
                <th className="py-1 pr-2 font-medium">Competencia</th>
                <th className="py-1 px-2 font-medium">Objetivo (1-7)</th>
                <th className="py-1 px-2 font-medium">Importancia (1-5)</th>
                <th className="py-1 px-2 font-medium">Mínimo excluyente</th>
                <th className="py-1 px-2 font-medium">Penalizar exceso</th>
              </tr>
            </thead>
            <tbody>
              {COMPETENCIAS.map((c) => {
                const cfg = data.competencias[c];
                return (
                  <tr key={c} className="border-t border-dosalas-gris-1">
                    <td className="py-2 pr-2 text-dosalas-negro">{COMPETENCIA_LABELS[c]}</td>
                    <td className="py-2 px-2">
                      <input
                        type="number"
                        min={1}
                        max={7}
                        step={0.5}
                        value={cfg.objetivo}
                        onChange={(e) =>
                          setData((d) => ({ ...d, competencias: { ...d.competencias, [c]: { ...cfg, objetivo: Number(e.target.value) } } }))
                        }
                        className="w-16 rounded border border-dosalas-gris-1 px-2 py-1"
                      />
                    </td>
                    <td className="py-2 px-2">
                      <input
                        type="number"
                        min={1}
                        max={5}
                        value={cfg.importancia}
                        onChange={(e) =>
                          setData((d) => ({ ...d, competencias: { ...d.competencias, [c]: { ...cfg, importancia: Number(e.target.value) } } }))
                        }
                        className="w-16 rounded border border-dosalas-gris-1 px-2 py-1"
                      />
                    </td>
                    <td className="py-2 px-2">
                      <input
                        type="number"
                        min={1}
                        max={7}
                        placeholder="ninguno"
                        value={cfg.minimoExcluyente ?? ""}
                        onChange={(e) =>
                          setData((d) => ({
                            ...d,
                            competencias: { ...d.competencias, [c]: { ...cfg, minimoExcluyente: e.target.value === "" ? null : Number(e.target.value) } },
                          }))
                        }
                        className="w-20 rounded border border-dosalas-gris-1 px-2 py-1"
                      />
                    </td>
                    <td className="py-2 px-2">
                      <input
                        type="checkbox"
                        checked={cfg.penalizarExceso}
                        onChange={(e) =>
                          setData((d) => ({ ...d, competencias: { ...d.competencias, [c]: { ...cfg, penalizarExceso: e.target.checked } } }))
                        }
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h3 className="text-sm font-semibold text-dosalas-negro mb-3">Ranking ideal de fortalezas</h3>
        <RankingList
          items={FORTALEZAS}
          order={data.rankingFortalezas}
          onChange={(order) => setData((d) => ({ ...d, rankingFortalezas: order }))}
          bestLabel="Más necesaria"
          worstLabel="Menos necesaria"
        />
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-dosalas-negro">Afinidad de marcas esperada</h3>
          <label className="flex items-center gap-2 text-xs text-dosalas-gris-4">
            <input
              type="checkbox"
              checked={data.ignorarMarcas}
              onChange={(e) => setData((d) => ({ ...d, ignorarMarcas: e.target.checked }))}
            />
            Ignorar marcas en este proceso
          </label>
        </div>
        {!data.ignorarMarcas && (
          <RankingList
            items={MARCAS}
            order={data.rankingMarcas}
            onChange={(order) => setData((d) => ({ ...d, rankingMarcas: order }))}
            bestLabel="Más relevante"
            worstLabel="Menos relevante"
          />
        )}
      </section>

      <section>
        <h3 className="text-sm font-semibold text-dosalas-negro mb-3">Prioridades que la agencia ofrece en este cargo</h3>
        <RankingList
          items={VALORES_TRABAJO}
          order={data.rankingPrioridades}
          onChange={(order) => setData((d) => ({ ...d, rankingPrioridades: order }))}
          bestLabel="Más presente"
          worstLabel="Menos presente"
        />
      </section>

      <section>
        <h3 className="text-sm font-semibold text-dosalas-negro mb-3">Tolerancias y exclusiones</h3>
        <div className="flex flex-col gap-3 max-w-md">
          <label className="text-sm text-dosalas-gris-4 flex items-center justify-between">
            Brecha de autopercepción máxima aceptable
            <input
              type="number"
              min={0}
              max={6}
              step={0.5}
              value={data.brechaAutopercepcionMax}
              onChange={(e) => setData((d) => ({ ...d, brechaAutopercepcionMax: Number(e.target.value) }))}
              className="w-20 rounded border border-dosalas-gris-1 px-2 py-1"
            />
          </label>

          <div>
            <p className="text-sm text-dosalas-gris-4 mb-1">Flags excluyentes</p>
            <div className="flex flex-wrap gap-2">
              {FLAGS_CONOCIDOS.map((flag) => (
                <label key={flag} className="flex items-center gap-1.5 text-xs text-dosalas-gris-4 border border-dosalas-gris-1 rounded-full px-2.5 py-1">
                  <input
                    type="checkbox"
                    checked={data.flagsExcluyentes.includes(flag)}
                    onChange={(e) =>
                      setData((d) => ({
                        ...d,
                        flagsExcluyentes: e.target.checked ? [...d.flagsExcluyentes, flag] : d.flagsExcluyentes.filter((f) => f !== flag),
                      }))
                    }
                  />
                  {flag}
                </label>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm text-dosalas-gris-4 mb-1">Flags penalizantes (puntos a restar del match)</p>
            <div className="flex flex-col gap-1">
              {FLAGS_CONOCIDOS.map((flag) => {
                const actual = data.flagsPenalizantes.find((f) => f.flag === flag);
                return (
                  <label key={flag} className="flex items-center justify-between text-xs text-dosalas-gris-4 max-w-xs">
                    {flag}
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={actual?.puntos ?? 0}
                      onChange={(e) => {
                        const puntos = Number(e.target.value);
                        setData((d) => {
                          const sinEsteFlag = d.flagsPenalizantes.filter((f) => f.flag !== flag);
                          return { ...d, flagsPenalizantes: puntos > 0 ? [...sinEsteFlag, { flag, puntos }] : sinEsteFlag };
                        });
                      }}
                      className="w-16 rounded border border-dosalas-gris-1 px-2 py-1"
                    />
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section>
        <h3 className="text-sm font-semibold text-dosalas-negro mb-3">
          Ponderación del match {pesoTotal !== 100 && <span className="text-amber-700 font-normal">(suma {pesoTotal.toFixed(0)}%, debería ser 100%)</span>}
        </h3>
        <div className="flex flex-col gap-2 max-w-md">
          {(["competencias", "fortalezas", "marcas", "prioridades", "brecha"] as const).map((bloque) => (
            <label key={bloque} className="flex items-center justify-between text-sm text-dosalas-gris-4">
              {bloque}
              <input
                type="number"
                min={0}
                max={100}
                disabled={bloque === "marcas" && data.ignorarMarcas}
                value={data.pesos[bloque]}
                onChange={(e) => setData((d) => ({ ...d, pesos: { ...d.pesos, [bloque]: Number(e.target.value) } }))}
                className="w-20 rounded border border-dosalas-gris-1 px-2 py-1 disabled:opacity-40"
              />
            </label>
          ))}
        </div>
      </section>

      <section>
        <h3 className="text-sm font-semibold text-dosalas-negro mb-3">Semáforo</h3>
        <div className="flex gap-4 text-sm text-dosalas-gris-4">
          <label className="flex items-center gap-2">
            Verde desde
            <input
              type="number"
              value={data.semaforo.verde}
              onChange={(e) => setData((d) => ({ ...d, semaforo: { ...d.semaforo, verde: Number(e.target.value) } }))}
              className="w-16 rounded border border-dosalas-gris-1 px-2 py-1"
            />
            %
          </label>
          <label className="flex items-center gap-2">
            Amarillo desde
            <input
              type="number"
              value={data.semaforo.amarillo}
              onChange={(e) => setData((d) => ({ ...d, semaforo: { ...d.semaforo, amarillo: Number(e.target.value) } }))}
              className="w-16 rounded border border-dosalas-gris-1 px-2 py-1"
            />
            %
          </label>
        </div>
      </section>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="rounded-full bg-dosalas-negro text-white px-5 py-2 text-sm font-medium hover:bg-dosalas-grafito-1 disabled:opacity-50"
        >
          {saving ? "Guardando..." : "Guardar mi perfil ideal"}
        </button>
        {savedAt && <span className="text-xs text-dosalas-gris-3">Guardado {savedAt.toLocaleTimeString("es-CL")}</span>}
      </div>
    </div>
  );
}
