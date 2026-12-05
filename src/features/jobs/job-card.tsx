import { Link } from "react-router";
import { ArrowRight, Bookmark } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { usePrototype } from "@/features/prototype/store";
import type { JobWithCompany } from "./types";
import { categoryLabels, contractLabels, remoteLabels } from "./presentation";
import { SalaryFact } from "./salary-fact";
import { usePostHog } from "@posthog/react";

/** One white card per offer. The title is the single link; the arrow disc is decorative. */
export function JobCard({ job, saved }: { job: JobWithCompany; saved?: boolean }) {
  const { run } = usePrototype();
  const posthog = usePostHog();
  return (
    <article className="ge-job-card">
      <div className="ge-job-info">
        <h3 className="ge-job-title">
          <Link className="ge-job-link" to={`/oferty/${job.slug}`}>
            {job.title}
          </Link>
        </h3>
        <div className="ge-job-badges">
          <Badge variant="employer">{job.company.name}</Badge>
          <Badge variant="category">{categoryLabels[job.category]}</Badge>
        </div>
      </div>
      <div className="ge-job-terms">
        <SalaryFact job={job} />
        <p className="ge-job-conditions">
          {[
            job.locations.join(" / "),
            remoteLabels[job.remoteStatus],
            contractLabels[job.contract],
          ].join(" · ")}
        </p>
      </div>
      <div className="ge-job-actions">
        {saved !== undefined && (
          <Button
            className="ge-job-save"
            variant="outline"
            size="icon-sm"
            aria-label={`Zapisz ofertę: ${job.title}`}
            aria-pressed={saved}
            onClick={() => {
              run({ type: "toggle_saved", jobId: job.id });
              if (!saved) posthog?.capture("job_saved", { job_category: job.category });
            }}
          >
            <Bookmark aria-hidden="true" />
          </Button>
        )}
        <span className="ge-job-arrow" aria-hidden="true">
          <ArrowRight size={20} />
        </span>
      </div>
    </article>
  );
}
