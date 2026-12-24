// Checks the /api/hear rules without calling Sarvam.
import assert from "node:assert/strict";
import handler from "../api/hear.js";

function fakeRes() {
  return {
    statusCode: 0,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

function fakeReq(method, chunks = []) {
  return {
    method,
    headers: { "content-type": "audio/webm;codecs=opus" },
    async *[Symbol.asyncIterator]() { yield* chunks; },
  };
}

const get = fakeRes();
await handler(fakeReq("GET"), get);
assert.equal(get.statusCode, 405);

const empty = fakeRes();
await handler(fakeReq("POST"), empty);
assert.equal(empty.statusCode, 400);

const tooBig = fakeRes();
await handler(fakeReq("POST", [Buffer.alloc(2_000_001)]), tooBig);
assert.equal(tooBig.statusCode, 413);

delete process.env.SARVAM_API_KEY;
const noKey = fakeRes();
await handler(fakeReq("POST", [Buffer.from("audio")]), noKey);
assert.equal(noKey.statusCode, 500);
assert.match(noKey.body.error, /SARVAM_API_KEY is not set/);

console.log("hear endpoint: 4 checks passed");
