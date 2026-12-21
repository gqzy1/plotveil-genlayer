# Plotveil

An author commits three chapter twists before a separate reviewer signs two to six lines. GenLayer identifies indirect revelations, including a disclosure completed by a later line. A reader gets a cumulative edition for each chapter. A release needs at least one line safe before chapter one.

The comparison is over the four ordered visibility lists. A validator may identify twists 1 and 2 where the leader identified only twist 2. Both yield chapter 2 as the first safe point. A disagreement that changes even one visible line fails comparison. The author alone can publish. Either party can withdraw. The edition view rejects unpublished and withdrawn records.

This is a reading filter. All original inputs remain publicly readable. Only use already public material. Semantic inference can miss a clue or flag a harmless remark.

[Open the app](https://gqzy1.github.io/plotveil-genlayer/) · [Desktop](desktop.png) · [Mobile](mobile.png) · [Browser transactions](browser.json)

Guests can inspect a finalized record by key. Connect a StudioNet wallet and enter a different wallet address as the counterparty. Register the first input, then share the record key. The invited wallet loads the key and submits the second input. The original wallet reloads the same key to act after approval. Check the receipt before retrying a pending call. The browser evidence uses two disposable injected EIP-1193 wallets in local Chromium. Run `npm run build` and `node verify-browser.js` to build and independently verify the recorded transactions.

## StudioNet 61999

[Contract 0x15b466A180cD1E518e7Faea917a9Fb4D5f76fbE9](https://explorer-studio.genlayer.com/address/0x15b466A180cD1E518e7Faea917a9Fb4D5f76fbE9) · [Source](contract.py) · [Receipts and final states](evidence.json) · [Inputs](cases.json)

| Transaction | Outcome |
| --- | --- |
| [deploy](https://explorer-studio.genlayer.com/tx/0x0ab51f4b10b044e89b1050c0683e661d4efad8d9916300ca8801537576e2b4c8) | Deploy |
| [open0](https://explorer-studio.genlayer.com/tx/0x8e9317955e668d76dee135181e1ced0e6805489529f6e1bb7c9589d7ab10f573) | Register first case |
| [review0](https://explorer-studio.genlayer.com/tx/0x6e9857b908ae6c28309dabbf7e8af88ef60edbd6e6dab4e9d3fbb89aab63131f) | CLEARED |
| [act0](https://explorer-studio.genlayer.com/tx/0xa6ba206b37d383fca2e52754efada1aa756d69b90423162ba640649e243a4fd6) | PUBLISHED |
| [open1](https://explorer-studio.genlayer.com/tx/0x3a79ce72066d1700ed52f09141ec47a39e635053552be0e73e875654440fe8cd) | Register second case |
| [review1](https://explorer-studio.genlayer.com/tx/0x59e93bf09e186d71fb53b30b73f2a3b5f909a94b574d2007854f20f437b15ed0) | WITHHELD |
| [act1](https://explorer-studio.genlayer.com/tx/0xeae0ed306a96f40ebc0d4462b2bcb320831d890b1ad95ad338204c3dfa7dba72) | Expected rejection · CLOSED |
| [wrongRole](https://explorer-studio.genlayer.com/tx/0xd21cb8e01df07d6b3c5331bbdf8d61d276cba66a77ee80e865344a8e92bd0c80) | Expected rejection · PEER |

The first signer calls `register_story(tag, peer, payload)`. The key combines the lowercase signer address, a slash and the tag. The invited signer calls `submit_reviews(key, payload)`. Both payloads are JSON arrays of strings, up to 400 characters per line. Only an approved decision enables `publish(key)`. Query `record(key)` for the public inputs and result.

Each validator reruns the prompt and compares the serialized, normalized business decision. A different decision rejects the proposal. Agreement on an inconclusive observation produces REVIEW and prevents activation. Invalid model output may fail execution. Without this step the parties would have to agree on an outside interpreter or supply preclassified facts. Wallet signatures establish who submitted each account of events. They cannot guarantee truth or rule out prompt manipulation.

## Reproduce

Use Node 24, Python 3.12 and genvm-lint.

```sh
npm ci
npm test
npm audit
genvm-lint check contract.py --json
npm run verify
```

Local tests inject observations to isolate equivalence and state transitions. Verification is read-only. It checks source bytes, transaction senders, call arguments, normal consensus, validator votes for both reviews, expected errors and finalized state. The runner is pinned to the deployed version. [Lint report](lint.json) includes a newer-runner notice.

For a separate deployment use a fresh checkout and move evidence.json aside. Set SIGNER and PEER to distinct disposable StudioNet private keys outside the repository. Run `node live.js --deploy` only when intending to write. Preserve the evidence file and both signers for recovery.

[Earlier source, receipts and instructions](https://github.com/gqzy1/plotveil-genlayer/tree/3d1d13eb21e76641d10cbfd20221d3a5fc77251f) · [Earlier deployment](v1/evidence.json)
