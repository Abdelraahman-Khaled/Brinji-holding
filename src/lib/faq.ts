export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_MAX = 30;

/** Stored JSON → complete questions and answers */
export function faqItems(value: unknown): FaqItem[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((v) =>
    typeof v?.question === "string" && typeof v?.answer === "string" && v.question && v.answer ? [{ question: v.question, answer: v.answer }] : [],
  );
}
