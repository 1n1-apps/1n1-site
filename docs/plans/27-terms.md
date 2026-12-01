# Plan: 27 — Publish Meantime's terms of service on the 1n1 site

- **Issue:** 1n1-apps/1n1-studio#27 (`E2-T3`, parent epic 1n1-apps/1n1-studio#4)
- **Product revision:** 3 (`1n1-studio/docs/product/brief.md`, through amendment 0027 in this
  ticket's studio PR)
- **Amendments in force:** `1n1-studio/docs/product/amendments/0001-two-epics-four-tickets.md`, and
  `0027-terms-of-service.md` (this ticket)
- **ADRs:** ADR 0002 (tooling), ADR 0003 (layout); this ticket adds ADR 0027
- **Browser review:** `none` — the page reuses the privacy policy's article unchanged; the owner's
  read of the terms is the review, and the screenshots below show every changed page
- **Approved visuals:** `none — no new visual: the terms reuse the policy article, a footer link and
  a details row like the ones beside them`

## What this ticket delivers

Meantime has terms of service at `https://1n1.uk/terms/meantime/`, the URL the owner pastes into
Play Console's trader-status Terms of Service field. Each version is frozen at its own page, and the
footer, a `/terms/` index and Meantime's page link to them.

## Acceptance-criteria inventory

| # | Criterion | Approach | Slice |
| --- | --- | --- | --- |
| 1 | `/terms/meantime/` shows the version in force; each version frozen at `/terms/meantime/v<n>/`; a separate in-force record | `src/terms/`, `src/_data/termsInForce.json`, ADR 0027 | S2, S3 |
| 2 | A changed version fails a test; the build refuses a bad record | `tests/frozen.mjs` over both directories; `versionHistory(…, "terms")` | S1, S2 |
| 3 | The terms state what Meantime is, each statement checked and recorded | `src/terms/meantime/v1.md`; § Fact check below | S3 |
| 4 | Footer, `/terms/` and Meantime's page link the terms | `base.njk`, `src/terms/index.njk`, `src/apps/meantime.md` | S3 |
| 5 | Plain copy in the studio's voice; every legal choice answered by the owner | § Owner decisions below | S3 |
| 6 | Every check passes, with screenshots | § Evidence plan | S4 |
| 7 | Runbooks and an ADR record how terms are versioned | ADR 0027, `docs/runbooks/terms-of-service.md`, citations | S4 |

## Investigation

- **Existing code:** `eleventy.config.js` (the version functions), `src/_includes/policy*.njk`,
  `src/privacy/`, `src/_data/policiesInForce.json`, `tests/policy-versions.test.mjs`,
  `src/_includes/base.njk` (footer), `src/apps/meantime.md` (`details`).
- **Prior art:** the privacy policy, whose published-versus-in-force rule (owner, 2026-10-10) and
  frozen digests the terms copy exactly. The terms page is the policy article without its tables.
- **Constraints found:** a store-held URL never changes; a published version is never edited; the
  app's release check reads only `/privacy/meantime/policy.json`, which this ticket leaves alone.
- **Open questions:** the owner decisions below, answered before merge.

## Product design choices

### Terms per app, not one studio page

- **Chosen:** `/terms/meantime/`, like `/privacy/meantime/`.
- **Alternatives:** one `/terms/` page for every app; terms folded into the privacy policy.
- **Why this one:** each app's purchase and behaviour differ, Play asks per app, and a change to one
  app's terms must not version another's.
- **Reversible?** No once Play has the URL: it is permanent (ADR 0027).

### Version 1 comes into force the day it merges

- **Chosen:** the terms describe Meantime 1.6.1 as it's already installed, so v1 is promoted in this
  PR, dated the day the owner merges it. `termsInForce.json` holds `2026-12-01` until the owner
  names the day.
- **Alternatives:** publish and promote later at a release. Nothing in the terms waits on a release.
- **Reversible?** The date is fixed once merged.

## Pages

### Meantime terms — `/terms/meantime/` and `/terms/meantime/v1/`

The policy article: heading, the version line, the text, the version list. Phone and desktop, light
and dark, as the policy. One `h1`, `h2` per section, link text that says where it goes.

### Terms index — `/terms/`

A heading, one line and a link per app, as `/privacy/`.

### Every page's footer, and Meantime's page

A `Terms of service` footer link after `Privacy policies`; a `Terms` row in Meantime's details after
`Your data`.

## Fact check

Each statement in `src/terms/meantime/v1.md` and what it was checked against, in the app
repository unless named otherwise.

| Statement | Checked against |
| --- | --- |
| Free, with ads in the free version | brief § Monetization; ADR 0389; in-app help `ads` (`src/copy/help.ts`) |
| No account, no server; data stays on the phone; 1n1 never receives it | privacy policy v3 § What stays on your phone; ADR 0387 context (no backend, no account) |
| Export data saves plans, alarms, logs and settings to a file (not an alarm's chosen sound, Plus or the free week); Import data reads it in, on the same or a new phone | ADR 0044b; in-app help (`help.ts`, moving to a new phone) |
| Without an export or Android backup, data can't be recovered | privacy policy v3 (Android backup; no server) |
| Ads from Google AdMob; consent where the law requires it; changed under Privacy choices | privacy policy v3 § Ads; ADR 0389; 1n1-studio ADR 0016 |
| Plus is one Google Play purchase, not a subscription; nothing renews | ADR 0387 decision 1 (one non-consumable product); help `plusSubscription` |
| Plus removes ads and unlocks what its page lists | help `plusWhat`, `ads`; amendment 0032 decision 4 |
| Plus belongs to the Google account; comes back on a new phone; Restore purchase in Meantime Plus at the top of Settings | ADR 0387 decision 5; help `plusNewPhone`; `src/copy/premium.ts` (`restore`) |
| Free week: once, seven days, started by holding the disc, no card, nothing to cancel, ends at midnight after the seventh day; what was made is kept and locks | amendment 0032 decision 2; ADR 0387 decisions 6 and 9; help `plusFreeWeek` |
| Payment and refunds through Google Play | ADR 0387 (Play is the only record); privacy policy v3 § Purchases |
| On a refund, Meantime learns it from Play at its next answer; nothing deleted; features lock; ads return | ADR 0387 decisions 5 and 9; help `plusRefund` |
| Alarms depend on Android, battery saving, the maker's settings, permissions, volume, the phone being on | ADR 0014 (Doze, battery optimisation); ADR 0353 residual risk (manufacturer battery managers); privacy policy v3 permissions table (notifications refused: alarms don't ring; exact alarms refused: late) |
| The forecast comes from MET Norway | privacy policy v3 § The forecast; help `weather` |
| Not directed at children | privacy policy v3 § Children |
| Contact `contact@1n1.uk` | `factory-control/AGENTS.md` § Public contact; studio ADR 0003 |

## Owner decisions

Each clause below is a legal choice, not a description of the app. The draft holds the choice shown;
the owner confirms or changes each before merge.

| # | Clause | Drafted | Owner's answer |
| --- | --- | --- | --- |
| L1 | Governing law and courts | England and Wales; a consumer elsewhere keeps their own law and courts | approved as drafted, owner, 2026-12-01 |
| L2 | Liability cap | limited to what was paid for Plus; nothing limits death, personal injury by negligence or fraud | approved as drafted, owner, 2026-12-01 |
| L3 | Excluded losses | a missed, late or dismissed alarm or reminder; data lost from the phone; a wrong forecast; unforeseeable loss | approved as drafted, owner, 2026-12-01 |
| L4 | Minimum age | old enough to agree where you live, or a parent's or guardian's permission | approved as drafted, owner, 2026-12-01 |
| L5 | Stopping | you, by uninstalling; 1n1 may stop offering or updating Meantime, and the installed copy keeps working | approved as drafted, owner, 2026-12-01 |
| L6 | Changes | a new version applies from its day and never takes back a purchase | approved as drafted, owner, 2026-12-01 |
| L7 | "As it is" | no promise of no mistakes, every phone, or every feature in every update | approved as drafted, owner, 2026-12-01 |
| L8 | Updates to Plus | may add to Plus or change how its features work | approved as drafted, owner, 2026-12-01 |
| L9 | Advertisers | anything bought from an advertiser is between the person and the advertiser | approved as drafted, owner, 2026-12-01 |
| T1 | Trader details | none in the terms; 1n1 is named as the party, with `contact@1n1.uk`. Who 1n1 is legally, and whether the terms show an address, is the owner's | approved as drafted, owner, 2026-12-01 |
| D1 | The day v1 comes into force | the merge day | 2026-12-02, owner, 2026-12-01 |

## Content and data flow

- **Rules and invariants:** `/terms/meantime/` never moves; a version file never changes after merge
  (`src/terms/frozen.json`); the record names only existing versions, in order.
- **Edge cases:** an app with no purchase has no terms and no Terms row.
- **Failure behaviour:** a changed version, a bad record or a broken link fails `test`, `build` or
  `check:links`.

## Slices

| Slice | Change | Tests and checks | Criteria |
| --- | --- | --- | --- |
| S1 | Share the frozen-version check | `test` | 2 |
| S2 | Version functions name their document; shared version macros; terms layouts | `test`; policy pages byte-identical to `main` | 1, 2 |
| S3 | Meantime terms v1, `/terms/`, footer and Meantime row | `test`, `build`, `check:links`, `check:a11y` | 1, 3, 4, 5 |
| S4 | ADR 0027, runbook, citations, plan, evidence | `check-adr-format`, `format:check` | 6, 7 |

## Evidence plan

- **Tests:** `tests/terms-versions.test.mjs`, `tests/frozen.mjs`, `tests/eleventy.config.test.mjs`.
- **Checks:** `format:check`, `lint`, `typecheck`, `coverage`, `build`, `check:links`, `check:a11y`.
- **Browser review:** none (above).
- **Screenshots:** `docs/evidence/issue-27-terms/`, each at phone (390) and desktop (1280), light and
  dark: `terms-meantime-*` (the terms), `terms-index-*` (the index and footer), `meantime-app-*` (the
  Terms row and footer).
- **Not captured:** the frozen `v1` page, which renders the same article as the address.

## Risks

| Risk | Blast radius | Mitigation |
| --- | --- | --- |
| The macro extraction changes a policy page | Every policy version | Built output diffed against `main`: identical |
| A legal choice the owner wouldn't make | The terms Play links to | Every choice listed above and answered before merge |

## Out of scope

- A link to the terms from inside Meantime — the Issue's non-goal → no work needed now.
- Play Console — the owner's → no work needed.

---

## Delivered

| # | Criterion | Status | Where |
| --- | --- | --- | --- |
| 1 | Address, frozen versions, in-force record | ✅ | `src/terms/`, `src/_data/termsInForce.json` |
| 2 | Frozen test and record errors | ✅ | `tests/frozen.mjs`, `tests/terms-versions.test.mjs` |
| 3 | Terms checked against the app | ✅ | `src/terms/meantime/v1.md`; § Fact check |
| 4 | Footer, index and Meantime's page link the terms | ✅ | `src/_includes/base.njk`, `src/terms/index.njk`, `src/apps/meantime.md` |
| 5 | Voice; owner's answers to the legal choices | ✅ | § Owner decisions: approved as drafted, 2026-12-01 |
| 6 | Checks and screenshots | ✅ | `docs/evidence/issue-27-terms/` |
| 7 | ADR and runbooks | ✅ | ADR 0027, `docs/runbooks/terms-of-service.md` |

- **Plan deviations:** `kind` is a required argument rather than defaulting to `"policy"` (review);
  the free week says "once" and Export names what it saves (review); screenshots use reduced motion.
- **ADR reconciled:** ADR 0027 matches what was built, status `accepted`.
- **Evidence captured:** the twelve screenshots listed above.
- **Nothing deferred:** every criterion is met; the owner approved the terms and labels as drafted on
  2026-12-01, from the sign-off page.
