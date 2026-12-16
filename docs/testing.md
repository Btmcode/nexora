# Automated tests

Run the current fast test suite with:

```bash
npm test
```

The suite uses Node.js' built-in test runner and intentionally avoids adding a test-framework dependency.

## Current coverage

- AI provider base URL validation: HTTPS requirement, loopback-only HTTP for local development, URL credentials/query/fragment rejection, and malformed URL handling.
- Bounded request-body reader: exact byte limit, oversized body rejection, malformed UTF-8 rejection, and empty-body handling.

## Not yet covered

The current tests are unit tests for isolated helpers. They do not prove the complete API route's authentication, enrollment isolation, quota transaction behavior, provider timeout handling, audit logging, or prompt-injection resistance. Those require route-level tests with controlled database/auth/provider boundaries and dedicated test fixtures.

Do not interpret a passing unit suite or a successful Next.js build as a production security certification.
