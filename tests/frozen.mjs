import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { it } from 'node:test';

/**
 * A published version of a privacy policy or of terms is frozen (Meantime's ADR 0306 decision 7, in
 * the app repository; this repository's ADR 0027). `<dir>/frozen.json` holds the digest of every
 * `<dir>/<app>/v<n>.md`; a change to one fails here, and the fix is a new version, never an edit.
 */
export function itKeepsVersionsFrozen(dir) {
  const frozen = JSON.parse(readFileSync(join(dir, 'frozen.json'), 'utf8'));
  const files = readdirSync(dir)
    .filter((name) => statSync(join(dir, name)).isDirectory())
    .flatMap((app) =>
      readdirSync(join(dir, app))
        .filter((name) => /^v\d+\.md$/.test(name))
        .map((name) => `${app}/${name}`),
    )
    .sort();
  const digest = (path) =>
    createHash('sha256')
      .update(readFileSync(join(dir, path), 'utf8').replace(/\r\n/g, '\n'))
      .digest('hex');

  it('lists every version file, and nothing else', () => {
    assert.deepEqual(Object.keys(frozen).sort(), files);
  });

  for (const path of files) {
    it(`has not changed ${path} since it was published`, () => {
      assert.equal(digest(path), frozen[path]);
    });
  }
}
