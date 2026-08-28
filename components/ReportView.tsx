import { Report } from "@/lib/scoring";

export function ReportView({ report }: { report: Report }) {
  return (
    <div className="flex flex-col gap-6">
      {report.sections.map((section) => (
        <div key={section.id} className="rounded-lg border border-dosalas-gris-1 bg-white p-5">
          <h3 className="text-sm font-semibold text-dosalas-negro">{section.title}</h3>

          {section.ranked && (
            <ol className="mt-3 flex flex-col gap-1">
              {section.ranked.map((r) => (
                <li key={r.key} className="text-sm text-dosalas-gris-4">
                  <span className="inline-block w-8 font-mono text-dosalas-gris-2">#{r.position}</span>
                  {r.label}
                </li>
              ))}
            </ol>
          )}

          {section.ratings && (
            <div className="mt-3">
              <ul className="flex flex-col gap-1">
                {section.ratings.map((r) => (
                  <li key={r.key} className="text-sm text-dosalas-gris-4 flex justify-between max-w-md">
                    <span>{r.label}</span>
                    <span className="font-medium">{r.value}</span>
                  </li>
                ))}
              </ul>
              {section.average !== undefined && (
                <p className="mt-2 text-xs text-dosalas-gris-3">
                  Promedio: <span className="font-medium">{section.average.toFixed(1)}</span>
                </p>
              )}
            </div>
          )}

          {section.text && (
            <p className="mt-3 text-sm text-dosalas-gris-4 whitespace-pre-wrap">{section.text}</p>
          )}
        </div>
      ))}
    </div>
  );
}
