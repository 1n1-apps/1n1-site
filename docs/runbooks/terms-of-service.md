# Runbook: terms of service

One set of terms per app that sells something, at `/terms/<app>/`, where `<app>` is the store name
lowercased (`/terms/meantime/`). Google Play is given this URL once, in App content › the app's
trader status, and it never changes. ADR 0027 records the decision.

Terms are versioned exactly as privacy policies are. Read `privacy-policies.md` § Versions first;
everything there holds here, with these names:

| What | Where |
| --- | --- |
| Version `n`'s text | `src/terms/<app>/v<n>.md`, tagged `terms-version`, published at `/terms/<app>/v<n>/` |
| Which version is in force, and since when | `src/_data/termsInForce.json`: per app, `{ "version": n, "from": "<day>" }` in order |
| The terms' address, showing the version in force | `src/terms/<app>.njk`, tagged `terms` (listed at `/terms/`) |
| The digest of every published version | `src/terms/frozen.json`; `tests/terms-versions.test.mjs` fails if a version file changes |
| The layout | `src/_includes/terms.njk` and `terms-article.njk`, with the version line and list from `versions.njk`, shared with the policies |

A version file's front matter is `layout: terms.njk`, `tags: terms-version`, `permalink`, `title`,
`description`, `app` and `version`. There is no summary table and no permissions table.

## What terms state

In this order, in plain words, specific to the app, and only what's true of it:

1. **Who.** The studio, `1n1`, and `contact@1n1.uk`. That consumer rights the law gives aren't taken
   away.
2. **Using the app.** Free or paid, ads or none; reasonable use; the minimum age; that Google Play's
   own terms also apply to the download and purchases.
3. **Your data.** No account, what stays on the phone, export and import, and a link to the privacy
   policy for what leaves it. Never restate the policy's details: link to it.
4. **Ads, purchases and any trial.** What each purchase is (one-time or a subscription), what it
   unlocks, who takes the payment, how it comes back on a new phone, and what happens when it ends or
   is refunded.
5. **Refunds.** Through the store that took the payment, under its policy, linked.
6. **What the app can't promise.** Anything that depends on the phone or a third party: alarms and
   reminders, a forecast.
7. **Liability, stopping, changes and law.** The owner's choices, recorded in the ticket's plan.

## Where the facts come from

The app's repository, never an assumption: its in-app help and Plus copy (the words a person sees),
its purchase and ads ADRs, its data-management ADR and runbooks, its alarm ADRs' residual risks, its
`docs/releases.md`, and its privacy policy in force. Record the check in the plan: each statement and
the file it was checked against. The plan is public: name the app by its store name and its
repository as "the app repository".

Every clause that is a legal choice rather than a description of the app (the liability limit, the
governing law and courts, the minimum age, stopping, how changes apply) is the owner's decision. List
each in the plan with the owner's answer before the PR merges.

## Writing rules

As for policies: store name, second person, the studio by name, contractions by default, short
sections, no legalese the app doesn't need, no promise the app doesn't keep. The studio never says
"I" or "we" (`1n1-studio/copy/voice.md`).

## Changing terms

- **A change is a new version, never an edit.** Copy the latest `v<n>.md` to `v<n+1>.md`, set its
  `permalink`, `title` and `version`, make the change, and add its digest to `src/terms/frozen.json`
  (the test's failure message shows the value).
- **Behaviour already shipped:** the version comes into force the day its PR merges. Append
  `{ "version": n+1, "from": "<merge day>" }` to the app's list in `termsInForce.json` in the same PR,
  and set the date to the day the owner will merge it.
- **Behaviour still on `main`** (a new purchase, a changed trial, a feature that moves into Plus): the
  app's ticket publishes the version without promoting it, as `privacy-policies.md` § Changing a
  policy does, and the release that ships the behaviour promotes it, before the build is uploaded.
  At every release, check the terms against the build alongside the policy
  (`adding-an-app.md` § At release).
- **A new app with a purchase** adds `src/terms/<app>.njk` (copied from Meantime's), `v1.md`, its
  digest and its entry in `termsInForce.json` (`adding-an-app.md` step 3).
- Terms changing never takes back a purchase already made.

## What this runbook is not

Legal advice. The agent writes the facts and drafts the choices; whether a jurisdiction needs more is
the owner's call.
