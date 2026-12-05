import { useLayoutEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
  MAX_QUESTION_LENGTH,
  MAX_SCREENING_QUESTIONS,
  MIN_QUESTION_LENGTH,
  MIN_SCREENING_QUESTIONS,
  SCREENING_ENDPOINT,
  screeningProposalSchema,
  screeningRequestSchema,
  type ScreeningQuestion,
  type ScreeningRequest,
} from "./screening";
import { Field } from "./workspace";
import { usePostHog } from "@posthog/react";

/** Editable per-job question set; `generated` keeps the untouched AI proposal for later comparison. */
export type ScreeningDraft = {
  requirements: string;
  questions: ScreeningQuestion[];
  generated: string[];
  approved: boolean;
};

const UNAVAILABLE =
  "Generowanie pytań z AI jest niedostępne w tej wersji prototypu. Wpisz pytania ręcznie.";

/** Message for an error response that did not come from our endpoint (static host, hosting firewall, platform). */
function fallbackError(response: Response) {
  if (response.status === 404) return UNAVAILABLE;
  if (response.status === 429) {
    const seconds = Number(response.headers.get("Retry-After"));
    const wait = seconds > 0 ? `za ${Math.ceil(seconds / 60)} min` : "za kilka minut";
    return `Wykorzystano limit propozycji AI. Spróbuj ponownie ${wait} albo wpisz pytania ręcznie.`;
  }
  return "Nie udało się przygotować pytań. Spróbuj ponownie albo wpisz pytania ręcznie.";
}

async function requestProposal(input: ScreeningRequest, distinctId: string) {
  let response: Response;
  try {
    response = await fetch(SCREENING_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-PostHog-Distinct-ID": distinctId,
      },
      body: JSON.stringify(input),
    });
  } catch {
    throw new Error(
      "Nie udało się połączyć z serwerem. Sprawdź połączenie i spróbuj ponownie albo wpisz pytania ręcznie.",
    );
  }
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      body && typeof body === "object" && "error" in body && typeof body.error === "string"
        ? body.error
        : fallbackError(response);
    throw new Error(message);
  }
  const parsed = screeningProposalSchema.safeParse(body);
  if (!parsed.success) throw new Error(UNAVAILABLE);
  return parsed.data.questions;
}

const newQuestionId = () => `pytanie-${crypto.randomUUID()}`;

export function ScreeningQuestionsEditor({
  value,
  onChange,
  context,
  distinctId,
}: {
  value: ScreeningDraft;
  onChange: Dispatch<SetStateAction<ScreeningDraft>>;
  context: { title: string; description: string };
  distinctId: string;
}) {
  const posthog = usePostHog();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const addButton = useRef<HTMLButtonElement>(null);
  const focusAfter = useRef<string | null>(null);
  const { questions } = value;

  useLayoutEffect(() => {
    const target = focusAfter.current;
    focusAfter.current = null;
    if (target === "add") addButton.current?.focus();
    else if (target) document.getElementById(target)?.focus();
  }, [questions]);

  const editQuestions = (next: (current: ScreeningQuestion[]) => ScreeningQuestion[]) =>
    onChange((current) => ({ ...current, questions: next(current.questions), approved: false }));

  async function generate() {
    setError("");
    setStatus("");
    const input = screeningRequestSchema.safeParse({
      title: context.title,
      description: context.description,
      requirements: value.requirements,
    });
    if (!input.success) {
      setError(
        "Aby AI zaproponowało pytania, uzupełnij nazwę stanowiska, opis oferty lub brief (min. 30 znaków) i krytyczne wymagania (min. 10 znaków).",
      );
      return;
    }
    setPending(true);
    try {
      const proposal = await requestProposal(input.data, distinctId);
      const next = proposal.map((text) => ({ id: newQuestionId(), text }));
      focusAfter.current = `screening-question-${next[0].id}`;
      onChange((current) => ({
        ...current,
        generated: proposal,
        questions: next,
        approved: false,
      }));
      posthog?.capture("screening_questions_generated", { question_count: proposal.length });
      setStatus(
        `AI zaproponowało ${proposal.length} pytania. Sprawdź je, popraw i zatwierdź przed publikacją.`,
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="prototype-panel prototype-form" aria-labelledby="screening-title">
      <header className="screening-intro">
        <h2 id="screening-title">Pytania dla kandydatów</h2>
        <p className="application-help">
          Każdy kandydat na tę ofertę odpowie na ten sam zestaw {MIN_SCREENING_QUESTIONS}–
          {MAX_SCREENING_QUESTIONS} pytań obok CV. AI proponuje pytania na podstawie stanowiska i
          krytycznych wymagań, a Ty je poprawiasz i zatwierdzasz. AI nie ocenia kandydatów — decyzję
          podejmujesz Ty.
        </p>
      </header>
      <Field label="Krytyczne wymagania stanowiska">
        <Textarea
          maxLength={4000}
          aria-describedby="screening-requirements-help"
          value={value.requirements}
          onChange={(e) => {
            const requirements = e.target.value;
            onChange((current) => ({ ...current, requirements }));
          }}
        />
      </Field>
      <p id="screening-requirements-help" className="application-help">
        Najlepiej jedno wymaganie w wierszu — co jest naprawdę krytyczne od pierwszego dnia. Do AI
        (OpenAI) trafiają przez serwer tej strony tylko nazwa stanowiska, opis oferty (lub brief) i
        te wymagania, bez danych kandydatów. Nie wpisuj tu danych osobowych.
      </p>
      <div>
        <Button type="button" variant="outline" disabled={pending} onClick={generate}>
          {pending
            ? "Przygotowuję pytania…"
            : questions.length
              ? "Zaproponuj nowe pytania z AI"
              : "Zaproponuj pytania z AI"}
        </Button>
        {questions.length > 0 && !pending && (
          <p className="application-help mt-2">Nowa propozycja zastąpi obecne pytania.</p>
        )}
      </div>
      {error && (
        <p role="alert" className="error-message">
          {error}
        </p>
      )}
      <p role="status" className={status && !pending ? "application-help" : "sr-only"}>
        {pending ? "Przygotowuję pytania…" : status}
      </p>
      {questions.length > 0 && (
        <ol className="screening-questions">
          {questions.map((question, index) => (
            <li key={question.id}>
              <label htmlFor={`screening-question-${question.id}`}>Pytanie {index + 1}</label>
              <div className="screening-question-row">
                <Textarea
                  id={`screening-question-${question.id}`}
                  maxLength={MAX_QUESTION_LENGTH}
                  value={question.text}
                  onChange={(e) => {
                    const text = e.target.value;
                    editQuestions((current) =>
                      current.map((item) => (item.id === question.id ? { ...item, text } : item)),
                    );
                  }}
                />
                <Button
                  type="button"
                  size="icon-sm"
                  aria-label={`Usuń pytanie ${index + 1}`}
                  title={`Usuń pytanie ${index + 1}`}
                  onClick={() => {
                    focusAfter.current = "add";
                    editQuestions((current) => current.filter((item) => item.id !== question.id));
                  }}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </ol>
      )}
      {questions.length < MAX_SCREENING_QUESTIONS && (
        <div>
          <Button
            ref={addButton}
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              const id = newQuestionId();
              focusAfter.current = `screening-question-${id}`;
              editQuestions((current) => [...current, { id, text: "" }]);
            }}
          >
            Dodaj pytanie
          </Button>
        </div>
      )}
      {questions.length > 0 && (
        <>
          <p className="application-help">
            Wymagane {MIN_SCREENING_QUESTIONS}–{MAX_SCREENING_QUESTIONS} pytania, każde od{" "}
            {MIN_QUESTION_LENGTH} do {MAX_QUESTION_LENGTH} znaków. Zmiana pytań wymaga ponownego
            zatwierdzenia.
          </p>
          <label className="flex items-start gap-3">
            <Checkbox
              checked={value.approved}
              onCheckedChange={(approved) => onChange((current) => ({ ...current, approved }))}
              aria-label="Zatwierdzam pytania dla kandydatów"
            />
            <span>Zatwierdzam pytania dla kandydatów — wszyscy dostaną ten sam zestaw.</span>
          </label>
        </>
      )}
    </section>
  );
}
