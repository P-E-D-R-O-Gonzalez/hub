import test from 'node:test';
import assert from 'node:assert/strict';
import { readAdvertising } from '../src/lib/advertising.ts';

const publisher_id = 'ca-pub-1234567890123456';
const ads = { publisher_id, fontana_slot: '0123456789' };

test('empty settings and development builds leave Google disabled', () => {
  const empty = { publisher: '', adsTxt: '', fontana: null };
  assert.deepEqual(readAdvertising({}, true), empty);
  assert.deepEqual(readAdvertising(ads, false), empty);
  assert.deepEqual(readAdvertising({ fontana_slot: '123' }, true), empty);
});

test('verification works without serving an ad', () => {
  assert.deepEqual(readAdvertising({ publisher_id }, true), {
    publisher: publisher_id,
    adsTxt: 'google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n',
    fontana: null,
  });
});

test('the local sponsor takes priority and disabling it restores the ad', () => {
  const sponsor = { ...ads, sponsor_name: 'Example', sponsor_url: 'https://example.org' };
  assert.deepEqual(readAdvertising({ ...sponsor, sponsor_enabled: true }, true).fontana,
    { sponsor: { name: 'Example', url: sponsor.sponsor_url, image: '' } });
  assert.deepEqual(readAdvertising({ ...sponsor, sponsor_enabled: false }, true).fontana,
    { publisher: publisher_id, slot: '0123456789' });
});

test('reject invalid IDs and unsafe sponsor content', () => {
  const sponsor = { sponsor_enabled: true, sponsor_name: 'Example', sponsor_url: 'https://example.org' };
  for (const data of [{ publisher_id: 'invalid' }, { fontana_slot: 'abc' },
    { ...sponsor, sponsor_url: 'javascript:void(0)' }, { ...sponsor, sponsor_image: '/uploads/../x.png' }]) {
    assert.throws(() => readAdvertising(data, true), /Advertising/);
  }
});
