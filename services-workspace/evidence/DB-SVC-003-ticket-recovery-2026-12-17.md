# DB-SVC-003 — isolated ticket recovery, 2026-12-17
Parent 7baab3da70f2dcc6d992c9dccb34048c89384403. Executed only new ticket-gate.cjs using Node v22.16.0, SQLite experimental, real loopback HTTP, synthetic accounts; exit 0. Prior 49 groups not rerun. Source originals matched previous committed blobs before patch. Recovery rotates one unconsumed hashed capability only for owner after release and initial ticket issue, never after consumption. Legacy router default remains disabled.
T01 PASS recovery denied before release or before initial ticket
T02 PASS non-owner, staff and unauthenticated recovery denied without rotation
T03 PASS owner rotation invalidates old ticket; one hashed pending capability
T04 PASS owner recovery after restart, earlier ticket and cross-account download denied
T05 PASS successful download consumes capability; cannot recover consumed ticket
T06 PASS consumed state persists, UI exposes recovery action, no raw tickets in DB or logs
T07 PASS legacy router does not expose recovery without explicit isolated opt-in
PASS 7 new ticket recovery groups; no prior suite invoked

Tested Git blobs: persistent-model.cjs c5ee9b8251218bbec07d677404923ed0b3c0270c; router.cjs 23e6e21b36742403848f434ff8d0194afde60fa1; secure-server.cjs 006964d3c8209f0618fe59906f4e68a6046fbb86; secure-client.js cc098c2e240afba834611e25dfe54ec20d913b97 unchanged; ticket-gate.cjs d30869da32b19700dd7d731a5d0938d6a129bf57; ticket-output.txt ad717da15a5060653d132ad1f74e55d10d3a55bb. Reproduce: node services-workspace/integration/ticket-gate.cjs.
USB lab v3 ZIP SHA256 d31c23d2da0810978581afc2c5eca61b4fd5de27da69b400a7971497d9864f2a; ZIP integrity passed. v3 supersedes v2. Physical phone/browser, production hosting persistence/TLS and independent audit PENDING_HUMAN/NOT_RUN. No deployment, real data, real orders or payment, no new costs. No claim of recovery following interrupted delivery after token consumption; future commercial policy needed. Server submission idempotency remains open. Cumulative 56 historical groups, not full release suite on this revision. Stage remains 60%.
