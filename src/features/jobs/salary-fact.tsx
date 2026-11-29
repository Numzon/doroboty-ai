import type { Job } from "./types";

/** Amount and calculation basis stay together; shared by cards, offer summary and application. */
export function SalaryFact({ job, layout = "inline" }: { job: Job; layout?: "inline" | "block" }) {
  const amount = [job.salaryMin, job.salaryMax]
    .filter((x): x is number => x !== undefined)
    .map((x) => new Intl.NumberFormat("pl-PL").format(x))
    .join("–");
  if (!amount)
    return (
      <p className="ge-pay ge-pay-missing" data-layout={layout}>
        Wynagrodzenie niepodane
      </p>
    );
  const basis = `${
    job.salaryKind === "net" ? "netto" + (job.contract === "b2b" ? " + VAT" : "") : "brutto"
  } / ${job.salaryPeriod === "year" ? "rok" : "mies."}`;
  return (
    <p className="ge-pay" data-layout={layout}>
      {layout === "block" && <span className="ge-pay-label">Wynagrodzenie</span>}
      <span className="ge-pay-amount">
        {amount} {job.salaryCurrency === "EUR" ? "EUR" : "zł"}
      </span>{" "}
      <small>{basis}</small>
    </p>
  );
}
