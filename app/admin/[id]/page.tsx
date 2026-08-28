import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { applicants, responses, matchResults, procesos } from "@/lib/db/schema";
import { ReportView } from "@/components/ReportView";
import { CompetencyReportView } from "@/components/CompetencyReportView";
import { MatchReportView } from "@/components/admin/MatchReportView";
import { BriefMatchView } from "@/components/admin/BriefMatchView";
import { SiteHeader } from "@/components/SiteHeader";
import { Report } from "@/lib/scoring";
import { Competencia } from "@/lib/exercises/types";
import { ExerciseResult, BrechaCompetencia } from "@/lib/exercises/aggregation";
import { MatchEstado, MatchSubpuntajes, MatchCompetenciaDetalle } from "@/lib/match/types";
import { LecturaIndividual, BriefMatchResult } from "@/lib/match/ai";

type CompetencyReport = {
  brecha: BrechaCompetencia[];
  coherencia: string | null;
  flags: { exerciseId: string; flag: string }[];
  pendientes: string[];
};

export default async function AdminApplicantPage(props: PageProps<"/admin/[id]">) {
  const { id } = await props.params;

  const applicant = await db.query.applicants.findFirst({ where: eq(applicants.id, id) });
  if (!applicant) notFound();

  const response = await db.query.responses.findFirst({
    where: eq(responses.applicantId, applicant.id),
  });
  if (!response) notFound();

  const report = response.scores as Report;
  const competencyScores = response.competencyScores as Record<Competencia, number | null>;
  const competencyReport = response.competencyReport as CompetencyReport;
  const exerciseResults = response.exerciseResults as ExerciseResult[];

  const [match, proceso] = await Promise.all([
    db.query.matchResults.findFirst({ where: eq(matchResults.applicantId, applicant.id) }),
    db.query.procesos.findFirst({ where: eq(procesos.id, applicant.procesoId) }),
  ]);

  return (
    <>
      <SiteHeader />
      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-10">
        <Link href="/admin" className="text-sm text-dosalas-gris-3 hover:underline">
          ← Volver
        </Link>

        <div className="mt-4 mb-8">
          <h1 className="text-xl font-semibold text-dosalas-negro">
            {applicant.name ?? "Sin nombre"}
          </h1>
          <p className="text-dosalas-gris-3 text-sm">{applicant.email}</p>
          <p className="text-dosalas-gris-2 text-xs mt-1">
            Enviado el{" "}
            {response.submittedAt.toLocaleString("es-CL", { timeZone: "America/Santiago" })}
          </p>
          <a
            href={`/api/admin/cv/${applicant.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-2 rounded-full border border-dosalas-gris-1 px-4 py-1.5 text-sm text-dosalas-negro hover:bg-dosalas-perla"
          >
            Descargar CV ({response.cvFilename})
          </a>
        </div>

        {match?.matchGlobal !== null && match?.matchGlobal !== undefined && (
          <MatchReportView
            matchGlobal={Number(match.matchGlobal)}
            semaforo={match.semaforo ?? "rojo"}
            estado={match.estado as MatchEstado}
            subpuntajes={match.subpuntajes as MatchSubpuntajes & { detalleCompetencias?: MatchCompetenciaDetalle[] }}
            perfilVersion={match.perfilVersion}
            lecturaIA={match.lecturaIA as LecturaIndividual | null}
          />
        )}

        {Boolean(match?.briefMatch) && proceso?.briefTalento && (
          <BriefMatchView brief={proceso.briefTalento} resultado={match!.briefMatch as BriefMatchResult} />
        )}

        <CompetencyReportView
          competencyScores={competencyScores}
          competencyReport={competencyReport}
          exerciseResults={exerciseResults}
        />

        <div className="mt-8">
          <h2 className="text-sm font-semibold text-dosalas-negro mb-3">Ejercicios originales</h2>
          <ReportView report={report} />
        </div>
      </main>
    </>
  );
}
