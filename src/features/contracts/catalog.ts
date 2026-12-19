import { answerQuestion, initialDream, questions, type DreamState } from "../story/dream";
import { z } from "zod";

/** Values are the existing versioned display strings; no translation or legacy coercion. */
export const catalogVersion = "en66-m22-23-v1" as const;
export const questionnaireCatalog = questions;
export type AnswerValidation = { success: true; state: DreamState } | { success: false; reason: string };
const answerRecord = z.record(z.string(), z.array(z.string()));

/** Browser-safe adapter: validate untrusted draft or complete response against the gameplay catalog. */
export function validateAnswers(input: unknown, mode: "draft" | "final" | "accepted"): AnswerValidation {
  const parsed = answerRecord.safeParse(input);
  if (!parsed.success) return { success: false, reason: "invalid_answers" };
  const answers = parsed.data;
  if (Object.keys(answers).some(id => !questions.some(q => q.id === id))) return { success: false, reason: "unknown_question" };
  let state = initialDream();
  for (const question of questions) {
    if (!Object.prototype.hasOwnProperty.call(answers, question.id)) continue;
    const values = answers[question.id];
    if (!Array.isArray(values) || values.some(value => typeof value !== "string")) return { success: false, reason: "invalid_type" };
    // Whitespace-only values must not be silently treated as an optional skip.
    if (values.some(value => !value.trim())) return { success: false, reason: "empty_value" };
    const next = answerQuestion(state, question, values);
    if (!next) return { success: false, reason: `invalid_${question.id}` };
    state = next;
  }
  if (mode !== "draft") {
    for (const question of questions) {
      // Only revalidating an already accepted historical row may omit this M21 addition.
      if (mode === "accepted" && question.id === "table_challenge" && (answers.partner || answers.extras || answers.priorities)) continue;
      if (question.id === "suggestions" || question.optional || question.retired) continue;
      if (question.conditional === "artist" && !state.planning.artists?.length) continue;
      if (!state.planning[question.id]?.length) return { success: false, reason: `missing_${question.id}` };
    }
  }
  return { success: true, state };
}

/** Existing historical fields can round-trip, but cannot be created, removed or edited. */
export function retiredUnchanged(next:Record<string,string[]>, prior:Record<string,string[]>):boolean {
  return questions.every(q=>!q.retired || JSON.stringify(next[q.id])===JSON.stringify(prior[q.id]));
}
