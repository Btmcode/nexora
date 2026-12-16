import test from "node:test";
import assert from "node:assert/strict";
import { getAIProviderEndpoint } from "../src/lib/ai/provider-url.mjs";

test("builds the chat-completions endpoint from a trusted HTTPS base URL", () => {
  const endpoint = getAIProviderEndpoint("https://api.example.com/v1");
  assert.equal(endpoint?.href, "https://api.example.com/v1/chat/completions");
});

test("accepts loopback HTTP for local development", () => {
  assert.equal(
    getAIProviderEndpoint("http://localhost:3001")?.href,
    "http://localhost:3001/v1/chat/completions"
  );
  assert.equal(
    getAIProviderEndpoint("http://127.0.0.1:3001")?.href,
    "http://127.0.0.1:3001/v1/chat/completions"
  );
});

test("rejects remote HTTP endpoints", () => {
  assert.equal(getAIProviderEndpoint("http://api.example.com"), null);
});

test("rejects unsupported protocols", () => {
  assert.equal(getAIProviderEndpoint("file:///etc/passwd"), null);
  assert.equal(getAIProviderEndpoint("ftp://example.com"), null);
});

test("rejects embedded credentials", () => {
  assert.equal(getAIProviderEndpoint("https://user:pass@api.example.com"), null);
});

test("rejects query strings and fragments", () => {
  assert.equal(getAIProviderEndpoint("https://api.example.com?token=secret"), null);
  assert.equal(getAIProviderEndpoint("https://api.example.com#fragment"), null);
});

test("rejects empty and malformed URLs", () => {
  assert.equal(getAIProviderEndpoint(""), null);
  assert.equal(getAIProviderEndpoint("not a URL"), null);
  assert.equal(getAIProviderEndpoint(null), null);
});
