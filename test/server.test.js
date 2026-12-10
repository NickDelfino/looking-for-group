import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import worker from '../src/server.js';

describe('worker request handling', () => {
  it('returns the application greeting', async () => {
    const result = await worker.fetch(new Request('https://example.test/'), { DISCORD_APPLICATION_ID: 'test' });
    assert.equal(result.status, 200);
    assert.equal(await result.text(), '👋 test');
  });
  it('returns 404 for unknown routes', async () => {
    const result = await worker.fetch(new Request('https://example.test/missing'), {});
    assert.equal(result.status, 404);
  });
  it('responds to a signed Discord ping and rejects a tampered body', async () => {
    const {publicKey, privateKey} = generateKeyPairSync('ed25519');
    const key = publicKey.export({format:'der',type:'spki'}).subarray(-32).toString('hex');
    const body = JSON.stringify({type:1});
    const timestamp = String(Date.now());
    const signature = sign(null, Buffer.from(timestamp + body), privateKey).toString('hex');
    const headers = {'x-signature-ed25519':signature,'x-signature-timestamp':timestamp};
    const env = {DISCORD_PUBLIC_KEY:key};
    const response = await worker.fetch(new Request('https://example.test/', {method:'POST',headers,body}),env);
    assert.equal(response.status,200);
    assert.deepEqual(await response.json(),{type:1});
    const invalid = await worker.fetch(new Request('https://example.test/', {method:'POST',headers,body:'{}'}),env);
    assert.equal(invalid.status,401);
  });
});
