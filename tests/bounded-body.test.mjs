import test from "node:test";
import assert from "node:assert/strict";
import { readBoundedRequestBody } from "../src/lib/ai/bounded-body.mjs";

test("reads a request body at the exact byte limit", async () => {
  const request = new Request("https://nexora.example/api", {
    method: "POST",
    body: "1234"
  });
  assert.equal(await readBoundedRequestBody(request, 4), "1234");
});

test("rejects a request body larger than the byte limit", async () => {
  const request = new Request("https://nexora.example/api", {
    method: "POST",
    body: "12345"
  });
  assert.equal(await readBoundedRequestBody(request, 4), null);
});

test("rejects malformed UTF-8 instead of silently replacing bytes", async () => {
  const request = new Request("https://nexora.example/api", {
    method: "POST",
    body: new Uint8Array([0xff, 0xfe])
  });
  assert.equal(await readBoundedRequestBody(request, 4), null);
});

test("returns an empty string for a request without a body", async () => {
  const request = new Request("https://nexora.example/api");
  assert.equal(await readBoundedRequestBody(request, 4), "");
});
