import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import config from './firebase-applet-config.json' with {type:'json'};

// Only replace the bootstrap identity inside prepare.sh's disposable demo tree.
assert.equal(config.projectId, 'demo-refirely');
const helper = 'src/utils/memberAuth.ts';
const rules = readFileSync('firestore.rules','utf8');
const owner = rules.match(/token\.email\.lower\(\) == '([^']+)'/)?.[1];
assert.ok(owner && readFileSync(helper,'utf8').includes(owner));
for (const file of [helper,'firestore.rules']) {
  writeFileSync(file, readFileSync(file,'utf8').replaceAll(owner, 'owner@example.invalid'));
}
