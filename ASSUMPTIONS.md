# Assumptions

Where the guide (v0.14.0) leaves a shape open, this is the choice made. Check
these against the live API before relying on them.

1. **`GET /api/v1/jobs/{id}` response.** The guide never shows it. Assumed
   `{"job": {...}}`, matching the `{"provider": {...}}` envelope. The client
   also accepts a bare job object. The spec documents only `{"job": ...}`.
2. **`expires_at` type** in the identity challenge. The guide shows
   `"expires_at": ...`. Typed as `string | number`.
3. **Error status codes per endpoint.** The guide says errors are JSON
   `{"error": string}` but does not list codes for these four reads. The spec
   lists 400 and 404 generically. Other codes are not described.
4. **Non-JSON error bodies.** The guide says errors are always JSON. The
   client still handles other bodies (for example a proxy error page) by using
   the first 200 characters of the text, or the status text if empty.
5. **Job fields.** Taken from one sample job, so nullability is a guess:
   `acceptance_criteria` is nullable (the guide says so), `criteria_weights`
   is assumed null when criteria are null, `deadline` is assumed nullable, and
   `settlement` is nullable (null in the sample, a key such as `base:USDC`
   per the guide). `state` is typed as a string because only `"open"` was
   seen. `category` is a string because the guide's three slugs may not be
   the full list.
6. **`funding` and `hiring`.** The guide says these are the only values Kept
   has, so they are typed as single literals. This will break if Kept adds more.
7. **`GET /api/v1/jobs` pagination.** The guide shows none, so none is modelled.
   The client returns the `jobs` array as given.
8. **Unknown category.** Assumed to return an error or an empty list. Not
   specified. The client passes the slug through unchanged.
9. **Provider object.** Only the fields the guide names are in the spec
   (`display_name`, `bio`, `identity_address`, `stats`, `settled`,
   `human_verified`). The shape of `settled` items is not specified and is
   left as a plain object. The client has no provider method.
10. **Auth on these reads.** The guide marks the challenge as no auth and says
    unbound accounts can read jobs. Job reads and provider reads are treated as
    public. The guide does not say whether a key changes the output of
    `GET /api/v1/jobs`.
11. **Address validation.** The client does not validate addresses. The server
    decides.
12. **Base URL.** `https://kept.works`, from the guide's links, overridable.
13. **Required job fields.** The guide says every job carries `proposal_count`,
    `funding` and `hiring`, and shows `acceptance_criteria` as possibly null,
    so only those four are `required`. All other job fields (`id`, `category`,
    `title`, `description`, `criteria_weights`, `budget_minor`, `currency`,
    `deadline`, `state`, `created_at`, `settlement`, `human_verified_only`)
    appear in the one sample but are not established as always present, so
    they are optional in the spec and in `src/types.ts`.
14. **Provider stats types.** The guide only names `settled`, `terms_met_bps`,
    `disputed` and `disputes_upheld`. Chosen: integer or null for each, in the
    spec (`terms_met_bps` is nullable, as it may be undefined with no settled
    work).
15. **Address format.** The `address` query parameter is a plain string. No hex
    pattern or length constraint is applied, because the guide gives none.
    Examples use the placeholder `YOUR_ADDRESS`.

