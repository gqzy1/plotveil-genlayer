import { createAccount } from "genlayer-js";
import { connect, read, final } from "./network.js";
import { checkCall } from "./binding.js";
import assert from "node:assert/strict";
import ev from "./evidence.json" with { type: "json" };
import browser from "./browser.json" with { type: "json" };
import spec from "./cases.json" with { type: "json" };
const { address } = ev, { key, submit, seal } = browser, { method, examples } = spec;
const c = connect(createAccount());
const r = await read(c, address, key);
assert.equal(r.status, "SEALED");
assert.equal(r.proof.ready, true);
assert.deepEqual(r.source, examples[0]);
for (const [url, fn, args] of [
  [submit, method, [key.split("/")[1], JSON.stringify(r.source)]],
  [seal, "seal", [key]],
]) {
  const tx = await final(c, url.split("/").pop());
  assert.equal(tx.from_address.toLowerCase(), key.split("/")[0]);
  assert.equal(tx.to_address.toLowerCase(), address.toLowerCase());
  checkCall(tx, fn, args);
}
console.log("Browser calls verified", key, r);
