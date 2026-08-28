import { and, eq } from "drizzle-orm";
import { db } from "./index";
import { applicants, responses } from "./schema";
import { resolveCurrentProceso } from "./proceso-helpers";

export async function getApplicantStatus(email: string) {
  const proceso = await resolveCurrentProceso();

  const applicant = await db.query.applicants.findFirst({
    where: and(eq(applicants.email, email), eq(applicants.procesoId, proceso.id)),
  });
  const existing = applicant
    ? await db.query.responses.findFirst({ where: eq(responses.applicantId, applicant.id) })
    : null;

  return { proceso, applicant, existing };
}
