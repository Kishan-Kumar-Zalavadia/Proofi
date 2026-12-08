import test from "node:test";
import assert from "node:assert/strict";
import { isSafeProviderImage, normaliseCredentialUrl, parseProviderIdentifier } from "../src/lib/security.ts";

test("provider profile identifiers are bound to the chosen provider", () => {
  assert.equal(parseProviderIdentifier("credly", "https://www.credly.com/users/alex-morgan"), "alex-morgan");
  assert.equal(parseProviderIdentifier("leetcode", "leetcode.com/u/alex_7/"), "alex_7");
  assert.equal(parseProviderIdentifier("github", "GitHubUser"), "GitHubUser");
  assert.equal(parseProviderIdentifier("credly", "https://evil.example/users/alex"), null);
  assert.equal(parseProviderIdentifier("github", "https://github.com/alex/repositories"), null);
  assert.equal(parseProviderIdentifier("leetcode", "../../127.0.0.1"), null);
  assert.equal(parseProviderIdentifier("credly", "http://credly.com/users/alex"), null);
});

test("credential links are HTTPS and reject unsafe protocols or local URLs", () => {
  assert.equal(normaliseCredentialUrl("https://issuer.example/credential/1"), "https://issuer.example/credential/1");
  assert.equal(normaliseCredentialUrl("http://127.0.0.1:3000/admin"), null);
  assert.equal(normaliseCredentialUrl("javascript:alert(1)"), null);
  assert.equal(normaliseCredentialUrl("https://user:pass@example.com"), null);
});

test("provider image fetches use an HTTPS host allowlist", () => {
  assert.equal(isSafeProviderImage("https://images.credly.com/abc.png"), true);
  assert.equal(isSafeProviderImage("https://127.0.0.1/secret.png"), false);
  assert.equal(isSafeProviderImage("http://leetcode.com/image.png"), false);
});
