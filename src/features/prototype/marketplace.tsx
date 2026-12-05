import { Link, useLocation, useParams, useSearchParams } from "react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, Bookmark, Check, MapPin, Users, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BackLink } from "@/components/back-link";
import { ResponsivePanel } from "@/components/responsive-panel";
import { SalaryFact } from "@/features/jobs/salary-fact";
import heroArt from "@/assets/hero-people.webp";
import { CompanyLogo } from "@/features/jobs/company-logo";
import { JobCard } from "@/features/jobs/job-card";
import { JobFiltersForm } from "@/features/jobs/job-filters";
import { JobPagination } from "@/features/jobs/job-pagination";
import { JobDescriptionSections } from "@/features/jobs/job-description";
import { filterJobs, parseJobFilters } from "@/features/jobs/filters";
import { paginateJobs, jobListingHref } from "@/features/jobs/pagination";
import {
  categoryLabels,
  remoteLabels,
  seniorityLabels,
  contractLabels,
  offerCountLabel,
} from "@/features/jobs/presentation";
import type { JobWithCompany } from "@/features/jobs/types";
import { usePrototype } from "./store";
import { currentPerson, publishedJobs } from "./model";
import { NotFound } from "./shell";
import { cn } from "@/lib/utils";
import { track } from "./analytics";

const categoryFilters = [
  ["", "Wszystkie"],
  ["build", "Build"],
  ["apply", "Apply"],
  ["lead", "Lead"],
] as const;
const categoryHelp: Record<string, string> = {
  "": "Build tworzy rozwiązania AI i integracje. Apply wykorzystuje AI do usprawniania pracy i procesów. Lead wyznacza priorytety i koordynuje inicjatywy AI.",
  build: "Build: tworzysz rozwiązania AI, narzędzia i integracje.",
  apply: "Apply: używasz AI, aby usprawniać pracę i procesy.",
  lead: "Lead: wyznaczasz priorytety i koordynujesz inicjatywy AI.",
};

function LocalMap({ jobs }: { jobs: JobWithCompany[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const job = jobs.find((x) => x.id === selected);
  const located = jobs.filter((x) => x.coordinates);
  const locationKey = (x: JobWithCompany) => x.locations[0].trim().toLocaleLowerCase("pl");
  const markers = located.filter(
    (x, index) => located.findIndex((other) => locationKey(other) === locationKey(x)) === index,
  );
  const locationCount = (x: JobWithCompany) =>
    located.filter((other) => locationKey(other) === locationKey(x)).length;
  return (
    <div className="prototype-map-layout">
      <div className="prototype-map" role="region" aria-label="Mapa ofert w Polsce">
        <svg viewBox="0 0 600 520" aria-hidden="true">
          <path
            d="M140 45 220 65 320 40 375 60 440 50 505 150 480 240 520 335 440 420 355 435 310 480 230 435 150 445 90 350 70 260 95 160Z"
            fill="var(--gui-sage)"
            stroke="var(--gui-control-border)"
            strokeWidth="2"
          />
        </svg>
        {markers.map((x) => (
          <Button
            key={x.id}
            className="prototype-map-pin"
            size="icon-sm"
            variant={selected === x.id ? "default" : "outline"}
            style={{
              left: `${((x.coordinates!.longitude - 14) / 11) * 80 + 10}%`,
              top: `${((55 - x.coordinates!.latitude) / 6) * 80 + 10}%`,
            }}
            aria-label={`${x.locations.join(" / ")}: ${locationCount(x)} ofert`}
            aria-pressed={selected === x.id}
            onClick={() => setSelected(x.id)}
          >
            {locationCount(x) > 1 ? locationCount(x) : <MapPin />}
          </Button>
        ))}
      </div>
      <div className="prototype-panel">
        {job ? (
          <>
            <h2>{job.title}</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Oferty w tej lokalizacji: {locationCount(job)}
            </p>
            <p className="my-3">
              {job.company.name} · {job.locations.join(" / ")}
            </p>
            <Link to={`/oferty/${job.slug}`} className={buttonVariants({ variant: "outline" })}>
              Zobacz rolę
            </Link>
          </>
        ) : (
          <p>Wybierz znacznik, aby zobaczyć ofertę.</p>
        )}
        <ul className="mt-5 space-y-3">
          {jobs.map((x) => (
            <li key={x.id}>
              <Link className="text-[var(--gui-link)] underline" to={`/oferty/${x.slug}`}>
                {x.title} · {x.company.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
export function JobsPage() {
  const { state } = usePrototype();
  const person = currentPerson(state);
  const [params, setParams] = useSearchParams();
  const filters = parseJobFilters(Object.fromEntries(params));
  const chipButtons = useRef(new Map<string, HTMLButtonElement>());
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const pendingChipFocus = useRef<string | null>(null);
  useEffect(() => {
    const target = pendingChipFocus.current;
    if (!target) return;
    (chipButtons.current.get(target) ?? resultsHeading.current)?.focus();
    pendingChipFocus.current = null;
  }, [params]);
  const all = publishedJobs(state);
  const jobs = filterJobs(all, filters);
  const pagination = paginateJobs(jobs, filters.page);
  const view = params.get("view") === "map" ? "map" : "list";
  const savedIds =
    person?.role === "candidate"
      ? new Set(state.saved.filter((x) => x.candidateId === person.id).map((x) => x.jobId))
      : undefined;
  function change(key: string, value: string) {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }
  function removeFilter(key: string) {
    const keys = Object.entries(filters)
      .filter(([name, value]) => name !== "page" && value)
      .map(([name]) => name);
    const index = keys.indexOf(key);
    pendingChipFocus.current = keys[index + 1] ?? keys[index - 1] ?? "results";
    change(key, "");
  }
  function reset() {
    setParams(view === "map" ? { view: "map" } : {});
  }
  function search(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const key of ["query", "location"]) {
      const value = String(data.get(key) ?? "").trim();
      if (value) next.set(key, value);
      else next.delete(key);
    }
    track("job_search_submitted", {
      has_query: Boolean(String(data.get("query") ?? "").trim()),
      has_location_filter: Boolean(String(data.get("location") ?? "").trim()),
    });
    setParams(next);
  }
  const locations = [...new Set(all.flatMap((x) => x.locations))];
  const activeFilters = Object.entries(filters).filter(([k, v]) => k !== "page" && v);
  const category = filters.category ?? "";
  return (
    <>
      <section className="ge-hero" aria-labelledby="listing-title">
        <div className="ge-wrap ge-hero-grid">
          <div className="ge-hero-intro">
            <h1 id="listing-title">Praca z AI</h1>
            <p>
              Buduj rozwiązania, usprawniaj procesy lub prowadź inicjatywy AI. Znajdź rolę dla
              siebie.
            </p>
          </div>
          <form
            key={`${filters.query ?? ""}:${filters.location ?? ""}`}
            role="search"
            className="ge-hero-action ge-search"
            onSubmit={search}
          >
            <label htmlFor="job-query">Szukaj ofert</label>
            <div className="ge-search-line">
              <Input
                id="job-query"
                name="query"
                maxLength={100}
                defaultValue={filters.query ?? ""}
                placeholder="np. Python, Kraków"
              />
              <select
                name="location"
                aria-label="Lokalizacja"
                className="native-select ge-search-location"
                defaultValue={filters.location ?? ""}
              >
                <option value="">Cała Polska</option>
                {[...new Set([...locations, ...(filters.location ? [filters.location] : [])])].map(
                  (x) => (
                    <option key={x}>{x}</option>
                  ),
                )}
              </select>
              <Button type="submit">Szukaj</Button>
            </div>
          </form>
          <figure className="ge-hero-art" aria-hidden="true">
            <img src={heroArt} alt="" />
          </figure>
        </div>
      </section>
      <section className="ge-results">
        <div className="ge-wrap">
          <div role="group" aria-label="Kategorie ofert" className="ge-filters">
            {categoryFilters.map(([key, label]) => (
              <button
                key={key}
                type="button"
                className="ge-filter"
                aria-pressed={category === key}
                onClick={() => change("category", key)}
              >
                <Check className="ge-check" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
          <p className="ge-category-help">{categoryHelp[category]}</p>
          <div className="ge-board">
            <div className="ge-filter-position">
              <ResponsivePanel
                title="Filtry"
                description="Wyniki zmieniają się od razu. W każdej grupie wybierz jeden warunek."
                resultCount={jobs.length}
              >
                <JobFiltersForm filters={filters} onChange={change} onReset={reset} />
              </ResponsivePanel>
            </div>
            <div className="ge-results-column">
              <div className="ge-results-heading">
                <div className="ge-results-title">
                  <h2 ref={resultsHeading} tabIndex={-1}>
                    Oferty pracy
                  </h2>
                  <span role="status" className="ge-count">
                    {offerCountLabel(jobs.length)}
                  </span>
                </div>
                <div className="ge-results-controls">
                  <span className="ge-sort-label">Najnowsze</span>
                  <Link
                    className="ge-view-link"
                    aria-current={view === "list" ? "page" : undefined}
                    to={jobListingHref(filters)}
                  >
                    Lista
                  </Link>
                  <Link
                    className="ge-view-link"
                    aria-current={view === "map" ? "page" : undefined}
                    to={jobListingHref(filters, 1, "map")}
                  >
                    Mapa
                  </Link>
                </div>
              </div>
              {activeFilters.length > 0 && (
                <div className="ge-active-filters">
                  {activeFilters.map(([key, value]) => (
                    <button
                      // Query and location chips repeat text the visitor typed.
                      className={
                        key === "query" || key === "location" ? "ge-chip ph-no-capture" : "ge-chip"
                      }
                      key={key}
                      aria-label={`Usuń filtr: ${value}`}
                      ref={(element) => {
                        if (element) chipButtons.current.set(key, element);
                        else chipButtons.current.delete(key);
                      }}
                      onClick={() => removeFilter(key)}
                    >
                      {String(value)} <X aria-hidden="true" />
                    </button>
                  ))}
                  <button className="ge-text-button" onClick={reset}>
                    Wyczyść
                  </button>
                </div>
              )}
              {jobs.length ? (
                view === "map" ? (
                  <LocalMap jobs={jobs} />
                ) : (
                  <>
                    <div className="ge-job-list">
                      {pagination.items.map((job) => (
                        <JobCard key={job.id} job={job} saved={savedIds?.has(job.id)} />
                      ))}
                    </div>
                    <JobPagination pagination={pagination} filters={filters} />
                  </>
                )
              ) : (
                <div className="ge-empty">
                  <h3>Brak pasujących ofert</h3>
                  <p>
                    Zmień frazę, kategorię lub filtry albo wyczyść je, aby zobaczyć wszystkie
                    oferty.
                  </p>
                  <Button variant="outline" onClick={reset}>
                    Wyczyść filtry
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function JobPage() {
  const { slug } = useParams();
  const location = useLocation();
  useEffect(() => {
    const target =
      location.hash === "#role" ? "role" : location.hash === "#employer" ? "employer" : null;
    if (!target) return;
    // Run after the shell's route focus handling, including direct deep links.
    const frame = requestAnimationFrame(() => {
      const section = document.getElementById(target);
      section?.focus({ preventScroll: true });
      section?.scrollIntoView({ behavior: "instant", block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [location.hash, location.key, slug]);
  const { state, run } = usePrototype();
  const person = currentPerson(state);
  const job = publishedJobs(state).find((x) => x.slug === slug);
  if (!job) return <NotFound />;
  const saved = state.saved.some((x) => x.candidateId === person?.id && x.jobId === job.id);
  const submitted = state.applications.find(
    (x) => x.candidateId === person?.id && x.jobId === job.id,
  );
  const related = publishedJobs(state)
    .filter((x) => x.id !== job.id)
    .sort((a, b) => Number(b.category === job.category) - Number(a.category === job.category))
    .slice(0, 3);
  return (
    <article className="ge-offer">
      <div className="ge-wrap">
        <nav aria-label="Powrót do ofert">
          <BackLink to="/oferty">Wróć do ofert</BackLink>
        </nav>
        <header className="ge-summary">
          <div>
            <div className="ge-summary-meta">
              <Badge variant="employer">{job.company.name}</Badge>
              <Badge variant="category">{categoryLabels[job.category]}</Badge>
            </div>
            <h1>{job.title}</h1>
            <p className="ge-summary-lead">{job.summary}</p>
          </div>
          <div className="ge-summary-terms">
            <SalaryFact job={job} layout="block" />
            <h2 className="sr-only">Konkrety</h2>
            <dl className="ge-offer-facts">
              {[
                ["Lokalizacja", job.locations.join(" / ")],
                ["Tryb pracy", remoteLabels[job.remoteStatus]],
                ["Forma współpracy", contractLabels[job.contract]],
                ["Doświadczenie", seniorityLabels[job.seniority]],
              ].map(([key, value]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <div className="ge-summary-actions">
              {person?.role === "candidate" ? (
                <>
                  <Link
                    className={buttonVariants()}
                    to={submitted ? `/app/aplikacje/${submitted.id}` : `/aplikuj/${job.slug}`}
                  >
                    {submitted ? "Zobacz swoją aplikację" : "Aplikuj"}
                  </Link>
                  <Button
                    variant="outline"
                    aria-label="Zapisz ofertę"
                    aria-pressed={saved}
                    onClick={() => {
                      run({ type: "toggle_saved", jobId: job.id });
                      if (!saved) track("job_saved", { job_category: job.category });
                    }}
                  >
                    <Bookmark className={cn(saved && "fill-current")} />
                    Zapisz ofertę
                  </Button>
                </>
              ) : !person ? (
                <Link
                  className={buttonVariants()}
                  to={`/auth/sign-in?audience=candidate&next=${encodeURIComponent(`/aplikuj/${job.slug}`)}`}
                >
                  Wybierz osobę i aplikuj
                </Link>
              ) : (
                <p>Aplikacje są dostępne z profilu kandydata.</p>
              )}
              <p>Prototyp: aplikacja zostaje w tym przeglądarkowym scenariuszu.</p>
            </div>
          </div>
        </header>
        <nav className="ge-section-nav" aria-label="Sekcje oferty">
          <Link to={{ pathname: `/oferty/${job.slug}`, hash: "#role" }}>O roli</Link>
          <Link to={{ pathname: `/oferty/${job.slug}`, hash: "#employer" }}>O firmie</Link>
        </nav>
        <div className="ge-description">
          <JobDescriptionSections description={job.description} />
          <section
            id="employer"
            tabIndex={-1}
            aria-labelledby="employer-heading"
            className="ge-description-card"
          >
            <h2 id="employer-heading">O firmie</h2>
            <div className="ge-description-body">
              <p>
                <strong>{job.company.name}</strong>
              </p>
              <p>{job.company.description}</p>
              <Link
                className={buttonVariants({ variant: "outline", size: "sm" })}
                to={`/firmy/${job.company.slug}`}
              >
                Oferty tej firmy <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>
        {related.length > 0 && (
          <section className="ge-related" aria-labelledby="related-heading">
            <div className="ge-related-heading">
              <h2 id="related-heading">Może też Cię zainteresować</h2>
              <Link className="ge-text-link" to="/oferty">
                Wszystkie oferty <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className="ge-job-list">
              {related.map((x) => (
                <JobCard key={x.id} job={x} />
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}

export function CompanyPage() {
  const { slug } = useParams();
  const { state } = usePrototype();
  const company = state.companies.find((x) => x.slug === slug);
  if (!company) return <NotFound />;
  const jobs = publishedJobs(state).filter((x) => x.companyId === company.id);
  return (
    <article className="ge-offer">
      <div className="ge-wrap">
        <nav aria-label="Powrót do ofert">
          <BackLink to="/oferty">Wróć do ofert</BackLink>
        </nav>
        <header className="ge-summary">
          <div>
            <div className="ge-company-logo">
              <CompanyLogo company={company} size="large" />
            </div>
            <h1>{company.name}</h1>
            <p className="ge-summary-lead">{company.summary}</p>
            <p className="ge-summary-lead">{company.description}</p>
          </div>
          <div className="ge-summary-terms">
            <dl className="ge-company-facts">
              <div>
                <dt>
                  <MapPin size={16} aria-hidden="true" />
                  Lokalizacja
                </dt>
                <dd>{company.location}</dd>
              </div>
              <div>
                <dt>
                  <Users size={16} aria-hidden="true" />
                  Wielkość
                </dt>
                <dd>{company.sizeLabel}</dd>
              </div>
            </dl>
            {/^https?:\/\//i.test(company.websiteUrl) && (
              <a
                className="ge-text-link mt-4"
                href={company.websiteUrl}
                target="_blank"
                rel="noreferrer"
              >
                Strona firmy <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            )}
          </div>
        </header>
        <section className="ge-related" aria-labelledby="open-roles-heading">
          <div className="ge-related-heading">
            <h2 id="open-roles-heading">Otwarte role</h2>
          </div>
          {jobs.length > 0 ? (
            <div className="ge-job-list">
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          ) : (
            <p>Ta firma nie ma teraz aktywnych ofert.</p>
          )}
        </section>
      </div>
    </article>
  );
}
