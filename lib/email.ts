import { Resend } from "resend";
import { Report, ScoredSection } from "./scoring";
import { BrechaCompetencia } from "./exercises/aggregation";
import { Competencia, COMPETENCIA_LABELS, COMPETENCIAS } from "./exercises/types";
import { EXERCISES } from "./exercises/data";

type CompetencyReport = {
  brecha: BrechaCompetencia[];
  coherencia: string | null;
  flags: { exerciseId: string; flag: string }[];
  pendientes: string[];
};

function escapeHtml(str: string) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderSection(section: ScoredSection): string {
  const heading = `<h3 style="margin:24px 0 8px;font-size:16px;color:#221f27">${escapeHtml(section.title)}</h3>`;

  if (section.ranked) {
    const rows = section.ranked
      .map((r) => `<li style="margin:2px 0">#${r.position} — ${escapeHtml(r.label)}</li>`)
      .join("");
    return `${heading}<ol style="margin:0;padding-left:20px">${rows}</ol>`;
  }

  if (section.ratings) {
    const rows = section.ratings
      .map((r) => `<li style="margin:2px 0">${escapeHtml(r.label)}: <strong>${r.value}</strong></li>`)
      .join("");
    const avg =
      section.average !== undefined
        ? `<p style="margin:6px 0;color:#62617b">Promedio: <strong>${section.average.toFixed(1)}</strong></p>`
        : "";
    return `${heading}<ul style="margin:0;padding-left:20px">${rows}</ul>${avg}`;
  }

  if (section.text) {
    return `${heading}<p style="white-space:pre-wrap;margin:0;color:#43425a">${escapeHtml(section.text)}</p>`;
  }

  return `${heading}<p style="color:#9496a9">Sin respuesta</p>`;
}

function tituloEjercicio(exerciseId: string): string {
  return EXERCISES.find((e) => e.id === exerciseId)?.titulo ?? exerciseId;
}

function renderCompetencyReportHtml(competencyScores: Record<Competencia, number | null>, competencyReport: CompetencyReport): string {
  const filasCompetencias = COMPETENCIAS.map((c) => {
    const valor = competencyScores[c];
    return `<li style="margin:2px 0">${escapeHtml(COMPETENCIA_LABELS[c])}: <strong>${valor !== null ? valor.toFixed(1) : "—"}</strong></li>`;
  }).join("");

  const filasBrecha = competencyReport.brecha.length
    ? competencyReport.brecha
        .map(
          (b) =>
            `<li style="margin:2px 0">${escapeHtml(COMPETENCIA_LABELS[b.competencia])}: autopercepción ${b.autopercepcion.toFixed(1)} vs. obtenido ${b.obtenido.toFixed(1)} — brecha ${b.brecha > 0 ? "+" : ""}${b.brecha.toFixed(1)}${b.destacar ? " ⚠️ tema para entrevista" : ""}</li>`
        )
        .join("")
    : "<li>Sin datos suficientes</li>";

  const flagsHtml = competencyReport.flags.length
    ? `<ul style="margin:0;padding-left:20px">${competencyReport.flags
        .map((f) => `<li style="margin:2px 0">${escapeHtml(tituloEjercicio(f.exerciseId))}: <strong>${escapeHtml(f.flag)}</strong></li>`)
        .join("")}</ul>`
    : "<p style=\"color:#9496a9;margin:0\">Sin flags</p>";

  const pendientesHtml = competencyReport.pendientes.length
    ? `<p style="color:#b45309;margin:4px 0">Pendientes de evaluación manual: ${competencyReport.pendientes
        .map((id) => escapeHtml(tituloEjercicio(id)))
        .join(", ")}</p>`
    : "";

  const coherenciaHtml = competencyReport.coherencia
    ? `<p style="margin:0;white-space:pre-wrap;color:#43425a">${escapeHtml(competencyReport.coherencia)}</p>`
    : "<p style=\"color:#9496a9;margin:0\">No se pudo generar</p>";

  return `
    <h3 style="margin:24px 0 8px;font-size:16px;color:#221f27">Competencias (1–7)</h3>
    <ul style="margin:0;padding-left:20px">${filasCompetencias}</ul>
    ${pendientesHtml}
    <h3 style="margin:24px 0 8px;font-size:16px;color:#221f27">Brecha de autopercepción</h3>
    <ul style="margin:0;padding-left:20px">${filasBrecha}</ul>
    <h3 style="margin:24px 0 8px;font-size:16px;color:#221f27">Coherencia motivacional</h3>
    ${coherenciaHtml}
    <h3 style="margin:24px 0 8px;font-size:16px;color:#221f27">Flags</h3>
    ${flagsHtml}
  `;
}

function siteUrl(): string {
  if (process.env.SITE_URL) return process.env.SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}

export function renderReportHtml(params: {
  applicantId: string;
  applicantName: string | null;
  applicantEmail: string;
  cvFilename: string;
  report: Report;
  competencyScores: Record<Competencia, number | null>;
  competencyReport: CompetencyReport;
  submittedAt: Date;
}): string {
  const { applicantId, applicantName, applicantEmail, cvFilename, report, competencyScores, competencyReport, submittedAt } = params;
  const sectionsHtml = report.sections.map(renderSection).join("");
  const competencyHtml = renderCompetencyReportHtml(competencyScores, competencyReport);
  const adminUrl = `${siteUrl()}/admin/${applicantId}`;
  const cvUrl = `${siteUrl()}/api/admin/cv/${applicantId}`;

  return `
  <div style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;max-width:640px;margin:0 auto;color:#221f27">
    <h2 style="margin-bottom:4px">Nuevo cuestionario recibido</h2>
    <p style="margin-top:0;color:#62617b">
      ${escapeHtml(applicantName ?? "Sin nombre")} (${escapeHtml(applicantEmail)})<br/>
      Enviado el ${submittedAt.toLocaleString("es-CL", { timeZone: "America/Santiago" })}
    </p>
    <p style="margin:12px 0">
      <a href="${adminUrl}" style="color:#221f27;font-weight:600">Ver informe completo →</a><br/>
      <a href="${cvUrl}" style="color:#221f27;font-weight:600">Descargar CV (${escapeHtml(cvFilename)}) →</a>
    </p>
    <p style="margin:4px 0 16px;color:#9496a9;font-size:12px">
      Estos enlaces requieren iniciar sesión con tu cuenta @dosalas.cl.
    </p>
    <hr style="border:none;border-top:1px solid #c0c0cf;margin:16px 0"/>
    ${competencyHtml}
    <hr style="border:none;border-top:1px solid #c0c0cf;margin:16px 0"/>
    ${sectionsHtml}
  </div>`;
}

export async function sendReportEmail(params: {
  applicantId: string;
  applicantName: string | null;
  applicantEmail: string;
  cvFilename: string;
  report: Report;
  competencyScores: Record<Competencia, number | null>;
  competencyReport: CompetencyReport;
  procesoNombre: string;
  match: { global: number; semaforo: string } | null;
  submittedAt: Date;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.REPORT_FROM_EMAIL;
  const to = process.env.REPORT_RECIPIENT_EMAILS?.split(",").map((e) => e.trim()).filter(Boolean);

  if (!apiKey || !from || !to?.length) {
    console.warn(
      "Email de informe no enviado: falta RESEND_API_KEY, REPORT_FROM_EMAIL o REPORT_RECIPIENT_EMAILS."
    );
    return { sent: false as const };
  }

  const resend = new Resend(apiKey);
  const html = renderReportHtml(params);
  const nombre = params.applicantName ?? params.applicantEmail;
  const matchTexto = params.match ? ` — Match ${params.match.global.toFixed(0)}% (${params.match.semaforo})` : "";

  await resend.emails.send({
    from,
    to,
    subject: `[${params.procesoNombre}] ${nombre}${matchTexto}`,
    html,
  });

  return { sent: true as const };
}
