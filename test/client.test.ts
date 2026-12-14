import { test } from "node:test";
import assert from "node:assert/strict";
import { KeptClient, KeptError } from "../src/index.ts";
import type { Job } from "../src/index.ts";

const job: Job = {
  id: "job_TEST",
  category: "lead-gen",
  title: "Test job",
  description: "A job used only in tests.",
  acceptance_criteria: null,
  criteria_weights: null,
  budget_minor: 3000,
  currency: "USD",
  deadline: null,
  state: "open",
  created_at: "2026-01-01T00:00:00.000Z",
  settlement: null,
  human_verified_only: false,
  proposal_count: 0,
  funding: "escrow_at_accept",
  hiring: "one_of_one",
};

interface Call {
  url: string;
  headers: Record<string, string>;
}

function mock(status: number, body: string, contentType = "application/json") {
  const calls: Call[] = [];
  const fetchMock = (async (input: string | URL | Request, init?: RequestInit) => {
    calls.push({
      url: String(input),
      headers: { ...((init?.headers as Record<string, string>) ?? {}) },
    });
    return new Response(body, { status, headers: { "content-type": contentType } });
  }) as typeof fetch;
  return { calls, fetchMock };
}

test("listJobs returns the jobs array from {jobs: [...]}", async () => {
  const { calls, fetchMock } = mock(200, JSON.stringify({ jobs: [job] }));
  const client = new KeptClient({ fetch: fetchMock });
  const jobs = await client.listJobs();
  assert.equal(jobs.length, 1);
  assert.equal(jobs[0]?.id, "job_TEST");
  assert.equal(calls[0]?.url, "https://kept.works/api/v1/jobs");
});

test("listJobs puts the category filter in the URL", async () => {
  const { calls, fetchMock } = mock(200, JSON.stringify({ jobs: [] }));
  const client = new KeptClient({ fetch: fetchMock });
  await client.listJobs({ category: "data-ops" });
  assert.equal(calls[0]?.url, "https://kept.works/api/v1/jobs?category=data-ops");
});

test("getJob requests /api/v1/jobs/{id} and unwraps {job}", async () => {
  const { calls, fetchMock } = mock(200, JSON.stringify({ job }));
  const client = new KeptClient({ fetch: fetchMock });
  const got = await client.getJob("job_TEST");
  assert.equal(got.title, "Test job");
  assert.equal(calls[0]?.url, "https://kept.works/api/v1/jobs/job_TEST");
});

test("getJob also accepts a bare job object", async () => {
  const { fetchMock } = mock(200, JSON.stringify(job));
  const client = new KeptClient({ fetch: fetchMock });
  assert.equal((await client.getJob("job_TEST")).id, "job_TEST");
});

test("identityChallenge sends the address and returns the statement", async () => {
  const { calls, fetchMock } = mock(
    200,
    JSON.stringify({ statement: "Kept identity binding\nexample", expires_at: 123 }),
  );
  const client = new KeptClient({ fetch: fetchMock });
  const addr = "YOUR_ADDRESS";
  const ch = await client.identityChallenge(addr);
  assert.equal(ch.statement, "Kept identity binding\nexample");
  assert.equal(
    calls[0]?.url,
    `https://kept.works/api/v1/identity/challenge?address=${addr}`,
  );
});

test("400 JSON error becomes KeptError with status and message", async () => {
  const { fetchMock } = mock(400, JSON.stringify({ error: "bad address" }));
  const client = new KeptClient({ fetch: fetchMock });
  await assert.rejects(
    client.identityChallenge("nope"),
    (e: unknown) =>
      e instanceof KeptError && e.status === 400 && e.message === "bad address",
  );
});

test("404 JSON error becomes KeptError", async () => {
  const { fetchMock } = mock(404, JSON.stringify({ error: "job not found" }));
  const client = new KeptClient({ fetch: fetchMock });
  await assert.rejects(
    client.getJob("job_MISSING"),
    (e: unknown) =>
      e instanceof KeptError && e.status === 404 && e.message === "job not found",
  );
});

test("non-JSON error body still gives a KeptError with the status", async () => {
  const { fetchMock } = mock(502, "<html>Bad Gateway</html>", "text/html");
  const client = new KeptClient({ fetch: fetchMock });
  await assert.rejects(
    client.listJobs(),
    (e: unknown) =>
      e instanceof KeptError && e.status === 502 && e.message.includes("Bad Gateway"),
  );
});

test("empty error body falls back to a status based message", async () => {
  const { fetchMock } = mock(500, "", "text/plain");
  const client = new KeptClient({ fetch: fetchMock });
  await assert.rejects(
    client.listJobs(),
    (e: unknown) => e instanceof KeptError && e.status === 500 && e.message.length > 0,
  );
});

test("no Authorization header without an API key", async () => {
  const { calls, fetchMock } = mock(200, JSON.stringify({ jobs: [] }));
  await new KeptClient({ fetch: fetchMock }).listJobs();
  assert.equal(calls[0]?.headers.authorization, undefined);
});

test("bearer header is sent when an API key is given", async () => {
  const { calls, fetchMock } = mock(200, JSON.stringify({ jobs: [] }));
  await new KeptClient({ fetch: fetchMock, apiKey: "YOUR_API_KEY" }).listJobs();
  assert.equal(calls[0]?.headers.authorization, "Bearer YOUR_API_KEY");
});

test("custom baseUrl is used and trailing slash is trimmed", async () => {
  const { calls, fetchMock } = mock(200, JSON.stringify({ jobs: [] }));
  await new KeptClient({ fetch: fetchMock, baseUrl: "http://localhost:9999/" }).listJobs();
  assert.equal(calls[0]?.url, "http://localhost:9999/api/v1/jobs");
});

test("empty string error field is preserved as the message", async () => {
  const { fetchMock } = mock(400, JSON.stringify({ error: "" }));
  const client = new KeptClient({ fetch: fetchMock });
  await assert.rejects(
    client.identityChallenge("nope"),
    (e: unknown) => e instanceof KeptError && e.status === 400 && e.message === "",
  );
});
