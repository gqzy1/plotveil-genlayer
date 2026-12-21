import { createAccount } from "genlayer-js";
import { connect, read, final } from "./network.js";
import { checkCall } from "./binding.js";
import assert from "node:assert/strict";
import ev from "./evidence.json" with { type: "json" };
import browser from "./browser.json" with { type: "json" };
import spec from "./cases.json" with { type: "json" };
const { address } = ev;
const { key, peer, submit, reply, seal } = browser;
const [owner, tag] = key.split("/");
const [first, second] = spec.examples[0];
const c = connect(createAccount());
assert.notEqual(owner, peer);
const r = await read(c, address, key);
assert.equal(r.owner, owner);
assert.equal(r.peer, peer);
assert.equal(r.status, spec.active);
assert.deepEqual(r.first, first);
assert.deepEqual(r.second, second);
assert.equal(r.proof.status, spec.status[0]);
for (const [url, actor, method, args] of [
  [submit, owner, spec.start, [tag, peer, JSON.stringify(first)]],
  [reply, peer, spec.review, [key, JSON.stringify(second)]],
  [seal, owner, spec.action, [key]],
]) {
  const tx = await final(c, url.split("/").pop());
  assert.equal(tx.from_address.toLowerCase(), actor);
  assert.equal(tx.to_address.toLowerCase(), address.toLowerCase());
  checkCall(tx, method, args);
  if (method === spec.review)
    assert(tx.consensus_data.validators.some((v) => v.vote === "agree"));
}
console.log("Browser calls verified", key, r.status);
