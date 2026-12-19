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

$("input").value = spec.examples[0].join("\n");
$("example").onclick = () => {
  $("input").value = spec.examples[1].join("\n");
};
$("reset").onclick = () => {
  $("input").value = spec.examples[0].join("\n");
};
$("address").href = "https://explorer-studio.genlayer.com/address/" + address;
function sync() {
  $("seal").hidden = !(
    signer &&
    key?.startsWith(signer.account.address.toLowerCase() + "/") &&
    record?.status === "OPEN"
  );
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
      (e.code === 4001 ? "Signature declined" : e.message) +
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
  const { source, proof, codes } = record;
  if (proof.unclear)
    add(
      "Unclear · revise lines",
      proof.unclear.map((i) => source[i + 3]),
    );
  else {
    const n = +$("chapter").value;
    add(
      n ? "Through chapter " + n : "Before reading",
      proof.editions[n]
        .map((i) => source[i + 3])
        .concat([codes.length - proof.editions[n].length + " hidden"]),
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
$("submit").onclick = () =>
  run(async () => {
    const data = $("input")
      .value.split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    if (
      data.length < 5 ||
      data.length > 9 ||
      data.some((s) => s.length > 200)
    )
      throw Error("Check line count and length");
    const tag = Date.now().toString(36);
    await send(
      spec.method,
      [tag, JSON.stringify(data)],
      signer.account.address.toLowerCase() + "/" + tag,
    );
  });
$("seal").onclick = () => run(() => send("seal", [key], key));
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
