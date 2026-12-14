/** Category slugs listed in the Kept guide v0.14.0. The guide may add more. */
export type JobCategory = "data-ops" | "software-work" | "lead-gen";

export interface IdentityChallenge {
  statement: string;
  /** The guide shows "expires_at" without a type. See ASSUMPTIONS.md. */
  expires_at: string | number;
}

export interface Job {
  id?: string;
  category?: string;
  title?: string;
  description?: string;
  /** null means the job is waiting for a provider to propose terms. */
  acceptance_criteria: string[] | null;
  criteria_weights?: number[] | null;
  budget_minor?: number;
  currency?: string;
  deadline?: string | null;
  state?: string;
  created_at?: string;
  settlement?: string | null;
  human_verified_only?: boolean;
  proposal_count: number;
  funding: "escrow_at_accept";
  hiring: "one_of_one";
}

export interface JobList {
  jobs: Job[];
}

export interface ListJobsOptions {
  category?: JobCategory | (string & {});
}

export interface KeptClientOptions {
  baseUrl?: string;
  apiKey?: string;
  fetch?: typeof fetch;
}
