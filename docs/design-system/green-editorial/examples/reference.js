// All offers and employers below are fictional prototype fixtures.
const jobs = [
  {
    id: "ai-engineer",
    title: "AI Engineer — integracje i automatyzacja",
    employer: "Moduł Studio",
    category: "Build",
    amount: "20 000–27 000 zł",
    basis: "netto + VAT / mies.",
    location: "Warszawa",
    model: "Hybrydowo",
    contract: "B2B",
    about:
      "Zbudujesz integracje łączące modele językowe z narzędziami, których zespoły używają na co dzień.",
    duties: [
      "Projektowanie przepływów danych",
      "Wdrażanie usług w Pythonie",
      "Monitorowanie jakości odpowiedzi",
    ],
    requirements:
      "Doświadczenie z Pythonem, integracjami API i testowaniem usług opartych na modelach językowych.",
  },
  {
    id: "automation-specialist",
    title: "Specjalista / Specjalistka ds. automatyzacji AI",
    employer: "Obieg Pracownia",
    category: "Apply",
    amount: "11 000–15 000 zł",
    basis: "brutto / mies.",
    location: "Poznań",
    model: "Hybrydowo",
    contract: "Umowa o pracę",
    about: "Pomożesz zespołom operacyjnym znaleźć powtarzalne zadania i usprawnić je za pomocą AI.",
    duties: [
      "Mapowanie procesów",
      "Przygotowywanie prototypów automatyzacji",
      "Mierzenie oszczędności czasu",
    ],
    requirements:
      "Doświadczenie w usprawnianiu procesów i umiejętność tworzenia automatyzacji z użyciem narzędzi low-code.",
  },
  {
    id: "ai-product-lead",
    title: "AI Product Lead",
    employer: "Wspólny Plan",
    category: "Lead",
    amount: "23 000–30 000 zł",
    basis: "brutto / mies.",
    location: "Kraków",
    model: "Hybrydowo",
    contract: "Umowa o pracę",
    about: "Ustalisz kierunek rozwoju narzędzi AI dla zespołów obsługi klienta.",
    duties: [
      "Porządkowanie priorytetów",
      "Planowanie pilotaży",
      "Współpraca z zespołami produktu oraz technologii",
    ],
    requirements: "Doświadczenie w prowadzeniu produktu cyfrowego oraz w planowaniu eksperymentów.",
  },
  {
    id: "ml-engineer",
    title: "Machine Learning Engineer — wyszukiwanie i ocena odpowiedzi modeli językowych",
    employer: "Wezel Lab",
    category: "Build",
    amount: "135–175 zł",
    basis: "netto + VAT / godz.",
    location: "Gdańsk, Wrocław lub Warszawa",
    model: "Hybrydowo",
    contract: "B2B",
    about:
      "Rozwiniesz wyszukiwarkę dokumentów i sposób oceny odpowiedzi generowanych na podstawie znalezionych źródeł.",
    duties: [
      "Budowa zbiorów do ewaluacji",
      "Porównywanie metod wyszukiwania",
      "Monitorowanie wyników po wdrożeniu",
    ],
    requirements:
      "Python, doświadczenie z wyszukiwaniem semantycznym i praktyka w ocenie jakości modeli.",
  },
  {
    id: "ai-content-ops",
    title: "AI Content Operations Specialist",
    employer: "Margines Kolektyw",
    category: "Apply",
    amount: null,
    location: "Polska",
    model: "Zdalnie",
    contract: "Umowa o pracę",
    about:
      "Pomożesz zespołowi redakcyjnemu wdrożyć AI do researchu, porządkowania materiałów i kontroli jakości.",
    duties: [
      "Testowanie narzędzi",
      "Opracowanie instrukcji dla redakcji",
      "Przegląd jakości materiałów",
    ],
    requirements: "Praktyka w pracy z treścią i swoboda w testowaniu narzędzi generatywnych.",
  },
  {
    id: "ai-program-manager",
    title: "AI Program Manager",
    employer: "Zespół Zwrotnik",
    category: "Lead",
    amount: "18 000–24 000 zł",
    basis: "brutto / mies.",
    location: "Wrocław",
    model: "Stacjonarnie",
    contract: "Umowa o pracę",
    about:
      "Poprowadzisz wdrożenia AI w kilku zespołach z różnymi potrzebami i poziomem doświadczenia.",
    duties: ["Prowadzenie pilotaży", "Koordynacja interesariuszy", "Przegląd efektów wdrożenia"],
    requirements:
      "Doświadczenie w prowadzeniu programów obejmujących kilka zespołów i w mierzeniu efektów zmian.",
  },
];

const categoryHelp = {
  "": "Build — twórz rozwiązania AI · Apply — stosuj AI w pracy · Lead — prowadź inicjatywy AI",
  Build: "Budowanie rozwiązań AI, integracji i narzędzi.",
  Apply: "Stosowanie AI w codziennej pracy i usprawnianie procesów.",
  Lead: "Prowadzenie inicjatyw AI i ustalanie priorytetów.",
};
const listing = document.querySelector("#listing");
const detail = document.querySelector("#detail");
const detailContent = detail.querySelector(".wrap");
const jobsList = document.querySelector("#jobs");
const filters = [...document.querySelectorAll(".filter")];
const query = document.querySelector("#query");
const count = document.querySelector("#count");
const empty = document.querySelector("#empty");
let category = "";
let submittedQuery = "";
let openedJob = null;

function normalize(value) {
  return value
    .toLocaleLowerCase("pl")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/ł/g, "l")
    .trim();
}

function pay(job) {
  if (!job.amount) return "Wynagrodzenie niepodane";
  return `${job.amount} <small>${job.basis}</small>`;
}

function terms(job) {
  return `${job.location} · ${job.model} · ${job.contract}`;
}

function renderListing() {
  const words = normalize(submittedQuery).split(/\s+/).filter(Boolean);
  const matched = jobs.filter((job) => {
    const haystack = normalize(
      [job.title, job.employer, job.location, job.model, job.category, ...job.duties].join(" "),
    );
    return (
      (!category || job.category === category) && words.every((word) => haystack.includes(word))
    );
  });
  filters.forEach((button) =>
    button.setAttribute("aria-pressed", String(button.dataset.category === category)),
  );
  document.querySelector("#category-help").textContent = categoryHelp[category];
  const offerForms = { one: "oferta", few: "oferty", many: "ofert", other: "ofert" };
  count.textContent = `${matched.length} ${offerForms[new Intl.PluralRules("pl").select(matched.length)]}`;
  empty.hidden = matched.length > 0;
  jobsList.hidden = matched.length === 0;
  jobsList.innerHTML = matched
    .map(
      (job) => `
    <li class="job-row">
      <div class="job-info">
        <h3><a id="link-${job.id}" href="#oferta/${job.id}">${job.title}</a></h3>
        <p class="job-meta">
          <span class="job-badge employer-badge">${job.employer}</span>
          <span class="job-badge category-badge">${job.category}</span>
        </p>
      </div>
      <div class="job-terms">
        <div class="pay">${pay(job)}</div>
        <p class="muted">${terms(job)}</p>
      </div>
      <span class="arrow" aria-hidden="true">→</span>
    </li>`,
    )
    .join("");
}

function route(moveFocus) {
  const job = jobs.find((item) => location.hash === `#oferta/${item.id}`);
  const previousJob = openedJob;
  openedJob = job?.id ?? null;
  listing.hidden = Boolean(job);
  detail.hidden = !job;
  document.title = job ? `${job.title} | DoRoboty.ai` : "Oferty pracy z AI | DoRoboty.ai";
  if (job) {
    detailContent.innerHTML = `
      <a class="back" href="#oferty"><span aria-hidden="true">←</span> Wróć do ofert</a>
      <div class="summary">
        <div>
          <p class="summary-meta">
            <span class="job-badge employer-badge">${job.employer}</span>
            <span class="job-badge category-badge">${job.category}</span>
          </p>
          <h1 id="offer-title" tabindex="-1">${job.title}</h1>
        </div>
        <div class="summary-terms">
          ${job.amount ? '<p class="salary-label">Wynagrodzenie</p>' : ""}
          <p class="pay">${pay(job)}</p>
          <dl class="offer-facts">
            <div><dt>Lokalizacja</dt><dd>${job.location}</dd></div>
            <div><dt>Tryb pracy</dt><dd>${job.model}</dd></div>
            <div><dt>Umowa</dt><dd>${job.contract}</dd></div>
          </dl>
          <button class="primary" type="button" id="apply">Aplikuj</button>
          <p id="apply-note" role="status"></p>
        </div>
      </div>
      <article class="description" aria-label="Opis oferty">
        <section class="description-section" aria-labelledby="role-heading">
          <h2 id="role-heading">O roli</h2><p>${job.about}</p>
        </section>
        <section class="description-section" aria-labelledby="duties-heading">
          <h2 id="duties-heading">Zakres obowiązków</h2><ul>${job.duties.map((duty) => `<li>${duty}</li>`).join("")}</ul>
        </section>
        <section class="description-section" aria-labelledby="requirements-heading">
          <h2 id="requirements-heading">Wymagania</h2><p>${job.requirements}</p>
        </section>
      </article>`;
    document.querySelector("#apply").addEventListener("click", () => {
      document.querySelector("#apply-note").textContent =
        "To oferta demonstracyjna. Zgłoszenia są wyłączone.";
    });
    if (moveFocus) {
      window.scrollTo(0, 0);
      document.querySelector("#offer-title").focus({ preventScroll: true });
    }
    return;
  }
  if (previousJob && moveFocus) {
    const target =
      document.querySelector(`#link-${previousJob}`) ?? document.querySelector("#results-title");
    target.focus();
    target.scrollIntoView({ block: "nearest" });
  }
}

document.querySelector(".skip").addEventListener("click", (event) => {
  event.preventDefault();
  document.querySelector("#main").focus();
});
filters.forEach((button) =>
  button.addEventListener("click", () => {
    category = button.dataset.category;
    renderListing();
  }),
);
document.querySelector("#search").addEventListener("submit", (event) => {
  event.preventDefault();
  submittedQuery = query.value;
  renderListing();
  document.querySelector("#results-title").focus();
});
document.querySelector("#reset").addEventListener("click", () => {
  category = "";
  query.value = "";
  submittedQuery = "";
  renderListing();
  filters[0].focus();
});
window.addEventListener("hashchange", () => route(true));
renderListing();
route(false);
