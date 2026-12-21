import { createAccount } from "genlayer-js";
import { connect, read, final, testFees } from "./network.js";
import spec from "./cases.json";
import { address, owner } from "./evidence.json";
const $ = (id) => document.getElementById(id),
  viewer = connect(createAccount());
let signer,
  provider,
  record,
  key,
  busy = false;
const message = (t) => ($("status").textContent = t);
const providers = new Set();
window.addEventListener("eip6963:announceProvider", (e) =>
  providers.add(e.detail.provider),
);
window.dispatchEvent(new Event("eip6963:requestProvider"));

function sample(i) {
  $("input").value = spec.examples[i][0].join("\n");
  $("response").value = spec.examples[i][1].join("\n");
}
sample(0);
$("example").onclick = () => sample(1);
$("reset").onclick = () => sample(0);
$("address").href = "https://explorer-studio.genlayer.com/address/" + address;
function sync() {
  const account = signer?.account.address.toLowerCase();
  const mine = account && account === record?.owner;
  const invited = account && account === record?.peer;
  $("seal").hidden = !(mine && record.status === spec.status[0]);
  $("reply").hidden = !(invited && record.status === "PENDING");
  $("extra").hidden = !(
    (mine || invited) &&
    ["PUBLISHED", "CLEARED"].includes(record.status)
  );
  for (const id of ["seal", "reply", "extra"]) $(id).disabled = busy;
  $("loaded").textContent = key ? "Actions apply to " + key : "";
  $("wallet").disabled = busy;
  $("lookup").disabled = busy;
  $("submit").disabled = !signer || busy;
}
async function run(fn) {
  if (busy) return;
  busy = true;
  sync();
  try {
    await fn();
  } catch (e) {
    message(
      (e.code === 4001
        ? "Signature declined"
        : /429/.test(e.message)
          ? "StudioNet rate limit"
          : e.message.split("Request body")[0].slice(0, 160)) +
        " · Check receipt before retrying.",
    );
  } finally {
    busy = false;
    sync();
  }
}
$("wallet").onclick = () =>
  run(async () => {
    provider = providers.values().next().value || window.ethereum;
    if (!provider) throw Error("Install or unlock an EVM wallet");
    const [a] = await provider.request({ method: "eth_requestAccounts" });
    if (Number(await provider.request({ method: "eth_chainId" })) !== 61999)
      await provider.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0xf22f" }],
      });
    signer = connect(a, provider);
    $("wallet").textContent = a.slice(0, 6) + "…" + a.slice(-4);
    for (const event of ["accountsChanged", "chainChanged"])
      provider.on?.(event, () => location.reload());
    message("Connected · StudioNet");
  });
function render() {
  const box = $("results");
  box.replaceChildren();
  const add = (title, lines) => {
    let div = document.createElement("article"),
      h = document.createElement("strong");
    h.textContent = title;
    div.append(h);
    for (const text of lines) {
      let p = document.createElement("p");
      p.textContent = text;
      div.append(p);
    }
    box.append(div);
  };
  const { first, second, proof, status } = record;
  if (!proof) add("Chapter references (public)", first);
  if (!proof)
    add("Waiting for counterparty", [
      record.peer,
      "Share this record key",
      key,
    ]);
  else if (status === "REVIEW")
    add("Inconclusive", ["Open a new record with clearer evidence."]);
  else if (status === "WITHDRAWN") add("Publication withdrawn", []);
  else {
    const n = Number($("chapter").value);
    const lines = proof.editions[n];
    add(
      (status === "PUBLISHED" ? "Published" : "Preview") + " · Chapter " + n,
      [
        ...lines.map((i) => second[i]),
        second.length - lines.length + " withheld",
      ],
    );
  }
  $("raw").textContent = JSON.stringify(record, null, 2);
  $("badge").textContent = record.status;
}
$("chapter").oninput = () => record && render();
async function load(id) {
  message("Reading finalized state…");
  const data = await read(viewer, address, id);
  record = data;
  key = id;
  $("key").value = id;
  render();
  message("Finalized record loaded");
}
$("lookup").onclick = () => run(() => load($("key").value.trim()));
async function send(method, args, id) {
  if (Number(await provider.request({ method: "eth_chainId" })) !== 61999)
    throw Error("Switch to 61999");
  message("Checking test credits…");
  const fees = await testFees(signer);
  message("Awaiting signature…");
  const hash = await signer.writeContract({
    fees,
    address,
    functionName: method,
    args,
    leaderOnly: false,
  });
  $("receipt").href = "https://explorer-studio.genlayer.com/tx/" + hash;
  $("receipt").textContent = "Receipt ↗";
  $("key").value = id;
  try {
    localStorage.setItem(address, JSON.stringify({ id, hash }));
  } catch {}
  message("Submitted · waiting for consensus");
  await final(viewer, hash, message);
  message("Execution successful");
  await load(id);
}
function payload(id, low, high) {
  const data = $(id)
    .value.split("\n")
    .map((t) => t.trim())
    .filter(Boolean);
  if (
    data.length < low ||
    data.length > high ||
    data.some((t) => t.length > 400)
  )
    throw Error(
      "Expected " + low + "–" + high + " lines up to 400 characters each",
    );
  return JSON.stringify(data);
}
$("submit").onclick = () =>
  run(async () => {
    const peer = $("peer").value.trim().toLowerCase();
    const owner = signer.account.address.toLowerCase();
    if (!/^0x[0-9a-f]{40}$/.test(peer) || peer === owner || /^0x0+$/.test(peer))
      throw Error("Enter a different wallet address");
    const tag = Date.now().toString(36);
    await send(
      spec.start,
      [tag, peer, payload("input", 3, 3)],
      owner + "/" + tag,
    );
  });
$("reply").onclick = () =>
  run(() => send(spec.review, [key, payload("response", 2, 6)], key));
$("seal").onclick = () => run(() => send(spec.action, [key], key));
$("extra").onclick = () => run(() => send("withdraw", [key], key));
$("key").value = owner + "/case0";
sync();
try {
  const last = JSON.parse(localStorage.getItem(address));
  if (last) {
    $("key").value = last.id;
    $("receipt").href = "https://explorer-studio.genlayer.com/tx/" + last.hash;
    $("receipt").textContent = "Last receipt ↗";
  }
} catch {}
if (owner) run(() => load($("key").value));
