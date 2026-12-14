import { errorFromResponse } from "./errors.ts";
import type {
  IdentityChallenge,
  Job,
  JobList,
  KeptClientOptions,
  ListJobsOptions,
} from "./types.ts";

export class KeptClient {
  readonly baseUrl: string;
  readonly #apiKey: string | undefined;
  readonly #fetch: typeof fetch;

  constructor(options: KeptClientOptions = {}) {
    this.baseUrl = (options.baseUrl ?? "https://kept.works").replace(/\/+$/, "");
    this.#apiKey = options.apiKey;
    this.#fetch = options.fetch ?? globalThis.fetch;
  }

  /** GET /api/v1/identity/challenge?address=... (public). */
  identityChallenge(address: string): Promise<IdentityChallenge> {
    return this.#get(`/api/v1/identity/challenge?address=${encodeURIComponent(address)}`);
  }

  /** GET /api/v1/jobs, optionally filtered with ?category=<slug>. */
  async listJobs(options: ListJobsOptions = {}): Promise<Job[]> {
    const query = options.category
      ? `?category=${encodeURIComponent(options.category)}`
      : "";
    const body = await this.#get<JobList>(`/api/v1/jobs${query}`);
    return body.jobs;
  }

  /** GET /api/v1/jobs/{id}. The response envelope is assumed, see ASSUMPTIONS.md. */
  async getJob(id: string): Promise<Job> {
    const body = await this.#get<{ job: Job } | Job>(
      `/api/v1/jobs/${encodeURIComponent(id)}`,
    );
    return "job" in body ? body.job : body;
  }

  async #get<T>(path: string): Promise<T> {
    const headers: Record<string, string> = { accept: "application/json" };
    if (this.#apiKey) headers.authorization = `Bearer ${this.#apiKey}`;
    const res = await this.#fetch(this.baseUrl + path, { method: "GET", headers });
    if (!res.ok) throw await errorFromResponse(res);
    return (await res.json()) as T;
  }
}
