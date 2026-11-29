import type { Job, JobCategory, RemoteStatus } from "@/features/jobs/types";

export const categoryLabels: Record<JobCategory, string> = {
  build: "Build",
  apply: "Apply",
  lead: "Lead",
};

export const functionLabels = {
  product: "Product",
  engineering: "Engineering",
  data: "Data",
  design: "Design",
  marketing: "Marketing",
  operations: "Operations",
} as const;

export const remoteLabels: Record<RemoteStatus, string> = {
  onsite: "Stacjonarnie",
  hybrid: "Hybrydowo",
  remote: "Zdalnie",
};

export const seniorityLabels = {
  junior: "Junior",
  mid: "Mid",
  senior: "Senior",
  lead: "Lead",
} as const;

export const contractLabels = {
  employment: "Umowa o pracę",
  b2b: "B2B",
  mandate: "Umowa zlecenie",
} as const;

export const publicationStatusLabels = {
  draft: "Szkic",
  review: "Do weryfikacji",
  published: "Opublikowana",
  hidden: "Ukryta",
  expired: "Wygasła",
  archived: "Zarchiwizowana",
} as const;

export function publicationStatusLabel(status: string) {
  return (
    publicationStatusLabels[status as keyof typeof publicationStatusLabels] ?? "Status nieznany"
  );
}

const numberFormat = new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 0 });

export function formatSalary(job: Job) {
  if (!job.salaryMin && !job.salaryMax) return "Wynagrodzenie nieujawnione";
  const range = [job.salaryMin, job.salaryMax]
    .filter((value): value is number => typeof value === "number")
    .map((value) => numberFormat.format(value))
    .join("–");
  const period = job.salaryPeriod === "year" ? "rok" : "mies.";
  const kind = job.salaryKind === "net" ? "netto" : "brutto";
  return `${range} ${job.salaryCurrency ?? "PLN"} ${kind} / ${period}`;
}

/** Polish plural forms for the results count: 1 oferta, 2 oferty, 5 ofert. */
export function offerCountLabel(count: number) {
  const lastTwo = count % 100;
  const last = count % 10;
  if (count === 1) return "1 oferta";
  if (last >= 2 && last <= 4 && !(lastTwo >= 12 && lastTwo <= 14)) return `${count} oferty`;
  return `${count} ofert`;
}
