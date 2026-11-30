/**
 * WHICH FILES THE HOST OFFERS TO THE CONTRACT MATCHER.
 *
 * The host's matcher runtime asks this pack's matcher about an upload only
 * when the upload's MIME type is one the manifest accepts. A contract arrives
 * as Markdown or PDF; a plain-text upload is never offered to it. The matcher
 * bundle is owned by the contract-matcher skill package, which the manifest
 * declares as its `matcher` edge, so the host can resolve it. These cases pin
 * those facts of the manifest, and the typed export to package.json.
 * (They moved here from the cinatra core suite, cinatra-ai/cinatra#4853.)
 *
 *   node --test test/matcher-manifest.test.mjs
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const artifact = pkg.cinatra?.artifact ?? {};
const MATCHER = "@cinatra-ai/contract-matcher-skill:contract-matcher";

test("the pack accepts Markdown and PDF files and no other MIME type", () => {
  assert.deepEqual([...(artifact.accepts?.file?.mimeTypes ?? [])].sort(), ["application/pdf", "text/markdown"]);
  assert.equal(artifact.accepts?.file?.mimeTypes?.includes("text/plain"), false);
});

test("the one matcher is owned by the contract-matcher skill, declared as the matcher edge, at 0.7", () => {
  assert.deepEqual(artifact.skills?.matchers, [MATCHER]);
  assert.equal(artifact.matcherConfidenceThreshold, 0.7);
  const owner = MATCHER.split(":")[0];
  const edges = (pkg.cinatra?.dependencies ?? []).filter((d) => d.packageName === owner);
  assert.equal(edges.length, 1, `${owner} is declared once in cinatra.dependencies`);
  assert.equal(edges[0].kind, "skill");
  assert.equal(edges[0].role, "matcher");
  assert.equal(edges[0].requirement, "required");
});

test("the typed export declares the same accepts, matcher and threshold as package.json", async () => {
  const { contractArtifactManifest } = await import("../src/index.ts");
  assert.deepEqual(contractArtifactManifest.accepts, artifact.accepts);
  assert.deepEqual(contractArtifactManifest.skills, artifact.skills);
  assert.equal(contractArtifactManifest.matcherConfidenceThreshold, artifact.matcherConfidenceThreshold);
  assert.deepEqual(contractArtifactManifest.objectTypes, artifact.objectTypes);
});
