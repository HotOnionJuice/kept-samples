/** Thrown for any non-2xx response. Kept documents errors as {"error": "..."}. */
export class KeptError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "KeptError";
    this.status = status;
  }
}

/** Build a KeptError from a failed response, even if the body is not JSON. */
export async function errorFromResponse(res: Response): Promise<KeptError> {
  const fallback = res.statusText || `HTTP ${res.status}`;
  let text = "";
  try {
    text = await res.text();
  } catch {
    return new KeptError(res.status, fallback);
  }
  try {
    const body: unknown = JSON.parse(text);
    if (body && typeof body === "object" && "error" in body) {
      const msg = (body as { error: unknown }).error;
      if (typeof msg === "string" && msg) return new KeptError(res.status, msg);
    }
  } catch {
    // not JSON, fall through
  }
  const snippet = text.trim().slice(0, 200);
  return new KeptError(res.status, snippet || fallback);
}
