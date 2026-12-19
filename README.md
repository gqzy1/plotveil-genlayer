# Plotveil

Reading clubs need a shared, reviewable rule for publishing comments at different points in a story. A moderator could silently expose a later twist or suppress criticism. Plotveil assigns each review a disclosure floor and computes four cumulative editions. A release requires at least one line safe before chapter one. The slider changes the displayed edition locally. All twists and reviews are public on-chain, so only use already published material. This is editorial filtering, never confidentiality. Synonyms and indirect hints may be misclassified.

An earlier deployment is archived in prior.py and prior.json. Both writes ended UNDETERMINED. A leader returned COUNT when the model included reference facts. The current prompt separates references from reviews and specifies the exact count.

[Open Plotveil](https://gqzy1.github.io/plotveil-genlayer/) · [Desktop](desktop.png) · [Mobile](mobile.png)

Guests can read a public record by key. Connect an injected EVM wallet on StudioNet, enter one item per line, submit and keep the receipt. When OPEN, the submitting address can seal. If BLOCKED, inspect the proof and start a new record. Wait for the initial read to finish before connecting. The first announced provider is used with an injected fallback. No keys are stored by the app.

Build with `npm run build`, serve dist over HTTP or run `npx vite`. The [browser run](browser.json) used a temporary injected EIP-1193 signer in local Chromium. Run `node verify-browser.js` to check both calls and the final record. Screenshots illustrate the UI. Scripted cases below use a separate signer.

## Protocol

First three lines define twists in chapter order. Following reviews get the latest chapter disclosed, or 0 for none.

Call `curate(tag, payload)` with a unique alphanumeric tag (1–32 characters) and a JSON-encoded array of strings. Three reference twists followed by 2–6 comments, each nonblank and at most 200 characters, total payload at most 2000. See [examples](cases.json). Indices start at zero. Read `record(lowercaseSender + "/" + tag)` at LATEST_FINAL. Empty string means absent. Only the creator can call `seal(key)` once on OPEN. Sealing freezes the decision without executing external actions.

Each validator repeats semantic extraction independently and compares every ordered code with the leader. A different valid code at any position fails equivalence. Invalid lengths or types fail validation. A consensus question mark blocks the record. The deterministic solver derives the proof and status after agreement. Consensus cannot establish whether submissions are truthful. Adversarial text and correlated model mistakes remain risks. No external factual assertion or off-chain service is needed.

## Stable StudioNet 61999

[Contract 0xEEdfa160900e8ec596FE309C8D90C28362BAAb1c](https://explorer-studio.genlayer.com/address/0xEEdfa160900e8ec596FE309C8D90C28362BAAb1c) · [Source](contract.py) · [Receipts and final reads](evidence.json) · [GenVM check](lint.json)

SHA-256 `63c6eac9a882f795bd08c040204616934b6292b056ef0fe7c8fb0f3d34ef8116`

| Operation | Transaction | Expected outcome |
| --- | --- | --- |
| deploy | [0x5f85f95235…](https://explorer-studio.genlayer.com/tx/0x5f85f95235f8dce2a9769dcc02d061d8a21eba4c57f2594036edc3021fa73805) | SUCCESS |
| entry0 | [0x60673c46fd…](https://explorer-studio.genlayer.com/tx/0x60673c46fd60d1ff77ba3d98d77bd4f496ef760ee28c687b8fbb8e74cc56e3e6) | SUCCESS → OPEN |
| entry1 | [0x1402391f34…](https://explorer-studio.genlayer.com/tx/0x1402391f341c3c40fea913d61bec6fb1c1ba388720362b0f234646211a0ce346) | SUCCESS → BLOCKED |
| seal | [0x64b4d8f6e9…](https://explorer-studio.genlayer.com/tx/0x64b4d8f6e9b7c19a1160ed31f77c089416fb61e2bab0a944edca8ed131fe337f) | SUCCESS → SEALED |
| duplicate | [0x31fae30c0b…](https://explorer-studio.genlayer.com/tx/0x31fae30c0b373c8d8a611cf0cc3139e07e85ac3f5694b13da5e6287516d58f6f) | ERROR / EXISTS |
| blocked | [0x5b261c39b6…](https://explorer-studio.genlayer.com/tx/0x5b261c39b6a9125565c651965df4e6b3e9cb3e42e39dd40e35bf02b5adb14d4f) | ERROR / CLOSED |

Successful writes require FINALIZED, MAJORITY_AGREE, normal execution and SUCCESS. Expected rejections require finalized majority agreement and the precise error. The verifier checks sender, target, calldata, deployed bytes and both final states.

## Reproduce

Use Node 24, Python 3.11+ and the official genvm-lint CLI.

```sh
npm ci
npm test
genvm-lint check contract.py --json
npm run verify
```

Verification is read-only. For a fresh deployment in a separate checkout, move evidence.json aside, supply a disposable StudioNet key through the SIGNER environment variable and run `node live.js --deploy`. Keep the same signer to resume. Never commit credentials. The driver limits fees, checks zero gas price and requests Studio credits when necessary. A replacement deployment needs new evidence. If consensus stalls, inspect the receipt before retrying.
