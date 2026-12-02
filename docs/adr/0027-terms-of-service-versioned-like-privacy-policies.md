---
status: accepted
date: 2026-12-01
ticket: E2-T3
deciders: [owner]
supersedes: []
supersededBy: null
---

# 0027 — Publish each app's terms of service at `/terms/<app>/`, versioned like its privacy policy

> **Summary.** Each app that sells something has terms of service at a stable URL,
> `/terms/<app>/`, which shows the version in force. Every version is its own frozen page at
> `/terms/<app>/v<n>/`, and a separate record says which one is in force and since when, exactly as
> the privacy policies work. The two documents share their version functions, their version line and
> list, and their article layout.

## Context

Google Play's EU Digital Services Act trader declaration asks each app of a trader for "a Terms of
Service link where applicable". The owner declares the developer account a trader, because Meantime
earns from ads and from Meantime Plus, so Meantime needs terms at a URL Play can keep
(1n1-apps/1n1-studio#27, E2-T3; studio amendment 0027).

The site already publishes one document per app that a store holds a URL to: the privacy policy. Its
rules (`docs/runbooks/privacy-policies.md`) were set for exactly this kind of page. Its URL never
changes once a store has it. A published version is never edited. A version is published when it
merges and comes into force only when it's promoted (owner, 2026-10-10).

## Decision drivers

- Play is given the URL once; it must never move.
- Someone who bought Plus under one set of terms must be able to read that set later.
- Terms describe the app (Plus, the free week, refunds, alarms), so they change with it, and must
  never run ahead of the build people have installed.
- One way of versioning a document, not two that drift apart.

## Decision

1. **URLs.** An app's terms live at `/terms/<app>/`, its store name lowercased, which always shows
   the version in force. Version `n` is frozen at `/terms/<app>/v<n>/`. `/terms/` lists each app's
   terms. Only an app with something to sell needs terms; one that sells nothing has none.
2. **Files and record.** Version `n` is `src/terms/<app>/v<n>.md`, tagged `terms-version`. The
   address is `src/terms/<app>.njk`, tagged `terms`. Which version is in force, and since when, is
   `src/_data/termsInForce.json`, in the same shape as `policiesInForce.json`. Every version's digest
   is in `src/terms/frozen.json`, and the frozen-version test covers both directories.
3. **One set of version functions.** `versionsOf`, `versionHistory` (renamed from `policyHistory`)
   and `inForce` take the document's name, `kind`, used only in build errors: `"policy"` or
   `"terms"`, always passed, so neither document is the implicit one. The build refuses a terms record the same way it
   refuses a policy record: a missing file, versions out of order, a date before the last.
4. **One layout.** The version line and the version list move to `src/_includes/versions.njk`, used
   by `policy-article.njk` and `terms-article.njk`. The terms article uses the policy's `policy`
   class and has no summary table. The policy pages render byte for byte as before.
5. **Promotion.** A terms version that describes behaviour already shipped comes into force the day
   its PR merges, in that PR. A version that describes behaviour still on `main` (a change to Plus,
   the free week, or what the app sells) is published with the app's change and promoted at its
   release, by the same steps as a policy (`docs/runbooks/terms-of-service.md`).
6. **Links.** The footer of every page links `/terms/`, and an app's page has a Terms row linking
   its own terms, beside the privacy policy's row.
7. **Where the words come from.** Like a privacy policy, terms state what the app actually does,
   checked against the app's repository, with the check recorded in the plan. Their wording is the
   owner's, approved in the ticket. They aren't kept in `1n1-studio/copy/`. The labels the templates
   add (the footer link, the headings, the Terms row) are, like any other interface label.

## Alternatives considered

- **One studio-wide terms page.** Each app's purchase, trial and behaviour differ, so one page would
  either be vague or grow per-app sections, and a change for one app would version the others.
- **Terms inside the privacy policy.** They answer different questions, Play asks for them in
  different fields, and a policy version would have to change whenever a term did.
- **Unversioned terms at one URL, edited in place.** A buyer couldn't read the terms they bought
  under, and the history would live only in git.
- **A second copy of the version functions for terms.** Two copies of the same rule drift.

## Consequences

- Meantime has a stable terms URL for Play Console, and every later app with a purchase gets one by
  adding three files.
- The version functions and templates now serve two documents; a change to them affects both, and the
  tests for both run on every build.
- **Residual risk / what we accept:** the terms are written from the app's facts, not by a lawyer.
  The legal choices in them (the liability limit, governing law, age, stopping) are the owner's,
  recorded in the ticket's plan.

## Enforcement / verification

- `tests/terms-versions.test.mjs`: the record's errors name the terms; the rendered `/terms/meantime/`
  shows the version in force with the record's date; each version page says whether it's in force;
  `/terms/` lists the app; every page's footer and Meantime's page link the terms.
- `tests/frozen.mjs`, run by both the policy and the terms tests: a published version file that
  changes fails the build.
- `tests/eleventy.config.test.mjs`: the terms collections and the renamed filter are registered.

## Related ADRs

- [ADR 0002](0002-build-with-eleventy-and-deploy-from-actions.md) — the tooling this extends.
- [ADR 0003](0003-two-halves-dark-first.md) — the page layout both documents sit in.
- Meantime's ADR 0306 decision 7, in the app repository — a published policy version is frozen; this
  ADR applies the same rule to terms.
