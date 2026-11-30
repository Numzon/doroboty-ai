import { z } from "zod";

/** Shared by the job editor, the domain model and the dev/preview server endpoint. Keep it free of browser APIs. */
export const SCREENING_ENDPOINT = "api/screening-questions";
export const MIN_SCREENING_QUESTIONS = 2;
export const MAX_SCREENING_QUESTIONS = 4;
export const MIN_QUESTION_LENGTH = 10;
export const MAX_QUESTION_LENGTH = 500;

const questionText = z.string().trim().min(MIN_QUESTION_LENGTH).max(MAX_QUESTION_LENGTH);
const questionId = z
  .string()
  .min(1)
  .max(100)
  .regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/);

export const screeningQuestionSchema = z.object({ id: questionId, text: questionText });
export type ScreeningQuestion = z.infer<typeof screeningQuestionSchema>;

/** Approved per-job set: every candidate for the job answers exactly these questions. */
export const screeningQuestionsSchema = z
  .array(screeningQuestionSchema)
  .min(MIN_SCREENING_QUESTIONS)
  .max(MAX_SCREENING_QUESTIONS)
  .refine((list) => new Set(list.map((q) => q.id)).size === list.length, {
    message: "Duplicate question identifiers",
  });

/** Input the recruiter provides for a proposal. No candidate data is ever part of it. */
export const screeningRequestSchema = z.object({
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().min(30).max(12000),
  requirements: z.string().trim().min(10).max(4000),
});
export type ScreeningRequest = z.infer<typeof screeningRequestSchema>;

/** Proposal returned by the endpoint; the recruiter edits it before approval. */
export const screeningProposalSchema = z.object({
  questions: z.array(questionText).min(MIN_SCREENING_QUESTIONS).max(MAX_SCREENING_QUESTIONS),
});
export type ScreeningProposal = z.infer<typeof screeningProposalSchema>;

export const screeningAnswerInputSchema = z.object({
  questionId,
  answer: z.string().trim().max(12000),
});
export type ScreeningAnswerInput = z.infer<typeof screeningAnswerInputSchema>;
