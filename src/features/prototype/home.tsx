import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { JobCard } from "@/features/jobs/job-card";
import heroArt from "@/assets/hero-people.webp";
import { usePrototype } from "./store";
import { publishedJobs } from "./model";

const categories = [
  {
    slug: "build",
    label: "Build",
    description: "Tworzysz modele, systemy i produkty wykorzystujące AI.",
  },
  {
    slug: "apply",
    label: "Apply",
    description: "Używasz AI, żeby lepiej wykonywać swoją właściwą pracę.",
  },
  {
    slug: "lead",
    label: "Lead",
    description: "Prowadzisz zmianę, decyzje i zespoły w świecie AI.",
  },
] as const;

export default function HomePage() {
  const { state } = usePrototype();
  const latestJobs = publishedJobs(state).slice(0, 4);

  return (
    <>
      <section className="ge-hero" aria-labelledby="home-title">
        <div className="ge-wrap ge-hero-grid">
          <div className="ge-hero-intro">
            <h1 id="home-title">Praca dla ludzi, którzy dowożą z AI.</h1>
            <p>
              Wyselekcjonowane role, w których AI jest częścią odpowiedzialności, decyzji i wyniku
              pracy — nie dopiskiem w employer brandingu.
            </p>
          </div>
          <div className="ge-hero-action ge-hero-actions">
            <Link to="/oferty" className={buttonVariants({ size: "lg" })}>
              Zobacz oferty <ArrowRight aria-hidden="true" />
            </Link>
            <Link to="/metodologia" className={buttonVariants({ size: "lg", variant: "outline" })}>
              Jak wybieramy role
            </Link>
          </div>
          <figure className="ge-hero-art" aria-hidden="true">
            <img src={heroArt} alt="" />
          </figure>
        </div>
      </section>

      <section className="ge-sage">
        <div className="ge-wrap ge-section">
          <p className="ge-eyebrow">Trzy sposoby pracy z AI</p>
          <h2 className="mt-2">Build. Apply. Lead.</h2>
          <div className="ge-category-grid mt-6">
            {categories.map((category, index) => (
              <article key={category.slug} className="ge-category-card">
                <span className="ge-eyebrow">0{index + 1}</span>
                <h3>{category.label}</h3>
                <p>{category.description}</p>
                <Link className="ge-text-link" to={`/oferty?category=${category.slug}`}>
                  Przeglądaj role <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>

          <div className="ge-related-heading mt-12">
            <div>
              <p className="ge-eyebrow">Aktualne role</p>
              <h2 className="mt-1">Najnowsze oferty</h2>
            </div>
            <Link className="ge-text-link" to="/oferty">
              Wszystkie oferty <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="ge-job-list">
            {latestJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
