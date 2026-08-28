import { BriefMatchResult } from "@/lib/match/ai";

const COLOR: Record<BriefMatchResult["match"], string> = {
  alto: "text-green-700",
  medio: "text-amber-700",
  bajo: "text-red-700",
};

const LABEL: Record<BriefMatchResult["match"], string> = {
  alto: "Alto",
  medio: "Medio",
  bajo: "Bajo",
};

export function BriefMatchView({ brief, resultado }: { brief: string; resultado: BriefMatchResult }) {
  return (
    <div className="rounded-lg border border-dosalas-gris-1 bg-white p-5 mb-6">
      <h3 className="text-sm font-semibold text-dosalas-negro mb-2">Match con el brief del equipo</h3>
      <p className="text-xs text-dosalas-gris-3 mb-3 whitespace-pre-wrap">“{brief}”</p>
      <p className={`text-lg font-medium ${COLOR[resultado.match]}`}>{LABEL[resultado.match]}</p>
      <p className="text-sm text-dosalas-gris-4 mt-2">{resultado.justificacion}</p>

      {resultado.senales_a_favor.length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-medium text-dosalas-negro mb-1">A favor</p>
          <ul className="list-disc pl-4 text-xs text-dosalas-gris-4">
            {resultado.senales_a_favor.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}

      {resultado.senales_en_contra.length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-medium text-dosalas-negro mb-1">En contra</p>
          <ul className="list-disc pl-4 text-xs text-dosalas-gris-4">
            {resultado.senales_en_contra.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
