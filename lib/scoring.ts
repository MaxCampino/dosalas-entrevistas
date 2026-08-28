import { SECTIONS, Section } from "./questions";

export type AnswerValue =
  | { type: "ranking"; order: string[] }
  | { type: "self-rating"; ratings: Record<string, number> }
  | { type: "likert"; ratings: Record<string, number> }
  | { type: "scenario"; text: string }
  | { type: "open-text"; text: string };

export type Answers = Record<string, AnswerValue>;

export type ScoredSection = {
  id: string;
  title: string;
  type: Section["type"];
  ranked?: { key: string; label: string; position: number }[];
  ratings?: { key: string; label: string; value: number }[];
  average?: number;
  text?: string;
};

export type Report = {
  sections: ScoredSection[];
};

function labelFor(items: { key: string; label: string }[], key: string) {
  return items.find((i) => i.key === key)?.label ?? key;
}

export function scoreAnswers(answers: Answers): Report {
  const sections: ScoredSection[] = SECTIONS.map((section) => {
    const answer = answers[section.id];

    if (section.type === "ranking" && answer?.type === "ranking") {
      const ranked = answer.order.map((key, idx) => ({
        key,
        label: labelFor(section.items, key),
        position: idx + 1,
      }));
      return { id: section.id, title: section.title, type: section.type, ranked };
    }

    if (section.type === "self-rating" && answer?.type === "self-rating") {
      const ratings = section.items.map((item) => ({
        key: item.key,
        label: item.label,
        value: answer.ratings[item.key] ?? 0,
      }));
      const average =
        ratings.reduce((sum, r) => sum + r.value, 0) / (ratings.length || 1);
      return { id: section.id, title: section.title, type: section.type, ratings, average };
    }

    if (section.type === "likert" && answer?.type === "likert") {
      const ratings = section.statements.map((item) => ({
        key: item.key,
        label: item.label,
        value: answer.ratings[item.key] ?? 0,
      }));
      const average =
        ratings.reduce((sum, r) => sum + r.value, 0) / (ratings.length || 1);
      return { id: section.id, title: section.title, type: section.type, ratings, average };
    }

    if ((section.type === "scenario" || section.type === "open-text") && (answer?.type === "scenario" || answer?.type === "open-text")) {
      return { id: section.id, title: section.title, type: section.type, text: answer.text };
    }

    return { id: section.id, title: section.title, type: section.type };
  });

  return { sections };
}
