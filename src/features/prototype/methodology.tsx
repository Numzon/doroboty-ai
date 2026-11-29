const criteria = [
  ["AI zmienia pracę", "Technologia wpływa na odpowiedzialność, decyzje lub rezultat stanowiska."],
  [
    "Wynik da się zobaczyć",
    "Opis roli wskazuje problem, odbiorcę i efekt, a nie samą listę narzędzi.",
  ],
  [
    "Człowiek zachowuje odpowiedzialność",
    "Automatyzacja wspiera decyzję; nie ukrywa jej autora ani konsekwencji.",
  ],
  [
    "Oferta daje konkret",
    "Pokazuje tryb pracy, poziom, formę współpracy i — kiedy to możliwe — wynagrodzenie.",
  ],
] as const;

export default function MethodologyPage() {
  return (
    <article className="mx-auto max-w-[var(--gui-wrap)] px-[var(--gui-gutter)] py-14 lg:py-16">
      <p className="ge-eyebrow">Nasze kryteria</p>
      <h1 className="mt-3 text-4xl font-extrabold tracking-[var(--gui-tracking-xs)] sm:text-5xl">
        Nie każda praca z chatbotem jest pracą z AI.
      </h1>
      <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted-foreground">
        DoRoboty.ai pokazuje role, w których AI jest częścią realnej odpowiedzialności i mierzalnego
        wyniku.
      </p>
      <div className="mt-12 grid gap-5 sm:grid-cols-2">
        {criteria.map(([title, body], index) => (
          <section
            key={title}
            className="rounded-lg border border-[var(--gui-divider)] bg-card p-6"
          >
            <span className="ge-eyebrow">0{index + 1}</span>
            <h2 className="mt-3 text-xl font-bold">{title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p>
          </section>
        ))}
      </div>
      <section className="mt-12 rounded-lg border border-[var(--gui-summary-rule)] bg-[var(--gui-mint-soft)] p-7">
        <h2 className="text-2xl font-extrabold">Weryfikacja nie jest rekomendacją</h2>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          Sprawdzamy źródło i kompletność informacji. Kandydat nadal powinien sam ocenić firmę,
          warunki i dopasowanie roli.
        </p>
      </section>
    </article>
  );
}
