import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { inForce, versionHistory, versionsOf } from '../eleventy.config.js';
import { itKeepsVersionsFrozen } from './frozen.mjs';

/**
 * per ADR 0027: an app's terms of service are versioned exactly as its privacy policy is. Each
 * version is a frozen file, `src/terms/<app>/v<n>.md`; `src/_data/termsInForce.json` records which
 * version is in force and since when. The shared functions name the document in their errors, so a
 * broken terms record never reads as a broken policy.
 */
const item = (app, version) => ({
  url: `/terms/${app.toLowerCase()}/v${version}/`,
  data: { app, version },
});

describe('terms versions and their record', () => {
  it('names the terms when an app has none, or a gap', () => {
    assert.throws(() => versionsOf([], 'Meantime', 'terms'), /no terms versions for Meantime/);
    assert.throws(
      () => versionsOf([item('Meantime', 2)], 'Meantime', 'terms'),
      /Meantime's terms versions skip or repeat v1/,
    );
  });

  it('names the terms when the record is empty, names a missing file, or runs backwards', () => {
    const two = [item('Meantime', 1), item('Meantime', 2)];
    assert.throws(
      () => versionHistory(two, 'Meantime', {}, 'terms'),
      /no version of Meantime's terms is in force/,
    );
    assert.throws(
      () =>
        versionHistory(
          two,
          'Meantime',
          { Meantime: [{ version: 3, from: '2026-12-01' }] },
          'terms',
        ),
      /Meantime's terms v3 is in force but has no file/,
    );
    const backwards = [
      { version: 2, from: '2026-12-01' },
      { version: 1, from: '2026-12-02' },
    ];
    assert.throws(
      () => versionHistory(two, 'Meantime', { Meantime: backwards }, 'terms'),
      /Meantime's terms versions come into force out of order at v1/,
    );
    const early = [
      { version: 1, from: '2026-12-02' },
      { version: 2, from: '2026-12-01' },
    ];
    assert.throws(
      () => versionHistory(two, 'Meantime', { Meantime: early }, 'terms'),
      /Meantime's terms v2 comes into force before v1/,
    );
  });

  it('still says "policy" when no document is named', () => {
    assert.throws(() => versionsOf([], 'Meantime'), /no policy versions for Meantime/);
  });
});

describe('frozen terms versions', () => itKeepsVersionsFrozen('src/terms'));

/**
 * The rendered site, in memory: the terms' one address shows the version in force, every version has
 * its own page saying when it was in force, and the footer, the terms index and Meantime's page all
 * lead to them.
 */
describe('the rendered terms pages', async () => {
  const { default: Eleventy } = await import('@11ty/eleventy');
  const pages = await new Eleventy('src', '_site', {
    quietMode: true,
    configPath: 'eleventy.config.js',
  }).toJSON();
  const page = (url) => pages.find((p) => p.url === url)?.content ?? '';
  const record = JSON.parse(readFileSync('src/_data/termsInForce.json', 'utf8'));
  const versions = versionsOf(
    pages
      .filter((p) => /^\/terms\/meantime\/v\d+\/$/.test(p.url))
      .map((p) => ({
        url: p.url,
        data: { app: 'Meantime', version: Number(p.url.match(/v(\d+)/)[1]) },
      })),
    'Meantime',
    'terms',
  );
  const current = inForce(versions, 'Meantime', record, 'terms');

  it("shows the version in force at the terms' address, with its text", () => {
    const html = page('/terms/meantime/');
    assert.match(html, /<h1>Meantime terms of service<\/h1>/);
    assert.match(html, new RegExp(`Version ${current.item.data.version}, in force since`));
    assert.match(html, new RegExp(`datetime="${record.Meantime.at(-1).from}"`));
    assert.ok(html.includes('href="/privacy/meantime/"'), 'links the privacy policy');
    assert.ok(html.includes('href="mailto:contact@1n1.uk"'), 'gives the contact address');
  });

  it("renders the frozen version page with the same text as the terms' address", () => {
    const body = (html) =>
      html.slice(html.indexOf('<div class="prose">'), html.indexOf('<ul class="versions">'));
    assert.equal(body(page(current.item.url)), body(page('/terms/meantime/')));
  });

  it('says on each version page whether it is in force', () => {
    for (const { item: v, from } of versionHistory(versions, 'Meantime', record, 'terms')) {
      const pattern =
        from === null
          ? `Version ${v.data.version}, published, not yet in force`
          : `Version ${v.data.version}, in force since`;
      assert.match(page(v.url), new RegExp(pattern));
    }
  });

  it("lists each app's terms at /terms/", () => {
    assert.ok(page('/terms/').includes('<a href="/terms/meantime/">Meantime</a>'));
  });

  it("links the terms from the footer of every page, and from Meantime's page", () => {
    for (const p of pages.filter((p) => p.url.endsWith('/'))) {
      assert.ok(p.content.includes('<a href="/terms/">Terms of service</a>'), p.url);
    }
    assert.ok(page('/apps/meantime/').includes('href="/terms/meantime/"'));
  });
});
